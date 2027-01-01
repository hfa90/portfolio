// Conhecimentos específicos do Nutricionista (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
//LIVROS
Object.assign(SUP.materiais, { fnde4: ['Resolução CD/FNDE nº 4/2026: regras da merenda (PNAE)','FNDE','Texto da norma em PDF','https://www.gov.br/fnde/pt-br/acesso-a-informacao/legislacao/resolucoes/2026/resolucao-cd_fnde-no-4-de-26-de-fevereiro-de-2026.pdf'], fnde17: ['Resolução CD/FNDE nº 17/2026: mudanças na merenda','FNDE, Diário Oficial','Texto da norma em PDF','https://rebrae.com.br/wp-content/uploads/2026/10/RESOLUCAO-CD_FNDE-No-17-DE-22-DE-OUTUBRO-DE-2026-RESOLUCAO-CD_FNDE-No-17-DE-22-DE-OUTUBRO-DE-2026-DOU-Imprensa-Nacional.pdf'], guiapop: ['Guia alimentar para a população brasileira','Ministério da Saúde, 2ª edição','Livro em PDF','https://bvsms.saude.gov.br/bvs/publicacoes/guia_alimentar_populacao_brasileira_2ed.pdf'], guia2: ['Guia alimentar para crianças brasileiras menores de 2 anos','Ministério da Saúde, 2019','Livro em PDF','https://www.gov.br/saude/pt-br/composicao/saps/promocao-da-saude/guias-alimentares/publicacoes/guia_da_crianca_2019.pdf'], rdc216: ['RDC nº 216/2004: boas práticas para serviços de alimentação','Anvisa','Texto da norma','https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2004/res0216_15_09_2004.html'], l11947: ['Lei nº 11.947/2009: alimentação escolar','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/lei/2009/lei-11947-16-junho-2009-588910-normaatualizada-pl.pdf'], marcoean: ['Marco de referência de educação alimentar e nutricional','Ministério do Desenvolvimento Social','Livro em PDF','https://www.mds.gov.br/webarquivos/publicacao/seguranca_alimentar/marco_EAN.pdf'], cfn600: ['Resolução CFN nº 600/2018: áreas de atuação do nutricionista','Conselho Federal de Nutrição','Texto da norma','https://cfn.org.br/wp-content/uploads/resolucoes/Res_600_2018.htm'], sisvan: ['Orientações para coleta e análise de dados antropométricos','Ministério da Saúde, Sisvan','Livro em PDF','https://bvsms.saude.gov.br/bvs/publicacoes/orientacoes_coleta_analise_dados_antropometricos.pdf'], fasc5: ['Guia alimentar na orientação do adolescente, fascículo 5','Ministério da Saúde e USP','Livro em PDF','https://bvsms.saude.gov.br/bvs/publicacoes/protocolos_guia_alimentar_fasciculo5.pdf'] });
Object.assign(SUP.pdfs, { fnde4: [55,'aqui','texto oficial'], fnde17: [8,'aqui','texto oficial'], guiapop: [158,'aqui','Creative Commons BY-NC-SA 4.0'], guia2: [265,'aqui','Creative Commons BY-NC-SA 4.0'], l11947: [12,'aqui','texto oficial de lei'], marcoean: [36,'fora','disponível no site oficial'], sisvan: [72,'fora','reprodução permitida com a fonte'], fasc5: [28,'aqui','Creative Commons BY-NC-SA 4.0'] });
Object.assign(OBRAS, { o_abr: ['Abreu, Spinelli e Pinto. Gestão de unidades de alimentação e nutrição', ''], o_orn: ['Ornellas, Lieselotte. Técnica dietética: seleção e preparo de alimentos', ''], o_phi: ['Philippi, Sonia. Nutrição e técnica dietética', ''], o_rdc: ['ANVISA. Resolução RDC nº 216/2004: boas práticas para serviços de alimentação', 'rdc216'], o_sil: ['Silva Júnior, E. A. Manual de controle higiênico-sanitário em serviços de alimentação', ''], o_bio: ['Cozzolino, Silvia. Biodisponibilidade de nutrientes', ''], o_bas: ['Cozzolino e Cominetti. Bases bioquímicas e fisiológicas da nutrição', ''], o_pad: ['Padilha e Accioly. Nutrição clínica aplicada à pediatria', ''], o_gal: ['Ministério da Saúde. Guia alimentar para a população brasileira', 'guiapop'], o_g2: ['Ministério da Saúde. Guia alimentar para crianças brasileiras menores de 2 anos', 'guia2'], o_ean: ['MDS. Marco de referência de educação alimentar e nutricional', 'marcoean'], o_sis: ['Ministério da Saúde. Orientações para a coleta e análise de dados antropométricos (SISVAN)', 'sisvan'], o_119: ['Lei nº 11.947/2009: alimentação escolar', 'l11947'], o_fnd: ['Resolução CD/FNDE nº 4/2026, alterada pela nº 17/2026', 'fnde4 fnde17'], o_cfn: ['Conselho Federal de Nutricionistas. Resoluções nº 599/2018 e nº 600/2018', 'cfn600'], o_blh: ['ANVISA. Resolução RDC nº 918/2024: bancos de leite humano', ''] });

