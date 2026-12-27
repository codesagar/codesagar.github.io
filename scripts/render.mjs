// Renders the site's pages from site/content.mjs. Everything is static HTML and works without JavaScript.
import { a, esc, pictureFactory } from './html.mjs';
import { homeBody } from './home.mjs';

// Phones load site.js, shared.js and phone.js. Wide windows load the drawings instead of phone.js.
const scriptTags = ({ js }) => {
  const preload = (name, media) =>
    `<link rel="modulepreload" href="assets/js/${name}.js?v=${js}"${media ? ` media="${media}"` : ''}>`;
  const wide = '(min-width:901px)';
  return `
<script>document.documentElement.classList.add('js')</script>
${preload('shared')}
${['points', 'engine', 'figures', 'backdrop'].map(name => preload(name, wide)).join('\n')}
${preload('phone', '(max-width:900px)')}
<script type="module" src="assets/js/site.js?v=${js}"></script>`;
};

function head(content, { title, description, path = '', robots, versions, scripts = true }) {
  const { site, contact } = content;
  const url = site.url + path;
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    image: `${site.url}assets/img/${site.portrait}-952.jpg`,
    email: `mailto:${site.email}`,
    jobTitle: site.jobTitle,
    worksFor: { '@type': 'Organization', name: site.employer, url: 'https://www.visa.com/' },
    address: { '@type': 'PostalAddress', addressLocality: 'Austin', addressRegion: 'TX', addressCountry: 'US' },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Georgia State University' },
      { '@type': 'CollegeOrUniversity', name: 'Gujarat Technological University' },
    ],
    knowsAbout: ['AI security', 'AI safety', 'Prompt injection', 'Jailbreak detection', 'AI agent containment', 'LLM evaluation', 'Machine learning', 'Retrieval-augmented generation'],
    sameAs: contact.profiles.map(p => p.url),
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">` : `<link rel="canonical" href="${url}">`}
<meta name="author" content="${esc(site.name)}">
<meta name="theme-color" content="#080a0e">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(site.name)}: AI security &amp; safety">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}assets/og-card.jpg?v=${versions.card}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(`${site.name}, ${site.jobTitle} at ${site.employer}`)}">
<meta property="profile:first_name" content="Sagar">
<meta property="profile:last_name" content="Patel">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
${contact.profiles.map(p => `<link rel="me" href="${p.url}">`).join('\n')}
<link rel="preload" href="assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/voice.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css?v=${versions.css}">
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>${scripts ? scriptTags(versions) : ''}
</head>`;
}

export function renderHome(content, images, versions) {
  const picture = pictureFactory(images);
  const { site } = content;
  const html = `${head(content, { title: site.title, description: site.description, versions })}
<body>
${homeBody(content, picture)}
</body>
</html>
`;
  return { html, usedImages: picture.used };
}

export function renderNotFound(content, versions) {
  const { site } = content;
  const places = [
    ['Home', site.url],
    ['Silent Failures study', `${site.url}silent-failures/`],
    ['Neet & Buddy Chronicles', `${site.url}nbc/`],
    ['Barkour', `${site.url}barkour/`],
    ['CISSP Buddy', `${site.url}cissp-buddy/`],
  ];
  // 404 pages are served from any missing path, so every URL here is absolute.
  return `${head(content, { title: `Page not found · ${site.name}`, description: site.description, robots: 'noindex', versions, scripts: false })
    .replace(/href="assets\//g, `href="${site.url}assets/`)}
<body>
<main id="main" class="wrap lost">
  <p class="kk">404 · Page not found</p>
  <h1>Even a sniffer dog couldn’t find this page.</h1>
  <p class="lede">The link may be old or mistyped. These are good places to pick up the trail:</p>
  <ul>${places.map(([label, url]) => `<li>${a(url, esc(label))}</li>`).join('')}</ul>
</main>
</body>
</html>
`;
}

export function renderRedirect(content) {
  const { site } = content;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(site.name)}</title>
<link rel="canonical" href="${site.url}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=./">
</head>
<body><p>This page has moved to <a href="./">${esc(site.url)}</a>.</p></body>
</html>
`;
}

export function renderSitemap(content) {
  const { site } = content;
  const urls = [site.url, `${site.url}silent-failures/`, `${site.url}nbc/`, `${site.url}barkour/`, `${site.url}cissp-buddy/`];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u, i) => `  <url><loc>${u}</loc>${i === 0 ? `<lastmod>${site.updatedISO}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
}

export const renderRobots = content => `User-agent: *\nAllow: /\n\nSitemap: ${content.site.url}sitemap.xml\n`;
