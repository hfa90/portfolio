// Dados reais usados na tela Chances. Fontes no rodapé da própria tela.
// Vagas de ampla concorrência de Assistente Técnico na lista principal de cada município: Edital 01/2026, Anexo I.2.
const VAGAS = { 'Manaus': 106, 'Alvarães': 5, 'Amaturá': 2, 'Anamã': 2, 'Anori': 2, 'Apuí': 2, 'Atalaia do Norte': 6, 'Autazes': 6, 'Barcelos': 2, 'Barreirinha': 4, 'Benjamin Constant': 2, 'Beruri': 3, 'Boa Vista do Ramos': 3, 'Boca do Acre': 5, 'Borba': 5, 'Caapiranga': 2, 'Canutama': 3, 'Carauari': 6, 'Careiro': 4, 'Careiro da Várzea': 2, 'Coari': 8, 'Codajás': 5, 'Eirunepé': 3, 'Envira': 4, 'Fonte Boa': 4, 'Guajará': 2, 'Humaitá': 4, 'Ipixuna': 3, 'Iranduba': 2, 'Itacoatiara': 7, 'Itamarati': 2, 'Itapiranga': 4, 'Japurá': 2, 'Juruá': 4, 'Jutaí': 4, 'Lábrea': 6, 'Manacapuru': 4, 'Manaquiri': 3, 'Manicoré': 5, 'Maraã': 5, 'Maués': 8, 'Nhamundá': 2, 'Nova Olinda do Norte': 7, 'Novo Airão': 2, 'Novo Aripuanã': 6, 'Parintins': 9, 'Pauini': 3, 'Presidente Figueiredo': 2, 'Rio Preto da Eva': 1, 'Santa Isabel do Rio Negro': 3, 'Santo Antônio do Içá': 3, 'São Gabriel da Cachoeira': 6, 'São Paulo de Olivença': 4, 'São Sebastião do Uatumã': 3, 'Silves': 2, 'Tabatinga': 7, 'Tapauá': 2, 'Tefé': 6, 'Tonantins': 2, 'Uarini': 2, 'Urucará': 4, 'Urucurituba': 2 };
// Concurso de 2018, Assistente Técnico, Manaus, ampla concorrência: 2.204 pessoas com 25 acertos ou mais, em 40 questões, para 62 vagas.
// A curva normal que melhor explica essas notas tem média de 19 acertos, desvio de 4,6 e cerca de 19 mil presentes.
const C18 = { media: 19 / 40, dp: 4.6, presentes: 19000, vagas: 62 };
const FALTA = .25;                 // suposição: 1 em cada 4 inscritos não aparece
const INTERIOR = 6.76 / 35.5;      // em 2018, aprovados por vaga no interior em relação a Manaus
const CENARIOS = { menor: ['Menor', 138.5 * 106], meio: ['Como em 2018', C18.presentes / (1 - FALTA)], maior: ['Maior', 40000] };   // inscritos em Manaus
const DP_CORTE = 2.5;              // incerteza da nota de corte, em pontos: a dificuldade da prova varia
const ALVO = .85;                  // domínio usado para calcular quanto cada matéria pode render
