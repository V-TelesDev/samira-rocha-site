# Catálogo de técnicas — landing pages com efeitos

Tudo o que foi usado no site da Samira, explicado para reaproveitar em outros projetos. Cada item diz **o que é**, **como funciona** e **os cuidados** necessários.

---

## 1. Base visual

### Paleta escura com degradê de marca
- Variáveis no `:root`: `--bg`, `--surface`, `--line`, `--gray`, `--white`, mais duas cores de marca (roxo `#8b3dff` e rosa `#ff3d9a`).
- `--grad: linear-gradient(120deg, roxo, rosa)` reaproveitado em botões, textos e barras.
- **Texto em degradê:** `background: var(--grad); -webkit-background-clip: text; background-clip: text; color: transparent;`
  - ⚠️ Não use `text-shadow` em texto com degradê, porque a sombra aparece através das letras transparentes e escurece o texto. Use `text-shadow: none` nesse elemento.

### Tipografia com contraste
- Títulos em **Anton** (condensada), uma palavra de destaque em **Instrument Serif** itálica e texto corrido em **Manrope**. Três famílias no máximo.
- Anton só tem peso 400: use `font-synthesis: none` no `body` para o navegador não criar um negrito falso, e `font-weight: 400` nos títulos.
- Tamanhos fluidos com `clamp(min, vw, max)`.

### Granulado (grain)
SVG `feTurbulence` embutido como `data:` URL num pseudo-elemento, com `opacity: .07–.13` e `mix-blend-mode: overlay`. Dá textura de filme e disfarça fotos com resolução baixa.

---

## 2. Entrada e revelação

### Título que sobe linha por linha
Cada linha fica num `span` com `overflow:hidden`, e o `span` interno começa em `translateY(110%)`. Quando a classe `.loaded` entra no `body`, ele volta para `0`, com `transition-delay` escalonado.
- A classe `.loaded` é adicionada com dois `requestAnimationFrame` seguidos, para a transição rodar logo na abertura, sem tela de carregamento.

### Revelar ao rolar (IntersectionObserver)
`.reveal` começa com `opacity:0; translateY(60px)`. O observer adiciona `.in` com `threshold .18` e então para de observar o elemento. Atrasos com `data-delay="1..3"`.

### Títulos palavra por palavra
O JS envolve cada palavra em `.w > span` (mesmo dentro de `<span class="grad">`) e aplica um `transitionDelay` incremental de 0,06 s por palavra.

### Contadores
`data-count`, `data-decimals` e `data-suffix`, com easing `1 - (1-p)^4` e troca do `.` por `,` para o formato brasileiro.

---

## 3. Efeitos ligados à rolagem

**Padrão de desempenho:** um único listener `scroll` com `{passive:true}`, que agenda um `requestAnimationFrame`. Nunca calcule layout direto no evento de scroll.

### Barra de progresso de leitura
`transform: scaleX(scrollY / (scrollHeight - innerHeight))` com `transform-origin: 0`.

### Parallax
`data-parallax="0.25"` move o elemento `y * fator`. `data-parallax-inner` move a imagem dentro de um container com `overflow:hidden`, de acordo com a distância do centro da tela. A imagem precisa ser cerca de 116% maior que o container para as bordas não aparecerem.

### Seção fixa com scroll horizontal
> Só vale a pena com 5 cards ou mais. Com poucos cards, o movimento lateral fica curto e parece travado: use uma grade com revelação escalonada.
Wrapper com `height: 340vh` e filho `position: sticky; top: 0; height: 100vh`. O progresso `p = -rect.top / (alturaWrapper - innerHeight)` move a trilha com `translateX(-p * (scrollWidth - innerWidth))`.

### Máscara de texto que "mergulha" na foto (SAMIRA)
- **Use canvas, não `scale()` em DOM.** Ampliar texto 70 vezes com CSS faz o navegador redesenhar o texto como imagem no meio da animação, o que causa glitch, principalmente ao rolar para cima.
- O canvas pinta o fundo e depois usa `globalCompositeOperation = 'destination-out'` com `fillText`: as letras viram buracos e a foto embaixo aparece.
- Zoom `1 + p^2.6 * 70`, centrado na letra "I", que é medida com `measureText` depois de `document.fonts.load(...)`.
- No fim, a camada some com `globalAlpha`, de forma suave nos dois sentidos da rolagem.
- Leve em conta o `devicePixelRatio` (máximo 2) e só redesenhe se `p` mudar.

