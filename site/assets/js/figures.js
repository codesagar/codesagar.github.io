// Every drawing on the desktop page, as FIGURES.name(engine, point indexes, box, option, small, view).
// A figure sends each point to its place, and can return labels, colors, and a function that moves it over time.
import { FRAMES, HUES, TAU, arcPath, band, fract, roundRect, walk } from './shared.js';
import { GA, block, clamp, disc, fit, hex, maps, pts, put, raster, smoothstep } from './engine.js';

export const FIGURES = {};

const cfit = B => ({ w: B.w, h: B.h, cx: B.x + B.w / 2, cy: B.y + B.h / 2 });

FIGURES.shield = (d, ix, B) => {
  raster('shield', 220, 220, g => {
    const p = s => {
      g.beginPath();
      g.moveTo(110, 110 - 96 * s);
      g.bezierCurveTo(140, 110 - 76 * s, 170, 110 - 70 * s, 110 + 80 * s, 110 - 66 * s);
      g.bezierCurveTo(110 + 84 * s, 140, 110 + 52 * s, 110 + 74 * s, 110, 110 + 98 * s);
      g.bezierCurveTo(110 - 52 * s, 110 + 74 * s, 110 - 84 * s, 140, 110 - 80 * s, 110 - 66 * s);
      g.bezierCurveTo(50, 110 - 70 * s, 80, 110 - 76 * s, 110, 110 - 96 * s);
      g.closePath();
    };
    p(1);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    p(0.8);
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(74, 108);
    g.lineTo(101, 136);
    g.lineTo(150, 80);
    g.stroke();
  });
  fit(d, ix, cfit(B), 'shield', () => 0);
  return {};
};

// The home view: a portrait with one place for each section around it
export const PLACES = [
  ['home', 'me'],
  ['work', 'shield'],
  ['experience', 'career'],
  ['projects', 'bulb'],
  ['research', 'net'],
  ['speaking', 'podium'],
  ['about', 'paddle'],
];
// How many points each of those drawings gets
export const SHARES = [17000, 1950, 2100, 1950, 1950, 2600, 1950];

// Bust in the middle, three places down each side. The two foundations sit at the top. The lowest pair stays clear of the shoulders.
export const spots = B => {
  const W = B.w,
    Q = B.h,
    ir = Math.min(W * 0.09, Q * 0.086, 78),
    lab = 40,
    hw = 6.75 * Math.max(14.5, Math.min(17, innerWidth * 0.011)),
    xo = W / 2 - Math.max(ir, hw),
    ph = Math.min(Q * 0.8, ((xo + 26 - Math.max(ir + 10, hw * 0.72)) / 0.252) * 0.93),
    ex = Math.max(0, Math.min(26, innerWidth * 0.018 - 3, 0.271 * ph + hw * 0.94 - xo)),
    u = ph / 9.59,
    x1 = 5.45 - (xo - ir * 1.1) / u,
    c1 = (6.5 + (3.7 - x1) * 0.86 - 0.36) * u - lab - ir - 10,
    all = Math.min(Q, Math.max(ph * 1.17, ph - Math.min(c1, ph - ir - lab - 4) + ir + 4 + 2 * (2 * ir + lab + 14))),
    y0 = B.y + (Q - all) * 0.5,
    bt = y0 + all - ph,
    cx = B.x + W / 2,
    low = Math.min(bt + (6.5 + (3.7 - x1) * 0.86 - 0.36) * u - lab - ir - 10, bt + ph - ir - lab - 4),
    up = y0 + ir + 4,
    mid = (low + up) / 2,
    P = [
      [-1, up],
      [-1, mid],
      [-1, low],
      [1, up],
      [1, mid],
      [1, low],
    ];
  return {
    o: [{ x: cx, y: bt + ph / 2, r: ph / 2 }].concat(
      P.map(([s, y]) => ({ x: cx + s * (xo + (y === mid ? ex : 0)), y, r: ir })),
    ),
    bust: { x: cx - 0.616 * 8.6 * u, y: bt, w: 8.6 * u, h: ph },
    s: ph,
    cx,
    cy: bt + ph * 0.4,
  };
};

FIGURES.map = (d, ix, B) => {
  const { o, bust, s, cx, cy } = spots(B),
    live = [],
    H = FIGURES.map.h || (FIGURES.map.h = new Float32Array(3 * d.N));
  let j = 0;
  PLACES.forEach(([k, f], i) => {
    const m = SHARES[i],
      q = o[i],
      ids = ix.subarray(j, j + m),
      h = hex(HUES[k][0]);
    j += m;
    if (!i) {
      FIGURES.color(d, ids, bust, 'portrait', H);
      return;
    }
    for (const z of ids) H.set(h, 3 * z);
    const t = FIGURES[f](d, ids, { x: q.x - q.r, y: q.y - q.r, w: q.r * 2, h: q.r * 2 }, 0, 1, 0, H);
    if (t.live) live.push(t.live);
  });
  for (let k = j; k < ix.length; k++) {
    put(d, ix[k], cx, cy, 0, 0);
  }
  return {
    live: t => {
      for (const f of live) f(t);
    },
    size: Math.max(1.55, s / 292),
    spots: o,
    map: 1,
    hues: H,
    wob: 0.22,
  };
};

const sym = (k, f) => (d, ix, B) => {
    raster(k, 220, 220, f);
    fit(d, ix, cfit(B), k, () => 0);
    return {};
  },
  poly = (g, p, c = 1) => {
    g.beginPath();
    p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    c && g.closePath();
  };

// A small neural network, with a pulse that runs through its layers
FIGURES.net = (d, ix, B) => {
  const X = [26, 110, 194],
    Y = [
      [58, 110, 162],
      [34, 85, 135, 186],
      [84, 136],
    ];
  raster('net', 220, 220, g => {
    g.lineWidth = 3.4;
    for (let l = 0; l < 2; l++)
      for (const a of Y[l])
        for (const b of Y[l + 1]) {
          g.beginPath();
          g.moveTo(X[l], a);
          g.lineTo(X[l + 1], b);
          g.stroke();
        }
    g.globalCompositeOperation = 'destination-out';
    Y.forEach((v, l) =>
      v.forEach(y => {
        g.beginPath();
        g.arc(X[l], y, 23, 0, 7);
        g.fill();
      }),
    );
    g.globalCompositeOperation = 'source-over';
    Y.forEach((v, l) =>
      v.forEach(y => {
        g.beginPath();
        g.arc(X[l], y, 17.5, 0, 7);
        g.fill();
      }),
    );
  });
  const f = fit(d, ix, cfit(B), 'net', () => 0),
    U = Float32Array.from(ix, i => (d.tx[i] - f.x0) / f.w);
  return {
    live: t => {
      const w = fract(t * 0.32) * 1.7 - 0.35;
      for (let q = 0; q < ix.length; q++) {
        const e = (U[q] - w) * 5.5;
        d.ta[ix[q]] = 0.74 + 0.26 * Math.exp(-e * e);
      }
    },
  };
};

// One speaker at a lectern, and the people listening
FIGURES.podium = (d, ix, B, o, mini, t, H) => {
  raster('podium', 220, 220, g => {
    g.beginPath();
    g.arc(108, 30, 20, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(68, 112);
    g.bezierCurveTo(66, 72, 78, 57, 96, 57);
    g.lineTo(120, 57);
    g.bezierCurveTo(138, 57, 150, 72, 148, 112);
    g.closePath();
    g.fill();
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(138, 74);
    g.lineTo(168, 82);
    g.lineTo(186, 54);
    g.stroke();
    g.globalCompositeOperation = 'destination-out';
    poly(g, [
      [46, 88],
      [170, 88],
      [158, 164],
      [58, 164],
    ]);
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.fillRect(54, 95, 108, 12);
    poly(g, [
      [66, 112],
      [150, 112],
      [143, 156],
      [73, 156],
    ]);
    g.fill();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(84, 95);
    g.lineTo(93, 74);
    g.stroke();
    for (const x of [20, 65, 110, 155, 200]) {
      g.beginPath();
      g.arc(x, 180, 14, 0, 7);
      g.fill();
      g.beginPath();
      g.ellipse(x, 218, 20, 19, 0, Math.PI, 0);
      g.fill();
    }
  });
  const f = fit(d, ix, cfit(B), 'podium', () => 0),
    n = ix.length,
    U = new Float32Array(n),
    V = new Float32Array(n),
    hi = hex('#ffdbe5'),
    mid = hex(HUES.speaking[0]);
  for (let q = 0; q < n; q++) {
    U[q] = (d.tx[ix[q]] - f.x0) / f.s;
    V[q] = (d.ty[ix[q]] - f.y0) / f.s;
    if (H) H.set(V[q] < 92 && U[q] < 200 ? hi : mid, 3 * ix[q]);
  }
  return {
    live: tm => {
      for (let q = 0; q < n; q++)
        if (V[q] > 162) {
          const r = Math.hypot(U[q] - 108, V[q] - 60) / 150,
            e = (fract(tm * 0.34) * 1.7 - 0.2 - (r - 0.6)) * 4.2;
          d.ta[ix[q]] = 0.55 + 0.45 * Math.exp(-e * e);
        }
    },
  };
};

// A briefcase wearing a graduation cap: work and learning together
FIGURES.career = sym('career', g => {
  g.lineWidth = 11;
  g.beginPath();
  g.roundRect(24, 96, 172, 112, 16);
  g.stroke();
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(28, 150);
  g.lineTo(92, 150);
  g.moveTo(128, 150);
  g.lineTo(192, 150);
  g.stroke();
  g.beginPath();
  g.roundRect(94, 138, 32, 26, 5);
  g.fill();
  g.globalCompositeOperation = 'destination-out';
  poly(g, [
    [110, 0],
    [214, 46],
    [110, 96],
    [6, 46],
  ]);
  g.fill();
  g.fillRect(58, 56, 104, 46);
  g.globalCompositeOperation = 'source-over';
  poly(g, [
    [110, 6],
    [200, 44],
    [110, 82],
    [20, 44],
  ]);
  g.fill();
  poly(g, [
    [64, 70],
    [110, 90],
    [156, 70],
    [156, 90],
    [110, 106],
    [64, 90],
  ]);
  g.fill();
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(190, 48);
  g.lineTo(190, 82);
  g.stroke();
  g.beginPath();
  g.arc(190, 88, 8, 0, 7);
  g.fill();
});

// A bright idea with a paw print in it
FIGURES.bulb = sym('bulb', g => {
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(80, 160);
  g.bezierCurveTo(78, 136, 40, 126, 40, 82);
  g.arc(110, 82, 70, Math.PI, 0);
  g.bezierCurveTo(180, 126, 142, 136, 140, 160);
  g.closePath();
  g.stroke();
  for (const [y, w] of [
    [178, 54],
    [194, 42],
  ]) {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(110 - w / 2, y);
    g.lineTo(110 + w / 2, y);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(110, 84);
  g.bezierCurveTo(132, 84, 146, 108, 136, 120);
  g.bezierCurveTo(126, 130, 120, 122, 110, 122);
  g.bezierCurveTo(100, 122, 94, 130, 84, 120);
  g.bezierCurveTo(74, 108, 88, 84, 110, 84);
  g.fill();
  for (const [x, y, a, b, r] of [
    [76, 76, 9, 13, -0.5],
    [96, 54, 10, 15, -0.12],
    [124, 54, 10, 15, 0.12],
    [144, 76, 9, 13, 0.5],
  ]) {
    g.beginPath();
    g.ellipse(x, y, a, b, r, 0, 7);
    g.fill();
  }
});

// A ping pong paddle that keeps its ball in the air
FIGURES.paddle = (d, ix, B, o, mini, t, H) => {
  const nb = Math.round(ix.length * 0.13),
    a = ix.subarray(0, nb),
    b = ix.subarray(nb);
  raster('paddle', 220, 220, g => {
    g.translate(92, 112);
    g.rotate(0.62);
    g.beginPath();
    g.ellipse(0, -6, 66, 72, 0, 0, 7);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-70, 46);
    g.quadraticCurveTo(0, 58, 70, 46);
    g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.beginPath();
    g.roundRect(-15, 58, 30, 62, 9);
    g.fill();
  });
  const f = fit(d, b, cfit(B), 'paddle', () => 0),
    k = f.s;
  if (H) {
    const w = hex('#fff4d6'),
      c = hex(HUES.about[1]);
    for (const i of a) H.set(w, 3 * i);
    for (const i of b) {
      const X = (d.tx[i] - f.x0) / k,
        Y = (d.ty[i] - f.y0) / k,
        q = -(X - 92) * Math.sin(0.62) + (Y - 112) * Math.cos(0.62);
      if (q > 50) H.set(hex('#e9c79a'), 3 * i);
    }
  }
  const r = 15.5 * k,
    go = tm => {
      const u = fract(tm * 0.62 + 0.42),
        h = 4 * u * (1 - u),
        x = f.x0 + (150 + 22 * h) * k,
        y = f.y0 + (56 - 44 * h) * k;
      for (let i = 0; i < nb; i++) {
        const e = r * Math.sqrt((i + 0.5) / nb),
          w = i * GA;
        put(d, a[i], x + e * Math.cos(w), y + e * Math.sin(w), 0, 1);
      }
    };
  go(d.t);
  return { live: go };
};

// A picture drawn in its own colors
FIGURES.color = (d, ix, B, k, H) => {
  const m = maps[k],
    p = pts(k, ix.length),
    n = p.length / 2,
    s = Math.min(B.w / m.w, B.h / m.h),
    x0 = B.x + (B.w - m.w * s) / 2,
    y0 = B.y + B.h - m.h * s;
  for (let j = 0; j < ix.length; j++) {
    const q = j < n ? j : (j * 7919) % n,
      X = p[2 * q],
      Y = p[2 * q + 1],
      e = j < n ? 0 : 0.5,
      i = ix[j],
      c = 3 * (Y * m.w + X);
    put(d, i, x0 + (X + 0.5 + e) * s, y0 + (Y + 0.5 + e) * s, 0, 1);
    H[3 * i] = m.C[c];
    H[3 * i + 1] = m.C[c + 1];
    H[3 * i + 2] = m.C[c + 2];
  }
};

// The study: 19,380 recorded runs, two bytes each
export const loadRuns = buffer => {
  const raw = new Uint8Array(buffer),
    n = raw.length / 2,
    K = new Uint8Array(n),
    F = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const v = raw[2 * i];
    F[i] = (v >> 3) & 7;
    K[i] = (v >> 6) & 1;
  }
  const by = (k, m) => {
    const g = Array.from({ length: m }, () => []);
    for (let i = 0; i < n; i++) g[k[i]].push(i);
    g.forEach(q => q.sort((a, b) => K[b] - K[a]));
    return g;
  };
  const rest = (d, B) => {
    for (let i = n; i < d.N; i++) put(d, i, B.x + B.w / 2, B.y + B.h / 2, 0, 0);
  };
  FIGURES.fault = (d, ix, B) => {
    const g = by(F, 6),
      gap = Math.max(5, B.w * 0.016),
      w = B.w - 5 * gap,
      h = Math.min(B.h - 28, B.w * 0.86),
      y = B.y + B.h - 26 - h,
      L = [];
    let X = B.x;
    g.forEach((q, f) => {
      const cw = (w * q.length) / n;
      block(d, q, X, y, cw, h, i => 1 - K[i]);
      L.push([X + cw / 2, y + h + 7, ['0%', '10%', '25%', '50%', '75%', '100%'][f]]);
      X += cw + gap;
    });
    rest(d, B);
    return { labels: L, size: Math.sqrt((w * h) / n) * 0.8 };
  };
};

