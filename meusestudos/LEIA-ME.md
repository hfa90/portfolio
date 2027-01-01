# Meus estudos

Plataforma de estudos para o concurso SEDUC/AM, Assistente Técnico. Sem instalação nem etapa de build.

- `index.html`, `estilo.css`: página e visual
- `app.js`: telas, cronômetro, simulados e revisões
- `dados.js`: gravação no aparelho, login e sincronização (Supabase no site, banco da página no claude.ai)
- `supabase.sql`: tabelas, arquivos e regras de acesso. Rode inteiro no SQL Editor do Supabase; pode rodar de novo a cada mudança, sem perder dados
- `marca.js`, `logo.svg`: logo do guaraná e carregamento, que acompanham o ponteiro
- `plano.js`: cronograma importado da planilha (o id é a linha da planilha)
- `apostilas.js`: links das apostilas gratuitas por matéria e por assunto (só o endereço, sem copiar o conteúdo)
- `questoes.js`, `questoes2.js`: banco com 804 questões inéditas, suficiente para 20 provas completas sem repetir. A primeira alternativa é a correta; o app embaralha. Questão nova entra no fim, com id novo.
- `oficiais.js`: 91 questões de provas reais, com o gabarito final. As do Concurso Nacional de 2024 (Cesgranrio) aparecem recortadas do caderno oficial em PDF, na hora, sem alteração; as da Seduc/AM de 2018 estão escritas. Anuladas e de gabarito discutível ficaram de fora.
- `fontes.js`: bibliografia do Edital 01/2026, selo "Oficial do edital", de onde veio cada questão, comentário da correção e o recorte das provas.
- `tour.webp` e `TOUR`, em `guia.js`: vídeo de apresentação, na entrada, na dica do primeiro acesso, em Mais e em Ajustes. O YouTube só é chamado depois do toque.
- `explica.js`, `explica.json`: por que cada alternativa errada está errada. São gerados uma única vez por `ferramentas/explicacoes.mjs`, com a API do Claude; o site só lê o arquivo pronto. A chave nunca vai para o site.
- `professores.js`, `aulas/`: os 35 professores que comentam as questões, um por especialidade, e os comentários de cada um. As modalidades (Educação Especial, prisional, mediado) usam o professor da mesma matéria. São personagens, e cada comentário avisa isso e que foi escrito com IA. Questão sem comentário do professor mostra o comentário antigo. Se o enunciado, uma alternativa ou o texto de apoio mudar, o comentário do professor some até ser refeito.
- `.claude/agents/prof-*.md`: os agentes que escrevem os comentários. São gerados por `node ferramentas/professores.mjs agentes`, a partir de `professores.js` e de `ferramentas/professores/fichas.mjs`; as regras comuns estão em `ferramentas/professores/PADRAO.md`. `quadro` mostra quanto falta, `pegar` e `gravar` são usados pelos agentes e `conferir` relê tudo. Questão com gabarito duvidoso vai para `ferramentas/professores/suspeitas.json`. As 50 recortadas do PDF ficam de fora, porque o texto não está nos arquivos.
- Não publicar: `ferramentas/`, `divulgacao/` e `.claude/`.
- Sorteio: treinos, simulado do assunto e prova completa usam só questões que a pessoa ainda não viu. O que apareceu sem resposta fica em `cfg/vistasq`. Quando as novas acabam, o app avisa e pergunta. Zerar os estudos também zera isso.
- `testes/banco.mjs`: `node testes/banco.mjs` confere o formato do banco e simula 20 provas
- `testes/fluxo.js`: teste dos fluxos principais, para rodar no console com a página aberta localmente

Para abrir no computador, dê dois cliques em `index.html`. É preciso entrar com a sua conta para ver o conteúdo.

