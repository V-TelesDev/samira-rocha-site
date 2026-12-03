/* Base: entrada do hero, revelações ao rolar, contadores, menu (com indicador), parallax, cor de fundo por seção, folha clara, botões magnéticos, FAQ e cursor */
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
  // .reveal-clip começa com clip-path fechado (área visível zero), então o observer não o detecta:
  // observa o pai e revela o filho junto
  const clipIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.querySelectorAll(':scope > .reveal-clip').forEach(el => el.classList.add('in'));
    clipIO.unobserve(e.target);
  }), { threshold: 0.2 });
  document.querySelectorAll('.reveal-clip').forEach(el => clipIO.observe(el.parentElement));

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

  // Nav, progresso, parallax, indicador do menu, cor de fundo, folha clara
  const nav = document.getElementById('nav');
  const bar = document.getElementById('progress');
  const pars = [...document.querySelectorAll('[data-parallax]')];
  const inners = [...document.querySelectorAll('[data-parallax-inner]')];
  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const ind = document.querySelector('.nav-ind');
  const bgSections = [...document.querySelectorAll('[data-bg]')];
  const sheet = document.querySelector('.light-sheet');
  let currentBg = '';

  // menu: barrinha desliza até o link da seção visível
  function updateNav(h){
    let active = null;
    links.forEach(a => {
      const sec = document.querySelector(a.getAttribute('href'));
      if (sec && sec.getBoundingClientRect().top < h * .45) active = a;
    });
    links.forEach(a => a.classList.toggle('active', a === active));
    if (!ind) return;
    if (!active || active.offsetParent === null) { ind.style.opacity = 0; return; }
    ind.style.opacity = 1;
    ind.style.width = active.offsetWidth + 'px';
    ind.style.transform = `translateX(${active.offsetLeft}px)`;
  }

  // cor de fundo muda suave conforme a seção que está no meio da tela
  function updateBg(h){
    let bg = null;
    bgSections.forEach(sec => { const r = sec.getBoundingClientRect(); if (r.top < h * .5 && r.bottom > h * .5) bg = sec.dataset.bg; });
    if (bg && bg !== currentBg) { currentBg = bg; document.body.style.backgroundColor = bg; }
  }

  // folha clara dos serviços cresce ao entrar na tela
  function updateSheet(h){
    if (!sheet || reduce) return;
    const r = sheet.getBoundingClientRect();
    const p = Math.min(Math.max((h - r.top) / (h * .7), 0), 1);
    sheet.style.transform = `scale(${0.92 + p * 0.08})`;
  }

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

    updateNav(h);
    updateBg(h);
    updateSheet(h);
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Botões magnéticos: puxam levemente na direção do cursor
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        btn.style.translate = `${dx * .25}px ${dy * .35}px`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.translate = '0px 0px'; });
    });
  }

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
