// Conhecimentos específicos do Professor de Língua Inglesa (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
Object.assign(OBRAS, { n_mur: ['Murphy, Raymond. English grammar in use', ''], n_cel: ['Celce-Murcia e Larsen-Freeman. The grammar book', ''], n_roa: ['Roach, Peter. English phonetics and phonology', ''], n_bro: ['Brown, H. Douglas. Teaching by principles', ''], n_har: ['Harmer, Jeremy. The practice of English language teaching', ''], n_lar: ['Larsen-Freeman e Anderson. Techniques and principles in language teaching', ''], n_lew: ['Lewis, Michael. The lexical approach', ''], n_lei: ['Leffa, Vilson (org.). O professor de línguas estrangeiras', ''], n_jen: ['Jenkins, Jennifer. English as a lingua franca', ''], n_roj: ['Rojo e Moura. Multiletramentos na escola', ''], n_par: ['Paiva, Vera Menezes de Oliveira e. Ensino de língua inglesa: reflexões e experiências', ''] });
Object.assign(SUP.materiais, { prle: ['Espanhol e Inglês: livro didático público','Secretaria da Educação do Paraná','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/PR/Cadernos%20SEED-PR/Apostila%20SEED%20L%c3%83%c2%adngua%20Estrangeira%20-%20Espanhol%20-%20Ingl%c3%83%c2%aas.pdf'], amin: ['Proposta curricular do Amazonas: Língua Inglesa','Seduc/AM, Ensino Médio','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_de_Ingles_para_o_Ensino_Medio.pdf'], am69: ['Proposta curricular do Amazonas: 6º ao 9º ano','Seduc/AM, Ensino Fundamental','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_do_Ensino_Fundamental_do_6%c3%82%c2%ba_ao_9%c3%82%c2%ba_Ano.pdf'], liting: ['Um percurso pelas literaturas de língua inglesa','Editora Diálogos','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/725118/2/Um%20percurso%20pelas%20literaturas%20de%20l%c3%adngua%20inglesa.pdf'] });
Object.assign(SUP.pdfs, { prle: [256,'aqui','livro público: reprodução autorizada com a fonte'], amin: [88,'fora','documento público do Estado'], am69: [224,'fora','documento público do Estado'], liting: [460,'aqui','Creative Commons BY-NC-SA 4.0'] });
assunto('in1', 'ce', 'Fonética, fonologia e ortografia', 'prle', 'n_roa n_cel', `
# Sound and spelling do not match
O inglês tem 26 letras e cerca de 44 fonemas, na variedade britânica padrão. A mesma grafia tem sons diferentes: though, through, tough, cough.
# Vowels
- Longas e curtas mudam o sentido: sheep /iː/ e ship /ɪ/; pool e pull.
- SCHWA /ə/: a vogal mais frequente, só em sílaba fraca. About, teacher.
# Consonants que não temos
- /θ/ em think e /ð/ em this: língua entre os dentes.
- H aspirado: house. H mudo: HOUR, HONEST, HONOR, HEIR.
MINIMAL PAIR: duas palavras que mudam por um só som. Think e sink.
# Final -s (plural, terceira pessoa, posse)
- /s/ depois de som surdo: cats, books.
- /z/ depois de som sonoro: dogs, plays.
- /ɪz/ depois de s, z, sh, ch, j: watches, buses.
# Final -ed
- /t/ depois de surdo: worked, stopped.
- /d/ depois de sonoro: played, lived.
- /ɪd/ só depois de T e D: wanted, needed.
# Stress
- Muda a classe: REcord (substantivo), reCORD (verbo).
- O inglês tem ritmo por tônicas: as palavras de conteúdo são fortes, e as gramaticais, fracas.
# Spelling
- study, studies; play, plays. Stop, stopping. Make, making.
- British: colour, centre. American: color, center.
# Inteligibilidade
O objetivo é ser ENTENDIDO, e não apagar o sotaque.
> “Worked” tem UMA sílaba. Dizer “work-ed” é o erro típico do brasileiro.`, [
  ['The “-ed” ending is pronounced as an extra syllable /ɪd/ in:', ['wanted', 'worked', 'played', 'watched', 'lived'], 'Só depois de /t/ ou /d/ há sílaba a mais. Worked e watched terminam em /t/; played e lived, em /d/.'],
  ['Which pair of words is a minimal pair?', ['ship and sheep', 'house and houses', 'think and thinking', 'big and large', 'though and through'], 'Os dois se diferenciam por um só fonema, a vogal. Serve para treinar a percepção do contraste entre curta e longa.'],
  ['In which word is the initial “h” silent?', ['honest', 'house', 'happy', 'hotel', 'history'], 'Hour, honest, honor e heir têm h mudo. Por isso se diz “an honest person” e “a house”.'],
  ['The final “-s” is pronounced /z/ in:', ['dogs', 'cats', 'books', 'maps', 'watches'], 'Depois de som sonoro, /z/. Cats, books e maps têm /s/; watches tem /ɪz/.'],
  ['From an intelligibility perspective, when teaching pronunciation the teacher should:', ['focus on the sounds that affect understanding.', 'aim at a perfect British accent for all students.', 'correct every sound as soon as it is produced.', 'avoid pronunciation until students master grammar.', 'use phonetic symbols only, with no listening practice at all.'], 'A meta é a comunicação. O sotaque faz parte da identidade, e a BNCC trata o inglês como língua franca.'],
]);
assunto('in2', 'ce', 'Verb tenses and aspects', 'prle', 'n_mur n_cel', `
# Present
- SIMPLE: rotina e fatos. She works. Terceira pessoa com -s. Auxiliar do/does.
- CONTINUOUS: agora ou temporário. She is working. STATIVE VERBS em geral não vão ao contínuo: know, like, want, believe.
# Past
- SIMPLE: terminou, com tempo definido. I saw him yesterday.
- CONTINUOUS: estava em andamento. I was sleeping when you called.
# Present perfect: have/has + particípio
Liga o passado ao presente.
- Experiência, sem dizer quando: I have been to Manaus.
- Ainda vale: She has lived here SINCE 2010 / FOR ten years.
- Recente: just, already, yet.
Com yesterday, last week, ago: NUNCA present perfect; use o simple past.
- PERFECT CONTINUOUS: ênfase na duração. It has been raining all day.
# Past perfect: had + particípio
O passado do passado. The boat HAD LEFT when we arrived.
# Future
- WILL: decisão na hora, previsão, promessa.
- GOING TO: plano já feito, ou evidência. Look at those clouds! It is going to rain.
- Present continuous: compromisso marcado. I am meeting her at six.
- Depois de when, if, as soon as: PRESENTE. When he ARRIVES, I will call you.
# Used to
- USED TO + verbo: hábito antigo. I used to fish here.
- BE USED TO + -ing: estar acostumado. I am used to waking up early.
> “I live here since 2010” está errado. Since e for pedem o present perfect.`, [
  ['Choose the correct sentence.', ['She has worked here since 2015.', 'She works here since 2015.', 'She is working here since 2015.', 'She has worked here since ten years ago and last week.', 'She worked here since 2015.'], 'Ação que começou no passado e continua: present perfect com since (ponto de início) ou for (duração).'],
  ['“When we got to the port, the boat ___.” The boat departed before our arrival. Complete:', ['had already left', 'has already left', 'already leaves', 'was already leaving tomorrow', 'will have left'], 'Duas ações no passado: a mais antiga vai ao past perfect.'],
  ['“Look at those black clouds! It ___ rain.” The best option is:', ['is going to', 'will to', 'goes to', 'has', 'is used to'], 'Previsão com evidência visível pede going to. Will não leva to depois.'],
  ['In “I am used to taking the boat to school”, the speaker means that taking the boat is:', ['something familiar.', 'a past habit that has ended.', 'a plan for the future.', 'an obligation imposed by the school.', 'something the speaker never does.'], 'Be used to + -ing: estar acostumado. O hábito encerrado seria “I used to take”.'],
  ['“I ___ my homework yesterday.” Choose the correct form.', ['did', 'have done', 'had do', 'have did', 'was do'], 'Yesterday marca tempo terminado e pede simple past. O present perfect não combina com tempo definido.'],
]);
assunto('in3', 'ce', 'Modals, passive voice, conditionals and reported speech', 'prle', 'n_mur n_cel', `
# Modals
Seguidos de verbo SEM to, sem -s.
- Habilidade: can, could, be able to.
- Permissão: can, may. 
- Conselho: SHOULD, ought to.
- Obrigação: MUST, have to.
- MUSTN'T: proibido. DON'T HAVE TO: não precisa. Não são iguais!
- Dedução: MUST be (quase certeza), MIGHT/MAY be (talvez), CAN'T be (impossível).
- Passado: should HAVE gone: devia ter ido, e não foi.
# Passive voice
Be (no tempo do verbo) + PARTICÍPIO.
- They build boats → Boats ARE BUILT.
- They built → WERE built. They have built → HAVE BEEN built.
Usa-se quando o agente não importa ou não é conhecido.
# Conditionals
- ZERO: if + presente, presente. Fato. If you heat ice, it melts.
- FIRST: if + presente, WILL. Possível. If it rains, we will stay.
- SECOND: if + passado, WOULD. Imaginário. If I WERE you, I would study.
- THIRD: if + HAD + particípio, WOULD HAVE + particípio. Passado que não mudou.
Unless = if not.
# Reported speech
O tempo recua um passo:
- “I am tired” → He said he WAS tired.
- “I will go” → She said she WOULD go.
- now → then; today → that day; here → there; tomorrow → the next day.
- Pergunta: vira ordem de frase AFIRMATIVA. He asked where I LIVED.
- Ordem: told me TO wait.
SAY something; TELL somebody.
> “He asked me where did I live” está errado: na pergunta indireta, não há auxiliar.`, [
  ['“You mustn’t feed the animals” means that feeding the animals is:', ['forbidden.', 'not necessary.', 'recommended.', 'possible.', 'optional but polite.'], 'Mustn’t é proibição. “Não é necessário” seria don’t have to.'],
  ['The passive form of “Researchers have discovered a new species” is:', ['A new species has been discovered.', 'A new species was discovered by them have.', 'A new species is discovered.', 'A new species had been discovering.', 'A new species has discovered.'], 'Present perfect passivo: has been + particípio. O tempo verbal da ativa se mantém.'],
  ['“If I ___ more time, I would learn Tukano.” Complete:', ['had', 'have', 'would have', 'will have', 'have had'], 'É a segunda condicional, situação imaginária no presente: if + passado, would + verbo.'],
  ['“Where do you live?”, she asked me. In reported speech:', ['She asked me where I lived.', 'She asked me where did I live.', 'She asked me where do I live.', 'She said me where I lived.', 'She told where I lived me.'], 'A pergunta indireta tem ordem de afirmativa, e o verbo recua para o passado.'],
  ['“The lights are off. They ___ be at home.” The speaker is almost sure nobody is there. Complete:', ['can’t', 'must', 'should', 'mustn’t', 'don’t have to'], 'Para dedução negativa, usa-se can’t. Mustn’t indica proibição, e não conclusão.'],
]);
assunto('in4', 'ce', 'Nouns, pronouns, articles, prepositions and word order', 'prle', 'n_mur n_cel', `
# Countable and uncountable
- Sem plural: INFORMATION, ADVICE, furniture, luggage, news (verbo no singular), homework.
- MANY e FEW: contáveis. MUCH e LITTLE: incontáveis.
- A FEW, a little: alguns, o suficiente. FEW, little: quase nada.
- Irregulares: child, children; foot, feet; person, people.
# Articles
- A/AN: pelo SOM. An hour, a university.
- THE: específico. Sem artigo em ideia geral: Life is good. Com rios: the Amazon.
# Possessive
- 's para pessoas: Ana's book. Plural em -s: the students' books.
- my book, e o book is MINE.
# Comparatives
- Curto: bigger THAN, the biggest. Longo: more beautiful than, the most beautiful.
- good, better, best; bad, worse, worst. As... as.
# Relative pronouns
- WHO: pessoas. WHICH: coisas. THAT: ambos, sem vírgula antes. WHOSE: posse. WHERE: lugar.
- Pode sumir quando é OBJETO: the book (that) I bought.
# Prepositions
- AT: hora, ponto. At six, at night. ON: dia, data, superfície. On Monday. IN: mês, ano, cidade, parte do dia.
- depend ON, good AT, interested IN, listen TO, married TO.
# Order
- Adjetivo ANTES do substantivo, sem plural: two red boats.
- Opinião, tamanho, idade, forma, cor, origem, material.
- Advérbio de frequência: antes do verbo principal, depois do BE.
# Gerund and infinitive
ENJOY, avoid, finish + -ing. WANT, decide, hope + to. STOP smoking (parar) e stop TO smoke (parar para).
> “Informations” e “advices” não existem. Aparecem em quase toda prova.`, [
  ['Which sentence is correct?', ['I need some advice about the exam.', 'I need an advice about the exam.', 'I need some advices about the exam.', 'I need many advice about the exam.', 'I need a few advice about the exam.'], 'Advice é incontável: sem a/an, sem plural. Para contar, “a piece of advice”.'],
  ['“She has ___ friends in Tabatinga, so she never feels lonely.” Complete:', ['a few', 'few', 'little', 'a little', 'much'], 'A few é positivo: alguns. Few daria a ideia de quase nenhum, o que contradiz a frase.'],
  ['“The teacher ___ classes I like most is from Parintins.” Complete:', ['whose', 'who', 'which', 'whom', 'that'], 'Whose indica posse: as aulas da professora. Depois dele vem o substantivo.'],
  ['“He stopped to drink water” means that he:', ['interrupted something in order to drink water.', 'no longer drinks water.', 'forgot to drink water.', 'avoided water for some time.', 'was drinking water when he stopped talking about it.'], 'Stop to do: parar para fazer. Stop doing: deixar de fazer.'],
  ['Choose the option that completes: “The festival is ___ June, ___ Friday, ___ eight o’clock.”', ['in, on, at', 'on, in, at', 'at, on, in', 'in, at, on', 'on, at, in'], 'Mês com in, dia com on, hora com at: do maior para o mais exato.'],
]);
assunto('in5', 'ce', 'Morphology, vocabulary, phrasal verbs and false friends', 'prle', 'n_lew n_cel n_mur', `
# Word formation
- PREFIX: muda o sentido. UNhappy, DISagree, IMpossible, REwrite, MISunderstand, OVERwork.
- SUFFIX: muda a classe.
 - Substantivo: -ness (happiness), -ment, -tion, -ship, -er.
 - Adjetivo: -ful (com), -LESS (sem), -able, -ous.
 - Advérbio: -ly. Mas FRIENDLY e lovely são adjetivos; fast e hard não mudam.
 - HARDLY = quase não. Não é advérbio de hard.
- COMPOUND: toothbrush, fishing boat. O último termo é o núcleo: a racing car é um carro; car racing é uma corrida.
- CONVERSION: to google, to text. BLENDING: brunch. CLIPPING: lab.
# False friends
- actually: na verdade. currently: atualmente.
- pretend: fingir. intend: pretender.
- parents: pais. relatives: parentes.
- library: biblioteca. bookstore: livraria.
- college: faculdade. push: empurre. pull: puxe.
- eventually: por fim. assist: ajudar. ATTEND: assistir a.
- exquisite: requintado. fabric: tecido. novel: romance. lecture: palestra.
# Phrasal verbs
- look FOR: procurar. look AFTER: cuidar. look FORWARD TO + -ing: esperar com ansiedade.
- give UP: desistir. put OFF: adiar. turn DOWN: recusar, abaixar. find OUT: descobrir. run OUT OF: ficar sem.
# Collocations
Palavras que andam juntas: MAKE a mistake, DO homework, take a picture, heavy rain.
# Connectors
- Contraste: however, although, despite + substantivo ou -ing.
- Causa: because, due to. Consequência: therefore, so. Adição: moreover.
> “Despite” não leva “of”. “In spite of”, sim.`, [
  ['In “He pretends to understand the lesson”, the verb means that he:', ['acts as if he understood.', 'plans to understand it soon.', 'really understands it.', 'is trying hard to understand it.', 'asks the teacher to explain it.'], 'Pretend é fingir. Pretender, em inglês, é intend.'],
  ['“___ the heavy rain, the boats left on time.” Complete:', ['Despite', 'Although', 'In spite', 'However', 'Despite of'], 'Despite vem antes de substantivo. Although pediria oração com verbo; in spite precisa de of.'],
  ['The suffix in “homeless” and “useless” expresses:', ['lack of something.', 'abundance of something.', 'a person who does something.', 'a small size.', 'repetition of an action.'], '-less é “sem”. O contrário, em muitos casos, é -ful: useful.'],
  ['“We have run out of chalk” means that:', ['there is no chalk left.', 'somebody took the chalk outside.', 'we bought more chalk than necessary.', 'the chalk fell on the floor.', 'we are looking for cheaper chalk.'], 'Run out of: acabar, ficar sem. O sentido não se tira palavra por palavra.'],
  ['“She worked hard” and “She hardly worked” mean, respectively, that she:', ['worked a lot and worked almost nothing.', 'worked almost nothing and worked a lot.', 'worked a lot in both cases.', 'did difficult work and did easy work, both with much effort.', 'worked quickly and worked slowly.'], 'Hard é adjetivo e advérbio. Hardly é outro advérbio: quase não.'],
]);
assunto('in6', 'ce', 'Reading: strategies and text genres', 'prle liting', 'n_har n_bro n_roj', `
# Modelos de leitura
- BOTTOM-UP: da letra ao sentido. Decodificar.
- TOP-DOWN: do conhecimento do leitor ao texto. Prever.
- INTERATIVO: os dois ao mesmo tempo. É o mais aceito.
# Strategies
- SKIMMING: leitura rápida, ideia GERAL.
- SCANNING: procurar informação ESPECÍFICA. Horário, preço, nome.
- Predicting: título, imagem, gênero.
- INFERRING: descobrir o sentido pelo contexto.
- Cognatos e palavras repetidas.
Não é preciso traduzir tudo.
# Schema
O conhecimento de mundo. Ativá-lo ANTES da leitura: PRE-READING. Depois, WHILE-READING e POST-READING (usar o que leu).
# Genres
Notícia (headline), anúncio, letra de música, receita, e-mail, tirinha, biografia, infográfico, post.
Headlines: presente para fato passado, sem artigos. “Flood hits city.”
# Na prova
- main idea, main purpose.
- according to the text: está escrito.
- it can be inferred: está implícito, mas apoiado no texto.
- the word “it” in line 5 refers to: referência.
- closest in meaning: sinônimo no contexto.
# Exemplo
Read: “Although river levels are falling, communities along the Solimões still depend on boats to get drinking water.”
Although marca contraste: o nível desce, MAS a dependência continua.
> Alternativa verdadeira no mundo, mas ausente do texto, está errada em “according to the text”.`, [
  ['A student looks quickly at a boat timetable to find the departure time to Parintins. This strategy is called:', ['scanning.', 'skimming.', 'inferring.', 'extensive reading.', 'translating.'], 'Ele busca uma informação específica. Skimming serve para a ideia geral.'],
  ['“The flood forced many families to leave. Some of them have not returned yet.” What can be inferred?', ['Some families are still living elsewhere.', 'All the families have gone back home.', 'The families left because they wanted to travel abroad.', 'The flood destroyed every house in the city.', 'The families will never return.'], '“Yet” indica que o retorno ainda não aconteceu para alguns. “Never” e “every” exageram o que o texto permite.', ],
  ['“Manioc is the base of many Amazonian dishes. It is rich in carbohydrates and can be stored as flour.” The pronoun “It” refers to:', ['manioc', 'flour', 'the base', 'the Amazon', 'carbohydrates'], 'O pronome retoma o tema da frase anterior, a mandioca, que é rica em carboidratos e vira farinha.'],
  ['Before reading a text about climate change, the teacher asks what students already know and shows two pictures. The goal is to:', ['activate prior knowledge.', 'test grammar.', 'correct pronunciation.', 'translate the text in advance, word by word.', 'assess reading speed.'], 'É a etapa de pré-leitura: ativa os esquemas do leitor e cria expectativas.'],
  ['The headline “Amazon river hits record low” uses the present tense to:', ['report a recent event with more impact.', 'describe a routine that happens every day.', 'announce a plan for the future.', 'give an order to the reader.', 'express doubt about the information given in the article.'], 'É convenção das manchetes em inglês: presente para fatos passados e omissão de artigos.'],
]);
assunto('in7', 'ce', 'Teaching methods and approaches', 'amin prle', 'n_lar n_bro n_har n_lew', `
# Dos métodos mais antigos aos atuais
- GRAMMAR-TRANSLATION: tradução, regras, leitura de clássicos. Pouca fala.
- DIRECT METHOD: só a língua-alvo, sem tradução, gramática indutiva.
- AUDIO-LINGUAL: repetição, DRILLS, hábito. Base BEHAVIORISTA (Skinner). Erro é mau hábito.
- Silent Way: o professor fala pouco. SUGGESTOPEDIA: ambiente relaxado, música. TPR (Asher): respostas com o CORPO.
- COMMUNICATIVE APPROACH: usar a língua para se comunicar.
- Task-Based: a aula gira em torno de uma TAREFA real.
- CLIL: conteúdo de outra matéria em inglês.
- PÓS-MÉTODO (Kumaravadivelu): não há método perfeito; o professor decide conforme o contexto.
# Communicative approach
COMPETÊNCIA COMUNICATIVA (Hymes). Canale e Swain: gramatical, SOCIOLINGUÍSTICA (adequação), DISCURSIVA e ESTRATÉGICA (contornar falhas).
Atividade comunicativa tem INFORMATION GAP: um sabe o que o outro não sabe.
Fluência e precisão contam. Gramática não é proibida.
# Lexical approach (Lewis)
“Language consists of grammaticalised lexis, not lexicalised grammar.” O centro são os CHUNKS, blocos prontos: by the way, I see what you mean.
# Abordagem reflexiva
O professor pesquisa a própria prática: antes, durante e depois da aula (Schön).
# Krashen
AQUISIÇÃO (inconsciente) e aprendizagem (consciente). INPUT i+1: um pouco acima do nível. FILTRO AFETIVO: ansiedade atrapalha.
> Repetir diálogo decorado não é comunicativo, mesmo em dupla.`, [
  ['Students repeat “I like fish / I like meat / I like fruit” after the teacher, many times, to form correct habits. This is typical of the:', ['audio-lingual method.', 'communicative approach.', 'lexical approach.', 'grammar-translation method.', 'task-based approach.'], 'Os drills se apoiam no behaviorismo. Na abordagem comunicativa, haveria propósito e escolha do que dizer.'],
  ['In pairs, student A has a map with no street names and student B has the names. They talk to complete it. The activity is communicative because there is:', ['an information gap.', 'a grammar drill.', 'a written translation.', 'a memorized dialogue.', 'an individual test of vocabulary and spelling.'], 'Cada um tem o que falta ao outro. A conversa é necessária para cumprir a tarefa.'],
  ['For Michael Lewis, language teaching should give priority to:', ['lexical chunks and collocations.', 'rules of formal grammar.', 'translation of literary texts.', 'isolated words in alphabetical lists, to be memorized at home.', 'silent reading of dictionaries.'], 'O léxico vem em blocos. A gramática aparece a partir do uso, e não como ponto de partida.'],
  ['A learner does not know the word “hammer” and says “the thing you use to hit nails”. This shows:', ['strategic competence.', 'grammatical competence.', 'lack of competence.', 'phonological error.', 'sociolinguistic failure.'], 'A paráfrase mantém a comunicação. Canale e Swain valorizam essa capacidade de contornar lacunas.'],
  ['According to Krashen, a high affective filter means that the learner:', ['is anxious and absorbs less input.', 'is relaxed and learns faster.', 'understands everything said in class.', 'receives input far below the ideal level.', 'prefers to work alone, in silence, with books.'], 'Medo e vergonha bloqueiam a aquisição. Um ambiente acolhedor baixa o filtro.'],
]);
assunto('in8', 'ce', 'Letramentos, multiletramentos e tecnologias no ensino de inglês', 'amin fastec', 'n_roj n_lei n_par pned', `
# Letramento em língua estrangeira
Não é só decodificar. É participar de práticas sociais com a língua: ler uma embalagem, entender uma música, escrever um comentário.
- LEITURA como letramento: quem escreveu? para quem? com que interesse? que vozes faltam?
- ORALIDADE como letramento: entrevista, podcast, debate. Não é repetir diálogo.
- ESCRITA como letramento: escrever para leitores reais, com rascunho e revisão.
# Letramento CRÍTICO
Questionar o texto. Uma propaganda em inglês vende também um modo de vida.
# Multiletramentos
Nova London Group: diversidade de culturas e de linguagens. Pedagogia em quatro movimentos:
- prática situada
- instrução aberta
- enquadramento crítico
- prática transformada
# Tecnologias
- Legenda de vídeo, memes, podcast, jogos, tradutor automático, dicionário com áudio.
- SAMR: a tecnologia pode só substituir ou pode transformar a tarefa. Trocar o caderno pelo slide não muda a aprendizagem.
- TRADUTOR e inteligência artificial: comparar versões e discutir erros ensina mais do que proibir.
- Sem internet: áudio baixado, revista, rótulo, canção.
Pela Lei nº 15.100/2025, o celular é restrito na escola, e o uso PEDAGÓGICO orientado é permitido.
# Conhecimento de mundo
O aluno sabe muito inglês sem notar: shopping, game, delivery, online. É ponto de partida.
> Multiletramento não é sinônimo de usar computador. Cartaz e grafismo também são multimodais.`, [
  ['Em uma aula de letramento crítico, ao ler um anúncio de celular em inglês, a pergunta mais adequada é:', ['“Who is this ad for, and who is left out?”', '“How many adjectives are there in the ad?”', '“Can you translate all the words into Portuguese?”', '“What is the past of the verb in line 2?”', '“Can you read the ad aloud three times without any mistakes?”'], 'O letramento crítico examina interesses, público e ausências. As outras perguntas ficam na forma.'],
  ['Alunos gravam um podcast em inglês sobre lendas da região, para uma escola de outro país. A proposta trabalha a oralidade como letramento porque:', ['há interlocutores e propósito reais.', 'os alunos repetem frases do livro.', 'a avaliação considera só o sotaque.', 'o texto é lido em voz alta, sem preparação nem ouvintes.', 'o inglês substitui a cultura local.'], 'A fala circula e tem função social. A cultura local entra como conteúdo, e não é apagada.'],
  ['Trocar o texto do livro pelo mesmo texto projetado em slide, com as mesmas perguntas, representa:', ['simples substituição de suporte.', 'transformação da prática de ensino.', 'multiletramento crítico.', 'gamificação da leitura.', 'redesenho da tarefa com autoria dos alunos.'], 'A tecnologia só acrescenta quando abre novas formas de agir, criar e interagir.'],
  ['A turma compara a tradução automática de uma canção com a versão feita pelos grupos. O principal ganho é:', ['perceber que sentido e cultura não se traduzem palavra por palavra.', 'provar que o tradutor nunca erra.', 'dispensar o estudo de inglês nos anos seguintes e confiar sempre no resultado do aplicativo.', 'decorar a letra em português.', 'evitar o contato com a língua original.'], 'Expressões, humor e rima exigem escolha. A ferramenta vira objeto de análise.'],
  ['Para iniciar o inglês com alunos que dizem “não sei nada”, uma boa estratégia é:', ['levantar palavras em inglês que eles já veem no dia a dia.', 'aplicar uma prova com todos os tempos verbais.', 'falar só inglês, sem nenhum apoio visual.', 'pedir que copiem o alfabeto fonético completo no caderno.', 'adiar as aulas até que dominem o português.'], 'Delivery, game, feedback e mouse mostram que eles já têm um repertório. Isso valoriza o conhecimento prévio.'],
]);
assunto('in9', 'ce', 'Inglês como língua franca, interculturalidade e BNCC', 'amin am69 liting bncc rcp418', 'n_jen n_lei bnccd bncc18 rcam l149', `
# Inglês como língua franca
Hoje, há mais falantes não nativos do que nativos. O inglês é usado entre pessoas de línguas diferentes. Consequências:
- O falante nativo NÃO é o único modelo.
- Interessam a INTELIGIBILIDADE e a negociação.
- Sotaques diferentes são legítimos.
Kachru: círculo interno (EUA, Inglaterra), externo (Índia, Nigéria) e em expansão (Brasil, China).
# BNCC: três implicações
- Foco na função social e política do inglês.
- Multiletramentos.
- Abordagens de ensino abertas à diversidade de usos.
# Cinco eixos no Ensino Fundamental, anos finais
- ORALIDADE
- LEITURA
- ESCRITA
- CONHECIMENTOS LINGUÍSTICOS: a serviço do uso
- DIMENSÃO INTERCULTURAL
Obrigatório a partir do 6º ano (LDB, art. 26, § 5º).
# Ensino Médio
Faz parte da área de Linguagens e suas Tecnologias. A Lei nº 14.945/2024 mantém o INGLÊS obrigatório; outras línguas podem ser ofertadas, de preferência o espanhol.
# Interculturalidade
Não é só festa de Halloween nem ponto turístico. É comparar modos de viver sem colocar um acima do outro, e falar também da PRÓPRIA cultura em inglês.
# Interdisciplinaridade
Inglês com Geografia: mapas e clima. Com Ciências: rótulos.
# Amazonas
Muitos alunos já são bilíngues em língua indígena: isso é riqueza, e não obstáculo.
> Na BNCC, a gramática não some: ela deixa de ser o centro.`, [
  ['Ao adotar o inglês como língua franca, a BNCC propõe que o ensino:', ['acolha usos diversos, sem tomar o nativo como único padrão.', 'adote somente a variedade britânica, por ser a original.', 'elimine o estudo da gramática e do vocabulário.', 'prepare os alunos apenas para viagens de turismo.', 'substitua o inglês por outras línguas.'], 'O critério passa a ser a comunicação entre pessoas de origens diferentes.'],
  ['São eixos de Língua Inglesa na BNCC do Ensino Fundamental:', ['oralidade, leitura, escrita, conhecimentos linguísticos e dimensão intercultural.', 'gramática, tradução, literatura, fonética e conversação, na ordem em que aparecem no livro didático adotado.', 'fala, escuta, cópia, ditado e prova.', 'números, álgebra, geometria, medidas e estatística.', 'identidade, trabalho, natureza, cultura e cidadania.'], 'A dimensão intercultural é própria de Inglês. Os conhecimentos linguísticos servem às práticas de uso.'],
  ['Um aluno da etnia Tikuna, que fala português e tikuna, começa a estudar inglês. O professor deve considerar que ele:', ['já tem experiência com mais de uma língua, o que é um recurso.', 'vai se confundir e deve parar de usar o tikuna.', 'só aprenderá inglês depois de perder o sotaque.', 'deve ser dispensado da disciplina.', 'precisa aprender antes todas as regras do português formal.'], 'O repertório plurilíngue favorece novas aprendizagens. Proibir a língua materna fere direitos.'],
  ['É exemplo de trabalho intercultural:', ['criar, em inglês, um guia sobre a cultura local e compará-la com a de outros países.', 'decorar os nomes dos presidentes dos Estados Unidos.', 'celebrar só datas estrangeiras, sem discussão.', 'mostrar que os países ricos têm costumes melhores.', 'evitar falar das diferenças entre os povos, para não gerar conflito.'], 'Há diálogo nos dois sentidos. O aluno fala de si e conhece o outro, sem hierarquia.'],
  ['Na legislação atual do Ensino Médio, a língua inglesa:', ['é obrigatória, e outras línguas podem ser ofertadas.', 'é optativa, e o espanhol é obrigatório.', 'foi retirada do currículo em 2024.', 'só existe nos itinerários técnicos.', 'é obrigatória apenas nas escolas da capital.'], 'A Lei nº 14.945/2024 manteve o inglês e prevê a oferta de outras línguas, de preferência o espanhol.'],
]);
assunto('in10', 'ce', 'Planejamento, interação em sala e avaliação em inglês', 'amin planav', 'n_har n_bro n_par', `
# Planejar
Objetivo claro, o que o aluno vai FAZER com a língua, e não só o tempo verbal. “Pedir informação no porto”, e não “ensinar o presente”.
- PPP: presentation, practice, production.
- Warm-up, atividade, fechamento.
# Quatro habilidades
- RECEPTIVAS: listening, reading. PRODUTIVAS: speaking, writing.
Na vida, aparecem juntas.
# Interação
- STT e TTT: tempo de fala do aluno e do professor. Aumente o primeiro.
- Pares e grupos. SCAFFOLDING: apoio que vai sendo retirado (Bruner, com base em Vygotsky).
- Turma heterogênea: mesma tarefa, com graus diferentes.
- Uso do português: pode ajudar em instruções complexas. Não é proibido, mas não deve tomar a aula.
# Erro
- MISTAKE: deslize, o aluno sabe a regra. ERROR: ainda não aprendeu.
- INTERLÍNGUA (Selinker): sistema próprio do aprendiz, a caminho da língua-alvo.
- RECAST: devolver a frase certa, sem parar a conversa. “He go” – “Oh, he goes there every day?”
- Em atividade de FLUÊNCIA, anote e corrija depois. Em atividade de precisão, corrija na hora.
# Avaliação
- Diagnóstica, FORMATIVA, somativa.
- VALIDADE: mede o que diz medir. Prova escrita não avalia fala. Confiabilidade: resultado estável.
- Portfólio, autoavaliação, rubrica, apresentação.
- WASHBACK: efeito da prova sobre o ensino.
> Avaliar fala com prova de completar lacunas não tem validade.`, [
  ['Student: “Yesterday I go to the market.” Teacher: “Oh, you went to the market! What did you buy?” The technique used by the teacher is:', ['recast.', 'drilling.', 'translation.', 'direct punishment.', 'explicit grammar explanation with rules.'], 'O professor devolve a forma correta e mantém a conversa. O foco no sentido continua.'],
  ['Uma prova só de gramática escrita foi usada para dar nota de oralidade. O problema principal é de:', ['validade.', 'tempo.', 'washback positivo.', 'scaffolding.', 'excesso de confiabilidade.'], 'O instrumento não mede o que pretende medir. Para avaliar a fala, o aluno precisa falar.'],
  ['Durante um debate, cujo objetivo é a fluência, o professor percebe vários erros. O mais indicado é:', ['anotar os erros e comentá-los depois, sem expor ninguém.', 'interromper cada aluno a cada erro.', 'encerrar o debate e aplicar exercícios.', 'proibir a participação de quem errar mais de uma vez.', 'ignorar os erros para sempre.'], 'A interrupção constante aumenta a ansiedade e mata a conversa. A correção vem depois, com a turma.'],
  ['“Interlanguage” is best defined as:', ['the learner’s own system, in progress toward the target language.', 'a mixture of two languages that must be punished.', 'an international language, such as Esperanto.', 'the language used by interpreters.', 'the official language of a multilingual country, defined by law.'], 'O conceito é de Selinker. O erro mostra hipóteses do aprendiz e ajuda a planejar.'],
  ['O objetivo de aula mais coerente com a abordagem comunicativa é:', ['“Ask for and give directions in the neighborhood.”', '“Study the present simple.”', '“Copy the list of prepositions.”', '“Memorize the dialogue on page 12 and repeat it.”', '“Finish unit 3 of the book.”'], 'Ele diz o que o aluno fará com a língua. As preposições e o presente entram a serviço dessa ação.'],
]);
PROVA.din = { ap: 'prle amin am69 liting bncc fastec', mais: 'pg3' };