### Hero que se afasta ao rolar
Foto: zoom de aproximação (`dolly`) e descida mais lenta que a página. Texto: sobe mais rápido e some com `opacity`. A diferença de velocidade cria a sensação de profundidade.

### Linha do tempo que se desenha
Trilho com `transform: scaleY(p)` e `transform-origin: top`, em que `p = (innerHeight*.6 - rect.top) / rect.height`.

---

## 4. Tratamento de foto (aspecto profissional)

Três camadas sobre a imagem, na classe `.fx`:
1. `filter: contrast(1.1) saturate(.85) brightness(.9)`
2. `::before` com degradê roxo e rosa em `mix-blend-mode: soft-light` (color grading)
3. `::after` com vinheta radial e escurecimento embaixo, para o texto ficar legível
4. mais o granulado

Para colocar texto sobre a foto: posicione a foto `absolute` em cerca de 60% da largura e use `mask-image: linear-gradient(90deg, transparent, #000 26%)` para ela se fundir no fundo.

---

## 5. Hero em WebGL: partes da foto que se mexem

O efeito dá vida a uma foto estática: nuvens e cabelo se mexem, e o rosto e o corpo ficam parados.

1. **Máscara (PNG pequeno, 360×480):**
   - **R** = céu, por cor: `azul > vermelho+35` ou `pouca saturação e muito brilho`, acima da linha do horizonte, menos a silhueta da pessoa (polígono). Depois `MinFilter` + `GaussianBlur`.
   - **G** = cabelo: elipses sobre as mechas, menos o rosto e o tronco, com intensidade crescente conforme se afasta da cabeça (as pontas mexem mais).
   - Gerada com Python + Pillow + NumPy. Confira sempre sobrepondo a máscara na foto.
2. **Shader de fragmento:**
   - Recorte tipo *cover* dentro do shader (`sz`, `org`) com um ponto de foco (`FOCUS`).
   - Ruído `fbm` (5 oitavas de value noise).
   - Cabelo: deslocamento senoidal + ruído × `m.g`.
   - Nuvens: deformação lenta × `m.r * (1 - m.g)`.
   - Nuvens extras: `smoothstep` sobre `fbm`, misturado com branco, que pode andar para sempre.
3. **Câmera:** oscilação de "câmera na mão" (somas de senos), zoom de respiração, mouse suavizado (`s += (alvo - s) * .05`), aproximação e escurecimento ao rolar.
4. **Foco na abertura:** `filter: blur(18px) brightness(1.45)` → `blur(0)` em 2,2 s.

⚠️ **Lições aprendidas:**
- **Nunca** use deslocamento que cresce sem limite (`t * velocidade`) para amostrar a foto. A área desloca cada vez mais e a imagem aparece duplicada na borda da máscara. Movimento contínuo e infinito só em camadas desenhadas pelo próprio shader (como os fiapos de nuvem). A foto em si só pode oscilar.
- WebGL **não lê imagens em `file://`** (dá erro de segurança). Envolva o `texImage2D` em `try/catch`, mostre a foto normal como reserva e rode o projeto com um servidor local.
- Só desenhe quando o elemento estiver visível. Limite o `devicePixelRatio` a 1,5.

---

## 6. Componentes de conversão

- **Quiz de 3 perguntas → WhatsApp com mensagem pronta:** `https://wa.me/<DDI+DDD+número>?text=${encodeURIComponent(msg)}`. Transição entre perguntas com `.active` / `.out` (`translateX` + `opacity`).
- **Antes e depois:** `clip-path: inset(0 0 0 var(--pos))` na foto de cima + `<input type="range">` invisível por cima (acessível e funciona com toque). Ao aparecer, faz um balanço automático para mostrar que dá para arrastar.
- **Botão flutuante de WhatsApp:** aparece depois do hero e some na chamada final. Anel pulsando com `::before` animado (`scale` + `opacity`).
- **Credencial com tilt 3D:** `perspective` no pai e `rotateX/rotateY` conforme a posição do mouse, mais um brilho radial que segue o cursor via `--mx`/`--my`.
- **Textos de seção:** voz humana, em primeira pessoa e com jeito de conversa. Evitar travessões e chavões de marketing ("sob medida", "método", "intermediários").

---

## 7. Imagens