- `concurso.js`: vagas por município (Edital 01/2026) e dados do concurso de 2018.
- `claude.js`: botão "Perguntar ao meu Claude", na correção das questões e no fim dos resumos. Copia o pedido e abre o Claude na conta da pessoa, sem chave e sem custo para a plataforma. O endereço preenchido (`?q=`) não é garantido na web; por isso o texto também fica copiado.
- `rivais.js`: robôs que fazem a prova completa junto com a pessoa. Eles seguem o ritmo dela, mostram a matéria em que estão, revisam e entregam junto. O resultado conta só o que cada um já tinha respondido.
- `chances.js`: tela Chances, com a curva dos concorrentes, a nota de corte estimada e os assuntos que mais rendem pontos.

A tela de entrada organiza o acesso e protege os dados de cada conta no Supabase. Os arquivos do site, inclusive as questões, são públicos.
- `emails/`: modelos dos e-mails de confirmação e de troca de senha, para colar no Supabase (Authentication, Emails). As imagens são carregadas do site.
- `celular.css`: letra, medidas e janelas no padrão do iPhone. `leitor.js` e `lib/`: leitor de PDF (pdf.js, licença Apache 2.0).
- `apostilas/pdf/`: fica só no computador. No ar, os PDFs saem do repositório `hfa90/meusestudos-apostilas` (endereço em `ACERVO`, no `leitor.js`), para o site não passar de 1 GB. Livro novo: primeiro o PDF lá, com a linha de crédito no README, depois o site aqui. São cópias só de obras com licença aberta, reprodução permitida ou textos de lei; a licença de cada uma está em `PDFS`, no fim de `apostilas.js`. `apostilas/capas/`: miniaturas.
- `concursos.js`, `mapabr.js`, `editais/`: tela de escolha do concurso, com dados conferidos nos editais em 30/12/2026, contorno dos estados (IBGE) e os PDFs. Só o concurso com `conteudo: true` abre cronograma, questões e simulados; os outros têm uma tela própria com edital, datas e inscrição. Depois do concurso vem o cargo (`CARGOS`); só o que tem `pronto: true` pode ser escolhido. Concurso sem `conteudo: true` e cargo sem `pronto: true` aparecem apagados, como “Em breve”.
- `agenda.js`: criar, editar, mover e excluir assuntos, pela lista ou pelo dia no calendário.
- `cargos.js`: monta o pacote de cada cargo (cronograma, questões, bibliografia, formato da prova) e troca tudo ao mudar de cargo. O progresso de cada cargo tem prefixo próprio (`me_`, `pe_`, `pi_`; Assistente Técnico não tem) e não se mistura.
- `conteudo/`: as provas de Professor de disciplina e de Apoio de nível superior. Cada uma baixa o próprio arquivo só quando a pessoa a escolhe. `provas.js` tem a lista de provas, modalidades e desenhos; `modos.js`, os assuntos da Educação Especial, do ensino prisional e do mediado; `indice.js` é gerado pelo teste e diz quantos assuntos e questões cada prova tem. Prova sem arquivo aparece como "Em breve".
- `node testes/indice.mjs`: confere todo o `conteudo/` e gera `conteudo/indice.js`. Rode sempre que mudar um arquivo dali; `node testes/indice.mjs longas` lista as questões em que a resposta certa é a mais comprida.
- `testes/provas.js`: `await testarProvas()` escolhe cada prova, abre todas as telas, monta a prova completa e confere capas e PDFs.
- `superior.js` (gerais do nível superior), `pedagogico.js` (Conhecimentos Pedagógicos), `pedagogo.js` e `anosiniciais.js`: assuntos, resumos, questões e apostilas de Pedagogo e de Professor dos anos iniciais. Pedagogo e Professor têm prova de 50 questões, 80 pontos, mais redação.
- `redacao.js` e `temas.js`: oficina de redação, só nos cargos com `redacao: true`. São quatro etapas (entender, planejar, escrever, revisar), folha pautada para imprimir, modelos comentados e aquecimento. `temas.js` guarda os temas (`TEMASR`, de educação, para Pedagogo e Professor; `TEMASA`, de atualidades, para Apoio, como pede o edital), os modelos e as regras de revisão, todos escritos para o site. A revisão roda no aparelho e só conta sinais: não é a nota da banca. O edital não traz o número de linhas nem o peso de cada critério; 30 linhas e 20 pontos por critério são escolhas nossas. Cada redação é um registro `red_…` em `cfg`.
- `offline.js` e `sw.js`: ler sem internet. A seta em cada apostila guarda o PDF no navegador daquele aparelho. O site inteiro, com todos os cargos, é guardado sozinho para quem entra na conta, e o `sw.js` só usa essa cópia quando a conexão falha ou demora mais de 6 segundos. Ao sair da conta, tudo é apagado. Script ou folha de estilo nova entra sozinha, porque a lista sai do `index.html`.
- `testes/offline.mjs`: `node testes/offline.mjs` desliga o servidor e a rede de verdade e confere a leitura. Precisa do Chrome instalado.
- `testes/redacao.js`: `await testarRedacao()` confere os dois cargos e a oficina, do tema à nota.
- `estudo.js`, `resumos.js`, `resumos2.js`, `resumos3.js`: estudo em etapas na tela Foco (leitura, simulado do assunto e conclusão) e resumos próprios, um para cada assunto dos cargos. O assunto só conclui com leitura e simulado feitos; os limites (5 minutos de leitura, 15 segundos por questão, 70% de acerto) ficam no alto de `estudo.js`.
- `mapa.js`: mapa mental da prova, em mapa, trilha ou lista, conforme a preferência e o fôlego do dia.
- `forum.js`: fórum de questões comentadas.
- `registro.js`: presença, registros de uso e erros, e o conteúdo publicado pela administração. Anotações nunca são enviadas nos registros.
- `admin.js`: painel (`#admin`) com contas, conteúdo, denúncias e registros. Quem protege são as funções do `supabase.sql`; a tela só esconde. O primeiro administrador é definido pela linha no fim do `supabase.sql`.
- `novo.css`: visual dessas telas. `testes/novo.js`: `await testarNovo()` confere todas elas, com servidor de mentira.
- `testes/telas.js`: `await medir()` procura conteúdo cortado ou vazando em 13 tamanhos de tela.
- `guia.js`: dica de entrada e estudo guiado. O plano do dia usa as provas (as recentes pesam mais), o peso de cada matéria no edital, o tempo estudado e as revisões. O cronograma não muda, e a pessoa escolhe o modo na tela Hoje.
- `minhas.js`: apostilas próprias em PDF, guardadas por matéria no Storage do Supabase, só para a conta que enviou.
- `salas.js`, `salas.css`: salas de estudo com conversa, materiais, anotações e áudios. Só participantes leem. Sair ou retirar alguém troca o canal da sala; retirar também troca o convite.
- `chamada.js`: chamada de vídeo direta entre os aparelhos (WebRTC), até 6 pessoas, sem gravação. Usa só STUN: em redes que bloqueiam a ligação direta é preciso acrescentar um servidor TURN em `REDE`.

