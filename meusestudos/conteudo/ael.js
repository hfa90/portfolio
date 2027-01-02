// Conhecimentos específicos do Engenheiro Eletricista (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
//LIVROS
Object.assign(SUP.materiais, { eletca: ['Eletricidade em CA','Segundo e Rodrigues, IFMG e e-Tec Brasil','Livro em PDF','https://nuted.ouropreto.ifmg.edu.br/capacitar/pluginfile.php/134/mod_glossary/attachment/5/eletricidade_em_CA.pdf'], insteta: ['Instalações Elétricas','Luiz Alcides Mesquita Lara, IFMG e e-Tec Brasil','Livro em PDF','https://nuted.ouropreto.ifmg.edu.br/capacitar/pluginfile.php/134/mod_glossary/attachment/10/instalacoes_eletricas.pdf'], nr10: ['NR-10: segurança em eletricidade (texto que vale até 31/05/2027)','Ministério do Trabalho','Texto da norma em PDF','https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10-atualizada-2019-1.pdf'], nr10n: ['NR-10: texto novo, que vale a partir de 1º/06/2027','Ministério do Trabalho','Texto da norma em PDF','https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/arquivos/normas-regulamentadoras/nr-10.pdf'], l14300: ['Lei nº 14.300/2022: geração própria de energia','Planalto','Texto da lei','https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/L14300.htm'], l14133: ['Lei nº 14.133/2021: licitações e contratos','Câmara dos Deputados','Texto da lei em PDF','https://www2.camara.leg.br/legin/fed/lei/2021/lei-14133-1-abril-2021-791222-normaatualizada-pl.pdf'], sinapi: ['SINAPI: cálculos e parâmetros','Caixa Econômica Federal','Livro em PDF','https://www.caixa.gov.br/Downloads/sinapi-metodologia/Livro_SINAPI_Calculos_Parametros.pdf'] });
Object.assign(SUP.pdfs, { eletca: [128,'fora','disponível no site oficial'], insteta: [130,'fora','disponível no site oficial'], nr10: [18,'aqui','texto oficial'], nr10n: [33,'aqui','texto oficial'], l14133: [88,'aqui','texto oficial de lei'] });
Object.assign(OBRAS, { o_ale: ['Alexander e Sadiku. Fundamentos de circuitos elétricos', ''], o_boy: ['Boylestad e Nashelsky. Dispositivos eletrônicos e teoria de circuitos', ''], o_fit: ['Umans, Stephen. Máquinas elétricas de Fitzgerald e Kingsley', ''], o_cre: ['Creder, Hélio. Instalações elétricas', ''], o_mam: ['Mamede Filho, João. Instalações elétricas industriais', ''], o_oga: ['Ogata, Katsuhiko. Engenharia de controle moderno', ''], o_ste: ['Stevenson, William. Elementos de análise de sistemas de potência', ''], o_541: ['NBR 5410: instalações elétricas de baixa tensão', ''], o_549: ['NBR 5419: proteção contra descargas atmosféricas', ''], o_140: ['NBR 14039: instalações de média tensão', ''], o_n10: ['NR-10: segurança em instalações e serviços em eletricidade', 'nr10'], o_100: ['Resolução Normativa ANEEL nº 1.000/2021', ''], o_143: ['Lei nº 14.300/2022: microgeração e minigeração distribuída', 'l14300'], o_141: ['Lei nº 14.133/2021: licitações e contratos', 'l14133'] });

