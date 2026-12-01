/* Hero em WebGL: nuvens e cabelo em movimento, câmera na mão, mouse e rolagem */
/* Hero em WebGL: nuvens e cabelo se mexendo, câmera na mão, mouse e rolagem */
(() => {
  const cv = document.getElementById('heroGL'); if (!cv) return;
  const fig = cv.parentElement, inner = document.querySelector('.hero-inner'), hero = document.querySelector('.hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  if (!gl) return;   // sem WebGL: fica a foto normal
  const MASK = 'img/hero-mascara.png';

  const vs = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
  const fs = `precision highp float;
  varying vec2 v;
  uniform sampler2D uImg, uMask;
  uniform float uT, uZoom, uDark, uCa;
  uniform vec2 uPan;
  const float IA = 0.75;              // proporção da foto (3:4)
  const vec2 FOCUS = vec2(.56,.40);   // ponto de interesse (rosto/tronco)
  float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 q){ float a=.5, s=0.; for(int k=0;k<5;k++){ s+=a*n(q); q=q*2.03+vec2(1.7,9.2); a*=.5; } return s; }
  void main(){
    vec2 sz = uCa > IA ? vec2(1., IA/uCa) : vec2(uCa/IA, 1.);
    vec2 org = clamp(FOCUS - sz*.5, vec2(0.), vec2(1.) - sz);
    vec2 uv = org + v*sz;
    uv = FOCUS + (uv - FOCUS)/uZoom + uPan*sz;
    uv = clamp(uv, vec2(.001), vec2(.999));
    vec4 m = texture2D(uMask, uv);
    float t = uT;
    // cabelo: ondas de vento que correm pelas mechas
    vec2 dh = vec2(
      sin(uv.y*38. - t*2.6 + fbm(uv*6. + t*.35)*5.) * .0045 + (fbm(uv*9. + vec2(t*.9, 0.)) - .5) * .009,
      cos(uv.x*30. - t*2.1 + fbm(uv*7. - t*.3)*4.) * .003
    ) * m.g;
    // nuvens: deformação lenta e deriva horizontal
    // deslocamento limitado (oscila, não acumula) e longe do cabelo, para não duplicar a imagem
    float skyOnly = m.r * (1. - m.g);
    vec2 dc = vec2((fbm(uv*3. + vec2(t*.05, t*.02)) - .5)*.008 + sin(t*.08)*.0025,
                   (fbm(uv*3.5 - t*.04) - .5)*.004) * skyOnly;
    vec3 col = texture2D(uImg, clamp(uv + dh + dc, vec2(.001), vec2(.999))).rgb;
    // fiapos de nuvem extras passando
    float c = fbm(uv*vec2(2.6,5.5) + vec2(-t*.035, t*.004));
    float wisp = smoothstep(.56, .86, c) * m.r;
    col = mix(col, vec3(.97,.98,1.), wisp*.42*(1. - m.g));  // a deriva contínua fica só nos fiapos
    col *= 1. - uDark;
    gl_FragColor = vec4(col, 1.);
  }`;
  function sh(type, src){ const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(o)); return null; } return o; }
  const pr = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
  if (!a || !b) return;
  gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uT = U('uT'), uZoom = U('uZoom'), uDark = U('uDark'), uCa = U('uCa'), uPan = U('uPan');

  function tex(img, unit){
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const photo = fig.querySelector('img');

  let W = 0, H = 0;
  function size(){
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W*d); cv.height = Math.round(H*d);
    gl.viewport(0, 0, cv.width, cv.height);
  }

  // mouse: a câmera acompanha o ponteiro com suavidade
  let mx = 0, my = 0, sx = 0, sy = 0;
  if (matchMedia('(pointer: fine)').matches) addEventListener('mousemove', e => { mx = e.clientX/innerWidth - .5; my = e.clientY/innerHeight - .5; });

  const t0 = performance.now();
  function draw(now){
    const t = reduce ? 0 : (now - t0) / 1000;
    const vh = innerHeight, sp = Math.min(Math.max(scrollY / vh, 0), 1.2);
    const visible = hero.getBoundingClientRect().bottom > 0;
    if (visible) {
      sx += (mx - sx) * .05; sy += (my - sy) * .05;
      // câmera na mão: oscilação lenta e orgânica
      const hx = Math.sin(t*.53)*.004 + Math.sin(t*1.31)*.0018, hy = Math.cos(t*.41)*.003 + Math.sin(t*1.07)*.0015;
      const breathe = 1.04 + Math.sin(t*.12)*.025;          // zoom de respiração contínuo
      const dolly = 1 + sp*.28;                               // rolagem: aproxima
      gl.uniform1f(uT, t);
      gl.uniform1f(uZoom, breathe * dolly);
      gl.uniform1f(uDark, Math.min(sp*.55, .6));
      gl.uniform1f(uCa, W / H);
      gl.uniform2f(uPan, -sx*.035 + hx, -sy*.025 + hy - sp*.06);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // rolagem: foto desce devagar, texto sobe mais rápido e some
      if (!reduce) {
        cv.style.transform = `translate3d(0, ${sp*12}vh, 0)`;
        inner.style.transform = `translate3d(0, ${-sp*140}px, 0)`;
        inner.style.opacity = Math.max(0, 1 - sp*1.3);
      }
    }
    requestAnimationFrame(draw);
  }

  Promise.all([load(photo.currentSrc || photo.src), load(MASK)]).then(([img, mask]) => {
    gl.useProgram(pr);
    try { tex(img, 0); tex(mask, 1); }
    catch (e) { console.info('WebGL bloqueado (abra com um servidor local, ex.: Live Server). Usando a foto normal.'); return; }
    gl.uniform1i(U('uImg'), 0); gl.uniform1i(U('uMask'), 1);
    size(); addEventListener('resize', size);
    fig.classList.add('gl-on'); cv.classList.add('ready');
    requestAnimationFrame(draw);
  }).catch(() => {});
})();