- Prints do Instagram: recorte só a área da foto (sem interface e sem ícones).
- Fotos pequenas: upscale 4× com **Real-ESRGAN** (`RealESRGAN_x4plus.pth` + `spandrel` + `torch`, processando em blocos de 240 px com 16 px de margem). Depois misture cerca de 22% da original ampliada para a pele não ficar com cara de plástico.
- Para publicar: `.webp` com qualidade 82, cerca de 1400–1600 px no lado maior.
- Não remova marcas d'água de fotógrafos. Use enquadramento ou dê o crédito.

---

## 8. Acessibilidade

- `@media (prefers-reduced-motion: reduce)` desliga as animações e mostra tudo estático (sticky vira estático, máscara escondida).
- Cursor personalizado só com `(pointer: fine)`. Tilt e acompanhamento do mouse só no desktop.
- `alt` descritivo nas fotos, `aria-label` nos botões só com ícone, `aria-hidden` nos elementos decorativos.

---

## 9. Revisão v2 (o que entrou depois da avaliação de frontend)

### Seção em "folha clara" no meio do site
Oito seções escuras seguidas cansam. Uma seção com fundo claro (`--paper: #f5f1f9`), cantos arredondados e uma pequena margem lateral parece uma folha por cima da página. Ao entrar na tela, ela cresce de `scale(.92)` para `scale(1)`, conforme o progresso da rolagem. Dentro dela, as cores de texto são próprias (`--ink`, `--ink-2`), e os cards ficam brancos, com sombra lilás e o degradê da marca no hover.

### Cor de fundo que muda por seção
Cada seção tem `data-bg="#..."`. No scroll, a seção que cruza o meio da tela define o `background-color` do `body`, com `transition: background-color 1.1s`. Use tons escuros próximos entre si, como preto, roxo bem escuro e um tom quente. Seções que tinham fundo próprio passam a ser transparentes.

### Indicador da seção atual no menu
Um `<span class="nav-ind">` dentro de `.nav-links`. O link ativo é o último cuja seção tem `top < innerHeight * .45`. A barrinha recebe `width = link.offsetWidth` e `translateX(link.offsetLeft)`, com transição. A ordem dos links precisa ser a mesma das seções na página.

### Botões magnéticos
No `mousemove` do botão: `translate = (dx * .25, dy * .35)` em relação ao centro. No `mouseleave`, volta a `0 0`. Use a propriedade **`translate`** (e não `transform`), para não brigar com o `transform` das animações de revelação e de hover. Só com `(pointer: fine)`.

### Texto dourado com brilho
Degradê dourado (`#b9852f → #f3d48e → #fff6dc → #f3d48e → #b9852f`) com `background-size: 220%` e `background-position` animado em `alternate`. O ano vem em contorno com `-webkit-text-stroke` dourado. Na foto: um reflexo diagonal em `mix-blend-mode: overlay`, e brilhos pequenos (`box-shadow` dourado + `scale/opacity` em loop) espalhados pela seção.

### Revelar foto com clip-path
`clip-path: inset(100% 0 0 0 round 28px)` → `inset(0 round 28px)` em 1,5 s.
⚠️ Com o clip-path fechado, a área visível do elemento é zero e o **IntersectionObserver nunca dispara**. Observe o elemento pai e adicione a classe `.in` no filho.

### Hero no celular
A foto ocupa só os 66% de cima (`height: 66svh`), com `mask-image` que some embaixo. Um degradê escuro fica atrás do texto, e o título é menor. O rosto fica no terço de cima e o texto embaixo, sem cobrir o rosto.

### Botão flutuante que não atrapalha
No celular, ganha a classe `.scrolling` enquanto a pessoa rola e volta 900 ms depois que ela para. Assim, ele nunca fica em cima do conteúdo que ela está lendo.

### Prévia de link e SEO
- `og:title`, `og:description`, `og:image` (1200×630, com caminho absoluto quando publicado), `twitter:card = summary_large_image`, `theme-color`.
- Favicon em SVG (fundo escuro + "SR" em degradê).
- `application/ld+json` do tipo `Person`, com cargo, prêmio, cidade e Instagram.
- A imagem de prévia é gerada com Pillow: foto com o lado esquerdo esmaecido, nome em Anton com degradê e selo dourado do título.

### Desempenho
`fetchpriority="high"` na foto do hero, `loading="lazy"` e `decoding="async"` nas outras fotos, e só os pesos de fonte usados na URL do Google Fonts.
