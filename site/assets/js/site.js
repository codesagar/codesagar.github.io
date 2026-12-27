// Behavior for the whole page. Without it, everything is still on the page and every link works.

// On a phone, a row that opens stays under the finger, and the page never slips back to the screen before it.
const keep = (row, change) => {
  const y = row.getBoundingClientRect().top;
  change();
  const by = row.getBoundingClientRect().top - y,
    view = scrollY + row.closest('.view,.era,section').getBoundingClientRect().top;
  if (Math.abs(by) > 1) scrollTo({ top: Math.max(view, scrollY + by), behavior: 'instant' });
};

// Deep dives: one project at a time, in place. Every project keeps its own address, and without this script they are simply all on the page.
{
  const D = document.getElementById('professional'),
    T = document.getElementById('professional-tp'),
    G = [...T.querySelectorAll('.grp')],
    SW = [...T.querySelectorAll('.gs a')],
    A = [...T.querySelectorAll('article')],
    L = [...T.querySelectorAll('.rl')],
    cap = T.querySelector('.slot p'),
    last = {},
    wide = () => innerWidth > 900,
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const find = h => {
    const e = h && document.getElementById(h);
    return !e || !T.contains(e)
      ? null
      : e.matches('article')
        ? e
        : e.matches('.grp')
          ? last[e.id] || e.querySelector('article')
          : null;
  };
  // closed: show the group with every project folded up, which is how a phone opens
  const pick = (a, closed) => {
    const g = a.closest('.grp');
    last[g.id] = a;
    G.forEach(e => e.classList.toggle('on', e === g));
    SW.forEach(e =>
      e.dataset.g === g.id ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'),
    );
    A.forEach((e, i) => {
      const on = e === a && !closed;
      e.classList.toggle('on', on);
      L[i].classList.toggle('on', on);
      L[i].setAttribute('aria-expanded', on);
    });
    D.dataset.tone = g.id;
    cap.innerHTML = a.dataset.cap;
    T.classList.toggle('nocap', !a.dataset.cap);
    dispatchEvent(new Event('dive'));
  };
  const show = (a, how, h) =>
    (wide() || /^(work|research)$/.test(h || '') ? D : L[A.indexOf(a)]).scrollIntoView({
      behavior: how || (calm ? 'auto' : 'smooth'),
    });
  document.addEventListener('click', e => {
    const k = e.target.closest('a[href^="#"]');
    if (!k || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const h = k.hash.slice(1),
      a = find(h);
    if (!a) return;
    e.preventDefault();
    const inside = T.contains(k),
      i = A.indexOf(a);
    if (inside) {
      if (!wide() && k === L[i] && k.classList.contains('on')) {
        k.classList.remove('on');
        a.classList.remove('on');
        k.setAttribute('aria-expanded', false);
        return;
      }
      if (wide()) pick(a);
      else keep(k, () => pick(a, k !== L[i]));
      history.replaceState(null, '', '#' + h);
    } else {
      const group = !wide() && a.id !== h;
      pick(a, group);
      history.pushState(null, '', '#' + h);
      show(a, 0, h);
      if (!group) L[i].focus({ preventScroll: true });
    }
  });
  addEventListener('popstate', () => {
    const a = find(location.hash.slice(1));
    if (a) {
      pick(a);
      show(a, 'instant', location.hash.slice(1));
    }
  });
  const a0 = find(location.hash.slice(1));
  pick(a0 || A[0], !wide() && a0?.id !== location.hash.slice(1));
  matchMedia('(min-width:901px)').addEventListener('change', () => {
    if (wide() && !A.some(a => a.classList.contains('on'))) pick(Object.values(last).at(-1));
  });
  if (a0) {
    const go = () => show(a0, 'instant', location.hash.slice(1));
    requestAnimationFrame(go);
    addEventListener('load', () => {
      go();
      setTimeout(go, 60);
      setTimeout(go, 260);
    });
  }
}

// More about a role or a degree: point at it, focus it or press it. On a phone each one opens in place.
{
  const T = document.querySelector('.tl'),
    LI = [...document.querySelectorAll('.tl li[data-k],.cs li[data-k]')],
    wide = () => innerWidth > 900,
    hit = l => l.querySelector('button,.bd'),
    role = l => T.contains(l),
    row = l => !l.closest('.cs');
  let on = null,
    pin = null,
    z = 0,
    touch = false;
  const st = (l, v) => {
      l.classList.toggle('on', v);
      const b = hit(l);
      b.matches('button') && b.setAttribute('aria-expanded', v);
    },
    side = l => {
      if (role(l) && wide()) place(l);
    };
  // A role's details open in the empty part of the chart: try every spot, and take the one that hides the least and is nearest.
  const box = e => {
      const r = e.getBoundingClientRect();
      return [r.left, r.top, r.right, r.bottom];
    },
    over = (a, b) =>
      Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
      Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])),
    words = 'h4 b,.og,.br i';
  const wd = (p, w) => {
      const g = p.querySelector('.pg'),
        q = p.querySelector('.ph1');
      p.style.setProperty('--pw', w + 'px');
      p.classList.remove('lw');
      g && p.classList.toggle('lw', g.getBoundingClientRect().left < q.getBoundingClientRect().right);
    },
    place = l => {
      const p = l.querySelector('.pop'),
        W = T.getBoundingClientRect(),
        L = l.getBoundingClientRect(),
        own = [...l.querySelectorAll(words)].map(box),
        wall = [];
      T.querySelectorAll('li[data-k]').forEach(q =>
        q.querySelectorAll(words).forEach(e => wall.push([box(e), q === l ? 12 : 8])),
      );
      T.querySelectorAll('h2').forEach(e => wall.push([box(e), 9]));
      T.querySelectorAll('.gt1,.hint').forEach(e => wall.push([box(e), 3]));
      T.querySelectorAll('.yr,.say').forEach(e => wall.push([box(e), e.className === 'yr' ? 2 : 6]));
      let best = null;
      for (const w of [340, 380, 420, 460, 500, 540]) {
        wd(p, w);
        const h = p.offsetHeight,
          y0 = Math.max(70, W.top - 8),
          y1 = Math.min(innerHeight - 10, W.bottom + 30) - h;
        for (let y = y0; y <= y1; y += 8)
          for (let x = W.left; x <= W.right - w; x += 10) {
            const b = [x - 9, y - 7, x + w + 9, y + h + 7];
            let c =
              Math.min(
                ...own.map(o =>
                  Math.hypot(Math.max(0, o[0] - b[2], b[0] - o[2]), Math.max(0, o[1] - b[3], b[1] - o[3])),
                ),
              ) *
                9 +
              w * h * 0.0016;
            for (const [q, k] of wall) {
              c += over(b, q) * k;
              if (best && c >= best[0]) break;
            }
            if (!best || c < best[0]) best = [c, x - L.left, y - L.top, w];
          }
      }
      if (best) {
        p.style.setProperty('--px', best[1] + 'px');
        p.style.setProperty('--py', best[2] + 'px');
        wd(p, best[3]);
      }
    };
  const set = l => {
      clearTimeout(z);
      if (l === on) return;
      on && st(on, false);
      on = l;
      if (l) {
        side(l);
        st(l, true);
      }
      dispatchEvent(new CustomEvent('role', { detail: l && role(l) ? l.dataset.k : null }));
    },
    soon = (l, ms) => {
      clearTimeout(z);
      z = setTimeout(() => set(l), ms);
    };
  document.addEventListener(
    'pointerdown',
    e => {
      touch = e.pointerType === 'touch';
      if (on && (touch || pin) && (wide() || !row(on)) && !e.target.closest('li[data-k]')) {
        pin = null;
        set(null);
      }
    },
    true,
  );
  // On the timeline only a role's words and its bar open it, once the pointer slows down there. Passing over them, or resting beside them, opens nothing.
  let aim = null,
    px = 0,
    py = 0,
    pt = 0,
    near = 0;
  const far = e => {
    const b = box(on.querySelector('.pop'));
    return Math.hypot(Math.max(0, b[0] - e.clientX, e.clientX - b[2]), Math.max(0, b[1] - e.clientY, e.clientY - b[3]));
  };
  document.addEventListener(
    'pointermove',
    e => {
      if (e.pointerType !== 'mouse' || !wide()) return;
      const q = e.target.closest ? e.target.closest('.tl li[data-k]') : null,
        l = q && e.target.closest('h4 b,.og,.br i') ? q : null,
        inside = q && q === on && e.target.closest('.pop'),
        now = performance.now(),
        v = Math.hypot(e.clientX - px, e.clientY - py) / Math.max(4, now - pt);
      px = e.clientX;
      py = e.clientY;
      pt = now;
      if (inside || (l && l === on)) {
        aim = null;
        near = 1e4;
        clearTimeout(z);
        return;
      }
      const f = on && role(on) && on !== pin ? far(e) : 0,
        to = f < near - 1;
      if (to) near = f;
      if (l) {
        if (aim !== l || v > 0.45 || (on && to)) {
          aim = l;
          soon(l, 150);
        }
        return;
      }
      if (aim && aim !== on && !on) clearTimeout(z);
      if (on && role(on) && on !== pin && (aim || to)) soon(pin, 320);
      aim = null;
    },
    { passive: true },
  );
  T.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse' && wide()) {
      aim = null;
      if ((on && role(on) && on !== pin) || !on) soon(pin, 280);
    }
  });
  LI.forEach(l => {
    const b = hit(l),
      acc = () => row(l) && !wide();
    if (!role(l)) {
      l.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && !acc()) soon(l, on ? 70 : 110);
      });
      l.addEventListener('pointerleave', e => {
        if (e.pointerType === 'mouse' && !acc()) soon(pin, 190);
      });
    } else l.querySelectorAll('.br i').forEach(i => i.addEventListener('click', () => wide() && b.click()));
    b.addEventListener('focus', () => {
      if (!acc() && b.matches(':focus-visible')) set(l);
    });
    l.addEventListener('focusout', e => {
      if (!acc() && !l.contains(e.relatedTarget) && (on === l || pin === l)) {
        if (pin === l) pin = null;
        soon(null, 60);
      }
    });
    // A role or the workstation photo opens under the pointer and stays open after a press. A certificate goes to Credly, and on a touch screen the first tap shows its title.
    b.addEventListener('click', e => {
      if (!row(l)) {
        if (touch && on !== l) {
          e.preventDefault();
          set(l);
        }
        return;
      }
      if (!wide()) {
        keep(b, () => st(l, !l.classList.contains('on')));
        return;
      }
      if (touch && on === l) {
        pin = null;
        set(null);
      } else {
        pin = l;
        set(l);
      }
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && on) {
      pin = null;
      set(null);
    }
  });
  matchMedia('(min-width:901px)').addEventListener('change', () => {
    pin = on = null;
    LI.forEach(l => st(l, false));
  });
}

