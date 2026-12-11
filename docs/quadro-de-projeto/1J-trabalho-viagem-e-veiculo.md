<!-- Fonte do quadro de projeto do MoneyTRIO. Página do quadro: J · Trabalho, viagem e veículo -->

← [Índice do esquema de dados](1-esquema-de-dados.md)

# J · Trabalho, viagem e veículo

O que cerca a renda e os gastos com nome próprio: o emprego, o salário, os benefícios, as viagens, o RachAÍ e o carro. Tamanho e acesso de cada tabela: [O · Tamanho e acesso](1O-tamanho-e-acesso.md).

**Legenda das cores:** cinza = Fica como está · laranja = Hoje em mais de um lugar: vira um só · verde = Falta hoje, ou está escondido no código · roxo = Sai, ou a decidir

## Trabalho, viagem e veículo: 7 tabelas

| Tabela | Hoje no código (3.155) | O que achei | Proposta |
| --- | --- | --- | --- |
| **VÍNCULO DE TRABALHO** | Lista `vinculos`: empregador, CNPJ, tipo, admissão, saída, cargo. | A pessoa é um texto, sem id. O empregador também. | Aponta para pessoa → e para ESTABELECIMENTO ou EMPRESA → |
| **SALÁRIO** | Não é tabela: mora dentro do compromisso. | Aparece três vezes: no valor do compromisso, no bloco do salário e solto nas configurações. O histórico de reajustes também é repetido. As tabelas de INSS e IR estão escritas no código. | Vira tabela, ligada ao vínculo: ver a pergunta abaixo |
| **BENEFÍCIO**: VA, VR, plano de saúde | Lista `beneficios`: tipo (15 opções), valor, operadora, regra. | A ligação com o compromisso é guardada nos dois lados. A pessoa é texto. | Uma ligação só; pessoa → |
| **VIAGEM** | Quatro listas: `viagens`, `eventos`, `viagens_longas` (parada) e `rachai_viagens`. | Pessoas, cartões e contas da viagem são listas dentro do registro. O “é viagem?” de cada loja fica nas configurações. | Uma VIAGEM, com os participantes como tabela filha |
| **RACHAÍ**: a mesa | Lista `rachai_mesas`: pessoas, itens e pagamentos, tudo dentro de um registro. | Sem problema de chave. | Fica (a decisão sobre o RachAÍ continua em aberto) |
| **VEÍCULO** | Lista `veiculos`, só com o apelido. | Consumo, preço do litro e tanque ficam nas configurações, um só para todos os carros. O carro como bem (valor, FIPE) está em outra lista. | Um VEÍCULO só, ligado ao BEM → |
| **LUGARES e TRAJETOS** | Listas `lugares` e `trajetos`: existem, mas saíram da tela na versão 3.155. | Guardam dado sem uso. | A decidir: ver a pergunta abaixo |

## Perguntas em aberto

Salário: sai de dentro do compromisso e vira tabela própria, com o histórico de reajustes e os holerites?

> **Recomendação:** Sim
>
> **Resposta do dono:** (em branco)

Lugares e trajetos saíram da tela na 3.155, mas as listas continuam guardadas. Entram no esquema novo?

> **Recomendação:** Não entram agora; os dados antigos ficam guardados
>
> **Resposta do dono:** (em branco)
