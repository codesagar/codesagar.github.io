// The home page. Every word comes from site/content.mjs. On a wide window each <section> is one full view,
// and site/assets/js/points.js draws a figure into its .slot. On a phone the same markup stacks.
import { a, esc } from './html.mjs';
import { arrow, icon } from './icons.mjs';

const vh = text => `<span class="vh">${text}</span>`; // for screen readers only
const say = (html, className = '') => `<p class="say${className}">${html}</p>`; // a line in Sagar's own voice
const heading = (id, title) => `<h2 id="${id}-t">${esc(title)}</h2>`;
const section = (id, html) => `<section id="${id}" aria-labelledby="${id}-t">${html}</section>`;
const view = (className, figure, html, id = '') =>
  `<div class="tp full ${className}"${id ? ` id="${id}"` : ''} data-f="${figure}">${html}</div>`;

function profileLinks(content, names, className = '') {
  const { site, contact } = content;
  const url = label => contact.profiles.find(p => p.label === label).url;
  const links = {
    email: ['Email', `mailto:${site.email}`],
    resume: ['Résumé', site.resume],
    linkedin: ['LinkedIn', url('LinkedIn')],
    github: ['GitHub', url('GitHub')],
    scholar: [`${vh('Google ')}Scholar`, url('Google Scholar')],
    huggingface: ['Hugging Face', url('Hugging Face')],
    sessionize: ['Sessionize', url('Sessionize')],
  };
  const items = names.map(
    name => `<li class="l-${name}">${a(links[name][1], `${icon(name)}<span>${links[name][0]}</span>`)}</li>`,
  );
  return `<ul class="lk${className}">${items.join('')}</ul>`;
}

function header({ site, nav }) {
  return `<header><div class="wrap"><a class="wm" href="#home">${esc(site.name)}</a><nav aria-label="Sections">${nav
    .map(item => a(item.href, esc(item.label)))
    .join('')}</nav><button class="pz" type="button" hidden>Pause motion</button></div></header>`;
}

function certifications({ certifications: { title, items } }, picture) {
  const badge = ({ id, color, title, url }) => {
    const large = picture(`badge-${id}`, { alt: '', sizes: '180px' });
    return `<li data-k="${id}" style="--c:${color}">${a(
      url,
      picture(`badge-${id}`, { alt: '', sizes: '72px' }),
      `class="bd" aria-label="${esc(title)}, on Credly"`,
    )}<div class="pop" aria-hidden="true">${large}<div><p class="ph1">${esc(title)}</p><p class="ph2">${a(
      url,
      `See it on Credly${arrow}`,
      'tabindex="-1"',
    )}</p></div></div></li>`;
  };
  return `<div class="cs"><p class="ct" id="cs-t">${esc(title)}</p><ul aria-labelledby="cs-t">${items.map(badge).join('')}</ul></div>`;
}

function hero(content, picture) {
  const { site, hero, map } = content;
  const { total, label, recent, recentLabel } = hero.years;
  return `<section id="home" class="hero tp" data-f="map" aria-labelledby="h">
<div class="who">
<figure>${picture(site.portrait, { alt: hero.photoAlt, sizes: '(max-width:900px) 124px, 72px', eager: true, position: '50% 12%' })}</figure>
<h1 id="h">${vh(`${esc(site.name)}, `)}${esc(hero.headline)}</h1>
${say(`<b>${esc(hero.statement)}</b>`, ' me')}
<div class="xp"><p><b>${esc(label[0])}</b> ${esc(label[1]).replace('applied ', '<span class="wd">applied </span>')}</p><div class="xb" aria-hidden="true">${'<i></i>'.repeat(total)}</div><p class="x${recent}"><b>${esc(recentLabel[0])}</b> ${esc(recentLabel[1])}</p></div>
<p class="line">${esc(hero.text)}</p>
<div class="go2"><a class="cta" href="mailto:${site.email}">${icon('email')}Email me</a>${profileLinks(content, ['email', 'resume', 'linkedin', 'github', 'scholar'])}</div>
${certifications(content, picture)}
</div>
<nav id="map" aria-label="Overview">${map
    .map(({ id, label }) => `<a href="#${id}" data-k="${id}"><b>${esc(label)}${arrow}</b></a>`)
    .join('')}</nav>
<div class="slot" aria-hidden="true"></div>
<a class="cue" href="#professional"><span>${esc(hero.scrollCue)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5.5 8 10.5l5-5"/></svg></a>
</section>`;
}

