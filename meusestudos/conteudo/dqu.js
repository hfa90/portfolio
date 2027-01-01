// Conhecimentos específicos do Professor de Química (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
Object.assign(OBRAS, { q_atk: ['Atkins, Jones e Laverman. Princípios de química', ''], q_bro: ['Brown e outros. Química: a ciência central', ''], q_fel: ['Feltre, Ricardo. Química, volumes 1 a 3', ''], q_rus: ['Russell, John. Química geral', ''], q_sol: ['Solomons, Fryhle e Snyder. Química orgânica', ''], q_san: ['Santos e Schnetzler. Educação em química: compromisso com a cidadania', ''], q_san2: ['Santos e Maldaner (org.). Ensino de química em foco', ''], q_bai: ['Baird e Cann. Química ambiental', ''] });
Object.assign(SUP.materiais, { prqu: ['Química: livro didático público','Secretaria da Educação do Paraná','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/PR/Cadernos%20SEED-PR/Apostila_SEED_Quimica.pdf'], amqu: ['Proposta curricular do Amazonas: Química','Seduc/AM, Ensino Médio','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_de_Quimica_para_o_Ensino_Medio.pdf'], qgeral1: ['Química Geral I','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/431843/2/Livro_Quimica%20Geral%20I.pdf'], qgeral2: ['Química Geral II','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/431864/2/Livro_Quimica%20Geral%20II.pdf'], qorg: ['Química Geral e Orgânica','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/176663/2/Livro_Ciencias%20Biologicas_Qu%c3%admica%20Geral%20e%20Organica.PDF'] });
Object.assign(SUP.pdfs, { prqu: [248,'aqui','livro público: reprodução autorizada com a fonte'], amqu: [84,'fora','documento público do Estado'], qgeral1: [136,'fora','Creative Commons, pelo eduCAPES'], qgeral2: [213,'fora','Creative Commons, pelo eduCAPES'], qorg: [203,'fora','Creative Commons, pelo eduCAPES'] });
assunto('qu1', 'ce', 'Matéria, misturas e leis das reações', 'qgeral1 prqu cien1', 'q_fel q_atk', `
# Propriedades
- GERAIS: massa, volume, impenetrabilidade. Não identificam.
- ESPECÍFICAS: densidade, ponto de fusão e de ebulição, solubilidade. Identificam.
Propriedade EXTENSIVA depende da quantidade (massa). INTENSIVA não depende (densidade, temperatura).
# Gráfico de aquecimento
- Substância PURA: dois patamares.
- Mistura comum: nenhum patamar.
- EUTÉTICA: fusão constante. AZEOTRÓPICA: ebulição constante, como álcool a 96%.
# Separação
- Destilação FRACIONADA: líquidos miscíveis, como no petróleo.
- Destilação simples: sólido dissolvido.
- Decantação em funil: líquidos imiscíveis. Filtração a vácuo, centrifugação, cromatografia, extração.
# Alotropia
Mesmo elemento, substâncias simples diferentes. Grafite e diamante; O₂ e O₃.
# Leis ponderais
- LAVOISIER: a massa se conserva em sistema fechado.
- PROUST: proporção definida. Água tem sempre 1 g de H para 8 g de O.
- DALTON: proporções múltiplas.
# Lei volumétrica
GAY-LUSSAC: gases reagem em volumes de números inteiros e pequenos, à mesma T e p.
AVOGADRO: volumes iguais de gases, na mesma T e p, têm o mesmo número de MOLÉCULAS.
# Fórmulas
- Centesimal: porcentagem em massa. MÍNIMA: menor proporção. Molecular: a real. Glicose: CH₂O e C₆H₁₂O₆.
> Água mineral é mistura. Pureza, na Química, é uma só substância, e não “limpeza”.`, [
  ['Um líquido ferve com temperatura constante, mas seu ponto de fusão varia durante a passagem de estado. Ele é:', ['uma mistura azeotrópica.', 'uma substância pura simples.', 'uma mistura eutética.', 'uma substância pura composta.', 'uma mistura comum.'], 'Na azeotrópica, só a ebulição é constante. Na eutética, só a fusão. Na substância pura, as duas.'],
  ['Grafite e diamante são formas alotrópicas do carbono. Eles diferem:', ['no arranjo dos átomos.', 'no número de prótons dos átomos.', 'no elemento químico que os forma.', 'na presença de impurezas metálicas.', 'na quantidade de elétrons de cada átomo neutro.'], 'O elemento é o mesmo. A organização em camadas ou em rede tridimensional muda a dureza e a condução.'],
  ['Um composto tem 40% de carbono, 6,7% de hidrogênio e 53,3% de oxigênio, em massa (C = 12, H = 1, O = 16). Sua fórmula mínima é:', ['CH₂O', 'C₂H₄O', 'CHO', 'C₆H₁₂O₆', 'CH₄O'], 'Divide-se pela massa atômica: 3,33; 6,7; 3,33. A proporção é 1 : 2 : 1. A glicose tem essa mínima, mas outra molecular.'],
  ['Se 4 g de hidrogênio reagem com 32 g de oxigênio, formam-se 36 g de água. Com 10 g de hidrogênio, a massa de oxigênio necessária é:', ['80 g', '38 g', '64 g', '90 g', '40 g'], 'Pela lei de Proust, a proporção é 1 : 8. Logo, 10 · 8 = 80 g.'],
  ['Para separar os componentes do petróleo, usa-se a destilação fracionada porque eles:', ['são líquidos miscíveis, com pontos de ebulição diferentes.', 'são sólidos dissolvidos em água do mar.', 'não se misturam e formam camadas que podem ser retiradas por cima.', 'têm a mesma temperatura de ebulição.', 'reagem entre si quando aquecidos.'], 'Na torre, as frações mais leves sobem e condensam em alturas diferentes.'],
]);
assunto('qu2', 'ce', 'Modelos atômicos, estrutura eletrônica e tabela periódica', 'qgeral1 qorg cien1', 'q_atk q_bro q_fel', `
# Modelos
- DALTON: esfera maciça e indivisível.
- THOMSON: elétrons em massa positiva. “Pudim de passas.”
- RUTHERFORD: lâmina de ouro; núcleo pequeno, denso e positivo; muito vazio.
- BOHR: órbitas com energia definida. Salto emite ou absorve luz. Explica a cor dos fogos.
- Atual: ORBITAL, região de maior probabilidade.
Modelo não é foto do átomo: é explicação que funciona até certo ponto.
# Partículas
Z = prótons. A = prótons + nêutrons.
- ISÓTOPOS: mesmo Z. Isóbaros: mesmo A. Isótonos: mesmos nêutrons.
- Cátion perdeu elétrons; ânion ganhou.
# Distribuição
Diagrama de Pauling: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁶…
Números quânticos: n (nível), l (subnível), mₗ (orbital), mₛ (spin). Exclusão de Pauli: dois elétrons por orbital. Regra de Hund: primeiro um em cada orbital.
Para formar cátion, sai primeiro da camada mais externa: Fe²⁺ perde os do 4s.
# Tabela
- Ordem de NÚMERO ATÔMICO. Mendeleev usou a massa.
- Período: camadas. Grupo: elétrons de valência parecidos.
# Propriedades periódicas
- RAIO: cresce para baixo e para a ESQUERDA.
- Energia de ionização, ELETRONEGATIVIDADE: crescem para cima e para a direita. Flúor é o mais eletronegativo.
- Cátion é menor que o átomo; ânion, maior.
Aperiódica: massa atômica.
> Mudou o número de prótons, mudou o elemento. Nêutron e elétron não mudam.`, [
  ['No experimento de Rutherford, a maioria das partículas alfa atravessou a lâmina de ouro, e poucas voltaram. A conclusão foi que o átomo:', ['tem um núcleo pequeno, denso e positivo.', 'é uma esfera maciça e indivisível, como as bolas de bilhar.', 'é formado por massa positiva com elétrons incrustados.', 'tem elétrons parados ao redor do núcleo.', 'não possui carga elétrica em nenhuma região.'], 'O grande espaço vazio explica a passagem. A repulsão pelo núcleo positivo explica os desvios.'],
  ['O íon ²⁷₁₃Al³⁺ possui:', ['13 prótons, 14 nêutrons e 10 elétrons.', '13 prótons, 14 nêutrons e 16 elétrons.', '13 prótons, 27 nêutrons e 10 elétrons.', '10 prótons, 14 nêutrons e 13 elétrons.', '14 prótons, 13 nêutrons e 13 elétrons.'], 'Z = 13. Nêutrons: 27 − 13 = 14. A carga 3+ indica a perda de 3 elétrons: 13 − 3 = 10.'],
  ['Entre Na, Mg, Cl e K, o elemento de maior raio atômico é:', ['K', 'Na', 'Mg', 'Cl', 'Mg e Na, com raios iguais'], 'O potássio tem uma camada a mais. No mesmo período, o raio diminui da esquerda para a direita.'],
  ['A distribuição eletrônica do íon Fe²⁺ (Z = 26) termina em:', ['3d⁶', '4s² 3d⁴', '4s² 3d⁶', '4s¹ 3d⁵', '3d⁸'], 'O ferro é [Ar] 4s² 3d⁶. Os primeiros a sair são os dois da camada mais externa, 4s.'],
  ['As cores dos fogos de artifício são explicadas pelo modelo de Bohr porque os elétrons:', ['emitem luz ao voltar para níveis de menor energia.', 'são expulsos do núcleo durante a explosão.', 'absorvem luz ao voltar para níveis de menor energia.', 'giram mais rápido na mesma órbita.', 'se transformam em fótons ao serem aquecidos no pavio.'], 'O calor excita o elétron. Na volta, a energia sai como luz, com cor própria de cada elemento.'],
]);
assunto('qu3', 'ce', 'Ligações químicas, geometria e forças entre moléculas', 'qgeral1 qorg cien1', 'q_atk q_bro q_fel', `
# Ligações
- IÔNICA: metal e ametal, transferência de elétrons. Sólidos duros, ponto de fusão alto; conduzem quando FUNDIDOS ou dissolvidos.
- COVALENTE: ametais, compartilhamento.
- METÁLICA: elétrons livres. Conduz no estado sólido, maleável. Ligas: aço, latão, bronze.
# Hibridação do carbono
- sp³: 4 simples, tetraédrica, 109,5°.
- sp²: uma dupla, trigonal plana, 120°.
- sp: tripla ou duas duplas, linear, 180°.
Simples: 1 sigma. Dupla: 1 sigma e 1 pi. Tripla: 1 sigma e 2 pi.
# Geometria (repulsão dos pares)
- CO₂: linear. H₂O: ANGULAR. BF₃: trigonal plana. NH₃: PIRAMIDAL. CH₄: tetraédrica.
# Polaridade
Ligação polar não garante molécula polar. CO₂ tem ligações polares e é APOLAR, porque os dipolos se anulam. Água é polar.
Semelhante dissolve semelhante: óleo não se mistura com água. SABÃO tem uma ponta polar e outra apolar.
# Forças entre moléculas, da fraca à forte
- Dipolo INDUZIDO (London): apolares. Cresce com a massa.
- DIPOLO-dipolo: polares.
- LIGAÇÃO DE HIDROGÊNIO: H com F, O ou N. Explica o ponto de ebulição alto da água e o gelo que flutua.
# Ferver não quebra a molécula
Na ebulição da água, rompem-se as forças ENTRE moléculas, e não as ligações dentro delas.
> Sal sólido não conduz. Fundido ou em água, conduz. Essa diferença cai muito.`, [
  ['A molécula de CO₂ é apolar, embora tenha ligações polares, porque:', ['é linear, e os dipolos se anulam.', 'é angular, e os dipolos se somam.', 'o carbono e o oxigênio têm a mesma eletronegatividade.', 'não há diferença de carga, pois a ligação entre os átomos é iônica.', 'possui apenas ligações simples.'], 'Os dois dipolos são iguais e opostos. Na água, a geometria angular impede o cancelamento.'],
  ['Quando a água ferve, rompem-se:', ['as ligações de hidrogênio entre as moléculas.', 'as ligações covalentes entre H e O.', 'as ligações iônicas da água, com formação de H⁺ e OH⁻ gasosos.', 'os núcleos dos átomos de oxigênio.', 'as ligações metálicas da panela.'], 'O vapor continua sendo H₂O. Para quebrar a molécula, é preciso muito mais energia, como na eletrólise.'],
  ['Um sólido não conduz eletricidade, mas conduz quando fundido e tem alto ponto de fusão. Ele é, provavelmente, um composto:', ['iônico.', 'metálico.', 'molecular apolar.', 'molecular polar.', 'covalente em rede.'], 'No sólido, os íons estão presos. Ao fundir, eles se movem. O metal conduziria também no estado sólido.'],
  ['O etanol ferve a 78 °C, e o éter dimetílico, com a mesma fórmula molecular, a −24 °C. A diferença se deve, no etanol:', ['às ligações de hidrogênio.', 'à maior massa molar.', 'às ligações iônicas.', 'ao maior número de carbonos.', 'às forças de London, ausentes no éter.'], 'O grupo OH faz ligação de hidrogênio. No éter, o oxigênio não está ligado a hidrogênio.'],
  ['O sabão remove gordura porque sua molécula tem:', ['uma parte polar, atraída pela água, e uma apolar, pela gordura.', 'duas extremidades polares, que atraem a água dos dois lados da gordura.', 'carga positiva, que reage com a gordura e a transforma em sal.', 'apenas ligações metálicas.', 'oxigênio, que queima a gordura a frio.'], 'Ela forma micelas: a gordura fica no centro, e a água leva o conjunto.'],
]);
assunto('qu4', 'ce', 'Funções inorgânicas e reações químicas', 'qgeral1 prqu cien1', 'q_fel q_rus q_bro', `
# Ácidos
- Arrhenius: em água, liberam H⁺. Brønsted: DOAM próton. Lewis: recebem par de elétrons.
- Fortes: HCl, HNO₃, H₂SO₄. Fracos: H₂CO₃, CH₃COOH, H₂S.
- -ídrico (sem oxigênio), -ico e -oso.
# Bases
- Arrhenius: liberam OH⁻. Brønsted: RECEBEM próton. Fortes: NaOH, KOH. Fraca: NH₄OH.
- Leite de magnésia, soda cáustica, cal hidratada.
# Sais
Ácido + base → sal + água: NEUTRALIZAÇÃO. NaCl, CaCO₃, NaHCO₃.
- Sal de ácido forte e base fraca: solução ácida. De ácido FRACO e base FORTE: BÁSICA, como o bicarbonato.
# Óxidos
- BÁSICOS: metal. CaO + água → Ca(OH)₂.
- ÁCIDOS: ametal. SO₃ + água → H₂SO₄. CHUVA ÁCIDA.
- Anfóteros: Al₂O₃, ZnO. NEUTROS: CO, NO.
- Peróxido: H₂O₂.
# Hidretos
Hidrogênio com metal. NaH + água → H₂ + NaOH.
# Tipos de reação
- SÍNTESE: A + B → AB. ANÁLISE: AB → A + B.
- SIMPLES TROCA: o mais reativo desloca. Zn + CuSO₄. O cobre não desloca o zinco.
- DUPLA TROCA: forma precipitado, gás ou composto pouco ionizado.
# Balancear
O número de átomos é igual dos dois lados. Mexa nos COEFICIENTES, e nunca nos índices.
Redox: nox aumenta na OXIDAÇÃO, com perda de elétrons, e diminui na redução.
> Chuva comum já é um pouco ácida, pelo CO₂. Chuva ácida é por óxidos de enxofre e nitrogênio.`, [
  ['Para corrigir a acidez do solo, o agricultor aplica calcário (CaCO₃). O sal é adequado porque, em contato com a água:', ['gera meio básico, por vir de base forte e ácido fraco.', 'gera meio ácido, por vir de ácido forte e de base fraca.', 'é neutro e apenas dilui os ácidos.', 'libera H⁺, que alimenta as plantas.', 'se transforma em óxido de enxofre.'], 'O ânion carbonato reage com os íons H⁺. O produto também fornece cálcio às plantas.'],
  ['O principal responsável pela chuva ácida em áreas industriais é o:', ['SO₃, óxido ácido que forma ácido sulfúrico.', 'CO, óxido neutro que forma ácido carbônico.', 'CaO, óxido básico que forma cal hidratada na atmosfera.', 'O₃, que forma ácido nítrico.', 'CO₂, que forma ácido clorídrico.'], 'Combustíveis com enxofre geram SO₂, que passa a SO₃ e reage com a água. Óxidos de nitrogênio também contribuem.'],
  ['Ao mergulhar um prego de ferro em solução azul de CuSO₄, forma-se cobre sobre o prego. A reação é de:', ['simples troca, porque o ferro é mais reativo do que o cobre.', 'dupla troca, com formação de precipitado de sulfato de ferro.', 'síntese, porque o cobre se une ao ferro.', 'análise, porque o sulfato se decompõe.', 'neutralização, porque se forma um sal.'], 'Fe + CuSO₄ → FeSO₄ + Cu. O ferro se oxida, e o íon cobre se reduz.'],
  ['A equação C₃H₈ + x O₂ → y CO₂ + z H₂O fica balanceada com x, y e z iguais a:', ['5, 3 e 4', '4, 3 e 4', '7, 3 e 8', '5, 4 e 3', '10, 3 e 4'], 'Três carbonos dão 3 CO₂; oito hidrogênios, 4 H₂O. Oxigênios: 6 + 4 = 10, ou 5 O₂.'],
  ['De acordo com Brønsted-Lowry, na reação NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, a água atua como:', ['ácido, porque doa um próton.', 'base, porque recebe um próton.', 'ácido, porque recebe um par de elétrons da hidroxila.', 'solvente inerte, que não participa.', 'base, porque libera OH⁻.'], 'Ela doa H⁺ à amônia. Com HCl, a água receberia o próton e seria base: é anfótera.'],
]);
assunto('qu5', 'ce', 'Mol, gases e cálculo estequiométrico', 'qgeral1 cien1', 'q_atk q_bro q_fel', `
# Mol
6,02·10²³ partículas. É como a dúzia, mas para átomos e moléculas.
- MASSA MOLAR: massa de 1 mol, em g/mol. n = m/M.
- Volume molar de gás ideal a 0 °C e 1 atm: 22,4 L. A 25 °C e 1 atm: cerca de 24,5 L.
# Gases
p·V = n·R·T, com T em KELVIN e R = 0,082 atm·L/mol·K.
- ISOTÉRMICA (Boyle): p·V constante. ISOBÁRICA: V/T constante. ISOCÓRICA: p/T constante.
- Geral: p₁V₁/T₁ = p₂V₂/T₂.
- DALTON: a pressão total é a soma das parciais. Fração molar.
- GRAHAM: gás mais LEVE se espalha mais rápido.
# Passo a passo da estequiometria
1. Escreva e BALANCEIE.
2. Marque o que é dado e o que é pedido.
3. Relacione em mol.
4. Converta e faça a regra de três.
# Casos que complicam
- REAGENTE LIMITANTE: acaba primeiro e define o produto. Não é o de menor massa: compare a proporção em mol.
- EXCESSO: o que sobra.
- PUREZA: use só a parte pura.
- RENDIMENTO: real/teórico.
# Exemplo
2 H₂ + O₂ → 2 H₂O. Com 4 g de H₂ (2 mol) e 64 g de O₂ (2 mol): o H₂ consome só 1 mol de O₂. O limitante é o H₂, e sobram 32 g de O₂.
> Sem balancear, a proporção sai errada, e a resposta errada está entre as alternativas.`, [
  ['A massa de CO₂ (M = 44 g/mol) produzida na queima completa de 32 g de metano, CH₄ (M = 16 g/mol), é:', ['88 g', '44 g', '32 g', '176 g', '64 g'], 'CH₄ + 2 O₂ → CO₂ + 2 H₂O. São 2 mol de metano, que geram 2 mol de CO₂: 88 g.'],
  ['Para formar amônia, N₂ + 3 H₂ → 2 NH₃, misturam-se 2 mol de N₂ e 3 mol de H₂. A quantidade máxima de NH₃ obtida é:', ['2 mol', '4 mol', '3 mol', '5 mol', '1 mol'], 'Três mol de H₂ reagem com apenas 1 mol de N₂ e formam 2 mol de NH₃. Sobra N₂.'],
  ['Um gás ocupa 10 L a 27 °C e 1 atm. Aquecido a 127 °C, sob 2 atm, o volume passa a ser, aproximadamente:', ['6,7 L', '15 L', '23,5 L', '3,3 L', '20 L'], '1 · 10/300 = 2 · V/400. Logo, V = 4.000/600, cerca de 6,7 L. Com Celsius, o valor sairia errado.'],
  ['Calcário com 80% de pureza é aquecido: CaCO₃ → CaO + CO₂ (CaCO₃ = 100, CaO = 56 g/mol). De 500 g da amostra, obtêm-se:', ['224 g de CaO.', '280 g de CaO.', '350 g de CaO.', '400 g de CaO.', '176 g de CaO.'], 'Parte pura: 400 g, ou 4 mol. São 4 · 56 = 224 g. Quem esquece a pureza encontra 280 g.'],
  ['O número de moléculas em 9 g de água (M = 18 g/mol) é, aproximadamente:', ['3,0·10²³', '6,0·10²³', '1,2·10²⁴', '9,0·10²³', '5,4·10²⁴'], '9/18 = 0,5 mol. Metade de 6,0·10²³ são 3,0·10²³ moléculas.'],
]);
assunto('qu6', 'ce', 'Soluções e propriedades coligativas', 'qgeral2 prqu cien1', 'q_atk q_bro q_fel', `
# Dispersões
- SOLUÇÃO: partícula menor que 1 nm. Não se separa por filtro.
- COLOIDE: de 1 a 1.000 nm. Espalha a luz: efeito TYNDALL. Leite, gelatina, neblina.
- SUSPENSÃO: maior; decanta. Água barrenta.
# Solubilidade
Depende da temperatura. Insaturada, saturada (limite), supersaturada (instável).
Gás se dissolve mais em líquido FRIO e sob pressão. Água quente tem menos oxigênio para os peixes.
# Concentrações
- Comum: C = m/V, em g/L.
- MOLAR: n/V, em mol/L. C = molar · M.
- Título: massa do soluto/massa da solução. Em porcentagem. ppm: 1 mg/kg, ou cerca de 1 mg/L em água.
# Diluir e misturar
- DILUIÇÃO: C₁·V₁ = C₂·V₂. A quantidade de soluto não muda.
- Mistura do mesmo soluto: (C₁V₁ + C₂V₂)/(V₁ + V₂).
# Titulação
Solução de concentração conhecida reage até o ponto de equivalência, com INDICADOR. Fenolftaleína: incolor em ácido, rosa em base. GRAVIMETRIA: mede a massa de um precipitado.
# Propriedades coligativas
Dependem do NÚMERO de partículas, e não da natureza.
- Tonoscopia: pressão de vapor diminui.
- EBULIOSCOPIA: ferve em temperatura maior.
- CRIOSCOPIA: congela em temperatura menor.
- OSMOSCOPIA: osmose. Carne salgada, osmose REVERSA.
NaCl libera 2 partículas; CaCl₂, 3; glicose, 1. Com a mesma molaridade, o CaCl₂ tem maior efeito.
> Água no alto da serra ferve antes de 100 °C. É menos pressão do ar, e não sal.`, [
  ['Para preparar 500 mL de solução 0,2 mol/L de NaOH (M = 40 g/mol), são necessários:', ['4 g', '8 g', '40 g', '2 g', '20 g'], 'n = 0,2 · 0,5 = 0,1 mol. Massa: 0,1 · 40 = 4 g.'],
  ['Ao acrescentar 300 mL de água a 100 mL de solução 2 mol/L, a concentração passa a ser:', ['0,5 mol/L', '0,67 mol/L', '1,0 mol/L', '0,25 mol/L', '6,0 mol/L'], '2 · 100 = C · 400. O volume final soma os dois: 400 mL. Quem usa 300 encontra 0,67.'],
  ['Com a mesma concentração em mol/L, a solução aquosa que ferve em temperatura mais alta é a de:', ['CaCl₂', 'NaCl', 'glicose', 'sacarose', 'ureia'], 'O CaCl₂ libera 3 íons por fórmula. Mais partículas, maior elevação do ponto de ebulição.'],
  ['O pirarucu salgado dura mais porque o sal:', ['retira água da carne e dos microrganismos, por osmose.', 'aquece a carne e mata os microrganismos presentes na superfície.', 'aumenta a quantidade de água nas células.', 'reage com a proteína e a transforma em conservante.', 'impede a entrada de oxigênio, por formar vidro.'], 'A água passa do meio menos concentrado para o mais concentrado. Sem água disponível, as bactérias não crescem.'],
  ['Um igarapé recebe água quente de uma usina, e os peixes morrem. Uma causa química é que, com o aquecimento:', ['a solubilidade do oxigênio na água diminui.', 'a solubilidade do oxigênio na água aumenta.', 'a água se decompõe em hidrogênio e oxigênio.', 'a quantidade de sais dissolvidos cai a zero em poucas horas.', 'o pH da água se torna sempre neutro.'], 'Gases se dissolvem melhor em líquidos frios. É a poluição térmica.'],
]);
assunto('qu7', 'ce', 'Termoquímica, cinética e equilíbrio', 'qgeral2 prqu cien1', 'q_atk q_bro q_rus', `
# Termoquímica
- EXOTÉRMICA: libera calor, ΔH negativo. Queima.
- ENDOTÉRMICA: absorve, ΔH positivo. Gelo derretendo, fotossíntese.
ΔH = H produtos − H reagentes. Por ligação: QUEBRAR absorve, FORMAR libera.
- HESS: o ΔH depende só do início e do fim. Somam-se as etapas; invertida, muda o sinal.
- ENTROPIA (S): desordem. GIBBS: ΔG = ΔH − T·ΔS. ΔG NEGATIVO: espontânea.
# Cinética
Reação precisa de colisão com energia e orientação certas.
Aumentam a velocidade: temperatura, concentração, SUPERFÍCIE de contato, pressão (gases), CATALISADOR.
CATALISADOR: diminui a ENERGIA DE ATIVAÇÃO, não se gasta, não muda o ΔH nem o equilíbrio. Enzimas.
Lei da velocidade: v = k·[A]ᵐ·[B]ⁿ. Expoentes vêm do experimento. A etapa LENTA manda.
# Equilíbrio
Velocidades iguais nos dois sentidos. É DINÂMICO: não parou.
Kc = [produtos]/[reagentes], com expoentes. Sólido puro não entra. Kc só muda com a TEMPERATURA.
# LE CHATELIER
O sistema reage contra a mudança:
- Mais reagente: para os produtos.
- Mais PRESSÃO: para o lado com menos mol de GÁS.
- Mais TEMPERATURA: para o lado endotérmico.
# pH
pH = −log[H⁺]. pH + pOH = 14, a 25 °C. Cada unidade vale 10 vezes.
TAMPÃO: resiste à mudança de pH. Sangue: bicarbonato.
> Espontânea não quer dizer rápida. O ferro enferruja devagar e sozinho.`, [
  ['O catalisador acelera a reação porque:', ['oferece um caminho com menor energia de ativação.', 'aumenta a energia de ativação dos reagentes.', 'aumenta a quantidade de calor liberada no fim da reação.', 'desloca o equilíbrio para os produtos.', 'é consumido e fornece energia ao sistema.'], 'Ele acelera os dois sentidos por igual. Não altera o ΔH nem a constante de equilíbrio.'],
  ['Na reação N₂ + 3 H₂ ⇌ 2 NH₃, com ΔH < 0, o aumento da pressão:', ['desloca o equilíbrio para a formação de amônia.', 'desloca o equilíbrio para os reagentes.', 'não altera o equilíbrio, pois todos os participantes são gases.', 'aumenta o valor da constante Kc.', 'interrompe a reação.'], 'Há 4 mol de gás à esquerda e 2 à direita. O sistema vai para o menor volume. Kc só mudaria com a temperatura.'],
  ['Uma solução tem pH 3, e outra, pH 5. A concentração de H⁺ na primeira é:', ['100 vezes maior.', '2 vezes maior.', '100 vezes menor.', '20 vezes maior.', '1,7 vez maior.'], 'São 10⁻³ e 10⁻⁵ mol/L. A diferença de 2 unidades equivale a 10².'],
  ['Um comprimido efervescente triturado se dissolve mais rápido do que o inteiro porque:', ['aumenta a superfície de contato com a água.', 'diminui a concentração dos reagentes.', 'aumenta a energia de ativação da reação de neutralização.', 'a trituração muda a composição química.', 'a massa do comprimido fica maior.'], 'Mais superfície permite mais colisões por segundo. A quantidade de gás no final é a mesma.'],
  ['Dados: C + O₂ → CO₂, ΔH = −394 kJ; CO + ½ O₂ → CO₂, ΔH = −283 kJ. Para C + ½ O₂ → CO, o ΔH é:', ['−111 kJ', '−677 kJ', '+111 kJ', '−283 kJ', '+677 kJ'], 'Mantém-se a primeira e inverte-se a segunda: −394 + 283 = −111 kJ.'],
]);
assunto('qu8', 'ce', 'Eletroquímica e radioatividade', 'qgeral2 prqu cien1', 'q_atk q_bro q_fel', `
# Oxirredução
- OXIDA: perde elétrons, nox aumenta. É o agente REDUTOR.
- REDUZ: ganha elétrons, nox diminui. É o agente oxidante.
# Pilha
Reação espontânea gera eletricidade.
- ÂNODO: oxidação, polo NEGATIVO. CÁTODO: redução, polo POSITIVO.
- Elétrons: do ânodo ao cátodo, pelo fio. Ponte salina: íons, mantém o equilíbrio de cargas.
- Daniell: zinco se gasta, cobre se deposita.
- ddp = E° maior − E° menor, com potenciais de redução. Zn: −0,76; Cu: +0,34; ddp = 1,10 V.
# Eletrólise
A eletricidade força a reação NÃO espontânea. Ânodo é POSITIVO. Galvanização, cromação, alumínio.
Regra que vale nas duas: ânodo oxida, cátodo reduz.
FARADAY: Q = i·t; 1 mol de elétrons = 96.500 C.
# Corrosão
Ferro com água e OXIGÊNIO. Proteção: pintura, zinco, METAL DE SACRIFÍCIO, que se oxida antes. Muito usado em casco de barco.
# Radioatividade
- ALFA (₂⁴): Z cai 2, A cai 4. BETA (₋₁⁰): Z sobe 1, A igual. GAMA: só energia.
- MEIA-VIDA: metade se desintegra. Não depende de temperatura nem de pressão.
- FISSÃO: divide o pesado. FUSÃO: une leves.
Usos: carbono-14, iodo-131, cobalto-60. Lixo nuclear: o problema de longo prazo.
> Pilha e eletrólise trocam os SINAIS dos polos, mas não trocam quem oxida e quem reduz.`, [
  ['Na pilha de Daniell, o eletrodo de zinco:', ['sofre oxidação e perde massa.', 'sofre redução e ganha massa.', 'sofre redução e perde massa.', 'recebe os elétrons que vêm do cobre pelo fio externo.', 'é o polo positivo.'], 'Zn → Zn²⁺ + 2 e⁻. Ele é o ânodo e o polo negativo. O cobre se deposita no cátodo.'],
  ['Para proteger o casco de aço de uma balsa, prendem-se placas de zinco. O zinco é adequado porque:', ['se oxida mais facilmente do que o ferro.', 'não reage com a água nem com o oxigênio.', 'tem maior potencial de redução do que o ferro.', 'é mais pesado e aumenta a estabilidade da balsa na água.', 'transforma a ferrugem em ferro metálico.'], 'É o metal de sacrifício: ele se corrói no lugar do ferro e precisa ser trocado.'],
  ['Com E°(Ag⁺/Ag) = +0,80 V e E°(Zn²⁺/Zn) = −0,76 V, a ddp da pilha formada é:', ['1,56 V', '0,04 V', '−1,56 V', '2,36 V', '0,80 V'], '0,80 − (−0,76) = 1,56 V. O coeficiente da equação não multiplica o potencial.'],
  ['O urânio-238 (Z = 92) emite uma partícula alfa. O núcleo formado tem:', ['Z = 90 e A = 234.', 'Z = 93 e A = 238.', 'Z = 88 e A = 236.', 'Z = 90 e A = 238.', 'Z = 92 e A = 234.'], 'A alfa leva 2 prótons e 2 nêutrons: 92 − 2 e 238 − 4. Forma-se o tório-234.'],
  ['Tanto na pilha quanto na eletrólise, no ânodo ocorre:', ['oxidação.', 'redução.', 'ganho de elétrons.', 'neutralização.', 'fusão nuclear.'], 'O que muda é o sinal do polo: negativo na pilha e positivo na eletrólise.'],
]);
assunto('qu9', 'ce', 'Química orgânica: funções, isomeria e reações', 'qorg prqu cien1', 'q_sol q_fel', `
# Carbono
Faz quatro ligações e forma cadeias. Cadeias: aberta ou fechada, normal ou ramificada, saturada ou insaturada, homogênea ou heterogênea. AROMÁTICO: benzeno.
Nome: prefixo (met, et, prop, but, pent) + ligação (an, en, in) + função.
# Funções e grupos
- Hidrocarboneto: só C e H. Metano, gás de cozinha.
- ÁLCOOL: OH em carbono saturado. FENOL: OH no anel. ENOL: OH em carbono com dupla.
- ALDEÍDO: CHO na ponta. CETONA: CO entre carbonos. Acetona.
- ÁCIDO CARBOXÍLICO: COOH. Vinagre.
- ÉSTER: COO. Aromas, óleos e gorduras, biodiesel.
- ÉTER: C–O–C. AMINA: N ligado a carbono. AMIDA: CO ligado a N.
# Isomeria
Mesma fórmula molecular, estruturas diferentes.
- Plana: cadeia, posição, FUNÇÃO (etanol e éter), metameria, tautomeria.
- GEOMÉTRICA: cis e trans. Precisa de dupla (ou anel) e grupos diferentes em cada carbono.
- ÓPTICA: carbono QUIRAL, com 4 ligantes diferentes. Dois enantiômeros. Talidomida.
# Reações
- SUBSTITUIÇÃO: alcanos, aromáticos.
- ADIÇÃO: duplas. Óleo + H₂ → gordura: hidrogenação. MARKOVNIKOV: o H vai ao carbono mais hidrogenado.
- ELIMINAÇÃO: desidratação do álcool.
- OXIDAÇÃO: álcool primário → aldeído → ácido. Secundário → cetona.
- ESTERIFICAÇÃO: ácido + álcool → éster + água. SAPONIFICAÇÃO: éster + base → sabão. TRANSESTERIFICAÇÃO: biodiesel.
- Polímeros: adição (polietileno) e condensação (náilon, PET).
> Vinho que vira vinagre: o etanol se oxidou a ácido acético.`, [
  ['A andiroba fornece um óleo que, tratado com soda cáustica, gera sabão. A reação é a:', ['saponificação.', 'esterificação.', 'transesterificação.', 'hidrogenação.', 'desidratação.'], 'Éster com base forte forma sal de ácido graxo, o sabão, e glicerol. Com álcool no lugar da base, seria biodiesel.'],
  ['O vinho aberto por muitos dias fica azedo porque o etanol se transforma em ácido acético, por:', ['oxidação.', 'redução.', 'adição.', 'substituição.', 'polimerização.'], 'Bactérias usam o oxigênio do ar. O caminho é álcool primário, aldeído, ácido carboxílico.'],
  ['Apresenta isomeria geométrica o composto:', ['CH₃–CH=CH–CH₃', 'CH₂=CH₂', 'CH₃–CH₂–CH₃', 'CH₂=CH–CH₃', '(CH₃)₂C=CH₂'], 'Cada carbono da dupla precisa ter dois ligantes diferentes. Nos demais, um deles tem ligantes iguais ou não há dupla.'],
  ['Um carbono quiral é aquele que:', ['está ligado a quatro grupos diferentes.', 'faz uma ligação dupla e duas ligações simples.', 'está na ponta da cadeia.', 'está ligado a quatro átomos de hidrogênio.', 'pertence a um anel benzênico.'], 'A molécula e sua imagem no espelho não se sobrepõem. As duas formas podem ter efeitos distintos no corpo.'],
  ['O grupo funcional –COOH caracteriza os:', ['ácidos carboxílicos.', 'aldeídos.', 'ésteres.', 'álcoois.', 'ésteres e éteres, sem distinção.'], 'Está no ácido acético do vinagre e no fórmico da formiga. O aldeído é –CHO.'],
]);
assunto('qu10', 'ce', 'Química ambiental: água, mercúrio e resíduos', 'prqu meioam', 'q_bai fear q_san', `
# Tratamento da água
1. COAGULAÇÃO: sulfato de alumínio e cal.
2. FLOCULAÇÃO: as partículas formam flocos.
3. DECANTAÇÃO: os flocos descem.
4. FILTRAÇÃO: areia, carvão.
5. DESINFECÇÃO: cloro.
6. Fluoretação: previne cárie.
Em comunidade sem estação: coar, filtrar e usar HIPOCLORITO a 2,5% (em geral, 2 gotas por litro, esperar 30 minutos) ou ferver.
# Qualidade da água
- pH, turbidez, oxigênio dissolvido, coliformes.
- DBO: oxigênio que os microrganismos gastam para degradar a matéria orgânica. DBO ALTA: muito esgoto.
- Água dura: cálcio e magnésio.
# Mercúrio
- No garimpo, forma AMÁLGAMA com o ouro. O aquecimento evapora o mercúrio: risco para quem respira.
- Na água, bactérias formam METILMERCÚRIO, mais tóxico, que se acumula nos peixes. Atinge o sistema NERVOSO e o bebê na gestação. Caso de Minamata, no Japão.
- Parte do mercúrio dos solos amazônicos é NATURAL; desmatar e queimar também o liberam.
# Ar
- Efeito estufa: CO₂, CH₄, N₂O. Ozônio: na estratosfera protege; perto do chão é poluente.
- CFC destrói o ozônio. CO: queima incompleta.
# Resíduos
- ATERRO SANITÁRIO: solo protegido, gás e CHORUME tratados. LIXÃO: a céu aberto.
- Pilhas e eletrônicos: metais pesados, LOGÍSTICA REVERSA (Lei nº 12.305/2010).
- Óleo de cozinha: não vá ao ralo; faz sabão.
- No laboratório da escola: não despejar tudo na pia; neutralizar, guardar, identificar.
> Ferver mata micróbios, mas não tira mercúrio nem outros metais.`, [
  ['Ferver a água de um rio próximo a garimpo, antes de beber, é insuficiente porque a fervura:', ['não elimina metais como o mercúrio.', 'não mata bactérias nem protozoários.', 'aumenta a quantidade de microrganismos.', 'transforma o mercúrio em cloro ativo, que intoxica.', 'retira todo o oxigênio e torna a água ácida.'], 'O calor inativa micróbios. Metais exigem outro tratamento ou outra fonte de água.'],
  ['No tratamento da água, o sulfato de alumínio é usado para:', ['agregar as partículas em flocos que decantam.', 'matar os microrganismos.', 'prevenir a cárie dentária.', 'dar sabor agradável à água tratada que chega às torneiras.', 'aumentar a turbidez.'], 'Ele forma uma substância gelatinosa que prende a sujeira. Quem desinfeta é o cloro.'],
  ['Uma amostra de igarapé com DBO muito alta indica:', ['grande quantidade de matéria orgânica, como esgoto.', 'água limpa, com muito oxigênio dissolvido.', 'presença apenas de metais pesados.', 'água salgada, vinda do lençol profundo.', 'baixa atividade de microrganismos, por causa do frio.'], 'Os microrganismos consomem o oxigênio para degradar a matéria. Sobra pouco para os peixes.'],
  ['O metilmercúrio é perigoso para quem come muito peixe carnívoro porque:', ['se acumula ao longo da cadeia alimentar e afeta o sistema nervoso.', 'é eliminado em poucas horas pelos rins.', 'só faz mal se o peixe for comido cru.', 'é destruído pelo cozimento, que libera gases tóxicos.', 'provoca apenas irritação na pele.'], 'Orientar não é proibir o peixe, base da alimentação regional, mas preferir espécies que não são carnívoras, como jaraqui e pacu.'],
  ['Depois de uma aula prática, o professor deve descartar as sobras de ácido e de sais de metal pesado:', ['em recipientes identificados, com tratamento adequado.', 'na pia, com a torneira aberta por alguns minutos.', 'no solo do jardim da escola.', 'no lixo comum, junto com papel.', 'no igarapé mais próximo, em pequenas quantidades por vez.'], 'O ácido pode ser neutralizado. O metal pesado deve ser guardado e entregue a quem trata. O descarte é parte da aula.'],
]);
assunto('qu11', 'ce', 'Ensino de Química: experimentação, cidadania e BNCC', 'amqu prqu bncc rcp418 cien1', 'q_san q_san2 bnccd l149', `
# Três níveis da Química (Johnstone)
- MACROSCÓPICO: o que se vê. O gelo derrete.
- SUBMICROSCÓPICO: átomos e moléculas.
- SIMBÓLICO: fórmulas e equações.
A dificuldade do aluno é passar de um ao outro. O professor precisa ligar os três.
# Química para a cidadania
Santos e Schnetzler: ensinar Química para que o aluno PARTICIPE e decida sobre questões da sociedade. Temas sociais: água, lixo, remédios, agrotóxicos. Não é só dar exemplo do cotidiano no fim da aula.
CONTEXTUALIZAR: o tema social é ponto de partida e de chegada.
# Experimentação
- Não basta “ver a cor mudar”. Precisa de PERGUNTA, hipótese, registro e discussão.
- Segurança: óculos, avental, ventilação, rótulo. Dilua ÁCIDO NA ÁGUA, aos poucos, e nunca o contrário.
- Baixo custo: REPOLHO ROXO ou AÇAÍ como indicador de pH, vinagre, bicarbonato.
# Obstáculos e cuidados
- Analogia ajuda, mas engana se não for discutida.
- Animismo: “o sódio quer doar o elétron”. Átomo não quer nada.
- “Produto sem química” não existe.
# Inclusão
Tabela periódica em relevo, modelos táteis, sinais em Libras.
# BNCC
Área de Ciências da Natureza e suas Tecnologias, com competências sobre matéria e energia, vida e cosmos, e investigação. Lei nº 14.945/2024: 2.400 horas de formação geral básica.
# Saberes da região
Tucupi (cianeto eliminado no cozimento), corantes naturais, óleo de copaíba.
> Contextualizar não é baixar o nível. É dar sentido ao conceito.`, [
  ['Um aluno descreve a fervura como “bolhas subindo”, mas não a relaciona ao movimento das moléculas. A dificuldade está em passar do nível:', ['macroscópico para o submicroscópico.', 'simbólico para o macroscópico.', 'submicroscópico para o simbólico.', 'simbólico para o submicroscópico.', 'macroscópico para o emocional.'], 'Ele descreve o que vê. Falta explicar com partículas. Modelos e desenhos ajudam nessa passagem.'],
  ['De acordo com Santos e Schnetzler, ensinar Química para a cidadania significa:', ['preparar o aluno para compreender problemas sociais e tomar decisões.', 'formar técnicos para a indústria química.', 'decorar as regras de segurança do laboratório e a tabela periódica.', 'retirar os conceitos químicos do currículo.', 'citar um exemplo do cotidiano ao fim de cada aula.'], 'O tema social organiza o ensino, e os conceitos servem para entendê-lo. Exemplo solto não basta.'],
  ['Ao diluir ácido sulfúrico concentrado, o procedimento seguro é:', ['adicionar o ácido à água, aos poucos.', 'adicionar a água ao ácido, de uma vez.', 'adicionar a água ao ácido, aos poucos, com o frasco fechado.', 'aquecer o ácido antes de juntar a água.', 'misturar os dois em frasco fechado.'], 'A diluição libera muito calor. A água sobre o ácido ferve e espirra.'],
  ['Com suco de açaí, a turma testa limão, sabão e água com bicarbonato e observa mudanças de cor. A atividade permite estudar:', ['indicadores naturais de acidez e basicidade.', 'a eletrólise de soluções salinas.', 'a fissão dos pigmentos vegetais do fruto.', 'a destilação de misturas.', 'a radioatividade natural dos frutos.'], 'As antocianinas mudam de cor conforme o pH. O material é barato e da região.'],
  ['A frase “compre o nosso sabonete, 100% sem química” pode ser usada em aula para:', ['discutir que toda matéria é formada por substâncias químicas.', 'provar que há produtos sem átomos.', 'mostrar que a Química só produz venenos e que é melhor evitá-la.', 'ensinar que produto natural nunca faz mal.', 'defender a proibição da propaganda na TV.'], 'A análise crítica da propaganda é letramento científico. Natural também pode ser tóxico, como a mandioca-brava crua.'],
]);
PROVA.dqu = { ap: 'prqu amqu qgeral1 qgeral2 qorg bncc cien1 meioam', mais: 'pg3' };