Limites: PDF de até 50 MB, 200 MB por conta, 20 pessoas por sala. O plano gratuito do Supabase guarda 1 GB somando todo mundo.

- `videos.js`: tela Videoaulas e a aba Vídeos do painel. A administração cola o link do YouTube, escolhe matéria e módulo e organiza a ordem; só o código do vídeo é guardado. O vídeo toca dentro da página pelo player incorporado do YouTube, com os controles da plataforma embaixo dele, e a posição fica na conta. Vídeo cujo dono bloqueou a incorporação não toca aqui. No iPhone aparecem os controles do YouTube, porque só eles abrem a tela cheia.
- Aparência: a padrão é Papel. A escolha fica na conta e também no aparelho (`me-tema`), para a página já abrir com ela.
- Leis dos resumos conferidas nos textos do Planalto e da Imprensa Oficial do Amazonas em 30/12/2026. Lei nº 1.762/1986 e Constituição do Amazonas relidas em 31/12/2026 para os resumos novos.

## App Android

- O app (`baixar/meusestudos.apk`) abre este site em tela cheia pelo Chrome do aparelho (Trusted Web Activity). Mudança publicada no site já aparece nele, sem APK novo.
- `aplicativo.js`: o espaço "Colha o app" do login, o código QR do computador (`?app`), o passo a passo do iPhone e o alarme no relógio. `dentroDoApp` vem de `?origem=android`.
- `android/projeto`: o código do app. `AlarmeActivity` recebe `meusestudos://alarme?hora=19:00&dias=1,2` e abre o relógio com o alarme pronto.
- APK novo só é preciso para mudar nome, ícone, cores ou o alarme. Aumente `versionCode` e `versionName` em `android/projeto/app/build.gradle` e `VERSAO_APP` em `aplicativo.js`, depois rode `bash android/montar.sh`.
- As ferramentas ficam em `C:/Users/User/ferramentas-android`. A chave fica em `Documentos/meusestudos-chave-android`: guarde uma cópia fora do computador e nunca envie para o GitHub.
- O vínculo com o domínio está em `.well-known/assetlinks.json`, na raiz do repositório `portfolio`, junto com o de outro app. Sem ele, aparece uma barra de endereço no topo.
- O Google deve passar a exigir registro do desenvolvedor também para APK baixado de site a partir de 2027: https://developer.android.com/developer-verification

