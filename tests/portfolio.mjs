import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { startBrowser, waitFor } from './chromium.mjs';
import { startServer } from './server.mjs';

const screenshots = fileURLToPath(new URL('./screenshots/', import.meta.url));
const portfolioData = await readFile(new URL('../data/portfolio.js', import.meta.url), 'utf8');
const setupFixture = (change) => ({ '/data/portfolio.js': portfolioData + '\n' + change });
const testImage = '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="60"><rect width="80" height="60" fill="orange"/></svg>';
const { server, url } = await startServer(0, {
  empty: setupFixture(`
    portfolio.profile.image = 'assets/images/missing.jpg';
    portfolio.profile.name = '<b>Literal portfolio name</b>';
    portfolio.profile.email = '';
    portfolio.profile.phone = '';
    portfolio.profile.linkedin = '';
    portfolio.profile.github = 'invalid-url';
    portfolio.projects = [];
    portfolio.cv.file = '';
    portfolio.education = [];
  `),
  configured: {
    ...setupFixture(`
      portfolio.profile.email = 'qa@example.test';
      portfolio.profile.phone = '+62 812-3456-7890';
      portfolio.profile.linkedin = 'https://www.linkedin.com/in/example';
      portfolio.cv.file = 'assets/documents/reference-resume.pdf';
      portfolio.projects[1].image = 'assets/images/banner.svg';
      portfolio.projects[1].gallery[0].image = 'assets/images/field.svg';
      portfolio.projects[1].gallery[1].image = 'assets/images/education.svg';
    `),
    '/assets/images/banner.svg': testImage,
    '/assets/images/field.svg': testImage,
    '/assets/images/education.svg': testImage,
  },
});

let browser;
let stage = 'default';
const errors = [];
const requests = [];
const externalNavigations = [];
const downloads = [];
const downloadFolder = await mkdtemp(join(tmpdir(), 'portfolio-download-'));

