// Conhecimentos específicos do Contador (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
//LIVROS
Object.assign(SUP.materiais, { contger: ['Contabilidade Geral','César Augusto Tibúrcio Silva, UFSC e UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/401373/1/contabilidadegeral_GRAFICA.pdf'], contpub: ['Contabilidade Aplicada ao Setor Público: caderno de estudo','Barros e Mota, UFSC e UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/401382/1/Livro_Versao_PDF_1o_ed._Grafica.pdf'], casp: ['Contabilidade Aplicada ao Setor Público, edição revista','Barros, Mota e Amorim, UAB, 2021','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/719519/2/Contabilidade%20Aplicada%20ao%20setor%20publico.pdf'], mcasp: ['Manual de Contabilidade Aplicada ao Setor Público (MCASP)','Secretaria do Tesouro Nacional, 11ª edição','Página oficial','https://www.tesourotransparente.gov.br/publicacoes/manual-de-contabilidade-aplicada-ao-setor-publico-mcasp/2025/26'], l4320: ['Lei nº 4.320/1964: orçamento e contabilidade pública','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/lei/1960-1969/lei-4320-17-marco-1964-376590-normaatualizada-pl.pdf'], lc101: ['Lei Complementar nº 101/2000: Lei de Responsabilidade Fiscal','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/leicom/2000/leicomplementar-101-4-maio-2000-351480-normaatualizada-pl.pdf'], audpub: ['Auditoria Pública','Adenir Steinbach, IF-SC','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/206379/2/CST%20GP%20-%20Auditoria%20p%c3%bablica%20-%20WEB.pdf'] });
Object.assign(SUP.pdfs, { contger: [124,'aqui','Creative Commons BY-NC-SA 3.0'], contpub: [162,'aqui','Creative Commons BY-NC-SA 3.0'], casp: [111,'aqui','CC0 1.0, domínio público, pelo eduCAPES'], l4320: [23,'aqui','texto oficial de lei'], lc101: [34,'aqui','texto oficial de lei'], audpub: [117,'aqui','Creative Commons BY-NC-SA 4.0'] });
Object.assign(OBRAS, { o_640: ['Lei nº 6.404/1976: sociedades por ações', ''], o_432: ['Lei nº 4.320/1964: normas gerais de direito financeiro', 'l4320'], o_lrf: ['Lei Complementar nº 101/2000: Lei de Responsabilidade Fiscal', 'lc101'], o_938: ['Decreto nº 93.872/1986: caixa único do Tesouro', ''], o_mca: ['STN. Manual de Contabilidade Aplicada ao Setor Público (MCASP)', 'mcasp'], o_tsp: ['CFC. Normas Brasileiras de Contabilidade do Setor Público (NBC TSP)', ''], o_cpc: ['CPC 00 (R2): Estrutura Conceitual para Relatório Financeiro', ''], o_pcs: ['CPC 26, CPC 16, CPC 27 e CPC 01: apresentação, estoques, imobilizado e perda', ''], o_nbc: ['CFC. NBC TA: normas de auditoria independente', ''], o_epc: ['CFC. NBC PG 01: Código de Ética Profissional do Contador', ''], o_ass: ['Assaf Neto, Alexandre. Estrutura e análise de balanços', ''], o_143: ['Constituição Federal de 1988, artigos 165 a 169', 'cf143'] });

