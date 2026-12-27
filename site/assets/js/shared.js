// Colors and shapes that the desktop and phone versions share.

// Every section keeps its own colors: main, light, and a contrast. The same values are in site.css.
export const HUES = {
  home: ['#ffd9b0', '#ffe9d0', '#ff9b6a'],
  work: ['#5fe0cc', '#a9f3e4', '#ff9b7a'],
  research: ['#8db0ff', '#c5d6ff', '#ff9b6a'],
  speaking: ['#ff90b4', '#ffc3d0', '#fff0b8'],
  experience: ['#ffc552', '#ffe2a0', '#8fe3d6'],
  learning: ['#8fe3d6', '#c9f4ec', '#ffd27a'],
  professional: ['#5fe0cc', '#a9f3e4', '#ff9b7a'],
  projects: ['#ff9f66', '#ffcfa8', '#ffe9a8'],
  about: ['#b6e36f', '#dcf3b2', '#7fd0ff'],
  contact: ['#f3ead9', '#f3ead9', '#ff9b6a'],
};

export const fract = v => v - Math.floor(v);
export const TAU = Math.PI * 2;

export const roundRect = (x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  const o = [],
    c = (cx, cy, a) => {
      for (let i = 0; i <= 10; i++) {
        const t = (a + i / 20) * Math.PI;
        o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
      }
    };
  c(x + w - r, y + r, 1.5);
  c(x + w - r, y + h - r, 0);
  c(x + r, y + h - r, 0.5);
  c(x + r, y + r, 1);
  o.push(o[0]);
  return o;
};

export const arcPath = (cx, cy, r, a, b) =>
  Array.from({ length: 13 }, (_, i) => {
    const t = a + ((b - a) * i) / 12;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  });

// Each frame is a list of strokes: p points, d density per pixel, j spread, v speed, a brightness, c second color, wave [height,length,speed]
export const FRAMES = {
  pitch: (x, y, w, h) => {
    const g = 24,
      X = x - g,
      Y = y - g,
      W = w + 2 * g,
      H = h + 2 * g,
      q = Math.PI / 2,
      k = H * 0.13,
      m = Y + H / 2;
    return [
      { p: roundRect(X, Y, W, H, 1), d: 4, j: 0.8, v: 22, a: 1 },
      ...[
        [X, Y, 0],
        [X + W, Y, 1],
        [X + W, Y + H, 2],
        [X, Y + H, 3],
      ].map(([a, b, n]) => ({ p: arcPath(a, b, 16, n * q, (n + 1) * q), d: 4, j: 0.6, v: 0, a: 1 })),
      ...[
        [X, -1],
        [X + W, 1],
      ].map(([a, s]) => ({
        p: [
          [a, m - k],
          [a + s * 17, m - k],
          [a + s * 17, m + k],
          [a, m + k],
        ],
        d: 4,
        j: 0.6,
        v: 0,
        a: 0.9,
      })),
      {
        p: [
          [x + w / 2, Y],
          [x + w / 2, Y + g - 7],
        ],
        d: 4,
        j: 0.6,
        v: 0,
        a: 1,
      },
      {
        p: [
          [x + w / 2, Y + H],
          [x + w / 2, Y + H - g + 7],
        ],
        d: 4,
        j: 0.6,
        v: 0,
        a: 1,
      },
      { p: roundRect(X, Y, W, H, 1), ball: 9, v: 95, a: 1, c: 1, n: 420 },
      { p: roundRect(X, Y, W, H, 1), d: 1.5, j: 13, v: 30, a: 0.32 },
    ];
  },
  water: (x, y, w, h) => {
    const g = 20,
      o = [
        { p: roundRect(x - g, y - g, w + 2 * g, h + 2 * g, 30), d: 4.6, j: 1.1, v: 34, a: 1, wave: [4.5, 38, 2.2] },
        { p: roundRect(x - g, y - g, w + 2 * g, h + 2 * g, 30), d: 1.4, j: 12, v: 46, a: 0.35, wave: [4.5, 38, 2.2] },
      ];
    [0.96, 0.8, 0.58, 0.34].forEach((k, i) =>
      o.push({
        p: [
          [x + w / 2 - (w * k) / 2, y + h + g + 15 + i * 13],
          [x + w / 2 + (w * k) / 2, y + h + g + 15 + i * 13],
        ],
        d: 3.6,
        j: 0.9,
        v: 0,
        a: 0.85 - 0.17 * i,
        c: (i % 2) * 0.7,
        wave: [3.6, 44 - 4 * i, (i % 2 ? -1 : 1) * 2.6],
      }),
    );
    return o;
  },
  track: (x, y, w, h) =>
    [13, 24, 35, 46]
      .flatMap((g, i) => {
        const p = roundRect(x - g, y - g, w + 2 * g, h + 2 * g, 999);
        return [
          { p, d: 2.3, j: 0.6, v: 0, a: 0.62 },
          { p, run: 46, v: 105 + [38, 0, 58, 20][i], a: 1, c: 1, n: 260, o: i * 0.21 },
        ];
      })
      .concat({
        p: [
          [x + w + 9, y + h / 2],
          [x + w + 50, y + h / 2],
        ],
        d: 7,
        j: 1.2,
        v: 0,
        a: 1,
      }),
  net: (x, y, w, h) => {
    const g = 17,
      X = x - g,
      Y = y - g,
      X2 = x + w + g,
      B = y + h + g,
      o = [
        {
          p: [
            [X, B],
            [X, Y],
            [X2, Y],
            [X2, B],
          ],
          d: 9,
          j: 2,
          v: 0,
          a: 1,
        },
        {
          p: [
            [X - 44, B],
            [X2 + 44, B],
          ],
          d: 3,
          j: 0.8,
          v: 0,
          a: 0.8,
          c: 1,
        },
      ],
      b = 36,
      m = 13;
    const inn = (a, q) => a > X - b && a < X2 + b && q > Y - b && q < B && !(a > X && a < X2 && q > Y);
    for (const s of [1, -1])
      for (let c = -2400; c < 2400; c += m * 2) {
        let run = null;
        for (let a = X - b; a <= X2 + b; a += 4) {
          const q = Y + s * (a - X) + c;
          if (inn(a, q)) {
            run = run || [];
            run.push([a, q]);
          } else {
            if (run && run.length > 1) o.push({ p: run, d: 1.1, j: 0.35, v: 0, a: 0.8, sway: 1 });
            run = null;
          }
        }
        if (run && run.length > 1) o.push({ p: run, d: 1.1, j: 0.35, v: 0, a: 0.8, sway: 1 });
      }
    return o;
  },

  thumb: (x, y, w, h) => [
    { p: roundRect(x - 7, y - 7, w + 14, h + 14, 16), d: 3.4, j: 1.1, v: 0, a: 0.95 },
    { p: roundRect(x - 7, y - 7, w + 14, h + 14, 16), d: 0.8, j: 6, v: 0, a: 0.4 },
  ],
};

