"use strict";
// Quando o jogo tiver um lugar para baixar, ponha o endereço aqui: os botões mudam sozinhos.
const LINK_DOWNLOAD="https://github.com/FeraMEN/rise-of-ignis/releases/latest/download/RiseOfIgnis.zip";

const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const FRASES=["A muralha do grupo. Segura a linha de frente e atordoa com golpes pesados.","Quanto mais perto da morte, mais perigoso. Gira o espadão no meio de todo mundo.","Derruba de longe e nunca fica parado. Quando chegam perto, já rolou para outro lugar.","Fogo, gelo e sombra. Demora a conjurar, mas limpa a tela inteira.","Alcance de sobra sem largar o aço. Perfura armaduras e faz a lança cair do céu.","Uma lâmina em cada mão. Some na fumaça e aparece nas costas de alguém."];
const TERRAS={1:["cidade_alto","Muralha, mercado e o Obelisco no centro. Aqui ninguém luta: é onde se forja, compra, guarda e conversa."],2:["campina","Grama alta e slimes que ainda carregam os ossos do último curioso. O começo de todo herói."],3:["ruinas","Pilares partidos e veios roxos no chão. Os golems esperam sentados."],4:["abismo","Lava, cristais e a casa de Ignis. Dois colossos guardam a arena, e enquanto vivem o dragão quase não se fere."],5:["pantano","Névoa rasteira, bruxos e ogros de porrete. No fundo, o Brutamonte."],6:["bosque","Mata fechada onde alguns troncos têm raízes com fome."],7:["deserto","Dunas, redemoinhos e aves que atravessam você correndo."],8:["tundra","Neve que guarda pegadas, yetis e golems de gelo."],9:["pico","Mármore e anéis de luz acima das nuvens. O último degrau antes do Reset."],10:["porto","A vila segura do outro lado do mar. O navio da Capitã Isolda atraca aqui, de graça."],11:["costa","Cascos partidos na areia e uma tripulação que se recusa a morrer."],12:["selva","Templos engolidos pelo mato, onças e o trono do Rei Símio."],13:["cavernas","Cristais do tamanho de casas e aranhas da mesma pedra."],14:["mortos","Lobisomens, vampiros e um cavaleiro que não descansou."]};
const TECLAS=[["W A S D ou clique","Andar"],["Clique ou Tab","Marcar o inimigo"],["Espaço","Atacar (segure para repetir a sequência)"],["Shift","Esquivar para onde você anda"],["V","Câmera de ação ou clássica"],["Botão direito","Girar a câmera; a roda aproxima"],["1 a 0","Habilidades (10 na barra)"],["Q","Beber a Poção de Vida"],["E","Pegar item e falar com alguém"],["X","Montar no cavalo e descer"],["T","Voltar para a Cidade"],["I","Personagem e inventário"],["K","Habilidades e talentos"],["M","Mapa e viagem"],["L","Missões"],["N","Runas"],["U","Codex"],["Z","Modo Sentinela, que caça por você"],["R","Ranking"],["Enter","Chat"],["Esc","Menu"]];
const DIARIO=[
["2026-12-29","Em grupo de verdade","praca",["Troca segura entre jogadores: os dois põem itens e Ouro na mesa, e nada muda de mãos sem os dois confirmarem.","Dungeon e Torre em grupo de até 5: quem clica em Entrar chama os outros, e só entram quando todos aceitam. Quem entra pela fila já entra em grupo.","Tirar alguém do grupo agora é por votação, e lá dentro ninguém sai do grupo.","Praça Mágica de hora em hora, com o portal aberto por 45 minutos. Entradas por evento: 3 com o Convite +1, 2 com o +2 e 1 com o +3.","Dungeons: até 2 entradas guardadas, e uma volta a cada 2 horas. Na terceira queda na mesma Dungeon, você volta para a Cidade.","O tempo da Dungeon e os revives que restam ficam em cima do mini-mapa, com uma porta ao lado para sair.","Cair para um monstro no mapa aberto custa 10 segundos e um pouco de XP, sem perder nível.","No cavalo, golpe de monstro comum não derruba mais ninguém.","Missão nova na Cidade: Aldric apresenta quem é quem e paga o seu primeiro cavalo.","Versão 0.3.2: quem tem a 0.3.1 continua entrando, mas só vê as telas novas baixando de novo."]],
["2026-12-29","Cristais de teleporte e entradas seguras","cidade_alto",["O mapa agora só leva quem está ao lado de um cristal de teleporte. Clique num cristal aceso para abrir o mapa.","A tecla T continua levando você à Cidade de onde estiver, e o navio continua de graça.","A entrada de cada região é segura: os monstros largam a perseguição antes de chegar nela. De lá também não dá para ferir nenhum.","Veneno e queimadura não impedem mais a viagem.","Versão 0.3.1: quem tem a 0.3.0 continua entrando, mas só vê os avisos novos baixando de novo."]],
["2026-12-29","Material do dragão e Invocação","ignis",["Garra, Escama, Chifre e Olho de Ignis saem dos baús dos chefes. Dez de uma cor tentam virar um da cor de cima.","O material dourado tenta criar, no Ferreiro, uma peça Lendária à sua escolha com 6 adicionais.","Invocação do Dragão na tecla G: as moedas se ganham jogando, há uma grátis por dia e as chances ficam escritas na tela."]],
["2026-12-29","World Boss da semana e baús","ignis",["Ignis e o Senhor do Labirinto agora são chefes da semana: derrotados, só voltam 7 dias depois.","Quem derruba um deles ganha a Bênção do Caçador até a véspera da volta: mais XP, mais Ouro, mais dano em monstros e menos dano deles. O último golpe ganha também mais chance de drop.","Chefes da Praça Mágica, World Boss e Dungeons deixam baús coloridos no chão. Fique parado para abrir, de 10 segundos no cinza a 60 no dourado: andar ou levar um golpe cancela.","Item Lendário só sai dos baús das Dungeons e dos World Boss. Colar Único, dos World Boss e do Estágio 5 das Dungeons.","O Reset mudou: cada volta dá mais pontos por nível, e cada item tem o nível do monstro que o soltou.","Jogar em grupo rende: +15% de XP por companheiro de nível parecido que estiver perto.","Na Praça Mágica, cada monstro enche a mesma parte da barra de XP em qualquer nível."]],
["2026-12-28","Mãos de verdade","cidade_alto",["As mãos dos seis heróis fecham em volta da arma com a curva natural dos dedos.","O Berserk descansa com o espadão baixo, ao lado do corpo.","Mago e Lanceiro seguram o cajado e a lança mais embaixo, sem esconder a ponta.","Luz nova na tela de escolher a classe: as armaduras escuras aparecem.","Versão 0.2.4: quem tem a 0.2.3 continua entrando, mas só vê as mudanças baixando de novo."]],
["2026-12-28","Heróis refeitos por dentro","cidade_alto",["Os heróis ficam em pé de verdade: corpo reto, pernas e cabeça no lugar.","Rostos com a qualidade do modelo original e um Arqueiro novo.","Os golpes usam movimento capturado de gente: o braço não torce e os pés dão um passo no fim, em vez de escorregar.","Cavaleiro e Lanceiro têm guarda de combate nova, e o Berserk, um primeiro golpe novo.","Versão 0.2.3: quem tem a 0.2.2 continua entrando, mas só vê as mudanças baixando de novo."]],
["2026-12-28","Combate de ação e Killboard","quimera",["Esquiva no Shift: no instante certo, nenhum golpe pega, e escapar por pouco deixa você mais forte por 3 segundos.","Câmera de ação (tecla V): o mouse gira a visão e você ataca quem está na mira. A câmera de antes continua lá.","Dá para golpear andando. O terceiro golpe da sequência é o mais forte, e bater pelas costas dói mais.","Algumas habilidades abrem outra na mesma tecla: ela acende, aperte de novo.","Elites e chefes têm uma barra de Quebra. Encheu, eles caem de joelhos e levam mais dano.","O Continente dos Exilados ficou bem mais perigoso para quem chega fraco.","No site: Killboard com cada luta entre jogadores, ranking, eventos ao vivo e a sua conta com a ficha dos seus personagens.","Versão 0.2.2."]],
["2026-12-28","24 habilidades por classe","ignis",["Cada classe passou de 4 para 24 habilidades ativas e 10 passivas, com ícones novos. Elas abrem conforme você sobe de nível.","A barra tem 10 lugares para habilidades, e os menus foram para o lado da tela.","Quando você está com um bônus, ele aparece no corpo do herói: asas, escamas, correntes partidas.","Cada classe tem o seu jeito de parar, correr, golpear e sacar a arma. O Ninja agora luta com duas katanas.","Ignis solta o fogo pela boca, e nenhum monstro segura mais a arma torta.","Versão 0.2.1: é preciso baixar de novo para entrar. O jogo agora vem compactado: extraia antes de abrir."]],
["2026-12-27","Heróis novos e o Porto cheio de vida","porto",["Visual novo para as seis classes, todas no mesmo estilo realista.","Ignis ganhou outro corpo, e nove monstros mudaram de cara.","O Porto dos Exilados agora tem ferreiro, boticária, banco, estábulo e Obelisco próprios.","Moradores novos, com rosto de verdade.","Golpes que terminam sem trancos, nos heróis e nos monstros.","Clima mais leve, poções mais fortes e uma regra nova para quem ataca outros jogadores.","Versão 0.2.0: é preciso baixar de novo para entrar."]],
["2026-12-27","A Torre Infinita e um novo continente","torre",["Torre Infinita, sozinho ou em grupo de quatro, com 12 monstros que só existem nela.","Continente dos Exilados: Porto, Costa dos Naufrágios, Selva Ancestral, Cavernas de Cristal e Terra dos Mortos.","Viagem de navio de graça, saindo do sul da Cidade.","Runas agora podem ser aprimoradas até +10.","Versão 0.1.1: tela de entrada mais simples, só com conta e senha."]],
["2026-12-26","Dragões dourados no céu","labirinto",["Evento Dourado: monstros de ouro no Labirinto por 30 minutos.","Boxes Douradas, com itens que trazem bônus extras.","Goblins do tesouro, que fogem com o saco nas costas dentro das masmorras.","Mais dois andares no Labirinto, para quem está começando.","Os grupos de monstros crescem quando há mais gente caçando junto."]],
["2026-12-25","A história começa","conversa",["Abertura filmada dentro do jogo.","19 missões principais, 25 pedidos dos cidadãos e 27 pessoas para conhecer.","Três cavalos à venda no Estábulo.","Animações de luta novas para as seis classes."]],
["2026-12-24","O mundo respira","cidade_alto",["Dia e noite, chuva, neve e tempestade de areia, com o clima próprio de cada região.","Poças que refletem o céu e pegadas na neve.","Cada chefe ganhou elemento e golpes só dele."]],
["2026-12-22","Labirinto, Praça e Runas","praca",["Labirinto com elites nos cantos e um World Boss no último andar.","Praça Mágica a cada três horas, com PvP livre.","40 Runas para encaixar em um disco com dois baralhos."]]];

