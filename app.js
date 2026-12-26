"use strict";
firebase.initializeApp(FIREBASE_CONFIG);
const db=firebase.firestore(),auth=firebase.auth(),WA_QR="https://wa.me/qr/Z7GPABT32R7PK1";
const DN=["dom","seg","ter","qua","qui","sex","sáb"],DNL=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
const MNL=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ====== ÍCONES DAS CATEGORIAS ====== */
const IC={b:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>`,n:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 8l7 4-7 4zM21 8l-7 4 7 4zM10 10h4v4h-4z"/></svg>`,i:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>`};
const CATS={barbearia:[IC.b,"Serviços de barbearia","Corte, barba, combo e sobrancelha"],noivo:[IC.n,"Assessoria ao noivo","Planos Essencial, Ouro e Diamante"],imagem:[IC.i,"Consultoria de imagem","Consultoria completa e coloração pessoal"]};
const HS={barbearia:"barbearia",noivo:"noivo",imagem:"consultoria"},HR={barbearia:"barbearia",noivo:"noivo",consultoria:"imagem"};
/* ====== DADOS INICIAIS (EDITE AQUI se quiser mudar o padrão) ======
   Preços, durações e horários também podem ser mudados no painel, sem mexer no código. */
const DEF={wa:"",
bio:"Sou David Oliveira, barbeiro e consultor de imagem em Petrópolis (RJ). Meu atendimento é 360°: barbearia, visagismo e consultoria de imagem, com especialidade em assessoria ao noivo.",
rules:"Tolerância de 10 minutos de atraso. Para remarcar ou cancelar, avise pelo WhatsApp com pelo menos 2 horas de antecedência. Falta sem aviso libera o horário.",
info:{end:"Rua Manoel Muniz Falcão, 75/80",bairro:"Corrêas (Prado)",maps:"",pag:"",ig:"davidoliveira.imagem"},
/* Horário por dia da semana (0=domingo ... 6=sábado). null = fechado. */
hours:{step:30,wd:{0:null,1:null,2:["09:00","18:00"],3:["09:00","18:00"],4:["09:00","19:00"],5:["09:00","19:00"],6:["09:00","19:00"]}},
/* Almoço padrão (desligado até você ativar no painel > Ajustes) */
lunch:{on:false,start:"12:00",end:"13:00"},
/* Dias fechados (feriados, folgas). Também dá para mudar no painel > Dias. */
exc:{"2026-12-25":{closed:1},"2027-01-01":{closed:1},"2027-01-02":{closed:1},"2027-01-03":{closed:1},"2027-01-04":{closed:1},"2027-01-05":{closed:1},"2027-01-06":{closed:1},"2027-01-07":{closed:1}},
prem:{
essencial:{sub:"Dia do Noivo no estúdio",modo:"Presencial no estúdio — Rua Manoel Muniz Falcão 75/80, Corrêas, Petrópolis.",para:"para o noivo que quer o essencial impecável, com horário exclusivo no estúdio.",inc:["Corte com visagismo","Aparo e modelagem da barba","Camuflagem","Cuidados com as unhas","Dressing (ajuste e finalização do visual)"]},
gold:{sub:"Dia do Noivo in loco",modo:"Presencial, in loco em Petrópolis e região serrana.",para:"para o noivo que quer viver a preparação com calma, elegância e exclusividade, no local escolhido.",from:1,ref:1990,inc:["Corte com visagismo","Aparo e modelagem da barba","Camuflagem","Cuidados com as unhas","Dressing","Atendimento exclusivo durante todo o período","Acompanhamento até a saída para a cerimônia","Organização prévia de horários e estrutura com a cerimonialista"]},
diamante:{sub:"Assessoria 360° do noivo",durTxt:"4h no dia + encontros prévios",modo:"Presencial, in loco em Petrópolis e região serrana.",para:"para o noivo que quer ser acompanhado do traje ao altar, com estratégia de imagem completa.",from:1,ref:3690,inc:["Tudo do Plano Ouro","Consultoria de imagem pré-casamento com análise de corpo e rosto (visagismo)","Orientação na escolha do traje (modelo, cor e caimento para o tipo de corpo e estilo do casamento)","Orientação de cores aplicada ao traje e acessórios","Cronograma de grooming dos 30 a 60 dias anteriores","Kit exclusivo do noivo","Tábua de frios e bebidas na preparação","Assessoria completa para a surpresa da noiva (organização, planejamento e execução; itens da surpresa não inclusos)"]},
completa:{},coloracao:{}},
planos:[{id:"fid",name:"Fidelidade",price:100,visits:4,svc:"combo"},{id:"ess",name:"Essencial",price:85,visits:2,svc:"combo"},{id:"cab",name:"Cabelo",price:65,visits:2,svc:"corte"}],
pix:{key:"",nome:"DAVID OLIVEIRA",cidade:"PETROPOLIS"},tip:{on:true,vals:[5,10,15]},ver:5,portfolio:[],depo:[],
services:[
{id:"corte",cat:"barbearia",name:"Corte de Cabelo",dur:30,price:40,book:1},
{id:"barba",cat:"barbearia",name:"Barba",dur:30,price:35,book:1},
{id:"combo",cat:"barbearia",name:"Corte + Barba",dur:60,price:65,book:1},
{id:"sobrancelha",cat:"barbearia",name:"Sobrancelha",dur:15,price:15,book:1},
{id:"essencial",cat:"noivo",name:"Plano Essencial",dur:120,price:690,book:0},
{id:"gold",cat:"noivo",name:"Plano Ouro",dur:180,price:1490,book:0},
{id:"diamante",cat:"noivo",name:"Plano Diamante",dur:240,price:2990,book:0},
{id:"completa",cat:"imagem",name:"Consultoria Completa",dur:90,price:0,book:0},
{id:"coloracao",cat:"imagem",name:"Coloração Pessoal",dur:60,price:0,book:0}]};
/* Migração v3: aplica os 3 planos do noivo (Essencial, Ouro, Diamante) uma única vez */
function NV3(c){["essencial","gold","diamante"].forEach(id=>{const d=DEF.services.find(x=>x.id===id),i=c.services.findIndex(x=>x.id===id);if(i<0)c.services.push({...d});else Object.assign(c.services[i],d);c.prem[id]={...DEF.prem[id]}})}
/* Junta o que está salvo no Firebase com o padrão (e atualiza dados antigos) */
function norm(d){const c={...DEF,...d};c.hours={...DEF.hours,...(d.hours||{})};if(!(d.hours&&d.hours.wd))c.hours.wd=DEF.hours.wd;
c.lunch={...DEF.lunch,...(d.lunch||{})};c.info={...DEF.info,...(d.info||{})};c.prem={...DEF.prem,...(d.prem||{})};
c.exc=d.exc!==undefined?d.exc:DEF.exc;if(/definitivas em breve/.test(c.rules||""))c.rules=DEF.rules;
c.services=(d.services&&d.services.length?d.services:DEF.services).map(s=>({...s}));
DEF.services.forEach(s=>{if(!c.services.some(x=>x.id===s.id))c.services.push({...s})});
c.services.forEach(s=>{const n=s.name.trim();if(s.id==="gold"&&/^(plano|assessoria)?\s*(gold|ouro)$/i.test(n))s.name="Assessoria Ouro";if(s.id==="diamante"&&/^(plano|assessoria)?\s*diamante$/i.test(n))s.name="Assessoria Diamante"});if((d.ver||0)<3)NV3(c);if((d.ver||0)<5){c.exc={...(c.exc||{})};for(let n=1;n<=7;n++){const k="2027-01-0"+n;c.exc[k]={...(c.exc[k]||{}),closed:1}}}c.ver=5;c.planos=(d.ver||0)<4?DEF.planos:(d.planos||DEF.planos);c.pix={...DEF.pix,...(d.pix||{})};c.tip={...DEF.tip,...(d.tip||{})};if(/^\[|^$/.test(c.info.end||""))c.info.end=DEF.info.end;if(/^\[|^$/.test(c.info.bairro||""))c.info.bairro=DEF.info.bairro;if(/^\[/.test(c.info.pag||""))c.info.pag="";return c}
let C=norm({}),U=null,A=null,MINE=[],v={n:"home"},booted=0,unB=null,unP=null,io=null;
const app=document.getElementById("app");
const h=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>C.services.find(s=>s.id===id),M=t=>{const[a,b]=t.split(":");return+a*60+ +b},T=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const pd=k=>{const[y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d)};
const fdl=k=>{const d=pd(k);return DNL[d.getDay()]+", "+d.getDate()+" de "+MNL[d.getMonth()]};
const fdx=k=>fdl(k)+" de "+pd(k).getFullYear();
const fd=fdl,cap=s=>s[0].toUpperCase()+s.slice(1);
const fh=t=>{const[a,b]=t.split(":");return +a+"h"+(b==="00"?"":b)};
const fdur=m=>m>=60?Math.floor(m/60)+"h"+(m%60?(m%60)+"min":""):m+" min";
const brl=n=>n?"R$ "+Number(n).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}):"Sob consulta";
const isPh=x=>!x||/^\[/.test(x),pv=x=>isPh(x)?"":h(x);
const fmtTel=d=>{const n=String(d).replace(/\D/g,"").replace(/^55/,"");return n.length>=10?`(${n.slice(0,2)}) ${n.slice(2,n.length-4)}-${n.slice(-4)}`:n};
const wa=(n,t)=>n?"https://wa.me/"+n.replace(/\D/g,"")+"?text="+encodeURIComponent(t):WA_QR;
/* Artigo certo nas mensagens: "a Consultoria", "o Corte". Para forçar, coloque g:"a" ou g:"o" no serviço. */
const art=s=>s.g||(/^(assessoria|consultoria|colora|sobrancelha|barba|aparo)/i.test(s.name.trim())?"a":"o");
const sn=b=>($(b.svc)||{name:"Serviço"}).name;
const confirmMsg=b=>`Olá, ${b.name}! Seu agendamento está confirmado ✅\n\nServiço: ${sn(b)}\n📅 ${fdx(b.date)}, às ${b.time}\n\n${C.rules}\n\n— David Oliveira Consultoria de Imagem`;
const remindMsg=b=>`Olá, ${b.name}! Passando para lembrar do seu horário amanhã, às ${b.time} (${sn(b)}). Posso confirmar sua presença? 🙂\n\n— David Oliveira Consultoria de Imagem`;
const imgOk=s=>/^(img\/[\w\-\/.]+|https:\/\/\S+)$/.test(s||"");
const imgTag=(s,alt,cls)=>imgOk(s)?`<img class="${cls}" src="${h(s)}" alt="${h(alt)}" loading="lazy" decoding="async">`:"";
const isAdm=()=>U&&!!U.email;
const toast=t=>{const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),3500)};
const sc=()=>db.doc("config/main").set(C).then(()=>toast("Salvo ✓"),e=>toast(e.code==="permission-denied"?"Sem permissão para salvar. Veja o e-mail logado e as regras.":"Erro ao salvar: "+(e.code||"desconhecido")));
/* ====== DIAS, ALMOÇO E HORÁRIOS LIVRES ====== */
function dayInfo(k){const w=(C.hours.wd||{})[pd(k).getDay()],x=(C.exc||{})[k]||{};if(x.closed||!w)return{open:false};
let L=null;if(x.lunch)L=[M(x.lunch[0]),M(x.lunch[1])];else if(C.lunch.on&&!x.nolunch)L=[M(C.lunch.start),M(C.lunch.end)];return{open:true,s:M(w[0]),e:M(w[1]),L}}
function slots(date,s,busy,nw){const i=dayInfo(date),out=[];if(!i.open)return out;const n=new Date(),now=ymd(n)===date?n.getHours()*60+n.getMinutes()+(nw?0:30):-1;
for(let m=i.s;m+s.dur<=i.e;m+=C.hours.step)if(m>=now&&!(i.L&&m<i.L[1]&&i.L[0]<m+s.dur)&&!busy.some(b=>(!b.exp||b.exp>Date.now())&&m<b.end&&b.start<m+s.dur))out.push(T(m));return out}
function hoursText(){const wd=C.hours.wd||{},g=[];[1,2,3,4,5,6,0].forEach(d=>{const w=wd[d],k=w?w.join():"x",l=g[g.length-1];if(l&&l.k===k)l.e=d;else g.push({k,s:d,e:d,w})});
const o=g.map(x=>cap(x.s===x.e?DN[x.s]:DN[x.s]+" a "+DN[x.e])+": "+(x.w?fh(x.w[0])+" às "+fh(x.w[1]):"fechado"));if(C.lunch.on)o.push("Almoço: "+fh(C.lunch.start)+" às "+fh(C.lunch.end));return o.join("<br>")}
/* ====== NAVEGAÇÃO (rotas por # e botão voltar) ====== */
const hashFor=x=>x.n==="cat"?"#"+HS[x.cat]:x.n==="book"?(x.sp?"#planos":x.use?"#plano-"+x.use:"#agendar-"+x.svc):x.n==="planos"||x.n==="planoinfo"||x.n==="subsum"?"#planos":x.n==="meuplano"?"#plano-"+x.tok:x.n==="gorjeta"?"#gorjeta"+(x.bid?"-"+x.bid:""):x.n==="admin"?"#admin":x.n==="done"?"#agendado":"";
const bk=id=>({n:"book",svc:id,d:"",t:"",name:"",phone:"",acc:0});
function render(anim){if(unB&&v.n!=="book"){unB();unB=null}if(unP&&v.n!=="meuplano"){unP();unP=null}if(v.n!=="book")stopBZ();const f=()=>{draw();scrollTo(0,0)};
if(anim&&!RM&&document.startViewTransition)document.startViewTransition(f);else{f();if(anim&&!RM){app.classList.remove("fade");void app.offsetWidth;app.classList.add("fade")}}}
function go(n,p){v=Object.assign({n},p||{});const hh=hashFor(v);if(hh!==location.hash)history.pushState(null,"",location.pathname+location.search+hh);render(1)}
function route(na){const hs=location.hash.slice(1),id=hs.slice(8);
v=HR[hs]?{n:"cat",cat:HR[hs]}:/^agendar-/.test(hs)&&$(id)&&$(id).book?bk(id):hs==="admin"?{n:"admin",tab:"ag"}:hs==="gorjeta"||/^gorjeta-/.test(hs)?{n:"gorjeta",bid:hs.slice(8),gs:0}:hs==="planos"?{n:"planos"}:/^plano-/.test(hs)?{n:"meuplano",tok:hs.slice(6)}:{n:"home"};render(!na)}
window.onpopstate=()=>route();
auth.onAuthStateChanged(u=>{U=u;if(!u)auth.signInAnonymously().catch(()=>{});else if(!booted){booted=1;boot()}});
function boot(){let first=1;const start=()=>{if(!first)return;first=0;route(1);setTimeout(()=>{const s=document.getElementById("splash");if(s){s.classList.add("out");setTimeout(()=>s.remove(),450)}},350)};
db.doc("config/main").onSnapshot(d=>{C=norm(d.exists?d.data():{});if(first)start();else if(["home","cat","book"].includes(v.n)&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||""))draw()},start)}
const back=(to,c)=>`<button class="back" onclick="go('${to}'${c?",{cat:'"+c+"'}":""})">‹ Voltar</button>`;
function reveal(){if(RM||!("IntersectionObserver" in window))return;io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
app.querySelectorAll(".card,.pf img,.sec").forEach(el=>{el.classList.add("rv");io.observe(el)})}
function draw(){const ds=app.querySelector(".days"),sx=ds?ds.scrollLeft:0;app.innerHTML=({home,cat,book,done,admin,planos,planoinfo,subsum,meuplano,gorjeta})[v.n]();
const d2=app.querySelector(".days");if(d2){const on=d2.querySelector(".on");d2.scrollLeft=on&&v.cen!==v.d?on.offsetLeft-(d2.clientWidth-on.offsetWidth)/2:sx;v.cen=v.d}
if(v.n==="home")loadMine();if(v.n==="home"||v.n==="cat")reveal()}
/* ====== TELAS DO CLIENTE ====== */
const rem=id=>{const b=MINE.find(x=>x.id===id);if(b)go("book",{svc:b.svc,d:"",t:"",name:b.name,phone:b.phone.replace(/^55/,""),old:id,acc:1})};
function askDel(id){if(v.del===id){delB(id).then(()=>{v.del="";loadMine()},()=>toast("Erro ao cancelar"))}else{v.del=id;loadMine()}}
const delB=id=>{const t=db.batch();t.delete(db.doc("bookings/"+id));t.delete(db.doc("busy/"+id));return t.commit()};
function svcCard(s){const a=$("corte"),b=$("barba"),sv=s.id==="combo"&&a&&b?a.price+b.price-s.price:0;
return `<div class="card"><div class="row"><div><b>${h(s.name)}</b>${sv>0?` <span class="selo">Economize R$ ${sv}</span>`:""}<div class="mut">${fdur(s.dur)}</div></div><div class="price">${brl(s.price)}</div></div><div class="acts"><button class="btn" onclick="go('book',bk('${s.id}'))">Agendar</button></div></div>`}
const getBusy=async d=>(await db.collection("busy").where("date","==",d).get()).docs.map(x=>x.data());
function pick(k){v.d=k;v.t="";draw()}
async function confirmBook(){const n=v.name.trim(),p=v.phone.replace(/\D/g,""),er=document.getElementById("err"),s=$(v.svc);
if(n.length<2||p.length<10){er.textContent="Informe seu nome e um WhatsApp válido com DDD.";return}
if(!v.acc){er.textContent="Aceite a política de atraso e cancelamento para continuar.";return}
er.textContent="Confirmando…";
try{const bz=await getBusy(v.d);if(!slots(v.d,s,bz).includes(v.t)){v.busy=bz;v.t="";draw();toast("Esse horário não está mais disponível");return}
const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),st=M(v.t),b={uid:U.uid,svc:v.svc,date:v.d,time:v.t,name:n,phone:"55"+p.replace(/^55/,""),accepted:true,ts:Date.now()},t=db.batch();
t.set(db.doc("bookings/"+id),b);t.set(db.doc("busy/"+id),{date:v.d,start:st,end:st+s.dur});
if(v.old){t.delete(db.doc("bookings/"+v.old));t.delete(db.doc("busy/"+v.old))}
await t.commit();go("done",{b:{...b,id}})}catch(e){er.textContent="Não foi possível agendar agora. Tente novamente."}}
function ics(){const b=v.b,s=$(b.svc),z=(d,t)=>d.replace(/-/g,"")+"T"+t.replace(":","")+"00",x=`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nUID:${b.id}@doci\nDTSTAMP:${z(ymd(new Date()),"00:00")}\nDTSTART:${z(b.date,b.time)}\nDTEND:${z(b.date,T(M(b.time)+s.dur))}\nSUMMARY:${s.name} - David Oliveira\nEND:VEVENT\nEND:VCALENDAR`,a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([x],{type:"text/calendar"}));a.download="agendamento.ics";a.click()}
function done(){const b=v.b;return `<div class="hero"><div class="ok">✓</div><h2>Agendamento realizado</h2><p class="sub">Obrigado, ${h(b.name.split(" ")[0])}! Seu horário está reservado.</p></div><div class="card"><b>${h(sn(b))}</b><div class="mut">${fdx(b.date)}, às ${b.time}</div><div class="mut" style="margin-top:10px">${h(C.rules)}</div></div><a class="btn" target="_blank" rel="noopener" href="${wa(C.wa,"Olá, David! Acabei de agendar: "+sn(b)+", "+fdx(b.date)+", às "+b.time+". Meu nome é "+b.name+".")}">Enviar confirmação no WhatsApp</a><div class="acts"><button class="btn ghost" onclick="ics()">Adicionar ao calendário</button><button class="btn ghost" onclick="go('home')">Voltar ao início</button></div>`}
/* ====== PAINEL DO PROPRIETÁRIO ====== */
async function load(){if(v.ld)return;v.ld=1;try{const[b,c,u,w]=await Promise.all([db.collection("bookings").get(),db.collection("clients").get(),db.collection("subs").get(),db.collectionGroup("visits").get()]);
A={b:b.docs.map(d=>({id:d.id,...d.data()})),c:c.docs.map(d=>({id:d.id,...d.data()})),s:u.docs.map(d=>({id:d.id,...d.data()})),vv:w.docs.map(d=>({id:d.id,sub:d.ref.parent.parent.id,...d.data()}))};
const S={};A.s.forEach(x=>S[x.id]=x);A.vv.forEach(x=>{const u2=S[x.sub]||{};A.b.push({id:x.id,sub:x.sub,date:x.date,time:x.time,svc:x.svc,name:u2.name||"Assinante",phone:u2.phone||"",pre:!!x.pre})})}catch(e){A={b:[],c:[],s:[],vv:[]};toast("Sem permissão. Confira o e-mail em firestore.rules")}v.ld=0;draw()}
async function login(){const er=document.getElementById("err");try{await auth.signInWithEmailAndPassword(document.getElementById("em").value.trim(),document.getElementById("pw").value);A=null;v.tab="ag";draw()}catch(e){er.textContent="E-mail ou senha incorretos."}}
function admin(){if(!isAdm())return back("home")+`<h2>Área do profissional</h2><div class="card"><label style="margin-top:0">E-mail</label><input id="em" type="email" autocomplete="username"><label>Senha</label><input id="pw" type="password" autocomplete="current-password"><div class="acts"><button class="btn" onclick="login()">Entrar</button></div><p class="mut" id="err" style="color:var(--bad)"></p></div>`;
if(!A){load();return `<p class="mut">Carregando painel…</p>`}
const tabs=[["ag","Agenda"],["dias","Dias"],["lem","Lembretes"],["as","Planos"],["fi","Financeiro"],["px","Pix"],["cl","Clientes"],["sv","Serviços"],["aj","Ajustes"]];
return `<div class="row"><div><h2>Painel</h2><div class="mut" style="font-size:12px">${h(U.email||"")}</div></div><button class="link" onclick="A=null;auth.signOut();go('home')">Sair</button></div><div class="tabs">${tabs.map(t=>`<button class="tab ${v.tab===t[0]?"on":""}" onclick="v.tab='${t[0]}';v.del='';draw()">${t[1]}</button>`).join("")}</div>`+pixWarn()+({ag,dias,lem,as:assin,px:pixTab,fi:finTab,cl,sv,aj})[v.tab]()}
const sorted=()=>[...A.b].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
async function askDelA(id){if(v.del===id){await delAny(A.b.find(x=>x.id===id));v.del="";A=null}else v.del=id;draw()}
function ag(){const td=ymd(new Date()),L=sorted(),up=L.filter(b=>b.date>=td),cn=new Set(A.b.map(b=>b.phone));A.c.forEach(c=>cn.add(c.id));
return `<div class="stats"><div class="stat"><b>${L.filter(b=>b.date===td).length}</b><span class="mut">Hoje</span></div><div class="stat"><b>${up.length}</b><span class="mut">Próximos</span></div><div class="stat"><b>${cn.size}</b><span class="mut">Clientes</span></div><div class="stat"><b>${L.length-up.length}</b><span class="mut">Atendimentos passados</span></div></div>`+
(L.length?L.map(b=>`<div class="card ${b.date<td?"past":""}"><span class="tag">${fd(b.date)} · ${b.time}</span><div><b>${h(b.name)}</b></div><div class="mut">${h(sn(b))}${b.sub?" · plano mensal":""}${b.pre?" · aguardando pagamento":""}</div><div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="${wa(b.phone,confirmMsg(b))}">Confirmar no WhatsApp</a><button class="btn sm ghost" onclick="askDelA('${b.id}')">${v.del===b.id?"Toque para cancelar":"Cancelar"}</button></div></div>`).join(""):`<p class="mut">Nenhum agendamento ainda.</p>`)}
/* Aba Dias: fechar/reabrir um dia e ajustar o almoço de um dia específico */
const clean=k=>{const x=C.exc[k];if(x&&!x.closed&&!x.nolunch&&!x.lunch)delete C.exc[k]};
function toggleD(k){const x=C.exc[k]||(C.exc[k]={});if(x.closed)delete x.closed;else x.closed=1;clean(k);sc();draw()}
function closeD(k){if(!k)return;(C.exc[k]=C.exc[k]||{}).closed=1;sc();draw()}
function lunchSel(k,val){const x=C.exc[k]||(C.exc[k]={});delete x.nolunch;delete x.lunch;if(val==="sem")x.nolunch=1;if(val==="custom")x.lunch=[C.lunch.start,C.lunch.end];clean(k);sc();draw()}
function lunchT(k,i,val){C.exc[k].lunch[i]=val;sc()}
function dias(){const td=ymd(new Date()),L=[];for(let i=0;i<30;i++){const d=new Date();d.setDate(d.getDate()+i);L.push(ymd(d))}
const ex=C.exc||{},fut=Object.keys(ex).filter(k=>ex[k].closed&&k>=td&&!L.includes(k)).sort();
return `<p class="mut">Feche um dia (feriado, folga, imprevisto) ou ajuste o almoço só de um dia. O cliente vê “Fechado neste dia”.</p><div class="card"><label style="margin-top:0">Fechar outra data</label><div class="row"><input type="date" id="xd" min="${td}"><button class="btn sm" onclick="closeD(document.getElementById('xd').value)">Fechar</button></div>${fut.map(k=>`<div class="row" style="margin-top:10px"><span>${fdx(k)}</span><button class="btn sm ghost" onclick="toggleD('${k}')">Reabrir</button></div>`).join("")}</div>`+
L.map(k=>{const x=ex[k]||{},base=!!(C.hours.wd||{})[pd(k).getDay()],op=base&&!x.closed,sel=x.lunch?"custom":x.nolunch?"sem":"padrao";
return `<div class="card ${op?"":"past"}"><div class="row"><div><b>${cap(fdl(k))}</b><div class="mut">${x.closed?"Fechado":base?"Aberto":"Sem expediente neste dia da semana"}</div></div>${base?`<button class="btn sm ${x.closed?"":"ghost"}" onclick="toggleD('${k}')">${x.closed?"Reabrir este dia":"Fechar este dia"}</button>`:""}</div>${op?`<label>Almoço neste dia</label><select onchange="lunchSel('${k}',this.value)"><option value="padrao" ${sel==="padrao"?"selected":""}>Padrão${C.lunch.on?" ("+fh(C.lunch.start)+" às "+fh(C.lunch.end)+")":" (sem almoço)"}</option><option value="sem" ${sel==="sem"?"selected":""}>Sem almoço</option><option value="custom" ${sel==="custom"?"selected":""}>Ajustar horário</option></select>${x.lunch?`<div class="g3" style="grid-template-columns:1fr 1fr;margin-top:8px"><input type="time" value="${x.lunch[0]}" onchange="lunchT('${k}',0,this.value)"><input type="time" value="${x.lunch[1]}" onchange="lunchT('${k}',1,this.value)"></div>`:""}`:""}</div>`}).join("")}
function lem(){const d=new Date();d.setDate(d.getDate()+1);const k=ymd(d),L=sorted().filter(b=>b.date===k);
return `<p class="mut">Clientes de amanhã (${fd(k)}). Um toque abre o WhatsApp com o lembrete pronto.</p>`+(L.length?L.map(b=>`<div class="card"><span class="tag">${b.time}</span><div><b>${h(b.name)}</b></div><div class="mut">${h(sn(b))}</div><div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="${wa(b.phone,remindMsg(b))}">Enviar lembrete</a></div></div>`).join(""):`<p class="mut">Nenhum atendimento amanhã.</p>`)}
function cl(){const m={};A.b.forEach(b=>{const c=m[b.phone]||(m[b.phone]={name:b.name,phone:b.phone,n:0,last:""});c.n++;if(b.date>c.last)c.last=b.date});A.c.forEach(c=>{if(!m[c.id])m[c.id]={name:c.name,phone:c.id,n:0,last:""}});
const L=Object.values(m).sort((a,b)=>b.n-a.n);
return `<div class="card"><b>Novo cliente</b><label>Nome</label><input id="cn"><label>WhatsApp (com DDD)</label><input id="cp" type="tel" inputmode="tel"><div class="acts"><button class="btn sm" onclick="addC()">Cadastrar</button></div></div>`+
(L.length?L.map(c=>`<div class="card"><div class="row"><div><b>${h(c.name)}</b><div class="mut">${h(c.phone.replace(/^55/,""))}</div><div class="mut">${c.n} agendamento(s)${c.last?" · último: "+fd(c.last):""}</div></div><button class="btn sm ghost" onclick="delC('${c.phone}')">${v.del===c.phone?"Confirmar exclusão":"Excluir"}</button></div></div>`).join(""):`<p class="mut">Nenhum cliente ainda.</p>`)}
async function addC(){const n=document.getElementById("cn").value.trim(),p="55"+document.getElementById("cp").value.replace(/\D/g,"").replace(/^55/,"");if(n.length<2||p.length<12)return;await db.doc("clients/"+p).set({name:n});A=null;draw()}
async function delC(p){if(v.del!==p){v.del=p;draw();return}const t=db.batch();t.delete(db.doc("clients/"+p));A.b.filter(b=>b.phone===p).forEach(b=>{if(b.sub){t.delete(db.doc("subs/"+b.sub+"/visits/"+b.id));t.delete(db.doc("vidx/"+b.id))}else t.delete(db.doc("bookings/"+b.id));t.delete(db.doc("busy/"+b.id))});await t.commit();v.del="";A=null;draw()}
const pm=(id,k,val)=>{(C.prem[id]=C.prem[id]||{})[k]=val;sc()},pml=(id,val)=>pm(id,"inc",val.split("\n").map(s=>s.trim()).filter(Boolean));
function sv(){return C.services.map(s=>{const p=C.prem[s.id]||{};return `<div class="card"><label style="margin-top:0">${CATS[s.cat][1]}</label><input value="${h(s.name)}" onchange="$('${s.id}').name=this.value;sc()"><div class="g3"><div><label>Duração (min)</label><input type="number" min="5" step="5" value="${s.dur}" onchange="$('${s.id}').dur=Math.max(5,+this.value||30);sc()"></div><div><label>Preço (R$)</label><input type="number" min="0" step="5" value="${s.price}" onchange="$('${s.id}').price=Math.max(0,+this.value||0);sc()"></div><div><label>Agendável</label><select onchange="$('${s.id}').book=+this.value;sc()"><option value="1" ${s.book?"selected":""}>Sim</option><option value="0" ${s.book?"":"selected"}>Só consulta</option></select></div></div>`+
(s.cat==="barbearia"?"":`<label>Para quem é</label><input value="${h(p.para||"")}" onchange="pm('${s.id}','para',this.value)"><label>Formato</label><select onchange="pm('${s.id}','modo',this.value)">${["","Presencial","Online","Presencial ou online"].map(o=>`<option value="${o}" ${(p.modo||"")===o?"selected":""}>${o||"Escolher"}</option>`).join("")}</select><label>O que está incluído (um item por linha)</label><textarea rows="4" onchange="pml('${s.id}',this.value)">${h((p.inc||[]).join("\n"))}</textarea>`+(s.cat==="noivo"?`<label>Valor de lançamento, preço riscado (opcional)</label><input type="number" min="0" value="${p.ref||""}" onchange="pm('${s.id}','ref',+this.value||0)">`:""))+`</div>`}).join("")+`<p class="mut">Preço 0 aparece como “Sob consulta”. Tudo é salvo na hora.</p>`}
const ci=(k,val)=>{C.info[k]=val.trim();sc()},wdt=(d,i,val)=>{C.hours.wd[d][i]=val;sc()};
function wdon(d,on){C.hours.wd[d]=on?(C.hours.wd[d]||["09:00","18:00"]):null;sc();draw()}
function aj0(){const W=C.hours.wd,L=C.lunch;return `<div class="card"><b>Horário de atendimento</b><p class="mut">Marque os dias em que atende e ajuste abre/fecha de cada um.</p>${[1,2,3,4,5,6,0].map(d=>`<div class="wdr"><label class="chk"><input type="checkbox" ${W[d]?"checked":""} onchange="wdon(${d},this.checked)">${cap(DNL[d])}</label>${W[d]?`<input type="time" value="${W[d][0]}" onchange="wdt(${d},0,this.value)"><input type="time" value="${W[d][1]}" onchange="wdt(${d},1,this.value)">`:`<span class="mut">Fechado</span>`}</div>`).join("")}<label>Intervalo entre horários</label><select onchange="C.hours.step=+this.value;sc()">${[15,30,45,60].map(m=>`<option ${C.hours.step===m?"selected":""} value="${m}">${m} min</option>`).join("")}</select></div>
<div class="card"><b>Horário de almoço</b><p class="mut">Vale para todos os dias de atendimento. Para um dia específico, use a aba Dias.</p><label class="chk"><input type="checkbox" ${L.on?"checked":""} onchange="C.lunch.on=this.checked;sc()">Bloquear horário de almoço</label><div class="g3" style="grid-template-columns:1fr 1fr"><div><label>Início</label><input type="time" value="${L.start}" onchange="C.lunch.start=this.value;sc()"></div><div><label>Fim</label><input type="time" value="${L.end}" onchange="C.lunch.end=this.value;sc()"></div></div></div>
<div class="card"><b>Contato e endereço</b><label>Seu WhatsApp (só números, com 55 e DDD)</label><input value="${h(C.wa)}" placeholder="5524999999999" onchange="C.wa=this.value;sc()"><label>Endereço</label><input value="${h(C.info.end)}" onchange="ci('end',this.value)"><label>Bairro</label><input value="${h(C.info.bairro)}" onchange="ci('bairro',this.value)"><label>Link do Google Maps (opcional)</label><input value="${h(C.info.maps||"")}" placeholder="https://maps.app.goo.gl/..." onchange="ci('maps',this.value)"><label>Formas de pagamento</label><input value="${h(C.info.pag)}" onchange="ci('pag',this.value)"><label>Instagram (sem @)</label><input value="${h(C.info.ig)}" onchange="ci('ig',this.value)"></div>
<div class="card"><label style="margin-top:0">Apresentação (aparece na tela inicial)</label><textarea rows="4" onchange="C.bio=this.value;sc()">${h(C.bio)}</textarea><label>Política de atraso e cancelamento</label><textarea rows="4" onchange="C.rules=this.value;sc()">${h(C.rules)}</textarea></div>
<div class="card"><label style="margin-top:0">Fotos antes e depois (um link por linha)</label><textarea rows="4" onchange="C.portfolio=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);sc()">${h((C.portfolio||[]).join("\n"))}</textarea><label>Depoimentos reais (um por linha: Nome|texto)</label><textarea rows="4" onchange="C.depo=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);sc()">${h((C.depo||[]).join("\n"))}</textarea></div>`}