// Turn strokes into evenly walkable paths
export const walk = p => {
  let L = 0;
  const c = [0];
  for (let i = 1; i < p.length; i++) c.push((L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])));
  const n = Math.max(2, Math.ceil(L / 2.5)),
    X = new Float32Array(4 * (n + 1));
  let k = 1;
  for (let i = 0; i <= n; i++) {
    const s = (L * i) / n;
    while (k < p.length - 1 && c[k] < s) k++;
    const u = (s - c[k - 1]) / (c[k] - c[k - 1] || 1),
      dx = p[k][0] - p[k - 1][0],
      dy = p[k][1] - p[k - 1][1],
      l = Math.hypot(dx, dy) || 1;
    X[4 * i] = p[k - 1][0] + dx * u;
    X[4 * i + 1] = p[k - 1][1] + dy * u;
    X[4 * i + 2] = dy / l;
    X[4 * i + 3] = -dx / l;
  }
  return { L, n, X };
};

// A border of loose points around a picture: even near it, thinning outwards
export const band = (w, cb) => {
  for (const [o, sp, pr, al] of [
    [0, 3.1, 1, 0.98],
    [2.7, 3.3, 0.86, 0.8],
    [5.4, 3.6, 0.5, 0.58],
    [8.4, 4.4, 0.24, 0.4],
  ]) {
    const c = Math.round(w.L / sp);
    for (let i = 0; i < c; i++) {
      const f1 = v => v - Math.floor(v);
      if (f1(i * 0.7548776662 + o) > pr) continue;
      const p = 4 * (Math.round(((i + (f1(i * 0.5698402911 + o) - 0.5) * 0.5) / c) * w.n + w.n) % w.n),
        f = o + (f1(i * 0.4142135 + o * 0.3) - 0.5) * 1.3;
      cb(w.X[p] + w.X[p + 2] * f, w.X[p + 1] + w.X[p + 3] * f, f1(i * 0.31) > 0.9, al);
    }
  }
};
