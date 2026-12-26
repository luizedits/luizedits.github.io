const T={
 en:{work:'Work',contact:'Contact me',cta:'Get a free test edit',cta2:'Hire me',verWork:'See my work',views:'total views',publicados:'published videos',anos:'years editing',trabalhos:'work',canais:'channels I edit for',falas:'what clients say',recentes:'Recent',todos:'All',longos:'Long videos',curtos:'Shorts',descRec:'The last videos I delivered.',convite:'Your first edit is a free test.',convite2:"Let's make your next video.",p1:'Message me and send the footage.',p2:'I edit a free test, so you see the style first.',p2x:'I edit cuts, captions, effects and sound.',p3:'We agree on the deadline before I start.',disc:'Add me on Discord',tw:'Message me on Twitter / X',copiar:'Copy',copiado:'Copied',abrir:'Open',mais:'Show all {n}',v:'views',videos:'videos',video:'video',teste:'Test edit',nada:'No videos here yet.',ant:'Previous',prox:'Next',fecha:'Close',dest:'Best work',tema:'Switch theme',lingua:'Ver em português',meu:'My channel'},
 pt:{work:'Trabalhos',contact:'Falar comigo',cta:'Quero um teste grátis',cta2:'Quero contratar',verWork:'Ver trabalhos',views:'visualizações totais',publicados:'vídeos publicados',anos:'anos editando',trabalhos:'trabalhos',canais:'canais que eu edito',falas:'o que os clientes dizem',recentes:'Recentes',todos:'Todos',longos:'Longos',curtos:'Shorts',descRec:'Os últimos vídeos que entreguei.',convite:'O primeiro vídeo é um teste grátis.',convite2:'Bora fazer seu próximo vídeo.',p1:'Me chama e manda o material.',p2:'Edito um teste grátis para você ver o estilo.',p2x:'Edito cortes, legendas, efeitos e som.',p3:'O prazo a gente combina antes de começar.',disc:'Me adiciona no Discord',tw:'Me chama no Twitter / X',copiar:'Copiar',copiado:'Copiado',abrir:'Abrir',mais:'Ver todos os {n}',v:'views',videos:'vídeos',video:'vídeo',teste:'Teste',nada:'Nenhum vídeo aqui ainda.',ant:'Anterior',prox:'Próximo',fecha:'Fechar',dest:'Melhores trabalhos',tema:'Trocar tema',lingua:'See in English',meu:'Meu canal'}};
const $=s=>document.getElementById(s),raiz=document.documentElement,TEMPO=6000;
const CORES=['#ff4640','#ff9f1c','#2ec4b6','#4d96ff','#b15cff','#ff5da2','#7bd13b'];
const PLAY='<span class="play"><svg viewBox="0 0 24 24"><path d="M6 4v16l14-8z"/></svg></span>';
const semMovimento=matchMedia('(prefers-reduced-motion:reduce)').matches;
let D,lang=localStorage.getItem('luiz-lang')||((navigator.language||'').startsWith('pt')?'pt':'en');
const REC='recentes',LIMITE=14;
let nicho=REC,canal='',formato='',tudo=false,atual=0,fila=[],posFila=0,relogio;
const t=k=>T[lang][k];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const titulo=v=>lang==='en'&&v.tituloEn||v.titulo;
const tempo=s=>s?Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0'):'';
const curto=n=>new Intl.NumberFormat(lang==='pt'?'pt-BR':'en-US',{notation:'compact',maximumFractionDigits:1}).format(n);
const nomeNicho=id=>{const n=D.nichos.find(n=>n.id===id);return n?n[lang]||n.pt:''};
const visiveis=()=>D.videos.filter(v=>!v.oculto);
// só mostra as views quando passam de mil
const info=v=>v.views>=1000?curto(v.views)+' '+t('v'):v.teste?t('teste'):nomeNicho(v.nicho);
const conta=n=>n+' '+t(n===1?'video':'videos');
function medir(path,title){try{window.goatcounter?.count?.({path,title,event:true})}catch{}}

