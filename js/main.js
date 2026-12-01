/* Base: entrada do hero, revelações ao rolar, contadores, menu, parallax, serviços em scroll horizontal, FAQ e cursor */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Entrada imediata do hero (sem tela de carregamento)
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('loaded')));

  // Divide títulos em palavras para o reveal
  document.querySelectorAll('[data-split]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part;
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    el.querySelectorAll('.w > span').forEach((s, i) => s.style.transitionDelay = (i * 0.06) + 's');
  });

  // Reveal com IntersectionObserver
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        if (e.target.querySelector('[data-count]')) countUp(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, [data-split], .step').forEach(el => io.observe(el));

  // Contadores
  function countUp(root) {
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || '';
      const t0 = performance.now(), dur = reduce ? 0 : 1800;
      const tick = now => {
        const p = dur ? Math.min((now - t0) / dur, 1) : 1;
        const v = target * (1 - Math.pow(1 - p, 4));
        el.textContent = v.toFixed(dec).replace('.', ',') + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // Nav, progresso, parallax, scroll horizontal
  const nav = document.getElementById('nav');
  const bar = document.getElementById('progress');
  const hScroll = document.getElementById('hScroll');
  const hTrack = document.getElementById('hTrack');
  const hBar = document.getElementById('hBar');
  const pars = [...document.querySelectorAll('[data-parallax]')];
  const inners = [...document.querySelectorAll('[data-parallax-inner]')];
  const desktopH = () => !reduce;

  let ticking = false;
  function onScroll() {
    const y = scrollY, h = innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    bar.style.transform = `scaleX(${y / (document.documentElement.scrollHeight - h)})`;

    if (!reduce) {
      pars.forEach(el => el.style.translate = `0 ${y * parseFloat(el.dataset.parallax)}px`);
      inners.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h) return;
        const off = (r.top + r.height / 2 - h / 2) * parseFloat(el.dataset.parallaxInner);
        el.style.transform = `translate3d(0, ${off}px, 0)`;
      });
    }

    if (desktopH()) {
      const r = hScroll.getBoundingClientRect();
      const total = hScroll.offsetHeight - h;
      const p = Math.min(Math.max(-r.top / total, 0), 1);
      const max = hTrack.scrollWidth - innerWidth + innerWidth * 0.1;
      hTrack.style.transform = `translate3d(${-p * Math.max(max, 0)}px,0,0)`;
      hBar.style.transform = `scaleX(${p})`;
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // FAQ
  document.querySelectorAll('.faq-q').forEach(b => b.addEventListener('click', () => {
    const item = b.parentElement, open = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!open) item.classList.add('open');
  }));

  // Menu mobile
  const menuBtn = document.getElementById('menuBtn');
  menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // Cursor custom (apenas ponteiro fino)
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    const c = document.getElementById('cursor');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.left = cx + 'px'; c.style.top = cy + 'px'; requestAnimationFrame(loop); })();
    document.querySelectorAll('a, button, .card').forEach(el => {
      el.addEventListener('mouseenter', () => c.classList.add('big'));
      el.addEventListener('mouseleave', () => c.classList.remove('big'));
    });
  } else {
    document.getElementById('cursor').style.display = 'none';
  }
})();