// Classes
const lista=$(".lista"),nomeArq=n=>n.toLowerCase();
function classe(i){const c=CLASSES[i];$$("button",lista).forEach((b,k)=>b.setAttribute("aria-pressed",k===i));
  const r=$(".retrato");r.src=`img/c_${nomeArq(c.nome)}.jpg?v=9`;r.alt=`${c.nome} em pose de combate`;
  $(".ficha").innerHTML=`<span class="arma">${c.arma}</span><p>${FRASES[i]}</p><ul class="golpes">${c.golpes.map(g=>`<li><img src="icones/${g.id}.jpg?v=8" alt=""><div><h3>${g.nome}</h3><p>${g.texto}</p><small>Recarga de ${String(g.recarga).replace(".",",")} s</small></div></li>`).join("")}</ul>`}
CLASSES.forEach((c,i)=>{const b=document.createElement("button");b.textContent=c.nome;b.onclick=()=>classe(i);lista.append(b)});classe(0);

// Mapa
BICHOS.find(b=>b.id===18).golpes=["Sopro de Fogo","Chuva de Meteoros","Batida de Asas"];
REGIOES.unshift({zona:1,nome:"Cidade",nivel:"Lugar seguro",mapa:0,x:50,y:50});
REGIOES.find(r=>r.zona===10).nivel="Lugar seguro";
const pinos=$(".pinos");
function mapa(m){$$(".troca button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.mapa===m));$(".mapa img").src=`img/mapa_${m}.jpg?v=8`;
  pinos.replaceChildren(...REGIOES.filter(r=>r.mapa===m).map(r=>{const b=document.createElement("button");b.textContent=r.nome;b.dataset.zona=r.zona;b.style.left=r.x+"%";b.style.top=r.y+"%";b.onclick=()=>regiao(r.zona);return b}));
  regiao(m?10:4)}
function regiao(z){const r=REGIOES.find(r=>r.zona===z),[foto,texto]=TERRAS[z],quem=BICHOS.filter(b=>b.onde.includes(r.nome));
  $$("button",pinos).forEach(b=>b.setAttribute("aria-pressed",+b.dataset.zona===z));
  $(".regiao").innerHTML=`<img src="img/${foto}.jpg?v=8" alt="${r.nome} vista no jogo"><div><h3>${r.nome}</h3><span class="nivel">${r.nivel}</span><p>${texto}</p>${quem.length?`<ul class="moradores">${quem.map(b=>`<li><img src="icones/m${b.id}.jpg?v=8" alt="${b.nome}" title="${b.nome}"></li>`).join("")}</ul><p><a href="#bestiario/${encodeURIComponent(r.nome)}">Ver as criaturas daqui</a></p>`:""}</div>`}
$$(".troca button").forEach(b=>b.onclick=()=>mapa(+b.dataset.mapa));mapa(0);

// Bestiário
const lugar=$("#lugar"),posto=$("#posto"),busca=$("#busca"),limpo=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
[...new Set(BICHOS.flatMap(b=>b.onde))].forEach(l=>lugar.add(new Option(l,l)));
function bestiario(){const t=limpo(busca.value.trim()),v=BICHOS.filter(b=>(!lugar.value||b.onde.includes(lugar.value))&&(!posto.value||(b.posto||"comum")===posto.value)&&(!t||limpo(b.nome+" "+b.golpes.join(" ")).includes(t)));
  $("#quantas").textContent=v.length===1?"1 criatura":v.length?`${v.length} criaturas`:"Nenhuma criatura com esse filtro.";
  $(".bichos").innerHTML=v.map(b=>{const n=b.nivel<999?(b.ate>b.nivel?`Nível ${b.nivel} a ${b.ate}`:`Nível ${b.nivel}`):"";
    return `<li><img src="icones/m${b.id}.jpg?v=8" alt="" loading="lazy" width="200" height="200"><div><h2>${b.nome}</h2>${n||b.posto?`<p class="n">${[b.posto,n].filter(Boolean).join(", ")}</p>`:""}<p>${b.onde.join(", ")}</p>${b.golpes.length?`<p><b>Golpes:</b> ${b.golpes.join(", ")}</p>`:""}</div></li>`}).join("")}
[lugar,posto].forEach(e=>e.onchange=bestiario);busca.oninput=bestiario;bestiario();

// Guia e novidades
$(".teclas").innerHTML=TECLAS.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join("");
$("#aviso-download").textContent=LINK_DOWNLOAD?"Baixe o jogo no botão lá em cima (Windows, arquivo compactado) e siga os passos.":"O download ainda não está aberto para todos. Se alguém já passou o jogo para você, é só seguir os passos.";
if(LINK_DOWNLOAD){const b=$(".baixar");b.href=LINK_DOWNLOAD;b.textContent="Baixar o jogo"}
const dia=new Intl.DateTimeFormat("pt-BR",{day:"numeric",month:"long",timeZone:"UTC"});
$(".diario").innerHTML=DIARIO.map(([d,t,f,l])=>`<article><time datetime="${d}">${dia.format(new Date(d))}</time><div><h2>${t}</h2><ul>${l.map(x=>`<li>${x}</li>`).join("")}</ul></div><img src="img/${f}.jpg?v=8" alt="" loading="lazy"></article>`).join("");

// Caminhos: #classes e #mundo ficam na página inicial; os outros são telas próprias.
const menu=$("#menu"),abre=$(".abre-menu");
function fechaMenu(){menu.classList.remove("aberto");abre.setAttribute("aria-expanded",false)}
abre.onclick=()=>abre.setAttribute("aria-expanded",menu.classList.toggle("aberto"));
function rota(){const [nome,extra]=decodeURIComponent(location.hash.slice(1)||"inicio").split("/"),alvo=document.getElementById(nome)||$("#inicio"),tela=alvo.closest(".tela")||$("#inicio");
  $$(".tela").forEach(t=>t.hidden=t!==tela);fechaMenu();
  $$("a",menu).forEach(a=>a.hash==="#"+nome?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  if(typeof Arena!=="undefined")Arena.abrir(nome,extra);
  if(nome==="bestiario"){lugar.value=extra||"";bestiario()}
  if(alvo===tela)scrollTo({top:0,behavior:"instant"});else alvo.scrollIntoView()}
addEventListener("hashchange",rota);if(location.hash)rota();
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash){e.preventDefault();rota()}});

// Vídeos
const fundo=$(".capa video"),pausa=$(".pausa"),caixa=$("#abertura"),filme=$("video",caixa);
const parar=p=>{p?fundo.pause():fundo.play().catch(()=>{});pausa.setAttribute("aria-pressed",p);pausa.textContent=p?"Mover fundo":"Pausar fundo"};
pausa.onclick=()=>parar(!fundo.paused);if(matchMedia("(prefers-reduced-motion:reduce)").matches)parar(true);
$("#ver-abertura").onclick=()=>{caixa.showModal();filme.play().catch(()=>{})};
$(".fechar").onclick=()=>caixa.close();caixa.onclose=()=>filme.pause();caixa.onclick=e=>{if(e.target===caixa)caixa.close()};
