// Conhecimentos específicos do Estatístico (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
//LIVROS
Object.assign(SUP.materiais, { estprob: ['Estatística e Probabilidade','Silva, Fernandes e Almeida, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/718539/5/Estatistica-LIVRO.pdf'], regenap: ['Introdução aos modelos de regressão linear','Flávia Chein, Enap','Livro em PDF','https://repositorio.enap.gov.br/server/api/core/bitstreams/a9c3ecdc-12c9-4eda-b316-a5efa7426c45/content'], mlg: ['Modelos lineares generalizados e extensões','Cordeiro e Demétrio, UFRPE e USP','Livro em PDF','https://www2.ufjf.br/clecio_ferreira/files/2013/05/Livro-Gauss-e-Clarice.pdf'], tri: ['Teoria da Resposta ao Item: conceitos e aplicações','Andrade, Tavares e Valle','Livro em PDF','https://docs.ufpr.br/~aanjos/CE095/LivroTRI_DALTON.pdf'], ideb: ['Ideb: nota técnica com a fórmula do índice','Inep','Documento em PDF','https://download.inep.gov.br/educacao_basica/portal_ideb/o_que_e_o_ideb/Nota_Tecnica_n1_concepcaoIDEB.pdf'], censo23: ['Censo Escolar da Educação Básica 2023: resumo técnico','Inep','Documento em PDF','https://download.inep.gov.br/publicacoes/institucionais/estatisticas_e_indicadores/resumo_tecnico_censo_escolar_2023.pdf'] });
Object.assign(SUP.pdfs, { estprob: [130,'aqui','Creative Commons, pelo eduCAPES'], regenap: [77,'aqui','reprodução permitida com a fonte'], censo23: [96,'fora','disponível no site oficial'] });
Object.assign(OBRAS, { o_bus: ['Bussab e Morettin. Estatística básica', ''], o_mey: ['Meyer, Paul. Probabilidade: aplicações à estatística', ''], o_cas: ['Casella e Berger. Inferência estatística', ''], o_bol: ['Bolfarine e Bussab. Elementos de amostragem', ''], o_mor: ['Morettin e Toloi. Análise de séries temporais', ''], o_mon: ['Montgomery, Douglas. Design and analysis of experiments', ''], o_cep: ['Montgomery, Douglas. Introdução ao controle estatístico da qualidade', ''], o_hos: ['Hosmer e Lemeshow. Applied logistic regression', ''], o_pau: ['Paula, Gilberto. Modelos de regressão com apoio computacional', ''], o_ros: ['Ross, Sheldon. Introduction to probability models', ''], o_and: ['Andrade, Tavares e Valle. Teoria da Resposta ao Item', 'tri'], o_che: ['Chein, Flávia. Introdução aos modelos de regressão linear (Enap)', 'regenap'], o_ide: ['Inep. Nota técnica: concepção do Ideb', 'ideb'], o_cen: ['Inep. Censo Escolar: resumo técnico', 'censo23'] });

