/* A private preview on this computer only: node scripts/serve.mjs [port] [folder] */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };

/* base mimics GitHub Pages hosting at a repository path, such as /saud-tutoring/ */
export function serve({ root, port = 0, base = '/' }) {
  root = resolve(root);
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith(base)) { res.writeHead(302, { location: base }); return res.end(); }
    path = '/' + path.slice(base.length);
    if (path.endsWith('/')) path += 'index.html';
    const file = join(root, normalize(path));
    const send = async (f, code) => { const b = await readFile(f); res.writeHead(code, { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b); };
    try {
      if (!file.startsWith(root + sep)) throw new Error('outside');
      await send(file, 200);
    } catch { await send(join(root, '404.html'), 404).catch(() => { res.writeHead(404); res.end(); }); }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ server, url: `http://localhost:${server.address().port}${base}` })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = resolve(process.argv[3] || join(dirname(fileURLToPath(import.meta.url)), '../dist'));
  const { url } = await serve({ root, port: Number(process.argv[2] || process.env.PORT || 4540) });
  console.log(`Private preview: ${url}`);
}
