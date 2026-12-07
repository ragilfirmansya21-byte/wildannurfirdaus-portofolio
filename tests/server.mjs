import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

export function startServer(port = 0, fixtures = {}) {
  const server = createServer(async (request, response) => {
    try {
      let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      let fixture;
      const route = path.match(/^\/fixture\/([a-z-]+)(\/.*)$/);
      if (route && Object.hasOwn(fixtures, route[1])) {
        fixture = fixtures[route[1]];
        path = route[2];
      }
      if (path === '/') path = '/index.html';
      const publicPath = /^\/(?:index\.html|robots\.txt|sitemap\.xml|(?:css|js|data|assets)\/[^\\]+)$/;
      if (!publicPath.test(path) || path.split('/').some((part) => part.startsWith('.'))) {
        response.writeHead(404).end();
        return;
      }

      const type = contentTypes[extname(path).toLowerCase()];
      const content = fixture?.[path] ?? await readFile(resolve(root, `.${path}`));
      response.writeHead(200, { 'Content-Type': type || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
      response.end(content);
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 400).end();
    }
  });
  return new Promise((done, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => done({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { url } = await startServer(Number(process.argv[2] ?? 4173));
  console.log(`Preview lokal ${url}`);
}
