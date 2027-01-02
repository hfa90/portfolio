// Conhecimentos específicos do Professor de Língua Espanhola (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
Object.assign(OBRAS, { v_kle: ['Kleiman, Angela. Oficina de leitura: teoria e prática', ''], v_rae: ['Real Academia Española. Nueva gramática de la lengua española', ''], v_mat: ['Matte Bon, Francisco. Gramática comunicativa del español', ''], v_gom: ['Gómez Torrego, Leonardo. Gramática didáctica del español', ''], v_fan: ['Fanjul, Adrián (org.). Gramática y práctica de español para brasileños', ''], v_hua: ['Hualde, José Ignacio. Los sonidos del español', ''], v_bar: ['Barros e Costa (coord.). Espanhol: ensino médio', 'colesp'], v_gar: ['Santos Gargallo, Isabel. Lingüística aplicada a la enseñanza del español', ''], v_mto: ['Matos e Paraquett (org.). Interculturalidade e identidades', ''], v_cas: ['Cassany, Daniel. Tras las líneas', ''], v_sol: ['Solé, Isabel. Estratégias de leitura', ''], v_roj: ['Rojo, Roxane. Letramentos múltiplos, escola e inclusão social', ''], v_hof: ['Hoffmann, Jussara. Avaliação mediadora', ''] });
Object.assign(SUP.materiais, { prle: ['Espanhol e Inglês: livro didático público','Secretaria da Educação do Paraná','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/PR/Cadernos%20SEED-PR/Apostila%20SEED%20L%c3%83%c2%adngua%20Estrangeira%20-%20Espanhol%20-%20Ingl%c3%83%c2%aas.pdf'], ames: ['Proposta curricular do Amazonas: Língua Espanhola','Seduc/AM, Ensino Médio','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_de_Espanhol_para_o_Ensino_Medio.pdf'], espbas: ['Espanhol Básico','Instituto Federal do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/429624/2/Espanhol%20B%c3%a1sico-%20livro.pdf'] });
Object.assign(SUP.pdfs, { prle: [256,'aqui','livro público: reprodução autorizada com a fonte'], ames: [82,'fora','documento público do Estado'], espbas: [125,'aqui','Creative Commons BY 3.0'] });
assunto('es1', 'ce', 'Fonética e fonologia do espanhol e variação', 'espbas prle', 'v_hua v_rae v_mto', `
# Vogais
Cinco: a, e, i, o, u. Não há vogal nasal nem aberta × fechada com valor distintivo. O brasileiro tende a nasalizar e a fechar o “o” final: diga pueblo, com O.
# Consoantes que confundem
- B e V: mesmo som, /b/. VACA e BACA soam igual. Não há o /v/ do português.
- J, e G antes de E, I: /x/, som raspado. JAMÓN, GENTE.
- R simples × RR vibrante: PERO (mas) e PERRO (cachorro). R inicial vibra: ROSA.
- S: sempre surdo, mesmo entre vogais. CASA não tem som de Z.
- CH: “tch”. Ñ: nh. D entre vogais é suave.
- L final é L mesmo: BRASIL, sem “u”.
- H é mudo.
# Variação
- SESEO: C (antes de E, I) e Z com som de S. América, Canárias, parte da Andaluzia. CAZAR = CASAR.
- CECEO: S com som interdental. Parte da Andaluzia.
- DISTINCIÓN: centro e norte da Espanha separam /s/ e /θ/.
- YEÍSMO: LL e Y iguais. Maioria dos falantes. No rio da Prata, som de “sh” ou “j”: REHILAMIENTO, ou SHEÍSMO.
- ASPIRAÇÃO do S final: Caribe, Andaluzia, Chile.
# VOSEO
Uso de VOS no lugar de TÚ: Argentina, Uruguai, Paraguai, parte da América Central. VOS TENÉS, VOS SOS.
# Variedade e respeito
Não existe “espanhol puro” de Madri. Mostre várias vozes. O Amazonas faz fronteira com Colômbia, Peru e Venezuela: ouça esses falares e o PORTUNHOL da tríplice fronteira.
> SESEO é regra na América, e não erro de pronúncia.`, [
  ['En gran parte de Hispanoamérica, “casa” y “caza” se pronuncian igual. Este fenómeno se llama:', ['seseo.', 'ceceo.', 'yeísmo.', 'voseo.', 'rehilamiento.'], 'C antes de E, I e Z soam como S. O yeísmo iguala LL e Y; o voseo é o uso de VOS.'],
  ['El par “pero” / “perro” muestra que, en español:', ['la diferencia entre vibrante simple y múltiple cambia el significado.', 'la letra R nunca vibra.', 'las dos palabras son sinónimas.', 'la doble consonante es solo ortográfica, sin efecto en el sonido.', 'el sonido depende de la región, pero no altera el sentido.'], 'É oposição fonológica: “mas” e “cachorro”. Há variação regional no modo de vibrar, mas a distinção permanece.'],
  ['Um aluno brasileiro lê “casa” com som de Z. A orientação correta é que, em espanhol, o S entre vogais:', ['é sempre surdo.', 'é sonoro, como em português.', 'não se pronuncia.', 'soa como CH.', 'só é surdo na Argentina e no Uruguai, por causa do voseo.'], 'É uma interferência comum do português. O som é o mesmo do S inicial.'],
  ['“Vos tenés razón” es una forma propia:', ['del voseo, usado, por ejemplo, en Argentina.', 'del español medieval, hoy desaparecido.', 'del lenguaje infantil.', 'de los hablantes extranjeros que confunden los pronombres.', 'del norte de España.'], 'É norma culta na região do Prata. Aparece em livros, jornais e na escola.'],
  ['No ensino da pronúncia, a escola deve:', ['apresentar diferentes variedades, sem tratar uma como a única correta.', 'ensinar só a fala de Madri.', 'evitar áudios de países vizinhos.', 'corrigir o seseo.', 'escolher a variedade com menos falantes, por ser mais conservadora.'], 'A diversidade faz parte da língua. Para o Amazonas, ouvir colombianos, peruanos e venezuelanos é especialmente útil.'],
]);
assunto('es2', 'ce', 'Ortografia e acentuação', 'espbas prle', 'v_rae v_gom', `
# Tipos de palavra pela sílaba tônica
- AGUDA: última. Leva acento se termina em VOGAL, N ou S. CAFÉ, CANCIÓN, INGLÉS. Sem acento: PAPEL.
- LLANA ou grave: penúltima. Leva acento se NÃO termina em vogal, N ou S. ÁRBOL, FÁCIL, LÁPIZ. Sem: CASA, JOVEN.
- ESDRÚJULA: antepenúltima. SEMPRE. MÚSICA, MÉDICO.
- SOBRESDRÚJULA: antes disso. SEMPRE. DÍGAMELO.
Só existe um acento: o agudo.
# HIATO
Vogal fechada TÔNICA (í, ú) com aberta: acento sempre. DÍA, PAÍS, BAÚL, GARANTÍA.
# TILDE DIACRÍTICA
Separa palavras iguais:
- ÉL (ele) × EL (o). TÚ (você) × TU (teu). MÍ (mim) × MI (meu). 
- SÍ (sim) × SI (se). SÉ (sei) × SE. TÉ (chá) × TE. DÉ (dê) × DE. MÁS (mais) × MAS (mas).
- Interrogativos: QUÉ, CÓMO, DÓNDE, CUÁNDO, POR QUÉ.
SOLO (somente): a RAE recomenda sem acento e admite quando há ambiguidade.
# Porquês
POR QUÉ: pergunta. PORQUE: resposta. EL PORQUÉ: substantivo. 
# Sinais
¿? e ¡! no começo e no fim. Diérese: PINGÜINO.
# Plural e acento
JOVEN, JÓVENES. CANCIÓN, CANCIONES. LÁPIZ, LÁPICES: Z vira C.
# Y e O
Y vira E antes de som I: PADRE E HIJO. O vira U antes de som O: SIETE U OCHO.
# Advérbio em -MENTE
Mantém o acento do adjetivo: FÁCILMENTE.
> Esdrújula leva acento sempre, sem exceção.`, [
  ['La palabra “árbol” lleva tilde porque es:', ['llana y termina en consonante distinta de N o S.', 'aguda y termina en L.', 'esdrújula.', 'un hiato.', 'llana, y todas las palabras llanas llevan tilde.'], 'JOVEN é llana e termina em N, por isso não tem acento. No plural, JÓVENES vira esdrújula.'],
  ['Marque la frase con la tilde diacrítica correcta:', ['Tú sabes que él no toma té.', 'Tu sabes que él no toma te.', 'Tú sabes que el no toma té.', 'Tú sabes que él no toma te.', 'Tu sabes que el no toma té.'], 'TÚ e ÉL são pronomes, e TÉ é a bebida. Sem acento: TU (teu), EL (o) e TE (pronome).'],
  ['En “padre ___ hijo” y “siete ___ ocho”, las conjunciones correctas son:', ['e, u.', 'y, o.', 'e, o.', 'y, u.', 'i, u.'], 'Evita-se o encontro de sons iguais. Antes de HIE-, fica Y: agua y hielo.'],
  ['“País” y “baúl” llevan tilde porque hay:', ['hiato con vocal cerrada tónica.', 'diptongo.', 'palabra esdrújula.', 'tilde diacrítica.', 'consonante final, que siempre exige acento en las agudas.'], 'A regra do hiato vale mais que as gerais. BAÚL é aguda terminada em L e, mesmo assim, tem acento.'],
  ['Complete: “—¿___ no viniste? —___ estaba enfermo.”', ['Por qué / Porque', 'Porque / Por qué', 'Porqué / Por que', 'Por que / Porqué', 'Porque / Porque'], 'Separado e com acento na pergunta; junto e sem acento na resposta. El porqué é “o motivo”.'],
]);
assunto('es3', 'ce', 'Artigos, substantivos, adjetivos e pronomes', 'espbas prle', 'v_mat v_gom v_fan', `
# ARTIGOS
- EL, LA, LOS, LAS. UN, UNA, UNOS, UNAS.
- LO: NEUTRO. Vai com adjetivo ou advérbio, nunca com substantivo. LO BUENO, LO MEJOR, LO LEJOS.
- CONTRAÇÕES: só AL (a + el) e DEL (de + el). “En el” não se junta.
- EL antes de feminino com A tônico: EL AGUA, EL ALMA, EL HAMBRE. Plural: LAS AGUAS. Adjetivo continua feminino: EL AGUA FRÍA.
# HETEROGENÉRICOS: gênero diferente do português
LA LECHE, LA SAL, LA NARIZ, LA SANGRE, LA COSTUMBRE. EL VIAJE, EL PUENTE, EL DOLOR, EL ÁRBOL, EL EQUIPO. Terminadas em -AJE: masculinas. EL MENSAJE.
# APÓCOPE: perda no fim
BUEN, MAL, PRIMER, TERCER, ALGÚN, NINGÚN antes de masculino singular. GRAN antes de qualquer singular. SANTO: SAN PEDRO, mas SANTO TOMÁS. CUALQUIER. CIEN, MUY, TAN, RECIÉN.
# MUY × MUCHO
- MUY: antes de adjetivo e advérbio. MUY BONITO.
- MUCHO: substantivo e verbo. Exceções: MUCHO MEJOR, MUCHO PEOR, MUCHO MAYOR, MUCHO MENOR, MUCHO MÁS, MUCHO MENOS, MUCHO ANTES, MUCHO DESPUÉS.
# PRONOMES complemento
- Direto: LO, LA, LOS, LAS. Indireto: LE, LES.
- Juntos: LE vira SE. “SE LO DI.” Ordem: indireto + direto.
- Posição: antes do verbo conjugado; DEPOIS, junto, com infinitivo, gerúndio e imperativo afirmativo: DÁMELO, COMPRARLO.
- LEÍSMO: LE por LO para pessoa masculina. Aceito no singular.
# Tratamento
TÚ e VOS: informal. USTED: formal, verbo na 3ª pessoa. VOSOTROS: só na Espanha. Na América, USTEDES para todos.
# GUSTAR
ME GUSTA el pescado. ME GUSTAN los libros. Concorda com a coisa.
> LO não é “o” masculino. “Lo niño” não existe.`, [
  ['Complete: “___ mejor de la fiesta fue ___ música.”', ['Lo / la', 'El / la', 'Lo / lo', 'El / lo', 'La / el'], 'LO + adjetivo ou advérbio forma ideia abstrata: “o melhor”. Música é feminino.'],
  ['“Le di el libro a Ana.” Al sustituir los dos complementos, la frase queda:', ['Se lo di.', 'Le lo di.', 'Lo se di.', 'Se la di.', 'Lo le di.'], 'LE vira SE antes de LO, LA, LOS, LAS. Esse SE não é reflexivo.'],
  ['Señale la frase correcta:', ['A mí me gustan las novelas.', 'Yo gusto las novelas.', 'A mí me gusta las novelas.', 'A mí gustan las novelas.', 'Yo me gusto las novelas.'], 'O verbo concorda com o que agrada: novelas. Quem gosta aparece no pronome ME, reforçado por A MÍ.'],
  ['El grupo formado solo por sustantivos femeninos en español es:', ['leche, sal, nariz.', 'viaje, puente, dolor.', 'árbol, color, equipo.', 'mensaje, paisaje, garaje.', 'agua, árbol, puente.'], 'São heterogenéricos: em português, leite, sal e nariz são masculinos. ÁGUA é feminina, mas usa EL no singular.'],
  ['Marque la opción que completa: “Es un ___ amigo y una ___ persona; estoy ___ contento.”', ['buen / gran / muy', 'bueno / gran / mucho', 'buen / grande / mucho', 'bueno / grande / muy', 'buen / gran / mucho'], 'BUEN antes de masculino singular; GRAN antes de qualquer gênero no singular; MUY antes de adjetivo.'],
]);
assunto('es4', 'ce', 'Verbos: tempos, modos e usos', 'espbas prle', 'v_mat v_rae v_fan', `
# Passado do indicativo
- PRETÉRITO INDEFINIDO: ação terminada, tempo fechado. AYER COMÍ.
- PRETÉRITO PERFECTO: haber + particípio; tempo que ainda inclui o presente. HOY HE COMIDO. Em boa parte da América, usa-se o indefinido.
- IMPERFECTO: hábito, descrição. ANTES VIVÍA aquí.
- PLUSCUAMPERFECTO: anterior a outro passado. YA HABÍA SALIDO.
Não confunda: “he comido” = comi hoje, e não “tenho comido”.
# Irregulares do indefinido
TENER: TUVE. ESTAR: ESTUVE. HACER: HICE, HIZO. DECIR: DIJE, DIJERON. IR e SER: FUI. VENIR: VINE. PODER: PUDE. PONER: PUSE.
# Irregulares do presente
E→IE: PENSAR, PIENSO. O→UE: PODER, PUEDO. E→I: PEDIR, PIDO. NOSOTROS e VOSOTROS não mudam.
# Futuro
IR A + infinitivo: VOY A ESTUDIAR. A preposição A é obrigatória. Futuro também indica DÚVIDA: ¿Qué hora SERÁ?
# SUBJUNTIVO
Desejo, dúvida, emoção, ordem. QUIERO QUE VENGAS. OJALÁ LLUEVA. CUANDO LLEGUES, llámame: CUANDO + futuro = subjuntivo PRESENTE. O português usa “quando chegares”; em espanhol, NÃO se usa o futuro do subjuntivo.
# Condicional
SI TUVIERA dinero, VIAJARÍA. Nunca “si tendría”.
# IMPERATIVO
TÚ: HABLA, COME, ESCRIBE. Irregulares: DI, HAZ, VE, PON, SAL, SÉ, TEN, VEN. NEGATIVO: subjuntivo: NO HABLES.
# SER e ESTAR
ESTAR CASADO, ESTAR MUERTO. Lugar de evento: SER. “La fiesta ES en mi casa.”
# HABER × TENER
HAY: existe, sem plural. HAY DOS LIBROS. “HABÍA muchas personas.” TENER: posse.
# Perífrases
HAY QUE, TENER QUE, ACABAR DE, VOLVER A, SOLER.
> “Cuando llegar” e “si tendría” são os erros que a banca mais oferece ao brasileiro.`, [
  ['Complete: “Cuando ___ a Manaos, te ___.”', ['llegue / llamaré', 'llegaré / llamaré', 'llegar / llamaré', 'llegue / llamaría', 'llego / llamaría'], 'Com ideia de futuro, CUANDO pede presente do subjuntivo. “Quando eu chegar” não se traduz palavra por palavra.'],
  ['Señale la oración condicional correcta:', ['Si tuviera tiempo, leería más.', 'Si tendría tiempo, leería más.', 'Si tuviera tiempo, leyera más.', 'Si tenía tiempo, leyese más.', 'Si tendría tiempo, leyera más.'], 'Hipótese pouco provável: imperfeito do subjuntivo + condicional simples.'],
  ['“Ayer ___ al mercado y ___ pescado.” Las formas correctas son:', ['fui / compré', 'he ido / compraba', 'iba / he comprado', 'fue / compré', 'había ido / compro'], 'AYER marca tempo terminado: indefinido. FUE é da terceira pessoa.'],
  ['El imperativo negativo de “Haz la tarea” (tú) es:', ['No hagas la tarea.', 'No haz la tarea.', 'No haces la tarea.', 'No haga la tarea.', 'No hacer la tarea.'], 'O negativo usa o presente do subjuntivo. “No haga” serve para USTED.'],
  ['En “Había muchas personas en el puerto”, el verbo está en singular porque:', ['haber, con sentido de existir, es impersonal.', 'personas es un sustantivo colectivo.', 'hay un error de concordancia.', 'el sujeto es “el puerto”.', 'el pretérito imperfecto no tiene plural en español.'], 'Como “havia” em português. “Habían muchas personas” aparece na fala, mas a norma não recomenda.'],
]);
assunto('es5', 'ce', 'Sintaxe, conectores e coesão', 'espbas prle', 'v_mat v_rae v_gom', `
# Conectores
- ADIÇÃO: Y, ADEMÁS, ASIMISMO, TAMBIÉN.
- OPOSIÇÃO: PERO, SIN EMBARGO, NO OBSTANTE, EN CAMBIO, MIENTRAS QUE. MAS (sem acento) = pero.
- SINO: corrige negação anterior. NO es rojo, SINO azul. SINO QUE, antes de verbo.
- CONCESSÃO: AUNQUE, A PESAR DE QUE.
- CAUSA: PORQUE, YA QUE, PUESTO QUE, COMO (no início).
- CONSEQUÊNCIA: POR LO TANTO, ASÍ QUE, POR ENDE, LUEGO.
- FINALIDADE: PARA QUE + subjuntivo.
- CONDIÇÃO: SI, SIEMPRE QUE, A MENOS QUE.
- TEMPO: MIENTRAS (enquanto), EN CUANTO, APENAS (assim que), HASTA QUE, LUEGO (depois).
# Falsos conhecidos
MIENTRAS não é “mas”. TODAVÍA = AINDA. LUEGO = depois. APENAS = mal, assim que, só.
# AUNQUE + indicativo ou subjuntivo
AUNQUE LLUEVE, saldré: está chovendo. AUNQUE LLUEVA, saldré: pode chover.
# Regência
- A PERSONAL: complemento direto de pessoa: VEO A MARÍA.
- PENSAR EN, SOÑAR CON, DEPENDER DE, CASARSE CON.
- Meio de transporte: EN. VOY EN BARCO. A pé: A PIE.
- POR (causa, troca, meio) × PARA (finalidade, destino, prazo).
# Estilo INDIRETO
“Estoy cansado” → Dijo que ESTABA cansado. “Vendré mañana” → Dijo que VENDRÍA al día SIGUIENTE. “Ven” → Me pidió que FUERA.
# COESÃO
Referência: ESTE, ESE, AQUEL, LO, DICHO. Elipse. Sinônimos.
# Voz passiva
SER + particípio; mais comum, SE: SE VENDEN casas.
> SINO depois de NÃO. SI NO separado é “se não”.`, [
  ['Complete: “No es profesor, ___ médico.”', ['sino', 'pero', 'si no', 'mientras', 'aunque'], 'Há negação e correção. PERO somaria uma ressalva: “No es profesor, pero enseña bien”.'],
  ['El conector “todavía”, en “Todavía no ha llegado el barco”, equivale en portugués a:', ['ainda.', 'todavia.', 'contudo.', 'toda vez.', 'mesmo assim.'], 'É falso amigo. “Todavia”, em português, é SIN EMBARGO.'],
  ['Pase al estilo indirecto: “Iré mañana”, dijo Luis.', ['Luis dijo que iría al día siguiente.', 'Luis dijo que iré mañana.', 'Luis dijo que va mañana.', 'Luis dijo que fue al día siguiente.', 'Luis dijo que fuera al día anterior.'], 'Futuro vira condicional, e MAÑANA vira AL DÍA SIGUIENTE, com o verbo introdutor no passado.'],
  ['En “Aunque llueva, iremos a la escuela”, el hablante:', ['admite que puede llover, sin asegurarlo.', 'afirma que está lloviendo.', 'niega que vaya a llover.', 'explica la causa de ir a la escuela.', 'pone la lluvia como condición necesaria para salir.'], 'O subjuntivo apresenta a hipótese. Com indicativo, “aunque llueve”, a chuva é um fato.'],
  ['Señale la frase con uso correcto de la preposición:', ['Veo a mi hermana todos los días.', 'Veo mi hermana todos los días.', 'Voy de barco a la escuela.', 'Pienso a mi familia.', 'Sueño en un viaje por el río Amazonas.'], 'O complemento direto de pessoa pede A. Corretos: voy EN barco, pienso EN, sueño CON.'],
]);
assunto('es6', 'ce', 'Vocabulário e falsos amigos', 'espbas prle', 'v_fan v_rae', `
# Heterossemânticos, ou FALSOS AMIGOS
- EXQUISITO: delicioso. RARO: estranho. ESQUISITO em português = RARO.
- EMBARAZADA: grávida. 
- CUELLO: pescoço. CONEJO: coelho.
- VASO: copo. COPA: taça. TAZA: xícara. FLORERO: vaso de flor.
- APELLIDO: sobrenome. APODO: apelido. SOBRENOMBRE: também apelido.
- OFICINA: escritório. TALLER: oficina. ESCRITORIO: escrivaninha.
- LARGO: comprido. ANCHO: largo. 
- ROJO: vermelho. MORADO: roxo.
- PELO: cabelo. PELADO: careca ou sem dinheiro, conforme o país.
- CENA: jantar. ESCENA: cena. 
- BORRACHA: bêbada. GOMA: borracha.
- ACORDARSE: lembrar. DESPERTARSE: acordar.
- TIRAR: jogar, puxar. SACAR: tirar.
- PRONTO: logo. LISTO: pronto (com estar), esperto (com ser).
- CRIANZA: criação. NIÑO: criança. 
- POLVO: pó. PULPO: polvo. 
- SALSA: molho. PEREJIL: salsa.
- TODAVÍA: ainda. LUEGO: depois. MIENTRAS: enquanto.
- BRINCAR: saltar. JUGAR: brincar.
- CACHORRO: filhote. PERRO: cachorro.
# HETEROTÔNICOS: sílaba forte diferente
ACADEMIA, ALERGIA, DEMOCRACIA, POLICÍA, TELÉFONO, NIVEL, CEREBRO, HÉROE, LÍMITE, IMBÉCIL, OXÍGENO.
# Variação lexical
AUTOBÚS, COLECTIVO (Argentina), GUAGUA (Caribe), BUS (Colômbia). PATATA e PAPA. ORDENADOR e COMPUTADORA. MAÍZ, CHOCLO, ELOTE.
# Da América indígena
CHOCOLATE, TOMATE, AGUACATE (náuatle); PAPA, CÓNDOR, CANCHA (quéchua); CANOA, HAMACA (arahuaco, taíno).
> Comida “exquisita” é elogio. Não recuse o prato.`, [
  ['Un cartel dice: “Aquí la comida es exquisita”. El sentido es que la comida es:', ['deliciosa.', 'estranha.', 'rara na região.', 'cara.', 'simples, feita com poucos ingredientes.'], 'EXQUISITO é elogio. Para “esquisito”, usa-se RARO ou EXTRAÑO.'],
  ['“Mi hermana está embarazada.” La traducción correcta es:', ['Minha irmã está grávida.', 'Minha irmã está envergonhada.', 'Minha irmã está confusa.', 'Minha irmã está atrasada.', 'Minha irmã está com um problema difícil de resolver.'], 'Envergonhada é AVERGONZADA. É um dos falsos amigos mais conhecidos.'],
  ['Para pedir um copo de água, diz-se:', ['un vaso de agua.', 'una copa de agua.', 'un cuello de agua.', 'una taza de agua.', 'un florero de agua.'], 'COPA é taça, e TAZA, xícara. O vaso de flores é FLORERO ou JARRÓN.'],
  ['En un formulario, “Apellido” pide:', ['o sobrenome.', 'o apelido.', 'o nome da mãe.', 'o primeiro nome.', 'a assinatura.'], 'Apelido é APODO. NOMBRE é o prenome.'],
  ['“Papa”, “choclo” y “cancha” son palabras que llegaron al español desde:', ['el quechua.', 'el árabe.', 'el griego.', 'el francés.', 'el portugués, por el contacto en la frontera amazónica.'], 'São da região andina. Do náuatle vieram TOMATE e CHOCOLATE; do árabe, ALMOHADA e AZÚCAR.'],
]);
assunto('es7', 'ce', 'Leitura e compreensão de textos em espanhol', 'prle didupe', 'v_cas v_sol v_kle v_mto', `
# Ler além das linhas (CASSANY)
- Ler AS LINHAS: sentido literal.
- Ler ENTRE linhas: inferência, ironia, implícito.
- Ler POR TRÁS das linhas: ideologia, intenção, ponto de vista. É a LITERACIDADE CRÍTICA.
# Antes, durante e depois (SOLÉ)
- ANTES: objetivo, previsão, título, imagem, o que já sei.
- DURANTE: conferir hipóteses, perguntar, deduzir pelo contexto.
- DEPOIS: ideia principal, resumo, opinião.
# Português ajuda e engana
Cerca de 90% do vocabulário tem forma parecida. Facilita a leitura rápida e esconde falsos amigos. Leia o conjunto.
# Na prova
1. Leia o enunciado primeiro.
2. Ache o parágrafo.
3. Cuidado com alternativa que copia palavras, mas muda o sentido: SIEMPRE, NUNCA, SOLO.
4. Veja a que se refere LO, ESTO, DICHO, SU.
# Gêneros
Noticia, TITULAR, ENTRADILLA, EDITORIAL, COLUMNA, HISTORIETA (quadrinhos), VIÑETA, RESEÑA, RECETA, CARTEL, CUENTO, REFRÁN.
# Autores frequentes
Gabriel García MÁRQUEZ, Pablo NERUDA, Gabriela MISTRAL (primeira latino-americana com o Nobel), Julio CORTÁZAR, Jorge Luis BORGES, Isabel ALLENDE, Eduardo GALEANO, Mario BENEDETTI, CERVANTES. Mafalda é de QUINO.
# Pergunta que vale
Quem fala? para quem? quem ficou de fora?
> Palavra igual à do texto não prova nada. Compare a IDEIA.`, [
  ['¿Qué se puede inferir del texto?', ['Para la comunidad, el río es vía de transporte y fuente de vida.', 'La comunidad tiene carretera desde hace años.', 'Los niños no van a la escuela.', 'El río está seco todo el año.', 'Los habitantes quieren mudarse a la capital del país.'], 'O texto diz que não há estrada e que o rio leva e alimenta. As outras opções contrariam ou acrescentam ideias.', 'En la comunidad no hay carretera. El río lleva a los niños a la escuela, trae las medicinas y pone el pescado en la mesa. Cuando baja demasiado, la vida también se detiene.'],
  ['En la última frase, “Cuando baja demasiado, la vida también se detiene”, el verbo “detenerse” significa:', ['parar.', 'mejorar.', 'empezar.', 'correr.', 'proteger.'], 'Com o rio baixo, falta transporte e comida: tudo para. DETENER também pode ser “prender”, mas não aqui.', 'En la comunidad no hay carretera. El río lleva a los niños a la escuela, trae las medicinas y pone el pescado en la mesa. Cuando baja demasiado, la vida también se detiene.'],
  ['Según Cassany, “leer detrás de las líneas” consiste en:', ['descubrir la intención y el punto de vista del autor.', 'entender el significado literal de cada palabra.', 'leer en voz alta con buena pronunciación.', 'buscar las palabras desconocidas en el diccionario.', 'resumir las ideas principales en el mismo orden en que aparecen.'], 'É o nível crítico. Entre linhas está a inferência; nas linhas, o literal.'],
  ['Antes de ler uma notícia, a professora pede que os alunos observem o título e a foto e digam do que trata. Para Solé, é uma estratégia:', ['de previsão.', 'de avaliação final.', 'de tradução.', 'de memorização.', 'de correção ortográfica, feita antes do contato com o texto.'], 'Formular hipóteses dá objetivo à leitura. Depois, a turma confere.'],
  ['En una viñeta, Mafalda mira el globo terráqueo con una venda y dice que el mundo está enfermo. El recurso principal es:', ['la metáfora visual con crítica social.', 'la descripción científica.', 'la publicidad de un medicamento.', 'el discurso indirecto.', 'la narración de un hecho histórico, con fechas y lugares precisos.'], 'O curativo no globo diz, por imagem, que o mundo vai mal. Palavra e desenho se completam.'],
]);
assunto('es8', 'ce', 'Ensino de espanhol: abordagens, interculturalidade e legislação', 'ames prle bncc rcp418', 'v_gar v_bar v_mto bnccd', `
# Métodos
- GRAMÁTICA E TRADUÇÃO: regras, listas, textos literários.
- DIRETO: só na língua estrangeira. AUDIOLINGUAL: repetição, comportamentalismo.
- ENFOQUE COMUNICATIVO: usar a língua em situações reais. COMPETÊNCIA COMUNICATIVA: gramatical, sociolinguística, discursiva, estratégica.
- ENFOQUE POR TAREAS: a unidade leva a uma tarefa final: organizar um guia turístico do bairro.
- PÓS-MÉTODO: o professor decide conforme o contexto.
# Adquirir e aprender (Krashen)
AQUISIÇÃO: natural. APRENDIZAGEM: consciente.
# ANÁLISE CONTRASTIVA e INTERLÍNGUA
Comparar línguas prevê dificuldades. O PORTUNHOL pode ser etapa de aprendizagem e, na fronteira, é língua de contato, com valor cultural. FOSSILIZAÇÃO: erro que se fixa.
# INTERCULTURALIDADE
Mais do que mostrar comida e dança. É DIÁLOGO: ver o outro e a si mesmo. Inclua povos indígenas, afro-latinos, migrantes, VENEZUELANOS na escola.
Abordagem SULEAR: olhar a partir do Sul, com autores latino-americanos.
# Lei
- Lei nº 11.161/2005: oferta obrigatória do espanhol no médio. REVOGADA pela Lei nº 13.415/2017.
- BNCC: língua inglesa obrigatória nos anos finais e no médio; outras línguas, de preferência o ESPANHOL, em caráter OPTATIVO.
- Lei nº 14.945/2024: inglês obrigatório e outras, em caráter optativo, de preferência o espanhol, conforme a oferta das redes.
O movimento FICA ESPANHOL defende a volta da obrigatoriedade.
- Constituição, art. 4º: integração latino-americana.
# Políticas de fronteira
Tabatinga e LETÍCIA (Colômbia) são cidades gêmeas: bom tema de projeto.
> No ensino comunicativo, gramática continua a existir, a serviço do uso.`, [
  ['A Lei nº 11.161/2005, conhecida como “lei do espanhol”:', ['foi revogada em 2017, pela reforma do ensino médio.', 'continua em vigor e obriga a oferta no fundamental.', 'tornou o espanhol língua oficial na fronteira.', 'tratava apenas das escolas indígenas.', 'foi substituída por outra, que tornou o inglês uma disciplina optativa.'], 'Hoje, o espanhol é a língua optativa de preferência, conforme a oferta das redes.'],
  ['No enfoque por tarefas, a gramática é ensinada:', ['em função do que o aluno precisa para realizar a tarefa.', 'antes de tudo, em longas listas.', 'somente no último bimestre.', 'nunca, porque atrapalha.', 'por tradução de textos literários, frase por frase, com dicionário.'], 'Para montar um guia do bairro, por exemplo, estudam-se localização e imperativo.'],
  ['Uma aula intercultural sobre o mundo hispânico deve:', ['discutir a diversidade e comparar com a própria realidade.', 'mostrar só touradas e flamenco.', 'ensinar que a cultura espanhola é superior.', 'evitar os conflitos sociais.', 'apresentar cada país por um prato típico e uma bandeira para colorir.'], 'Estereótipo simplifica. O diálogo leva a entender o outro e a rever o olhar sobre si.'],
  ['Alunos venezuelanos chegaram à turma. Em relação ao ensino de espanhol, o professor pode:', ['valorizar o que sabem, em atividades de troca com os colegas.', 'dispensá-los de todas as aulas.', 'corrigir o sotaque deles, para ficar igual ao da Espanha.', 'proibir o espanhol fora da aula.', 'pedir que traduzam tudo para a turma, no lugar do professor.'], 'São falantes nativos e enriquecem a aula. Mas precisam também de apoio em português e de acolhida.'],
  ['A interlíngua, como o “portunhol” de um aprendiz, deve ser vista como:', ['etapa natural, que mostra hipóteses do aluno.', 'prova de que ele não consegue aprender.', 'falta de estudo.', 'língua oficial do Mercosul.', 'erro definitivo, que deve ser punido desde o começo do curso.'], 'O erro informa o que ensinar. O risco é fossilizar, e por isso a intervenção do professor importa.'],
]);
assunto('es9', 'ce', 'Gêneros, multiletramentos, tecnologia e avaliação', 'ames prle rcp418 fastec', 'v_roj v_hof marc v_bar rcam', `
# Gêneros (Marcuschi, Dolz e Schneuwly)
Texto existe em um GÊNERO: receta, correo, entrevista, debate. SEQUÊNCIA DIDÁTICA: apresentação, PRIMEIRA PRODUÇÃO, MÓDULOS, produção final.
# Quatro habilidades e a interação
Compreensão oral e leitora, expressão oral e escrita. Hoje se fala também em INTERAÇÃO e MEDIAÇÃO.
# LETRAMENTOS
- Letramento: uso social da leitura e da escrita.
- MULTILETRAMENTOS: várias CULTURAS e várias LINGUAGENS (som, imagem, gesto, hipertexto).
- Letramento CRÍTICO: quem produziu? a quem interessa? LETRAMENTO DIGITAL: buscar, checar, criar.
# Tecnologia
Podcast, vídeo com legenda, mapa, dicionário da RAE on-line, tandem com escola da Colômbia, mensagens de voz. Tradutor automático: compare as versões e discuta os erros. Sem internet: baixe antes, rádio, áudio no celular.
# AVALIAR
- DIAGNÓSTICA, FORMATIVA, SOMATIVA.
- HOFFMANN: avaliação MEDIADORA: acompanhar, dialogar, provocar avanço. Erro é pista.
- Avalie o que ensinou: aula comunicativa com prova só de conjugação é INCOERENTE.
- RUBRICA: critérios de tarefa, vocabulário, coerência, pronúncia compreensível.
- Autoavaliação e portfólio.
# Oralidade
Dê tempo e modelos. Não interrompa a cada erro: anote e trate depois. Pronúncia INTELIGÍVEL, e não sotaque nativo.
# Jogo, música, teatro
Com objetivo claro. Karaokê sem trabalho de língua é só recreação.
> Sotaque não tira nota. Falta de compreensão, sim, pede trabalho.`, [
  ['Na sequência didática, a primeira produção do aluno serve para:', ['mostrar o que ele já sabe e orientar os módulos.', 'dar a nota final.', 'escolher quem fará a tarefa.', 'substituir o ensino do gênero.', 'servir de modelo para ser copiado no fim da sequência.'], 'O professor planeja os módulos a partir das dificuldades. A produção final mostra o avanço.'],
  ['As aulas trabalham diálogos e projetos, mas a prova só pede conjugação de verbos. O problema é:', ['a falta de coerência entre ensino e avaliação.', 'o excesso de tecnologia.', 'a ausência de tradução.', 'o uso de gêneros orais.', 'a escolha de verbos irregulares, que confundem os alunos.'], 'O instrumento deve medir o que se ensinou. Uma entrevista ou um texto real seria mais adequado.'],
  ['Um aluno fala com sotaque brasileiro, mas é bem compreendido. Na avaliação oral, o professor deve:', ['valorizar a comunicação e a clareza.', 'reprovar, por não soar como nativo.', 'pedir que imite um falante de Madri.', 'corrigir cada palavra, interrompendo a fala.', 'atribuir nota menor do que a dos colegas que falam rápido.'], 'O objetivo é ser inteligível. O sotaque faz parte da identidade de quem fala.'],
  ['Comparar duas traduções automáticas de uma mesma notícia e discutir os erros desenvolve, principalmente:', ['o letramento digital e a análise da língua.', 'a dependência da máquina.', 'a memorização de listas.', 'a pronúncia.', 'a cópia de textos prontos da internet sem indicação da fonte.'], 'Os alunos percebem falsos amigos e contexto. A tecnologia vira objeto de reflexão.'],
  ['Na avaliação mediadora, de Hoffmann, o erro é tratado como:', ['pista para o professor intervir e o aluno avançar.', 'falta que deve ser descontada.', 'sinal de desinteresse.', 'dado que só interessa à família.', 'prova de que o conteúdo deve ser retirado do plano de ensino.'], 'Avaliar é acompanhar. O professor pergunta como o aluno pensou e propõe novo desafio.'],
]);
PROVA.des = { ap: 'prle ames espbas bncc', mais: 'pg3' };
