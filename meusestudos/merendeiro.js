// Cargo de Merendeiro, Edital 01/2026 da SEDUC/AM: cronograma, resumos, bibliografia e apostilas. As questões estão em merendeiro2.js, e a troca de cargo, em cargos.js.
// Formato: 7 de Português, 5 de Matemática, 3 de Geo-história, 2 de Informática, 3 de Legislação e 20 de Específicos (peso 2).
const ME = {
  fmt: { pt: 7, rl: 5, geo: 3, inf: 2, leg: 3, ce: 20 }, h: 1, meta: 10, letra: 'g',
  mat: { rl: 'Matemática' }, sigla: { rl: 'Matem.' }, curto: { rl: 'Matemática' },
  plano: [], textos: {}, questoes: [], reais: [],
};
{
  // Cinco dias por semana, uma hora por dia. O sábado fica livre para uma prova completa e a última semana, para revisar.
  const L = {
    mpt1: 'Letras, sílabas, palavras e frases simples', mpt2: 'Leitura de avisos e bilhetes', mpt3: 'Leitura de receitas e modo de preparo', mpt4: 'Leitura de cardápios e listas', mpt5: 'Rótulos e etiquetas: nome, quantidade, datas e validade', mpt6: 'Ortografia: palavras da cozinha e da escola', mpt7: 'Sentido das palavras e pontuação simples',
    mrl1: 'Números naturais: contar, ler e comparar', mrl2: 'Somar e subtrair', mrl3: 'Multiplicar', mrl4: 'Dividir e repartir', mrl5: 'Medidas de massa: quilo e grama', mrl6: 'Medidas de capacidade: litro e mililitro', mrl7: 'Medidas de tempo: hora e minuto', mrl8: 'Quantidades em receitas: preparo e distribuição',
    mgeo1: 'Onde fica o Amazonas e seus limites', mgeo2: 'Municípios do Amazonas', mgeo3: 'Rios do Amazonas: cheia e vazante', mgeo4: 'População e diversidade cultural do Amazonas', mgeo5: 'Alimentos e hábitos alimentares da região',
    minf1: 'Uso básico do celular', minf2: 'Computador e outros equipamentos digitais', minf3: 'Mensagens e avisos eletrônicos', minf4: 'Senhas e cuidado com dados pessoais', minf5: 'Golpes no celular: como reconhecer e agir',
    mleg1: 'Deveres do servidor público', mleg2: 'Proibições, responsabilidade e penalidades do servidor', mleg3: 'Respeito aos estudantes e à comunidade escolar', mleg4: 'PNAE: o que é e quais são seus princípios', mleg5: 'Cardápio, nutricionista e Conselho de Alimentação Escolar', mleg6: 'Alimentação escolar e saúde: o que pode e o que não pode ser servido',
    mce1: 'Alimentação e saúde: tipos de alimentos', mce2: 'Alimentos próprios e impróprios para o consumo', mce3: 'Higiene pessoal de quem prepara alimentos', mce4: 'Lavagem das mãos', mce5: 'Higiene de utensílios, equipamentos e ambiente', mce6: 'Limpeza e organização da cozinha; lixo e pragas', mce7: 'Recebimento dos alimentos', mce8: 'Armazenamento na despensa', mce9: 'Conservação na geladeira e no freezer', mce10: 'Prazos de validade e etiquetas', mce11: 'Contaminação dos alimentos', mce12: 'Lavagem e preparo de frutas, verduras e legumes', mce13: 'Cozimento e temperatura', mce14: 'Distribuição das refeições', mce15: 'Uso seguro de fogões, facas e panelas; acidentes e EPI', mce16: 'Aproveitamento dos alimentos e combate ao desperdício', mce17: 'Relacionamento com alunos, colegas e comunidade', mce18: 'Boas práticas: manual e procedimentos',
  };
  const ordem = 'mpt1 mce3 mrl1 mce4 mleg1 mpt2 mce11 mrl2 mce1 mgeo1 mpt3 mce2 mrl3 mce13 mleg4 mpt4 mce5 mrl4 mce6 minf1 mpt5 mce10 mrl5 mce7 mgeo3 mrl6 mce8 mleg5 mce9 mgeo2 mpt6 mce12 mrl7 mce14 minf3 mleg2 mce15 mrl8 mce16 mgeo5 mpt7 mce17 minf4 mce18 mleg6 mgeo4 minf2 mleg3 minf5'.split(' ');
  const d = new Date(Date.UTC(2027, 0, 4)), folga = ['2027-02-09'];          // terça de carnaval
  for (const id of ordem) { let s; do { s = d.toISOString().slice(0, 10); const w = d.getUTCDay(); d.setUTCDate(d.getUTCDate() + 1); if (w && w < 6 && !folga.includes(s)) break; } while (true); ME.plano.push({ id, d: s, m: id.replace(/^m|\d+$/g, ''), a: L[id] }); }
}