FIGURES.dogs = (d, ix, B, o) => {
  const m = maps.dogs,
    p = pts('dogs', ix.length),
    n = p.length / 2,
    s = Math.min(B.w / m.w, (B.h - 26) / m.h),
    x0 = B.x + (B.w - m.w * s) / 2,
    y0 = B.y + B.h - 22 - m.h * s,
    H = FIGURES.dogs.h || (FIGURES.dogs.h = new Float32Array(3 * d.N));
  for (let j = 0; j < ix.length; j++) {
    const q = j < n ? j : (j * 7919) % n,
      X = p[2 * q],
      Y = p[2 * q + 1],
      e = j < n ? 0 : 0.5,
      i = ix[j],
      c = 3 * (Y * m.w + X);
    put(d, i, x0 + (X + 0.5 + e) * s, y0 + (Y + 0.5 + e) * s, 0, 1);
    H[3 * i] = m.C[c];
    H[3 * i + 1] = m.C[c + 1];
    H[3 * i + 2] = m.C[c + 2];
  }
  // Each head tilts a little, in its own time
  const n9 = ix.length,
    bx = new Float32Array(n9),
    by = new Float32Array(n9),
    W2 = new Uint8Array(n9),
    yb = y0 + m.h * s;
  for (let j = 0; j < n9; j++) {
    bx[j] = d.tx[ix[j]];
    by[j] = d.ty[ix[j]];
    W2[j] = bx[j] > x0 + 221 * s ? 1 : 0;
  }
  const px = [x0 + 92 * s, x0 + 350 * s],
    go = t => {
      const an = [
          0.03 * Math.sin(t * 0.9) + 0.014 * Math.sin(t * 2.3),
          0.026 * Math.sin(t * 0.74 + 2) + 0.012 * Math.sin(t * 1.9 + 1),
        ],
        up = [1 + 0.012 * Math.sin(t * 1.7), 1 + 0.012 * Math.sin(t * 1.5 + 1)];
      for (let j = 0; j < n9; j++) {
        const k = W2[j],
          h = yb - by[j],
          a = an[k] * Math.min(1, h / (m.h * s * 0.5));
        d.tx[ix[j]] = bx[j] + a * h + (bx[j] - px[k]) * (up[k] - 1);
        d.ty[ix[j]] = yb - h * up[k] + a * (bx[j] - px[k]);
      }
    };
  return {
    hues: H,
    live: go,
    size: s * 1.42,
    labels: [
      [x0 + 92 * s, y0 + m.h * s + 2, 'Neet', 'on'],
      [x0 + 350 * s, y0 + m.h * s + 2, 'Buddy', 'on'],
    ],
  };
};

// Barkour: two dogs drawn as jointed figures, galloping over flat ground and leaping each cactus
const smooth = (P, z = 6) => {
  const n = P.length,
    o = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n],
      b = P[i],
      c = P[(i + 1) % n],
      e = P[(i + 2) % n];
    for (let k = 0; k < z; k++) {
      const t = k / z,
        f = j =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t);
      o.push([f(0), f(1)]);
    }
  }
  return o;
};

const inP = (P, x, y) => {
  let c = 0;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i],
      [e, f] = P[j];
    if (b > y !== f > y && x < ((e - a) * (y - b)) / (f - b) + a) c = !c;
  }
  return c;
};

const area = P => {
  let a = 0;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]);
  return Math.abs(a / 2);
};

const fill = (P, n) => {
  const xs = P.map(p => p[0]),
    ys = P.map(p => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  let sp = Math.sqrt(area(P) / n / 0.866),
    o = [];
  for (let q = 0; q < 9; q++) {
    o = [];
    let r = 0;
    for (let y = y0 + sp * 0.3; y < y1; y += sp * 0.866, r++)
      for (let x = x0 + (r % 2 ? sp * 0.55 : sp * 0.05); x < x1; x += sp) if (inP(P, x, y)) o.push([x, y]);
    if (o.length >= n) break;
    sp *= 0.985;
  }
  while (o.length < n) o.push(o[o.length % Math.max(1, o.length >> 1)]);
  const k = o.length / n;
  return Array.from({ length: n }, (_, i) => o[Math.floor(i * k)]);
};

const cap2 = (L, a, b) => {
  const o = [];
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI * (0.5 + i / 8);
    o.push([a * Math.cos(t), a * Math.sin(t)]);
  }
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI * (-0.5 + i / 8);
    o.push([L + b * Math.cos(t), b * Math.sin(t)]);
  }
  return o;
};

// One gallop stride as joint angles (0 = straight down, + = forward), from foot down (0) to the next foot down (1)
const KT = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88],
  GAIT = {
    fu: [0.5, 0.02, -0.48, -0.58, -0.02, 0.62, 0.8],
    fl: [0.4, -0.06, -0.72, -1.62, -1.42, -0.3, 0.55],
    fp: [1.15, 1.35, 0.1, -2.3, -2.2, -0.7, 0.75],
    ht: [0.78, 0.28, -0.34, -0.36, 0.34, 1.0, 1.08],
    hs: [-0.05, -0.6, -1.0, -1.52, -1.28, -0.52, -0.12],
    hm: [0.42, 0.24, -0.42, -1.45, -1.0, 0.12, 0.5],
    hp: [1.2, 1.35, 0.35, -1.5, -1.1, 0.5, 1.0],
  };

const JUMP = {
  fu: [1.18, 0.62],
  fl: [0.86, -0.1],
  fp: [0.7, -0.5],
  ht: [-0.92, -0.46],
  hs: [-1.42, -1.18],
  hm: [-1.5, -1.0],
  hp: [-1.7, -1.2],
};

const per = (V, p) => {
  p = fract(p);
  const n = KT.length;
  let i = n - 1;
  while (i > 0 && KT[i] > p) i--;
  const at = j => {
      const m = ((j % n) + n) % n;
      return [KT[m] + Math.floor(j / n), V[m]];
    },
    [a, va] = at(i - 1),
    [b, vb] = at(i),
    [c, vc] = at(i + 1),
    [e, ve] = at(i + 2),
    h = c - b,
    u = (p - b) / h,
    m1 = ((vc - va) / (c - a)) * h,
    m2 = ((ve - vb) / (e - b)) * h,
    u2 = u * u,
    u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * vb + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * vc + (u3 - u2) * m2;
};

const RIG = who => {
  const N1 = who === 'Neet',
    c = N1
      ? { b: '#f0a45c', l: '#ffdcae', e: '#f3b27a', g: '#d98a45' }
      : { b: '#bcc6da', l: '#f3ead6', e: '#9fabc6', g: '#d9a66c' };
  const torso = smooth([
      [-0.62, 0.7],
      [-0.57, 0.81],
      [-0.4, 0.865],
      [-0.1, 0.845],
      [0.2, 0.865],
      [0.4, 0.92],
      [0.54, 0.86],
      [0.61, 0.7],
      [0.55, 0.52],
      [0.4, 0.42],
      [0.2, 0.43],
      [-0.05, 0.5],
      [-0.28, 0.565],
      [-0.45, 0.55],
      [-0.58, 0.59],
    ]),
    neck = smooth([
      [0.28, 0.84],
      [0.44, 1.04],
      [0.56, 1.19],
      [0.77, 1.09],
      [0.68, 0.88],
      [0.57, 0.72],
    ]);
  const skull = smooth([
      [0.54, 1.18],
      [0.57, 1.31],
      [0.69, 1.365],
      [0.81, 1.31],
      [0.86, 1.2],
      [0.8, 1.08],
      [0.67, 1.045],
      [0.57, 1.09],
    ]),
    snout = N1
      ? smooth([
          [0.76, 1.28],
          [0.88, 1.225],
          [1.02, 1.17],
          [1.065, 1.125],
          [1.02, 1.075],
          [0.88, 1.06],
          [0.76, 1.07],
        ])
      : smooth([
          [0.76, 1.3],
          [0.9, 1.25],
          [1.03, 1.205],
          [1.08, 1.14],
          [1.04, 1.02],
          [0.93, 0.955],
          [0.8, 1.0],
        ]);
  const P = [
    { b: 'b', p: torso, c: c.b },
    { b: 'b', p: neck, c: N1 ? c.b : c.e },
    {
      b: 'b',
      p: smooth([
        [0.42, 0.8],
        [0.56, 0.8],
        [0.6, 0.68],
        [0.53, 0.53],
        [0.42, 0.46],
        [0.36, 0.58],
      ]),
      c: c.l,
      w: 0.7,
    },
    { b: 'h', p: skull, c: c.b },
    { b: 'h', p: snout, c: c.l },
    ...(N1
      ? [
          {
            b: 'h',
            p: [
              [0.56, 1.27],
              [0.42, 1.62],
              [0.47, 1.67],
              [0.6, 1.6],
              [0.71, 1.34],
            ],
            c: c.e,
            w: 1.3,
          },
          {
            b: 'h',
            p: [
              [0.68, 1.33],
              [0.62, 1.66],
              [0.67, 1.7],
              [0.77, 1.58],
              [0.8, 1.32],
            ],
            c: c.e,
            w: 0.8,
            f: 0.62,
          },
        ]
      : [
          {
            b: 'e',
            p: smooth([
              [-0.08, 0.04],
              [0.06, 0.05],
              [0.1, -0.08],
              [0.07, -0.25],
              [-0.02, -0.37],
              [-0.13, -0.33],
              [-0.16, -0.17],
              [-0.13, -0.03],
            ]),
            c: c.e,
            w: 1.35,
          },
          {
            b: 'h',
            p: smooth([
              [0.6, 1.34],
              [0.66, 1.42],
              [0.76, 1.4],
              [0.8, 1.33],
              [0.7, 1.33],
            ]),
            c: c.l,
            w: 0.8,
          },
        ]),
    {
      b: 't',
      p: N1
        ? smooth([
            [0, -0.03],
            [0.1, -0.02],
            [0.22, 0.05],
            [0.33, 0.17],
            [0.38, 0.33],
            [0.355, 0.335],
            [0.29, 0.2],
            [0.19, 0.1],
            [0.08, 0.035],
            [0, 0.03],
          ])
        : smooth([
            [0, -0.045],
            [0.12, -0.05],
            [0.26, 0.02],
            [0.38, 0.15],
            [0.42, 0.33],
            [0.36, 0.4],
            [0.31, 0.24],
            [0.2, 0.12],
            [0.08, 0.05],
            [0, 0.045],
          ]),
      c: N1 ? c.b : c.e,
    },
  ];
  for (const f of [1, 0]) {
    const k = f ? 0.7 : 1,
      leg = N1 ? c.b : c.g,
      sock = N1 ? c.l : c.g;
    P.push(
      { b: 'fu' + f, p: cap2(0.25, 0.082, 0.046), c: N1 ? c.b : c.b, f: k },
      { b: 'fl' + f, p: cap2(0.26, 0.045, 0.028), c: leg, f: k, w: 1.25 },
      { b: 'fp' + f, p: cap2(0.062, 0.032, 0.027), c: sock, f: k, w: 1.4 },
      { b: 'ht' + f, p: cap2(0.24, 0.135, 0.066), c: c.b, f: k },
      { b: 'hs' + f, p: cap2(0.26, 0.062, 0.034), c: leg, f: k, w: 1.2 },
      { b: 'hm' + f, p: cap2(0.19, 0.034, 0.026), c: sock, f: k, w: 1.35 },
      { b: 'hp' + f, p: cap2(0.06, 0.031, 0.026), c: sock, f: k, w: 1.4 },
    );
  }
  return P;
};

