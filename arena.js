"use strict";
// Ao vivo, killboard, ranking e conta. Os dados vêm do Portal (tools/servidor/Portal.cs), no endereço escrito em portal.txt.
// portal.txt vazio ou servidor desligado = as páginas dizem isso, sem quebrar o resto do site.
const Arena=(()=>{
const NOMES={0:"Sem classe",1:"Cavaleiro",3:"Berserk",4:"Arqueiro",6:"Mago",8:"Lanceiro",9:"Ninja"},CLASSE_IDS=[1,3,4,6,8,9];
const TIPOS={mundo:"Mundo aberto",emboscada:"Emboscada",praca:"Praça Mágica",ignis:"Arena do Ignis",duelo:"Duelo"};
const CORES=["#9ea3ad","#5cd166","#4d99ff","#b866ff","#ffb833","#ff573d","#ff8f1a"],RARO=["Comum","Incomum","Raro","Épico","Lendário","Mítico","Único"],ELEMENTO=["","Fogo","Gelo","Raio","Sombrio","Sagrado"];
const FOTO={"Cidade":"cidade_alto","Campina dos Slimes":"campina","Ruínas de Obsidiana":"ruinas","Abismo Carmesim":"abismo","Pântano Sombrio":"pantano","Bosque Esmeralda":"bosque","Deserto Dourado":"deserto","Tundra Congelada":"tundra","Pico Celestial":"pico","Porto dos Exilados":"porto","Costa dos Naufrágios":"costa","Selva Ancestral":"selva","Cavernas de Cristal":"cavernas","Terra dos Mortos":"mortos","Praça Mágica":"praca","Torre Infinita":"torre"};
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const num=n=>Number(n||0).toLocaleString("pt-BR"),foto=o=>`img/${FOTO[o]||(/[Ll]abirinto|\dF/.test(o)?"labirinto":"selo")}.jpg?v=8`;
const rosto=(c,k="")=>NOMES[c]&&c?`<img class="rosto ${k}" src="img/r_${NOMES[c].toLowerCase()}.jpg?v=3" alt="" width="56" height="56" loading="lazy">`:`<img class="rosto ${k}" src="icones/i21.webp?v=2" alt="" width="56" height="56" loading="lazy">`;
const quando=t=>{const s=Date.now()/1e3-t;return s<60?"agora":s<3600?`há ${s/60|0} min`:s<86400?`há ${s/3600|0} h`:s<604800?`há ${s/86400|0} d`:new Date(t*1e3).toLocaleDateString("pt-BR")};
const data=t=>new Date(t*1e3).toLocaleString("pt-BR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
const tempo=s=>{s=Math.max(0,Math.round(s));const h=s/3600|0,m=s%3600/60|0;return h>47?`${Math.floor(h/24)} dias e ${h%24} h`:h?`${h} h ${String(m).padStart(2,"0")} min`:`${m}:${String(s%60).padStart(2,"0")}`};
const nome=n=>esc(n.replace(/_Bot$/i,"")),bot=b=>b?' <span class="selo">bot</span>':"";
const nivel=(nv,r)=>`Nível ${nv}${r?`, R${r}`:""}`,miudo=(nv,r)=>nivel(nv,r).replace("N","n");

// --- Conversa com o Portal ---
let base=null;
async function endereco(){if(base!==null)return base;
  const teste=new URLSearchParams(location.search).get("portal");
  if(teste&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/^http:\/\/127\.0\.0\.1:\d+$/.test(teste))return base=teste;
  try{const r=await fetch("portal.txt",{cache:"no-cache"}),l=(await r.text()).split("\n").map(x=>x.trim()).find(x=>x&&!x.startsWith("#"));base=r.ok&&/^https:\/\/[\w.-]+(:\d+)?$/.test(l||"")?l:""}catch{base=""}
  return base}
class Erro extends Error{constructor(c){super(c);this.codigo=c}}
async function pedir(caminho,opcoes={}){const b=await endereco();if(!b)throw new Erro("fechado");
  let r;try{r=await fetch(b+caminho,{...opcoes,signal:AbortSignal.timeout(12000)})}catch{throw new Erro("fechado")}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Erro(j.erro||"fechado");return j}
const RECADO={fechado:"O servidor do jogo está fechado agora. Assim que ele abrir, esta página volta sozinha.",calma:"Muitos pedidos de uma vez. Espere um minuto e tente de novo.",nao_ha:"Esta luta não está mais guardada: só as mais recentes ficam aqui."};
const recado=e=>`<p class="recado">${RECADO[e.codigo]||RECADO.fechado}</p>`,girando='<div class="gira" role="status" aria-label="Carregando"></div>';

// --- Linhas de abate ---
const lutador=(p,k)=>`<div class="quem ${k}">${rosto(p.c)}<div><b>${nome(p.n)}</b><small>${NOMES[p.c]||""}${p.c?", ":""}${miudo(p.nv,p.r)}</small>${bot(p.b)}</div></div>`;
const linha=(a,curta)=>`<li><a href="#abate/${a.id}" aria-label="${nome(a.mat.n)} derrotou ${nome(a.vit.n)}, ver a luta">${curta?"":`<small class="hora">${quando(a.t)}</small>`}${lutador(a.mat,"vence")}<div class="fio"><b>${num(a.dano)}</b><i></i>${curta?quando(a.t):esc(a.golpe)}</div>${lutador(a.vit,"caiu")}${curta?"":`<div class="lugar">${esc(a.onde)}<br><span class="selo ${a.tipo==="emboscada"?"fogo":""}">${TIPOS[a.tipo]||a.tipo}</span>${a.gente>2?` <span class="selo">${a.gente} na luta</span>`:""}</div>`}</a></li>`;

// --- Killboard ---
const f={onde:"",classe:"",tipo:"",quem:"",bots:"1",pagina:1};let espera=0,vez=0;
function montarAbates(){const t=$("#abates");if(t.dataset.pronto)return;t.dataset.pronto=1;
  $(".crivo",t).innerHTML=`<label>Lugar<select name="onde"><option value="">Todos</option></select></label><label>Classe<select name="classe"><option value="">Todas</option>${CLASSE_IDS.map(c=>`<option value="${c}">${NOMES[c]}</option>`).join("")}</select></label><label>Tipo de luta<select name="tipo"><option value="">Todos</option>${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></label><label>Jogador<input type="search" name="quem" maxlength="16" placeholder="Nome" autocomplete="off"></label><label class="liga"><input type="checkbox" name="bots" checked>Mostrar bots</label><output></output>`;
  $(".crivo",t).oninput=e=>{const c=e.target;f[c.name]=c.type==="checkbox"?(c.checked?"1":"0"):c.value;f.pagina=1;clearTimeout(espera);espera=setTimeout(abates,c.type==="search"?350:0)};
  $(".paginas",t).onclick=e=>{const b=e.target.closest("button");if(b){f.pagina+=+b.dataset.vai;abates();t.scrollIntoView()}}}
async function abates(quieto){montarAbates();const t=$("#abates"),minha=++vez,l=$(".quedas",t);if(!quieto&&!l.children.length)l.innerHTML=girando;
  try{const r=await pedir("/abates?"+new URLSearchParams(f));if(minha!==vez)return;f.pagina=r.pagina;
    const s=$("[name=onde]",t);if(s.options.length!==r.lugares.length+1){s.length=1;r.lugares.forEach(x=>s.add(new Option(x,x)));s.value=f.onde}
    $("output",t).textContent=r.total===1?"1 luta":`${num(r.total)} lutas`;
    l.innerHTML=r.lista.length?r.lista.map(a=>linha(a)).join(""):`<li class="recado">${f.onde||f.classe||f.tipo||f.quem||f.bots==="0"?"Nenhuma luta com esse filtro.":"Ninguém caiu ainda. A primeira luta entre jogadores aparece aqui."}</li>`;
    $(".paginas",t).innerHTML=r.paginas>1?`<button data-vai="-1" ${r.pagina<2?"disabled":""}>Mais novas</button><span>${r.pagina} de ${r.paginas}</span><button data-vai="1" ${r.pagina>=r.paginas?"disabled":""}>Mais antigas</button>`:""}
  catch(e){if(minha===vez){l.innerHTML=recado(e);$(".paginas",t).innerHTML=""}}}

// --- Uma luta ---
const iconeGolpe=id=>id>0?`icones/${id}.jpg?v=8`:"icones/i2.webp?v=2";
const equip=l=>l.length?`<ul class="pecas">${l.map(([lugar,id,n,r,forja,el,q])=>`<li tabindex="0" style="--cor:${CORES[r]}" data-nome="${esc(n)}${el&&!n.includes(ELEMENTO[el])?` (${ELEMENTO[el]})`:""}\n${lugar}, ${RARO[r]}${q>0&&r<5?`, qualidade ${q}%`:""}"><img src="icones/i${id}.webp?v=2" alt="${esc(n)}" loading="lazy" width="54" height="54">${forja?`<b>+${forja}</b>`:""}</li>`).join("")}</ul>`:'<p class="sub">Lutou sem equipamento.</p>';
const vida=p=>{const v=Math.max(0,Math.min(100,100*p.vida/Math.max(1,p.vida_max)));return `<div class="barra"><i style="width:${v}%"></i><span>${num(p.vida)} de ${num(p.vida_max)} de vida no fim</span></div>`};
const soma=(p,i)=>p.golpes.reduce((s,g)=>s+g[i],0),lista=o=>Object.entries(o).map(([k,v])=>`${v}× ${esc(k)}`).join(", ")||"nenhum";
function golpes(p){const maior=Math.max(1,...p.golpes.map(g=>g[2]));return p.golpes.map(([id,n,d,q,c])=>`<div class="golpe"><img src="${iconeGolpe(id)}" alt="" loading="lazy" width="34" height="34"><span>${esc(n)}</span><span>${num(d)}, ${q} ${q===1?"golpe":"golpes"}${c?`, ${c} ${c===1?"crítico":"críticos"}`:""}</span><i style="--v:${100*d/maior}%"></i></div>`).join("")||'<p class="sub">Não acertou nenhum golpe.</p>'}
async function abate(id){const t=$("#abate .corpo");t.innerHTML=girando;
  try{const {r,d}=await pedir("/abate?id="+(parseInt(id)||0)),a=d.pessoas[0],b=d.pessoas.at(-1),resto=d.pessoas.slice(0,-1),total=Math.max(1,resto.reduce((s,p)=>s+p.dano,0));
    const l=(rotulo,x,y,txt=num)=>{const m=Math.max(1,x,y);return `<tr><td class="${x>y?"mais":""}">${txt(x)}<span class="cabo" style="--v:${100*x/m}%"></span></td><th scope="row">${rotulo}</th><td class="${y>x?"mais":""}">${txt(y)}<span class="cabo" style="--v:${100*y/m}%"></span></td></tr>`},tx=(rotulo,x,y)=>`<tr><td>${x}</td><th scope="row">${rotulo}</th><td>${y}</td></tr>`;
    const maior=p=>Math.max(0,...p.golpes.map(g=>g[5]));
    const lado=(p,k,titulo)=>`<div class="lado ${k}">${rosto(p.classe)}<div><small>${titulo}</small><h3>${nome(p.nome)}${bot(p.bot)}</h3><span class="sub">${NOMES[p.classe]}, ${miudo(p.nivel,p.resets)}</span></div>${vida(p)}${equip(p.equip)}</div>`;
    t.innerHTML=`<div class="palco" style="background-image:url(${foto(r.onde)})"><h1>${nome(r.mat.n)} <em>derrotou</em> ${nome(r.vit.n)}</h1><dl class="fatos"><div><dt>Onde</dt><dd>${esc(r.onde)}</dd></div><div><dt>Quando</dt><dd>${data(r.t)}</dd></div><div><dt>Tipo</dt><dd>${TIPOS[r.tipo]||""}</dd></div><div><dt>Duração</dt><dd>${tempo(r.dur)}</dd></div><div><dt>Dano recebido</dt><dd>${num(r.dano)}</dd></div><div><dt>Golpe final</dt><dd>${esc(r.golpe)}</dd></div></dl></div>
    <div class="frente">${lado(a,"","Venceu")}${lado(b,"caiu","Caiu")}</div>
    <table class="confronto"><caption class="pular">Comparação dos dois</caption><tbody>${l("Poder de Combate",a.poder,b.poder)}${l("Força do equipamento",a.equip_poder,b.equip_poder)}${l("Ataque",a.ataque,b.ataque)}${l("Defesa",a.defesa,b.defesa)}${l("Vida máxima",a.vida_max,b.vida_max)}${l("Dano na luta",a.dano,b.dano)}${l("Golpes que acertou",soma(a,3),soma(b,3))}${l("Críticos",soma(a,4),soma(b,4))}${l("Maior golpe",maior(a),maior(b))}${l("Golpes evitados",a.esquivou,b.esquivou)}${l("Esquivas usadas",a.passos,b.passos)}${l("Vida curada",a.cura,b.cura)}${l("Vida de poções",a.cura_pocao,b.cura_pocao)}${tx("Poções",lista(a.pocoes),lista(b.pocoes))}${tx("Controles aplicados",lista(a.controles),lista(b.controles))}${tx("Efeitos no fim",esc(a.efeitos.join(", "))||"nenhum",esc(b.efeitos.join(", "))||"nenhum")}</tbody></table>
    <section class="bloco"><h2>De onde veio o dano</h2><div class="turma">${[...resto,b].map(p=>`<article><header>${rosto(p.classe,p.vitima?"caiu":"")}<div><b>${nome(p.nome)}</b>${bot(p.bot)}<br><small>${NOMES[p.classe]}, ${miudo(p.nivel,p.resets)}</small></div><strong>${num(p.dano)}<small>${p.vitima?"antes de cair":`${Math.round(100*p.dano/total)}% do dano`}</small></strong></header>${golpes(p)}</article>`).join("")}</div></section><p class="sub" style="margin-top:28px">Luta nº ${r.id}</p>`}
  catch(e){t.innerHTML=recado(e)}}

// --- Ao vivo ---
const EV={praca:["Praça Mágica","ev_praca"],dourado:["Evento Dourado","ev_dourado"],ignis:["Ignis","ignis"],labirinto:["Senhor do Labirinto","labirinto"]};
let ult=null,chegou=0;
const passou=()=>(performance.now()-chegou)/1e3;
function frase(e){const falta=e.resta-passou();
  if(e.id==="praca")return e.estado?(e.portal?["Portal aberto","fecha em",falta]:["Batalha lá dentro","acaba em",falta]):["Próxima abertura","em",falta];
  if(e.id==="dourado")return e.estado?["Acontecendo no Labirinto","acaba em",falta]:["Próximo","em",falta];
  return e.estado?[e.lutando?"Em combate agora":"Acordado, esperando","vida",null]:["Derrotado","volta em",falta]}
function eventos(){if(!ult?.agora)return;ult.agora.eventos.forEach(e=>{const c=$(`#agora [data-ev=${e.id}]`);if(!c)return;const [a,b,s]=frase(e);$(".estado",c).textContent=a;$("small",c).textContent=b;$("time",c).textContent=s===null?e.vida+"%":tempo(s)})}
function sinal(){const s=$(".sinal"),n=ult?.agora?.online||0;s.classList.toggle("on",!!ult?.aberto);s.querySelector("span").textContent=ult?.aberto?(n===1?" jogador online":" jogadores online"):"Servidor fechado";s.querySelector("b").textContent=ult?.aberto?n:"";s.setAttribute("aria-label",ult?.aberto?`${n} online, ver ao vivo`:"Servidor fechado, ver ao vivo")}
function aoVivo(erro){const t=$("#agora .corpo");
  if(!ult?.aberto){t.innerHTML=`<p class="bola" style="margin-top:28px">Servidor fechado</p>${recado(erro||new Erro("fechado"))}${ult?.abates.length?`<section class="bloco"><h2>Últimas lutas</h2><ul class="quedas">${ult.abates.map(a=>linha(a)).join("")}</ul></section>`:""}`;return}
  const a=ult.agora;
  t.innerHTML=`<div class="placa"><b>${a.online}</b><span>${a.online===1?"jogador online":"jogadores online"}${a.bots?` e ${a.bots} bots`:""}<br><small class="bola on">Servidor aberto, ${esc(a.hora)} no mundo do jogo</small></span></div>
  <div class="eventos">${a.eventos.map(e=>`<article class="evento ${e.estado?"agora":"dorme"}" data-ev="${e.id}" style="background-image:url(img/${EV[e.id][1]}.jpg?v=8)"><h3>${EV[e.id][0]}</h3><span class="estado"></span><div><small></small> <time></time></div>${"vida" in e&&e.estado?`<div class="barra"><i style="width:${e.vida}%"></i></div>`:""}</article>`).join("")}</div>
  <div class="vivo"><section><h2>Últimas lutas</h2>${ult.abates.length?`<ul class="quedas" style="margin-top:14px">${ult.abates.map(x=>linha(x,1)).join("")}</ul><p style="margin-top:14px"><a href="#abates">Ver todas</a></p>`:'<p class="recado">Nenhuma luta entre jogadores ainda.</p>'}${a.gente.length?`<h2 style="margin-top:44px">Quem está no jogo</h2><ul class="gente">${a.gente.map(g=>`<li>${rosto(g.classe)}<div><b>${nome(g.nome)}</b><small>${g.gm?"Administrador":nivel(g.nivel,g.resets)}</small></div></li>`).join("")}</ul>`:""}</section>
  <section><h2>O que acabou de acontecer</h2>${a.avisos.length?`<ul class="avisos" aria-live="polite">${a.avisos.slice(-14).reverse().map(x=>`<li><time>${quando(x.t)}</time><span>${esc(x.texto)}</span></li>`).join("")}</ul>`:'<p class="recado">Tudo calmo por enquanto.</p>'}</section></div>`;eventos()}
async function buscar(){let erro=null;try{ult=await pedir("/agora");chegou=performance.now()}catch(e){erro=e;if(ult)ult={...ult,aberto:false}}
  sinal();if(tela==="agora")aoVivo(erro)}

// --- Ranking ---
let rk=null,aba="nivel";
const ABAS={nivel:"Resets e nível",poder:"Poder de Combate",pvp:"Abates",duelo:"Duelos",torre:"Torre Infinita",dungeons:"Dungeons"};
const classeDe=n=>rk.geral?.geral.find(p=>p.nome===n)?.classe||0;
function quadro(linhas,colunas){if(!linhas.length)return '<p class="recado">Ainda não há ninguém aqui. O primeiro lugar está livre.</p>';
  const p=linhas.slice(0,3),pod=p.length===3?`<div class="podio">${[1,0,2].map(i=>`<div>${rosto(p[i].c)}<small>${i+1}º</small><b>${nome(p[i].n)}</b><span>${p[i].p||p[i].v[0]}</span>${bot(p[i].b)}</div>`).join("")}</div>`:"",ini=pod?3:0;
  return pod+(linhas.length>ini?`<div class="quadro"><table><thead><tr><th>#</th><th>Jogador</th>${colunas.map(c=>`<th>${c}</th>`).join("")}</tr></thead><tbody>${linhas.slice(ini).map((x,i)=>`<tr><td>${i+ini+1}</td><td><div class="quem">${rosto(x.c)}<div><b>${nome(x.n)}${bot(x.b)}</b></div></div></td>${x.v.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:"")}
function desenharRanking(){const t=$("#ranking .corpo"),g=rk.geral||{geral:[],poder:[],torre:[],dungeons:[]},vis=$("#ranking [name=bots]").checked;$$("#ranking .abas button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.aba===aba));
  $("#ranking .liga").hidden=aba!=="pvp"&&aba!=="duelo";const pvp=rk.pvp.filter(x=>vis||!x[8]);
  t.innerHTML=aba==="nivel"?quadro(g.geral.map(p=>({n:p.nome,c:p.classe,p:"R"+p.resets,v:[p.resets,p.nivel]})),["Resets","Nível"]):aba==="poder"?quadro(g.poder.map(p=>({n:p.nome,c:p.classe,v:[num(p.poder),p.resets,p.nivel]})),["Poder","Resets","Nível"])
  :aba==="pvp"?quadro(pvp.filter(x=>x[2]+x[4]>0).map(x=>({n:x[0],c:x[1],b:x[8],v:[x[2],x[3],x[4],x[7],(x[2]/Math.max(1,x[3])).toFixed(1).replace(".",",")]})),["Abates","Quedas","Ajudas","Na semana","Abates por queda"])
  :aba==="duelo"?quadro(pvp.filter(x=>x[5]>0).sort((a,b)=>b[5]-a[5]||a[6]-b[6]).map(x=>({n:x[0],c:x[1],b:x[8],v:[x[5],x[6]]})),["Vitórias","Derrotas"])
  :aba==="torre"?quadro(g.torre.map(x=>({n:x[0],c:classeDe(x[0]),v:[x[1]+"º",tempo(x[2]/1e3)]})),["Andar","Tempo"])
  :g.dungeons.length?`<div class="salas">${g.dungeons.map(d=>`<section><h3>${esc(d.nome)}</h3><p class="sub">Estágio ${d.estagio}, menores tempos</p><ul class="linhas">${d.lista.map(([n,ms],i)=>`<li><span>${i+1}. ${nome(n)}</span><span>${tempo(ms/1e3)}</span></li>`).join("")}</ul></section>`).join("")}</div>`:'<p class="recado">Ninguém venceu uma Dungeon ainda.</p>'}
async function ranking(){const t=$("#ranking .corpo"),abas=$("#ranking .abas");if(!abas.children.length){abas.innerHTML=Object.entries(ABAS).map(([k,v])=>`<button data-aba="${k}">${v}</button>`).join("");abas.onclick=e=>{const b=e.target.closest("button");if(b){aba=b.dataset.aba;if(rk)desenharRanking()}};$("#ranking [name=bots]").onchange=()=>rk&&desenharRanking()}
  if(!rk)t.innerHTML=girando;try{rk=await pedir("/ranking");desenharRanking()}catch(e){t.innerHTML=recado(e)}}

// --- Conta: a mesma do jogo. A senha não sai do navegador: vai só a "prova" (a mesma conta que o jogo faz) ---
const guarda={ler(){try{return sessionStorage.getItem("ignis")||""}catch{return""}},por(v){try{v?sessionStorage.setItem("ignis",v):sessionStorage.removeItem("ignis")}catch{}}};
let eu=null,qual=0;
async function sha(t){return[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("")}
async function prova(conta,senha){let h=await sha(`MeuMMO|${conta.toLowerCase()}|${senha}`);for(let i=0;i<500;i++)h=await sha(h+senha);return h}
function porta(aviso=""){eu=null;$("#conta .corpo").innerHTML=`<h1>Minha conta</h1><p class="intro">Entre com a mesma conta e senha do jogo para ver os seus personagens.</p><form class="porta"><label>Conta<input name="conta" required maxlength="16" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label>Senha<input name="senha" type="password" required autocomplete="current-password"></label><button class="botao">Entrar</button><p role="alert">${aviso}</p><p class="sub">A conta é criada dentro do jogo, na tela de entrada. A sua senha não sai deste navegador. Por segurança, guardamos por 6 meses o endereço de internet (IP) de quem entra nas contas.</p></form>`;
  $("#conta form").onsubmit=async e=>{e.preventDefault();const g=e.target,b=$("button",g),av=$("[role=alert]",g),c=g.conta.value.trim();b.disabled=true;b.textContent="Entrando";av.textContent="";
    try{const r=await pedir("/entrar",{method:"POST",headers:{"Content-Type":"text/plain"},body:c+"\n"+await prova(c,g.senha.value)});guarda.por(r.chave);qual=0;await conta()}
    catch(x){av.textContent={senha:"Conta ou senha errada.",tentativas:"Muitas tentativas. Espere 5 minutos."}[x.codigo]||"O servidor está fechado agora. Tente mais tarde.";b.disabled=false;b.textContent="Entrar";g.senha.value="";g.senha.focus()}}}
function heroi(){const {ficha:p,lutas}=eu.personagens[qual],c=NOMES[p.classe],D=["Cárcere Carmesim","Gruta do Inverno","Santuário Esmeralda","Cripta do Eclipse","Cidadela dos Céus"],pc=n=>String(n).replace(".",",")+"%";
  $$("#conta .herois button").forEach((b,i)=>b.setAttribute("aria-pressed",i===qual));
  $("#conta .detalhe").innerHTML=`<article class="heroi"><img src="img/${p.classe?"c_"+c.toLowerCase():"selo"}.jpg?v=9" alt="${c}" width="840" height="1120"><div><div><h2>${nome(p.nome)}</h2><p class="sub">${c}, ${miudo(p.nivel,p.resets)}${p.aura&&p.resets?`, ${esc(p.aura)}`:""}</p></div>${p.simples?'<p>Entre no jogo uma vez com este personagem para a ficha completa aparecer aqui.</p>':`<div class="barra xp"><i style="width:${p.xp}%"></i><span>${pc(p.xp)} para o próximo nível</span></div><dl class="numeros">${[["Poder de Combate",num(p.poder)],["Ouro",num(p.ouro)+"g"],["Vida",num(p.vida)],["Energia",num(p.energia)],["Ataque",num(p.ataque)],["Defesa",num(p.defesa)],["Crítico",pc(p.critico)],["Dano crítico",p.dano_critico+"%"],["Evasão",pc(p.evasao)],["Velocidade de ataque",p.ritmo+"%"]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl><div><h3 style="margin-bottom:10px">Equipamento</h3>${equip(p.equip)}</div><p class="sub">Atualizado ${quando(p.t)}</p>`}</div></article>${p.simples?"":`<div class="mexe">
  <section><h3>Habilidades na barra</h3><ul class="linhas">${p.barra.map(([id,n,nv])=>`<li><span class="com"><img src="${iconeGolpe(id)}" alt="" loading="lazy">${esc(n)}</span><span>${nv?`nível ${nv}`:""}</span></li>`).join("")}</ul></section>
  <section><h3>Atributos</h3><ul class="linhas">${Object.entries(p.atributos).map(([k,v])=>`<li><span>${k}</span><span>${num(v)}</span></li>`).join("")}${p.pontos?`<li><b>Pontos livres</b><span>${num(p.pontos)}</span></li>`:""}${p.talentos_livres?`<li><b>Talentos livres</b><span>${p.talentos_livres}</span></li>`:""}</ul></section>
  <section><h3>Runas no disco</h3>${p.runas.length?`<ul class="linhas">${p.runas.map(([id,n,nv,x])=>`<li><span class="com"><img src="icones/i${id}.webp?v=2" alt="" loading="lazy">${esc(n)}${nv?` +${nv}`:""}</span><span>${esc(x)}</span></li>`).join("")}</ul>`:'<p class="sub">Nenhuma runa encaixada.</p>'}</section>
  <section><h3>Caminho até aqui</h3><ul class="linhas"><li><span>História</span><span>${esc(p.missao)} (${p.missao_n[0]} de ${p.missao_n[1]})</span></li><li><span>Torre Infinita</span><span>${p.torre?`andar ${p.torre}`:"não subiu"}</span></li>${D.map((n,i)=>`<li><span>${n}</span><span>${p.estagios[i]?`Estágio ${p.estagios[i]} vencido`:"fechada"}</span></li>`).join("")}<li><span>Codex</span><span>${p.codex[0]} de ${p.codex[1]}</span></li><li><span>Derrotou Ignis</span><span>${p.ignis?"sim":"ainda não"}</span></li><li><span>Montarias</span><span>${esc(p.montarias.join(", "))||"nenhuma"}</span></li><li><span>Mochila</span><span>${p.mochila[0]} de ${p.mochila[1]}</span></li>${p.punicao?`<li><b>Punição por PK</b><span>${p.punicao} monstros</span></li>`:""}</ul></section></div>`}
  <section class="bloco"><h2>Últimas lutas</h2>${lutas.length?`<ul class="quedas">${lutas.map(a=>linha(a)).join("")}</ul>`:'<p class="sub">Nenhuma luta contra jogadores guardada.</p>'}</section>`}
// --- Só a conta admin: ver a tela de quem está jogando. Só olhar; quem confere a conta é o Portal, a cada pedido ---
let querer="",visto="",turno=0,endFoto="",vista="jogando";
const lugar=x=>x.de==="aqui"?"neste PC":x.de==="127.0.0.1"?"neste PC (ou pelo túnel, sem identificação)":x.ip?`<b class="ip">${esc(x.de)}</b>`:`código <b class="ip">${esc(x.de)}</b> <span class="sub">(o IP aparece quando essa pessoa abrir o site)</span>`;
const donos=l=>l.map(c=>`<b>${esc(c.conta)}</b>${c.personagens.length?` (${c.personagens.map(nome).join(", ")})`:""}`).join("; ");
const alerta=a=>`<li><b>${a.vezes===1?"1 tentativa":`${a.vezes} tentativas`}</b> pelo ${a.site?"site":"jogo"}, ${data(a.ate)}<br>De ${lugar(a)}<br>${a.contas.length?`Do mesmo endereço já entraram: ${donos(a.contas)}`:"Nenhuma conta entrou desse endereço até agora."}</li>`;
function alarme(l,cab){const c=$("#conta .alarme");if(!c)return;const chave=l.map(a=>a.ate+a.de+a.vezes+a.contas.length).join();if(c.dataset.chave===chave)return;c.dataset.chave=chave;c.hidden=!l.length;
  c.innerHTML=l.length?`<h2>Tentaram entrar na conta admin</h2><ul>${l.map(alerta).join("")}</ul><button class="botao claro">Marcar como visto</button>`:"";
  const b=$("button",c);if(b)b.onclick=async()=>{b.disabled=true;try{await pedir("/visto",{method:"POST",...cab});alarme([],cab)}catch{b.disabled=false}}}
async function acessos(t,cab,fora){t.innerHTML=girando;let r;try{r=await pedir("/acessos",cab)}catch(e){if(!fora(e))t.innerHTML=recado(e);return}
  t.innerHTML=`<p class="intro">${r.desde?`Registro desde ${data(r.desde)}, guardado por 6 meses.`:"Ainda não há acessos registrados."} O mesmo endereço pode ser de várias pessoas da mesma casa, celular ou provedor: é uma pista, não uma prova.</p>
  <section class="bloco"><h2>Tentativas na conta admin</h2>${r.alertas.length?`<ul class="tentativas">${r.alertas.map(alerta).join("")}</ul>`:'<p class="sub">Nenhuma até agora.</p>'}</section>
  <section class="bloco"><h2>De onde entraram em cada conta</h2>${r.contas.map(c=>`<article class="acesso"><h3>${esc(c.conta)}</h3><p class="sub">${c.personagens.length?c.personagens.map(nome).join(", "):"Sem personagens"}</p>${c.lugares.length?`<ul class="tentativas">${c.lugares.map(l=>`<li>${lugar(l)}<br>${[l.jogo?`${l.jogo}× no jogo`:"",l.site?`${l.site}× no site`:"",l.erros?`${l.erros} ${l.erros===1?"senha errada":"senhas erradas"}`:""].filter(Boolean).join(", ")}, último em ${data(l.ate)}${l.herois.length?`<br>Jogou com ${l.herois.map(nome).join(", ")}`:""}${l.outras.length?`<br>Também entrou em: ${donos(l.outras)}`:""}</li>`).join("")}</ul>`:'<p class="sub">Nenhum acesso desde que o registro começou.</p>'}</article>`).join("")}</section>`}
function camarote(chave){const t=$("#conta .corpo"),cab={headers:{Authorization:"Bearer "+chave}},meu=++turno,vale=()=>meu===turno&&tela==="conta"&&!!$("#conta .camarote");visto="";
  t.innerHTML=`<div class="topo-conta"><h1>Admin</h1><button class="trocar">Sair da conta</button></div><section class="alarme" role="alert" hidden></section>
  <div class="abas"><button data-vista="jogando">Ver jogando</button><button data-vista="acessos">Acessos e IPs</button></div><div class="acessos" hidden></div>
  <div class="jogando"><p class="intro">Clique em um jogador ou bot para ver a tela dele agora. Os bots estão em ordem de pontos desde que o servidor ligou.</p><p class="intro"><span class="selo ouro">★ faz o melhor</span> Um bot de cada classe junta o que todos aprenderam e faz só o que mais rende. Os outros testam coisas novas.</p>
  <div class="camarote"><section><label>Procurar<input type="search" maxlength="16"></label><ul class="plateia"></ul></section><section class="tv"><button class="lona" aria-label="Ver em tela cheia" hidden><img alt=""><canvas width="1280" height="720" hidden></canvas></button><p class="recado" role="status">Escolha alguém na lista.</p><div class="vestindo"></div></section></div></div>`;
  const tela2=$("canvas",t),lista=$(".plateia",t),busca=$("input",t),lona=$(".lona",t),aviso=$(".tv .recado",t);let gente=[];
  const fora=e=>{if(e.codigo!=="entrar")return false;turno++;guarda.por("");porta("A sua entrada venceu. Entre de novo.");return true};
  const desenhar=()=>{const q=busca.value.trim().toLowerCase(),v=gente.filter(p=>p.nome.toLowerCase().includes(q)).sort((a,b)=>a.bot-b.bot||b.pontos-a.pontos||a.nome.localeCompare(b.nome)),posto=gente.filter(p=>p.bot).sort((a,b)=>b.pontos-a.pontos);
    const alto=lista.scrollTop,p=gente.find(p=>p.nome===visto),veste=$(".vestindo",t),novo=p&&p.equip?`<h3>O que está usando</h3><p class="sub">Poder de Combate ${num(p.poder)}</p>${equip(p.equip)}`:"";if(veste.dataset.x!==novo){veste.dataset.x=novo;veste.innerHTML=novo}
    lista.innerHTML=v.map(p=>`<li><button data-nome="${esc(p.nome)}" aria-pressed="${p.nome===visto}"${p.junta?' class="mestre"':""}>${p.bot?`<em>${posto.indexOf(p)+1}º</em>`:""}${rosto(p.classe)}<span><b>${nome(p.nome)}</b>${p.bot?(p.junta?' <span class="selo ouro">★ faz o melhor</span>':""):' <span class="selo">jogador</span>'}<small>${nivel(p.nivel,p.resets)}, ${esc(p.onde)}</small>${p.fazendo?`<small>${esc(p.fazendo)}</small>`:""}</span>${p.bot?`<strong>${num(Math.round(p.pontos))}<small>pontos</small></strong>`:""}</button></li>`).join("")||`<li class="sub">${gente.length?"Ninguém com esse nome.":"Ninguém no jogo agora."}</li>`;lista.scrollTop=alto};
  const ler=async()=>{if(!vale())return;if(!document.hidden)try{const r=await pedir("/admin",cab);gente=r.gente;alarme(r.alertas||[],cab);if(!vale())return;const foco=lista.contains(document.activeElement)&&document.activeElement.dataset.nome;desenhar();if(querer){const b=$$("button",lista).find(b=>b.dataset.nome===querer);querer="";if(b)b.click()}if(foco)$$("button",lista).find(b=>b.dataset.nome===foco)?.focus({preventScroll:true})}catch(e){if(fora(e))return;if(!gente.length)lista.innerHTML=`<li class="sub">${RECADO.fechado}</li>`}setTimeout(ler,4000)};
  let corta=null,tentar=0;
  // Vídeo de verdade (H.264 pelo WebCodecs). Navegador sem isso, ou vídeo que caiu = continua nas fotos e tenta de novo.
  const filmar=async quem=>{const c=corta=new AbortController(),ctx=tela2.getContext("2d");let dec=null,buf=new Uint8Array(0),chegou=0;
    const vigia=setInterval(()=>{if(document.hidden||!vale()||quem!==visto||(chegou&&performance.now()-chegou>6000))c.abort()},1000);
    try{const r=await fetch(await endereco()+"/video?nome="+encodeURIComponent(quem),{...cab,signal:c.signal});if(!r.ok)throw 0;const l=r.body.getReader();
      for(;;){const {done,value}=await l.read();if(done)break;const j=new Uint8Array(buf.length+value.length);j.set(buf);j.set(value,buf.length);buf=j;
        while(buf.length>=9){const v=new DataView(buf.buffer,buf.byteOffset),n=v.getUint32(0);if(n>4e6)throw 0;if(buf.length<9+n)break;const ms=v.getUint32(4),chave=buf[8]===1,d=buf.slice(9,9+n);buf=buf.subarray(9+n);
          if(!dec){if(!chave)continue;let i=0;while(i<d.length-7&&!(d[i]===0&&d[i+1]===0&&d[i+2]===1&&(d[i+3]&31)===7))i++;
            dec=new VideoDecoder({output:q=>{if(tela2.width!==q.displayWidth){tela2.width=q.displayWidth;tela2.height=q.displayHeight}ctx.drawImage(q,0,0);q.close();chegou=performance.now();
              if(tela2.hidden&&quem===visto){tela2.hidden=false;$("img",lona).hidden=true;aviso.textContent=`${quem.replace(/_Bot$/i,"")}, ao vivo. Clique na imagem para ver em tela cheia.`}},error:()=>c.abort()});
            dec.configure({codec:"avc1."+[d[i+4],d[i+5],d[i+6]].map(x=>x.toString(16).padStart(2,"0")).join(""),optimizeForLatency:true,colorSpace:{primaries:"bt709",transfer:"bt709",matrix:"bt709",fullRange:false}})}
          if(dec.decodeQueueSize>12&&!chave)continue;dec.decode(new EncodedVideoChunk({type:chave?"key":"delta",timestamp:ms*1000,data:d}))}}}
    catch{}finally{clearInterval(vigia);c.abort();if(dec&&dec.state!=="closed")dec.close();if(corta===c){corta=null;tela2.hidden=true;$("img",lona).hidden=false;tentar=performance.now()+4000}}};
  const olhar=async quem=>{if(!vale()||quem!==visto)return;let espera=900;
    if(!document.hidden&&tela2.hidden)try{const r=await fetch(await endereco()+"/tela?nome="+encodeURIComponent(quem),{...cab,signal:AbortSignal.timeout(12000)});if(!vale()||quem!==visto)return;
      if(r.status===200){const u=URL.createObjectURL(await r.blob()),im=$("img",lona);im.src=u;im.alt="Tela de "+quem;if(endFoto)URL.revokeObjectURL(endFoto);endFoto=u;lona.hidden=false;if("VideoDecoder" in window&&!corta&&performance.now()>tentar)filmar(quem);aviso.textContent=`${quem.replace(/_Bot$/i,"")}, ao vivo. Clique na imagem para ver em tela cheia.`}
      else if(r.status===401){fora(new Erro("entrar"));return}
      else{const j=await r.json().catch(()=>({}));aviso.textContent=j.recado||(r.status===429?RECADO.calma:RECADO.fechado);espera=1500}}catch{aviso.textContent="Sem conexão. Tentando de novo.";espera=3000}
    setTimeout(()=>olhar(quem),espera)};
  lista.onclick=e=>{const b=e.target.closest("button");if(!b||b.dataset.nome===visto)return;visto=b.dataset.nome;corta?.abort();corta=null;tentar=0;tela2.hidden=true;$("img",lona).hidden=false;desenhar();lona.hidden=true;aviso.textContent="Abrindo a tela. Leva uns 20 segundos.";olhar(visto)};
  busca.oninput=desenhar;
  lona.onclick=()=>{if(document.fullscreenElement){document.exitFullscreen();return}lona.requestFullscreen?.().then(()=>screen.orientation?.lock?.("landscape").catch(()=>{})).catch(()=>{})};
  $(".trocar",t).onclick=()=>{turno++;pedir("/sair",{method:"POST",...cab}).catch(()=>{});guarda.por("");porta()};
  const mudar=v=>{vista=v;$$(".abas button",t).forEach(b=>b.setAttribute("aria-pressed",b.dataset.vista===v));$(".jogando",t).hidden=v!=="jogando";$(".acessos",t).hidden=v!=="acessos";if(v==="acessos")acessos($(".acessos",t),cab,fora)};
  $(".abas",t).onclick=e=>{const b=e.target.closest("button");if(b)mudar(b.dataset.vista)};mudar(vista);
  ler()}
async function conta(){const chave=guarda.ler();if(!chave){if(!$("#conta form"))porta();return}
  if(!eu)$("#conta .corpo").innerHTML=girando;
  try{eu=await pedir("/eu",{headers:{Authorization:"Bearer "+chave}})}catch(e){if(e.codigo==="entrar"){guarda.por("");porta("A sua entrada venceu. Entre de novo.")}else $("#conta .corpo").innerHTML="<h1>Minha conta</h1>"+recado(e);return}
  qual=Math.min(qual,Math.max(0,eu.personagens.length-1));
  if(eu.conta==="admin"){camarote(chave);return}
  $("#conta .corpo").innerHTML=`<div class="topo-conta"><div><h1>Meus personagens</h1><p class="intro">Conta ${esc(eu.conta)}</p></div><button class="trocar">Sair da conta</button></div>${eu.personagens.length?`<div class="herois" role="group" aria-label="Personagens">${eu.personagens.map(({ficha:p})=>`<button>${rosto(p.classe)}<span><b>${nome(p.nome)}</b><small>${nivel(p.nivel,p.resets)}</small></span></button>`).join("")}</div><div class="detalhe"></div>`:'<p class="recado">Esta conta ainda não tem personagens. Crie o primeiro dentro do jogo.</p>'}`;
  $$("#conta .herois button").forEach((b,i)=>b.onclick=()=>{qual=i;heroi()});
  $("#conta .trocar").onclick=()=>{pedir("/sair",{method:"POST",headers:{Authorization:"Bearer "+chave}}).catch(()=>{});guarda.por("");porta()};
  if(eu.personagens.length)heroi()}

// --- Quem está aberto, e de quanto em quanto tempo olha de novo ---
let tela="",voltas=0;
function abrir(nome_,extra){tela=nome_;if(nome_==="agora"){if(ult)aoVivo();else $("#agora .corpo").innerHTML=girando;buscar()}else if(nome_==="abates")abates();else if(nome_==="abate")abate(extra);else if(nome_==="ranking")ranking();else if(nome_==="conta"){querer=extra||"";conta()}}
setInterval(()=>{if(document.hidden)return;voltas++;if(tela==="agora")eventos();if(voltas%(tela==="agora"?8:60)===0)buscar();if(tela==="abates"&&voltas%20===0&&f.pagina===1)abates(1)},1000);
buscar();
return{abrir}})();
if(location.hash)rota();
