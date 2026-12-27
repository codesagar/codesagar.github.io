// The phone page: the portrait in points, the bar at the top that says where you are, and the frames around photos.
import { FRAMES, HUES, TAU, band, roundRect, walk } from './shared.js';
import { loadColors, maps, pts } from './engine.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth <= 900;
const root = document.documentElement;

export const start = () => {
  frames();
  bar();
  portrait().catch(() => {}); // without it, the photo stays
};

// ---- Where you are: the name of the view, one segment for each view, and a menu ----
const bar = () => {
  const bar = document.getElementById('bar'),
    sheet = document.getElementById('sheet'),
    name = bar.querySelector('.at'),
    owner = name.textContent,
    segments = [...bar.querySelectorAll('.seg i')],
    links = [...sheet.querySelectorAll('a')];
  const views = links.map(link => {
    const id = link.hash.slice(1),
      target = document.getElementById(id);
    return { id, label: link.textContent, box: target.closest('.era') || target };
  });
  // Experience is a section with two views in it, so its name goes with the first of them
  views.forEach(v => (v.box = v.box.querySelector?.('.era') || v.box));
  bar.hidden = false;
  root.classList.add('barred');
  let current = -1;
  const look = () => {
    if (!narrow()) return;
    let i = 0;
    views.forEach((v, n) => {
      if (v.box.getBoundingClientRect().top < innerHeight * 0.45) i = n;
    });
    if (i === current) return;
    current = i;
    const { id, label } = views[i],
      tone = id === 'teaching' ? 'speaking' : id;
    root.dataset.tone = tone;
    bar.style.setProperty('--h', HUES[tone][0]);
    name.textContent = i ? label : owner;
    segments.forEach((s, n) => s.classList.toggle('on', n === i));
    links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', look, { passive: true });
  addEventListener('resize', look);
  look();
  sheet.addEventListener('click', e => {
    if (e.target.closest('a')) sheet.hidePopover();
  });
};

// ---- The portrait: points that gather into a face, drift a little, and part around a finger ----
const portrait = async () => {
  const figure = document.querySelector('.who figure'),
    canvas = document.createElement('canvas'),
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl) return;
  await loadColors('portrait', new URL('../points/portrait.webp', import.meta.url).href);
  canvas.setAttribute('aria-hidden', 'true');
  figure.append(canvas);

  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(program, s);
  };
  const program = gl.createProgram();
  shader(
    gl.VERTEX_SHADER,
    `attribute vec3 p; attribute vec3 c; uniform vec2 r; uniform float s; varying vec4 v;
    void main() {
      gl_Position = vec4(p.x / r.x * 2. - 1., 1. - p.y / r.y * 2., 0., 1.);
      gl_PointSize = s;
      v = vec4(c, p.z);
    }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision mediump float; varying vec4 v;
    void main() { gl_FragColor = vec4(v.rgb, v.a * smoothstep(.5, .3, length(gl_PointCoord - .5))); }`,
  );
  gl.bindAttribLocation(program, 0, 'p');
  gl.bindAttribLocation(program, 1, 'c');
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const places = gl.createBuffer(),
    colors = gl.createBuffer();
  [places, colors].forEach((buffer, i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
  });

  const map = maps.portrait,
    finger = { x: -1e4, y: -1e4 };
  let n = 0,
    W = 0,
    H = 0,
    x,
    y,
    goalX,
    goalY,
    seed,
    data,
    time = 0,
    last = 0,
    raf = 0,
    playing = !calm,
    seen = true;

  const fit = () => {
    const density = Math.min(devicePixelRatio || 1, 3);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    const first = !W;
    W = w;
    H = h;
    canvas.width = W * density;
    canvas.height = H * density;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const scale = Math.min(W / map.w, (H - 6) / map.h),
      left = (W - map.w * scale) * 0.58,
      top = H - map.h * scale;
    // One point for every few square pixels, so the face reads the same at any size
    const list = pts('portrait', Math.round(Math.min(16000, Math.max(5000, (map.w * map.h * scale * scale) / 5.6))));
    n = list.length / 2;
    const color = new Float32Array(3 * n);
    [x, y, goalX, goalY, seed] = Array.from({ length: 5 }, () => new Float32Array(n));
    data = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) {
      const X = list[2 * i],
        Y = list[2 * i + 1],
        c = 3 * (Y * map.w + X);
      color.set([map.C[c], map.C[c + 1], map.C[c + 2]], 3 * i);
      goalX[i] = left + (X + 0.5) * scale;
      goalY[i] = top + (Y + 0.5) * scale;
      seed[i] = Math.random();
      const a = Math.random() * TAU,
        r = W * (0.25 + 0.7 * Math.random());
      x[i] = first && !calm ? W / 2 + Math.cos(a) * r : goalX[i];
      y[i] = first && !calm ? H * 0.5 + Math.sin(a) * r : goalY[i];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, colors);
    gl.bufferData(gl.ARRAY_BUFFER, color, gl.STATIC_DRAW);
    gl.uniform2f(gl.getUniformLocation(program, 'r'), W, H);
    gl.uniform1f(gl.getUniformLocation(program, 's'), 1.8 * density);
    draw(0);
    wake();
  };

  const draw = dt => {
    time += dt;
    const fade = calm ? 1 : Math.min(1, time / 0.9);
    for (let i = 0; i < n; i++) {
      const pull = 1 - Math.exp(-dt * (2.6 + 3.4 * seed[i])),
        dx = x[i] - finger.x,
        dy = y[i] - finger.y,
        d2 = dx * dx + dy * dy;
      x[i] += (goalX[i] - x[i]) * pull;
      y[i] += (goalY[i] - y[i]) * pull;
      if (d2 < 2600 && dt) {
        const push = ((1 - d2 / 2600) * 260 * dt) / (Math.sqrt(d2) + 1);
        x[i] += dx * push;
        y[i] += dy * push;
      }
      data[3 * i] = x[i] + (calm ? 0 : 0.5 * Math.sin(time * 1.1 + seed[i] * 40));
      data[3 * i + 1] = y[i] + (calm ? 0 : 0.5 * Math.cos(time * 0.9 + seed[i] * 60));
      data[3 * i + 2] = fade;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, n);
  };
  const step = now => {
    raf = 0;
    draw(Math.min(now - last, 60) / 1000);
    last = now;
    wake(now);
  };
  const wake = now => {
    if (raf || !playing || !seen || document.hidden) return;
    if (now === undefined) last = performance.now();
    raf = requestAnimationFrame(step);
  };

  root.classList.add('dotted');
  fit();
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    wake();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => wake());
  if (calm) return;
  const touch = e => {
    const box = canvas.getBoundingClientRect();
    finger.x = e.clientX - box.left;
    finger.y = e.clientY - box.top;
  };
  const leave = () => (finger.x = finger.y = -1e4);
  canvas.addEventListener('pointerdown', touch);
  canvas.addEventListener('pointermove', touch);
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(type, leave);
  const pause = document.querySelector('.pz2');
  pause.onclick = () => {
    playing = !playing;
    pause.textContent = playing ? 'Pause motion' : 'Play motion';
    wake();
  };
};

