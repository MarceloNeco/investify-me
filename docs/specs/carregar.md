# Ficha: Carregar arquivos e fotos (um botão só)

App: MoneyTRIO · Unidade: `carregar` · Versão: 3.151 (29/Nov/2026) · Estado: **implementada** (pedido direto do dono, pelo chat principal, 29/Nov/2026)
Arquivos: `modulos/carregar-doc.js` 1.1.0 (o botão, a janela, colar, arrastar), `modulos/partilha.js` 1.2.0 (o funil "O que é isto?"), `modulos/seguros.js` 1.0.3 (`lerArquivo`), `index.html` (as telas), `modulos/canhotos.js` 1.4.2, `modulos/print-colar.js` 1.6.0, `modulos/declaracao-escolhas.js` 1.3.2, `modulos/comprovantes.js` 1.9.1
Testes: `teste/teste-3151-carregar.js`; ajustados: `teste-bens-carregar`, `teste-canhotos`, `teste-comprovantes`, `teste-posicoes-texto`, `teste-partilha`, `teste-3150-declaracao`

## 1. Para que serve
Um jeito só, igual nos 3 apps, de pôr qualquer documento financeiro no app: o arquivo, a foto ou o que está copiado. O app diz o que parece ser e leva ao leitor certo.

## 2. Regras
| # | Regra | Confiança |
|---|---|---|
| RN-1 | **Um botão só**, "📎 Carregar arquivos e fotos" (EN "Upload files and photos", ES "Subir archivos y fotos"), no lugar de: Escanear e Importar arquivo (Lançamentos), Foto de nota ou recibo e Colar print (topo de Lançamentos; a visão da casa mantém o Colar print), Carregar documento e Importar declaração do IR (Carteira), Ler comprovante e Importar extrato (Movimentações), Importar PDF e Importar declaração (FiscalONE), Ler comprovante e Ler documentos (Documentos do IR), e na tela vazia do BudgetONE e de Contas fixas. Ficam os botões de um item (anexar o PDF de uma nota, fotografar um cartão, o extrato do vale, o extrato do BS2, o "Importar" de cada investimento sem extrato). | 🟢 pedido direto |
| RN-2 | Ao lado, um **"?"** que mostra só: "Carregue aqui qualquer documento financeiro, em foto, PDF ou arquivo. Ex.: notas fiscais, canhotos de maquininha, boletos, faturas, extratos (conta e investimentos), declaração do IR, contratos, apólices, ordens de serviço, e-mails." Sem lista de extensões. PT/EN/ES. | 🟢 pedido direto |
| RN-3 | A janela aceita: escolher arquivos (qualquer tipo, vários), tirar foto, **colar** (imagem ou texto da área de transferência: Ctrl+V no computador; "Colar" no celular) e **arrastar e soltar**. O texto colado vira um arquivo de texto. | 🟢 pedido direto |
| RN-4 | Tudo vai para o mesmo funil ("O que é isto?", `partilha.js`), com o palpite pelo nome e pelo texto: posições, nota/recibo/boleto/canhoto/OS/e-mail, extrato do banco, FGTS, informe, declaração, contrato de imóvel, apólice, print do app do banco, outro. O **.DEC vai direto** para a declaração; no InvestifyONE ela abre ali mesmo. | 🟢 / 🟡 (o palpite é por palavras, sem IA) |
| RN-5 | **Sem leitor**: "📄 Outro documento", ou um caminho cujo leitor não está disponível, abre "Ainda não sei ler isto", com o nome e o tamanho de cada arquivo, "nada foi gravado nem apagado: o arquivo continua no seu aparelho" e [Voltar e escolher o tipo]. Nada some calado. | 🟢 pedido direto |
| RN-6 | O lugar de cada tela no mapa do AssistONE continua no botão novo (`data-ajuda` da tela). Os textos do mapa e os atalhos do balão são da ASSISTONE (pedido pela Ponte). | 🟢 |

## 3. Critérios de aceite (`teste/teste-3151-carregar.js`)
CA-1 o botão único em Lançamentos, Carteira, Movimentações, Declarações e Documentos do IR, sem os velhos · CA-2 o "?" com a frase, PT/EN/ES · CA-3 a janela com a área, Escolher arquivos, Tirar foto, Colar · CA-4 Ctrl+V de imagem e de texto, e arrastar → "O que é isto?" · CA-5 "Outro documento" → "Ainda não sei ler isto" e Voltar · CA-6 .DEC direto, apólice reconhecida · CA-7 390 px sem rolagem para o lado.

## 4. Segurança e LGPD
Tudo lido no aparelho, sem IA, nada sobe ao servidor (como antes). A área de transferência só é lida quando a pessoa toca em "Colar" ou aperta Ctrl+V com a janela aberta.

## 5. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 3.151 | Ficha nasce com a implementação | dono, pelo chat principal |
