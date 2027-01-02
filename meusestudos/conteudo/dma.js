// Conhecimentos específicos do Professor de Matemática (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
Object.assign(OBRAS, { m_dan: ['Dante, Luiz Roberto. Matemática: contexto e aplicações, volume único', ''], m_fin: ['Campos, Teixeira e Coutinho. Reflexões sobre a educação financeira', ''], m_ind: ['Ferreira, Mariana Kawall Leal. Madikauku: matemática e povos indígenas no Brasil', ''], m_his: ['Miguel e Miorim. História na educação matemática: propostas e desafios', ''], m_res: ['Onuchic, Allevato e outros. Resolução de problemas: teoria e prática', ''] });
Object.assign(SUP.materiais, { prma: ['Matemática: livro didático público','Secretaria da Educação do Paraná','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/PR/Cadernos%20SEED-PR/Apostila%20SEED%20Matem%c3%83%c2%a1tica.pdf'], amma: ['Proposta curricular do Amazonas: Matemática e Ciências da Natureza','Seduc/AM, Ensino Médio','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_do_Ensino_Medio_Matematica_Ciencias_da_Natureza.pdf'], am69: ['Proposta curricular do Amazonas: 6º ao 9º ano','Seduc/AM, Ensino Fundamental','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_do_Ensino_Fundamental_do_6%c3%82%c2%ba_ao_9%c3%82%c2%ba_Ano.pdf'], tnum: ['Introdução à Teoria dos Números','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/432913/2/Livro%20Introduc%c3%a3o%20a%20Teoria%20dos%20Numeros.pdf'], mabas: ['Matemática Básica I','Instituto Federal do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/206523/2/Matem%c3%a1tica%20B%c3%a1sica%20I-Livro.pdf'] });
Object.assign(SUP.pdfs, { prma: [240,'aqui','livro público: reprodução autorizada com a fonte'], amma: [204,'fora','documento público do Estado'], am69: [224,'fora','documento público do Estado'], tnum: [70,'fora','Creative Commons, pelo eduCAPES'], mabas: [164,'aqui','Creative Commons BY-SA 3.0'] });
assunto('ma1', 'ce', 'Conjuntos numéricos, divisibilidade e proporcionalidade', 'mabas tnum prma natur multi', 'm_dan', `
# Conjuntos numéricos
- Naturais (N): 0, 1, 2, 3…
- Inteiros (Z): incluem os negativos.
- Racionais (Q): podem ser escritos como fração de inteiros. Entram as dízimas PERIÓDICAS.
- Irracionais: decimal infinito e não periódico, como √2 e π.
- Reais (R): racionais e irracionais juntos.
# Operações que enganam
- Irracional vezes irracional pode dar racional: √2 · √8 = √16 = 4.
- Racional mais irracional é sempre irracional.
# Dízima em fração
0,777… = 7/9. Já 0,2777… = (27 − 2)/90 = 25/90 = 5/18.
# Divisibilidade
- Número de divisores: some 1 a cada expoente da fatoração e multiplique. 72 = 2³ · 3² tem 4 · 3 = 12 divisores positivos.
- MDC · MMC = produto dos dois números.
# Princípio multiplicativo
Etapas independentes se multiplicam: 4 blusas e 3 calças dão 12 combinações.
# Proporcionalidade
- Direta: y/x é constante. Dobrou um, dobrou o outro.
- Inversa: x · y é constante. Dobrou um, o outro cai à metade.
> “Crescem juntas” não basta para ser proporcional. Teste a razão: a idade e a altura crescem, mas não são proporcionais.`, [
  ['Sobre os conjuntos numéricos, é correto afirmar que:', ['o produto de dois números irracionais pode ser racional.', 'a soma de dois números irracionais é sempre irracional.', 'toda dízima periódica é um número irracional.', 'todo número real é também racional.', 'a raiz quadrada de um número natural é sempre irracional.'], '√2 · √8 = 4 mostra que o produto pode ser racional. Já √2 + (−√2) = 0 mostra que a soma de irracionais nem sempre é irracional, e √9 = 3 é raiz de natural e é racional.'],
  ['A fração irredutível que gera a dízima 0,4666… é:', ['7/15', '46/99', '23/50', '14/33', '42/99'], 'O período é 6 e há um algarismo antes dele: (46 − 4)/90 = 42/90 = 7/15.'],
  ['A quantidade de divisores positivos de 360 é:', ['24', '12', '18', '20', '36'], '360 = 2³ · 3² · 5¹. Somando 1 a cada expoente: 4 · 3 · 2 = 24.'],
  ['Um barco regional tem diesel para 12 dias, com 20 viajantes consumindo o gerador na mesma medida. Se embarcarem 30 viajantes, nas mesmas condições, o diesel durará:', ['8 dias.', '18 dias.', '10 dias.', '9 dias.', '6 dias.'], 'As grandezas são inversamente proporcionais: 20 · 12 = 30 · x, e x = 8. Mais pessoas, menos dias.'],
  ['Um corante é vendido em caixas de 18 frascos e um solvente, em caixas de 24. Para comprar a mesma quantidade de frascos dos dois, a escola precisa levar, no mínimo:', ['4 caixas de corante e 3 de solvente.', '3 caixas de corante e 4 de solvente.', '6 caixas de cada produto.', '2 caixas de corante e 2 de solvente.', '12 caixas de corante e 9 de solvente.'], 'O MMC de 18 e 24 é 72. São 72 ÷ 18 = 4 caixas de corante e 72 ÷ 24 = 3 de solvente.'],
]);
assunto('ma2', 'ce', 'Equações e funções do 1º e do 2º graus', 'mabas prma matufv', 'm_dan', `
# Função do 1º grau: f(x) = ax + b
- a é a taxa de variação. Se a > 0, cresce; se a < 0, decresce.
- b é onde a reta corta o eixo y.
- a = (y₂ − y₁) / (x₂ − x₁).
Se b = 0, a função é LINEAR, e só nesse caso y e x são proporcionais.
# Equação do 2º grau: ax² + bx + c = 0
- Δ = b² − 4ac. Positivo: duas raízes reais. Zero: uma raiz dupla. Negativo: nenhuma real.
- Soma das raízes: −b/a. Produto: c/a.
# Função quadrática
- Gráfico: parábola. a > 0, boca para cima e valor MÍNIMO. a < 0, boca para baixo e valor MÁXIMO.
- Vértice: x = −b/2a e y = −Δ/4a.
- c é onde corta o eixo y.
# Problema de máximo
Receita = preço · quantidade costuma virar parábola. O ponto de maior receita é o x do vértice.
# Erro comum do aluno
Dividir os dois lados de x² = 5x por x e perder a raiz zero. O certo é x(x − 5) = 0.
> Pediu QUANDO ou QUANTO VENDER: é o x do vértice. Pediu o maior VALOR: é o y.`, [
  ['Uma lancha cobra R$ 15,00 fixos e R$ 2,50 por quilômetro. O passageiro que pagou R$ 65,00 percorreu:', ['20 km.', '26 km.', '32 km.', '24 km.', '18 km.'], '15 + 2,5x = 65, então 2,5x = 50 e x = 20.'],
  ['Uma artesã vende x colares por R$ (40 − x) cada um. A maior receita possível é de:', ['R$ 400,00', 'R$ 200,00', 'R$ 800,00', 'R$ 1.600,00', 'R$ 40,00'], 'R(x) = 40x − x². O vértice está em x = 20, e R(20) = 20 · 20 = 400. A opção de R$ 200,00 costuma vir de erro de conta.'],
  ['Se as raízes de x² − 7x + k = 0 são números inteiros consecutivos, o valor de k é:', ['12', '10', '6', '7', '14'], 'A soma é 7, e as raízes consecutivas são 3 e 4. O produto delas dá k = 12.'],
  ['Um aluno resolveu x² = 5x dividindo os dois lados por x e concluiu que x = 5. O professor deve mostrar que ele:', ['perdeu a solução x = 0, porque dividiu por um número que pode ser zero.', 'errou a conta, porque a solução correta é x = −5.', 'acertou, porque toda equação do 2º grau tem uma raiz só, e a divisão é o caminho mais rápido para encontrá-la.', 'criou uma raiz falsa, que não satisfaz a equação.', 'deveria ter extraído a raiz quadrada dos dois lados.'], 'Dividir por x só vale se x for diferente de zero. Fatorando, x(x − 5) = 0 dá as raízes 0 e 5.'],
  ['O gráfico de f(x) = −2x² + 8x − 6 tem valor máximo igual a:', ['2', '8', '−6', '4', '6'], 'O x do vértice é −8/(2 · (−2)) = 2. Então f(2) = −8 + 16 − 6 = 2.'],
]);
assunto('ma3', 'ce', 'Funções exponenciais, logarítmicas e trigonométricas', 'mabas prma matufv', 'm_dan', `
# Exponencial: f(x) = a · bˣ
- b > 1: cresce. 0 < b < 1: decresce.
- O crescimento multiplica, e não soma. É o modelo de bactérias, juros compostos e decaimento.
# Logaritmo
log_b a = x quer dizer bˣ = a. É a função INVERSA da exponencial.
- log (a · b) = log a + log b
- log (a / b) = log a − log b
- log aⁿ = n · log a
Condição: o logaritmando é positivo, e a base é positiva e diferente de 1.
# Trigonometria
- sen 30° = 1/2, sen 45° = √2/2, sen 60° = √3/2. O cosseno repete na ordem contrária.
- sen² x + cos² x = 1. tg x = sen x / cos x.
- π radianos = 180°.
# Funções seno e cosseno
Em f(x) = A + B · sen(Cx):
- Imagem: de A − |B| até A + |B|.
- Período: 2π/|C|.
Servem para fenômenos que se repetem, como marés e a cheia anual do rio.
# Leis nos triângulos
- Senos: a/sen A = b/sen B.
- Cossenos: a² = b² + c² − 2bc · cos A.
> log (a + b) NÃO é log a + log b. É o erro mais cobrado.`, [
  ['Uma cultura começa com 500 bactérias e dobra a cada 3 horas. Após 12 horas, o número de bactérias será:', ['8.000', '4.000', '2.000', '6.000', '16.000'], 'Em 12 horas há 4 dobras: 500 · 2⁴ = 500 · 16 = 8.000.'],
  ['Sabendo que log 2 = 0,30 e log 3 = 0,48, o valor de log 12 é:', ['1,08', '0,78', '1,44', '0,96', '1,26'], '12 = 2² · 3. Então log 12 = 2 · 0,30 + 0,48 = 1,08.'],
  ['O nível de um rio é dado por h(t) = 20 + 6 · sen(πt/6), em metros, com t em meses. O nível máximo e o período são:', ['26 m e 12 meses.', '26 m e 6 meses.', '20 m e 12 meses.', '14 m e 12 meses.', '32 m e 6 meses.'], 'O seno vai de −1 a 1, e o máximo é 20 + 6 = 26. O período é 2π ÷ (π/6) = 12.'],
  ['O conjunto solução de log₂ (x − 1) + log₂ (x + 1) = 3, nos reais, é:', ['{3}', '{−3, 3}', '{9}', '{2}', '{−3}'], 'log₂ (x² − 1) = 3 dá x² − 1 = 8 e x = ±3. Com x = −3 o logaritmando fica negativo, e essa raiz é descartada.'],
  ['Do alto de um barranco de 30 m, um barco é visto sob ângulo de depressão de 30°. A distância horizontal do barco à base do barranco é:', ['30√3 m', '10√3 m', '60 m', '15 m', '30√2 m'], 'tg 30° = 30/d. Como tg 30° = √3/3, d = 30 · 3/√3 = 30√3.'],
]);
assunto('ma4', 'ce', 'Progressões, polinômios e números complexos', 'prma matufv', 'm_dan', `
# Progressão aritmética (PA)
Soma-se sempre a mesma razão r.
- Termo geral: aₙ = a₁ + (n − 1) · r
- Soma: Sₙ = (a₁ + aₙ) · n / 2
# Progressão geométrica (PG)
Multiplica-se sempre pela mesma razão q.
- Termo geral: aₙ = a₁ · qⁿ⁻¹
- Soma: Sₙ = a₁ · (qⁿ − 1)/(q − 1)
- Soma infinita, se |q| < 1: S = a₁/(1 − q)
# Ligação com funções
PA é função do 1º grau nos naturais. PG é função exponencial nos naturais.
# Polinômios
- Teorema do resto: o resto de P(x) por (x − a) é P(a).
- Teorema de D’Alembert: se P(a) = 0, P é divisível por (x − a).
- Um polinômio de grau n tem n raízes complexas, contando as repetidas.
- Com coeficientes reais, as raízes complexas vêm em pares conjugados.
# Números complexos
- z = a + bi, com i² = −1. Módulo: √(a² + b²).
- Potências de i repetem de 4 em 4: i, −1, −i, 1.
- Conjugado: a − bi. O produto z · conjugado de z é real.
> Para iⁿ, divida n por 4 e use o resto. O resto 0 vale 1.`, [
  ['Uma turma plantou 5 mudas no primeiro dia e, a cada dia, 3 a mais que no anterior. Em 10 dias, plantou:', ['185 mudas.', '170 mudas.', '155 mudas.', '200 mudas.', '320 mudas.'], 'a₁₀ = 5 + 9 · 3 = 32. A soma é (5 + 32) · 10/2 = 185.'],
  ['A soma infinita 8 + 4 + 2 + 1 + … é igual a:', ['16', '15', '24', '32', '12'], 'É uma PG de razão 1/2: S = 8/(1 − 1/2) = 16. A soma dos quatro primeiros termos é que dá 15.'],
  ['O valor de m para que P(x) = x³ − 2x² + mx − 6 seja divisível por (x − 3) é:', ['−1', '1', '3', '−3', '5'], 'P(3) = 27 − 18 + 3m − 6 = 3 + 3m. Para dar zero, m = −1.'],
  ['O valor de i²⁰²⁷ é:', ['−i', 'i', '1', '−1', '0'], '2027 dividido por 4 deixa resto 3, e i³ = −i.'],
  ['Um polinômio de grau 3, com coeficientes reais, tem raízes 2 e 1 + i. A terceira raiz é:', ['1 − i', '−1 + i', '−2', '−1 − i', '2i'], 'Com coeficientes reais, o conjugado de uma raiz complexa também é raiz.'],
]);
assunto('ma5', 'ce', 'Matrizes, determinantes e sistemas lineares', 'prma matufv', 'm_dan', `
# Matrizes
- Ordem m × n: m linhas e n colunas.
- Soma: só entre matrizes de mesma ordem.
- Produto A · B: o número de colunas de A é igual ao de linhas de B. O resultado tem as linhas de A e as colunas de B.
- Em geral, A · B é diferente de B · A.
# Determinantes
- Ordem 2: ad − bc.
- Ordem 3: regra de Sarrus.
- det (A · B) = det A · det B.
- det (kA) = kⁿ · det A, em que n é a ordem.
- Duas linhas iguais ou proporcionais: determinante zero.
- Existe inversa somente se o determinante for diferente de zero.
# Sistemas lineares
- Possível e determinado (SPD): uma solução.
- Possível e indeterminado (SPI): infinitas.
- Impossível (SI): nenhuma.
Com duas equações, são retas que se cruzam, coincidem ou são paralelas.
# Aplicações na informática
- Imagem digital: cada pixel é um número em uma matriz.
- Girar, ampliar e mover figuras: produto de matrizes.
- Criptografia: a matriz inversa decifra a mensagem.
> Determinante zero só diz que o sistema NÃO é determinado. Falta ver se é indeterminado ou impossível.`, [
  ['Se A é uma matriz 3 × 2 e B é uma matriz 2 × 4, o produto A · B:', ['existe e tem ordem 3 × 4.', 'existe e tem ordem 2 × 2.', 'existe e tem ordem 4 × 3.', 'não existe, porque as ordens são diferentes.', 'existe e é igual a B · A.'], 'As 2 colunas de A batem com as 2 linhas de B. O resultado tem 3 linhas e 4 colunas. O produto B · A nem existe.'],
  ['Uma matriz quadrada A, de ordem 3, tem determinante 5. O determinante de 2A é:', ['40', '10', '30', '20', '25'], 'det (2A) = 2³ · 5 = 40. O fator 2 sai de cada uma das três linhas.'],
  ['O sistema 2x + 3y = 7 e 4x + ky = 10 não tem solução quando k é igual a:', ['6', '3', '−6', '4', '12'], 'Com k = 6, o lado esquerdo da segunda é o dobro da primeira, mas 10 não é o dobro de 7. São retas paralelas distintas.'],
  ['Na cantina, 2 sucos e 3 tapiocas custam R$ 31,00; 1 suco e 2 tapiocas custam R$ 19,00. O preço de uma tapioca é:', ['R$ 7,00', 'R$ 5,00', 'R$ 8,00', 'R$ 6,00', 'R$ 9,00'], 'Da segunda, s = 19 − 2t. Na primeira, 38 − 4t + 3t = 31, e t = 7. O suco custa R$ 5,00.'],
  ['Uma foto em tons de cinza é guardada como matriz, e cada elemento vai de 0 (preto) a 255 (branco). Para obter o negativo da foto, cada elemento x deve ser trocado por:', ['255 − x', 'x − 255', '−x', '255 · x', '1/x'], 'O preto (0) vira 255 e o branco (255) vira 0. É um uso direto de operações com matrizes na informática.'],
]);
assunto('ma6', 'ce', 'Geometria plana: semelhança, áreas e circunferência', 'prma area', 'm_dan', `
# Triângulos
- Soma dos ângulos internos: 180°.
- Pitágoras: a² = b² + c², só no triângulo retângulo.
- Relações métricas: h² = m · n e b² = a · m.
# Semelhança
Mesma forma, tamanhos diferentes. Ângulos iguais e lados proporcionais.
- Razão dos lados: k. Razão das ÁREAS: k². Razão dos volumes: k³.
# Teorema de Tales
Paralelas cortadas por transversais formam segmentos proporcionais.
# Áreas
- Triângulo: base · altura / 2. Equilátero: L²√3/4.
- Trapézio: (B + b) · h / 2. Losango: D · d / 2.
- Círculo: πr². Setor: fração do círculo.
# Polígonos
- Soma dos ângulos internos: (n − 2) · 180°.
- Diagonais: n(n − 3)/2.
# Circunferência
- Comprimento: 2πr.
- Ângulo inscrito vale METADE do central que enxerga o mesmo arco.
# Plantas e mapas
Escala 1:200 quer dizer que 1 cm no papel vale 200 cm reais. Para ÁREA, a escala é elevada ao quadrado.
> Dobrou o lado? A área fica 4 vezes maior, e não 2.`, [
  ['Em uma planta na escala 1:50, uma sala retangular mede 12 cm por 16 cm. A área real da sala é:', ['48 m²', '9,6 m²', '96 m²', '24 m²', '192 m²'], 'Os lados reais são 12 · 50 = 600 cm = 6 m e 16 · 50 = 800 cm = 8 m. A área é 48 m².'],
  ['Um poste de 6 m projeta sombra de 4 m. No mesmo instante, uma castanheira projeta sombra de 30 m. A altura da castanheira é:', ['45 m', '20 m', '40 m', '36 m', '60 m'], 'Por semelhança, 6/4 = x/30. Então x = 45.'],
  ['Se todos os lados de um terreno forem aumentados em 20%, mantendo a forma, a área aumentará:', ['44%', '20%', '40%', '24%', '120%'], 'A razão dos lados é 1,2, e a das áreas é 1,2² = 1,44. O aumento é de 44%.'],
  ['O polígono convexo em que a soma dos ângulos internos é 1.080° tem quantas diagonais?', ['20', '8', '14', '27', '40'], '(n − 2) · 180 = 1.080 dá n = 8. As diagonais são 8 · 5/2 = 20.'],
  ['Um ângulo inscrito em uma circunferência mede 35°. O ângulo central que enxerga o mesmo arco mede:', ['70°', '35°', '17,5°', '105°', '145°'], 'O central é o dobro do inscrito correspondente: 2 · 35° = 70°.'],
]);
assunto('ma7', 'ce', 'Geometria espacial e geometria analítica', 'prma area', 'm_dan', `
# Poliedros
Relação de Euler: V + F = A + 2, válida nos convexos.
# Volumes
- Prisma e cilindro: área da base · altura.
- Pirâmide e cone: um TERÇO disso.
- Esfera: 4πr³/3. Área da esfera: 4πr².
- Conversões: 1 m³ = 1.000 L. 1 dm³ = 1 L. 1 cm³ = 1 mL.
# Geometria analítica
- Distância: √[(x₂ − x₁)² + (y₂ − y₁)²].
- Ponto médio: a média das coordenadas.
- Inclinação da reta: m = (y₂ − y₁)/(x₂ − x₁).
# Retas
- Equação reduzida: y = mx + n.
- Paralelas: mesmo m. Perpendiculares: m₁ · m₂ = −1.
# Circunferência
(x − a)² + (y − b)² = r². O centro é (a, b).
Na forma x² + y² + Dx + Ey + F = 0, o centro é (−D/2, −E/2).
# Cônicas, em poucas palavras
- Elipse: SOMA das distâncias aos focos é constante.
- Hipérbole: a DIFERENÇA é constante.
- Parábola: mesma distância ao foco e à diretriz.
> Cone e pirâmide levam o 1/3. Quem esquece marca a alternativa três vezes maior, que sempre está lá.`, [
  ['Uma caixa-d’água cilíndrica tem 2 m de diâmetro e 1,5 m de altura. Usando π = 3,14, a capacidade é de:', ['4.710 L', '18.840 L', '1.570 L', '9.420 L', '471 L'], 'O raio é 1 m. V = 3,14 · 1² · 1,5 = 4,71 m³ = 4.710 L. Usar o diâmetro como raio dá 18.840 L.'],
  ['Um poliedro convexo tem 12 arestas e 6 faces. O número de vértices é:', ['8', '6', '10', '12', '4'], 'V + 6 = 12 + 2, e V = 8. É o caso do cubo.'],
  ['A reta que passa por (1, 2) e é perpendicular a y = 2x + 3 tem coeficiente angular:', ['−1/2', '2', '1/2', '−2', '3'], 'O produto dos coeficientes de retas perpendiculares é −1: m · 2 = −1, e m = −1/2.'],
  ['A circunferência x² + y² − 6x + 4y − 12 = 0 tem centro e raio iguais a:', ['(3, −2) e 5.', '(−3, 2) e 5.', '(6, −4) e 12.', '(3, −2) e 25.', '(3, 2) e √12.'], 'Completando quadrados: (x − 3)² + (y + 2)² = 12 + 9 + 4 = 25. O raio é √25 = 5.'],
  ['Um cone e um cilindro têm a mesma base e a mesma altura. Para encher o cilindro usando o cone como medida, são necessários:', ['3 cones cheios.', '2 cones cheios.', '4 cones cheios.', '6 cones cheios.', '1 cone e meio.'], 'O volume do cone é um terço do volume do cilindro correspondente. A experiência com areia ou água mostra isso à turma.'],
]);
assunto('ma8', 'ce', 'Estatística: gráficos, medidas e interpretação', 'prma media', 'm_dan bnccd', `
# Medidas de centro
- Média: soma dividida pela quantidade. É puxada pelos valores extremos.
- Mediana: o valor do meio, com os dados EM ORDEM. Resiste a extremos.
- Moda: o que mais aparece. Pode não existir ou haver mais de uma.
- Média ponderada: cada valor multiplicado pelo peso.
# Medidas de dispersão
- Amplitude: maior menos menor.
- Variância: média dos quadrados dos desvios.
- Desvio padrão: raiz da variância. Está na mesma unidade dos dados.
Desvio pequeno indica dados regulares, perto da média.
# O que acontece ao mudar os dados
- Somar k a todos: a média sobe k, e o desvio NÃO muda.
- Multiplicar todos por k: média e desvio são multiplicados por |k|.
# Gráficos
- Colunas: comparar categorias.
- Linhas: evolução no tempo.
- Setores: partes de um todo. 1% são 3,6°.
- Histograma: dados agrupados em intervalos, com colunas encostadas.
# Gráfico que engana
Eixo que não começa do zero, escala irregular e figura em 3D aumentam diferenças pequenas.
> Salário com poucos valores altíssimos? A mediana descreve melhor do que a média.`, [
  ['As notas de um aluno foram 6, 7, 4, 9 e 4. A mediana é:', ['6', '4', '7', '5', '9'], 'Em ordem: 4, 4, 6, 7, 9. O valor central é 6. A média também é 6, mas a moda é 4.'],
  ['Em uma empresa, nove pessoas recebem R$ 2.000,00 e uma recebe R$ 32.000,00. A medida que melhor representa o salário típico é a:', ['mediana, de R$ 2.000,00.', 'média, de R$ 5.000,00.', 'amplitude, de R$ 30.000,00.', 'média, de R$ 2.000,00.', 'mediana, de R$ 17.000,00.'], 'O valor extremo puxa a média para R$ 5.000,00, que ninguém recebe. A mediana não sofre esse efeito.'],
  ['O professor somou 1 ponto à nota de todos os alunos da turma. Depois disso:', ['a média aumentou 1 e o desvio padrão ficou igual.', 'a média e o desvio padrão aumentaram 1.', 'a média ficou igual e o desvio padrão aumentou 1.', 'a média aumentou 1 e o desvio padrão diminuiu.', 'nenhuma das duas medidas mudou.'], 'Todos se deslocaram juntos. A distância de cada nota até a média continua a mesma.'],
  ['Em um gráfico de setores sobre o meio de transporte de 240 alunos, o setor “barco” tem 54°. O número de alunos que vão de barco é:', ['36', '54', '48', '24', '15'], '54/360 = 15%. E 15% de 240 são 36 alunos.'],
  ['Um jornal mostra um gráfico de colunas com o eixo vertical começando em 90. Os valores são 92 e 96. O professor deve alertar os alunos de que:', ['a diferença parece muito maior do que é.', 'o gráfico de colunas não serve para dois valores.', 'a coluna maior representa o dobro da menor.', 'os dados estão errados, porque não somam 100.', 'deveria ser usado um gráfico de setores.'], 'Com o eixo cortado, a segunda coluna fica três vezes mais alta, embora o valor seja só cerca de 4% maior.'],
]);
assunto('ma9', 'ce', 'Análise combinatória e probabilidade', 'prma matufv', 'm_dan bnccd', `
# Contagem
Pergunta-chave: a ORDEM importa?
- Permutação de n: n!. Todos entram, e a ordem importa.
- Com repetição de letras: divida pelo fatorial de cada repetição. ARARA: 5!/(3! · 2!) = 10.
- Arranjo: n!/(n − p)!. Escolhe alguns, e a ordem importa. Exemplo: 1º e 2º lugar.
- Combinação: n!/[p!(n − p)!]. Escolhe alguns, sem ordem. Exemplo: comissão.
# Probabilidade
P = casos favoráveis / casos possíveis, se todos têm a mesma chance. Vai de 0 a 1.
- União: P(A ou B) = P(A) + P(B) − P(A e B).
- Complementar: P(não A) = 1 − P(A).
- Independentes: P(A e B) = P(A) · P(B).
- Condicional: P(A dado B) = P(A e B)/P(B).
# “Pelo menos um”
Calcule pelo contrário: 1 − P(nenhum).
# Duas ideias de probabilidade
- Clássica: conta os casos.
- Frequentista: repete o experimento e observa a frequência. Com muitas repetições, ela se aproxima da clássica.
> Comissão, grupo, equipe: combinação. Cargo, senha, pódio: a ordem importa.`, [
  ['De um grupo de 8 professores, será formada uma comissão de 3. O número de comissões possíveis é:', ['56', '336', '24', '512', '112'], 'Na comissão, a ordem não importa: C(8, 3) = 8 · 7 · 6/6 = 56. O valor 336 é o do arranjo.'],
  ['O número de anagramas da palavra MANAUS é:', ['360', '720', '120', '180', '30'], 'São 6 letras, com o A repetido 2 vezes: 6!/2! = 720/2 = 360.'],
  ['Uma moeda honesta é lançada 3 vezes. A probabilidade de sair pelo menos uma cara é:', ['7/8', '1/8', '3/8', '1/2', '3/4'], 'O contrário é não sair cara nenhuma: (1/2)³ = 1/8. Então 1 − 1/8 = 7/8.'],
  ['Em uma urna há 5 bolas azuis e 3 vermelhas. Retirando duas, sem reposição, a probabilidade de as duas serem azuis é:', ['5/14', '25/64', '5/8', '3/14', '15/64'], '5/8 · 4/7 = 20/56 = 5/14. O valor 25/64 supõe que a primeira bola foi devolvida.'],
  ['Em uma turma de 40 alunos, 25 fazem esporte, 18 fazem música e 8 fazem os dois. Sorteado um aluno, a probabilidade de ele não fazer nenhum é:', ['1/8', '7/8', '1/5', '3/40', '1/4'], 'Fazem ao menos um: 25 + 18 − 8 = 35. Sobram 5 em 40, ou 1/8.'],
]);
assunto('ma10', 'ce', 'Educação financeira: juros, porcentagem e consumo', 'prma matufv', 'm_fin m_dan bnccd', `
# Porcentagem com fator
- Aumento de 8%: multiplique por 1,08.
- Desconto de 15%: multiplique por 0,85.
- Aumentos seguidos: multiplique os fatores. 10% e depois 10% são 1,1 · 1,1 = 1,21, ou 21%.
# Juros simples
J = C · i · t. Crescem como PA, sobre o capital INICIAL.
# Juros compostos
M = C · (1 + i)ᵗ. Crescem como PG, juro sobre juro. É o que os bancos usam.
No primeiro período, os dois dão o mesmo resultado. Depois, o composto passa à frente.
# Taxas
- Equivalentes, em juros compostos: 1% ao mês não é 12% ao ano, e sim cerca de 12,68%.
- Taxa real: desconte a inflação. (1 + nominal) = (1 + real) · (1 + inflação).
# À vista ou a prazo
Compare valores na MESMA data. “Sem juros” com desconto à vista tem juro escondido.
# Educação financeira na escola
A BNCC trata de juros, inflação, aplicações e impostos. Inclui também consumo, sociedade e cultura. Não é ensinar só a poupar: é pensar sobre necessidade, propaganda, dívida e planejamento familiar.
> Subir 20% e cair 20% não volta ao mesmo preço: 1,2 · 0,8 = 0,96.`, [
  ['Um produto subiu 20% e, depois, teve desconto de 20%. Em relação ao preço inicial, ele ficou:', ['4% mais barato.', 'com o mesmo preço.', '4% mais caro.', '2% mais barato.', '10% mais barato.'], '1,20 · 0,80 = 0,96. O desconto incide sobre um valor maior do que o inicial.'],
  ['Um capital de R$ 2.000,00 aplicado a juros compostos de 10% ao mês, por 2 meses, gera montante de:', ['R$ 2.420,00', 'R$ 2.400,00', 'R$ 2.200,00', 'R$ 2.440,00', 'R$ 2.662,00'], '2.000 · 1,1² = 2.000 · 1,21 = 2.420. Com juros simples seriam R$ 2.400,00.'],
  ['Um celular tem preço de R$ 1.000,00. À vista, há 10% de desconto; para pagar em uma parcela, daqui a um mês, cobram-se os R$ 1.000,00. A taxa de juros embutida na compra a prazo é de, aproximadamente:', ['11,1% ao mês.', '10% ao mês.', '9% ao mês.', '0% ao mês.', '1% ao mês.'], 'À vista paga-se R$ 900,00. Adiar custa R$ 100,00 sobre R$ 900,00, cerca de 11,1%.'],
  ['O salário de um trabalhador subiu 8% em um ano com inflação de 8%. O poder de compra dele:', ['ficou igual.', 'subiu 8%.', 'caiu 8%.', 'subiu 16%.', 'caiu 16%.'], 'O ganho real é 1,08/1,08 − 1 = 0. O aumento apenas repôs a inflação.'],
  ['Uma proposta de educação financeira coerente com a BNCC é:', ['analisar com a turma o custo total de uma compra parcelada e a influência da propaganda.', 'decorar as fórmulas de juros, sem discutir situações de consumo na vida das famílias, porque esse assunto não pertence à Matemática.', 'indicar às famílias as aplicações que dão mais lucro.', 'ensinar que quem tem dívidas não soube trabalhar.', 'deixar o tema para o professor de Economia, no ensino superior.'], 'A BNCC liga a matemática financeira a questões sociais, culturais e de consumo, como tema que atravessa as áreas.'],
]);
assunto('ma11', 'ce', 'Resolução de problemas, história da Matemática e etnomatemática', 'amma mat1 mat2', 'm_res m_his m_ind bnccd', `
# Resolução de problemas
Para Polya, são quatro passos: compreender, planejar, executar e revisar.
Onuchic e Allevato propõem ensinar ATRAVÉS da resolução de problemas. O problema é o ponto de partida, e o conceito nasce da solução.
- Ensinar SOBRE: estudar as estratégias.
- Ensinar PARA: primeiro a teoria, depois a aplicação.
- Ensinar ATRAVÉS: o problema gera a teoria.
Problema não é exercício. No problema, a pessoa não tem um caminho pronto.
# História da Matemática
Mostra que a Matemática é criação humana, com dúvidas e erros. Não é só contar a vida dos matemáticos nem uma curiosidade no fim da aula.
# Etnomatemática
Ubiratan D’Ambrosio. Cada cultura tem modos próprios de contar, medir e explicar. Não é uma matemática menor.
Exemplos: simetrias nos cestos e grafismos, medidas dos construtores de barcos, sistemas de contagem dos povos indígenas.
# Modelagem matemática
Parte de uma situação real, vira linguagem matemática, e a solução volta para ser conferida na realidade. Para Burak e Biembengut, é método de ensino.
> Modelagem vai da realidade à Matemática. Se o enunciado já traz os dados prontos e a fórmula, é só aplicação.`, [
  ['Antes de ensinar o conceito de função, a professora propõe um problema de tarifa de barco, e os grupos buscam soluções. Depois, ela formaliza o conteúdo a partir do que surgiu. Ela ensina Matemática:', ['através da resolução de problemas.', 'sobre a resolução de problemas.', 'para a resolução de problemas.', 'por memorização de modelos prontos.', 'por instrução programada.'], 'O problema vem primeiro e gera o conceito. Ensinar “para” seria dar a teoria antes e aplicar depois.'],
  ['Segundo Polya, depois de executar o plano, o aluno deve:', ['examinar a solução obtida e verificar se ela faz sentido.', 'passar ao próximo problema, para ganhar tempo.', 'compreender o enunciado e separar os dados.', 'escolher uma estratégia de resolução.', 'decorar o procedimento usado.'], 'É a retrospectiva: conferir, buscar outro caminho e ver se o resultado serve a outros problemas.'],
  ['Um professor estuda com a turma as simetrias dos grafismos de cestos do alto rio Negro. Pela etnomatemática, essa prática:', ['reconhece o saber matemático produzido por um povo.', 'mostra uma matemática primitiva, que deve ser superada.', 'é atividade de Arte, sem relação com a Matemática.', 'substitui o ensino da geometria escolar.', 'serve apenas para enfeitar a aula.'], 'D’Ambrosio propõe o diálogo entre saberes. O saber da cultura não é inferior, e a geometria escolar não some.'],
  ['Para usar a história da Matemática de modo formativo, o professor deve:', ['discutir os problemas que levaram à criação dos conceitos.', 'pedir que os alunos decorem datas e nomes de matemáticos.', 'apresentar só as descobertas, omitindo os erros.', 'reservar o tema para a última aula do ano.', 'mostrar que só os gênios produzem Matemática.'], 'Miguel e Miorim defendem a história como fonte de problemas e de sentido. Ela mostra a Matemática como construção humana.'],
  ['Uma turma mede o consumo de água da escola, cria uma fórmula para prever a conta e compara a previsão com a fatura real. A atividade é de:', ['modelagem matemática.', 'jogo de regras.', 'demonstração formal.', 'exercício de fixação.', 'instrução direta.'], 'Parte da realidade, cria um modelo e volta à realidade para conferir. Essas são as marcas da modelagem.'],
]);
assunto('ma12', 'ce', 'Matemática na BNCC, pensamento computacional e tecnologias', 'amma am69 bncc rcp418', 'bnccd bncc18 rcam pned', `
# Ensino Fundamental na BNCC
Cinco unidades temáticas:
- Números
- Álgebra
- Geometria
- Grandezas e medidas
- Probabilidade e estatística
Todas aparecem desde o 1º ano, inclusive a Álgebra, com padrões e sequências.
# Letramento matemático
Raciocinar, representar, comunicar e argumentar matematicamente, em contextos variados.
# Ensino Médio
Área de Matemática e suas Tecnologias, com cinco competências específicas. O foco é ampliar o que veio do Fundamental e usar modelos para ler a realidade. Pela Lei nº 14.945/2024, Matemática é ofertada em todos os anos do Ensino Médio.
# Pensamento computacional
Resolver problemas com passos claros:
- Decomposição: quebrar em partes.
- Reconhecimento de padrões.
- Abstração: ficar com o essencial.
- Algoritmo: a sequência de passos.
Pode ser trabalhado SEM computador, com fluxogramas e jogos.
# Tecnologias
- GeoGebra: mover pontos e ver o que não muda.
- Planilhas: simular juros e criar gráficos.
- Calculadora: investigar e conferir, e não fugir do cálculo.
> Ver cem exemplos no GeoGebra sugere uma propriedade, mas não a demonstra.`, [
  ['Na BNCC, a Álgebra deve ser trabalhada:', ['desde os anos iniciais, com padrões e regularidades.', 'somente a partir do 7º ano, com equações e cálculo com letras.', 'apenas no Ensino Médio, com funções.', 'somente depois de concluída a Geometria.', 'como conteúdo opcional dos anos finais.'], 'Nos anos iniciais não se usam letras. O foco está em sequências, regularidades e na ideia de igualdade.'],
  ['Um aluno escreve, no papel, os passos para decidir se um número é primo. Ele está desenvolvendo, sobretudo:', ['a construção de algoritmos, do pensamento computacional.', 'a leitura de gráficos estatísticos.', 'o uso de uma linguagem de programação profissional, em inglês.', 'a visualização espacial de figuras.', 'a estimativa de grandezas e medidas.'], 'Algoritmo é sequência finita e clara de passos. Não depende de computador nem de linguagem de programação.'],
  ['No GeoGebra, os alunos arrastam os vértices de um triângulo e notam que a soma dos ângulos é sempre 180°. A conduta adequada do professor é:', ['valorizar a conjectura e buscar com eles uma justificativa.', 'dizer que a propriedade já está demonstrada pelo programa.', 'proibir o programa, porque ele dá a resposta pronta.', 'pedir que meçam mais cem triângulos, para provar a propriedade.', 'encerrar a atividade, porque o objetivo era só usar o computador.'], 'A experimentação leva à conjectura. A demonstração exige argumento que valha para todos os triângulos.'],
  ['São unidades temáticas de Matemática no Ensino Fundamental, segundo a BNCC:', ['Números, Álgebra, Geometria, Grandezas e medidas, Probabilidade e estatística.', 'Aritmética, Álgebra, Trigonometria, Desenho geométrico e Lógica.', 'Números, Operações, Espaço e forma, Medidas e Tratamento da informação.', 'Conjuntos, Funções, Geometria, Finanças e Estatística.', 'Cálculo, Geometria, Álgebra, Lógica e Programação.'], '“Espaço e forma” e “Tratamento da informação” lembram os blocos dos antigos PCN, que a BNCC reorganizou em cinco unidades temáticas.'],
  ['Sobre a Matemática no Ensino Médio, após a Lei nº 14.945/2024, é correto afirmar que ela:', ['é obrigatória em todos os anos da etapa.', 'é obrigatória só na 1ª série.', 'existe apenas no itinerário de Matemática.', 'foi unida às Ciências da Natureza.', 'pode ser trocada pela formação técnica.'], 'Língua Portuguesa e Matemática aparecem em todos os anos. Os itinerários aprofundam, mas não substituem a formação geral básica.'],
]);
PROVA.dma = { ap: 'prma amma am69 bncc matufv mat1 mat2', mais: 'pg3' };
