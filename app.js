"use strict";
firebase.initializeApp(FIREBASE_CONFIG);
const db=firebase.firestore(),auth=firebase.auth(),WA_QR="https://wa.me/qr/Z7GPABT32R7PK1";
const DN=["dom","seg","ter","qua","qui","sex","sáb"],MN=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const CATS={barbearia:["✂","Serviços de barbearia","Corte, barba e combo"],noivo:["🤵","Assessoria ao noivo","Planos Gold e Diamante"],imagem:["✨","Consultoria de imagem","Completa e coloração pessoal"]};
const DEF={wa:"",rules:"Em caso de atraso superior a 10 minutos, o horário poderá ser remarcado. Cancelamentos devem ser avisados com antecedência. (Diretrizes definitivas em breve.)",
hours:{start:"09:00",end:"19:00",step:30,days:[1,2,3,4,5,6]},portfolio:[],depo:[],services:[
{id:"corte",cat:"barbearia",name:"Corte de Cabelo",dur:45,price:50,book:1},{id:"barba",cat:"barbearia",name:"Aparo de Barba",dur:30,price:35,book:1},
{id:"combo",cat:"barbearia",name:"Combo Cabelo e Barba",dur:75,price:80,book:1},{id:"gold",cat:"noivo",name:"Plano Gold",dur:60,price:0,book:0},
{id:"diamante",cat:"noivo",name:"Plano Diamante",dur:60,price:0,book:0},{id:"completa",cat:"imagem",name:"Consultoria Completa",dur:90,price:0,book:0},
{id:"coloracao",cat:"imagem",name:"Coloração Pessoal",dur:60,price:0,book:0}]};
let C=DEF,U=null,A=null,MINE=[],v={n:"home"},booted=0;
const app=document.getElementById("app");
const h=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>C.services.find(s=>s.id===id),M=t=>{const[a,b]=t.split(":");return+a*60+ +b},T=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const fd=s=>{const[y,m,d]=s.split("-").map(Number);return DN[new Date(y,m-1,d).getDay()]+", "+d+" "+MN[m-1]};
const brl=n=>n?"R$ "+Number(n).toFixed(2).replace(".",","):"Sob consulta";
const wa=(n,t)=>n?"https://wa.me/"+n.replace(/\D/g,"")+"?text="+encodeURIComponent(t):WA_QR;
const sn=b=>($(b.svc)||{name:"Serviço"}).name;
const confirmMsg=b=>`Olá, ${b.name}! Seu agendamento está confirmado ✅\n\n${sn(b)}\n📅 ${fd(b.date)} às ${b.time}\n\n${C.rules}\n\n— David Oliveira Consultoria de Imagem`;
const remindMsg=b=>`Olá, ${b.name}! Lembrete: amanhã, ${b.time}, você tem ${sn(b)} comigo. Posso confirmar sua presença? 🙂\n\n— David Oliveira Consultoria de Imagem`;
const isAdm=()=>U&&!U.isAnonymous;
const toast=t=>{const e=document.createElement("div");e.className="toast";e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1800)};
const sc=()=>db.doc("config/main").set(C).then(()=>toast("Salvo ✓"),()=>toast("Erro ao salvar"));
auth.onAuthStateChanged(u=>{U=u;if(!u)auth.signInAnonymously().catch(()=>{});else if(!booted){booted=1;boot()}});
async function boot(){app.innerHTML='<p class="mut" style="text-align:center;margin-top:30vh">Carregando…</p>';
try{const d=await db.doc("config/main").get();if(d.exists)C={...DEF,...d.data()}}catch(e){}
if(location.hash==="#admin")v={n:"admin",tab:"ag"};draw()}
window.onhashchange=()=>{if(location.hash==="#admin"&&v.n!=="admin")go("admin",{tab:"ag"})};
function go(n,p){v=Object.assign({n},p||{});if(n!=="admin"&&location.hash)history.replaceState(null,"",location.pathname);draw();scrollTo(0,0)}
const back=(to,c)=>`<button class="back" onclick="go('${to}'${c?",{cat:'"+c+"'}":""})">‹ Voltar</button>`;
function draw(){app.innerHTML=({home,cat,book,done,admin})[v.n]();if(v.n==="home")loadMine()}
/* ---------- CLIENTE ---------- */
function home(){const pf=(C.portfolio||[]).filter(u=>/^https:\/\//.test(u)),dp=(C.depo||[]).map(l=>l.split("|")).filter(a=>a[1]);
return `<div class="hero"><div class="brand">Petrópolis · RJ</div><h1>David Oliveira<br>Consultoria de Imagem</h1><p class="sub">Excelência, técnica e cuidado humano. Escolha o que você precisa e agende em poucos toques.</p></div><div id="mine"></div>`+
Object.entries(CATS).map(([k,c])=>`<button class="card cat" onclick="go('cat',{cat:'${k}'})"><span class="ico">${c[0]}</span><span><b>${c[1]}</b><small>${c[2]}</small></span><span class="arrow">›</span></button>`).join("")+
(pf.length?`<h2 style="margin-top:28px">Antes e depois</h2><div class="pf">${pf.map(u=>`<img loading="lazy" alt="Trabalho de David Oliveira" src="${h(u)}">`).join("")}</div>`:"")+
(dp.length?`<h2 style="margin-top:28px">Quem já passou por aqui</h2>`+dp.map(a=>`<div class="card"><div class="q">“${h(a[1])}”</div><div class="mut" style="margin-top:6px">— ${h(a[0])}</div></div>`).join(""):"")+
`<div class="foot"><a href="#admin">Área do profissional</a></div>`}
async function loadMine(){if(!U)return;try{const q=await db.collection("bookings").where("uid","==",U.uid).get(),td=ymd(new Date());
MINE=q.docs.map(d=>({id:d.id,...d.data()})).filter(b=>b.date>=td).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const el=document.getElementById("mine");if(el&&MINE.length)el.innerHTML=`<h2>Meus agendamentos</h2>`+MINE.map(b=>`<div class="card"><span class="tag">${fd(b.date)} · ${b.time}</span><div><b>${h(sn(b))}</b></div><div class="acts"><button class="btn sm ghost" onclick="rem('${b.id}')">Remarcar</button><button class="btn sm ghost" onclick="askDel('${b.id}')">${v.del===b.id?"Toque para cancelar":"Cancelar"}</button></div></div>`).join("")}catch(e){}}
const rem=id=>{const b=MINE.find(x=>x.id===id);if(b)go("book",{svc:b.svc,d:"",t:"",name:b.name,phone:b.phone.replace(/^55/,""),old:id,acc:1})};
function askDel(id){if(v.del===id){delB(id).then(()=>{v.del="";loadMine()},()=>toast("Erro ao cancelar"))}else{v.del=id;loadMine()}}
const delB=id=>{const t=db.batch();t.delete(db.doc("bookings/"+id));t.delete(db.doc("busy/"+id));return t.commit()};
function cat(){const c=CATS[v.cat];return back("home")+`<h2>${c[1]}</h2><p class="mut">${c[2]}</p>`+C.services.filter(s=>s.cat===v.cat).map(s=>`<div class="card"><div class="row"><div><b>${h(s.name)}</b><div class="mut">${s.dur} min</div></div><div class="price">${brl(s.price)}</div></div><div class="acts">${s.book?`<button class="btn" onclick="go('book',{svc:'${s.id}',d:'',t:'',name:'',phone:'',acc:0})">Agendar</button>`:`<a class="btn" target="_blank" rel="noopener" href="${wa(C.wa,"Olá, David! Gostaria de consultar o "+s.name+".")}">Consultar pelo WhatsApp</a>`}</div></div>`).join("")}
const getBusy=async d=>(await db.collection("busy").where("date","==",d).get()).docs.map(x=>x.data());
function slots(date,s,busy){const H=C.hours,out=[];if(!H.days.includes(new Date(date+"T00:00").getDay()))return out;
const n=new Date(),td=ymd(n)===date?n.getHours()*60+n.getMinutes()+30:-1,end=M(H.end);
for(let m=M(H.start);m+s.dur<=end;m+=H.step)if(m>=td&&!busy.some(b=>m<b.end&&b.start<m+s.dur))out.push(T(m));return out}
async function pick(k){v.d=k;v.t="";v.busy=null;draw();try{v.busy=await getBusy(k)}catch(e){v.busy=[]}draw()}
function book(){const s=$(v.svc),days=[];for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()+i);days.push(d)}
let sl="";if(v.d){if(!v.busy)sl=`<p class="mut">Carregando horários…</p>`;else{const a=slots(v.d,s,v.busy);sl=a.length?`<div class="slots">${a.map(t=>`<button class="slot ${v.t===t?"on":""}" onclick="v.t='${t}';draw()">${t}</button>`).join("")}</div>`:`<p class="mut">Sem horários livres neste dia. Escolha outra data.</p>`}}
return back("cat",s.cat)+`<h2>${v.old?"Remarcar: ":""}${h(s.name)}</h2><p class="mut">${s.dur} min · ${brl(s.price)}</p><label>Escolha o dia</label><div class="days">${days.map(d=>{const k=ymd(d);return `<button class="day ${v.d===k?"on":""}" onclick="pick('${k}')"><small>${DN[d.getDay()]}</small><b>${d.getDate()}</b><small>${MN[d.getMonth()]}</small></button>`}).join("")}</div>${v.d?`<label>Horários disponíveis</label>${sl}`:""}`+
(v.t?`<div class="card"><label style="margin-top:0">Seu nome</label><input value="${h(v.name)}" oninput="v.name=this.value" autocomplete="name"><label>WhatsApp (com DDD)</label><input type="tel" inputmode="tel" value="${h(v.phone)}" oninput="v.phone=this.value" placeholder="24 99999-9999" autocomplete="tel"><div class="mut" style="margin-top:14px"><b>Política de atraso e cancelamento</b><br>${h(C.rules)}</div><label class="chk"><input type="checkbox" ${v.acc?"checked":""} onchange="v.acc=this.checked">Li e aceito a política de atraso e cancelamento.</label><div class="acts"><button class="btn" onclick="confirmBook()">Confirmar agendamento</button></div><p class="mut" id="err" style="color:var(--bad)"></p></div>`:"")}
async function confirmBook(){const n=v.name.trim(),p=v.phone.replace(/\D/g,""),er=document.getElementById("err"),s=$(v.svc);
if(n.length<2||p.length<10){er.textContent="Informe seu nome e um WhatsApp válido com DDD.";return}
if(!v.acc){er.textContent="Aceite a política de atraso e cancelamento para continuar.";return}
er.textContent="Confirmando…";
try{const bz=await getBusy(v.d);if(!slots(v.d,s,bz).includes(v.t)){v.busy=bz;v.t="";draw();toast("Esse horário acabou de ser ocupado");return}
const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),st=M(v.t),b={uid:U.uid,svc:v.svc,date:v.d,time:v.t,name:n,phone:"55"+p.replace(/^55/,""),accepted:true,ts:Date.now()},t=db.batch();
t.set(db.doc("bookings/"+id),b);t.set(db.doc("busy/"+id),{date:v.d,start:st,end:st+s.dur});
if(v.old){t.delete(db.doc("bookings/"+v.old));t.delete(db.doc("busy/"+v.old))}
await t.commit();go("done",{b:{...b,id}})}catch(e){er.textContent="Não foi possível agendar agora. Tente novamente."}}
function ics(){const b=v.b,s=$(b.svc),z=(d,t)=>d.replace(/-/g,"")+"T"+t.replace(":","")+"00",x=`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nUID:${b.id}@doci\nDTSTAMP:${z(ymd(new Date()),"00:00")}\nDTSTART:${z(b.date,b.time)}\nDTEND:${z(b.date,T(M(b.time)+s.dur))}\nSUMMARY:${s.name} - David Oliveira\nEND:VEVENT\nEND:VCALENDAR`,a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([x],{type:"text/calendar"}));a.download="agendamento.ics";a.click()}
function done(){const b=v.b;return `<div class="hero"><div class="ok">✓</div><h2>Agendamento realizado</h2><p class="sub">Obrigado, ${h(b.name.split(" ")[0])}! Seu horário está reservado.</p></div><div class="card"><b>${h(sn(b))}</b><div class="mut">${fd(b.date)} às ${b.time}</div><div class="mut" style="margin-top:10px">${h(C.rules)}</div></div><a class="btn" target="_blank" rel="noopener" href="${wa(C.wa,"Olá, David! Acabei de agendar "+sn(b)+" para "+fd(b.date)+" às "+b.time+". Nome: "+b.name)}">Enviar confirmação no WhatsApp</a><div class="acts"><button class="btn ghost" onclick="ics()">Adicionar ao calendário</button><button class="btn ghost" onclick="go('home')">Voltar ao início</button></div>`}
/* ---------- PAINEL ---------- */
async function load(){if(v.ld)return;v.ld=1;try{const[b,c]=await Promise.all([db.collection("bookings").get(),db.collection("clients").get()]);A={b:b.docs.map(d=>({id:d.id,...d.data()})),c:c.docs.map(d=>({id:d.id,...d.data()}))}}catch(e){A={b:[],c:[]};toast("Sem permissão. Confira o e-mail em firestore.rules")}v.ld=0;draw()}
async function login(){const er=document.getElementById("err");try{await auth.signInWithEmailAndPassword(document.getElementById("em").value.trim(),document.getElementById("pw").value);A=null;v.tab="ag";draw()}catch(e){er.textContent="E-mail ou senha incorretos."}}
function admin(){if(!isAdm())return back("home")+`<h2>Área do profissional</h2><div class="card"><label style="margin-top:0">E-mail</label><input id="em" type="email" autocomplete="username"><label>Senha</label><input id="pw" type="password" autocomplete="current-password"><div class="acts"><button class="btn" onclick="login()">Entrar</button></div><p class="mut" id="err" style="color:var(--bad)"></p></div>`;
if(!A){load();return `<p class="mut">Carregando painel…</p>`}
const tabs=[["ag","Agenda"],["lem","Lembretes"],["cl","Clientes"],["sv","Serviços"],["aj","Ajustes"]];
return `<div class="row"><h2>Painel</h2><button class="link" onclick="A=null;auth.signOut();go('home')">Sair</button></div><div class="tabs">${tabs.map(t=>`<button class="tab ${v.tab===t[0]?"on":""}" onclick="v.tab='${t[0]}';v.del='';draw()">${t[1]}</button>`).join("")}</div>`+({ag,lem,cl,sv,aj})[v.tab]()}
const sorted=()=>[...A.b].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
async function askDelA(id){if(v.del===id){await delB(id);v.del="";A=null}else v.del=id;draw()}
function ag(){const td=ymd(new Date()),L=sorted(),up=L.filter(b=>b.date>=td),cn=new Set(A.b.map(b=>b.phone));A.c.forEach(c=>cn.add(c.id));
return `<div class="stats"><div class="stat"><b>${L.filter(b=>b.date===td).length}</b><span class="mut">Hoje</span></div><div class="stat"><b>${up.length}</b><span class="mut">Próximos</span></div><div class="stat"><b>${cn.size}</b><span class="mut">Clientes</span></div><div class="stat"><b>${L.length-up.length}</b><span class="mut">Atendimentos passados</span></div></div>`+
(L.length?L.map(b=>`<div class="card ${b.date<td?"past":""}"><span class="tag">${fd(b.date)} · ${b.time}</span><div><b>${h(b.name)}</b></div><div class="mut">${h(sn(b))}</div><div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="${wa(b.phone,confirmMsg(b))}">Confirmar no WhatsApp</a><button class="btn sm ghost" onclick="askDelA('${b.id}')">${v.del===b.id?"Toque para cancelar":"Cancelar"}</button></div></div>`).join(""):`<p class="mut">Nenhum agendamento ainda.</p>`)}
function lem(){const d=new Date();d.setDate(d.getDate()+1);const k=ymd(d),L=sorted().filter(b=>b.date===k);
return `<p class="mut">Clientes de amanhã (${fd(k)}). Um toque abre o WhatsApp com o lembrete pronto.</p>`+(L.length?L.map(b=>`<div class="card"><span class="tag">${b.time}</span><div><b>${h(b.name)}</b></div><div class="mut">${h(sn(b))}</div><div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="${wa(b.phone,remindMsg(b))}">Enviar lembrete</a></div></div>`).join(""):`<p class="mut">Nenhum atendimento amanhã.</p>`)}
function cl(){const m={};A.b.forEach(b=>{const c=m[b.phone]||(m[b.phone]={name:b.name,phone:b.phone,n:0,last:""});c.n++;if(b.date>c.last)c.last=b.date});A.c.forEach(c=>{if(!m[c.id])m[c.id]={name:c.name,phone:c.id,n:0,last:""}});
const L=Object.values(m).sort((a,b)=>b.n-a.n);
return `<div class="card"><b>Novo cliente</b><label>Nome</label><input id="cn"><label>WhatsApp (com DDD)</label><input id="cp" type="tel" inputmode="tel"><div class="acts"><button class="btn sm" onclick="addC()">Cadastrar</button></div></div>`+
(L.length?L.map(c=>`<div class="card"><div class="row"><div><b>${h(c.name)}</b><div class="mut">${h(c.phone.replace(/^55/,""))}</div><div class="mut">${c.n} agendamento(s)${c.last?" · último: "+fd(c.last):""}</div></div><button class="btn sm ghost" onclick="delC('${c.phone}')">${v.del===c.phone?"Confirmar exclusão":"Excluir"}</button></div></div>`).join(""):`<p class="mut">Nenhum cliente ainda.</p>`)}
async function addC(){const n=document.getElementById("cn").value.trim(),p="55"+document.getElementById("cp").value.replace(/\D/g,"").replace(/^55/,"");if(n.length<2||p.length<12)return;await db.doc("clients/"+p).set({name:n});A=null;draw()}
async function delC(p){if(v.del!==p){v.del=p;draw();return}const t=db.batch();t.delete(db.doc("clients/"+p));A.b.filter(b=>b.phone===p).forEach(b=>{t.delete(db.doc("bookings/"+b.id));t.delete(db.doc("busy/"+b.id))});await t.commit();v.del="";A=null;draw()}
function sv(){return C.services.map(s=>`<div class="card"><label style="margin-top:0">${CATS[s.cat][1]}</label><input value="${h(s.name)}" onchange="$('${s.id}').name=this.value;sc()"><div class="g3"><div><label>Duração (min)</label><input type="number" min="5" step="5" value="${s.dur}" onchange="$('${s.id}').dur=Math.max(5,+this.value||30);sc()"></div><div><label>Preço (R$)</label><input type="number" min="0" step="5" value="${s.price}" onchange="$('${s.id}').price=Math.max(0,+this.value||0);sc()"></div><div><label>Agendável</label><select onchange="$('${s.id}').book=+this.value;sc()"><option value="1" ${s.book?"selected":""}>Sim</option><option value="0" ${s.book?"":"selected"}>Só consulta</option></select></div></div></div>`).join("")+`<p class="mut">Preço 0 aparece como “Sob consulta”. Tudo é salvo na hora.</p>`}
const tg=i=>{const a=C.hours.days;return a.includes(i)?a.filter(x=>x!==i):[...a,i]};
function aj(){const H=C.hours;return `<div class="card"><b>Horário de atendimento</b><div class="g3"><div><label>Abre</label><input type="time" value="${H.start}" onchange="C.hours.start=this.value;sc()"></div><div><label>Fecha</label><input type="time" value="${H.end}" onchange="C.hours.end=this.value;sc()"></div><div><label>Intervalo</label><select onchange="C.hours.step=+this.value;sc()">${[15,30,45,60].map(m=>`<option ${H.step===m?"selected":""} value="${m}">${m} min</option>`).join("")}</select></div></div><label>Dias que atende</label><div class="days">${DN.map((n,i)=>`<button class="day ${H.days.includes(i)?"on":""}" onclick="C.hours.days=tg(${i});sc();draw()"><b style="font-size:15px">${n}</b></button>`).join("")}</div></div>
<div class="card"><label style="margin-top:0">Seu WhatsApp (só números, com 55 e DDD)</label><input value="${h(C.wa)}" placeholder="5524999999999" onchange="C.wa=this.value;sc()"><label>Política de atraso e cancelamento</label><textarea rows="5" onchange="C.rules=this.value;sc()">${h(C.rules)}</textarea></div>
<div class="card"><label style="margin-top:0">Fotos antes e depois (um link https por linha)</label><textarea rows="4" onchange="C.portfolio=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);sc()">${h((C.portfolio||[]).join("\n"))}</textarea><label>Depoimentos (um por linha: Nome|texto)</label><textarea rows="4" onchange="C.depo=this.value.split('\\n').map(s=>s.trim()).filter(Boolean);sc()">${h((C.depo||[]).join("\n"))}</textarea></div>`}