FIGURES.run = (d, ix, B) => {
  const W = B.w,
    s = Math.min(B.h / 3.1, W / 7),
    G = B.y + B.h - 24,
    f0 = Math.min(1, ix.length / 19500),
    ND = Math.round(4700 * f0),
    H = FIGURES.run.h || (FIGURES.run.h = new Float32Array(3 * d.N).fill(0.8)),
    V = 2.9 * s,
    P = Math.max(5.6 * s, W * 0.92),
    TJ = 0.66,
    HJ = 0.7,
    dogs = [
      ['Neet', B.x + W * 0.7, 0],
      ['Buddy', B.x + W * 0.31, 0.37],
    ],
    setH = (i, h, k = 1) => {
      H[3 * i] = h[0] * k;
      H[3 * i + 1] = h[1] * k;
      H[3 * i + 2] = h[2] * k;
    };
  let j = 0;
  const rigs = dogs.map(([nm, X, ph]) => {
    const parts = RIG(nm),
      A = parts.map(q => area(q.p) * (q.w || 1) * (q.f && q.f < 1 ? 0.8 : 1)),
      T = A.reduce((a, b) => a + b),
      o = [];
    let left = ND;
    parts.forEach((q, k) => {
      const n = k === parts.length - 1 ? left : Math.round((ND * A[k]) / T);
      left -= n;
      const loc = fill(q.p, n),
        h = hex(q.c).map(v => v * (q.f || 1)),
        ids = ix.subarray(j, j + n);
      j += n;
      loc.forEach(([x, y], z) => {
        setH(ids[z], h, 0.86 + 0.14 * Math.min(1, Math.max(0, y)));
      });
      o.push({ b: q.b, ids, loc, f: q.f || 1, eye: q.b === 'h' });
    });
    return { nm, X, ph, o };
  });
  const cac = [],
    capsule = (x, y, a, b, r) => roundRect(x - r, y, 2 * r, b, r).slice(0, -1),
    shape = [
      capsule(0, 0, 0, 0.6, 0.066),
      capsule(-0.17, 0.25, 0, 0.21, 0.042),
      capsule(0.17, 0.18, 0, 0.25, 0.042),
      [
        [-0.17, 0.27],
        [0, 0.27],
        [0, 0.35],
        [-0.17, 0.35],
      ],
      [
        [0, 0.2],
        [0.17, 0.2],
        [0.17, 0.28],
        [0, 0.28],
      ],
    ],
    bone = [capsule(0, 0, 0, 0.0001, 0.0001)];
  const boneP = [
    roundRect(-0.1, -0.022, 0.2, 0.044, 0.01).slice(0, -1),
    ...[
      [-0.1, 0.028],
      [-0.1, -0.028],
      [0.1, 0.028],
      [0.1, -0.028],
    ].map(([x, y]) => arcPath(x, y, 0.04, 0, TAU).slice(0, -1)),
  ];
  const obj = (polys, n, col) => {
    const A = polys.map(area),
      T = A.reduce((a, b) => a + b);
    let left = n;
    const L = [];
    polys.forEach((p, k) => {
      const m = k === polys.length - 1 ? left : Math.round((n * A[k]) / T);
      left -= m;
      L.push(...fill(p, m));
    });
    const ids = ix.subarray(j, j + n);
    j += n;
    const h = hex(col);
    for (const i of ids) setH(i, h);
    return { ids, L };
  };
  for (let k = 0; k < 2; k++)
    cac.push([obj(shape, Math.round(900 * f0), '#7fd6a4'), obj(boneP, Math.round(330 * f0), '#fff1cf')]);
  const nG = Math.round(2300 * f0),
    nS = Math.round(700 * f0),
    nR = Math.floor((ix.length - j - nG - nS) * 0.62),
    gr = ix.subarray(j, (j += nG)),
    sp = ix.subarray(j, (j += nS)),
    rg = ix.subarray(j, (j += nR)),
    rg2 = ix.subarray(j);
  const hg = hex('#ffc28a'),
    hr = hex('#c96f4a'),
    hr2 = hex('#8d5570');
  for (const i of gr) setH(i, hg);
  for (const i of sp) setH(i, hg, 0.8);
  for (const i of rg) setH(i, hr);
  for (const i of rg2) setH(i, hr2);
  const ridge = (u, a) =>
    a
      ? 0.62 + 0.2 * Math.sin(u * 0.9) + 0.12 * Math.sin(u * 2.1 + 1) + 0.05 * Math.sin(u * 4.7)
      : 1.12 + 0.26 * Math.sin(u * 0.62 + 2) + 0.14 * Math.sin(u * 1.45);
  const edge = x => smoothstep(0, W * 0.09, x - B.x) * smoothstep(0, W * 0.09, B.x + W - x),
    jump = p => (p > 0 && p < 1 ? 4 * p * (1 - p) : 0);
  const wrapX = (i, x, y, c, a) => {
    if (Math.abs(x - d.tx[i]) > W * 0.4) {
      d.x[i] = x;
      d.y[i] = y;
      d.a[i] = 0;
    }
    put(d, i, x, y, c, a);
  };
  const go = t0 => {
    const t = t0 + 5.93,
      off = V * t;
    for (let q = 0; q < nG; q++) {
      const x = B.x + ((((d.sd[gr[q]] * 7.13 * W - off) % W) + W) % W);
      wrapX(gr[q], x, G + (q % 5 ? 0 : 1.6), 0, edge(x));
    }
    for (let q = 0; q < nS; q++) {
      const i = sp[q],
        x = B.x + ((((d.sd[i] * 11.7 * W - off * (1 + 0.12 * (q % 3))) % W) + W) % W);
      wrapX(i, x, G + 6 + (q % 3) * 6 + 3 * fract(d.sd[i] * 91), 0, 0.55 * edge(x));
    }
    for (const [set, n, pr, a] of [
      [rg, rg.length, 0.16, 1],
      [rg2, rg2.length, 0.07, 0],
    ])
      for (let q = 0; q < n; q++) {
        const i = set[q],
          x = B.x + ((q + 0.5) / n) * W,
          r = fract(d.sd[i] * 37),
          dp = q % 3 ? 0 : r * r * 0.5;
        put(
          d,
          i,
          x,
          G - (ridge(((x - B.x + off * pr) / s) * 0.9, a) - dp) * s * (a ? 0.8 : 0.95),
          0,
          (q % 3 ? 0.62 : 0.3 * (1 - r)) * edge(x),
        );
      }
    cac.forEach(([c, b], k) => {
      const span = 2 * P,
        x = B.x - 0.4 * s + ((((k * P - off) % span) + span) % span),
        vis = x < B.x + W + 0.3 * s ? 1 : 0,
        al = vis * edge(x),
        got = x < rigs[0].X + 0.62 * s;
      c.L.forEach(([u, v], q) => wrapX(c.ids[q], x + u * s, G - v * s, 0, al));
      const bob = 0.04 * Math.sin(t * 3 + k);
      b.L.forEach(([u, v], q) => {
        const ca = 0.94,
          sa = 0.34;
        wrapX(b.ids[q], x + (u * ca - v * sa) * s, G - (2.02 + bob + u * sa + v * ca) * s, 0, got ? 0 : al);
      });
    });
    rigs.forEach(({ X, ph, o, nm }) => {
      let p = -1;
      for (let k = 0; k < 2; k++) {
        const span = 2 * P,
          x = B.x - 0.4 * s + ((((k * P - off) % span) + span) % span),
          q = 0.5 - (x - X) / (V * TJ);
        if (q > 0 && q < 1) p = q;
      }
      if (d.jmp) {
        const q = (t0 - d.jmp - ph * 0.35) / TJ;
        if (q > 0 && q < 1 && p < 0) p = q;
      }
      const hy = HJ * jump(p),
        air = p > 0 ? smoothstep(0, 0.22, p) * (1 - smoothstep(0.8, 1, p)) : 0,
        f = TAU * fract((V / s / 1.72) * t + ph),
        q0 = f / TAU,
        gat = (1 - air) * (0.5 + 0.5 * Math.cos(TAU * (q0 - 0.84))),
        pit = (1 - air) * 0.06 * Math.sin(f + 0.4) + (p > 0 ? 0.3 * (0.5 - p) * 1.7 : 0),
        bob = (1 - air) * (0.028 * Math.sin(f - 1.1) + 0.012),
        cp = Math.cos(pit),
        sp2 = Math.sin(pit),
        tf = (x0, y0) => {
          const x = x0 * (1 - 0.1 * gat),
            y = y0 + 0.06 * gat * (1 - 3.4 * x0 * x0);
          return [x * cp - (y - 0.65) * sp2, 0.65 + x * sp2 + (y - 0.65) * cp + bob + hy];
        };
      const M = {};
      const nod = -pit * 0.6 + 0.06 * Math.sin(f + 1.2) * (1 - air);
      {
        const c = Math.cos(nod + pit),
          q = Math.sin(nod + pit),
          [a, b] = tf(0.62, 1.12);
        M.h = (x, y) => [a + (x - 0.62) * c - (y - 1.12) * q, b + (x - 0.62) * q + (y - 1.12) * c];
      }
      {
        const [a, b] = M.h(0.655, 1.315),
          an = -0.35 + 0.42 * Math.sin(f + 2.6) * (1 - air) - air * 1.0 * (p < 0.5 ? 0.5 : 1.2),
          c = Math.cos(an),
          q = Math.sin(an);
        M.e = (x, y) => [a + x * c - y * q, b + x * q + y * c];
      }
      {
        const [a, b] = tf(-0.58, 0.775),
          an = 0.06 + 0.24 * Math.sin(f + 0.5) + air * 0.3,
          c = Math.cos(an),
          q = Math.sin(an);
        M.t = (x, y) => [a - (x * c - y * q), b + x * q + y * c];
      }
      M.b = tf;
      const mk = (px, py, A) => {
          const S1 = Math.sin(A),
            C1 = Math.cos(A);
          return (u, v) => [px + u * S1 + v * C1, py - u * C1 + v * S1];
        },
        ang = (k, pp, far) => {
          const g = per(GAIT[k], pp);
          return g + (JUMP[k][far] - g) * air;
        };
      for (const far of [0, 1]) {
        const pf = q0 + 0.5 - far * 0.22,
          ph2 = q0 - far * 0.2,
          chain = (ks, Ls, x, y, pp) => {
            ks.forEach((k, n) => {
              const m = mk(x, y, ang(k, pp, far));
              M[k + far] = m;
              [x, y] = m(Ls[n], 0);
            });
          };
        const [fx, fy] = tf(0.4 + far * 0.05, 0.585),
          [hx, hy2] = tf(-0.44 + far * 0.06, 0.655);
        chain(['fu', 'fl', 'fp'], [0.245, 0.255, 0.05], fx, fy, pf);
        chain(['ht', 'hs', 'hm', 'hp'], [0.235, 0.255, 0.185, 0.05], hx, hy2, ph2);
      }
      for (const g of o) {
        const m = M[g.b];
        for (let z = 0; z < g.ids.length; z++) {
          const [x, y] = g.loc[z],
            [u, v] = m(x, y),
            e =
              (g.eye && (x - 0.795) * (x - 0.795) + (y - 1.225) * (y - 1.225) < 0.00085) ||
              (g.eye && x > 1.035 && y > 1.09 && y < 1.17);
          put(d, g.ids[z], X + u * s, G - Math.max(0.012, v) * s, 0, e ? 0 : 1);
        }
      }
    });
  };
  go(d.t);
  return { live: go, hues: H, fast: 7, size: Math.max(1.55, s * 0.0165), jump: 1 };
};

// CISSP Buddy: a safe with one bolt for each of the course's eight domains, and its 90 lessons inside
const DOM = [
  'Risk\nmanagement',
  'Asset\nsecurity',
  'Security\narchitecture',
  'Network\nsecurity',
  'IAM',
  'Assessment',
  'Security\noperations',
  'Software\nsecurity',
];

FIGURES.vault = (d, ix, B) => {
  const n = ix.length,
    R = Math.min((B.h - 10) / 2.14, (B.w - 2 * 98) / 2, 230),
    cx = B.x + B.w / 2,
    cy = B.y + (B.h - 2.1 * R) / 2 + R,
    H = FIGURES.vault.h || (FIGURES.vault.h = new Float32Array(3 * d.N)),
    X = new Float32Array(n),
    Y = new Float32Array(n),
    G = new Uint8Array(n),
    K = new Float32Array(n),
    f = n / 10700,
    steel = hex('#8d9bb4'),
    pale = hex('#c3cede'),
    brass = hex('#ffb35c'),
    warm = hex('#ffe2a8'),
    ly = [-0.78, -0.27, 0.27, 0.78],
    A = k => ((-67.5 + 45 * k) * Math.PI) / 180,
    L = [];
  let j = 0;
  const add = (m, g, h, fn, al = 1) => {
    m = Math.round(m * f);
    for (let q = 0; q < m && j < n; q++, j++) {
      const [x, y] = fn((q + 0.5) / m, q, m);
      X[j] = x;
      Y[j] = y;
      G[j] = g;
      K[j] = al;
      H.set(h, 3 * ix[j]);
    }
  };
  const ring = (m, g, h, a, b, rows, al) =>
    add(
      m,
      g,
      h,
      (u, q, M) => {
        const w = q % rows,
          z = ((Math.floor(q / rows) + 0.5 * (w % 2)) / Math.ceil(M / rows)) * TAU,
          r = rows > 1 ? a + ((b - a) * w) / (rows - 1) : a;
        return [Math.cos(z) * r, Math.sin(z) * r];
      },
      al,
    );
  const box = (x0, y0, x1, y1, r) => {
    const P = walk(roundRect(x0 * 600, y0 * 600, (x1 - x0) * 600, (y1 - y0) * 600, r * 600));
    return (u, o) => {
      const p = 4 * Math.min(P.n, Math.round(u * P.n));
      return [P.X[p] / 600 + P.X[p + 2] * o, P.X[p + 1] / 600 + P.X[p + 3] * o];
    };
  };
  // groups: 0 body, 1 frame, 2 inside, 3 door, 4 wheel, 5 back of the door, 10+ bolts, 20+ lamps
  {
    const w = box(-1, -1, 1, 1, 0.13);
    add(1750, 0, steel, (u, q) => w(u, -(q % 4) * 0.017));
    const i = box(-0.9, -0.9, 0.9, 0.9, 0.07);
    add(380, 0, steel, u => i(u, 0), 0.55);
    add(
      520,
      0,
      steel,
      (u, q) => {
        let x,
          y,
          z = q * 7 + 1;
        do {
          x = fract(z * 0.7548776662) * 1.7 - 0.85;
          y = fract(z * 0.5698402911) * 1.7 - 0.85;
          z += 5003;
        } while (x * x + y * y < 0.79);
        return [x, y];
      },
      0.3,
    );
  }
  for (const s of [-1, 1])
    add(150, 0, steel, (u, q) => [s * 0.62 + ((q % 15) / 14 - 0.5) * 0.3, 1.03 + (Math.floor(q / 15) / 9) * 0.07], 0.9);
  for (const s of [-1, 1])
    add(150, 0, pale, (u, q) => [
      -0.895 + ((q % 7) / 6) * 0.1,
      s * 0.525 + ((Math.floor(q / 7) + 0.5) / 21 - 0.5) * 0.26,
    ]);
  ring(760, 1, pale, 0.8, 0.835, 2, 0.95);
  {
    const S9 = [];
    [4, 6, 10, 10, 10, 10, 10, 10, 10, 6, 4].forEach((w, r) => {
      for (let q = 0; q < w; q++) S9.push([q - (w - 1) / 2, r - 5]);
    });
    add(1530, 2, warm, (u, q, M) => {
      const k = q % S9.length,
        z = Math.floor(q / S9.length);
      return [S9[k][0] * 0.121 + ((z % 4) - 1.5) * 0.021, S9[k][1] * 0.121 + (Math.floor(z / 4) - 1.5) * 0.021];
    });
  }
  ring(1250, 3, steel, 0.665, 0.745, 5, 1);
  ring(230, 3, pale, 0.5, 0.5, 1, 0.9);
  add(
    520,
    3,
    steel,
    (u, q) => {
      const r = 0.49 * Math.sqrt(u);
      return [Math.cos(q * GA) * r, Math.sin(q * GA) * r];
    },
    0.22,
  );
  ring(430, 5, steel, 0.735, 0.745, 2, 0.8);
  ring(520, 4, brass, 0.285, 0.33, 3, 1);
  for (let k = 0; k < 5; k++) {
    const a = (k * TAU) / 5 - Math.PI / 2,
      c = Math.cos(a),
      s = Math.sin(a);
    add(126, 4, brass, (u, q) => {
      const v = 0.07 + (0.37 * (Math.floor(q / 3) + 0.5)) / 42,
        o = ((q % 3) - 1) * 0.018;
      return [c * v - s * o, s * v + c * o];
    });
    add(52, 4, warm, (u, q) => {
      const r = 0.052 * Math.sqrt(u);
      return [c * 0.455 + Math.cos(q * GA) * r, s * 0.455 + Math.sin(q * GA) * r];
    });
  }
  add(130, 4, warm, (u, q) => {
    const r = 0.085 * Math.sqrt(u);
    return [Math.cos(q * GA) * r, Math.sin(q * GA) * r];
  });
  for (let k = 0; k < 8; k++)
    add(112, 10 + k, warm, (u, q) => [((q % 7) / 6 - 0.5) * 0.125, 0.6 + ((Math.floor(q / 7) + 0.5) / 16) * 0.31]);
  for (let k = 0; k < 8; k++) {
    const s = k < 4 ? 1 : -1,
      y = ly[k < 4 ? k : 7 - k];
    add(34, 20 + k, warm, (u, q) => {
      const r = 0.034 * Math.sqrt(u);
      return [s * 0.9 + Math.cos(q * GA) * r + s * 0.0, y + Math.sin(q * GA) * r];
    });
    const nm = DOM[k];
    L.push([cx + s * (R + 13), cy + y * R - (nm.includes('\n') ? 19 : 10), nm, s > 0 ? 'l' : 'r']);
  }
  const nn = j;
  for (; j < n; j++) G[j] = 99;
  const T = 0.78,
    SP = 1.3,
    SW = 1.7,
    HO = 4.6,
    CL = 1.3,
    LK = 0.9,
    t1 = 8 * T + 0.3,
    t2 = t1 + SP,
    t3 = t2 + SW,
    t4 = t3 + HO,
    t5 = t4 + CL,
    CY = t5 + LK + 1.5,
    E = 4.4,
    hx = -0.8;
  let last = -1;
  const go = t0 => {
    const u = (t0 + 3.35 * T) % CY,
      op = smoothstep(t2 - 0.25, t3, u) * (1 - smoothstep(t4, t5, u)),
      th = op * 1.2,
      co = Math.cos(th),
      si = Math.sin(th),
      lock = 1 - smoothstep(t5 + 0.05, t5 + LK * 0.6, u),
      ba = [];
    let wh = 0;
    for (let k = 0; k < 8; k++) {
      ba.push(smoothstep(k * T + 0.15, k * T + 0.6, u) * lock);
      wh += smoothstep(k * T, k * T + 0.6, u) * 0.16;
    }
    wh += smoothstep(t1, t2, u) * 3.4;
    wh *= 1 - smoothstep(t5 - 0.1, t5 + LK, u);
    const on = u < t1 ? Math.floor(u / T + 0.35) : 8,
      lit = k => u < t5 + LK * 0.4 && k < on;
    if (on + (u > t5 + LK * 0.4 ? 20 : 0) !== last && d.lbs) {
      last = on + (u > t5 + LK * 0.4 ? 20 : 0);
      d.lbs.forEach((e, k) => e.classList.toggle('on', lit(k)));
    }
    const cw = Math.cos(wh),
      sw = Math.sin(wh),
      glow = smoothstep(0.12, 0.6, op);
    for (let k = 0; k < nn; k++) {
      const g = G[k],
        i = ix[k];
      let x = X[k],
        y = Y[k],
        al = K[k],
        c = 0,
        z = 0;
      if (g < 3 || g >= 20) {
        if (g === 1 || g === 2) {
          if (op > 0.01) {
            const dx = (x - hx) / (co + (x * si) / E),
              sc = 1 / (1 - (dx * si) / E),
              yy = y / sc,
              xx = dx + hx;
            if (xx * xx + yy * yy < 0.6 && dx * si < E * 0.9) al *= g === 2 ? 0 : 0.12;
          }
          if (g === 2) al *= glow;
        } else if (g >= 20) {
          const o = lit(g - 20);
          al = o ? 1 : 0.38;
          c = o ? 1 : 0;
        }
      } else {
        if (g >= 10) {
          const b = g - 10,
            a = A(b),
            r = y - 0.2 * ba[b],
            C = Math.cos(a),
            D = Math.sin(a);
          y = D * r + C * x;
          x = C * r - D * x;
          c = ba[b] * 0.0;
          al = 0.55 + 0.45 * (1 - ba[b]);
          z = 0.05;
        } else if (g === 4) {
          const q = x * cw - y * sw;
          y = x * sw + y * cw;
          x = q;
          z = 0.17;
        } else if (g === 5) z = 0;
        else z = 0.12;
        if (op > 0.001) {
          const dx = x - hx,
            Xx = hx + dx * co - z * si,
            Z = dx * si + z * co,
            sc = 1 / (1 - Z / E);
          x = Xx * sc;
          y *= sc;
        }
      }
      put(d, i, cx + x * R, cy + y * R, c, al);
    }
    for (let k = nn; k < n; k++) put(d, ix[k], cx, cy, 0, 0);
  };
  go(d.t);
  return { labels: L, live: go, fast: 5, hues: H, size: Math.max(1.6, R * 0.0125) };
};

