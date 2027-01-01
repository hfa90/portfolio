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
# Para que serve este assunto
O Plano Nacional de Educação, ou PNE, diz aonde a educação do país deve chegar em dez anos. O plano atual é a Lei nº 15.388, de 14 de abril de 2026. Por ser novo, tem boa chance de aparecer na prova.
# As quatro palavras do art. 2º
| Palavra | O que é | Exemplo |
| Diretriz | Orientação geral | Promover a cultura da paz |
| Objetivo | Mudança que se espera | Garantir a qualidade da educação infantil |
| Meta | Referência que permite medir | 80% das crianças alfabetizadas |
| Estratégia | Ação proposta | O que o governo vai fazer |
O plano tem 19 objetivos. Cada um tem metas e estratégias.
# Quem faz o quê
- Estados, Distrito Federal e Municípios: fazem os próprios planos, por lei e também com dez anos de duração. O prazo é de 12 meses para os Estados e de 15 meses para os Municípios.
- Todos os governos: fazem um plano de ações educacionais a cada 2 anos.
- Inep: publica os resultados das metas a cada 2 anos, até 31 de março.
- União: faz pelo menos 2 conferências nacionais no período.
- Fórum Nacional de Educação: acompanha o plano e coordena as conferências.
# Metas da educação básica
| Assunto | Até o 5º ano do plano | Até o fim |
| Alfabetização no fim do 2º ano | 80% das crianças | Todas |
| Matemática no fim do 2º ano | 80% no nível adequado | Todas |
| Atendimento especializado, o AEE | 80% do público | Todos |
| Alfabetização de quem tem 15 anos ou mais | 97% | Superar o analfabetismo |
| Internet para uso pedagógico nas escolas | 75% | Todas |
# Metas com outros prazos
- Pré-escola: todas as crianças de 4 e 5 anos, até o 2º ano do plano.
- Escola dos 6 aos 17 anos: todos, até o 3º ano do plano.
- Creche: toda a procura atendida e pelo menos 60% das crianças de até 3 anos, até o fim.
- Conclusão na idade regular: 95% no 9º ano e 90% no ensino médio.
- Tempo integral: no mínimo 7 horas por dia, em 50% das escolas públicas, até o 5º ano do plano.
- Dinheiro: 7,5% do PIB até o 7º ano e 10% até o fim.
# Professor e gestão
- Todos os docentes com formação superior específica, até o 5º ano do plano.
- No máximo 2/3 da jornada em sala, com os alunos.
- Diretor escolhido por critérios técnicos de mérito e desempenho, e depois com escuta da comunidade.
- Conselho escolar funcionando em todas as escolas públicas.
# Exemplo resolvido
“Atender todas as crianças de 4 e 5 anos até o 2º ano do plano” é diretriz, objetivo, meta ou estratégia?
- Passo 1: dá para medir? Sim, com o número de crianças atendidas.
- Passo 2: tem prazo? Sim, o 2º ano do plano.
- Passo 3: se mede e tem prazo, é meta.
# Onde mais se erra
| Parece | Mas é |
| Alfabetizar até o 3º ano | Até o fim do 2º ano |
| O plano municipal sai por decreto | Sai por lei, com dez anos |
| O Fórum publica os resultados | Quem publica é o Inep |
| São 20 metas | Eram 20 no plano antigo. O atual tem 19 objetivos, com várias metas |
> Se a questão citar a Lei nº 13.005/2014, ela fala do PNE antigo.`, [
  ['Pela Lei nº 15.388/2026, o Plano Nacional de Educação tem duração de:', ['dez anos, contados da publicação da lei.', 'dez anos, contados da posse do Presidente.', 'cinco anos, prorrogáveis por mais cinco.', 'vinte anos, com revisão na metade do prazo.', 'quatro anos, junto com o plano plurianual.'], 'É o art. 1º. O prazo de dez anos também está no art. 214 da Constituição.', '', 1, [
    'A duração está certa, mas o prazo corre da publicação da lei, não da posse.',
    'O PNE não é de cinco anos. Cinco anos é quando as metas podem ser revistas.',
    'Vinte anos não é o prazo. A Constituição fala em plano decenal, de dez anos.',
    'Quatro anos é o prazo do plano plurianual, que é lei de orçamento.']],
  ['Nos termos da Lei nº 15.388/2026, as referências que permitem verificar se as mudanças esperadas foram alcançadas em um prazo são chamadas de:', ['metas.', 'diretrizes.', 'objetivos.', 'estratégias.', 'princípios.'], 'O art. 2º separa: diretrizes orientam, objetivos são as mudanças esperadas, metas medem e estratégias são as ações propostas.', '', 2, [
    'Diretrizes são orientações gerais. Elas não medem resultado.',
    'Objetivos são as próprias mudanças esperadas. Quem mede se aconteceram é a meta.',
    'Estratégias são as ações propostas para chegar lá.',
    'O art. 2º não define princípios. Ele traz só quatro palavras.']],
  ['A Meta 3.a do novo PNE prevê que as crianças estejam alfabetizadas ao final do:', ['2º ano do ensino fundamental.', '1º ano do ensino fundamental.', '3º ano do ensino fundamental.', '5º ano do ensino fundamental.', 'último ano da pré-escola.'], 'Pelo menos 80% até o quinto ano de vigência e todas até o fim do decênio, sempre ao final do 2º ano do fundamental. No PNE anterior, a referência era o 3º ano.', '', 1, [
    'A lei dá mais um ano. A referência é o fim do 2º ano.',
    'Essa era a referência do PNE anterior.',
    'O 5º ano escolar é tarde demais. Não confunda com o quinto ano de vigência do plano.',
    'A pré-escola prepara o caminho, mas a meta é do ensino fundamental.']],
  ['Sobre os planos estaduais e municipais de educação, a Lei nº 15.388/2026 estabelece que eles serão:', ['elaborados por lei específica, com duração decenal e de acordo com o PNE.', 'dispensados nos municípios que aderirem ao plano do Estado.', 'aprovados a cada dois anos por decreto do governador ou do prefeito, sem passar pelo Legislativo.', 'elaborados pelo Ministério da Educação e enviados aos entes.', 'facultativos, com duração definida por cada rede de ensino.'], 'É o art. 6º. O que se refaz a cada dois anos é o plano de ações educacionais, previsto no art. 13.', '', 2, [
    'A lei não dispensa os Municípios. Cada um faz o seu plano.',
    'O plano precisa de lei, que passa pelo Legislativo. De dois em dois anos é o plano de ações.',
    'O Ministério apoia, mas quem elabora é cada governo.',
    'O plano é obrigatório, e a duração é de dez anos.']],
  ['Segundo a Meta 18.a do PNE vigente, os diretores das escolas públicas devem ser selecionados por:', ['critérios técnicos de mérito e desempenho, com escuta da comunidade escolar.', 'eleição direta, sem exigência de critérios técnicos.', 'concurso público específico para o cargo de diretor.', 'indicação do chefe do Poder Executivo, ouvida a Câmara.', 'sorteio entre os professores efetivos com mais tempo na escola em que o cargo está vago.'], 'A meta une as duas coisas: primeiro o processo com critérios técnicos, depois a escuta da comunidade.', '', 2, [
    'A comunidade é ouvida, mas a meta exige antes os critérios técnicos.',
    'A meta fala em processo seletivo com critérios técnicos, não em concurso para o cargo.',
    'A indicação política é o que a meta quer substituir.',
    'Tempo de casa e sorteio não medem mérito nem desempenho.']],
  ['O órgão que deve publicar, a cada dois anos, os índices de alcance das metas do PNE é o:', ['Inep.', 'FNDE.', 'IBGE.', 'Conselho Nacional de Educação.', 'Fórum Nacional de Educação.'], 'O art. 11 dá essa tarefa ao Inep, com publicação até 31 de março. O IBGE ajuda com dados.', '', 1, [
    'O FNDE cuida de recursos e programas. Ele não publica os índices das metas.',
    'O IBGE ajuda com dados, mas quem publica é o Inep.',
    'O Conselho participa do monitoramento, mas não faz essa publicação.',
    'O Fórum acompanha o plano e coordena as conferências. A publicação é do Inep.']],
  ['“Promover a cultura da paz e prevenir a violência no ambiente escolar” aparece na Lei nº 15.388/2026 como orientação geral para todas as políticas. Pelo art. 2º, trata-se de uma:', ['diretriz.', 'meta.', 'estratégia.', 'lei de orçamento.', 'projeção.'], 'As diretrizes estão no art. 3º. A da cultura da paz é o inciso VII.', '', 2, [
    'A meta traz uma referência para medir, com prazo. Aqui não há número nem prazo.',
    'A estratégia é uma ação proposta para alcançar objetivos e metas.',
    'O orçamento define gastos. Ele não é uma das quatro palavras do art. 2º.',
    'Projeções são cálculos feitos pelo Inep sobre as metas.']],
  ['Um prefeito quer aprovar o plano municipal de educação por decreto, com validade de quatro anos. De acordo com a Lei nº 15.388/2026, ele está:', ['errado na forma e no prazo.', 'certo na forma e errado no prazo.', 'errado na forma e certo no prazo.', 'certo na forma e no prazo.', 'certo, se o Estado já tiver aprovado o plano estadual.'], 'É o art. 6º. Os planos são feitos por lei específica, com duração decenal e participação da comunidade.', '', 2, [
    'A forma também está errada. O plano precisa de lei específica.',
    'O prazo também está errado. O plano dura dez anos.',
    'As duas coisas estão erradas: é por lei e por dez anos.',
    'O plano do Estado não substitui nem muda as regras do plano municipal.']],
  ['Sobre o atendimento na educação infantil, a Lei nº 15.388/2026 prevê, até o segundo ano de vigência do plano:', ['pré-escola para todas as crianças de 4 a 5 anos.', 'creche para todas as crianças de até 3 anos, com matrícula obrigatória.', 'pré-escola para 80% das crianças de 4 a 5 anos.', 'tempo integral em todas as creches públicas.', 'creche para 60% das crianças de até 3 anos.'], 'É a Meta 1.c. O prazo é curto porque a matrícula na pré-escola já é obrigatória.', '', 2, [
    'Na creche, a meta é atender a procura e chegar a pelo menos 60%, até o fim do plano.',
    'A faixa de idade está certa, mas a meta é atender todas.',
    'O tempo integral tem outra meta, com outro prazo.',
    'O número está certo, mas o prazo é o fim da vigência do plano.']],
  ['Em relação ao investimento público em educação, a Meta 19.a do PNE prevê alcançar, até o final do decênio:', ['10% do Produto Interno Bruto.', '7,5% do Produto Interno Bruto.', '25% do Produto Interno Bruto.', '18% do Produto Interno Bruto.', '15% do Produto Interno Bruto.'], 'São dois degraus: 7,5% do PIB até o sétimo ano e 10% até o fim do plano.', '', 2, [
    'Esse é o passo do meio, previsto para o sétimo ano.',
    'Os 25% são da receita de impostos de Estados e Municípios. Não são do PIB.',
    'Os 18% são da receita de impostos da União, no art. 212 da Constituição.',
    'Esse número não aparece na meta de financiamento.']],
  ['Sobre a Lei nº 15.388/2026, analise as afirmações.\n\nI. As metas podem ser revistas no prazo de cinco anos.\nII. A União fará no mínimo duas conferências nacionais de educação.\nIII. O plano de ações educacionais é obrigatório apenas para a União.\n\nEstá correto o que se afirma em:', ['I e II, apenas.', 'I, apenas.', 'II e III, apenas.', 'I e III, apenas.', 'I, II e III.'], 'São os arts. 29, 9º e 13. O plano de ações é refeito a cada dois anos.', '', 3, [
    'A I está certa, mas a II também, no art. 9º.',
    'A III está errada: todos os governos fazem o plano de ações. E faltou a I.',
    'A III está errada, e a II, que está certa, ficou de fora.',
    'A III derruba esta opção. União, Estados, Distrito Federal e Municípios fazem o plano de ações.']],
  ['Em uma rede estadual, 48 de cada 100 professores não têm cargo efetivo. De acordo com a Meta 17.d do PNE, até o quinto ano do plano a rede deve:', ['reduzir esse número para no máximo 30 em cada 100.', 'manter esse número, porque o limite previsto é de 50 em cada 100 profissionais.', 'zerar o número de professores sem cargo efetivo.', 'reduzir esse número para no máximo 10 em cada 100.', 'reduzir esse número à metade, qualquer que seja a rede.'], 'A Meta 17.d quer mais professores efetivos, com ingresso por concurso. O teto vale para cada rede pública.', '', 3, [
    'O limite é de 30%. Com 48%, a rede está acima dele.',
    'A meta admite até 30%. Ela não exige chegar a zero.',
    'O limite da meta é de 30%, não de 10%.',
    'Metade de 48 é 24, mas a lei não usa essa conta. Ela fixa um teto de 30%.']],
]);
assunto('sleg3', 'leg', 'Estatuto do Magistério do Amazonas: Lei nº 1.778/1987', 'l1778', 'l177', `
# Para que serve este assunto
A Lei nº 1.778/1987 é o Estatuto do Magistério do Amazonas. Ela diz quem faz parte do grupo, como o professor entra no cargo, o que deve fazer, o que não pode fazer e quais penas existem.
# Quem é do Magistério (art. 3º)
| Nome na lei | O que faz |
| Professor | Dá aula |
| Especialista de Educação | Trabalha com administração, planejamento, orientação, supervisão e inspeção |
Por isso o Pedagogo também segue este Estatuto.
# Entrada no cargo
| Passo | Prazo | Pode prorrogar? |
| Posse | 30 dias depois da publicação do ato | Sim, por mais 30 |
| Exercício | 30 dias depois da posse | Sim, por mais 30 |
Não há posse em promoção, reintegração e readaptação. Nesses casos, a pessoa já tomou posse antes.
# Deveres mais cobrados (art. 155)
- Ser assíduo e pontual.
- Cumprir ordens, salvo as claramente ilegais.
- Guardar sigilo sobre assunto confidencial.
- Empenhar-se pela educação integral do aluno.
- Tratar todos com urbanidade, sem preferência.
- Comunicar as irregularidades que conhecer no trabalho.
- Participar de reuniões e de atividades extracurriculares.
# Proibições mais cobradas (art. 156)
- Exercer comércio dentro da escola.
- Tratar de assunto particular no horário de trabalho.
- Passar o próprio serviço a outra pessoa, fora dos casos da lei.
- Usar o cargo para proveito pessoal.
- Coagir ou aliciar subordinados com fim partidário.
- Usar bens do Estado em serviço particular.
# Transgressões contra o aluno (art. 157)
- Ação ou omissão que traga prejuízo físico, moral ou intelectual.
- Castigo físico ou humilhante.
- Ato que sirva de mau exemplo.
- Discriminação por etnia, condição social, nível intelectual, sexo, credo ou política.
# Penas (arts. 158 a 164)
| Pena | Quando |
| Repreensão | Indisciplina ou descumprimento de dever. É por escrito |
| Suspensão | Falta grave ou reincidência. Até 90 dias |
| Demissão | Casos mais graves, como abandono de cargo |
| Destituição de função | Falta de cuidado no dever ou tolerância com erro de outro |
| Cassação de aposentadoria | Falta punível com demissão, cometida quando estava na ativa |
# Duas faltas que levam à demissão
| Nome | Como acontece |
| Abandono de cargo | Mais de 30 dias seguidos sem justificativa |
| Inassiduidade habitual | 60 dias intercalados em 12 meses, sem justificativa |
# Aperfeiçoamento (art. 66)
É um direito-dever. Vale para o professor e também para a Administração.
# Cuidado com o que mudou
A lei é de 1987 e previa estágio probatório de 2 anos e jornada de 30 horas. Hoje o estágio é de 3 anos, e a jornada é de 20 ou 40 horas, pela Lei nº 3.951/2013.
# Exemplo resolvido
Um professor faltou 20 dias seguidos em março e 25 dias seguidos em agosto, sem justificar. Houve abandono de cargo?
- Passo 1: abandono pede mais de 30 dias seguidos. Nenhum período chegou a isso.
- Passo 2: inassiduidade pede 60 dias em 12 meses. A soma é 45.
- Passo 3: não houve nenhuma das duas. Mesmo assim, ele perde os dias e pode receber outra pena.
# Onde mais se erra
| Parece | Mas é |
| Aperfeiçoar-se é só um direito | É direito e também dever |
| Toda ordem do chefe deve ser cumprida | Menos a que é claramente ilegal |
| Omissão não gera pena | Gera, se prejudicar o aluno |
| Abandono é com 30 dias | É com MAIS de 30 dias seguidos |
> Seguidos, mais de 30: abandono. Espalhados, 60: inassiduidade.`, [
  ['De acordo com a Lei Estadual nº 1.778/1987, integram o Grupo Magistério:', ['os que exercem a docência e os que atuam em administração, supervisão, orientação, planejamento e inspeção.', 'apenas os que exercem a docência em sala de aula nas escolas públicas estaduais, com turma própria.', 'todos os servidores que trabalham dentro das escolas.', 'os docentes e os servidores administrativos das secretarias de Educação, da capital e do interior, com vínculo efetivo ou temporário.', 'somente os docentes com curso de licenciatura plena.'], 'A lei inclui o Professor e o Especialista de Educação. Por isso ela vale também para o Pedagogo.', '', 2, [
    'A docência está incluída, mas não é a única. A lei também cita o Especialista de Educação.',
    'Merendeiros, vigias e secretários seguem outras carreiras. O Estatuto é do Magistério.',
    'Trabalhar na Secretaria não basta. É preciso ter uma das atividades do art. 3º.',
    'A lei não restringe o grupo à licenciatura. Ele inclui também os especialistas.']],
  ['NÃO é dever do membro do Magistério, segundo o Estatuto:', ['cumprir ordem superior mesmo quando manifestamente ilegal.', 'empenhar-se pela educação integral do aluno.', 'tratar com urbanidade os alunos e as demais pessoas, sem preferência.', 'comparecer às reuniões para as quais for convocado.', 'comunicar as irregularidades de que tiver conhecimento.'], 'O art. 155, III, manda cumprir as ordens, “salvo se manifestamente ilegais”. Os outros são deveres expressos.', '', 1, [
    'É dever, no art. 155, VII.',
    'É dever, no art. 155, IX.',
    'É dever, no art. 155, XX.',
    'É dever, no art. 155, XVI.']],
  ['Uma professora vende cosméticos para as colegas na sala dos professores, no intervalo. Pela Lei nº 1.778/1987, essa conduta é:', ['proibida, porque a lei veda o comércio de qualquer natureza no ambiente escolar.', 'permitida, porque acontece no intervalo das aulas.', 'permitida, desde que os produtos não sejam vendidos a alunos nem às famílias que visitam a escola.', 'proibida apenas quando atrapalha o andamento das aulas.', 'permitida com autorização verbal do diretor da escola.'], 'O art. 156, IV, proíbe “comércio de qualquer natureza no ambiente escolar”. Não há exceção para o intervalo.', '', 2, [
    'O intervalo também é no ambiente escolar. A lei não abre exceção.',
    'Não importa quem compra. A proibição é de vender dentro da escola.',
    'A lei não exige que a aula seja atrapalhada. O comércio já é vedado.',
    'O diretor não pode autorizar o que a lei proíbe.']],
  ['Segundo a Lei nº 1.778/1987, deixar de haver posse é a regra nos casos de:', ['promoção, reintegração e readaptação.', 'nomeação em caráter efetivo e promoção.', 'nomeação em comissão e readaptação.', 'reversão, nomeação e reintegração.', 'nomeação para qualquer cargo do Magistério.'], 'A posse marca a entrada de quem foi nomeado. Quem é promovido, reintegrado ou readaptado já tomou posse antes.', '', 2, [
    'Na promoção não há posse, mas na nomeação há.',
    'Na readaptação não há posse. Já o nomeado em comissão toma posse.',
    'A reintegração está certa, mas o nomeado precisa tomar posse.',
    'É o contrário. A posse existe justamente para quem é nomeado.']],
  ['A omissão de um professor que causa prejuízo moral ao aluno é tratada pelo Estatuto do Magistério como:', ['transgressão passível de pena.', 'falha sem consequência, por não ser uma ação.', 'assunto exclusivo da Justiça comum.', 'infração apenas se houver prejuízo físico.', 'motivo de transferência automática de escola.'], 'O art. 157 cita ação OU omissão que traga prejuízo físico, moral ou intelectual ao aluno.', '', 2, [
    'A lei cita ação e omissão. Deixar de agir também pode ser falta.',
    'A Justiça pode atuar, mas o Estatuto também prevê pena.',
    'O prejuízo pode ser físico, moral ou intelectual.',
    'Mudança de escola não é pena. As penas estão no art. 158.']],
  ['Uma professora ficou 34 dias seguidos sem ir ao trabalho e não apresentou justificativa. Segundo a Lei nº 1.778/1987, a conduta caracteriza:', ['abandono de cargo, punido com demissão.', 'inassiduidade habitual, punida com suspensão de até noventa dias.', 'abandono de cargo, punido com repreensão.', 'falta leve, resolvida com o desconto dos dias.', 'licença para interesse particular, sem remuneração.'], 'É o art. 164, § 1º: mais de trinta dias consecutivos, sem justa causa.', '', 2, [
    'Inassiduidade é de faltas intercaladas, 60 dias em 12 meses. E a pena dela também é demissão.',
    'É abandono, mas a pena é demissão. Repreensão é para faltas leves.',
    'O desconto acontece, mas passar de 30 dias seguidos é falta grave.',
    'Licença precisa ser pedida e concedida antes. Ela não nasce da ausência.']],
  ['Para punir a conversa, um professor deixou um aluno de pé, virado para a parede, diante da turma. De acordo com o Estatuto do Magistério do Amazonas, a conduta é:', ['transgressão, por impor castigo humilhante ao aluno.', 'permitida, porque manter a disciplina em sala é dever do professor.', 'permitida, porque não houve agressão física.', 'transgressão somente se a família reclamar.', 'falta sem pena, por ser a primeira vez.'], 'É o art. 157, III. O ECA também proíbe humilhar ou ridicularizar a criança.', '', 2, [
    'Manter a disciplina é dever, mas não por meio de castigo humilhante.',
    'A lei proíbe o castigo físico e também o humilhante.',
    'A falta existe pelo ato. Ela não depende de reclamação.',
    'A primeira vez pode influir na pena, mas não apaga a transgressão.']],
  ['O ato de nomeação de Paulo foi publicado em 2 de março. No dia 10 de abril, ele ainda não tinha tomado posse e não havia pedido prorrogação. Pela Lei nº 1.778/1987:', ['o ato de provimento será tornado sem efeito.', 'ele ainda pode tomar posse, porque o prazo legal é de sessenta dias corridos.', 'ele será demitido por abandono de cargo.', 'ele passa para o fim da lista de aprovados.', 'ele toma posse direto no exercício, sem formalidade.'], 'É o art. 36. De 2 de março a 10 de abril passaram 39 dias, mais que os 30 do prazo inicial.', '', 3, [
    'O prazo é de trinta dias. Só chega a sessenta com pedido de prorrogação.',
    'Quem não tomou posse ainda não ocupa o cargo. Por isso não há demissão.',
    'A lei não prevê essa troca de posição. O ato perde o efeito.',
    'A posse vem antes do exercício. Uma não substitui a outra.']],
  ['Segundo a Lei nº 1.778/1987, o aperfeiçoamento do integrante do Magistério é:', ['um direito-dever, que alcança também a Administração.', 'um direito do professor, que ele usa somente se quiser e quando quiser.', 'um dever apenas de quem está em estágio probatório.', 'um favor da Administração, dado por merecimento.', 'uma obrigação exclusiva da escola em que ele trabalha.'], 'É o art. 66. O objetivo é melhorar o desempenho do profissional e o ensino.', '', 1, [
    'É direito, mas também é dever. A lei usa a expressão “direito-dever”.',
    'A lei fala do integrante do Magistério em geral, não só do iniciante.',
    'Não é favor. A Administração também tem o dever de promover.',
    'A Secretaria faz os planos, e a escola pode ter iniciativas próprias.']],
  ['Uma professora combinou com a irmã, que não é servidora, para dar suas aulas durante uma semana. Ela não avisou a direção. Conforme o Estatuto do Magistério, essa conduta é:', ['proibida, porque o cargo não pode ser passado a outra pessoa.', 'permitida, se a irmã tiver licenciatura na mesma disciplina da professora.', 'permitida, porque os alunos não ficaram sem aula.', 'proibida somente se houver pagamento à irmã.', 'permitida por até três dias no mês.'], 'É o art. 156, VI. A substituição oficial é pedida pelo diretor e feita por outro professor da rede.', '', 2, [
    'Ter formação não resolve. A irmã não ocupa o cargo.',
    'O resultado não muda a regra. A substituição segue o caminho da lei.',
    'A proibição não depende de dinheiro.',
    'Três dias é o limite de faltas abonadas por doença. Não é para mandar outra pessoa.']],
  ['Sobre a pena de suspensão no Estatuto do Magistério do Amazonas, é correto afirmar que ela:', ['dura no máximo noventa dias e retira os direitos e vantagens do cargo.', 'dura no máximo trinta dias, com pagamento normal da remuneração e das vantagens.', 'é aplicada nos casos leves, por escrito.', 'tem prazo livre, definido pelo diretor da escola.', 'só pode ser aplicada por decisão da Justiça.'], 'É o art. 161. Ela cabe em caso de falta grave ou de reincidência.', '', 2, [
    'O limite é de noventa dias, e o suspenso perde os direitos e vantagens do período.',
    'Essa é a repreensão. A suspensão é para falta grave ou reincidência.',
    'A lei fixa o teto de noventa dias.',
    'É pena administrativa. A própria Administração aplica.']],
  ['Sobre os deveres do membro do Magistério na Lei nº 1.778/1987, analise as afirmações.\n\nI. Guardar sigilo sobre assuntos confidenciais é dever.\nII. Participar de atividades extracurriculares é opcional.\nIII. Comunicar à autoridade superior as irregularidades que conhecer no cargo é dever.\n\nEstá correto o que se afirma em:', ['I e III, apenas.', 'I, apenas.', 'II e III, apenas.', 'I e II, apenas.', 'I, II e III.'], 'São os incisos IV, XIII e XVI do art. 155.', '', 3, [
    'A I está certa, mas a III também, no inciso XVI.',
    'A II está errada: participar dessas atividades é dever. E faltou a I.',
    'A II está errada, e a III, que está certa, ficou de fora.',
    'A II derruba esta opção. O inciso XIII inclui as atividades extracurriculares entre os deveres.']],
]);
assunto('sleg4', 'leg', 'Carreira na Seduc: Lei nº 3.951/2013 para o Magistério', 'l3951', 'l395', `
# Para que serve este assunto
A Lei nº 3.951/2013 é o Plano de Cargos, Carreiras e Remuneração da Seduc. Ela mostra a jornada, o estágio probatório e como o professor e o pedagogo crescem na carreira.
# Duas palavras para entender a tabela
- Classe: muda com a titulação, como especialização, mestrado e doutorado.
- Referência: muda com o tempo de serviço. É uma letra, e a primeira é a A.
# Jornada (arts. 4º e 5º)
| Jornada por semana | Com os alunos, 2/3 | Trabalho pedagógico, 1/3 |
| 20 horas | 13 h 20 min | 6 h 40 min |
| 40 horas | 26 h 40 min | 13 h 20 min |
O trabalho pedagógico inclui preparar aula, corrigir, estudar e participar de reunião. Em regra, é feito na escola.
# Estágio probatório (arts. 17 a 19)
- Dura 3 anos, com avaliação ano a ano.
- Aprovado, o servidor ganha estabilidade.
- A contagem para em alguns casos e depois continua de onde parou. Exemplos: licença-maternidade, mandato classista, mandato eletivo e licença para a própria saúde acima de 180 dias.
# Três formas de crescer no Magistério (art. 24)
| Nome | O que muda | O que exige |
| Progressão horizontal | A referência, na mesma classe | No mínimo 4 anos na referência |
| Promoção vertical | A classe | Título |
| Progressão diagonal | A tabela de vencimento, na mesma classe e referência | No mínimo 4 anos e avaliação de desempenho positiva |
Nenhuma das três depende de vaga no Magistério. Quem está na referência A não tem direito à diagonal. A avaliação para ela começa no segundo período de 4 anos.
# Quais títulos valem (art. 26)
- Especialização: no mínimo 360 horas, em instituição credenciada pelo MEC.
- Mestrado e doutorado: credenciados pela Capes. Se feitos no exterior, precisam ser revalidados no Brasil.
- Todos: ligados à Educação e às atividades do cargo.
# Estudo (art. 14)
O professor ou pedagogo em mestrado ou doutorado ligado ao cargo é considerado em efetivo exercício e recebe o vencimento, conforme o regulamento.
# Magistério e apoio são diferentes
| | Magistério | Apoio à educação |
| Jornada | 20 ou 40 horas | 30 horas |
| Horizontal | 4 anos | 18 meses |
| Vertical | Por título, sem depender de vaga | 24 meses na classe, e depende de vaga |
# Exemplo resolvido
Marta, professora estável, terminou um mestrado em Educação credenciado pela Capes. O que ela pode pedir?
- Passo 1: o que ela tem de novo? Um título.
- Passo 2: título muda a classe ou a referência? A classe.
- Passo 3: então é promoção vertical, e não depende de vaga.
# Onde mais se erra
| Parece | Mas é |
| Promoção vertical depende de vaga | No Magistério, não depende |
| Diagonal é pelo tempo | Exige tempo e avaliação positiva |
| Licença zera o estágio | Só pausa. O tempo cumprido continua valendo |
| Um terço é para dar aula | Um terço é para o trabalho pedagógico |
> Horizontal é tempo. Vertical é título. Diagonal é avaliação.`, [
  ['Na carreira do Magistério da Seduc/AM, a mudança para a classe superior por causa de um título de mestrado chama-se:', ['promoção vertical.', 'progressão horizontal.', 'progressão diagonal.', 'enquadramento.', 'readaptação.'], 'O art. 24 da Lei nº 3.951/2013 liga a promoção vertical à titulação. A horizontal depende do tempo, e a diagonal, da avaliação de desempenho.', '', 1, [
    'A horizontal muda a referência, pelo tempo de serviço.',
    'A diagonal depende da avaliação de desempenho.',
    'Enquadramento é colocar o servidor no plano quando a lei muda.',
    'Readaptação é a troca de função por limitação de saúde.']],
  ['A progressão diagonal prevista na Lei nº 3.951/2013 depende de:', ['pelo menos 4 anos de interstício e avaliação de desempenho positiva.', 'apresentação de diploma de especialização, mestrado ou doutorado, mais dois anos no cargo.', 'existência de vaga na classe superior e ordem do Secretário.', 'tempo de serviço, sem necessidade de avaliação.', 'aprovação em novo concurso público para o cargo.'], 'É a única das três que tem a avaliação de desempenho como condição.', '', 2, [
    'Diploma é exigência da promoção vertical.',
    'No Magistério, a diagonal não depende de vaga nem de ordem do Secretário.',
    'Sem avaliação positiva não há diagonal. Só o tempo leva à horizontal.',
    'Ninguém refaz concurso para progredir na carreira.']],
  ['Sobre o estágio probatório dos servidores da Seduc/AM, a Lei nº 3.951/2013 determina que ele:', ['dura 3 anos, e a aptidão do servidor é apurada ano a ano.', 'dura 2 anos, com uma única avaliação no final.', 'dura 3 anos e reinicia do zero depois de qualquer licença.', 'é dispensado para quem já foi professor temporário.', 'termina quando o servidor apresenta o título de especialista.'], 'O art. 17 fixa 3 anos com avaliação anual. Nas licenças do art. 19, a contagem fica suspensa e depois é retomada, sem perder o que já passou.', '', 2, [
    'São 3 anos, com avaliação a cada ano, e não uma só no final.',
    'Os 3 anos estão certos, mas a contagem não volta ao zero. Ela continua de onde parou.',
    'O tempo como temporário não dispensa o estágio no cargo efetivo.',
    'O título serve para a promoção vertical. Ele não encerra o estágio.']],
  ['Para a promoção vertical, o curso de pós-graduação lato sensu deve ter duração mínima de:', ['360 horas.', '180 horas.', '240 horas.', '400 horas.', '600 horas.'], 'O art. 26 exige 360 horas, instituição credenciada pelo MEC e ligação com a Educação e com o cargo.', '', 1, [
    'Cento e oitenta horas é metade do mínimo.',
    'A lei não usa esse número. O mínimo é de 360 horas.',
    'Um curso de 400 horas serve, mas não é esse o mínimo.',
    'Seiscentas horas passa do mínimo. A lei pede 360.']],
  ['A parte da jornada do Magistério reservada ao trabalho pedagógico, como planejamento e correção, corresponde a:', ['um terço.', 'um quarto.', 'metade.', 'um quinto.', 'dois terços.'], 'Sobram dois terços para o trabalho direto com os alunos, o mesmo limite que o PNE usa como referência.', '', 1, [
    'Um quarto é menos do que a lei garante.',
    'Metade é mais do que a lei prevê.',
    'Um quinto não aparece na lei.',
    'Dois terços é a parte com os alunos. O trabalho pedagógico é o outro terço.']],
  ['Uma professora da Seduc/AM tem jornada de 20 horas semanais. Respeitada a Lei nº 3.951/2013, o tempo reservado ao trabalho pedagógico é de:', ['6 horas e 40 minutos.', '13 horas e 20 minutos.', '5 horas.', '10 horas.', '4 horas.'], '20 dividido por 3 dá 6,66 horas. O 0,66 de hora são 40 minutos.', '', 2, [
    'Esse é o tempo com os alunos, os dois terços. Ou o um terço de quem tem 40 horas.',
    'Essa conta usa um quarto da jornada. A lei garante um terço.',
    'Essa conta usa metade da jornada.',
    'Essa conta usa um quinto da jornada.']],
  ['João está na referência A da carreira e quer a progressão diagonal. Segundo a Lei nº 3.951/2013, ele:', ['não tem direito enquanto estiver na referência A.', 'tem direito, se apresentar um certificado de especialização de 360 horas.', 'tem direito, se for bem avaliado no primeiro ano.', 'não tem direito, porque a diagonal depende de vaga.', 'tem direito logo depois do estágio probatório.'], 'É o art. 24, §§ 1º e 2º. O quadriênio é o período de 4 anos.', '', 3, [
    'Título serve para a promoção vertical, não para a diagonal.',
    'A lei exige pelo menos 4 anos e exclui a referência A.',
    'A conclusão está certa, mas o motivo não. A diagonal não depende de vaga.',
    'O estágio dura 3 anos. A avaliação para a diagonal só começa no segundo quadriênio.']],
  ['Um pedagogo da Seduc/AM fez mestrado em Educação em Portugal. Para que o título conte na promoção vertical, a Lei nº 3.951/2013 exige que ele:', ['seja revalidado por instituição nacional competente.', 'seja traduzido e registrado em cartório, sem nenhuma outra exigência.', 'seja aceito pelo diretor da escola em que ele atua.', 'tenha no mínimo 360 horas de aula.', 'seja trocado por uma especialização feita no Brasil.'], 'É o art. 26, § 2º. O curso também precisa ter ligação com a Educação e com o cargo.', '', 2, [
    'Tradução não substitui a revalidação. Quem valida é uma instituição nacional.',
    'Quem analisa os títulos é uma comissão permanente da Secretaria.',
    'As 360 horas são da especialização, não do mestrado.',
    'O mestrado do exterior vale, depois de revalidado.']],
  ['Uma professora tinha 14 meses de estágio probatório quando entrou em licença-maternidade. De acordo com a Lei nº 3.951/2013, ao voltar, a contagem do estágio:', ['continua a partir dos 14 meses já cumpridos.', 'recomeça do zero, porque a licença interrompe o estágio probatório.', 'continua, com o tempo da licença somado aos 14 meses.', 'termina, porque a maternidade dispensa o estágio.', 'continua apenas se o diretor autorizar.'], 'É o art. 19, III e parágrafo único. Suspender é pausar. Interromper seria voltar ao início.', '', 2, [
    'A lei fala em suspensão. O tempo já cumprido é conservado.',
    'Durante a licença, a contagem fica parada. Esse tempo não entra.',
    'A licença não dispensa a avaliação. Ela só pausa o prazo.',
    'A retomada está na lei. Não depende de autorização.']],
  ['Um professor e um servidor do apoio à educação, os dois da Seduc/AM, querem a promoção vertical. Conforme a Lei nº 3.951/2013, a existência de vaga é exigida:', ['somente do servidor do apoio.', 'somente do professor.', 'dos dois.', 'de nenhum dos dois.', 'apenas de quem está em estágio probatório.'], 'Compare o art. 24, II, do Magistério, com o art. 27, I, do apoio à educação.', '', 3, [
    'Está trocado. No Magistério, a lei diz “independente da existência de vagas”.',
    'Para o professor, a promoção vem do título, sem depender de vaga.',
    'Para o apoio, o art. 27 exige vaga e 24 meses na classe.',
    'A vaga não tem relação com o estágio. Ela depende do grupo do servidor.']],
  ['Sobre a Lei nº 3.951/2013, analise as afirmações.\n\nI. Na progressão horizontal, o professor muda de referência dentro da mesma classe.\nII. A progressão diagonal exige avaliação de desempenho com resultado positivo.\nIII. Em regra, a hora de trabalho pedagógico pode ser cumprida em casa.\n\nEstá correto o que se afirma em:', ['I e II, apenas.', 'I, apenas.', 'II e III, apenas.', 'I e III, apenas.', 'I, II e III.'], 'A III contraria o art. 5º, parágrafo único. A I e a II estão no art. 24.', '', 3, [
    'A I está certa, mas a II também. A avaliação é a marca da diagonal.',
    'A III está errada: em regra, o trabalho pedagógico é na escola. E faltou a I.',
    'A III está errada, e a II, que está certa, ficou de fora.',
    'A III derruba esta opção. Fora da escola, só em atividades autorizadas pela Seduc.']],
  ['Ana tem 5 anos na mesma referência e boa assiduidade. Ela não tem título novo e não passou por avaliação de desempenho. Considerando só esses dados, o caminho dela na Lei nº 3.951/2013 é a:', ['progressão horizontal.', 'promoção vertical.', 'progressão diagonal.', 'promoção por vaga.', 'transposição de cargo.'], 'Ela já passou dos 4 anos na referência. O tempo leva à progressão horizontal.', '', 2, [
    'A vertical pede um título novo, que ela não tem.',
    'A diagonal pede avaliação de desempenho positiva, que ela não fez.',
    'No Magistério, nenhuma das três formas depende de vaga.',
    'A transposição aconteceu no enquadramento, quando o plano entrou em vigor.']],
]);
assunto('sleg5', 'leg', 'Educação Especial no Amazonas: Resolução nº 138/2012 do CEE/AM', 'incl', 'r1381', `
# Para que serve este assunto
A Resolução nº 138/2012 do Conselho Estadual de Educação diz como as escolas do Amazonas atendem os alunos da Educação Especial: quem são, onde estudam, quantos ficam por turma e que apoio recebem.
# Quem é atendido (art. 4º)
| Grupo | Quem é |
| Deficiência | Sensorial, física, intelectual ou múltipla |
| Transtornos globais do desenvolvimento | Inclui o espectro do autismo |
| Altas habilidades ou superdotação | Potencial elevado em uma ou mais áreas |
# Onde o aluno estuda (arts. 9º e 13)
- De preferência, na classe comum do ensino regular.
- No contraturno, recebe atendimento especializado em sala de recursos ou centro de apoio. Ele apoia a classe comum e não a substitui.
- Escola especial: só em caráter transitório, para quem precisa de apoio intenso e contínuo.
| Atendimento | Para quem |
| Complementar | Deficiência e transtorno global |
| Suplementar | Altas habilidades |
# Turma com aluno incluído (art. 12)
| Etapa | Máximo de alunos na turma |
| 4 e 5 anos | 16 |
| 1º ano | 20 |
| 2º ao 5º ano | 25 |
| 6º ao 9º ano | 35 |
| Ensino médio | 35 |
- Regra: 1 aluno incluído por turma. Em caráter excepcional, até 3.
- Alunos surdos da mesma série: até 6 por turma.
- Auxiliar da vida escolar, quando for necessário.
- Currículo adaptado e flexível.
# Tempo diferente para aprender (arts. 13 e 19)
- Deficiência intelectual ou múltipla: pode concluir a etapa em mais tempo.
- Altas habilidades: pode concluir em menos tempo. Uma banca da própria escola faz a reclassificação.
- Terminalidade específica: é o certificado para o aluno com grave deficiência intelectual ou múltipla que não alcançou o resultado previsto. Ele traz um parecer com o que o aluno aprendeu.
# Outros atendimentos
- Estimulação precoce: de 0 a 3 anos.
- Classe hospitalar e atendimento em casa: para quem não pode ir à escola por tratamento de saúde. A frequência é comprovada pelo relatório do professor especializado.
# Formação de quem ensina (art. 17)
| Onde atua | Formação |
| Classe comum | Disciplina de Educação Especial no curso superior |
| Sala de recursos | Curso de pelo menos 80 horas |
| Centro de apoio especializado | Pós-graduação ou curso de pelo menos 200 horas |
# Leia junto com a norma federal
O Decreto nº 12.686/2025 é mais novo. Por ele, a falta de laudo não impede o atendimento especializado.
# Exemplo resolvido
Uma turma do 3º ano tem 29 alunos e vai receber uma aluna com deficiência. Pela resolução, o que precisa mudar?
- Passo 1: o 3º ano está na faixa do 2º ao 5º ano.
- Passo 2: o máximo dessa faixa é 25 alunos.
- Passo 3: com a aluna, seriam 30. A turma precisa ser reduzida ou reorganizada. Negar a matrícula não é opção.
# Onde mais se erra
| Parece | Mas é |
| Sala de recursos substitui a classe comum | Ela completa o trabalho, no contraturno |
| Suplementar é para deficiência | É para altas habilidades |
| A família decide o avanço de ano | Uma banca da escola decide |
| Dislexia é público da Educação Especial | Tem acompanhamento próprio, por outra lei |
> Complementar: deficiência e transtorno. Suplementar: altas habilidades.`, [
  ['A Resolução nº 138/2012 do CEE/AM estabelece que o atendimento aos alunos da Educação Especial deve ocorrer:', ['preferencialmente em classes comuns do ensino regular.', 'exclusivamente em escolas especiais.', 'somente em salas de recursos multifuncionais.', 'em classes separadas dentro da escola regular.', 'preferencialmente em centros de apoio pedagógico especializado.'], 'É o art. 9º. Sala de recursos e centro de apoio completam o trabalho no contraturno, sem substituir a classe comum.', '', 1, [
    'A escola especial é exceção, em caráter transitório.',
    'A sala de recursos completa o trabalho. Ela não substitui a classe comum.',
    'Classe separada dentro da escola regular não é inclusão.',
    'O centro de apoio atende no contraturno. O lugar preferencial é a classe comum.']],
  ['Pela Resolução nº 138/2012, a turma de 2º ao 5º ano que inclui aluno com deficiência deve ter, no máximo:', ['25 alunos.', '20 alunos.', '30 alunos.', '35 alunos.', '16 alunos.'], 'O art. 12 define 16 na pré-escola, 20 no 1º ano, 25 do 2º ao 5º ano e 35 nos anos finais e no ensino médio.', '', 2, [
    'Vinte é o máximo do 1º ano.',
    'Trinta não aparece no art. 12.',
    'Trinta e cinco é o máximo do 6º ao 9º ano e do ensino médio.',
    'Dezesseis é o máximo das turmas de 4 e 5 anos.']],
  ['Segundo a mesma resolução, a reclassificação de aluno com altas habilidades para avanço de estudos é feita por:', ['banca com professores, gestor, pedagogo e secretário da escola do aluno.', 'decisão da família, comunicada por escrito à direção.', 'parecer do médico que acompanha o estudante.', 'comissão da Secretaria de Educação, em Manaus.', 'prova única aplicada pelo Conselho Estadual de Educação, na capital, uma vez por ano.'], 'O art. 13 deixa a decisão com a própria escola, em banca. Repare que o pedagogo faz parte dela.', '', 2, [
    'A família participa, mas a decisão é da banca da escola.',
    'O médico pode ajudar com informações. Ele não decide avanço escolar.',
    'A banca é da própria escola, não da Secretaria.',
    'O Conselho cria as regras. Ele não aplica prova aos alunos.']],
  ['São considerados alunos da Educação Especial, conforme a Resolução nº 138/2012, as pessoas com:', ['deficiência, transtornos globais do desenvolvimento e altas habilidades ou superdotação.', 'deficiência, dificuldades de aprendizagem e altas habilidades.', 'deficiência, defasagem de idade e série e transtornos de conduta, comprovados por laudo ou parecer da escola.', 'deficiência sensorial e física, somente.', 'qualquer transtorno de aprendizagem, inclusive a dislexia e o TDAH.'], 'O art. 4º traz três grupos. Dislexia e TDAH têm acompanhamento próprio, pela Lei nº 14.254/2021, mas não formam o público da Educação Especial.', '', 1, [
    'Dificuldade de aprendizagem não está na lista. Faltaram os transtornos globais.',
    'Defasagem e conduta não formam o público da Educação Especial.',
    'A lista ficou incompleta. Há também a intelectual e a múltipla, além dos outros dois grupos.',
    'Dislexia e TDAH têm acompanhamento por outra lei.']],
  ['Na organização das classes comuns inclusivas, os alunos surdos da mesma série poderão, segundo a resolução:', ['ser agrupados até o limite de seis por turma.', 'ser agrupados sem limite, por usarem a mesma língua.', 'ficar apenas um em cada turma, sem exceção.', 'ser matriculados somente em escolas específicas.', 'estudar em turmas de anos diferentes, no mesmo horário.'], 'É o parágrafo único do art. 12. O agrupamento favorece o uso da Libras entre os colegas.', '', 2, [
    'A língua comum é o motivo do grupo, mas existe limite de seis.',
    'A resolução permite o agrupamento justamente para eles conviverem na mesma língua.',
    'A regra geral é a classe comum. A escola específica é para casos previstos.',
    'O texto fala em alunos da mesma série.']],
  ['Uma turma de 1º ano tem 24 alunos, e um deles tem deficiência física. Segundo a Resolução nº 138/2012, a turma está:', ['acima do limite, que é de 20 alunos.', 'dentro do limite, que é de 25 alunos nos anos iniciais do fundamental.', 'dentro do limite, que é de 35 alunos.', 'acima do limite, que é de 16 alunos.', 'livre de limite, porque a deficiência é física.'], 'É o art. 12, III. O 1º ano tem turma menor que a dos anos seguintes.', '', 2, [
    'O limite de 25 é do 2º ao 5º ano. O 1º ano tem limite próprio.',
    'Trinta e cinco vale do 6º ano em diante.',
    'Dezesseis é o limite das turmas de 4 e 5 anos.',
    'O limite vale para qualquer deficiência.']],
  ['Uma escola particular recusou a matrícula de um aluno com autismo porque não tem sala de recursos. De acordo com a Resolução nº 138/2012, a recusa é:', ['irregular, porque a escola deve matricular e garantir as condições.', 'regular, porque a resolução obriga somente as escolas da rede pública.', 'regular, até que a sala de recursos seja construída.', 'irregular somente se o aluno tiver laudo médico.', 'regular, se ela indicar uma escola especial.'], 'É o art. 11: os sistemas matriculam todos, e as escolas asseguram as condições.', '', 2, [
    'O art. 12 cita escolas públicas e privadas.',
    'A falta da sala não tira o direito. O atendimento pode ser em centro de apoio.',
    'A matrícula não depende de laudo.',
    'Indicar outra escola não substitui a matrícula. A escola especial é exceção.']],
  ['Um jovem com grave deficiência intelectual não alcançou o resultado previsto para o ensino fundamental, mesmo depois de todos os apoios. A Resolução nº 138/2012 prevê que a escola:', ['forneça a certificação de terminalidade específica.', 'mantenha o jovem no mesmo ano até que ele domine a leitura e a escrita.', 'encerre a matrícula sem nenhum documento.', 'dê o mesmo certificado dos demais, sem parecer.', 'peça ao médico que declare o fim dos estudos.'], 'É o art. 19. O parecer descreve as habilidades e competências do aluno e ajuda a encaminhá-lo.', '', 3, [
    'Repetir sem fim não ajuda. A resolução oferece outro caminho.',
    'O certificado existe para evitar o simples desligamento.',
    'É preciso um parecer com as habilidades que ele alcançou.',
    'A decisão é pedagógica e passa por uma banca da escola.']],
  ['Na Resolução nº 138/2012, o serviço de estimulação precoce é voltado para crianças com deficiência ou transtorno global do desenvolvimento:', ['de 0 a 3 anos.', 'de 4 a 5 anos.', 'de 6 a 10 anos.', 'de 0 a 6 anos.', 'de 3 a 5 anos.'], 'É o art. 14, § 3º. Uma equipe especializada atende a criança e a família.', '', 1, [
    'Essa é a idade da pré-escola. A estimulação precoce vem antes.',
    'Essa é a idade dos anos iniciais do fundamental.',
    'O começo está certo, mas o serviço vai só até os 3 anos.',
    'Aos 3 anos o serviço está no fim, não no começo.']],
  ['Uma aluna com altas habilidades termina as atividades antes da turma e pede novos desafios. Pela Resolução nº 138/2012, a escola deve oferecer:', ['atendimento suplementar, com aprofundamento e enriquecimento.', 'atendimento complementar, com atividades de reforço da mesma matéria.', 'redução da carga horária semanal.', 'transferência para uma escola especial.', 'mais exercícios iguais aos da turma.'], 'É o art. 13, I e IV. Se for o caso, a banca da escola também pode reclassificar a aluna.', '', 2, [
    'Complementar é para deficiência e transtorno global. Reforço não atende à necessidade dela.',
    'A resolução fala em concluir a etapa em menos tempo, não em ter menos aula por semana.',
    'A escola especial é para quem precisa de apoio intenso e contínuo.',
    'Repetir o que ela já sabe não é enriquecer o currículo.']],
  ['Sobre a Resolução nº 138/2012 do CEE/AM, analise as afirmações.\n\nI. O número comum é de um aluno incluído por turma, com até três em caráter excepcional.\nII. O atendimento em escola especial é definitivo.\nIII. O currículo deve ser adaptado e flexível.\n\nEstá correto o que se afirma em:', ['I e III, apenas.', 'I, apenas.', 'II e III, apenas.', 'I e II, apenas.', 'I, II e III.'], 'São os arts. 12 e 14. A classe comum continua sendo o lugar preferencial.', '', 3, [
    'A I está certa, mas a III também. O currículo flexível está no art. 12.',
    'A II está errada: a escola especial tem caráter transitório. E faltou a I.',
    'A II está errada, e a III, que está certa, ficou de fora.',
    'A II derruba esta opção. O art. 14 fala em caráter transitório.']],
  ['Um aluno com deficiência está internado e é atendido por uma professora especializada na classe hospitalar. Segundo a Resolução nº 138/2012, a frequência dele é comprovada:', ['pelo relatório da professora que o atende.', 'pela assinatura dos pais na lista de presença da escola de origem.', 'pelo atestado do médico responsável.', 'pela prova feita quando ele voltar à escola.', 'pela dispensa automática de faltas.'], 'É o art. 18, § 2º. A classe hospitalar dá continuidade aos estudos e prepara a volta à escola.', '', 2, [
    'A lista da escola não registra o que acontece no hospital.',
    'O atestado prova a internação, não a atividade escolar.',
    'A prova mede aprendizagem. Ela não comprova frequência.',
    'Não há dispensa automática. A frequência é registrada em relatório.']],
]);
assunto('sleg6', 'leg', 'LDB: escola, docentes, avaliação, currículo e Conselho Escolar', 'ldb l14945', 'ldbl l149', `
# Para que serve este assunto
Esta é a parte da LDB que entra na rotina da escola: quem faz cada tarefa, como se avalia, quem decide junto e o que não pode faltar no currículo.
# Escola e docente: não troque (arts. 12 e 13)
| A escola | O docente |
| Elabora e executa a proposta pedagógica | Participa da elaboração da proposta |
| Cuida para que o plano de cada docente seja cumprido | Elabora e cumpre o plano de trabalho |
| Oferece meios para a recuperação | Cria estratégias de recuperação |
| Garante dias e horas-aula | Dá os dias e as horas-aula |
| Administra pessoal e dinheiro | Zela pela aprendizagem |
| Informa pai e mãe, mesmo separados | Colabora na relação com as famílias |
A escola também previne o bullying, promove a cultura de paz e avisa o Conselho Tutelar sobre violência e excesso de faltas.
# Gestão democrática (art. 14)
O Conselho Escolar é deliberativo, isto é, toma decisões. O diretor é membro nato: participa por causa do cargo. Os outros são eleitos pelos pares, em cinco grupos:
- Professores, orientadores, supervisores e administradores escolares.
- Demais servidores que atuam na parte administrativa.
- Estudantes.
- Pais ou responsáveis.
- Membros da comunidade local.
# Avaliação e frequência (art. 24)
- Avaliação contínua e cumulativa. A qualidade pesa mais que a quantidade.
- O resultado do ano todo vale mais que a prova final.
- Recuperação obrigatória, de preferência junto com o período letivo.
- Aceleração: para quem está atrasado. Avanço: para quem já aprendeu.
| Etapa | Frequência mínima |
| Pré-escola | 60% do total de horas |
| Fundamental e médio | 75% do total de horas |
Na educação infantil, a avaliação acompanha o desenvolvimento e não serve para promover (art. 31).
# Currículo (arts. 26 e 26-A)
- Base nacional comum, completada por uma parte diversificada.
- Arte e educação física são obrigatórias.
- Inglês a partir do 6º ano.
- História e cultura afro-brasileira e indígena: no fundamental e no médio, em escola pública e privada, dentro de todo o currículo.
# Ensino médio (Lei nº 14.945/2024)
| Caminho | Formação geral básica |
| Com itinerário formativo | 2.400 horas, mais 600 de itinerário |
| Com formação técnica | No mínimo 2.100 horas |
# Exemplo resolvido
A escola dá 800 horas por ano. Com quantas horas de falta ela deve avisar o Conselho Tutelar?
- Passo 1: o aluno pode faltar até 25%. 25% de 800 = 200 horas.
- Passo 2: o aviso vem acima de 30% desse limite. 30% de 200 = 60 horas.
- Passo 3: então o aviso é feito quando as faltas passam de 60 horas, e não de 200.
# Onde mais se erra
| Parece | Mas é |
| O docente elabora a proposta pedagógica | Ele participa. Quem elabora é a escola |
| O Conselho Escolar só dá opinião | Ele decide |
| 75% de cada disciplina | 75% do total de horas do ano |
| Recuperação é opcional | É obrigatória |
> Frequência: 75% no fundamental e no médio, 60% na pré-escola.`, [
  ['Elaborar e executar a proposta pedagógica é, segundo a LDB, incumbência:', ['do estabelecimento de ensino.', 'do docente.', 'do Conselho Escolar.', 'da Secretaria de Educação.', 'do Conselho Municipal de Educação.'], 'O art. 12, I, dá essa tarefa à escola. O docente PARTICIPA da elaboração (art. 13, I). A banca troca os dois.', '', 1, [
    'O docente participa da elaboração, mas a tarefa é da escola.',
    'O Conselho Escolar decide e acompanha, mas a lei dá a tarefa ao estabelecimento.',
    'A Secretaria orienta a rede. Cada escola faz a própria proposta.',
    'O Conselho de Educação cria normas para o sistema. Ele não faz a proposta de cada escola.']],
  ['Conforme a LDB, com as mudanças de 2023, o Conselho Escolar é órgão:', ['deliberativo, com o diretor da escola como membro nato.', 'consultivo, com o diretor da escola como membro nato e presidente.', 'deliberativo, formado somente por pais e alunos.', 'fiscal, ligado diretamente à Secretaria de Educação.', 'consultivo, com membros indicados pelo diretor.'], 'É o art. 14, § 1º. Deliberativo quer dizer que decide. Os demais membros são eleitos pelos seus pares.', '', 2, [
    'Ser membro nato está certo, mas o órgão é deliberativo. E a LDB não diz que o diretor é o presidente.',
    'É deliberativo, mas a composição inclui professores, outros servidores e comunidade local.',
    'A lei não o chama de fiscal. E ele pertence à escola, não à Secretaria.',
    'Dois erros: ele decide, e os membros são eleitos pelos pares, não indicados.']],
  ['Para ser aprovado no ensino fundamental, o aluno precisa ter frequência mínima de:', ['75% do total de horas letivas.', '75% das aulas de cada disciplina.', '60% do total de horas letivas.', '70% do total de dias letivos.', '80% do total de horas letivas.'], 'O art. 24, VI, fala em 75% do TOTAL de horas letivas. Os 60% são da pré-escola (art. 31).', '', 1, [
    'A conta é sobre o total de horas do ano, não sobre cada disciplina.',
    'Os 60% valem para a pré-escola.',
    'O percentual é outro, e a lei conta horas, não dias.',
    'Nenhuma etapa da LDB usa 80%.']],
  ['Sobre a verificação do rendimento escolar, a LDB determina que:', ['os aspectos qualitativos prevalecem sobre os quantitativos.', 'a prova final prevalece sobre os resultados do período.', 'a recuperação é facultativa para a escola.', 'a aceleração de estudos é proibida no ensino fundamental.', 'a avaliação deve ocorrer apenas ao fim de cada bimestre letivo.'], 'O art. 24, V, pede avaliação contínua e cumulativa. Prevalecem a qualidade e os resultados ao longo do período.', '', 2, [
    'É o contrário. O resultado do período vale mais que o da prova final.',
    'A recuperação é obrigatória para quem tem baixo rendimento.',
    'A aceleração é permitida para alunos com atraso escolar.',
    'A avaliação é contínua. Ela acontece ao longo de todo o período.']],
  ['Com a Lei nº 14.945/2024, a formação geral básica do ensino médio, fora da formação técnica, passou a ter carga horária mínima total de:', ['2.400 horas.', '1.800 horas.', '2.100 horas.', '3.000 horas.', '600 horas.'], 'São 2.400 horas de formação geral básica e 600 de itinerário, somando 3.000. As 2.100 horas valem para quem faz a formação técnica. O limite de 1.800 horas era da lei anterior.', '', 2, [
    'Era o limite da lei anterior, de 2017. Ele foi substituído.',
    'Esse é o mínimo para quem faz a formação técnica, que o enunciado excluiu.',
    'Esse é o total do ensino médio, somando o itinerário.',
    'Essa é a carga do itinerário formativo, não da formação geral.']],
  ['A escola deve notificar o Conselho Tutelar quando o aluno tiver faltas acima de:', ['30% do percentual permitido em lei.', '30% dos dias letivos.', '50% do percentual permitido em lei.', '25% do total de horas letivas.', '75% do percentual permitido em lei.'], 'O art. 12, VIII, fala em 30% DO PERCENTUAL permitido. Como se pode faltar até 25%, o aviso vem bem antes de o aluno perder o ano.', '', 2, [
    'A base é o percentual de faltas permitido, não os dias letivos.',
    'A base está certa, mas o número é 30%.',
    'Com 25% do total, o aluno já está no limite. O aviso precisa vir antes.',
    '75% é a frequência mínima. Não é o número do aviso.']],
  ['Entre as incumbências abaixo, a LDB atribui ao docente:', ['elaborar e cumprir plano de trabalho, segundo a proposta pedagógica.', 'elaborar e executar a proposta pedagógica do estabelecimento de ensino.', 'administrar o pessoal e os recursos financeiros.', 'velar pelo cumprimento do plano de trabalho de cada docente.', 'notificar ao Conselho Tutelar os alunos com excesso de faltas.'], 'É o art. 13, II. Procure o verbo: a escola elabora a proposta, e o docente elabora o plano de trabalho.', '', 1, [
    'Essa é da escola. O docente participa da elaboração.',
    'A administração cabe ao estabelecimento, no art. 12, II.',
    'Quem acompanha os planos é a escola. O docente cumpre o seu.',
    'O aviso é feito pela escola, no art. 12, VIII.']],
  ['Um pai separado, que não mora com a filha, pediu à escola as notas e a frequência dela. A mãe não quer que a escola informe. Não há decisão judicial sobre o assunto. Segundo a LDB, a escola:', ['deve informar, porque o direito é do pai e da mãe, conviventes ou não.', 'deve negar, porque só quem mora com a criança recebe informações da escola.', 'deve pedir autorização escrita da mãe antes de informar.', 'deve informar apenas a frequência, e não o rendimento.', 'deve encaminhar o pedido ao Conselho Tutelar.'], 'É o art. 12, VII. A separação do casal não retira o direito de acompanhar a vida escolar.', '', 2, [
    'A lei fala em pai e mãe, conviventes ou não com os filhos.',
    'A LDB não exige o acordo do outro responsável.',
    'A lei inclui a frequência, o rendimento e a execução da proposta pedagógica.',
    'Informar os pais é tarefa da própria escola.']],
  ['Um menino de 10 anos chegou de uma comunidade sem nenhum documento escolar. Para definir em que ano ele vai estudar, a LDB permite que a escola:', ['faça uma avaliação e o matricule no ano adequado.', 'o matricule no 1º ano, até que os documentos da outra escola cheguem.', 'recuse a matrícula por falta de histórico escolar.', 'use somente a idade para definir o ano.', 'peça a autorização do Ministério da Educação.'], 'É o art. 24, II, alínea c. A única série em que essa classificação não se aplica é a primeira do fundamental.', '', 2, [
    'A falta de documento não obriga a recomeçar do início. A escola pode avaliar.',
    'A educação é obrigatória nessa idade. A falta do papel não tira o direito.',
    'A idade ajuda, mas a lei pede avaliação do desenvolvimento e da experiência.',
    'A avaliação é feita pela própria escola, seguindo as regras do sistema de ensino.']],
  ['Uma escola de ensino médio oferece 1.000 horas no ano. O aluno Davi tem 250 horas de falta, e a aluna Lara, 260. Considerando só a frequência exigida pela LDB:', ['Davi pode ser aprovado, e Lara não.', 'os dois podem ser aprovados.', 'nenhum dos dois pode ser aprovado.', 'Lara pode ser aprovada, e Davi não.', 'não dá para saber sem a frequência em cada disciplina.'], 'O mínimo é 75% de 1.000, ou seja, 750 horas de presença. Dá para faltar até 250 horas.', '', 3, [
    'Lara esteve em 740 horas, que são 74%. Ela ficou abaixo do mínimo.',
    'Davi esteve em 750 horas, exatamente 75%. O mínimo foi alcançado.',
    'Está trocado. Quem faltou mais foi Lara.',
    'A lei usa o total de horas do ano, e não cada disciplina.']],
  ['O coordenador propôs tratar a história e a cultura afro-brasileira e indígena apenas em uma palestra no mês de novembro. De acordo com a LDB, a proposta:', ['é insuficiente, porque o tema deve estar em todo o currículo.', 'é suficiente, porque a lei pede apenas uma data comemorativa por ano letivo.', 'é insuficiente, porque a lei exige uma disciplina separada.', 'é desnecessária, porque o tema é obrigatório só no ensino médio.', 'é desnecessária em escola particular.'], 'É o art. 26-A. A lei destaca arte, literatura e história, sem limitar o tema a elas.', '', 2, [
    'A lei não fala em data. Ela manda trabalhar o tema em todo o currículo escolar.',
    'A lei não cria disciplina própria. O conteúdo entra nas que já existem.',
    'É obrigatório no ensino fundamental e no médio.',
    'A obrigação vale para escolas públicas e privadas.']],
  ['Sobre o Conselho Escolar na LDB, analise as afirmações.\n\nI. O diretor participa por causa do cargo, sem precisar de eleição.\nII. Os estudantes têm representantes no Conselho.\nIII. Os representantes dos pais são escolhidos pelo diretor.\n\nEstá correto o que se afirma em:', ['I e II, apenas.', 'I, apenas.', 'II e III, apenas.', 'I e III, apenas.', 'I, II e III.'], 'É o art. 14, § 1º. “Membro nato” é quem participa por causa do cargo. “Eleitos por seus pares” quer dizer escolhidos pelo próprio grupo.', '', 3, [
    'A I está certa, mas a II também. Os estudantes formam uma das cinco categorias.',
    'A III está errada: os pais elegem os seus representantes. E faltou a I.',
    'A III está errada, e a II, que está certa, ficou de fora.',
    'A III derruba esta opção. Cada grupo elege os seus representantes.']],
]);
assunto('sleg7', 'leg', 'Concursos no Amazonas (Lei nº 4.605/2018) e LGPD: noções', 'l4605 lgpd', 'l460 lgpdl', `
# Para que serve este assunto
São duas leis. A primeira é a dos concursos do Amazonas, a mesma que rege o seu concurso. A segunda é a LGPD, que protege os dados das pessoas, inclusive os dos alunos.
# Lei nº 4.605/2018: os números
| Assunto | Regra atual |
| Validade do concurso | Até 2 anos, prorrogável uma vez por igual período |
| Edital antes da primeira prova | No mínimo 60 dias |
| Período de inscrição | No mínimo 15 dias |
| Taxa de inscrição | Até 2,5% do vencimento inicial |
| Vagas para pessoas com deficiência | 20% em cada cargo |
| Tempo extra de prova para pessoa com deficiência | 60 minutos |
| Prova de títulos | Só classifica e vale até 10% do total de pontos |
# Outras regras que caem
- Princípios do art. 2º: ineditismo, motivação, julgamento objetivo, competitividade, seletividade e probidade administrativa.
- O edital vincula o órgão, a banca e os candidatos.
- É proibido concurso só para cadastro de reserva.
- É proibido marcar na mesma data provas de carreiras estaduais diferentes.
- O laudo médico não pode ser exigido na inscrição. É apresentado em fase posterior.
- Aprovado dentro das vagas tem direito à nomeação, no prazo de validade.
# LGPD, Lei nº 13.709/2018: quem é quem
| Nome | Quem é | Exemplo na escola |
| Titular | A pessoa dona dos dados | O aluno |
| Controlador | Quem decide sobre o uso | A Secretaria |
| Operador | Quem trata os dados em nome do controlador | A empresa do sistema de notas |
| Encarregado | Faz a ponte com os titulares e a ANPD | A pessoa indicada para isso |
# Dado comum e dado sensível
| Dado pessoal comum | Dado sensível |
| Nome, CPF, endereço, telefone | Saúde, religião, origem racial, opinião política, filiação a sindicato, vida sexual, genética e biometria |
# Princípios mais cobrados (art. 6º)
- Finalidade: usar o dado só para o motivo informado.
- Necessidade: pedir o mínimo de dados.
- Transparência: explicar de forma clara o que é feito.
- Segurança: proteger contra acesso indevido e perda.
- Livre acesso: o titular pode consultar os próprios dados.
# Precisa sempre de autorização?
Não. O consentimento é uma das hipóteses do art. 7º. A escola pública também pode tratar dados para cumprir a lei ou executar política pública, como no Censo Escolar.
# Crianças e adolescentes (art. 14)
O tratamento segue o melhor interesse deles. Para dados de crianças, o consentimento vem de pelo menos um dos pais ou do responsável e precisa ser específico e destacado.
# Exemplo resolvido
Um cargo paga R$ 4.000,00 de vencimento inicial. Qual é a maior taxa de inscrição permitida?
- Passo 1: o limite é 2,5% do vencimento.
- Passo 2: 2,5% de 4.000 é 0,025 × 4.000.
- Passo 3: a taxa pode chegar a R$ 100,00.
# Onde mais se erra
| Parece | Mas é |
| O operador decide sobre os dados | Quem decide é o controlador |
| Tudo depende de consentimento | Há outras hipóteses na lei |
| CPF é dado sensível | É dado pessoal comum |
| A reserva de vagas é de 5% | No Amazonas, é de 20% |
> Laudo médico de aluno é dado sensível. Não circula em grupo de mensagem.`, [
  ['Segundo a Lei Estadual nº 4.605/2018, o prazo de validade do concurso público é de:', ['até dois anos, prorrogável uma vez por igual período.', 'dois anos, prorrogável quantas vezes for necessário até chamar todos os aprovados.', 'até quatro anos, sem prorrogação.', 'um ano, prorrogável uma vez por mais dois anos.', 'até dois anos, sem possibilidade de prorrogação.'], 'O art. 6º repete a regra do art. 37, III, da Constituição.', '', 1, [
    'O começo lembra a regra, mas a prorrogação acontece uma única vez.',
    'Quatro anos é o máximo somando a prorrogação. A lei não fixa quatro de uma vez.',
    'O prazo é de até dois anos, e a prorrogação é por período igual.',
    'A prorrogação é permitida, uma vez.']],
  ['Pela redação vigente da Lei nº 4.605/2018, o percentual de vagas reservadas a pessoas com deficiência, em cada cargo, é de:', ['20%.', '5%.', '10%.', '15%.', '25%.'], 'A lei já previu de 10% a 20%, em 2019. Desde a Lei nº 5.295/2020, voltou a ser de 20%.', '', 1, [
    'Esse é o mínimo usado em regras federais. A lei do Amazonas é mais ampla.',
    'Já foi o mínimo, em 2019. A regra mudou em 2020.',
    'Esse número não aparece na lei.',
    'O percentual é de 20%, um pouco menor que esse.']],
  ['O diretor publicou, no grupo de mensagens dos pais, o laudo médico de um aluno para explicar suas faltas. Para a LGPD, o laudo é:', ['dado pessoal sensível, porque se refere à saúde.', 'dado público, porque a escola é um órgão público.', 'dado anônimo, porque foi enviado a um grupo fechado.', 'dado pessoal comum, porque não traz o CPF do aluno.', 'dado fora da lei, porque o aluno é menor de idade.'], 'Informação de saúde ligada a uma pessoa é dado sensível. E, por ser de criança ou adolescente, o cuidado é ainda maior.', '', 2, [
    'A escola é pública, mas os dados do aluno não são.',
    'O laudo identifica o aluno. Grupo fechado não torna o dado anônimo.',
    'Mesmo sem CPF, o laudo mostra a saúde de uma pessoa identificada. Por isso é sensível.',
    'É o contrário. A LGPD tem um artigo próprio para crianças e adolescentes.']],
  ['Na LGPD, a quem cabem as decisões sobre o tratamento dos dados pessoais?', ['Ao controlador.', 'Ao operador.', 'Ao titular.', 'Ao encarregado.', 'À ANPD.'], 'O controlador decide, e o operador executa em nome dele. O titular é o dono dos dados, e o encarregado faz a comunicação.', '', 1, [
    'O operador executa o que o controlador decidiu.',
    'O titular é a pessoa dona dos dados. Ele tem direitos, mas não decide o tratamento.',
    'O encarregado faz a comunicação entre as partes.',
    'A ANPD fiscaliza o cumprimento da lei.']],
  ['Conforme a Lei nº 4.605/2018, a apresentação de laudo médico pelo candidato com deficiência:', ['não pode ser exigida como condição para a inscrição.', 'deve ser feita sempre no ato da inscrição.', 'é dispensada em todas as fases do concurso.', 'só é exigida depois da nomeação.', 'pode ser trocada por uma declaração de próprio punho do candidato.'], 'O art. 8º proíbe exigir o laudo na inscrição e o torna obrigatório para seguir às fases depois da prova objetiva.', '', 2, [
    'É o que a lei proíbe. Na inscrição, o laudo não pode ser exigido.',
    'A dispensa é só na inscrição. Nas fases seguintes, ele é obrigatório.',
    'O laudo é apresentado antes, para seguir nas fases depois da prova objetiva.',
    'A lei fala em laudo médico. Declaração do candidato não substitui.']],
  ['Um concurso do Amazonas oferece 30 vagas para Pedagogo. Aplicando o percentual vigente da Lei nº 4.605/2018, as vagas reservadas a pessoas com deficiência são:', ['6.', '3.', '5.', '2.', '20.'], '20% de 30 é 6. Se não houver candidatos para todas, as vagas passam aos demais, na ordem de classificação.', '', 2, [
    'Essa conta usa 10%, que era o mínimo em 2019.',
    'Cinco vagas em trinta dão cerca de 17%. A lei manda 20%.',
    'Essa conta se aproxima de 5%, que não é a regra do Amazonas.',
    'O número 20 é o percentual, não a quantidade de vagas.']],
  ['O vencimento inicial de um cargo estadual é de R$ 3.200,00. Segundo a redação vigente da Lei nº 4.605/2018, a taxa de inscrição pode ser de, no máximo:', ['R$ 80,00.', 'R$ 96,00.', 'R$ 64,00.', 'R$ 160,00.', 'R$ 320,00.'], '2,5% de 3.200 é 80. O limite está no art. 24, com a redação de 2023.', '', 2, [
    'Essa conta usa 3%, o limite antigo. Ele mudou em 2023.',
    'Essa conta usa 2%. O limite é de 2,5%.',
    'Essa conta usa 5%, o dobro do limite.',
    'Essa conta usa 10%. Esse número é o limite da prova de títulos.']],
  ['Um candidato foi aprovado em 8º lugar em um concurso do Amazonas com 10 vagas no edital. De acordo com a Lei nº 4.605/2018, ele:', ['tem direito à nomeação dentro do prazo de validade.', 'tem apenas uma expectativa, porque a nomeação depende da vontade do gestor.', 'tem direito à nomeação em até trinta dias.', 'perde a vez se o órgão criar cargos em comissão.', 'só será nomeado se os sete primeiros tomarem posse.'], 'São os arts. 74 e 77. O órgão escolhe o momento, mas dentro do prazo de validade.', '', 2, [
    'Expectativa é a situação de quem está fora das vagas. Ele está dentro.',
    'A lei fala no prazo de validade do concurso, não em trinta dias.',
    'A lei proíbe criar cargo comissionado para a função enquanto houver aprovado esperando.',
    'A posição dele já está dentro das dez vagas.']],
  ['Sobre a Lei nº 4.605/2018, analise as afirmações.\n\nI. A prova de títulos pode eliminar o candidato.\nII. É proibido fazer concurso só para cadastro de reserva.\nIII. O edital deve sair pelo menos 60 dias antes da primeira prova.\n\nEstá correto o que se afirma em:', ['II e III, apenas.', 'II, apenas.', 'I e II, apenas.', 'I e III, apenas.', 'I, II e III.'], 'São os arts. 51, 12 e 13. Antes de 2022, o prazo do edital era de 90 dias.', '', 3, [
    'A II está certa, mas a III também, na redação de 2022.',
    'A I está errada: a prova de títulos só classifica. E faltou a III.',
    'A I está errada, e a II, que está certa, ficou de fora.',
    'A I derruba esta opção. O art. 51 diz “exclusivamente classificatória”.']],
  ['Para inscrever alunos em um passeio, a escola pediu nome, telefone do responsável, religião e renda da família. Religião e renda não serão usadas. Pela LGPD, o pedido desrespeita o princípio:', ['da necessidade.', 'do livre acesso.', 'da qualidade dos dados.', 'da segurança.', 'da publicidade.'], 'É o art. 6º, III: limitar o tratamento ao mínimo necessário. Além disso, religião é dado sensível.', '', 2, [
    'O livre acesso é o direito de consultar os próprios dados. Não é o problema aqui.',
    'Esse princípio pede dados exatos e atualizados.',
    'Segurança é proteger contra acesso indevido e perda. O erro aqui foi pedir demais.',
    'Publicidade é princípio do art. 37 da Constituição. Não está na lista da LGPD.']],
  ['Uma empresa quer usar o nome e a foto de alunos de 8 anos em um aplicativo de jogos. Segundo o art. 14, § 1º, da LGPD, é preciso o consentimento:', ['específico e em destaque de pelo menos um dos pais ou do responsável legal.', 'da direção da escola, que representa os alunos durante todo o período letivo.', 'da própria criança, se ela souber ler e escrever.', 'dos dois pais juntos, sempre.', 'verbal, dado em reunião de turma.'], 'O § 4º completa: o jogo não pode exigir mais dados do que o necessário.', '', 2, [
    'A escola não substitui os pais nessa autorização.',
    'Aos 8 anos, quem consente é um dos pais ou o responsável.',
    'A lei diz “pelo menos um dos pais”.',
    'O consentimento precisa ser específico e em destaque.']],
  ['A Secretaria de Educação enviou dados de matrícula para cumprir uma obrigação prevista em lei. Um pai reclamou que não autorizou. De acordo com a LGPD, o envio é:', ['possível sem consentimento, porque atende a uma obrigação legal.', 'proibido, porque todo uso de dados pessoais exige a autorização do titular.', 'possível, porque a LGPD não vale para órgãos públicos.', 'proibido, porque os dados são de menores de idade.', 'possível, e por isso a Secretaria não precisa informar nada.'], 'É o art. 7º, II e § 6º. O órgão deve informar com clareza a finalidade e a previsão legal.', '', 3, [
    'O consentimento é só uma das hipóteses do art. 7º. Há outras.',
    'A LGPD vale para o poder público. Ela tem um capítulo só para isso.',
    'Dados de menores podem ser tratados, sempre no melhor interesse deles.',
    'A dispensa do consentimento não tira os outros deveres, como a transparência.']],
]);
