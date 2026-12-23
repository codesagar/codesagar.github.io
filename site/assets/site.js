// Small enhancements only: the page is complete without this file.
(() => {
  const header = document.querySelector('.site-header');
  const button = document.querySelector('.menu-button');
  const nav = document.getElementById('site-nav');

  // Project details: collapsed on phones, always open on wider screens
  const phone = window.matchMedia('(max-width: 560px)');
  const details = [...document.querySelectorAll('.project-more')];
  const syncDetails = () => details.forEach(d => { d.open = !phone.matches; });
  syncDetails();
  phone.addEventListener('change', syncDetails);
  const openProject = hash => {
    const target = hash && hash.startsWith('#project-') ? document.getElementById(hash.slice(1)) : null;
    const more = target?.querySelector('.project-more');
    if (more) more.open = true;
  };
  openProject(location.hash);
  window.addEventListener('hashchange', () => openProject(location.hash));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#project-"]');
    if (link) openProject(link.getAttribute('href'));
  });
  window.addEventListener('beforeprint', () => details.forEach(d => { d.open = true; }));

  // Mobile menu
  const setMenu = open => {
    if (!button || !nav) return;
    button.setAttribute('aria-expanded', String(open));
    button.querySelector('span').textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('open', open);
  };
  button?.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button?.getAttribute('aria-expanded') === 'true') { setMenu(false); button.focus(); }
  });
  document.addEventListener('click', event => {
    if (nav?.classList.contains('open') && !event.target.closest('.site-header')) setMenu(false);
  });

  // Header border once the page scrolls
  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Highlight the section in view
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const visible = new Map();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0));
      let best = null;
      let bestRatio = 0;
      sections.forEach(section => {
        const ratio = visible.get(section.id) || 0;
        if (ratio > bestRatio) { best = section.id; bestRatio = ratio; }
      });
      links.forEach(link => {
        if (best && link.getAttribute('href') === `#${best}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-70px 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    sections.forEach(section => observer.observe(section));
  }

  // Copy email
  const copy = document.querySelector('.copy-email');
  if (copy && navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    const label = copy.querySelector('span');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.copy);
        label.textContent = 'Copied';
      } catch {
        label.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => { label.textContent = 'Copy'; }, 2000);
    });
  }
})();