// Points that run around a picture
FIGURES.frame = (d, ix, B, o, mini, t) => {
  const st = [],
    g = t.querySelector('.strip'),
    z = g ? Math.max(0.6, Math.min(1, g.clientHeight / 760)) : 1;
  t.querySelectorAll('[data-fr]').forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.width)
      for (const q of FRAMES[e.dataset.fr]((r.left + scrollX) / z, (r.top + scrollY) / z, r.width / z, r.height / z)) {
        const p = q.p.map(([x, y]) => [x * z, y * z]);
        st.push({ ...q, ball: q.ball && q.ball * (0.4 + 0.6 * z), p, ...walk(p) });
      }
  });
  const want = st.map(q => (q.n0 = q.ball || q.run ? q.p && q.n : q.L * q.d)),
    T = want.reduce((a, b) => a + b),
    k = Math.min(1, ix.length / T),
    N = ix.length,
    own = new Int16Array(N).fill(-1),
    U = new Float32Array(N),
    O = new Float32Array(N);
  let j = 0;
  st.forEach((q, z) => {
    const m = Math.min(N - j, Math.round(want[z] * k));
    for (let i = 0; i < m; i++, j++) {
      own[j] = z;
      const g =
        Math.sqrt(-2 * Math.log(1 - fract(d.sd[ix[j]] * 97.3) * 0.995)) * Math.cos(TAU * fract(d.sd[ix[j]] * 61.7));
      if (q.ball) {
        U[j] = i * GA;
        O[j] = q.ball * Math.sqrt((i + 0.5) / m);
      } else if (q.bars) {
        const nb = Math.floor(q.L / 6);
        U[j] = (((i % nb) + 0.5) / nb) * q.L + (fract(d.sd[ix[j]] * 41) - 0.5) * 2;
        O[j] = fract(i * 0.7548776662);
      } else if (q.run) {
        U[j] = (q.o || 0) * q.L - q.run * Math.pow(i / m, 1.6);
        O[j] = g * 1.5 * (1 - (0.6 * i) / m);
      } else {
        U[j] = ((i + 0.5) / m) * q.L;
        O[j] = q.j > 5 ? Math.abs(g) * q.j : g * q.j;
      }
    }
  });
  const W0 = t.getBoundingClientRect();
  for (let q = j; q < N; q++) {
    const i = ix[q],
      z = st[q % st.length],
      p = 4 * (q % z.n);
    put(d, i, z.X[p], z.X[p + 1], 0, 0);
  }
  const M = j;
  const go = tm => {
    for (let q = 0; q < M; q++) {
      const z = st[own[q]],
        i = ix[q];
      if (z.v === 0 && !z.wave && !z.sway && !z.bars && go.did) continue;
      let s = z.ball ? tm * z.v : U[q] + tm * z.v;
      s = ((s % z.L) + z.L) % z.L;
      const f = (s / z.L) * z.n,
        a = Math.min(z.n - 1, f | 0),
        u = f - a,
        X = z.X,
        p = 4 * a;
      let x = X[p] + (X[p + 4] - X[p]) * u,
        y = X[p + 1] + (X[p + 5] - X[p + 1]) * u,
        nx = X[p + 2],
        ny = X[p + 3],
        o = O[q],
        al = z.a;
      if (z.ball) {
        x += Math.cos(U[q] + tm * 5) * o;
        y += Math.sin(U[q] + tm * 5) * o;
      } else {
        if (z.bars) {
          const b = Math.floor(s / 6),
            w =
              Math.pow(Math.abs(Math.sin(b * 0.21 - tm * 1.2) * Math.sin(b * 0.083 + tm * 0.6 + 1)), 0.9) *
              (0.55 + 0.45 * Math.abs(Math.sin(b * 2.4 + tm * 2.4)));
          o = (o * 2 - 1) * (0.8 + z.bars * w);
          al = 0.45 + 0.55 * w;
        }
        if (z.wave) o += z.wave[0] * Math.sin((s / z.wave[1]) * TAU + tm * z.wave[2]);
        x += nx * o;
        y += ny * o;
      }
      if (z.sway) {
        const w = Math.sin(tm * 1.3 + x * 0.03 + y * 0.02) * z.sway;
        x += w;
        y += w * 0.3;
      }
      if (z.j > 5) al *= Math.exp(-Math.abs(O[q]) / 30);
      put(d, i, x, y, z.c || 0, al);
    }
    go.did = 1;
  };
  go(d.t);
  return { live: go, fast: 3.2, size: 2 };
};

const hash = v => {
    const q = Math.sin(v * 127.1 + 311.7) * 43758.5453;
    return q - Math.floor(q);
  },
  RED = '#ff6a5e',
  BLU = '#6db4ff';

// GenAI Guard: requests cross a gate. Attacks stop there, and sensitive data comes out masked.
FIGURES.gate = (d, ix, B) => {
  const H = FIGURES.gate.h || (FIGURES.gate.h = new Float32Array(3 * d.N)),
    n = ix.length,
    h = B.h - 26,
    W = B.w,
    gx = B.x + W * 0.54,
    nw = 5200,
    NP = 62,
    per = Math.floor((n - nw) / NP),
    rows = 11,
    rh = (h - 30) / rows,
    ok = hex(HUES.work[0]),
    lt = hex('#dff7f1'),
    rd = hex(RED),
    am = hex('#ffc861'),
    st = new Int32Array(NP).fill(-1),
    L = [];
  let j = 0;
  const wall = ix.subarray(0, nw);
  for (let i = 0; i < nw; i++) {
    const u = ((i % 14) + 0.5) / 14 - 0.5,
      v = (Math.floor(i / 14) + 0.5) / (nw / 14);
    put(d, wall[i], gx + u * 17, B.y + 6 + v * (h - 12), 0, 0.9);
    H.set(ok, 3 * wall[i]);
  }
  j = nw;
  const tail = ix.subarray(nw + NP * per);
  for (const i of tail) put(d, i, gx, B.y + h / 2, 0, 0);
  const flash = new Float32Array(rows);
  const go = tm => {
    flash.fill(0);
    for (let k = 0; k < NP; k++) {
      const r = k % rows,
        sp = 0.105 + 0.05 * hash(k * 3.1),
        T = tm * sp + hash(k * 7.7) * 4 + 1,
        c = Math.floor(T),
        u = T - c,
        q = hash(k * 1.7 + c * 5.3),
        kind = q < 0.24 ? 2 : q < 0.4 ? 1 : 0,
        y = B.y + 15 + (r + 0.5) * rh + (hash(k * 9.1) - 0.5) * 4,
        ids = ix.subarray(nw + k * per, nw + (k + 1) * per);
      if (st[k] !== c) {
        st[k] = c;
        const col = kind === 2 ? rd : kind === 1 ? am : lt;
        for (const i of ids) H.set(col, 3 * i);
        FIGURES.gate.dirty = 1;
      }
      const len = kind === 1 ? 34 : 24,
        X0 = B.x - 30 + u * (W + 60),
        stop = gx - 14 - len / 2,
        hit = (stop - B.x + 30) / (W + 60);
      let x = X0,
        al = smoothstep(0, 0.06, u) * (1 - smoothstep(0.93, 1, u)),
        burst = 0;
      if (kind === 2 && u > hit) {
        x = stop;
        burst = (u - hit) / 0.14;
        al = burst < 1 ? Math.pow(1 - burst, 1.3) : 0;
        if (burst < 1) flash[r] = Math.max(flash[r], 1 - burst);
      }
      const past = X0 > gx;
      for (let i = 0; i < ids.length; i++) {
        const a = ((i % 13) + 0.5) / 13 - 0.5,
          b = (Math.floor(i / 13) + 0.5) / Math.ceil(ids.length / 13) - 0.5;
        let dx = a * len,
          dy = b * 6;
        if (kind === 1 && past) {
          const z = Math.floor((a + 0.5) * 4);
          dx = (z - 1.5) * 9 + ((a + 0.5) * 4 - z - 0.5) * 4.4;
          dy = b * 6;
        }
        if (burst) {
          dx += -burst * 22 * hash(i * 1.3 + k) + 0;
          dy += (hash(i * 2.9 + k) - 0.5) * 46 * burst;
        }
        wrapTo(d, ids[i], x + dx, y + dy, 0, al, W * 0.5);
      }
    }
    for (let i = 0; i < nw; i++) {
      const v = ((Math.floor(i / 14) + 0.5) / (nw / 14)) * rows,
        r = Math.min(rows - 1, v | 0);
      d.ta[wall[i]] = 0.62 + 0.38 * flash[r];
      d.tx[wall[i]] = gx + (((i % 14) + 0.5) / 14 - 0.5) * (17 + 7 * flash[r]);
    }
    if (FIGURES.gate.dirty) {
      FIGURES.gate.dirty = 0;
      d.rehue && d.rehue(H);
    }
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 5,
    size: 1.9,
    labels: [
      [B.x, B.y + h + 4, 'Requests', 'l'],
      [gx, B.y + h + 4, 'GenAI Guard', 'on'],
      [B.x + W, B.y + h + 4, 'AI workloads', 'r'],
    ],
  };
};

const wrapTo = (d, i, x, y, c, a, lim) => {
  if (Math.abs(x - d.tx[i]) > lim) {
    d.x[i] = x;
    d.y[i] = y;
    d.a[i] = 0;
  }
  put(d, i, x, y, c, a);
};

