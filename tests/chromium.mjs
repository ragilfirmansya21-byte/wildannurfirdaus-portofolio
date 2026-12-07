import { spawn } from 'node:child_process';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export async function waitFor(test, label, timeout = 6000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const result = await test();
    if (result) return result;
    await delay(40);
  }
  throw new Error(`Waktu habis: ${label}`);
}

async function findBrowser() {
  const candidates = [
    process.env.PORTFOLIO_CHROME,
    process.env.ProgramFiles && join(process.env.ProgramFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    process.env['ProgramFiles(x86)'] && join(process.env['ProgramFiles(x86)'], 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ];
  for (const path of candidates.filter(Boolean)) {
    if (await access(path).then(() => true, () => false)) return path;
  }
  throw new Error('Chrome, Chromium, atau Edge tidak ditemukan. Isi PORTFOLIO_CHROME dengan path browser.');
}

export async function startBrowser() {
  const executable = await findBrowser();
  const profile = await mkdtemp(join(tmpdir(), 'portfolio-chromium-'));
  const child = spawn(executable, [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    ...(process.env.PORTFOLIO_CHROME_LOCAL_ONLY === '1' ? ['--no-sandbox', '--disable-gpu'] : []),
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
  let output = '';
  let launchError;
  let socket;
  child.on('error', (error) => { launchError = error; });
  child.stderr.setEncoding('utf8').on('data', (data) => { output = `${output}${data}`.slice(-4000); });

  async function close() {
    socket?.close();
    if (child.pid && child.exitCode === null && child.signalCode === null) {
      const ended = new Promise((resolve) => child.once('exit', resolve));
      child.kill();
      await Promise.race([ended, delay(1500)]);
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }

  try {
    const endpoint = await waitFor(async () => {
      if (launchError) throw launchError;
      if (child.exitCode !== null) throw new Error(`Browser berhenti (${child.exitCode}): ${output}`);
      return readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '');
    }, 'Chrome DevTools', 12000);
    const [port] = endpoint.split(/\r?\n/);
    const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((res) => res.json());
    socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });

    let sequence = 0;
    const pending = new Map();
    const listeners = new Set();
    socket.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) {
        for (const listener of listeners) listener(message.method, message.params);
        return;
      }
      const [resolve, reject, timer] = pending.get(message.id) ?? [];
      if (!resolve) return;
      clearTimeout(timer);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    });

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = ++sequence;
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`Respons CDP habis waktu: ${method}`));
        }, 12000);
        pending.set(id, [resolve, reject, timer]);
        socket.send(JSON.stringify({ id, method, params }));
      });
    }

    async function evaluate(expression) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (exceptionDetails) throw new Error(result.description ?? exceptionDetails.text);
      return result.value;
    }

    async function click(selector) {
      const point = await evaluate(`(() => {
        const node = document.querySelector(${JSON.stringify(selector)});
        if (!node) throw new Error('Elemen klik tidak ditemukan');
        node.scrollIntoView({ block: 'center', behavior: 'instant' });
        const rect = node.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
    }

    async function key(key, windowsVirtualKeyCode, modifiers = 0) {
      const params = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode, modifiers };
      const text = key === 'Enter' ? '\r' : key === ' ' ? ' ' : '';
      await send('Input.dispatchKeyEvent', { ...params, type: text ? 'keyDown' : 'rawKeyDown', text, unmodifiedText: text });
      await send('Input.dispatchKeyEvent', { ...params, type: 'keyUp' });
    }

    return { send, evaluate, click, key, close, on: (handler) => listeners.add(handler) };
  } catch (error) {
    await close().catch(() => {});
    throw error;
  }
}
