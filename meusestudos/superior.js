// Cargos de nível superior do Edital 01/2026 da SEDUC/AM: Pedagogo (pe) e Professor, anos iniciais (pi).
// Aqui ficam a bibliografia, as apostilas, o cronograma e os conhecimentos gerais novos. O que é igual ao do Assistente Técnico é reaproveitado pelo código (r8, r9…).
// Fundamentos pedagógicos: pedagogico.js. Pedagogo: pedagogo.js. Anos iniciais: anosiniciais.js. Redação: redacao.js. A troca de cargo está em cargos.js.
const SUP = { t: {}, q: {}, res: {}, ref: {}, ap: {}, textos: {} };
// assunto(código, matéria, nome, apostilas, bibliografia, resumo, questões). Questão: [enunciado, [certa, erradas...], comentário, texto de apoio, nível (1 fácil, 2 médio, 3 difícil), por que cada errada não serve]
function assunto(id, m, a, ap, ref, res, qs) {
  SUP.t[id] = { id, m, a }; SUP.res[id] = res.trim(); SUP.ref[id] = ref.split(' ').filter(Boolean); SUP.ap[id] = ap;
  SUP.q[id] = qs.map(([q, alt, x, t, nv, pq], i) => ({ id: `${id}q${i + 1}`, r: [id], q, a: alt, x, ...(t ? { t } : {}), ...(nv ? { nv } : {}), ...(pq ? { pq } : {}) }));
}

// ───────── Bibliografia do edital: código → [obra, apostila gratuita, se houver] ─────────
const OBRAS = {
  // Português
  volp: ['Academia Brasileira de Letras. Vocabulário Ortográfico da Língua Portuguesa, 2025-2026', 'volp'], antt: ['Antunes, Irandé. Análise de textos: fundamentos e práticas', ''], antg: ['Antunes, Irandé. Gramática contextualizada', ''], azer: ['Azeredo, José Carlos de. Gramática Houaiss da língua portuguesa', ''], bech: ['Bechara, Evanildo. Moderna gramática portuguesa', ''], acor: ['Decreto nº 6.583/2008: Acordo Ortográfico', 'dec6583'], cunh: ['Cunha e Cintra. Nova gramática do português contemporâneo', ''], garc: ['Garcia, Othon. Comunicação em prosa moderna', ''], ilar: ['Ilari, Rodolfo. Introdução à semântica', ''], koch: ['Koch, Ingedore. A coesão textual', ''], koel: ['Koch e Elias. Ler e compreender: os sentidos do texto', ''], marc: ['Marcuschi, Luiz Antônio. Produção textual, análise de gêneros e compreensão', ''], neve: ['Neves, Maria Helena de Moura. Gramática de usos do português', ''],
  // Matemática e lógica
  carv: ['Carvalho e Campos. Raciocínio lógico simplificado, volumes 1 e 2', ''], dant: ['Dante e Viana. Teláris Matemática, 6º ao 9º ano', ''], rcni: ['MEC. Referencial curricular nacional para as escolas indígenas, 1998', ''],
  // Geo-história
  estg: ['Oliveira e Mourão. Estudos de geografia do Amazonas, Seduc/AM, 2017', 'estgeo'], geod: ['Maia e Marmos. Geodiversidade do estado do Amazonas, CPRM, 2010', 'geodiv'], atla: ['IBGE. Atlas geográfico escolar, 9ª edição', 'atlas'], ibge: ['IBGE. Cidades e estados: Amazonas', 'estado'], bart: ['Bartoli, Estevan. Geografia do Amazonas e da Amazônia', ''], beck: ['Becker, Bertha. Amazônia: geopolítica na virada do III milênio', ''], negu: ['Neves, Eduardo Góes. Sob os tempos do equinócio', ''], souz: ['Souza, Márcio. História da Amazônia', ''], benc: ['Benchimol, Samuel. Amazônia: formação social e cultural', ''], fear: ['Fearnside, Philip. A floresta amazônica nas mudanças globais', ''], pont: ['Pontes Filho, Raimundo. Estudos de história do Amazonas', ''], port: ['Porto-Gonçalves, Carlos Walter. Amazônia, Amazônias', ''],
  // Informática
  norto: ['Norton, Peter. Introdução à informática', ''], bize: ['Bizelli e Barrozo. Informática passo a passo', ''], sabi: ['Sabino, Roberto. Windows e Microsoft 365', ''], barr: ['Barrett, Daniel. Linux: guia prático', ''], libr: ['Guias do LibreOffice: Writer, Calc e Impress', 'lolivros'], certb: ['CERT.br. Cartilha de Segurança para Internet', 'malic'], lgpdl: ['Lei nº 13.709/2018: LGPD', 'lgpd'], kens: ['Kenski, Vani. Educação e tecnologias: o novo ritmo da informação', ''],
  // Legislação
  cfb: ['Constituição Federal de 1988', 'cf143'], ldbl: ['Lei nº 9.394/1996: LDB', 'ldb'], l149: ['Lei nº 14.945/2024: Política Nacional de Ensino Médio', 'l14945'], ecal: ['Lei nº 8.069/1990: ECA', 'eca'], pnel: ['Lei nº 15.388/2026: Plano Nacional de Educação', 'l15388'], ceaml: ['Constituição do Estado do Amazonas', 'ceam'], l177: ['Lei nº 1.778/1987: Estatuto do Magistério', 'l1778'], l395: ['Lei nº 3.951/2013: plano de cargos da Seduc', 'l3951'], r1381: ['Resolução nº 138/2012 do CEE/AM: Educação Especial', 'r138'], l176: ['Lei nº 1.762/1986: Estatuto dos Funcionários', 'l1762'], l460: ['Lei nº 4.605/2018: concursos no Amazonas', 'l4605'], rcam: ['Referencial Curricular Amazonense', 'rcam'],
  // Pedagogia: normas
  bncc17: ['Resolução CNE/CP nº 2/2017: institui a BNCC', 'rcp217'], bncc18: ['Resolução CNE/CP nº 4/2018: BNCC do Ensino Médio', 'rcp418'], bnccd: ['Base Nacional Comum Curricular', 'bncc'], dcng: ['Resolução CNE/CEB nº 4/2010: Diretrizes Gerais da Educação Básica', 'rceb410'], dcnf: ['Resolução CNE/CEB nº 7/2010: Diretrizes do Ensino Fundamental', 'rceb710'], dcnm: ['Resolução CNE/CEB nº 2/2024: Diretrizes do Ensino Médio', 'rceb224'], reja: ['Resolução CNE/CEB nº 3/2025: Educação de Jovens e Adultos', 'rceb325'], reja6: ['Resolução CNE/CEB nº 6/2025: altera a da EJA', 'rceb625'], raee: ['Resolução CNE/CEB nº 4/2009: Atendimento Educacional Especializado', 'rceb409'], rform: ['Resolução CNE/CP nº 4/2024: formação de professores', 'rcp424'], rcomp: ['Resolução CNE/CEB nº 1/2022: Computação na Educação Básica', 'rceb122'],
  d126: ['Decreto nº 12.686/2025: Educação Especial Inclusiva', 'd12686'], d127: ['Decreto nº 12.773/2025: altera o Decreto nº 12.686', 'd12773'], pn08: ['MEC. Política Nacional de Educação Especial na Perspectiva da Educação Inclusiva, 2008', ''], lbil: ['Lei nº 13.146/2015: Estatuto da Pessoa com Deficiência', 'l13146'], teal: ['Lei nº 12.764/2012: direitos da pessoa com autismo', 'l12764'], tdah: ['Lei nº 14.254/2021: dislexia, TDAH e outros transtornos', 'l14254'], l241l: ['Lei Promulgada nº 241/2015: pessoa com deficiência no Amazonas', 'l241'], l106: ['Lei nº 10.639/2003: história e cultura afro-brasileira', 'l10639'], l116: ['Lei nº 11.645/2008: história e cultura afro-brasileira e indígena', 'l11645'], bull: ['Lei nº 13.185/2015: combate ao bullying', 'l13185'], l148: ['Lei nº 14.811/2024: proteção contra a violência nas escolas', 'l14811'], pned: ['Lei nº 14.533/2023: Política Nacional de Educação Digital', 'l14533'], celu: ['Lei nº 15.100/2025: celulares nas escolas', 'l15100'], d115: ['Decreto nº 11.556/2023: Compromisso Nacional Criança Alfabetizada', 'd11556'],
  // Pedagogia: livros
  este: ['Esteban, Maria Teresa. O que sabe quem erra?', ''], moca: ['Moreira e Candau. Currículos, disciplinas escolares e culturas', ''], lata: ['La Taille, Oliveira e Dantas. Piaget, Vygotsky, Wallon', ''], liba: ['Libâneo, José Carlos. Organização e gestão da escola', ''], lopi: ['Longarezi e Pimenta. Didática crítica no Brasil', ''], loma: ['Lopes e Macedo. Teorias de currículo', ''], mant: ['Mantoan, Maria Teresa. Inclusão escolar: o que é? Por quê? Como fazer?', ''], pime: ['Pimenta, Selma Garrido. Saberes pedagógicos e atividade docente', ''], savi: ['Saviani, Dermeval. A pedagogia no Brasil: história e teoria', ''], silv: ['Silva, Tomaz Tadeu da. Documentos de identidade: introdução às teorias do currículo', ''], mend: ['Lopes e Mendes. Profissionais de apoio à inclusão escolar', ''],
  // Anos iniciais
  soam: ['Soares, Magda. Alfabetização: a questão dos métodos', ''], soal: ['Soares, Magda. Alfabetização e letramento', ''], ferr: ['Ferreiro e Teberosky. Psicogênese da língua escrita', ''], mass: ['Massini-Cagliari, Gladis. O texto na alfabetização', ''], fara: ['Faraco, Moura e Maruxo. Gramática', ''], gira: ['Girardello, Gilka. Crianças inventando o mundo e a si mesmas', ''], kami: ['Kamii, Constance. Crianças pequenas continuam reinventando a aritmética', ''], nune: ['Nunes, Terezinha. Aprender pensando', ''], lope: ['Lopes, Maria Laura. Tratamento da informação nas séries iniciais', ''], beme: ['França e outros. Coleção Novo Bem-Me-Quer, 1º ao 5º ano', ''], deli: ['Delizoicov, Angotti e Pernambuco. Ensino de Ciências: fundamentos e métodos', ''], ferm: ['Fermiano e Santos. Ensino de História para o Fundamental 1', ''], antu: ['Antunes, Menandro e Paganelli. Estudos Sociais: teoria e prática', ''], gonc: ['Gonçalves e Lopes. Alfabetização geográfica nos primeiros anos', ''], barb: ['Barbosa, Ana Mae. Arte-educação no Brasil', ''], rupa: ['Russo e Paladino. Ciências, tecnologias, artes e povos indígenas no Brasil', ''], mald: ['Maldonado, Daniel. Professores e professoras de Educação Física progressistas do mundo', ''], nuru: ['Nunes e Rúbio. O currículo da Educação Física e a identidade de seus sujeitos', ''],
};
// Bibliografia dos assuntos que vêm do Assistente Técnico: cada edital indica obras próprias.
const REFGERAL = { r8: 'koel antt', r15: 'ilar koel', r22: 'koch antt', r29: 'neve bech', r36: 'azer garc', r43: 'bech cunh', r50: 'bech cunh', r57: 'cunh bech', r64: 'cunh bech', r71: 'garc azer', r78: 'volp acor ilar', r9: 'carv', r16: 'carv', r23: 'carv', r30: 'dant', r37: 'dant', r44: 'dant', r51: 'dant', r58: 'dant', r65: 'dant', r72: 'dant', r79: 'dant', r5: 'negu benc', r10: 'souz pont', r17: 'souz pont', r24: 'souz pont', r31: 'benc estg', r38: 'souz benc', r45: 'benc souz', r52: 'fear port', r59: 'estg beck', r66: 'bart beck', r73: 'atla ibge', r80: 'estg geod', r11: 'norto bize', r18: 'sabi barr', r25: 'libr sabi', r32: 'libr sabi', r39: 'libr sabi', r46: 'norto certb', r53: 'sabi certb', r60: 'sabi', r67: 'certb', r74: 'lgpdl', r81: 'certb', r12: 'cfb', r19: 'ceaml', r26: 'l176', r33: 'l176', r40: 'l176', r47: 'l176', r61: 'ldbl l149', r68: 'ecal' };