// Red team against blue team: agents attack, the wall decides where they can go
FIGURES.teams = (d, ix, B) => {
  const H = FIGURES.teams.h || (FIGURES.teams.h = new Float32Array(3 * d.N)),
    n = ix.length,
    h = B.h - 28,
    cx = B.x + B.w * 0.5,
    cy = B.y + h * 0.5,
    rx = Math.min(B.w * 0.335, 250),
    ry = h * 0.4,
    nw = 6400,
    nh = 1700,
    nt = 620,
    no = 420,
    NA = 22,
    rd = hex(RED),
    bl = hex(BLU),
    gn = hex('#a9f3e4'),
    gy = hex('#7c8799');
  let j = 0;
  const take = m => {
      const s = ix.subarray(j, j + m);
      j += m;
      return s;
    },
    paint = (ids, c) => {
      for (const i of ids) H.set(c, 3 * i);
    };
  const wall = take(nw),
    hub = take(nh),
    wa = new Float32Array(nw);
  paint(wall, bl);
  paint(hub, rd);
  const sq = a => {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = 3.4,
      k = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p);
    return [c * k, s * k];
  };
  for (let i = 0; i < nw; i++) {
    wa[i] = (i / nw) * TAU * 1;
  }
  const hx = cx - rx * 0.42,
    TG = [
      [0.36, -0.52],
      [0.62, 0.02],
      [0.34, 0.55],
    ].map(([a, b]) => [cx + rx * a, cy + ry * b]),
    OUT = [
      [-0.93, -0.62],
      [-0.95, 0.05],
      [-0.9, 0.7],
      [0.93, -0.66],
      [0.96, 0.06],
      [0.92, 0.68],
    ].map(([a, b]) => [cx + a * B.w * 0.5 * 0.94, cy + b * h * 0.5]);
  const box = (ids, [x, y], s, al) => {
    const c = Math.round(Math.sqrt(ids.length));
    for (let i = 0; i < ids.length; i++) {
      const u = ((i % c) + 0.5) / c - 0.5,
        v = (Math.floor(i / c) + 0.5) / Math.ceil(ids.length / c) - 0.5,
        e = Math.max(Math.abs(u), Math.abs(v));
      put(d, ids[i], x + u * s, y + v * s, 0, e > 0.36 ? al : al * 0.35);
    }
  };
  const T3 = TG.map(p => {
    const q = take(nt);
    paint(q, gn);
    return q;
  });
  OUT.forEach(p => {
    const q = take(no);
    paint(q, gy);
    box(q, p, 20, 0.55);
  });
  const per = Math.floor((n - j) / NA),
    AG = Array.from({ length: NA }, () => {
      const q = take(per);
      paint(q, rd);
      return q;
    });
  const tail = ix.subarray(j);
  for (const i of tail) put(d, i, hx, cy, 0, 0);
  const go = tm => {
    const hits = [],
      lit = [0, 0, 0];
    for (let k = 0; k < NA; k++) {
      const P = 3.6 + 1.8 * hash(k * 2.3),
        T = tm / P + hash(k * 5.9) * 3 + 1,
        c = Math.floor(T),
        u = T - c,
        q = hash(k * 3.7 + c * 7.1),
        to = q < 0.52;
      let ex,
        ey,
        g = 0;
      if (to) {
        const z = Math.floor(hash(k * 1.9 + c * 2.7) * 3);
        [ex, ey] = TG[z];
        g = z;
      } else {
        const a = hash(k * 4.3 + c * 3.3) * TAU,
          [s, t] = sq(a);
        ex = cx + s * (rx - 9);
        ey = cy + t * (ry - 9);
        g = a;
      }
      const go1 = smoothstep(0.05, 0.42, u),
        bk = smoothstep(0.6, 0.95, u),
        w = go1 * (1 - bk),
        bend = Math.sin(Math.PI * w) * 22 * (hash(k + c) - 0.5),
        nx = -(ey - cy),
        ny = ex - hx,
        nl = Math.hypot(nx, ny) || 1,
        x = hx + (ex - hx) * w + (nx / nl) * bend,
        y = cy + (ey - cy) * w + (ny / nl) * bend;
      if (to) lit[g] = Math.max(lit[g], smoothstep(0.4, 0.46, u) * (1 - smoothstep(0.6, 0.85, u)));
      else {
        const f = smoothstep(0.38, 0.44, u) * (1 - smoothstep(0.44, 0.86, u));
        if (f > 0.02) hits.push([ex, ey, f]);
      }
      const dx = ex - hx,
        dy = ey - cy,
        dl = Math.hypot(dx, dy) || 1,
        mv = u < 0.42 ? 1 : u > 0.6 && u < 0.95 ? -1 : 0;
      AG[k].forEach((i, z) => {
        const tl = Math.pow(hash(z * 1.7 + k), 2) * (mv ? 46 : 5),
          a = z * GA,
          r = 4.4 * Math.sqrt(((z % 60) + 0.5) / 60) * (1 - tl / 70);
        put(
          d,
          i,
          x - (dx / dl) * tl * mv + r * Math.cos(a),
          y - (dy / dl) * tl * mv + r * Math.sin(a),
          0,
          (w < 0.02 ? 0.25 : 0.95) * (1 - tl / 60),
        );
      });
    }
    for (let i = 0; i < nw; i++) {
      const [s, t] = sq(wa[i] + tm * 0.012),
        q5 = i % 6,
        lane = q5 < 4 ? 0 : q5 - 3,
        o = lane ? lane * 8 + 2 : (hash(i * 1.9) - 0.5) * 5;
      let x = cx + s * (rx + o),
        y = cy + t * (ry + o),
        f = 0;
      for (const [a, b, c] of hits) {
        const q = (x - a) * (x - a) + (y - b) * (y - b);
        if (q < 3200) f = Math.max(f, c * Math.exp(-q / 900));
      }
      put(d, wall[i], x + s * f * 4, y + t * f * 4, 0, (lane ? 0.34 : 0.86) + (lane ? 0.66 : 0.14) * f);
    }
    for (let i = 0; i < nh; i++) {
      const r = 24 * Math.sqrt((i + 0.5) / nh),
        a = i * GA + tm * 0.25 * (1 + r * 0.02);
      put(
        d,
        hub[i],
        hx + r * Math.cos(a),
        cy + r * Math.sin(a),
        0,
        r > 17 ? 0.95 : 0.35 + 0.3 * Math.sin(tm * 2 - r * 0.35),
      );
    }
    T3.forEach((q, z) => box(q, TG[z], 22 + 5 * lit[z], 0.6 + 0.4 * lit[z]));
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 5,
    size: 1.9,
    labels: [
      [hx, cy + 30, 'Red team agents', 'on'],
      [cx + rx * 0.4, cy + ry * 0.7, 'Approved targets'],
      [cx, cy - ry - 34, 'Blue team wall', 'on'],
      [B.x + B.w * 0.5, B.y + h + 8, 'Everything outside the wall stays out of reach'],
    ],
  };
};

const boxOf = e => {
  const r = e.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
};

// Work and learning on one line of years, one row each.
FIGURES.line = (d, ix, B, o, mini, t) => {
  const H = FIGURES.line.h || (FIGURES.line.h = new Float32Array(3 * d.N)),
    R = [...t.querySelectorAll('[data-band]')].map(e => ({ ...boxOf(e), k: e.dataset.band, c: hex(e.dataset.c) })),
    A = R.reduce((s, r) => s + r.w * r.h, 0),
    q0 = Math.min(0.23, (ix.length * 0.94) / A),
    V = [];
  let j = 0;
  // Every bar is filled with points that drift the way time runs. Nothing crosses from one row to another.
  for (const r of R) {
    const m = Math.round(r.w * r.h * q0),
      x = r.x + 4,
      w = Math.max(4, r.w - 6);
    for (let i = 0; i < m && j < ix.length; i++, j++) {
      V.push([
        r,
        fract(i * 0.7548776662),
        r.y + 2 + fract(i * 0.569840291) * (r.h - 4),
        6 / w,
        0.5 + 0.5 * hash(i * 2.3),
        x,
        w,
      ]);
      H.set(r.c, 3 * ix[j]);
    }
  }
  const own = j;
  for (; j < ix.length; j++) put(d, ix[j], B.x + hash(j) * B.w, B.y + hash(j * 1.7) * B.h, 0, 0);
  const go = tm => {
    const hot = FIGURES.line.hot || null;
    for (let i = 0; i < own; i++) {
      const [r, u, y, v, a, x, w] = V[i],
        f = fract(u + tm * v),
        z = ix[i],
        X = x + f * w;
      if (Math.abs(d.tx[z] - X) > w * 0.5 && Math.abs(d.ty[z] - y) < 2) {
        d.x[z] = X;
        d.y[z] = y;
        d.a[z] = 0;
      }
      put(d, z, X, y, 0, a * Math.min(1, (f * w) / 7, ((1 - f) * w) / 7) * (!hot ? 0.92 : r.k === hot ? 1 : 0.74));
    }
  };
  go(d.t);
  return { live: go, size: 2, fast: 3, hues: H };
};

// The personal projects, all at once: the portraits, the vault, the trail, and a border for the workstation photo
FIGURES.trio = (d, ix, B, o, mini, t) => {
  const H = FIGURES.trio.h || (FIGURES.trio.h = new Float32Array(3 * d.N)),
    n = ix.length,
    q = k => boxOf(t.querySelector(k)),
    A = ix.subarray(0, Math.round(n * 0.25)),
    V = ix.subarray(A.length, A.length + Math.round(n * 0.34)),
    C = ix.subarray(A.length + V.length, Math.round(n * 0.89)),
    F = ix.subarray(Math.round(n * 0.89)),
    g = q('.sd'),
    r1 = FIGURES.dogs(d, A, g),
    r2 = FIGURES.vault(d, V, q('.sv')),
    r3 = FIGURES.run(d, C, q('.sr')),
    e = q('.wb'),
    h0 = hex(HUES.projects[0]),
    h1 = hex(HUES.projects[1]);
  let j = 0;
  band(walk(roundRect(e.x - 7, e.y - 7, e.w + 14, e.h + 14, 16)), (x, y, h, al) => {
    if (j < F.length) {
      H.set(h ? h1 : h0, 3 * F[j]);
      put(d, F[j++], x, y, 0, al);
    }
  });
  for (; j < F.length; j++) put(d, F[j], e.x, e.y, 0, 0);
  for (const [s, h] of [
    [A, FIGURES.dogs.h],
    [V, FIGURES.vault.h],
    [C, FIGURES.run.h],
  ])
    for (const i of s) {
      H[3 * i] = h[3 * i];
      H[3 * i + 1] = h[3 * i + 1];
      H[3 * i + 2] = h[3 * i + 2];
    }
  return {
    hues: H,
    labels: [...r1.labels, ...r2.labels],
    lbs: [r1.labels.length, r1.labels.length + r2.labels.length],
    live: tm => {
      r1.live(tm);
      r2.live(tm);
      r3.live(tm);
    },
    fast: 6,
    size: Math.max(1.6, g.h / 200),
    jump: 1,
  };
};

// A voice, the full width of the page
FIGURES.hours = (d, ix, B, o, mini, t) => {
  const r = boxOf(t.querySelector('.n5')),
    k = 'h500';
  raster(k, 640, 220, (g, w, h) => {
    let z = 320,
      m;
    g.textBaseline = 'alphabetic';
    for (; ; z -= 2) {
      g.font = '600 ' + z + 'px Site,system-ui,sans-serif';
      g.letterSpacing = -0.045 * z + 'px';
      m = g.measureText('500+');
      if (
        m.actualBoundingBoxRight + m.actualBoundingBoxLeft < w - 6 &&
        m.actualBoundingBoxAscent + m.actualBoundingBoxDescent < h - 4
      )
        break;
    }
    g.fillText(
      '500+',
      3 + m.actualBoundingBoxLeft,
      h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
    );
    maps[k + 'w'] = m.actualBoundingBoxRight + m.actualBoundingBoxLeft + 6;
    maps[k + 'h'] = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 4;
  });
  const M = maps[k],
    mw = maps[k + 'w'],
    mh = maps[k + 'h'],
    q = Math.min(r.w / mw, r.h / mh),
    n = Math.min(ix.length, Math.round((mw * mh * q * q * 0.46) / 5)),
    p = pts(k, n),
    c = p.length / 2,
    X = new Float32Array(n),
    Y = new Float32Array(n),
    V = new Float32Array(n),
    W = mw * q,
    y0 = r.y + (r.h - M.h * q) / 2,
    mid = r.y + r.h / 2;
  for (let j = 0; j < n; j++) {
    const e = j % c;
    X[j] = (p[2 * e] + 0.5) * q;
    Y[j] = y0 + (p[2 * e + 1] + 0.5) * q;
    V[j] = fract(j * 0.5698402911);
  }
  for (let j = 0; j < n; j++) put(d, ix[j], r.x + X[j], Y[j], 0, 0.8 + 0.2 * V[j]);
  // The rest of the points stand around each picture as its border
  const I = [...t.querySelectorAll('.im')].map(e => {
    const b = boxOf(e);
    return walk(roundRect(b.x - 7, b.y - 7, b.w + 14, b.h + 14, 16));
  });
  let j = n;
  for (const w of I)
    band(w, (x, y, h, al) => {
      if (j < ix.length) put(d, ix[j++], x, y, h ? 0.5 : 0, al);
    });
  for (; j < ix.length; j++) put(d, ix[j], r.x + W * fract(j * 0.618), mid, 0, 0);
  return { size: Math.max(1.75, q * 2.6) };
};

const kit = (d, ix, name) => {
  const H = FIGURES[name].h || (FIGURES[name].h = new Float32Array(3 * d.N).fill(0.8));
  let j = 0;
  return {
    H,
    take: (m, c) => {
      const s = ix.subarray(j, Math.min(ix.length, j + Math.round(m)));
      j += s.length;
      if (c) for (const i of s) H.set(c, 3 * i);
      return s;
    },
    rest: (x, y) => {
      for (; j < ix.length; j++) put(d, ix[j], x, y, 0, 0);
    },
    paint: (s, c) => {
      for (const i of s) H.set(c, 3 * i);
    },
  };
};

const rowsOf = (sd, n, w, gap, lo, hi) =>
  Array.from({ length: n }, (_, r) => {
    const o = [];
    let x = 0,
      k = 0;
    while (x < w * (0.72 + 0.28 * hash(sd + r * 3.3))) {
      const l = Math.min(w - x, lo + (hi - lo) * hash(sd + r * 7.1 + k * 2.9));
      if (l < lo * 0.6) break;
      o.push([x, l]);
      x += l + gap;
      k++;
    }
    return o;
  });

const cross = (d, s, x, y, r, a) => {
  const n = s.length;
  for (let i = 0; i < n; i++) {
    const u = ((Math.floor(i / 2) + 0.5) / (n / 2)) * 2 - 1,
      g = (hash(i * 1.7) - 0.5) * 4;
    put(d, s[i], x + u * r + g * 0.7, y + (i % 2 ? 1 : -1) * u * r - g * 0.7, 0, a);
  }
};

// Jailbreak detection: the words that give the attack away lead, step by step, to a verdict that explains itself
FIGURES.reason = (d, ix, B) => {
  const K = kit(d, ix, 'reason'),
    { H, take } = K,
    g = hex(HUES.work[0]),
    lt = hex('#cfd8e6'),
    rd = hex(RED),
    W = B.w,
    h = B.h,
    lh = h * 0.052,
    A = rowsOf(4.2, 4, W * 0.8, 9, 26, 74),
    x0 = B.x + W * 0.06,
    y0 = B.y + h * 0.1,
    row = h * 0.082,
    bad = [
      [1, 2],
      [1, 3],
      [2, 0],
      [2, 1],
    ],
    isB = (r, k) => bad.some(q => q[0] === r && q[1] === k),
    live = [];
  const fr0 = take(1700, hex('#6f7c90')),
    W0 = walk(roundRect(x0 - 20, y0 - 20, W * 0.8 + 40, row * 4 + 22, 14));
  for (let i = 0; i < fr0.length; i++) {
    const p = 4 * Math.round(((i + 0.5) / fr0.length) * W0.n);
    put(d, fr0[i], W0.X[p], W0.X[p + 1], 0, 0.75);
  }
  const tw = A.flat().reduce((s, q) => s + q[1], 0),
    badX = [];
  A.forEach((ws, r) =>
    ws.forEach(([x, l], k) => {
      const b = isB(r, k),
        s = take((8200 * l) / tw, b ? rd : lt);
      block(d, s, x0 + x, y0 + r * row, l, lh, 0);
      if (b) badX.push([x0 + x + l / 2, y0 + r * row + lh]);
      for (const i of s) d.ta[i] = b ? 1 : 0.55;
      if (b)
        live.push(tm => {
          const c = fract(tm / 7),
            v = 0.62 + 0.38 * smoothstep(0.02, 0.12, c) * (1 - smoothstep(0.86, 0.98, c));
          for (const i of s) d.ta[i] = v;
        });
    }),
  );
  const steps = [0.5, 0.625, 0.75].map(v => B.y + h * v),
    sx = B.x + W * 0.13,
    S2 = rowsOf(9.7, 3, W * 0.6, 9, 30, 92),
    t2 = S2.flat().reduce((s, q) => s + q[1], 0);
  S2.forEach((ws, r) => {
    const all = ws.map(([x, l]) => {
        const s = take((5200 * l) / t2, g);
        block(d, s, sx + 34 + x, steps[r] - lh * 0.42, l, lh * 0.84, 0);
        return [x, s];
      }),
      nd = take(620, g);
    disc(d, nd, sx, steps[r], h * 0.02, 0, 1);
    live.push(tm => {
      const c = fract(tm / 7);
      all.forEach(([x, s]) => {
        const on =
          smoothstep(0.16 + r * 0.15 + (x / W) * 0.16, 0.2 + r * 0.15 + (x / W) * 0.16, c) *
          (1 - smoothstep(0.9, 0.98, c));
        for (const i of s) d.ta[i] = 0.1 + 0.86 * on;
      });
      const o = smoothstep(0.14 + r * 0.15, 0.18 + r * 0.15, c) * (1 - smoothstep(0.9, 0.98, c));
      for (const i of nd) d.ta[i] = 0.3 + 0.7 * o;
    });
  });
  const vy = B.y + h * 0.905,
    pt = [
      [sx, y0 + row * 2 + lh + 4],
      [sx, vy - h * 0.045],
    ],
    Wp = walk(pt),
    pa = take(1900, rd);
  live.push(tm => {
    const c = fract(tm / 7),
      hd = smoothstep(0.08, 0.64, c) * 1.02,
      off = 1 - smoothstep(0.9, 0.98, c);
    for (let i = 0; i < pa.length; i++) {
      const u = i / pa.length,
        p = 4 * Math.round(u * Wp.n);
      put(
        d,
        pa[i],
        Wp.X[p] + (hash(i) - 0.5) * 2.6,
        Wp.X[p + 1],
        0,
        (u < hd ? 0.45 + 0.55 * Math.exp(-Math.pow((hd - u) * 9, 2)) : 0.07) * off,
      );
    }
  });
  const ring = take(1900, rd),
    cr = take(900, rd),
    vr = h * 0.052;
  live.push(tm => {
    const c = fract(tm / 7),
      o = smoothstep(0.64, 0.7, c) * (1 - smoothstep(0.9, 0.98, c)),
      b = 1 + 0.35 * (1 - smoothstep(0.64, 0.74, c));
    for (let i = 0; i < ring.length; i++) {
      const a = (i / ring.length) * TAU,
        r = vr * (0.92 + 0.12 * hash(i * 1.3)) * b;
      put(d, ring[i], sx + r * Math.cos(a), vy + r * Math.sin(a), 0, 0.12 + 0.88 * o);
    }
    cross(d, cr, sx, vy, vr * 0.42 * b, 0.12 + 0.88 * o);
  });
  K.rest(sx, vy);
  const go = tm => {
    for (const f of live) f(tm);
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 3,
    size: Math.max(1.7, W / 250),
    labels: [[sx + 34 + 4, vy - 11, 'Attack, with the reasons why', 'l on']],
  };
};

