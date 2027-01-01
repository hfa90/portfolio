// Conhecimentos específicos do Engenheiro Civil (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
//LIVROS
Object.assign(SUP.materiais, { dnitpav: ['Manual de Pavimentação','DNIT, 3ª edição','Livro em PDF','https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-manuais/vigentes/719_manual_de_pavimentacao.pdf'], sinapi: ['SINAPI: cálculos e parâmetros','Caixa Econômica Federal','Livro em PDF','https://www.caixa.gov.br/Downloads/sinapi-metodologia/Livro_SINAPI_Calculos_Parametros.pdf'], l14133: ['Lei nº 14.133/2021: licitações e contratos','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/lei/2021/lei-14133-1-abril-2021-791222-normaatualizada-pl.pdf'], l10257: ['Lei nº 10.257/2001: Estatuto da Cidade','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/lei/2001/lei-10257-10-julho-2001-327901-normaatualizada-pl.pdf'], l11445: ['Lei nº 11.445/2007: saneamento básico','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/lei/2007/lei-11445-5-janeiro-2007-549031-normaatualizada-pl.pdf'] });
Object.assign(SUP.pdfs, { dnitpav: [277,'fora','disponível no site oficial'], l14133: [88,'aqui','texto oficial de lei'], l10257: [18,'aqui','texto oficial de lei'], l11445: [34,'aqui','texto oficial de lei'] });
Object.assign(OBRAS, { o_dni: ['DNIT. Manual de Pavimentação', 'dnitpav'], o_pin: ['Pinto, Carlos de Sousa. Curso básico de mecânica dos solos', ''], o_611: ['NBR 6118: projeto de estruturas de concreto', ''], o_880: ['NBR 8800: estruturas de aço', ''], o_719: ['NBR 7190: estruturas de madeira', ''], o_612: ['NBR 6122: fundações', ''], o_648: ['NBR 6484: sondagem SPT', ''], o_131: ['NBR 13133: levantamento topográfico', ''], o_126: ['NBR 12655: concreto, preparo e controle', ''], o_562: ['NBR 5626 e NBR 8160: água e esgoto em edificações', ''], o_905: ['NBR 9050: acessibilidade', ''], o_sin: ['CAIXA. SINAPI: metodologias e conceitos', 'sinapi'], o_141: ['Lei nº 14.133/2021: licitações e contratos', 'l14133'], o_102: ['Lei nº 10.257/2001: Estatuto da Cidade', 'l10257'], o_114: ['Lei nº 11.445/2007: saneamento básico', 'l11445'], o_hib: ['Hibbeler, R. C. Resistência dos materiais', ''], o_mat: ['Mattos, Aldo Dórea. Planejamento e controle de obras', ''] });

