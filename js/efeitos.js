/* Efeitos especiais: máscara SAMIRA (canvas), vídeo do hero, linha do tempo, credencial 3D, antes/depois, quiz e botão de WhatsApp */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '5562993761625';

  // 2. Vídeo do hero (só aparece se video/hero.mp4 existir)
  const v = document.getElementById('heroVideo');
  if (v) {
    v.addEventListener('loadeddata', () => v.classList.add('ready'));
    const src = v.querySelector('source');
    src && src.addEventListener('error', () => v.remove());
    if (reduce) v.removeAttribute('autoplay'), v.pause();
  }

  // 1. Máscara SAMIRA
  const sec = document.getElementById('maskSec'), cv = document.getElementById('maskCanvas'),
        ctx = cv.getContext('2d'), cap = document.getElementById('maskCap'), end = document.getElementById('maskEnd');
  const WORD = 'SAMIRA', BG = '#09070d';
  let W = 0, H = 0, dpr = 1, fontPx = 0, ox = 0, oy = 0, textX = 0, baseY = 0, lastP = -1;

  // mede o texto e acha o centro da letra "I", ponto para onde a câmera mergulha
  function layout(){
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    fontPx = W * (W < 960 ? 0.30 : 0.26);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `400 ${fontPx}px Anton, Impact, sans-serif`;
    const full = ctx.measureText(WORD), pre = ctx.measureText('SAM').width, iM = ctx.measureText('I');
    const asc = full.actualBoundingBoxAscent, desc = full.actualBoundingBoxDescent;
    textX = (W - full.width) / 2;
    baseY = H / 2 + (asc - desc) / 2;
    ox = textX + pre + iM.width / 2;
    oy = baseY - iM.actualBoundingBoxAscent / 2;
    lastP = -1;
  }

  function drawMask(p){
    if (Math.abs(p - lastP) < 0.0004) return; lastP = p;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const fade = p > .88 ? Math.max(0, 1 - (p - .88) / .1) : 1;  // some suavemente no fim (e volta suave)
    if (fade <= 0) return;
    ctx.globalAlpha = fade;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    // recorta as letras: onde tem texto, o canvas fica transparente e a foto aparece
    const sc = 1 + Math.pow(p, 2.6) * 70;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 1;
    ctx.translate(ox, oy); ctx.scale(sc, sc); ctx.translate(-ox, -oy);
    ctx.font = `400 ${fontPx}px Anton, Impact, sans-serif`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#000';
    ctx.fillText(WORD, textX, baseY);
    ctx.globalCompositeOperation = 'source-over';
  }
  function setOrigin(){ layout(); }
  // 5. Timeline
  const tl = document.getElementById('timeline'), tlFill = document.getElementById('tlFill');
  // 7. Botão flutuante
  const wa = document.getElementById('waFloat'), hero = document.querySelector('.hero'), final = document.querySelector('.final');

  function frame(){
    const h = innerHeight;
    if (!reduce && sec) {
      const r = sec.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / (sec.offsetHeight - h), 0), 1);
      if (r.bottom > 0 && r.top < h) drawMask(p);
      cap.style.opacity = p < .08 ? 1 : 0;
      end.classList.toggle('show', p > .82);
    }
    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(Math.max((h * .6 - r.top) / r.height, 0), 1);
      tlFill.style.transform = `scaleY(${p})`;
    }
    const pastHero = hero.getBoundingClientRect().bottom < h * .3;
    const atFinal = final.getBoundingClientRect().top < h * .7;
    wa.classList.toggle('show', pastHero && !atFinal);
  }
  let t = false;
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(() => { frame(); t = false; }); } }, { passive: true });
  // no celular o botão flutuante sai da frente enquanto a pessoa rola
  let idle;
  addEventListener('scroll', () => {
    if (innerWidth > 960) return;
    wa.classList.add('scrolling'); clearTimeout(idle);
    idle = setTimeout(() => wa.classList.remove('scrolling'), 900);
  }, { passive: true });
  addEventListener('resize', () => { setOrigin(); frame(); });
  (document.fonts ? document.fonts.load('400 100px Anton') : Promise.resolve()).then(() => { setOrigin(); frame(); });
  setOrigin(); frame();

  // 4. Ficha de atleta com tilt 3D
  const card = document.getElementById('athlete');
  if (card && matchMedia('(pointer: fine)').matches && !reduce) {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 12}deg)`;
      card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  }

  // 3. Antes e depois
  const ba = document.getElementById('ba');
  if (ba) {
    const input = ba.querySelector('input');
    const set = val => ba.style.setProperty('--pos', val + '%');
    input.addEventListener('input', () => set(input.value));
    // Troque os conteúdos de cada par aqui quando tiver as fotos
    const pairs = [
      ['Foto “antes” da aluna 1', 'Foto “depois” da aluna 1'],
      ['Foto “antes” da aluna 2', 'Foto “depois” da aluna 2'],
      ['Foto “antes” da aluna 3', 'Foto “depois” da aluna 3'],
    ];
    document.querySelectorAll('#baDots button').forEach((b, i) => b.addEventListener('click', () => {
      document.querySelectorAll('#baDots button').forEach(x => x.classList.remove('on')); b.classList.add('on');
      ba.querySelector('.before .ph-txt').textContent = pairs[i][0];
      ba.querySelector('.after .ph-txt').textContent = pairs[i][1];
      input.value = 50; set(50);
    }));
    // dica de movimento ao aparecer
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || reduce) return; io.disconnect();
      let k = 0; const anim = () => { k += .02; const val = 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k); set(val); if (k < 1) requestAnimationFrame(anim); else set(50); };
      setTimeout(() => requestAnimationFrame(anim), 600);
    }, { threshold: .5 });
    io.observe(ba);
  }

  // 6. Quiz
  const qs = [...document.querySelectorAll('#quizBox .q')], bar = document.getElementById('qBar'), stepTxt = document.getElementById('qStep');
  const ans = {}; let cur = 0;
  function go(i){
    qs[cur].classList.remove('active'); qs[cur].classList.add('out');
    const prev = qs[cur]; setTimeout(() => prev.classList.remove('out'), 600);
    cur = i; qs[cur].classList.add('active');
    bar.style.width = (Math.min(cur, 3) / 3 * 100) + '%';
    stepTxt.textContent = cur < 3 ? `Pergunta ${cur + 1} de 3` : 'Resultado';
  }
  qs.slice(0, 3).forEach((q, i) => q.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => {
    q.querySelectorAll('.opt').forEach(x => x.classList.remove('sel')); o.classList.add('sel');
    ans[q.dataset.key] = o.dataset.v;
    setTimeout(() => { if (i < 2) go(i + 1); else { result(); go(3); } }, 320);
  })));
  function result(){
    let plan, desc;
    if (ans.objetivo === 'competir no palco') { plan = 'Rumo ao palco'; desc = 'Eu te ajudo com o treino e com a pose, passo a passo, até o dia do palco.'; }
    else if (ans.formato === 'presencial') { plan = 'Personal presencial'; desc = 'Eu do seu lado no treino, corrigindo a técnica e ajustando a carga.'; }
    else { plan = 'Consultoria online'; desc = 'Treino montado pra você, vídeo dos exercícios e ajuste todo mês. Você treina no seu horário.'; }
    if (ans.objetivo === 'ganhar massa e glúteos' || ans.objetivo === 'emagrecer e definir') desc += ' Com foco em ' + ans.objetivo + '.';
    document.getElementById('qPlan').textContent = plan;
    document.getElementById('qDesc').textContent = desc;
    const msg = `Oi Samira! Fiz o quiz do seu site 💜\nObjetivo: ${ans.objetivo}\nFormato: ${ans.formato}\nNível: ${ans.nivel}\nQuero saber mais sobre o plano "${plan}".`;
    document.getElementById('qWa').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  }
  document.getElementById('qRestart').addEventListener('click', () => {
    qs.forEach(q => q.querySelectorAll('.opt').forEach(x => x.classList.remove('sel'))); go(0);
  });
})();