assunto('nu1', 'ce', 'Administração de serviços de alimentação', 'rdc216', 'o_abr o_orn', `
# UNIDADE DE ALIMENTAÇÃO E NUTRIÇÃO (UAN)
Produz e distribui refeições seguras, adequadas e no custo previsto.
# CARDÁPIO
É o ponto de partida: define compra, equipamento, equipe e custo.
- Planejar: público, necessidade nutricional, hábito, SAFRA, orçamento, equipe, equipamento.
- PER CAPITA: quantidade por pessoa. Líquido é sem as sobras do preparo; bruto é o que se compra.
# FATORES que a prova calcula
- FATOR DE CORREÇÃO (FC) = PESO BRUTO ÷ PESO LÍQUIDO. Mostra a perda na limpeza.
- FATOR DE COCÇÃO = peso cozido ÷ peso cru limpo. Maior que 1: ganhou água (arroz). Menor que 1: perdeu (carne).
- Compra = per capita líquido × FC × número de refeições.
# COMPRAS E ESTOQUE
- Especificar bem: tipo, embalagem, validade, temperatura.
- RECEBER: conferir quantidade, validade, aspecto e temperatura. Perecível primeiro.
- PVPS (ou PEPS): PRIMEIRO QUE VENCE, primeiro que sai.
- Estoque mínimo, máximo e ponto de pedido.
- Estocar sobre estrado ou prateleira, longe da parede. Produto de limpeza em outro lugar.
# ÁREA FÍSICA
FLUXO contínuo, sem cruzar o cru com o pronto: recebimento, estoque, pré-preparo, preparo, distribuição, higienização e lixo.
Piso e parede lisos, laváveis; luz protegida; janela com tela; lavatório só para as mãos.
# DISTRIBUIÇÃO
Centralizada: prepara e serve no mesmo lugar. Transportada: pede controle de tempo e temperatura.
# RESTO E SOBRA
- RESTO-INGESTA: o que ficou no prato. SOBRA: o que foi feito e não foi servido.
- Resto alto: preparo, porção ou aceitação ruim.
> Fator de correção nunca é menor que 1. Se deu menor, você inverteu a conta.`, [
  ['O per capita líquido de abóbora é 80 g e o fator de correção é 1,25. Para 300 alunos, a compra deve ser de:', ['30 kg.', '24 kg.', '19,2 kg.', '37,5 kg.', '12,5 kg.'], '80 × 1,25 = 100 g por aluno. Vezes 300, dá 30.000 g, ou 30 kg. Os 24 kg esquecem a perda na limpeza.'],
  ['De 10 kg de cenoura comprada, sobraram 8 kg limpos. O fator de correção é:', ['1,25', '0,80', '2,00', '1,80', '0,20'], 'Peso bruto dividido pelo líquido: 10 ÷ 8 = 1,25. O 0,80 é a conta invertida.'],
  ['No almoxarifado, chegou um lote de leite que vence antes do que já estava lá. Pelo sistema PVPS, deve sair primeiro:', ['o lote novo, que vence antes.', 'o lote antigo, que chegou antes.', 'qualquer um, pois é o mesmo produto.', 'o de maior volume.', 'o que estiver mais perto da porta.'], 'PVPS olha a validade, não a data de chegada.'],
  ['O fluxo correto na cozinha da escola deve:', ['evitar o cruzamento entre alimentos crus e prontos.', 'levar o lixo pela área de distribuição.', 'guardar produto de limpeza junto dos grãos.', 'fazer o pré-preparo da carne na mesa de servir.', 'usar a pia de verduras para lavar as mãos.'], 'O caminho em um só sentido impede a contaminação cruzada.'],
  ['Depois do almoço, a balança mostrou muita comida deixada nos pratos. Esse indicador é o:', ['resto-ingesta.', 'fator de cocção.', 'per capita bruto.', 'ponto de pedido.', 'estoque mínimo.'], 'Resto é o que foi servido e não foi comido. A sobra nem chegou ao prato.']
]);
assunto('nu2', 'ce', 'Técnica dietética', 'guiapop', 'o_orn o_phi', `
# Conceito
Estuda as mudanças do alimento no preparo, para manter nutrientes, sabor, segurança e economia.
# CARACTERÍSTICAS ORGANOLÉPTICAS (sensoriais)
Cor, odor, sabor, textura, aparência.
# PRÉ-PREPARO
Limpar, separar, cortar, misturar, deixar de molho (REMOLHO do feijão reduz o tempo de cozimento e os fitatos).
# CALOR
- ÚMIDO: água ou vapor. VAPOR perde menos vitamina que a fervura.
- SECO: assar, grelhar, fritar.
- MISTO: refogar e depois juntar líquido, como no guisado.
# O QUE ACONTECE
- Proteína: DESNATURAÇÃO e coagulação. Ovo, carne.
- Amido: GELATINIZAÇÃO, incha em água quente. RETROGRADAÇÃO: endurece ao esfriar, como o pão dormido.
- Amido em calor seco: DEXTRINIZAÇÃO. Torrada.
- REAÇÃO DE MAILLARD: açúcar + aminoácido, cor dourada.
- CARAMELIZAÇÃO: só açúcar.
- Gordura muito aquecida: ponto de fumaça, ACROLEÍNA.
# CARNES
Cortes macios: calor seco. Duros, com muito colágeno: CALOR ÚMIDO e longo, que vira GELATINA.
# VEGETAIS
- CLOROFILA (verde): ácido escurece. Cozinhar rápido, sem tampa no início.
- CAROTENOIDES (amarelo, laranja): estáveis ao calor, ligados à gordura.
- ANTOCIANINAS (roxo): vermelho no ácido, azulado no básico.
- Vitamina C e as do complexo B saem na água. Corte grande, pouca água, tempo curto; aproveite o caldo.
# OVOS, LEITE E GRÃOS
- Ovo: agente de liga, de crescimento e de cor. Fresco afunda na água.
- Leguminosa + cereal: arroz com feijão. O arroz tem pouca LISINA; o feijão, pouca METIONINA. Um completa o outro.
> Carne dura pede água e tempo. Verdura pede pouca água e pouco tempo.`, [
  ['O arroz com feijão forma uma proteína de melhor qualidade porque:', ['cada um traz o aminoácido que falta ao outro.', 'os dois têm a mesma composição de aminoácidos.', 'o arroz é rico em lisina e o feijão, em vitamina C.', 'o cozimento cria aminoácidos novos.', 'o feijão perde todo o amido quando cozido.'], 'O cereal é pobre em lisina e a leguminosa, em metionina. Juntos, os dois se completam.'],
  ['Para manter mais vitamina C na couve, o melhor preparo é:', ['cozinhar no vapor por pouco tempo.', 'ferver em muita água e jogar a água fora.', 'picar bem fino e deixar de molho.', 'cozinhar duas vezes.', 'cortar na véspera e guardar na água.'], 'A vitamina C se dissolve na água e se perde com calor e ar. Vapor e tempo curto reduzem a perda.'],
  ['O músculo bovino, rico em colágeno, fica macio quando é preparado:', ['em calor úmido e por tempo longo.', 'na grelha, por poucos minutos.', 'frito em óleo muito quente.', 'assado sem líquido e em forno alto.', 'cru, com sal grosso.'], 'O colágeno vira gelatina na água quente. Calor seco e rápido é para cortes macios.'],
  ['A cor dourada do pão ao assar vem principalmente da reação entre açúcares e aminoácidos, chamada:', ['reação de Maillard.', 'gelatinização.', 'retrogradação.', 'sinérese.', 'hidrogenação.'], 'Na caramelização, só o açúcar participa. Na de Maillard entra a proteína.'],
  ['Ao juntar limão ao cozimento do brócolis, ele fica marrom-esverdeado porque o ácido altera:', ['a clorofila.', 'o caroteno.', 'a antocianina.', 'o licopeno.', 'a hemoglobina.'], 'Em meio ácido, a clorofila perde o magnésio e vira feofitina, de cor escura.']
]);
assunto('nu3', 'ce', 'Boas práticas: a RDC nº 216/2004', 'rdc216', 'o_rdc o_sil', `
# Para quem vale
Serviços de alimentação: cantinas, bufês, cozinhas INSTITUCIONAIS, restaurantes. Inclui a cozinha da escola.
# DOCUMENTOS
- MANUAL DE BOAS PRÁTICAS: descreve como o serviço trabalha.
- POP (Procedimento Operacional Padronizado), QUATRO temas:
 - higienização de instalações, equipamentos e móveis;
 - controle de VETORES E PRAGAS;
 - higienização do RESERVATÓRIO DE ÁGUA;
 - higiene e saúde dos MANIPULADORES.
# TEMPERATURAS
- COCÇÃO: 70 ºC em todas as partes.
- Manter QUENTE: acima de 60 ºC, por até 6 HORAS.
- RESFRIAR: de 60 ºC a 10 ºC em até 2 HORAS.
- REFRIGERAR: abaixo de 5 ºC. A 4 ºC ou menos, dura até 5 DIAS.
- CONGELAR: -18 ºC ou menos.
- Óleo de fritura: até 180 ºC.
- DESCONGELAR: na geladeira, abaixo de 5 ºC, ou no micro-ondas, se for cozinhar logo. Não recongelar.
# ÁGUA
Potável. Reservatório higienizado a cada SEIS MESES.
# MANIPULADOR
- Afastado do preparo se tiver lesão ou sintoma de doença.
- Uniforme limpo, trocado todo dia; cabelo preso e protegido; sem barba, sem adorno, unha curta e sem esmalte.
- Lavar as mãos ao chegar, antes e depois de manipular, após ir ao banheiro e após interrupção.
- Não falar sem necessidade, cantar, assobiar, espirrar, comer ou mexer em dinheiro.
# RESPONSÁVEL
Precisa de CURSO com: contaminantes, doenças transmitidas por alimentos, manipulação higiênica e boas práticas.
# HORTIFRÚTI cru
Lavar, desinfetar com produto regularizado, enxaguar.
> 70 cozinha, 60 segura, 5 guarda, -18 congela.`, [
  ['O feijão pronto ficou no balcão térmico a 65 ºC. Pela RDC nº 216/2004, pode ser mantido assim por até:', ['6 horas.', '2 horas.', '12 horas.', '24 horas.', '8 horas.'], 'Conservação a quente: acima de 60 ºC por, no máximo, 6 horas.'],
  ['Para resfriar a sopa antes de levar à geladeira, a temperatura deve cair de 60 ºC a 10 ºC em até:', ['2 horas.', '6 horas.', '4 horas.', '30 minutos.', '12 horas.'], 'Nessa faixa as bactérias se multiplicam rápido. Panela rasa e banho de gelo ajudam.'],
  ['Não faz parte dos quatro POPs obrigatórios da RDC nº 216/2004:', ['a seleção de fornecedores.', 'o controle de pragas.', 'a higienização do reservatório de água.', 'a higiene e a saúde dos manipuladores.', 'a higienização de instalações e equipamentos.'], 'Os critérios de fornecedor ficam no Manual de Boas Práticas. Os POPs exigidos são os outros quatro.'],
  ['A merendeira pretende descongelar o frango em cima da pia, de um dia para o outro. A orientação correta é:', ['descongelar na geladeira, abaixo de 5 ºC.', 'manter na pia, mas coberto com pano.', 'usar água quente para ser mais rápido.', 'deixar ao sol por duas horas.', 'descongelar e congelar de novo o que sobrar.'], 'Fora da geladeira, a parte de fora esquenta e a bactéria cresce enquanto o centro ainda está gelado.'],
  ['O reservatório de água da escola deve ser higienizado, no máximo, a cada:', ['seis meses.', 'um mês.', 'dois anos.', 'um ano.', 'três anos.'], 'A limpeza deve ser registrada. Também é feita sempre que houver suspeita de contaminação.']
]);
assunto('nu4', 'ce', 'APPCC, contaminação e vigilância sanitária', 'rdc216', 'o_sil o_rdc', `
# PERIGOS
- BIOLÓGICOS: bactéria, vírus, parasita, toxina.
- QUÍMICOS: agrotóxico, produto de limpeza, metal.
- FÍSICOS: vidro, osso, pedra, metal.
CONTAMINAÇÃO CRUZADA: do cru para o pronto, pela mão, faca ou tábua.
# APPCC
Análise de Perigos e Pontos Críticos de Controle. Sistema PREVENTIVO, feito sobre as boas práticas. SETE PRINCÍPIOS:
- 1 ANALISAR os perigos e as medidas de controle;
- 2 achar os PONTOS CRÍTICOS (PCC);
- 3 fixar os LIMITES CRÍTICOS;
- 4 MONITORAR;
- 5 AÇÃO CORRETIVA;
- 6 VERIFICAR;
- 7 REGISTRAR.
PCC: etapa em que o controle é essencial para eliminar ou reduzir o perigo a nível aceitável. Ex.: cocção. Limite: 70 ºC no centro.
# DOENÇAS TRANSMITIDAS POR ALIMENTOS
- SALMONELLA: ovo cru, frango. Febre, diarreia.
- STAPHYLOCOCCUS AUREUS: mão, nariz, ferida. TOXINA resistente ao calor; vômito em poucas horas.
- CLOSTRIDIUM BOTULINUM: conserva caseira, palmito. Paralisia.
- CLOSTRIDIUM PERFRINGENS: carne feita em panela grande e esfriada devagar.
- BACILLUS CEREUS: arroz cozido fora da geladeira.
- ESCHERICHIA COLI: carne moída mal passada, água.
# SURTO
DUAS ou mais pessoas com sintomas parecidos após comer alimento da mesma origem. NOTIFICAR a vigilância. Guardar AMOSTRA da refeição ajuda a achar a causa.
# VIGILÂNCIA SANITÁRIA
Elimina, diminui e previne riscos à saúde. SNVS: ANVISA (coordena e regula), estados e municípios (fiscalizam). Portaria MS nº 1.428/1993: inspeção sanitária, boas práticas e APPCC. Faz visita, orienta, autua, interdita.
> Ação corretiva conserta o desvio. Verificação confere se o sistema funciona.`, [
  ['Em uma cozinha com APPCC, medir a temperatura da carne a cada lote e comparar com 70 ºC corresponde a:', ['monitorar o ponto crítico.', 'analisar os perigos.', 'definir a medida corretiva.', 'verificar todo o sistema.', 'registrar o fornecedor.'], 'Monitorar é observar e medir na hora. O valor de 70 ºC é o limite crítico.'],
  ['O termômetro marcou 62 ºC no centro do frango, abaixo do limite. Voltar a panela ao fogo até 70 ºC é:', ['ação corretiva.', 'verificação.', 'análise de perigo.', 'limite crítico.', 'plano de amostragem.'], 'Limite não atingido pede ação corretiva imediata, com registro do que foi feito.'],
  ['Um manipulador com ferida na mão preparou salpicão. Duas horas depois, vários alunos vomitaram. O agente mais provável é:', ['Staphylococcus aureus.', 'Clostridium botulinum.', 'Salmonella.', 'Giardia.', 'vírus da hepatite A.'], 'Começo rápido, com vômito, e ferida na mão apontam para a toxina estafilocócica. Os outros levam mais tempo.'],
  ['Cortar o frango cru e, com a mesma faca sem lavar, picar a salada é exemplo de:', ['contaminação cruzada.', 'perigo físico.', 'retrogradação.', 'contaminação de origem química.', 'limite crítico.'], 'A faca levou bactéria do cru para o alimento que não vai ao fogo.'],
  ['O sistema APPCC se caracteriza por ser:', ['preventivo, com foco nas etapas do processo.', 'punitivo, com foco em multas.', 'baseado só na análise do produto final.', 'restrito às indústrias de bebidas.', 'um substituto das boas práticas.'], 'Ele age antes do problema. As boas práticas são a base, não algo que ele dispensa.']
]);
assunto('nu5', 'ce', 'Alimentação, leis de Escudero e Guia Alimentar', 'guiapop', 'o_gal o_phi', `
# Conceitos
- ALIMENTAÇÃO: ato VOLUNTÁRIO, escolher e comer. NUTRIÇÃO: processo INVOLUNTÁRIO, o corpo usa os nutrientes.
- ALIMENTO: o que se come. NUTRIENTE: o que ele traz.
# LEIS DA ALIMENTAÇÃO (Pedro Escudero, 1937)
- QUANTIDADE: suficiente para a energia.
- QUALIDADE: completa, com todos os nutrientes.
- HARMONIA: proporção entre eles.
- ADEQUAÇÃO: de acordo com a pessoa: idade, saúde, cultura, dinheiro.
# DIETAS
NORMAL ou geral: sem restrição. Com mudança de consistência: branda, pastosa, LÍQUIDA COMPLETA, líquida restrita. Com mudança de composição: sem glúten, hipossódica, hipoproteica.
Avaliar: recordatório de 24 horas, registro alimentar, questionário de frequência.
# GUIA ALIMENTAR (2014)
Olha para o alimento, para a refeição e para o modo de comer. Classificação NOVA, pelo grau de PROCESSAMENTO:
- IN NATURA ou MINIMAMENTE PROCESSADO: fruta, arroz, feijão, leite, carne fresca, farinha. BASE da alimentação.
- INGREDIENTE CULINÁRIO: óleo, sal, açúcar, manteiga. Pequenas quantidades.
- PROCESSADO: alimento + sal, açúcar ou óleo. Queijo, pão simples, sardinha em lata, fruta em calda. LIMITAR.
- ULTRAPROCESSADO: formulação industrial com aditivos. Refrigerante, biscoito recheado, macarrão instantâneo, salsicha. EVITAR.
REGRA DE OURO: prefira sempre alimentos in natura ou minimamente processados e preparações culinárias a ultraprocessados.
# COMO COMER
Com regularidade e atenção, em ambiente apropriado e em companhia.
# DEZ PASSOS
Incluem cozinhar, planejar o tempo, comprar em feira e ser crítico com a publicidade.
> Pão do padeiro, de farinha, água, sal e fermento: processado. Pão de forma com emulsificante: ultraprocessado.`, [
  ['Segundo o Guia Alimentar para a População Brasileira, a sardinha em lata, feita de peixe, óleo e sal, é alimento:', ['processado.', 'ultraprocessado.', 'in natura.', 'minimamente processado.', 'ingrediente culinário.'], 'Alimento de verdade com adição de sal ou óleo é processado. O ultraprocessado é uma formulação com aditivos.'],
  ['A lei de Escudero que manda considerar idade, cultura, estado de saúde e renda é a da:', ['adequação.', 'quantidade.', 'qualidade.', 'harmonia.', 'variedade.'], 'Harmonia é a proporção entre nutrientes. Adequação é servir à pessoa certa.'],
  ['A regra de ouro do Guia Alimentar orienta a:', ['preferir alimentos in natura, minimamente processados e preparações culinárias a ultraprocessados.', 'contar as calorias de cada refeição e anotar o total.', 'trocar o arroz com feijão por barras enriquecidas e bebidas com vitaminas.', 'retirar todo óleo, sal e açúcar da cozinha.', 'comer seis vezes ao dia em porções iguais.'], 'O Guia olha para o processamento e para a comida de verdade, não só para nutrientes.'],
  ['A digestão e a absorção fazem parte da nutrição porque são processos:', ['involuntários.', 'voluntários.', 'culturais.', 'aprendidos na infância.', 'dependentes da vontade da pessoa.'], 'Escolher e comer é alimentação. O que o corpo faz depois já é nutrição.'],
  ['É exemplo de alimento minimamente processado:', ['o feijão seco empacotado.', 'o biscoito recheado.', 'o queijo.', 'o açúcar refinado.', 'o refresco em pó.'], 'Foi limpo, seco e embalado, sem adição de nada. Queijo é processado; açúcar, ingrediente culinário.']
]);
assunto('nu6', 'ce', 'Macronutrientes e energia', 'guiapop', 'o_bas', `
# ENERGIA por grama
- CARBOIDRATO: 4 kcal. PROTEÍNA: 4 kcal. LIPÍDIO: 9 kcal. (Álcool: 7.)
# CARBOIDRATOS
- Monossacarídeos: GLICOSE, frutose, galactose.
- Dissacarídeos: SACAROSE (glicose + frutose), LACTOSE (glicose + galactose), maltose.
- Polissacarídeos: amido, GLICOGÊNIO, fibras.
- Digestão: AMILASE na boca e no pâncreas; lactase e sacarase no intestino.
- FIBRA SOLÚVEL: aveia, fruta; forma gel e ajuda no colesterol. INSOLÚVEL: farelo; aumenta o bolo fecal.
# PROTEÍNAS
Formadas por aminoácidos. ESSENCIAIS: o corpo não fabrica. Constroem tecido, enzima, anticorpo.
- ALTO VALOR BIOLÓGICO: carne, ovo, leite. Vegetais se completam entre si.
- Digestão: PEPSINA no estômago, TRIPSINA no intestino.
- BALANÇO NITROGENADO positivo: crescimento, gestação.
# LIPÍDIOS
Energia, membrana, hormônios e transporte das vitaminas A, D, E e K.
- SATURADOS: animal, coco. INSATURADOS: azeite, peixe, castanha.
- ESSENCIAIS: linoleico (ÔMEGA-6) e linolênico (ÔMEGA-3).
- TRANS industrial: sobe o LDL e baixa o HDL.
- Digestão: BILE emulsifica; LIPASE do pâncreas quebra. Vão pela linfa em QUILOMÍCRONS.
# ABSORÇÃO
Quase toda no INTESTINO DELGADO. Água e sais: também no grosso. Vitamina B12 e sais biliares: ÍLEO.
# METABOLISMO
- Jejum: GLICOGENÓLISE (glicogênio do fígado), depois GLICONEOGÊNESE (glicose a partir de aminoácido) e cetose.
- INSULINA guarda. GLUCAGON libera.
# GASTO ENERGÉTICO
Metabolismo basal (maior parte), atividade física e efeito térmico dos alimentos.
> Conta clássica: 50 g de carboidrato, 10 de proteína e 10 de gordura dão 200 + 40 + 90 = 330 kcal.`, [
  ['Uma merenda tem 60 g de carboidrato, 15 g de proteína e 10 g de lipídio. O valor energético é:', ['390 kcal', '340 kcal', '425 kcal', '300 kcal', '765 kcal'], '60×4 = 240; 15×4 = 60; 10×9 = 90. Soma: 390 kcal. Os 340 usam 4 kcal para a gordura.'],
  ['A lactose é formada por:', ['glicose e galactose.', 'glicose e frutose.', 'duas moléculas de glicose.', 'frutose e galactose.', 'várias moléculas de amido.'], 'Glicose com frutose é sacarose. Duas glicoses formam a maltose.'],
  ['Nas primeiras horas de jejum, o fígado mantém a glicose do sangue por meio da:', ['glicogenólise.', 'glicogênese.', 'lipogênese.', 'síntese de proteína.', 'fermentação da fibra.'], 'O glicogênio é quebrado. Com o jejum longo, entra a gliconeogênese, a partir de aminoácidos.'],
  ['A bile participa da digestão das gorduras porque:', ['emulsifica, separando a gordura em gotas pequenas.', 'quebra as proteínas em aminoácidos.', 'transforma a gordura em glicose.', 'absorve as vitaminas do complexo B.', 'neutraliza a ação da lipase pancreática.'], 'A bile não é enzima. Ela aumenta a área de contato para a lipase trabalhar.'],
  ['São ácidos graxos essenciais, que precisam vir da alimentação:', ['o linoleico e o alfa-linolênico.', 'o palmítico e o esteárico.', 'o láurico e o mirístico.', 'o oleico e o palmítico.', 'o butírico e o acético.'], 'São o ômega-6 e o ômega-3. Os outros o corpo consegue produzir ou dispensar.']
]);
assunto('nu7', 'ce', 'Vitaminas, minerais e biodisponibilidade', 'guiapop guia2', 'o_bio o_bas', `
# BIODISPONIBILIDADE
Parte do nutriente ingerido que o corpo absorve e usa.
# VITAMINAS LIPOSSOLÚVEIS: A, D, E, K
Ficam guardadas; em excesso, podem ser tóxicas.
- A: visão, defesa. Falta: CEGUEIRA NOTURNA, xeroftalmia. Fígado, ovo, abóbora, buriti, pupunha, tucumã.
- D: absorção do cálcio. Falta: RAQUITISMO. Sol.
- E: antioxidante. K: COAGULAÇÃO.
# HIDROSSOLÚVEIS: C e complexo B
- C: colágeno, ferro. Falta: ESCORBUTO. Camu-camu, acerola, caju.
- B1 (tiamina): BERIBÉRI. B3 (niacina): PELAGRA.
- B9 (FOLATO): divisão celular; falta na gestação: defeito do TUBO NEURAL.
- B12: só em alimento animal. Falta: anemia MEGALOBLÁSTICA e dano nos nervos.
# MINERAIS
- CÁLCIO: osso, músculo. FERRO: transporte de oxigênio. ZINCO: crescimento, defesa, paladar.
- IODO: hormônio da tireoide; falta: BÓCIO. SAL IODADO. POTÁSSIO e SÓDIO: água e pressão.
# FERRO
- HEME: carnes, peixe, miúdos. Absorção ALTA.
- NÃO HEME: feijão, folhas escuras, ovo. Absorção baixa e variável.
- AJUDAM: VITAMINA C, carne.
- ATRAPALHAM: FITATO (grão), POLIFENOL (café, chá), CÁLCIO.
- Anemia ferropriva: MICROCÍTICA e hipocrômica.
# OUTRAS INTERAÇÕES
- Vitamina D ajuda o cálcio. OXALATO (espinafre) atrapalha.
- Gordura ajuda A, D, E, K.
- Cálcio em excesso atrapalha ferro e zinco.
- Remolho e germinação reduzem o fitato.
# PROGRAMAS
Suplementação de ferro e de vitamina A, NutriSUS, fortificação da farinha com FERRO E ÁCIDO FÓLICO.
> Feijão com laranja, sim. Feijão com café logo depois, não.`, [
  ['Para aumentar o aproveitamento do ferro do feijão na merenda, a melhor companhia é:', ['laranja.', 'leite.', 'café.', 'chá-mate.', 'queijo.'], 'A vitamina C mantém o ferro não heme em forma fácil de absorver. Cálcio e polifenóis fazem o contrário.'],
  ['Uma criança não enxerga bem quando escurece. A deficiência a investigar é a de vitamina:', ['A.', 'C.', 'K.', 'B1.', 'B12.'], 'A cegueira noturna é um dos primeiros sinais. Fígado, ovo e frutos alaranjados da região ajudam.'],
  ['O ferro heme é encontrado:', ['nas carnes e nos miúdos.', 'no feijão e na lentilha.', 'na couve e no espinafre.', 'na farinha de trigo fortificada.', 'na rapadura e na castanha.'], 'É o ferro da hemoglobina e da mioglobina. Sua absorção é maior e sofre pouca interferência.'],
  ['Uma estudante vegana, sem suplemento há anos, tem anemia com hemácias grandes. A falta mais provável é de:', ['vitamina B12.', 'ferro.', 'vitamina C.', 'iodo.', 'vitamina K.'], 'A B12 vem de alimento animal. Hemácia grande é anemia megaloblástica; a da falta de ferro tem hemácia pequena.'],
  ['O ácido fólico é recomendado antes e no início da gestação para prevenir:', ['defeitos do tubo neural.', 'o bócio do bebê.', 'o raquitismo materno.', 'a cegueira noturna.', 'o escorbuto.'], 'O tubo neural se fecha nas primeiras semanas, muitas vezes antes de a mulher saber da gravidez.']
]);
assunto('nu8', 'ce', 'Gestação, lactação e primeiros dois anos', 'guia2', 'o_g2 o_pad', `
# GESTAÇÃO
- Peso: ganho recomendado depende do IMC ANTES da gravidez. Baixo peso ganha mais; obesidade, menos.
- Atenção a FERRO, FOLATO, cálcio, iodo, proteína. Ferro e ácido fólico fazem parte da suplementação.
- Náusea: refeições pequenas e frequentes. Evitar álcool, carne e ovo crus; café com moderação.
- Diabetes gestacional e pressão alta pedem acompanhamento.
# LACTAÇÃO
Gasta mais energia que a gestação. Beber água, comer variado.
# ALEITAMENTO MATERNO
- EXCLUSIVO até os 6 MESES. Nem água, nem chá.
- Com outros alimentos, até 2 ANOS OU MAIS.
- COLOSTRO: primeiros dias, rico em proteína e ANTICORPOS. Leite do fim da mamada tem mais gordura.
- PROLACTINA produz. OCITOCINA ejeta.
- LIVRE DEMANDA. Boa pega: boca aberta, lábio virado para fora, queixo no peito, mais aréola em cima.
# ALIMENTAÇÃO COMPLEMENTAR (6 meses)
- Comida da família, amassada com o GARFO, nunca liquidificada nem peneirada.
- Todos os grupos: cereal ou raiz, feijão, legumes e verduras, carne ou ovo, fruta.
- Aos 6 meses: almoço e lanches de fruta. Aos 7, entra o jantar.
- SEM AÇÚCAR até os 2 anos. Sem ultraprocessado. MEL não, antes de 1 ano: risco de BOTULISMO.
- Água nos intervalos. Respeitar fome e saciedade.
# BAIXO PESO ao nascer
- Abaixo de 2.500 g. MUITO BAIXO: abaixo de 1.500 g. PREMATURO: antes de 37 semanas.
- Leite da própria mãe é a primeira escolha. MÉTODO CANGURU: pele a pele.
# CRIANÇA NÃO AMAMENTADA
Fórmula infantil é a opção indicada antes dos 6 meses, com orientação de profissional.
> Açúcar só depois dos 2 anos. Mel só depois de 1. Água só depois dos 6 meses.`, [
  ['A creche pergunta se pode dar chá a um bebê de 4 meses que só mama no peito. A orientação é:', ['não oferecer nada além do leite materno até os 6 meses.', 'oferecer chá sem açúcar nos dias quentes.', 'oferecer água uma vez ao dia.', 'trocar uma mamada por suco natural.', 'dar papa de fruta para reforçar.'], 'O leite materno tem toda a água de que o bebê precisa, mesmo em lugar quente.'],
  ['Segundo o Guia Alimentar para menores de 2 anos, a comida do bebê de 6 meses deve ser:', ['amassada com o garfo.', 'batida no liquidificador.', 'peneirada até ficar lisa.', 'feita só de caldo de carne.', 'adoçada para aceitar melhor.'], 'O bebê precisa aprender a mastigar. Batida ou peneirada, a comida perde textura e fibra.'],
  ['O mel não deve ser dado antes de 1 ano por causa do risco de:', ['botulismo intestinal.', 'escorbuto.', 'raquitismo.', 'anemia megaloblástica.', 'pelagra.'], 'O intestino do bebê ainda não impede que o esporo da bactéria cresça e produza toxina.'],
  ['O hormônio responsável pela saída do leite durante a mamada é:', ['a ocitocina.', 'a insulina.', 'o cortisol.', 'a tiroxina.', 'o glucagon.'], 'A prolactina cuida da produção. A ocitocina, da ejeção; dor e estresse podem atrapalhar.'],
  ['O ganho de peso recomendado na gestação é definido principalmente:', ['pelo IMC antes da gravidez.', 'pela altura do pai.', 'pelo sexo do bebê.', 'pela idade da avó materna.', 'pelo apetite no primeiro trimestre.'], 'Quem começa com baixo peso deve ganhar mais. Quem começa com obesidade, menos.']
]);
assunto('nu9', 'ce', 'Lactário, banco de leite e desnutrição infantil', 'guia2', 'o_blh o_pad', `
# LACTÁRIO
Setor que prepara, guarda e distribui FÓRMULAS INFANTIS e outras preparações para crianças pequenas.
- Separar área SUJA (recepção, lavagem de mamadeira) e área LIMPA (preparo). Fluxo em um só sentido.
- Paramentação: avental, touca, máscara; lavar mãos e antebraços. Acesso restrito.
- Água fervida, pelo menos a 70 ºC para reconstituir o pó: a fórmula em pó NÃO é estéril.
- Identificar: nome, conteúdo, volume, data, hora. Usar logo ou refrigerar por tempo curto.
- Sobra de mamadeira: DESCARTAR.
# BANCO DE LEITE HUMANO
Serviço ligado a hospital materno ou infantil. Coleta, seleciona, processa, controla a qualidade e distribui. Promove o ALEITAMENTO. RDC nº 918/2024 da ANVISA. Não pode VENDER leite.
- DOADORA: nutriz saudável, com excesso de leite, por vontade própria.
- PASTEURIZAÇÃO: 62,5 ºC por 30 MINUTOS.
- Leite cru: congelado, até 15 DIAS. Pasteurizado e congelado: até 6 MESES.
- Seleção: sujeira, cor, cheiro (flavor), ACIDEZ Dornic. CREMATÓCRITO: energia.
- Prioridade: prematuro e baixo peso internado.
# DESNUTRIÇÃO
Falta de energia e nutrientes, por causa biológica e social.
- MARASMO: falta de ENERGIA. Muito magro, pele e osso, “cara de velho”, sem edema.
- KWASHIORKOR: falta de PROTEÍNA. EDEMA, fígado grande, cabelo sem cor, apatia.
- Baixa ESTATURA para a idade: desnutrição CRÔNICA. Baixo PESO para a estatura: AGUDA.
# TRATAR (grave)
Dez passos da OMS: primeiro ESTABILIZAR (hipoglicemia, hipotermia, desidratação, infecção), depois recuperar.
SÍNDROME DE REALIMENTAÇÃO: cai o FÓSFORO quando se alimenta rápido demais. Começar devagar. Ferro só na fase de recuperação.
> Edema é kwashiorkor. Sem edema e muito magro é marasmo.`, [
  ['Uma criança desnutrida tem edema nas pernas, cabelo descolorido e apatia. O quadro é de:', ['kwashiorkor.', 'marasmo.', 'obesidade.', 'raquitismo.', 'bócio.'], 'O edema é a pista. No marasmo há perda intensa de gordura e músculo, sem edema.'],
  ['No banco de leite humano, a pasteurização é feita a:', ['62,5 ºC por 30 minutos.', '100 ºC por 15 minutos.', '72 ºC por 10 minutos.', '45 ºC por uma hora.', '37 ºC por 30 minutos.'], 'Essa combinação elimina os agentes que causam doença e preserva boa parte da proteção do leite.'],
  ['Na creche, sobrou metade da mamadeira de fórmula de um bebê. A conduta é:', ['descartar o que sobrou.', 'guardar na geladeira para a tarde.', 'oferecer a outra criança.', 'ferver e servir de novo.', 'congelar até o dia seguinte.'], 'A saliva contamina o leite e a bactéria cresce depressa. A sobra não se reaproveita.'],
  ['Na avaliação, a estatura baixa para a idade indica desnutrição:', ['crônica.', 'aguda.', 'passageira.', 'sem importância clínica.', 'por excesso de proteína.'], 'O crescimento em altura demora a ser afetado. O peso baixo para a estatura aponta perda recente.'],
  ['No início do tratamento da criança com desnutrição grave, a prioridade é:', ['estabilizar hipoglicemia, hipotermia e infecção.', 'dar o máximo de calorias no primeiro dia.', 'iniciar logo o ferro em dose alta.', 'suspender toda a alimentação por 48 horas.', 'mandar para casa com multivitamínico.'], 'Alimentar rápido demais pode causar a síndrome de realimentação, com queda do fósforo.']
]);
assunto('nu10', 'ce', 'PNAE: Lei nº 11.947/2009 e funcionamento', 'l11947 fnde4 fnde17', 'o_119 o_fnd', `
# PNAE
Alimentação escolar é DIREITO dos alunos da EDUCAÇÃO BÁSICA PÚBLICA e dever do Estado. Programa SUPLEMENTAR: a União ajuda, estados e municípios completam.
# DIRETRIZES (art. 2º)
Alimentação saudável e adequada; EDUCAÇÃO ALIMENTAR no currículo; UNIVERSALIDADE; PARTICIPAÇÃO da comunidade; DESENVOLVIMENTO SUSTENTÁVEL; direito à segurança alimentar, com respeito às diferenças.
# QUEM FAZ
- FNDE: repassa e normatiza.
- ENTIDADE EXECUTORA (EEx): secretaria estadual, prefeitura, escola federal. Na Seduc/AM, o Estado.
- UNIDADE EXECUTORA (UEx): entidade da escola.
- CAE: Conselho de Alimentação Escolar. Fiscaliza, é deliberativo e de assessoramento.
# DINHEIRO
Repasse direto do FNDE, AUTOMÁTICO, sem convênio, em conta própria. Base: alunos do CENSO ESCOLAR e 200 DIAS letivos. Só compra ALIMENTO.
# AGRICULTURA FAMILIAR
Mínimo de 45% dos recursos do FNDE. Era 30% e subiu em 2026.
- Prioridade: assentamentos da reforma agrária, povos indígenas, quilombolas, grupos de mulheres e de jovens.
- Compra por CHAMADA PÚBLICA. Preço: média de, no mínimo, TRÊS fornecedores locais.
- Limite: R$ 40 mil por ano, por família e por entidade executora.
- Pelo menos 50% do valor de cada família em nota no nome da MULHER.
# CAE
SETE titulares, com suplentes: 1 do Executivo, 2 de trabalhadores da educação e alunos, 2 de pais, 2 da sociedade civil. Mandato de 4 ANOS. O representante do Executivo não pode ser presidente.
Analisa a prestação de contas e dá PARECER CONCLUSIVO.
# QUEM PLANEJA
NUTRICIONISTA responsável técnico.
> Cuidado com livro antigo: 30% da agricultura familiar já não vale. Agora são 45%.`, [
  ['Do dinheiro do PNAE enviado pelo FNDE, a parte mínima para compra direta da agricultura familiar é hoje de:', ['45%.', '30%.', '20%.', '70%.', '50%.'], 'Os 30% valeram até 2025. A Resolução CD/FNDE nº 4/2026, mantida nesse ponto pela nº 17/2026, traz 45%.'],
  ['O dinheiro do PNAE pode ser usado para:', ['comprar gêneros alimentícios.', 'pagar o salário das merendeiras.', 'reformar a cozinha.', 'comprar fogão e geladeira.', 'pagar o gás e a energia.'], 'A lei limita o repasse federal à compra de alimentos. O resto fica com o estado ou o município.'],
  ['Sobre o Conselho de Alimentação Escolar, é correto dizer que:', ['acompanha o programa e dá parecer sobre a prestação de contas.', 'compra os alimentos e assina os contratos.', 'elabora o cardápio no lugar do nutricionista.', 'é formado só por servidores da secretaria.', 'tem mandato de um ano, sem reeleição.'], 'O CAE fiscaliza. O mandato é de quatro anos, com pais, trabalhadores, alunos e sociedade civil.'],
  ['A compra da agricultura familiar para a merenda é feita, com prioridade, por:', ['chamada pública.', 'leilão.', 'concurso.', 'diálogo competitivo.', 'compra direta em supermercado.'], 'A Lei nº 11.947/2009 permite dispensar a licitação, com preço compatível com o do mercado local.'],
  ['O PNAE atende por princípio de universalidade:', ['todos os alunos matriculados na educação básica pública.', 'só os alunos de famílias com baixa renda.', 'só as crianças do ensino fundamental.', 'só quem pede inscrição na secretaria.', 'só as escolas em tempo integral.'], 'É um direito de todos os matriculados, sem prova de renda.']
]);
assunto('nu11', 'ce', 'Cardápios do PNAE: a Resolução nº 4/2026', 'fnde4 guiapop', 'o_fnd o_gal', `
# O que mudou
A Resolução CD/FNDE nº 4/2026 substituiu a nº 6/2020. O edital cita as duas: estude a nova e saiba que a antiga foi a base.
# QUANTO O CARDÁPIO COBRE (necessidade diária)
- Uma refeição, período parcial: 20%.
- Duas ou mais refeições, parcial: 30%.
- TEMPO INTEGRAL, três ou mais: 70%.
- CRECHE parcial: 30%, em duas refeições. Integral: 70%, em três.
- Escola INDÍGENA, QUILOMBOLA ou de outros povos tradicionais: 30% POR REFEIÇÃO.
# COMO GASTAR
- Mínimo 85%: IN NATURA ou minimamente processados.
- Máximo 10%: processados e ULTRAPROCESSADOS.
- Máximo 5%: ingredientes culinários processados.
# FRUTAS E VERDURAS
- Período parcial: 280 g por aluno por semana. Fruta em 2 dias; verdura e legume em 3.
- Integral: fruta em 4 dias; verdura e legume em 5.
- Suco NÃO substitui a fruta.
# OBRIGATÓRIO
- FERRO HEME em 4 dias por semana. Se trocar por não heme, juntar VITAMINA C.
- VITAMINA A em 3 dias por semana.
- Até TRÊS ANOS: proibido ultraprocessado e adição de AÇÚCAR, MEL e adoçante.
# LIMITES (mais de três anos)
Açúcar adicionado: 7% da energia. Gordura saturada: 7%. Gordura total: 15% a 30%. SAL: 1,5 g com uma refeição; 2 g com duas; 3,5 g no integral.
- Embutidos e outros produtos cárneos: no máximo 2 vezes por MÊS.
# PROIBIDO COMPRAR
Refrigerante, refresco artificial, guaraná de xarope, bala, bombom, chocolate em barra, biscoito recheado, bolo com cobertura, gelatina, sorvete, maionese, tempero com glutamato.
# TESTE DE ACEITABILIDADE
Quando entra alimento novo ou para avaliar o cardápio. Pela metodologia do FNDE, a aceitação mínima é de 85% no RESTO-INGESTA e 90% na ESCALA HEDÔNICA.
# FICHA TÉCNICA
Toda preparação tem ficha: ingredientes, per capita, modo de fazer, nutrientes e custo.
> 20, 30, 70: uma refeição, duas, tempo integral.`, [
  ['Uma escola de tempo integral serve três refeições por dia. O cardápio deve cobrir, das necessidades diárias, no mínimo:', ['70%.', '20%.', '30%.', '50%.', '100%.'], 'Com uma refeição, 20%. Com duas ou mais no período parcial, 30%. Em tempo integral, 70%.'],
  ['Pela Resolução CD/FNDE nº 4/2026, dos recursos do PNAE, a parte mínima para alimentos in natura ou minimamente processados é de:', ['85%.', '75%.', '45%.', '60%.', '95%.'], 'Os 75% eram da regra de 2020. Os 45% são o mínimo da agricultura familiar.'],
  ['No cardápio de creche com crianças de 2 anos, é proibido:', ['adicionar açúcar às preparações.', 'servir feijão com arroz.', 'oferecer fruta no lanche.', 'usar ovo cozido.', 'servir peixe sem espinha.'], 'Até os três anos não entra açúcar, mel, adoçante nem ultraprocessado.'],
  ['Em uma escola indígena que serve uma refeição, o cardápio deve cobrir ao menos:', ['30% das necessidades diárias por refeição.', '20% das necessidades diárias por refeição.', '15% das necessidades diárias por refeição.', '70% das necessidades diárias por refeição.', '10% das necessidades diárias por refeição.'], 'Para indígenas, quilombolas e outros povos tradicionais, a exigência por refeição é maior que os 20% gerais.'],
  ['Na semana de aulas, a escola serviu suco de caju em dois dias e nenhuma fruta. Sobre a exigência do PNAE:', ['não foi cumprida, porque a bebida não substitui a fruta.', 'foi cumprida, porque o suco era natural.', 'foi cumprida, se o suco não tinha açúcar.', 'não existe exigência de fruta no cardápio.', 'foi cumprida, desde que houvesse 200 ml por aluno.'], 'A norma diz que bebida à base de fruta não conta no lugar da fruta in natura.']
]);
assunto('nu12', 'ce', 'Nutricionista no PNAE e ética profissional', 'cfn600 fnde4', 'o_cfn o_fnd', `
# RESPONSÁVEL TÉCNICO (RT)
A Lei nº 11.947/2009 manda que o cardápio seja elaborado por NUTRICIONISTA. O RT assume a coordenação técnica. Tem vínculo com a entidade executora, registro no CRN e cadastro no FNDE. QUADRO TÉCNICO (QT): os outros nutricionistas.
# RESOLUÇÃO CFN nº 600/2018
Define áreas de atuação, atribuições e NÚMERO MÍNIMO de profissionais. Atividades OBRIGATÓRIAS na alimentação escolar:
- DIAGNÓSTICO nutricional dos alunos;
- identificar quem tem necessidade alimentar especial;
- planejar e acompanhar o CARDÁPIO;
- FICHAS TÉCNICAS;
- educação alimentar e nutricional;
- interagir com AGRICULTORES familiares;
- acompanhar compra, qualidade e armazenamento;
- TESTE DE ACEITABILIDADE;
- Manual de Boas Práticas;
- PLANO ANUAL DE TRABALHO;
- assessorar o CAE.
Complementares: capacitar equipe, pesquisar, participar de conselhos.
# CÓDIGO DE ÉTICA (Resolução CFN nº 599/2018)
- Princípios: direito humano à ALIMENTAÇÃO ADEQUADA, segurança alimentar, ciência, respeito à pessoa e à cultura.
- DEVERES: registro ativo, sigilo, indicar se há conflito de interesse, denunciar condição ruim de trabalho.
- É VEDADO:
 - prescrever ou divulgar produto de MARCA em troca de vantagem;
 - divulgar imagem corporal, “ANTES E DEPOIS”, mesmo com autorização;
 - garantir resultado;
 - prática que discrimine;
 - assinar trabalho que não fez.
- REDES SOCIAIS: pode informar, com base científica; não pode fazer diagnóstico em massa.
# INFRAÇÕES
Lei nº 6.583/1978: advertência, repreensão, multa, suspensão e CANCELAMENTO do registro. Julgam o CRN e, em recurso, o CFN.
> O RT planeja; o CAE fiscaliza. Um não faz o trabalho do outro.`, [
  ['A nutricionista da rede publicou fotos de “antes e depois” de um aluno, com autorização da família. Pelo Código de Ética, a conduta é:', ['vedada, mesmo com autorização.', 'permitida, porque houve autorização.', 'permitida, se o rosto for coberto.', 'permitida só em perfil profissional.', 'obrigatória, para prestar contas.'], 'O Código proíbe divulgar imagem corporal atribuindo resultado a produto ou técnica, com ou sem autorização.'],
  ['No PNAE, elaborar os cardápios é atribuição:', ['do nutricionista responsável técnico.', 'do presidente do CAE.', 'do diretor da escola.', 'do merendeiro mais antigo.', 'do fornecedor contratado.'], 'A Lei nº 11.947/2009 é expressa. Outros profissionais ajudam, mas não assumem essa função.'],
  ['É atividade obrigatória do nutricionista na alimentação escolar, segundo a Resolução CFN nº 600/2018:', ['identificar alunos com necessidades alimentares específicas.', 'servir as refeições no refeitório.', 'assinar o cheque do fornecedor.', 'presidir o Conselho de Alimentação Escolar.', 'dar aulas de Ciências às turmas.'], 'Sem esse levantamento, não há como adaptar o cardápio a diabéticos, celíacos e alérgicos.'],
  ['Uma empresa oferece prêmio à nutricionista para indicar o seu suplemento nas escolas. Ela deve:', ['recusar, porque há conflito de interesse.', 'aceitar e avisar só os colegas.', 'aceitar, se o produto for de boa qualidade.', 'aceitar e doar o prêmio à escola.', 'indicar sem receber nada até o fim do ano.'], 'A indicação precisa ser técnica. Vantagem ligada a marca fere o Código de Ética.'],
  ['O documento que organiza metas, ações e prazos do nutricionista na entidade executora é:', ['o Plano Anual de Trabalho.', 'o Parecer Conclusivo.', 'o edital de chamada pública.', 'o alvará sanitário.', 'o rótulo nutricional.'], 'O Parecer Conclusivo é do CAE. O Plano Anual é do responsável técnico.']
]);
assunto('nu13', 'ce', 'Necessidades alimentares especiais', 'fnde4 l11947', 'o_119 o_fnd o_pad', `
# A LEI
Lei nº 11.947/2009, art. 12, § 2º (incluído pela Lei nº 12.982/2014): para o aluno que precisa de atenção nutricional individualizada, haverá CARDÁPIO ESPECIAL, com base em recomendação médica e nutricional, avaliação nutricional e demandas específicas.
Exemplos na regra: doença celíaca, diabetes, hipertensão, anemia, alergia, intolerância e SELETIVIDADE alimentar.
# COMO FAZER
- Receber laudo, conversar com a família, registrar, adaptar.
- Preparação parecida com a dos colegas, para INCLUIR.
- Evitar contato: utensílio separado, primeiro o prato especial, etiqueta.
- Plano de ação para emergência.
# DOENÇA CELÍACA
Autoimune. GLÚTEN: trigo, centeio, cevada (e aveia contaminada). Trocar por arroz, milho, MANDIOCA, tapioca. Para a vida toda. “Contém glúten” no rótulo: Lei nº 10.674/2003.
# ALERGIA x INTOLERÂNCIA
- ALERGIA À PROTEÍNA DO LEITE DE VACA (APLV): sistema IMUNE. Traço já causa reação. Retirar leite e derivados.
- INTOLERÂNCIA À LACTOSE: falta de LACTASE. Gases, diarreia. Depende da quantidade; aceita leite sem lactose.
- ANAFILAXIA: emergência. SAMU 192.
# DIABETES
- TIPO 1: falta insulina; comum na infância. TIPO 2: resistência.
- Regularidade, fibras, contagem de carboidrato. Não pular refeição.
- HIPOGLICEMIA: tremor, suor, confusão. Se consciente, 15 g de açúcar de ação rápida e medir de novo em 15 minutos.
# HIPERTENSÃO
Menos sal e ultraprocessado; mais fruta e verdura.
# FENILCETONÚRIA
Não processa FENILALANINA. Controlar proteína. Nada de ASPARTAME.
# SELETIVIDADE (comum no autismo)
Não forçar. Apresentar aos poucos, respeitar textura e rotina.
> Lactose é açúcar; intolerância é digestiva. Proteína do leite é alergia, e traço importa.`, [
  ['Um aluno com alergia à proteína do leite pode receber na merenda:', ['cuscuz com ovo, sem leite nem derivados.', 'vitamina com leite sem lactose.', 'pão com queijo sem lactose.', 'mingau feito com pouca quantidade de leite.', 'purê com manteiga.'], 'O produto sem lactose ainda tem a proteína. Ele serve para a intolerância, não para a alergia.'],
  ['Para um aluno celíaco, é adequado servir:', ['tapioca com ovo.', 'macarrão de trigo.', 'pão integral de centeio.', 'bolo com farinha de trigo.', 'mingau com cevada.'], 'Mandioca, arroz e milho não têm glúten. O preparo também precisa evitar contato com farinha de trigo.'],
  ['O cardápio especial previsto na Lei nº 11.947/2009 deve se basear em:', ['recomendação médica e nutricional.', 'pedido verbal da turma.', 'preferência da merendeira.', 'preço do alimento.', 'decisão da empresa fornecedora.'], 'A lei fala em recomendações médicas e nutricionais, avaliação nutricional e demandas específicas.'],
  ['Um aluno com diabetes tipo 1 fica trêmulo, suado e confuso, mas consciente. A primeira ação é:', ['oferecer açúcar de ação rápida e chamar ajuda.', 'aplicar insulina.', 'mandar correr para gastar energia.', 'esperar a próxima refeição.', 'dar apenas água gelada.'], 'Os sinais são de hipoglicemia. Insulina baixaria ainda mais a glicose.'],
  ['A diferença entre alergia ao leite e intolerância à lactose é que a alergia:', ['envolve o sistema imune e a proteína do leite.', 'é causada pela falta de lactase.', 'depende só da quantidade ingerida.', 'atinge apenas idosos.', 'passa com leite sem lactose.'], 'Na intolerância falta a enzima que quebra o açúcar do leite, e pequenas porções podem ser toleradas.']
]);
assunto('nu14', 'ce', 'Avaliação nutricional de escolares e crescimento', 'sisvan fasc5', 'o_sis o_pad', `
# ANTROPOMETRIA
Medidas do corpo. Simples, barata, não invasiva.
- PESO: roupa leve, descalço, balança calibrada e nivelada.
- COMPRIMENTO: deitado, MENORES DE 2 ANOS. ALTURA: em pé, a partir de 2.
- Cabeça no PLANO DE FRANKFURT; calcanhares, nádegas e ombros encostados.
# ÍNDICES
- PESO PARA IDADE (P/I): peso geral. Não separa agudo de crônico. Até 10 anos.
- ESTATURA PARA IDADE (E/I): crescimento LINEAR.
- PESO PARA ESTATURA (P/E): até 5 anos.
- IMC PARA IDADE: triagem de magreza, sobrepeso e OBESIDADE. Até 19 anos.
IMC = peso (kg) ÷ altura² (m).
# ESCORE-Z
Distância da mediana, em desvios padrão. Curvas da OMS: 2006 (0 a 5 anos) e 2007 (5 a 19).
- E/I abaixo de -2: BAIXA ESTATURA. Abaixo de -3: muito baixa.
- IMC/I de 5 a 19 anos: abaixo de -2, magreza; de +1 a +2, SOBREPESO; acima de +2, OBESIDADE; acima de +3, obesidade grave.
- IMC/I de 0 a 5 anos: de +1 a +2, risco de sobrepeso; +2 a +3, sobrepeso; acima de +3, obesidade.
O corte muda com a idade: cuidado.
# CRESCIMENTO
- 1º ano: cresce cerca de 25 cm e TRIPLICA o peso.
- Pré-escolar: velocidade menor, apetite oscila.
- ESCOLAR: crescimento lento e constante.
- ADOLESCÊNCIA: ESTIRÃO. Meninas antes; ferro, cálcio e energia em alta.
- PUBERDADE: estágios de TANNER.
# SISVAN
Sistema de Vigilância Alimentar e Nutricional, do SUS. Junta medida e consumo. A escola participa pelo PROGRAMA SAÚDE NA ESCOLA.
# CUIDADO
Medir em lugar reservado, não falar o número alto, não expor. Conversar com a família e encaminhar.
> IMC de criança não se lê na tabela do adulto: depende de idade e sexo.`, [
  ['Uma adolescente de 13 anos tem IMC para idade com escore-z de +2,4. A classificação é:', ['obesidade.', 'sobrepeso.', 'eutrofia.', 'risco de sobrepeso.', 'magreza.'], 'De 5 a 19 anos, acima de +2 é obesidade. De +1 a +2, sobrepeso. Nos menores de 5, os cortes são outros.'],
  ['O índice que melhor mostra atraso antigo no crescimento é:', ['estatura para idade.', 'peso para estatura.', 'peso para idade.', 'IMC para idade.', 'circunferência da cintura.'], 'A altura demora a cair e não volta rápido. Por isso reflete falta prolongada.'],
  ['Para medir um bebê de 1 ano e 4 meses, o correto é usar:', ['o comprimento, com a criança deitada.', 'a altura, com a criança em pé.', 'só a circunferência da cabeça.', 'o IMC de adulto.', 'a altura informada pela mãe.'], 'Menor de 2 anos é medido deitado, no infantômetro.'],
  ['Um aluno pesa 45 kg e mede 1,50 m. O IMC dele é:', ['20 kg/m²', '30 kg/m²', '22,5 kg/m²', '18 kg/m²', '25 kg/m²'], '1,50² = 2,25. Dividindo, 45 ÷ 2,25 = 20. Para saber se está adequado, é preciso a curva por idade e sexo.'],
  ['Ao pesar a turma, a conduta correta é:', ['medir em local reservado e não comentar os resultados em público.', 'ler o peso em voz alta para agilizar.', 'separar a fila pelos mais pesados.', 'dar prêmio a quem emagrecer.', 'colar a lista no mural da sala.'], 'Expor o corpo do aluno gera vergonha e bullying. O resultado vai para a família, com orientação.']
]);
assunto('nu15', 'ce', 'Educação alimentar e escolas indígenas e quilombolas', 'marcoean guiapop fnde4', 'o_ean o_fnd', `
# EDUCAÇÃO ALIMENTAR E NUTRICIONAL (EAN)
Marco de Referência, 2012: campo de conhecimento e de prática CONTÍNUA e permanente, transdisciplinar, intersetorial e multiprofissional, que promove a prática AUTÔNOMA e voluntária de hábitos saudáveis.
# PRINCÍPIOS
- Sustentabilidade social, ambiental e econômica;
- sistema alimentar na íntegra;
- valorizar a CULTURA ALIMENTAR local;
- comida como referência; CULINÁRIA como prática que emancipa;
- AUTONOMIA e autocuidado;
- educação permanente e participativa;
- diversidade de cenários;
- INTERSETORIALIDADE;
- planejar, avaliar e monitorar.
# NA ESCOLA
- A Lei nº 11.947/2009 põe a EAN no processo de ensino e aprendizagem. A Lei nº 13.666/2018 incluiu o tema na LDB, como TRANSVERSAL.
- Não é só palestra. HORTA, oficina de cozinha, feira, visita ao agricultor, leitura de rótulo, roda com avós.
- Refeitório também ensina: tempo, conversa, boa apresentação.
- Evitar: alimento “bom” e “ruim”, castigo, prêmio com doce, falar do corpo do aluno.
# ESCOLA INDÍGENA E QUILOMBOLA
- Cardápio com respeito à CULTURA do povo, ao modo de preparar e de comer.
- No Amazonas: peixe, farinha, beiju, açaí, pupunha, banana, tucumã, caça e pesca do autoconsumo conforme as regras.
- Cobertura maior: 30% por refeição.
- CHAMADA PÚBLICA ESPECÍFICA para povos e comunidades tradicionais: a própria comunidade vende. Resolução CD/FNDE nº 11/2026.
- CONSULTAR a comunidade antes. O CAE deve ter representante indígena ou quilombola onde houver essas escolas.
- Alimento conhecido tem mais aceitação, menos transporte e renda local.
> EAN busca autonomia. Alternativa que fala em impor, proibir ou punir costuma estar errada.`, [
  ['Para montar o cardápio de uma escola Tikuna, a nutricionista deve começar por:', ['ouvir a comunidade sobre os alimentos e os modos de preparo.', 'repetir o cardápio das escolas da capital.', 'retirar o peixe, por ser difícil de conservar.', 'trocar a farinha de mandioca por pão de forma.', 'usar só enlatados, pela distância.'], 'O respeito ao hábito e à cultura é regra do PNAE. E a compra pode ser feita da própria comunidade.'],
  ['Segundo o Marco de Referência, a educação alimentar e nutricional busca:', ['a autonomia das pessoas para escolhas saudáveis.', 'a obediência a uma dieta única.', 'a proibição dos pratos regionais.', 'a punição de quem come errado.', 'a venda de produtos enriquecidos.'], 'A prática é contínua, participativa e valoriza a cultura alimentar.'],
  ['É uma ação de EAN coerente com o Marco de Referência:', ['plantar uma horta com a turma e cozinhar o que foi colhido.', 'dar bombom a quem terminar a salada.', 'expor no mural os alunos acima do peso.', 'fazer uma palestra por ano e encerrar o tema.', 'proibir conversa durante a refeição.'], 'A culinária e a vivência formam gosto e autonomia. Prêmio com doce ensina o contrário.'],
  ['A inclusão da educação alimentar e nutricional na LDB, pela Lei nº 13.666/2018, foi como:', ['tema transversal do currículo.', 'disciplina obrigatória com nota.', 'curso técnico de nível médio.', 'atividade só da educação infantil.', 'tarefa exclusiva das merendeiras.'], 'O tema passa por várias matérias. Não cria uma disciplina nova.'],
  ['A chamada pública específica para povos e comunidades tradicionais permite:', ['que a própria comunidade forneça alimentos à sua escola.', 'que a escola compre sem nenhum registro.', 'que só empresas grandes participem.', 'que o cardápio fique sem nutricionista.', 'que o recurso seja usado para construir cozinha.'], 'A compra local respeita a cultura, gera renda e reduz o transporte, que no Amazonas é caro.']
]);
PROVA.anu = { ap: 'fnde4 fnde17 guiapop guia2 rdc216 l11947 marcoean cfn600', mais: '' };