assunto('el1', 'ce', 'Circuitos em corrente contínua', 'eletca', 'o_ale', `
# GRANDEZAS
- TENSÃO (V), CORRENTE (A), RESISTÊNCIA (ohm), POTÊNCIA (W), ENERGIA (kWh).
- OHM: V = R x I. POTÊNCIA: P = V x I = R x I² = V²/R.
# ASSOCIAÇÃO
- SÉRIE: mesma CORRENTE. R = R1 + R2.
- PARALELO: mesma TENSÃO. Dois: R = R1 x R2 / (R1 + R2).
- DIVISOR DE TENSÃO: V1 = V x R1 / (R1 + R2). DIVISOR DE CORRENTE: I1 = I x R2 / (R1 + R2).
# KIRCHHOFF
- CORRENTES (nós): o que entra = o que sai. Base do método NODAL.
- TENSÕES (malhas): soma = 0. Base do método das MALHAS.
# TEOREMAS
- SUPERPOSIÇÃO: uma fonte por vez. Fonte de TENSÃO desligada = CURTO; de CORRENTE = ABERTO. Só em circuito LINEAR. Não vale para potência.
- THÉVENIN: fonte de tensão Vth em SÉRIE com Rth. NORTON: fonte de corrente In em PARALELO com Rn. Rth = Rn; In = Vth / Rth.
- MÁXIMA TRANSFERÊNCIA DE POTÊNCIA: carga = Rth. Pmax = Vth² / (4 Rth). Rendimento de 50%.
# CAPACITOR
I = C x dv/dt. Em CC, depois de carregado: ABERTO. A TENSÃO não muda de repente. Energia: C V² / 2. Em PARALELO soma.
# INDUTOR
V = L x di/dt. Em CC estável: CURTO. A CORRENTE não muda de repente. Energia: L I² / 2. Em SÉRIE soma.
# TRANSITÓRIO
- RC: τ = R x C. RL: τ = L / R. Em 1τ: 63,2%. Em 5τ: pronto.
# EXEMPLO
12 V, 4 e 8 ohms em série: 1 A; no de 8, 8 V; potência total 12 W.
> Capacitor em CC abre. Indutor em CC vira fio.`, [
  ['Dois resistores de 6 Ω e 3 Ω em paralelo são ligados a 12 V. A corrente total é:', ['6 A.', '1,33 A.', '4 A.', '2 A.', '9 A.'], 'Resistência: 18 ÷ 9 = 2 Ω. Corrente: 12 ÷ 2 = 6 A.'],
  ['Um circuito tem Vth = 20 V e Rth = 5 Ω. A máxima potência que pode ser entregue à carga é:', ['20 W.', '80 W.', '40 W.', '100 W.', '10 W.'], 'P = 20² ÷ (4 x 5) = 400 ÷ 20 = 20. Ocorre com carga de 5 Ω.'],
  ['Em regime permanente de corrente contínua, o capacitor e o indutor se comportam, na ordem, como:', ['circuito aberto e curto-circuito.', 'curto-circuito e circuito aberto.', 'resistores iguais.', 'circuito aberto os dois.', 'curto-circuito os dois.'], 'Sem variação no tempo, a corrente do capacitor e a tensão do indutor são nulas.'],
  ['Em um circuito RC com R = 10 kΩ e C = 100 µF, a constante de tempo é:', ['1 s.', '0,1 s.', '10 s.', '100 s.', '0,01 s.'], 'τ = 10.000 x 0,0001 = 1 s. Em cerca de 5 s o capacitor está carregado.'],
  ['Para aplicar a superposição, uma fonte de tensão ideal é desligada ao ser trocada por:', ['um curto-circuito.', 'um circuito aberto.', 'um resistor de 1 Ω.', 'um capacitor.', 'uma fonte de corrente.'], 'Tensão zero é um fio. Fonte de corrente zero é circuito aberto.']
]);
assunto('el2', 'ce', 'Circuitos em corrente alternada', 'eletca', 'o_ale', `
# SENOIDE
v(t) = Vm sen(ωt + φ). ω = 2πf. Brasil: 60 Hz, ω = 377 rad/s. VALOR EFICAZ (RMS) = Vm / √2. 127 V eficaz: pico de 180 V.
# IMPEDÂNCIA Z = R + jX (ohm)
- RESISTOR: corrente EM FASE.
- INDUTOR: XL = ωL. Corrente ATRASADA 90º.
- CAPACITOR: XC = 1/(ωC). Corrente ADIANTADA 90º.
- |Z| = √(R² + X²), com X = XL - XC.
# RESSONÂNCIA SÉRIE
XL = XC. f = 1 / (2π√(LC)). Z mínima = R; corrente MÁXIMA; fator de potência 1. Q: qualidade, seletividade.
# POTÊNCIA
- ATIVA P = V I cos φ (W): trabalho.
- REATIVA Q = V I sen φ (VAr): campos.
- APARENTE S = V I (VA). S² = P² + Q². S = V x I* (conjugado).
- FATOR DE POTÊNCIA = P / S. INDUTIVO (atrasado): motor. CAPACITIVO (adiantado).
# CORREÇÃO DO FATOR DE POTÊNCIA
Mínimo de referência da ANEEL: 0,92. CAPACITOR em PARALELO.
- Qc = P x (tg φ1 - tg φ2).
- Ganho: menos corrente, menos perda, libera transformador. A potência ATIVA não muda.
# EXEMPLO
P = 80 kW, fp 0,8: S = 100 kVA; Q = 60 kVAr. Para fp 1, capacitor de 60 kVAr.
# HARMÔNICAS
Carga NÃO LINEAR (fonte, inversor, LED). 3ª e múltiplas somam no NEUTRO. DHT: distorção.
# FREQUÊNCIA
FILTRO: passa-baixa, alta, faixa. Corte RC: f = 1/(2πRC), ganho de -3 dB.
# CAMPO VARIÁVEL
LAPLACE: L vira sL; C vira 1/(sC).
> Indutor atrasa a corrente. Capacitor adianta.`, [
  ['Um circuito série tem R = 30 Ω e X = 40 Ω, em 100 V eficazes. A corrente eficaz é:', ['2 A.', '1,43 A.', '3,33 A.', '2,5 A.', '5 A.'], '|Z| = √(900 + 1.600) = 50 Ω. 100 ÷ 50 = 2 A. Somar 30 + 40 é o erro comum.'],
  ['Uma carga de 80 kW tem fator de potência 0,8 indutivo. A potência reativa é:', ['60 kVAr.', '100 kVAr.', '64 kVAr.', '20 kVAr.', '48 kVAr.'], 'S = 80 ÷ 0,8 = 100 kVA. Q = √(100² - 80²) = 60.'],
  ['Na ressonância de um circuito RLC série:', ['a impedância é mínima e a corrente é máxima.', 'a impedância é máxima e a corrente é nula.', 'a corrente atrasa 90º.', 'o fator de potência é zero.', 'a tensão no resistor é nula.'], 'As reatâncias se anulam e sobra a resistência. O fator de potência é 1.'],
  ['Instalar banco de capacitores em paralelo com um motor:', ['reduz a corrente na rede, sem mudar a potência ativa.', 'aumenta a potência ativa do motor.', 'aumenta as perdas nos cabos da rede.', 'muda a frequência da rede.', 'reduz a tensão a zero.'], 'O capacitor fornece a parte reativa perto da carga. A rede entrega menos corrente.'],
  ['Em um escritório com muitos computadores e lâmpadas LED, o condutor neutro aquece porque:', ['as harmônicas de ordem 3 se somam nele.', 'o neutro conduz só corrente contínua.', 'a resistência dele é nula.', 'o fator de potência é 1.', 'as fases estão equilibradas em 60 Hz.'], 'As componentes de 180 Hz estão em fase nas três fases e não se anulam.']
]);
assunto('el3', 'ce', 'Sistemas trifásicos, pu e curto-circuito', 'eletca', 'o_ale o_ste', `
# TRIFÁSICO EQUILIBRADO
Três tensões iguais, defasadas de 120º.
- ESTRELA (Y): VL = √3 x VF; IL = IF. Tem NEUTRO. 220/127 V; 380/220 V.
- TRIÂNGULO (Δ): VL = VF; IL = √3 x IF.
- P = √3 x VL x IL x cos φ. S = √3 VL IL.
- Conversão: ZΔ = 3 x ZY. Mesma carga em Δ consome 3 VEZES a potência da Y.
- NEUTRO em sistema equilibrado: corrente ZERO.
- DOIS WATTÍMETROS medem a potência com três fios.
# VALORES POR UNIDADE (pu)
pu = real / base. Zbase = Vbase² / Sbase. Ibase = S / (√3 V).
- Mudar de base: Znova = Zantiga x (Sn/Sa) x (Va/Vn)².
- Vantagem: some a relação de transformação.
# CURTO-CIRCUITO
Icc (pu) = 1 / Z (pu).
- Ex.: trafo com Z = 5% e In = 100 A: Icc = 20 x In = 2.000 A.
- SIMÉTRICO: TRIFÁSICO. ASSIMÉTRICO: fase-terra (o MAIS FREQUENTE), fase-fase, fase-fase-terra.
# COMPONENTES SIMÉTRICAS (Fortescue)
POSITIVA, NEGATIVA e ZERO. 3I0 = Ia + Ib + Ic = corrente de NEUTRO.
- Trifásico: só a positiva. Fase-fase: positiva e negativa. FASE-TERRA: as três, em SÉRIE.
- Triângulo BLOQUEIA a sequência zero na linha.
# FLUXO DE POTÊNCIA
Barra PQ (carga): P e Q dados. PV (geração): P e V. REFERÊNCIA (slack, Vθ): V e ângulo. Métodos: GAUSS-SEIDEL, NEWTON-RAPHSON.
# LINHAS
Curta (até 80 km), média (modelo π), longa. Efeito FERRANTI: tensão sobe no fim da linha em vazio. Ativa segue o ÂNGULO; reativa, o MÓDULO.
> Estrela: tensão muda por raiz de 3. Triângulo: corrente muda.`, [
  ['Uma carga trifásica equilibrada em 380 V de linha consome 10 A, com fator de potência 0,8. A potência ativa é de cerca de:', ['5,27 kW.', '3,04 kW.', '6,58 kW.', '9,12 kW.', '3,80 kW.'], 'P = 1,732 x 380 x 10 x 0,8 ≈ 5.265 W.'],
  ['Um transformador tem corrente nominal de 300 A no secundário e impedância de 6%. O curto trifásico nos terminais é de cerca de:', ['5.000 A.', '1.800 A.', '300 A.', '18.000 A.', '500 A.'], 'Icc = 300 ÷ 0,06, com fonte infinita na entrada.'],
  ['O tipo de falta mais frequente em linhas aéreas é:', ['fase-terra.', 'trifásica.', 'fase-fase.', 'fase-fase-terra.', 'circuito aberto nas três fases.'], 'É causada por raio, galho e isolador. A trifásica é a mais rara, embora muitas vezes seja a mais severa.'],
  ['Três resistores iguais ligados em triângulo passam para estrela, na mesma rede. A potência total:', ['cai para um terço.', 'triplica.', 'não muda.', 'cai pela metade.', 'aumenta 73%.'], 'Cada resistor recebe tensão √3 vezes menor, e a potência depende do quadrado dela.'],
  ['Em uma base de 100 MVA e 10 kV, uma impedância de 0,5 Ω vale:', ['0,5 pu.', '0,05 pu.', '5 pu.', '1 pu.', '0,2 pu.'], 'Zbase = 10² ÷ 100 = 1 Ω. Então 0,5 ÷ 1 = 0,5 pu.']
]);
assunto('el4', 'ce', 'Eletromagnetismo e materiais elétricos', 'eletca', 'o_ale o_fit', `
# ELETROSTÁTICA
- COULOMB: F = k q1 q2 / d². Campo E = F / q. GAUSS: fluxo = carga / ε.
- Dentro de CONDUTOR em equilíbrio: campo ZERO (gaiola de FARADAY).
- Capacitor plano: C = ε A / d.
# MAGNETISMO
- AMPÈRE: corrente cria campo. Fio longo: B = μ I / (2πr). Mão direita.
- FORÇA em fio: F = B I L sen θ. Correntes de MESMO sentido se ATRAEM.
- FARADAY: tensão induzida = -N x dΦ/dt. LENZ: se opõe à variação.
# MAXWELL: quatro equações
Gauss elétrico; Gauss magnético (não há monopolo); Faraday; Ampère com corrente de DESLOCAMENTO. Onda: E e B perpendiculares.
# CIRCUITO MAGNÉTICO
FMM = N x I. RELUTÂNCIA = l / (μA). Φ = FMM / relutância. ENTREFERRO: relutância alta.
# PERDAS NO FERRO
- HISTERESE: área do laço. Reduz com aço SILÍCIO.
- FOUCAULT (parasitas): reduz com LÂMINAS isoladas.
# MATERIAIS
- CONDUTOR: COBRE, ALUMÍNIO (mais leve; cerca de 61% da condutividade do cobre). R = ρ l / A. Resistência do metal SOBE com a temperatura.
- ISOLANTE: RIGIDEZ DIELÉTRICA (kV/mm): campo que rompe. PVC 70 ºC; EPR e XLPE 90 ºC; porcelana, óleo, SF6.
- SEMICONDUTOR: silício. Resistência CAI com a temperatura. Dopagem N (elétrons) e P (lacunas).
- MAGNÉTICO: FERRO (alto μ). MOLE: laço estreito, transformador. DURO: laço largo, ÍMÃ.
- PARAMAGNÉTICO, DIAMAGNÉTICO, supercondutor.
# EFEITO PELICULAR
Em CA, a corrente vai para a superfície do condutor.
> Lâmina combate Foucault. Silício combate histerese.`, [
  ['O núcleo do transformador é feito de chapas finas isoladas entre si para reduzir:', ['as correntes parasitas.', 'a relação de transformação.', 'a resistência do enrolamento.', 'a tensão induzida.', 'o número de espiras.'], 'As lâminas cortam o caminho das correntes de Foucault. A histerese depende do material.'],
  ['Dobrar o comprimento e dobrar a área da seção de um fio faz a resistência:', ['ficar igual.', 'dobrar.', 'quadruplicar.', 'cair pela metade.', 'cair a um quarto.'], 'R = ρ l / A. Os dois fatores se compensam.'],
  ['A lei de Lenz diz que a corrente induzida:', ['cria efeito que se opõe à variação do fluxo.', 'aumenta sempre o fluxo que a criou.', 'só existe em corrente contínua.', 'é proporcional à resistência.', 'não depende do movimento.'], 'É o sinal negativo na lei de Faraday e está ligada à conservação de energia.'],
  ['Com o aumento da temperatura, a resistência do cobre e a do silício puro:', ['sobe e desce, respectivamente.', 'descem as duas.', 'sobem as duas.', 'desce e sobe, respectivamente.', 'ficam iguais.'], 'No metal, a vibração atrapalha os elétrons. No semicondutor, surgem mais portadores.'],
  ['O material indicado para ímã permanente tem laço de histerese:', ['largo, com alta coercitividade.', 'estreito, com baixa coercitividade.', 'em forma de reta.', 'inexistente.', 'igual ao do ar.'], 'Ele precisa resistir à desmagnetização. Para transformador, o laço deve ser estreito.']
]);
assunto('el5', 'ce', 'Eletrônica analógica e de potência', '', 'o_boy', `
# DIODO
Conduz em um sentido. Silício: queda de 0,7 V. ZENER: regula tensão em polarização REVERSA. LED, Schottky (rápido).
- RETIFICADOR: meia onda; onda completa com PONTE (4 diodos). Capacitor FILTRA. Valor médio: meia onda Vm/π; completa 2Vm/π.
# TRANSISTOR BIPOLAR (BJT)
Controlado por CORRENTE. Ic = β x Ib. Regiões: CORTE (aberto), SATURAÇÃO (fechado), ATIVA (amplifica).
- EMISSOR COMUM: ganho de tensão e corrente, INVERTE. COLETOR COMUM (seguidor): ganho de tensão perto de 1.
# MOSFET
Controlado por TENSÃO na porta. Entrada com impedância muito alta.
# AMPLIFICADOR OPERACIONAL ideal
Ganho infinito, entrada infinita, saída zero. Com realimentação NEGATIVA: V+ = V- e corrente de entrada zero.
- INVERSOR: -Rf/R1. NÃO INVERSOR: 1 + Rf/R1. BUFFER: 1. SOMADOR, SUBTRATOR, INTEGRADOR (capacitor na realimentação), COMPARADOR (sem realimentação).
# ELETRÔNICA DE POTÊNCIA: chaves
- SCR (tiristor): liga por pulso na porta; só desliga quando a corrente cai (CC pede comutação). TRIAC: dois sentidos, dimmer. MOSFET: rápido, baixa tensão. IGBT: alta tensão e potência, motor.
# CONVERSORES
- CA para CC: RETIFICADOR. CC para CA: INVERSOR. CC para CC: CHOPPER. CA para CA: gradador, cicloconversor.
- BUCK (abaixa): Vs = D x Ve. BOOST (eleva): Vs = Ve / (1 - D). BUCK-BOOST: -D Ve / (1 - D). D: razão cíclica.
- PWM: largura de pulso. Controla tensão e frequência.
- Ponte trifásica a diodos: SEIS PULSOS; média = 1,35 x VL.
# UPS (nobreak)
Online (dupla conversão) e offline.
> Retificador faz CC. Inversor faz CA. Chopper muda a CC.`, [
  ['Um amplificador operacional inversor tem Rf = 100 kΩ e R1 = 10 kΩ. Com 0,5 V na entrada, a saída é:', ['-5 V.', '5 V.', '5,5 V.', '-0,05 V.', '-50 V.'], 'Ganho = -100/10 = -10. Se fosse não inversor, seria 11 e a saída 5,5 V.'],
  ['Um conversor buck ideal recebe 24 V e trabalha com razão cíclica de 0,5. A saída é:', ['12 V.', '48 V.', '24 V.', '6 V.', '36 V.'], 'Vs = D x Ve. O boost, com o mesmo D, daria 48 V.'],
  ['O conversor que transforma corrente contínua em alternada é:', ['o inversor.', 'o retificador.', 'o chopper.', 'o gradador.', 'o cicloconversor.'], 'Está nos sistemas fotovoltaicos e nos acionamentos de motor.'],
  ['Para funcionar como chave fechada, o transistor bipolar deve estar na região:', ['de saturação.', 'de corte.', 'ativa.', 'de ruptura.', 'ôhmica reversa.'], 'No corte, ele é chave aberta. Na ativa, amplifica.'],
  ['O diodo Zener regula tensão quando está polarizado:', ['reversamente, na região de ruptura.', 'diretamente, com 0,7 V.', 'sem corrente nenhuma.', 'com tensão alternada pura, só no semiciclo direto.', 'em curto com a carga.'], 'Na ruptura, a tensão quase não muda com a corrente. Precisa de resistor em série.']
]);
assunto('el6', 'ce', 'Eletrônica digital e microcomputadores', '', 'o_boy', `
# SISTEMAS DE NUMERAÇÃO
- BINÁRIO 1011 = 8 + 2 + 1 = 11. HEXADECIMAL: A = 10 até F = 15. 2F = 2 x 16 + 15 = 47. Cada dígito hexa = 4 bits.
- COMPLEMENTO DE 2: inverte e soma 1. Negativos.
- n bits: 2ⁿ combinações. 8 bits: 256. BCD, GRAY (muda um bit por vez).
# PORTAS
AND (todos 1), OR (algum 1), NOT, NAND, NOR, XOR (DIFERENTES dá 1), XNOR (iguais).
UNIVERSAIS: NAND e NOR fazem todas.
# ÁLGEBRA DE BOOLE
- DE MORGAN: (A.B)' = A' + B'; (A + B)' = A' . B'.
- A + A.B = A. A + A'.B = A + B. A.A' = 0.
- MAPA DE KARNAUGH: grupos de 1, 2, 4, 8.
# COMBINACIONAL
Saída depende só da entrada atual. SOMADOR, DECODIFICADOR, MULTIPLEXADOR (várias entradas, uma saída), comparador.
# SEQUENCIAL
Tem MEMÓRIA. FLIP-FLOP: SR, JK (J = K = 1: troca), D (copia), T. CONTADOR (módulo até 2ⁿ), REGISTRADOR de deslocamento. SÍNCRONO: mesmo clock.
# CONVERSORES
ADC e DAC. RESOLUÇÃO = faixa / (2ⁿ - 1) ou / 2ⁿ. AMOSTRAGEM (NYQUIST): mais que o DOBRO da maior frequência; senão, ALIASING.
# MICROPROCESSADOR
- CPU: ULA (conta), UNIDADE DE CONTROLE, REGISTRADORES (PC: próxima instrução).
- BARRAMENTOS: DADOS, ENDEREÇOS, CONTROLE. 16 linhas de endereço: 64 K posições.
- MEMÓRIA: RAM (volátil), ROM, EEPROM, FLASH, CACHE (rápida).
- VON NEUMANN: mesma memória. HARVARD: programa e dados separados.
- INTERRUPÇÃO: evento pede atenção. DMA: periférico acessa a memória sem a CPU.
- MICROCONTROLADOR: CPU, memória e periféricos em um chip.
# CLP
Automação. Linguagem LADDER. Ciclo: ler entrada, executar, atualizar saída.
> XOR: diferente dá 1. NAND sozinha monta qualquer circuito.`, [
  ['O número binário 101101 vale, em decimal:', ['45.', '43.', '53.', '37.', '90.'], 'Somam-se as posições com 1: 32 + 8 + 4 + 1 = 45.'],
  ['Pelo teorema de De Morgan, o complemento de (A + B) é:', ['A\' . B\'.', 'A\' + B\'.', 'A . B.', '(A . B)\'.', 'A + B\'.'], 'O complemento da soma é o produto dos complementos.'],
  ['Um processador com 16 linhas de endereço acessa diretamente:', ['65.536 posições.', '16 posições.', '32.768 posições.', '256 posições.', '1.048.576 posições.'], 'Cada linha dobra as combinações: 2¹⁶ = 65.536, ou 64 K.'],
  ['Um sinal tem frequência máxima de 4 kHz. Para ser amostrado sem aliasing, a taxa deve ser maior que:', ['8 kHz.', '4 kHz.', '2 kHz.', '400 Hz.', '1 kHz.'], 'É o teorema de Nyquist: mais do que o dobro da maior frequência.'],
  ['A porta que dá saída 1 só quando as duas entradas são diferentes é a:', ['XOR.', 'NAND.', 'NOR.', 'AND.', 'XNOR.'], 'A XNOR dá 1 quando são iguais.']
]);
assunto('el7', 'ce', 'Controle e automação', '', 'o_oga', `
# MALHA
- ABERTA: a saída não corrige a entrada. Torradeira.
- FECHADA: mede, compara, corrige. Ar-condicionado com termostato. REALIMENTAÇÃO negativa.
Partes: referência, erro, CONTROLADOR, ATUADOR, planta, SENSOR.
# FUNÇÃO DE TRANSFERÊNCIA
Saída / entrada em LAPLACE, com condição inicial ZERO.
- Malha fechada: G / (1 + G H).
- POLOS: raízes do denominador. ZEROS: do numerador.
# ESTABILIDADE
Polos no SEMIPLANO ESQUERDO: ESTÁVEL. No direito: instável. No eixo: marginal.
- ROUTH-HURWITZ: troca de sinal na 1ª coluna = polos à direita.
- LUGAR DAS RAÍZES: polos conforme o ganho. BODE: margem de GANHO e de FASE. NYQUIST.
# PRIMEIRA ORDEM
K / (τs + 1). Em τ: 63,2%. Acomodação (2%): 4τ.
# SEGUNDA ORDEM
ωn² / (s² + 2ζωn s + ωn²). AMORTECIMENTO ζ:
- 0: oscila sempre. Entre 0 e 1: SUBAMORTECIDO, com sobressinal. 1: CRÍTICO. Maior que 1: SOBREAMORTECIDO.
- Acomodação 2%: 4 / (ζ ωn).
# ERRO em regime permanente
TIPO do sistema = integradores. Tipo 0 tem erro ao DEGRAU: 1/(1 + Kp). Tipo 1: zero ao degrau. Tipo 2: zero à rampa.
# PID
- PROPORCIONAL: rápido, deixa erro.
- INTEGRAL: ZERA o erro; pode oscilar.
- DERIVATIVO: ANTECIPA; reduz sobressinal; amplifica ruído.
- Ajuste: ZIEGLER-NICHOLS.
# ESPAÇO DE ESTADOS
x' = Ax + Bu. Polos = AUTOVALORES de A. CONTROLABILIDADE e OBSERVABILIDADE.
# INSTRUMENTOS
Sinal 4 a 20 mA (zero vivo). TERMOPAR, PT100, encoder. CLP, SCADA.
> Integral tira o erro. Derivativo antecipa. Proporcional responde.`, [
  ['Um sistema tem polos em -2 e +3. Ele é:', ['instável.', 'estável.', 'marginalmente estável.', 'criticamente amortecido.', 'sem resposta.'], 'Basta um polo no semiplano direito para a resposta crescer sem limite.'],
  ['Para eliminar o erro em regime permanente ao degrau em um sistema tipo 0, acrescenta-se a ação:', ['integral.', 'derivativa.', 'proporcional.', 'liga-desliga.', 'de filtro passa-alta.'], 'A integral acumula o erro até ele zerar. Só com a proporcional, o erro diminui, mas fica.'],
  ['Com G = 10/(s + 2) e realimentação unitária, a função de malha fechada é:', ['10/(s + 12).', '10/(s + 2).', '10/(s - 8).', '1/(s + 12).', '20/(s + 10).'], 'G/(1 + G) = 10/(s + 2 + 10). O sistema fica mais rápido.'],
  ['Um sistema de segunda ordem com coeficiente de amortecimento 0,4 apresenta:', ['oscilação que diminui, com sobressinal.', 'resposta sem nenhuma oscilação.', 'oscilação que nunca para.', 'resposta que cresce sem limite.', 'atraso puro, sem dinâmica.'], 'Entre 0 e 1, é subamortecido. Com 1 ou mais, não há sobressinal.'],
  ['Na faixa de 4 a 20 mA, o valor de 4 mA para a medida zero permite:', ['distinguir o zero de um fio partido.', 'economizar energia do sensor.', 'aumentar a tensão da rede.', 'dispensar o controlador.', 'medir corrente alternada.'], 'Se o sinal cair a 0 mA, há falha no circuito.']
]);
assunto('el8', 'ce', 'Transformadores e máquinas elétricas', 'eletca', 'o_fit', `
# TRANSFORMADOR
Só CA. a = V1/V2 = N1/N2 = I2/I1. Impedância refletida: a² x Z2.
- PERDAS: no FERRO (fixas; ensaio a VAZIO) e no COBRE (variam com I²; ensaio em CURTO).
- RENDIMENTO MÁXIMO: perda no ferro = perda no cobre.
- REGULAÇÃO = (V vazio - V carga) / V carga.
- TRIFÁSICO: Δ-Y comum na distribuição (neutro na baixa).
- PARALELO: mesma relação, mesma POLARIDADE ou grupo de ligação, mesma sequência, impedância em pu parecida.
- TC: corrente; secundário NUNCA aberto. TP: tensão; nunca em curto. AUTOTRANSFORMADOR: sem isolação.
# VELOCIDADE SÍNCRONA
ns = 120 x f / p. 60 Hz: 2 polos 3.600; 4 polos 1.800; 6 polos 1.200 rpm.
# MOTOR DE INDUÇÃO
ESCORREGAMENTO s = (ns - n) / ns. Precisa existir. Frequência do rotor = s x f. Partida: s = 1.
- GAIOLA (robusto) e ROTOR BOBINADO (resistência: mais TORQUE de partida).
- Torque depende de V². Pin = Psaída / rendimento. 1 CV = 736 W; 1 HP = 746 W.
- Inverter rotação: trocar DUAS fases.
# PARTIDA
DIRETA: 6 a 8 x In. ESTRELA-TRIÂNGULO: corrente e torque caem a 1/3; precisa de 6 terminais. COMPENSADORA. SOFT-STARTER. INVERSOR: controla velocidade, V/f constante.
# MÁQUINA SÍNCRONA
Gira na velocidade síncrona. Excitação CC no rotor. SUPEREXCITADA: fornece reativo. Ativa: pela TURBINA. Reativa: pela EXCITAÇÃO.
- SINCRONIZAR: mesma tensão, frequência, sequência e fase.
# MÁQUINA CC
Série (torque alto; nunca sem carga), derivação (velocidade estável), composta. Ea = k Φ ω. COMUTADOR.
> TC aberto: tensão perigosa. TP em curto: corrente perigosa.`, [
  ['Um motor de 4 polos em 60 Hz gira a 1.746 rpm. O escorregamento é:', ['3%.', '5,4%.', '97%.', '0,3%.', '54%.'], 'ns = 1.800. (1.800 - 1.746) ÷ 1.800 = 0,03.'],
  ['O ensaio a vazio de um transformador serve para obter:', ['as perdas no ferro.', 'as perdas no cobre em plena carga.', 'a impedância de curto.', 'a resistência da terra.', 'a rigidez do óleo.'], 'A corrente é pequena e a tensão é nominal. O ensaio em curto fornece as perdas no cobre.'],
  ['O secundário de um transformador de corrente em serviço não pode ficar aberto porque:', ['surge tensão elevada e perigosa.', 'a corrente da linha cai a zero.', 'a frequência aumenta.', 'o medidor marca o dobro.', 'a linha entra em ressonância.'], 'Sem corrente no secundário, toda a corrente da linha magnetiza o núcleo. Antes de tirar o medidor, faz-se um curto.'],
  ['Na partida estrela-triângulo, em relação à direta, a corrente de linha e o torque:', ['caem para um terço.', 'caem para a metade.', 'triplicam.', 'não mudam.', 'caem para 58% a corrente e sobe o torque.'], 'Por isso serve a motor que parte com pouca carga.'],
  ['Um transformador de 13.800/220 V tem 30 espiras no secundário. Cada fase do primário tem, em relação de 62,7, cerca de:', ['1.882 espiras.', '30 espiras.', '62 espiras.', '940 espiras.', '6.600 espiras.'], 'N1 = 62,7 x 30, considerado como monofásico.']
]);
assunto('el9', 'ce', 'Instalações de baixa tensão: NBR 5410', 'insteta', 'o_541 o_cre', `
# ALCANCE
Até 1.000 V em CA e 1.500 V em CC.
# PREVISÃO DE CARGA em habitação
- ILUMINAÇÃO: 100 VA até 6 m²; mais 60 VA a cada 4 m² INTEIROS.
- TOMADAS (TUG): cozinha e serviço: uma a cada 3,5 m; 600 VA nas três primeiras, 100 nas demais. Sala e quarto: uma a cada 5 m; 100 VA.
- TUE: potência do aparelho. Acima de 10 A: circuito PRÓPRIO.
# CIRCUITOS
Iluminação separada das tomadas. SEÇÃO MÍNIMA cobre: 1,5 mm² iluminação; 2,5 mm² FORÇA.
- CORES: NEUTRO azul-claro; PROTEÇÃO (PE) verde-amarelo ou verde.
# DIMENSIONAR o condutor: o MAIOR de
seção mínima, CAPACIDADE DE CONDUÇÃO (temperatura, AGRUPAMENTO), QUEDA DE TENSÃO, sobrecarga, curto e contato indireto.
- QUEDA: até 4% no circuito TERMINAL; total 7% com transformador próprio, 5% na entrada em baixa tensão.
- SOBRECARGA: IB ≤ In ≤ Iz.
# PROTEÇÃO
- DISJUNTOR: sobrecarga (térmico) e curto (magnético). CURVA B: resistivo, 3 a 5 In; C: motor leve, 5 a 10; D: 10 a 20.
- DR: fuga. 30 mA protege PESSOA. Obrigatório em banheiro, área externa, cozinha, serviço e garagem. Não substitui disjuntor.
- DPS: SURTO.
# ATERRAMENTO
1ª letra: fonte; 2ª: massas.
- TT: massa em terra própria; usa DR. TN-S: neutro e proteção SEPARADOS. TN-C: juntos (PEN); DR não funciona. IT: fonte isolada; centro cirúrgico.
- BEP: barramento de equipotencialização PRINCIPAL.
# LUMINOTÉCNICA (NBR ISO/CIE 8995-1)
N = E x A / (Φ x U x Fm). Sala de aula: 300 lux; quadro 500. LUX: lúmen por m². Cabo seguro: baixa emissão de fumaça (NBR 13570) em local cheio.
> DR cuida de gente. Disjuntor cuida do fio. DPS cuida do equipamento.`, [
  ['Um quarto de 12 m² precisa de carga mínima de iluminação, pela NBR 5410, de:', ['160 VA.', '100 VA.', '220 VA.', '180 VA.', '120 VA.'], 'Primeiros 6 m²: 100 VA. Sobram 6 m², com um grupo inteiro de 4 m²: mais 60 VA.'],
  ['O dispositivo que protege a pessoa contra choque por fuga de corrente é o:', ['DR de alta sensibilidade, 30 mA.', 'disjuntor curva C.', 'DPS classe II.', 'fusível diazed.', 'relé térmico.'], 'Ele compara a corrente que vai com a que volta. O disjuntor não percebe correntes tão pequenas.'],
  ['A corrente de projeto é 22 A e o cabo, nas condições do local, suporta 28 A. O disjuntor adequado é de:', ['25 A.', '20 A.', '32 A.', '40 A.', '16 A.'], 'A regra é IB ≤ In ≤ Iz. Aqui, 22 ≤ 25 ≤ 28.'],
  ['Entre os esquemas do tipo TN, aquele em que neutro e proteção são condutores separados em toda a instalação é o:', ['TN-S.', 'TN-C.', 'TT.', 'IT.', 'TN-C-S.'], 'No TN-C, um só condutor faz as duas funções, o que impede o uso do DR.'],
  ['Uma sala de 60 m² precisa de 300 lux. Cada luminária emite 4.000 lúmens, com fator de utilização 0,6 e de manutenção 0,8. O número mínimo é:', ['10 luminárias.', '5 luminárias.', '8 luminárias.', '15 luminárias.', '20 luminárias.'], '300 x 60 ÷ (4.000 x 0,48) = 18.000 ÷ 1.920 = 9,4. Arredonda para cima.']
]);
assunto('el10', 'ce', 'Média tensão, subestações e proteção', '', 'o_140 o_mam o_100', `
# SUBESTAÇÃO
- TRANSFORMADORA (elevadora, abaixadora), de MANOBRA. AÉREA, ABRIGADA, blindada, a GÁS (SF6).
- Carga instalada acima de 75 kW: em geral, atendimento em MÉDIA TENSÃO. Medição na baixa até 300 kVA (regra da distribuidora).
# EQUIPAMENTOS
- DISJUNTOR: abre com CARGA e CURTO. Vácuo, SF6, óleo.
- SECCIONADORA: abre SEM carga; isolamento VISÍVEL.
- CHAVE FUSÍVEL com elo. RELIGADOR: tenta de novo; falta passageira.
- PARA-RAIOS (óxido de zinco): sobretensão. TC, TP. RELÉ.
- BARRAMENTO: simples, duplo.
Sequência para desligar: disjuntor ANTES da seccionadora. Para ligar: seccionadora antes.
# PROTEÇÃO: qualidades
SELETIVIDADE (só sai o trecho com falha), RAPIDEZ, SENSIBILIDADE, CONFIABILIDADE. Zona primária e RETAGUARDA.
# CÓDIGOS ANSI
21 DISTÂNCIA (linha); 27 subtensão; 49 térmico; 50 sobrecorrente INSTANTÂNEA; 51 TEMPORIZADA; 50N/51N neutro; 59 sobretensão; 63 BUCHHOLZ (gás no óleo); 67 DIRECIONAL; 79 RELIGAMENTO; 81 frequência; 87 DIFERENCIAL (trafo, gerador).
# DIFERENCIAL 87
Entra = sai? Se não, falta INTERNA. INRUSH tem 2ª harmônica: restringe.
# TARIFA
GRUPO A (2,3 kV ou mais): binômia, demanda + consumo. GRUPO B: consumo.
- AZUL: demanda na ponta e fora. VERDE: uma demanda só.
- PONTA: 3 horas seguidas em dia útil.
- Ultrapassar a demanda contratada em mais de 5%: paga a mais.
- FATOR DE CARGA = demanda MÉDIA / MÁXIMA. FATOR DE DEMANDA = máxima / INSTALADA.
# ATERRAMENTO DA MALHA
TENSÃO DE PASSO (entre os pés) e de TOQUE. Brita ajuda. TERRÔMETRO; método WENNER mede resistividade do solo.
> Disjuntor abre carga. Seccionadora só mostra que está aberto.`, [
  ['Para desligar um alimentador com segurança, a ordem correta é:', ['abrir o disjuntor e depois a seccionadora.', 'abrir a seccionadora e depois o disjuntor.', 'abrir só a seccionadora.', 'retirar os TCs e depois o disjuntor.', 'aterrar e depois abrir o disjuntor.'], 'A seccionadora não interrompe corrente de carga: o arco pode matar. Depois se testa a tensão e se aterra.'],
  ['O relé de código ANSI 87, usado em transformador, é o:', ['diferencial.', 'de distância.', 'de subtensão.', 'de religamento.', 'direcional.'], 'Compara as correntes que entram e saem. 21 é distância; 79, religamento.'],
  ['Uma escola tem carga instalada de 120 kW e demanda máxima de 48 kW. O fator de demanda é:', ['0,40.', '2,50.', '0,72.', '0,60.', '0,48.'], '48 ÷ 120. Nem todos os aparelhos funcionam ao mesmo tempo.'],
  ['Consumo de 21.600 kWh em 720 horas e demanda máxima de 75 kW dão fator de carga de:', ['0,40.', '0,30.', '2,50.', '0,75.', '0,29.'], 'Demanda média: 21.600 ÷ 720 = 30 kW. 30 ÷ 75 = 0,40.'],
  ['A seletividade da proteção garante que:', ['só o trecho com defeito seja desligado.', 'todo o sistema desligue junto.', 'o transformador trabalhe sem perdas.', 'a tensão suba na ponta.', 'o disjuntor geral atue sempre primeiro.'], 'O dispositivo mais próximo da falha atua antes. O de cima espera, como retaguarda.']
]);
assunto('el11', 'ce', 'NR-10 e segurança', 'nr10 nr10n', 'o_n10', `
# ALCANCE
Geração, transmissão, distribuição e CONSUMO. Projeto, construção, operação, manutenção e trabalho PERTO da eletricidade.
Texto em vigor: o de 2004, até 31 de MAIO DE 2027. O novo texto (Portaria MTE nº 737/2026) vale a partir de 1º de junho de 2027.
# MEDIDAS DE CONTROLE: ordem
1 COLETIVA: prioridade para a DESENERGIZAÇÃO; depois TENSÃO DE SEGURANÇA, isolação, barreira, sinalização, bloqueio.
2 INDIVIDUAL (EPI). Proibido ADORNO pessoal.
# DESENERGIZAÇÃO: seis passos, nesta ordem
1 SECCIONAMENTO
2 IMPEDIMENTO DE REENERGIZAÇÃO (cadeado)
3 CONSTATAÇÃO DA AUSÊNCIA DE TENSÃO
4 ATERRAMENTO TEMPORÁRIO com equipotencialização
5 PROTEÇÃO dos elementos ENERGIZADOS na zona controlada
6 SINALIZAÇÃO de impedimento
# PRONTUÁRIO
Obrigatório para carga instalada ACIMA DE 75 kW. Diagrama unifilar, procedimentos, laudos, EPI, certificados, relatório.
# TENSÕES
EXTRABAIXA: até 50 V CA ou 120 V CC. BAIXA: até 1.000 V CA ou 1.500 V CC. ALTA: acima.
# PROFISSIONAIS
- QUALIFICADO: curso específico reconhecido.
- HABILITADO: qualificado COM REGISTRO no conselho.
- CAPACITADO: treinado por habilitado e sob sua RESPONSABILIDADE.
- AUTORIZADO: qualificado, capacitado ou habilitado, com ANUÊNCIA FORMAL da empresa.
# TREINAMENTO
BÁSICO 40 horas; complementar SEP 40 horas. RECICLAGEM a cada DOIS anos, ou com mudança de função, afastamento acima de 3 MESES ou mudança na instalação.
# REGRAS
- Trabalho em ALTA TENSÃO e no SEP: nunca SOZINHO.
- Ordem de serviço. DIREITO DE RECUSA diante de risco grave.
- ZONA de RISCO, CONTROLADA e LIVRE. Ensaios de EPI e ferramenta isolada.
- RISCOS: CHOQUE (acima de 30 mA pode fibrilar), ARCO (queimadura), campo.
- Emergência: desligar a fonte; RCP e primeiros socorros.
> Testar vem antes de aterrar. Sinalizar é o último passo.`, [
  ['Na desenergização, logo após o seccionamento, vem:', ['o impedimento de reenergização.', 'o aterramento temporário.', 'a constatação da ausência de tensão.', 'a sinalização de impedimento.', 'a proteção dos elementos energizados.'], 'Travar com cadeado evita que alguém religue. Só então se testa a tensão.'],
  ['O engenheiro eletricista formado e com registro no CREA é, para a NR-10, um profissional:', ['habilitado.', 'apenas capacitado.', 'apenas advertido.', 'autorizado de forma automática.', 'apenas instruído.'], 'Para ser autorizado, falta a anuência formal da empresa e o treinamento.'],
  ['O Prontuário de Instalações Elétricas é obrigatório para estabelecimento com carga instalada:', ['superior a 75 kW.', 'superior a 10 kW.', 'superior a 300 kW.', 'de qualquer valor.', 'superior a 1.000 kW.'], 'Os demais precisam, pelo menos, do esquema unifilar atualizado.'],
  ['A primeira medida de proteção coletiva a considerar é:', ['a desenergização.', 'o uso de luvas.', 'o uso de capacete.', 'a retirada de adornos.', 'a cadeira isolante.'], 'Sem energia não há choque. O EPI só completa a proteção.'],
  ['Um eletricista ficou afastado do trabalho por quatro meses. Ao voltar, ele deve:', ['fazer treinamento de reciclagem.', 'retomar direto, se for experiente.', 'esperar o prazo de dois anos do curso.', 'refazer o curso técnico.', 'trabalhar só em alta tensão.'], 'Afastamento acima de três meses exige reciclagem, mesmo dentro dos dois anos.']
]);
assunto('el12', 'ce', 'Proteção contra raios: NBR 5419', '', 'o_549', `
# NORMA
NBR 5419, edição de MARÇO DE 2026 (substituiu a de 2015). Partes: 1 princípios; 2 ANÁLISE DE RISCO; 3 danos físicos e perigo à vida (SPDA); 4 sistemas eletrônicos (MPS).
PROTEÇÃO completa (PDA) = SPDA + MPS.
# ANÁLISE DE RISCO
Dita se precisa e qual o nível. Considera tamanho, lugar, uso, ocupação e DENSIDADE de raios (Ng). Escola: muita gente. Risco acima do TOLERÁVEL: proteger.
Fontes de dano: S1 na estrutura; S2 perto dela; S3 na linha; S4 perto da linha.
# NÍVEIS: I (mais rigoroso) a IV
# SPDA EXTERNO: três subsistemas
- CAPTAÇÃO: recebe o raio. Métodos: ÂNGULO de proteção (Franklin), ESFERA ROLANTE, MALHAS (Faraday).
- DESCIDA: leva à terra.
- ATERRAMENTO: espalha no solo.
# VALORES por nível I, II, III, IV
- Raio da ESFERA: 20, 30, 45, 60 m.
- MALHA: 5 x 5, 10 x 10, 15 x 15, 20 x 20 m.
- Distância entre DESCIDAS: 10, 10, 15, 20 m.
# ATERRAMENTO
Preferência por ANEL em volta da estrutura, ou a ARMADURA da fundação (NATURAL). Uma só malha para tudo. Não há mais valor fixo de 10 ohms.
Estrutura metálica e armadura contínua podem ser componente NATURAL.
# SPDA INTERNO
EQUIPOTENCIALIZAÇÃO (BEP) e DISTÂNCIA DE SEGURANÇA: evitam CENTELHAMENTO.
# DPS
- CLASSE I: entrada, corrente do raio (10/350 µs). CLASSE II: quadros, surto induzido (8/20). CLASSE III: perto do aparelho.
Coordenados entre si.
# CUIDADOS
PARA-RAIOS RADIOATIVO: proibido, recolher à CNEN. Captor não atrai nem impede raio. Inspeção PERIÓDICA e depois de descarga.
Em temporal: sair do campo, da quadra e da água. Amazônia: uma das áreas com mais raios do mundo.
> Nível I é o mais rigoroso: esfera menor, malha menor.`, [
  ['São subsistemas do SPDA externo:', ['captação, descida e aterramento.', 'captação, DPS e disjuntor.', 'descida, DR e fusível.', 'aterramento, nobreak e gerador.', 'captação, iluminação e descida.'], 'O interno cuida da equipotencialização e da distância de segurança.'],
  ['No método da esfera rolante, o raio para o nível de proteção I é:', ['20 m.', '30 m.', '45 m.', '60 m.', '10 m.'], 'Quanto mais rigoroso o nível, menor a esfera. 60 m é do nível IV.'],
  ['Para decidir se uma escola precisa de SPDA, o primeiro passo é:', ['a análise de risco da parte 2 da NBR 5419.', 'instalar um captor Franklin no telhado.', 'medir 10 ohms no terreno.', 'comprar DPS classe III.', 'consultar só a altura do prédio.'], 'A análise junta ocupação, tamanho, local e densidade de raios, e define o nível.'],
  ['O DPS indicado para a entrada da edificação que tem SPDA externo é o de classe:', ['I.', 'II, apenas.', 'III, apenas.', 'C.', 'D.'], 'Ele suporta parte da corrente direta do raio. Classe II vai nos quadros e III, junto do equipamento.'],
  ['A equipotencialização, na proteção contra raios, serve para:', ['reduzir diferenças de potencial e evitar centelhamento.', 'aumentar a tensão entre as massas.', 'impedir a formação de nuvens.', 'separar todas as malhas de terra.', 'substituir os condutores de descida.'], 'Ligando massas, tubulações e terras, elas sobem de potencial juntas.']
]);
assunto('el13', 'ce', 'Eficiência, energia solar, geração e manutenção', 'l14300', 'o_143 o_100 o_mam', `
# EFICIÊNCIA ENERGÉTICA
Mesmo resultado com MENOS energia. PROCEL, PROCEL EDIFICA, PEE da ANEEL. Lei nº 10.295/2001.
- LED, ar INVERTER (EER/SCOP, selo), motor IR3, sensor de presença, cor clara, sombra e vento.
- ECONOMIA = (P antiga - P nova) x horas. PAYBACK simples = investimento / economia anual.
- ENERGIA DE REFERÊNCIA: 1 kWh. Gestão: ISO 50001.
# FOTOVOLTAICA
- EFEITO FOTOVOLTAICO: luz vira CC no silício. Solar TÉRMICO aquece água: é outra coisa.
- Partes: MÓDULOS, string box, INVERSOR (CC para CA, com MPPT: ponto de máxima potência), medidor bidirecional.
- ON-GRID: ligado à rede; para quando a rede cai (ANTI-ILHAMENTO). OFF-GRID: BATERIA e controlador. HÍBRIDO.
- Módulos em SÉRIE somam TENSÃO; em PARALELO, CORRENTE. CALOR reduz a tensão.
- ENERGIA = P (kWp) x HSP x dias x PR. Ex.: 10 x 4,5 x 30 x 0,8 = 1.080 kWh.
- No hemisfério SUL: voltado para o NORTE. Cuidado com SOMBRA.
# LEI Nº 14.300/2022
MICROGERAÇÃO: até 75 kW. MINIGERAÇÃO: acima, até 5 MW (despachável) ou 3 MW. SISTEMA DE COMPENSAÇÃO: crédito por 60 MESES. Cobrança gradual do FIO B.
# GERADOR A DIESEL
Emergência. QTA: quadro de TRANSFERÊNCIA automática, com INTERTRAVAMENTO: nunca juntar com a rede. Potência standby, prime, contínua. NOBREAK cobre os segundos da partida. Regime n = 1.800 rpm, 4 polos.
# MANUTENÇÃO
- CORRETIVA: depois da falha. PREVENTIVA: por TEMPO. PREDITIVA: pelo ESTADO: TERMOGRAFIA, VIBRAÇÃO, análise do ÓLEO, megômetro. DETECTIVA: falha oculta.
- MTBF: tempo médio entre falhas. MTTR: de reparo. DISPONIBILIDADE = MTBF / (MTBF + MTTR).
> Preventiva olha o calendário. Preditiva olha o equipamento.`, [
  ['Um sistema de 10 kWp, com 4,5 horas de sol pleno ao dia e desempenho de 80%, gera em 30 dias:', ['1.080 kWh.', '1.350 kWh.', '360 kWh.', '108 kWh.', '1.620 kWh.'], 'Potência x horas de sol x dias x desempenho: 10 x 4,5 x 30 x 0,8 = 1.080.'],
  ['Trocar 100 lâmpadas de 40 W por LED de 18 W, com uso de 2.000 horas ao ano, economiza por ano:', ['4.400 kWh.', '8.000 kWh.', '3.600 kWh.', '2.200 kWh.', '440 kWh.'], '100 x 22 W = 2,2 kW. 2,2 x 2.000 h = 4.400 kWh.'],
  ['A inspeção por termografia que aponta um contato quente antes da falha é manutenção:', ['preditiva.', 'corretiva.', 'preventiva por calendário.', 'detectiva.', 'emergencial.'], 'Ela acompanha o estado do equipamento. A preventiva troca por tempo, mesmo sem sinal de defeito.'],
  ['Um sistema fotovoltaico ligado à rede, sem bateria, durante a falta de energia:', ['desliga, por segurança da equipe da rede.', 'continua a alimentar a rua.', 'passa a gerar o dobro.', 'funciona como nobreak.', 'muda para corrente contínua na tomada.'], 'É a proteção anti-ilhamento. Para funcionar sozinho, precisa de bateria ou inversor híbrido.'],
  ['Um gerador tem MTBF de 980 h e MTTR de 20 h. A disponibilidade é:', ['98%.', '2%.', '96%.', '49%.', '90%.'], 'Disponibilidade = MTBF ÷ (MTBF + MTTR) = 980 ÷ 1.000 = 0,98.']
]);
assunto('el14', 'ce', 'Projeto, orçamento e fiscalização', 'l14133 sinapi', 'o_141 o_mam o_cre', `
# PROJETO ELÉTRICO
Memorial, planta, DIAGRAMA UNIFILAR, quadro de cargas, lista de material, ART.
- UNIFILAR: caminho geral. MULTIFILAR: todos os fios. FUNCIONAL: comando.
- Demanda, curto, seletividade, aterramento.
# ACIONAMENTO: comando de motor
CONTATOR (liga à distância), RELÉ TÉRMICO (sobrecarga), FUSÍVEL ou disjuntor-motor (curto), BOTOEIRA, contato de SELO (mantém ligado), INTERTRAVAMENTO (evita fechar os dois).
# LEI Nº 14.133/2021
- ESTUDO TÉCNICO PRELIMINAR, termo de referência, PROJETO BÁSICO e EXECUTIVO.
- CONCORRÊNCIA: obra e serviço especial. PREGÃO: bem e serviço COMUM.
- FISCAL do contrato (art. 117): anota ocorrências, manda corrigir, avisa o superior. GESTOR coordena. Pode ter apoio de terceiros, mas a responsabilidade não passa toda para eles.
- RECEBIMENTO provisório e DEFINITIVO.
- ALTERAÇÃO: até 25%; reforma, acréscimo de até 50%.
- SANÇÕES: advertência, MULTA, IMPEDIMENTO de licitar (até 3 anos) e declaração de INIDONEIDADE (3 a 6 anos).
- Contratada responde por dano, encargo trabalhista; a Administração responde de modo solidário pelo PREVIDENCIÁRIO e subsidiário pelo TRABALHISTA se falhar na fiscalização, em serviço contínuo com dedicação exclusiva.
# ORÇAMENTO
SINAPI, composição, BDI. MEDIÇÃO pelo que foi feito. CRONOGRAMA físico-financeiro.
# COMISSIONAMENTO
Testar antes de receber: inspeção VISUAL, CONTINUIDADE do PE, RESISTÊNCIA DE ISOLAMENTO (500 V CC, mínimo 0,5 MΩ até 500 V na edição de 2004; conferir a edição em uso), polaridade, DR.
# AS BUILT
Desenho do que ficou PRONTO de fato.
# RESPONSABILIDADE
ART no CREA (Lei nº 6.496/1977). Lei nº 5.194/1966. Código de Ética do CONFEA.
> Fiscal acompanha e anota. Gestor coordena o contrato.`, [
  ['O fiscal do contrato nota que os cabos instalados são mais finos que os do projeto. Ele deve:', ['registrar, exigir a correção e avisar o superior, se passar de sua competência.', 'aceitar, se a obra estiver no prazo.', 'refazer o serviço por conta própria.', 'pagar e cobrar depois.', 'rescindir o contrato sozinho.'], 'O art. 117 manda anotar as ocorrências e determinar o que for preciso para regularizar.'],
  ['O contato auxiliar que mantém o contator ligado depois que se solta o botão é o de:', ['selo.', 'intertravamento.', 'sinalização.', 'sobrecarga.', 'aterramento.'], 'Ele fica em paralelo com o botão de ligar. O intertravamento impede dois contatores juntos.'],
  ['O desenho atualizado com a instalação como foi executada se chama:', ['as built.', 'anteprojeto.', 'termo de referência.', 'croqui de estudo.', 'projeto básico.'], 'É fundamental para manutenção e para o prontuário da NR-10.'],
  ['A declaração de inidoneidade, na Lei nº 14.133/2021, impede de licitar por:', ['3 a 6 anos, em todo o país.', 'até 3 anos, só no ente que aplicou.', '1 ano, em todo o país.', '10 anos, no município.', 'prazo sem fim.'], 'O impedimento de licitar é mais brando: até 3 anos e só no ente federativo que aplicou.'],
  ['Em um comando de motor, o relé térmico protege contra:', ['sobrecarga.', 'curto-circuito.', 'surto atmosférico.', 'fuga à terra de 30 mA.', 'falta de aterramento.'], 'Para o curto, usa-se fusível ou disjuntor. O relé é lento demais para isso.']
]);
PROVA.ael = { ap: 'eletca insteta nr10 nr10n l14300 l14133', mais: '' };