// Agent benchmarks: a maze. The route counts only if the agent really walked it.
FIGURES.maze = (d, ix, B) => {
  const K = kit(d, ix, 'maze'),
    { H, take } = K,
    C = 11,
    Rw = 8,
    s = Math.min(B.w / (C + 0.4), (B.h - 64) / (Rw + 0.4)),
    X = B.x + (B.w - s * C) / 2,
    Y = B.y + (B.h - s * Rw) / 2,
    g = hex(HUES.work[0]),
    bl = hex('#7a889c'),
    rd = hex(RED),
    E = new Set(),
    id = (c, r) => r * C + c,
    seen = new Set([0]),
    st = [[0, 0]];
  let z = 41;
  const rn = () => {
    z = (z * 16807) % 2147483647;
    return z / 2147483647;
  };
  while (st.length) {
    const [c, r] = st[st.length - 1],
      nb = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]
        .map(([a, b]) => [c + a, r + b])
        .filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < Rw && !seen.has(id(a, b)));
    if (!nb.length) {
      st.pop();
      continue;
    }
    const q = nb[Math.floor(rn() * nb.length)];
    seen.add(id(...q));
    E.add(id(c, r) + '-' + id(...q));
    E.add(id(...q) + '-' + id(c, r));
    st.push(q);
  }
  const open = (a, b) => E.has(a + '-' + b),
    pv = { 0: -1 },
    Qe = [0],
    end = id(C - 1, Rw - 1);
  while (Qe.length) {
    const u = Qe.shift();
    if (u === end) break;
    const c = u % C,
      r = (u / C) | 0;
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = c + a,
        y = r + b;
      if (x < 0 || y < 0 || x >= C || y >= Rw) continue;
      const v = id(x, y);
      if (v in pv || !open(u, v)) continue;
      pv[v] = u;
      Qe.push(v);
    }
  }
  const path = [];
  for (let u = end; u >= 0; u = pv[u]) path.unshift([X + ((u % C) + 0.5) * s, Y + (((u / C) | 0) + 0.5) * s]);
  const seg = [];
  for (let r = 0; r < Rw; r++)
    for (let c = 0; c < C; c++) {
      if (c < C - 1 && !open(id(c, r), id(c + 1, r))) seg.push([c + 1, r, c + 1, r + 1]);
      if (r < Rw - 1 && !open(id(c, r), id(c, r + 1))) seg.push([c, r + 1, c + 1, r + 1]);
    }
  for (let c = 0; c < C; c++) seg.push([c, 0, c + 1, 0], [c, Rw, c + 1, Rw]);
  for (let r = 0; r < Rw; r++) {
    if (r) seg.push([0, r, 0, r + 1]);
    if (r < Rw - 1) seg.push([C, r, C, r + 1]);
  }
  const wall = take(12500, bl),
    per = wall.length / seg.length,
    wx = new Float32Array(wall.length),
    wy = new Float32Array(wall.length);
  for (let i = 0; i < wall.length; i++) {
    const q = seg[Math.min(seg.length - 1, Math.floor(i / per))],
      u = fract(i / per);
    wx[i] = X + (q[0] + (q[2] - q[0]) * u) * s + (hash(i) - 0.5) * 2.4;
    wy[i] = Y + (q[1] + (q[3] - q[1]) * u) * s + (hash(i * 1.9) - 0.5) * 2.4;
    put(d, wall[i], wx[i], wy[i], 0, 0.78);
  }
  const tr = take(5200, g),
    Wp = walk(path),
    head = take(700, hex('#eafffb')),
    goal = take(1100, g),
    [gx, gy] = path[path.length - 1],
    mid = Math.floor(path.length * 0.38),
    [ax, ay] = path[mid],
    red = take(700, rd),
    vx = gx - ax,
    vy = gy - ay,
    vl = Math.hypot(vx, vy);
  let hx = ax,
    hy = ay;
  {
    const wl = [];
    for (let i = 0; i < wall.length; i++) {
      const px = wx[i] - ax,
        py = wy[i] - ay,
        al = (px * vx + py * vy) / vl,
        ac = Math.abs(px * vy - py * vx) / vl;
      if (al > s * 0.3 && ac < 3) wl.push(al);
    }
    wl.sort((a, b) => a - b);
    const q = wl[0] || s * 0.5;
    hx = ax + (vx / vl) * (q - 6);
    hy = ay + (vy / vl) * (q - 6);
  }
  K.rest(gx, gy);
  const go = tm => {
    const c = fract(tm / 11),
      stop = smoothstep(0.3, 0.33, c) * (1 - smoothstep(0.5, 0.52, c)),
      u =
        c < 0.32
          ? smoothstep(0, 0.32, c) * 0 + (c / 0.32) * 0.38
          : c < 0.5
            ? 0.38
            : Math.min(1, 0.38 + ((c - 0.5) / 0.34) * 0.62),
      off = 1 - smoothstep(0.94, 0.99, c),
      hd = u * Wp.n,
      at = k => {
        const f = Math.max(0, Math.min(Wp.n - 1.001, k)),
          a = f | 0,
          w = f - a;
        return [
          Wp.X[4 * a] + (Wp.X[4 * a + 4] - Wp.X[4 * a]) * w,
          Wp.X[4 * a + 1] + (Wp.X[4 * a + 5] - Wp.X[4 * a + 1]) * w,
        ];
      };
    for (let i = 0; i < tr.length; i++) {
      const k = ((i + 0.5) / tr.length) * Wp.n,
        p = 4 * Math.round(k),
        o = (hash(i * 1.3) + hash(i * 2.7) - 1) * s * 0.09;
      put(d, tr[i], Wp.X[p] + Wp.X[p + 2] * o, Wp.X[p + 1] + Wp.X[p + 3] * o, 0, (k < hd ? 0.9 : 0.05) * off);
    }
    const [px, py] = at(hd);
    for (let i = 0; i < head.length; i++) {
      const r = s * 0.17 * Math.sqrt((i + 0.5) / head.length),
        a = i * GA;
      put(d, head[i], px + r * Math.cos(a), py + r * Math.sin(a), 0, off);
    }
    const w = smoothstep(0.86, 0.88, c) * off;
    for (let i = 0; i < goal.length; i++) {
      const a = i * GA,
        r = s * (0.1 + 0.24 * Math.sqrt((i + 0.5) / goal.length)) * (1 + 0.25 * w * Math.sin(tm * 5));
      put(d, goal[i], gx + r * Math.cos(a), gy + r * Math.sin(a), 0, 0.35 + 0.65 * w);
    }
    const k1 = smoothstep(0.33, 0.385, c),
      hit = smoothstep(0.385, 0.395, c) * (1 - smoothstep(0.4, 0.5, c)),
      rx = ax + (hx - ax) * k1,
      ry = ay + (hy - ay) * k1,
      fade = 1 - smoothstep(0.4, 0.49, c);
    for (let i = 0; i < red.length; i++) {
      const a = i * GA,
        r = s * 0.12 * Math.sqrt((i + 0.5) / red.length) * (1 + 4.5 * smoothstep(0.385, 0.47, c) * hash(i));
      put(d, red[i], rx + r * Math.cos(a), ry + r * Math.sin(a), 0, c > 0.325 && c < 0.5 ? fade : 0);
    }
    for (let i = 0; i < wall.length; i++) {
      const q = (wx[i] - hx) * (wx[i] - hx) + (wy[i] - hy) * (wy[i] - hy),
        f = q < s * s * 1.6 ? hit * Math.exp(-q / (s * s * 0.45)) : 0;
      d.ta[wall[i]] = 0.62 + 0.38 * f;
      if (q < s * s * 1.6) {
        const z3 = 3 * wall[i];
        for (let e = 0; e < 3; e++) H[z3 + e] = bl[e] + (rd[e] - bl[e]) * f;
      }
    }
    if (d.lbs && d.lbs[0]) d.lbs[0].style.opacity = smoothstep(0.385, 0.4, c) * (1 - smoothstep(0.5, 0.54, c));
    d.rehue && hit > 0 && d.rehue(H);
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 3,
    size: Math.max(1.7, s / 24),
    labels: [
      [X + 2, Y - 27, 'Start', 'l on'],
      [X + s * C - 2, Y + s * Rw + 8, 'Finish', 'r on'],
      [hx + s * 0.62, hy - 10, 'Shortcut caught', 'l hot'],
    ],
    lbs: [2, 3],
  };
};

// MCP: an agent at the center, tools all around it, and one connection that carries something it shouldn't
FIGURES.mcp = (d, ix, B) => {
  const K = kit(d, ix, 'mcp'),
    { H, take } = K,
    g = hex(HUES.work[0]),
    lt = hex('#dff7f1'),
    bl = hex('#8fa3bd'),
    rd = hex(RED),
    cx = B.x + B.w / 2,
    cy = B.y + B.h / 2,
    R = Math.min(B.w, B.h) * 0.4,
    NN = 9,
    bad = 1,
    live = [],
    hub = take(3800, g),
    q = R * 0.52;
  const c0 = Math.round(Math.sqrt(hub.length));
  for (let i = 0; i < hub.length; i++) {
    let u = ((i % c0) + 0.5) / c0 - 0.5,
      v = (Math.floor(i / c0) + 0.5) / Math.ceil(hub.length / c0) - 0.5;
    const e = Math.max(Math.abs(u), Math.abs(v)),
      k = Math.hypot(Math.max(0, Math.abs(u) - 0.34), Math.max(0, Math.abs(v) - 0.34));
    put(d, hub[i], cx + u * q, cy + v * q, 0, k > 0.155 ? 0 : e > 0.4 ? 1 : 0.42);
  }
  const nd = Array.from({ length: NN }, (_, k) => {
    const a = ((k + 0.0) / NN) * TAU - Math.PI / 2 + 0.18;
    return [cx + R * 1.06 * Math.cos(a), cy + R * 1.06 * Math.sin(a), a];
  });
  nd.forEach(([x, y, a], k) => {
    const col = k === bad ? rd : bl,
      no = take(1050, col),
      r = R * 0.115,
      ln = take(1050, col),
      x0 = cx + Math.cos(a) * q * 0.62,
      y0 = cy + Math.sin(a) * q * 0.62,
      x1 = x - Math.cos(a) * r * 1.5,
      y1 = y - Math.sin(a) * r * 1.5,
      pk = take(260, k === bad ? rd : lt);
    for (let i = 0; i < no.length; i++) {
      const rr2 = i % 3 ? r * Math.sqrt((i + 0.5) / no.length) * 0.62 : r * (0.97 + 0.06 * hash(i)),
        w = i * GA;
      put(d, no[i], x + rr2 * Math.cos(w), y + rr2 * Math.sin(w), 0, i % 3 ? 0.75 : 1);
    }
    for (let i = 0; i < ln.length; i++) {
      const u = (i + 0.5) / ln.length,
        o = ((i % 2) - 0.5) * 5;
      put(d, ln[i], x0 + (x1 - x0) * u - Math.sin(a) * o, y0 + (y1 - y0) * u + Math.cos(a) * o, 0, 0.5);
    }
    live.push(tm => {
      const sp = k === bad ? 0.62 : 0.3 + 0.12 * hash(k * 3),
        T = tm * sp + hash(k * 7),
        dir = k === bad || Math.floor(T) % 2 ? 1 : -1,
        u = fract(T),
        p = dir > 0 ? 1 - u : u,
        al = Math.min(1, u * 8, (1 - u) * 8);
      for (let i = 0; i < pk.length; i++) {
        const w = i * GA,
          rr2 = 4.2 * Math.sqrt((i + 0.5) / pk.length) * (k === bad ? 1.25 : 1);
        put(d, pk[i], x0 + (x1 - x0) * p + rr2 * Math.cos(w), y0 + (y1 - y0) * p + rr2 * Math.sin(w), 0, al);
      }
      if (k === bad) {
        for (let i = 0; i < no.length; i += 3) {
          const w = i * GA,
            e = fract(tm * 0.55 + (i % 2) * 0.5),
            rr2 = r * (1 + 1.5 * e);
          put(d, no[i], x + rr2 * Math.cos(w), y + rr2 * Math.sin(w), 0, (1 - e) * 0.9);
        }
        for (let i = 0; i < ln.length; i++)
          d.ta[ln[i]] = 0.45 + 0.5 * Math.exp(-Math.pow(((i + 0.5) / ln.length - p) * 6, 2));
      }
    });
  });
  live.push(tm => {
    const [x, y] = nd[bad],
      f = 0.5 + 0.5 * Math.sin(tm * 3.9);
    for (let i = 0; i < hub.length; i += 1) {
      const dx = (d.tx[hub[i]] - x) / R,
        dy = (d.ty[hub[i]] - y) / R,
        k = Math.exp(-(dx * dx + dy * dy) * 3.4) * (0.35 + 0.4 * f),
        z = 3 * hub[i];
      for (let e = 0; e < 3; e++) H[z + e] = g[e] + (rd[e] - g[e]) * k;
    }
    d.rehue && d.rehue(H);
  });
  K.rest(cx, cy);
  const go = tm => {
    for (const f of live) f(tm);
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 3,
    size: Math.max(1.7, R / 92),
    labels: [
      [cx, cy - 10, 'AI agent', 'on'],
      [nd[bad][0], nd[bad][1] - R * 0.15 - 26, 'Vulnerable server'],
      [nd[4][0], nd[4][1] + R * 0.17, 'Tools and data'],
    ],
  };
};

