/*
  Builds the site into dist/. No dependencies.

    node build.mjs
    SITE_URL=https://username.github.io/saud-tutoring/ node build.mjs
*/
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { site } from './src/data/site.mjs';
import { courses } from './src/data/courses.mjs';
import { page } from './src/templates/layout.mjs';
import { home } from './src/templates/home.mjs';
import { course } from './src/templates/course.mjs';
import { math, science, privacy, notFound } from './src/templates/other.mjs';

const root = dirname(fileURLToPath(import.meta.url));

export function cleanUrl(value) {
  if (!value) return '';
  const u = new URL(value);
  if (!/^https?:$/.test(u.protocol) || u.search || u.hash) {
    throw new Error('siteUrl must be a plain http(s) address with no "?" or "#".');
  }
  return u.href.endsWith('/') ? u.href : u.href + '/';
}

export function build({ out = join(root, 'dist'), siteUrl = site.siteUrl || process.env.SITE_URL || '', advertising = site.advertising, goatcounter = site.goatcounter, reviews } = {}) {
  /* Only the tests pass reviews, to exercise the turning panel with stand-in quotes. */
  if (reviews) { const real = site.reviews; site.reviews = reviews; try { return build({ out, siteUrl, advertising, goatcounter }); } finally { site.reviews = real; } }
  siteUrl = cleanUrl(siteUrl);
  if (goatcounter && !/^[a-z0-9-]{2,50}$/.test(goatcounter)) throw new Error('goatcounter must be only the code, such as solvewithsaud.');
  const counter = goatcounter ? `https://${goatcounter}.goatcounter.com/count` : '';
  const ads = { enabled: false, adapterFile: '', allowedHosts: [], ...advertising };
  const src = join(root, 'src/assets');

  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'assets/js'), { recursive: true });
  for (const dir of ['css', 'fonts', 'img', 'og']) cpSync(join(src, dir), join(out, 'assets', dir), { recursive: true });

  const pagesFor = (ctx) => [home(), ...courses.map(course), math(), science(), privacy(ctx), notFound()];
  const names = ['index', ...courses.map((c) => c.id), 'math', 'science', 'privacy'].map((n) => `${n}.html`);

  const js = readFileSync(join(src, 'js/site.js'), 'utf8').replace(
    '__CONFIG__',
    JSON.stringify({ pages: names, adsEnabled: ads.enabled === true }),
  );
  writeFileSync(join(out, 'assets/js/site.js'), js);
  cpSync(join(src, 'js/boot.js'), join(out, 'assets/js/boot.js'));
  let adapter = '';
  if (ads.enabled && ads.adapterFile) {
    adapter = readFileSync(resolve(root, ads.adapterFile), 'utf8');
    writeFileSync(join(out, 'assets/js/adapter.js'), adapter);
  }
  let count = '';
  if (counter) {
    count = readFileSync(join(src, 'js/count.js'), 'utf8').replace('__COUNTER__', counter);
    writeFileSync(join(out, 'assets/js/count.js'), count);
  }
  cpSync(join(root, 'src/root'), out, { recursive: true });
  cpSync(join(src, 'img/icon.svg'), join(out, 'assets/favicon.svg'));
  cpSync(join(src, 'js/scrollcraft.js'), join(out, 'assets/js/scrollcraft.js'));
  cpSync(join(src, 'js/scrollcraft-LICENSE.txt'), join(out, 'assets/js/scrollcraft-LICENSE.txt'));

  const version = createHash('sha256')
    .update(js + adapter + count + readFileSync(join(src, 'css/site.css')) + readFileSync(join(src, 'js/boot.js')) + readFileSync(join(src, 'js/scrollcraft.js')))
    .digest('hex')
    .slice(0, 8);
  const ctx = { siteUrl, version, ads, counter };
  const pages = pagesFor(ctx);
  for (const p of pages) writeFileSync(join(out, p.file), page(ctx, p));

  writeFileSync(join(out, '.nojekyll'), '');
  if (siteUrl) {
    const urls = pages.filter((p) => !p.noindex).map((p) => siteUrl + (p.file === 'index.html' ? '' : p.file));
    writeFileSync(join(out, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
    writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`);
  }
  return { out, siteUrl, pages };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { out, siteUrl, pages } = build();
  console.log(`Built ${pages.length} pages into ${out.replace(root + '/', '')}/`);
  if (siteUrl) console.log(`Public address: ${siteUrl}`);
  else console.log('No public address set. Canonical links are relative and there is no sitemap. The GitHub workflow fills this in when it deploys.');
}
