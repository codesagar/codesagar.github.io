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

// A version in each address, so that a browser never mixes files from two releases.
const scripts = (await readdir(path.join(assets, 'js'))).sort();
const hash = async files => {
  const sum = createHash('sha256');
  for (const file of files) sum.update(await readFile(path.join(assets, file)));
  return sum.digest('hex').slice(0, 10);
};
const versions = {
  css: await hash(['site.css']),
  js: await hash(scripts.map(name => `js/${name}`)),
  card: await hash(['og-card.jpg']),
};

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

// Photos in media/ that no page uses stay out of the site.
const unused = Object.keys(images).filter(name => !usedImages.has(name));
if (unused.length) console.log(`Left out, because no page uses them: ${unused.join(', ')}`);
const isUnused = file => unused.some(name => new RegExp(`^${name}-\\d+\\.\\w+$`).test(file));

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(assets, path.join(out, 'assets'), {
  recursive: true,
  filter: source => !path.basename(source).startsWith('.') && !isUnused(path.basename(source)),
});
for (const name of scripts) {
  const file = path.join(out, 'assets/js', name);
  const code = await readFile(file, 'utf8');
  await writeFile(file, code.replace(/(from |import\()'(\.\/[\w-]+\.js)'/g, `$1'$2?v=${versions.js}'`));
}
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
