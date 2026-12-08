/* ================= REGISTRO E INVENTÁRIO ================= */
const GF_=['4º Grau','3º Grau','2º Grau','1º Grau','Grau Especial'];
const FERR={Arma:{b:['+1','+2','+3','+4','+5'],enc:[0,1,2,4,4],lbl:'Bônus de arma'},Escudo:{b:['RD 1','RD 2','RD 3','RD 4','RD 5'],enc:[0,1,2,3,3],lbl:'RD física'},Uniforme:{b:['','','','',''],enc:[1,2,3,4,4],lbl:''}};
let invQ='',itQ='';
function ferrCard(x,i){const P='ferr.'+i,t=FERR[x.tipo]||FERR.Arma,g=Math.max(0,GF_.indexOf(x.grau));const encs=DATA.enc[x.tipo]||[];const lim=t.enc[g];
  const sel_=(x.enc||[]);
  return `<details class="hab k-tal rpc" ${openF===x.id?'open':''} data-fid="${esc(x.id)}"><summary><span class="seal" aria-hidden="true">${esc((x.tipo||'A')[0])}</span><span class="ht"><b>${esc(x.n||'Ferramenta sem nome')}</b><span class="hsub">${esc(x.tipo)} · ${esc(x.grau)}${x.base?' · '+esc(x.base):''}</span></span>
    <span class="hend"><span data-stop><button class="del" data-act="rmFerr" data-i="${i}" aria-label="Excluir ferramenta">×</button></span><span class="chev" aria-hidden="true"></span></span>
    <span class="chips">${t.b[g]?`<span class="chip">${esc(t.lbl)} ${esc(t.b[g])}</span>`:''}<span class="chip plain">encantamentos ${sel_.length} / ${lim}</span>${g===4?'<span class="chip plain">habilidade única</span>':''}<span class="chip plain">cargas ${C.tb}</span></span></summary>
    <div class="body rpf" style="white-space:normal">
      <div class="row"><label style="flex:2 1 180px">Nome${inp(P+'.n','text','data-rn')}</label><label>Tipo${sel(P+'.tipo',Object.keys(FERR),'data-r')}</label><label>Grau${sel(P+'.grau',GF_,'data-r')}</label>
        <label style="flex:1 1 180px">Equipamento base${inp(P+'.base','text','placeholder="ex.: Katana"')}</label></div>
      <h4 class="rph">Encantamentos <small class="note">${sel_.length} / ${lim} (p. 156-160)</small></h4>
      ${sel_.map((e,j)=>{const d=encs.find(z=>z.n===e);return `<div class="vrow"><b style="flex:1 1 200px">${esc(e)}</b><button class="del" data-act="rmEnc" data-i="${i}" data-j="${j}" aria-label="Remover encantamento">×</button>${d?`<p class="note" style="flex:1 1 100%;margin:0">${esc(d.d)}</p>`:''}</div>`}).join('')}
      ${sel_.length<lim?`<div class="row"><label style="flex:1 1 260px">Adicionar encantamento<select data-act-sel="addEnc" data-i="${i}"><option value="">Escolha…</option>${encs.filter(z=>!sel_.includes(z.n)).map(z=>`<option>${esc(z.n)}</option>`).join('')}</select></label></div>`:''}
      ${sel_.length>lim?'<p class="warn">Mais encantamentos do que o grau permite.</p>':''}
      ${g===4?`<label style="margin-top:6px">Habilidade única${ta(P+'.unica','Criada com o Narrador (p. 160)')}</label>`:''}
      <div class="row" style="margin-top:6px"><label style="flex:0 1 130px">Cargas usadas${inp(P+'.cargas','number','min="0"')}</label><p class="note">Cargas = seu bônus de treinamento (${C.tb}), divididas entre os encantamentos que usam cargas. Voltam no descanso longo.</p></div>
    </div></details>`}