// Two groups of projects. site.js shows one at a time; without it they are all on the page. Each has its own address.
function professional({ professional: { title, groups } }) {
  const project = p => `<li><a class="rl" href="#${p.id}"><b>${esc(p.label)}</b><span>${esc(p.kicker)}</span></a>
<article id="${p.id}" data-fig="${p.figure}" data-cap="${esc(p.caption || '')}"><p class="kk">${esc(p.kicker)}</p><h4${
    p.title === p.label ? ' class="same"' : ''
  }>${esc(p.title)}</h4><p class="sm">${esc(p.summary)}</p>${
    p.points.length ? `<ul class="pts">${p.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''
  }${p.links ? `<p class="links">${p.links.map(l => a(l.url, esc(l.label))).join('')}</p>` : ''}</article></li>`;
  const group = g =>
    `<div class="grp" id="${g.id}"><h3 class="gt">${esc(g.name)}</h3><ul class="pl">${g.projects.map(project).join('')}</ul></div>`;
  return section(
    'professional',
    `<span id="dives"></span>${view(
      'dvx',
      'dive',
      `<div class="dh">${heading('professional', title)}<div class="gs" role="group" aria-label="Kind of work">${groups
        .map(g => `<a href="#${g.id}" data-g="${g.id}">${esc(g.name)}</a>`)
        .join('')}</div></div>
<div class="db">${groups.map(group).join('')}<div class="slot" aria-hidden="true"><p></p></div></div>`,
      'professional-tp',
    )}`,
  );
}

// One row for each role and degree: its bar stands under its years, with its name, place and dates beside the bar.
// On a phone the years run down the page instead, newest first. Each row covers the years since the row above it,
// and draws whatever was going on then: a solid bar for a role, a dashed line for a gap.
function rail(items, index, to) {
  const top = index ? items[index - 1].years[0][0] : to;
  const bottom = items[index].years[0][0];
  const spans = items
    .flatMap(r => r.years.map(([from, until]) => ({ from: Math.max(from, bottom), to: Math.min(until, top), color: r.color })))
    .filter(s => s.to - s.from > 0.02)
    .sort((a, b) => b.to - a.to);
  const parts = [];
  let year = top;
  for (const s of spans) {
    if (year - s.to > 0.06) parts.push({ from: s.to, to: year, size: Math.min(year - s.to, 0.9) });
    parts.push({ ...s, size: s.to - s.from });
    year = s.from;
  }
  const total = parts.reduce((sum, part) => sum + part.size, 0);
  const pct = value => `${((value / total) * 100).toFixed(1)}%`;
  let y = 0;
  let html = index ? '' : '<b style="top:0">Now</b>';
  for (const part of parts) {
    const place = `top:${pct(y)};height:${pct(part.size)}`;
    html += part.color ? `<i style="${place};--c:${part.color}"></i>` : `<i class="gap" style="${place}"></i>`;
    if (part.color)
      for (let n = Math.ceil(part.to) - 1; n >= part.from - 0.001; n--)
        html += `<b style="top:${pct(y + ((part.to - n) / (part.to - part.from)) * part.size)}">${n}</b>`;
    y += part.size;
  }
  return `<span class="vt" aria-hidden="true">${html}</span>`;
}

function experience({ experience: x }) {
  const at = year => ((year - x.from) / (x.to - x.from)) * 100;
  const pct = value => `${value.toFixed(2)}%`;
  const row = (r, index, items) => {
    const start = at(r.years[0][0]);
    const end = at(r.years.at(-1)[1]);
    const bars = r.years.map(
      ([from, to]) => `<i data-band="${r.id}" data-c="${r.color}" style="left:${pct(at(from))};width:${pct(at(to) - at(from))}"></i>`,
    );
    const years = (index ? items[index - 1].years[0][0] : x.to) - r.years[0][0];
    return `<li data-k="${r.id}"${start < 25 ? ' class="rr"' : ''} style="--c:${r.color};--a:${pct(start)};--b:${pct(end)};--w:${Math.sqrt(years).toFixed(2)}">${rail(items, index, x.to)}<h4><button type="button" aria-expanded="false" aria-controls="p-${r.id}"><b>${esc(r.title)}</b><span class="og"><span class="co">${esc(r.org)}</span>${vh(', ')}<span class="dt">${esc(r.dates)}</span></span></button></h4><span class="br" aria-hidden="true">${bars.join('')}</span>
<div class="pop" id="p-${r.id}"><p class="ph1">${esc(r.title)}</p><p class="ph2${r.fullOrg ? '' : ' wd'}">${esc(r.fullOrg || r.org)}</p><ul>${r.points.map(t => `<li>${esc(t)}</li>`).join('')}</ul>${
      r.more ? `<p class="pg"><a href="${r.more.href}">${esc(r.more.label)}${arrow}</a></p>` : ''
    }</div></li>`;
  };
  const years = Array.from({ length: x.to - x.from }, (_, i) => x.from + i);
  return section(
    'experience',
    view(
      'tlf',
      'line',
      `<div class="tl"><div class="kh">${heading('experience', x.title)}<p class="hint"><span class="hh">${esc(x.hint)}</span><span class="ht">${esc(x.hintTouch)}</span></p></div>
<i class="gd" aria-hidden="true"></i><div class="era"><h3 class="gt1">${icon('case')}${esc(x.work.title)}</h3>
<ol class="cw">${x.work.items.map(row).join('')}</ol></div>
<div class="yr" aria-hidden="true">${years.map(y => `<span style="left:${pct(at(y))}"><b>${y}</b></span>`).join('')}</div>
<div class="era"><h3 class="gt1 gt2" id="learning">${icon('cap')}${esc(x.learning.title)}</h3>${say(esc(x.learning.line), ' lrn')}
<ol class="ce">${x.learning.items.map(row).join('')}</ol></div></div>`,
    ),
  );
}

function speaking({ speaking: { title, talks, teaching } }, picture) {
  const short = date => date.replace(/^(\w{3})\w*( \d+,)? /, '$1 '); // October 29, 2026 is Oct 2026 on a phone
  const talk = t => {
    const photo = picture(t.image, { alt: t.imageAlt, sizes: '(max-width:900px) 46vw, 310px', position: t.position });
    // The link opens the video on YouTube. site.js plays it in place instead, and only once it is pressed.
    const video =
      t.video &&
      a(
        `https://youtu.be/${t.video.id}?t=${t.video.start}`,
        `${photo}<span class="pb"><i></i><span>Watch${vh(` the video of ${esc(t.title)}`)}</span></span>`,
        `class="play" data-yt="${t.video.id}" data-t="${t.video.start}" data-n="${esc(t.title)}"`,
      );
    return `<li class="tk"><div class="im" data-fr="thumb">${video || photo}</div><div class="tt"><h3>${
      t.url ? a(t.url, esc(t.title)) : esc(t.title)
    }</h3><p>${esc(t.event).replace(/[A-Z]+-[A-Z]+/, '<span class="nb">$&</span>')}<span class="nw">, ${esc(short(t.date))}</span><span class="wd"><br><time>${esc(t.date)}</time></span></p></div></li>`;
  };
  const photos = teaching.photos.map(
    p => `<div class="im" data-fr="thumb">${picture(p.image, { ...p, sizes: '(max-width:900px) 92vw, 340px' })}</div>`,
  );
  return section(
    'speaking',
    view(
      'spk',
      'hours',
      `<div class="kh">${heading('speaking', title)}</div>
<ul class="talks">${talks.map(talk).join('')}</ul>
<div class="cls" id="teaching"><div class="hd"><h3><b><span class="n5">${esc(teaching.hours)}</span> ${esc(teaching.title[0])}</b> ${esc(teaching.title[1])}</h3>${say(
        `<b>${esc(teaching.statement)}</b> ${esc(teaching.text)}`,
      )}</div>${photos.join('')}</div>`,
    ),
  );
}