## Horário de estudo e avisos

- `horario.js`: tela, links de calendário e inscrição do aparelho. `sw.js`: recebe o aviso com o site fechado; os textos estão em `FALAS` e os desenhos em `avisos/`. `funcoes/avisos.ts`: função `avisos` do Supabase, que cifra e entrega, e também gera o arquivo de calendário.
- Quem decide é o banco (`supabase.sql`, seção Horário de estudo e avisos): a tarefa `estudos-avisos` roda a cada minuto, manda no máximo 5 avisos, um a cada 3 minutos, e para quando a pessoa entra. "Daqui a 30 min" não aumenta o total.
- As chaves de envio são criadas pela função no primeiro uso e ficam em `estudos_avisos_chaves`. Não apague essa linha: todos os aparelhos teriam que ligar os avisos de novo.
- Para instalar: publique a função `avisos` com Verify JWT desligado (ela confere um segredo do banco) e depois rode a seção no SQL Editor. Se algo não chegar, veja `select * from net._http_response order by created desc` e os registros da função.
- iPhone só recebe avisos com o site na tela de início. Nenhum site consegue criar alarme no aplicativo Relógio; o app Android consegue.

## Login com Google

O botão oficial do Google fica na tela de entrada (`botaoGoogle`, em `app.js`) e só aparece com `GOOGLE_ID` preenchido em `dados.js`. Sem ele, ou se o arquivo do Google não carregar, e-mail e senha seguem iguais. Não aparece nos navegadores de dentro do Instagram e do Facebook, porque o Google recusa o login ali.

1. Em https://console.cloud.google.com, crie um projeto e abra Google Auth Platform. Preencha o nome do app e o e-mail, com público Externo.
2. Em Clientes, crie um do tipo Aplicativo da Web. Em Origens JavaScript autorizadas, coloque `https://haydenfernandes.com.br` (e `https://www.haydenfernandes.com.br`, se o site abrir com www). Para testar no computador, também `http://localhost` e `http://localhost:4173`.
3. No Supabase, em Authentication, Sign In / Providers, Google: ative, cole o ID do cliente em Client IDs e salve. Com este botão, a chave secreta não é usada pelo site; se o painel pedir, ela vai só ali.
4. Coloque o mesmo ID do cliente em `GOOGLE_ID`, em `dados.js`, e publique `app.js`, `dados.js`, `estilo.css` e `privacidade.html`.
5. Em Público, no Google, publique o app. Em modo de teste, só entra quem estiver na lista.

Confirm email fica ligado no Supabase (Authentication, Sign In / Providers), com envio pelo Gmail em Emails, SMTP Settings. Sem a confirmação, alguém pode criar uma conta com o e-mail de outra pessoa e, quando o dono entrar pelo Google, os dois caem na mesma conta. O envio usa uma senha de app: trocar a senha da conta do Google derruba o envio, e aí é preciso criar outra.

- `privacidade.html`: política de privacidade, ligada à tela de entrada e ao Branding do Google. Mudou o que o site guarda ou quem vê, atualize a página e a data.