// ---- Points around photos, drawn again whenever a photo changes size ----
const frames = () => {
  const photos = new ResizeObserver(changes => narrow() && changes.forEach(c => frame(c.target)));
  document.querySelectorAll('[data-fr]').forEach(e => e.closest('.talks') || photos.observe(e)); // the talks sit too close together for a border
};
const frame = e => {
  const k = e.dataset.fr;
  if (!e.offsetWidth) return;
  const S = k === 'thumb' ? 1 : 0.42, // a frame shrinks with its photo
    M = k === 'thumb' ? 16 : 62 * S,
    w = e.offsetWidth,
    h = e.offsetHeight,
    D = Math.min(devicePixelRatio || 1, 3);
  let c = e.querySelector('canvas');
  if (!c) {
    c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    e.append(c);
  }
  c.width = (w + 2 * M) * D;
  c.height = (h + 2 * M) * D;
  c.style.cssText = 'left:' + -M + 'px;top:' + -M + 'px;width:' + (w + 2 * M) + 'px;height:' + (h + 2 * M) + 'px';
  const g = c.getContext('2d'),
    u = HUES[e.closest('section').id];
  g.scale(D, D);
  if (k === 'thumb') {
    band(walk(roundRect(M - 7, M - 7, w + 14, h + 14, 18)), (x, y, h, al) => {
      g.fillStyle = u[h ? 2 : 0];
      g.globalAlpha = al;
      g.beginPath();
      g.arc(x, y, 0.78, 0, 7);
      g.fill();
    });
    return;
  }
  g.scale(S, S);
  let z = 1;
  const rnd = () => {
    z = (z * 16807) % 2147483647;
    return z / 2147483647;
  };
  for (const q of FRAMES[k](62, 62, w / S, h / S)) {
    const W = walk(q.p),
      n = q.ball || q.run ? q.n * 0.4 : W.L * q.d * (q.j > 5 ? 0.3 : 0.4);
    g.fillStyle = u[q.c ? 2 : 0];
    for (let i = 0; i < n; i++) {
      const G = Math.sqrt(-2 * Math.log(1 - rnd() * 0.99)) * Math.cos(TAU * rnd()),
        s = q.ball
          ? W.L * 0.62
          : q.run
            ? ((q.o || 0) * W.L - q.run * Math.pow(i / n, 1.6) + W.L) % W.L
            : (((i + 0.2 + 1.2 * rnd()) / n) * W.L) % W.L,
        p = 4 * Math.min(W.n, Math.round((s / W.L) * W.n)),
        r = q.ball ? q.ball * 0.8 * Math.sqrt((i + 0.5) / n) : 0;
      let o = q.ball || q.run ? G * 0.8 * (q.run ? 1 : 0) : q.j > 5 ? Math.abs(G) * q.j * 0.8 : G * q.j * 0.7;
      if (q.wave) o += q.wave[0] * 0.8 * Math.sin((s / q.wave[1]) * TAU);
      g.globalAlpha = q.a * (0.55 + 0.45 * rnd());
      g.beginPath();
      g.arc(
        W.X[p] + W.X[p + 2] * o + Math.cos(i * 2.4) * r,
        W.X[p + 1] + W.X[p + 3] * o + Math.sin(i * 2.4) * r,
        0.72 / S,
        0,
        7,
      );
      g.fill();
    }
  }
};
