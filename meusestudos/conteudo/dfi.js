// Conhecimentos específicos do Professor de Física (Anexo III do Edital 01/2026). O formato de assunto() está em superior.js.
Object.assign(OBRAS, { f_hal: ['Halliday, Resnick e Walker. Fundamentos de física, volumes 1 a 4', ''], f_hew: ['Hewitt, Paul. Física conceitual', ''], f_nus: ['Nussenzveig, Moysés. Curso de física básica', ''], f_gre: ['GREF. Física: mecânica, térmica, óptica e eletromagnetismo', 'gref'], f_ram: ['Ramalho, Ferraro e Soares. Os fundamentos da física', ''], f_mor: ['Moreira, Marco Antonio. Aprendizagem significativa', ''], f_car: ['Carvalho, Anna Maria Pessoa de (org.). Ensino de ciências por investigação', ''] });
Object.assign(SUP.materiais, { prfi: ['Física: livro didático público','Secretaria da Educação do Paraná','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/PR/Cadernos%20SEED-PR/Apostila_SEED_Fisica.pdf'], amfi: ['Proposta curricular do Amazonas: Física','Seduc/AM, Ensino Médio','Documento em PDF','https://fep.if.usp.br/~profis/arquivo/docs_curriculares/AM/Amazonas_Proposta_Curricular_de_Fisica_para_o_Ensino_Medio.pdf'], gref: ['Leituras de Física: mecânica, parte 1','GREF, Instituto de Física da USP','Livro em PDF','https://fep.if.usp.br/~profis/arquivo/gref/blocos/mec1.pdf'] });
Object.assign(SUP.pdfs, { prfi: [232,'aqui','livro público: reprodução autorizada com a fonte'], amfi: [82,'fora','documento público do Estado'], gref: [40,'fora','livre para uso escolar'] });
assunto('fi1', 'ce', 'Movimento e leis de Newton', 'gref prfi cien1', 'f_hal f_hew f_ram', `
# Movimento
- Uniforme: s = s₀ + v·t.
- Com aceleração constante: v = v₀ + a·t; s = s₀ + v₀·t + a·t²/2; v² = v₀² + 2·a·Δs.
- Queda livre, sem ar: todos os corpos caem com a mesma aceleração, g.
- Lançamento: horizontal uniforme e vertical acelerado, INDEPENDENTES. No ponto mais alto, a velocidade vertical é zero, mas a aceleração continua g.
Nos gráficos: a inclinação de s × t é a velocidade; a de v × t é a aceleração; a ÁREA de v × t é o deslocamento.
# Leis de Newton
1. INÉRCIA: sem força resultante, fica parado ou em movimento reto e uniforme.
2. F = m·a.
3. AÇÃO E REAÇÃO: mesma intensidade, sentidos contrários, em corpos DIFERENTES. Nunca se anulam.
# Forças
- Peso: P = m·g. Massa é em kg; peso, em newtons.
- Normal: perpendicular à superfície. Não é a reação do peso.
- ATRITO: estático até o máximo μₑ·N; cinético μ·N. Em geral, não depende da área.
- Elástica: F = k·x.
# Movimento circular
Resultante CENTRÍPETA: m·v²/r, para o centro. Ela muda a direção da velocidade.
# Elevador
Subindo com aceleração para cima, a balança marca mais. Em velocidade constante, marca o peso normal.
> Velocidade não precisa de força para se manter. Força é para MUDAR a velocidade.`, [
  ['Um barco desliga o motor e continua avançando por alguns metros. A melhor explicação é:', ['a inércia, até que a resistência da água o pare.', 'a força do motor, que fica guardada no casco e acaba aos poucos.', 'a reação da água, maior do que a ação do barco.', 'o peso do barco, que o empurra para a frente.', 'a força normal, que aponta no sentido do movimento.'], 'Não há força empurrando para a frente. A resistência é que reduz a velocidade. A “força guardada” é concepção comum dos alunos.'],
  ['Um corpo de 4 kg parte do repouso e recebe força resultante constante de 12 N. Após 5 s, sua velocidade é de:', ['15 m/s', '3 m/s', '12 m/s', '20 m/s', '60 m/s'], 'a = 12/4 = 3 m/s². Então v = 3 · 5 = 15 m/s.'],
  ['Uma pedra é lançada para cima. No ponto mais alto, desprezando o ar, a pedra tem:', ['velocidade nula e aceleração igual a g.', 'velocidade e aceleração nulas, porque ela para no ar.', 'velocidade nula e aceleração para cima.', 'velocidade máxima e aceleração nula.', 'aceleração nula e força resultante nula.'], 'O peso age o tempo todo. Se a aceleração fosse nula, a pedra ficaria parada lá em cima.'],
  ['Um caminhão grande bate de frente em um carro pequeno. Durante a batida, a força que o caminhão faz no carro, em comparação com a que o carro faz no caminhão, é:', ['igual.', 'maior, porque o caminhão tem mais massa.', 'maior, se o caminhão estiver mais rápido.', 'menor, porque o carro se deforma mais.', 'nula depois do primeiro contato.'], 'É a terceira lei. O efeito é diferente, porque a mesma força causa aceleração maior no corpo de menor massa.'],
  ['Uma caixa de 10 kg está parada sobre o piso, com μₑ = 0,5 e g = 10 m/s². Empurrada com 30 N na horizontal, a força de atrito vale:', ['30 N', '50 N', '100 N', '20 N', '5 N'], 'O máximo estático é 0,5 · 100 = 50 N. Como 30 N não o supera, a caixa fica parada, e o atrito se iguala à força aplicada.'],
]);
assunto('fi2', 'ce', 'Energia, trabalho, momento linear e colisões', 'gref prfi cien1', 'f_hal f_nus f_ram', `
# Trabalho
W = F · d · cos θ. Em joules. Força perpendicular ao deslocamento não realiza trabalho: a centrípeta, a normal no plano.
Teorema: o trabalho da RESULTANTE é igual à variação da energia cinética.
# Energia
- Cinética: m·v²/2. Dobrou a velocidade, QUADRUPLICOU a energia. Por isso, a distância de frenagem cresce tanto.
- Potencial gravitacional: m·g·h. Elástica: k·x²/2.
- Energia mecânica se conserva quando só forças CONSERVATIVAS trabalham. Com atrito, parte vira calor; a energia TOTAL se conserva sempre.
# Potência
P = W/t, em watts. Também P = F·v. Rendimento = útil/total.
# Momento linear
- p = m·v, vetor.
- IMPULSO: I = F·Δt = variação de p. O airbag aumenta o TEMPO e diminui a força.
- Sem força externa resultante, o momento do sistema se conserva. Exemplos: recuo da arma, remo, foguete.
# Colisões
Em todas as colisões isoladas, o momento se conserva.
- ELÁSTICA: a energia cinética também se conserva.
- Inelástica: parte da cinética se perde.
- PERFEITAMENTE inelástica: os corpos seguem JUNTOS. Maior perda.
# Centro de massa
Na explosão no ar, o centro de massa segue a mesma parábola.
> Na batida em que os carros ficam grudados, use o momento, e não a energia.`, [
  ['Se a velocidade de um carro passa de 40 km/h para 80 km/h, sua energia cinética fica:', ['quatro vezes maior.', 'duas vezes maior.', 'oito vezes maior.', 'igual, porque a massa não mudou.', 'dezesseis vezes maior.'], 'A energia depende do quadrado da velocidade: 2² = 4. A distância de frenagem também quadruplica, com a mesma força.'],
  ['Um vagão de 2.000 kg, a 6 m/s, bate em outro igual, parado, e os dois seguem engatados. A velocidade final é de:', ['3 m/s', '6 m/s', '4,2 m/s', '2 m/s', '12 m/s'], '2.000 · 6 = 4.000 · v, e v = 3 m/s. Quem conserva a energia cinética encontra 4,2 m/s, que é errado nesse caso.'],
  ['O airbag protege o motorista porque:', ['aumenta o tempo de parada e reduz a força média.', 'diminui a variação do momento linear do corpo.', 'aumenta o impulso recebido pelo corpo, o que reduz a energia.', 'elimina a inércia do motorista.', 'reduz a massa do motorista na hora do impacto.'], 'A variação do momento é a mesma: o corpo precisa parar. Com mais tempo, a força é menor.'],
  ['Uma criança de 30 kg desce, a partir do repouso, um escorregador de 2 m de altura e chega embaixo a 4 m/s. Com g = 10 m/s², a energia dissipada foi de:', ['360 J', '600 J', '240 J', '840 J', '120 J'], 'Inicial: 30 · 10 · 2 = 600 J. Final: 30 · 16/2 = 240 J. A diferença, 360 J, virou calor.'],
  ['Um satélite em órbita circular é puxado pela força gravitacional da Terra. O trabalho dessa força em uma volta é:', ['nulo, porque a força é perpendicular à velocidade.', 'positivo, porque a força o acelera o tempo todo.', 'negativo, porque a força o freia e o faz cair aos poucos.', 'igual à energia cinética do satélite.', 'infinito, porque o movimento não para.'], 'A força só muda a direção da velocidade. A energia cinética permanece constante na órbita circular.'],
]);
assunto('fi3', 'ce', 'Rotação, gravitação e fluidos', 'prfi gref cien1', 'f_hal f_nus f_hew', `
# Corpo rígido
- TORQUE = força · braço. Maçaneta longe da dobradiça: menos força.
- Equilíbrio: soma das forças zero E soma dos torques zero.
- Segunda lei na rotação: torque = I·α. I é o momento de inércia: depende da massa e de COMO ela se distribui.
- MOMENTO ANGULAR: L = I·ω. Sem torque externo, conserva-se. A bailarina fecha os braços: I diminui e ela gira mais rápido.
# Gravitação
- Kepler: órbitas ELÍPTICAS, com o Sol em um foco; áreas iguais em tempos iguais (mais rápido perto do Sol); T²/R³ constante.
- Newton: F = G·M·m/d². Dobrou a distância, a força cai a um QUARTO.
- Na estação espacial há gravidade: astronautas flutuam porque estão em queda junto com a nave.
# Fluidos parados
- Pressão: p = F/A. Com a profundidade: p = p₀ + d·g·h. Depende da ALTURA do líquido, e não da forma do recipiente.
- PASCAL: a pressão se transmite por igual. Macaco hidráulico.
- ARQUIMEDES: empuxo = peso do líquido DESLOCADO = d·V·g.
Flutuar: empuxo igual ao peso.
# Fluidos em movimento
- Continuidade: A·v constante. O rio estreita, a água acelera.
- BERNOULLI: onde a velocidade é maior, a pressão é menor. Telhado que voa no temporal, asa do avião.
> Barco que passa do rio para o mar sobe um pouco: a água salgada é mais densa. O empuxo é o mesmo, igual ao peso.`, [
  ['Um barco carregado sai do rio e entra no mar. Como a água do mar é mais densa, o barco:', ['flutua com menor parte do casco submersa.', 'afunda um pouco mais, porque o peso aumenta.', 'recebe empuxo maior e acelera para cima sem parar.', 'mantém o mesmo volume submerso.', 'perde massa durante a passagem.'], 'O empuxo continua igual ao peso. Com água mais densa, basta deslocar volume menor.'],
  ['Ao fechar os braços durante o giro, a patinadora gira mais rápido porque:', ['seu momento de inércia diminui e o momento angular se conserva.', 'seu momento angular aumenta, com a força dos músculos sobre o gelo.', 'sua massa diminui.', 'o atrito com o gelo a empurra no sentido do giro.', 'a força centrífuga faz crescer o torque externo.'], 'L = I·ω é constante. Com I menor, ω cresce.'],
  ['Se a distância entre dois corpos triplica, a força gravitacional entre eles fica:', ['9 vezes menor.', '3 vezes menor.', '6 vezes menor.', '9 vezes maior.', 'igual.'], 'A força depende do inverso do quadrado da distância: 1/3² = 1/9.'],
  ['Em um temporal, o vento forte sobre a casa fechada arranca o telhado. Pelo princípio de Bernoulli, isso ocorre porque:', ['a pressão do ar fica menor em cima do que dentro da casa.', 'a pressão do ar fica maior em cima e empurra o telhado para baixo.', 'o peso do telhado diminui com o vento.', 'o ar parado de dentro tem densidade zero.', 'o vento anula a força da gravidade na região.'], 'Com velocidade maior, a pressão é menor. O ar de dentro empurra o telhado para cima.'],
  ['Uma tábua de 4 m, de massa desprezível, está apoiada no centro. Uma criança de 30 kg senta a 2 m do apoio. Para equilibrar, um adulto de 60 kg deve sentar do outro lado, a:', ['1 m do apoio.', '2 m do apoio.', '0,5 m do apoio.', '1,5 m do apoio.', '4 m do apoio.'], 'Os torques se igualam: 30 · 2 = 60 · x. Logo, x = 1 m.'],
]);
assunto('fi4', 'ce', 'Oscilações e ondas', 'prfi cien1', 'f_hal f_nus f_hew', `
# Movimento harmônico simples
Vai e vem em torno do equilíbrio, com força proporcional e contrária ao deslocamento.
- Massa e mola: T = 2π√(m/k). Não depende da amplitude.
- PÊNDULO: T = 2π√(L/g). Não depende da MASSA. Na Lua, demora mais.
- No centro: velocidade máxima, aceleração zero. Nos extremos: velocidade zero, aceleração máxima.
# Amortecido, forçado e ressonância
- Amortecido: perde energia, e a amplitude diminui.
- RESSONÂNCIA: a frequência de fora é igual à natural. A amplitude cresce muito. Balanço, taça que quebra, micro-ondas não é ressonância da água como se diz.
# Ondas
Transportam ENERGIA, sem transportar matéria. v = λ·f.
- Mecânicas: precisam de meio. Som, corda, água. Eletromagnéticas: não precisam. Luz, rádio.
- Transversais: luz, corda. LONGITUDINAIS: som no ar.
A FREQUÊNCIA depende da fonte. Ao mudar de meio, mudam a velocidade e o comprimento, e a frequência NÃO muda.
# Fenômenos
Reflexão (eco), refração, DIFRAÇÃO (contorna obstáculo), INTERFERÊNCIA (superposição: construtiva ou destrutiva). Polarização: só em TRANSVERSAIS.
# Onda estacionária
Nós e ventres. Corda de violão: fₙ = n·v/2L. Corda mais curta ou mais esticada: som mais agudo.
# Som
Altura: frequência. Intensidade: amplitude, em decibéis. TIMBRE: forma da onda, distingue instrumentos.
# Efeito DOPPLER
Fonte que se aproxima: som mais agudo. Que se afasta: mais grave.
> “Som alto”, na Física, é agudo. Volume é intensidade.`, [
  ['Para que um relógio de pêndulo que atrasa volte a marcar a hora certa, deve-se:', ['diminuir o comprimento do pêndulo.', 'aumentar o comprimento do pêndulo.', 'aumentar a massa pendurada na ponta do fio.', 'diminuir a massa pendurada.', 'levá-lo para um lugar com gravidade menor.'], 'O período está longo. Como T depende de √(L/g), um fio menor reduz o período. A massa não interfere.'],
  ['Uma onda passa da parte funda para a parte rasa de um lago, onde a velocidade é menor. Nessa passagem:', ['a frequência se mantém e o comprimento de onda diminui.', 'a frequência diminui e o comprimento de onda se mantém.', 'a frequência e o comprimento de onda diminuem na mesma proporção.', 'a frequência aumenta.', 'nenhuma das grandezas muda.'], 'Quem define a frequência é a fonte. Com v menor e f igual, λ = v/f diminui.'],
  ['Um violão e uma flauta tocam a mesma nota, com a mesma intensidade. Distinguimos os dois pelo:', ['timbre.', 'volume.', 'período.', 'comprimento de onda fundamental.', 'nível de decibéis.'], 'A frequência fundamental é a mesma, mas a forma da onda, com seus harmônicos, é diferente.'],
  ['Uma corda de 60 cm, presa nas pontas, vibra no modo fundamental com onda de velocidade 240 m/s. A frequência é de:', ['200 Hz', '400 Hz', '144 Hz', '100 Hz', '4 Hz'], 'No fundamental, λ = 2L = 1,2 m. Então f = 240/1,2 = 200 Hz.'],
  ['O fenômeno que ocorre com a luz, mas não com o som no ar, é a:', ['polarização.', 'difração.', 'interferência.', 'reflexão.', 'refração.'], 'Só ondas transversais podem ser polarizadas. O som no ar é longitudinal.'],
]);
assunto('fi5', 'ce', 'Termodinâmica', 'prfi cien1', 'f_hal f_nus f_gre', `
# Temperatura e calor
Kelvin = Celsius + 273. Calor é energia em trânsito por diferença de temperatura.
- SENSÍVEL: Q = m·c·ΔT. Muda a temperatura.
- LATENTE: Q = m·L. Muda o estado, com temperatura constante.
A água tem calor específico ALTO: demora a esquentar e a esfriar. Por isso a beira do rio tem temperatura mais estável.
# Dilatação
ΔL = L₀·α·ΔT. A água é exceção: entre 0 e 4 °C, ao aquecer, CONTRAI. O gelo flutua, e o lago congela por cima.
# Gás ideal
p·V = n·R·T, com T em KELVIN.
Teoria cinética: a temperatura mede a energia cinética MÉDIA das moléculas; a pressão vem das batidas nas paredes.
# 1ª lei: conservação da energia
ΔU = Q − W.
- ISOTÉRMICA: ΔU = 0.
- Isovolumétrica: W = 0.
- Isobárica: W = p·ΔV.
- ADIABÁTICA: Q = 0. Na expansão, o gás ESFRIA. Aerossol, nuvem.
# 2ª lei
O calor não passa sozinho do frio para o quente. Nenhuma máquina transforma TODO o calor em trabalho em um ciclo. A ENTROPIA do Universo não diminui; cresce nos processos IRREVERSÍVEIS.
# Máquinas
Rendimento = W/Q quente. CARNOT: o máximo teórico, 1 − T fria/T quente, em kelvin.
Geladeira: usa trabalho para tirar calor de dentro. Deixá-la aberta AQUECE a cozinha.
> No Carnot, usar Celsius é o erro que a banca espera.`, [
  ['Uma máquina de Carnot opera entre 27 °C e 327 °C. O rendimento máximo é de:', ['50%', '92%', '8%', '100%', '33%'], 'Em kelvin: 300 e 600. 1 − 300/600 = 0,5. Usando Celsius, chega-se a 92%, que é errado.'],
  ['Deixar a porta da geladeira aberta, em uma cozinha fechada, faz a temperatura do ambiente:', ['aumentar, porque o motor consome energia e a libera como calor.', 'diminuir, porque o ar frio sai e se espalha por todo o cômodo.', 'ficar igual, porque o calor retirado volta inteiro.', 'diminuir só nos primeiros dias.', 'cair até a temperatura do congelador.'], 'O calor devolvido atrás é maior do que o retirado: soma-se o trabalho do compressor.'],
  ['O gás de um spray sai frio da lata porque sofre expansão rápida, próxima da:', ['adiabática, em que a energia interna diminui.', 'isotérmica, em que a energia interna aumenta.', 'isovolumétrica, em que o volume não se altera.', 'isobárica, em que a pressão aumenta.', 'cíclica, em que a temperatura volta ao valor inicial.'], 'Não há tempo para trocar calor. O gás realiza trabalho à custa da energia interna e esfria.'],
  ['Para aquecer 200 g de água de 25 °C a 75 °C, com c = 1 cal/g·°C, são necessárias:', ['10.000 cal', '5.000 cal', '15.000 cal', '2.500 cal', '20.000 cal'], 'Q = 200 · 1 · 50 = 10.000 cal. O calor depende da variação, e não da temperatura final.'],
  ['Um gás ideal a 27 °C é aquecido, em recipiente rígido, até que a pressão dobre. A temperatura final é de:', ['327 °C', '54 °C', '600 °C', '127 °C', '273 °C'], 'Com V constante, p/T é constante. 300 K passa a 600 K, que são 327 °C.'],
]);
assunto('fi6', 'ce', 'Eletrostática e circuitos elétricos', 'prfi cien1', 'f_hal f_gre f_ram', `
# Carga e campo
- Eletrização: atrito, contato, INDUÇÃO. A carga se conserva e é múltipla de e.
- COULOMB: F = k·q₁·q₂/d².
- CAMPO: E = F/q. Sai da positiva, chega à negativa.
- LEI DE GAUSS: o fluxo por superfície fechada depende só da carga INTERNA. Dentro de condutor em equilíbrio, E = 0: é a GAIOLA DE FARADAY. Por isso o carro protege no raio, e não por causa do pneu.
- POTENCIAL: V = k·q/d. Trabalho = q·U.
# Corrente
i = Q/t. Os elétrons andam devagar; o que se propaga rápido é o campo.
- OHM: U = R·i. Resistência: R = ρ·L/A. Fio comprido resiste mais; grosso, menos.
- POTÊNCIA: P = U·i = R·i² = U²/R.
# Associação
- SÉRIE: mesma corrente; R soma. Se um queima, todos apagam.
- PARALELO: mesma tensão; 1/R soma; a resistência total fica MENOR que a menor. É a instalação da casa.
Gerador real: U = E − r·i. Curto-circuito: resistência quase zero, corrente enorme.
# Casa segura
- DISJUNTOR: protege contra corrente alta. DR: desliga na fuga, protege pessoas. ATERRAMENTO.
- Muitos aparelhos no mesmo “benjamim”: corrente somada e fio quente.
# Chuveiro
Em “quente”, a resistência é MENOR. Com a mesma tensão, P = U²/R aumenta.
> Aparelho de 127 V ligado em 220 V recebe cerca de 3 vezes a potência: (220/127)².`, [
  ['Ao mudar a chave do chuveiro de “morno” para “quente”, com a tensão constante, a resistência elétrica:', ['diminui, e a potência aumenta.', 'aumenta, e a potência também aumenta.', 'aumenta, e a corrente diminui.', 'diminui, e a corrente também diminui, o que esquenta mais a água.', 'não muda, só a corrente aumenta.'], 'P = U²/R. Usa-se um pedaço menor do resistor, a corrente cresce e a água esquenta mais.'],
  ['Três resistores de 6 Ω são ligados em paralelo. A resistência equivalente é de:', ['2 Ω', '18 Ω', '6 Ω', '3 Ω', '0,5 Ω'], 'Para n resistores iguais, R/n = 6/3 = 2 Ω. Em série, seriam 18 Ω.'],
  ['Durante uma tempestade, quem está dentro de um carro fechado fica protegido porque:', ['a carga se distribui na lataria e o campo no interior é nulo.', 'os pneus de borracha isolam completamente o carro do solo.', 'o raio só atinge objetos que estão parados.', 'o vidro absorve a descarga elétrica.', 'o motor ligado neutraliza a carga da nuvem.'], 'É a gaiola de Faraday. A descarga atravessa quilômetros de ar, e a borracha do pneu não a deteria.'],
  ['Em uma instalação de 127 V, um fio suporta 20 A. A potência total máxima que pode ser ligada a ele é de:', ['2.540 W', '6,35 W', '1.270 W', '147 W', '4.400 W'], 'P = U·i = 127 · 20 = 2.540 W. Acima disso, o disjuntor deve desligar.'],
  ['Se a distância entre duas cargas é reduzida à metade, a força elétrica entre elas fica:', ['quatro vezes maior.', 'duas vezes maior.', 'quatro vezes menor.', 'duas vezes menor.', 'oito vezes maior.'], 'A força varia com o inverso do quadrado da distância: 1/(1/2)² = 4.'],
]);
assunto('fi7', 'ce', 'Magnetismo, indução e ondas eletromagnéticas', 'prfi cien1', 'f_hal f_gre f_hew', `
# Ímãs
Dois polos sempre juntos: partir o ímã cria dois ímãs. Linhas saem do norte e entram no sul. A bússola aponta porque a Terra se comporta como um ímã; o polo norte GEOGRÁFICO fica perto do polo SUL magnético.
# Corrente cria campo
OERSTED: a corrente desvia a bússola.
- BIOT-SAVART: o campo de cada pedaço de fio.
- AMPÈRE: fio reto, B = μ₀·i/(2π·d). Solenoide: campo quase uniforme dentro. Eletroímã.
# Força magnética
- LORENTZ: F = q·v·B·sen θ. É PERPENDICULAR à velocidade: desvia, não muda a rapidez, NÃO realiza trabalho. Carga parada não sofre.
- No fio: F = B·i·L·sen θ. Motor elétrico.
# Indução
- FARADAY: a VARIAÇÃO do fluxo magnético gera tensão. Ímã parado na bobina: nada acontece.
- LENZ: a corrente induzida se opõe à VARIAÇÃO.
GERADOR: movimento vira eletricidade. MOTOR: o contrário.
TRANSFORMADOR: U₁/U₂ = N₁/N₂. Só funciona com corrente ALTERNADA. A transmissão usa tensão alta para ter corrente baixa e perder menos calor.
# Ondas eletromagnéticas
Maxwell. Campos elétrico e magnético perpendiculares, transversais, 3·10⁸ m/s no vácuo.
Ordem de FREQUÊNCIA crescente: rádio, micro-ondas, infravermelho, VISÍVEL (do vermelho ao violeta), ultravioleta, raios X, gama.
Maior frequência, mais energia por fóton. Ionizantes: ultravioleta mais energético, X e gama.
> Campo magnético que não varia não induz corrente. Procure a palavra “variação”.`, [
  ['Um ímã é deixado parado dentro de uma bobina ligada a uma lâmpada. A lâmpada:', ['não acende, porque o fluxo magnético não varia.', 'acende com brilho constante, enquanto o ímã estiver ali.', 'acende apenas se o ímã for muito forte.', 'pisca, com a frequência da rede elétrica.', 'acende, porque o ímã é uma fonte de energia.'], 'Só há tensão induzida quando o fluxo muda. É preciso mover o ímã ou a bobina.'],
  ['Um transformador com 200 voltas no primário e 1.000 no secundário é ligado a 127 V alternados. A tensão no secundário é de:', ['635 V', '25,4 V', '127 V', '508 V', '1.270 V'], 'A razão de voltas é 5. Então 127 · 5 = 635 V. É um elevador de tensão.'],
  ['Uma carga elétrica entra em um campo magnético uniforme, perpendicular à velocidade. Sua energia cinética:', ['permanece constante.', 'aumenta, porque a força acelera a carga.', 'diminui, porque o campo freia a carga até parar.', 'aumenta só se a carga for negativa.', 'torna-se nula no centro do campo.'], 'A força é sempre perpendicular à velocidade e não realiza trabalho. A carga descreve um círculo.'],
  ['A transmissão de energia a longas distâncias é feita em alta tensão para:', ['reduzir a corrente e as perdas por aquecimento.', 'aumentar a velocidade dos elétrons no fio.', 'aumentar a corrente e diminuir a resistência dos cabos de alumínio.', 'eliminar o uso de transformadores.', 'impedir a queda de raios na rede.'], 'A perda é R·i². Para a mesma potência, mais tensão significa menos corrente.'],
  ['Entre as radiações a seguir, a de maior frequência é a dos:', ['raios gama.', 'raios X.', 'raios ultravioleta.', 'sinais de rádio.', 'raios infravermelhos.'], 'A ordem crescente termina em X e gama. Maior frequência corresponde a menor comprimento de onda.'],
]);
assunto('fi8', 'ce', 'Óptica: luz, espelhos, lentes e visão', 'prfi cien1', 'f_hal f_hew f_ram', `
# Natureza da luz
Newton: partículas. Huygens: ondas. Young (1801): INTERFERÊNCIA em fenda dupla, prova ondulatória. Einstein (1905): fótons. Hoje: dualidade.
# Reflexão
Ângulo de incidência = ângulo de reflexão.
- Espelho PLANO: imagem virtual, direita, do mesmo tamanho, à mesma distância.
- CÔNCAVO: objeto perto (antes do foco), imagem ampliada. Maquiagem, dentista. Longe: real e invertida.
- CONVEXO: sempre menor, direita, com campo MAIOR. Retrovisor, loja.
# Refração
A luz muda de velocidade. n = c/v. SNELL: n₁·sen i = n₂·sen r.
Entrando em meio mais refringente, aproxima-se da normal. O peixe parece mais RASO do que está: o pescador mira abaixo da imagem.
REFLEXÃO TOTAL: do meio mais para o menos refringente, acima do ângulo limite. Fibra óptica.
DISPERSÃO: prisma e arco-íris. O violeta desvia mais.
# Lentes
- CONVERGENTE: lupa, câmera, olho. DIVERGENTE: imagem sempre virtual e menor.
- 1/f = 1/p + 1/p’. Grau (dioptria): 1/f, em metros.
# Visão
O cristalino focaliza na retina.
- MIOPIA: imagem ANTES da retina. Não vê longe. Lente divergente.
- HIPERMETROPIA: imagem DEPOIS. Lente convergente.
- Presbiopia: cristalino perde flexibilidade. Astigmatismo: lente cilíndrica.
# Cor
Objeto azul REFLETE o azul. Sob luz vermelha pura, fica PRETO.
Céu azul: espalhamento maior das ondas curtas.
> Imagem real pode ser projetada em tela. Virtual, não.`, [
  ['Para acertar um peixe com a flecha, o pescador indígena experiente mira abaixo da posição em que o vê. Isso se explica:', ['pela refração, que faz o peixe parecer mais perto da superfície.', 'pela reflexão total da luz no fundo do rio.', 'pela difração da luz nas ondas da superfície do rio.', 'pela dispersão da luz branca na água.', 'pela absorção da luz pelas escamas.'], 'A luz se afasta da normal ao sair da água. A imagem fica acima da posição real. É um saber tradicional que a Física explica.'],
  ['Uma bandeira verde e amarela é iluminada só com luz vermelha pura, em sala escura. A parte verde é vista como:', ['preta.', 'verde.', 'vermelha.', 'amarela.', 'branca.'], 'O pigmento verde absorve o vermelho e não há luz verde para refletir.'],
  ['Uma pessoa míope enxerga mal de longe porque a imagem se forma:', ['antes da retina, o que se corrige com lente divergente.', 'depois da retina, o que se corrige com lente convergente.', 'antes da retina, o que se corrige com lente convergente.', 'sobre a retina, mas de cabeça para baixo.', 'em vários pontos, o que se corrige com lente cilíndrica.'], 'A divergente abre os raios e leva a imagem para a retina. A imagem na retina é invertida em todas as pessoas.'],
  ['A experiência de fenda dupla de Young foi importante porque mostrou:', ['a interferência da luz, própria das ondas.', 'que a luz é formada por partículas sólidas.', 'que a velocidade da luz depende da cor no vácuo.', 'o efeito fotoelétrico.', 'que a luz precisa de um meio material.'], 'As franjas claras e escuras vêm da soma de ondas. Partículas clássicas dariam só duas faixas.'],
  ['Um objeto está a 30 cm de uma lente convergente de distância focal 20 cm. A imagem se forma a:', ['60 cm da lente, real.', '12 cm da lente, real.', '60 cm da lente, virtual.', '10 cm da lente, virtual.', '50 cm da lente, real.'], '1/20 = 1/30 + 1/p’, então 1/p’ = 1/60. O sinal positivo indica imagem real e invertida.'],
]);
assunto('fi9', 'ce', 'Física moderna: quântica, relatividade e núcleo', 'prfi cien1', 'f_hal f_nus f_hew', `
# Nascimento da quântica
- PLANCK (1900): a energia é trocada em pacotes, os QUANTA. E = h·f.
- EFEITO FOTOELÉTRICO (Einstein, 1905): a luz arranca elétrons do metal. Só acontece acima da frequência de CORTE. Aumentar a INTENSIDADE aumenta o número de elétrons, e não a energia de cada um.
 E = h·f − φ, em que φ é a função trabalho.
- BOHR (1913): órbitas com energia definida. O elétron emite fóton ao descer de nível.
# Dualidade
- DE BROGLIE: toda matéria tem onda associada, λ = h/p. Só se nota em coisas minúsculas.
- HEISENBERG: não se conhece ao mesmo tempo, com precisão total, posição e momento. Não é defeito do aparelho.
# Relatividade restrita (Einstein, 1905)
Dois postulados:
- As leis da Física são iguais em todos os referenciais INERCIAIS.
- A velocidade da luz no vácuo é a mesma para todos.
Consequências: DILATAÇÃO do tempo (relógio em movimento anda mais devagar), CONTRAÇÃO do comprimento (na direção do movimento), E = m·c². O GPS precisa de correções relativísticas.
# Núcleo
- ALFA: 2 prótons e 2 nêutrons. Pouco penetrante. BETA: elétron. GAMA: onda, muito penetrante.
- MEIA-VIDA: tempo para metade se desintegrar.
- FISSÃO: núcleo pesado se divide. Usina, bomba atômica. FUSÃO: núcleos leves se juntam. Sol.
Usos: radioterapia, PET, conservação de alimentos, carbono-14. Goiânia, 1987: acidente com CÉSIO-137.
> Alimento irradiado não fica radioativo. Irradiar não é contaminar.`, [
  ['No efeito fotoelétrico, ao aumentar apenas a intensidade da luz, acima da frequência de corte, aumenta:', ['o número de elétrons emitidos.', 'a energia cinética máxima de cada elétron emitido.', 'a frequência de corte do metal.', 'a função trabalho do metal.', 'a velocidade da luz incidente.'], 'Mais intensidade significa mais fótons, todos com a mesma energia. A energia do elétron depende da frequência.'],
  ['Uma amostra radioativa de 80 g tem meia-vida de 6 horas. Após 24 horas, a massa ainda não desintegrada é de:', ['5 g', '20 g', '10 g', '13,3 g', '0 g'], 'São 4 meias-vidas: 80, 40, 20, 10, 5.'],
  ['Um dos postulados da relatividade restrita afirma que a velocidade da luz no vácuo:', ['é a mesma para todos os observadores inerciais.', 'aumenta se a fonte se aproximar do observador.', 'depende do movimento do observador em relação ao éter.', 'pode ser ultrapassada por corpos com massa.', 'é igual à velocidade do som em metais.'], 'Por causa disso, o tempo e o espaço é que dependem do referencial.'],
  ['O Sol produz energia, principalmente, por:', ['fusão de núcleos de hidrogênio em hélio.', 'fissão de núcleos de urânio.', 'combustão do hidrogênio com oxigênio.', 'decaimento beta do césio.', 'atrito entre as camadas de gás.'], 'Parte da massa se converte em energia, conforme E = m·c². Não há fogo no sentido comum, porque falta oxigênio.'],
  ['Frutas são irradiadas com raios gama para durar mais. Sobre o consumo delas, é correto dizer que:', ['não ficam radioativas, porque apenas receberam radiação.', 'ficam radioativas por algumas horas, e devem ser lavadas.', 'transmitem radiação a quem as toca.', 'são proibidas no Brasil e na maior parte do mundo.', 'sofrem fissão nuclear nas sementes.'], 'Irradiação é diferente de contaminação, que ocorre quando o material radioativo fica sobre o corpo, como em Goiânia.'],
]);
assunto('fi10', 'ce', 'Ensino de Física: experimentação, história e BNCC', 'amfi gref prfi bncc rcp418 cien1', 'f_gre f_mor f_car bnccd l149', `
# Como ensinar
O GREF, da USP, propõe partir das coisas do DIA A DIA: o chuveiro, o rádio, o motor. Delas se chega aos conceitos. É o contrário de começar pela fórmula.
# Concepções alternativas
Ideias que o aluno já tem e que funcionam no cotidiano:
- “Força mantém o movimento.”
- “O mais pesado cai mais rápido.”
- “O casaco é quente.”
Não somem com explicação. É preciso criar CONFLITO: prever, observar, explicar.
# Aprendizagem significativa (Ausubel, Moreira)
O novo se ancora no que já existe: o SUBSUNÇOR. “O fator mais importante é o que o aluno já sabe.” Ferramenta: MAPA CONCEITUAL. Organizador prévio: ponte entre o sabido e o novo.
# Experimentos
- Demonstração: mostra.
- Verificação: confirma.
- INVESTIGAÇÃO: problema, hipótese, teste, conclusão.
Baixo custo: garrafa PET, pilha, espelho, seringa. Simulações, como as do PhET, servem quando o real é caro, perigoso ou invisível. Elas se somam ao experimento real.
# História da ciência
Mostra erros, disputas e contexto. Evite o “gênio solitário” e a lenda da maçã. César Lattes, brasileiro, participou da descoberta do méson pi.
# BNCC
Área de Ciências da Natureza e suas Tecnologias, com três competências: matéria e energia; vida, Terra e cosmos; investigação e comunicação.
Abordagem CTSA: ciência, tecnologia, sociedade e ambiente.
> A conta é ferramenta. Resolver sem entender o fenômeno é Matemática aplicada, e não ensino de Física.`, [
  ['Na proposta do GREF, o ensino de Física começa:', ['pelos objetos e situações do cotidiano dos alunos.', 'pelas fórmulas, que depois são aplicadas em exercícios.', 'pela biografia dos físicos mais importantes do século XX.', 'pela demonstração matemática das leis.', 'pelos exercícios de vestibulares anteriores.'], 'O chuveiro, o motor e o rádio viram problema. Os conceitos e as leis aparecem para explicá-los.'],
  ['Para Ausubel, a aprendizagem é significativa quando o novo conteúdo:', ['se liga a algo relevante que o aluno já sabe.', 'é repetido até ser fixado na memória.', 'é apresentado sem relação com o conhecimento anterior.', 'é descoberto pelo aluno, sem ajuda de ninguém.', 'recebe reforço positivo depois de cada acerto.'], 'A ideia que serve de âncora é o subsunçor. Aula expositiva também pode gerar aprendizagem significativa.'],
  ['Antes de soltar uma folha aberta e uma bola de papel, o professor pede que a turma diga o que vai acontecer e por quê. O objetivo é:', ['fazer aparecer as ideias dos alunos e confrontá-las com o resultado.', 'descobrir quem estudou e dar nota.', 'ganhar tempo enquanto prepara o material da demonstração seguinte.', 'mostrar que os alunos não sabem Física.', 'provar que os corpos pesados caem mais rápido.'], 'Prever, observar e explicar gera conflito. As duas folhas têm o mesmo peso; a diferença é a resistência do ar.'],
  ['O uso de simulações de computador no ensino de Física é mais adequado:', ['para explorar fenômenos difíceis de observar, em conjunto com outras atividades.', 'como substituto definitivo de todos os experimentos reais, que são caros e perigosos para os alunos da escola básica.', 'apenas em escolas com laboratório completo.', 'para dispensar a mediação do professor.', 'somente depois da prova, como passatempo.'], 'Campos, moléculas e circuitos ficam visíveis. Mas o modelo simplifica a realidade, e isso precisa ser discutido.'],
  ['Contar que Newton descobriu a gravitação sozinho, quando uma maçã caiu em sua cabeça, é inadequado porque:', ['passa a ideia de ciência feita por gênios isolados, em um instante.', 'a gravitação foi descoberta por Galileu.', 'Newton nunca estudou o movimento dos corpos.', 'a história da ciência não deve ser tratada em aulas de Física.', 'a lei da gravitação foi abandonada e não é mais ensinada.'], 'O trabalho de Newton dialogou com Kepler, Galileu, Hooke e outros. Ciência é construção coletiva.'],
]);
PROVA.dfi = { ap: 'prfi amfi gref bncc cien1', mais: 'pg3' };