function cartao(v,estilo=''){return `<button class="cartao${v.vertical?' v':''}" data-id="${esc(v.id)}"${estilo}><span class="quadro"><img src="${esc(v.capa)}" alt="" loading="lazy">${v.duracao?`<span class="tempo">${tempo(v.duracao)}</span>`:''}${PLAY}</span><b>${esc(titulo(v))}</b><small>${esc(info(v))}</small></button>`}

const porData=(a,b)=>(b.data||'').localeCompare(a.data||'');
const daAba=id=>{const vs=visiveis();return id===REC?vs.filter(v=>v.data).sort(porData).slice(0,8):vs.filter(v=>v.nicho===id).sort((a,b)=>b.views-a.views||porData(a,b))};
// monta fileiras que ocupam a largura toda, misturando longos e shorts
const VAO=14,ALTURA=255;
function fileiras(vs,larg){
 const prop=v=>v.vertical?9/16:16/9,soma=vs.reduce((s,v)=>s+prop(v),0);let melhor=1,dif=1e9;
 for(let n=1;n<=vs.length;n++){const h=(larg-VAO*(vs.length/n-1))/(soma/n),d=Math.abs(h-ALTURA);if(d<dif){dif=d;melhor=n}}
 const fs=Array.from({length:melhor},()=>({s:0,vs:[]}));
 for(const v of [...vs].sort((a,b)=>a.vertical-b.vertical)){const f=fs.reduce((a,b)=>b.s<a.s-.01?b:a);f.vs.push(v);f.s+=prop(v)}
 return fs.filter(f=>f.vs.length).map(f=>{const h=Math.min(340,(larg-VAO*(f.vs.length-1))/f.s);return `<div class="fileira">${f.vs.map(v=>cartao(v,` style="width:${(h*prop(v)).toFixed(2)}px"`)).join('')}</div>`}).join('');
}
const abas=()=>[{id:REC},...D.nichos.filter(n=>visiveis().some(v=>v.nicho===n.id))];
function portas(){
 const usadas=new Set;
 $('portas').innerHTML=abas().map(n=>{const vs=daAba(n.id),livre=vs.filter(v=>!usadas.has(v.id)),c=livre.find(v=>!v.vertical)||livre[0]||vs[0];if(c)usadas.add(c.id);const on=n.id===nicho&&!canal;
  return `<button class="porta" role="tab" data-n="${esc(n.id)}" data-v="${esc(c?.id)}" aria-selected="${on}">${c?`<img src="${esc(c.capa)}" alt="">`:''}<span>${esc(n.id===REC?t('recentes'):nomeNicho(n.id))}</span></button>`}).join('');
}
let largAntes=0;
function lista(){
 document.querySelectorAll('.porta').forEach(p=>p.setAttribute('aria-selected',p.dataset.n===nicho&&!canal));
 const c=D.canais.find(c=>c.id===canal),n=D.nichos.find(n=>n.id===nicho);
 const todos=c?visiveis().filter(v=>v.canal===canal).sort((a,b)=>b.views-a.views):daAba(nicho),nv=todos.filter(v=>v.vertical).length,misto=nv&&nv<todos.length;if(!misto)formato='';
 const filtro=formato?todos.filter(v=>!!v.vertical===(formato==='s')):todos,vs=tudo?filtro:filtro.slice(0,LIMITE);
 const bf=(f,k,n)=>`<button data-f="${f}" aria-pressed="${formato===f}">${t(k)} ${n}</button>`;
 const desc=c?c.nome:n?(lang==='en'&&n.descEn||n.descPt||''):t('descRec');
 const larg=largAntes=$('lista').clientWidth,cel=innerWidth<=720;
 $('lista').innerHTML=`<div class="sobre"><span>${esc(desc)}${c&&/^https:/.test(c.url)?`<a href="${esc(c.url)}" target="_blank" rel="noreferrer">YouTube</a>`:''}</span><div class="formatos">${bf('','todos',todos.length)}${misto?bf('l','longos',todos.length-nv)+bf('s','curtos',nv):''}</div></div>`+(vs.length?cel?`<div class="grade">${[...vs].sort((a,b)=>a.vertical-b.vertical).map(v=>cartao(v)).join('')}</div>`:fileiras(vs,larg):`<p class="vazio">${t('nada')}</p>`)+(vs.length<filtro.length?`<div class="mais"><button class="bt s" id="mais">${t('mais').replace('{n}',filtro.length)}</button></div>`:'');
}