try {
  browser = await startBrowser();
  const { send, evaluate, click, key } = browser;
  const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560];
  const routes = ['home', 'resume', 'work', 'contact'];
  browser.on((method, params) => {
    if (method === 'Runtime.exceptionThrown') errors.push([stage, params.exceptionDetails.text]);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push([stage, JSON.stringify(params.args)]);
    if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push([stage, params.entry.text]);
    if (method === 'Network.responseReceived') requests.push([stage, params.response.status, params.response.url]);
    if (method === 'Page.frameRequestedNavigation') externalNavigations.push(params.url);
    if (method === 'Browser.downloadWillBegin') downloads.push(params.suggestedFilename);
  });
  for (const domain of ['Page', 'Runtime', 'Network', 'Log', 'Accessibility']) await send(domain + '.enable');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadFolder, eventsEnabled: true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.previewMetrics = { fcp: 0, lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (entry.name === 'first-contentful-paint') previewMetrics.fcp = entry.startTime;
    }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      previewMetrics.lcp = entries[entries.length - 1].startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) previewMetrics.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  ` });

  async function open(path = '/') {
    const address = url + path;
    const response = await send('Page.navigate', { url: address });
    assert(!response.errorText, response.errorText);
    await waitFor(() => evaluate('location.href === ' + JSON.stringify(address) +
      ' && document.readyState === "complete" && document.querySelector(".workspace")?.classList.contains("is-enhanced")'), address);
  }

  async function viewport(width, height) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }

  async function verifyPage(route) {
    await waitFor(() => evaluate(`document.querySelector('#site-nav [aria-current]')?.hash === '#${route}'`), route);
    const visible = await evaluate('[...document.querySelectorAll("[data-page]:not([hidden])")].map((node) => node.id)');
    assert.deepEqual(visible, [route]);
  }

  async function capture(filename) {
    await evaluate(`Promise.all([...document.images].filter((image) => image.getClientRects().length).map((image) => {
      image.loading = 'eager';
      return image.decode().catch(() => {});
    }))`);
    await evaluate('scrollTo({top:0, behavior:"instant"})');
    await delay(230);
    const { cssContentSize } = await send('Page.getLayoutMetrics');
    const { data } = await send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: Math.ceil(cssContentSize.width), height: Math.ceil(cssContentSize.height), scale: 1 },
    });
    const output = join(screenshots, filename);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, Buffer.from(data, 'base64'));
  }

  await viewport(390, 844);
  await open('/?audit=metrics');
  await waitFor(() => evaluate('previewMetrics.fcp > 0 && previewMetrics.lcp > 0'), 'paint metrics');
  const metrics = await evaluate('previewMetrics');
  console.log('Local Chrome metrics at 390 px:', JSON.stringify(metrics));

  await viewport(1440, 1040);
  await open('/?audit=interaction');
  assert.equal(await evaluate('document.title'), 'Willdan Nurfirdaus | Public Health Portfolio');
  assert.equal(await evaluate('document.querySelectorAll("#service-list article").length'), 4);
  assert.equal(await evaluate('document.querySelectorAll("#about-description p").length'), 1);
  assert.equal(await evaluate(`[...document.querySelectorAll('#profile-description, #about-description p')].every((paragraph) => {
    const style = getComputedStyle(paragraph);
    return style.textAlign === 'justify' && style.textAlignLast === 'start';
  })`), true);
  assert.equal(await evaluate('document.getElementById("profile-socials").hidden'), false);
  assert.deepEqual(await evaluate(`[...document.querySelectorAll('#profile-socials a')].map((link) => [link.getAttribute('aria-label'), link.protocol])`), [
    ['LinkedIn', 'https:'], ['Email', 'mailto:'], ['Phone', 'tel:'],
  ]);
  assert.equal(await evaluate('document.documentElement.lang'), 'en');
  const { nodes } = await send('Accessibility.getFullAXTree');
  assert(nodes.some((node) => node.role?.value === 'navigation' && node.name?.value === 'Main navigation'));
  assert(nodes.some((node) => node.role?.value === 'heading' && node.name?.value === 'About Me'));
  const documentChecks = await evaluate(`(() => {
    const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
    return {
      duplicates: ids.filter((id, index) => ids.indexOf(id) !== index),
      brokenBookmarks: [...document.querySelectorAll('a[href^="#"]')].filter((link) => !document.getElementById(link.hash.slice(1))).map((link) => link.hash),
      missingAlt: [...document.images].filter((image) => !image.hasAttribute('alt')).length,
      invalidAriaRefs: [...document.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls]')].flatMap((element) =>
        ['aria-labelledby','aria-describedby','aria-controls'].flatMap((attr) => (element.getAttribute(attr) || '').split(' ').filter((id) => id && !document.getElementById(id)))),
      invalidLabels: [...document.querySelectorAll('label')].filter((label) => !label.control).length,
    };
  })()`);
  assert.deepEqual(documentChecks, { duplicates: [], brokenBookmarks: [], missingAlt: 0, invalidAriaRefs: [], invalidLabels: 0 });
  await key('Tab', 9);
  assert.equal(await evaluate('document.activeElement.className'), 'skip-link');
  await key('Enter', 13);
  assert.equal(await evaluate('document.activeElement.id'), 'main');
  await click('#profile-cv a');
  await verifyPage('resume');
  assert.equal(await evaluate('document.activeElement.id'), 'resume-title');
  assert.equal(await evaluate('document.querySelectorAll(".resume-timeline .entry-list > li").length'), 4);
  assert.equal(await evaluate('document.querySelectorAll("#organizations-list .entry-list > li").length'), 3);
  assert.equal(await evaluate('document.querySelector("#work-list h3").textContent'), 'Sixandcobox.studio');
  assert.doesNotMatch(await evaluate('document.querySelector("#work-list").textContent'), /Directed guests|Operated camera setups|mobile rental setups/);
  await waitFor(() => evaluate(`(() => {
    const photos = [...document.querySelectorAll('#work-list .entry-list > li > img')];
    return photos.length === 3 && photos.every((photo) => photo.naturalWidth > 0);
  })()`), 'all three Experience cover photos');
  await evaluate('document.querySelector("#organizations-list .entry-list > li:last-child").scrollIntoView({ behavior: "instant" })');
  await waitFor(() => evaluate('document.querySelector("#organizations-list .entry-list > li:last-child img")?.naturalWidth > 0'), 'futsal team photo');
  assert.equal(await evaluate('document.getElementById("skills").hidden'), true);

  await click('#site-nav a[href="#work"]');
  await verifyPage('work');
  assert.deepEqual(await evaluate('[...document.querySelectorAll(".project-card h2")].map((heading) => heading.textContent)'), [
    'Dinas Kesehatan Kota Tangerang', 'Puskesmas Kecamatan Petogogan', 'Merdeka Belajar Kampus Merdeka Batch 4', 'Public Health Research', 'Sixandcobox.studio',
  ]);
  assert.equal(await evaluate(`[...document.querySelectorAll('.project-body')].every((body) =>
    [...body.children].every((child) => child.matches('h2, .project-category, .project-cue')))`), true);
  await click('#project-filters button:nth-child(3)');
  assert.equal(await evaluate('document.getElementById("project-count").textContent'), '1 project displayed.');
  assert.equal(await evaluate('document.querySelector(".project-card h2").textContent'), 'Puskesmas Kecamatan Petogogan');
  await waitFor(() => evaluate('document.querySelector(".project-card img")?.naturalWidth > 0'), 'Petogogan fallback cover');
  assert.equal(await evaluate('document.querySelector(".project-card img").src.split("/").at(-1)'), 'petogogan-penyuluhan-nyamuk.jpg');
  await click('.project-open');
  assert.match(await evaluate('document.querySelector("#dialog-content > p.prose").textContent'), /hypertension prevention outreach/);
  assert.deepEqual(await evaluate('[...document.querySelectorAll(".project-detail-sections h3")].map((heading) => heading.textContent)'), [
    'Health Promotion', 'Mosquito Larvae Inspection', 'Drinking Water Depot Inspection',
  ]);
  assert.equal(await evaluate('document.querySelectorAll(".project-detail-sections p[lang=en]").length'), 3);
  assert.equal(await evaluate('document.querySelectorAll("#dialog-content img").length'), 2);
  await click('#dialog-close');
  await click('#project-filters button:first-child');
  assert.equal(await evaluate('document.querySelectorAll(".project-card").length'), 5);
  await evaluate('document.querySelector(".project-open").focus()');
  await key('Enter', 13);
  await waitFor(() => evaluate('document.getElementById("project-dialog").open'), 'project dialog opens');
  assert.equal(await evaluate('document.activeElement.id'), 'dialog-close');
  await waitFor(() => evaluate('document.querySelector("#dialog-content img")?.naturalWidth > 0'), 'Dinas project photo loads');
  await key('Escape', 27);
  await waitFor(() => evaluate('!document.documentElement.classList.contains("modal-open") && document.activeElement.classList.contains("project-open")'), 'Escape restores focus');
  await click('.project-open[aria-label="View project details for Public Health Research"]');
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#dialog-content .tag-list li")].map((tag) => tag.textContent)'), [
    'Research Methodology', 'Questionnaire', 'Data Collection', 'SPSS', 'Quantitative Analysis',
  ]);
  await click('#dialog-close');
  assert.equal(await evaluate('document.getElementById("project-dialog").open'), false);
  await evaluate('[...document.querySelectorAll("#project-filters button")].find((button) => button.textContent === "Event Operations").click()');
  assert.equal(await evaluate('document.querySelector(".project-card h2").textContent'), 'Sixandcobox.studio');
  assert.equal(await evaluate('document.querySelectorAll(".project-card").length'), 1);
  await waitFor(() => evaluate('document.querySelector(".project-card img")?.naturalWidth > 0'), 'photobooth project cover');
  await click('.project-open');
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#dialog-content .project-detail-sections h3")].map((heading) => heading.textContent)'), [
    'Guest Direction', 'Camera & On-site Printing', 'Mobile Event Setups',
  ]);
  await click('#dialog-close');
  await click('#site-nav a[href="#contact"]');
  await verifyPage('contact');
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#contact-list .contact-label")].map((label) => label.textContent)'), ['Email', 'Phone', 'LinkedIn', 'Location']);
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#contact-list a")].map((link) => link.protocol)'), ['mailto:', 'tel:', 'https:']);
  assert.equal(await evaluate('document.querySelector("#contact-list li:last-child .contact-value").textContent'), 'Jakarta, Indonesia');
  await evaluate('history.back()');
  await verifyPage('work');
  await evaluate('history.forward()');
  await verifyPage('contact');
  await evaluate('document.querySelector(".skip-link").click()');
  assert.equal(await evaluate('document.activeElement.id'), 'main');
  assert.equal(await evaluate('location.hash'), '#contact');
  await click('#theme-toggle');
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  await open('/?audit=theme#contact');
  await verifyPage('contact');
  assert.equal(await evaluate('document.getElementById("theme-toggle").getAttribute("aria-pressed")'), 'true');
  await click('#theme-toggle');
  await click('.footer-top');
  await verifyPage('contact');
  assert.equal(await evaluate('location.hash'), '#contact');
  await waitFor(() => evaluate('scrollY === 0'), 'back to top');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await evaluate('getComputedStyle(document.documentElement).scrollBehavior'), 'auto');

  await viewport(390, 640);
  await open('/?audit=mobile-dialog#work');
  await click('.project-open[aria-label*="Puskesmas"]');
  const closeIsVisible = await evaluate(`(() => {
    const dialog = document.getElementById('project-dialog');
    dialog.scrollTop = dialog.scrollHeight;
    const { top, bottom, left, right } = document.getElementById('dialog-close').getBoundingClientRect();
    const atClose = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
    return dialog.scrollTop > 0 && !!atClose?.closest('#dialog-close');
  })()`);
  assert(closeIsVisible, 'Close button stays reachable after scrolling project details');
  await click('#dialog-close');
  assert.equal(await evaluate('document.getElementById("project-dialog").open'), false);

  await evaluate('localStorage.removeItem("portfolio-theme")');
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await open('/?audit=system-theme#home');
  assert.equal(await evaluate('document.documentElement.dataset.theme'), 'dark');
  await send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-color-scheme', value: 'light' },
    { name: 'prefers-reduced-motion', value: 'reduce' },
  ] });
  await waitFor(() => evaluate('document.documentElement.dataset.theme === "light"'), 'system theme changes live');

  for (const width of widths) {
    const height = width < 700 ? 844 : 1040;
    await viewport(width, height);
    for (const route of routes) {
      await open('/?audit=' + width + '#' + route);
      await verifyPage(route);
      const layout = await evaluate(`(() => {
        const panel = document.querySelector('[data-page]:not([hidden])');
        const boxes = ['.profile-card', '.site-nav', '[data-page]:not([hidden])'].map((selector) => {
          const box = document.querySelector(selector).getBoundingClientRect();
          return [box.x, box.width, box.right];
        });
        return { viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth,
          panel: panel.clientWidth, panelScroll: panel.scrollWidth, boxes };
      })()`);
      assert(layout.page <= layout.viewport, JSON.stringify({ width, route, layout }));
      assert(layout.panelScroll <= layout.panel, JSON.stringify({ width, route, layout }));
      assert(layout.boxes.every(([left, size, right]) => left >= 0 && size > 0 && right <= layout.viewport), JSON.stringify({ width, route, layout }));
      if ([390, 768, 1440, 1920].includes(width)) await capture(route + '-' + width + '.png');
    }
    console.log('Responsive layout OK:', width + ' px, all four pages');
  }

  stage = 'missing data';
  await open('/fixture/empty/?audit=missing#work');
  assert.equal(await evaluate('document.querySelector("#project-grid").textContent'), 'No projects added yet.');
  assert.equal(await evaluate('document.getElementById("profile-name").textContent'), '<b>Literal portfolio name</b>');
  assert.equal(await evaluate('document.querySelector("#profile-name b")'), null);
  assert.equal(await evaluate('document.querySelector("#profile-cv a[download]")'), null);
  await waitFor(() => evaluate('!document.querySelector("#portrait-frame > span").hidden'), 'missing photo fallback');
  await click('#site-nav a[href="#contact"]');
  assert.equal(await evaluate('document.querySelector("#contact-list a[href^=mailto]")'), null);
  assert.equal(await evaluate('document.querySelector("#contact-list a[href^=tel]")'), null);
  assert.equal(await evaluate('document.querySelector("#profile-socials a[data-network=github]")'), null);
  assert.equal(await evaluate('document.getElementById("profile-socials").hidden'), true);

  stage = 'configured assets and contact';
  await open('/fixture/configured/?audit=configured#work');
  assert.equal(await evaluate('document.querySelector(".project-card:nth-child(2) img").src.split("/").at(-1)'), 'banner.svg');
  await click('.project-card:nth-child(2) .project-open');
  await waitFor(() => evaluate(`[...document.querySelectorAll('#dialog-content img')].length === 3 &&
    [...document.querySelectorAll('#dialog-content img')].every((img) => img.naturalWidth > 0)`), 'configured photos');
  assert.deepEqual(await evaluate('[...document.querySelectorAll("#dialog-content img")].map((photo) => photo.src.split("/").at(-1))'),
    ['banner.svg', 'field.svg', 'education.svg']);
  await click('#dialog-close');
  await click('#profile-cv a[download]');
  const downloaded = await waitFor(() => readFile(join(downloadFolder, 'reference-resume.pdf')).catch(() => null), 'resume download');
  assert(downloaded.toString('ascii', 0, 8).startsWith('%PDF-1.4'));
  assert(downloaded.includes(Buffer.from('%%EOF')));
  assert(downloads.includes('reference-resume.pdf'));
  await click('#site-nav a[href="#contact"]');
  assert.equal(await evaluate('document.querySelector("#contact-list a[href^=https]").rel'), 'noopener noreferrer');
  assert.equal(await evaluate('document.querySelector("#contact-list a[href^=tel]").href'), 'tel:+6281234567890');
  assert.equal(await evaluate('document.querySelector("#profile-socials a[href^=tel]").href'), 'tel:+6281234567890');
  await click('#profile-socials a[href^=mailto]');
  await waitFor(() => externalNavigations.includes('mailto:qa@example.test'), 'email link');

  for (const path of ['/robots.txt', '/sitemap.xml']) assert.equal((await fetch(url + path)).status, 200);
  assert(requests.some(([stage, status, href]) => stage === 'missing data' && status === 404 && href.endsWith('/missing.jpg')));
  assert.deepEqual(requests.filter(([stage, status, href]) => status >= 400 && !(stage === 'missing data' && href.endsWith('/missing.jpg'))), []);
  assert.deepEqual(errors.filter(([stage, detail]) => !(stage === 'missing data' && detail.includes('404'))), []);
  console.log('Navigation, keyboard, project details and photos, resume download, contact links, image fallback, and theme: OK.');
  console.log('Screenshots:', screenshots);
} finally {
  server.close();
  await browser?.close();
  await rm(downloadFolder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
