// Builds the site into dist/: renders the pages from site/content.mjs, copies site/assets,
// and checks that every local asset the pages refer to exists.
import { cp, mkdir, readFile, writeFile, rm, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { renderHome, renderNotFound, renderRedirect, renderSitemap, renderRobots } from './render.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const assets = path.join(root, 'site/assets');

const content = (await import(pathToFileURL(path.join(root, 'site/content.mjs')).href)).default;
const images = JSON.parse(await readFile(path.join(root, 'site/images.json'), 'utf8'));

const hash = async file => createHash('sha256').update(await readFile(path.join(assets, file))).digest('hex').slice(0, 10);
const versions = { css: await hash('site.css'), js: await hash('site.js') };

const { html: home, usedImages } = renderHome(content, images, versions);
const pages = {
  'index.html': home,
  '404.html': renderNotFound(content, versions),
  'fieldguide.html': renderRedirect(content),
  'sitemap.xml': renderSitemap(content),
  'robots.txt': renderRobots(content),
  '.nojekyll': '',
};

// Every assets/ path in the pages must exist.
const missing = [];
for (const [name, text] of Object.entries(pages)) {
  const refs = text.matchAll(/(?:https:\/\/codesagar\.github\.io\/)?(assets\/[^"'\s?,)]+)/g);
  for (const [, ref] of refs) {
    try {
      await stat(path.join(root, 'site', ref));
    } catch {
      missing.push(`${name}: ${ref}`);
    }
  }
}
if (missing.length) throw new Error(`Missing assets:\n${[...new Set(missing)].join('\n')}`);

const unused = Object.keys(images).filter(name => !usedImages.has(name));
if (unused.length) console.warn(`Images in site/images.json not used on the page: ${unused.join(', ')}`);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(assets, path.join(out, 'assets'), {
  recursive: true,
  filter: source => !path.basename(source).startsWith('.'),
});
for (const [name, text] of Object.entries(pages)) await writeFile(path.join(out, name), text);

const size = async dir => {
  let total = 0;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    total += entry.isDirectory() ? await size(full) : (await stat(full)).size;
  }
  return total;
};
console.log(`Built ${Object.keys(pages).length} files and assets into dist/ (${(await size(out) / 1048576).toFixed(1)} MB).`);
