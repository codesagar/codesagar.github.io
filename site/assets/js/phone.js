// The phone page: real pictures instead of drawings, a bar at the bottom, and a quiet drift of points behind the words.
import { FRAMES, HUES, TAU, band, roundRect, walk } from './shared.js';

export const start = () => {
  const bar = document.getElementById('bar'),
    sheet = document.getElementById('sheet'),
    name = bar.querySelector('span'),
    root = document.documentElement,
    secs = [...document.querySelectorAll('main>section')],
    hero = secs[0],
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dotted = () =>
    document.querySelectorAll('[data-fr]').forEach(e => {
      const k = e.dataset.fr;
      if (k === 'halo' || k === 'voice' || !e.offsetWidth) return;
      const M = k === 'badge' || k === 'thumb' ? 16 : 62,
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
      let z = 1;
      const rnd = () => {
        z = (z * 16807) % 2147483647;
        return z / 2147483647;
      };
      for (const q of FRAMES[k](M, M, w, h)) {
        const W = walk(q.p),
          n = q.ball || q.run ? q.n * 0.5 : W.L * q.d * (q.j > 5 ? 0.35 : 0.62);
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
            0.72,
            0,
            7,
          );
          g.fill();
        }
      }
    });
  dotted();
  bar.hidden = false;
  bar.classList.add('off');
  sheet.addEventListener('click', e => {
    if (e.target.closest('a')) sheet.hidePopover();
  });
  const nm = id => (id === 'home' ? 'Home' : sheet.querySelector('[data-k=' + id + ']').textContent);
  const cv = document.getElementById('field'),
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: false });
  let W,
    H,
    D,
    boxes = [],
    raf = 0,
    run = !calm,
    prev = 0,
    t = 0;
  const M = 700,
    x = new Float32Array(M),
    y = new Float32Array(M),
    al = new Float32Array(M),
    li = new Float32Array(M),
    r1 = new Float32Array(M),
    b = new Float32Array(3 * M);
  const spy = () => {
    const m = innerHeight * 0.45;
    let s = null;
    for (const e of secs) if (e.offsetHeight && (!s || e.getBoundingClientRect().top < m)) s = e;
    bar.classList.toggle('off', hero.getBoundingClientRect().bottom > innerHeight * 0.35);
    if (root.dataset.tone !== s.id) {
      root.dataset.tone = s.id;
      bar.style.setProperty('--h', HUES[s.id][0]);
      name.textContent = nm(s.id);
    }
  };
  addEventListener('scroll', spy, { passive: true });
  spy();
  if (!gl) return;
  const sh = (k, s) => {
      const o = gl.createShader(k);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(
    pr,
    sh(
      gl.VERTEX_SHADER,
      'attribute vec3 p;uniform vec2 r;uniform float s;varying float a;void main(){gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=s;a=p.z;}',
    ),
  );
  gl.attachShader(
    pr,
    sh(
      gl.FRAGMENT_SHADER,
      'precision mediump float;varying float a;uniform vec3 c;void main(){gl_FragColor=vec4(c,a*smoothstep(.5,.25,length(gl_PointCoord-.5)));}',
    ),
  );
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const u = k => gl.getUniformLocation(pr, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(pr, 0, 'p');
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const els = [
    ...document.querySelectorAll(
      'header .wrap>a,.who>*,#map,h2,.lede,.tx>*:not(h2,.lede),.sh1,.dogs,.gs,.pl,.tl>ol>li,.gt1,.cs li,.hint,.tk,.cls>*:not(h3),.n5',
    ),
  ];
  const meas = () => {
    boxes = els
      .map(e => {
        const r = e.getBoundingClientRect();
        return [r.left - 8, r.right + 8, r.top + scrollY - 7, r.bottom + scrollY + 7];
      })
      .filter(q => q[1] - q[0] > 20);
  };
  const size = () => {
    D = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * D;
    cv.height = H * D;
    gl.viewport(0, 0, cv.width, cv.height);
    meas();
  };
  for (let i = 0; i < M; i++) {
    r1[i] = Math.random();
    li[i] = Math.random() * 8;
  }
  size();
  for (let i = 0; i < M; i++) {
    x[i] = Math.random() * W;
    y[i] = Math.random() * H;
  }
  const c = [0.8, 0.86, 0.95];
  let last = 0;
  const step = now => {
    raf = 0;
    if (now - last < 30) {
      raf = requestAnimationFrame(step);
      return;
    }
    const dt = Math.min(now - last, 80) / 1000;
    last = now;
    t += dt;
    const sy = scrollY,
      vw = boxes.filter(q => q[3] > sy - 20 && q[2] < sy + H + 20);
    for (let i = 0; i < M; i++) {
      li[i] += dt;
      x[i] += (16 + 20 * r1[i]) * dt;
      y[i] += 12 * Math.sin(x[i] * 0.018 + t * 0.3 + r1[i]) * dt;
      if (li[i] > 9 || x[i] > W + 8) {
        li[i] = 0;
        al[i] = 0;
        x[i] = x[i] > W + 8 ? -6 : Math.random() * W;
        y[i] = Math.random() * H;
      }
      const Y = y[i] + sy;
      let q = 0;
      for (const w of vw)
        if (x[i] > w[0] && x[i] < w[1] && Y > w[2] && Y < w[3]) {
          q = 1;
          break;
        }
      const e = q ? 0 : Math.min(1, li[i], 9 - li[i]) * (0.2 + 0.5 * r1[i]);
      al[i] += (e - al[i]) * (q ? 1 : 0.14);
      b[3 * i] = x[i];
      b[3 * i + 1] = y[i];
      b[3 * i + 2] = al[i];
    }
    gl.bufferData(gl.ARRAY_BUFFER, b, gl.DYNAMIC_DRAW);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u('r'), W, H);
    gl.uniform1f(u('s'), 2.3 * D);
    gl.uniform3f(u('c'), ...c);
    gl.drawArrays(gl.POINTS, 0, M);
    if (run) raf = requestAnimationFrame(step);
  };
  new ResizeObserver(meas).observe(document.body);
  let lw = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== lw && innerWidth <= 900) {
      lw = innerWidth;
      size();
      dotted();
    }
  });
  if (calm) return;
  raf = requestAnimationFrame(step);
  const pb = document.querySelector('.pz2');
  pb.onclick = () => {
    run = !run;
    pb.textContent = run ? 'Pause background' : 'Play background';
    if (run && !raf) raf = requestAnimationFrame(step);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (run && !raf) raf = requestAnimationFrame(step);
  });
};