// ───────── Apostilas novas ─────────
{
  const EDU = 'https://educapes.capes.gov.br/handle/capes/', CN = 'https://www.gov.br/mec/pt-br/cne/pdf/resolucoes-do-cne/', PLA = 'https://www.planalto.gov.br/ccivil_03/', UD = 'UDESC, curso de Pedagogia', LP = 'Livro em PDF', N = 'Texto da norma em PDF', NL = 'Texto da lei';
  SUP.materiais = {
    filos: ['Filosofia da educação', UD, LP, EDU + '560896'], socio: ['Sociologia da educação', UD, LP, EDU + '560898'], hisudesc: ['História da educação', UD, LP, EDU + '560899'], orgesc: ['Organização e gestão da escola brasileira', UD, LP, EDU + '560901'], psi1: ['Psicologia da educação I', UD, LP, EDU + '560903'], psi2: ['Psicologia da educação II', UD, LP, EDU + '560911'], alfud: ['Alfabetização e letramento', UD, LP, EDU + '560912'], mat1: ['Ensino de matemática I: conteúdos e metodologias', UD, LP, EDU + '560910'], mat2: ['Ensino de matemática II: conteúdos e metodologias', UD, LP, EDU + '560913'], linudesc: ['Ensino de linguagem I: conteúdos e metodologias', UD, LP, EDU + '560915'], ling2: ['Ensino de linguagem II: conteúdos e metodologias', UD, LP, EDU + '560927'], incl: ['Educação inclusiva', UD, LP, EDU + '560925'], multic: ['Educação e multiculturalidade', UD, LP, EDU + '560918'], hist2: ['Ensino de história II: conteúdos e metodologias', UD, LP, EDU + '560934'], meioam: ['Educação e meio ambiente', UD, LP, EDU + '560914'], planav: ['Planejamento e avaliação educacional e institucional', UD, LP, EDU + '560945'], hist1: ['Ensino de história I: conteúdos e metodologias', UD, LP, EDU + '560949'], cien1: ['Ensino de ciências I: conteúdos e metodologias', UD, LP, EDU + '560951'], cien2: ['Ensino de ciências II: conteúdos e metodologias', UD, LP, EDU + '560952'], efieb: ['Estrutura e funcionamento das instituições de educação básica', UD, LP, EDU + '560953'], ejaud: ['Educação de jovens e adultos', UD, LP, EDU + '560957'],
    histed: ['História da Educação no Brasil', 'Instituto Federal do Ceará', LP, EDU + '207142'],
    didupe: ['Didática', 'Universidade de Pernambuco', LP, EDU + '204082'], psiapr: ['Psicologia da aprendizagem', 'Universidade Estadual do Ceará', LP, EDU + '431616'], psides: ['Psicologia do desenvolvimento', 'Universidade Estadual do Ceará', LP, EDU + '431892'], fastec: ['Didáticas e práticas pedagógicas com tecnologias', 'Universidade Federal de Mato Grosso', LP, EDU + '572364'], fasava: ['Planejamento e avaliação do uso de tecnologias na escola', 'Universidade Federal de Mato Grosso', LP, EDU + '572401'], prof6: ['Gestão da educação, Profuncionário (Caderno 6)', 'MEC e Instituto Federal de Brasília', LP, 'https://www.gov.br/mec/pt-br/profuncionario/documentos/caderno-6-gestao-da-educacao.pdf'],
    bncc: ['Base Nacional Comum Curricular: Infantil e Fundamental', 'Ministério da Educação', LP, 'http://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf'], rcam: ['Currículos dos estados: Amazonas', 'Ministério da Educação', 'Página', 'http://basenacionalcomum.mec.gov.br/curriculos-estados'],
    rceb410: ['Resolução CNE/CEB nº 4/2010: Diretrizes Gerais', 'Conselho Nacional de Educação', N, CN + 'ceb/2010/rceb004_10.pdf'], rceb710: ['Resolução CNE/CEB nº 7/2010: Ensino Fundamental', 'Conselho Nacional de Educação', N, CN + 'ceb/2010/rceb007_10.pdf'], rceb409: ['Resolução CNE/CEB nº 4/2009: AEE', 'Conselho Nacional de Educação', N, CN + 'ceb/2009/rceb004_09.pdf'], rceb122: ['Resolução CNE/CEB nº 1/2022: Computação', 'Conselho Nacional de Educação', N, CN + 'ceb/2022/rceb001_22.pdf'], rceb224: ['Resolução CNE/CEB nº 2/2024: Ensino Médio', 'Conselho Nacional de Educação', N, CN + 'ceb/2024/rceb002_24.pdf'], rceb325: ['Resolução CNE/CEB nº 3/2025: EJA', 'Conselho Nacional de Educação, cópia da ANEC', N, 'https://anec.org.br/wp-content/uploads/2025/04/RESOLUCAO-CNE_CEB-No-3-DE-8-DE-ABRIL-DE-2025.pdf'], rceb625: ['Resolução CNE/CEB nº 6/2025: altera a da EJA', 'Conselho Nacional de Educação', N, 'https://www.gov.br/mec/pt-br/cne/2025/julho-2025/rceb006_25.pdf'], rcp217: ['Resolução CNE/CP nº 2/2017: institui a BNCC', 'Conselho Nacional de Educação', N, 'http://basenacionalcomum.mec.gov.br/images/historico/RESOLUCAOCNE_CP222DEDEZEMBRODE2017.pdf'], rcp418: ['Resolução CNE/CP nº 4/2018: BNCC do Ensino Médio', 'Conselho Nacional de Educação', N, CN + 'cp/2018/rcp004_18.pdf'], rcp424: ['Resolução CNE/CP nº 4/2024: formação de professores', 'Conselho Nacional de Educação', N, CN + 'cp/2024/rcp004_24.pdf'],
    l241: ['Lei Promulgada nº 241/2015: pessoa com deficiência', 'Tribunal de Justiça do Amazonas', 'Texto da lei em PDF', 'https://www.tjam.jus.br/images/2026/dvias/legislacao/estadual/lei-prom-241-2015.pdf'], l13146: ['Lei nº 13.146/2015: Estatuto da Pessoa com Deficiência', 'Câmara dos Deputados', 'Texto da lei em PDF', 'https://www2.camara.leg.br/legin/fed/lei/2015/lei-13146-6-julho-2015-781174-normaatualizada-pl.pdf'], l14533: ['Lei nº 14.533/2023: Educação Digital', 'Câmara dos Deputados', 'Texto da lei em PDF', 'https://www2.camara.leg.br/legin/fed/lei/2023/lei-14533-11-janeiro-2023-793686-normaatualizada-pl.pdf'],
    d12686: ['Decreto nº 12.686/2025, já com as mudanças', 'Planalto', NL, PLA + '_ato2023-2026/2025/decreto/d12686.htm'], d12773: ['Decreto nº 12.773/2025: o que mudou', 'Planalto', NL, PLA + '_ato2023-2026/2025/decreto/d12773.htm'], d11556: ['Decreto nº 11.556/2023: Criança Alfabetizada', 'Planalto', NL, PLA + '_ato2023-2026/2023/decreto/d11556.htm'], l12764: ['Lei nº 12.764/2012: autismo', 'Planalto', NL, PLA + '_ato2011-2014/2012/lei/l12764.htm'], l14254: ['Lei nº 14.254/2021: dislexia e TDAH', 'Planalto', NL, PLA + '_ato2019-2022/2021/lei/l14254.htm'], l10639: ['Lei nº 10.639/2003', 'Planalto', NL, PLA + 'leis/2003/l10.639.htm'], l11645: ['Lei nº 11.645/2008', 'Planalto', NL, PLA + '_ato2007-2010/2008/lei/l11645.htm'], l13185: ['Lei nº 13.185/2015: combate ao bullying', 'Planalto', NL, PLA + '_ato2015-2018/2015/lei/l13185.htm'], l14811: ['Lei nº 14.811/2024: violência nas escolas', 'Planalto', NL, PLA + '_ato2023-2026/2024/lei/l14811.htm'], l15100: ['Lei nº 15.100/2025: celulares nas escolas', 'Planalto', NL, PLA + '_ato2023-2026/2025/lei/l15100.htm'],
  };
  const UDL = 'Creative Commons BY-NC-SA 3.0; imagens reduzidas para abrir mais rápido', NORMA = 'texto oficial de norma';
  SUP.pdfs = { efieb: [171, 'fora', 'Creative Commons BY-NC-SA 3.0'], incl: [131, 'aqui', UDL], multic: [153, 'aqui', UDL], mat1: [205, 'aqui', UDL], cien1: [155, 'aqui', UDL], hist2: [119, 'aqui', UDL], hist1: [116, 'aqui', UDL], cien2: [165, 'aqui', UDL], ling2: [135, 'aqui', UDL], prof6: [130, 'aqui', GOV], hisudesc: [149, 'aqui', UDL], planav: [127, 'aqui', UDL], psi2: [153, 'aqui', UDL], filos: [173, 'aqui', UDL], mat2: [121, 'aqui', UDL], orgesc: [156, 'aqui', UDL], meioam: [131, 'aqui', UDL], psi1: [116, 'aqui', UDL], linudesc: [133, 'aqui', UDL], histed: [96, 'aqui', 'Creative Commons BY-NC 3.0; imagens reduzidas para abrir mais rápido'], alfud: [133, 'aqui', UDL], socio: [180, 'aqui', UDL], fasava: [92, 'aqui', 'Creative Commons BY-NC-SA'], ejaud: [135, 'aqui', UDL], bncc: [600, 'aqui', 'documento oficial do MEC'], psides: [165, 'aqui', 'Creative Commons BY-SA 4.0'], psiapr: [124, 'aqui', 'Creative Commons BY-SA 4.0'], fastec: [72, 'aqui', 'Creative Commons BY-NC-SA'], didupe: [42, 'aqui', 'Creative Commons BY-NC-SA 3.0'], l241: [34, 'aqui', LEI], rceb224: [24, 'aqui', NORMA], l13146: [41, 'aqui', LEI], rcp217: [12, 'aqui', NORMA], rcp424: [16, 'aqui', NORMA], rceb410: [18, 'aqui', NORMA], rceb710: [14, 'aqui', NORMA], rcp418: [9, 'aqui', NORMA], rceb625: [2, 'aqui', NORMA], rceb409: [3, 'aqui', NORMA], rceb122: [1, 'aqui', NORMA], l14533: [6, 'aqui', LEI] };
}