function destaques(){const vs=visiveis();return D.destaques.map(id=>vs.find(v=>v.id===id)).filter(Boolean)}
function montaCarrossel(){
 const ds=destaques();document.querySelector('.carrossel').hidden=!ds.length;$('linha').hidden=ds.length<2;
 $('carrossel').setAttribute('aria-label',t('dest'));
 $('palco').innerHTML=ds.map((v,i)=>`<button class="slide${v.vertical?' v':''}" style="--c:${CORES[i%CORES.length]}" data-i="${i}" aria-label="${esc(titulo(v))}"><img src="${esc(v.capa)}" alt="">${PLAY}</button>`).join('');
 $('linha').innerHTML=ds.map((v,i)=>`<button data-i="${i}" style="--c:${CORES[i%CORES.length]};--t:${TEMPO}ms;--d:${Math.min(60,Math.max(20,v.duracao||30))}" aria-label="${esc(titulo(v))}"><img src="${esc(v.capa)}" alt=""></button>`).join('');
 if(ds.length)ir(Math.min(atual,ds.length-1));
}
function posiciona(){
 const s=[...$('palco').children],n=s.length;if(!n)return;
 const ESC=.8,GAP=innerWidth<720?10:22,meia=i=>s[i].offsetWidth/2*(i===atual?1:ESC);
 const poe=(i,x)=>{const e=s[i],antes=+e.dataset.x||0;if(e.dataset.x===undefined||Math.abs(x-antes)>innerWidth)e.style.transitionProperty='opacity';else e.style.transitionProperty='';e.dataset.x=x;e.style.transform=`translate(calc(${x}px - 50%)) scale(${i===atual?1:ESC})`};
 poe(atual,0);
 let xd=0,xe=0,d=atual,e=atual;const dir=Math.floor(n/2);
 for(let k=1;k<n;k++){
  if(k<=dir){const p=(d+1)%n;xd+=meia(d)+GAP+meia(p);poe(p,xd);d=p}
  else{const p=(e-1+n)%n;xe-=meia(e)+GAP+meia(p);poe(p,xe);e=p}
 }
}
function ir(i){
 const ds=destaques();if(!ds.length)return;atual=(i+ds.length)%ds.length;const v=ds[atual];
 [...$('palco').children].forEach((e,k)=>{const on=k===atual;e.classList.toggle('on',on);e.classList.toggle('parado',on&&!v.previa);e.tabIndex=on?0:-1;
  const velho=e.querySelector('video');if(velho&&!on)velho.remove();
  if(on&&!velho&&v.previa&&!semMovimento){const m=document.createElement('video');Object.assign(m,{src:v.previa,muted:true,loop:true,playsInline:true,autoplay:true});m.setAttribute('muted','');m.poster=v.capa;e.querySelector('img').after(m);m.play().catch(()=>{})}});
 [...$('linha').children].forEach((e,k)=>{e.classList.toggle('on',k===atual)});
 $('legenda').innerHTML=`<b>${esc(titulo(v))}</b><span>${esc(info(v))}</span>`;
 posiciona();agenda();
}
let resta=TEMPO,desde=0;
function agenda(ms=TEMPO){clearTimeout(relogio);resta=ms;desde=Date.now();if(semMovimento||document.body.classList.contains('pausa'))return;relogio=setTimeout(()=>ir(atual+1),ms)}
function pausa(p){const b=document.body.classList;if(p===b.contains('pausa'))return;b.toggle('pausa',p);if(p){clearTimeout(relogio);resta=Math.max(300,resta-(Date.now()-desde))}else agenda(resta)}

