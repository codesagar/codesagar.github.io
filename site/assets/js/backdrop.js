// The quiet layer behind the page: one even field of points that rises and falls together.
// Now and then a patch falls out of step, and the next wave finds it and brings it back.
import { HUES, TAU } from './shared.js';

export const Backdrop = (cv, spare) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    off = () => innerWidth < 901,
    gl = cv.getContext('webgl', { alpha: true, antialias: false }),
    idle = { size() {}, tone() {}, run() {} };
  if (!gl) return idle;
  const N = 4400,
    A = new Float32Array(N * 7),
    s1 = new Float32Array(N),
    s2 = new Float32Array(N),
    s3 = new Float32Array(N),
    rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255),
    clp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    sm = (a, b, v) => {
      v = clp((v - a) / (b - a));
      return v * v * (3 - 2 * v);
    },
    RED = [1, 0.36, 0.33],
    INKB = [0.8, 0.85, 0.93];
  let sd = 11;
  const rn = () => {
    sd = (sd * 16807) % 2147483647;
    return sd / 2147483647;
  };
  for (let i = 0; i < N; i++) {
    s1[i] = rn();
    s2[i] = rn();
    s3[i] = rn();
  }
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(
    pr,
    sh(
      gl.VERTEX_SHADER,
      'attribute vec3 p;attribute vec4 c;uniform vec2 r;uniform float d;varying vec4 v;void main(){gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=p.z*d;v=c;}',
    ),
  );
  gl.attachShader(
    pr,
    sh(
      gl.FRAGMENT_SHADER,
      'precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.24,length(gl_PointCoord-.5)));}',
    ),
  );
  gl.bindAttribLocation(pr, 0, 'p');
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, A, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
  const ur = gl.getUniformLocation(pr, 'r'),
    ud = gl.getUniformLocation(pr, 'd');
  let SY = 0,
    W = 0,
    H = 0,
    D = 1,
    t = 0,
    run = !calm,
    raf = 0,
    last = 0,
    tone = rgb(HUES.home[0]),
    tt = tone.slice(),
    E = null,
    nextE = 1.2,
    side = 0;
  // Where the points may go: 1 is free, 0 is taken by words or pictures, with a soft edge between
  const Q = 12;
  let gw = 1,
    gh = 1,
    F = new Float32Array([1]);
  const free = (X, Y) => {
    const a = (X / Q) | 0,
      b = (Y / Q) | 0;
    return a < 0 || b < 0 || a >= gw || b >= gh ? 1 : F[b * gw + a];
  };
  const mask = () => {
    if (off()) return;
    gw = Math.ceil(innerWidth / Q) + 1;
    gh = Math.ceil(document.documentElement.scrollHeight / Q) + 1;
    const m = new Float32Array(gw * gh),
      put = (l, t0, r, b, p) => {
        const a = Math.max(0, ((l - p) / Q) | 0),
          c = Math.min(gw - 1, ((r + p) / Q) | 0),
          e = Math.max(0, ((t0 - p) / Q) | 0),
          g = Math.min(gh - 1, ((b + p) / Q) | 0);
        for (let v = e; v <= g; v++) for (let u = a; u <= c; u++) m[v * gw + u] = 1;
      },
      sy = scrollY,
      box = (r, p) => {
        if (r.width > 1 && r.height > 1) put(r.left, r.top + sy, r.right, r.bottom + sy, p);
      };
    const M = document.querySelector('main'),
      tw = document.createTreeWalker(M, NodeFilter.SHOW_TEXT),
      rg = document.createRange();
    let n;
    while ((n = tw.nextNode())) {
      if (!n.data.trim() || n.parentElement.closest('.vh,.stat,#map,.pop')) continue;
      rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) box(r, 20);
    }
    M.querySelectorAll('img,svg,.fr,.tln,.yr,.tl,.wv,.db,table').forEach(
      e => e.closest('#map') || box(e.getBoundingClientRect(), e.matches('.fr') ? 52 : 18),
    );
    M.querySelectorAll('.slot:not(.pic)').forEach(e => {
      if (!e.closest('[data-f=map]')) box(e.getBoundingClientRect(), 14);
    });
    for (const [l, t0, r, b] of spare ? spare() : []) put(l, t0, r, b, 12);
    let a = m,
      b = new Float32Array(gw * gh);
    for (let k = 0; k < 2; k++) {
      for (let v = 0; v < gh; v++)
        for (let u = 0; u < gw; u++) {
          let s = 0,
            c = 0;
          for (let o = -1; o < 2; o++) {
            const z = u + o;
            if (z >= 0 && z < gw) {
              s += a[v * gw + z];
              c++;
            }
          }
          b[v * gw + u] = s / c;
        }
      for (let v = 0; v < gh; v++)
        for (let u = 0; u < gw; u++) {
          let s = 0,
            c = 0;
          for (let o = -1; o < 2; o++) {
            const z = v + o;
            if (z >= 0 && z < gh) {
              s += b[z * gw + u];
              c++;
            }
          }
          a[v * gw + u] = s / c;
        }
    }
    F = a.map((v, i) => 1 - Math.min(1, v * 1.05));
  };
  const vis = (X, Y) => free(X, Y + SY) * sm(56, 104, Y);
  // Somewhere open on the screen, taking the left and right halves in turn
  const spot = want => {
    let best = null,
      bs = -1;
    for (let k = 0; k < 70; k++) {
      const r = want * (1 - 0.5 * (k / 70)),
        l = (k + side) % 2,
        X = l ? W - r - 6 - rn() * W * 0.3 : r + 6 + rn() * W * 0.3,
        Y = 120 + rn() * (H - 240);
      let f = 1;
      for (let q = 0; q < 12 && f > 0.02; q++) {
        const a = (q / 12) * TAU;
        f = Math.min(
          f,
          free(X + Math.cos(a) * r, Y + SY + Math.sin(a) * r),
          free(X + Math.cos(a) * r * 0.5, Y + SY + Math.sin(a) * r * 0.5),
        );
      }
      const v = f * (r + 18) + (k < 34 ? 4 : 0);
      if (f > 0.7 && v > bs) {
        bs = v;
        best = { x: X, y: Y + SY, r };
      }
    }
    side++;
    return best;
  };
  const dot = (i, X, Y, s, c, a) => {
      const j = 7 * i;
      A[j] = X;
      A[j + 1] = Y;
      A[j + 2] = s;
      A[j + 3] = c[0];
      A[j + 4] = c[1];
      A[j + 5] = c[2];
      A[j + 6] = a;
    },
    mixc = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  // Everything keeps one rhythm. When a patch falls out of step, the next wave finds it and brings it back.
  const pulse = () => {
    const s = Math.sqrt((W * H) / N) * 1.02,
      cols = Math.ceil(W / s) + 1,
      rows = Math.ceil(H / s) + 1,
      n = Math.min(N, cols * rows),
      soft = mixc(INKB, tone, 0.4),
      hot = mixc(tone, [1, 1, 1], 0.5),
      oy = -(SY * 0.35) % s;
    if (!E && t > nextE) {
      const p = spot(80);
      if (p) E = { ...p, t0: t };
      else nextE = t + 1.5;
    }
    let u = 0,
      ey = 0,
      wave = -1e3,
      bad = 0;
    if (E) {
      u = t - E.t0;
      ey = E.y - SY;
      bad = sm(0.2, 2, u);
      wave = (u - 3.1) * 230;
      if (u > 7) {
        E = null;
        nextE = t + 3;
      }
    }
    for (let i = 0; i < n; i++) {
      const c = i % cols,
        r = (i / cols) | 0,
        X0 = (c + (r % 2) * 0.5) * s,
        Y0 = r * s + oy + s,
        p1 = Math.sin(X0 * 0.0105 + Y0 * 0.0062 - t * 0.95),
        p2 = Math.sin(Math.hypot(X0 - W * 0.5, Y0 - H * 0.5) * 0.0118 - t * 0.7);
      let v = 0.5 + 0.25 * p1 + 0.25 * p2,
        X = X0 + 4.5 * p1,
        Y = Y0 + 5.5 * p2,
        b = 0,
        rd = 0;
      v = v * v;
      if (E) {
        const q = Math.hypot(X0 - E.x, Y0 - ey),
          far = Math.hypot(X0 - (E.x < W / 2 ? 0 : W), Y0 - ey),
          inn = sm(E.r * 1.05, E.r * 0.55, q),
          done = sm(0, 60, wave - q + E.r),
          k = inn * bad * (1 - done);
        if (k > 0.01) {
          X += Math.sin(t * 9 + s1[i] * 50) * 7 * k;
          Y += Math.cos(t * 8 + s2[i] * 50) * 7 * k;
          rd = k;
          v = v * (1 - k) + k * (0.45 + 0.55 * Math.abs(Math.sin(t * 6 + s3[i] * 30)));
        }
        const e =
          Math.exp(-Math.pow((q - Math.max(0, E.r * 2.2 - wave)) / 17, 2)) *
          sm(0, 30, wave) *
          (1 - sm(E.r * 2.0, E.r * 2.2, wave));
        b = e;
      }
      const w = (0.06 + 0.46 * v) * (1 - rd) + rd * (0.4 + 0.6 * v) + b * 0.75;
      dot(
        i,
        X,
        Y,
        1.15 + 1.5 * v + b * 0.9 + rd * 0.5,
        rd > 0.02 ? mixc(soft, RED, rd) : b > 0.02 ? mixc(soft, hot, b) : soft,
        w * vis(X, Y),
      );
    }
    return n;
  };
  const draw = () => {
    SY = scrollY;
    const n = pulse();
    gl.bufferData(gl.ARRAY_BUFFER, A.subarray(0, n * 7), gl.DYNAMIC_DRAW);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(ur, W, H);
    gl.uniform1f(ud, D);
    gl.drawArrays(gl.POINTS, 0, n);
  };
  const size = () => {
    SY = scrollY;
    if (off()) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    D = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * D;
    cv.height = H * D;
    gl.viewport(0, 0, cv.width, cv.height);
    mask();
    E = null;
    nextE = t + 1.2;
    if (calm) still();
  };
  const still = () => {
    nextE = 1e9;
    draw();
  };
  const frame = now => {
    raf = 0;
    if (off()) return;
    const dt = Math.min(now - last, 70) / 1000;
    last = now;
    if (run) t += dt;
    let mv = 0;
    for (let i = 0; i < 3; i++) {
      const e = tt[i] - tone[i];
      mv += Math.abs(e);
      tone[i] += e * Math.min(1, dt * 2.4);
    }
    draw();
    if (run || mv > 0.01) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && !document.hidden && !calm) {
      last = performance.now() - 16;
      raf = requestAnimationFrame(frame);
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (calm) still();
      else if (!run) kick();
    },
    { passive: true },
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else kick();
  });
  let mq = 0;
  const remask = () => {
    clearTimeout(mq);
    mq = setTimeout(() => {
      mask();
      if (calm) still();
    }, 120);
  };
  new ResizeObserver(remask).observe(document.body);
  size();
  kick();
  return {
    size,
    tone: k => {
      tt = rgb(HUES[k][0]);
      if (calm) {
        tone = tt.slice();
        still();
      } else kick();
    },
    run: v => {
      run = v && !calm;
      kick();
    },
  };
};
