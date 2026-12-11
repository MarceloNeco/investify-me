<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: L · Imposto de renda e empresa -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# L · Imposto de renda e empresa

O FiscalONE e a empresa (PJ). Tamanho e acesso de cada tabela: [O · Tamanho e acesso](1O-tamanho-e-acesso.md).

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## Imposto de renda e empresa: 7 tabelas

| Tabela | Hoje no código (3.155) | O que achei | Proposta |
| --- | --- | --- | --- |
| **DECLARAÇÃO DO IR** | Lista dentro de `tax`: uns 40 totais, mais bens, dívidas, fontes pagadoras e pagamentos, tudo dentro. | Os totais repetem a soma dos detalhes. O dependente é ligado à pessoa pelo nome. | Fica; dependente aponta para pessoa → |
| **DOCUMENTO DO IR**: informe, recibo, holerite | Lista dentro de `tax`: 16 tipos; os valores lidos ficam dentro. | A pessoa é texto. | Fica; pessoa → |
| **PROCESSO**: restituição, imposto a pagar, malha | Lista dentro de `tax`; nasce sozinha ao salvar a declaração. | O id tem o mesmo formato do id de ativo. | Fica |
| **DEDUÇÕES** | Não são guardadas: o app soma, na hora, os lançamentos marcados “entra no IR”. | — | Fica como cálculo |
| **EMPRESA** (PJ) | Lista `empresas`: sócios, contas no banco, chaves Pix, documentos e contador, tudo dentro. | A conta conectada da empresa aparece em dois lugares, e a ligação com os lançamentos é pelo nome da conta. | As contas vão para CONTA (página F); o resto fica |
| **CONTAS DA EMPRESA**: a pagar e a receber | Lista `pj_contas`: aponta para empresa → e lançamento →. | Sem “criado em”. | Fica |
| **PESSOAL × EMPRESA** | Lista `pj_cpf`: 9 regras fixas, pelo nome do serviço. | São regras de classificação com outro nome. | Viram REGRA DE CATEGORIA |
