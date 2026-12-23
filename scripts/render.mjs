// Renders the site's pages from site/content.mjs. Everything is static HTML;
// site/assets/site.js only adds small enhancements (menu, copy email, active section).

const esc = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isExternal = url => /^https?:\/\//.test(url);
const safeUrl = url => {
  if (/^(https?:\/\/|mailto:|assets\/|#|\.\/)/.test(url)) return url;
  throw new Error(`Refusing unexpected link: ${url}`);
};
const a = (url, text, className = '') => {
  const external = isExternal(url) && !url.startsWith('https://codesagar.github.io/');
  return `<a href="${esc(safeUrl(url))}"${className ? ` class="${className}"` : ''}${external ? ' rel="noopener"' : ''}>${text}</a>`;
};
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';

const ICONS = {
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  scan: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/><path d="M8.5 11h5"/>',
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M4 7.5l8 4.5 8-4.5"/><path d="M12 12v9"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2"/>',
  stack: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.4L7 21l5-2.8 5 2.8-1.6-7.6"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
const icon = (name, className = 'icon') =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

function pictureFactory(images) {
  const used = new Set();
  const picture = (name, { alt, sizes = '100vw', className = '', eager = false, position } = {}) => {
    const image = images[name];
    if (!image) throw new Error(`Unknown image "${name}". Add it to media/ and run scripts/optimize-images.py.`);
    used.add(name);
    const srcset = image.widths.map(w => `assets/img/${name}-${w}.webp ${w}w`).join(', ');
    const style = position ? ` style="object-position:${esc(position)}"` : '';
    const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<picture${className ? ` class="${className}"` : ''}><source type="image/webp" srcset="${srcset}" sizes="${esc(sizes)}"><img src="assets/img/${name}-${image.fallback}.jpg" width="${image.width}" height="${image.height}" alt="${esc(alt)}" ${loading} decoding="async"${style}></picture>`;
  };
  picture.used = used;
  return picture;
}

function head(content, { title, description, path = '', robots, versions }) {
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
<meta name="theme-color" content="#f5f1e7">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(site.name)}: AI security &amp; safety">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}assets/og-card.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(`${site.name}, ${site.jobTitle} at ${site.employer}`)}">
<meta property="profile:first_name" content="Sagar">
<meta property="profile:last_name" content="Patel">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
${contact.profiles.map(p => `<link rel="me" href="${p.url}">`).join('\n')}
<link rel="stylesheet" href="assets/site.css?v=${versions.css}">
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>
<script>document.documentElement.classList.add('js')</script>
<script defer src="assets/site.js?v=${versions.js}"></script>
</head>`;
}

function header(content, { home = true } = {}) {
  const { site, nav } = content;
  const prefix = home ? '' : './';
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="wordmark" href="./">${esc(site.name)}</a>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav">${icon('menu')}<span>Menu</span></button>
    <nav id="site-nav" class="site-nav" aria-label="Sections">
      ${nav.map(item => `<a href="${prefix}${item.href}">${esc(item.label)}</a>`).join('\n      ')}
      <a class="nav-resume" href="${site.resume}">${icon('file')}Résumé</a>
    </nav>
  </div>
</header>`;
}

function renderHero(content, picture) {
  const { site, hero } = content;
  return `<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">${esc(hero.eyebrow)}</p>
      <h1 id="hero-title">${hero.headline.map(line => `<span>${esc(line)}</span>`).join(' ')}</h1>
      <p class="standfirst">${esc(hero.standfirst)}</p>
      <p class="hero-aside">${esc(hero.aside)}</p>
      <div class="actions">
        <a class="button primary" href="#work">See my work <span aria-hidden="true">↓</span></a>
        <a class="button" href="${site.resume}">${icon('file')}Résumé (PDF)</a>
        <a class="button" href="mailto:${site.email}">${icon('mail')}Email me</a>
      </div>
    </div>
    <figure class="hero-photo">
      ${picture(site.portrait, { alt: hero.photoAlt, sizes: '(max-width: 860px) 240px, 420px', eager: true })}
      <figcaption><strong>${esc(site.name)}</strong><span>${esc(site.location)}</span></figcaption>
    </figure>
  </div>
  <div class="wrap">
    <dl class="stats">
      ${hero.stats.map(s => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('\n      ')}
    </dl>
  </div>
</section>
<section class="featured-at" aria-label="${esc(content.featuredAt.label)}">
  <div class="wrap">
    <p class="micro">${esc(content.featuredAt.label)}</p>
    <ul>${content.featuredAt.names.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
  </div>
</section>`;
}

function renderWork(content) {
  const { work } = content;
  const byId = Object.fromEntries(work.projects.map(p => [p.id, p]));
  return `<section class="work dark" id="work" aria-labelledby="work-title">
  <div class="wrap">
    <div class="section-head">
      <p class="eyebrow">${esc(content.site.team)}</p>
      <h2 id="work-title">${esc(work.title)}</h2>
      <p class="lede">${esc(work.intro)}</p>
    </div>
    <figure class="flow">
      <figcaption class="micro">${esc(work.flowTitle)}</figcaption>
      <ol>
        ${work.flow
          .map(
            (f, i) => `<li>
          <span class="flow-step"><span class="flow-num">${i + 1}</span>${esc(f.step)}</span>
          <p>${esc(f.text)}</p>
          <p class="flow-links">${f.projects.map(id => `<a href="#project-${id}">${esc(byId[id].title)}</a>`).join('')}</p>
        </li>`,
          )
          .join('\n        ')}
      </ol>
    </figure>
    <div class="project-grid">
      ${work.projects
        .map(
          p => `<article class="project" id="project-${p.id}">
        <div class="project-top">${icon(p.icon, 'project-icon')}<p class="kicker">${esc(p.kicker)}</p></div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <details class="project-more" open>
          <summary><span class="when-closed">More detail</span><span class="when-open">Less detail</span></summary>
          <ul>${p.points.map(pt => `<li>${esc(pt)}</li>`).join('')}</ul>
        </details>
        <p class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p>
      </article>`,
        )
        .join('\n      ')}
    </div>
    <div class="recognition">
      <h3 class="micro">${esc(work.recognitionTitle)}</h3>
      <ul>
        ${work.recognition.map(r => `<li>${icon('award')}<div><strong>${esc(r.title)}</strong><span>${esc(r.text)}</span></div></li>`).join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;
}

function renderResearch(content, picture) {
  const { research } = content;
  const f = research.featured;
  return `<section class="research" id="research" aria-labelledby="research-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="research-title">${esc(research.title)}</h2>
      <p class="lede">${esc(research.intro)}</p>
    </div>
    <article class="study">
      <div class="study-copy">
        <p class="kicker">${esc(f.kicker)}</p>
        <h3>${esc(f.title)}<span>${esc(f.subtitle)}</span></h3>
        <p>${esc(f.summary)}</p>
        <dl class="mini-stats">
          ${f.stats.map(s => `<div><dd>${esc(s.value)}</dd><dt>${esc(s.label)}</dt></div>`).join('\n          ')}
        </dl>
        <h4 class="micro">What I found</h4>
        <ul class="findings">${f.findings.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <p class="link-row">${f.links.map((l, i) => a(l.url, `${esc(l.label)} ${arrow}`, i === 0 ? 'button primary' : 'button')).join('')}</p>
      </div>
      <a class="study-shot" href="${f.links[0].url}" tabindex="-1" aria-hidden="true">${picture(f.image, { alt: '', sizes: '(max-width: 900px) 92vw, 520px' })}</a>
    </article>
    <div class="pubs">
      <h3 class="micro">Papers and reports</h3>
      <ol>
        ${research.publications
          .map(
            p => `<li>
          <span class="pub-year">${esc(p.year)}</span>
          <div>
            <p class="pub-venue">${esc(p.venue)}</p>
            <h4>${a(p.url, esc(p.title))}</h4>
            <p class="pub-note">${esc(p.note)} · ${a(p.url, `${esc(p.cta)} ${arrow}`)}</p>
          </div>
        </li>`,
          )
          .join('\n        ')}
      </ol>
      <aside class="open-work">
        <h3>${esc(research.open.title)}</h3>
        <p>${esc(research.open.text)}</p>
        ${a(research.open.url, `${esc(research.open.cta)} ${arrow}`, 'text-link')}
      </aside>
    </div>
  </div>
</section>`;
}

function renderSpeaking(content, picture) {
  const { speaking } = content;
  const f = speaking.featured;
  const t = speaking.teaching;
  return `<section class="speaking tinted" id="speaking" aria-labelledby="speaking-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="speaking-title">${esc(speaking.title)}</h2>
      <p class="lede">${esc(speaking.intro)}</p>
    </div>
    <article class="feature-talk">
      ${picture(f.image, { alt: f.imageAlt, sizes: '(max-width: 900px) 92vw, 560px', className: 'feature-talk-art' })}
      <div>
        <p class="kicker">${esc(f.kicker)}</p>
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.summary)}</p>
        ${a(f.url, `${esc(f.cta)} ${arrow}`, 'text-link')}
      </div>
    </article>
    <ul class="talks">
      ${speaking.talks
        .map(
          tk => `<li>
        ${picture(tk.image, { alt: tk.imageAlt, sizes: '(max-width: 600px) 92vw, (max-width: 1000px) 45vw, 260px', position: tk.position })}
        <div>
          <p class="kicker">${esc(tk.event)}</p>
          <h3>${tk.url ? a(tk.url, esc(tk.title)) : esc(tk.title)}</h3>
          <p class="talk-meta">${esc(tk.role)} · ${esc(tk.date)}</p>
        </div>
      </li>`,
        )
        .join('\n      ')}
    </ul>
    <div class="teaching">
      <div class="teaching-copy">
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.text)}</p>
      </div>
      <div class="mosaic mosaic-5">
        ${t.photos.map(p => picture(p.image, { alt: p.alt, sizes: '(max-width: 760px) 46vw, 340px', position: p.position })).join('\n        ')}
      </div>
    </div>
  </div>
</section>`;
}

function renderExperience(content) {
  const { experience } = content;
  return `<section class="experience" id="experience" aria-labelledby="experience-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="experience-title">${esc(experience.title)}</h2>
    </div>
    <ol class="timeline">
      ${experience.roles
        .map(
          r => `<li${r.current ? ' class="current"' : ''}>
        <p class="when">${esc(r.dates)}</p>
        <div>
          <h3>${esc(r.role)}</h3>
          <p class="org">${esc(r.org)}</p>
          <p>${esc(r.text)}</p>
        </div>
      </li>`,
        )
        .join('\n      ')}
    </ol>
    <div class="credentials">
      <section aria-labelledby="education-title">
        <h3 class="micro" id="education-title">${esc(experience.educationTitle)}</h3>
        <ul class="edu">
          ${experience.education.map(e => `<li><strong>${esc(e.title)}</strong><span>${esc(e.place)}</span><span class="dates">${esc(e.dates)}</span></li>`).join('\n          ')}
        </ul>
      </section>
      <section aria-labelledby="credentials-title">
        <h3 class="micro" id="credentials-title">${esc(experience.credentialsTitle)}</h3>
        <ul class="certs">
          ${experience.credentials.map(c => `<li>${c.url ? a(c.url, `${esc(c.title)} ${arrow}`) : esc(c.title)}</li>`).join('\n          ')}
        </ul>
      </section>
    </div>
  </div>
</section>`;
}

function renderProjects(content, picture) {
  const { projects } = content;
  return `<section class="projects tinted-2" id="projects" aria-labelledby="projects-title">
  <div class="wrap">
    <div class="projects-head">
      <div class="section-head">
        <h2 id="projects-title">${esc(projects.title)}</h2>
        <p class="lede">${esc(projects.intro)}</p>
      </div>
      <div class="dogs">
        ${projects.dogs.map(d => `<figure>${picture(d.image, { alt: d.alt, sizes: '200px' })}<figcaption>${esc(d.name)}</figcaption></figure>`).join('\n        ')}
      </div>
    </div>
    <div class="cards">
      ${projects.items
        .map(
          item => `<article class="card">
        <a class="card-shot" href="${item.url}" tabindex="-1" aria-hidden="true">${picture(item.image, { alt: '', sizes: '(max-width: 760px) 92vw, 380px' })}</a>
        <div class="card-body">
          <h3>${a(item.url, esc(item.title))}</h3>
          <p>${esc(item.text)}</p>
          ${a(item.url, `${esc(item.cta)} ${arrow}`, 'text-link')}
        </div>
      </article>`,
        )
        .join('\n      ')}
    </div>
  </div>
</section>`;
}

function renderAbout(content, picture) {
  const { about } = content;
  const w = about.workstation;
  const s = about.sports;
  return `<section class="about" id="about" aria-labelledby="about-title">
  <div class="wrap">
    <div class="section-head">
      <h2 id="about-title">${esc(about.title)}</h2>
    </div>
    <article class="workstation">
      ${picture(w.image, { alt: w.imageAlt, sizes: '(max-width: 900px) 92vw, 600px' })}
      <div>
        <h3>${esc(w.title)}</h3>
        <p>${esc(w.text)}</p>
        <div class="hardware">
          ${w.systems
            .map(
              sys => `<div>
            <h4>${esc(sys.name)}</h4>
            <dl>${sys.specs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          </div>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </article>
    <article class="sports">
      <div class="sports-copy">
        <h3>${esc(s.title)}</h3>
        ${s.text.map(p => `<p>${esc(p)}</p>`).join('\n        ')}
      </div>
      <div class="mosaic mosaic-sports">
        ${s.photos.map(p => `<figure>${picture(p.image, { alt: p.alt, sizes: '(max-width: 760px) 46vw, 300px', position: p.position })}<figcaption>${esc(p.caption)}</figcaption></figure>`).join('\n        ')}
      </div>
    </article>
  </div>
</section>`;
}

function footer(content) {
  const { site, contact } = content;
  return `<footer class="site-footer dark" id="contact" aria-labelledby="contact-title">
  <div class="wrap">
    <h2 id="contact-title">${esc(contact.title)}</h2>
    <p class="lede">${esc(contact.text)}</p>
    <div class="email-row">
      <a class="email" href="mailto:${site.email}">${icon('mail')}<span>${esc(site.email)}</span></a>
      <button class="copy-email" type="button" data-copy="${esc(site.email)}" hidden>${icon('copy')}<span>Copy</span></button>
    </div>
    <div class="actions">
      <a class="button light" href="${site.resume}">${icon('file')}Download my résumé (PDF)</a>
    </div>
    <ul class="profiles">
      ${contact.profiles.map(p => `<li>${a(p.url, `${esc(p.label)} ${arrow}`)}</li>`).join('\n      ')}
    </ul>
    <div class="colophon">
      <span>© ${site.updatedISO.slice(0, 4)} ${esc(site.name)} · ${esc(site.location)}</span>
      <span>Last updated ${esc(site.updated)}</span>
      <a href="#main">Back to top ↑</a>
    </div>
  </div>
</footer>`;
}

export function renderHome(content, images, versions) {
  const picture = pictureFactory(images);
  const html = `${head(content, { title: content.site.title, description: content.site.description, versions })}
<body>
${header(content)}
<main id="main">
${renderHero(content, picture)}
${renderWork(content)}
${renderResearch(content, picture)}
${renderSpeaking(content, picture)}
${renderExperience(content)}
${renderProjects(content, picture)}
${renderAbout(content, picture)}
</main>
${footer(content)}
</body>
</html>
`;
  return { html, usedImages: picture.used };
}

export function renderNotFound(content, versions) {
  const { site } = content;
  const places = [
    ['Home', './'],
    ['Silent Failures study', 'https://codesagar.github.io/silent-failures/'],
    ['Neet & Buddy Chronicles', 'https://codesagar.github.io/nbc/'],
    ['Barkour', 'https://codesagar.github.io/barkour/'],
    ['CISSP Buddy', 'https://codesagar.github.io/cissp-buddy/'],
  ];
  // 404 pages are served from any missing path, so every URL here is absolute.
  return `${head(content, { title: `Page not found · ${site.name}`, description: site.description, robots: 'noindex', versions })
    .replace(/href="assets\//g, `href="${site.url}assets/`)
    .replace(/src="assets\//g, `src="${site.url}assets/`)}
<body>
<main id="main" class="not-found">
  <div class="wrap">
    <p class="eyebrow">404 · Page not found</p>
    <h1>Even a sniffer dog couldn’t find this page.</h1>
    <p class="lede">The link may be old or mistyped. These are good places to pick up the trail:</p>
    <ul>${places.map(([label, url]) => `<li><a href="${url === './' ? site.url : url}">${esc(label)}</a></li>`).join('')}</ul>
  </div>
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