// WatchTower: the beam sweeps a field of prompts, and the bad ones light up
FIGURES.tower = (d, ix, B) => {
  const K = kit(d, ix, 'tower'),
    { H, take } = K,
    g = hex(HUES.work[0]),
    lt = hex('#fff3c4'),
    bl = hex('#8fa3bd'),
    rd = hex(RED),
    R = Math.min(B.h * 0.46, B.w * 0.3),
    tx = B.x + R * 0.62,
    ty = B.y + B.h - R * 1.02,
    tw = take(4600, g);
  raster('tower2', 220, 220, g => {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(88, 104);
    g.lineTo(66, 212);
    g.moveTo(132, 104);
    g.lineTo(154, 212);
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(84, 126);
    g.lineTo(145, 168);
    g.moveTo(136, 126);
    g.lineTo(75, 168);
    g.moveTo(75, 168);
    g.lineTo(153, 208);
    g.moveTo(145, 168);
    g.lineTo(67, 208);
    g.stroke();
    g.fillRect(70, 90, 80, 13);
    g.fillRect(80, 46, 60, 8);
    g.fillRect(80, 46, 7, 48);
    g.fillRect(133, 46, 7, 48);
    g.fillRect(80, 72, 60, 22);
    g.beginPath();
    g.moveTo(68, 48);
    g.lineTo(110, 14);
    g.lineTo(152, 48);
    g.closePath();
    g.fill();
  });
  fit(d, tw, { w: R * 2, h: R * 2, cx: tx, cy: ty }, 'tower2', () => 0);
  const lx = tx + R * 0.12,
    ly = ty - R * 0.42,
    gy = B.y + B.h - 4,
    fx = tx + R * 0.78,
    FW = B.x + B.w - fx,
    beam = take(5200, lt),
    NB = 46,
    per = Math.floor((ix.length - 4600 - 5200) / NB),
    bs = [];
  for (let k = 0; k < NB; k++) {
    const r = Math.floor(k / 9.2),
      dp = (r + 0.5) / 5,
      x = fx + FW * (((k % 9.2) / 9.2) * 0.94 + 0.05 + (hash(k * 3.1) - 0.5) * 0.05 + (r % 2) * 0.03),
      y = gy - dp * B.h * 0.4 - 6,
      s = (1.15 - 0.55 * dp) * Math.min(FW * 0.058, 20),
      bad = hash(k * 5.3 + 2) < 0.17,
      q = take(per, bad ? rd : bl);
    for (let i = 0; i < q.length; i++) {
      const u = hash(i * 1.31 + k) - 0.5,
        v = hash(i * 2.17 + k) - 0.5,
        tail = i % 14 === 0;
      put(
        d,
        q[i],
        x + (tail ? -s * 0.45 + hash(i) * s * 0.35 : u * s * 1.7),
        y + (tail ? s * 0.5 + hash(i * 3) * s * 0.4 : v * s),
        0,
        0.4,
      );
    }
    bs.push({ q, x, y, bad, an: Math.atan2(y - ly, x - lx) });
  }
  K.rest(lx, ly);
  const go = tm => {
    const a = 0.335 + 0.36 * Math.sin(tm * 0.55),
      L = Math.hypot(FW, B.h) * 1.02;
    for (let i = 0; i < beam.length; i++) {
      const u = Math.sqrt(fract(i * 0.7548776662)),
        v = (fract(i * 0.569840291) - 0.5) * 0.26,
        X = lx + Math.cos(a + v) * u * L,
        Y = ly + Math.sin(a + v) * u * L;
      put(d, beam[i], X, Y, 0, Y > gy || X > B.x + B.w ? 0 : 0.55 * (1 - u * 0.72) * (1 - Math.abs(v) * 5));
    }
    for (const b of bs) {
      const f = Math.exp(-Math.pow((b.an - a) / 0.13, 2)),
        h = (b.h = Math.max(f, (b.h || 0) * (b.bad ? 0.985 : 0.93)));
      for (const i of b.q) d.ta[i] = b.bad ? 0.16 + 0.84 * h : 0.26 + 0.5 * h;
    }
  };
  go(d.t);
  return { live: go, hues: H, fast: 3, size: Math.max(1.7, R / 105) };
};

// Retrieval: a question goes to the shelves, the right pages answer
FIGURES.retrieve = (d, ix, B) => {
  const K = kit(d, ix, 'retrieve'),
    { H, take } = K,
    g = hex(HUES.research[0]),
    lt = hex('#e8eeff'),
    bl = hex('#5d6f95'),
    wm = hex('#ffc78f'),
    C = 5,
    sw = B.w * 0.6,
    pw = (sw / C) * 0.76,
    Rw = Math.max(4, Math.min(6, Math.round(((B.h - 20) * 0.84) / (pw * 1.3)))),
    phh = Math.min(pw * 1.3, ((B.h - 20) / Rw) * 0.84),
    gy = (B.h - 20) / Rw,
    docs = [],
    live = [],
    ax = B.x + B.w * 0.7,
    aw = B.w * 0.3,
    ay = B.y + B.h * 0.24,
    ah = B.h * 0.48;
  for (let k = 0; k < C * Rw; k++) {
    const c = k % C,
      r = (k / C) | 0,
      x = B.x + (c * sw) / C,
      y = B.y + 8 + r * gy,
      q = take(17500 / (C * Rw), bl),
      ln = 5;
    for (let i = 0; i < q.length; i++) {
      if (i % 2) {
        const p = (i / q.length) * 2 * (pw + phh);
        let X = 0,
          Y = 0;
        if (p < pw) X = p;
        else if (p < pw + phh) {
          X = pw;
          Y = p - pw;
        } else if (p < 2 * pw + phh) {
          X = 2 * pw + phh - p;
          Y = phh;
        } else Y = 2 * (pw + phh) - p;
        put(d, q[i], x + X, y + Y, 0, 0.6);
      } else {
        const l = Math.floor(hash(i * 1.7 + k) * ln),
          u = hash(i * 2.3 + k);
        put(d, q[i], x + pw * (0.16 + 0.68 * u * (l === ln - 1 ? 0.55 : 1)), y + phh * (0.22 + 0.15 * l), 0, 0.5);
      }
    }
    docs.push({ q, x: x + pw / 2, y: y + phh / 2 });
  }
  const rows = rowsOf(3.4, 6, aw * 0.82, 7, 14, 40),
    t2 = rows.flat().reduce((s, q) => s + q[1], 0),
    ans = [],
    lh = ah * 0.075,
    rh = ah / 7.2;
  rows.forEach((ws, r) =>
    ws.forEach(([x, l]) => {
      const s = take((4200 * l) / t2, lt);
      block(d, s, ax + aw * 0.09 + x, ay + rh * (r + 0.85), l, lh, 0);
      ans.push([s, (r + x / aw) / 6]);
    }),
  );
  const fr0 = take(1500, g),
    Wq = walk(roundRect(ax, ay, aw, ah, 16));
  for (let i = 0; i < fr0.length; i++) {
    const p = 4 * Math.round(((i + 0.5) / fr0.length) * Wq.n);
    put(d, fr0[i], Wq.X[p], Wq.X[p + 1], 0, 0.95);
  }
  const flow = take(3600, wm),
    CY = 6.5,
    pickD = c => {
      const o = [];
      let z = 0;
      while (o.length < 3) {
        const k = Math.floor(hash(c * 13.7 + z * 5.1 + 1.3) * C * Rw);
        if (!o.includes(k)) o.push(k);
        z++;
      }
      return o;
    };
  K.rest(ax, ay);
  let lastC = -1;
  const go = tm => {
    const T = tm / CY,
      c = Math.floor(T),
      u = T - c,
      P = pickD(c),
      on = smoothstep(0.16, 0.26, u) * (1 - smoothstep(0.88, 0.97, u));
    docs.forEach((D, k) => {
      const h = P.includes(k),
        sc = Math.exp(-Math.pow(((D.x - B.x) / sw - (u - 0.02) / 0.18) * 5, 2)) * (u < 0.24 ? 1 : 0);
      for (let i = 0; i < D.q.length; i++) d.ta[D.q[i]] = (i % 2 ? 0.62 : 0.46) + (h ? 0.5 * on : 0) + sc * 0.4;
    });
    if (c !== lastC) {
      docs.forEach((D, k) => K.paint(D.q, P.includes(k) ? wm : bl));
      lastC = c;
      d.rehue && d.rehue(H);
    }
    const n3 = flow.length / 3;
    for (let i = 0; i < flow.length; i++) {
      const D = docs[P[Math.floor(i / n3)]],
        v = fract(i * 0.7548776662),
        s = clamp((u - 0.24 - v * 0.26) / 0.24),
        e = s * s * (3 - 2 * s),
        yy = ay + ah * (0.2 + 0.6 * hash(i * 1.9)),
        x = D.x + (ax + 4 - D.x) * e,
        y = D.y + (yy - D.y) * (1 - Math.pow(1 - e, 2)),
        sp = (hash(i * 3.1) - 0.5) * 8;
      wrapTo(d, flow[i], x, y + sp * Math.sin(Math.PI * e), 0, s > 0 && s < 1 ? 0.9 : 0, B.w * 0.5);
    }
    for (const [s, o] of ans) {
      const q = smoothstep(0.4 + o * 0.34, 0.44 + o * 0.34, u) * (1 - smoothstep(0.9, 0.98, u));
      for (const i of s) d.ta[i] = 0.08 + 0.9 * q;
    }
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 3,
    size: Math.max(1.6, B.w / 290),
    labels: [[ax + aw / 2, ay + ah + 10, 'Answer', 'on']],
  };
};

// Network anomalies: a steady signal, the band it should stay in, and the moment it doesn't
FIGURES.spike = (d, ix, B) => {
  const K = kit(d, ix, 'spike'),
    { H, take } = K,
    g = hex(HUES.research[0]),
    bl = hex('#56678c'),
    rd = hex(RED),
    n = ix.length,
    line = take(8600, g),
    band = take(6400, bl),
    bar = take(7600, bl),
    ring = take(1500, rd),
    y0 = B.y + B.h * 0.44,
    A = B.h * 0.13,
    V = 0.062,
    base = x => Math.sin(x * 21) * 0.55 + Math.sin(x * 47 + 1) * 0.28 + Math.sin(x * 9 + 2) * 0.35,
    PER = 1.55,
    ev = x => {
      const k = Math.floor(x / PER),
        c = (k + 0.5 + 0.22 * (hash(k * 3.7) - 0.5)) * PER,
        q = (x - c) / 0.03;
      return Math.exp(-q * q) * (1 + 0.0 * k);
    },
    NBR = 64,
    by = B.y + B.h - 6,
    bh = B.h * 0.24;
  K.rest(B.x, y0);
  const go = tm => {
    const off = tm * V;
    for (let i = 0; i < line.length; i++) {
      const u = (i + 0.5) / line.length,
        x = u + off,
        e = ev(x),
        j = hash(i * 1.7) + hash(i * 2.9) - 1,
        v = base(x) * 0.55 + (hash(Math.floor(x * 240)) - 0.5) * 0.3 * (1 + 2 * e),
        y = y0 - A * v - e * B.h * 0.34 * (0.72 + 0.28 * Math.sin(x * 400));
      put(d, line[i], B.x + u * B.w, y + j * 3.2, 0, 0.95 * Math.min(1, u * 14, (1 - u) * 14));
      const k = Math.min(1, e * 2.4),
        z = 3 * line[i];
      for (let q = 0; q < 3; q++) H[z + q] = g[q] + (rd[q] - g[q]) * k;
    }
    for (let i = 0; i < band.length; i++) {
      const u = fract(i * 0.7548776662),
        x = u + off,
        ed = i % 3,
        s = ed === 0 ? 1 : ed === 1 ? -1 : hash(i) * 2 - 1;
      put(
        d,
        band[i],
        B.x + u * B.w,
        y0 - A * base(x) * 0.55 - s * A * 0.82,
        0,
        (ed < 2 ? 0.62 : 0.2) * Math.min(1, u * 14, (1 - u) * 14),
      );
    }
    const st = off * NBR,
      s0 = Math.floor(st),
      f = st - s0,
      per = Math.floor(bar.length / NBR);
    for (let k = 0; k < NBR; k++) {
      const u = (k - f + 0.5) / NBR,
        x = u + off,
        e = ev(x),
        hgt = bh * (0.16 + 0.16 * hash((k + s0) * 1.9) + 0.62 * e),
        al = Math.min(1, Math.max(0, u * 14), Math.max(0, (1 - u) * 14)),
        c = Math.min(1, e * 2.2);
      for (let i = 0; i < per; i++) {
        const id = bar[k * per + i],
          z = 3 * id;
        wrapTo(
          d,
          id,
          B.x + u * B.w + (((((i % 6) + 0.5) / 6 - 0.5) * B.w) / NBR) * 0.66,
          by - hgt * ((Math.floor(i / 6) + 0.5) / (per / 6)),
          0,
          al * (0.55 + 0.45 * c),
          B.w * 0.5,
        );
        for (let q = 0; q < 3; q++) H[z + q] = bl[q] + (rd[q] - bl[q]) * c;
      }
    }
    const k0 = Math.floor((off + 0.5) / PER);
    let best = null;
    for (const k of [k0 - 1, k0, k0 + 1]) {
      const c = (k + 0.5 + 0.22 * (hash(k * 3.7) - 0.5)) * PER - off;
      if (c > 0.05 && c < 0.95) best = c;
    }
    for (let i = 0; i < ring.length; i++) {
      const a = (i / ring.length) * TAU,
        w = best === null ? 0 : smoothstep(0.86, 0.74, best) * smoothstep(0.05, 0.12, best),
        r = B.h * 0.105 * (1 + 1.6 * (best === null ? 1 : smoothstep(0.72, 0.86, best))) * (i % 2 ? 1 : 0.9);
      put(
        d,
        ring[i],
        B.x + (best === null ? 0.5 : best) * B.w + r * Math.cos(a),
        y0 - B.h * 0.31 + r * Math.sin(a),
        0,
        w * 0.95,
      );
    }
    d.rehue && d.rehue(H);
  };
  go(d.t);
  return { live: go, hues: H, fast: 4, size: Math.max(1.7, B.w / 270) };
};

