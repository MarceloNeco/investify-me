# Rastreabilidade: arquivo/função → ficha e regra → teste

| Arquivo / função | Ficha · regra | Teste que prova |
|---|---|---|
| `modulos/fundo-animado.js` → `qual()`, `aplicar()` | fundo-animado RN-1, RN-2, RN-3; tema RN-3 | `teste/teste-3148-fundo.js` seção 1 (CA-1, CA-3, CA-4) |
| `modulos/fundo-animado.js` → `encaixar()` | fundo-animado RN-4 | `teste/teste-3148-fundo.js` ("a cena cobre a tela toda") |
| `modulos/fundo-animado.js` → `aplicar()`; `estilo.css` → `.mt-bg` | fundo-animado RN-5 | `teste/teste-3148-fundo.js` ("aria-hidden, sem toque, atrás de tudo …") |
| `estilo.css` → `@keyframes mt*`; `modulos/fundo-animado.js` → `CENAS` | fundo-animado RN-6 | `teste/teste-3148-fundo.js` seção 2 |
| `estilo.css` → `prefers-reduced-motion`, `html.sem-animacao` | fundo-animado RN-7, RN-8 | `teste/teste-3148-fundo.js` seção 3 |
| `modulos/fundo-animado.js` → `pausa()` | fundo-animado RN-9 | `teste/teste-3148-fundo.js` ("aba escondida: tudo pausado", "aba de volta …") |
| `index.html` → `liga('cFundo')`, `aplicarTema()`; `fundo-animado.js` → `qual()` | fundo-animado RN-10 | `teste/teste-3148-fundo.js` ("Tema animado: Desligado …", "ligado de novo …") |
| `estilo.css` → placas (`html:not(.sem-fundo) …`) e cores do Pérola/Joia | fundo-animado RN-11, RN-12; tema RN-4, RN-5, RN-6, RN-8 | `teste/teste-3148-fundo.js` seção 4 (contraste AA nos pixels, 20 casos) |
| (medição à mão, `ARQUITETURA.md` 3.148) | fundo-animado RN-13 | **sem teste** |
| `modulos/fundo-animado.js` → `porta()`, `lugar()` | fundo-animado RN-14 | `teste/teste-portao-fundo.js` (CA-13, CA-14) |
| `modulos/fundo-animado.js` → `soltar()`, espera da primeira pintura | fundo-animado RN-16 | `teste/teste-portao-fundo.js` (CA-15); tempo da tela de entrar **sem teste** (CA-16) |
| `index.html` → `temaDoAparelho()`, `aplicarTema()`, `acaoPerfil('tema')`, `liga('cTema')` | tema RN-1, RN-2, RN-10 | `teste/teste-3148-tema.js` seções 1 e 2 (CA-4 a CA-7) |
| `index.html` → `campo('Tema animado' …)`; `textos/frases-en.js`, `frases-es.js` | tema RN-11; fundo-animado RN-10, RN-15 | `teste/teste-3148-tema.js` seção 3 (CA-8) |