function projects({ projects: { title, dogs, items, workstation: w } }, picture) {
  const card = id => {
    const p = items.find(item => item.id === id);
    const photo = picture(p.image, { alt: '', sizes: '(max-width:900px) 160px, 260px', position: p.position });
    const text = p.short
      ? `<span class="wd">${esc(p.text)}</span><span class="nw">${esc(p.short)}</span>`
      : esc(p.text);
    return `<div class="sh1">${photo}<div><h3>${a(p.url, esc(p.title))}</h3><p>${text}</p></div></div>`;
  };
  const portraits = dogs.map(
    d => `<figure>${picture(d.image, { alt: d.alt, sizes: '88px' })}<figcaption>${esc(d.name)}</figcaption></figure>`,
  );
  return section(
    'projects',
    view(
      'pjv',
      'trio',
      `<div class="kh">${heading('projects', title)}</div>
<div class="p1">${card('chronicles')}<div class="dogs">${portraits.join('')}</div><div class="slot sd" aria-hidden="true"></div></div>
<div class="p3">${card('cissp')}<div class="slot sv" aria-hidden="true"></div></div>
<div class="p2">${card('barkour')}<div class="slot sr" aria-hidden="true"></div></div>
<div class="p4"><div class="sh1"><div><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p><ul class="gpu">${w.machines
        .map(m => `<li><b>${esc(m.gpu)}</b> ${esc(m.memory)}</li>`)
        .join('')}</ul></div></div><div class="wk"><div class="wb">${picture(w.image, {
        alt: w.imageAlt,
        sizes: '(max-width:900px) 92vw, 460px',
        position: w.position,
      })}</div></div></div>`,
    ),
  );
}