// Only the wheel and the scrolling keys do this: links, find in page and the scroll bar are left alone, and so is anyone who asked for less motion.
// A finger on a phone gets the browser's own settling, from the style sheet.
{
  const SECTIONS = [...document.querySelectorAll('main>section')],
    // On a phone, Experience & Learning and Speaking & Teaching are two views each
    PHONE = SECTIONS.flatMap(s => {
      const parts = [...s.querySelectorAll('.era,.talks,.cls')];
      return parts.length ? parts : [s];
    }),
    views = () => (innerWidth > 900 ? SECTIONS : PHONE),
    off = matchMedia('(prefers-reduced-motion: reduce)'),
    mouse = matchMedia('(pointer: fine)'),
    yes = () =>
      (innerWidth > 900 || (mouse.matches && innerHeight >= 540)) &&
      !off.matches &&
      !document.querySelector('dialog[open],[popover]:popover-open'),
    near = () => Math.min(170, innerHeight * 0.17),
    stops = () =>
      views().map(s => {
        const r = s.getBoundingClientRect(),
          a = Math.round(r.top + scrollY);
        return [a, Math.max(a, Math.round(a + r.height - innerHeight))];
      });
  let to = null,
    from = 0,
    dir = 0,
    t0 = 0,
    x0 = 0,
    v0 = 0,
    raf = 0,
    inp = 0,
    rest = 0,
    whl = -1e4,
    py = scrollY,
    pt = 0,
    vel = 0,
    hold = 0,
    lw = 0,
    ld = 0,
    tail = [];
  const place = y => scrollTo({ top: y, behavior: 'instant' }),
    stop = () => {
      cancelAnimationFrame(raf);
      to = null;
    },
    step = now => {
      const t = Math.max(0, (now - t0) / 1000),
        w = 9.4,
        x = (x0 + (v0 + w * x0) * t) * Math.exp(-w * t);
      if (Math.abs(x) < 1.2) {
        place(to);
        stop();
        hold = performance.now();
        tail = [];
        return;
      }
      place(to + x);
      raf = requestAnimationFrame(step);
    };
  const glide = (y, back) => {
    from = back;
    dir = Math.sign(y - scrollY);
    to = y;
    t0 = performance.now();
    x0 = scrollY - y;
    const cap = 9.4 * Math.abs(x0) * 0.8;
    v0 = Math.max(-cap, Math.min(cap, vel));
    if (v0 * x0 > 0) v0 = 0;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(step);
  };
  // A drift of a few pixels past a view is put right once the wheel is still, so every title comes to rest in the same place.
  const back = () => {
    if (to !== null || !yes()) return;
    const y = scrollY,
      S = stops();
    if (S.some(([a, b]) => y >= a && y <= b)) return;
    const e = S.flat().find(q => Math.abs(q - y) <= 36);
    if (e !== undefined) {
      vel = 0;
      glide(e, e);
    }
  };
  addEventListener(
    'scroll',
    () => {
      const now = performance.now(),
        y = scrollY,
        dy = y - py;
      if (dy && now > pt) vel = (dy / Math.max(8, now - pt)) * 1000;
      py = y;
      pt = now;
      clearTimeout(rest);
      if (now - whl < 900) rest = setTimeout(back, 240);
      if (to !== null || now > inp || !dy || !yes()) return;
      const S = stops();
      for (let i = 0; i < S.length - 1; i++) {
        const e = S[i][1],
          s = S[i + 1][0];
        if (y > e + 1 && y < s - 1) {
          if (dy > 0 && y - e > near()) glide(s, e);
          else if (dy < 0 && s - y > near()) glide(e, s);
          return;
        }
      }
    },
    { passive: true },
  );
  addEventListener(
    'wheel',
    e => {
      if (e.ctrlKey || !yes()) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1),
        a = Math.abs(d),
        now = performance.now(),
        gap = e.timeStamp - lw;
      if (!a || Math.abs(e.deltaX) > a) return;
      lw = e.timeStamp;
      whl = now;
      if (to !== null) {
        e.preventDefault();
        if (Math.sign(d) !== dir && a > 24 && now - t0 > 140) {
          vel = 0;
          glide(from, to);
        }
        ld = a;
        return;
      }
      // A flick on a trackpad keeps sending movement after the view has settled. Let that tail run out, and listen again as soon as a new push begins.
      if (hold) {
        tail.push(a);
        const n = tail.length,
          sum = (i, j) => tail.slice(i, j).reduce((p, q) => p + q, 0),
          notch = gap > 24 && a >= 80 && Math.abs(a - ld) < 2 && now - hold > 160,
          rise = n > 6 && sum(n - 3) > 1.25 * sum(n - 6, n - 3) && a > 12,
          even = n > 12 && sum(n - 5) > 0.97 * sum(n - 10, n - 5) && sum(n - 5) > 18;
        const pd = ld;
        ld = a;
        if (gap > 400 || (gap > 140 && (a >= 80 || a > pd * 1.05 + 1)) || notch || rise || even) hold = 0;
        else {
          e.preventDefault();
          return;
        }
      }
      ld = a;
      inp = now + 280;
    },
    { passive: false },
  );
  addEventListener('keydown', e => {
    if (
      !yes() ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.target.closest('input,textarea,select,[contenteditable],dialog,[popover]')
    )
      return;
    const k = e.key;
    if (k === 'Home' || k === 'End') {
      inp = 0;
      return;
    }
    if (!/^( |PageDown|PageUp|ArrowDown|ArrowUp)$/.test(k) || (k === ' ' && e.target.closest('button,summary'))) return;
    if (to !== null) {
      e.preventDefault();
      return;
    }
    hold = 0;
    inp = performance.now() + 700;
  });
  let tab = 0;
  addEventListener(
    'keydown',
    e => {
      if (e.key === 'Tab') tab = performance.now();
    },
    true,
  );
  addEventListener('focusin', e => {
    if (!yes() || performance.now() - tab > 200) return;
    const i = views().findIndex(s => s.contains(e.target));
    if (i < 0) return;
    requestAnimationFrame(() => {
      const [a, b] = stops()[i],
        y = scrollY;
      inp = 0;
      if (y < a - 1) scrollTo({ top: a });
      else if (y > b + 1) scrollTo({ top: b });
    });
  });
  document.addEventListener(
    'click',
    e => {
      if (e.target.closest('a[href^="#"]')) {
        stop();
        inp = 0;
        hold = 0;
      }
    },
    true,
  );
  addEventListener('popstate', () => {
    stop();
    inp = 0;
  });
  // A direct link is placed at once, and lined up again when the pictures and typefaces have arrived, unless the reader has already moved.
  {
    const R = document.documentElement,
      E = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))),
      nav = performance.getEntriesByType('navigation')[0];
    let moved = !E || (!!nav && nav.type !== 'navigate');
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(k =>
      addEventListener(
        k,
        () => {
          moved = true;
        },
        { passive: true, once: true },
      ),
    );
    const line = () => {
      if (moved || to !== null) return;
      if (innerWidth > 900) {
        const k = views().findIndex(e => e === E || e.contains(E) || E.contains(e));
        if (k >= 0) place(stops()[k][0]);
      } else if (!E.closest('#professional-tp')) E.scrollIntoView({ behavior: 'instant' });
    };
    line();
    addEventListener('load', () => {
      line();
      setTimeout(line, 400);
      setTimeout(() => R.classList.add('rdy'), 700);
    });
    document.fonts && document.fonts.ready.then(() => requestAnimationFrame(line));
  }
  addEventListener('resize', () => {
    stop();
    inp = 0;
  });
}

{
  const D = document.getElementById('yt'),
    V = D.querySelector('.vid'),
    EMBED = /(^|\.)codesagar\.github\.io$|^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (EMBED && D.showModal)
    document.querySelectorAll('.play').forEach(a =>
      a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        const f = document.createElement('iframe'),
          { yt, t, n } = a.dataset;
        f.src = 'https://www.youtube-nocookie.com/embed/' + yt + '?start=' + t + '&autoplay=1&rel=0';
        f.title = 'Video: ' + n;
        document.getElementById('yt-t').textContent = n;
        D.querySelector('.yl a').href = a.href;
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        V.replaceChildren(f);
        D.showModal();
      }),
    );
  D.addEventListener('close', () => V.replaceChildren());
  D.addEventListener('click', e => {
    if (e.target === D) D.close();
  });
}

// Desktop and phone each load only their own code
const wide = matchMedia('(min-width:901px)'),
  started = {};
const start = () => {
  const name = wide.matches ? 'points' : 'phone';
  if (started[name]) return;
  started[name] = true;
  (wide.matches ? import('./points.js') : import('./phone.js')).then(m => m.start());
};
start();
wide.addEventListener('change', () => {
  start();
  dispatchEvent(new Event('resize'));
});