assunto('et1', 'ce', 'Estatística descritiva e gráficos', 'estprob', 'o_bus', `
# VARIÁVEIS
- QUALITATIVA: NOMINAL (rede, cor) e ORDINAL (nível de ensino).
- QUANTITATIVA: DISCRETA (contagem) e CONTÍNUA (medida).
Escalas: nominal, ordinal, intervalar (zero convencional: ºC) e de RAZÃO (zero real).
# POSIÇÃO
MÉDIA (usa tudo; sente valor extremo), MEDIANA (meio; RESISTENTE), MODA (mais frequente). QUARTIS, percentis.
- Média PONDERADA. GEOMÉTRICA: taxa de crescimento. HARMÔNICA: velocidade, rendimento.
# DISPERSÃO
- AMPLITUDE. VARIÂNCIA: média dos quadrados dos desvios; amostra divide por n - 1. DESVIO-PADRÃO: raiz.
- COEFICIENTE DE VARIAÇÃO = desvio / média. Compara unidades diferentes.
- DISTÂNCIA INTERQUARTIL = Q3 - Q1.
- SOMAR constante: média muda, desvio NÃO. MULTIPLICAR por k: desvio x |k|, variância x k².
# FORMA
- ASSIMETRIA à DIREITA (positiva): moda < mediana < média. Renda.
- CURTOSE: leptocúrtica (pico e cauda pesada), mesocúrtica (normal), platicúrtica.
# GRÁFICOS
- BARRAS: qualitativa. SETORES: partes do todo, poucas. HISTOGRAMA: contínua, colunas JUNTAS; ÁREA proporcional à frequência. LINHA: tempo. DISPERSÃO: duas quantitativas. RAMO E FOLHAS: guarda os dados.
- BOXPLOT: Q1, mediana, Q3. ATÍPICO: fora de Q1 - 1,5 x DIQ e Q3 + 1,5 x DIQ.
- Cuidado: eixo cortado engana.
# CLASSES
STURGES: k = 1 + 3,3 x log n. Ponto médio, frequência relativa, acumulada (OGIVA).
# EXEMPLO
2, 4, 4, 6, 9: média 5; mediana 4; moda 4; variância amostral (9 + 1 + 1 + 1 + 16)/4 = 7.
> Somar não mexe no desvio. Multiplicar mexe.`, [
  ['Todos os salários de uma escola receberam aumento fixo de R$ 200,00. O desvio-padrão:', ['não muda.', 'aumenta R$ 200,00.', 'aumenta 200 vezes.', 'cai pela metade.', 'passa a ser igual à média.'], 'A distância entre os valores é a mesma. Só a média sobe.'],
  ['Turma A: média 6,0 e desvio 1,2. Turma B: média 8,0 e desvio 1,4. A turma com maior dispersão relativa é:', ['A, com coeficiente de variação de 20%.', 'B, com coeficiente de variação de 17,5%.', 'B, pois o desvio é maior.', 'as duas, com a mesma dispersão.', 'A, com coeficiente de variação de 12%.'], 'A: 1,2 ÷ 6 = 20%. B: 1,4 ÷ 8 = 17,5%. O desvio sozinho levaria ao erro.'],
  ['Em um boxplot, Q1 = 40 e Q3 = 60. É considerado atípico o valor:', ['95.', '85.', '12.', '75.', '30.'], 'DIQ = 20. Limites: 40 - 30 = 10 e 60 + 30 = 90. Só 95 fica fora.'],
  ['A renda familiar dos alunos tem poucos valores muito altos. Nessa distribuição, em geral:', ['a média é maior que a mediana.', 'a média é menor que a mediana.', 'a média, a mediana e a moda são iguais.', 'a moda é maior que a média.', 'a mediana é maior que o terceiro quartil.'], 'É assimétrica à direita. Por isso a mediana descreve melhor a renda típica.'],
  ['A variância amostral dos dados 2, 4, 4, 6 e 9 é:', ['7.', '5,6.', '28.', '2,6.', '5.'], 'Média 5. Soma dos quadrados: 28. Dividida por n - 1 = 4, dá 7. Por 5, seria a populacional.']
]);
assunto('et2', 'ce', 'Probabilidade', 'estprob', 'o_mey o_bus', `
# BASE
- ESPAÇO AMOSTRAL e EVENTO. P entre 0 e 1. Axiomas de KOLMOGOROV.
- COMPLEMENTO: P(não A) = 1 - P(A). “Pelo menos um” = 1 - P(nenhum).
- UNIÃO: P(A ou B) = P(A) + P(B) - P(A e B).
- MUTUAMENTE EXCLUSIVOS: não ocorrem juntos; P(A e B) = 0.
# CONDICIONAL
P(A | B) = P(A e B) / P(B).
- PRODUTO: P(A e B) = P(A) x P(B | A).
- INDEPENDENTES: P(A e B) = P(A) x P(B). Saber um não muda o outro.
Exclusivos, com probabilidade positiva, NÃO são independentes.
# PROBABILIDADE TOTAL e BAYES
P(B) = soma de P(Ai) x P(B | Ai).
P(Ai | B) = P(Ai) x P(B | Ai) / P(B). Inverte a condição.
# EXEMPLO
Rede estadual tem 60% dos alunos e 10% de evasão; municipal, 40% e 5%. Evasão total: 0,06 + 0,02 = 8%. De um evadido, chance de ser estadual: 0,06 / 0,08 = 75%.
# CONTAGEM
- ARRANJO: ordem importa: n! / (n - p)!. COMBINAÇÃO: não importa: n! / (p!(n - p)!). PERMUTAÇÃO: n!.
# TESTE DIAGNÓSTICO
SENSIBILIDADE: P(positivo | doente). ESPECIFICIDADE: P(negativo | sadio). VALOR PREDITIVO depende da PREVALÊNCIA.
# VARIÁVEL ALEATÓRIA
- E(aX + b) = aE(X) + b. Var(aX + b) = a² Var(X).
- Var(X) = E(X²) - [E(X)]².
- Var(X + Y) = Var X + Var Y + 2 Cov. Independentes: Cov = 0. Cov zero NÃO garante independência.
- Var(X - Y), independentes: SOMA as variâncias.
- FUNÇÃO DE DISTRIBUIÇÃO F(x) = P(X ≤ x). Densidade: área 1.
- CHEBYSHEV: P(|X - μ| ≥ kσ) ≤ 1/k².
> Variância da diferença também soma. Nunca subtraia variâncias.`, [
  ['A rede A tem 60% dos alunos e 10% de evasão. A rede B tem 40% e 5%. Um aluno evadido ser da rede A tem probabilidade de:', ['75%.', '60%.', '10%.', '6%.', '8%.'], 'Evasão total: 0,06 + 0,02 = 0,08. Bayes: 0,06 ÷ 0,08 = 0,75.'],
  ['X e Y são independentes, com variâncias 9 e 16. A variância de X - Y é:', ['25.', '-7.', '7.', '5.', '1.'], 'As variâncias se somam. O desvio-padrão seria 5.'],
  ['A chance de um aluno faltar em um dia é 0,1, de modo independente. Em 3 dias, a chance de faltar pelo menos um é:', ['0,271.', '0,300.', '0,001.', '0,729.', '0,100.'], '1 - 0,9³ = 1 - 0,729. Somar 0,1 três vezes conta casos em dobro.'],
  ['Se A e B são mutuamente exclusivos, com probabilidades maiores que zero, eles são:', ['dependentes.', 'independentes.', 'complementares, sempre.', 'iguais.', 'impossíveis.'], 'Se um ocorre, o outro não pode ocorrer: a informação muda a probabilidade.'],
  ['De 8 professores, escolhe-se uma comissão de 3, sem cargos. O número de comissões possíveis é:', ['56.', '336.', '24.', '512.', '6.'], 'A ordem não importa: 8 x 7 x 6 ÷ 6 = 56. Com cargos, seriam 336.']
]);
assunto('et3', 'ce', 'Distribuições de probabilidade', 'estprob', 'o_mey o_bus', `
# DISCRETAS
- BERNOULLI: sucesso ou fracasso. Média p; variância p(1 - p).
- BINOMIAL(n, p): sucessos em n tentativas INDEPENDENTES. Média np; variância np(1 - p).
- GEOMÉTRICA: tentativas até o 1º sucesso. Média 1/p. SEM MEMÓRIA.
- BINOMIAL NEGATIVA: até o r-ésimo sucesso. Média r/p.
- HIPERGEOMÉTRICA: SEM reposição.
- POISSON(λ): contagem por intervalo. Média = VARIÂNCIA = λ. P(0) = e^-λ. Aproxima a binomial com n grande e p pequeno.
# CONTÍNUAS
- UNIFORME(a, b): média (a + b)/2; variância (b - a)²/12.
- EXPONENCIAL(λ): tempo entre eventos de Poisson. Média 1/λ. SEM MEMÓRIA. P(X > t) = e^-λt.
- GAMA: soma de exponenciais. BETA: entre 0 e 1, proporções. WEIBULL: duração.
- NORMAL(μ, σ²): simétrica. Padronizar: Z = (X - μ)/σ.
 - 68,3% em 1 desvio; 95,4% em 2; 99,7% em 3. Z = 1,96: 95% no centro; 1,645: 95% até ele.
 - Soma de normais independentes é normal.
# LIGADAS À NORMAL
- QUI-QUADRADO(k): soma de k normais padrão ao quadrado. Média k; variância 2k.
- t DE STUDENT: normal / raiz(qui-quadrado/k). Cauda mais pesada. Com k grande, vira normal.
- F: razão de dois qui-quadrados divididos pelos graus. t² = F(1, k).
# GERADORA DE MOMENTOS
M(t) = E(e^tX). M'(0) = média.
# MULTIVARIADA
NORMAL multivariada: vetor de médias e matriz de COVARIÂNCIA. MULTINOMIAL: várias categorias. Na normal, covariância zero = INDEPENDÊNCIA.
> Poisson: média igual à variância. Binomial: variância menor que a média.`, [
  ['Uma escola recebe em média 3 pedidos de transferência por semana, segundo Poisson. A variância semanal é:', ['3.', '9.', '1,73.', '6.', '0,33.'], 'Na Poisson, média e variância são iguais. 1,73 é o desvio-padrão.'],
  ['As notas têm distribuição normal com média 500 e desvio 50. A proporção de alunos acima de 600 é de cerca de:', ['2,3%.', '16%.', '5%.', '0,1%.', '47,7%.'], 'Z = 2. Acima de 2 desvios fica metade de 4,6%.'],
  ['Em uma binomial com n = 100 e p = 0,2, a média e a variância são:', ['20 e 16.', '20 e 20.', '20 e 4.', '80 e 16.', '100 e 20.'], 'np = 20 e np(1 - p) = 16. O desvio-padrão é 4.'],
  ['O tempo de atendimento é exponencial com média de 10 minutos. Quem já esperou 5 minutos tem tempo médio restante de:', ['10 minutos.', '5 minutos.', '15 minutos.', '2 minutos.', 'zero.'], 'A exponencial não tem memória: o tempo passado não muda o que falta.'],
  ['De 20 computadores, 5 têm defeito. Sorteiam-se 4, sem reposição. O número de defeituosos segue a distribuição:', ['hipergeométrica.', 'binomial.', 'de Poisson.', 'geométrica.', 'uniforme contínua.'], 'Sem reposição, a probabilidade muda a cada sorteio. Com reposição, seria binomial.']
]);
assunto('et4', 'ce', 'Distribuições amostrais e estimação', 'estprob', 'o_cas o_bus', `
# LEI DOS GRANDES NÚMEROS
A média amostral se aproxima da média da população quando n cresce.
# TEOREMA CENTRAL DO LIMITE
A MÉDIA amostral tem distribuição aproximadamente NORMAL para n grande, QUALQUER que seja a população com variância finita.
- Média μ; ERRO-PADRÃO σ/√n. Quadruplicar n: erro cai à METADE.
- PROPORÇÃO: erro = √(p(1 - p)/n).
- População FINITA, sem reposição: fator √((N - n)/(N - 1)).
# ESTIMADOR x ESTIMATIVA
Estimador: regra. Estimativa: número.
# PROPRIEDADES
- NÃO VICIADO: E(estimador) = parâmetro. Média e S² (com n - 1) são.
- EFICIENTE: menor variância. CRAMÉR-RAO: limite inferior.
- CONSISTENTE: converge quando n cresce.
- SUFICIENTE: guarda toda a informação. FATORAÇÃO.
- EQM = VARIÂNCIA + VIÉS².
# MÉTODOS
- MOMENTOS: iguala momentos da amostra e da população.
- MÁXIMA VEROSSIMILHANÇA (EMV): valor que torna os dados mais prováveis. INVARIANTE: o EMV de g(θ) é g(EMV). Consistente; normal para n grande. Pode ser viciado: variância da normal com n.
- MÍNIMOS QUADRADOS.
# INTERVALO DE CONFIANÇA
- Média, σ conhecido: x̄ ± z σ/√n. Desconhecido: t com n - 1.
- Proporção: p ± z √(p(1 - p)/n).
- 95%: se repetir a amostra muitas vezes, 95% dos intervalos contêm o parâmetro. NÃO é chance de o parâmetro estar neste intervalo.
- Mais confiança: mais LARGO. Mais amostra: mais ESTREITO.
# TAMANHO DA AMOSTRA
Média: n = (z σ / E)². Proporção: n = z² p(1 - p) / E². Sem ideia de p: 0,5. Com 95% e erro de 5 pontos: 385.
> Para cortar o erro pela metade, a amostra tem de ser quatro vezes maior.`, [
  ['Uma população tem desvio-padrão 20. O erro-padrão da média de uma amostra de 100 é:', ['2.', '0,2.', '20.', '4.', '10.'], 'Erro-padrão = desvio ÷ raiz de n = 20 ÷ √100 = 2.'],
  ['Para reduzir à metade a margem de erro de uma pesquisa, a amostra deve ser:', ['multiplicada por 4.', 'multiplicada por 2.', 'multiplicada por 1,41.', 'dividida por 2.', 'multiplicada por 8.'], 'O erro depende da raiz de n: quatro vezes mais casos, metade do erro.'],
  ['Um estimador tem viés 2 e variância 5. Seu erro quadrático médio é:', ['9.', '7.', '10.', '29.', '3.'], 'EQM = variância + viés² = 5 + 4.'],
  ['Com x̄ = 250, σ = 30 e n = 225, o intervalo de 95% para a média é:', ['250 ± 3,92.', '250 ± 1,96.', '250 ± 58,8.', '250 ± 2,00.', '250 ± 0,26.'], 'Erro-padrão: 30 ÷ 15 = 2. Margem: 1,96 x 2.'],
  ['O teorema central do limite garante que, para amostras grandes:', ['a média amostral é aproximadamente normal.', 'os dados da população ficam normais.', 'a variância amostral é zero.', 'a mediana é igual à moda.', 'a amostra dispensa sorteio.'], 'O resultado é sobre a média, não sobre os dados individuais.']
]);
assunto('et5', 'ce', 'Testes de hipóteses', 'estprob', 'o_cas o_bus', `
# IDEIA
- H0: NULA, com igualdade. H1: ALTERNATIVA.
- ERRO TIPO I: REJEITAR H0 verdadeira. Probabilidade α, o NÍVEL DE SIGNIFICÂNCIA.
- ERRO TIPO II: NÃO rejeitar H0 falsa. Probabilidade β.
- PODER = 1 - β. Cresce com n, com α e com a diferença real.
# VALOR-P
Probabilidade, sob H0, de resultado TÃO ou MAIS extremo que o observado. p menor ou igual a α: REJEITA H0. Não é a probabilidade de H0 ser verdadeira.
Não rejeitar NÃO prova H0. Significância estatística NÃO é importância prática: ver TAMANHO DO EFEITO.
# TESTES
- MÉDIA: z (σ conhecido ou n grande); t (σ desconhecido).
- DUAS MÉDIAS independentes: t. PAREADAS: antes e depois, mesma pessoa: t das DIFERENÇAS.
- TRÊS OU MAIS MÉDIAS: ANOVA, F.
- VARIÂNCIA: qui-quadrado; duas: F. LEVENE.
- PROPORÇÃO: z.
# QUI-QUADRADO
Σ (O - E)² / E.
- ADERÊNCIA: graus = categorias - 1 - parâmetros estimados.
- INDEPENDÊNCIA: graus = (linhas - 1) x (colunas - 1). E = total da linha x total da coluna / total geral.
- Esperado menor que 5: teste exato de FISHER.
# NÃO PARAMÉTRICOS (sem normalidade)
SINAL, WILCOXON (pareado), MANN-WHITNEY (dois grupos), KRUSKAL-WALLIS (três ou mais), FRIEDMAN (blocos), SPEARMAN (correlação). Normalidade: SHAPIRO-WILK, KOLMOGOROV-SMIRNOV.
# NEYMAN-PEARSON
Razão de verossimilhanças: teste MAIS PODEROSO entre hipóteses simples.
# EXEMPLO
H0: μ = 250; x̄ = 256; σ = 30; n = 100. z = 6/3 = 2,0. Bilateral a 5%: 2,0 > 1,96, REJEITA.
> Tipo I: alarme falso. Tipo II: deixou passar.`, [
  ['Em um teste, o valor-p foi 0,03. Ao nível de 5%, a decisão é:', ['rejeitar H0.', 'não rejeitar H0.', 'aceitar H0 com 97% de certeza.', 'repetir, pois o teste não conclui.', 'rejeitar H1.'], '0,03 é menor que 0,05. Ao nível de 1%, não se rejeitaria.'],
  ['Concluir que um programa funciona, quando na verdade não funciona, é erro:', ['tipo I.', 'tipo II.', 'de amostragem nulo.', 'de medida.', 'de arredondamento.'], 'H0 diz que não há efeito. Rejeitá-la sendo verdadeira é o erro tipo I.'],
  ['Os mesmos 30 alunos fizeram prova antes e depois de um curso. O teste adequado é:', ['t pareado.', 't para amostras independentes.', 'qui-quadrado de independência.', 'ANOVA com três fatores.', 'F para duas variâncias.'], 'As medidas vêm das mesmas pessoas. Testa-se a média das diferenças.'],
  ['Uma tabela de contingência tem 3 linhas e 4 colunas. Os graus de liberdade do teste de independência são:', ['6.', '12.', '11.', '7.', '5.'], 'Graus = (linhas - 1) x (colunas - 1) = 2 x 3 = 6.'],
  ['H0: μ = 250, x̄ = 256, σ = 30 e n = 100. A estatística z é:', ['2,0.', '0,2.', '0,6.', '20,0.', '1,5.'], '(256 - 250) ÷ (30 ÷ 10) = 6 ÷ 3.']
]);
assunto('et6', 'ce', 'Cadeias de Markov e processos estocásticos', '', 'o_ros', `
# PROCESSO ESTOCÁSTICO
Variáveis aleatórias ao longo do tempo. Tempo e estados: discretos ou contínuos.
# CADEIA DE MARKOV
O futuro depende só do PRESENTE, não do passado. Sem memória.
- MATRIZ DE TRANSIÇÃO P: linha = estado atual; coluna = próximo. Cada LINHA soma 1.
- n passos: Pⁿ. CHAPMAN-KOLMOGOROV.
- Distribuição depois de n passos: vetor inicial x Pⁿ.
# CLASSES DE ESTADO
- RECORRENTE: volta com certeza. TRANSITÓRIO: pode não voltar.
- ABSORVENTE: entra e não sai (pii = 1). Ex.: formado.
- PERIÓDICO: volta só em múltiplos. IRREDUTÍVEL: todos se alcançam.
- ERGÓDICA: recorrente positiva e aperiódica.
# DISTRIBUIÇÃO ESTACIONÁRIA π
π = π P e soma 1. Cadeia finita, irredutível e aperiódica: existe, é ÚNICA e é o limite.
- Dois estados: sai de A com prob. a; sai de B com prob. b. πA = b/(a + b).
- Tempo médio de RETORNO = 1/π.
# CADEIA ABSORVENTE
Matriz FUNDAMENTAL N = (I - Q)⁻¹: tempo esperado em cada estado transitório. Uso em FLUXO ESCOLAR: série, aprovação, reprovação, evasão, conclusão.
# PROCESSO DE POISSON
Contagem com taxa λ, incrementos INDEPENDENTES e estacionários. Em tempo t: Poisson(λt). Intervalos: EXPONENCIAL. Soma de processos: taxas somam.
# FILAS M/M/1
Chegada λ, serviço μ. Ocupação ρ = λ/μ, menor que 1. Número médio no sistema: ρ/(1 - ρ). LITTLE: L = λ x W.
# OUTROS
PASSEIO ALEATÓRIO, MOVIMENTO BROWNIANO.
# EXEMPLO
Presente hoje: amanhã presente 0,9. Ausente: presente 0,6. Longo prazo: π = 0,6/(0,1 + 0,6) = 0,857.
> Na matriz de transição, quem soma 1 é a linha.`, [
  ['Aluno presente continua presente no dia seguinte com probabilidade 0,9; o ausente volta com 0,6. No longo prazo, a proporção de presentes é de cerca de:', ['85,7%.', '90%.', '75%.', '60%.', '54%.'], 'Distribuição estacionária: 0,6 ÷ (0,1 + 0,6) = 0,857.'],
  ['A propriedade de Markov afirma que o próximo estado depende:', ['só do estado atual.', 'de todo o passado.', 'da média dos estados anteriores.', 'do tempo total observado.', 'do estado inicial, sempre.'], 'Conhecido o presente, o passado não acrescenta informação.'],
  ['Em um modelo de fluxo escolar, o estado “concluiu o ensino médio”, do qual não se sai, é:', ['absorvente.', 'transitório.', 'periódico.', 'instável.', 'recorrente nulo.'], 'A probabilidade de permanecer nele é 1. As séries são estados transitórios.'],
  ['Em uma fila M/M/1 chegam 8 pessoas por hora e são atendidas até 10 por hora. O número médio no sistema é:', ['4.', '0,8.', '2.', '8.', '5.'], 'Ocupação ρ = 8 ÷ 10 = 0,8. L = ρ ÷ (1 - ρ) = 0,8 ÷ 0,2 = 4.'],
  ['Chamados chegam segundo Poisson, com taxa de 2 por hora. Em 3 horas, o número esperado é:', ['6.', '2.', '5.', '1,5.', '8.'], 'Média λt = 2 x 3. O tempo entre chamados é exponencial com média de meia hora.']
]);
assunto('et7', 'ce', 'Correlação e regressão linear', 'regenap', 'o_che o_bus', `
# CORRELAÇÃO (PEARSON)
r entre -1 e 1. Mede relação LINEAR. r = Cov / (Sx Sy). Zero: sem relação linear (pode haver curva). Não depende de unidade.
CORRELAÇÃO NÃO É CAUSA. Variável de CONFUSÃO. Paradoxo de SIMPSON.
# REGRESSÃO SIMPLES
Y = β0 + β1 X + ε.
- b1 = Sxy / Sxx = r x Sy/Sx. b0 = ȳ - b1 x̄. A reta passa por (x̄, ȳ).
- b1: mudança MÉDIA em Y para cada unidade de X.
# SUPOSIÇÕES
LINEARIDADE, erros com média zero, INDEPENDENTES, variância constante (HOMOCEDASTICIDADE), NORMAIS (para teste).
GAUSS-MARKOV: mínimos quadrados é o MELHOR estimador linear não viciado; não precisa de normalidade.
# QUALIDADE
- R²: parte da variação de Y explicada. Na simples, R² = r². SQT = SQReg + SQRes.
- R² AJUSTADO: pune variável a mais.
- F: modelo inteiro. t: cada coeficiente.
# MÚLTIPLA
b = (X'X)⁻¹ X'y. Cada coeficiente com as outras FIXAS. Graus do erro: n - p - 1.
- MULTICOLINEARIDADE: X muito ligadas; erro-padrão inflado. VIF acima de 10: alerta.
- DUMMY: k categorias, k - 1 variáveis. INTERAÇÃO.
- Seleção: AIC e BIC MENORES, stepwise.
# DIAGNÓSTICO
Gráfico de RESÍDUOS: funil = heterocedasticidade (BREUSCH-PAGAN); curva = falta termo. DURBIN-WATSON perto de 2: sem autocorrelação. ALAVANCAGEM; distância de COOK: influência.
# CUIDADO
EXTRAPOLAR fora dos dados. Variável omitida: viés. Log: interpretação em %.
# MULTINÍVEL
Aluno dentro de turma e escola: observações DEPENDENTES. Correlação INTRACLASSE.
> R² alto não prova causa. R² nunca cai quando se acrescenta variável; o ajustado pode cair.`, [
  ['A reta ajustada é Nota = 4,0 + 0,5 x horas de estudo. Para 6 horas, a nota prevista e o sentido de 0,5 são:', ['7,0; aumento médio por hora.', '7,0; nota de quem não estuda.', '4,5; aumento médio por hora.', '3,0; erro-padrão.', '10,0; correlação.'], '4 + 0,5 x 6 = 7. A nota prevista para zero hora é 4,0.'],
  ['Em regressão simples, r = -0,8. O coeficiente de determinação é:', ['0,64.', '-0,64.', '0,80.', '-0,80.', '0,40.'], 'R² = r². A variável explica 64% da variação, e a relação é negativa.'],
  ['O gráfico de resíduos abre como um funil quando o valor ajustado cresce. Isso indica:', ['variância não constante.', 'normalidade perfeita.', 'ausência de correlação.', 'modelo sem intercepto.', 'multicolinearidade.'], 'É heterocedasticidade. Pode-se transformar Y ou usar erros-padrão robustos.'],
  ['Cidades com mais sorvetes vendidos têm mais afogamentos. A explicação mais razoável é:', ['o calor influi nas duas variáveis.', 'o sorvete causa afogamento.', 'o afogamento aumenta a venda.', 'o coeficiente foi calculado errado.', 'a correlação é sempre causa.'], 'O calor é variável de confusão. Correlação não prova causa.'],
  ['Para incluir em um modelo com intercepto a variável “rede”, com 4 categorias, usam-se:', ['3 variáveis indicadoras.', '4 variáveis indicadoras.', '1 variável com valores de 1 a 4.', '5 variáveis indicadoras.', 'nenhuma, pois não é numérica.'], 'A categoria que fica fora é a referência. Com 4 e intercepto, haveria colinearidade perfeita.']
]);
assunto('et8', 'ce', 'Modelos lineares generalizados e logística', 'mlg', 'o_pau o_hos', `
# MLG (Nelder e Wedderburn, 1972): três partes
- Componente ALEATÓRIO: distribuição de Y na FAMÍLIA EXPONENCIAL.
- SISTEMÁTICO: preditor linear η = Xβ.
- FUNÇÃO DE LIGAÇÃO: g(μ) = η.
# LIGAÇÃO CANÔNICA
NORMAL: identidade. BINOMIAL: LOGITO. POISSON: LOGARITMO. GAMA: inversa.
Estimação por MÁXIMA VEROSSIMILHANÇA, com mínimos quadrados REPONDERADOS. Ajuste: DEVIANCE, AIC.
# REGRESSÃO LOGÍSTICA
Y é SIM ou NÃO: aprovado, evadido.
- CHANCE (odds) = p / (1 - p). LOGITO = ln(chance) = β0 + β1 X.
- p = 1 / (1 + e^-(β0 + β1X)). Sempre entre 0 e 1.
- e^β1 = RAZÃO DE CHANCES (odds ratio): quantas vezes a CHANCE muda por unidade de X. Maior que 1: aumenta; menor: reduz; 1: sem efeito.
- Razão de chances NÃO é razão de probabilidades.
# EXEMPLO
p = 0,8: chance 4. OR = 2 e chance inicial 0,25 (p = 0,20): nova chance 0,5, p = 0,333.
# TESTES
WALD (coeficiente), RAZÃO DE VEROSSIMILHANÇAS (modelos encaixados), HOSMER-LEMESHOW (ajuste: p alto é bom). Pseudo-R².
# CLASSIFICAÇÃO
- MATRIZ DE CONFUSÃO. ACURÁCIA = acertos / total. SENSIBILIDADE = VP / (VP + FN). ESPECIFICIDADE = VN / (VN + FP). PRECISÃO = VP / (VP + FP).
- CURVA ROC e AUC: 0,5 é sorteio; 1 é perfeito.
- Com evento RARO, acurácia engana.
# POISSON
CONTAGEM: número de faltas. Variância maior que a média: SUPERDISPERSÃO; usar BINOMIAL NEGATIVA. OFFSET: tamanho da exposição.
# OUTROS
Multinomial (categorias), ORDINAL (níveis de proficiência), probito.
> Logística modela o log da chance. Para ler, eleve: e elevado a beta.`, [
  ['Em uma regressão logística para evasão, o coeficiente de “trabalha” é 0,693. Como e^0,693 = 2, quem trabalha tem:', ['o dobro da chance de evadir.', 'o dobro da probabilidade de evadir, sempre.', '69,3% de probabilidade de evadir.', 'metade da chance de evadir.', '2% de chance de evadir.'], 'A leitura é sobre a chance, p/(1 - p), com as outras variáveis fixas.'],
  ['Se a probabilidade de aprovação é 0,8, a chance (odds) é:', ['4.', '0,8.', '0,25.', '1,25.', '8.'], '0,8 ÷ 0,2 = 4. São quatro aprovados para cada reprovado.'],
  ['Para modelar o número de faltas por aluno, com variância muito maior que a média, é mais adequado o modelo:', ['binomial negativa.', 'logístico.', 'normal com ligação identidade.', 'de Poisson sem ajuste.', 'de regressão linear simples.'], 'A Poisson supõe média igual à variância. Há superdispersão.'],
  ['Um modelo teve 40 verdadeiros positivos, 10 falsos negativos, 30 falsos positivos e 120 verdadeiros negativos. A sensibilidade é:', ['80%.', '57%.', '75%.', '20%.', '90%.'], '40 ÷ (40 + 10) = 80%. 120 ÷ 150 = 80% é a especificidade, e 57% é a precisão.'],
  ['A função de ligação canônica do modelo binomial é:', ['o logito.', 'a identidade.', 'o logaritmo.', 'a inversa.', 'a raiz quadrada.'], 'Logaritmo é da Poisson; identidade, da normal; inversa, da gama.']
]);
assunto('et9', 'ce', 'Séries temporais', '', 'o_mor', `
# COMPONENTES
TENDÊNCIA (longo prazo), SAZONALIDADE (período fixo: matrícula no início do ano), CICLO (sem período fixo), ALEATÓRIA.
- ADITIVO: Y = T + S + E: amplitude constante. MULTIPLICATIVO: T x S x E: amplitude cresce. LOG transforma um no outro.
# SUAVIZAR
- MÉDIA MÓVEL.
- EXPONENCIAL SIMPLES: previsão = α x último + (1 - α) x previsão anterior. Sem tendência. α perto de 1: segue o recente.
- HOLT: tendência. HOLT-WINTERS: tendência e SAZONALIDADE.
# ESTACIONARIEDADE
Média e variância CONSTANTES; autocovariância só depende da DEFASAGEM. RUÍDO BRANCO. Teste DICKEY-FULLER (H0: RAIZ UNITÁRIA, não estacionária). DIFERENCIAR tira tendência.
# BOX-JENKINS: ARIMA(p, d, q)
p: AUTORREGRESSIVO; d: DIFERENÇAS; q: MÉDIAS MÓVEIS. SARIMA: parte sazonal.
Etapas: IDENTIFICAÇÃO, ESTIMAÇÃO, DIAGNÓSTICO, previsão.
# IDENTIFICAR
- AR(p): FAC cai aos poucos; FACP CORTA em p.
- MA(q): FAC CORTA em q; FACP cai aos poucos.
- ARMA: as duas caem aos poucos.
AR(1) é estacionário se |φ| < 1. MA é sempre estacionário; INVERTÍVEL se |θ| < 1.
# PASSEIO ALEATÓRIO
Yt = Yt-1 + erro. ARIMA(0,1,0). Melhor previsão: último valor.
# DIAGNÓSTICO
Resíduo = ruído branco. LJUNG-BOX: p alto é bom.
# ERROS DE PREVISÃO
MAE, RMSE (pune erro grande), MAPE (%). Testar FORA da amostra, no final da série, sem embaralhar.
# EXEMPLO
α = 0,3; real 120; previsão 100: próxima = 36 + 70 = 106.
> Quem corta diz a ordem: FACP para AR, FAC para MA.`, [
  ['A FAC de uma série cai aos poucos e a FACP corta depois da defasagem 2. O modelo sugerido é:', ['AR(2).', 'MA(2).', 'ARMA(2, 2).', 'ruído branco.', 'passeio aleatório.'], 'O corte na FACP indica a ordem autorregressiva. Se o corte fosse na FAC, seria MA(2).'],
  ['Com α = 0,3, valor real de 120 e previsão de 100, a próxima previsão por suavização exponencial simples é:', ['106.', '114.', '120.', '110.', '100.'], '0,3 x 120 + 0,7 x 100 = 36 + 70.'],
  ['No modelo ARIMA(1, 1, 2), o valor do meio indica:', ['uma diferença para tornar a série estacionária.', 'um termo autorregressivo.', 'um termo de médias móveis.', 'o período sazonal.', 'o número de previsões.'], 'A ordem é p, d, q: um termo AR, uma diferença e dois termos MA.'],
  ['O número de matrículas sobe todo mês de janeiro. Esse padrão é:', ['sazonalidade.', 'tendência.', 'ciclo sem período fixo.', 'ruído branco.', 'valor atípico.'], 'Repete-se em período fixo, de 12 meses.'],
  ['No teste de Dickey-Fuller, rejeitar H0 indica que a série é:', ['estacionária.', 'não estacionária.', 'sazonal.', 'um passeio aleatório.', 'sem autocorrelação.'], 'A hipótese nula é a presença de raiz unitária.']
]);
assunto('et10', 'ce', 'Planejamento de experimentos', '', 'o_mon', `
# TRÊS PRINCÍPIOS (FISHER)
- REPETIÇÃO: estima o erro.
- CASUALIZAÇÃO (aleatorização): sorteio; equilibra o que não se vê; permite falar em CAUSA.
- CONTROLE LOCAL: BLOCOS parecidos por dentro.
# CONCEITOS
FATOR, NÍVEL, TRATAMENTO, UNIDADE EXPERIMENTAL, RESPOSTA. Grupo CONTROLE, PLACEBO, CEGO. Em estudo OBSERVACIONAL, o pesquisador não define quem recebe.
# DELINEAMENTOS
- INTEIRAMENTE CASUALIZADO (DIC): unidades homogêneas. Graus: tratamento k - 1; erro N - k.
- BLOCOS CASUALIZADOS (DBC): uma fonte de variação. Erro: (k - 1)(b - 1).
- QUADRADO LATINO: DUAS fontes (linha e coluna). n tratamentos, n linhas, n colunas.
- PARCELA SUBDIVIDIDA. CONGLOMERADO: sorteia ESCOLA, não aluno.
# ANOVA
F = QM tratamento / QM erro. QM = SQ / graus. H0: todas as médias IGUAIS.
Suposições: normal, mesma variância, independência.
Rejeitou: TESTE POSTERIOR. TUKEY (todos os pares), DUNNETT (contra o controle), SCHEFFÉ (contrastes), BONFERRONI (divide α).
# FATORIAL
Todos os níveis combinados. 2³ = 8 tratamentos.
- EFEITO PRINCIPAL e INTERAÇÃO: o efeito de um fator DEPENDE do outro. Linhas que se CRUZAM no gráfico. Com interação forte, não leia o efeito principal sozinho.
- FRACIONADO: parte das combinações; CONFUNDIMENTO.
# EFEITO FIXO e ALEATÓRIO
Fixo: níveis escolhidos. Aleatório: sorteados de uma população.
# QUASE-EXPERIMENTO
Sem sorteio: DIFERENÇA EM DIFERENÇAS, regressão DESCONTÍNUA, PAREAMENTO. Ameaças: seleção, maturação, ABANDONO.
# EXEMPLO
4 métodos, 5 turmas cada: graus 3 e 16.
> Bloco controla o que você conhece. Sorteio cuida do que você não conhece.`, [
  ['Quatro métodos de ensino são testados, cada um em 5 turmas, em delineamento inteiramente casualizado. Os graus de liberdade do erro são:', ['16.', '19.', '3.', '12.', '20.'], 'N - k = 20 - 4. Do tratamento são 3 e do total, 19.'],
  ['A SQ de tratamentos é 60, com 3 graus, e a SQ do erro é 80, com 16 graus. O valor de F é:', ['4.', '0,75.', '20.', '5.', '1,33.'], 'QM: 60/3 = 20 e 80/16 = 5. F = 20 ÷ 5.'],
  ['O método A é melhor de manhã, e o B, à noite. Esse resultado mostra:', ['interação entre método e turno.', 'apenas efeito principal do método.', 'erro de casualização.', 'ausência de efeito.', 'quadrado latino.'], 'O efeito do método depende do turno. Comparar só as médias gerais esconderia isso.'],
  ['O sorteio dos alunos entre grupo de tratamento e controle serve para:', ['equilibrar, em média, características não observadas.', 'garantir grupos idênticos em tudo.', 'aumentar a nota do grupo tratado.', 'dispensar o grupo controle.', 'eliminar a necessidade de amostra grande.'], 'É o que permite atribuir a diferença ao tratamento.'],
  ['Para comparar cada tratamento novo apenas com o controle, usa-se o teste de:', ['Dunnett.', 'Tukey.', 'Levene.', 'Shapiro-Wilk.', 'Durbin-Watson.'], 'O de Tukey compara todos os pares. Os outros verificam suposições.']
]);
assunto('et11', 'ce', 'Amostragem', 'estprob', 'o_bol', `
# POR QUE AMOSTRAR
Mais barato e rápido. CENSO: todos. ERRO AMOSTRAL: vem do sorteio; cai com n. ERRO NÃO AMOSTRAL: cadastro ruim, pergunta torta, NÃO RESPOSTA; aumentar n não resolve.
# PROBABILÍSTICA: chance conhecida e maior que zero
- ALEATÓRIA SIMPLES (AAS): todos com a mesma chance.
- SISTEMÁTICA: sorteia o início e pula k = N/n. Risco: PERIODICIDADE na lista.
- ESTRATIFICADA: divide em ESTRATOS HOMOGÊNEOS por dentro e sorteia em TODOS. Ganha precisão.
 - Alocação UNIFORME, PROPORCIONAL, ÓTIMA (NEYMAN): mais em estrato grande e VARIÁVEL.
- CONGLOMERADOS: sorteia GRUPOS (escolas), HETEROGÊNEOS por dentro. Barato; em geral perde precisão.
- VÁRIOS ESTÁGIOS: escola, turma, aluno.
# NÃO PROBABILÍSTICA
CONVENIÊNCIA, COTAS, JULGAMENTO, BOLA DE NEVE. Não permite calcular margem de erro.
# EFEITO DE PLANO (deff)
Variância do plano / variância da AAS. Conglomerado: 1 + (m - 1) x ρ. Tamanho efetivo = n / deff.
# PESO AMOSTRAL
Inverso da probabilidade de seleção. Aluno com chance 1/50 representa 50. Ajuste por não resposta e PÓS-ESTRATIFICAÇÃO.
Probabilidade PROPORCIONAL AO TAMANHO (PPT).
# ESTIMADOR
HORVITZ-THOMPSON. Estimador RAZÃO e regressão: usam variável auxiliar.
# TAMANHO
n0 = z² p(1 - p)/E². População finita: n = n0 / (1 + n0/N).
Ex.: n0 = 400, N = 1.600: n = 320.
# REAMOSTRAGEM
BOOTSTRAP (com reposição), jackknife.
> Estrato: igual por dentro, sorteia em todos. Conglomerado: misturado por dentro, sorteia alguns.`, [
  ['O Estado é dividido em capital e interior, e sorteiam-se alunos nos dois. A amostragem é:', ['estratificada.', 'por conglomerados.', 'sistemática.', 'por conveniência.', 'por cotas.'], 'Há sorteio em todos os grupos. Por conglomerados, só alguns grupos entrariam.'],
  ['Sorteiam-se 30 escolas e pesquisam-se todos os alunos delas. A amostragem é:', ['por conglomerados.', 'estratificada.', 'aleatória simples de alunos.', 'bola de neve.', 'por julgamento.'], 'A unidade sorteada é a escola. Reduz custo, mas alunos da mesma escola são parecidos.'],
  ['Em amostra por conglomerados com 21 alunos por escola e correlação intraclasse de 0,10, o efeito de plano é:', ['3,0.', '2,1.', '0,1.', '21,0.', '1,1.'], '1 + (21 - 1) x 0,10 = 3. Uma amostra de 900 vale como 300 em AAS.'],
  ['Para n0 = 400 e população de 1.600, o tamanho corrigido da amostra é:', ['320.', '400.', '500.', '100.', '1.200.'], '400 ÷ (1 + 400/1.600) = 400 ÷ 1,25.'],
  ['Uma enquete em rede social recebeu 50 mil respostas espontâneas. Sobre a margem de erro:', ['não pode ser calculada, pois não houve sorteio.', 'é muito pequena, pois a amostra é grande.', 'é de 2 pontos, sempre.', 'é zero.', 'depende só do número de perguntas.'], 'Quem responde se escolheu. O viés de seleção não some com mais respostas.']
]);
assunto('et12', 'ce', 'Inferência bayesiana', '', 'o_cas', `
# IDEIA
O parâmetro é tratado como ALEATÓRIO: a probabilidade mede INCERTEZA. Na inferência clássica (frequentista), o parâmetro é FIXO.
# TEOREMA
POSTERIORI ∝ VEROSSIMILHANÇA x PRIORI.
- PRIORI: o que se sabe antes. VEROSSIMILHANÇA: os dados. POSTERIORI: depois.
A posteriori de hoje é a priori de amanhã.
# TIPOS DE PRIORI
INFORMATIVA, VAGA (não informativa), de JEFFREYS, IMPRÓPRIA (não integra 1), CONJUGADA.
# CONJUGADAS: posteriori da mesma família
- BINOMIAL + BETA(a, b): BETA(a + sucessos, b + fracassos). Média: (a + x)/(a + b + n).
- POISSON + GAMA(a, b): GAMA(a + Σx, b + n).
- NORMAL (variância conhecida) + NORMAL: normal; média PONDERADA pelas PRECISÕES (1/variância).
BETA(1, 1) = uniforme.
# ESTIMADOR DE BAYES
Depende da PERDA: QUADRÁTICA: MÉDIA; ABSOLUTA: MEDIANA; ZERO-UM: MODA.
# INTERVALO DE CREDIBILIDADE
95% de PROBABILIDADE de o parâmetro estar ali, dados os dados e a priori. HPD: o mais curto. Não confundir com intervalo de CONFIANÇA.
# TESTE
FATOR DE BAYES: razão das verossimilhanças marginais.
# COMPUTAÇÃO: MCMC
GIBBS, METROPOLIS-HASTINGS. BURN-IN (descarta o início), CONVERGÊNCIA (R-chapéu perto de 1), autocorrelação. Programas: Stan, JAGS.
# AMOSTRA GRANDE
Os dados dominam a priori.
# MODELO HIERÁRQUICO
Escolas “emprestam” informação: ENCOLHIMENTO para a média geral. Bom para escola pequena.
# EXEMPLO
Priori Beta(2, 2); 8 acertos em 10: Beta(10, 4); média 10/14 = 0,714.
> Credibilidade fala do parâmetro. Confiança fala do método.`, [
  ['Com priori Beta(2, 2) e 8 acertos em 10 tentativas, a posteriori é:', ['Beta(10, 4).', 'Beta(8, 2).', 'Beta(10, 10).', 'Beta(2, 12).', 'Gama(10, 4).'], 'Somam-se 8 sucessos ao primeiro parâmetro e 2 fracassos ao segundo.'],
  ['Com perda quadrática, o estimador de Bayes é:', ['a média da posteriori.', 'a moda da posteriori.', 'a mediana da posteriori.', 'a média da priori.', 'o máximo da verossimilhança.'], 'Perda absoluta leva à mediana, e a zero-um, à moda.'],
  ['“Há 95% de probabilidade de a proporção estar entre 0,40 e 0,52, dados os dados e a priori.” A frase interpreta um intervalo:', ['de credibilidade.', 'de confiança.', 'de predição clássico.', 'interquartil.', 'de tolerância.'], 'Só na visão bayesiana o parâmetro tem distribuição de probabilidade.'],
  ['Quando o tamanho da amostra cresce muito, a influência da priori na posteriori, em geral:', ['diminui.', 'aumenta.', 'fica igual.', 'passa a ser total.', 'inverte o resultado.'], 'A verossimilhança passa a dominar, desde que a priori não exclua valores.'],
  ['Os algoritmos de Gibbs e de Metropolis-Hastings servem para:', ['gerar amostras da distribuição a posteriori.', 'calcular a média amostral.', 'sortear alunos para a pesquisa.', 'testar normalidade dos resíduos.', 'desenhar cartas de controle.'], 'São métodos de Monte Carlo via cadeias de Markov.']
]);
assunto('et13', 'ce', 'Controle estatístico de processos', '', 'o_cep', `
# DUAS CAUSAS (SHEWHART)
- COMUM: natural, muitas e pequenas. Processo SOB CONTROLE.
- ESPECIAL: fora do normal; achar e tirar.
# CARTA DE CONTROLE
Linha central e limites a 3 DESVIOS: LSC e LIC. Ponto fora ou padrão estranho (7 ou 8 seguidos do mesmo lado, tendência): investigar.
Limite de CONTROLE vem do PROCESSO. Limite de ESPECIFICAÇÃO vem da EXIGÊNCIA. São coisas diferentes.
# VARIÁVEIS (medida)
- X-barra e R (amplitude; amostra até 10); X-barra e S. Individual e amplitude móvel.
- LSC = média das médias + A2 x R médio.
# ATRIBUTOS (contagem)
- p: PROPORÇÃO de defeituosos; amostra pode variar. np: NÚMERO de defeituosos; amostra fixa.
- c: número de DEFEITOS por unidade; u: defeitos por unidade, tamanho variável.
- p: limites p ± 3 √(p(1 - p)/n). c: c ± 3√c.
# PEQUENAS MUDANÇAS
CUSUM e EWMA: mais sensíveis.
# ERROS
Tipo I: alarme falso (0,27% por ponto). Tipo II: não ver a mudança. CMS (ARL): 370 em controle.
# CAPACIDADE
- Cp = (LSE - LIE) / 6σ. Cpk = MENOR entre (LSE - μ)/3σ e (μ - LIE)/3σ.
- Cp não vê centro; Cpk vê. Cpk ≤ Cp. Referência: 1,33.
- Só vale com processo estável.
# INSPEÇÃO POR AMOSTRAGEM
Aceita o lote com até c defeitos. NQA. Curva CO. Risco do PRODUTOR (α) e do CONSUMIDOR (β).
# FERRAMENTAS
PARETO, ISHIKAWA (causa e efeito), histograma, dispersão, folha de verificação, fluxograma, carta. PDCA. SEIS SIGMA: DMAIC.
# EXEMPLO
LSE 110, LIE 90, μ 102, σ 2: Cp = 20/12 = 1,67; Cpk = 8/6 = 1,33.
> Estar sob controle não é estar dentro da especificação.`, [
  ['LSE = 110, LIE = 90, média 102 e desvio 2. O índice Cpk é de cerca de:', ['1,33.', '1,67.', '2,00.', '0,83.', '3,33.'], 'O lado mais apertado: (110 - 102) ÷ 6 = 1,33. O Cp, que ignora o centro, seria 1,67.'],
  ['Para acompanhar a proporção de provas com erro de digitação em lotes de tamanhos diferentes, usa-se a carta:', ['p.', 'np.', 'c.', 'X-barra.', 'R.'], 'A np exige amostra de tamanho fixo. A c conta defeitos por unidade.'],
  ['Um processo está sob controle, mas produz itens fora da especificação. Isso significa que ele:', ['é estável, mas não é capaz.', 'é capaz, mas não é estável.', 'tem causa especial a cada ponto.', 'tem limites de controle errados, sempre.', 'não pode ser medido.'], 'Estabilidade e capacidade são diferentes. É preciso reduzir a variação ou mudar a média.'],
  ['Uma carta c tem média de 9 defeitos. O limite superior de controle é:', ['18.', '12.', '27.', '36.', '9.'], '9 + 3 x √9 = 9 + 9. O inferior é zero.'],
  ['A ferramenta que ordena as causas da maior para a menor, para decidir por onde começar, é:', ['o diagrama de Pareto.', 'o diagrama de Ishikawa.', 'o histograma.', 'o fluxograma.', 'a carta CUSUM.'], 'O de Ishikawa organiza causas possíveis por grupo, sem ordenar por frequência.']
]);
assunto('et14', 'ce', 'Indicadores educacionais e Ideb', 'ideb censo23', 'o_ide o_cen', `
# CENSO ESCOLAR (Inep)
Anual, DECLARATÓRIO, obrigatório para escola pública e privada. Duas etapas: MATRÍCULA INICIAL (data de referência: última QUARTA-FEIRA de MAIO) e SITUAÇÃO DO ALUNO. Base do FUNDEB, merenda e transporte. Coleta: EDUCACENSO.
# ACESSO
- Taxa de matrícula BRUTA: matrículas na etapa / população da IDADE CERTA. Pode passar de 100%.
- LÍQUIDA: só alunos na idade certa / mesma população. Até 100%.
- TAXA DE ATENDIMENTO ou escolarização: pessoas da faixa na escola, em QUALQUER etapa.
# RENDIMENTO (no ano): somam 100%
APROVAÇÃO, REPROVAÇÃO e ABANDONO. Abandono: parou durante o ano.
# TRANSIÇÃO ou fluxo (de um ano para outro)
PROMOÇÃO, REPETÊNCIA, EVASÃO (não se matriculou no ano seguinte), migração para EJA.
ABANDONO não é EVASÃO.
# DISTORÇÃO IDADE-SÉRIE
Atraso de DOIS ANOS ou mais / matrícula na série.
# OUTROS
Média de alunos por turma, INSE (nível socioeconômico), ICG (complexidade de gestão), ADEQUAÇÃO da formação docente (grupos 1 a 5), esforço docente, regularidade.
# IDEB (2007)
IDEB = N x P. De 0 a 10. A cada DOIS anos.
- N: nota média do SAEB, português e matemática, em escala de 0 a 10.
- P: RENDIMENTO: média harmônica das taxas de aprovação da etapa. Reprovar baixa P.
- Ex.: N = 6,0; P = 0,90: Ideb 5,4.
Crítica: não mostra DESIGUALDADE. Só português e matemática.
# ANÁLISE
Comparar escolas de contexto parecido. VALOR AGREGADO. Cuidado com escola pequena: muito sobe e desce. RANKING engana.
# LGPD
Dado de aluno: proteger e divulgar AGREGADO.
> Abandono é no ano. Evasão é de um ano para o outro.`, [
  ['Uma escola tem nota padronizada 6,0 no Saeb e indicador de rendimento 0,90. Seu Ideb é:', ['5,4.', '6,9.', '6,7.', '6,0.', '5,1.'], 'Ideb = nota x rendimento = 6,0 x 0,90 = 5,4.'],
  ['Um aluno concluiu o 1º ano, mas não se matriculou em nenhuma escola no ano seguinte. Para o Inep, é caso de:', ['evasão.', 'abandono.', 'reprovação.', 'distorção idade-série.', 'repetência.'], 'O abandono é deixar a escola durante o ano letivo. A evasão aparece na transição.'],
  ['A taxa bruta de matrícula de uma etapa passou de 100%. Isso é:', ['possível, pois inclui alunos fora da idade certa.', 'impossível, e o dado está errado.', 'prova de que todos estão na idade certa.', 'sinal de falta de vagas.', 'igual à taxa líquida.'], 'O numerador conta todas as idades. A líquida não pode passar de 100%.'],
  ['Em 200 alunos do 6º ano, 30 têm dois anos ou mais de atraso. A taxa de distorção idade-série é:', ['15%.', '30%.', '6,7%.', '85%.', '17,6%.'], '30 ÷ 200 = 0,15. Dividir por 170 é o erro comum.'],
  ['Se uma escola aumenta a nota do Saeb, mas reprova muito mais, o Ideb:', ['pode cair, pois o rendimento também conta.', 'sobe sempre.', 'não muda.', 'passa a ser calculado só pela nota.', 'deixa de ser divulgado.'], 'O índice multiplica desempenho e fluxo. Desse modo, um não compensa todo o outro.']
]);
assunto('et15', 'ce', 'TRI, Saeb, Sadeam e ferramentas', 'tri censo23', 'o_and', `
# TEORIA CLÁSSICA (TCT)
Foco no TOTAL de acertos. DIFICULDADE: % de acertos. DISCRIMINAÇÃO: correlação ponto-bisserial. CONFIABILIDADE: ALFA DE CRONBACH.
Limite: depende da prova e do grupo.
# TEORIA DA RESPOSTA AO ITEM (TRI)
Foco no ITEM. Probabilidade de acerto depende da PROFICIÊNCIA θ. MODELO LOGÍSTICO:
- 1 parâmetro (RASCH): dificuldade.
- 2: + discriminação.
- 3: + acerto ao acaso. Usado no SAEB e no Enem.
P(θ) = c + (1 - c) / (1 + e^(-Da(θ - b))).
- a: DISCRIMINAÇÃO, inclinação. b: DIFICULDADE, na escala de θ. c: ACERTO CASUAL.
- Em θ = b: P = (1 + c)/2. Com c = 0,2: 0,6.
Suposições: UNIDIMENSIONAL e INDEPENDÊNCIA LOCAL.
- INVARIÂNCIA e ITENS COMUNS: comparar anos e séries. Mesmo número de acertos pode dar nota diferente: vale a COERÊNCIA.
- DIF: item que favorece um grupo de mesma proficiência.
# SAEB
Escala de 0 a 500. 5º e 9º anos e ensino médio: português (leitura) e matemática. BLOCOS INCOMPLETOS BALANCEADOS: cada aluno faz parte dos itens. Níveis e INTERPRETAÇÃO pedagógica da escala.
# SADEAM
Avaliação própria da SEDUC AMAZONAS, desde 2008. Português e matemática, na mesma lógica de escala.
# AGREGAR
Peso, erro-padrão por replicação. Modelo MULTINÍVEL.
# R
DATA FRAME, lm(), glm(), t.test(), aov(), ggplot2, dplyr. mean(x, na.rm = TRUE). Pacotes: mirt, survey, forecast.
# PYTHON
PANDAS (tabela), NUMPY, SCIPY, STATSMODELS (inferência), SCIKIT-LEARN (aprendizado), MATPLOTLIB. df.groupby('rede')['nota'].mean().
# BOA PRÁTICA
REPRODUTÍVEL: código, semente, versão. Dado FALTANTE: entender antes de apagar.
> a inclina, b desloca, c levanta o piso.`, [
  ['No modelo logístico de três parâmetros, o parâmetro c representa:', ['a probabilidade de acerto casual.', 'a dificuldade do item.', 'a discriminação do item.', 'a proficiência do aluno.', 'o número de itens.'], 'É o piso da curva: a chance de quem tem proficiência muito baixa.'],
  ['Um item tem c = 0,20. Para um aluno com proficiência igual à dificuldade do item, a probabilidade de acerto é:', ['0,60.', '0,50.', '0,20.', '0,80.', '0,40.'], '(1 + c) ÷ 2 = 1,2 ÷ 2. Só seria 0,50 com c = 0.'],
  ['Dois alunos acertaram 20 itens, mas tiveram notas diferentes na TRI. Isso acontece porque:', ['contam quais itens foram acertados, não só quantos.', 'houve erro na correção.', 'a TRI usa apenas a redação.', 'a nota depende da idade.', 'os itens têm pesos sorteados.'], 'O padrão de resposta e os parâmetros dos itens entram na estimativa.'],
  ['A vantagem da TRI que permite comparar o Saeb de anos diferentes é:', ['colocar itens e alunos na mesma escala, com itens comuns.', 'usar a mesma prova todos os anos.', 'aplicar a prova só na capital.', 'dispensar o cálculo de erro.', 'somar os acertos de todas as edições.'], 'Itens comuns ligam as provas. Na teoria clássica, o escore depende da prova aplicada.'],
  ['Em Python, para obter a média de notas por rede em um DataFrame df, usa-se:', ['df.groupby(\'rede\')[\'nota\'].mean()', 'df.mean(\'rede\', \'nota\').sort()', 'lm(nota ~ rede, data = df)', 'df.plot(\'rede\')[\'nota\'].sum()', 'mean(df$nota, by = rede)'], 'groupby separa por grupo. lm() e o cifrão são da linguagem R.']
]);
PROVA.aet = { ap: 'estprob regenap mlg tri ideb censo23', mais: '' };