function abrir(id,ids){
 const v=D.videos.find(v=>v.id===id);if(!v)return;fila=ids||fila;posFila=fila.indexOf(id);
 $('player').classList.toggle('v',!!v.vertical);const tela=$('tela');tela.textContent='';let e;
 if(v.tipo==='youtube'){e=document.createElement('iframe');e.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.yt)}?autoplay=1&rel=0`;e.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';e.allowFullscreen=true;e.referrerPolicy='strict-origin-when-cross-origin';e.title=titulo(v)}
 else{e=document.createElement('video');Object.assign(e,{src:v.arquivo,poster:v.capa,controls:true,autoplay:true,playsInline:true})}
 tela.append(e);$('pTitulo').textContent=titulo(v);$('pInfo').textContent=[nomeNicho(v.nicho),v.views>=1000?info(v):v.teste?t('teste'):''].filter(Boolean).join(' · ');
 $('pYt').hidden=v.tipo!=='youtube';$('pYt').href='https://www.youtube.com/watch?v='+encodeURIComponent(v.yt||'');
 $('pAnt').hidden=$('pProx').hidden=fila.length<2;pausa(true);if(!$('player').open)$('player').showModal();medir('video: '+v.titulo,v.titulo);
}
const pula=d=>abrir(fila[(posFila+d+fila.length)%fila.length]);

function textos(){
 raiz.lang=lang==='pt'?'pt-BR':'en';const p=D.perfil,g=p.testeGratis;
 document.querySelectorAll('[data-t]').forEach(e=>{let k=e.dataset.t;if(!g&&k==='p2')k='p2x';e.textContent=t(k)});
 $('frase').textContent=(lang==='en'?p.fraseEn:p.frasePt)||p.frasePt||'Video editor';$('cta').textContent=t(g?'cta':'cta2');$('convite').textContent=t(g?'convite':'convite2');
 $('lingua').firstChild.src=`midia/${lang}.png`;$('lingua').setAttribute('aria-label',t('lingua'));$('lingua').title=t('lingua');$('tema').setAttribute('aria-label',t('tema'));$('tema').title=t('tema');
 const soma=visiveis().reduce((s,v)=>s+(v.views||0),0);
 $('total').textContent='+'+(soma>=1e6?Math.floor(soma/1e5)/10+'M':soma>=1e3?Math.floor(soma/1e3)+'K':soma);
 $('nVideos').textContent=visiveis().filter(v=>v.tipo==='youtube').length;$('nAnos').textContent=p.anos;
 $('txtDiscord').textContent=p.discord;$('txtX').textContent='@'+p.x;$('x').href='https://x.com/'+encodeURIComponent(p.x);
 for(const [i,k] of [['ant','ant'],['prox','prox'],['pAnt','ant'],['pProx','prox'],['pFecha','fecha']])$(i).setAttribute('aria-label',t(k));
 const cs=D.canais.map(c=>[c,visiveis().filter(v=>v.canal===c.id).length]).filter(x=>x[1]).sort((a,b)=>(a[0].url.toLowerCase().endsWith('@'+p.x.toLowerCase()))-(b[0].url.toLowerCase().endsWith('@'+p.x.toLowerCase()))||b[1]-a[1]);
 $('listaCanais').innerHTML=cs.map(([c,n])=>`<button data-c="${esc(c.id)}"><img src="${esc(c.foto)}" alt="" loading="lazy"><span><b>${esc(c.nome.trim())}</b><small>${c.url.toLowerCase().endsWith('@'+p.x.toLowerCase())?t('meu'):conta(n)}</small></span></button>`).join('');
 // depoimento de teste só aparece no PC, nunca no site publicado
 const local=/^(localhost|127\.)/.test(location.hostname),fs=(D.depoimentos||[]).filter(f=>f.texto&&f.nome&&(!f.teste||local));$('falas').hidden=!fs.length;
 $('listaFalas').innerHTML=fs.map(f=>`<figure style="margin:0"><blockquote>${esc(f.texto)}</blockquote><cite><b>${esc(f.nome)}</b> ${esc(f.canal||'')}</cite></figure>`).join('');
 montaCarrossel();portas();lista();
}

document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(b.classList.contains('cartao'))abrir(d.id,[...$('lista').querySelectorAll('.cartao')].map(c=>c.dataset.id));
 else if(b.classList.contains('slide')){if(arrastou)return;+d.i===atual?abrir(destaques()[atual].id,destaques().map(v=>v.id)):ir(+d.i)}
 else if(b.parentElement===$('linha'))ir(+d.i);
 else if('n' in d){nicho=d.n;canal='';formato='';tudo=false;lista();b.scrollIntoView({block:'nearest',inline:'center'})}
 else if('f' in d){formato=d.f;tudo=false;lista();document.querySelector(`[data-f="${formato}"]`)?.focus({preventScroll:true})}
 else if(b.id==='mais'){tudo=true;lista()}
 else if(d.c){canal=d.c;formato='';tudo=false;lista();$('work').scrollIntoView()}
});
$('lingua').onclick=()=>{lang=lang==='en'?'pt':'en';localStorage.setItem('luiz-lang',lang);textos()};
$('portas').addEventListener('keydown',e=>{const p=[...$('portas').children],i=p.indexOf(document.activeElement);if(i<0||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();p[(i+(e.key==='ArrowRight'?1:-1)+p.length)%p.length].focus()});
$('tema').onclick=()=>localStorage.setItem('luiz-theme',raiz.classList.toggle('dark')?'dark':'light');
$('ant').onclick=()=>ir(atual-1);$('prox').onclick=()=>ir(atual+1);
$('pAnt').onclick=()=>pula(-1);$('pProx').onclick=()=>pula(1);$('pFecha').onclick=()=>$('player').close();
$('player').addEventListener('click',e=>{if(e.target===$('player'))$('player').close()});
$('player').addEventListener('close',()=>{$('tela').textContent='';pausa(false)});
$('player').addEventListener('keydown',e=>{if(e.target.tagName!=='VIDEO'&&fila.length>1){if(e.key==='ArrowLeft')pula(-1);if(e.key==='ArrowRight')pula(1)}});
$('discord').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(D.perfil.discord)}catch{ok=false}if(ok){$('copia').textContent=t('copiado');setTimeout(()=>$('copia').textContent=t('copiar'),1800)}medir('contato: discord','Discord')};
$('x').addEventListener('click',()=>medir('contato: twitter','Twitter / X'));
const car=$('carrossel');let x0=null,arrastou=false;
car.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pausa(true)});car.addEventListener('pointerleave',e=>{x0=null;if(e.pointerType==='mouse'&&!$('player').open)pausa(false)});
car.addEventListener('pointerdown',e=>{x0=e.clientX;arrastou=false});
addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>40){arrastou=true;ir(atual+(d<0?1:-1));setTimeout(()=>arrastou=false,50)}});
car.addEventListener('dragstart',e=>e.preventDefault());
car.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')ir(atual-1);if(e.key==='ArrowRight')ir(atual+1)});
addEventListener('resize',()=>{if(!D)return;posiciona();if($('lista').clientWidth!==largAntes)lista()});
document.addEventListener('visibilitychange',()=>{if(!$('player').open)pausa(document.hidden)});
// prévia ao passar o mouse nos cartões
document.addEventListener('pointerover',e=>{const c=e.target.closest?.('.cartao,.porta');if(!c||e.pointerType!=='mouse'||semMovimento||c.querySelector('video'))return;const v=D.videos.find(v=>v.id===(c.dataset.id||c.dataset.v));if(!v?.previa)return;const m=document.createElement('video');Object.assign(m,{src:v.previa,muted:true,loop:true,playsInline:true});c.querySelector('img').after(m);m.play().catch(()=>{});c.addEventListener('pointerleave',()=>m.remove(),{once:true})});

fetch('dados.json',{cache:'no-cache'}).then(r=>r.json()).then(d=>{D=d;textos();
 const g=D.perfil.goatcounter;if(/^[a-z0-9-]+$/i.test(g||'')&&!/^(localhost|127\.)/.test(location.hostname)){const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter=`https://${g}.goatcounter.com/count`;document.head.append(s)}
 if(location.hash)document.querySelector(location.hash)?.scrollIntoView();
});
