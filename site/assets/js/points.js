// The desktop page: gives each view its figure as it scrolls into place.
import { HUES, TAU, fract } from './shared.js';
import { Dots, hex, loadColors } from './engine.js';
import { FIGURES, PLACES, SHARES, loadRuns, spots } from './figures.js';
import { Backdrop } from './backdrop.js';

const file = name => new URL(`../points/${name}`, import.meta.url).href;

export const start = () => {
  const N = 30000,
    root = document.documentElement,
    lb = document.getElementById('lb'),
    map = document.getElementById('map'),
    wrap = document.querySelector('main'),
    d = Dots(document.getElementById('gl'), N);

  // Without WebGL, the home view shows the photo and the six links in place of the drawing
  const plain = () => {
    root.classList.remove('drawn');
    root.classList.add('plain');
    const f = document.querySelector('.hero figure').cloneNode(true);
    f.querySelector('source').sizes = '440px';
    document.querySelector('.hero>.slot').prepend(f);
  };
  if (!d) return plain();

  root.classList.add('drawn');

  const hues = new Float32Array(3 * N);

  {
    let j = 0;
    PLACES.forEach(([k], i) => {
      const h = hex(HUES[k][0]);
      for (let q = 0; q < SHARES[i]; q++, j++) hues.set(h, 3 * d.ix[j]);
    });
    for (; j < N; j++) hues.set(hex('#6d7682'), 3 * d.ix[j]);
  }

  // The background keeps clear of the portrait and the places around it
  const bg = Backdrop(document.getElementById('bg'), () => {
    const o = [];
    document.querySelectorAll('[data-f=map]>.slot').forEach(e => {
      const r = e.getBoundingClientRect();
      if (!r.width) return;
      const q = spots({ x: r.left, y: r.top + scrollY, w: r.width, h: r.height }),
        b = q.bust,
        u = b.h / 9.59;
      q.o
        .slice(1)
        .forEach(s =>
          o.push([s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r], [s.x - 108, s.y + s.r, s.x + 108, s.y + s.r + 44]),
        );
      o.push(
        [b.x + 2.6 * u, b.y, b.x + 8 * u, b.y + 6.6 * u],
        [b.x + 1.6 * u, b.y + 7 * u, b.x + 7.2 * u, b.y + b.h],
        [b.x, b.y + 8.3 * u, b.x + b.w, b.y + b.h],
      );
    });
    return o;
  });

  d.onrun = v => bg.run(v);

  d.m0 = d.tm0 = 1;

  d.swirl = 0.5;

  d.lock = true;

  d.push = 70;

  const tps = [...document.querySelectorAll('.tp')],
    links = [...map.querySelectorAll('a')],
    heads = [...document.querySelectorAll('header nav a')],
    shown = t => t.getClientRects().length > 0;

  let cur = null;

  const zone = t => t.querySelector(':scope>.slot,:scope>.db>.slot') || t,
    box = t => {
      const m = t.dataset.f === 'map',
        r = zone(t).getBoundingClientRect();
      return {
        x: r.left + scrollX,
        y: r.top + scrollY,
        w: r.width,
        h: r.height - (m || t.matches('.nocap,.bare') ? 0 : t.id === 'professional-tp' ? 66 : 92),
      };
    };

  // Bring in the figure of a view
  const go = (t, force, fresh) => {
    if (t === cur && !force) return;
    const same = t === cur && !fresh;
    cur && cur.classList.remove('lit');
    cur = t;
    t.classList.add('lit');
    if (!same) {
      d.since = 0;
      delete t.dataset.t0;
    }
    const [k, o] = t.dataset.f.split(/:(.*)/),
      B = box(t),
      r = ((d.jmp = 0), FIGURES[k](d, d.ix, B, o, 0, t)),
      sc = t.closest('section'),
      id = sc.dataset.tone || sc.id;
    d.live = r.live || null;
    d.fast = r.fast || 1;
    d.wob = r.wob || 0.6;
    d.canJump = r.jump;
    if (r.hues || r.map) d.hue(r.hues || hues);
    d.size = r.size || 2;
    d.tm0 = r.map || r.hues ? 1 : 0;
    const h = HUES[id];
    d.tpal = [...hex(h[0]), ...hex(h[1]), ...hex(h[2])];
    if (!d.pal0) {
      d.pal = d.tpal.slice();
      d.pal0 = 1;
    }
    root.dataset.tone = id;
    bg.tone(id);
    {
      const key = sc.id;
      for (const a of heads) {
        const on = a.hash === '#' + key;
        on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        if (on) a.style.setProperty('--h', HUES[id][0]);
      }
    }
    lb.className = '';
    lb.innerHTML = '';
    for (const [x, y, s, c] of r.labels || []) {
      const e = document.createElement('span');
      e.style.left = x + 'px';
      e.style.top = y + 'px';
      e.textContent = s;
      if (c) e.className = c;
      lb.append(e);
    }
    d.lbs = k === 'vault' ? [...lb.children] : r.lbs ? [...lb.children].slice(...r.lbs) : null;
    if (r.live && d.lbs) r.live(d.t);
    requestAnimationFrame(() => (lb.className = 'go'));
    map.classList.toggle('on', !!r.map);
    const mo = wrap.getBoundingClientRect(),
      ox = mo.left + scrollX,
      oy = mo.top + scrollY;
    if (r.map)
      PLACES.slice(1).forEach(([k], i) => {
        const a = links.find(q => q.dataset.k === k),
          s = r.spots[i + 1];
        // Variables, not left and top: only the wide layout reads them, so a window that shrinks to phone size is left alone
        a.style.setProperty('--x', s.x - ox + 'px');
        a.style.setProperty('--y', s.y - oy - s.r + 'px');
        a.style.setProperty('--r', s.r * 2 + 5 + 'px');
      });
    d.kick();
  };

  // The view closest to the middle of the window has the points
  const pick = () => {
    const H = innerHeight;
    let s = null,
      b = 1e9;
    for (const t of tps) {
      if (!shown(t)) continue;
      const r = zone(t).getBoundingClientRect(),
        q = Math.abs(r.top + r.height / 2 - H * 0.5);
      if (q < b) {
        b = q;
        s = t;
      }
    }
    s && go(s);
  };

  addEventListener('role', e => {
    FIGURES.line.hot = e.detail;
    d.kick();
  });

  const dt = document.getElementById('professional-tp');

  addEventListener('dive', () => {
    if (cur === dt) go(dt, 1, 1);
  });

  document.addEventListener('pointerdown', e => {
    if (
      d.canJump &&
      d.run &&
      cur &&
      (e.target.closest('.sr') || (zone(cur).matches('.slot') && zone(cur).contains(e.target)))
    )
      d.jmp = d.t;
  });

  // Lay everything out again when the window or the page changes size
  const lay = () => {
    d.resize();
    bg.size();
    cur && shown(cur) && go(cur, 1);
    d.kick();
  };

  let lw = innerWidth,
    lh = innerHeight,
    z = 0,
    y = 0;

  addEventListener('resize', () => {
    if (innerWidth > 900 && (innerWidth !== lw || Math.abs(innerHeight - lh) > 60)) {
      lw = innerWidth;
      lh = innerHeight;
      clearTimeout(z);
      z = setTimeout(() => {
        lay();
        pick();
      }, 60);
    }
  });

  new ResizeObserver(() => {
    clearTimeout(y);
    y = setTimeout(() => cur && innerWidth > 900 && shown(cur) && go(cur, 1), 80);
  }).observe(document.body);

  Promise.all([
    loadColors('portrait', file('portrait.webp')),
    loadColors('dogs', file('dogs.webp')),
    fetch(file('runs.bin'))
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then(loadRuns),
    document.fonts.load('600 40px Site', '0123456789@'),
  ])
    .then(() => {
      d.resize();
      const B = box(tps[0]);
      for (let i = 0; i < N; i++) {
        const a = d.sd[i] * TAU * 31,
          r = fract(d.sd[i] * 53) * B.w * 1.3;
        d.x[i] = B.x + B.w / 2 + Math.cos(a) * r;
        d.y[i] = B.y + B.h / 2 + Math.sin(a) * r;
        d.a[i] = 0;
      }
      pick();
      addEventListener(
        'scroll',
        () => {
          pick();
          d.kick();
        },
        { passive: true },
      );
    })
    .catch(plain);
};
