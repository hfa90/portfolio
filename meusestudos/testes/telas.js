// Procura conteúdo que vaza ou é cortado, em vários tamanhos de tela. Cole no console com a página aberta localmente e rode: await medir()
window.medir = async (tamanhos = [[280, 653], [320, 568], [360, 740], [375, 812], [390, 844], [430, 932], [600, 960], [768, 1024], [820, 1180], [1024, 768], [1280, 720], [1920, 1080], [740, 360]], letras = ['n', 'gg']) => {
  const w = ms => new Promise(r => setTimeout(r, ms)), R = [];
  const um = async ([W, H]) => {
    const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;opacity:0;pointer-events:none`; f.src = location.pathname + '?medir'; document.body.append(f);
    await new Promise(r => { f.onload = r; }); const g = f.contentWindow, ev = s => g.eval(s); await w(300);
    ev(`livre=true; guardarLocal=()=>{}; carregar=async()=>{}; $('#carga').hidden=true; $('#carga').innerHTML=''; document.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important;transition:none!important}</style>'); for(const n of document.querySelectorAll('[inert]')) n.inert=false; for (const c of COLS) S[c]={}; pend={};
      { const qs=agrupar(todas()).filter((q,i)=>i%5===0).map(q=>q.id); S.exams.x1={ts:Date.now(),dt:hoje(),tit:'Prova completa',qs,r:Object.fromEntries(qs.map((q,i)=>[q,i%3?0:1])),used:9000,lim:12600,edital:true}; S.logs.l1={dt:hoje(),min:125,tid:'r5',m:'geo',ts:Date.now()}; S.topics.r4={st:hoje(),rev:[]}; S.cfg.leitura={ptufv:{p:12,n:101,ts:2},loguia:{p:200,n:515,ts:1}}; }`);
    const cenas = { hoje: `vista='hoje'`, lista: `vista='cronograma';ui.modo='lista'`, mes: `vista='cronograma';ui.modo='mes';ui.mes='2027-01'`, apostila: `vista='apostila';ui.amat=''`, foco: `vista='foco'`, relogio: `vista='foco';S.run.timer={k:'t',n:0,tid:'r13',m:'ce',foco:50,pausa:10,acc:0,since:Date.now(),desc:0}`, barra: `vista='hoje'`, simulados: `delete S.run.timer;vista='simulados'`, resultado: `vista='simulados';ui.res='x1'`,
      prova: `ui.res=null;vista='simulados';S.run.exam={id:'x',tit:'Prova completa',qs:agrupar(todas()).filter(q=>q.t).slice(0,3).map(q=>q.id).concat(['ce1','rl1']),r:{},mk:{},cut:{},pos:0,lim:12600,treino:true,acc:0,since:Date.now()};S.run.exam.r[S.run.exam.qs[0]]=1`, chances: `delete S.run.exam;vista='chances'`, desempenho: `vista='desempenho'`, mais: `vista='mais'`,
      dAssunto: `dTopico('r13')`, dNovo: `dTopico('')`, dAjustes: `dAjustes()`, dTema: `dTema()`, dZerar: `dZerar()`, dMontar: `dMontar()`, dCriar: `dCriar()`, dTempo: `dTempo(30,'r13','ce',true)`, dReplanejar: `dReplanejar()`, dSair: `sessaoReal=sessao;sessao=()=>({email:'uma.pessoa.com.nome.comprido@exemplo.com.br',uid:'1'});A.sair()`, maisConta: `fechar();vista='mais'`, dConta: `dConta()`, entrar: `fechar();sessao=()=>null;livre=false;$('#porta').innerHTML=''`, criar: `ui.porta=['criar','Conta criada.','a@b.co'];$('#porta').innerHTML=''` };
    for (const L of letras) { ev(`S.cfg.main={...cfg(),letra:'${L}',ed:1};livre=true;sessao=()=>null;ui.porta=['entrar','',''];tema()`);
      for (const [n, c] of Object.entries(cenas)) {
        try { ev(c + (n[0] === 'd' && n[1] === n[1].toUpperCase() ? '' : ';desenhar()')); } catch (x) { R.push(`${W} ${L} ${n}: ERRO ${x.message}`); continue; }
        const d = g.document, vw = d.documentElement.clientWidth, dl = d.querySelector('dialog[open]'), raiz = dl || d.body, ruins = new Set();
        if (d.documentElement.scrollWidth > vw + 1) ruins.add('rolagem lateral ' + d.documentElement.scrollWidth);
        if (dl) { const c0 = dl.firstElementChild, r = dl.getBoundingClientRect(); if (c0.scrollWidth > c0.clientWidth + 1) ruins.add('janela rola de lado'); if (r.top < -1 || r.bottom > H + 1) ruins.add('janela fora da tela'); }
        for (const x of raiz.querySelectorAll('*')) {
          if (x.closest('svg') && x.tagName !== 'svg' || x.closest('.prat,.chips,.so,[hidden]') || (!dl && x.closest('dialog'))) continue;
          const r = x.getBoundingClientRect(); if (!r.width || !r.height) continue; const id = x.tagName.toLowerCase() + '.' + String(x.className.baseVal ?? x.className).trim().split(/\s+/).join('.') + ' «' + (x.textContent || '').trim().slice(0, 22) + '»';
          if (r.right > vw + 1 || r.left < -1) ruins.add('vaza ' + id);
          const cs = g.getComputedStyle(x); if (/button|^a$|label|h1|h2|h3|^b$|strong|dd|dt|^p$|span/i.test(x.tagName) && x.scrollWidth > x.clientWidth + 2 && x.clientWidth && cs.display !== 'inline' && !(cs.textOverflow === 'ellipsis')) ruins.add('corta ' + id);
          if (x.matches('button,a,h1,h2,h3,label') && x.parentElement && cs.position !== 'absolute') { const p = x.parentElement.getBoundingClientRect(); if (r.right > p.right + 2 && g.getComputedStyle(x.parentElement).overflowX === 'visible' && p.width) ruins.add('passa do bloco ' + id); }
        }
        if (vw <= 760 && !dl) for (const x of raiz.querySelectorAll('#main button,#main a,#porta button')) { const r = x.getBoundingClientRect(); if (r.width && r.height < 38 && !x.closest('.mes,.fontes,p,.mapa')) ruins.add('alvo baixo ' + Math.round(r.height) + ' «' + x.textContent.trim().slice(0, 20) + '»'); }
        if (ruins.size) R.push(`${W}x${H} ${L} ${n}: ` + [...ruins].slice(0, 5).join(' | '));
        if (dl && n !== 'dSair') ev('fechar()');
      } }
    f.remove();
  };
  const fila = [...tamanhos]; await Promise.all([0, 1, 2].map(async () => { while (fila.length) await um(fila.shift()); }));
  return R.length ? R : ['nenhum problema'];
};
