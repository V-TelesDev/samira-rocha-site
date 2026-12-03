# Samira Rocha | Personal Trainer — Landing Page

Landing page de apresentação e venda de serviços da personal trainer e atleta Bikini **Samira Rocha** (campeã Overall NPC/Musclecontest 2026).

Feita só com **HTML, CSS e JavaScript puro**, sem framework e sem build. Os efeitos usam **Canvas 2D** e **WebGL**.

## Como rodar

O site funciona com duplo clique no `index.html`, **mas o efeito WebGL do hero (nuvens e cabelo se mexendo) só liga quando você abre por um servidor local**. Por segurança, o navegador bloqueia o WebGL de ler imagens em `file://`. Sem o servidor, o hero mostra a foto normal.

Escolha uma das opções:

- **VS Code:** instale a extensão *Live Server*, clique com o botão direito no `index.html` e escolha **Open with Live Server**.
- **Node:** `npx serve .`
- **Python:** `python -m http.server 8000` e abra `http://localhost:8000`

## Estrutura

```
Samira Rocha Site/
├── index.html          → estrutura e textos da página
├── css/style.css       → todo o visual (paleta e fontes nas variáveis do :root)
├── js/main.js          → entrada do hero, revelações ao rolar, contadores, menu, parallax,
│                          menu com indicador, cor de fundo por seção, botões magnéticos, FAQ e cursor
├── js/efeitos.js       → máscara "SAMIRA" (canvas), linha do tempo, credencial 3D,
│                          antes/depois, quiz e botão flutuante de WhatsApp
├── js/hero-webgl.js    → shader do hero: nuvens e cabelo em movimento, câmera na mão, rolagem
├── img/                → fotos (.webp), hero-mascara.png (céu e cabelo), favicon.svg e og.jpg (prévia do link)
├── video/              → coloque aqui um hero.mp4 (opcional, veja abaixo)
├── TECNICAS.md         → explicação de cada técnica usada, para reaproveitar em outros sites
└── README.md
```

## Onde editar

| Quero mudar…                     | Onde                                                                 |
|----------------------------------|----------------------------------------------------------------------|
| Textos                           | `index.html`                                                         |
| Cores e fontes                   | variáveis do `:root` no início de `css/style.css`                    |
| Número do WhatsApp               | busque `5562993761625` no `index.html` e em `js/efeitos.js`          |
| Fotos                            | troque os arquivos em `img/` mantendo o nome                         |
| Respostas e planos do quiz       | função `result()` em `js/efeitos.js`                                 |
| Fotos do antes e depois          | bloco `.ba` no `index.html` e array `pairs` em `js/efeitos.js`       |
| Intensidade do vento no cabelo   | variável `dh` no shader de `js/hero-webgl.js`                        |
| Velocidade das nuvens            | variáveis `dc` e `wisp` no shader de `js/hero-webgl.js`              |

> **Trocou a foto do hero?** A `img/hero-mascara.png` foi desenhada para essa foto: o canal vermelho marca o céu e o verde marca o cabelo. Com outra foto, gere uma máscara nova (veja o `TECNICAS.md`) ou o vento vai aparecer no lugar errado.

## Antes de publicar (prévia do link)

No `<head>` do `index.html`, troque `og:image` e `og:url` pelo endereço completo do site (ex.: `https://seudominio.com.br/img/og.jpg`). Sem isso, a prévia não aparece quando o link é compartilhado no WhatsApp ou no Instagram. Confira também os dados do bloco `application/ld+json` (cidade e telefone).

## Vídeo no hero (opcional)

Coloque um vídeo curto (5 a 10 segundos, sem som) em `video/hero.mp4`. Ele entra no lugar da foto automaticamente.

## Acessibilidade e desempenho

- Quem configurou o sistema para **reduzir movimento** (`prefers-reduced-motion`) vê o site sem as animações.
- Tudo o que acompanha a rolagem passa por `requestAnimationFrame` com listeners `passive`.
- O WebGL só desenha enquanto o hero está visível na tela.
- Se o navegador não tiver WebGL, o hero mostra a foto normal.

## Pendências antes de publicar

- [ ] Fotos reais de antes e depois de alunas (com autorização)
- [ ] Revisar os textos e os serviços com a Samira
- [ ] (Opcional) vídeo do hero