function vReg(){
  const f=(k,l,ph='')=>`<label style="margin-top:6px">${l}${ta('reg.'+k,ph)}</label>`;
  const q=invQ.trim().toLowerCase(),iq=itQ.trim().toLowerCase();
  const armas=DATA.armas.filter(a=>!q||(a.n+' '+a.grupo+' '+a.props+' '+a.cat).toLowerCase().includes(q));
  const itens=DATA.itens.filter(a=>!iq||(a.n+' '+a.t+' '+a.d).toLowerCase().includes(iq));
  return `<div class="grid">
  <section class="p c4"><h2>Registro</h2>
    <label>Idade${inp('reg.idade')}</label><label style="margin-top:6px">Gênero${inp('reg.genero')}</label><label style="margin-top:6px">Altura e peso${inp('reg.altura')}</label>
    <label style="margin-top:6px">Tendência${inp('reg.tendencia')}</label>${f('aparencia','Aparência')}</section>
  <section class="p c8"><h2>Aspectos pessoais</h2>
    ${f('tracos','Traços de personalidade')}${f('ideais','Ideais')}${f('ligacoes','Ligações')}${f('complicacoes','Complicações')}</section>
  <section class="p c12"><h2>Inventário <small>espaços ${cv('espOc','')} / ${cv('carga',C.carga)}</small></h2>
    <div class="scroll"><table><thead><tr><th>Item</th><th class="n">Quant.</th><th class="n">Espaços</th><th>Custo</th><th></th></tr></thead><tbody>
    ${S.inv.map((it,i)=>`<tr><td>${inp('inv.'+i+'.nome','text','style="min-width:180px" aria-label="Item"')}</td><td class="n">${inp('inv.'+i+'.qtd','number','aria-label="Quantidade"')}</td><td class="n">${inp('inv.'+i+'.peso','number','step="0.5" aria-label="Espaços"')}</td><td>${inp('inv.'+i+'.preco','text','style="min-width:80px" aria-label="Custo"')}</td><td><button class="del" data-act="rmI" data-i="${i}" aria-label="Remover item">×</button></td></tr>`).join('')}
    </tbody></table></div><button class="sm ghost" data-act="addI" style="margin-top:6px">+ Item</button>
    <p class="warn" data-show="sobre">Sobrecarregado: −5 Defesa e −4,5 m.</p>
    <p class="note">Limite = 8 + 2 × mod. de Força; o dobro é o máximo possível (p. 129).</p></section>
  <section class="p c12"><h2>Ferramentas amaldiçoadas <small>p. 153-160</small></h2>
    <div class="hlist">${S.ferr.map(ferrCard).join('')||'<p class="note">Nenhuma ferramenta amaldiçoada.</p>'}</div>
    <button class="sm ghost" data-act="addFerr" style="margin-top:8px">+ Ferramenta amaldiçoada</button></section>
  <section class="p c6"><h2>Armas do livro <small>p. 132-134 · ${DATA.armas.length}</small></h2>
    <input id="aq" value="${esc(invQ)}" placeholder="buscar: katana, arremessável, perfurante…" aria-label="Buscar arma">
    <div class="scroll" style="max-height:420px;margin-top:8px"><table class="gt"><thead><tr><th>Arma</th><th>Dano</th><th>Crít.</th><th>Esp.</th><th></th></tr></thead><tbody>
    ${armas.map(a=>{const k=DATA.armas.indexOf(a);return `<tr><td class="g0" title="${esc(a.props)}">${esc(a.n)}<br><small class="note">${esc(a.cat)} · ${esc(a.props)}</small></td><td>${esc(a.dano)}</td><td>${esc(a.crit)}</td><td>${esc(a.esp)}</td><td><button class="sm ghost" data-act="pegaArma" data-k="${k}">Pegar</button></td></tr>`}).join('')}
    </tbody></table></div><p class="note">Pegar põe a arma no inventário e na tabela de ataques da Ficha.</p></section>
  <section class="p c6"><h2>Itens especiais <small>p. 146-149 · ${DATA.itens.length}</small></h2>
    <input id="iq" value="${esc(itQ)}" placeholder="buscar: antídoto, talismã…" aria-label="Buscar item">
    <div class="list" style="max-height:420px;overflow:auto;margin-top:8px">${itens.map(a=>{const k=DATA.itens.indexOf(a);return `<details class="card"><summary><b>${esc(a.n)}</b><span class="tag">${esc(a.t)}</span><span class="tag">custo ${a.custo}</span><button class="sm ghost" data-act="pegaItem" data-k="${k}">Pegar</button></summary><div class="body">${esc(a.d)}</div></details>`}).join('')}</div></section>
  ${treinoHtml()}
  <section class="p c12"><h2>História</h2>${ta('reg.historia')}</section></div>`;
}
const MKEY='fm-escudo-v1';
const ESC=(()=>{try{return Object.assign({rodada:1,lista:[],camp:'',nd:5,neg:0,negP:0,cdom:{a:0,b:0}},JSON.parse(localStorage.getItem(MKEY)||'{}'))}catch(e){return{rodada:1,lista:[],camp:''}}})();
const escSave=()=>{try{localStorage.setItem(MKEY,JSON.stringify(ESC))}catch(e){}};
let CAMPS=null,CAMP_FICHAS=[],campT=null,campMsg='';const CINFO={};
const isUuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||'').trim());
const linkDe=id=>location.origin+location.pathname+'?campanha='+id;
function calcOf(f){const keep=S;try{S=migrate(f);return {s:S,c:calc(S)}}catch(e){return null}finally{S=keep}}
async function campInfo(id){if(CINFO[id])return CINFO[id];const {data,error}=await SB.rpc('campanha_info',{cid:id});if(error||!data||!data[0])return null;return CINFO[id]=data[0]}
async function loadCamps(){if(!SB||!RB)return;const {data,error}=await SB.from('campanhas').select('id,nome').order('criada_em');
  if(error){campMsg='Não consegui ler suas campanhas. Rode o supabase.sql novo no Supabase.';CAMPS=[];return}
  CAMPS=data||[];if(!CAMPS.find(c=>c.id===ESC.camp)){ESC.camp=CAMPS[0]?CAMPS[0].id:'';escSave()}
  for(const f of fichas())if(f.campId&&!CINFO[f.campId])await campInfo(f.campId)}
