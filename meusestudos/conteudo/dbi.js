// Conhecimentos específicos do Professor de Biologia (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
Object.assign(OBRAS, { b_ama: ['Amabis e Martho. Biologia moderna', ''], b_cam: ['Reece e outros. Biologia de Campbell', ''], b_kra: ['Krasilchik, Myriam. Prática de ensino de biologia', ''], b_lop: ['Lopes e Rosso. Bio, volume único', ''], b_alb: ['Alberts e outros. Fundamentos da biologia celular', ''], b_gri: ['Griffiths e outros. Introdução à genética', ''], b_rid: ['Ridley, Mark. Evolução', ''], b_odu: ['Odum e Barrett. Fundamentos de ecologia', ''], b_rav: ['Raven, Evert e Eichhorn. Biologia vegetal', ''], b_rey: ['Rey, Luís. Parasitologia', ''], b_sal: ['Salati e outros. Amazônia: desenvolvimento, integração e ecologia', ''] });
Object.assign(SUP.materiais, { prbi: ['Biologia: livro didático público','Secretaria da Educação do Paraná','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/PR/Cadernos%20SEED-PR/Apostila_SEED_Biologia.pdf'], ambi: ['Proposta curricular do Amazonas: Biologia','Seduc/AM, Ensino Médio','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_de_Biologia_para_o_Ensino_Medio.pdf'], bcel: ['Biologia Celular','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/176647/2/Livro_Ciencias%20Biologicas_Biologia%20Celular.PDF'], ecolog: ['Fundamentos em Ecologia','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/431649/2/Livro_Ciencias%20Biologicas_Fundamentos%20em%20Ecologia.PDF'], genet: ['Genética','Universidade Estadual do Ceará, UAB','Livro em PDF','https://educapes.capes.gov.br/bitstream/capes/431606/2/Livro_Genetica.PDF'] });
Object.assign(SUP.pdfs, { prbi: [296,'aqui','livro público: reprodução autorizada com a fonte'], ambi: [70,'fora','documento público do Estado'], bcel: [181,'fora','Creative Commons, pelo eduCAPES'], ecolog: [207,'fora','Creative Commons, pelo eduCAPES'], genet: [134,'fora','Creative Commons, pelo eduCAPES'] });
assunto('bi1', 'ce', 'Composição química e estrutura da célula', 'bcel prbi cien2', 'b_alb b_ama b_cam', `
# Substâncias da vida
- ÁGUA: solvente, transporte, regula a temperatura.
- Sais minerais: ferro (hemoglobina), cálcio (ossos e músculos), iodo (tireoide), sódio e potássio (nervos).
- CARBOIDRATOS: energia rápida. Glicogênio nos animais, amido nas plantas, celulose na parede.
- LIPÍDIOS: reserva, isolante, membranas, hormônios.
- PROTEÍNAS: feitas de aminoácidos. Estrutura, transporte, defesa, ENZIMAS.
- ÁCIDOS NUCLEICOS: DNA e RNA.
Enzima acelera a reação, não se gasta e perde a forma com calor ou pH inadequado: DESNATURAÇÃO.
# Tipos de célula
- Procariótica: sem núcleo organizado e sem organelas membranosas. Tem ribossomo.
- Eucariótica: com núcleo e organelas.
# Membrana: mosaico fluido
Fosfolipídios e proteínas. Permeabilidade SELETIVA.
- Sem gasto de energia: difusão, difusão facilitada, OSMOSE (a água vai do meio menos para o mais concentrado).
- Com gasto: transporte ATIVO, como a bomba de sódio e potássio.
# Organelas
- Ribossomo: proteína. Retículo rugoso: proteína para exportar. Liso: lipídios e desintoxicação.
- Golgi: armazena, modifica e envia. Lisossomo: digestão.
- Mitocôndria: respiração. Cloroplasto: fotossíntese.
# Endossimbiose (Lynn Margulis)
Mitocôndria e cloroplasto vieram de bactérias: têm DNA próprio, ribossomos e duas membranas.
> Célula vegetal TEM mitocôndria. A planta faz fotossíntese e respira, de dia e de noite.`, [
  ['Uma hemácia colocada em água destilada incha e se rompe. Isso ocorre porque:', ['a água entra por osmose, do meio hipotônico para a célula.', 'os sais saem da célula por transporte ativo, e a água sai com eles.', 'a célula gasta energia para absorver a água.', 'a água destilada dissolve a membrana.', 'a parede celular da hemácia se quebra.'], 'O meio externo é menos concentrado. A hemácia não tem parede. Uma célula vegetal ficaria inchada, mas não estouraria.'],
  ['São evidências da origem endossimbiótica das mitocôndrias:', ['DNA próprio, ribossomos e dupla membrana.', 'ausência de membranas e de ribossomos.', 'presença de clorofila e de amido.', 'capacidade de viver livre no citoplasma de qualquer ser, inclusive bactérias.', 'parede de celulose e núcleo organizado.'], 'O DNA é circular, e os ribossomos lembram os de bactérias. O mesmo raciocínio vale para os cloroplastos.'],
  ['Uma célula que produz e exporta muitas enzimas, como a do pâncreas, tem bem desenvolvidos:', ['o retículo endoplasmático rugoso e o complexo golgiense.', 'os lisossomos e os centríolos.', 'os cloroplastos e os vacúolos.', 'o retículo endoplasmático liso e os peroxissomos.', 'o citoesqueleto e os flagelos.'], 'O rugoso fabrica a proteína, e o complexo golgiense a modifica, empacota e envia para fora.'],
  ['A febre muito alta é perigosa, entre outros motivos, porque o calor excessivo:', ['desnatura as enzimas, que perdem a função.', 'transforma as enzimas em carboidratos.', 'aumenta sem limite a velocidade das reações.', 'consome as enzimas durante a reação.', 'muda a sequência de aminoácidos das proteínas.'], 'A desnaturação altera a forma espacial, e não a sequência. Sem a forma certa, o encaixe com o substrato se perde.'],
  ['Sobre fotossíntese e respiração nas plantas, é correto afirmar que elas:', ['respiram o tempo todo e fazem fotossíntese na presença de luz.', 'respiram somente à noite e fazem fotossíntese somente de dia.', 'não respiram, porque produzem oxigênio.', 'fazem fotossíntese nas mitocôndrias.', 'respiram apenas pelas raízes.'], 'A respiração celular ocorre em todas as células vivas, dia e noite. A luz só é necessária à fotossíntese.'],
]);
assunto('bi2', 'ce', 'Metabolismo energético, DNA e síntese de proteínas', 'bcel prbi cien2', 'b_alb b_gri b_cam', `
# Energia na célula
ATP é a moeda de energia.
- FOTOSSÍNTESE: gás carbônico + água + luz → glicose + oxigênio. Fase clara, nos tilacoides: quebra da água, produz O₂ e ATP. Ciclo de Calvin, no estroma: fixa o CO₂. O OXIGÊNIO vem da ÁGUA.
- RESPIRAÇÃO AERÓBICA: glicólise (citosol), ciclo de Krebs (matriz da mitocôndria), cadeia respiratória (cristas), que produz mais ATP.
- FERMENTAÇÃO: sem oxigênio, pouco ATP. Alcoólica: pão e bebida. Lática: iogurte e músculo em esforço.
# DNA e RNA
- DNA: dupla hélice, desoxirribose, bases A, T, C, G. A com T, C com G.
- RNA: fita simples, ribose, URACILA no lugar da timina.
# Dogma central
- REPLICAÇÃO: DNA faz DNA. Semiconservativa: uma fita velha e uma nova.
- TRANSCRIÇÃO: DNA faz RNA, no núcleo.
- TRADUÇÃO: RNA mensageiro vira proteína, no ribossomo. O transportador traz o aminoácido.
# Código genético
Três bases, um CÓDON, um aminoácido. É UNIVERSAL, com raras exceções, e DEGENERADO: códons diferentes podem indicar o mesmo aminoácido.
Por isso, algumas mutações não mudam a proteína.
# Nomes
- Gene: trecho do DNA com informação. Genoma: todo o material.
- Cromossomo: DNA enrolado em proteínas.
> Código genético é a “tabela” comum a todos os seres. Não diga que “cada pessoa tem o seu código genético”: o que cada um tem é o genoma.`, [
  ['O oxigênio liberado na fotossíntese tem origem:', ['na quebra da molécula de água.', 'na molécula de gás carbônico.', 'na glicose produzida no ciclo de Calvin.', 'no oxigênio do ar absorvido pelas folhas.', 'na clorofila, que se decompõe com a luz.'], 'É a fotólise da água, na fase clara. O gás carbônico fornece o carbono e o oxigênio da glicose.'],
  ['Se uma fita de DNA tem a sequência TAC GGA, o RNA mensageiro transcrito a partir dela será:', ['AUG CCU', 'ATG CCT', 'UAC GGA', 'AUC CCU', 'TAC GGA'], 'A combina com U no RNA, T com A, C com G e G com C. ATG CCT seria outra fita de DNA.'],
  ['Dizer que o código genético é degenerado significa que:', ['um mesmo aminoácido pode ser indicado por mais de um códon.', 'um códon indica vários aminoácidos diferentes, conforme a célula.', 'ele se estraga com o envelhecimento.', 'ele varia de uma pessoa para outra.', 'ele não se aplica às bactérias.'], 'São 64 códons para 20 aminoácidos. Cada códon é específico, e por isso o código não é ambíguo.'],
  ['Em uma molécula de DNA com 30% de adenina, a porcentagem de citosina é:', ['20%', '30%', '40%', '70%', '60%'], 'A = T = 30%, o que soma 60%. Sobram 40% para C e G, 20% cada.'],
  ['Na fermentação, em comparação com a respiração aeróbica, a célula:', ['obtém menos ATP, porque a glicose não é totalmente degradada.', 'obtém mais ATP, porque não gasta oxigênio.', 'usa a mitocôndria para completar o processo, com maior produção de energia.', 'produz sempre álcool e oxigênio.', 'degrada a glicose até formar apenas água.'], 'O saldo da fermentação é de 2 ATP por glicose. O álcool ou o lactato ainda guardam energia.'],
]);
assunto('bi3', 'ce', 'Divisão celular, gametas e desenvolvimento embrionário', 'bcel cien2', 'b_alb b_ama b_lop', `
# Ciclo celular
INTÉRFASE: G1, S (duplica o DNA), G2. Depois, divisão.
# MITOSE
Uma célula, duas IGUAIS. Crescimento, regeneração e reprodução assexuada. Prófase, metáfase (cromossomos no meio), anáfase (separam-se as cromátides), telófase.
# MEIOSE
Uma célula diploide, quatro HAPLOIDES diferentes. Forma gametas nos animais e esporos nas plantas.
- Meiose I, REDUCIONAL: separa os cromossomos HOMÓLOGOS. Na prófase I, há CROSSING-OVER.
- Meiose II, equacional: separa as cromátides-irmãs.
Variabilidade: crossing-over e separação ao acaso dos homólogos.
# Número de cromossomos
Humanos: 2n = 46, n = 23. 44 autossomos e 2 sexuais.
# Anomalias
Erro na separação: NÃO DISJUNÇÃO.
- Síndrome de Down: trissomia do 21.
- Turner: 45, X. Klinefelter: 47, XXY.
# Gametogênese
Espermatogênese: quatro espermatozoides. Ovulogênese: um óvulo e corpúsculos polares.
# Embriologia
Zigoto, mórula, BLÁSTULA, GÁSTRULA (folhetos), nêurula.
- ECTODERMA: epiderme e sistema NERVOSO.
- MESODERMA: músculos, ossos, sangue, coração, rins.
- ENDODERMA: revestimento do tubo digestório e das vias respiratórias, fígado, pâncreas.
# Câncer
Divisão sem controle. Metástase: células que invadem outros órgãos.
> Na meiose I, separam-se homólogos. Na mitose e na meiose II, cromátides. Essa troca é a pegadinha clássica.`, [
  ['A redução do número de cromossomos pela metade ocorre:', ['na meiose I, com a separação dos homólogos.', 'na meiose II, com a separação das cromátides.', 'na mitose, durante a anáfase.', 'na intérfase, antes da duplicação do DNA.', 'na fecundação, com a união dos gametas.'], 'Depois da meiose I, cada célula já é haploide, com cromossomos duplicados. A meiose II só separa as cromátides.'],
  ['O crossing-over contribui para a evolução das espécies porque:', ['recombina genes e aumenta a variabilidade dos gametas.', 'duplica o número de cromossomos dos descendentes.', 'corrige as mutações do DNA.', 'garante que os filhos sejam iguais aos pais.', 'impede a ocorrência de não disjunção.'], 'Trechos de cromossomos homólogos são trocados na prófase I. A seleção natural age sobre essa variação.'],
  ['Uma célula com 2n = 8 cromossomos sofre meiose. Cada célula resultante terá:', ['4 cromossomos.', '8 cromossomos.', '16 cromossomos.', '2 cromossomos.', '6 cromossomos.'], 'A meiose reduz o número à metade: n = 4. Com a mitose, seriam duas células com 8.'],
  ['O sistema nervoso se origina do mesmo folheto embrionário que:', ['a epiderme.', 'os músculos.', 'o sangue.', 'o fígado.', 'os ossos.'], 'Os dois vêm do ectoderma. Músculos, sangue e ossos são do mesoderma; o fígado, do endoderma.'],
  ['A presença de um cromossomo 21 a mais, na síndrome de Down, resulta, em geral:', ['da não disjunção durante a formação dos gametas.', 'de mutação em um único gene recessivo.', 'de infecção por vírus durante a gestação.', 'do crossing-over entre cromossomos sexuais.', 'da fecundação por dois espermatozoides.'], 'Os homólogos ou as cromátides não se separam. O gameta fica com um cromossomo a mais. Não é doença: é condição genética.'],
]);
assunto('bi4', 'ce', 'Genética: Mendel, grupos sanguíneos, herança ligada ao sexo e biotecnologia', 'genet prbi cien2', 'b_gri b_ama b_lop', `
# Palavras básicas
- GENÓTIPO: os genes. FENÓTIPO: o que aparece, com influência do ambiente.
- Alelos: versões do gene. Homozigoto: AA ou aa. Heterozigoto: Aa.
- Dominante aparece em dose única. Recessivo, só em dose dupla. Dominante não quer dizer mais comum nem melhor.
# Mendel
- 1ª lei: os fatores se separam nos gametas. Aa × Aa: 3 : 1 no fenótipo; 1 : 2 : 1 no genótipo.
- 2ª lei: segregação INDEPENDENTE. AaBb × AaBb: 9 : 3 : 3 : 1. Vale para genes em cromossomos diferentes. No mesmo: LIGAÇÃO gênica.
# Além de Mendel
- Dominância incompleta: flor vermelha com branca dá ROSA.
- Codominância: os dois aparecem. Grupo AB.
- Polialelia: mais de dois alelos. ABO.
- Pleiotropia: um gene, vários efeitos. Interação gênica: vários genes, um efeito. Epistasia: um gene esconde outro.
# Sangue
- A tem anti-B no plasma. B tem anti-A. AB não tem. O tem os dois.
- Doador universal: O negativo. Receptor universal: AB positivo.
- ERITROBLASTOSE: mãe Rh negativo, filho Rh positivo, sobretudo a partir da segunda gestação.
# Ligada ao sexo
Gene no X: daltonismo e hemofilia. O homem tem um só X: basta um alelo. O pai passa o X só às FILHAS.
# Biotecnologia
- TRANSGÊNICO: recebe gene de outra espécie. Clonagem. Terapia gênica.
- CRISPR: edição de um trecho do DNA. Nem sempre gera transgênico.
- Vacina de RNA mensageiro: ensina a célula a produzir uma proteína do vírus. Não altera o DNA.
> Todo transgênico é geneticamente modificado. Nem todo modificado é transgênico.`, [
  ['Um casal de heterozigotos para o albinismo (Aa) espera um filho. A probabilidade de ser uma menina albina é:', ['1/8', '1/4', '1/2', '3/8', '3/4'], 'Ser menina: 1/2. Ser albina (aa): 1/4. Os eventos são independentes: 1/2 · 1/4 = 1/8.'],
  ['Um homem com daltonismo e uma mulher sem o alelo terão:', ['filhas portadoras e filhos sem daltonismo.', 'filhos com daltonismo e filhas sem o alelo.', 'todos os filhos e filhas com daltonismo.', 'metade dos filhos homens com daltonismo.', 'nenhum descendente com o alelo.'], 'O pai dá o Y aos filhos homens e o X com o alelo a todas as filhas.'],
  ['Uma mulher do grupo O e um homem do grupo AB podem ter filhos dos grupos:', ['A ou B.', 'AB ou O.', 'A, B, AB ou O.', 'somente O.', 'somente AB.'], 'Ela é ii e só passa i. Ele passa Iᴬ ou Iᴮ. Os filhos serão Iᴬi ou Iᴮi.'],
  ['As vacinas de RNA mensageiro atuam porque o RNA:', ['orienta a célula a produzir uma proteína viral, que estimula a defesa.', 'se integra ao DNA e modifica os genes da pessoa, o que garante defesa para toda a vida.', 'contém o vírus inteiro, ainda vivo.', 'fornece anticorpos já prontos ao organismo.', 'destrói o vírus diretamente no sangue.'], 'Ele atua no citoplasma e logo é degradado. Não entra no núcleo nem muda o genoma.'],
  ['Do cruzamento de AaBb com AaBb, com genes em cromossomos diferentes, a proporção esperada de indivíduos com os dois caracteres recessivos é:', ['1/16', '9/16', '3/16', '1/4', '1/8'], 'aa tem chance de 1/4, e bb, de 1/4. Juntos: 1/16. É o último termo de 9 : 3 : 3 : 1.'],
]);
assunto('bi5', 'ce', 'Diversidade: classificação, vírus, bactérias, protistas e fungos', 'prbi cien2', 'b_lop b_cam b_ama', `
# Classificação
- Três DOMÍNIOS (Woese): Bacteria, Archaea e Eukarya.
- Categorias: reino, filo, classe, ordem, família, gênero, espécie.
- ESPÉCIE biológica: cruzam entre si e têm descendentes FÉRTEIS. O conceito não serve para fósseis nem para quem se reproduz sem sexo.
- CLADOGRAMA: mostra parentesco. Grupo MONOFILÉTICO: um ancestral e todos os descendentes.
# Vírus
Sem célula, com DNA ou RNA e cápsula de proteína. Parasitas intracelulares OBRIGATÓRIOS.
- RETROVÍRUS, como o HIV: transcriptase reversa, RNA faz DNA.
- Ciclo lítico: destrói a célula. Lisogênico: fica no DNA dela.
# Bactérias e arqueas
Procariontes. Bactérias: decomposição, fixação de nitrogênio, alimentos, doenças.
Reprodução por bissecção. Troca de genes por CONJUGAÇÃO (com plasmídeo), transformação e transdução. Arqueas: muitas em ambientes extremos; parede sem peptidoglicano.
# Protistas
Protozoários e algas. As algas do FITOPLÂNCTON produzem grande parte do oxigênio do planeta.
# Fungos
Heterótrofos por absorção, parede de QUITINA, reserva de glicogênio.
- Decompositores, alimentos, antibióticos, micoses.
- LIQUEN: fungo com alga ou cianobactéria. Indica ar limpo.
- MICORRIZA: fungo com raiz. Ajuda a floresta amazônica a absorver nutrientes do solo pobre.
> Cianobactéria faz fotossíntese, mas é bactéria. Não é alga no sentido estrito.`, [
  ['Os vírus são chamados de parasitas intracelulares obrigatórios porque:', ['só se multiplicam usando a maquinaria de uma célula.', 'possuem célula, mas sem núcleo organizado.', 'vivem apenas dentro de bactérias.', 'obtêm energia pela respiração da mitocôndria própria.', 'precisam de luz para se reproduzir.'], 'Não têm metabolismo próprio. Fora da célula, são partículas inertes.'],
  ['A transferência de um plasmídeo de uma bactéria para outra, por contato direto, é importante para a saúde pública porque pode:', ['espalhar genes de resistência a antibióticos.', 'transformar bactérias em vírus.', 'impedir a multiplicação das bactérias.', 'aumentar a eficácia dos antibióticos.', 'eliminar as bactérias do intestino.'], 'É a conjugação. A resistência pode passar até entre espécies diferentes.'],
  ['O cruzamento de égua com jumento gera a mula, em geral estéril. Pelo conceito biológico, isso mostra que égua e jumento:', ['pertencem a espécies diferentes.', 'pertencem à mesma espécie, porque cruzaram.', 'são de gêneros e famílias diferentes.', 'não têm ancestral comum.', 'são subespécies de um mesmo animal.'], 'A descendência precisa ser fértil. Os dois são do gênero Equus, e o parentesco é próximo.'],
  ['As micorrizas são fundamentais na floresta amazônica porque:', ['ampliam a absorção de água e de minerais pelas raízes.', 'fazem fotossíntese nas raízes das árvores e fornecem açúcar à planta.', 'decompõem as raízes vivas das plantas.', 'produzem sementes em solo pobre.', 'impedem a entrada de fungos no solo.'], 'O fungo recebe açúcar, e a planta recebe fósforo e água. É mutualismo.'],
  ['Um grupo é monofilético quando inclui:', ['um ancestral e todos os seus descendentes.', 'somente as espécies com aparência semelhante.', 'descendentes de ancestrais diferentes.', 'um ancestral e parte dos descendentes.', 'apenas as espécies ainda vivas.'], 'Os “répteis”, sem as aves, não formam grupo monofilético, porque as aves descendem do mesmo ancestral.'],
]);
assunto('bi6', 'ce', 'Plantas: grupos, tecidos e fisiologia', 'prbi cien2', 'b_rav b_ama b_lop', `
# Grupos
- BRIÓFITAS (musgos): sem vasos, pequenas, dependem da água para fecundar. Fase dominante: GAMETÓFITO.
- PTERIDÓFITAS (samambaias): primeiros vasos; ainda dependem da água. Dominante: ESPORÓFITO.
- GIMNOSPERMAS (pinheiros): SEMENTE sem fruto, grão de pólen.
- ANGIOSPERMAS: FLOR e FRUTO. Maioria das plantas. Dupla fecundação.
Alternância de gerações: esporófito (2n) e gametófito (n).
Monocotiledônea: um cotilédone, nervura paralela, raiz fasciculada. Milho, açaí, palmeiras. Eudicotiledônea: dois, nervura ramificada. Feijão, castanheira.
# Tecidos
- Meristema: crescimento. Epiderme: proteção.
- XILEMA: seiva bruta, água e sais, da raiz para a folha. Células mortas.
- FLOEMA: seiva elaborada, açúcar, da folha para todo o corpo.
# Transporte
TENSÃO-COESÃO (Dixon): a transpiração das folhas puxa a água.
ANEL DE MALPIGHI: retira a casca com o FLOEMA. As raízes morrem sem alimento. É assim que se mata uma árvore em pé.
# Estômatos
Entrada de CO₂ e saída de água. Fecham na seca.
# Hormônios
- AUXINA: crescimento e curvatura para a luz.
- ETILENO: amadurece o fruto. É gás: embrulhar a banana acelera.
- Giberelina, citocinina; ácido abscísico: fecha estômatos.
# Adaptações na Amazônia
Raízes tabulares, raízes respiratórias no igapó, folhas com ponta que escorre a água, vitória-régia com ar nos tecidos.
> O anel de Malpighi corta o floema, e não o xilema. A água continua a subir por um tempo.`, [
  ['Ao retirar um anel completo da casca do tronco de uma árvore, ela tende a morrer porque:', ['as raízes deixam de receber a seiva elaborada.', 'a água não consegue mais subir até as folhas.', 'as folhas perdem a clorofila imediatamente.', 'o xilema fica exposto e para de funcionar na hora.', 'os estômatos deixam de abrir.'], 'O floema fica na casca. Sem açúcar, a raiz morre e, depois, a planta inteira.'],
  ['A independência da água para a fecundação, que permitiu a conquista de ambientes secos, surgiu com:', ['o grão de pólen, nas gimnospermas.', 'os vasos condutores, nas pteridófitas.', 'os rizoides, nas briófitas.', 'os esporos, nos musgos.', 'o fruto, nas samambaias.'], 'O pólen leva o gameta pelo vento ou por animais. Samambaias têm vasos, mas o gameta ainda nada.'],
  ['Para acelerar o amadurecimento de bananas, é comum embrulhá-las. O hormônio envolvido é o:', ['etileno.', 'ácido abscísico.', 'auxina natural.', 'citocinina.', 'giberelina.'], 'É um gás. O embrulho impede que ele se disperse e aumenta a sua concentração.'],
  ['De acordo com a teoria da tensão-coesão, a subida da água até o alto de uma castanheira depende, principalmente:', ['da transpiração das folhas.', 'do batimento das células do caule.', 'da fotossíntese feita na raiz.', 'da força do vento sobre o tronco.', 'da pressão do floema.'], 'A água evapora nas folhas e puxa a coluna no xilema, mantida pela coesão entre as moléculas.'],
  ['O açaizeiro é uma monocotiledônea. Uma característica esperada é:', ['folha com nervuras paralelas e raiz fasciculada.', 'folha com nervuras ramificadas e raiz pivotante.', 'semente nua, sem fruto.', 'ausência de vasos condutores.', 'flor com peças em múltiplos de quatro ou cinco.'], 'Palmeiras são monocotiledôneas, com peças florais em múltiplos de três. O açaí é o fruto.'],
]);
assunto('bi7', 'ce', 'Animais: grupos e tecidos', 'prbi cien2', 'b_lop b_cam b_ama', `
# Invertebrados
- Poríferos: filtram a água, sem tecidos. Esponjas.
- Cnidários: células urticantes. Água-viva, hidra, coral.
- PLATELMINTOS: achatados. Planária, tênia, esquistossomo.
- NEMATELMINTOS: cilíndricos. Lombriga, ancilóstomo, filária.
- Anelídeos: corpo em anéis. Minhoca, sanguessuga.
- Moluscos: corpo mole. Caracol, polvo, lula.
- ARTRÓPODES: patas articuladas e exoesqueleto de quitina, com MUDA. Insetos (6 patas), aracnídeos (8), crustáceos, quilópodes, diplópodes. Maior grupo.
- Equinodermos: endoesqueleto. Estrela-do-mar. Mais próximos dos cordados.
# Cordados
Notocorda, tubo nervoso dorsal, fendas na faringe, cauda pós-anal.
- Peixes: brânquias, coração com 2 cavidades. O PIRARUCU respira também o ar.
- ANFÍBIOS: pele úmida, respiração cutânea e pulmonar, 3 cavidades, dependem da água.
- RÉPTEIS: pele seca, OVO COM CASCA, 3 cavidades (crocodilianos, 4).
- AVES: penas, ossos pneumáticos, 4 cavidades, endotérmicas.
- MAMÍFEROS: glândulas mamárias, pelos, 4 cavidades. Boto e peixe-boi são mamíferos.
ENDOTÉRMICO mantém a temperatura com o próprio metabolismo. ECTOTÉRMICO depende do ambiente.
# Tecidos animais
- EPITELIAL: células unidas, sem vasos. Reveste e forma glândulas.
- CONJUNTIVO: muita substância entre as células. Osso, cartilagem, gordura, SANGUE.
- MUSCULAR: liso, estriado esquelético (voluntário), estriado cardíaco.
- NERVOSO: neurônios e células da glia.
> Aranha não é inseto. Sangue é tecido conjuntivo.`, [
  ['O peixe-boi da Amazônia é classificado como mamífero porque:', ['tem glândulas mamárias e respira por pulmões.', 'vive em água doce e se alimenta de plantas.', 'apresenta escamas e brânquias.', 'bota ovos com casca na areia.', 'tem temperatura que varia com a água.'], 'O nome popular engana. Ele amamenta os filhotes e precisa subir à superfície para respirar.'],
  ['A conquista definitiva do ambiente terrestre pelos vertebrados se liga ao surgimento, nos répteis:', ['do ovo com casca e da pele impermeável.', 'das brânquias externas.', 'da respiração pela pele e do ciclo com larva aquática.', 'da fase larval aquática.', 'das penas e do voo.'], 'O embrião fica protegido da perda de água. Os anfíbios ainda dependem do meio aquático para se reproduzir.'],
  ['Uma característica que separa os insetos dos aracnídeos é a presença, nos insetos:', ['de três pares de patas e antenas.', 'de quatro pares de patas.', 'de exoesqueleto de quitina.', 'de patas articuladas.', 'de circulação fechada.'], 'O exoesqueleto e as patas articuladas são comuns a todos os artrópodes. Aracnídeos não têm antenas.'],
  ['O sangue é um tecido conjuntivo porque:', ['tem células dispersas em grande quantidade de substância líquida.', 'é formado por células muito unidas, sem nenhuma substância entre elas.', 'se contrai para circular.', 'conduz impulsos elétricos.', 'reveste o interior dos vasos.'], 'O plasma é a matriz. O revestimento dos vasos é o endotélio, um epitélio.'],
  ['Em uma noite fria, um jacaré fica menos ativo do que uma ave porque ele é:', ['ectotérmico, e sua temperatura depende do ambiente.', 'endotérmico, e gasta energia para se aquecer.', 'um anfíbio, com respiração pela pele.', 'desprovido de sistema circulatório fechado.', 'menos evoluído do que a ave.'], 'O calor externo regula o metabolismo dos répteis. “Menos evoluído” é ideia errada: os dois estão adaptados.'],
]);
assunto('bi8', 'ce', 'Fisiologia humana: nutrição, circulação, respiração e excreção', 'prbi cien2', 'b_ama b_lop b_cam', `
# Digestão
- Boca: amilase salivar, amido.
- Estômago: PEPSINA, proteínas, pH ácido.
- Duodeno: suco pancreático (todos os nutrientes) e BILE, do fígado, que emulsifica gordura.
- Intestino delgado: absorção, nas vilosidades. Grosso: água e flora.
# Vitaminas e carências
- A: visão. Cegueira noturna.
- B1: beribéri. B12: anemia; só em origem animal.
- C: escorbuto. D: cálcio; RAQUITISMO. K: coagulação.
- Ferro: ANEMIA ferropriva. Iodo: bócio.
# Circulação
Coração com 4 cavidades. Lado DIREITO: sangue pobre em oxigênio. ESQUERDO: rico.
- Hemácias: oxigênio, com hemoglobina. Leucócitos: defesa. Plaquetas: coagulação.
- Sistema linfático: recolhe líquido e participa da defesa.
# Respiração
O DIAFRAGMA desce na inspiração. O bulbo controla o ritmo, sobretudo pela quantidade de GÁS CARBÔNICO no sangue.
O monóxido de carbono (CO) se liga à hemoglobina de modo muito estável e pode matar.
# Excreção
Unidade do rim: NÉFRON. Filtração no glomérulo, REABSORÇÃO nos túbulos, secreção.
- ADH (hipófise): mais reabsorção de ÁGUA, urina concentrada. O álcool inibe o ADH.
- Aldosterona: reabsorve sódio.
- Humanos eliminam UREIA. Peixes ósseos: amônia. Aves e répteis: ácido úrico.
> Glicose na urina é sinal de alerta. Em pessoa saudável, ela é toda reabsorvida.`, [
  ['O consumo de álcool aumenta o volume de urina porque:', ['inibe o ADH e reduz a reabsorção de água.', 'estimula o ADH e aumenta a filtração.', 'impede a formação de ureia no fígado.', 'aumenta a reabsorção de água nos túbulos.', 'destrói os néfrons em poucas horas.'], 'Com menos ADH, mais água sai na urina. A desidratação explica parte da ressaca.'],
  ['A retirada da vesícula biliar obriga a pessoa a reduzir, principalmente, o consumo de:', ['gorduras.', 'proteínas.', 'açúcares.', 'fibras.', 'vitamina C.'], 'A vesícula armazena a bile, que emulsifica gorduras. O fígado continua a produzi-la, em fluxo contínuo.'],
  ['Em ambiente fechado com motor ligado, o monóxido de carbono é perigoso porque:', ['se liga à hemoglobina e dificulta o transporte de oxigênio.', 'destrói os alvéolos em poucos segundos.', 'transforma o oxigênio em gás carbônico no ar, que depois é absorvido pelo pulmão.', 'impede a contração do diafragma.', 'aumenta a quantidade de hemácias.'], 'A ligação é muito mais estável do que a do oxigênio. O gás não tem cheiro, e a pessoa adormece.'],
  ['A carência de ferro na alimentação provoca:', ['anemia, pela redução da hemoglobina.', 'raquitismo, pela falta de cálcio nos ossos.', 'bócio, pelo aumento da tireoide.', 'escorbuto, com sangramento na gengiva.', 'cegueira noturna.'], 'O ferro faz parte da hemoglobina. A vitamina C ajuda na absorção do ferro dos vegetais.'],
  ['O sangue que chega ao átrio esquerdo do coração:', ['vem dos pulmões, rico em oxigênio.', 'vem do corpo, pobre em oxigênio.', 'vai para os pulmões pela artéria pulmonar.', 'vem dos pulmões, pobre em oxigênio.', 'sai pela veia cava.'], 'Ele chega pelas veias pulmonares, passa ao ventrículo esquerdo e sai pela aorta.'],
]);
assunto('bi9', 'ce', 'Fisiologia humana: nervos, hormônios, reprodução e imunidade', 'prbi cien2', 'b_ama b_lop b_cam', `
# Sistema nervoso
- Central: encéfalo e medula. Periférico: nervos e gânglios.
- CEREBELO: equilíbrio. BULBO: respiração e coração. Hipotálamo: temperatura, fome, sede.
- Autônomo: SIMPÁTICO (alerta) e PARASSIMPÁTICO (repouso).
- SINAPSE: passagem por neurotransmissores. O impulso segue do dendrito ao axônio.
- Ato reflexo: a medula responde antes de o cérebro tomar consciência.
# Hormônios
- HIPÓFISE: comanda outras glândulas; GH, ADH, ocitocina.
- Tireoide: T3 e T4, metabolismo.
- Pâncreas: INSULINA baixa a glicose no sangue; GLUCAGON aumenta.
- Suprarrenais: adrenalina, cortisol.
DIABETES tipo 1: falta insulina, origem autoimune. Tipo 2: resistência à insulina.
FEEDBACK NEGATIVO: o produto freia a própria produção.
# Reprodução
- FSH: amadurece o folículo. LH: ovulação.
- PROGESTERONA mantém o endométrio. HCG: detectado no teste de gravidez.
Fecundação na tuba uterina; implantação no útero.
# Imunidade
- INATA: pele, muco, febre, fagócitos. Rápida, sem alvo específico.
- ADAPTATIVA: linfócitos B (anticorpos) e T. Específica, com MEMÓRIA.
- ATIVA: o corpo produz. Natural (doença) ou artificial (vacina).
- PASSIVA: recebe pronta. Natural (placenta, leite) ou artificial (soro).
O HIV ataca os linfócitos T CD4.
Alergia: resposta exagerada. Autoimune: ataque ao próprio corpo.
> Leite materno é imunidade PASSIVA natural. Vacina é ATIVA artificial.`, [
  ['Os anticorpos que o bebê recebe pelo leite materno exemplificam imunidade:', ['passiva natural.', 'passiva artificial.', 'ativa natural.', 'ativa artificial.', 'inata.'], 'Ele recebe os anticorpos prontos, sem produzi-los, e por via natural. O soro é passiva artificial.'],
  ['Depois de uma refeição com muito carboidrato, em uma pessoa saudável, ocorre:', ['liberação de insulina, que favorece a entrada de glicose nas células.', 'liberação de glucagon, que aumenta a glicose no sangue, para compensar o esforço da digestão.', 'redução da insulina, para manter a glicose alta.', 'parada do pâncreas até o fim da digestão.', 'liberação de ADH, que elimina a glicose na urina.'], 'A insulina reduz a glicose no sangue e estimula o armazenamento como glicogênio. No jejum, age o glucagon.'],
  ['Ao encostar em uma panela quente, a mão se afasta antes da sensação de dor. Isso acontece porque:', ['a resposta é comandada pela medula, em um arco reflexo.', 'o cerebelo percebe o calor antes da pele e envia a ordem de afastar.', 'a dor não chega ao cérebro.', 'o músculo decide sozinho a contração.', 'o bulbo bloqueia o impulso da dor.'], 'O caminho curto protege o corpo. A informação também segue ao cérebro, que percebe a dor logo depois.'],
  ['O teste de gravidez detecta na urina o hormônio:', ['HCG.', 'FSH.', 'LH.', 'progesterona.', 'ocitocina.'], 'Ele é produzido pelo embrião implantado e mantém o corpo lúteo, que garante a progesterona.'],
  ['A infecção pelo HIV, sem tratamento, leva à aids porque o vírus:', ['destrói linfócitos T CD4, que coordenam a defesa.', 'destrói hemácias e causa anemia fatal e, em seguida, hemorragia nos pulmões.', 'bloqueia a produção de insulina.', 'impede a coagulação do sangue.', 'produz toxinas que atacam os músculos.'], 'Sem a coordenação dos T CD4, infecções oportunistas avançam. Os antirretrovirais preservam essas células.'],
]);
assunto('bi10', 'ce', 'Endemias e doenças infectoparasitárias', 'prbi cien2', 'b_rey b_ama', `
# Protozoários
- MALÁRIA: Plasmodium, fêmea do Anopheles. Ciclo no fígado e nas hemácias; febre em intervalos. No Brasil, predomina o P. VIVAX; o falciparum é o mais grave. Cerca de 99% dos casos do país ocorrem na Amazônia.
- CHAGAS: Trypanosoma cruzi, barbeiro. Coração e tubo digestório. Na Amazônia, destaque para a via ORAL.
- LEISHMANIOSE: flebotomíneo. Tegumentar (pele) e visceral (órgãos).
- Amebíase e giardíase: água e alimentos.
- Toxoplasmose: fezes de gato e carne crua. Risco na gestação.
# Vermes
- ESQUISTOSSOMOSE: caramujo, água parada. Cercária entra pela pele.
- TENÍASE: comer carne com CISTICERCO. CISTICERCOSE: engolir OVOS da tênia; pode ir ao cérebro.
- Ascaridíase: ovos em água e alimentos. Ancilostomose: larva entra pelo pé; anemia.
- Filariose e ONCOCERCOSE: esta ainda no território Yanomami.
# Vírus
Dengue, zika (microcefalia), chikungunya (articulações), FEBRE AMARELA (vacina; macaco é vítima e sinal de alerta), febre OROPOUCHE (maruim), hepatites, raiva, sarampo, covid-19.
# Bactérias
Tuberculose (ar; tratamento longo), HANSENÍASE (manchas sem sensibilidade; tem cura), leptospirose (urina de rato, enchente), cólera, tétano, sífilis.
# Medidas
Saneamento, vacina, mosquiteiro, telas, diagnóstico precoce, educação.
Ciclo SILVESTRE ocorre na mata; urbano, na cidade.
> Quem come carne de porco com cisticerco tem TENÍASE. Cisticercose vem dos ovos, pela água, pela verdura ou pela mão suja.`, [
  ['Uma pessoa contrai cisticercose ao:', ['ingerir ovos de tênia em água ou alimentos contaminados.', 'comer carne de porco malpassada com cisticercos.', 'pisar descalça em solo com larvas.', 'nadar em lagoa com caramujos.', 'ser picada por flebotomíneo.'], 'A carne com cisticerco causa teníase, com o verme adulto no intestino. Na cisticercose, a larva se instala nos tecidos.'],
  ['Depois da morte de macacos por febre amarela em uma área, a atitude correta é:', ['avisar a vigilância e reforçar a vacinação das pessoas.', 'eliminar os outros macacos da região.', 'isolar as pessoas que viram os animais.', 'aplicar antibiótico em toda a comunidade.', 'retirar a água parada dos ocos das árvores, apenas.'], 'O macaco é vítima e sentinela. Quem transmite é o mosquito. Matar macacos é crime e cega a vigilância.'],
  ['O tratamento precoce de quem tem malária também protege a comunidade porque:', ['reduz a chance de o mosquito se infectar ao picar o doente.', 'mata os mosquitos que picam a pessoa.', 'produz imunidade definitiva em toda a população.', 'impede a reprodução do Anopheles nos igarapés.', 'elimina o parasita da água.'], 'O mosquito precisa picar alguém com o parasita no sangue. Tratar cedo interrompe o ciclo.'],
  ['Manchas na pele com perda de sensibilidade ao calor e ao toque são sinal de alerta para:', ['hanseníase.', 'dengue.', 'leptospirose.', 'sarampo.', 'giardíase.'], 'A bactéria atinge pele e nervos. Há cura e tratamento gratuito no SUS, e quem está em tratamento deixa de transmitir.'],
  ['Em comunidade com esquistossomose, são medidas que interrompem o ciclo:', ['saneamento e controle dos caramujos, além do tratamento dos doentes.', 'uso de mosquiteiro e de repelente.', 'cozimento completo da carne de porco e vacinação anual de toda a comunidade.', 'vacinação em massa contra o verme.', 'eliminação dos barbeiros das casas.'], 'Os ovos saem nas fezes, e a larva passa pelo caramujo. A cercária penetra na pele de quem entra na água.'],
]);
assunto('bi11', 'ce', 'Evolução', 'genet prbi cien2', 'b_rid b_cam b_ama', `
# Ideias
- Fixismo: as espécies não mudam.
- LAMARCK: uso e desuso e herança do adquirido. Teve o mérito de defender que as espécies mudam.
- DARWIN e Wallace: ancestralidade comum e SELEÇÃO NATURAL.
- Síntese moderna: soma genética e populações.
# O que gera variação
MUTAÇÃO cria alelos novos, ao acaso. A RECOMBINAÇÃO embaralha.
# O que muda a frequência dos alelos
- Seleção natural. ARTIFICIAL: feita por humanos, como cães e mandioca.
- DERIVA genética: acaso, forte em população pequena. Efeito fundador e gargalo.
- Migração ou fluxo gênico.
# Tipos de seleção
- Direcional: favorece um extremo.
- ESTABILIZADORA: favorece a média.
- Disruptiva: favorece os dois extremos.
- Sexual.
# Hardy-Weinberg
População sem evolução: p² + 2pq + q² = 1.
# Evidências
Fósseis, DNA, embriões, órgãos vestigiais.
- HOMÓLOGOS: mesma origem, funções diferentes ou não. Braço humano e asa do morcego. Irradiação adaptativa.
- ANÁLOGOS: mesma função, origem diferente. Asa do inseto e da ave. CONVERGÊNCIA.
# Especiação
- ALOPÁTRICA: barreira geográfica. Rios amazônicos separam populações de macacos.
- Simpátrica: no mesmo lugar.
ISOLAMENTO REPRODUTIVO completa o processo.
# Ser humano
Não “veio do macaco”. Humanos e chimpanzés têm ANCESTRAL COMUM. Origem do Homo sapiens na África.
> Evolução não é progresso nem tem objetivo.`, [
  ['A asa do morcego e o braço humano são órgãos homólogos porque:', ['têm a mesma origem embrionária e evolutiva.', 'desempenham a mesma função.', 'surgiram por convergência em ambientes iguais.', 'têm o mesmo tamanho e a mesma forma.', 'aparecem apenas em animais que voam.'], 'A estrutura óssea é a mesma, herdada de um ancestral comum. Função igual com origem diferente é analogia.'],
  ['Um grupo de 10 aves chega a uma ilha e origina uma população com alelos raros em alta frequência. O fenômeno é:', ['deriva genética, por efeito fundador.', 'seleção estabilizadora.', 'mutação dirigida pelo ambiente.', 'convergência evolutiva.', 'herança de caracteres adquiridos.'], 'O acaso da amostra inicial definiu as frequências. Não houve vantagem adaptativa necessária.'],
  ['Em uma população em equilíbrio de Hardy-Weinberg, 9% das pessoas têm um fenótipo recessivo. A frequência de heterozigotos é:', ['42%', '9%', '30%', '49%', '21%'], 'q² = 0,09, e q = 0,3. Então p = 0,7 e 2pq = 2 · 0,7 · 0,3 = 0,42.'],
  ['Macacos de margens opostas de um grande rio amazônico acumulam diferenças até não cruzarem mais. Esse é um caso de:', ['especiação alopátrica.', 'especiação simpátrica.', 'seleção artificial.', 'irradiação sem isolamento.', 'hibridação.'], 'A barreira física interrompe o fluxo gênico. Wallace já notava o papel dos rios na distribuição das espécies.'],
  ['A frase “o ser humano veio do chimpanzé” está errada porque:', ['as duas espécies descendem de um ancestral comum.', 'o ser humano não tem parentesco com outros primatas.', 'o chimpanzé é que veio do ser humano.', 'os fósseis provam que as espécies não mudam.', 'o ser humano surgiu antes de todos os primatas.'], 'As linhagens se separaram há alguns milhões de anos. O chimpanzé atual também passou por evolução.'],
]);
assunto('bi12', 'ce', 'Ecologia, biomas e biodiversidade amazônica', 'ecolog prbi cien2 meioam geoam', 'b_odu b_sal fear b_ama', `
# Energia e matéria
Pirâmides: de números e de biomassa podem ser invertidas; a de ENERGIA nunca. Em média, cerca de 10% da energia passa ao nível seguinte.
- Produtividade bruta: tudo o que é produzido. LÍQUIDA: bruta menos respiração.
# Populações
Potencial biótico e RESISTÊNCIA do meio. Crescimento em S até a CAPACIDADE DE SUPORTE.
# Comunidades
- Mutualismo, protocooperação, comensalismo, inquilinismo.
- Competição, predação, parasitismo, amensalismo.
- Princípio de GAUSE: duas espécies com o mesmo nicho não convivem por muito tempo.
- ESPÉCIE-CHAVE: pouca quantidade, muito efeito. ESPÉCIE INVASORA: causa dano fora da sua área.
# Sucessão
Primária: lugar sem vida anterior. Secundária: roça abandonada. Na comunidade CLÍMAX, produção e respiração quase se igualam. Por isso, a Amazônia NÃO é o “pulmão do mundo”: consome quase todo o oxigênio que produz. O seu valor está no carbono, na água e na diversidade.
# Ciclos
- Carbono. NITROGÊNIO: fixação, nitrificação, assimilação, DESNITRIFICAÇÃO (volta ao ar).
- Fósforo: vem das rochas; sem fase gasosa importante.
# Ambientes da Amazônia
- TERRA FIRME: maior diversidade. Castanheira.
- VÁRZEA: água barrenta, fértil. Sumaúma.
- IGAPÓ: água preta. Vitória-régia, camu-camu.
- CAMPINARANA: solo de areia, árvores finas.
# Ameaças
Fragmentação e EFEITO DE BORDA, caça, fogo, mercúrio, biopirataria.
> Pirâmide de energia nunca é invertida. Guarde essa.`, [
  ['A expressão “pulmão do mundo” para a Amazônia é inadequada porque a floresta madura:', ['consome na respiração quase todo o oxigênio que produz.', 'não realiza fotossíntese durante o dia e, por isso, só libera gás carbônico.', 'produz apenas gás carbônico.', 'libera mais oxigênio do que os oceanos.', 'deixou de crescer no século XX.'], 'O saldo é próximo de zero. A importância está no estoque de carbono, no ciclo da água e na biodiversidade.'],
  ['A pirâmide de energia nunca pode ser invertida porque:', ['parte da energia se perde em cada nível trófico.', 'os produtores são sempre mais numerosos.', 'os predadores são sempre maiores.', 'a energia é reciclada pelos decompositores.', 'a biomassa aumenta em direção ao topo.'], 'A energia é dissipada como calor. Uma árvore com milhares de insetos inverte a de números, mas não a de energia.'],
  ['O processo realizado por bactérias que devolve o nitrogênio ao ar na forma de N₂ é a:', ['desnitrificação.', 'nitrificação.', 'fixação biológica.', 'amonificação.', 'assimilação.'], 'A fixação faz o caminho contrário. A nitrificação transforma amônia em nitrito e nitrato.'],
  ['Uma área de floresta foi dividida em pequenos fragmentos por pastagens. Nas bordas, espera-se:', ['mais vento, luz e calor, com morte de árvores sensíveis.', 'aumento da umidade e das espécies do interior da mata.', 'nenhuma mudança, se a área total for mantida.', 'maior proteção contra o fogo.', 'aparecimento imediato de uma comunidade clímax.'], 'É o efeito de borda. Muitos fragmentos pequenos têm mais borda do que um grande de mesma área.'],
  ['A floresta alagada por águas pretas, ácidas e pobres em nutrientes, é chamada de:', ['igapó.', 'várzea.', 'terra firme.', 'campinarana.', 'mangue.'], 'A várzea recebe água barrenta, rica em sedimentos dos Andes, e por isso é mais fértil.'],
]);
assunto('bi13', 'ce', 'Ensino de Biologia, experimentação e BNCC', 'ambi bncc rcp418 rceb224 cien1', 'b_kra bnccd bncc18 rcam l149', `
# Para que ensinar Biologia
ALFABETIZAÇÃO BIOLÓGICA. Krasilchik fala em quatro níveis:
- NOMINAL: reconhece o termo, sem saber o que significa.
- FUNCIONAL: define, mas não entende.
- ESTRUTURAL: explica com as próprias palavras.
- MULTIDIMENSIONAL: aplica a problemas reais e liga a outras áreas.
# Modalidades didáticas
Aula expositiva, discussão, demonstração, aula prática, excursão, simulação, projeto. Nenhuma é melhor sempre: depende do objetivo.
# Aula prática
Não é só confirmar o livro. Níveis de abertura: quanto mais o ALUNO define problema, método e conclusão, mais investigativa.
Sem laboratório, também se faz: cozinha, quintal, igarapé. Cuidados: risco, descarte, e ÉTICA com animais (a Lei nº 11.794/2008 restringe o uso em ensino).
# BNCC no Ensino Médio
Biologia integra a área de CIÊNCIAS DA NATUREZA E SUAS TECNOLOGIAS, com Física e Química. Três competências específicas:
- Matéria e energia: analisar fenômenos e propor ações.
- VIDA, Terra e Cosmos: interpretar a dinâmica da vida e do Universo.
- Investigar situações-problema e comunicar.
Pela Lei nº 14.945/2024: 2.400 horas de formação geral básica, mais 600 de itinerário.
# Temas que pedem cuidado
- Evolução: é teoria científica, com muitas evidências. “Teoria” não é palpite. Não se debate crença de aluno; ensina-se ciência com respeito.
- Sexualidade e raça: base científica e respeito.
- Notícias falsas sobre vacinas: analisar fonte e dados.
> Modelos e analogias ajudam, mas têm limites. “A célula é uma fábrica” precisa ser discutida.`, [
  ['Uma aluna usa o que aprendeu sobre ecologia para analisar o efeito de um garimpo no rio da comunidade e propor ações. Pela classificação citada por Krasilchik, ela está no nível:', ['multidimensional.', 'nominal.', 'funcional.', 'estrutural.', 'memorístico.'], 'Ela aplica o conhecimento a um problema real e o liga a outras áreas. No estrutural, explicaria com as próprias palavras.'],
  ['Na frase “a evolução é só uma teoria”, o professor deve esclarecer que, na ciência, teoria é:', ['explicação ampla, apoiada em muitas evidências.', 'palpite que ainda não foi testado e que vale tanto quanto qualquer opinião.', 'opinião pessoal de um cientista.', 'lei que nunca poderá ser revista.', 'crença aceita por votação.'], 'O sentido do dia a dia é diferente. A evolução se apoia em fósseis, DNA e observações atuais.'],
  ['Uma aula prática é mais investigativa quando:', ['os alunos participam da definição do problema e do método.', 'o roteiro traz o resultado que deve ser encontrado.', 'o professor faz o experimento, e a turma observa.', 'todos copiam a conclusão do quadro.', 'o material usado é caro e importado.'], 'O grau de abertura é o critério. Material simples permite ótimas investigações.'],
  ['Na BNCC do Ensino Médio, a Biologia:', ['integra a área de Ciências da Natureza, com Física e Química.', 'aparece como disciplina isolada, sem relação com outras.', 'pertence à área de Ciências Humanas.', 'só existe no itinerário técnico de saúde.', 'foi substituída por Educação Ambiental.'], 'A organização por área não extingue os componentes. Ela favorece o trabalho articulado.'],
  ['Circula no grupo da turma a mensagem de que “vacina muda o DNA”. A melhor proposta didática é:', ['verificar a fonte, estudar como a vacina age e produzir uma resposta com a turma.', 'proibir o assunto, para evitar polêmica.', 'ler a mensagem em voz alta e pedir que votem se é verdade.', 'repreender quem enviou, na frente de todos.', 'responder que cada um acredita no que quiser.'], 'A investigação da notícia ensina biologia e leitura crítica. Fato científico não se decide por votação.'],
]);
PROVA.dbi = { ap: 'prbi ambi bcel genet ecolog bncc cien1 cien2 meioam', mais: 'pg3' };