assunto('ec1', 'ce', 'Topografia e terraplenagem', 'dnitpav', 'o_131 o_dni', `
# TOPOGRAFIA
Representa uma parte pequena da Terra como plana.
- PLANIMETRIA: distâncias e ângulos. ALTIMETRIA: alturas. PLANIALTIMETRIA: os dois.
- RUMO: 0 a 90 graus, a partir do norte ou do sul. AZIMUTE: 0 a 360 graus, do NORTE, sentido HORÁRIO.
- Ex.: rumo 30º SE = azimute 150º.
- POLIGONAL: fechada, apoiada ou aberta. Erro angular: soma interna = 180 x (n - 2).
# NIVELAMENTO
- GEOMÉTRICO: nível e mira; o mais preciso. TRIGONOMÉTRICO: ângulo. BAROMÉTRICO: pressão. GNSS.
- COTA do plano = cota do ponto + RÉ. Cota do novo ponto = plano - VANTE.
- CURVA DE NÍVEL: liga pontos de mesma cota. Juntas: terreno ÍNGREME. Afastadas: suave. Não se cruzam.
- DECLIVIDADE = desnível / distância horizontal.
- ESCALA 1:500: 1 cm vale 5 m.
# INSTRUMENTOS
Estação TOTAL, nível, receptor GNSS, drone, teodolito.
# TERRAPLENAGEM
CORTE, ATERRO, transporte, COMPACTAÇÃO.
- EMPOLAMENTO: o solo solto ocupa MAIS volume. Volume solto = corte x (1 + empolamento).
- CONTRAÇÃO: o compactado ocupa MENOS que no corte.
- DIAGRAMA DE BRÜCKNER: compensa corte e aterro. Trecho que sobe: corte; que desce: aterro.
- BOTA-FORA: sobra. EMPRÉSTIMO: falta.
- MOMENTO DE TRANSPORTE = volume x distância. DMT: distância média.
- Volume entre seções: (A1 + A2) / 2 x distância.
# EXEMPLO
Corte de 200 m³, empolamento 25%: transporta 250 m³. Caminhão de 10 m³: 25 viagens.
# EQUIPAMENTOS
Trator de ESTEIRAS (corta, empurra), escavadeira, carregadeira, MOTOSCRAPER (distância média), MOTONIVELADORA (acabamento), rolo PÉ DE CARNEIRO (argila), rolo LISO VIBRATÓRIO (areia, brita).
> Azimute vai de 0 a 360. Rumo não passa de 90.`, [
  ['O rumo de um alinhamento é 30º SE. Seu azimute é:', ['150º.', '30º.', '210º.', '120º.', '330º.'], 'No quadrante sudeste, azimute = 180º - rumo.'],
  ['Um corte de 200 m³ tem solo com empolamento de 25%. Em caminhões de 10 m³, serão necessárias:', ['25 viagens.', '20 viagens.', '15 viagens.', '30 viagens.', '16 viagens.'], 'Volume solto: 200 x 1,25 = 250 m³. 250 ÷ 10 = 25.'],
  ['Em planta, curvas de nível muito próximas indicam:', ['terreno íngreme.', 'terreno plano.', 'erro de desenho.', 'um lago.', 'solo argiloso.'], 'A mesma diferença de altura ocorre em pouca distância horizontal.'],
  ['Uma planta está na escala 1:500. Um muro desenhado com 6 cm mede, no terreno:', ['30 m.', '3 m.', '300 m.', '12 m.', '60 m.'], '6 cm x 500 = 3.000 cm no terreno, ou 30 m.'],
  ['Para compactar um aterro de solo argiloso, o equipamento mais indicado é o rolo:', ['pé de carneiro.', 'liso vibratório.', 'liso estático leve.', 'de pneus, só no acabamento do asfalto.', 'manual para jardim.'], 'As patas amassam o solo coesivo de baixo para cima. O liso vibratório serve aos granulares.']
]);
assunto('ec2', 'ce', 'Projeto de rodovias', 'dnitpav', 'o_dni', `
# CLASSIFICAÇÃO
- FUNCIONAL: ARTERIAL (mobilidade), COLETORA, LOCAL (acesso).
- TÉCNICA: classe 0 (via expressa) a IV. Velocidade DIRETRIZ de projeto pelo relevo.
- Administrativa: federal, estadual, municipal.
# PLANTA (horizontal)
- TANGENTES e CURVAS. Curva CIRCULAR simples: raio, ângulo central (AC), desenvolvimento D, tangente externa T = R x tg(AC/2).
- Pontos: PC (começo), PI (interseção), PT (fim).
- CURVA DE TRANSIÇÃO: CLOTOIDE. Raio muda aos poucos.
- ESTACA: 20 m. Estaca 15 + 8,00 = 308 m.
- SUPERELEVAÇÃO: inclina a pista para o lado de DENTRO da curva, contra a força centrífuga.
- RAIO MÍNIMO = V² / (127 x (e + f)). V em km/h; e, superelevação; f, atrito lateral.
- SUPERLARGURA: pista mais larga na curva.
# PERFIL (vertical)
GREIDE: rampas e curvas em PARÁBOLA. Rampa em %. CONVEXA (lombada) e CÔNCAVA (baixada). Parâmetro K.
# DISTÂNCIA DE VISIBILIDADE
- PARADA: reação (2,5 s) + frenagem.
- ULTRAPASSAGEM: maior.
# SEÇÃO TRANSVERSAL
FAIXAS, ACOSTAMENTO, sarjeta, TALUDE, faixa de domínio. ABAULAMENTO escoa a água: cerca de 2% no asfalto.
# TRÁFEGO
VMD: volume médio diário. Número N: repetições do EIXO PADRÃO de 8,2 tf (80 kN).
# AMAZÔNIA
Solo mole, chuva forte, cheia, falta de brita. Uso de solo-cimento, seixo, areia-asfalto.
> Superelevação combate a força para fora da curva. Superlargura dá espaço para o caminhão.`, [
  ['A estaca 15 + 8,00 fica a que distância do início?', ['308 m', '158 m', '300 m', '23 m', '380 m'], 'Cada estaca inteira vale 20 m: 15 x 20 = 300. Mais 8.'],
  ['A inclinação da pista para o lado interno da curva é chamada de:', ['superelevação.', 'superlargura.', 'abaulamento.', 'greide.', 'acostamento.'], 'Ela ajuda a equilibrar a força centrífuga. O abaulamento é a inclinação nos trechos retos, para a água.'],
  ['Com V = 80 km/h, superelevação de 8% e atrito lateral de 0,14, o raio mínimo é de cerca de:', ['229 m.', '120 m.', '360 m.', '64 m.', '458 m.'], 'R = 80² ÷ (127 x 0,22) = 6.400 ÷ 27,94 ≈ 229.'],
  ['A curva usada na transição entre a tangente e a curva circular é a:', ['clotoide.', 'parábola do 2º grau.', 'elipse.', 'catenária.', 'reta inclinada.'], 'Nela, o raio diminui aos poucos. A parábola é usada no perfil vertical.'],
  ['O número N, usado no projeto de pavimentos, representa:', ['as repetições do eixo padrão no período de projeto.', 'o total de veículos leves por dia.', 'a espessura da base em centímetros.', 'o número de faixas da via.', 'a umidade ótima do solo.'], 'O tráfego real é convertido em passagens de um eixo de 8,2 toneladas.']
]);
assunto('ec3', 'ce', 'Pavimentação', 'dnitpav', 'o_dni', `
# TIPOS
- FLEXÍVEL: asfalto. Camadas que se deformam juntas; a carga se espalha aos poucos.
- RÍGIDO: placas de CONCRETO. A placa absorve quase toda a tensão. Dura mais, custa mais no início.
- SEMIRRÍGIDO: base com cimento.
# CAMADAS, de baixo para cima
SUBLEITO (terreno), REFORÇO, SUB-BASE, BASE e REVESTIMENTO. REGULARIZAÇÃO acerta o subleito.
# CBR ou ISC
Resistência do solo em relação a uma BRITA PADRÃO. Limites do DNIT:
- SUBLEITO: CBR de 2% ou mais, expansão até 2%.
- SUB-BASE: 20% ou mais, expansão até 1%.
- BASE: 80% (60% para tráfego leve, N até 5 x 10⁶), expansão até 0,5%.
# DIMENSIONAMENTO
Método do DNER: usa CBR e N. COEFICIENTE DE EQUIVALÊNCIA ESTRUTURAL: concreto asfáltico 2,0; base granular 1,0. MeDiNa: método mecanístico atual.
# ASFALTO
- CAP: cimento asfáltico de petróleo. PENETRAÇÃO: quanto MENOR, mais duro.
- IMPRIMAÇÃO: sobre a BASE, para impermeabilizar e colar.
- PINTURA DE LIGAÇÃO: entre camadas ASFÁLTICAS, emulsão.
- CBUQ ou CA: misturado a quente em usina. TRATAMENTO SUPERFICIAL: ligante e agregado espalhados na pista. MICRORREVESTIMENTO.
- Ensaio MARSHALL: estabilidade, fluência, vazios.
# DEFEITOS
TRINCA (couro de jacaré: FADIGA), AFUNDAMENTO em trilha de roda, ONDULAÇÃO, PANELA (buraco), EXSUDAÇÃO (ligante na superfície), DESGASTE, escorregamento.
# AVALIAÇÃO
IRI (irregularidade), IGG, VIGA BENKELMAN e FWD (deflexão).
# CONSERVAR
Preventiva, rotineira, restauração (RECAPEAR, fresar).
# RÍGIDO
Juntas, BARRA DE TRANSFERÊNCIA (passa a carga) e BARRA DE LIGAÇÃO (segura as placas).
> Imprimação: sobre base. Pintura de ligação: entre camadas de asfalto.`, [
  ['A aplicação de material asfáltico sobre a base granular pronta, antes do revestimento, é a:', ['imprimação.', 'pintura de ligação.', 'exsudação.', 'fresagem.', 'selagem de junta.'], 'Ela dá coesão à superfície, impermeabiliza e ajuda a aderir. A pintura de ligação vai entre camadas asfálticas.'],
  ['A ordem correta das camadas do pavimento, de baixo para cima, é:', ['subleito, sub-base, base e revestimento.', 'sub-base, subleito, base e revestimento.', 'base, sub-base, subleito e revestimento.', 'subleito, base, sub-base e revestimento.', 'revestimento, base, sub-base e subleito.'], 'O reforço, quando existe, fica entre o subleito e a sub-base.'],
  ['Trincas interligadas do tipo “couro de jacaré” indicam principalmente:', ['fadiga do revestimento.', 'excesso de ligante na superfície.', 'falta de sinalização.', 'pavimento recém-construído.', 'sobra de brita na base.'], 'São causadas pela repetição de cargas. O excesso de ligante na superfície é a exsudação.'],
  ['Segundo o DNIT, a camada de base para tráfego pesado deve ter CBR mínimo de:', ['80%.', '20%.', '2%.', '40%.', '10%.'], '20% é o mínimo da sub-base e 2% do subleito.'],
  ['No pavimento rígido, a peça que passa a carga de uma placa para a outra na junta transversal é a:', ['barra de transferência.', 'barra de ligação.', 'armadura negativa.', 'tela soldada.', 'viga baldrame.'], 'É lisa e permite o movimento. A barra de ligação é nervurada e une placas lado a lado.']
]);
assunto('ec4', 'ce', 'Mecânica dos solos', 'dnitpav', 'o_pin o_648', `
# ORIGEM
RESIDUAL (fica no lugar), TRANSPORTADO (aluvião: água; coluvião: gravidade; eólico), ORGÂNICO. LATERÍTICO: tropical, vermelho, comum na Amazônia.
# FASES: sólidos, água e ar
- UMIDADE w = peso da água / peso dos SÓLIDOS.
- ÍNDICE DE VAZIOS e = vazios / SÓLIDOS. POROSIDADE n = vazios / TOTAL.
- GRAU DE SATURAÇÃO S = água / vazios.
- Peso específico natural, seco (γd = γ / (1 + w)), saturado, submerso.
# GRANULOMETRIA
Peneiramento (grossos) e SEDIMENTAÇÃO (finos). NBR 6502: argila até 0,002 mm; silte até 0,06; areia até 2; pedregulho até 60.
# ATTERBERG
- LL: limite de LIQUIDEZ. LP: de PLASTICIDADE. IP = LL - LP. Areia não tem plasticidade.
# CLASSIFICAÇÃO
SUCS: GW, SP, CL, CH, ML. HRB/AASHTO: A-1 (ótimo) a A-7 (argila). MCT: solos tropicais.
# COMPACTAÇÃO (PROCTOR, 1933)
Sai AR. Curva: UMIDADE ÓTIMA e peso seco MÁXIMO. Mais energia: peso maior, umidade ótima menor. GRAU DE COMPACTAÇÃO = seco de campo / seco máximo.
# ADENSAMENTO
Sai ÁGUA, lento, em ARGILA saturada. Gera RECALQUE.
# TENSÕES (TERZAGHI)
TENSÃO EFETIVA = TOTAL - PORO-PRESSÃO. Ela comanda a resistência.
# ÁGUA
DARCY: Q = k x i x A. Areia: k alto. Argila: k baixo. PIPING, areia movediça. Poço, ponteira filtrante.
# RESISTÊNCIA
MOHR-COULOMB: τ = c + σ x tg φ. Ensaio de cisalhamento DIRETO, TRIAXIAL, simples, palheta (VANE).
# EMPUXO
ATIVO (o muro cede; menor), REPOUSO, PASSIVO (o muro empurra; maior).
# SPT (NBR 6484)
Martelo de 65 kg, queda de 75 cm. N = golpes dos últimos 30 cm, dos 45.
> Compactação tira ar. Adensamento tira água.`, [
  ['Uma amostra pesa 230 g úmida e 200 g seca. A umidade é:', ['15%.', '13%.', '30%.', '87%.', '11,5%.'], '30 g de água ÷ 200 g de sólidos. Dividir por 230 é o erro comum.'],
  ['No SPT, os golpes para cravar 15 cm, 15 cm e 15 cm foram 4, 6 e 8. O valor de N é:', ['14.', '18.', '10.', '8.', '6.'], 'Somam-se os dois últimos trechos: 6 + 8. O primeiro é descartado.'],
  ['A tensão efetiva em um ponto do solo saturado é igual:', ['à tensão total menos a poro-pressão.', 'à tensão total mais a poro-pressão.', 'à poro-pressão.', 'ao peso específico da água.', 'à coesão do solo.'], 'É o princípio de Terzaghi. Quando a água sobe, a tensão efetiva cai e o solo perde resistência.'],
  ['O recalque lento de um prédio sobre argila mole saturada é explicado:', ['pelo adensamento, com saída de água dos vazios.', 'pela compactação, com saída de ar.', 'pela evaporação do cimento.', 'pela dilatação do aço.', 'pela capilaridade na areia.'], 'A argila tem baixa permeabilidade: a água sai aos poucos, por meses ou anos.'],
  ['O peso específico seco máximo no laboratório foi 18 kN/m³, e o de campo, 17,1 kN/m³. O grau de compactação é:', ['95%.', '105%.', '90%.', '98%.', '85%.'], '17,1 ÷ 18 = 0,95. Muitas especificações pedem 95% ou 100%.']
]);
assunto('ec5', 'ce', 'Fundações e técnicas de construção', 'sinapi', 'o_612 o_648 o_905', `
# SERVIÇOS INICIAIS
Sondagem, limpeza, CANTEIRO (NR-18), tapume, LOCAÇÃO com gabarito (tabela ou cavalete), por EIXOS.
# FUNDAÇÕES (NBR 6122)
- RASA (direta): carga pela BASE. SAPATA (isolada, corrida, associada), BLOCO (sem armadura), RADIER (laje única).
- PROFUNDA: ponta e ATRITO LATERAL. ESTACA e TUBULÃO (desce gente, pelo menos na etapa final; base alargada).
 - CRAVADAS: pré-moldada, metálica, madeira, FRANKI. NEGA: penetração nos últimos golpes.
 - ESCAVADAS: STRAUSS, HÉLICE CONTÍNUA (concreto pela haste, rápida, sem vibração), raiz.
- Solo mole e carga alta: profunda.
# ESCORAMENTO e FORMAS
Prazo de retirada depende da resistência. Comum: laterais 3 dias; fundo com escora 14; fundo sem escora 21.
# ALVENARIA
VEDAÇÃO (não recebe carga) e ESTRUTURAL (não pode cortar parede). Juntas de 1 cm, desencontradas. VERGA sobre o vão, CONTRAVERGA sob a janela: evitam trinca. ENCUNHAMENTO no alto.
# REVESTIMENTO
CHAPISCO (aderência), EMBOÇO (regulariza), REBOCO (acabamento). Contrapiso, cerâmica com junta.
# COBERTURA
Inclinação mínima: cerâmica cerca de 30%; fibrocimento e metálica, menor. TESOURA, TERÇA, CAIBRO, RIPA.
# IMPERMEABILIZAÇÃO
RÍGIDA (argamassa; fundação, caixa enterrada) e FLEXÍVEL (MANTA; laje, movimento). Teste com água por 72 HORAS.
# INSTALAÇÕES
ÁGUA FRIA (NBR 5626): pressão dinâmica mínima. ESGOTO (NBR 8160): FECHO HÍDRICO de 5 cm no sifão, ventilação, caixa de gordura, inclinação de 2% até DN 75 e 1% do DN 100 em diante.
# ACESSIBILIDADE (NBR 9050)
RAMPA até 8,33%; porta com 80 cm livres; giro de 1,50 m; corredor; corrimão em duas alturas.
# PATOLOGIA
TRINCA a 45º: recalque. CORROSÃO da armadura: falta de cobrimento. EFLORESCÊNCIA: sal e água.
> Verga vai em cima do vão. Contraverga, embaixo.`, [
  ['Para evitar trinca no canto inferior de uma janela, deve-se executar:', ['a contraverga.', 'a verga.', 'o encunhamento.', 'a viga baldrame.', 'o rufo.'], 'A verga fica sobre o vão. A contraverga fica sob a janela e passa dos dois lados.'],
  ['A estaca em que o concreto é injetado pela haste do trado, durante a retirada, é a:', ['hélice contínua.', 'Franki.', 'Strauss.', 'pré-moldada.', 'de madeira.'], 'É rápida e quase não vibra. Precisa de terreno com acesso para máquina pesada.'],
  ['Uma rampa precisa vencer 0,50 m de desnível com inclinação máxima de 8,33%. O comprimento horizontal mínimo é de cerca de:', ['6,0 m.', '4,2 m.', '8,3 m.', '5,0 m.', '12,0 m.'], '0,50 ÷ 0,0833 ≈ 6,0 m. Patamares entram à parte.'],
  ['O fecho hídrico do sifão serve para:', ['impedir a passagem de gases do esgoto.', 'aumentar a pressão da água.', 'reter a gordura da pia.', 'medir o consumo.', 'evitar o golpe de aríete.'], 'A coluna de água, de pelo menos 5 cm, bloqueia o cheiro. A ventilação evita que ela seja sugada.'],
  ['Para impermeabilizar uma laje de cobertura, sujeita a dilatação, é mais indicada:', ['a manta asfáltica.', 'a argamassa rígida.', 'a pintura a cal.', 'o gesso.', 'o chapisco.'], 'O sistema flexível acompanha o movimento da estrutura.']
]);
assunto('ec6', 'ce', 'Materiais de construção', 'sinapi', 'o_126 o_611', `
# AGLOMERANTES
- AÉREO: endurece no ar. CAL (com gás carbônico), GESSO.
- HIDRÁULICO: endurece com água e resiste a ela. CIMENTO PORTLAND.
# CIMENTO (NBR 16697)
CLÍNQUER + GESSO (controla a PEGA). Tipos: CP I; CP II (E, Z, F); CP III (ALTO-FORNO: escória, menos calor); CP IV (POZOLÂNICO: agressivo); CP V-ARI (ALTA RESISTÊNCIA INICIAL: pré-moldado); RS: resistente a SULFATO. Classe 32: 32 MPa aos 28 dias.
Armazenar: pilha de até 10 sacos, sobre estrado, longe da parede.
# AGREGADOS
MIÚDO: passa na peneira 4,75 mm. GRAÚDO: fica retido. MÓDULO DE FINURA. INCHAMENTO da areia úmida.
# CONCRETO
- FATOR ÁGUA/CIMENTO (ABRAMS): mais água, MENOS resistência e durabilidade.
- SLUMP (abatimento): CONSISTÊNCIA.
- CURA: manter úmido; evita fissura.
- Propriedades fresco: trabalhabilidade, SEGREGAÇÃO, EXSUDAÇÃO. Endurecido: fck aos 28 DIAS.
- ADITIVO: plastificante, retardador (calor de Manaus), acelerador, incorporador de ar.
- TRAÇO 1 : 2 : 3 : 0,5 = cimento, areia, brita, água.
- fck: resistência que 95% dos resultados alcançam. fcj = fck + 1,65 x Sd.
# AÇO
CA-25 (liso), CA-50 (nervurado), CA-60 (fio). O número é o ESCOAMENTO em kgf/mm²: CA-50 = 500 MPa.
# MADEIRA
ANISOTRÓPICA. Resiste mais PARALELA às fibras. Umidade de referência: 12%.
# CERÂMICA e OUTROS
Bloco cerâmico, de concreto; porcelanato (absorção até 0,5%); vidro temperado e laminado.
# ENSAIOS
COMPRESSÃO de corpo de prova, tração na flexão e diametral; ESCLEROMETRIA e ultrassom (sem destruir).
> Mais água no concreto facilita o trabalho, mas enfraquece. Use aditivo.`, [
  ['O pedreiro pôs mais água no concreto para facilitar o lançamento, sem mudar o cimento. O efeito é:', ['queda da resistência.', 'aumento da resistência.', 'resistência igual e pega mais rápida.', 'redução da porosidade.', 'aumento da durabilidade.'], 'Pela lei de Abrams, a resistência cai quando a relação água/cimento sobe.'],
  ['O ensaio de abatimento do tronco de cone (slump) mede:', ['a consistência do concreto fresco.', 'a resistência à compressão.', 'o teor de ar.', 'a dureza do agregado.', 'a retração após 28 dias.'], 'É feito na chegada do caminhão, para aceitar ou não o concreto fresco.'],
  ['Com traço em massa 1 : 2 : 3 : 0,5 e 50 kg de cimento, as quantidades de areia, brita e água são:', ['100 kg, 150 kg e 25 L.', '50 kg, 100 kg e 25 L.', '100 kg, 150 kg e 50 L.', '150 kg, 100 kg e 25 L.', '200 kg, 300 kg e 50 L.'], 'Multiplica-se cada parte por 50. Um litro de água pesa 1 kg.'],
  ['Para peças pré-moldadas que precisam ser desformadas logo, o cimento mais indicado é o:', ['CP V-ARI.', 'CP III.', 'CP IV.', 'CP II-Z.', 'CP I-S.'], 'Ele ganha resistência nos primeiros dias. CP III e CP IV são mais lentos e liberam menos calor.'],
  ['Em barra de aço CA-50, o número 50 indica:', ['a resistência de escoamento, em kgf/mm².', 'o diâmetro, em milímetros.', 'o teor de carbono.', 'o comprimento da barra, em metros.', 'a massa por metro.'], 'Corresponde a 500 MPa. A barra CA-50 é nervurada, para aderir ao concreto.']
]);
assunto('ec7', 'ce', 'Orçamento, planejamento e licitação de obras', 'sinapi l14133', 'o_mat o_sin o_141', `
# ORÇAMENTO
- CUSTO DIRETO: material, mão de obra, equipamento. INDIRETO: administração, canteiro.
- COMPOSIÇÃO UNITÁRIA: quanto de cada insumo por unidade. SINAPI (edificação) e SICRO (rodovia).
- ENCARGOS SOCIAIS sobre a mão de obra.
- BDI: administração central, risco, seguro, garantia, financeiro, LUCRO e tributos. PREÇO = CUSTO x (1 + BDI).
- PARAMÉTRICO (CUB por m²), preliminar e ANALÍTICO.
# CURVA ABC
Ordena pelo VALOR. Faixa A: poucos itens, cerca de 70% a 80% do custo. Nela se negocia.
# CURVA S
Avanço ACUMULADO no tempo: começa devagar, acelera, termina devagar.
# CRONOGRAMA
- GANTT: barras. FÍSICO-FINANCEIRO: avanço e dinheiro.
- REDE PERT/CPM. CAMINHO CRÍTICO: o mais LONGO; FOLGA ZERO. Atrasou ali, atrasa a obra.
- FOLGA TOTAL = fim mais tarde - fim mais cedo.
- PERT: três tempos. Esperado = (otimista + 4 x provável + pessimista) / 6. CPM: um tempo.
# EAP
Divide a obra em partes. PRODUTIVIDADE: homem-hora por unidade.
# LEI Nº 14.133/2021
- ESTUDO TÉCNICO PRELIMINAR, ANTEPROJETO, PROJETO BÁSICO, PROJETO EXECUTIVO.
- OBRA e serviço ESPECIAL de engenharia: CONCORRÊNCIA. Serviço COMUM: PREGÃO pode.
- REGIMES: empreitada por preço UNITÁRIO, GLOBAL, INTEGRAL (pronta para uso), tarefa, contratação INTEGRADA (o contratado faz projeto básico e executivo), SEMI-INTEGRADA (só o executivo), fornecimento e serviço associado.
- ACRÉSCIMO até 25%; REFORMA, até 50%.
- Recebimento PROVISÓRIO e DEFINITIVO. MATRIZ DE RISCOS. Proposta abaixo de 75% do orçado: INEXEQUÍVEL em obra.
- Responsabilidade por solidez: CINCO ANOS, no mínimo.
# CONTROLE
MEDIÇÃO, DIÁRIO DE OBRA, fiscal, ART.
> Caminho crítico é o mais longo, não o mais curto.`, [
  ['Uma rede tem os caminhos A-C-E, com 18 dias; A-D-E, com 22; e B-D-E, com 20. O caminho crítico é:', ['A-D-E.', 'A-C-E.', 'B-D-E.', 'A-C-E e B-D-E.', 'nenhum deles.'], 'É o de maior duração, 22 dias. As atividades dele não têm folga.'],
  ['No PERT, com tempos otimista de 4 dias, provável de 6 e pessimista de 14, o tempo esperado é:', ['7 dias.', '8 dias.', '6 dias.', '9 dias.', '24 dias.'], '(4 + 4 x 6 + 14) ÷ 6 = 42 ÷ 6 = 7.'],
  ['O custo direto e indireto da obra é R$ 400.000,00 e o BDI é de 25%. O preço de venda é:', ['R$ 500.000,00.', 'R$ 425.000,00.', 'R$ 533.333,33.', 'R$ 300.000,00.', 'R$ 450.000,00.'], 'Preço = custo x (1 + BDI) = 400.000 x 1,25.'],
  ['Na contratação integrada, prevista na Lei nº 14.133/2021, o contratado elabora:', ['os projetos básico e executivo e executa a obra.', 'só o projeto executivo.', 'apenas o orçamento da administração.', 'só a fiscalização da obra.', 'o edital da própria licitação.'], 'A administração entrega o anteprojeto. Na semi-integrada, ela já entrega o projeto básico.'],
  ['Em um contrato de reforma de escola, o acréscimo unilateral pode chegar a:', ['50% do valor inicial atualizado.', '25% do valor inicial atualizado.', '100% do valor inicial atualizado.', '10% do valor inicial atualizado.', '75% do valor inicial atualizado.'], '25% é a regra para obras, serviços e compras. Reforma tem limite maior para acréscimo.']
]);
assunto('ec8', 'ce', 'Estática e resistência dos materiais', '', 'o_hib', `
# EQUILÍBRIO
Soma das forças = 0 (x e y) e soma dos MOMENTOS = 0.
# APOIOS
- 1º gênero (ROLETE): 1 reação. 2º (PINO): 2. 3º (ENGASTE): 3.
- HIPOSTÁTICA: se move. ISOSTÁTICA: 3 equações resolvem. HIPERESTÁTICA: apoios a mais.
# VIGA BIAPOIADA, vão L
- Carga distribuída q: reações qL/2; momento máximo qL²/8, no MEIO.
- Carga P no meio: reações P/2; momento PL/4.
# BALANÇO
- q: qL²/2 no engaste. P na ponta: PL.
# DIAGRAMAS
Cortante ZERO: momento MÁXIMO. Carga distribuída: cortante reto, momento em parábola.
# TENSÃO e DEFORMAÇÃO
- NORMAL σ = F / A. CISALHAMENTO τ = V / A.
- HOOKE: σ = E x ε. ALONGAMENTO δ = F x L / (E x A).
- Módulo E: aço 200 a 210 GPa; concreto cerca de 20 a 30 GPa.
- POISSON: encurta de lado quando estica.
- Diagrama do aço: ELÁSTICO, ESCOAMENTO, encruamento, estricção, ruptura. DÚCTIL avisa; FRÁGIL não.
- DILATAÇÃO ΔL = α x L x ΔT.
# FLEXÃO
σ = M x y / I = M / W. Retângulo: I = b x h³ / 12; W = b x h² / 6. Dobrar a ALTURA: W quatro vezes maior.
Linha neutra: tensão zero. Cortante máximo ali: 1,5 x V / A.
# TORÇÃO
Eixo circular: τ = T x r / J.
# FLAMBAGEM (EULER)
Pcr = π² x E x I / (Lf)². Lf: biapoiada 1,0 L; engaste e livre 2,0 L; biengastada 0,5 L; engaste e pino 0,7 L. Coluna ESBELTA flamba.
# TRELIÇA
Barras com força NORMAL só. Método dos NÓS e de RITTER (seções).
> Carga distribuída: qL²/8. Carga no meio: PL/4.`, [
  ['Uma viga biapoiada de 6 m recebe carga distribuída de 10 kN/m. O momento fletor máximo é:', ['45 kN.m.', '90 kN.m.', '60 kN.m.', '15 kN.m.', '180 kN.m.'], 'Momento máximo no meio do vão: qL²/8 = 10 x 36 ÷ 8 = 45.'],
  ['Uma barra de 500 mm² recebe tração de 100 kN. A tensão normal é:', ['200 MPa.', '20 MPa.', '50 MPa.', '500 MPa.', '2 MPa.'], '100.000 N ÷ 500 mm² = 200 N/mm², ou 200 MPa.'],
  ['Mantida a largura e dobrada a altura de uma viga retangular, o módulo de resistência à flexão fica:', ['quatro vezes maior.', 'duas vezes maior.', 'oito vezes maior.', 'igual.', 'metade.'], 'W = b x h²/6: a altura entra ao quadrado. O momento de inércia seria oito vezes maior.'],
  ['Uma coluna engastada na base e livre no topo tem comprimento de flambagem igual a:', ['2 vezes o comprimento real.', 'metade do comprimento real.', 'o comprimento real.', '0,7 vez o comprimento real.', '4 vezes o comprimento real.'], 'É o caso mais desfavorável. A carga crítica cai para um quarto da biapoiada.'],
  ['No diagrama de uma viga, o momento fletor é máximo na seção em que o esforço cortante:', ['é nulo ou muda de sinal.', 'é máximo.', 'é igual à carga.', 'é constante.', 'é igual à reação.'], 'O cortante é a derivada do momento. Onde ela zera, há um ponto extremo.']
]);
assunto('ec9', 'ce', 'Análise estrutural', '', 'o_hib o_611', `
# SISTEMAS
Viga, PÓRTICO (viga e pilar com nó rígido), GRELHA (viga no plano com carga perpendicular), ARCO (compressão), TRELIÇA, CABO (tração).
# GRAU HIPERESTÁTICO
Pórtico plano: reações + ligações internas - equações. Viga biengastada: 6 - 3 = 3.
- Vantagem do hiperestático: momento e flecha MENORES, reserva. Desvantagem: sente RECALQUE de apoio e TEMPERATURA.
- Isostática: recalque não gera esforço.
# VIGA BIENGASTADA
- q: momento nos engastes qL²/12; no meio qL²/24. P no meio: PL/8 em todos.
- Viga engastada e apoiada, q: qL²/8 no engaste.
# MÉTODOS
- FORÇAS: incógnitas são as reações a mais. Compatibilidade.
- DESLOCAMENTOS (rigidez): incógnitas são giros e deslocamentos dos nós. Base dos PROGRAMAS.
- CROSS: distribuição de momentos.
- PRINCÍPIO DOS TRABALHOS VIRTUAIS: acha deslocamento.
# FLECHA
- Biapoiada, q: 5qL⁴ / (384EI). P no meio: PL³ / (48EI).
- Balanço, q: qL⁴ / (8EI). P na ponta: PL³ / (3EI).
Dobrar o vão com carga distribuída: flecha 16 vezes maior.
# LINHA DE INFLUÊNCIA
Efeito em UMA seção quando a carga ANDA. Serve à PONTE. Não confundir com diagrama.
# AÇÕES (NBR 8681)
PERMANENTE (peso próprio), VARIÁVEL (uso, vento), EXCEPCIONAL. Combinações no ELU e no ELS.
- ELU: ruína, colapso. ELS: uso: fissura, flecha, vibração.
# ESTABILIDADE GLOBAL
Coeficiente GAMA-Z: até 1,10, NÓS FIXOS. Acima, efeito de 2ª ORDEM.
> Hiperestática sofre com recalque e calor. Isostática, não.`, [
  ['Um dos apoios de uma viga sofre recalque. Surgem esforços internos por causa disso se a viga for:', ['hiperestática.', 'isostática.', 'hipostática.', 'biapoiada simples.', 'em balanço.'], 'Na isostática, a viga só se acomoda. Na hiperestática, o vínculo a mais impede e gera esforço.'],
  ['Mantidos a seção e o material, dobrar o vão de uma viga biapoiada com carga distribuída multiplica a flecha por:', ['16.', '2.', '4.', '8.', '32.'], 'A flecha depende de L⁴, e 2⁴ = 16.'],
  ['A linha de influência é usada para:', ['saber o efeito de uma carga móvel em uma seção fixa.', 'desenhar o momento de uma carga fixa em toda a viga.', 'medir a umidade do concreto.', 'calcular a área de forma.', 'definir o traço da argamassa.'], 'É essencial em pontes, em que o veículo muda de posição.'],
  ['Fissura excessiva em uma laje, sem risco de ruína, é verificação de estado-limite:', ['de serviço.', 'último.', 'de fadiga plástica.', 'de colapso progressivo.', 'de flambagem.'], 'O ELS trata de uso, aparência e durabilidade. O ELU, da segurança contra a ruína.'],
  ['Uma viga biengastada com carga distribuída q e vão L tem, nos engastes, momento de:', ['qL²/12.', 'qL²/8.', 'qL²/2.', 'qL²/24.', 'qL/2.'], 'No meio do vão o valor é qL²/24. A biapoiada teria qL²/8 no meio.']
]);
assunto('ec10', 'ce', 'Concreto armado, aço e madeira', '', 'o_611 o_880 o_719', `
# CONCRETO ARMADO (NBR 6118)
Concreto resiste à COMPRESSÃO; aço, à TRAÇÃO. Funcionam juntos por ADERÊNCIA e dilatação parecida.
- fcd = fck / 1,4. fyd = fyk / 1,15. Ações: 1,4.
- CLASSE DE AGRESSIVIDADE: I rural (fraca), II urbana (moderada), III marinha ou industrial, IV respingo de maré. Define COBRIMENTO, fck mínimo e relação a/c. Classe II: fck 25 MPa, viga e pilar com 30 mm, laje com 25 mm.
- DOMÍNIOS: 2 (aço esticado), 3 (ideal: aço escoa e concreto no limite, DÚCTIL), 4 (frágil, sem aviso), 5 (compressão).
- VIGA: armadura longitudinal (flexão), ESTRIBO (cortante), armadura de pele (altura acima de 60 cm). Largura mínima: 12 cm.
- PILAR: menor dimensão 19 cm (14 com coeficiente). Armadura de 0,4% a 8% (com emenda).
- LAJE maciça: piso 8 cm; cobertura 7; balanço 10. Armada em UMA direção: vão maior / menor acima de 2.
- NEGATIVA: em cima, nos apoios. POSITIVA: embaixo, no vão.
- Diagrama PARÁBOLA-RETÂNGULO; encurtamento último 3,5 por mil até C50.
- ANCORAGEM e TRANSPASSE.
# PROTENDIDO
Cabos ativos comprimem a peça antes da carga. PRÉ-TRAÇÃO e PÓS-TRAÇÃO. Vãos grandes.
# AÇO (NBR 8800)
Estado-limite: escoamento, ruptura da seção líquida (furos), FLAMBAGEM global, LOCAL e LATERAL com torção. Ligação por SOLDA e PARAFUSO. ASTM A36: 250 MPa. Cuidado com fogo e corrosão.
# MADEIRA (NBR 7190, revisada em 2022)
Conífera e folhosa. kmod: duração da carga, UMIDADE. Resiste menos PERPENDICULAR às fibras. Tratar contra cupim; ligação com prego, parafuso, cavilha.
> Estribo é para cortante. Barra longitudinal é para flexão.`, [
  ['Em uma viga contínua, sobre o apoio do meio, a armadura principal de flexão fica:', ['na parte de cima.', 'na parte de baixo.', 'só nas laterais.', 'no centro da seção.', 'apenas nos estribos.'], 'Ali o momento é negativo e a tração está em cima. No vão, é embaixo.'],
  ['Para concreto com fck de 28 MPa, a resistência de cálculo à compressão, com coeficiente 1,4, é:', ['20 MPa.', '39,2 MPa.', '24,3 MPa.', '28 MPa.', '14 MPa.'], 'Divide-se pelo coeficiente do concreto: fcd = 28 ÷ 1,4 = 20.'],
  ['O dimensionamento no domínio 3 é desejável porque a peça:', ['escoa o aço e avisa antes de romper.', 'rompe sem aviso, com economia de aço.', 'trabalha só à tração.', 'dispensa os estribos.', 'não fissura em nenhum caso.'], 'A ruptura é dúctil, com fissura e flecha visíveis. No domínio 4, é frágil.'],
  ['Uma laje tem vãos de 3 m e 7 m. Ela é armada:', ['em uma direção, pois 7/3 é maior que 2.', 'em duas direções, pois os vãos são diferentes.', 'em uma direção, pois 7/3 é menor que 2.', 'sem armadura no vão menor.', 'só na direção de 7 m.'], 'Com relação acima de 2, a carga vai quase toda pelo vão menor, onde fica a armadura principal.'],
  ['A resistência da madeira à compressão é maior quando a carga atua:', ['paralela às fibras.', 'perpendicular às fibras.', 'sobre um nó.', 'em peça úmida.', 'em peça atacada por cupim.'], 'A madeira é anisotrópica: as propriedades mudam conforme a direção.']
]);
assunto('ec11', 'ce', 'Estatuto da Cidade e planejamento urbano', 'l10257 cf143', 'o_102', `
# BASE
Constituição, arts. 182 e 183. Lei nº 10.257/2001. FUNÇÃO SOCIAL da cidade e da propriedade.
# DIRETRIZES
Cidade sustentável, GESTÃO DEMOCRÁTICA, cooperação, planejamento, infraestrutura, justa distribuição de ônus e benefícios, regularização fundiária.
# PLANO DIRETOR
Instrumento BÁSICO. LEI MUNICIPAL. Revisão pelo menos a cada DEZ ANOS. Abrange TODO o município, urbano e rural.
OBRIGATÓRIO:
- mais de 20 MIL HABITANTES;
- região metropolitana;
- quem quer usar o parcelamento compulsório;
- área de interesse TURÍSTICO;
- grande empreendimento com impacto regional;
- área com risco de DESLIZAMENTO ou INUNDAÇÃO.
Mais de 500 mil habitantes: plano de TRANSPORTE integrado.
# IMÓVEL SEM USO: sequência
1 PARCELAMENTO, EDIFICAÇÃO ou UTILIZAÇÃO compulsórios; 2 IPTU PROGRESSIVO no tempo, até 15%, por cinco anos; 3 DESAPROPRIAÇÃO com títulos da dívida pública, em até 10 anos.
# OUTROS INSTRUMENTOS
- USUCAPIÃO ESPECIAL urbana: até 250 m², CINCO ANOS, moradia, sem outro imóvel. COLETIVA também. Não vale em imóvel PÚBLICO.
- DIREITO DE SUPERFÍCIE: usar o terreno de outro, por escritura.
- PREEMPÇÃO: preferência do MUNICÍPIO na compra.
- OUTORGA ONEROSA: pagar para construir acima do COEFICIENTE básico.
- TRANSFERÊNCIA do direito de construir: imóvel tombado.
- OPERAÇÃO URBANA CONSORCIADA.
- EIV: Estudo de Impacto de VIZINHANÇA. Não substitui o EIA.
# PARCELAMENTO (Lei nº 6.766/1979)
LOTEAMENTO: abre rua nova. DESMEMBRAMENTO: usa rua existente. Lote mínimo de 125 m². Vedado em terreno alagadiço sem drenagem e em declividade de 30% ou mais, salvo exigências.
# TAXA DE OCUPAÇÃO x COEFICIENTE
TAXA: projeção / terreno. COEFICIENTE: área total construída / terreno.
> Primeiro obriga a usar, depois aumenta o IPTU, só então desapropria.`, [
  ['O plano diretor é obrigatório para cidades com mais de:', ['20 mil habitantes.', '50 mil habitantes.', '100 mil habitantes.', '10 mil habitantes.', '500 mil habitantes.'], 'Há outros casos, como área turística ou de risco. Acima de 500 mil, exige-se plano de transporte.'],
  ['Em um terreno de 500 m², a casa tem dois andares de 150 m² cada, um sobre o outro. A taxa de ocupação e o coeficiente de aproveitamento são:', ['30% e 0,6.', '60% e 0,3.', '30% e 0,3.', '60% e 0,6.', '15% e 0,6.'], 'Projeção de 150 ÷ 500 = 30%. Área total de 300 ÷ 500 = 0,6.'],
  ['O dono de um terreno vazio no centro foi notificado para construir e não cumpriu. O próximo passo do município é:', ['o IPTU progressivo no tempo.', 'a desapropriação imediata, sem pagar.', 'a usucapião em favor do município.', 'o direito de preempção.', 'a prisão do proprietário.'], 'A desapropriação com títulos só vem depois de cinco anos de IPTU progressivo.'],
  ['O instrumento que permite construir acima do coeficiente básico, mediante pagamento, é a:', ['outorga onerosa do direito de construir.', 'usucapião especial.', 'transferência gratuita de área.', 'servidão de passagem.', 'concessão de uso especial.'], 'O dinheiro vai para habitação, áreas verdes e outros fins do Estatuto.'],
  ['A usucapião especial urbana exige, entre outros pontos:', ['posse por cinco anos de área de até 250 m², para moradia.', 'posse por um ano de qualquer área.', 'contrato registrado com o dono.', 'que o imóvel seja público.', 'que a família tenha outra casa.'], 'A Constituição não permite usucapião de imóvel público.']
]);
assunto('ec12', 'ce', 'Hidráulica e hidrologia', 'l11445', 'o_562', `
# HIDROSTÁTICA
- PRESSÃO p = γ x h. 10 m de água = 100 kPa = 1 kgf/cm² = 10 mca.
- STEVIN: depende só da altura. PASCAL: pressão se transmite. ARQUIMEDES: empuxo = peso do líquido deslocado.
# HIDRODINÂMICA
- CONTINUIDADE: Q = A x V. Área menor, velocidade maior.
- BERNOULLI: z + p/γ + V²/2g = constante, menos as PERDAS.
- REYNOLDS: LAMINAR até 2.000 (ou 2.300); TURBULENTO acima de 4.000.
# PERDA DE CARGA
- DISTRIBUÍDA: no tubo. DARCY-WEISBACH: f x (L/D) x V²/2g. HAZEN-WILLIAMS: água, tubo acima de 50 mm.
- LOCALIZADA: curva, registro.
- Tubo mais fino e mais comprido: perda maior.
# BOMBAS
ALTURA MANOMÉTRICA = desnível + perdas. Potência P = γ x Q x Hm / η.
- CAVITAÇÃO: bolhas por pressão baixa na SUCÇÃO. Evitar: NPSH disponível MAIOR que o requerido.
- SÉRIE: soma altura. PARALELO: soma vazão.
- GOLPE DE ARÍETE: fechamento rápido.
# CANAIS
MANNING: V = (1/n) x R^(2/3) x I^(1/2). RAIO HIDRÁULICO = área molhada / PERÍMETRO molhado. FROUDE: menor que 1, fluvial; maior, torrencial. Ressalto.
# HIDROLOGIA
- CICLO: evaporação, chuva, infiltração, escoamento.
- BACIA: área que drena para um ponto. DIVISOR de águas.
- CHUVA: INTENSIDADE, DURAÇÃO, FREQUÊNCIA. TEMPO DE RETORNO T: probabilidade anual = 1/T.
- TEMPO DE CONCENTRAÇÃO: o ponto mais distante contribui.
- MÉTODO RACIONAL: Q = C x i x A (bacia PEQUENA). C: impermeável perto de 1.
 - Q (m³/s) = C x i (mm/h) x A (km²) / 3,6.
- HIDROGRAMA UNITÁRIO: bacia maior.
- Lei nº 9.433/1997: água é bem PÚBLICO; BACIA é a unidade; OUTORGA; prioridade em escassez: consumo humano e de animais.
> Bomba em série soma altura. Em paralelo, soma vazão.`, [
  ['A pressão no fundo de um reservatório com 8 m de água é de cerca de:', ['80 kPa.', '8 kPa.', '800 kPa.', '0,8 kPa.', '18 kPa.'], 'p = 10 kN/m³ x 8 m = 80 kPa. A forma do reservatório não importa.'],
  ['Uma bacia de 1,8 km², com C = 0,5 e chuva de 60 mm/h, tem vazão, pelo método racional, de:', ['15 m³/s.', '54 m³/s.', '30 m³/s.', '7,5 m³/s.', '150 m³/s.'], 'Método racional: Q = C x i x A ÷ 3,6 = 0,5 x 60 x 1,8 ÷ 3,6 = 15.'],
  ['Duas bombas iguais ligadas em série, na mesma vazão, resultam em:', ['soma das alturas manométricas.', 'soma das vazões, na mesma altura.', 'metade da altura.', 'vazão quatro vezes maior.', 'nenhuma mudança.'], 'Em paralelo é que se somam as vazões.'],
  ['Para evitar a cavitação, é preciso que:', ['o NPSH disponível seja maior que o requerido.', 'o NPSH disponível seja menor que o requerido.', 'a sucção seja a mais longa possível.', 'a bomba fique no ponto mais alto.', 'a água esteja mais quente.'], 'Sucção curta, tubo largo e bomba perto do nível da água ajudam.'],
  ['Uma chuva com tempo de retorno de 25 anos tem probabilidade de ser igualada ou superada, em um ano qualquer, de:', ['4%.', '25%.', '2,5%.', '40%.', '0,25%.'], '1 ÷ 25 = 0,04. Ela pode ocorrer em dois anos seguidos.']
]);
assunto('ec13', 'ce', 'Saneamento e drenagem', 'l11445', 'o_114 o_562', `
# LEI Nº 11.445/2007 (mudada pela Lei nº 14.026/2020, novo marco)
SANEAMENTO BÁSICO tem QUATRO serviços: ÁGUA, ESGOTO, LIMPEZA URBANA e resíduos, DRENAGEM.
- METAS até 31/12/2033: 99% da população com ÁGUA e 90% com coleta e tratamento de ESGOTO.
- Contrato de programa novo: VEDADO. Precisa de LICITAÇÃO. Regionalização. ANA edita normas de referência.
- Princípios: universalização, integralidade, controle social.
# ÁGUA
Manancial, CAPTAÇÃO, ADUÇÃO, TRATAMENTO, RESERVAÇÃO, DISTRIBUIÇÃO.
- ETA convencional: COAGULAÇÃO, FLOCULAÇÃO, DECANTAÇÃO, FILTRAÇÃO, DESINFECÇÃO, FLUORETAÇÃO, correção de pH.
- Consumo: Q = P x q x K1 x K2 / 86.400. K1 = 1,2 (dia); K2 = 1,5 (hora).
- Rede RAMIFICADA (um caminho) ou MALHADA.
- Turbidez, cor, pH, COLIFORMES. Portaria GM/MS nº 888/2021.
# ESGOTO
SEPARADOR ABSOLUTO: esgoto longe da chuva. Coeficiente de RETORNO 0,8. Coletor, interceptor, emissário, ELEVATÓRIA, POÇO DE VISITA. Por gravidade; tensão trativa mínima.
- TRATAMENTO: PRELIMINAR (grade, areia), PRIMÁRIO (decantar), SECUNDÁRIO (BIOLÓGICO, tira DBO), TERCIÁRIO (nutrientes, patogênicos).
- LAGOA, LODO ATIVADO, UASB (sem oxigênio). FOSSA SÉPTICA e sumidouro: fora da rede.
- DBO: oxigênio para decompor matéria orgânica. Alta: poluído.
# RESÍDUOS: Lei nº 12.305/2010
Não gerar, reduzir, reutilizar, reciclar, tratar, dispor REJEITO. ATERRO SANITÁRIO: manta, chorume, gás. Lixão é proibido.
# DRENAGEM
- MICRO: SARJETA, BOCA DE LOBO, galeria, poço de visita. MACRO: canal, córrego.
- URBANIZAR aumenta o PICO da cheia e ADIANTA o tempo.
- SUSTENTÁVEL: piso permeável, trincheira, telhado verde, RESERVATÓRIO de detenção (piscinão).
- PROFUNDA em estrada: dreno baixa o lençol. BUEIRO, sarjeta de crista.
> Coagular é no início, com produto químico. Flocular junta os flocos. Decantar faz descer.`, [
  ['O saneamento básico, pela Lei nº 11.445/2007, inclui:', ['água, esgoto, resíduos sólidos e drenagem urbana.', 'água, energia, gás e telefone.', 'só água e esgoto.', 'esgoto, transporte e iluminação.', 'água, esgoto, saúde e habitação.'], 'São quatro componentes. Drenagem e limpeza urbana costumam ser esquecidas.'],
  ['A meta do novo marco para coleta e tratamento de esgoto até o fim de 2033 é atender:', ['90% da população.', '99% da população.', '50% da população.', '75% da população.', '100% da população.'], 'A meta de 99% é a da água potável. O prazo é o mesmo.'],
  ['A ordem correta das etapas de uma ETA convencional é:', ['coagulação, floculação, decantação, filtração e desinfecção.', 'filtração, coagulação, decantação, floculação e desinfecção.', 'desinfecção, filtração, floculação, coagulação e decantação.', 'decantação, floculação, coagulação, desinfecção e filtração.', 'floculação, coagulação, filtração, decantação e desinfecção.'], 'O produto químico desestabiliza as partículas, elas se juntam, descem, e o resto fica no filtro.'],
  ['Uma cidade de 43.200 habitantes consome 200 L por habitante ao dia. A vazão média é de:', ['100 L/s.', '10 L/s.', '200 L/s.', '864 L/s.', '50 L/s.'], '43.200 x 200 ÷ 86.400 segundos = 100. Com K1 e K2, a máxima seria 180 L/s.'],
  ['Com a urbanização e mais área impermeável, a cheia passa a ter:', ['pico maior e mais cedo.', 'pico menor e mais tarde.', 'mesmo pico e mais infiltração.', 'pico maior e mais tarde.', 'volume menor de escoamento.'], 'A água infiltra menos e corre mais depressa. Piso permeável e detenção reduzem o efeito.']
]);
PROVA.aec = { ap: 'dnitpav sinapi l14133 l10257 l11445', mais: '' };
