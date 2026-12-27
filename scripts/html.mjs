// Small helpers for writing HTML by hand.

export const esc = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const safeUrl = url => {
  if (/^(https?:\/\/|mailto:|assets\/|#|\.\/)/.test(url)) return url;
  throw new Error(`Refusing unexpected link: ${url}`);
};

export const a = (url, html, attributes = '') => {
  const external = /^https?:\/\//.test(url) && !url.startsWith('https://codesagar.github.io/');
  return `<a href="${esc(safeUrl(url))}"${attributes ? ` ${attributes}` : ''}${external ? ' rel="noopener"' : ''}>${html}</a>`;
};

// picture('name', { alt, sizes }) writes a <picture> with every width of a photo in site/assets/img.
export function pictureFactory(images) {
  const used = new Set();
  const picture = (name, { alt, sizes = '100vw', eager = false, position } = {}) => {
    const image = images[name];
    if (!image) throw new Error(`Unknown image "${name}". Add it to media/ and run scripts/optimize-images.py.`);
    used.add(name);
    const srcset = image.widths.map(w => `assets/img/${name}-${w}.webp ${w}w`).join(', ');
    const style = position ? ` style="object-position:${esc(position)}"` : '';
    const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<picture><source type="image/webp" srcset="${srcset}" sizes="${esc(sizes)}"><img src="assets/img/${name}-${image.fallback}" width="${image.width}" height="${image.height}" alt="${esc(alt)}" ${loading} decoding="async"${style}></picture>`;
  };
  picture.used = used;
  return picture;
}