assunto('co1', 'ce', 'Patrimônio, contas e partidas dobradas', 'contger contpub', 'o_640 o_cpc', `
# PATRIMÔNIO
Bens + direitos + obrigações. Equação: ATIVO = PASSIVO + PATRIMÔNIO LÍQUIDO (PL).
- PL positivo: situação favorável. PASSIVO A DESCOBERTO: o passivo é maior que o ativo.
# CONTAS
- PATRIMONIAIS: ativo, passivo, PL. Ficam de um ano para o outro.
- De RESULTADO: receita e despesa. ENCERRADAS no fim do período.
# DÉBITO e CRÉDITO
- ATIVO e DESPESA: natureza DEVEDORA. Aumentam com DÉBITO.
- PASSIVO, PL e RECEITA: natureza CREDORA. Aumentam com CRÉDITO.
- RETIFICADORAS: sinal contrário. Depreciação acumulada é CREDORA no ativo.
# PARTIDAS DOBRADAS (Luca Pacioli, 1494)
A todo débito corresponde crédito de igual valor.
- FÓRMULAS: 1ª, um débito e um crédito; 2ª, um débito e vários créditos; 3ª, vários débitos e um crédito; 4ª, vários e vários.
# FATOS CONTÁBEIS
- PERMUTATIVO: troca, sem mudar o PL. Compra à vista; pagar fornecedor.
- MODIFICATIVO: muda o PL. Aumentativo (receita) ou diminutivo (despesa).
- MISTO: os dois. Pagar dívida com JUROS; vender com lucro.
# LIVROS
- DIÁRIO: obrigatório, por DATA. Local e data, contas, histórico, valor.
- RAZÃO: por CONTA. Mostra o saldo.
- BALANCETE: confere débitos e créditos. Não acha erro de conta trocada.
# CORREÇÃO
ESTORNO, lançamento de transferência, complementação.
# EXEMPLO
Compra de computador por R$ 3.000,00, metade à vista: D Equipamentos 3.000; C Caixa 1.500; C Fornecedores 1.500. Segunda fórmula.
> Aumentou ativo ou despesa? Débito. Aumentou passivo, PL ou receita? Crédito.`, [
  ['Uma entidade comprou móveis a prazo, sem juros. O fato contábil é:', ['permutativo.', 'modificativo aumentativo.', 'modificativo diminutivo.', 'misto aumentativo.', 'misto diminutivo.'], 'Aumentam o ativo e o passivo no mesmo valor. O patrimônio líquido não muda.'],
  ['O pagamento de uma duplicata com juros de mora é registrado com:', ['débito em Fornecedores e em Despesa de juros e crédito em Caixa.', 'débito em Caixa e crédito em Fornecedores e em Juros.', 'débito em Fornecedores e crédito em Caixa e em Juros.', 'débito em Despesa de juros e crédito em Fornecedores.', 'débito em Caixa e em Juros e crédito em Fornecedores.'], 'Baixa a dívida, registra a despesa e sai o dinheiro. É fato misto diminutivo.'],
  ['A conta Depreciação Acumulada é:', ['retificadora do ativo, de natureza credora.', 'do passivo, de natureza credora.', 'de resultado, de natureza devedora.', 'do patrimônio líquido, de natureza devedora.', 'do ativo, de natureza devedora.'], 'Ela reduz o valor do imobilizado. A despesa de depreciação é que fica no resultado.'],
  ['Uma entidade tem ativo de R$ 80.000,00 e passivo de R$ 95.000,00. Sua situação é de:', ['passivo a descoberto de R$ 15.000,00.', 'patrimônio líquido positivo de R$ 15.000,00.', 'equilíbrio patrimonial.', 'lucro de R$ 15.000,00.', 'capital de giro de R$ 175.000,00.'], 'O patrimônio líquido é negativo: 80.000 menos 95.000 dá menos 15.000.'],
  ['O balancete fechou, mas uma compra de estoque foi lançada na conta de Veículos. Isso mostra que o balancete:', ['não detecta erro de classificação com valores iguais.', 'detecta todo tipo de erro.', 'só vale no encerramento do ano.', 'substitui o livro Diário.', 'registra os fatos por ordem de data.'], 'Débitos e créditos continuam iguais. É preciso conciliar as contas para achar o erro.']
]);
assunto('co2', 'ce', 'Estrutura conceitual e regimes contábeis', 'contger', 'o_cpc', `
# CPC 00 (R2): para que serve o relatório financeiro
Dar informação ÚTIL a investidores, credores e outros, para decidir.
# CARACTERÍSTICAS QUALITATIVAS
- FUNDAMENTAIS:
 - RELEVÂNCIA: faz diferença na decisão. Valor preditivo, confirmatório. MATERIALIDADE faz parte.
 - REPRESENTAÇÃO FIDEDIGNA: COMPLETA, NEUTRA e LIVRE DE ERROS.
- DE MELHORIA: COMPARABILIDADE, VERIFICABILIDADE, TEMPESTIVIDADE e COMPREENSIBILIDADE.
Restrição: CUSTO.
# ESSÊNCIA SOBRE A FORMA
Vale o que é de fato, não só o contrato. PRUDÊNCIA: cautela para manter a neutralidade, sem exagero.
# CONTINUIDADE
Pressuposto: a entidade vai seguir funcionando.
# ELEMENTOS
- ATIVO: recurso econômico presente CONTROLADO pela entidade, por eventos passados. RECURSO ECONÔMICO: direito com potencial de gerar benefício.
- PASSIVO: obrigação presente de TRANSFERIR recurso econômico, por eventos passados.
- PL: participação residual.
- RECEITA e DESPESA: mudam o PL, fora as contribuições e distribuições aos donos.
# MENSURAÇÃO
- CUSTO HISTÓRICO.
- VALOR ATUAL: VALOR JUSTO, valor em uso, valor de cumprimento, custo corrente.
# REGIMES
- COMPETÊNCIA: registra quando o fato GERADOR ocorre, pago ou não. Regra da contabilidade.
- CAIXA: registra quando ENTRA ou SAI dinheiro. Serve ao fluxo de caixa.
# EXEMPLO
Conta de luz de dezembro, paga em janeiro: despesa de DEZEMBRO pela competência; de janeiro pelo caixa.
Seguro anual pago de uma vez: DESPESA ANTECIPADA no ativo, apropriada mês a mês.
> Fundamentais são só duas: relevância e representação fidedigna. As outras quatro são de melhoria.`, [
  ['São características qualitativas fundamentais, conforme o CPC 00 (R2):', ['relevância e representação fidedigna.', 'comparabilidade e tempestividade.', 'verificabilidade e compreensibilidade.', 'prudência e conservadorismo.', 'custo e benefício.'], 'Comparabilidade, verificabilidade, tempestividade e compreensibilidade são de melhoria.'],
  ['O salário de dezembro foi pago em 5 de janeiro. Pelo regime de competência, a despesa é de:', ['dezembro.', 'janeiro.', 'metade em cada mês.', 'quando for feito o balanço.', 'novembro.'], 'O fato gerador é o trabalho feito em dezembro. O pagamento só baixa a obrigação.'],
  ['Uma empresa pagou em outubro R$ 1.200,00 por um seguro de 12 meses, com vigência a partir de 1º de outubro. No fim de dezembro, a despesa do ano é de:', ['R$ 300,00.', 'R$ 1.200,00.', 'R$ 100,00.', 'R$ 900,00.', 'R$ 400,00.'], 'São R$ 100,00 por mês e três meses corridos. Os outros R$ 900,00 ficam no ativo.'],
  ['Para ser ativo, conforme o CPC 00 (R2), o recurso econômico deve ser:', ['controlado pela entidade, como resultado de eventos passados.', 'de propriedade registrada em cartório.', 'sempre um bem material.', 'pago à vista.', 'vendido no prazo de um ano.'], 'O controle importa mais que a propriedade formal. É a essência sobre a forma.'],
  ['A representação fidedigna exige que a informação seja:', ['completa, neutra e livre de erros.', 'rápida, curta e barata.', 'conservadora, sigilosa e formal.', 'histórica, oficial e assinada.', 'otimista, ampla e pública.'], 'Livre de erros não quer dizer exata em tudo: estimativas são aceitas, se bem descritas.']
]);
assunto('co3', 'ce', 'Operações com mercadorias e estoques', 'contger', 'o_pcs o_640', `
# ESTOQUE (CPC 16)
Mensurar pelo MENOR valor entre CUSTO e VALOR REALIZÁVEL LÍQUIDO (preço de venda menos gastos para terminar e vender).
- CUSTO de compra: preço + FRETE + SEGURO + impostos NÃO recuperáveis, menos descontos comerciais e abatimentos. ICMS recuperável fica FORA.
# CMV
CMV = ESTOQUE INICIAL + COMPRAS - ESTOQUE FINAL.
Lucro bruto = vendas LÍQUIDAS - CMV.
# INVENTÁRIO
- PERIÓDICO: conta no fim do período.
- PERMANENTE: registra a cada movimento, na ficha.
# CRITÉRIOS
- PEPS (primeiro que entra, primeiro que sai): com preço subindo, estoque final MAIOR, CMV MENOR, lucro MAIOR.
- UEPS: o inverso. PROIBIDO pelo CPC 16 e pelo Imposto de Renda.
- MÉDIA PONDERADA móvel: fica no meio. A mais usada.
- CUSTO ESPECÍFICO: item único.
# EXEMPLO
Inicial: 10 unidades a R$ 10,00. Compra: 10 a R$ 14,00. Venda de 12.
- PEPS: 10 x 10 + 2 x 14 = CMV R$ 128,00. Estoque: 8 x 14 = R$ 112,00.
- Média: (100 + 140) / 20 = R$ 12,00. CMV R$ 144,00. Estoque R$ 96,00.
# VENDAS
RECEITA BRUTA - devoluções, descontos INCONDICIONAIS, abatimentos e impostos sobre venda = RECEITA LÍQUIDA.
- Desconto INCONDICIONAL: na nota. Desconto FINANCEIRO: por pagar antes; é despesa financeira.
# OPERAÇÕES FINANCEIRAS
- DESCONTO DE DUPLICATAS: empréstimo com garantia. Juros apropriados no tempo.
- Aplicação: juros como receita, por competência.
# FOLHA
SALÁRIO BRUTO é despesa. INSS e IR do EMPREGADO: retidos, viram obrigação. INSS PATRONAL e FGTS: despesa da empresa. Férias e 13º: provisionar todo mês.
> Preço subindo: PEPS dá mais lucro. UEPS não pode.`, [
  ['Estoque inicial de R$ 20.000,00, compras de R$ 50.000,00 e estoque final de R$ 15.000,00. O CMV é:', ['R$ 55.000,00.', 'R$ 45.000,00.', 'R$ 85.000,00.', 'R$ 35.000,00.', 'R$ 70.000,00.'], 'CMV = 20.000 + 50.000 - 15.000 = 55.000.'],
  ['Havia 10 unidades a R$ 10,00. Entraram 10 a R$ 14,00 e foram vendidas 12. Pelo PEPS, o CMV é:', ['R$ 128,00.', 'R$ 144,00.', 'R$ 160,00.', 'R$ 120,00.', 'R$ 168,00.'], 'Saem 10 a R$ 10,00 e 2 a R$ 14,00: 100 + 28. Pela média, daria R$ 144,00.'],
  ['Com os preços em alta, o critério PEPS, comparado à média ponderada, resulta em:', ['CMV menor e lucro maior.', 'CMV maior e lucro menor.', 'CMV igual e estoque menor.', 'estoque menor e lucro maior.', 'lucro menor e estoque maior.'], 'Saem primeiro as unidades antigas, mais baratas. As mais caras ficam no estoque.'],
  ['O estoque que custou R$ 9.000,00 tem valor realizável líquido de R$ 8.200,00. No balanço, ele aparece por:', ['R$ 8.200,00.', 'R$ 9.000,00.', 'R$ 17.200,00.', 'R$ 8.600,00.', 'R$ 800,00.'], 'Vale o menor dos dois. A diferença de R$ 800,00 é perda do período.'],
  ['Na folha de pagamento, é despesa da empresa, além do salário bruto:', ['a contribuição patronal ao INSS.', 'o INSS descontado do empregado.', 'o imposto de renda retido na fonte.', 'o vale adiantado ao empregado.', 'a contribuição sindical autorizada e descontada.'], 'Os valores descontados do empregado já estão dentro do salário bruto.']
]);
assunto('co4', 'ce', 'Demonstrações da Lei nº 6.404/1976', 'contger', 'o_640 o_pcs', `
# OBRIGATÓRIAS (art. 176)
BP, DLPA, DRE, DFC (companhia fechada com PL abaixo de R$ 2 milhões está dispensada) e, na companhia ABERTA, DVA. NOTAS EXPLICATIVAS. O CPC 26 pede ainda DRA e DMPL (que contém a DLPA).
# BALANÇO PATRIMONIAL
ATIVO em ordem decrescente de LIQUIDEZ; PASSIVO, de EXIGIBILIDADE.
- ATIVO CIRCULANTE: até o fim do exercício SEGUINTE.
- NÃO CIRCULANTE: REALIZÁVEL a longo prazo, INVESTIMENTOS, IMOBILIZADO e INTANGÍVEL.
- Empréstimo a sócio ou controlada, fora do negócio comum: longo prazo, sempre.
- PL: capital social, reservas de capital, ajustes de avaliação patrimonial, reservas de lucros, ações em tesouraria, prejuízos acumulados.
Não existe mais “diferido” nem “lucros acumulados” em S.A.: o lucro é todo destinado.
# DRE
Receita bruta - deduções = LÍQUIDA. - CMV = LUCRO BRUTO. - despesas (vendas, gerais, administrativas) e outras = antes do financeiro. +/- financeiro = antes do IR. - IR e CSLL. - participações: DEBENTURISTAS, EMPREGADOS, ADMINISTRADORES, PARTES BENEFICIÁRIAS e fundos. = LUCRO LÍQUIDO e por ação.
# DFC
- OPERACIONAL: dia a dia. INVESTIMENTO: compra de imobilizado. FINANCIAMENTO: empréstimo, capital, dividendo pago.
- Método DIRETO (recebeu, pagou) ou INDIRETO (parte do lucro e ajusta a depreciação).
# DVA
Riqueza gerada e como foi dividida: pessoal, governo, credores, donos.
# RESERVAS DE LUCROS
LEGAL: 5% do lucro, até 20% do capital. Estatutária, contingência, incentivos fiscais, retenção, lucros a realizar.
# IMOBILIZADO
Depreciação: custo menos valor RESIDUAL, dividido pela VIDA ÚTIL. Perda por redução ao valor RECUPERÁVEL (CPC 01): compara com o MAIOR entre valor em uso e valor justo menos despesa de venda.
# INVESTIMENTOS
EQUIVALÊNCIA PATRIMONIAL: coligada e controlada. CONSOLIDAÇÃO: soma o grupo, tira o que é entre si.
> Dividendo pago é financiamento. Compra de máquina é investimento.`, [
  ['Uma companhia teve lucro líquido de R$ 200.000,00 e não atingiu o limite da reserva. O valor destinado à reserva legal é:', ['R$ 10.000,00.', 'R$ 20.000,00.', 'R$ 40.000,00.', 'R$ 5.000,00.', 'R$ 50.000,00.'], 'São 5% do lucro líquido, até a reserva chegar a 20% do capital social.'],
  ['A compra de um veículo à vista, para uso da empresa, aparece na DFC como atividade de:', ['investimento.', 'financiamento.', 'operação.', 'distribuição.', 'capitalização.'], 'Aquisição de ativo de longo prazo é investimento. Empréstimo e capital são financiamento.'],
  ['Uma máquina custou R$ 50.000,00, tem valor residual de R$ 5.000,00 e vida útil de 10 anos. A depreciação anual, em linha reta, é:', ['R$ 4.500,00.', 'R$ 5.000,00.', 'R$ 5.500,00.', 'R$ 4.000,00.', 'R$ 450,00.'], '(50.000 - 5.000) ÷ 10 = 4.500. O valor residual não é depreciado.'],
  ['No ativo não circulante ficam:', ['realizável a longo prazo, investimentos, imobilizado e intangível.', 'caixa, bancos, estoques e clientes.', 'investimentos, diferido, estoques e caixa.', 'fornecedores, empréstimos, imobilizado e capital.', 'imobilizado, reservas, intangível e prejuízos.'], 'O grupo diferido foi extinto em 2009. Caixa, clientes e estoques são circulantes.'],
  ['O valor contábil de uma máquina é R$ 30.000,00. O valor em uso é R$ 26.000,00 e o valor justo menos despesas de venda é R$ 24.000,00. A perda é de:', ['R$ 4.000,00.', 'R$ 6.000,00.', 'R$ 2.000,00.', 'zero.', 'R$ 30.000,00.'], 'O valor recuperável é o maior dos dois, R$ 26.000,00. A perda é 30.000 - 26.000.']
]);
assunto('co5', 'ce', 'Análise das demonstrações contábeis', 'contger', 'o_ass', `
# ANÁLISE VERTICAL e HORIZONTAL
- VERTICAL: quanto cada conta pesa no total (ativo, ou receita líquida), no mesmo ano.
- HORIZONTAL: como a conta mudou de um ano para outro.
# LIQUIDEZ: pagar as contas
- CORRENTE: AC / PC.
- SECA: (AC - ESTOQUES) / PC.
- IMEDIATA: DISPONÍVEL / PC.
- GERAL: (AC + RLP) / (PC + PNC).
Acima de 1: há folga.
# ENDIVIDAMENTO
- GERAL: (PC + PNC) / ATIVO.
- COMPOSIÇÃO: PC / (PC + PNC). Quanto vence logo.
- IMOBILIZAÇÃO DO PL: imobilizado, investimento e intangível / PL.
- GARANTIA: PL / capital de terceiros.
# RENTABILIDADE
- MARGEM LÍQUIDA: lucro / receita líquida.
- GIRO DO ATIVO: receita líquida / ativo.
- ROA: lucro / ativo = MARGEM x GIRO.
- ROE: lucro / PL.
# ATIVIDADE: prazos médios
- Estocagem: estoque / CMV x 360.
- Recebimento: clientes / vendas x 360.
- Pagamento: fornecedores / compras x 360.
- CICLO OPERACIONAL: estocagem + recebimento. CICLO FINANCEIRO: operacional - pagamento. Menor é melhor.
# CAPITAL DE GIRO
CCL = AC - PC. ALAVANCAGEM: usar dinheiro de terceiros que rende mais do que custa.
# EXEMPLO
AC 120, estoque 40, PC 80: corrente 1,5; seca 1,0.
# CUIDADO
Comparar com anos anteriores e com o setor. Índice isolado engana.
> Liquidez seca tira o estoque. Imediata usa só o disponível.`, [
  ['Ativo circulante de R$ 120.000,00, estoques de R$ 40.000,00 e passivo circulante de R$ 80.000,00. A liquidez seca é:', ['1,00.', '1,50.', '0,50.', '2,00.', '0,67.'], '(120 - 40) ÷ 80 = 1,00. A corrente seria 1,50.'],
  ['Uma empresa estoca por 40 dias, recebe em 30 e paga os fornecedores em 25. O ciclo financeiro é de:', ['45 dias.', '70 dias.', '95 dias.', '35 dias.', '15 dias.'], '40 + 30 = 70 dias de ciclo operacional. Menos 25, ficam 45 dias para financiar.'],
  ['Margem líquida de 8% e giro do ativo de 1,5 indicam retorno sobre o ativo de:', ['12%.', '9,5%.', '5,3%.', '8%.', '18,75%.'], 'ROA = margem x giro = 8% x 1,5.'],
  ['A análise que mostra quanto cada despesa representa da receita líquida no mesmo ano é a:', ['vertical.', 'horizontal.', 'de ciclo.', 'de solvência.', 'por quocientes de giro.'], 'A horizontal compara a mesma conta em anos diferentes.'],
  ['Com passivo circulante de R$ 30.000,00, passivo não circulante de R$ 70.000,00 e ativo de R$ 250.000,00, o endividamento geral é:', ['40%.', '30%.', '12%.', '28%.', '60%.'], '(30 + 70) ÷ 250 = 0,40. A composição do endividamento seria 30%.']
]);
assunto('co6', 'ce', 'Contabilidade pública: conceito e PCASP', 'mcasp casp', 'o_mca o_tsp o_432', `
# CONTABILIDADE APLICADA AO SETOR PÚBLICO
OBJETO: patrimônio PÚBLICO. OBJETIVO: dar informação para PRESTAR CONTAS e DECIDIR.
CAMPO: administração direta, autarquias, fundações, fundos, consórcios e empresas ESTATAIS DEPENDENTES. As independentes seguem a norma privada.
# TRÊS NATUREZAS DE INFORMAÇÃO
- PATRIMONIAL: classes 1 a 4.
- ORÇAMENTÁRIA: classes 5 e 6.
- de CONTROLE: classes 7 e 8.
# PCASP: oito classes
- 1 ATIVO
- 2 PASSIVO e patrimônio líquido
- 3 VARIAÇÃO PATRIMONIAL DIMINUTIVA (VPD)
- 4 VARIAÇÃO PATRIMONIAL AUMENTATIVA (VPA)
- 5 controles da APROVAÇÃO do planejamento e orçamento
- 6 controles da EXECUÇÃO
- 7 controles DEVEDORES
- 8 controles CREDORES
ÍMPAR: devedora. PAR: credora. O lançamento FECHA dentro da mesma natureza: 1 a 4 entre si, 5 com 6, 7 com 8.
# ATRIBUTO
F: FINANCEIRO (não depende de autorização no orçamento). P: PERMANENTE. Serve ao superávit financeiro.
# REGIMES
- ORÇAMENTÁRIO (Lei nº 4.320, art. 35): RECEITA pela ARRECADAÇÃO, DESPESA pelo EMPENHO. Chamado de MISTO.
- PATRIMONIAL: COMPETÊNCIA para os dois. VPA e VPD no fato gerador.
# EXEMPLO: IPTU lançado
Patrimonial: D Crédito a receber (1), C VPA (4). Na arrecadação: D Caixa (1), C Crédito a receber (1); orçamentário: D Receita a realizar (6), C Receita realizada (6).
# NORMAS
NBC TSP, alinhadas às normas internacionais (IPSAS). MCASP: editado pela STN.
> Ímpar devedora, par credora. Nunca misture classe 1 com classe 6 no mesmo lançamento.`, [
  ['No PCASP, as contas da classe 3 registram:', ['variações patrimoniais diminutivas.', 'variações patrimoniais aumentativas.', 'o passivo e o patrimônio líquido.', 'controles da execução do orçamento.', 'controles credores.'], 'A classe 4 traz as aumentativas. A 2, o passivo e o patrimônio líquido. A 6, a execução.'],
  ['Pela Lei nº 4.320/1964, pertencem ao exercício financeiro:', ['as receitas nele arrecadadas e as despesas nele legalmente empenhadas.', 'as receitas nele lançadas e as despesas nele pagas.', 'as receitas nele previstas e as despesas nele fixadas.', 'as receitas nele recolhidas e as despesas nele liquidadas.', 'as receitas e as despesas pelo fato gerador.'], 'É o art. 35, que trata do enfoque orçamentário. No patrimonial, vale a competência.'],
  ['Um lançamento de natureza orçamentária deve ter débito e crédito em contas das classes:', ['5 e 6.', '1 e 6.', '3 e 4.', '7 e 8.', '2 e 5.'], 'Cada natureza de informação fecha em si mesma.'],
  ['O lançamento do IPTU, antes do pagamento pelo contribuinte, gera no enfoque patrimonial:', ['um crédito a receber e uma variação patrimonial aumentativa.', 'apenas o registro da receita orçamentária realizada.', 'uma saída de caixa.', 'uma variação patrimonial diminutiva.', 'nenhum registro até o pagamento.'], 'O fato gerador aumenta o patrimônio. A receita orçamentária só vem com a arrecadação.'],
  ['Está no campo de aplicação obrigatória da contabilidade do setor público:', ['a autarquia.', 'a empresa privada que vende ao governo.', 'a empresa estatal independente.', 'o sindicato de servidores.', 'a cooperativa de professores.'], 'Entram a administração direta, autarquias, fundações, fundos e estatais dependentes.']
]);
assunto('co7', 'ce', 'Balanços e demonstrações do setor público', 'mcasp l4320', 'o_mca o_432 o_tsp', `
# DEMONSTRAÇÕES (DCASP)
Lei nº 4.320/1964, art. 101: balanços ORÇAMENTÁRIO, FINANCEIRO, PATRIMONIAL e demonstração das VARIAÇÕES PATRIMONIAIS. O MCASP inclui fluxos de caixa (DFC), mutações do patrimônio líquido (DMPL) e NOTAS.
# BALANÇO ORÇAMENTÁRIO
Receita PREVISTA x REALIZADA; despesa AUTORIZADA x executada (empenhada, liquidada, paga).
- SUPERÁVIT de arrecadação, economia na despesa.
- RESULTADO ORÇAMENTÁRIO: receita ARRECADADA - despesa EMPENHADA.
# BALANÇO FINANCEIRO
INGRESSOS e DISPÊNDIOS, orçamentários e EXTRAORÇAMENTÁRIOS, com saldo do ano anterior e para o seguinte.
- RESTOS A PAGAR inscritos no ano: entram como INGRESSO extraorçamentário, para compensar a despesa empenhada e não paga. Pagamento de restos: DISPÊNDIO extraorçamentário.
- RESULTADO FINANCEIRO: saldo final - saldo inicial.
# BALANÇO PATRIMONIAL
ATIVO, PASSIVO e PL, circulante e não circulante. Quadro da Lei nº 4.320: ativo e passivo FINANCEIRO e PERMANENTE, e contas de COMPENSAÇÃO.
- SUPERÁVIT FINANCEIRO = ATIVO FINANCEIRO - PASSIVO FINANCEIRO. Fonte para abrir crédito adicional.
# DVP
VPA - VPD = RESULTADO PATRIMONIAL. Por competência. QUANTITATIVA: muda o PL. QUALITATIVA: só troca.
# DFC
Operações, investimento, financiamento. Dinheiro.
# ATIVOS E PASSIVOS (MCASP)
- Ativo: recurso CONTROLADO hoje, por evento passado, com POTENCIAL DE SERVIÇOS ou benefício econômico.
- BENS DE USO COMUM (praça, rua): podem ser reconhecidos.
- PROVISÃO: passivo de prazo ou valor INCERTO, com saída PROVÁVEL. PASSIVO CONTINGENTE: só nota.
- DEPRECIAÇÃO é VPD: não é despesa orçamentária.
# CONSOLIDAÇÃO
Soma dos entes, sem o que é entre eles (contas INTRA). Consórcios públicos: por rateio.
> Resultado orçamentário: arrecadada menos empenhada. Superávit financeiro: vem do balanço patrimonial, não do financeiro.`, [
  ['Receita arrecadada de R$ 950.000,00; despesa empenhada de R$ 900.000,00, liquidada de R$ 860.000,00 e paga de R$ 820.000,00. O resultado orçamentário é superávit de:', ['R$ 50.000,00.', 'R$ 90.000,00.', 'R$ 130.000,00.', 'R$ 40.000,00.', 'R$ 80.000,00.'], 'Conta-se a despesa empenhada: 950.000 - 900.000.'],
  ['O superávit financeiro, que pode abrir crédito adicional, é apurado no balanço:', ['patrimonial, pela diferença entre ativo e passivo financeiros.', 'financeiro, pela diferença entre ingressos e dispêndios.', 'orçamentário, pela receita acima da prevista.', 'das variações patrimoniais, por VPA menos VPD.', 'de fluxo de caixa, pelo saldo final.'], 'O nome confunde. A Lei nº 4.320, art. 43, manda usar o balanço patrimonial do ano anterior.'],
  ['No balanço financeiro, os restos a pagar inscritos no exercício aparecem como:', ['ingresso extraorçamentário.', 'dispêndio extraorçamentário.', 'receita orçamentária.', 'despesa de capital.', 'passivo permanente.'], 'A despesa empenhada entra toda no dispêndio. Como parte não foi paga, o valor volta como ingresso.'],
  ['A depreciação dos computadores de uma secretaria é:', ['variação patrimonial diminutiva, sem passar pelo orçamento.', 'despesa orçamentária corrente.', 'despesa de capital.', 'receita extraorçamentária.', 'restos a pagar não processados.'], 'Ela reduz o patrimônio, mas não precisa de empenho nem de dinheiro.'],
  ['Um processo judicial tem perda provável, com valor estimado de forma confiável. O ente deve:', ['reconhecer uma provisão no passivo.', 'só citar em nota explicativa.', 'esperar o fim do processo.', 'registrar como ativo contingente.', 'lançar como receita a realizar.'], 'Com saída provável e estimativa confiável, é provisão. Se for só possível, é passivo contingente em nota.']
]);
assunto('co8', 'ce', 'Orçamento público e princípios', 'casp l4320 cf143', 'o_143 o_432 o_lrf', `
# TRÊS LEIS (Constituição, art. 165), iniciativa do EXECUTIVO
- PPA: 4 ANOS. Diretrizes, objetivos e metas, REGIONALIZADO. Despesa de capital e programas de duração continuada. Vale do 2º ano do mandato ao 1º do seguinte.
- LDO: ANUAL. METAS E PRIORIDADES, orienta a LOA, muda lei de tributos, política das agências de fomento.
- LOA: ANUAL. Orçamento FISCAL, de INVESTIMENTO das estatais e da SEGURIDADE SOCIAL.
Prazos federais: PPA até 31 de agosto; LDO até 15 de ABRIL; LOA até 31 de AGOSTO.
# PRINCÍPIOS
- UNIDADE ou totalidade: um orçamento por ente.
- UNIVERSALIDADE: TODAS as receitas e despesas.
- ANUALIDADE: um exercício. No Brasil, 1º de janeiro a 31 de dezembro.
- EXCLUSIVIDADE: nada estranho à receita e à despesa. EXCEÇÕES: autorizar crédito SUPLEMENTAR e OPERAÇÃO DE CRÉDITO, inclusive por antecipação da receita.
- ORÇAMENTO BRUTO: sem deduções.
- NÃO AFETAÇÃO: IMPOSTO não se vincula, com exceções (saúde, educação, repartição, garantia).
- ESPECIFICAÇÃO, PUBLICIDADE, LEGALIDADE, EQUILÍBRIO, CLAREZA.
- PROIBIÇÃO DO ESTORNO: não remanejar sem lei (art. 167, VI).
- REGRA DE OURO: operação de crédito até o valor das DESPESAS DE CAPITAL.
# CICLO
1 elaborar; 2 discutir e votar; 3 executar; 4 controlar e avaliar.
EMENDAS: compatíveis com PPA e LDO; anulam despesa, menos PESSOAL, DÍVIDA e transferência constitucional.
# TIPOS
- TRADICIONAL: o que se compra. De DESEMPENHO: o que se faz. PROGRAMA: liga objetivo, meta e custo. BASE ZERO: justifica tudo de novo. PARTICIPATIVO.
# EDUCAÇÃO
Mínimo de 25% dos impostos em Estados e Municípios; 18% na União.
> LDO: metas e prioridades. PPA: diretrizes, objetivos e metas. A troca é a pegadinha mais comum.`, [
  ['A lei que define as metas e prioridades para o exercício seguinte e orienta a elaboração da LOA é:', ['a LDO.', 'o PPA.', 'a LRF.', 'a Lei nº 4.320/1964.', 'a lei de crédito especial.'], 'O PPA traz diretrizes, objetivos e metas para quatro anos.'],
  ['Uma LOA trouxe um artigo que muda regras de férias dos servidores. Foi ferido o princípio da:', ['exclusividade.', 'universalidade.', 'anualidade.', 'unidade.', 'não afetação.'], 'A LOA só trata de receita e despesa. As exceções são o crédito suplementar e a operação de crédito.'],
  ['O Estado arrecada R$ 100 milhões e transfere R$ 25 milhões aos municípios. Registrar só R$ 75 milhões de receita fere o princípio:', ['do orçamento bruto.', 'da anualidade.', 'da exclusividade.', 'da publicidade.', 'da legalidade.'], 'Receita e despesa aparecem pelo total, sem dedução.'],
  ['O plano plurianual vigora:', ['do segundo ano do mandato ao primeiro ano do mandato seguinte.', 'do primeiro ao último ano do mandato.', 'por dez anos.', 'por um ano, com renovação.', 'só nos anos de eleição.'], 'Assim, o novo governo começa executando o último ano do plano anterior.'],
  ['Uma emenda ao projeto da LOA pode indicar recursos vindos da anulação de despesa com:', ['material de consumo.', 'pessoal e encargos.', 'serviço da dívida.', 'transferências constitucionais a municípios.', 'juros da dívida pública.'], 'A Constituição, art. 166, protege pessoal, dívida e transferências constitucionais.']
]);
assunto('co9', 'ce', 'Receita pública e dívida ativa', 'mcasp l4320', 'o_432 o_mca', `
# RECEITA
- ORÇAMENTÁRIA: pertence ao Estado. Com ou sem previsão na LOA.
- EXTRAORÇAMENTÁRIA: dinheiro de TERCEIROS, temporário. CAUÇÃO, depósito, consignação em folha, operação de crédito por ANTECIPAÇÃO (ARO).
# CATEGORIAS (Lei nº 4.320, art. 11)
- CORRENTES: TRIBUTÁRIA, de CONTRIBUIÇÕES, PATRIMONIAL (aluguel, juros), AGROPECUÁRIA, INDUSTRIAL, de SERVIÇOS, TRANSFERÊNCIAS correntes, outras.
- DE CAPITAL: OPERAÇÕES DE CRÉDITO, ALIENAÇÃO DE BENS, AMORTIZAÇÃO de empréstimos, transferências de capital, outras.
# CÓDIGO
Categoria, ORIGEM, ESPÉCIE, desdobramento e TIPO.
# PRIMÁRIA x FINANCEIRA
PRIMÁRIA: imposto, serviço. FINANCEIRA: juros, empréstimo. Serve ao RESULTADO PRIMÁRIO.
# EFETIVA x NÃO EFETIVA
EFETIVA: aumenta o PL (imposto). NÃO EFETIVA: só troca (empréstimo).
# ETAPAS e ESTÁGIOS
PREVISÃO, LANÇAMENTO, ARRECADAÇÃO e RECOLHIMENTO.
- LANÇAMENTO: diz quem deve e quanto. De OFÍCIO (IPTU, IPVA), por DECLARAÇÃO, por HOMOLOGAÇÃO (ICMS, IR).
- ARRECADAÇÃO: o contribuinte paga ao BANCO. É aqui que a receita se realiza.
- RECOLHIMENTO: o banco entrega à CONTA ÚNICA. UNIDADE DE TESOURARIA (art. 56).
# DÍVIDA ATIVA
Crédito do governo VENCIDO e não pago, INSCRITO após apurar certeza e liquidez.
- TRIBUTÁRIA e NÃO TRIBUTÁRIA (multa, aluguel).
- Inscrição: presunção de CERTEZA e LIQUIDEZ. Certidão é TÍTULO EXECUTIVO (Lei nº 6.830/1980).
- É ATIVO. Não é dívida do governo. Tem ajuste para perdas.
- Inscrever: fato permutativo. Receber: receita ORÇAMENTÁRIA corrente.
# DEDUÇÃO e RENÚNCIA
Renúncia de receita: LRF, art. 14.
> Arrecadação é no banco. Recolhimento é no Tesouro. Aluguel é receita patrimonial, não de serviços.`, [
  ['O aluguel de um prédio do Estado é receita corrente:', ['patrimonial.', 'de serviços.', 'tributária.', 'industrial.', 'de contribuições.'], 'Vem do uso do patrimônio. Juros de aplicações também são patrimoniais.'],
  ['A caução em dinheiro recebida de uma empresa contratada é:', ['ingresso extraorçamentário.', 'receita corrente.', 'receita de capital.', 'receita tributária.', 'operação de crédito.'], 'O valor é da empresa e deve ser devolvido. Por isso gera passivo.'],
  ['O estágio em que o contribuinte paga o tributo ao banco é:', ['a arrecadação.', 'o recolhimento.', 'o lançamento.', 'a previsão.', 'a inscrição.'], 'No recolhimento, o banco repassa o valor à conta do Tesouro.'],
  ['A dívida ativa representa:', ['créditos do ente público vencidos e não pagos, já inscritos.', 'empréstimos que o ente tomou.', 'restos a pagar do ano anterior.', 'salários atrasados dos servidores.', 'títulos públicos vendidos.'], 'É um ativo. Quando recebida, entra como receita orçamentária.'],
  ['É receita de capital:', ['a venda de um terreno do Estado.', 'o ICMS arrecadado.', 'a multa de trânsito.', 'o rendimento de aplicação.', 'a taxa de emissão de documento.'], 'Alienação de bens é de capital. As outras são correntes.']
]);
assunto('co10', 'ce', 'Despesa pública: classificação e estágios', 'l4320 mcasp', 'o_432 o_938 o_mca', `
# CATEGORIAS
- CORRENTES: pessoal e encargos (1), juros e encargos da dívida (2), outras correntes (3).
- DE CAPITAL: INVESTIMENTOS (4), INVERSÕES FINANCEIRAS (5), AMORTIZAÇÃO da dívida (6).
JUROS são correntes; AMORTIZAÇÃO é de capital.
- INVESTIMENTO: obra, equipamento NOVO. INVERSÃO: bem de capital já em uso, como imóvel usado.
# CLASSIFICAÇÕES
- INSTITUCIONAL: QUEM gasta. Órgão e unidade.
- FUNCIONAL: em que ÁREA. Função (12: Educação) e subfunção.
- PROGRAMÁTICA: PARA QUÊ. Programa, projeto, atividade, operação especial.
- NATUREZA: categoria, grupo, MODALIDADE de aplicação, ELEMENTO.
PROJETO: tem fim. ATIVIDADE: contínua.
# ESTÁGIOS (Lei nº 4.320)
1 EMPENHO (art. 58): cria a OBRIGAÇÃO, pendente ou não de condição. É VEDADA despesa SEM PRÉVIO EMPENHO. Nota de empenho pode ser dispensada; empenho, não.
 - ORDINÁRIO: valor certo, paga de uma vez.
 - ESTIMATIVO: valor não exato. Água, luz.
 - GLOBAL: valor certo, PARCELADO. Aluguel, contrato.
2 LIQUIDAÇÃO (art. 63): verifica o DIREITO do credor. Contrato, nota de empenho e prova da ENTREGA.
3 PAGAMENTO: ordem da autoridade (art. 64).
Antes: FIXAÇÃO e LICITAÇÃO.
# DECRETO Nº 93.872/1986 (União)
- CONTA ÚNICA no Banco Central, unidade de caixa.
- Programação financeira em DECRETO.
- Empenho até o limite do crédito; estimativo; anulação.
- RESTOS A PAGAR, suprimento de fundos, convênios.
# DEA: despesa de exercícios anteriores (art. 37)
Com crédito próprio, por ELEMENTO: empenho que não foi processado na época; RESTOS com prescrição interrompida; compromisso reconhecido depois do fim do ano.
É orçamentária do ano ATUAL.
> Liquidar não é pagar. É conferir se entregou.`, [
  ['O fiscal confere a nota fiscal, o contrato e a entrega das carteiras escolares. Esse é o estágio:', ['da liquidação.', 'do empenho.', 'do pagamento.', 'da fixação.', 'da programação.'], 'O art. 63 trata da verificação do direito do credor com base em documentos.'],
  ['Para o contrato de aluguel de um prédio, com valor certo e pagamento mensal, usa-se o empenho:', ['global.', 'ordinário.', 'estimativo.', 'suplementar.', 'extraordinário.'], 'Valor conhecido e parcelado. Água e luz pedem o estimativo; a compra paga de uma vez, o ordinário.'],
  ['O pagamento de juros da dívida pública é despesa:', ['corrente.', 'de capital, como amortização.', 'de capital, como investimento.', 'extraorçamentária.', 'de inversão financeira.'], 'Só o principal, a amortização, é de capital.'],
  ['Em março, o Estado reconhece uma despesa do ano anterior que não havia sido empenhada. Ela será paga como:', ['despesa de exercícios anteriores, no orçamento atual.', 'restos a pagar processados.', 'restos a pagar não processados.', 'suprimento de fundos.', 'dispêndio extraorçamentário.'], 'Restos a pagar exigem empenho no ano de origem. Sem empenho, é DEA.'],
  ['A compra de um prédio já em uso, para abrigar uma escola, é:', ['inversão financeira.', 'investimento.', 'despesa de custeio.', 'amortização.', 'transferência corrente.'], 'Imóvel já em utilização é inversão. Construção nova é investimento.']
]);
assunto('co11', 'ce', 'Restos a pagar, suprimento de fundos e créditos adicionais', 'l4320 mcasp', 'o_432 o_938', `
# RESTOS A PAGAR (art. 36)
Despesa EMPENHADA e NÃO PAGA até 31 de dezembro.
- PROCESSADOS: já LIQUIDADA. O credor entregou. Não se cancela sem motivo.
- NÃO PROCESSADOS: ainda não liquidada.
Inscrição por exercício e por credor. O pagamento é EXTRAORÇAMENTÁRIO. Direito do credor prescreve em 5 ANOS.
LRF, art. 42: nos dois últimos QUADRIMESTRES do mandato, não assumir despesa que não possa pagar sem deixar dinheiro em caixa.
# SUPRIMENTO DE FUNDOS (adiantamento)
Dinheiro a SERVIDOR, com empenho prévio, para despesa que não pode seguir o processo normal: EVENTUAL, SIGILOSA ou de PEQUENO VULTO.
NÃO recebe:
- quem já tem DOIS suprimentos a prestar contas;
- quem guarda ou usa o material, salvo não haver outro servidor;
- quem não prestou contas no prazo;
- SERVIDOR EM ALCANCE.
É despesa ORÇAMENTÁRIA, mas a VPD só vem na prestação de contas. Meio: cartão de pagamento.
# CRÉDITOS ADICIONAIS (arts. 40 a 46)
- SUPLEMENTAR: REFORÇA dotação. Lei e decreto; pode vir na LOA.
- ESPECIAL: despesa SEM dotação. Lei própria e decreto.
- EXTRAORDINÁRIO: urgente e IMPREVISÍVEL: guerra, comoção, CALAMIDADE. Decreto (ou medida provisória, na União), sem indicar recurso.
VIGÊNCIA: até o fim do ano. Especial e extraordinário autorizados nos ÚLTIMOS 4 MESES podem ser reabertos no ano seguinte, pelo saldo.
# FONTES (art. 43)
SUPERÁVIT FINANCEIRO, EXCESSO DE ARRECADAÇÃO, ANULAÇÃO de dotação, OPERAÇÃO DE CRÉDITO. Também reserva de contingência.
# DESCENTRALIZAÇÃO
- CRÉDITO (orçamento): DOTAÇÃO; PROVISÃO (dentro do órgão, interna); DESTAQUE (para outro órgão, externa).
- RECURSO (dinheiro): COTA; REPASSE (outro órgão); SUB-REPASSE (mesmo órgão).
Destaque anda com repasse; provisão, com sub-repasse.
> Suplementar reforça. Especial cria. Extraordinário socorre.`, [
  ['Surgiu a necessidade de um programa novo, sem dotação na LOA. O crédito adequado é o:', ['especial.', 'suplementar.', 'extraordinário.', 'ordinário.', 'estimativo.'], 'O suplementar só reforça o que já existe. O extraordinário é para urgência imprevisível.'],
  ['Em 31 de dezembro, um material foi entregue e conferido, mas não foi pago. A despesa será inscrita em:', ['restos a pagar processados.', 'restos a pagar não processados.', 'despesa de exercícios anteriores.', 'dívida ativa.', 'suprimento de fundos.'], 'Já houve liquidação: só falta pagar.'],
  ['Não pode receber suprimento de fundos o servidor que:', ['já responde por dois suprimentos.', 'tem menos de dez anos de serviço.', 'ocupa cargo efetivo.', 'trabalha na área administrativa.', 'nunca recebeu adiantamento.'], 'O Decreto nº 93.872/1986 também veda a quem está em alcance ou não prestou contas.'],
  ['Foram empenhados R$ 300.000,00, liquidados R$ 260.000,00 e pagos R$ 240.000,00 no ano. Os restos a pagar não processados somam:', ['R$ 40.000,00.', 'R$ 20.000,00.', 'R$ 60.000,00.', 'R$ 260.000,00.', 'R$ 100.000,00.'], 'Empenhado menos liquidado: 40.000. Processados: 260.000 - 240.000 = 20.000.'],
  ['A descentralização de crédito orçamentário entre órgãos diferentes é chamada de:', ['destaque.', 'provisão.', 'repasse.', 'sub-repasse.', 'cota.'], 'O dinheiro correspondente vai por repasse. Provisão é interna, e anda com o sub-repasse.']
]);
assunto('co12', 'ce', 'Lei de Responsabilidade Fiscal', 'lc101', 'o_lrf', `
# LEI COMPLEMENTAR Nº 101/2000
Gestão PLANEJADA e TRANSPARENTE. Previne riscos e corrige desvios. Vale para União, Estados, DF e Municípios, três Poderes, Ministério Público, Tribunais de Contas, fundos, autarquias, fundações e estatais DEPENDENTES.
# LDO na LRF
- ANEXO DE METAS FISCAIS: receita, despesa, resultado nominal e primário, dívida, para três anos.
- ANEXO DE RISCOS FISCAIS: passivos contingentes.
# RCL: receita corrente líquida
Soma de 12 MESES. Base dos limites.
# PESSOAL
- União: 50% da RCL. ESTADOS e MUNICÍPIOS: 60%.
- ESTADO: EXECUTIVO 49%, Judiciário 6%, Legislativo com Tribunal de Contas 3%, Ministério Público 2%.
- MUNICÍPIO: Executivo 54%, Legislativo 6%.
- ALERTA: 90% do limite. PRUDENCIAL: 95%; veda aumento, criação de cargo, hora extra.
- Passou do limite: volta em DOIS QUADRIMESTRES, pelo menos UM TERÇO no primeiro.
- Nulo: aumento nos 180 DIAS finais do mandato.
# RECEITA
Instituir e ARRECADAR todos os impostos. RENÚNCIA: estimativa de impacto em três anos e compensação, ou prova de que já foi considerada.
# GERAR DESPESA (arts. 16 e 17)
Impacto e declaração de adequação. OBRIGATÓRIA DE CARÁTER CONTINUADO: mais de DOIS exercícios.
# DÍVIDA
Limites do SENADO. Estado: 2 vezes a RCL; município: 1,2. Regra de ouro. ARO: a partir de 10 de janeiro, quitar até 10 de DEZEMBRO; proibida no último ano de mandato.
# TRANSPARÊNCIA
- RREO: resumido da execução, BIMESTRAL, até 30 dias.
- RGF: gestão fiscal, QUADRIMESTRAL, até 30 dias.
- Audiência pública; dados em TEMPO REAL (Lei Complementar nº 131/2009).
# LIMITAÇÃO DE EMPENHO (art. 9º)
Se, no BIMESTRE, a receita pode não cumprir a meta.
> RREO é bimestral. RGF é quadrimestral. Estado Executivo: 49%.`, [
  ['O limite de despesa com pessoal do Poder Executivo estadual é de:', ['49% da receita corrente líquida.', '54% da receita corrente líquida.', '60% da receita corrente líquida.', '50% da receita corrente líquida.', '6% da receita corrente líquida.'], '60% é o total do Estado. 54% é do Executivo municipal.'],
  ['O Relatório Resumido da Execução Orçamentária é publicado:', ['até 30 dias após cada bimestre.', 'até 30 dias após cada quadrimestre.', 'uma vez por ano.', 'até 60 dias após cada mês.', 'só no fim do mandato.'], 'O quadrimestral é o Relatório de Gestão Fiscal.'],
  ['Um ente chegou a 95% do seu limite de pessoal. Entre as consequências está a vedação de:', ['conceder aumento, salvo decisão judicial, lei ou contrato.', 'pagar os salários em dia.', 'arrecadar impostos.', 'repor professores que se aposentaram.', 'publicar relatórios.'], 'É o limite prudencial. A reposição por aposentadoria ou morte em educação, saúde e segurança é permitida.'],
  ['Excedido o limite de pessoal, o percentual deve ser eliminado:', ['em dois quadrimestres, com um terço no primeiro.', 'em cinco anos, em partes iguais.', 'em 30 dias.', 'em dois bimestres, metade em cada.', 'só no mandato seguinte.'], 'É a regra do art. 23. Sem isso, o ente perde transferências voluntárias e garantias.'],
  ['O documento que avalia passivos contingentes capazes de afetar as contas públicas é o:', ['Anexo de Riscos Fiscais da LDO.', 'Anexo de Metas Fiscais da LDO.', 'Relatório de Gestão Fiscal.', 'Plano Plurianual.', 'balanço orçamentário.'], 'O Anexo de Metas traz resultados e dívida. O de Riscos trata do que pode dar errado.']
]);
assunto('co13', 'ce', 'Auditoria e controle', 'audpub', 'o_nbc', `
# AUDITORIA INDEPENDENTE (NBC TA)
Aumenta a CONFIANÇA. O auditor dá OPINIÃO: as demonstrações, no todo, estão livres de DISTORÇÃO RELEVANTE, por fraude ou erro? SEGURANÇA RAZOÁVEL: alta, não absoluta.
- INTERNA: da própria entidade; melhora processo e controle.
- No setor público: CONFORMIDADE (lei), FINANCEIRA e OPERACIONAL (economicidade, eficiência, eficácia, efetividade).
# RISCO DE AUDITORIA
Risco INERENTE x de CONTROLE x de DETECÇÃO. O auditor só muda o de DETECÇÃO. Risco da entidade alto pede detecção BAIXA: mais testes.
# PLANEJAR
ESTRATÉGIA global e PLANO. MATERIALIDADE. CETICISMO profissional. PROGRAMA DE AUDITORIA.
# PROCEDIMENTOS
- TESTE DE CONTROLE: o controle funciona?
- SUBSTANTIVO: TESTE DE DETALHE e procedimento ANALÍTICO. O valor está certo?
# TÉCNICAS
INSPEÇÃO (documento, bem), OBSERVAÇÃO, CONFIRMAÇÃO EXTERNA (carta ao banco ou cliente: CIRCULARIZAÇÃO), RECÁLCULO, REEXECUÇÃO, INDAGAÇÃO, analítico.
Prova EXTERNA vale mais que a interna. Documento vale mais que conversa.
# PAPÉIS DE TRABALHO
Registro do que foi feito e achado. São do AUDITOR. Guardar por 5 ANOS, com sigilo. Corrente e permanente.
# AMOSTRAGEM
Estatística ou não. Tamanho depende do risco e da distorção tolerável.
# RELATÓRIO: opinião
- NÃO MODIFICADA (sem ressalva).
- COM RESSALVA: relevante, mas NÃO generalizada.
- ADVERSA: distorção relevante E GENERALIZADA.
- ABSTENÇÃO: falta de evidência, com efeito possível generalizado.
ÊNFASE: chama atenção, sem mudar a opinião.
# CONTROLE PÚBLICO
INTERNO: cada Poder. EXTERNO: LEGISLATIVO, com auxílio do TRIBUNAL DE CONTAS. SOCIAL: população. Prévio, concomitante e subsequente.
> Ressalva: relevante, mas não espalhado. Adversa: relevante e espalhado. Abstenção: não deu para ver.`, [
  ['O auditor obteve prova suficiente e concluiu que as distorções são relevantes e generalizadas. Sua opinião será:', ['adversa.', 'com ressalva.', 'sem ressalva.', 'abstenção.', 'com ênfase.'], 'Com ressalva, se não fossem generalizadas. Abstenção, se faltasse evidência.'],
  ['O envio de carta a clientes para confirmar o saldo a receber é o procedimento de:', ['confirmação externa.', 'recálculo.', 'observação.', 'inspeção física.', 'reexecução.'], 'Também chamado de circularização. É prova forte, porque vem de terceiro.'],
  ['Dos componentes do risco de auditoria, o auditor pode alterar diretamente o risco:', ['de detecção.', 'inerente.', 'de controle.', 'de mercado.', 'operacional da entidade.'], 'Ele muda a natureza, a época e a extensão dos testes. Os outros dois são da entidade.'],
  ['O teste feito para saber se toda compra é mesmo autorizada pelo chefe é:', ['de controle.', 'substantivo de detalhe.', 'analítico.', 'de saldo.', 'de corte.'], 'Ele avalia se o controle funciona. O substantivo verifica o valor.'],
  ['A auditoria que avalia se um programa de merenda usa bem os recursos e atinge resultados é:', ['operacional.', 'de conformidade.', 'financeira.', 'independente de balanço.', 'tributária.'], 'Ela olha economicidade, eficiência, eficácia e efetividade.']
]);
assunto('co14', 'ce', 'Ética do contador e custos', 'contger', 'o_epc', `
# NBC PG 01 (em vigor desde 2019): Código de Ética Profissional do Contador
# DEVERES
- exercer com ZELO, diligência, honestidade e capacidade técnica;
- recusar trabalho que não sabe fazer;
- SIGILO, inclusive no serviço público, salvo previsão em lei, pedido de autoridade competente ou dos CRCs;
- informar em documento, com reserva, circunstância adversa ao cliente;
- RENUNCIAR se faltar confiança, com aviso de 30 DIAS, salvo motivo justo;
- cumprir a EDUCAÇÃO PROFISSIONAL CONTINUADA;
- comunicar mudança de domicílio ao CRC.
# VEDAÇÕES
- assinar documento de trabalho de outro, sem sua orientação ou supervisão;
- manter organização contábil irregular;
- REIVINDICAR vantagem ilícita;
- reter livros e papéis do cliente;
- publicidade sem técnica, MERCANTILIZAR, comparar com colega;
- agenciador com participação no honorário;
- CONCORRÊNCIA desleal.
# HONORÁRIOS
Por ESCRITO, antes do serviço: relevância, complexidade, tempo, resultado, local.
# PENALIDADES
ADVERTÊNCIA reservada, CENSURA reservada, CENSURA PÚBLICA. Atenuantes: ausência de punição anterior, serviços relevantes à contabilidade, defesa de prerrogativa. Agravantes: ação que fere a imagem, punição anterior.
# CUSTOS NO SETOR PÚBLICO (NBC TSP 34)
Apoia decisão e avaliação do gasto.
- GASTO: sacrifício. CUSTO: na produção do serviço. DESPESA: para obter receita. INVESTIMENTO: uso futuro. PERDA: anormal.
- DIRETO (se mede no produto) e INDIRETO (rateio). FIXO (não muda com a quantidade) e VARIÁVEL.
- ABSORÇÃO: inclui os fixos no produto. VARIÁVEL: só os variáveis. ABC: por atividade.
- PONTO DE EQUILÍBRIO = custos e despesas fixos / MARGEM DE CONTRIBUIÇÃO unitária (preço - variáveis).
# LEI Nº 12.249/2010
Curso superior, EXAME DE SUFICIÊNCIA e registro no CRC.
> Aluguel não muda com a produção: fixo. Merenda muda com o número de alunos: variável.`, [
  ['Um fiscal do CRC pede documentos ao contador durante fiscalização regular. Pelo Código de Ética, o sigilo:', ['não impede a entrega ao Conselho.', 'impede sempre a entrega.', 'só cai com autorização do cliente.', 'vale só para empresas privadas.', 'deixa de existir depois de um ano.'], 'Lei, autoridade competente e o próprio Conselho são as exceções.'],
  ['Um colega pede que você assine um balanço que não fez nem supervisionou. Assinar é:', ['infração ética.', 'favor permitido entre colegas.', 'aceito, se houver pagamento.', 'aceito, se o balanço estiver certo.', 'obrigação de solidariedade.'], 'O Código veda assinar trabalho alheio sem orientação, supervisão ou revisão.'],
  ['Custos fixos de R$ 30.000,00, preço de R$ 50,00 e custo variável de R$ 35,00 por unidade. O ponto de equilíbrio é:', ['2.000 unidades.', '600 unidades.', '857 unidades.', '1.500 unidades.', '3.000 unidades.'], 'Margem de contribuição: 50 - 35 = 15. 30.000 ÷ 15 = 2.000.'],
  ['No preparo da merenda, o gás da cozinha usada por vários programas, que precisa de rateio, é custo:', ['indireto.', 'direto.', 'de oportunidade.', 'perdido.', 'financeiro.'], 'Não dá para medir o gasto de cada refeição sem um critério de divisão.'],
  ['São penalidades previstas no Código de Ética do Contador:', ['advertência reservada, censura reservada e censura pública.', 'prisão, multa e demissão.', 'suspensão, cassação e prisão.', 'aviso verbal, multa e exílio.', 'advertência pública, multa diária e banimento.'], 'Multa, suspensão e cassação estão em outra norma, o Decreto-Lei nº 9.295/1946.']
]);
PROVA.aco = { ap: 'contger contpub casp mcasp l4320 lc101 audpub', mais: '' };