async function loadCampFichas(){if(!SB||!RB||!ESC.camp)return;
  const {data,error}=await SB.from('fichas').select('id,dados,updated').eq('campanha_id',ESC.camp).eq('apagada',false);
  if(error){campMsg='Erro ao ler as fichas da campanha.';return}
  CAMP_FICHAS=(data||[]).map(r=>({...r.dados,id:r.id,updated:+r.updated}));campMsg='Atualizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const g=$('#campGrid');if(g){g.innerHTML=campGrid();const m=$('#campMsg');if(m)m.textContent=campMsg}}
function bar(a,b,cls){const p=b?Math.max(0,Math.min(100,a/b*100)):0;return `<div class="bar ${cls||''}"><i style="width:${p}%"></i></div>`}
function campGrid(){
  if(!CAMP_FICHAS.length)return '<p class="note">Nenhum jogador entrou ainda. Mande o link de convite acima.</p>';
  return CAMP_FICHAS.map(f=>{const r=calcOf(f);if(!r)return '';const {s,c}=r;
    return `<article class="pj"><div class="pjh"><b>${esc(s.nome||'Sem nome')}</b><span class="note">${esc(s.jogador||'')}</span></div>
    <p class="note">${esc(s.classes.map(x=>x.esp+' '+x.nivel).join(' / '))} · ${esc(s.origem)} · ${esc(c.grau)}</p>
    <div class="pjv"><span>PV</span><b>${c.pvAtual} / ${c.pvMax}</b></div>${bar(c.pvAtual,c.pvMax)}
    <div class="pjv"><span>${c.restr?'Estamina':'PE'}</span><b>${c.peAtual} / ${c.peMax}</b></div>${bar(c.peAtual,c.peMax,'pe')}
    <div class="pjs"><span>Def <b>${c.def}</b></span><span>Atenção <b>${c.aten}</b></span><span>Inic. <b>${sg(c.ini)}</b></span><span>Desl. <b>${esc(String(c.desl))} m</b></span></div>
    <div class="pjs"><span>Fort <b>${sg(c.tr.Fortitude)}</b></span><span>Refl <b>${sg(c.tr.Reflexos)}</b></span><span>Vont <b>${sg(c.tr.Vontade)}</b></span><span>Ast <b>${sg(c.tr['Astúcia'])}</b></span><span>Integr. <b>${sg(c.tr.Integridade)}</b></span></div>
    ${c.almaPen?`<p class="warn">Alma ${esc(c.almaEst)}: ${c.alma}/${c.almaMax}</p>`:''}${(s.conds||[]).length?`<p class="note">${esc(s.conds.join(', '))}</p>`:''}
    ${(+s.exaustao||0)?`<p class="warn">Exaustão ${s.exaustao}</p>`:''}${(s.morte&&(s.morte.f||s.morte.s))?`<p class="warn">Portas da Morte: ${s.morte.s||0} sucesso(s), ${s.morte.f||0} falha(s)</p>`:''}
    <button class="sm ghost" data-act="escAddPj" data-n="${esc(s.nome||'Jogador')}" data-v="${c.ini}">+ Iniciativa</button></article>`}).join('');
}

const ndBonus=nd=>nd<=4?2:nd<=8?3:nd<=12?4:nd<=16?5:6;
function calcs(){const d=Math.max(0,+ESC.neg||0),p=Math.max(0,+ESC.negP||0),nd=+ESC.nd||1;
  return `<div class="calc"><h3 class="cg">Inimigo por ND <small class="note">Grimório p. 7</small></h3><div class="row"><label style="flex:0 1 120px">ND<input type="number" data-esc="nd" data-rc value="${esc(ESC.nd??5)}"></label><p>Bônus de treinamento <b>+${ndBonus(nd)}</b></p></div></div>
  <div class="calc"><h3 class="cg">Desafiando a Morte <small class="note">Grimório p. 19</small></h3><div class="row"><label style="flex:0 1 160px">Vida negativa<input type="number" data-esc="neg" data-rc value="${esc(ESC.neg??0)}"></label><p>TR de Fortitude <b>CD ${25+Math.floor(d/50)}</b></p></div></div>
  <div class="calc"><h3 class="cg">Estabilizar nas Portas da Morte <small class="note">LR p. 313</small></h3><div class="row"><label style="flex:0 1 160px">Vida negativa<input type="number" data-esc="negP" data-rc value="${esc(ESC.negP??0)}"></label><p>Medicina <b>CD ${15+Math.floor(p/5)}</b></p></div></div>
  <div class="calc"><h3 class="cg">Confronto de Domínios <small class="note">LR p. 185</small></h3>
    <div class="row"><label style="flex:0 1 120px">DOM de A<input type="number" data-esc="cdom.a" data-rc value="${esc((ESC.cdom||{}).a??0)}"></label><label style="flex:0 1 120px">DOM de B<input type="number" data-esc="cdom.b" data-rc value="${esc((ESC.cdom||{}).b??0)}"></label></div>
    <p class="note">${(()=>{const a=+(ESC.cdom||{}).a||0,b=+(ESC.cdom||{}).b||0;if(a===b)return 'DOM igual: os dois rolam 1d10 + metade do nível + DOM + bônus. Vence quem passar o outro por 5 ou mais; senão, Confronto Estendido (sem acerto garantido nem efeitos).';return `${a>b?'A':'B'} vence na hora, a menos que a diferença seja 1 e o outro tenha +5 ou mais no teste: aí rolam normalmente.`})()}</p></div>`}
function vCamp(){
  if(!supaOn())return `<div class="grid"><section class="p c12"><h2>Campanhas</h2><p class="note">As campanhas e o escudo do mestre funcionam no site com login Google. Esta versão salva só a sua ficha.</p></section></div>`;
  if(!RB)return `<div class="grid"><section class="p c12"><h2>Campanhas</h2><p>Entre com o Google para criar uma campanha ou entrar numa.</p><button class="pri" id="bIn">Entrar com Google</button></section></div>`;
  const ms=CAMPS||[];const cur=ms.find(m=>m.id===ESC.camp);
  const joga=fichas().filter(f=>f.campId);
  const top=`<section class="p c12"><h2>Campanhas <small>quem cria é o mestre</small></h2>
    <div class="row" style="align-items:end">
      ${ms.length?`<label style="flex:1 1 220px">Campanha que eu mestro<select id="campSel">${ms.map(m=>`<option value="${esc(m.id)}" ${m.id===ESC.camp?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></label>`:''}
      <label style="flex:1 1 200px">Nova campanha<input id="campNome" placeholder="ex.: Colégio de Tóquio"></label><button class="sm" data-act="campNova">Criar campanha</button></div>
    ${cur?`<div class="code"><span>Link de convite</span><code id="campLink">${esc(linkDe(cur.id))}</code><button class="sm ghost" data-act="campCopy">Copiar link</button></div>
      <p class="note">Quem abrir o link entra com o Google e escolhe qual ficha vai para a campanha. Só você, o mestre, vê o escudo abaixo.</p>`:''}
    ${joga.length?`<h3 style="font-size:15px;margin-top:14px">Campanhas em que eu jogo</h3><ul class="joga">${joga.map(f=>`<li><b>${esc(f.nome||'Sem nome')}</b> está em <b>${esc((CINFO[f.campId]||{}).nome||'campanha')}</b> <button class="sm ghost" data-act="campSair" data-id="${esc(f.id)}">Tirar da campanha</button></li>`).join('')}</ul>`:''}
    ${campMsg&&!cur?`<p class="note">${esc(campMsg)}</p>`:''}</section>`;
  if(!cur)return `<div class="grid">${top}</div>`;
  const L=ESC.lista.slice().sort((a,b)=>(+b.v||0)-(+a.v||0));
  return `<div class="grid escudo">${top}
  <section class="p c12 shield"><h2>Escudo do mestre: ${esc(cur.nome)} <small>vida, PE e defesa ao vivo</small></h2>
    <p class="note"><span id="campMsg">${esc(campMsg)}</span> · atualiza sozinho a cada 10 segundos <button class="sm ghost" data-act="campRef">Atualizar agora</button></p>
    <div id="campGrid" class="pjgrid">${campGrid()}</div></section>
  <section class="p c7"><h2>Combate</h2>
    <div class="row" style="align-items:end"><label style="flex:0 1 110px">Rodada<input type="number" data-esc="rodada" value="${ESC.rodada}"></label>
      <button class="sm" data-act="escProx">Próxima rodada</button><button class="sm ghost" data-act="escReset">Novo combate</button></div>
    <div class="scroll"><table class="ini"><tr><th>Inic.</th><th>Nome</th><th>PV</th><th>Notas</th><th></th></tr>
    ${L.map(x=>{const i=ESC.lista.indexOf(x);return `<tr><td><input type="number" data-esc="lista.${i}.v" value="${esc(x.v)}" aria-label="Iniciativa"></td><td><input data-esc="lista.${i}.n" value="${esc(x.n)}" aria-label="Nome"></td><td><input data-esc="lista.${i}.pv" value="${esc(x.pv||'')}" placeholder="${x.pj?'na ficha':'—'}" aria-label="Vida" style="width:80px"></td><td><input data-esc="lista.${i}.o" value="${esc(x.o||'')}" placeholder="condições, Defesa…" aria-label="Notas"></td><td><button class="del" data-act="escDel" data-i="${i}" aria-label="Remover">×</button></td></tr>`}).join('')}</table></div>
    <button class="sm ghost" data-act="escAdd" style="margin-top:8px">+ Inimigo</button>
    <p class="note" style="margin-top:6px">Inimigos aqui são rascunhos do combate, sem ficha completa. Para montar fichas de inimigo, use o Grimório.</p></section>
  <section class="p c5"><h2>Calculadoras</h2>${calcs()}</section>
  <section class="p c12"><h2>Regras rápidas</h2><input id="rgQ" placeholder="buscar: sangramento, caído, alma, descanso…" style="margin-bottom:10px" aria-label="Buscar regra">
    <div id="rgList" class="hlist">${regrasHtml('')}</div></section></div>`;
}

function regrasHtml(q){q=q.trim().toLowerCase();const hit=t=>!q||t.toLowerCase().includes(q);
  const conds=CONDS.map(([g,L])=>{const ls=L.filter(c=>hit(c.join(' '))||hit(g));if(!ls.length)return '';
    return `<h3 class="cg">${esc(g)}</h3><dl class="conds">${ls.map(c=>`<dt>${esc(c[0])} <span class="chip plain">${esc(c[1])}</span></dt><dd>${esc(c[2])}</dd>`).join('')}</dl>`}).join('');
  const regs=REGRAS.filter(r=>hit(r.t+' '+r.h.replace(/<[^>]+>/g,' ')));
  return `${conds?`<details class="hab k-ori" ${q?'open':''}><summary><span class="seal" aria-hidden="true">C</span><span class="ht"><b>Condições</b><span class="hsub">Efeitos das condições. Iguais não acumulam: vale a mais severa.</span></span><span class="hend"><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip">F&M p. 317</span></span></summary><div class="body" style="white-space:normal">${conds}</div></details>`:''}
  ${regs.map(r=>`<details class="hab k-gen" ${q?'open':''}><summary><span class="seal" aria-hidden="true">${esc(r.t[0])}</span><span class="ht"><b>${esc(r.t)}</b></span><span class="hend"><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip">${esc(r.f)}</span></span></summary><div class="body" style="white-space:normal">${r.h}</div></details>`).join('')}`||'<p class="note">Nada encontrado.</p>'}
function campTimer(on){clearInterval(campT);campT=null;if(on&&SB&&RB){campT=setInterval(()=>{if(route()==='campanhas'&&!document.hidden&&ESC.camp)loadCampFichas()},10000)}}
let campBusy=false;
async function enterCamp(){if(!(SB&&RB)||campBusy)return;campBusy=true;try{if(CAMPS===null){await loadCamps();if(route()==='campanhas')render()}await loadCampFichas()}finally{campBusy=false}campTimer(true)}
/* convite por link */
async function handleInvite(){
  const id=localStorage.getItem('fm-convite');if(!id||!SB||!RB)return;
  const info=await campInfo(id);
  if(!info){localStorage.removeItem('fm-convite');status('convite inválido ou campanha apagada');return}
  if(info.sou_mestre){localStorage.removeItem('fm-convite');ESC.camp=id;escSave();location.hash='#campanhas';return}
  const fs=fichas();
  $('#dlgConv').innerHTML=`<h2>Convite para a campanha</h2><p>Você foi chamado para <b>${esc(info.nome)}</b>. Qual ficha entra nela?</p>
    <label>Ficha<select id="convFicha">${fs.map(f=>`<option value="${esc(f.id)}" ${f.id===S.id?'selected':''}>${esc(f.nome||'Sem nome')}</option>`).join('')}<option value="__nova">Criar uma ficha nova</option></select></label>
    <p class="note">O mestre vai ver a vida, os PE e os números de combate dessa ficha. Ele não consegue editar nada.</p>
    <div class="row" style="margin-top:12px"><button class="pri" id="bConvOk">Entrar na campanha</button><button class="ghost" id="bConvNo">Agora não</button></div>`;
  $('#dlgConv').showModal();
  $('#bConvNo').onclick=()=>{localStorage.removeItem('fm-convite');$('#dlgConv').close()};
  $('#bConvOk').onclick=async()=>{const v=$('#convFicha').value;
    if(v==='__nova'){await saveNow();S=blank()}else if(v!==S.id){await saveNow();const f=loadLocal().fichas[v];if(f)S=migrate(f)}
    S.campId=id;if(!S.campanha)S.campanha=info.nome;S.updated=Date.now();await saveNow();
    localStorage.removeItem('fm-convite');$('#dlgConv').close();render();refreshChars();status('ficha entrou em '+info.nome+' ✓')};
}
(()=>{const p=new URLSearchParams(location.search);const c=p.get('campanha');if(c&&isUuid(c)){localStorage.setItem('fm-convite',c);p.delete('campanha');const q=p.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash)}})();


const REGRAS=[
{t:'Integridade da Alma',f:'LR p. 311-312',h:`<p>A Integridade vale o máximo de PV. Dano na alma ignora defesas e PV temporário, reduz a vida máxima e a atual, e pede TR de Integridade (sucesso: metade; crítico: anula). Descanso longo devolve metade da vida máxima perdida.</p>
<table><tr><th>Estado</th><th>Abaixo de</th><th>Efeito</th></tr><tr><td>Danificado</td><td>75%</td><td>−3 em testes e rolagens; habilidades +2 PE</td></tr><tr><td>Instável</td><td>50%</td><td>−6; +3 PE; Exposto</td></tr><tr><td>Crítico</td><td>25%</td><td>−8 e desvantagem; +5 PE; Exposto e Fragilizado</td></tr><tr><td>0</td><td>—</td><td>Morto</td></tr></table>`},
{t:'Descansos',f:'LR p. 335',h:`<ul><li><b>Curto</b> (2 a 4 h): gasta dados de vida para curar (cada dado + mod. de CON), recupera metade do PE máximo e as habilidades de descanso curto.</li>
<li><b>Longo</b> (8 h): recupera toda a vida, todos os dados de vida e todo o PE, e as habilidades de descanso longo. Tira 1 de exaustão.</li></ul>`},
{t:'Confronto de Domínios',f:'LR p. 185',h:`<ul><li>Reação quando alguém expande: você expande também e perde a Ação Comum do próximo turno.</li>
<li>DOM igual: 1d10 + metade do nível + DOM + bônus. Quem passar o outro por 5 ou mais vence; senão vira Confronto Estendido (sem acerto garantido nem efeitos).</li>
<li>DOM maior vence na hora, salvo diferença de 1 com bônus 5 ou mais maior do outro lado.</li>
<li>No Estendido, dano no usuário também vai para o domínio dele; deixar o usuário inconsciente derruba o domínio.</li></ul>`},
{t:'Desafiando a Morte (inimigos)',f:'Grimório p. 19',h:`<p>É o último recurso de uma criatura inimiga para continuar viva.</p>
<ul><li>Ao entrar, a criatura <b>perde metade das ações</b>, arredondando para cima.</li>
<li>Todo turno faz TR de Fortitude contra <b>CD 25 + 1 para cada 50 de vida negativa</b>. Se falhar, fica suscetível a finalização: alguém gasta uma <b>ação completa</b> para finalizá-la.</li>
<li>Toda cura que ela recebe cai pela metade.</li></ul>`},
{t:'Patamar e ND dos inimigos',f:'Grimório p. 7',h:`<table><tr><th>ND</th><th>Bônus de treinamento</th></tr><tr><td>1 a 4</td><td>+2</td></tr><tr><td>5 a 8</td><td>+3</td></tr><tr><td>9 a 12</td><td>+4</td></tr><tr><td>13 a 16</td><td>+5</td></tr><tr><td>17+</td><td>+6</td></tr></table>
<table><tr><th>Patamar</th><th>Dificuldade</th><th>Jogadores</th></tr><tr><td>Lacaio</td><td>Muito fácil</td><td>1</td></tr><tr><td>Capanga</td><td>Fácil</td><td>1</td></tr><tr><td>Comum</td><td>Média</td><td>2</td></tr><tr><td>Desafio</td><td>Difícil</td><td>4</td></tr><tr><td>Calamidade</td><td>Experiente</td><td>6</td></tr></table>
<p>Menos jogadores que o recomendado: a dificuldade sobe um passo. Mais jogadores: desce um passo.</p>`},
{t:'Combate entre jogadores (condição Ferido)',f:'Guia do Narrador p. 14',h:`<p>Regra opcional para duelos entre personagens:</p><ul><li>Dano, cura, vida temporária e RD dos personagens caem pela metade.</li><li>Por turno, cada um gasta no máximo PE igual ao próprio nível em habilidades de especialização.</li><li>Ao chegar a 0 de vida, em vez das Portas da Morte, recebe <b>Ferido</b>. Na 3ª vez na mesma cena, fica Inconsciente e pode ser finalizado.</li><li><b>Ferido:</b> para sair, precisa de cura até sair da vida negativa e ganha 1 nível de exaustão. Se, ferido, tomar dano que passe do máximo de vida em negativo, morre.</li></ul>`},
{t:'Ferimentos Complexos (tabela d10)',f:'F&M p. 313',h:`<p>Recebe um Ferimento Complexo quem toma, num único ataque, <b>metade da vida máxima ou mais (mínimo 50)</b>. Role ou escolha:</p>
<table><tr><th>d10</th><th>Ferimento</th><th>Efeito</th></tr>
<tr><td>1-2</td><td>Perde um olho</td><td>Desvantagem em Percepção e ataques à distância.</td></tr>
<tr><td>3</td><td>Perde ambos os olhos</td><td>Cego permanentemente até regenerar.</td></tr>
<tr><td>4-5</td><td>Perde uma perna</td><td>Metade do movimento, desvantagem em Acrobacia.</td></tr>
<tr><td>6</td><td>Perde ambas as pernas</td><td>Só rasteja.</td></tr>
<tr><td>7</td><td>Ferida interna</td><td>Antes de cada ação em combate, TR de Fortitude CD 20 + nível; falha perde a ação e as reações até o próximo turno. Mestre em Medicina trata (ação comum) e a CD cai para 10.</td></tr>
<tr><td>8-9</td><td>Perde um braço</td><td>Não segura nada com duas mãos, um objeto por vez, desvantagem em Atletismo.</td></tr>
<tr><td>10</td><td>Perde ambos os braços</td><td>Não segura objetos, DES −4.</td></tr></table>
<p>Sem tratamento, após 1 dia (ou ao cicatrizar) o ferimento fica permanente.</p>`},
{t:'Portas da Morte',f:'F&M p. 313',h:`<ul><li>Com 0 de vida, no começo de cada turno role d20: <b>1</b> = duas falhas; <b>2-9</b> = falha; <b>10-19</b> = sucesso; <b>20</b> = dois sucessos.</li>
<li>3 sucessos: estabiliza com 1 de vida. 3 falhas: morre. Falhas duram até um descanso longo.</li>
<li>Tomar dano nas Portas da Morte = 1 falha.</li>
<li>Estabilizar: Medicina (ação comum, até 1,5 m), CD 15 +1 a cada 5 de vida negativa; ou curar até voltar a 0.</li>
<li>Dano que deixa a vida negativa além do máximo de vida mata na hora.</li>
<li>Exaustão 4+: entra nas Portas da Morte já com duas falhas.</li></ul>`},
{t:'Exaustão',f:'F&M p. 324',h:`<p>Cada nível: −1,5 m de deslocamento. Efeitos cumulativos:</p>
<table><tr><th>Nível</th><th>Efeito</th></tr>
<tr><td>1</td><td>−1 em todas as rolagens, Defesa e CD (mais −1 por nível).</td></tr>
<tr><td>2</td><td>Desprevenido.</td></tr>
<tr><td>3</td><td>−20 de vida máxima ou −1/4, o que for maior; Exposto. Se zerar a vida, desmaia.</td></tr>
<tr><td>4</td><td>Condenado e Desorientado; Portas da Morte com duas falhas.</td></tr>
<tr><td>5</td><td>Como o 3, mas −50 ou metade da vida máxima; Enjoado.</td></tr>
<tr><td>6</td><td>Morre.</td></tr></table>
<p>Ganha 1 nível ao: ficar 8 h sem descanso longo, passar um dia sem comer, ou fazer mais combates no dia que o bônus de treinamento. Recupera 1 por descanso longo.</p>`},
{t:'Sangramento',f:'F&M p. 210 e 317',h:`<p>Perde vida no início do turno e faz TR de Fortitude no fim; sucesso encerra. Extremo só sai com sucesso crítico.</p>
<table><tr><th>Nível</th><th>Perda de vida</th></tr><tr><td>Fraco</td><td>2d6</td></tr><tr><td>Médio</td><td>3d8</td></tr><tr><td>Forte</td><td>4d10</td></tr><tr><td>Extremo</td><td>6d10</td></tr></table>`},
{t:'Concentração',f:'F&M p. 320',h:`<p>TR de Fortitude para manter a concentração:</p><ul><li>Tomou dano: CD 10 ou metade do dano (o maior).</li><li>Movido contra a vontade: CD 5 + distância.</li><li>Empurrado ou agarrado: CD 10 + Atletismo de quem fez.</li><li>Provocado: CD 10 + perícia usada.</li></ul>`}
];
const CONDS=[
['Físicas',[['Condenado','Média','Custo em PE de todas as habilidades +1.'],['Engasgando','Média','Fica mudo e precisa segurar o ar.'],['Enjoado','Média','Não pode converter ações na Hierarquia de Ações.'],['Envenenado','Média','−2 em ataques, TRs e perícias enquanto durar.'],['Sangramento','Variável','Perde vida no início do turno; TR de Fortitude no fim para encerrar.'],['Sofrendo','Leve','−5 em concentração e Prestidigitação para rituais; −3 m de movimento.']]],
['Incapacitação',[['Atordoado','Extrema','Desprevenido; sem ações nem reações.'],['Inconsciente','Extrema','Sem ações/reações, caído, larga tudo, não fala. Falha em Reflexos; todo ataque acerta e é crítico. Acorda com dano ou com uma ação comum de alguém (fora das Portas da Morte).'],['Paralisado','Extrema','Só ações mentais. −10 de Defesa, falha em Reflexos; ataques corpo a corpo que acertam são críticos.'],['Indefeso','Especial','Imóvel e Atordoado. Com uma ação completa ao alcance de toque, dá para matar ou causar Ferimento Complexo.']]],
['Mentais',[['Abalado','Fraca','−1 em ataques e perícias.'],['Amedrontado','Média','−3 em ataques e perícias (substitui Abalado).'],['Aterrorizado','Forte','Não pode se aproximar voluntariamente da fonte.'],['Confuso','Média','Age aleatoriamente: −4 em Fortitude e Atletismo para ficar de pé; a cada 1,5 m rola 1d4 para a direção e anda 3 m.'],['Enfeitiçado','Média','−2 em todos os testes contra quem enfeitiçou.']]],
['Movimento',[['Agarrado','Média','Desprevenido e Imóvel. Ataque à distância contra os envolvidos tem 50% de acertar o alvo errado.'],['Caído','Fraca','−3 em ataques corpo a corpo; rasteja 4,5 m ou usa movimento para levantar. −3 de Defesa contra corpo a corpo, +3 contra distância.'],['Enredado','Média','Deslocamento pela metade; −2 em Defesa e ataques.'],['Imóvel','Forte','Não anda, esgueira, levanta nem pula; não recebe deslocamento de nenhuma fonte.'],['Lento','Média','Todo movimento pela metade.']]],
['Sensoriais',[['Cego','Forte','Surpreso e Lento; falha em testes de visão, −5 em Percepção; alvos têm camuflagem total (50%).'],['Desorientado','Fraca','Sem reações contra a próxima ação ofensiva ou ataques de oportunidade; encerra depois disso.'],['Desprevenido','Fraca','−3 na Defesa e em TR de Reflexos.'],['Invisível','Especial','Não pode ser visto; +10 em Furtividade; pode Esconder como ação livre; vantagem na Iniciativa.'],['Surdo','Média','Falha em testes de audição; −5 na Iniciativa (inclusive a atual).'],['Surpreso','Especial','Desprevenido e sem reações contra quem o surpreendeu.']]],
['Vulnerabilidade',[['Exposto','Forte','Ataques contra ele +4 e, ao acertar, + dano igual ao nível do atacante em cada rolagem de dano.'],['Fragilizado','Forte','RD vira 0 e resistências são anuladas (imunidades não).']]],
];