// The sun, with loops of plasma and now and then a flare
FIGURES.sun = (d, ix, B) => {
  const K = kit(d, ix, 'sun'),
    { H, take } = K,
    R = Math.min(B.w, B.h) * 0.34,
    cx = B.x + B.w * 0.46,
    cy = B.y + B.h * 0.55,
    c1 = hex('#ff8a2e'),
    c2 = hex('#ffd86b'),
    c3 = hex('#d8461f'),
    wh = hex('#fff6d8'),
    nd = 15000,
    disk = take(nd),
    q = new Float32Array(nd),
    w = new Float32Array(nd);
  for (let i = 0; i < nd; i++) {
    q[i] = Math.sqrt((i + 0.5) / nd);
    w[i] = i * GA;
  }
  const loops = [
      [-0.55, 0.44, 0.4],
      [0.42, 0.26, 0.2],
      [2.35, 0.42, 0.4],
      [3.35, 0.24, 0.18],
      [1.4, 0.2, 0.16],
    ],
    lp = loops.map(() => take(1050, c1)),
    cor = take(2600, c3),
    fl = take(ix.length - nd - 1050 * 5 - 2600, wh);
  const go = tm => {
    const rot = tm * 0.045;
    for (let i = 0; i < nd; i++) {
      const a = w[i],
        x = q[i] * Math.cos(a),
        y = q[i] * Math.sin(a),
        lat = Math.asin(clamp(y, -1, 1)),
        lon = Math.asin(clamp(x / Math.sqrt(Math.max(0.015, 1 - y * y)), -1, 1)) + rot,
        g =
          (Math.sin(lon * 5.2 + Math.sin(lat * 4 + 1) * 1.6) +
            Math.sin(lat * 7.5 + Math.sin(lon * 3.1) * 1.9) +
            Math.sin(lon * 17 + lat * 13) * 0.5 +
            Math.sin(lon * 23 - lat * 19 + tm * 0.3) * 0.4) /
          2.9,
        grain = hash(i * 1.37),
        limb = 1 - 0.62 * Math.pow(q[i], 5);
      let k = clamp(0.52 + 0.46 * g + (grain - 0.5) * 0.3),
        v = (0.42 + 0.58 * k) * limb,
        u = 0;
      for (const [sa, sb, sr] of [
        [-0.3, 0.32, 0.13],
        [1.7, -0.28, 0.11],
        [3.2, 0.3, 0.12],
        [4.9, -0.34, 0.1],
      ]) {
        let dl = (((lon - sa) % TAU) + TAU) % TAU;
        if (dl > Math.PI) dl -= TAU;
        const e = (dl * dl + (lat - sb) * (lat - sb)) / (sr * sr);
        u = Math.max(u, Math.exp(-e * 1.7));
        v += 0.35 * Math.exp(-Math.pow(e - 3.2, 2) * 0.5);
      }
      v *= 1 - 0.9 * u;
      put(d, disk[i], cx + x * R, cy + y * R, 0, clamp(v, 0.05, 1));
      const z = 3 * disk[i];
      for (let e = 0; e < 3; e++)
        H[z + e] = k < 0.5 ? c3[e] + (c1[e] - c3[e]) * k * 2 : c1[e] + (c2[e] - c1[e]) * (k - 0.5) * 2;
    }
    loops.forEach(([b, wd, ht], k) => {
      const s = lp[k],
        h = ht * (1 + 0.14 * Math.sin(tm * 0.7 + k * 2));
      for (let i = 0; i < s.length; i++) {
        const st = i % 5,
          u = fract(i * 0.7548776662 + tm * 0.045 * (k % 2 ? 1 : -1)),
          w2 = wd * (1 - st * 0.15),
          h2 = h * (1 - st * 0.17),
          an = b + (u - 0.5) * w2,
          rr2 = R * (1.0 + Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2))) * h2);
        put(
          d,
          s[i],
          cx + rr2 * Math.cos(an) + (hash(i) - 0.5) * 2.4,
          cy + rr2 * Math.sin(an) + (hash(i * 2) - 0.5) * 2.4,
          0,
          0.8,
        );
      }
    });
    for (let i = 0; i < cor.length; i++) {
      const a = i * GA,
        u = fract(hash(i * 1.7) + tm * 0.05 * (1 + hash(i))),
        r = R * (1.01 + 0.3 * u * (0.4 + 0.6 * Math.abs(Math.sin(a * 3.5 + 1))));
      put(d, cor[i], cx + r * Math.cos(a), cy + r * Math.sin(a), 0, 0.62 * Math.pow(1 - u, 1.6));
    }
    const c = fract(tm / 9 + 0.05),
      b = -0.55,
      go1 = smoothstep(0.1, 0.16, c);
    for (let i = 0; i < fl.length; i++) {
      const s = clamp((c - 0.1 - 0.12 * hash(i * 2.1)) / 0.6),
        sp = (hash(i * 3.7) - 0.5) * (0.24 + 0.62 * s),
        r = R * (1 + s * (0.4 + 0.75 * hash(i * 1.3)) * 1.05),
        a = b + sp;
      put(d, fl[i], cx + r * Math.cos(a), cy + r * Math.sin(a), 0, s > 0 ? Math.pow(1 - s, 1.4) * go1 : 0);
    }
    d.rehue && d.rehue(H);
  };
  go(d.t);
  return { live: go, hues: H, fast: 3, size: Math.max(1.8, R / 68) };
};

// Patient insights: scattered comments drift in and settle into themes
FIGURES.voices = (d, ix, B) => {
  const K = kit(d, ix, 'voices'),
    { H, take } = K,
    NB = 54,
    per = Math.floor((ix.length * 0.94) / NB),
    col = ['#8db0ff', '#8fe3d6', '#ffc78f', '#e2b0ff'].map(hex),
    gr = hex('#8a97b0'),
    bs = [],
    lx = B.x + B.w * 0.76,
    cnt = [0, 0, 0, 0],
    yc = k => B.y + B.h * (0.13 + 0.245 * k),
    s = Math.min(B.w * 0.046, B.h * 0.058);
  for (let k = 0; k < NB; k++) {
    const q = take(per, gr),
      th = Math.floor(hash(k * 2.9 + 0.4) * 4),
      n0 = cnt[th]++;
    bs.push({
      q,
      th,
      n: n0,
      hx: B.x + B.w * (0.05 + 0.092 * (((k * 17) % 54) % 5) + (hash(k * 3.3) - 0.5) * 0.05),
      hy: B.y + B.h * (0.05 + 0.088 * Math.floor(((k * 17) % 54) / 5) + (hash(k * 5.1) - 0.5) * 0.03),
      ph: hash(k * 7.7),
      l: 1.25 + 0.9 * hash(k * 1.3),
    });
  }
  K.rest(B.x, B.y);
  const CY = 12;
  const go = tm => {
    const c = fract(tm / CY);
    for (const b of bs) {
      const st = smoothstep(0.12 + b.ph * 0.3, 0.34 + b.ph * 0.3, c) * (1 - smoothstep(0.9, 0.99, c)),
        cl2 = b.n % 6,
        rw = Math.floor(b.n / 6),
        tx = lx - B.w * 0.13 + cl2 * s * 1.75,
        ty = yc(b.th) - s * 0.9 + rw * s * 1.65,
        fx = b.hx + Math.sin(tm * 0.5 + b.ph * 9) * 7,
        fy = b.hy + Math.cos(tm * 0.42 + b.ph * 11) * 7,
        x = fx + (tx - fx) * st,
        y = fy + (ty - fy) * st - Math.sin(Math.PI * st) * 18,
        sc = s * (1 - 0.28 * st),
        wd = sc * (b.l + (1.15 - b.l) * st);
      for (let i = 0; i < b.q.length; i++) {
        const h1 = hash(i * 1.31 + b.ph * 50),
          h2 = hash(i * 2.17 + b.ph * 70),
          k = i % 5;
        let u,
          v,
          a = 0.8;
        if (k < 2) {
          const p = (i / b.q.length) * TAU,
            c1 = Math.cos(p),
            s1 = Math.sin(p),
            f = Math.pow(Math.pow(Math.abs(c1), 4) + Math.pow(Math.abs(s1), 4), -0.25);
          u = c1 * f * 0.5;
          v = s1 * f * 0.5;
          a = 1;
        } else if (k === 4 && h1 < 0.35) {
          u = -0.34 + h2 * 0.16;
          v = 0.5 + hash(i * 5.1) * 0.26 * (1 - h2);
          a = 1;
        } else {
          const l = Math.floor(h2 * 3);
          u = (h1 - 0.5) * (l === 2 ? 0.42 : 0.68) - (l === 2 ? 0.13 : 0);
          v = -0.24 + 0.24 * l;
          a = 0.55;
        }
        put(d, b.q[i], x + u * wd * 2, y + v * sc * 1.3, 0, a);
        const z = 3 * b.q[i];
        for (let e = 0; e < 3; e++) H[z + e] = gr[e] + (col[b.th][e] - gr[e]) * st;
      }
    }
    d.rehue && d.rehue(H);
  };
  go(d.t);
  return { live: go, hues: H, fast: 3, size: Math.max(1.6, B.w / 300) };
};

// Serving large language models: prompts come in, a group of GPUs takes each one, and its answer grows a token at a time
FIGURES.serve = (d, ix, B) => {
  const K = kit(d, ix, 'serve'),
    { H, take } = K,
    CO = ['#8db0ff', '#8fe3d6', '#ffc78f'].map(hex),
    idle = hex('#8595b4'),
    k9 = ix.length / 25700,
    W = B.w,
    h = B.h,
    lab = 24,
    gp = Math.max(4, W * 0.011),
    mid = W * 0.035,
    u = (W - gp * 8 - mid) / 9,
    ph = h * 0.045,
    py = B.y + lab,
    pr = h * 0.068,
    gy = py + pr * 3 + h * 0.045 + lab,
    v = Math.min(u * 1.12, (h * 0.4) / 4 - gp),
    ay = gy + 4 * (v + gp) + h * 0.035 + lab,
    ar = Math.min(h * 0.064, (B.y + h - ay) / 6),
    ah = ar * 0.64,
    cols = c => B.x + c * (u + gp) + (c > 3 ? mid : 0);
  const GP = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 9; c++) {
      const s = take(420 * k9, idle),
        x = cols(c),
        y = gy + r * (v + gp),
        m = s.length;
      for (let i = 0; i < m; i++) {
        if (i % 5 < 2) {
          const e = fract(i * 0.618034) * 2 * (u + v),
            q = e < u ? [e, 0] : e < u + v ? [u, e - u] : e < 2 * u + v ? [2 * u + v - e, v] : [0, 2 * (u + v) - e];
          put(d, s[i], x + q[0], y + q[1], 0, 0.8);
        } else
          put(d, s[i], x + u * (0.17 + 0.66 * hash(i * 1.7 + c)), y + v * (0.17 + 0.66 * hash(i * 2.9 + r)), 0, 0.2);
      }
      GP.push({
        s,
        b: c < 2 ? 0 : c < 4 ? 1 : c < 6 ? 2 : 3,
        x: x + u / 2,
        y: y + v / 2,
        p: hash(r * 7 + c * 3.1),
        was: -1,
      });
    }
  const PR = [0, 1, 2].map(r => {
    const ws = rowsOf(5.1 + r * 2.3, 1, W * 0.62, 7, 20, 58)[0],
      tw = ws.reduce((s, q) => s + q[1], 0);
    return ws.map(([x, l]) => {
      const s = take((950 * k9 * l) / tw, CO[r]);
      block(d, s, B.x + x, py + r * pr, l, ph, 0);
      return { s, x: x / (W * 0.62) };
    });
  });
  const AN = [0, 1, 2].map(r => {
      const ws = rowsOf(11.7 + r * 3.1, 2, W * 0.99, 7, 16, 46),
        tw = ws.flat().reduce((s, q) => s + q[1], 0),
        o = [];
      ws.forEach((l0, q) =>
        l0.forEach(([x, l]) => {
          const s = take((1700 * k9 * l) / tw, CO[r]),
            y = ay + (r * 2 + q) * ar;
          block(d, s, B.x + x, y, l, ah, 0);
          o.push({ s, x: B.x + x + l / 2, y: y + ah / 2 });
        }),
      );
      return o;
    }),
    FL = [0, 1, 2].map(r => take(850 * k9, CO[r]));
  K.rest(B.x + W / 2, gy);
  const ST = 2.7;
  const go = tm => {
    const T = tm / ST + 6,
      s0 = Math.floor(T),
      act = [null, null, null, null];
    let rh = 0;
    for (let e = 0; e < 3; e++) {
      const s = s0 - e,
        r = s % 3,
        b = s % 4,
        p = (T - s) / 3,
        off = 1 - smoothstep(0.93, 0.995, p),
        on = smoothstep(0.17, 0.23, p) * (1 - smoothstep(0.88, 0.93, p));
      if (on > act[b]?.on || !act[b]) act[b] = { on, r };
      for (const w of PR[r]) {
        const q = smoothstep(w.x * 0.1, 0.03 + w.x * 0.1, p) * off;
        for (const i of w.s) d.ta[i] = 0.1 + 0.86 * q;
      }
      const L = AN[r],
        hd = ((p - 0.27) / 0.6) * L.length;
      L.forEach((w, k) => {
        const q = clamp(hd - k) * off,
          n = q > 0 && hd - k < 1.6 ? 1 : 0.88;
        for (const i of w.s) d.ta[i] = 0.07 + 0.9 * q * n;
      });
      const F = FL[r],
        m = F.length,
        cur = L[Math.max(0, Math.min(L.length - 1, Math.floor(hd)))],
        G = GP.filter(g => g.b === b);
      for (let i = 0; i < m; i++) {
        const g = G[i % G.length],
          a = i % 3 === 0;
        if (a) {
          const q = clamp((p - 0.11 - 0.07 * hash(i * 1.3)) / 0.09),
            z = q * q * (3 - 2 * q),
            x0 = B.x + W * 0.62 * hash(i * 2.1),
            y0 = py + r * pr + ph / 2;
          wrapTo(d, F[i], x0 + (g.x - x0) * z, y0 + (g.y - y0) * z, 0, q > 0 && q < 1 ? 0.9 : 0, W * 0.4);
        } else {
          const q = fract(tm * 1.5 + hash(i * 3.7)),
            z = q * q,
            al = p > 0.25 && hd < L.length ? Math.min(1, q * 6, (1 - q) * 6) * 0.75 : 0;
          wrapTo(
            d,
            F[i],
            g.x + (cur.x - g.x) * z,
            g.y + v * 0.4 + (cur.y - g.y - v * 0.4) * (q * (1.4 - 0.4 * q)),
            0,
            al,
            W * 0.3,
          );
        }
      }
    }
    for (const g of GP) {
      const a = act[g.b],
        on = a ? a.on : 0,
        c = on > 0.02 ? CO[a.r] : idle,
        key = on > 0.02 ? a.r + Math.round(on * 12) * 10 : -1;
      if (key !== g.was) {
        g.was = key;
        rh = 1;
        for (const i of g.s) for (let e = 0; e < 3; e++) H[3 * i + e] = idle[e] + (c[e] - idle[e]) * on;
      }
      const w = 0.55 + 0.45 * Math.sin(tm * 6 + g.p * 20);
      for (let i = 0; i < g.s.length; i++)
        d.ta[g.s[i]] =
          i % 5 < 2
            ? 0.62 + 0.38 * on
            : 0.16 + on * (0.22 + 0.62 * w) * (0.55 + 0.45 * hash(i * 1.1 + Math.floor(tm * 4 + g.p * 9)));
    }
    rh && d.rehue && d.rehue(H);
  };
  go(d.t);
  return {
    live: go,
    hues: H,
    fast: 4,
    size: Math.max(1.6, W / 300),
    labels: [
      [B.x, py - lab, 'Prompts', 'l on'],
      [cols(0), gy - lab, '16 H200', 'l on'],
      [cols(4), gy - lab, '20 L40S', 'l on'],
      [B.x, ay - lab, 'Answers, one token at a time', 'l on'],
    ],
  };
};

FIGURES.dive = (d, ix, B, o, mini, t) => {
  const a = t.querySelector('article.on') || t.querySelector('article'),
    [k, q] = a.dataset.fig.split(/:(.*)/);
  return FIGURES[k](d, ix, B, q, 0, t);
};