// ───────── Conhecimentos gerais que só o nível superior cobra ─────────
assunto('spt1', 'pt', 'Estrutura e formação de palavras', 'ptufv', 'bech azer cunh', `
# As partes da palavra
- Radical: guarda o sentido principal. Em “pedreiro”, “pedrada” e “apedrejar”, é PEDR.
- Prefixo: vem antes do radical. Exemplos: DES-fazer, RE-ler, IN-feliz.
- Sufixo: vem depois do radical. Exemplos: leal-DADE, feliz-MENTE.
- Vogal temática: liga o radical às desinências. Nos verbos, mostra a conjugação: cantAr, vendEr, partIr.
- Desinência: marca gênero e número nos nomes, e tempo, modo, pessoa e número nos verbos.
# Derivação
- Prefixal: REfazer. Sufixal: escolAR. Prefixal e sufixal: INfelizMENTE. Aqui, “infeliz” e “felizmente” existem sozinhas.
- Parassintética: prefixo e sufixo entram juntos. Tire um deles e a palavra não existe: ENtardECER, Ajoelhar.
- Regressiva: a palavra encurta, em geral do verbo para o nome da ação: combater, o combate.
- Imprópria: muda a classe sem mudar a forma: o JANTAR, um NÃO.
# Composição
- Justaposição: os radicais não perdem som. Exemplos: guarda-chuva, passatempo, girassol.
- Aglutinação: algum som se perde. Exemplos: planalto, embora, aguardente.
# Outros processos
Hibridismo junta línguas diferentes: televisão, sociologia. Também há sigla (IBGE), abreviação (moto) e onomatopeia (tique-taque).
> Para separar parassíntese de prefixal e sufixal, tire uma ponta. Se o que sobra existe, não é parassíntese.`, [
  ['Assinale a palavra formada por derivação parassintética.', ['Amanhecer', 'Infelizmente', 'Deslealdade', 'Reaproveitamento', 'Imperdoável'], 'Em “amanhecer”, o prefixo A- e o sufixo -ECER entraram juntos: tirando uma das pontas, não sobra palavra que exista. Nas outras, tirando uma das pontas, sobra uma palavra que existe, como “infeliz”, “desleal”, “aproveitamento” e “perdoável”.'],
  ['Na frase “O combate à evasão escolar exige trabalho em rede”, a palavra “combate” é formada por:', ['derivação regressiva.', 'derivação imprópria.', 'derivação parassintética.', 'composição por aglutinação.', 'composição por justaposição.'], '“Combate” vem do verbo “combater”, com perda da terminação verbal. O mesmo acontece em “debate” e “atraso”.'],
  ['Em qual alternativa as duas palavras foram formadas por composição?', ['Planalto e passatempo', 'Livraria e girassol', 'Pontapé e entardecer', 'Embora e lealdade', 'Couve-flor e desumano'], '“Planalto” (plano + alto) perdeu som: aglutinação. “Passatempo” não perdeu: justaposição. Nas demais, há uma palavra formada por derivação: livraria, entardecer, lealdade e desumano.'],
  ['Em “O não da diretora encerrou a reunião”, a palavra “não” passou por:', ['derivação imprópria, porque um advérbio foi usado como substantivo.', 'derivação regressiva, porque perdeu a parte final.', 'derivação prefixal, porque nega a palavra seguinte.', 'hibridismo, porque une elementos de línguas diferentes e forma uma palavra nova.', 'composição, porque se uniu ao artigo que a antecede.'], 'O artigo “o” transformou o advérbio em substantivo. A forma não mudou, só a classe. Isso é derivação imprópria, também chamada de conversão.'],
  ['O elemento destacado é um SUFIXO em:', ['aprendizAGEM', 'DESaprender', 'REaprender', 'INaceitável', 'SUBtítulo'], '-AGEM vem depois do radical e forma substantivos, como em “contagem”. DES-, RE-, IN- e SUB- vêm antes do radical: são prefixos.'],
]);
assunto('spt2', 'pt', 'Emprego de tempos e modos verbais', 'ptufv', 'neve bech cunh', `
# Os três modos
- Indicativo: trata o fato como certo. “A turma estuda.”
- Subjuntivo: trata como dúvida, desejo ou hipótese. “Espero que a turma estude.”
- Imperativo: ordem, pedido ou conselho. “Estude.”
# Passado no indicativo
- Perfeito: ação terminada. “Ele leu o livro.”
- Imperfeito: hábito, ação em andamento ou descrição. “Ele lia toda noite.”
- Mais-que-perfeito: passado antes de outro passado. “Quando cheguei, ele já lera (tinha lido) o livro.”
# Futuro
- Do presente: “ele lerá”.
- Do pretérito: depende de condição, ou mostra educação e incerteza. “Ele leria, se tivesse tempo.” “O suspeito teria fugido.”
# Correlação: os tempos precisam combinar
- Se eu TIVESSE tempo, LERIA mais.
- Se eu TIVER tempo, LEREI mais.
- Quero que ele VENHA. Queria que ele VIESSE.
# Formas que enganam
- Futuro do subjuntivo: quando eu VIR (de ver), quando eu VIER (de vir), se eu PUSER, se ele MANTIVER, quando nós PROPUSERMOS.
- Presente histórico: “Em 1500, Cabral chega ao Brasil.” O fato é passado, e o verbo está no presente.
> “Teria sido” em notícia indica que o autor não confirma a informação.`, [
  ['Assinale a frase em que a correlação entre os tempos verbais está de acordo com a norma-padrão.', ['Se a escola tivesse biblioteca, os alunos leriam mais.', 'Se a escola tiver biblioteca, os alunos leriam mais.', 'Se a escola tivesse biblioteca, os alunos lerão mais.', 'Se a escola tem biblioteca, os alunos lessem mais.', 'Se a escola teria biblioteca, os alunos leriam mais.'], 'Imperfeito do subjuntivo (tivesse) combina com futuro do pretérito (leriam). Já “tiver” pede “lerão”.'],
  ['Complete: “Quando o diretor ____ os resultados e ____ uma reunião, avise a equipe.”', ['vir – propuser', 'ver – propor', 'vir – propor', 'ver – propuser', 'vier – proposer'], '“Quando” com ideia de futuro pede o futuro do subjuntivo. De “ver”: quando ele vir. De “propor”: quando ele propuser.'],
  ['“Segundo testemunhas, o incêndio teria começado na cozinha.” O futuro do pretérito composto foi usado para:', ['indicar informação que o autor não garante como certa.', 'afirmar um fato que com certeza vai ocorrer depois.', 'marcar um hábito que se repetia no passado.', 'dar uma ordem de forma indireta ao leitor.', 'expressar desejo de que o fato aconteça.'], '“Teria começado” afasta a responsabilidade de quem escreve: é o que as testemunhas dizem. Esse uso é comum em notícias.'],
  ['Em “Quando a professora entrou, os alunos conversavam”, os verbos indicam, nesta ordem:', ['ação concluída e ação em andamento no passado.', 'ação em andamento e ação concluída no passado.', 'duas ações concluídas, uma depois da outra.', 'ação habitual e ação anterior a outra passada.', 'hipótese e fato que ocorreria sob condição.'], '“Entrou” está no pretérito perfeito: ação pontual e terminada. “Conversavam” está no imperfeito: já vinha acontecendo.'],
  ['O verbo está no modo subjuntivo em:', ['É importante que todos participem do conselho.', 'Todos participam do conselho e das outras reuniões da escola desde março.', 'Participe do conselho da sua escola.', 'Eles participariam, com outro horário.', 'Eles sempre participaram do conselho.'], '“Participem” depende de “é importante que” e mostra algo desejado, não um fato. “Participe” é imperativo, e os demais estão no indicativo.'],
]);
assunto('srl1', 'rl', 'Regra de três composta e equação do 2º grau', 'matufv', 'dant carv', `
# Regra de três composta
Use quando há três ou mais grandezas.
- Monte uma coluna para cada grandeza. Comece pela que tem o X.
- Compare cada uma com a do X, como se as outras não mudassem.
- Direta: as duas crescem juntas. Mantém a fração.
- Inversa: uma cresce e a outra diminui. Vira a fração.
# Exemplo
6 professores corrigem 240 provas em 4 dias. Em quantos dias 8 professores corrigem 480 provas?
Professores e dias: inversa. Provas e dias: direta.
X = 4 · (6/8) · (480/240) = 4 · 0,75 · 2 = 6 dias.
# Equação do 2º grau
Forma: ax² + bx + c = 0, com a diferente de zero.
- Δ = b² − 4ac
- x = (−b ± √Δ) / 2a
- Δ positivo: duas raízes reais. Δ zero: uma raiz (duas iguais). Δ negativo: nenhuma raiz real.
# Atalho: soma e produto
A soma das raízes é −b/a. O produto é c/a.
Em x² − 7x + 12 = 0, a soma é 7 e o produto é 12. As raízes são 3 e 4.
> Em problema de medida, idade ou quantidade, jogue fora a raiz negativa.`, [
  ['Em uma escola, 4 impressoras iguais fazem 1.200 cópias em 30 minutos. Quantos minutos 6 dessas impressoras levam para fazer 2.400 cópias?', ['40', '45', '60', '90', '20'], 'Mais impressoras, menos tempo: inversa. Mais cópias, mais tempo: direta. 30 · (4/6) · (2.400/1.200) = 30 · 4/6 · 2 = 40 minutos.'],
  ['Doze trabalhadores pintam uma escola em 10 dias, trabalhando 6 horas por dia. Em quantos dias 9 trabalhadores pintariam a mesma escola, trabalhando 8 horas por dia?', ['10', '8', '12', '14', '15'], 'As duas são inversas em relação aos dias: 10 · (12/9) · (6/8) = 10 · 1 = 10 dias. São menos pessoas, mas trabalham mais horas por dia.'],
  ['As raízes da equação x² − 9x + 20 = 0 são:', ['4 e 5', '−4 e −5', '2 e 10', '−2 e −10', '1 e 20'], 'Soma 9 e produto 20: 4 e 5. Conferindo: 4 + 5 = 9 e 4 · 5 = 20.'],
  ['Um jardim retangular da escola tem 60 m² de área. O comprimento tem 4 metros a mais que a largura. A largura, em metros, é:', ['6', '10', '8', '5', '12'], 'x · (x + 4) = 60, ou x² + 4x − 60 = 0. Δ = 16 + 240 = 256, e √256 = 16. x = (−4 + 16)/2 = 6. A outra raiz, −10, não serve para medida.'],
  ['Para que a equação x² − 6x + k = 0 tenha duas raízes reais iguais, o valor de k deve ser:', ['9', '6', '36', '3', '12'], 'Raízes iguais pedem Δ = 0: 36 − 4k = 0, então k = 9. A equação fica (x − 3)² = 0.'],
]);
assunto('srl2', 'rl', 'Princípios de contagem e noção de probabilidade', 'matufv', 'dant carv', `
# Princípio multiplicativo
Se uma escolha tem 3 opções e a outra tem 4, juntas dão 3 · 4 = 12. Só se multiplica quando se faz uma escolha E a outra. Quando é uma OU outra, some.
# Quando a ordem importa
- Fila, senha, pódio e cargos diferentes: a ordem importa. Multiplique as opções que sobram: 5 · 4 · 3.
- Todos em fila: fatorial. 4 pessoas formam 4! = 4 · 3 · 2 · 1 = 24 filas.
# Quando a ordem não importa
Comissão, grupo e dupla: conte como se importasse e divida pelas repetições.
Duplas entre 6 pessoas: (6 · 5) / 2 = 15.
# Probabilidade
Probabilidade = casos favoráveis / casos possíveis. O resultado fica entre 0 e 1.
- Um dado: chance de sair número par = 3/6 = 1/2.
- Evento E outro independente: multiplique. Duas caras seguidas: 1/2 · 1/2 = 1/4.
- Não acontecer: 1 menos a chance de acontecer.
> “Pelo menos um” quase sempre sai mais rápido assim: 1 menos a chance de nenhum.`, [
  ['Uma cantina oferece 3 tipos de suco, 4 lanches e 2 frutas. De quantas formas um aluno pode escolher um suco, um lanche e uma fruta?', ['24', '9', '12', '14', '18'], 'São três escolhas, uma e a outra: 3 · 4 · 2 = 24. Somar daria 9, que é o total de itens, e não de combinações.'],
  ['Em uma escola, 6 professores se candidataram a uma comissão de 2 pessoas, sem cargos diferentes. Quantas comissões são possíveis?', ['15', '30', '12', '36', '8'], 'Ana e Beto formam a mesma comissão que Beto e Ana. Então (6 · 5)/2 = 15.'],
  ['Uma urna tem 5 bolas azuis, 3 verdes e 2 vermelhas. Ao sortear uma bola, a probabilidade de ela NÃO ser azul é:', ['50%', '30%', '20%', '40%', '80%'], 'São 10 bolas e 5 não são azuis (3 verdes e 2 vermelhas): 5/10 = 50%.'],
  ['Com os algarismos 1, 2, 3, 4 e 5, quantos números de três algarismos diferentes podem ser formados?', ['60', '125', '15', '20', '10'], 'São 5 opções para o primeiro, 4 para o segundo e 3 para o terceiro: 5 · 4 · 3 = 60. Seriam 125 se os algarismos pudessem repetir.'],
  ['Uma moeda comum é lançada três vezes. A probabilidade de sair pelo menos uma cara é:', ['7/8', '1/8', '3/8', '1/2', '3/4'], 'A chance de não sair nenhuma cara é 1/2 · 1/2 · 1/2 = 1/8. Então, pelo menos uma: 1 − 1/8 = 7/8.'],
]);
assunto('sinf1', 'inf', 'Tecnologias digitais da informação e da comunicação e a Educação', 'fastec fasava', 'kens', `
# O que são as TDIC
São as tecnologias digitais da informação e da comunicação: computador, celular, internet, aplicativos e plataformas. Na escola, elas servem à aprendizagem. O objetivo vem antes da ferramenta.
# Ideias de Vani Kenski
Tecnologia não é só máquina. Giz, livro e linguagem também são. Toda tecnologia muda o jeito de ensinar e de aprender, e por isso pede planejamento.
# Palavras que aparecem na prova
- Ambiente virtual de aprendizagem (AVA): sala de aula na internet, como o Moodle e o Google Sala de Aula.
- Ensino híbrido: combina atividades presenciais e digitais, com integração entre elas.
- Sala de aula invertida: o aluno conhece o conteúdo antes, e a aula serve para discutir e praticar.
- Síncrono: ao mesmo tempo, como a videoconferência. Assíncrono: cada um na sua hora, como o fórum.
- Recursos educacionais abertos (REA): materiais com licença que permite usar e adaptar.
- Letramento digital: usar a tecnologia com senso crítico, e não só saber clicar.
# Cuidados
- Direitos autorais e citação da fonte.
- Dados de crianças e adolescentes: a LGPD exige que o tratamento seja no melhor interesse deles.
- Acesso desigual: nem todo aluno tem internet e aparelho em casa.
- Inteligência artificial: pode errar e inventar. O professor confere e ensina a conferir.
> Alternativa que diz que a tecnologia sozinha garante a aprendizagem está errada.`, [
  ['Uma professora pediu que os alunos assistissem a um vídeo curto em casa e usou a aula para tirar dúvidas e resolver problemas em grupo. Essa organização é conhecida como:', ['sala de aula invertida.', 'ensino a distância.', 'rotação por estações.', 'aprendizagem assíncrona.', 'instrução programada.'], 'O primeiro contato com o conteúdo acontece antes, e o tempo da aula fica para a prática com apoio do professor. Isso é a sala de aula invertida.'],
  ['São exemplos, nesta ordem, de atividade síncrona e de atividade assíncrona:', ['videoconferência com a turma e fórum aberto por uma semana.', 'fórum aberto por uma semana e videoconferência com a turma.', 'videoaula gravada e envio de trabalho pela plataforma.', 'conversa por vídeo ao vivo e aula presencial no laboratório.', 'e-mail do professor e lista de exercícios em PDF.'], 'Síncrona: todos ao mesmo tempo. Assíncrona: cada um participa quando pode. Videoaula gravada e envio de trabalho são as duas assíncronas.'],
  ['Sobre o uso das tecnologias digitais na escola, é correto afirmar que:', ['o planejamento parte do objetivo de aprendizagem, e a ferramenta é escolhida em função dele.', 'a presença de computadores na sala já assegura a melhora da aprendizagem.', 'o letramento digital se resume ao domínio dos comandos básicos do computador e à digitação rápida.', 'o uso de tecnologia dispensa a mediação do professor nas turmas maiores.', 'os recursos digitais devem substituir o livro impresso em todas as etapas.'], 'A tecnologia é meio. Sem objetivo e sem mediação, ela só troca o suporte da aula.'],
  ['Um professor quer usar e adaptar um texto de outro autor sem pedir autorização a cada vez. Ele deve procurar materiais que sejam:', ['recursos educacionais abertos, com licença que permita a adaptação.', 'arquivos gratuitos, porque o que é gratuito pode ser modificado.', 'conteúdos de redes sociais, por já estarem disponíveis ao público e poderem ser copiados com um clique.', 'materiais em PDF, pois o formato indica que o uso é livre.', 'livros esgotados, já que não estão mais à venda nas livrarias.'], 'O que autoriza a adaptação é a licença, e não o preço, o formato ou o lugar onde o material está.'],
  ['Ao criar uma turma em uma plataforma digital, a escola deve lembrar que, pela LGPD, o tratamento de dados de crianças e adolescentes:', ['deve ser feito no melhor interesse deles.', 'é livre quando a finalidade é educacional.', 'é proibido em qualquer situação.', 'só alcança dados guardados em papel.', 'depende apenas da vontade do professor.'], 'É a regra do art. 14 da LGPD: o tratamento deve atender ao melhor interesse da criança e do adolescente.'],
]);
assunto('sleg1', 'leg', 'Constituição Federal: educação, arts. 205 a 214', 'cf143 cf', 'cfb', `
# Para que serve este assunto
São dez artigos, mais o 212-A, que dizem quem tem direito à educação, quem deve oferecer e quem paga. A banca costuma cobrar três coisas: a faixa de idade obrigatória, o papel de cada governo e os percentuais.
# Art. 205: a base de tudo
A educação é direito de todos e dever do Estado e da família, com a colaboração da sociedade. Ela tem três finalidades:
- Pleno desenvolvimento da pessoa.
- Preparo para o exercício da cidadania.
- Qualificação para o trabalho.
# Art. 206: os princípios do ensino
- Acesso e permanência: igualdade de condições para entrar na escola e para continuar nela.
- Liberdade: aprender, ensinar, pesquisar e divulgar o pensamento, a arte e o saber.
- Pluralismo: de ideias e de concepções pedagógicas. Escolas públicas e privadas convivem.
- Gratuidade: do ensino público em estabelecimentos oficiais.
- Valorização dos profissionais: plano de carreira e, nas redes públicas, ingresso só por concurso de provas e títulos.
- Gestão democrática: do ensino público, na forma da lei.
- Qualidade: garantia de padrão.
- Piso salarial nacional: para os profissionais da educação escolar pública.
- Aprendizagem ao longo da vida: entrou em 2020, com a Emenda nº 108.
# Art. 208: o que o Estado deve garantir
- Educação básica obrigatória e gratuita dos 4 aos 17 anos, e também para quem não estudou na idade própria.
- Creche e pré-escola até os 5 anos.
- Atendimento especializado aos alunos com deficiência, de preferência na rede regular.
- Ensino noturno regular, adequado às condições do aluno.
- Material didático, transporte, alimentação e assistência à saúde, em todas as etapas da educação básica.
Direito público subjetivo: a pessoa pode exigir a vaga, até na Justiça. Se o poder público não oferece o ensino obrigatório, ou oferece de forma irregular, a autoridade competente responde.
# Arts. 209 e 210: escola privada, língua e religião
- Escola privada: o ensino é livre, mas exige cumprir as normas gerais, ter autorização e passar por avaliação de qualidade.
- Ensino religioso: matrícula facultativa, no horário normal das escolas públicas de ensino fundamental.
- Comunidades indígenas: o ensino fundamental é em português, e elas também usam a língua materna e seus próprios processos de aprendizagem.
# Art. 211: quem cuida de quê
| Quem | Atuação prioritária |
| Municípios | Ensino fundamental e educação infantil |
| Estados e Distrito Federal | Ensino fundamental e ensino médio |
| União | Rede federal, mais ajuda técnica e financeira aos outros |
O ensino fundamental aparece nas duas primeiras linhas, porque é dividido entre Municípios e Estados. A ajuda da União tem nome: função redistributiva e supletiva.
# Arts. 212 e 212-A: os números
| Percentual | O que é |
| 18% | Mínimo da União, sobre a receita de impostos |
| 25% | Mínimo de Estados, Distrito Federal e Municípios, sobre a receita de impostos |
| 20% | Parte de certos impostos e transferências que forma o Fundeb |
| 23% | Mínimo que a União acrescenta ao total do Fundeb |
| 70% | Mínimo do Fundeb para pagar profissionais da educação básica em efetivo exercício |
| 8% | Mínimo do Fundeb para criar matrículas em tempo integral, a partir de 2027 |
Esse dinheiro não pode pagar aposentadorias nem pensões (art. 212, § 7º).
# Exemplo resolvido
Um Município recebeu R$ 60 milhões de impostos, já com as transferências, e aplicou R$ 14 milhões em ensino. Ele cumpriu o mínimo?
- Passo 1: é Município, então o percentual é 25%.
- Passo 2: 25% de 60 milhões são 15 milhões.
- Passo 3: 14 é menor que 15. Não cumpriu, e faltou R$ 1 milhão.
Se fosse a União, o mínimo seria 18%, ou R$ 10,8 milhões, e a conta fecharia. Por isso, veja primeiro de quem a questão fala.
# Art. 213: dinheiro público em escola privada
A regra é a escola pública. Podem receber também as escolas comunitárias, confessionais e filantrópicas que não tenham fins lucrativos, apliquem as sobras em educação e garantam o destino do patrimônio se fecharem.
# Art. 214: o plano nacional
A lei cria o plano nacional de educação, com duração de dez anos. Entre os alvos estão acabar com o analfabetismo, atender todos na escola e melhorar a qualidade.
# Onde mais se erra
| Parece | Mas é |
| Obrigatório dos 6 aos 14 anos | Obrigatório dos 4 aos 17 |
| Creche é obrigatória | O Estado deve oferecer, mas a família escolhe matricular |
| Concurso de provas ou títulos | Concurso de provas E títulos |
| Ensino religioso é obrigatório | A escola oferece, e o aluno escolhe |
| Estados cuidam só do médio | Cuidam do fundamental e do médio |
# Confira se ficou
- Quais são as três finalidades da educação? Resposta no art. 205.
- Quem atua primeiro na educação infantil? Resposta no quadro do art. 211.
- Para que serve o percentual de 70%? Resposta no quadro dos números.
> 18 é da União. 25 é dos outros. 70 é do pagamento de quem trabalha na escola.`, [
  ['Segundo a Constituição Federal, a educação básica obrigatória e gratuita abrange a faixa de:', ['4 a 17 anos.', '6 a 14 anos.', '0 a 17 anos.', '6 a 17 anos.', '4 a 14 anos.'], 'É o art. 208, I, com a redação da Emenda nº 59/2009. A faixa vai da pré-escola ao ensino médio. A creche, de 0 a 3 anos, é dever do Estado, mas a matrícula não é obrigatória para a família.', '', 1, [
    'Essa faixa corresponde só ao ensino fundamental. Ela deixa de fora a pré-escola e o ensino médio, que também são obrigatórios.',
    'De 0 a 3 anos é a creche. O Estado deve oferecer a vaga, mas a família não é obrigada a matricular.',
    'O fim está certo, mas o começo não. A obrigação começa aos 4 anos, na pré-escola.',
    'O começo está certo, mas o fim não. A obrigação vai até os 17 anos e inclui o ensino médio.']],
  ['A Constituição determina que apliquem, no mínimo, 25% da receita de impostos na manutenção e no desenvolvimento do ensino:', ['os Estados, o Distrito Federal e os Municípios.', 'a União, os Estados e o Distrito Federal.', 'a União e os Municípios.', 'somente os Estados e o Distrito Federal.', 'a União, os Estados, o Distrito Federal e os Municípios.'], 'O art. 212 fixa 25% para Estados, Distrito Federal e Municípios. Para a União, o mínimo é de 18%.', '', 1, [
    'A União tem outro percentual, 18%. E faltaram os Municípios, que também aplicam 25%.',
    'A União aplica 18%, não 25%. E faltaram os Estados e o Distrito Federal.',
    'Faltaram os Municípios. Eles seguem o mesmo mínimo de 25%.',
    'A lista inclui a União, que tem um mínimo próprio, de 18%.']],
  ['De acordo com o art. 211 da Constituição, os Estados e o Distrito Federal atuarão prioritariamente:', ['no ensino fundamental e médio.', 'na educação infantil e no ensino fundamental.', 'no ensino médio e superior.', 'na educação infantil e no ensino médio.', 'no ensino fundamental, no médio e no superior.'], 'É o § 3º do art. 211. Os Municípios ficam com a educação infantil e o fundamental. O ensino fundamental aparece nos dois: é responsabilidade compartilhada.', '', 2, [
    'Essa é a atuação prioritária dos Municípios, no § 2º do mesmo artigo.',
    'O médio está certo, mas o superior não é prioridade dos Estados no art. 211. E faltou o ensino fundamental.',
    'O médio está certo, mas a educação infantil é prioridade dos Municípios.',
    'As duas primeiras etapas estão certas. O superior sobra: o art. 211 não o coloca como prioridade dos Estados, mesmo que alguns tenham universidade.']],
  ['Dizer que o acesso ao ensino obrigatório e gratuito é direito público subjetivo significa que:', ['ele pode ser exigido do poder público, que responde se não oferecer a vaga.', 'ele depende da avaliação de cada gestor sobre a necessidade do aluno.', 'ele vale apenas para as famílias de baixa renda atendidas pela rede pública de ensino.', 'ele é garantido desde que haja recursos previstos no orçamento.', 'ele pode ser trocado por bolsa em escola particular a pedido do aluno.'], 'É o art. 208, § 1º. O § 2º completa: a falta de oferta ou a oferta irregular gera responsabilidade da autoridade competente.', '', 2, [
    '“Subjetivo” aqui não quer dizer opinião. Quer dizer que o direito pertence à pessoa, e o gestor não escolhe se atende.',
    'O art. 205 diz que a educação é direito de todos. A renda da família não entra nessa regra.',
    'O § 1º não põe a condição de haver verba. Pela Constituição, o direito pode ser cobrado mesmo que o gestor alegue falta de dinheiro.',
    'O art. 213 permite bolsas só em casos específicos, como falta de vaga na rede pública da localidade. Não é uma troca a pedido do aluno.']],
  ['Sobre o ensino religioso, a Constituição Federal estabelece que ele é:', ['de matrícula facultativa e dado nos horários normais das escolas públicas de ensino fundamental.', 'de matrícula obrigatória e dado nos horários normais das escolas públicas de ensino fundamental.', 'de matrícula facultativa e dado fora do horário normal das escolas públicas de ensino médio.', 'proibido nas escolas públicas, porque o Estado brasileiro é laico.', 'de oferta facultativa, conforme a decisão do conselho de cada escola.'], 'É o art. 210, § 1º. A escola oferece no horário normal, e a família ou o aluno decide se quer.', '', 2, [
    'O horário e a etapa estão certos. O erro é “obrigatória”: a matrícula é facultativa.',
    'A matrícula é mesmo facultativa, mas há dois erros: o horário é o normal, e a etapa é o ensino fundamental.',
    'O Estado é laico, mas a própria Constituição prevê a disciplina. Por isso a matrícula é facultativa.',
    'Facultativa é a matrícula do aluno, não a oferta. A escola pública de ensino fundamental precisa oferecer.']],
  ['Conforme o art. 206 da Constituição, o ingresso dos profissionais da educação nas redes públicas, garantidos os planos de carreira, ocorre exclusivamente por:', ['concurso público de provas e títulos.', 'concurso público de provas ou de títulos.', 'processo seletivo com entrevista.', 'indicação do conselho escolar.', 'contrato por prazo determinado.'], 'O inciso V diz “provas E títulos”. Por isso este concurso tem prova escrita e avaliação de títulos.', '', 1, [
    'A palavra “ou” muda tudo. Só títulos não bastam: o inciso V exige provas e títulos.',
    'Entrevista não aparece no inciso V. O ingresso na carreira é por concurso público.',
    'O conselho escolar participa da gestão democrática, mas não escolhe quem entra na carreira.',
    'O contrato temporário atende a uma necessidade passageira. Ele não é a forma de ingresso na carreira.']],
  ['Uma família mudou-se para uma comunidade ribeirinha e procurou a rede municipal para matricular o filho de 5 anos. A resposta foi que não havia pré-escola disponível para ele. Segundo a Constituição Federal, essa situação:', ['é falta de oferta do ensino obrigatório e pode gerar responsabilidade da autoridade competente.', 'é regular, porque a obrigação só começa no primeiro ano do ensino fundamental, aos 6 anos de idade.', 'é regular, se o Município provar que já aplicou 25% dos impostos em ensino.', 'deve ser resolvida pela família, porque a educação infantil inteira é facultativa.', 'só gera responsabilidade se a criança tiver frequentado a creche antes.'], 'A criança tem 5 anos, e a obrigação começa aos 4 (art. 208, I). Não oferecer o ensino obrigatório gera responsabilidade da autoridade (art. 208, § 2º).', '', 2, [
    'A obrigação começa aos 4 anos, na pré-escola. Aos 5, a criança já tem direito à vaga.',
    'Gastar o mínimo é uma regra, e oferecer a vaga é outra. Cumprir a primeira não dispensa a segunda.',
    'Facultativa para a família é só a creche, até os 3 anos. Dos 4 aos 5, a pré-escola é obrigatória.',
    'A Constituição não exige ter passado pela creche. O direito depende da idade.']],
  ['Em um ano, um Município teve R$ 40 milhões de receita de impostos, já incluídas as transferências, e aplicou R$ 9 milhões na manutenção e no desenvolvimento do ensino. Em relação ao mínimo da Constituição, o Município:', ['não cumpriu, e faltou R$ 1 milhão.', 'cumpriu, e sobrou R$ 1,8 milhão.', 'cumpriu, e sobrou R$ 1 milhão.', 'não cumpriu, e faltaram R$ 3 milhões.', 'não cumpriu, e faltaram R$ 19 milhões.'], 'Para Municípios, o mínimo é 25% (art. 212). A conta: 25% de 40 milhões são 10 milhões. Foram aplicados 9, então faltou 1 milhão.', '', 2, [
    'Essa conta usa 18%, que dá R$ 7,2 milhões. Esse é o mínimo da União, não do Município.',
    'Essa conta usa 20%, que dá R$ 8 milhões. Os 20% formam o Fundeb e não são o mínimo do art. 212.',
    'Essa conta usa 30%, que dá R$ 12 milhões. O art. 212 pede 25%.',
    'Essa conta usa 70%, que dá R$ 28 milhões. Os 70% valem para o Fundeb e para o pagamento de profissionais.']],
  ['Para alcançar o mínimo de aplicação em ensino, um Estado somou às despesas do ano o pagamento de aposentadorias de professores com esses mesmos recursos. De acordo com a Constituição Federal, essa prática é:', ['vedada, porque esses recursos não podem pagar aposentadorias nem pensões.', 'permitida, porque o professor aposentado continua sendo profissional da educação básica.', 'permitida, se o gasto não passar de 30% do total aplicado no ano.', 'vedada apenas aos Municípios, porque os Estados têm previdência própria.', 'permitida, desde que o conselho do Fundeb aprove a despesa.'], 'É o art. 212, § 7º, incluído pela Emenda nº 108/2020. O dinheiro vinculado ao ensino deve chegar à escola que funciona hoje.', '', 3, [
    'A carreira do aposentado não muda a regra. O § 7º proíbe o uso desses recursos para aposentadorias e pensões.',
    'O § 7º não cria limite nem exceção. A proibição é total.',
    'A regra vale para todos os governos, porque alcança os recursos do art. 212 inteiro.',
    'O conselho acompanha e fiscaliza os gastos. Ele não pode autorizar o que a Constituição proíbe.']],
  ['Um empresário quer abrir uma escola particular em Manaus. Ele diz que não precisa de autorização, porque a Constituição afirma que o ensino é livre à iniciativa privada. Ele está:', ['errado, porque precisa de autorização e de avaliação de qualidade pelo poder público.', 'certo, porque a liberdade de ensino afasta o controle do poder público.', 'certo, desde que a escola não receba nenhum recurso público.', 'errado, porque a Constituição reserva o ensino fundamental e o médio às redes públicas.', 'errado, porque só entidade sem fins lucrativos pode oferecer ensino.'], 'O art. 209 diz que o ensino é livre à iniciativa privada, mas põe duas condições: cumprir as normas gerais da educação e ter autorização e avaliação de qualidade do poder público.', '', 1, [
    'A frase para na primeira metade do art. 209. A liberdade existe, com as condições que vêm logo depois.',
    'As condições do art. 209 valem para toda escola privada, com ou sem verba pública.',
    'Não há essa reserva. O art. 206 prevê a convivência de instituições públicas e privadas.',
    'Ter ou não lucro importa para receber recurso público, no art. 213. Para abrir uma escola, não.']],
  ['Sobre o Fundeb, previsto no art. 212-A da Constituição, analise as afirmações.\n\nI. Com a exceção prevista no próprio artigo, pelo menos 70% de cada fundo pagam profissionais da educação básica em efetivo exercício.\nII. Os Municípios podem usar os recursos do fundo em qualquer etapa de ensino, inclusive na superior.\nIII. A União complementa os recursos dos fundos.\n\nEstá correto o que se afirma em:', ['I e III, apenas.', 'I, apenas.', 'II e III, apenas.', 'I e II, apenas.', 'I, II e III.'], 'A I está no inciso XI, e a III, no inciso IV. A II está errada: o inciso VII manda aplicar o dinheiro só na atuação prioritária de cada um. Para os Municípios, são a educação infantil e o ensino fundamental.', '', 3, [
    'A I está certa, mas não é a única. A União também complementa os fundos, como diz a III.',
    'A III está certa, mas a II não. O Fundeb é da educação básica e não paga ensino superior.',
    'A I está certa, mas a II não: cada um aplica só na sua atuação prioritária. E faltou a III.',
    'A II derruba esta opção. O Município aplica na educação infantil e no fundamental, não em qualquer etapa.']],
  ['Uma escola comunitária, sem fins lucrativos, pediu recursos públicos à prefeitura. Pelo art. 213 da Constituição Federal, o pedido:', ['pode ser atendido, se ela aplicar as sobras em educação e garantir o destino do patrimônio.', 'deve ser negado, porque o recurso público só pode ir para escola pública.', 'deve ser atendido, porque toda escola privada tem direito a recurso público.', 'pode ser atendido, se a mensalidade ficar abaixo da média das escolas particulares da cidade.', 'deve ser negado, a menos que ela atenda apenas crianças da educação infantil.'], 'O art. 213 dá prioridade à escola pública, mas abre uma porta para as comunitárias, confessionais e filantrópicas. Se a escola fechar, o patrimônio vai para outra do mesmo tipo ou para o poder público.', '', 3, [
    'A escola pública é a regra, mas o próprio art. 213 traz a exceção das comunitárias, confessionais e filantrópicas.',
    'Não é toda escola privada. As que têm fins lucrativos ficam de fora, e as outras precisam cumprir condições.',
    'O valor da mensalidade não é critério do art. 213. Ele exige não ter lucro, aplicar as sobras em educação e garantir o destino do patrimônio.',
    'O art. 213 não limita a ajuda à educação infantil. Ele trata do tipo de escola e das condições que ela cumpre.']],
]);
assunto('sleg2', 'leg', 'Plano Nacional de Educação 2026-2036: Lei nº 15.388/2026', 'l15388', 'pnel', `
# O que é
A Lei nº 15.388, de abril de 2026, aprova o PNE com duração de dez anos, para cumprir o art. 214 da Constituição. Ela tem 19 objetivos, cada um com metas e estratégias.
# Quatro palavras do art. 2º
- Diretrizes: orientações gerais.
- Objetivos: mudanças esperadas.
- Metas: referências que permitem medir.
- Estratégias: ações propostas.
# Quem faz
- Estados, DF e Municípios elaboram seus planos por lei, também de dez anos.
- Cada governo faz um plano de ações a cada dois anos.
- O Inep publica os resultados das metas a cada dois anos.
- A União faz pelo menos duas conferências nacionais.
# Metas que mais interessam
- Creche: atender toda a demanda e chegar a 60% das crianças de até 3 anos.
- Pré-escola: todas as crianças de 4 e 5 anos até o 2º ano do plano.
- Alfabetização ao fim do 2º ano: 80% até o 5º ano do plano e todas até o fim.
- Conclusão na idade regular: 95% no 9º ano e 90% no ensino médio.
- Tempo integral: 50% das escolas públicas e 35% dos estudantes no 5º ano do plano.
- Sala de recursos: AEE para 80% do público até o 5º ano e para todos até o fim.
- Professores com formação superior específica até o 5º ano.
- Investimento público: 7,5% do PIB no 7º ano.
- Diretor escolhido por critérios técnicos de mérito e desempenho, com escuta da comunidade.
> Questão antiga cita a Lei nº 13.005/2014. Aquele era o PNE anterior, com 20 metas.`, [
  ['Pela Lei nº 15.388/2026, o Plano Nacional de Educação tem duração de:', ['dez anos, contados da publicação da lei.', 'dez anos, contados da posse do Presidente.', 'cinco anos, prorrogáveis por mais cinco.', 'vinte anos, com revisão na metade do prazo.', 'quatro anos, junto com o plano plurianual.'], 'É o art. 1º. O prazo de dez anos também está no art. 214 da Constituição.'],
  ['Nos termos da Lei nº 15.388/2026, as referências que permitem verificar se as mudanças esperadas foram alcançadas em um prazo são chamadas de:', ['metas.', 'diretrizes.', 'objetivos.', 'estratégias.', 'princípios.'], 'O art. 2º separa: diretrizes orientam, objetivos são as mudanças esperadas, metas medem e estratégias são as ações propostas.'],
  ['A Meta 3.a do novo PNE prevê que as crianças estejam alfabetizadas ao final do:', ['2º ano do ensino fundamental.', '1º ano do ensino fundamental.', '3º ano do ensino fundamental.', '5º ano do ensino fundamental.', 'último ano da pré-escola.'], 'Pelo menos 80% até o quinto ano de vigência e todas até o fim do decênio, sempre ao final do 2º ano do fundamental. No PNE anterior, a referência era o 3º ano.'],
  ['Sobre os planos estaduais e municipais de educação, a Lei nº 15.388/2026 estabelece que eles serão:', ['elaborados por lei específica, com duração decenal e de acordo com o PNE.', 'dispensados nos municípios que aderirem ao plano do Estado.', 'aprovados a cada dois anos por decreto do governador ou do prefeito, sem passar pelo Legislativo.', 'elaborados pelo Ministério da Educação e enviados aos entes.', 'facultativos, com duração definida por cada rede de ensino.'], 'É o art. 6º. O que se refaz a cada dois anos é o plano de ações educacionais, previsto no art. 13.'],
  ['Segundo a Meta 18.a do PNE vigente, os diretores das escolas públicas devem ser selecionados por:', ['critérios técnicos de mérito e desempenho, com escuta da comunidade escolar.', 'eleição direta, sem exigência de critérios técnicos.', 'concurso público específico para o cargo de diretor.', 'indicação do chefe do Poder Executivo, ouvida a Câmara.', 'sorteio entre os professores efetivos com mais tempo na escola em que o cargo está vago.'], 'A meta une as duas coisas: primeiro o processo com critérios técnicos, depois a escuta da comunidade.'],
  ['O órgão que deve publicar, a cada dois anos, os índices de alcance das metas do PNE é o:', ['Inep.', 'FNDE.', 'IBGE.', 'Conselho Nacional de Educação.', 'Fórum Nacional de Educação.'], 'O art. 11 dá essa tarefa ao Inep, com publicação até 31 de março. O IBGE ajuda com dados.'],
]);
assunto('sleg3', 'leg', 'Estatuto do Magistério do Amazonas: Lei nº 1.778/1987', 'l1778', 'l177', `
# Quem é do Magistério
O grupo reúne quem dá aula e quem trabalha com administração, supervisão, orientação, planejamento e inspeção. A lei fala em Professor e em Especialista de Educação.
# Entrada no cargo
- Posse: até 30 dias, prorrogáveis por mais 30.
- Exercício: até 30 dias depois, prorrogáveis por mais 30.
- Não há posse em promoção, reintegração e readaptação.
# Deveres (art. 155)
Assiduidade e pontualidade. Cumprir ordens, salvo as claramente ilegais. Empenhar-se pela educação integral do aluno. Tratar todos com urbanidade e sem preferência. Usar processos de ensino atuais. Participar de reuniões e atividades extracurriculares. Comunicar irregularidades. Manter a disciplina. Sugerir melhorias para o ensino público.
# Proibições (art. 156)
- Exercer comércio dentro da escola.
- Tratar de assuntos particulares no horário de trabalho.
- Usar o cargo para proveito pessoal.
- Coagir ou aliciar subordinados com fim partidário.
- Levar bens da escola sem autorização.
- Passar o serviço a outra pessoa fora dos casos da lei.
# Transgressão grave (art. 157)
Ação ou omissão que traga prejuízo físico, moral ou intelectual ao aluno.
# Cuidado com o que mudou
A lei é de 1987 e previa estágio probatório de 2 anos. Hoje são 3 anos, pela Constituição e pela Lei nº 3.951/2013.
> Aperfeiçoar-se é direito e também dever do professor. A banca gosta de dizer que é só um dos dois.`, [
  ['De acordo com a Lei Estadual nº 1.778/1987, integram o Grupo Magistério:', ['os que exercem a docência e os que atuam em administração, supervisão, orientação, planejamento e inspeção.', 'apenas os que exercem a docência em sala de aula.', 'todos os servidores que trabalham dentro das escolas.', 'os docentes e os servidores administrativos das secretarias de Educação, da capital e do interior, com vínculo efetivo ou temporário.', 'somente os docentes com curso de licenciatura plena.'], 'A lei inclui o Professor e o Especialista de Educação. Por isso ela vale também para o Pedagogo.'],
  ['NÃO é dever do membro do Magistério, segundo o Estatuto:', ['cumprir ordem superior mesmo quando manifestamente ilegal.', 'empenhar-se pela educação integral do aluno.', 'tratar com urbanidade os alunos, sem preferência.', 'comparecer às reuniões para as quais for convocado.', 'comunicar as irregularidades de que tiver conhecimento.'], 'O art. 155, III, manda cumprir as ordens, “salvo se manifestamente ilegais”. Os outros são deveres expressos.'],
  ['Uma professora vende cosméticos para as colegas na sala dos professores, no intervalo. Pela Lei nº 1.778/1987, essa conduta é:', ['proibida, porque a lei veda o comércio de qualquer natureza no ambiente escolar.', 'permitida, porque acontece no intervalo das aulas.', 'permitida, desde que os produtos não sejam vendidos a alunos nem às famílias que visitam a escola.', 'proibida apenas quando atrapalha o andamento das aulas.', 'permitida com autorização verbal do diretor da escola.'], 'O art. 156, IV, proíbe “comércio de qualquer natureza no ambiente escolar”. Não há exceção para o intervalo.'],
  ['Segundo a Lei nº 1.778/1987, deixar de haver posse é a regra nos casos de:', ['promoção, reintegração e readaptação.', 'nomeação em caráter efetivo e promoção.', 'nomeação em comissão e readaptação.', 'reversão, nomeação e reintegração.', 'nomeação para qualquer cargo do Magistério.'], 'A posse marca a entrada de quem foi nomeado. Quem é promovido, reintegrado ou readaptado já tomou posse antes.'],
  ['A omissão de um professor que causa prejuízo moral ao aluno é tratada pelo Estatuto do Magistério como:', ['transgressão passível de pena.', 'falha sem consequência, por não ser uma ação.', 'assunto exclusivo da Justiça comum.', 'infração apenas se houver prejuízo físico.', 'motivo de transferência automática de escola.'], 'O art. 157 cita ação OU omissão que traga prejuízo físico, moral ou intelectual ao aluno.'],
]);
assunto('sleg4', 'leg', 'Carreira na Seduc: Lei nº 3.951/2013 para o Magistério', 'l3951', 'l395', `
# Do que trata
É o Plano de Cargos, Carreiras e Remuneração (PCCR) dos servidores da Seduc. O grupo do Magistério reúne Professor e Pedagogo.
# Jornada
- 20 ou 40 horas por semana.
- Um terço da jornada é para trabalho pedagógico: planejar, corrigir, estudar e reunir.
# Estágio probatório
São 3 anos, com avaliação ano a ano (art. 17). Depois vem a estabilidade (art. 18). A contagem para, por exemplo, na licença-maternidade e no mandato classista (art. 19), e continua depois, sem perder o tempo já cumprido.
# Três formas de crescer (art. 24)
- Progressão horizontal: muda a referência dentro da mesma classe. No Magistério, exige pelo menos 4 anos na referência.
- Promoção vertical: sobe de classe pela titulação, como especialização, mestrado e doutorado. Não depende de vaga.
- Progressão diagonal: exige pelo menos 4 anos e avaliação de desempenho com resultado positivo.
# Títulos
A especialização deve ter no mínimo 360 horas, ser de instituição credenciada pelo MEC e ter ligação com a Educação e com o cargo (art. 26).
# Estudo
Professor e Pedagogo em mestrado ou doutorado ligado ao cargo são considerados em efetivo exercício, conforme regulamento (art. 14).
> Horizontal é tempo. Vertical é título. Diagonal é avaliação.`, [
  ['Na carreira do Magistério da Seduc/AM, a mudança para a classe superior por causa de um título de mestrado chama-se:', ['promoção vertical.', 'progressão horizontal.', 'progressão diagonal.', 'enquadramento.', 'readaptação.'], 'O art. 24 da Lei nº 3.951/2013 liga a promoção vertical à titulação. A horizontal depende do tempo, e a diagonal, da avaliação de desempenho.'],
  ['A progressão diagonal prevista na Lei nº 3.951/2013 depende de:', ['pelo menos 4 anos de interstício e avaliação de desempenho positiva.', 'apresentação de diploma de especialização, mestrado ou doutorado, mais dois anos no cargo.', 'existência de vaga na classe superior e ordem do Secretário.', 'tempo de serviço, sem necessidade de avaliação.', 'aprovação em novo concurso público para o cargo.'], 'É a única das três que tem a avaliação de desempenho como condição.'],
  ['Sobre o estágio probatório dos servidores da Seduc/AM, a Lei nº 3.951/2013 determina que ele:', ['dura 3 anos, e a aptidão do servidor é apurada ano a ano.', 'dura 2 anos, com uma única avaliação no final.', 'dura 3 anos e reinicia do zero depois de qualquer licença.', 'é dispensado para quem já foi professor temporário.', 'termina quando o servidor apresenta o título de especialista.'], 'O art. 17 fixa 3 anos com avaliação anual. Nas licenças do art. 19, a contagem fica suspensa e depois é retomada, sem perder o que já passou.'],
  ['Para a promoção vertical, o curso de pós-graduação lato sensu deve ter duração mínima de:', ['360 horas.', '180 horas.', '240 horas.', '400 horas.', '600 horas.'], 'O art. 26 exige 360 horas, instituição credenciada pelo MEC e ligação com a Educação e com o cargo.'],
  ['A parte da jornada do Magistério reservada ao trabalho pedagógico, como planejamento e correção, corresponde a:', ['um terço.', 'um quarto.', 'metade.', 'um quinto.', 'dois terços.'], 'Sobram dois terços para o trabalho direto com os alunos, o mesmo limite que o PNE usa como referência.'],
]);
assunto('sleg5', 'leg', 'Educação Especial no Amazonas: Resolução nº 138/2012 do CEE/AM', 'incl', 'r1381', `
# Do que trata
A Resolução nº 138/2012 do Conselho Estadual de Educação define como o sistema de ensino do Amazonas oferece a Educação Especial. Ela atravessa todos os níveis, etapas e modalidades.
# Quem é atendido (art. 4º)
- Pessoas com deficiência sensorial, física, intelectual ou múltipla.
- Pessoas com transtornos globais do desenvolvimento.
- Pessoas com altas habilidades ou superdotação.
# Onde
De preferência na classe comum do ensino regular (art. 9º). O atendimento especializado, em sala de recursos ou centro de apoio, complementa ou suplementa no contraturno.
# Turma inclusiva (art. 12)
- Um aluno por turma. Em caráter excepcional, até três.
- Alunos surdos da mesma série: até seis por turma.
- Tamanho da turma: 16 alunos na pré-escola, 20 no 1º ano, 25 do 2º ao 5º ano e 35 do 6º ao 9º ano e no ensino médio.
- Auxiliar da vida escolar, quando necessário.
- Currículo adaptado e flexível.
# Altas habilidades
O aluno pode avançar de ano. Uma banca com professores, gestor, pedagogo e secretário da escola faz a reclassificação.
# Hospital e casa
Há classe hospitalar e atendimento em domicílio para quem não pode ir à escola por tratamento de saúde.
# Leia junto com a norma federal
O Decreto nº 12.686/2025 é mais novo. Por ele, a falta de laudo não impede o atendimento especializado.
> Complementar é para deficiência e transtorno. Suplementar é para altas habilidades.`, [
  ['A Resolução nº 138/2012 do CEE/AM estabelece que o atendimento aos alunos da Educação Especial deve ocorrer:', ['preferencialmente em classes comuns do ensino regular.', 'exclusivamente em escolas especiais.', 'somente em salas de recursos multifuncionais.', 'em classes separadas dentro da escola regular.', 'preferencialmente em centros de apoio pedagógico.'], 'É o art. 9º. Sala de recursos e centro de apoio completam o trabalho no contraturno, sem substituir a classe comum.'],
  ['Pela Resolução nº 138/2012, a turma de 2º ao 5º ano que inclui aluno com deficiência deve ter, no máximo:', ['25 alunos.', '20 alunos.', '30 alunos.', '35 alunos.', '16 alunos.'], 'O art. 12 define 16 na pré-escola, 20 no 1º ano, 25 do 2º ao 5º ano e 35 nos anos finais e no ensino médio.'],
  ['Segundo a mesma resolução, a reclassificação de aluno com altas habilidades para avanço de estudos é feita por:', ['banca com professores, gestor, pedagogo e secretário da escola do aluno.', 'decisão da família, comunicada por escrito à direção.', 'parecer do médico que acompanha o estudante.', 'comissão da Secretaria de Educação, em Manaus.', 'prova única aplicada pelo Conselho Estadual de Educação, na capital, uma vez por ano.'], 'O art. 13 deixa a decisão com a própria escola, em banca. Repare que o pedagogo faz parte dela.'],
  ['São considerados alunos da Educação Especial, conforme a Resolução nº 138/2012, as pessoas com:', ['deficiência, transtornos globais do desenvolvimento e altas habilidades ou superdotação.', 'deficiência, dificuldades de aprendizagem e altas habilidades.', 'deficiência, defasagem de idade e série e transtornos de conduta, comprovados por laudo ou parecer da escola.', 'deficiência sensorial e física, somente.', 'qualquer transtorno, inclusive dislexia e TDAH.'], 'O art. 4º traz três grupos. Dislexia e TDAH têm acompanhamento próprio, pela Lei nº 14.254/2021, mas não formam o público da Educação Especial.'],
  ['Na organização das classes comuns inclusivas, os alunos surdos da mesma série poderão, segundo a resolução:', ['ser agrupados até o limite de seis por turma.', 'ser agrupados sem limite, por usarem a mesma língua.', 'ficar apenas um em cada turma, sem exceção.', 'ser matriculados somente em escolas específicas.', 'estudar em turmas de anos diferentes, no mesmo horário.'], 'É o parágrafo único do art. 12. O agrupamento favorece o uso da Libras entre os colegas.'],
]);
assunto('sleg6', 'leg', 'LDB: escola, docentes, avaliação, currículo e Conselho Escolar', 'ldb l14945', 'ldbl l149', `
# Art. 12 e art. 13: não troque
- Escola: elabora e executa a proposta pedagógica, administra pessoal e recursos, garante dias e horas-aula, informa as famílias.
- Docente: participa da elaboração da proposta, faz e cumpre o plano de trabalho, zela pela aprendizagem, cria estratégias de recuperação.
# Gestão democrática (art. 14)
- Profissionais participam do projeto pedagógico.
- Comunidade participa dos Conselhos Escolares.
- O Conselho Escolar é deliberativo. O diretor é membro nato. Os outros são eleitos pelos pares.
# Regras da educação básica (art. 24)
- Fundamental: 800 horas. Médio: 1.000 horas. Os dois em, no mínimo, 200 dias.
- Frequência mínima para aprovação: 75% do total de horas.
- Avaliação contínua e cumulativa. A qualidade vale mais que a quantidade.
- Recuperação obrigatória, de preferência paralela ao período letivo.
# Educação infantil (art. 31)
Frequência mínima de 60% e avaliação sem objetivo de promoção.
# Currículo (arts. 26 e 26-A)
Base nacional comum e parte diversificada. Inglês a partir do 6º ano. História e cultura afro-brasileira e indígena são obrigatórias no fundamental e no médio. Arte e educação física são componentes obrigatórios.
# Ensino médio (Lei nº 14.945/2024)
3.000 horas no total: pelo menos 2.400 de formação geral básica e 600 de itinerários. No curso técnico, a formação geral pode ser de 2.100 horas.
> Frequência: 75% no fundamental e no médio, 60% na educação infantil.`, [
  ['Elaborar e executar a proposta pedagógica é, segundo a LDB, incumbência:', ['do estabelecimento de ensino.', 'do docente.', 'do Conselho Escolar.', 'da Secretaria de Educação.', 'do Conselho Tutelar.'], 'O art. 12, I, dá essa tarefa à escola. O docente PARTICIPA da elaboração (art. 13, I). A banca troca os dois.'],
  ['Conforme a LDB, com as mudanças de 2023, o Conselho Escolar é órgão:', ['deliberativo, com o diretor da escola como membro nato.', 'consultivo, com o diretor da escola como membro nato e presidente.', 'deliberativo, formado somente por pais e alunos.', 'fiscal, ligado diretamente à Secretaria de Educação.', 'consultivo, com membros indicados pelo diretor.'], 'É o art. 14, § 1º. Deliberativo quer dizer que decide. Os demais membros são eleitos pelos seus pares.'],
  ['Para ser aprovado no ensino fundamental, o aluno precisa ter frequência mínima de:', ['75% do total de horas letivas.', '75% das aulas de cada disciplina.', '60% do total de horas letivas.', '70% do total de dias letivos.', '80% do total de horas letivas.'], 'O art. 24, VI, fala em 75% do TOTAL de horas letivas. Os 60% são da pré-escola (art. 31).'],
  ['Sobre a verificação do rendimento escolar, a LDB determina que:', ['os aspectos qualitativos prevalecem sobre os quantitativos.', 'a prova final prevalece sobre os resultados do período.', 'a recuperação é facultativa para a escola.', 'a aceleração de estudos é proibida no ensino fundamental.', 'a avaliação deve ocorrer apenas ao fim de cada bimestre.'], 'O art. 24, V, pede avaliação contínua e cumulativa. Prevalecem a qualidade e os resultados ao longo do período.'],
  ['Com a Lei nº 14.945/2024, a formação geral básica do ensino médio, fora da formação técnica, passou a ter carga horária mínima total de:', ['2.400 horas.', '1.800 horas.', '2.100 horas.', '3.000 horas.', '600 horas.'], 'São 2.400 horas de formação geral básica e 600 de itinerário, somando 3.000. As 2.100 horas valem para quem faz a formação técnica. O limite de 1.800 horas era da lei anterior.'],
  ['A escola deve notificar o Conselho Tutelar quando o aluno tiver faltas acima de:', ['30% do percentual permitido em lei.', '30% dos dias letivos.', '50% do percentual permitido em lei.', '25% do total de horas letivas.', '75% do percentual permitido em lei.'], 'O art. 12, VIII, fala em 30% DO PERCENTUAL permitido. Como se pode faltar até 25%, o aviso vem bem antes de o aluno perder o ano.'],
]);
assunto('sleg7', 'leg', 'Concursos no Amazonas (Lei nº 4.605/2018) e LGPD: noções', 'l4605 lgpd', 'l460 lgpdl', `
# Lei nº 4.605/2018
Traz normas gerais para concursos da administração direta, autárquica e fundacional do Amazonas.
- Princípios (art. 2º): ineditismo, motivação, julgamento objetivo, competitividade, seletividade e probidade administrativa.
- Validade: até 2 anos, prorrogável uma vez por igual período.
- Vagas para pessoas com deficiência: 20% em cada cargo.
- Pessoa com deficiência: 60 minutos a mais de prova. O laudo não pode ser exigido na inscrição, só depois da prova objetiva.
- É proibido marcar, no mesmo dia, provas de carreiras estaduais diferentes.
- O edital vincula o órgão, a banca e os candidatos.
# LGPD na escola (Lei nº 13.709/2018)
- Dado pessoal: identifica alguém, como nome, CPF e endereço.
- Dado sensível: origem racial, religião, opinião política, saúde, vida sexual, genética e biometria.
- Titular: a pessoa dona dos dados.
- Controlador: decide sobre o uso. Operador: trata os dados em nome do controlador.
- Encarregado: faz a ponte entre controlador, titulares e ANPD.
- Crianças e adolescentes: tratamento no melhor interesse deles.
> Laudo médico de aluno é dado sensível. Não circula em grupo de mensagem.`, [
  ['Segundo a Lei Estadual nº 4.605/2018, o prazo de validade do concurso público é de:', ['até dois anos, prorrogável uma vez por igual período.', 'dois anos, prorrogável quantas vezes for necessário até chamar todos os aprovados.', 'até quatro anos, sem prorrogação.', 'um ano, prorrogável uma vez por mais dois anos.', 'até dois anos, sem possibilidade de prorrogação.'], 'O art. 6º repete a regra do art. 37, III, da Constituição.'],
  ['Pela redação vigente da Lei nº 4.605/2018, o percentual de vagas reservadas a pessoas com deficiência, em cada cargo, é de:', ['20%.', '5%.', '10%.', '15%.', '25%.'], 'A lei já previu de 10% a 20%, em 2019. Desde a Lei nº 5.295/2020, voltou a ser de 20%.'],
  ['O diretor publicou, no grupo de mensagens dos pais, o laudo médico de um aluno para explicar suas faltas. Para a LGPD, o laudo é:', ['dado pessoal sensível, porque se refere à saúde.', 'dado público, porque a escola é um órgão público.', 'dado anônimo, porque foi enviado a um grupo fechado.', 'dado pessoal comum, porque não traz o CPF do aluno.', 'dado fora da lei, porque o aluno é menor de idade.'], 'Informação de saúde ligada a uma pessoa é dado sensível. E, por ser de criança ou adolescente, o cuidado é ainda maior.'],
  ['Na LGPD, a quem cabem as decisões sobre o tratamento dos dados pessoais?', ['Ao controlador.', 'Ao operador.', 'Ao titular.', 'Ao encarregado.', 'À ANPD.'], 'O controlador decide, e o operador executa em nome dele. O titular é o dono dos dados, e o encarregado faz a comunicação.'],
  ['Conforme a Lei nº 4.605/2018, a apresentação de laudo médico pelo candidato com deficiência:', ['não pode ser exigida como condição para a inscrição.', 'deve ser feita sempre no ato da inscrição.', 'é dispensada em todas as fases do concurso.', 'só é exigida depois da nomeação.', 'pode ser trocada por declaração de próprio punho.'], 'O art. 8º proíbe exigir o laudo na inscrição e o torna obrigatório para seguir às fases depois da prova objetiva.'],
]);
