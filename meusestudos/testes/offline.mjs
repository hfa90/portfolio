// Confere a leitura sem internet num Chrome invisível e com perfil novo: baixa uma apostila, desliga o servidor e a rede, recarrega e lê. Rode: node testes/offline.mjs
import {spawn} from 'child_process'; import fs from 'fs'; import path from 'path'; import os from 'os'; import {fileURLToPath} from 'url';
const raiz=fileURLToPath(new URL('..',import.meta.url)), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'estudos-'));
const dorme=ms=>new Promise(r=>setTimeout(r,ms));
async function chrome(perfil,porta,w=375,h=812){
 const p=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+porta,'--user-data-dir='+path.resolve(perfil),'--no-first-run','--no-default-browser-check',`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore'});
 let t; for(let i=0;i<60;i++){ try{ t=(await(await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(x=>x.type==='page'); if(t)break }catch{} await dorme(250) }
 const s=new WebSocket(t.webSocketDebuggerUrl); await new Promise(r=>s.onopen=r); let id=0; const e=new Map, erros=[];
 s.onmessage=m=>{const j=JSON.parse(m.data); if(j.id){const f=e.get(j.id);e.delete(j.id);f?.(j)} else if(j.method==='Runtime.exceptionThrown')erros.push(j.params.exceptionDetails.exception?.description?.slice(0,300)||j.params.exceptionDetails.text)};
 const c=(method,params={})=>new Promise((ok,no)=>{const n=++id;e.set(n,j=>j.error?no(new Error(method+' '+j.error.message)):ok(j.result));s.send(JSON.stringify({id:n,method,params}))});
 await c('Runtime.enable');await c('Page.enable');await c('Network.enable'); await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
 const js=async x=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text); return r.result.value};
 return {c,js,erros,ir:async u=>{await c('Page.navigate',{url:u});await dorme(3500)},foto:async f=>fs.writeFileSync(f,Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64')),fim:async()=>{await c('Browser.close').catch(()=>{});await dorme(500);p.kill()}};
}
const U='http://127.0.0.1:4181/', liga=()=>spawn('python',['-m','http.server','4181','--bind','127.0.0.1'],{cwd:raiz,stdio:'ignore'});
let sv=liga(); await dorme(1200); const g=await chrome(tmp,9333);
// sem conta, o site só mostra a porta; para o teste, uma sessão de mentira que nunca fala com o servidor de verdade
await g.c('Network.setBlockedURLs',{urls:['*supabase.co*']});
await g.c('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.getItem('meus-estudos-sessao')||localStorage.setItem('meus-estudos-sessao',JSON.stringify({at:'x',rt:'x',exp:Date.now()-9e6,uid:'teste',email:'teste@exemplo.test'}));"});
const esp="const espera=async f=>{for(let i=0;i<150&&!f();i++)await new Promise(r=>setTimeout(r,40));return !!f()};";
try{
 await g.ir(U); await g.js("for(let i=0;i<300;i++){const c=await caches.open(SITEC);if((await c.keys()).filter(x=>/gstatic/.test(x.url)).length>2&&(await c.keys()).filter(x=>/conteudo/.test(x.url)).length>28)break;await new Promise(r=>setTimeout(r,60))}");
 console.log('só de entrar:',await g.js("const c=await caches.open(SITEC),k=(await c.keys()).map(x=>x.url);return JSON.stringify({baixadas:Object.keys(Baix).length,n:k.length,cargos:k.filter(u=>/conteudo/.test(u)).length,tempBx,mb:+((await navigator.storage.estimate()).usage/1e6).toFixed(1)})"));
 const corta=async()=>{sv.kill();await dorme(700);await g.c('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})}, volta=async()=>{sv=liga();await dorme(1200);await g.c('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})};
 await corta(); await g.ir('about:blank'); await g.ir(U+'?x=0');
 console.log('SEM APOSTILA, OFFLINE abre:',await g.js("return [vista,trancado(),!!sessao(),topicos().length].join()"));
 console.log('troca para cargo nunca aberto:',await g.js(esp+"if($('#dlg').open)fechar();const r=[];for(const k of Object.keys(cargosDe('seduc-am')).filter(k=>cargosDe('seduc-am')[k].pronto)){ui.cargode='seduc-am';A.usarcargo(k);const a=await espera(()=>CARGO===k);if($('#dlg').open)fechar();r.push(a&&topicos().length>20)}return r.length+' cargos, falhas: '+r.filter(x=>!x).length"));
 await g.js("ir('videos')"); console.log('vídeos:',await g.js("return $('#main').innerText.slice(0,130)"));
 await volta(); await g.ir('about:blank'); await g.ir(U+'?x=3');
 await g.c('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1}); await g.ir('about:blank'); await g.ir(U+'?x=5');
 await g.js(esp+"ui.cargode='seduc-am';A.usarcargo('aco');await espera(()=>CARGO==='aco');if($('#dlg').open)fechar();ir('apostila');ui.amat='ce';desenhar()");
 console.log(await g.js("await baixarLivro('contger');const c=await caches.open(SITEC),k=(await c.keys()).map(x=>x.url);return JSON.stringify({b:Object.keys(Baix),tempBx,n:k.length,raiz:k.includes(location.origin+'/'),prova:k.includes(location.origin+'/conteudo/aco.js'),fontes:k.filter(u=>/gstatic/.test(u)).length,css:k.filter(u=>/googleapis/.test(u)).length,pdfjs:k.filter(u=>/standard_fonts/.test(u)).length,rec:k.filter(u=>/pdf\\/cn/.test(u)).length,mb:(await navigator.storage.estimate()).usage/1e6,sw:!!navigator.serviceWorker.controller,aviso:$('#aviso').textContent})"));
 sv.kill(); await dorme(800); let caiu=false; try{await fetch(U)}catch{caiu=true} console.log('servidor desligado:',caiu);
 await g.c('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0}); g.erros.length=0;
 await g.ir('about:blank');await g.ir(U+'?x=1#apostila'); await g.js(esp+"await espera(()=>typeof CARGO!=='undefined'&&CARGO==='aco');if($('#dlg').open)fechar();ui.amat='ce';desenhar()");
 console.log('OFFLINE abre:',await g.js("return [vista,CARGO,trancado(),sinc,navigator.onLine,$('#faixabx')?.innerText,topicos().length,todas().length,document.fonts.check('16px Inter')].join(' | ')"));
 console.log(await g.js(esp+"ler('contger');const a=await espera(()=>$('#leitor canvas'));return 'livro: '+a+' '+L?.n+' pág'")); await dorme(600);
 console.log(await g.js(esp+"irPagina(L,60);await espera(()=>L.dentro.children[59].querySelector('canvas'));const c=L.dentro.children[59].querySelector('canvas');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<120)n++;marcarLido(true);$('#leitor').close();return 'pág 60 com tinta: '+n"));
 console.log(await g.js(esp+"ler('contpub');await espera(()=>$('#leitor [role=alert]'));const t=$('#leitor .folhas').innerText;$('#leitor').close();return 'não baixada: '+t"));
 console.log(await g.js("A.completa();if($('#dlg').open)($('#dlg [data-a=sim]')||$('#dlg .b.p'))?.click();await new Promise(r=>setTimeout(r,200));const n=S.run.exam?.qs.length;salvar('run','exam',null);return 'prova offline: '+n"));
 console.log(await g.js(esp+"ui.cargode='seduc-am';A.usarcargo('at');if($('#dlg').open)fechar();await espera(()=>CARGO==='at');const k=Object.keys(RECORTES)[0];const r=await Promise.race([recortar(k).then(x=>x.l.length),new Promise(r=>setTimeout(()=>r('demorou'),8000))]);ler('contger');const a=await espera(()=>$('#leitor canvas'));const t=$('#leitor h2').innerText;$('#leitor').close();return 'figura da prova: '+r+'; livro de outro cargo: '+a+' '+t"));
 await g.js("dBaixadas()"); await dorme(300);
 console.log('erros:',g.erros); sv=liga(); await dorme(1200);
 await g.c('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await g.ir('about:blank');await g.ir(U+'?volta'); console.log('voltou:',await g.js("return [Object.keys(Baix).join(),!!navigator.serviceWorker.controller,lidos().contger?.p].join()"));
 await g.js("sair()"); await dorme(500); await dorme(5000); console.log('depois de Sair:',await g.js("return JSON.stringify([await caches.keys(),localStorage.getItem(LSB),Baix])")); console.log('erros:',g.erros);
}catch(x){console.log('FALHA',x.message,g.erros)}finally{await g.fim();sv.kill();try{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch{/* o Chrome ainda segurava a pasta temporária */}}
