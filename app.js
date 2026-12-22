"use strict";
firebase.initializeApp(FIREBASE_CONFIG);
const db=firebase.firestore(),auth=firebase.auth(),WA_QR="https://wa.me/qr/Z7GPABT32R7PK1";
const DN=["dom","seg","ter","qua","qui","sex","sáb"],DNL=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
const MNL=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ====== ÍCONES DAS CATEGORIAS ====== */
const IC={b:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>`,n:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 8l7 4-7 4zM21 8l-7 4 7 4zM10 10h4v4h-4z"/></svg>`,i:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>`};
const CATS={barbearia:[IC.b,"Serviços de barbearia","Corte, barba, combo e sobrancelha"],noivo:[IC.n,"Assessoria ao noivo","Assessoria Ouro e Assessoria Diamante"],imagem:[IC.i,"Consultoria de imagem","Consultoria completa e coloração pessoal"]};
const HS={barbearia:"barbearia",noivo:"noivo",imagem:"consultoria"},HR={barbearia:"barbearia",noivo:"noivo",consultoria:"imagem"};
/* ====== DADOS INICIAIS (EDITE AQUI se quiser mudar o padrão) ======
   Preços, durações e horários também podem ser mudados no painel, sem mexer no código. */
const DEF={wa:"",
bio:"Sou David Oliveira, barbeiro e consultor de imagem em Petrópolis (RJ). Meu atendimento é 360°: barbearia, visagismo e consultoria de imagem, com especialidade em assessoria ao noivo.",
rules:"Tolerância de 10 minutos de atraso. Para remarcar ou cancelar, avise pelo WhatsApp com pelo menos 2 horas de antecedência. Falta sem aviso libera o horário.",
info:{end:"[ENDEREÇO AQUI]",bairro:"[BAIRRO AQUI]",maps:"",pag:"[FORMAS DE PAGAMENTO]",ig:"davidoliveira.imagem"},
fotos:{david:"",barbearia:"",noivo:""},
/* Horário por dia da semana (0=domingo ... 6=sábado). null = fechado. */
hours:{step:30,wd:{0:null,1:null,2:["09:00","18:00"],3:["09:00","18:00"],4:["09:00","19:00"],5:["09:00","19:00"],6:["09:00","19:00"]}},
/* Almoço padrão (desligado até você ativar no painel > Ajustes) */
lunch:{on:false,start:"12:00",end:"13:00"},
/* Dias fechados (feriados, folgas). Também dá para mudar no painel > Dias. */
exc:{"2026-12-25":{closed:1},"2027-01-01":{closed:1}},
prem:{gold:{},diamante:{},completa:{},coloracao:{}},portfolio:[],depo:[],
services:[
{id:"corte",cat:"barbearia",name:"Corte de Cabelo",dur:30,price:40,book:1},
{id:"barba",cat:"barbearia",name:"Barba",dur:30,price:35,book:1},
{id:"combo",cat:"barbearia",name:"Corte + Barba",dur:60,price:65,book:1},
{id:"sobrancelha",cat:"barbearia",name:"Sobrancelha",dur:15,price:15,book:1},
{id:"gold",cat:"noivo",name:"Assessoria Ouro",dur:180,price:0,book:0},
{id:"diamante",cat:"noivo",name:"Assessoria Diamante",dur:240,price:0,book:0},
{id:"completa",cat:"imagem",name:"Consultoria Completa",dur:90,price:0,book:0},
{id:"coloracao",cat:"imagem",name:"Coloração Pessoal",dur:60,price:0,book:0}]};
/* Junta o que está salvo no Firebase com o padrão (e atualiza dados antigos) */
function norm(d){const c={...DEF,...d};c.hours={...DEF.hours,...(d.hours||{})};if(!(d.hours&&d.hours.wd))c.hours.wd=DEF.hours.wd;
c.lunch={...DEF.lunch,...(d.lunch||{})};c.info={...DEF.info,...(d.info||{})};c.fotos={...DEF.fotos,...(d.fotos||{})};c.prem={...DEF.prem,...(d.prem||{})};
c.exc=d.exc!==undefined?d.exc:DEF.exc;if(/definitivas em breve/.test(c.rules||""))c.rules=DEF.rules;
c.services=(d.services&&d.services.length?d.services:DEF.services).map(s=>({...s}));
DEF.services.forEach(s=>{if(!c.services.some(x=>x.id===s.id))c.services.push({...s})});
c.services.forEach(s=>{const n=s.name.trim();if(s.id==="gold"&&/^(plano|assessoria)?\s*(gold|ouro)$/i.test(n))s.name="Assessoria Ouro";if(s.id==="diamante"&&/^(plano|assessoria)?\s*diamante$/i.test(n))s.name="Assessoria Diamante"});return c}
let C=norm({}),U=null,A=null,MINE=[],v={n:"home"},booted=0,unB=null,io=null;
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
const brl=n=>n?"R$ "+Number(n).toFixed(2).replace(".",","):"Sob consulta";
const isPh=x=>!x||/^\[/.test(x),pv=x=>isPh(x)?`<span class="ph">${h(x||"[PREENCHER]")}</span>`:h(x);
const fmtTel=d=>{const n=String(d).replace(/\D/g,"").replace(/^55/,"");return n.length>=10?`(${n.slice(0,2)}) ${n.slice(2,n.length-4)}-${n.slice(-4)}`:n};
const wa=(n,t)=>n?"https://wa.me/"+n.replace(/\D/g,"")+"?text="+encodeURIComponent(t):WA_QR;
/* Artigo certo nas mensagens: "a Consultoria", "o Corte". Para forçar, coloque g:"a" ou g:"o" no serviço. */
const art=s=>s.g||(/^(assessoria|consultoria|colora|sobrancelha|barba|aparo)/i.test(s.name.trim())?"a":"o");
const sn=b=>($(b.svc)||{name:"Serviço"}).name;
const confirmMsg=b=>`Olá, ${b.name}! Seu agendamento está confirmado ✅\n\nServiço: ${sn(b)}\n📅 ${fdx(b.date)}, às ${b.time}\n\n${C.rules}\n\n— David Oliveira Consultoria de Imagem`;
const remindMsg=b=>`Olá, ${b.name}! Passando para lembrar do seu horário amanhã, às ${b.time} (${sn(b)}). Posso confirmar sua presença? 🙂\n\n— David Oliveira Consultoria de Imagem`;
const imgOk=s=>/^(img\/[\w\-\/.]+|https:\/\/\S+)$/.test(s||"");
const imgTag=(s,alt,cls)=>imgOk(s)?`<img class="${cls}" src="${h(s)}" alt="${h(alt)}" loading="lazy" decoding="async">`:"";
const isAdm=()=>U&&!U.isAnonymous;
const toast=t=>{const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),3500)};
const sc=()=>db.doc("config/main").set(C).then(()=>toast("Salvo ✓"),e=>toast(e.code==="permission-denied"?"Sem permissão para salvar. Veja o e-mail logado e as regras.":"Erro ao salvar: "+(e.code||"desconhecido")));
/* ====== DIAS, ALMOÇO E HORÁRIOS LIVRES ====== */
function dayInfo(k){const w=(C.hours.wd||{})[pd(k).getDay()],x=(C.exc||{})[k]||{};if(x.closed||!w)return{open:false};
let L=null;if(x.lunch)L=[M(x.lunch[0]),M(x.lunch[1])];else if(C.lunch.on&&!x.nolunch)L=[M(C.lunch.start),M(C.lunch.end)];return{open:true,s:M(w[0]),e:M(w[1]),L}}
function slots(date,s,busy){const i=dayInfo(date),out=[];if(!i.open)return out;const n=new Date(),now=ymd(n)===date?n.getHours()*60+n.getMinutes()+30:-1;
for(let m=i.s;m+s.dur<=i.e;m+=C.hours.step)if(m>=now&&!(i.L&&m<i.L[1]&&i.L[0]<m+s.dur)&&!busy.some(b=>m<b.end&&b.start<m+s.dur))out.push(T(m));return out}
function hoursText(){const wd=C.hours.wd||{},g=[];[1,2,3,4,5,6,0].forEach(d=>{const w=wd[d],k=w?w.join():"x",l=g[g.length-1];if(l&&l.k===k)l.e=d;else g.push({k,s:d,e:d,w})});
const o=g.map(x=>cap(x.s===x.e?DN[x.s]:DN[x.s]+" a "+DN[x.e])+": "+(x.w?fh(x.w[0])+" às "+fh(x.w[1]):"fechado"));if(C.lunch.on)o.push("Almoço: "+fh(C.lunch.start)+" às "+fh(C.lunch.end));return o.join("<br>")}
/* ====== NAVEGAÇÃO (rotas por # e botão voltar) ====== */
const hashFor=x=>x.n==="cat"?"#"+HS[x.cat]:x.n==="book"?"#agendar-"+x.svc:x.n==="admin"?"#admin":x.n==="done"?"#agendado":"";
const bk=id=>({n:"book",svc:id,d:"",t:"",name:"",phone:"",acc:0});
function render(anim){if(unB&&v.n!=="book"){unB();unB=null}const f=()=>{draw();scrollTo(0,0)};
if(anim&&!RM&&document.startViewTransition)document.startViewTransition(f);else{f();if(anim&&!RM){app.classList.remove("fade");void app.offsetWidth;app.classList.add("fade")}}}
function go(n,p){v=Object.assign({n},p||{});const hh=hashFor(v);if(hh!==location.hash)history.pushState(null,"",location.pathname+location.search+hh);render(1)}
function route(na){const hs=location.hash.slice(1),id=hs.slice(8);
v=HR[hs]?{n:"cat",cat:HR[hs]}:/^agendar-/.test(hs)&&$(id)&&$(id).book?bk(id):hs==="admin"?{n:"admin",tab:"ag"}:{n:"home"};render(!na)}
window.onpopstate=()=>route();
auth.onAuthStateChanged(u=>{U=u;if(!u)auth.signInAnonymously().catch(()=>{});else if(!booted){booted=1;boot()}});
function boot(){let first=1;const start=()=>{if(!first)return;first=0;route(1);setTimeout(()=>{const s=document.getElementById("splash");if(s){s.classList.add("out");setTimeout(()=>s.remove(),450)}},350)};
db.doc("config/main").onSnapshot(d=>{C=norm(d.exists?d.data():{});if(first)start();else if(["home","cat","book"].includes(v.n)&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||""))draw()},start)}
const back=(to,c)=>`<button class="back" onclick="go('${to}'${c?",{cat:'"+c+"'}":""})">‹ Voltar</button>`;
function reveal(){if(RM||!("IntersectionObserver" in window))return;io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
app.querySelectorAll(".card,.pf img,.sec").forEach(el=>{el.classList.add("rv");io.observe(el)})}
function draw(){const ds=app.querySelector(".days"),sx=ds?ds.scrollLeft:0;app.innerHTML=({home,cat,book,done,admin})[v.n]();
const d2=app.querySelector(".days");if(d2){const on=d2.querySelector(".on");d2.scrollLeft=on&&v.cen!==v.d?on.offsetLeft-(d2.clientWidth-on.offsetWidth)/2:sx;v.cen=v.d}
if(v.n==="home")loadMine();if(v.n==="home"||v.n==="cat")reveal()}
/* ====== TELAS DO CLIENTE ====== */
function infoCard(){const i=C.info,hasA=!isPh(i.end),mp=/^https:\/\//.test(i.maps||"")?i.maps:hasA?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(i.end+", "+(isPh(i.bairro)?"":i.bairro+", ")+"Petrópolis, RJ"):"";
const tel=C.wa?fmtTel(C.wa):"";
return `<div class="card sec"><h2>Onde me encontrar</h2><p><b>Endereço</b><br>${pv(i.end)}<br>${pv(i.bairro)} · Petrópolis, RJ</p>${mp?`<a class="btn ghost" target="_blank" rel="noopener" href="${h(mp)}">Como chegar</a>`:`<span class="btn ghost dis">Como chegar (endereço em breve)</span>`}<p><b>Horário de funcionamento</b><br>${hoursText()}</p><p><b>WhatsApp</b><br>${tel?`<a href="${wa(C.wa,"Olá, David!")}" target="_blank" rel="noopener">${tel}</a>`:`<span class="ph">[WHATSAPP AQUI]</span>`}</p><p><b>Instagram</b><br><a href="https://instagram.com/${h(i.ig)}" target="_blank" rel="noopener">@${h(i.ig)}</a></p><p><b>Formas de pagamento</b><br>${pv(i.pag)}</p></div>`}
function home(){const pf=(C.portfolio||[]).filter(imgOk),dp=(C.depo||[]).map(l=>l.split("|")).filter(a=>a[1]),ph=imgTag(C.fotos.david,"David Oliveira, barbeiro e consultor de imagem, em atendimento","pimg");
return `<header class="top"><div class="mono">D</div><div class="brand">Petrópolis · RJ</div><h1>David Oliveira<br><em>Consultoria de Imagem</em></h1><p class="tagl">Atendimento 360°: barbearia, visagismo e consultoria de imagem</p></header>
<div class="card sec about">${ph||`<div class="pimg phbox ph">[FOTO DO DAVID]</div>`}<div><b class="ttl">Quem vai te atender</b><p>${h(C.bio)}</p><a class="lk" href="https://instagram.com/${h(C.info.ig)}" target="_blank" rel="noopener">@${h(C.info.ig)} no Instagram</a></div></div>
<div id="mine"></div><p class="lbl">Como posso te ajudar?</p>`+
Object.entries(CATS).map(([k,c])=>`<button class="card cat" onclick="go('cat',{cat:'${k}'})"><span class="ico">${c[0]}</span><span><b>${c[1]}</b><small>${c[2]}</small></span><span class="arrow">›</span></button>`).join("")+
`<div class="card sec s360"><h2>Atendimento 360°</h2><p>Em um só lugar, o cuidado com o seu visual por inteiro:</p><ul class="inc"><li><b>Barbearia:</b> corte, barba e sobrancelha.</li><li><b>Visagismo:</b> o visual pensado para os seus traços e a sua personalidade.</li><li><b>Consultoria de imagem:</b> cores, estilo e presença.</li></ul></div>`+
(pf.length?`<h2 style="margin-top:28px">Antes e depois</h2><div class="pf">${pf.map(u=>`<img loading="lazy" decoding="async" alt="Trabalho de David Oliveira" src="${h(u)}">`).join("")}</div>`:"")+
`<h2 style="margin-top:28px">Quem já passou por aqui</h2>`+(dp.length?dp.map(a=>`<div class="card sec"><div class="q">“${h(a[1])}”</div><div class="mut" style="margin-top:6px">— ${h(a[0])}</div></div>`).join(""):[1,2,3].map(n=>`<div class="card sec"><div class="ph">[DEPOIMENTO ${n}]</div><div class="mut">— [NOME DO CLIENTE]</div></div>`).join(""))+
infoCard()+`<div class="foot"><a class="btn ghost" target="_blank" rel="noopener" href="${wa(C.wa,"Olá, David! Gostaria de tirar uma dúvida.")}">Falar com David no WhatsApp</a><p><a href="#admin">Área do profissional</a></p></div>`}
async function loadMine(){if(!U)return;try{const q=await db.collection("bookings").where("uid","==",U.uid).get(),td=ymd(new Date());
MINE=q.docs.map(d=>({id:d.id,...d.data()})).filter(b=>b.date>=td).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const el=document.getElementById("mine");if(el&&MINE.length)el.innerHTML=`<h2>Meus agendamentos</h2>`+MINE.map(b=>`<div class="card"><span class="tag">${fd(b.date)} · ${b.time}</span><div><b>${h(sn(b))}</b></div><div class="acts"><button class="btn sm ghost" onclick="rem('${b.id}')">Remarcar</button><button class="btn sm ghost" onclick="askDel('${b.id}')">${v.del===b.id?"Toque para cancelar":"Cancelar"}</button></div></div>`).join("")}catch(e){}}
const rem=id=>{const b=MINE.find(x=>x.id===id);if(b)go("book",{svc:b.svc,d:"",t:"",name:b.name,phone:b.phone.replace(/^55/,""),old:id,acc:1})};
function askDel(id){if(v.del===id){delB(id).then(()=>{v.del="";loadMine()},()=>toast("Erro ao cancelar"))}else{v.del=id;loadMine()}}
const delB=id=>{const t=db.batch();t.delete(db.doc("bookings/"+id));t.delete(db.doc("busy/"+id));return t.commit()};
function svcCard(s){const a=$("corte"),b=$("barba"),sv=s.id==="combo"&&a&&b?a.price+b.price-s.price:0;
return `<div class="card"><div class="row"><div><b>${h(s.name)}</b>${sv>0?` <span class="selo">Economize R$ ${sv}</span>`:""}<div class="mut">${fdur(s.dur)}</div></div><div class="price">${brl(s.price)}</div></div><div class="acts"><button class="btn" onclick="go('book',bk('${s.id}'))">Agendar</button></div></div>`}
function premCard(s){const p=C.prem[s.id]||{},inc=p.inc&&p.inc.length?p.inc:["[ITEM INCLUÍDO 1]","[ITEM INCLUÍDO 2]","[ITEM INCLUÍDO 3]"],noivo=s.cat==="noivo";
const msg=`Olá, David! Gostaria de saber mais sobre ${art(s)} ${s.name}.`+(noivo?" A data do meu casamento é: ":"");
return `<div class="card sec prem"><span class="tag">Atendimento 360°</span><div class="row"><h3>${h(s.name)}</h3><div class="price">${s.price?"a partir de "+brl(s.price):"Sob consulta"}</div></div><p class="meta"><b>Duração:</b> ${fdur(s.dur)} · <b>Formato:</b> ${pv(p.modo||"[PRESENCIAL OU ONLINE]")}</p><p><b>Para quem é:</b> ${pv(p.para||"[PARA QUEM É]")}</p><b>O que está incluído</b><ul class="inc">${inc.map(i=>`<li class="${isPh(i)?"ph":""}">${h(i)}</li>`).join("")}</ul>${s.book?`<button class="btn" onclick="go('book',bk('${s.id}'))">Agendar</button>`:""}<a class="btn ${s.book?"ghost":""}" style="margin-top:8px" target="_blank" rel="noopener" href="${wa(C.wa,msg)}">${noivo?"Falar sobre meu casamento":"Quero saber mais"} no WhatsApp</a></div>`}
function noivoExtra(){const o=$("gold"),d=$("diamante");if(!o||!d)return"";const po=C.prem.gold||{},pd2=C.prem.diamante||{},f=(s,p)=>s.price?"a partir de "+brl(s.price):"Sob consulta";
return `<div class="card sec"><h3>Ouro × Diamante</h3><div class="cmp"><span></span><b>Ouro</b><b>Diamante</b><span>Duração</span><i>${fdur(o.dur)}</i><i>${fdur(d.dur)}</i><span>Investimento</span><i>${f(o)}</i><i>${f(d)}</i><span>Formato</span><i>${pv(po.modo||"[A DEFINIR]")}</i><i>${pv(pd2.modo||"[A DEFINIR]")}</i><span>Diferencial</span><i>${pv(po.dif||"[DIFERENCIAL OURO]")}</i><i>${pv(pd2.dif||"[DIFERENCIAL DIAMANTE]")}</i></div></div>
<div class="card sec"><h3>Conte sobre o seu casamento</h3><p class="mut">Preencha e eu recebo tudo já organizado no WhatsApp.</p><label>Seu nome</label><input id="nn" autocomplete="name"><label>Data do casamento</label><input id="nd" type="date"><label>Pacote de interesse</label><select id="np"><option>Ainda não sei</option><option>Assessoria Ouro</option><option>Assessoria Diamante</option></select><div class="acts"><button class="btn" onclick="sendNoivo()">Enviar pelo WhatsApp</button></div></div>`}
function sendNoivo(){const n=document.getElementById("nn").value.trim(),d=document.getElementById("nd").value,p=document.getElementById("np").value;
const dt=d?d.split("-").reverse().join("/"):"ainda não definida",pk=p==="Ainda não sei"?"conhecer a assessoria ao noivo":"saber mais sobre a "+p;
open(wa(C.wa,`Olá, David! Me chamo ${n||"[nome]"} e gostaria de ${pk}. A data do meu casamento é: ${dt}.`),"_blank")}
function cat(){const c=CATS[v.cat],L=C.services.filter(s=>s.cat===v.cat),key=v.cat==="barbearia"?"barbearia":v.cat==="noivo"?"noivo":"",
cv=key?imgTag(C.fotos[key],key==="barbearia"?"Corte de cabelo na barbearia de David Oliveira":"David Oliveira assessorando um noivo","cover"):"";
return back("home")+cv+`<h2>${c[1]}</h2><p class="mut">${c[2]}</p>`+(v.cat==="barbearia"?L.map(s=>s.book?svcCard(s):premCard(s)).join("")+`<p class="note2">Agendamento online para os próximos 14 dias.</p>`:`<p class="s360t">Parte do meu atendimento 360°: cada pacote une técnica, visagismo e cuidado humano.</p>`+L.map(s=>s.book?svcCard(s):premCard(s)).join("")+(v.cat==="noivo"?noivoExtra():""))}
const getBusy=async d=>(await db.collection("busy").where("date","==",d).get()).docs.map(x=>x.data());
function pick(k){v.d=k;v.t="";v.busy=null;draw();if(unB)unB();unB=db.collection("busy").where("date","==",k).onSnapshot(q=>{v.busy=q.docs.map(x=>x.data());if(v.n==="book"&&v.d===k&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||""))draw()},()=>{v.busy=[];draw()})}
function book(){const s=$(v.svc),td=ymd(new Date()),days=[];for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()+i);days.push(ymd(d))}
let sl="";if(v.d){const inf=dayInfo(v.d);sl=`<div class="dl">${fdl(v.d)}</div>`;
if(!inf.open)sl+=`<p class="note">Fechado neste dia</p>`;else if(!v.busy)sl+=`<p class="mut">Carregando horários…</p>`;
else{const a=slots(v.d,s,v.busy);if(v.t&&!a.includes(v.t))v.t="";
sl+=a.length?`${v.d===td?`<p class="badge">Restam ${a.length} ${a.length>1?"horários":"horário"} hoje</p>`:""}<div class="slots">${a.map(t=>`<button class="slot ${v.t===t?"on":""}" onclick="v.t='${t}';draw()">${t}</button>`).join("")}</div>`:`<p class="note">Todos os horários deste dia já foram preenchidos. Escolha outra data.</p>`}}
const sum=v.t?`<div class="card sum"><b>Resumo do agendamento</b><dl><dt>Serviço</dt><dd>${h(s.name)}</dd><dt>Data</dt><dd>${fdx(v.d)}</dd><dt>Horário</dt><dd>${v.t} às ${T(M(v.t)+s.dur)}</dd><dt>Duração</dt><dd>${fdur(s.dur)}</dd><dt>Valor</dt><dd>${brl(s.price)}</dd><dt>Pagamento</dt><dd>${pv(C.info.pag)}</dd></dl></div>`:"";
return back("cat",s.cat)+`<h2>${v.old?"Remarcar: ":""}${h(s.name)}</h2><p class="mut">${fdur(s.dur)} · ${brl(s.price)}</p><div class="steps"><span class="${v.t?"dn":v.d?"":"on"}">1 · Dia</span><span class="${v.t?"dn":v.d?"on":""}">2 · Horário</span><span class="${v.t?"on":""}">3 · Seus dados</span></div><label>Escolha o dia</label><div class="days">${days.map(k=>{const d=pd(k);return `<button class="day ${v.d===k?"on":""} ${dayInfo(k).open?"":"off"}" onclick="pick('${k}')"><small>${DN[d.getDay()]}</small><b>${d.getDate()}</b><small>${MNL[d.getMonth()].slice(0,3)}</small></button>`}).join("")}</div>${sl}
<p class="note2">Agendamento online para os próximos 14 dias. Precisa de outra data? <a href="${wa(C.wa,"Olá, David! Preciso agendar "+art(s)+" "+s.name+" em uma data mais distante.")}" target="_blank" rel="noopener">Fale comigo no WhatsApp</a>.</p>`+sum+
(v.t?`<div class="card"><label style="margin-top:0">Seu nome</label><input value="${h(v.name)}" oninput="v.name=this.value" autocomplete="name"><label>WhatsApp (com DDD)</label><input type="tel" inputmode="tel" value="${h(v.phone)}" oninput="v.phone=this.value" placeholder="24 99999-9999" autocomplete="tel"><div class="mut" style="margin-top:14px"><b>Política de atraso e cancelamento</b><br>${h(C.rules)}</div><label class="chk"><input type="checkbox" ${v.acc?"checked":""} onchange="v.acc=this.checked">Li e aceito a política de atraso e cancelamento.</label><div class="acts"><button class="btn" onclick="confirmBook()">Confirmar agendamento</button></div><p class="mut" id="err" style="color:var(--bad)"></p></div>`:"")}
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
async function load(){if(v.ld)return;v.ld=1;try{const[b,c]=await Promise.all([db.collection("bookings").get(),db.collection("clients").get()]);A={b:b.docs.map(d=>({id:d.id,...d.data()})),c:c.docs.map(d=>({id:d.id,...d.data()}))}}catch(e){A={b:[],c:[]};toast("Sem permissão. Confira o e-mail em firestore.rules")}v.ld=0;draw()}
async function login(){const er=document.getElementById("err");try{await auth.signInWithEmailAndPassword(document.getElementById("em").value.trim(),document.getElementById("pw").value);A=null;v.tab="ag";draw()}catch(e){er.textContent="E-mail ou senha incorretos."}}
function admin(){if(!isAdm())return back("home")+`<h2>Área do profissional</h2><div class="card"><label style="margin-top:0">E-mail</label><input id="em" type="email" autocomplete="username"><label>Senha</label><input id="pw" type="password" autocomplete="current-password"><div class="acts"><button class="btn" onclick="login()">Entrar</button></div><p class="mut" id="err" style="color:var(--bad)"></p></div>`;
if(!A){load();return `<p class="mut">Carregando painel…</p>`}
const tabs=[["ag","Agenda"],["dias","Dias"],["lem","Lembretes"],["cl","Clientes"],["sv","Serviços"],["aj","Ajustes"]];
return `<div class="row"><div><h2>Painel</h2><div class="mut" style="font-size:12px">${h(U.email||"")}</div></div><button class="link" onclick="A=null;auth.signOut();go('home')">Sair</button></div><div class="tabs">${tabs.map(t=>`<button class="tab ${v.tab===t[0]?"on":""}" onclick="v.tab='${t[0]}';v.del='';draw()">${t[1]}</button>`).join("")}</div>`+({ag,dias,lem,cl,sv,aj})[v.tab]()}
const sorted=()=>[...A.b].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
async function askDelA(id){if(v.del===id){await delB(id);v.del="";A=null}else v.del=id;draw()}
function ag(){const td=ymd(new Date()),L=sorted(),up=L.filter(b=>b.date>=td),cn=new Set(A.b.map(b=>b.phone));A.c.forEach(c=>cn.add(c.id));
return `<div class="stats"><div class="stat"><b>${L.filter(b=>b.date===td).length}</b><span class="mut">Hoje</span></div><div class="stat"><b>${up.length}</b><span class="mut">Próximos</span></div><div class="stat"><b>${cn.size}</b><span class="mut">Clientes</span></div><div class="stat"><b>${L.length-up.length}</b><span class="mut">Atendimentos passados</span></div></div>`+
(L.length?L.map(b=>`<div class="card ${b.date<td?"past":""}"><span class="tag">${fd(b.date)} · ${b.time}</span><div><b>${h(b.name)}</b></div><div class="mut">${h(sn(b))}</div><div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="${wa(b.phone,confirmMsg(b))}">Confirmar no WhatsApp</a><button class="btn sm ghost" onclick="askDelA('${b.id}')">${v.del===b.id?"Toque para cancelar":"Cancelar"}</button></div></div>`).join(""):`<p class="mut">Nenhum agendamento ainda.</p>`)}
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
async function delC(p){if(v.del!==p){v.del=p;draw();return}const t=db.batch();t.delete(db.doc("clients/"+p));A.b.filter(b=>b.phone===p).forEach(b=>{t.delete(db.doc("bookings/"+b.id));t.delete(db.doc("busy/"+b.id))});await t.commit();v.del="";A=null;draw()}
const pm=(id,k,val)=>{(C.prem[id]=C.prem[id]||{})[k]=val;sc()},pml=(id,val)=>pm(id,"inc",val.split("\n").map(s=>s.trim()).filter(Boolean));
function sv(){return C.services.map(s=>{const p=C.prem[s.id]||{};return `<div class="card"><label style="margin-top:0">${CATS[s.cat][1]}</label><input value="${h(s.name)}" onchange="$('${s.id}').name=this.value;sc()"><div class="g3"><div><label>Duração (min)</label><input type="number" min="5" step="5" value="${s.dur}" onchange="$('${s.id}').dur=Math.max(5,+this.value||30);sc()"></div><div><label>Preço (R$)</label><input type="number" min="0" step="5" value="${s.price}" onchange="$('${s.id}').price=Math.max(0,+this.value||0);sc()"></div><div><label>Agendável</label><select onchange="$('${s.id}').book=+this.value;sc()"><option value="1" ${s.book?"selected":""}>Sim</option><option value="0" ${s.book?"":"selected"}>Só consulta</option></select></div></div>`+
(s.cat==="barbearia"?"":`<label>Para quem é</label><input value="${h(p.para||"")}" onchange="pm('${s.id}','para',this.value)"><label>Formato</label><select onchange="pm('${s.id}','modo',this.value)">${["","Presencial","Online","Presencial ou online"].map(o=>`<option value="${o}" ${(p.modo||"")===o?"selected":""}>${o||"Escolher"}</option>`).join("")}</select><label>O que está incluído (um item por linha)</label><textarea rows="4" onchange="pml('${s.id}',this.value)">${h((p.inc||[]).join("\n"))}</textarea>`+(s.cat==="noivo"?`<label>Diferencial deste pacote (aparece na comparação Ouro × Diamante)</label><input value="${h(p.dif||"")}" onchange="pm('${s.id}','dif',this.value)">`:""))+`</div>`}).join("")+`<p class="mut">Preço 0 aparece como “Sob consulta”. Tudo é salvo na hora.</p>`}
const ci=(k,val)=>{C.info[k]=val.trim();sc()},cf=(k,val)=>{C.fotos[k]=val.trim();sc()},wdt=(d,i,val)=>{C.hours.wd[d][i]=val;sc()};
function wdon(d,on){C.hours.wd[d]=on?(C.hours.wd[d]||["09:00","18:00"]):null;sc();draw()}
function aj(){const W=C.hours.wd,L=C.lunch;return `<div class="card"><b>Horário de atendimento</b><p class="mut">Marque os dias em que atende e ajuste abre/fecha de cada um.</p>${[1,2,3,4,5,6,0].map(d=>`<div class="wdr"><label class="chk"><input type="checkbox" ${W[d]?"checked":""} onchange="wdon(${d},this.checked)">${cap(DNL[d])}</label>${W[d]?`<input type="time" value="${W[d][0]}" onchange="wdt(${d},0,this.value)"><input type="time" value="${W[d][1]}" onchange="wdt(${d},1,this.value)">`:`<span class="mut">Fechado</span>`}</div>`).join("")}<label>Intervalo entre horários</label><select onchange="C.hours.step=+this.value;sc()">${[15,30,45,60].map(m=>`<option ${C.hours.step===m?"selected":""} value="${m}">${m} min</option>`).join("")}</select></div>
<div class="card"><b>Horário de almoço</b><p class="mut">Vale para todos os dias de atendimento. Para um dia específico, use a aba Dias.</p><label class="chk"><input type="checkbox" ${L.on?"checked":""} onchange="C.lunch.on=this.checked;sc()">Bloquear horário de almoço</label><div class="g3" style="grid-template-columns:1fr 1fr"><div><label>Início</label><input type="time" value="${L.start}" onchange="C.lunch.start=this.value;sc()"></div><div><label>Fim</label><input type="time" value="${L.end}" onchange="C.lunch.end=this.value;sc()"></div></div></div>
<div class="card"><b>Contato e endereço</b><label>Seu WhatsApp (só números, com 55 e DDD)</label><input value="${h(C.wa)}" placeholder="5524999999999" onchange="C.wa=this.value;sc()"><label>Endereço</label><input value="${h(C.info.end)}" onchange="ci('end',this.value)"><label>Bairro</label><input value="${h(C.info.bairro)}" onchange="ci('bairro',this.value)"><label>Link do Google Maps (opcional)</label><input value="${h(C.info.maps||"")}" placeholder="https://maps.app.goo.gl/..." onchange="ci('maps',this.value)"><label>Formas de pagamento</label><input value="${h(C.info.pag)}" onchange="ci('pag',this.value)"><label>Instagram (sem @)</label><input value="${h(C.info.ig)}" onchange="ci('ig',this.value)"></div>
<div class="card"><label style="margin-top:0">Apresentação (aparece na tela inicial)</label><textarea rows="4" onchange="C.bio=this.value;sc()">${h(C.bio)}</textarea><label>Política de atraso e cancelamento</label><textarea rows="4" onchange="C.rules=this.value;sc()">${h(C.rules)}</textarea></div>
<div class="card"><b>Fotos</b><p class="mut">Envie as fotos para a pasta img do GitHub e escreva o caminho, por exemplo img/david.jpg.</p><label>Foto do David (tela inicial)</label><input value="${h(C.fotos.david)}" onchange="cf('david',this.value)"><label>Foto da barbearia</label><input value="${h(C.fotos.barbearia)}" onchange="cf('barbearia',this.value)"><label>Foto da assessoria ao noivo</label><input value="${h(C.fotos.noivo)}" onchange="cf('noivo',this.value)"></div>
<div class="card"><label style="margin-top:0">Fotos antes e depois (um link por linha)</label><textarea rows="4" onchange="C.portfolio=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);sc()">${h((C.portfolio||[]).join("\n"))}</textarea><label>Depoimentos reais (um por linha: Nome|texto)</label><textarea rows="4" onchange="C.depo=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);sc()">${h((C.depo||[]).join("\n"))}</textarea></div>`}