// ───────── Bibliografia do edital e apostilas ─────────
ME.biblio = {
  pt: [['Ministério Público Federal, Turminha do MPF. Você sabe ler as embalagens de alimentos?', 'turmin'], ['Anvisa. Rotulagem de alimentos: manual de orientação aos consumidores', 'rotul'], ['Godoy e Villela. Caderno de alfabetização de jovens e adultos, Unesp, 2020', '']],
  rl: [['MEC e FNDE. Melhores receitas da alimentação escolar, 2017', ''], ['Dante e Viana. Ápis Mais Matemática, 2º ano', ''], ['Dante e Viana. Ápis Mais Matemática, 3º ano', ''], ['MEC. Referencial curricular nacional para as escolas indígenas, 1998', '']],
  geo: [['Bartoli, Estevan. Geografia do Amazonas e da Amazônia', ''], ['Ministério da Saúde. Alimentos regionais brasileiros, 2ª edição, 2015', 'region'], ['Ministério da Saúde. Guia alimentar para a população brasileira, 2014', 'guiaal'], ['IBGE. Atlas geográfico escolar', 'atlas']],
  inf: [['CERT.br. Fascículo Celulares e Tablets', 'celul'], ['CERT.br. Fascículo Golpes: evite fraudes', 'phish'], ['CERT.br. Fascículo Privacidade', 'privac'], ['Sales, Márcia. Informática para a terceira idade', ''], ['Chipak, Yumi. Seu celular, sem medo', '']],
  leg: [['Lei nº 11.947/2009: alimentação escolar', 'l11947'], ['Resolução CD/FNDE nº 4, de 26/2/2026: regras do PNAE', 'res4'], ['Lei nº 1.762/1986: Estatuto dos Funcionários', 'l1762']],
  ce: [['Anvisa. Cartilha sobre boas práticas para serviços de alimentação: RDC nº 216/2004', 'boaspr'], ['FNDE. Manual para formação de merendeiras e merendeiros, 2ª edição, 2025, capítulo 1', 'mermec'], ['Ministério da Saúde. Dez passos para uma alimentação adequada e saudável', 'dez'], ['Sueth e outros. Segurança alimentar e nutricional na escola, UNIRIO, 2021', 'unirio']],
};
{
  const CB2 = 'https://cartilha.cert.br/fasciculos/', AN = 'https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/alimentos/manuais-guias-e-orientacoes/';
  ME.materiais = {
    boaspr: ['Cartilha de boas práticas para serviços de alimentação', 'Anvisa', 'Cartilha em PDF', AN + 'cartilha-boas-praticas-para-servicos-de-alimentacao.pdf/@@download/file'],
    rotul: ['Rotulagem de alimentos: manual para consumidores', 'Anvisa', 'Cartilha em PDF', AN + 'manual_consumidor.pdf/@@download/file'],
    turmin: ['Você sabe ler as embalagens de alimentos?', 'Turminha do MPF', 'Página', 'https://turminha.mpf.mp.br/explore/direito-do-consumidor/rotulos/voce-sabe-ler-as-embalagens-de-alimentos'],
    guiaal: ['Guia alimentar para a população brasileira', 'Ministério da Saúde', 'Livro em PDF', 'https://bvsms.saude.gov.br/bvs/publicacoes/guia_alimentar_populacao_brasileira_2ed.pdf'],
    dez: ['Dez passos para uma alimentação adequada e saudável', 'Ministério da Saúde', 'Folheto em PDF', 'https://bvsms.saude.gov.br/bvs/folder/dez_passos_alimentacao_adequada_saudavel_dobrado.pdf'],
    region: ['Alimentos regionais brasileiros', 'Ministério da Saúde', 'Livro em PDF', 'https://www.mds.gov.br/webarquivos/publicacao/seguranca_alimentar/PAA_Institucional_alimentos_regionais_brasileiros_2ed.pdf'],
    celul: ['Fascículo Celulares e Tablets', 'CERT.br', 'Cartilha em PDF', CB2 + 'celulares-e-tablets/fasciculo-celulares-e-tablets.pdf'],
    privac: ['Fascículo Privacidade', 'CERT.br', 'Cartilha em PDF', CB2 + 'privacidade/fasciculo-privacidade.pdf'],
    mermec: ['Manual para formação de merendeiras e merendeiros', 'FNDE', 'Livro em PDF', 'https://cecanesc.paginas.ufsc.br/files/2025/06/manual-para-formacao-de-merendeira-2025-embed-lin_250528_155157-1.pdf'],
    res4: ['Resolução CD/FNDE nº 4/2026: regras do PNAE', 'FNDE', 'Texto da norma em PDF', 'https://www.gov.br/fnde/pt-br/acesso-a-informacao/legislacao/resolucoes/2026/resolucao-cd_fnde-no-4-de-26-de-fevereiro-de-2026.pdf'],
    l11947: ['Lei nº 11.947/2009: alimentação escolar', 'Câmara dos Deputados', 'Texto da lei em PDF', 'https://www2.camara.leg.br/legin/fed/lei/2009/lei-11947-16-junho-2009-588910-normaatualizada-pl.pdf'],
    unirio: ['Segurança alimentar e nutricional na escola', 'UNIRIO', 'Página com o livro em PDF', 'https://educapes.capes.gov.br/handle/capes/601574'],
  };
  const NCSA = 'Creative Commons BY-NC-SA 4.0';
  ME.pdfs = { boaspr: [44, 'aqui', CITA], rotul: [24, 'aqui', CITA], guiaal: [158, 'aqui', NCSA], celul: [25, 'aqui', CERT], privac: [21, 'aqui', CERT], mermec: [160, 'aqui', CITA], res4: [55, 'aqui', LEI], l11947: [12, 'aqui', LEI], dez: [2, 'fora'], region: [486,'aqui','Creative Commons BY-NC-SA 4.0'], unirio: [68, 'fora'] };
}
ME.apMat = { pt: 'rotul turmin', rl: 'matufv', geo: 'region atlas estgeo', inf: 'celul cert', leg: 'l11947 res4 l1762', ce: 'boaspr unirio mermec guiaal dez' };
ME.apAssunto = {
  mpt5: 'rotul turmin', mpt4: 'rotul',
  mgeo1: 'atlas estgeo', mgeo2: 'estgeo', mgeo3: 'estgeo atlas', mgeo4: 'estgeo', mgeo5: 'region guiaal',
  minf1: 'celul', minf2: 'cert', minf3: 'phish celul', minf4: 'privac autent', minf5: 'phish',
  mleg1: 'l1762', mleg2: 'l1762', mleg3: 'l1762 l11947', mleg4: 'l11947 res4', mleg5: 'l11947 res4', mleg6: 'res4 dez',
  mce1: 'guiaal dez', mce2: 'boaspr rotul', mce3: 'boaspr unirio', mce4: 'boaspr', mce5: 'boaspr unirio', mce6: 'boaspr unirio', mce7: 'boaspr unirio', mce8: 'boaspr unirio', mce9: 'boaspr', mce10: 'rotul boaspr', mce11: 'boaspr unirio', mce12: 'boaspr', mce13: 'boaspr', mce14: 'boaspr mermec', mce15: 'unirio boaspr', mce16: 'guiaal mermec', mce17: 'mermec', mce18: 'boaspr unirio',
};
ME.refs = {
  mpt1: [2], mpt2: [2], mpt3: [2], mpt4: [2], mpt5: [1, 0], mpt6: [2], mpt7: [2],
  mrl1: [1, 2], mrl2: [1, 2], mrl3: [1, 2], mrl4: [2], mrl5: [2, 0], mrl6: [2, 0], mrl7: [2], mrl8: [0, 2],
  mgeo1: [0, 3], mgeo2: [0, 3], mgeo3: [0, 3], mgeo4: [0], mgeo5: [1, 2], minf1: [0, 4], minf2: [3], minf3: [1, 0], minf4: [2, 0], minf5: [1],
  mleg1: [2], mleg2: [2], mleg3: [2, 0], mleg4: [0, 1], mleg5: [0, 1], mleg6: [1, 0],
  mce1: [2, 1], mce2: [0], mce3: [0, 3], mce4: [0, 3], mce5: [0, 3], mce6: [0, 3], mce7: [0, 3], mce8: [0, 3], mce9: [0, 3], mce10: [0], mce11: [0, 3], mce12: [0, 3], mce13: [0], mce14: [0, 1], mce15: [3, 0], mce16: [1, 2], mce17: [1], mce18: [0, 3],
};