function about({ about: { title, statement, photos } }, picture) {
  const photo = p => {
    const tall = p.frame === 'net' || p.frame === 'track';
    const sizes = tall ? '(max-width:900px) 60vw, 330px' : '(max-width:900px) 78vw, 420px';
    return `<figure class="ph f-${p.frame}${tall ? ' tall' : ''}${p.frame === 'net' ? ' goal' : ''}"><div class="fr" data-fr="${p.frame}">${picture(
      p.image,
      { alt: p.alt, sizes, position: p.position },
    )}</div><figcaption>${esc(p.caption)}</figcaption></figure>`;
  };
  return section(
    'about',
    view(
      'spv',
      'frame',
      `<div class="kh">${heading('about', title)}${say(`<b>${esc(statement)}</b>`)}</div><div class="strip">${photos.map(photo).join('')}</div>`,
    ),
  );
}

function contact(content) {
  const { site, contact } = content;
  return `<section id="contact" class="tp" data-f="map" aria-labelledby="contact-t"><div class="tx">${heading('contact', contact.title)}<p class="lede">${esc(contact.text)}</p><p class="mail"><a href="mailto:${site.email}">${site.email}</a></p>${profileLinks(
    content,
    ['resume', 'linkedin', 'github', 'scholar', 'huggingface', 'sessionize'],
    ' big',
  )}<p class="fine">© ${site.updatedISO.slice(0, 4)} ${esc(site.name)}. Last updated ${esc(site.updated)}.</p></div><div class="slot" aria-hidden="true"></div></section>`;
}

// The video window, and the phone's top bar with its menu. All stay closed until site.js and phone.js open them.
function extras({ site, phone }) {
  return `<dialog id="yt" aria-labelledby="yt-t"><div class="yh"><p id="yt-t"></p><form method="dialog"><button>Close</button></form></div><div class="vid"></div><p class="yl"><a href="https://www.youtube.com/" rel="noopener">Open on YouTube</a></p></dialog>
<div id="bar" hidden><button type="button" popovertarget="sheet"><i></i><span class="at">${esc(site.name)}</span><span class="vh">, open the menu</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5.5 8 10.5l5-5"/></svg></button><div class="seg" aria-hidden="true">${'<i></i>'.repeat(phone.length)}</div></div>
<nav id="sheet" popover aria-label="Menu">${phone
    .map(v => `<a href="#${v.id}" data-k="${v.id}">${esc(v.label)}</a>`)
    .join('')}<button class="pz2" type="button">Pause motion</button></nav>`;
}

export const homeBody = (content, picture) => `<a class="skip" href="#main">Skip to content</a>
<canvas id="bg" aria-hidden="true"></canvas><div id="stage" aria-hidden="true"><canvas id="gl"></canvas></div><div id="lb" aria-hidden="true"></div>
${header(content)}
<main id="main" class="wrap">
${hero(content, picture)}
${professional(content)}
${experience(content)}
${speaking(content, picture)}
${projects(content, picture)}
${about(content, picture)}
${contact(content)}
</main>
${extras(content)}`;
