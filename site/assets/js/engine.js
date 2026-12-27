// The point engine: 30,000 points that glide from one figure to the next, drawn with WebGL.
// A figure gives every point a target (put, fit, block, disc), and Dots moves the points there.

export const GA = Math.PI * (3 - Math.sqrt(5)); // the angle that spaces points evenly in a disc
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smoothstep = (a, b, v) => {
  v = clamp((v - a) / (b - a));
  return v * v * (3 - 2 * v);
};

let seed = 7;

const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

export function Dots(cv, N) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false });
  if (!gl) return null;
  const F = n => new Float32Array(n),
    d = {
      N,
      x: F(N),
      y: F(N),
      tx: F(N),
      ty: F(N),
      c: F(N),
      tc: F(N),
      a: F(N),
      ta: F(N).fill(1),
      sd: F(N),
      k: F(N),
      ix: new Uint32Array(N),
      size: 2,
      cam: [0, 0, 1],
      tcam: [0, 0, 1],
      ck: 3,
      pal: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      tpal: null,
      wob: 0.8,
      swirl: 0.55,
      t: 0,
      run: !calm,
      live: null,
      mx: -1e4,
      my: -1e4,
      since: 0,
      m0: 0,
      tm0: 0,
      push: 74,
      grad: [0.25, 0.85],
      raf: 0,
    };
  for (let i = 0; i < N; i++) {
    d.sd[i] = random();
    d.k[i] = 2.4 + random() * 3.8;
    d.ix[i] = i;
  }
  for (let i = N - 1; i > 0; i--) {
    const j = (random() * (i + 1)) | 0,
      t = d.ix[i];
    d.ix[i] = d.ix[j];
    d.ix[j] = t;
  }
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(
    pr,
    sh(
      gl.VERTEX_SHADER,
      'attribute vec2 p;attribute vec3 q;attribute vec3 k;uniform float m0;uniform vec2 r,g;uniform vec3 cam;uniform float t,s,w;uniform vec3 p0,p1,p2;varying vec4 v;void main(){vec2 m=(p+vec2(sin(t*.7+q.z*40.),cos(t*.6+q.z*63.))*w-cam.xy)*cam.z;gl_Position=vec4(m.x/r.x*2.-1.,1.-m.y/r.y*2.,0.,1.);gl_PointSize=s*(.82+.36*fract(q.z*7.3))*(1.+.18*q.x);float h=clamp(dot(m/r,g),0.,1.);v=vec4(mix(mix(mix(p0,p1,h),k,m0),p2,q.x),q.y);}',
    ),
  );
  gl.attachShader(
    pr,
    sh(
      gl.FRAGMENT_SHADER,
      'precision mediump float;varying vec4 v;void main(){float e=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.28,e));}',
    ),
  );
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const pos = F(2 * N),
    att = F(3 * N),
    pb = gl.createBuffer(),
    ab = gl.createBuffer(),
    loc = (n, b, k) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      const l = gl.getAttribLocation(pr, n);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, 0);
    };
  loc('p', pb, 2);
  loc('q', ab, 3);
  for (let i = 0; i < N; i++) att[3 * i + 2] = d.sd[i];
  const kb = gl.createBuffer();
  loc('k', kb, 3);
  gl.bufferData(gl.ARRAY_BUFFER, F(3 * N), gl.STATIC_DRAW);
  const hc = F(3 * N);
  let ht = null,
    hl = 0;
  const up = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, kb);
    gl.bufferData(gl.ARRAY_BUFFER, hc, gl.DYNAMIC_DRAW);
  };
  d.rehue = a => {
    if (ht === a && hl <= 0) {
      hc.set(a);
      up();
    }
  };
  d.hue = a => {
    if (a === ht) return;
    ht = a;
    if (d.m0 < 0.05 || calm) {
      hc.set(a);
      hl = 0;
      up();
    } else hl = 1;
  };
  d.mixHue = dt => {
    if (!hl) return;
    hl -= dt;
    const e = hl <= 0 ? 1 : 1 - Math.exp(-5 * dt);
    for (let i = 0; i < 3 * N; i++) hc[i] += (ht[i] - hc[i]) * e;
    up();
  };
  const u = {};
  for (const n of ['m0', 'r', 'g', 'cam', 't', 's', 'w', 'p0', 'p1', 'p2']) u[n] = gl.getUniformLocation(pr, n);
  d.resize = () => {
    d.D = Math.min(devicePixelRatio || 1, 2.5);
    d.W = cv.clientWidth;
    d.H = cv.clientHeight;
    cv.width = d.W * d.D;
    cv.height = d.H * d.D;
    gl.viewport(0, 0, cv.width, cv.height);
  };
  d.step = dt => {
    d.t += d.run ? dt : 0;
    d.since += dt;
    d.mixHue(dt);
    const ff = 1 + ((d.fast || 1) - 1) * smoothstep(0.5, 1.7, d.since);
    if (d.live) d.live(d.t);
    const { x, y, tx, ty, c, tc, a, ta, k, cam, tcam } = d,
      ce = calm ? 1 : 1 - Math.exp(-d.ck * dt);
    if (d.lock) cam[1] = tcam[1] = scrollY;
    else for (let j = 0; j < 3; j++) cam[j] += (tcam[j] - cam[j]) * ce;
    d.m0 += ((d.tm0 || 0) - d.m0) * (calm ? 1 : 1 - Math.exp(-3 * dt));
    d.zs = d.zs ? d.zs + (d.size - d.zs) * (calm ? 1 : 1 - Math.exp(-3 * dt)) : d.size;
    if (d.tpal) for (let j = 0; j < 9; j++) d.pal[j] += (d.tpal[j] - d.pal[j]) * (calm ? 1 : 1 - Math.exp(-2.2 * dt));
    const mx = d.mx / cam[2] + cam[0],
      my = d.my / cam[2] + cam[1],
      R = d.push / cam[2],
      R2 = R * R,
      tele = d.since > 2.6 ? d.tele || 0 : 0;
    for (let i = 0; i < N; i++) {
      let gx = tx[i],
        gy = ty[i];
      const px = gx - mx,
        py = gy - my,
        q = px * px + py * py;
      if (q < R2) {
        const l = Math.sqrt(q) || 1,
          f = ((R - l) * 0.6) / l;
        gx += px * f;
        gy += py * f;
      }
      const e = calm ? 1 : Math.min(1, k[i] * dt * ff),
        dx = gx - x[i],
        dy = gy - y[i];
      if (tele && (dx > tele || dx < -tele || dy > tele || dy < -tele)) {
        x[i] = gx;
        y[i] = gy;
        a[i] = 0;
        continue;
      }
      const l = Math.abs(dx) + Math.abs(dy),
        w = calm ? 0 : (d.swirl * l) / (l + 160);
      x[i] += (dx - dy * w) * e;
      y[i] += (dy + dx * w) * e;
      c[i] += (tc[i] - c[i]) * e;
      a[i] += (ta[i] - a[i]) * e;
    }
    if (d.mu) {
      const e = calm ? 1 : 1 - Math.exp(-3 * dt),
        { mu, tmu } = d;
      for (let i = 0; i < N; i++) mu[i] += (tmu[i] - mu[i]) * e;
    }
  };
  d.draw = () => {
    const { x, y, c, a, mu } = d;
    for (let i = 0, j = 0, m = 0; i < N; i++) {
      pos[j++] = x[i];
      pos[j++] = y[i];
      att[m] = c[i];
      att[m + 1] = mu ? a[i] * mu[i] : a[i];
      m += 3;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, pb);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, ab);
    gl.bufferData(gl.ARRAY_BUFFER, att, gl.DYNAMIC_DRAW);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.r, d.W, d.H);
    gl.uniform2f(u.g, d.grad[0], d.grad[1]);
    gl.uniform3fv(u.cam, d.cam);
    gl.uniform1f(u.t, d.t);
    gl.uniform1f(u.m0, d.m0 || 0);
    gl.uniform1f(u.w, d.wob);
    gl.uniform1f(u.s, Math.max(1.35, d.zs || d.size) * d.D);
    const p = d.pal;
    gl.uniform3f(u.p0, p[0], p[1], p[2]);
    gl.uniform3f(u.p1, p[3], p[4], p[5]);
    gl.uniform3f(u.p2, p[6], p[7], p[8]);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  let prev = 0,
    left = 0;
  const frame = now => {
    d.raf = 0;
    const dt = Math.min(now - prev, 90) / 1000;
    prev = now;
    d.step(dt || 0.016);
    d.draw();
    d.after && d.after();
    if (d.run || --left > 0) d.raf = requestAnimationFrame(frame);
  };
  d.kick = () => {
    left = 200;
    if (!d.raf) {
      prev = performance.now();
      d.raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(d.raf);
      d.raf = 0;
    } else d.kick();
  });
  if (!calm) {
    const mv = (x, y) => {
        const r = cv.getBoundingClientRect();
        d.mx = x - r.left;
        d.my = y - r.top;
        d.run || d.kick();
      },
      off = () => {
        d.mx = d.my = -1e4;
      };
    addEventListener('pointermove', e => e.pointerType === 'mouse' && mv(e.clientX, e.clientY), { passive: true });
    document.addEventListener('pointerleave', off);
    addEventListener('touchmove', e => mv(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    addEventListener('touchstart', e => mv(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    addEventListener('touchend', off, { passive: true });
    const b = document.querySelector('.pz');
    b.hidden = false;
    b.onclick = () => {
      d.run = !d.run;
      b.textContent = d.run ? 'Pause motion' : 'Play motion';
      d.onrun && d.onrun(d.run);
      d.kick();
    };
  }
  return d;
}

// Tone maps: a picture or a drawing becomes evenly spaced dots by error diffusion
const dith = (v, w, h, n) => {
  const s = Float32Array.from(v);
  let a = 0,
    b = 40;
  for (let z = 0; z < 26; z++) {
    const m = (a + b) / 2;
    let t = 0;
    for (let i = 0; i < s.length; i++) t += Math.min(1, s[i] * m);
    t > n ? (b = m) : (a = m);
  }
  for (let i = 0; i < s.length; i++) s[i] = Math.min(1, s[i] * a);
  const o = [];
  for (let Y = 0; Y < h; Y++) {
    const f = Y % 2;
    for (let q = 0; q < w; q++) {
      const X = f ? w - 1 - q : q,
        i = Y * w + X,
        z = f ? -1 : 1,
        on = s[i] > 0.5,
        e = s[i] - (on ? 1 : 0);
      if (on) o.push(X, Y);
      const A = X + z,
        B = X - z;
      if (A >= 0 && A < w) s[i + z] += e * 0.4375;
      if (Y + 1 < h) {
        if (B >= 0 && B < w) s[i + w - z] += e * 0.1875;
        s[i + w] += e * 0.3125;
        if (A >= 0 && A < w) s[i + w + z] += e * 0.0625;
      }
    }
  }
  return o;
};

const memo = {};
export const maps = {};

export const raster = (k, w, h, draw) => {
  if (maps[k]) return;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff';
  g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  draw(g, w, h);
  const p = g.getImageData(0, 0, w, h).data,
    t = new Float32Array(w * h),
    s = new Float32Array(w * h);
  for (let j = 0; j < t.length; j++) {
    t[j] = p[4 * j + 3] / 255;
    s[j] = p[4 * j] > 200 && p[4 * j + 1] < 90 ? 1 : 0;
  }
  maps[k] = { w, h, t, s };
};

export const pts = (k, n) => memo[k + n] || (memo[k + n] = dith(maps[k].t, maps[k].w, maps[k].h, n));

// Reads a picture whose top half says how many points go where, and whose bottom half gives their colors
export const loadColors = (name, src) =>
  new Promise((ok, fail) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas'),
        w = (c.width = i.width),
        H = (c.height = i.height),
        h = H / 2,
        g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(i, 0, 0);
      const p = g.getImageData(0, 0, w, H).data,
        t = new Float32Array(w * h),
        s = new Float32Array(w * h),
        C = new Float32Array(3 * w * h);
      for (let j = 0; j < w * h; j++) {
        t[j] = p[4 * j] < 8 ? 0 : p[4 * j] / 255;
        const q = 4 * (j + w * h),
          r = p[q] / 255,
          G = p[q + 1] / 255,
          b = p[q + 2] / 255,
          m = Math.max(r, G, b) + 0.02,
          k = (0.74 + 0.26 * m) / m;
        C[3 * j] = Math.min(1, r * k);
        C[3 * j + 1] = Math.min(1, G * k);
        C[3 * j + 2] = Math.min(1, b * k * 0.96);
      }
      maps[name] = { w, h, t, s, C };
      ok();
    };
    i.onerror = fail;
    i.src = src;
  });

export const put = (d, i, x, y, c, a) => {
  d.tx[i] = x;
  d.ty[i] = y;
  d.tc[i] = c;
  d.ta[i] = a;
};

export const fit = (d, ix, B, k, col, scale = 1) => {
  const m = maps[k],
    o = pts(k, ix.length),
    n = o.length / 2,
    s = Math.min(B.w / m.w, B.h / m.h) * scale,
    x0 = B.cx - (m.w * s) / 2,
    y0 = B.cy - (m.h * s) / 2;
  for (let j = 0; j < ix.length; j++) {
    const q = j < n ? j : (j * 7919) % n,
      X = o[2 * q],
      Y = o[2 * q + 1],
      e = j < n ? 0 : 0.5;
    put(
      d,
      ix[j],
      x0 + (X + 0.5 + e) * s,
      y0 + (Y + 0.5 + e) * s,
      col ? col(m, Y * m.w + X, X / m.w, Y / m.h) : m.s[Y * m.w + X],
      1,
    );
  }
  return { x0, y0, s, w: m.w * s, h: m.h * s };
};

export const block = (d, ids, x, y, w, h, col) => {
  const n = ids.length,
    c = Math.max(1, Math.round(Math.sqrt((n * w) / h))),
    r = Math.ceil(n / c);
  for (let j = 0; j < n; j++)
    put(
      d,
      ids[j],
      x + (((j % c) + 0.5) * w) / c,
      y + h - ((Math.floor(j / c) + 0.5) * h) / r,
      typeof col === 'function' ? col(ids[j]) : col,
      1,
    );
};

export const disc = (d, ids, x, y, r, col, a = 1) => {
  const n = ids.length;
  for (let j = 0; j < n; j++) {
    const q = r * Math.sqrt((j + 0.5) / n),
      t = j * GA;
    put(d, ids[j], x + q * Math.cos(t), y + q * Math.sin(t), col, a);
  }
};