// ───────── Resumos: frases curtas, com o que a prova cobra ─────────
ME.resumos = {
mpt1: `# Letras e sílabas
O alfabeto tem 26 letras. As vogais são A, E, I, O, U. As outras são consoantes.
Sílaba é cada pedaço da palavra que sai em um sopro de voz: PA-NE-LA tem três sílabas.
# Como separar
- Todo pedaço tem uma vogal: CO-LHER, FO-GÃO, A-LI-MEN-TO.
- Não se separam: CH, LH, NH, QU, GU. Exemplo: CO-ZI-NHA, QUEI-JO.
- Separam-se: RR, SS, SC, XC. Exemplo: AR-ROZ, MAS-SA.
# Ordem alfabética
Compare a primeira letra. Se for igual, compare a segunda. ALHO vem antes de ARROZ porque L vem antes de R.
# Frase
Começa com letra maiúscula e termina com ponto. Nomes de pessoas e lugares também levam maiúscula: Maria, Manaus.
> Para contar as sílabas, fale a palavra devagar e bata uma palma em cada pedaço.`,
mpt2: `# O que procurar
Todo aviso ou bilhete responde a perguntas simples. Ache uma de cada vez:
- Quem escreveu? No bilhete, o nome costuma vir no fim.
- Para quem é? No bilhete, o nome costuma vir no começo.
- O que é para fazer?
- Quando e onde?
# Aviso e bilhete
- Bilhete é uma mensagem curta para uma pessoa conhecida.
- Aviso é para muita gente e fica à vista, como no mural ou na porta da cozinha.
# Palavras que mudam o sentido
- “Não” e “proibido”: é para não fazer.
- “Somente” e “apenas”: só aquilo, e mais nada.
- “Até”: o último dia ou a última hora.
- “A partir de”: começa naquele momento.
> Leia a pergunta primeiro. Depois volte ao texto e ponha o dedo na linha que responde.`,
mpt3: `# As partes da receita
- Título: o nome da comida.
- Ingredientes: o que vai na receita e a quantidade de cada coisa.
- Modo de preparo: o que fazer, na ordem certa.
- Rendimento: quantas porções a receita dá.
# Palavras de ordem
O modo de preparo usa verbos que mandam fazer: lave, corte, misture, asse, sirva.
Palavras como “primeiro”, “depois”, “em seguida” e “por último” mostram a ordem.
# Verbos da cozinha
- Refogar: fritar de leve em pouca gordura.
- Escorrer: tirar a água.
- Reservar: deixar separado para usar depois.
- Untar: passar gordura na forma.
- Picar: cortar em pedaços pequenos.
> Na prova prática, você também vai ler uma receita. Leia inteira antes de pegar a panela.`,
mpt4: `# Cardápio
O cardápio mostra o que será servido em cada dia. Quase sempre é um quadro: os dias de um lado e a comida do outro.
# Como ler o quadro
- Ache o dia que a pergunta pede.
- Siga a linha até o fim, sem pular para a linha de baixo.
- Leia o título. Ele diz a semana, a escola ou o turno.
# Listas
Na lista, cada linha traz um item e a quantidade. “Arroz: 5 kg” quer dizer cinco quilos de arroz.
# Perguntas comuns
- Em que dia será servido tal prato?
- Que alimento aparece mais vezes?
- O que não está na lista?
> Cuidado com perguntas que têm NÃO ou EXCETO. Elas pedem o que está fora.`,
mpt5: `# O que o rótulo mostra
- Nome do produto: arroz, leite em pó, macarrão.
- Lista de ingredientes: vem na ordem da quantidade. O primeiro é o que tem mais.
- Conteúdo líquido: quanto produto há dentro, em g, kg, mL ou L.
- Validade: até quando pode ser usado.
- Lote: número que ajuda a achar o produto se houver problema.
- Origem: quem fez e onde.
- Tabela nutricional: energia e nutrientes em uma porção.
# Datas
- Se o produto dura até três meses, a validade mostra pelo menos dia e mês.
- Se dura mais de três meses, mostra pelo menos mês e ano.
- “Fabricação” é o dia em que foi feito. “Validade” é até quando dura. Não troque uma pela outra.
# Etiqueta da cozinha
Traz o nome do alimento, a data em que foi aberto ou preparado e a nova validade.
> Produto com um ingrediente só, como açúcar, não precisa trazer lista de ingredientes.`,
mpt6: `# Palavras que confundem
- Com CH: chuchu, colher de chá, chaleira, salsicha.
- Com X: xícara, peixe, caixa, ameixa, abacaxi.
- Com J: jiló, berinjela, feijão, canjica.
- Com G: gelo, tigela, geladeira, vagem.
- Com Z: azeite, cozinha, arroz, azedo.
- Com S: camiseta, mesa, sobremesa, brasa.
- Com SS: massa, assado, passar.
- Com Ç: açúcar, maçã, almoço, linguiça.
# Regras que ajudam
- Antes de P e B usa-se M: limpeza, bomba, tempero. Antes das outras, N: cantina, lanche.
- Entre duas vogais, RR tem som forte: jarra, arroz. Um R só tem som fraco: farinha.
- Entre duas vogais, SS tem som de S: massa. Um S só tem som de Z: mesa.
# Plural
- Pão, pães. Limão, limões. Colher, colheres. Feijão, feijões. Funil, funis.
> “Cozinha” é o lugar, com Z. “Cozer” também é com Z, quando quer dizer cozinhar. “Coser”, com S, é costurar.`,
mpt7: `# Sinônimos e antônimos
- Sinônimo é a palavra de sentido parecido: limpo e asseado; rápido e ligeiro.
- Antônimo é a palavra de sentido contrário: cheio e vazio; cru e cozido.
# O sentido depende da frase
“Manga” pode ser a fruta ou a parte da camisa. Leia a frase inteira antes de decidir.
# Sinais
- Ponto final (.) termina uma informação.
- Ponto de interrogação (?) faz uma pergunta.
- Ponto de exclamação (!) mostra emoção ou alerta: Cuidado, panela quente!
- Vírgula (,) separa itens: arroz, feijão, carne e salada.
- Dois-pontos (:) avisam que vem uma lista ou uma explicação.
> Troque a palavra da frase por cada alternativa. A que não muda o sentido é a resposta.`,

mrl1: `# O lugar de cada algarismo
No número 345 há 3 centenas, 4 dezenas e 5 unidades. É o mesmo que 300 + 40 + 5.
- Dezena é 10. Centena é 100. Milhar é 1.000. Dúzia é 12.
# Comparar
- Tem mais algarismos? É maior: 1.002 é maior que 998.
- Mesma quantidade? Compare da esquerda para a direita: 452 é maior que 425.
- O sinal > quer dizer “maior que”. O sinal < quer dizer “menor que”.
# Antes e depois
- Antecessor vem logo antes: o de 200 é 199.
- Sucessor vem logo depois: o de 199 é 200.
# Par e ímpar
Par termina em 0, 2, 4, 6 ou 8. Ímpar termina em 1, 3, 5, 7 ou 9.
> Cuidado com o zero no meio: trezentos e cinco é 305, e não 350.`,
mrl2: `# Somar
Somar é juntar. Palavras que pedem soma: ao todo, no total, chegaram mais, juntando.
# Subtrair
Subtrair é tirar ou comparar. Palavras que pedem subtração: sobrou, faltam, gastou, diferença, a mais, a menos.
# Como armar a conta
- Ponha unidade embaixo de unidade e dezena embaixo de dezena.
- Comece pela direita.
- Na soma, quando passar de 9, leve 1 para a coluna seguinte.
- Na subtração, quando não der, empreste 1 da coluna da esquerda.
# Exemplo
Havia 50 pratos e foram usados 32. Sobraram 50 − 32 = 18.
> Confira a subtração somando: 18 + 32 tem que dar 50.`,
mrl3: `# O que é
Multiplicar é somar parcelas iguais. 4 caixas com 6 ovos: 6 + 6 + 6 + 6 = 24, ou 4 × 6 = 24.
Palavras que pedem multiplicação: cada, por pessoa, dobro, triplo, vezes.
# Atalhos
- Por 10: ponha um zero no fim. 25 × 10 = 250.
- Por 100: ponha dois zeros. 25 × 100 = 2.500.
- Dobro é vezes 2. Triplo é vezes 3.
- Por 5: faça vezes 10 e divida por 2. 24 × 5 = 240 ÷ 2 = 120.
# Contas maiores
Separe em partes: 12 × 15 = 10 × 15 + 2 × 15 = 150 + 30 = 180.
> Treine a tabuada do 6, do 7, do 8 e do 9. É nela que mais se erra.`,
mrl4: `# O que é
Dividir é repartir em partes iguais. 60 pães para 20 alunos: 60 ÷ 20 = 3 pães para cada um.
Também serve para saber quantas vezes cabe: em 50 cabem quantos 10? Cabem 5.
# Resto
Às vezes sobra. 25 ÷ 4 dá 6 e sobra 1. Preste atenção no que a pergunta quer:
- “Quantos pacotes cheios dá para montar?” Ignore a sobra.
- “Quantas viagens são precisas para levar tudo?” Se sobrou, some mais uma.
# Metade e partes
- Metade é dividir por 2.
- Terça parte é dividir por 3.
- Quarta parte é dividir por 4.
> Confira multiplicando: 3 × 20 tem que dar 60.`,
mrl5: `# A regra
1 quilo (kg) tem 1.000 gramas (g).
- De kg para g, multiplique por 1.000: 3 kg = 3.000 g.
- De g para kg, divida por 1.000: 5.000 g = 5 kg.
# Pedaços do quilo
- Meio quilo = 500 g.
- Um quarto de quilo = 250 g.
- 1 quilo e meio = 1.500 g.
- 0,2 kg = 200 g.
# Antes de fazer a conta
Deixe tudo na mesma medida. Para somar 2 kg e 300 g, faça 2.000 g + 300 g = 2.300 g.
> Quatro pacotes de 250 g fazem 1 kg. Dois pacotes de 500 g também.`,
mrl6: `# A regra
1 litro (L) tem 1.000 mililitros (mL).
- De L para mL, multiplique por 1.000: 2 L = 2.000 mL.
- De mL para L, divida por 1.000: 6.000 mL = 6 L.
# Pedaços do litro
- Meio litro = 500 mL.
- Um quarto de litro = 250 mL.
- 1 litro e meio = 1.500 mL.
# Copos e jarras
Um copo de 200 mL: em 1 litro cabem 5 copos, porque 1.000 ÷ 200 = 5.
Para 100 alunos, com 200 mL cada um, são 20.000 mL, ou 20 litros.
> Litro mede líquido. Quilo mede massa. Um litro de óleo não pesa um quilo.`,
mrl7: `# A regra
- 1 hora tem 60 minutos.
- Meia hora tem 30 minutos.
- Um quarto de hora tem 15 minutos.
# Transformar
- 2 horas = 120 minutos.
- 90 minutos = 1 hora e 30 minutos.
- 150 minutos = 2 horas e 30 minutos.
# Que horas fica pronto?
Vá até a hora cheia e some o resto. Começou às 9h40 e leva 50 minutos: 20 minutos levam até as 10h, e faltam 30. Fica pronto às 10h30.
# Que horas começar?
Conte para trás. Servir às 10h, com 45 minutos de preparo: comece às 9h15.
> A hora vai até 60, e não até 100. Por isso, 1h30 não é 1,30.`,
mrl8: `# Aumentar a receita
Veja quantas vezes a receita cabe no número de pessoas e multiplique tudo por esse número.
- A receita serve 10 e você precisa servir 40: 40 ÷ 10 = 4. Multiplique cada ingrediente por 4.
# Diminuir a receita
Serve 20 e você quer 10: use a metade de tudo.
# Quantidade por aluno
Multiplique a porção pelo número de alunos. 50 g de arroz para 80 alunos: 50 × 80 = 4.000 g, ou 4 kg.
# Quantos pacotes abrir
Divida o total pelo tamanho do pacote. Para 4 kg, com pacotes de 1 kg, são 4 pacotes. Se a conta não der exata, abra mais um.
> Faça em três passos: quanto cada um come, quanto dá para todos e quantos pacotes são.`,

mgeo1: `# Onde fica
O Amazonas fica na Região Norte do Brasil. É o maior estado do país em área, com cerca de 1,56 milhão de quilômetros quadrados. A capital é Manaus.
# Vizinhos
- Países: Venezuela ao norte, Colômbia a noroeste e Peru a oeste.
- Estados: Roraima ao norte, Pará a leste, Mato Grosso a sudeste, Rondônia ao sul e Acre a sudoeste.
# Clima e floresta
O clima é quente e úmido, com muita chuva. A Floresta Amazônica cobre quase todo o estado. A linha do Equador passa pelo norte dele.
# Hora
Manaus tem uma hora a menos que Brasília. Quando em Brasília são 12h, em Manaus são 11h.
> O Amazonas não faz limite com a Bolívia, nem com o Amapá, nem com o Tocantins.`,
mgeo2: `# Os municípios
O Amazonas tem 62 municípios. Alguns são famosos por um motivo que a prova pode cobrar:
- Manaus: capital e cidade mais populosa.
- Parintins: Festival Folclórico, com os bois Garantido (vermelho) e Caprichoso (azul).
- Manacapuru: Festival de Cirandas.
- Maués: terra do guaraná.
- Presidente Figueiredo: cachoeiras e festa do cupuaçu.
- Codajás: festa do açaí.
- Coari: petróleo e gás natural de Urucu.
- São Gabriel da Cachoeira: grande presença de povos indígenas e o Pico da Neblina.
- Tabatinga: fronteira com a cidade de Letícia, na Colômbia.
# Como se chega
Muitos municípios não têm estrada até Manaus. As pessoas e os alimentos viajam de barco ou de avião.
> O transporte pelo rio explica por que a entrega da merenda precisa de planejamento no interior.`,
mgeo3: `# Os rios principais
- Rio Amazonas: o maior do estado. Passa por Itacoatiara e Parintins.
- Rio Solimões: é o nome que o Amazonas recebe no Brasil antes de encontrar o Negro.
- Rio Negro: água escura. Banha Manaus.
- Outros: Madeira, Purus, Juruá e Japurá.
# Encontro das Águas
Perto de Manaus, o Negro, escuro, e o Solimões, barrento, correm lado a lado por alguns quilômetros sem se misturar. Depois formam o Amazonas.
# Cheia e vazante
O nível da água sobe e desce todo ano. Na cheia, o rio cobre as várzeas. Na seca, surgem praias e fica difícil navegar.
- Várzea: terra que alaga na cheia. É boa para plantar, porque o rio deixa nutrientes.
- Terra firme: terra alta, que não alaga.
- Igarapé: rio pequeno e estreito.
- Furo e paraná: braços de rio que ligam as águas.
> Os rios são as estradas do Amazonas: levam gente, comida e material escolar.`,
mgeo4: `# Quantos somos
O Censo de 2022 contou cerca de 3,9 milhões de moradores no Amazonas. Mais da metade vive em Manaus.
Como o estado é enorme, há poucos moradores por quilômetro quadrado.
# Quem somos
- Povos indígenas: o Amazonas é o estado com mais indígenas no Brasil, com muitas línguas e costumes.
- Ribeirinhos: vivem nas margens dos rios, da pesca, da roça e do extrativismo.
- Quilombolas: descendentes de pessoas negras que resistiram à escravidão.
- Nordestinos: vieram em grande número para trabalhar na borracha.
- Migrantes de outros países, como peruanos, colombianos e venezuelanos.
# Cultura
Festival de Parintins, cirandas, artesanato, lendas, música, farinha e peixe. Tudo mistura saberes de povos diferentes.
> Na escola, respeitar a cultura do aluno inclui respeitar a comida que ele conhece.`,
mgeo5: `# Da mandioca
- Farinha: acompanha quase toda refeição.
- Goma: vira tapioca.
- Tucupi: caldo amarelo da mandioca. Precisa ser fervido antes do consumo.
# Das palmeiras
- Açaí, pupunha, tucumã e buriti são frutos de palmeira.
- A pupunha é comida cozida, em água com sal.
- O tucumã recheia pão e tapioca.
# Outros
- Cupuaçu: polpa ácida, para suco, creme e doce.
- Jambu: folha que dá leve dormência na boca. Entra no tacacá.
- Peixes: tambaqui, pirarucu, jaraqui, matrinxã.
- Tacacá: tucupi, goma, jambu e camarão seco.
# Por que usar na escola
O alimento da região chega mais fresco, valoriza a cultura e ajuda quem planta e pesca perto dali. O cardápio escolar deve respeitar os hábitos do lugar.
> Pupunha e tucumã são ricos em vitamina A. O açaí tem bastante energia.`,

minf1: `# Partes e botões
- Tela sensível ao toque: um toque abre, segurar mostra opções, arrastar move.
- Botão lateral: liga, desliga e bloqueia a tela.
- Volume, câmera, entrada do carregador.
# O que fica no alto da tela
Hora, bateria, sinal da operadora, Wi-Fi e avisos.
# Funções do dia a dia
- Modo avião: desliga a rede do celular, o Wi-Fi e o Bluetooth.
- Modo silencioso: tira o som das chamadas.
- Wi-Fi: internet sem fio de um lugar. Dados móveis: internet do chip.
- Aplicativo: programa instalado no celular. Baixe só na loja oficial.
# Cuidados
- Mantenha o sistema e os aplicativos atualizados.
- Use bloqueio de tela com senha, desenho ou digital.
- Na cozinha, celular é fonte de sujeira. Mexeu nele, lave as mãos.
> Celular lento ou travado? Fechar aplicativos e reiniciar costuma resolver.`,
minf2: `# Partes do computador
- Monitor: mostra a imagem.
- Teclado: serve para digitar.
- Mouse: move a seta na tela.
- Impressora: passa para o papel.
- Caixa de som: solta o som. Microfone: capta a voz.
# Teclas úteis
- Enter: confirma ou pula linha.
- Backspace: apaga a letra antes do cursor.
- Barra de espaço: separa palavras.
- Shift com a letra: faz maiúscula.
# Arquivos
- Arquivo é um documento, foto ou vídeo. Pasta guarda arquivos.
- Pen drive e nuvem servem para guardar e levar arquivos.
- Backup é uma cópia de segurança.
# Outros equipamentos
Tablet, relógio de ponto digital, balança digital e termômetro digital também pedem cuidado: leia a tela, siga as instruções e mantenha longe da água.
> Antes de desligar, salve o que você fez e use a opção Desligar. Não puxe da tomada.`,
minf3: `# Aplicativos de mensagem
Servem para mandar texto, áudio, foto e documento. Podem ter conversa com uma pessoa ou grupo.
- Toque no microfone e segure para gravar áudio.
- O clipe ou o sinal de mais serve para anexar foto ou arquivo.
- Encaminhar é mandar para outra pessoa uma mensagem que você recebeu.
# Correio eletrônico
- O endereço tem @: nome@exemplo.com.
- Assunto é o título da mensagem. Anexo é o arquivo que vai junto.
- Responder vai para quem enviou. Responder a todos vai para todo mundo.
# Mensagens de trabalho
- Seja breve e educado. Diga quem é, o que precisa e até quando.
- Confira o nome do grupo antes de enviar.
- Confirme que leu os avisos da escola.
# Não espalhe boato
Mensagem sem autor, com “repasse para todos”, pede desconfiança. Confira em fonte oficial.
> Aviso sobre falta de merenda ou de aula vale quando vem do canal oficial da escola.`,
minf4: `# O que são dados pessoais
Nome, CPF, endereço, telefone, foto, data de nascimento e dados de saúde. De crianças, o cuidado é ainda maior.
# Senha forte
- Longa, com várias palavras ou com letras, números e sinais.
- Diferente em cada conta.
- Sem nome, data de nascimento ou sequência como 123456.
- Não conte a ninguém, nem a colega, nem a quem liga dizendo ser do banco.
# Mais proteção
- Ligue a verificação em duas etapas: além da senha, pede um código.
- Não conte o código que chega por mensagem.
- Dê a cada aplicativo só as permissões de que ele precisa.
- Saia da conta quando usar o aparelho de outra pessoa.
# Fotos na escola
Não publique foto de aluno sem autorização dos responsáveis e da escola.
> Vai vender ou doar o celular? Faça uma cópia do que é seu e restaure o aparelho para o padrão de fábrica.`,
minf5: `# Sinais de golpe
- Pressa: “só hoje”, “agora ou perde”.
- Ameaça: “sua conta será bloqueada”.
- Vantagem boa demais: prêmio que você não disputou.
- Segredo: “não conte para ninguém”.
- Pedido de senha, código ou dinheiro.
# Golpes comuns
- Falso parente que “trocou de número” e pede dinheiro.
- Falso banco que pede a senha.
- Link que abre uma página copiada.
- Boleto falso.
- Voz ou vídeo imitados por inteligência artificial.
# O que fazer
- Pare. Não toque no link.
- Confirme por outro caminho: ligue para o número que você já conhecia.
- Se caiu, avise o banco na hora, troque as senhas e registre boletim de ocorrência.
> Banco não liga pedindo senha nem código. Se pediu, é golpe.`,

mleg1: `# De onde vem
A Lei estadual nº 1.762, de 1986, é o Estatuto dos Funcionários Públicos do Amazonas. O artigo 149 traz os deveres.
# Os deveres, em palavras simples
- Assiduidade: não faltar.
- Pontualidade: chegar na hora.
- Cumprir as ordens dos chefes. Se a ordem for claramente ilegal, comunicar em vez de cumprir calado.
- Zelo e presteza: fazer bem feito e sem demora.
- Sigilo sobre os assuntos do trabalho.
- Economia do material e cuidado com o patrimônio.
- Urbanidade: tratar bem os colegas e o público.
- Cooperação e solidariedade com os colegas.
- Conhecer as regras do próprio serviço.
- Ter conduta digna.
> A prova troca assiduidade por pontualidade. Assíduo é quem não falta. Pontual é quem não atrasa.`,
mleg2: `# É proibido ao servidor (artigo 150)
- Usar material do Estado em serviço particular ou levar objetos da repartição.
- Tirar proveito pessoal do cargo.
- Receber propina, comissão, presente ou vantagem por causa do cargo.
- Tirar ou trocar documento sem autorização.
- Passar o próprio serviço para pessoa de fora, sem a lei permitir.
- Ocupar o horário de trabalho com atividade estranha ao serviço.
# Três responsabilidades
Quem age errado pode responder de três jeitos, e eles podem se somar:
- Civil: pagar o prejuízo.
- Penal: responder por crime.
- Administrativa: receber punição no serviço.
# Penas disciplinares (artigo 156)
- Repreensão, por escrito.
- Suspensão, de até 90 dias.
- Demissão.
- Cassação de aposentadoria ou de disponibilidade.
# Faltas
- Mais de 30 dias seguidos sem justa causa: abandono de cargo.
- 60 dias intercalados em 12 meses, sem justa causa: inassiduidade habitual.
> Levar para casa sobra de alimento do estoque é usar bem público em proveito próprio.`,
mleg3: `# A base na lei
- Urbanidade: o Estatuto manda tratar bem os colegas e o público.
- Alimentação escolar é direito de todos os alunos da educação básica pública, e a lei fala em igualdade.
# Na prática
- Servir todos com o mesmo respeito, sem apelido, gritaria ou comentário sobre o corpo.
- Não negar comida como castigo.
- Atender quem tem dieta especial sem expor o aluno.
- Respeitar religião, cultura, cor, origem, deficiência e condição social.
- Ouvir pais e comunidade com calma e encaminhar à direção o que não for da sua função.
# Se notar algo errado
Aluno com sinal de fome, tristeza ou violência: avise a direção com discrição. Não espalhe a história.
> Igualdade não é dar tudo igual sem olhar. O aluno com doença celíaca precisa de comida diferente para ter o mesmo direito.`,
mleg4: `# O que é
PNAE é o Programa Nacional de Alimentação Escolar. O FNDE, ligado ao Ministério da Educação, manda dinheiro aos estados, municípios e escolas federais para comprar alimentos.
# O que diz a Lei nº 11.947/2009
- Alimentação escolar é todo alimento oferecido na escola durante o período letivo, venha de onde vier.
- É direito dos alunos da educação básica pública e dever do Estado.
# As diretrizes (artigo 2º)
- Alimentação saudável e adequada, que respeite a cultura e os bons hábitos.
- Educação alimentar e nutricional no ensino.
- Universalidade: para todos os alunos da rede pública de educação básica.
- Participação da comunidade no controle.
- Apoio ao desenvolvimento sustentável, com alimentos variados, da região e de preferência da agricultura familiar.
- Segurança alimentar com igualdade, respeitando quem precisa de atenção especial.
- Acesso à água potável.
# O objetivo
Ajudar no crescimento, na aprendizagem e no rendimento escolar, e formar hábitos saudáveis.
> O dinheiro federal do PNAE é só para comprar alimentos. Não paga panela, gás nem salário.`,
mleg5: `# Quem faz o quê
- Nutricionista: é o responsável técnico. Elabora o cardápio.
- Merendeiro: recebe, guarda, prepara e serve, seguindo o cardápio.
- Conselho de Alimentação Escolar (CAE): fiscaliza o programa. Tem representantes do governo, dos trabalhadores da educação, dos pais e da sociedade.
- FNDE: repassa o dinheiro e acompanha.
# O cardápio
- Respeita os hábitos, a cultura e a produção da região.
- Traz opção especial para quem tem condição de saúde, com base em avaliação médica e nutricional: diabetes, alergia, doença celíaca.
- Não é o merendeiro que muda o prato por conta própria. Faltou ingrediente? Avise a direção e o nutricionista.
# Agricultura familiar
Desde 1º de janeiro de 2026, pelo menos 45% do dinheiro do PNAE vai para compra da agricultura familiar. Têm prioridade assentamentos, comunidades indígenas, quilombolas e grupos de mulheres.
# Qualquer pessoa
Pode denunciar irregularidade ao FNDE, ao Tribunal de Contas, ao Ministério Público e ao CAE.
> Na entrega, o alimento deve ter ainda pelo menos metade do prazo de validade. A regra não vale para a compra da agricultura familiar.`,
mleg6: `# A Resolução nº 4/2026 do FNDE
Ela diz como o PNAE funciona hoje. Quase todo o dinheiro deve ir para comida de verdade:
- 85%, no mínimo: alimentos in natura ou minimamente processados.
- 10%, no máximo: processados e ultraprocessados.
- 5%, no máximo: óleo, sal, açúcar e outros ingredientes culinários.
# O que o cardápio deve ter
- Frutas, legumes e verduras toda semana.
- Fruta in natura pelo menos 2 dias por semana no período parcial. Legumes e verduras, pelo menos 3 dias.
- Suco não substitui a fruta.
# O que não se compra
Refrigerante, refresco artificial, bala, bombom, biscoito recheado, bolo com cobertura, gelatina e tempero pronto com glutamato, entre outros.
# Crianças de até 3 anos
É proibido oferecer ultraprocessado e pôr açúcar, mel ou adoçante na comida e na bebida.
# Teste de aceitabilidade
É feito quando entra um alimento novo no cardápio, para saber se os alunos aceitam.
> Balas e refrigerante na merenda, nem em dia de festa com o dinheiro do programa.`,

mce1: `# Quatro grupos, pelo Guia Alimentar
- In natura ou minimamente processados: arroz, feijão, frutas, verduras, ovo, leite, carne fresca, farinha. São a base da alimentação.
- Ingredientes culinários: óleo, sal, açúcar. Use pouco.
- Processados: queijo, pão simples, legume em conserva. Limite.
- Ultraprocessados: refrigerante, salgadinho, biscoito recheado, macarrão instantâneo. Evite.
# Outra classificação, comum em provas
- Construtores: ricos em proteína. Carne, ovo, leite, feijão. Formam o corpo.
- Reguladores: frutas, verduras e legumes. Protegem e fazem o corpo funcionar bem.
- Energéticos: arroz, macarrão, farinha, óleo. Dão força.
# Hábitos bons
Comer com calma, em lugar limpo, em companhia e em horários parecidos. Beber água.
# Quem prepara também ensina
O merendeiro é educador: o jeito de montar o prato e de falar da comida influencia o aluno.
> O pão feito só com farinha, água, sal e fermento é processado. O de pacote, com muitos aditivos, é ultraprocessado.`,
mce2: `# Próprio para o consumo
Dentro da validade, com cor, cheiro e textura normais, embalagem inteira e guardado do jeito certo.
# Impróprio
- Vencido.
- Com mofo, cheiro ruim, cor estranha ou gosma.
- Lata estufada, amassada ou enferrujada.
- Embalagem furada, rasgada ou com vazamento.
- Com inseto, terra ou sinal de rato.
- Sem rótulo ou de origem desconhecida.
- Que caiu no chão.
# Atenção
O alimento pode fazer mal sem mudar o cheiro, a cor ou o gosto. Os micróbios que causam doença quase nunca avisam. Por isso, não prove para saber se está bom.
# O que fazer
Separe, identifique como impróprio, não use e avise o responsável. Depois, siga a devolução ou o descarte.
> Tirar o pedaço com mofo e usar o resto não resolve. O mofo se espalha por dentro do alimento.`,
mce3: `# Antes de entrar na cozinha
- Banho todo dia e dentes escovados.
- Cabelo preso e coberto com touca ou rede. Homens, sem barba.
- Unhas curtas, limpas, sem esmalte e sem base.
- Sem anel, aliança, brinco, colar, pulseira ou relógio.
- Sem maquiagem e sem perfume.
- Uniforme limpo, trocado todo dia e usado só na área de preparo.
- Sapato fechado.
# Durante o preparo, não
- Fumar, comer, mascar chiclete, tossir, espirrar, cantar ou assobiar sobre a comida.
- Mexer em dinheiro ou no celular.
- Provar com o dedo ou devolver à panela a colher que foi à boca.
# Doente ou machucado
Com diarreia, vômito, febre ou ferida na mão, avise o responsável. Você deve ficar longe do preparo até melhorar.
# Visitantes
Quem entra na cozinha segue as mesmas regras.
> Aliança também é adorno. Lavar a mão com ela não resolve.`,
mce4: `# Quando lavar
- Ao chegar ao trabalho.
- Antes de mexer com alimento e ao trocar de tarefa.
- Depois do banheiro, do lixo, do dinheiro, do telefone e da limpeza.
- Depois de tossir, espirrar ou assoar o nariz.
- Depois de mexer em alimento cru, antes de mexer no pronto.
# Como lavar
- Molhe as mãos em água corrente.
- Ponha sabonete líquido e esfregue palma, dorso, unhas, punhos e entre os dedos, por cerca de 15 segundos.
- Enxágue bem.
- Seque com papel toalha, e não com pano ou avental.
- Passe o produto antisséptico.
O processo todo leva mais de 20 segundos.
# A pia
Deve haver uma pia só para as mãos, com sabonete, papel toalha e lixeira que abre sem usar as mãos.
# Luva
Luva não substitui a lavagem. Lave as mãos antes de pôr e troque a luva quando mudar de tarefa.
> A ordem cai na prova: molhar, ensaboar, enxaguar, secar, antisséptico.`,
mce5: `# Dois passos
- Limpar: tirar resto e gordura com água e detergente.
- Desinfetar: diminuir os micróbios com solução clorada ou álcool 70%.
Primeiro limpa, depois desinfeta. Produto não funciona bem em cima da sujeira.
# Louça
- Retire os restos.
- Lave com detergente, na ordem: copos, talheres, pratos e panelas.
- Enxágue em água corrente.
- Deixe secar ao ar ou com material limpo próprio.
# Solução clorada para superfícies
1 colher de sopa rasa (10 mL) de água sanitária em 1 litro de água, por 15 minutos.
# De quanto em quanto tempo
- Todo dia: fogão, pia, piso, bancada, maçanetas.
- Toda semana: geladeira, portas, troca da esponja.
- Todo mês: freezer.
# Cuidados
- Tire da tomada antes de limpar o aparelho.
- Não use faca para arrancar o gelo.
- Tábua lisa, sem rachadura.
- Quem limpa o banheiro usa outros utensílios, nunca os da cozinha.
> Nunca misture produtos de limpeza. Água sanitária com outro produto pode soltar gás venenoso.`,
mce6: `# Limpeza do ambiente
- Comece pelo alto e termine no piso.
- Não varra a seco: levanta poeira. Use pano ou rodo úmido.
- Não limpe o chão enquanto cozinha.
- Não use pano de chão como tapete.
- Retire o que está quebrado ou em desuso.
# Lixo
- Lixeira com tampa e pedal.
- Saco forte, trocado sempre que encher e pelo menos todo dia.
- Lixo longe da comida pronta.
- Mexeu no lixo, lave as mãos.
- Vidro e lata cortante vão embalados e identificados.
# Pragas
- Telas nas janelas, ralos fechados, portas ajustadas e nada de comida exposta.
- Caixa de papelão atrai barata: retire logo.
- Veneno só pode ser aplicado por empresa especializada.
# Água
Caixa-d'água tampada e lavada a cada 6 meses. Gelo só de água potável.
> Produto de limpeza fica em lugar próprio, com rótulo, longe dos alimentos. Nunca em garrafa de refrigerante.`,
mce7: `# Antes de assinar, confira
- A quantidade bate com a nota ou guia?
- A embalagem está inteira, limpa e seca?
- A validade está boa?
- O alimento tem cor, cheiro e textura normais?
- O refrigerado chegou frio? O congelado chegou duro, sem sinal de derretimento?
- O carro de entrega está limpo e coberto?
# Se houver problema
Não receba. Anote o motivo na guia e avise o responsável. Se precisar esperar a devolução, separe e identifique.
# Depois de receber
- Guarde primeiro os congelados e refrigerados.
- Tire das caixas de papelão e dos fardos.
- Leve o resto para a despensa.
# Onde receber
Em lugar limpo e protegido de sol, chuva e poeira, nunca no chão.
> Receber sem conferir é aceitar o erro. Depois de assinar, fica difícil reclamar.`,
mce8: `# A despensa
Limpa, seca, clara, arejada, com telas e longe do banheiro.
# Como guardar
- Sobre estrado, palete ou prateleira, nunca direto no chão.
- Longe da parede e do teto, para o ar passar e a limpeza alcançar.
- Prateleira lisa e lavável.
- Separado por tipo: grãos, enlatados, farinhas.
- Produto de limpeza em outro lugar.
- Nada de roupa, bolsa ou remédio ali.
# A ordem de usar
Primeiro que vence, primeiro que sai. Ponha na frente o que vence antes.
# Pacote aberto
Passe para um pote limpo com tampa e cole a etiqueta: nome, data em que abriu e nova validade.
# Olho no estoque
Anote o que entra e o que sai. Confira todo dia.
> Chegou arroz novo? Ele vai atrás. O antigo fica na frente, se vencer antes.`,
mce9: `# Temperaturas para decorar
- Zona de perigo: entre 5 °C e 60 °C os micróbios se multiplicam depressa.
- Geladeira: abaixo de 5 °C.
- Freezer: 18 graus abaixo de zero (−18 °C) ou menos.
- Comida pronta na geladeira, a 4 °C ou menos: até 5 dias.
# Dentro da geladeira
- Pronto em cima, cru embaixo. Assim o caldo da carne não pinga na comida.
- Tudo tampado e com etiqueta.
- Não encha demais: o ar frio precisa circular.
- Abra pouco a porta.
# Descongelar
- Na geladeira, de um dia para o outro, em uma vasilha que segure o líquido.
- Ou no micro-ondas, se for cozinhar na hora.
- Nunca na pia, no sol ou em água quente.
- Descongelou, não congele de novo cru.
# Esfriar comida quente
De 60 °C para 10 °C em até 2 horas. Divida em vasilhas rasas para esfriar mais rápido.
> O frio não mata os micróbios. Só os deixa parados.`,
mce10: `# Validade
É o último dia em que o produto fechado e bem guardado pode ser usado. Passou, não use, mesmo que pareça bom.
# Depois de aberto
O prazo muda. Vale o que o rótulo manda, como “após aberto, consumir em até 3 dias”.
# Etiqueta do que foi aberto
- Nome do produto.
- Data em que foi aberto.
- Validade depois de aberto.
# Etiqueta do que foi preparado
- Nome da comida.
- Data do preparo.
- Prazo de validade.
# Conta de validade
Aberto no dia 10, com prazo de 3 dias depois de aberto: use até o dia 13.
# Ordem de uso
Vence primeiro, sai primeiro.
> Sem etiqueta, ninguém sabe a data. Alimento sem identificação não deve ser servido.`,
mce11: `# Três tipos
- Física: cabelo, pedra, caco de vidro, pedaço de unha, brinco.
- Química: produto de limpeza, inseticida, perfume.
- Biológica: bactérias, vírus, fungos e parasitas.
# Contaminação cruzada
É quando o micróbio passa de um alimento ou objeto para outro. Exemplo: cortar frango cru e, com a mesma faca suja, cortar o tomate da salada.
# Como evitar
- Lave mãos, faca e tábua entre o cru e o pronto.
- Separe cru e pronto na bancada e na geladeira.
- Tampe tudo.
# Doença transmitida por alimento
Causa vômito, diarreia, dor de barriga e febre. É mais grave em crianças, grávidas, idosos e pessoas doentes.
# Do que o micróbio gosta
Água, comida, calor e tempo. A maioria não muda o cheiro nem o gosto do alimento.
> Existem micróbios úteis, como os do queijo e do iogurte. Os perigosos são os que causam doença.`,
mce12: `# Passo a passo das folhas
- Escolha: tire as folhas estragadas.
- Lave folha por folha em água corrente.
- Deixe de molho por 10 minutos em água com produto clorado próprio para alimentos: 1 colher de sopa para 1 litro.
- Enxágue em água corrente.
- Corte com mãos, faca e tábua limpas.
- Guarde na geladeira até servir.
A cartilha da Anvisa fala em 10 minutos. Outros materiais falam em 15. Siga o rótulo do produto.
# Frutas e legumes
Lave um por um, mesmo os que serão descascados. A faca leva a sujeira da casca para dentro.
# Preparar sem perder nutriente
- Corte perto da hora de cozinhar.
- Use pouca água e panela tampada.
- Não cozinhe demais.
# Ovo
Lave só na hora de usar. Sirva bem cozido.
> Detergente e sabão não servem para lavar alimento. Vinagre também não substitui o produto clorado.`,
mce13: `# Cozinhar bem
Todas as partes do alimento devem chegar a 70 °C ou mais. A mudança de cor e textura no centro ajuda a perceber: frango sem parte rosada, por exemplo.
# Manter quente
Depois de pronta, a comida fica acima de 60 °C por, no máximo, 6 horas.
# Reaquecer
Aqueça até o centro ficar bem quente. Morno não basta.
# Óleo
- Não passe de 180 °C.
- Troque quando tiver espuma, fumaça, cheiro ou cor diferente.
- Não jogue na pia. Guarde em garrafa para reciclar.
# Ponto certo
- Arroz e macarrão: siga o tempo do pacote.
- Feijão: escolha, lave, deixe de molho e cozinhe até ficar macio.
- Prove com colher limpa, diferente da que mexe a panela.
> Os números que mais caem: 70 °C para cozinhar, 60 °C para manter quente, 5 °C para manter frio.`,
mce14: `# Antes de servir
- Mãos lavadas, touca e uniforme limpos.
- Balcão, pratos e talheres limpos.
- Comida quente acima de 60 °C. Comida fria abaixo de 5 °C.
# Na hora de servir
- Um pegador ou concha para cada comida.
- Pegue o prato pela borda, o talher pelo cabo e o copo pela parte de baixo.
- Não sopre nem fale sobre a comida.
- Sirva a porção combinada, igual para todos, com atenção a quem tem dieta especial.
- Quem serve não mexe com dinheiro.
# Prepare perto da hora
Quanto menos tempo a comida fica parada, melhor.
# Alunos
Lembre-os de lavar as mãos. Convide a provar, sem obrigar.
# Depois
O que ficou exposto no balcão ou no prato não volta para a panela.
> Repetir é possível quando sobra e todos já foram servidos.`,
mce15: `# Fogão e gás
- Cabo da panela para dentro, para ninguém esbarrar.
- Abra a tampa para o lado contrário do rosto.
- Use luva térmica ou pano seco. Pano molhado conduz calor.
- Cheiro de gás: não acenda luz nem fósforo. Feche o registro, abra portas e janelas e avise.
- Óleo pegou fogo: desligue e abafe com a tampa. Nunca jogue água.
# Faca
- Corte sobre a tábua firme, com os dedos dobrados.
- Faca afiada é mais segura que faca cega, que escorrega.
- Leve com a ponta para baixo.
- Não deixe dentro da pia com espuma.
- Caiu? Não tente segurar.
# Piso
Molhou, seque na hora. Sapato fechado que não escorrega.
# EPI: Equipamento de Proteção Individual
Avental, luva térmica, luva de borracha para limpeza, sapato de segurança, touca.
# Se acontecer
- Queimadura leve: água corrente fria por vários minutos. Nada de pasta de dente, manteiga ou gelo.
- Corte: lave, aperte com pano limpo, proteja e saia do preparo.
- Avise o responsável e procure atendimento se for grave.
> Panela de pressão: só abra depois que sair todo o vapor.`,
mce16: `# Por que não desperdiçar
Comida no lixo é dinheiro público perdido e direito do aluno que não foi atendido.
# Antes de cozinhar
- Veja quantos alunos vieram.
- Siga a quantidade da ficha.
- Use primeiro o que vence antes.
- Descasque fino.
# Aproveitar tudo
- Talos de couve e de agrião: refogado, arroz, farofa.
- Folhas de cenoura e de beterraba: sopa e bolinho.
- Casca de banana bem lavada: bolo.
- Casca de abóbora: refogado.
Lave muito bem, e use só com o cardápio e a orientação do nutricionista.
# O que não é aproveitamento
- Usar alimento vencido ou estragado.
- Juntar resto de prato.
- Servir o que ficou no balcão fora da temperatura.
# Sobra limpa e resto
- Sobra limpa: ficou na panela, na temperatura certa, sem ir ao balcão. Pode ser guardada conforme a regra da escola.
- Resto: voltou no prato. Vai para o lixo.
> Anotar quanto sobrou por dia ajuda a acertar a quantidade no dia seguinte.`,
mce17: `# Com os alunos
- Trate pelo nome, com calma.
- Convide a provar. Não obrigue, não ameace, não compare.
- Não use comida como prêmio nem castigo.
- Atenda quem tem alergia ou deficiência com cuidado e discrição.
# Com os colegas
- Combine as tarefas e ajude quem está apertado.
- Problema se resolve conversando em particular, e não na frente dos alunos.
- Passe os recados do turno.
# Com a direção e o nutricionista
Avise logo sobre falta de alimento, aparelho quebrado ou acidente. Siga o cardápio.
# Com as famílias
Ouça, responda com educação o que souber e encaminhe o resto à direção.
# Educador também
A hora da refeição ensina: lavar as mãos, usar talher, respeitar a fila, conhecer alimentos novos.
> Nas questões, a resposta certa costuma ser a que resolve com calma, respeito e pelo caminho certo.`,
mce18: `# O que são
Boas práticas são os cuidados de higiene que devem ser seguidos desde a compra até a hora de servir. O objetivo é evitar doenças causadas por alimentos. A regra nacional é a RDC nº 216/2004, da Anvisa.
# Dois documentos
- Manual de Boas Práticas: conta como a cozinha trabalha. Fala do prédio, da limpeza, da água, do treino da equipe e do preparo.
- POP, Procedimento Operacional Padronizado: ensina uma tarefa passo a passo. Diz o que fazer, com que material, quando e quem faz.
Os dois ficam à mão da equipe e da fiscalização.
# O que o POP cobre
- Limpeza de instalações, equipamentos e móveis.
- Controle de pragas.
- Limpeza da caixa-d'água.
- Higiene e saúde de quem prepara os alimentos.
# Treinamento
Quem mexe com alimento passa por curso: higiene pessoal, manipulação e doenças transmitidas por alimentos.
# Registro
Anotar temperatura, limpeza e entrega prova que o serviço foi feito.
> Manual é o livro da cozinha inteira. POP é a receita de uma tarefa.`,
};
