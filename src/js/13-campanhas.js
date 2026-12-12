/* ================= CAMPANHAS E ESCUDO DO NARRADOR ================= */
const MKEY = 'op-escudo-v1';
const ESC = (() => { try { return Object.assign({rodada: 1, lista: [], camp: '', grupo: [1, 1, 1, 1], inim: [{nd: '1', n: 1}], neg: 0}, JSON.parse(localStorage.getItem(MKEY) || '{}')); } catch (e) { return {rodada: 1, lista: [], camp: '', grupo: [1, 1, 1, 1], inim: [{nd: '1', n: 1}], neg: 0}; } })();
const escSave = () => { try { localStorage.setItem(MKEY, JSON.stringify(ESC)); } catch (e) {} };
let CAMPS = null, CAMP_FICHAS = [], campT = null, campMsg = ''; const CINFO = {};
const linkDe = id => location.origin + location.pathname + '?campanha=' + id;
async function campInfo(id) { if (CINFO[id]) return CINFO[id]; const {data, error} = await SB.rpc('campanha_info', {cid: id}); if (error || !data || !data[0]) return null; return CINFO[id] = data[0]; }
async function loadCamps() {
  if (!SB || !RB) return;
  const {data, error} = await SB.from('campanhas').select('id,nome').order('criada_em');
  if (error) { campMsg = faltaTabela(String(error.message || error.code)) ? 'O banco não tem a tabela de campanhas: rode o arquivo supabase.sql no SQL Editor do Supabase.' : 'Não consegui ler suas campanhas: ' + error.message; CAMPS = []; return; }
  CAMPS = data || []; if (!CAMPS.find(c => c.id === ESC.camp)) { ESC.camp = CAMPS[0] ? CAMPS[0].id : ''; escSave(); }
  for (const f of fichas()) if (f.campId && !CINFO[f.campId]) await campInfo(f.campId);
}
async function loadCampFichas() {
  if (!SB || !RB || !ESC.camp) return;
  const {data, error} = await SB.from('fichas').select('user_id,id,dados,updated').eq('campanha_id', ESC.camp).eq('apagada', false);
  if (error) { campMsg = 'Erro ao ler as fichas da campanha.'; return; }
  // A mesma ficha (mesmo id) em duas contas é cópia feita por versões antigas do site na conta do Narrador:
  // mostra uma só, a do jogador (a de outra conta) e, entre iguais, a editada por último.
  const porId = new Map();
  for (const r of data || []) { const o = porId.get(r.id); const alheia = x => x.user_id !== RB.uid;
    if (!o || (alheia(r) && !alheia(o)) || (alheia(r) === alheia(o) && +r.updated > +o.updated)) porId.set(r.id, r); }
  CAMP_FICHAS = [...porId.values()].map(r => ({...r.dados, id: r.id, updated: +r.updated, _dono: r.user_id}));
  campMsg = 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit', second: '2-digit'});
  const mm = $('#campMem'); if (mm && !mm.querySelector('[data-armed]')) mm.innerHTML = campMembros();
  const g = $('#campGrid'); if (g && !g.querySelector('[data-armed]')) { g.innerHTML = campGrid(); const m = $('#campMsg'); if (m) m.textContent = campMsg; }
}
// quem está na campanha: só as fichas que cada jogador escolheu pelo convite (e as do Narrador que ele mesmo puser)
function campMembros() {
  const minhas = fichas().filter(f => f.campId !== ESC.camp && !CAMP_FICHAS.some(x => x.id === f.id));
  const lista = CAMP_FICHAS.length ? `<ul class="joga">${CAMP_FICHAS.map(f => { const minha = f._dono === RB.uid;
    return `<li><b>${esc(f.nome || 'Sem nome')}</b>${f.jogador ? ` <span class="note">jogador: ${esc(f.jogador)}</span>` : ''}${minha ? ' <span class="tag">ficha sua</span>' : ''}
      <button class="sm ghost" data-act="campTirar" data-dono="${esc(f._dono || '')}" data-id="${esc(f.id)}" data-n="${esc(f.nome || 'Sem nome')}">Tirar da campanha</button></li>`; }).join('')}</ul>`
    : '<p class="note">Ninguém ainda. Os jogadores entram pelo link de convite e escolhem a ficha.</p>';
  return `<h3 style="font-size:15px">Quem está na campanha (${CAMP_FICHAS.length})</h3>${lista}
    ${minhas.length ? `<div class="row" style="gap:6px;align-items:end;margin-top:6px"><label style="flex:0 1 260px">Pôr uma ficha minha<select id="campPoeMinha">${minhas.map(f => `<option value="${esc(f.id)}">${esc(f.nome || 'Sem nome')}${f.campId ? ' (sai de ' + esc((CINFO[f.campId] || {}).nome || 'outra campanha') + ')' : ''}</option>`).join('')}</select></label><button class="sm ghost" data-act="campPoeMinha">Pôr na campanha</button></div>
      <p class="note">Suas fichas só entram se você puser aqui. As dos jogadores entram quando eles abrem o convite.</p>` : ''}`;
}
async function campPoeMinha(id) {
  const all = loadLocal(); const f = all.fichas && all.fichas[id]; if (!f || !ESC.camp) return;
  f.campId = ESC.camp; f.updated = Date.now(); if (S.id === id) S = migrate(f); saveLocal(all);
  try { await RB.save(f); } catch (e) { toast('Não consegui salvar: ' + (e.message || e)); return; }
  toast('“' + (f.nome || 'Sem nome') + '” entrou na campanha.'); await loadCampFichas(); render();
}
function campGrid() {
  if (!CAMP_FICHAS.length) return '<p class="note">Nenhum jogador entrou ainda. Mande o link de convite acima.</p>';
  return CAMP_FICHAS.map(f => { const r = calcOf(f); if (!r) return ''; const {s, c} = r;
    const neg = Math.max(0, num(s.pv.dano) - c.pvMax);
    return `<article class="pj"><div class="pjh"><b>${esc(s.nome || 'Sem nome')}</b><span class="note">${esc(s.jogador || '')}</span></div>
    <p class="note">${esc(s.classes.map(x => x.est + ' ' + x.nivel).join(' / '))} · ${esc(s.especie)}</p>
    <div class="pjv"><span>PV</span><b>${c.pvAtual} / ${c.pvMax}${num(s.pv.temp) ? ' +' + num(s.pv.temp) : ''}</b></div>${bar(c.pvAtual, c.pvMax)}
    ${neg ? `<p class="warn">PV negativos ${neg} / ${c.pvMax}</p>` : ''}
    <div class="pjv"><span>PP</span><b>${c.ppAtual} / ${c.ppMax}</b></div>${bar(c.ppAtual, c.ppMax, 'pe')}
    <div class="pjs"><span>CR <b>${c.cr}</b></span><span>Inic. <b>${sg(c.ini)}</b></span><span>Percep. pas. <b>${c.per['Percepção'].pas}</b></span><span>Desl. <b>${fmtM(c.desl)}</b></span></div>
    <div class="pjs">${ATR.map(a => `<span>${a} <b>${sg(c.salv[a].t)}</b></span>`).join('')}</div>
    ${(s.conds || []).length ? `<p class="note">${esc(s.conds.join(', '))}</p>` : ''}${num(s.exaustao) ? `<p class="warn">Exaustão ${s.exaustao}</p>` : ''}
    ${(s.comp || []).filter(x => x.ativa).map(x => `<p class="note">● ${esc(x.n)} invocado</p>`).join('')}
    <button class="sm ghost" data-act="escAddPj" data-n="${esc(s.nome || 'Jogador')}" data-v="${c.ini}" data-cr="${c.cr}">+ Iniciativa</button></article>`; }).join('');
}
// calculadoras do Guia do Narrador: limites de XP (p45), multiplicador (p46), XP por ND (p126)
function calcs() {
  const N = DATA.narrador, lim = {facil: 0, media: 0, dificil: 0, mortal: 0};
  (ESC.grupo || []).forEach(n => { const r = N.limitesXP.linhas.find(x => x.nivel === +n); if (r) for (const k in lim) lim[k] += r[k]; });
  const xpND = nd => (N.xpPorND.linhas.find(x => String(x.nd) === String(nd)) || {}).xp || 0;
  const qtd = (ESC.inim || []).reduce((a, x) => a + num(x.n), 0);
  const base = (ESC.inim || []).reduce((a, x) => a + num(xpND(x.nd)) * num(x.n), 0);
  const mult = (N.multiplicadores.linhas.slice().reverse().find(m => qtd >= m.de) || {mult: 1}).mult;
  const aj = base * mult;
  const dif = aj >= lim.mortal ? 'Mortal' : aj >= lim.dificil ? 'Difícil' : aj >= lim.media ? 'Média' : aj >= lim.facil ? 'Fácil' : 'Trivial';
  return `<div class="calc"><h3 class="cg">Dificuldade do encontro <small class="note">Guia do Narrador p45, p46 e p126</small></h3>
    <p class="note">Níveis do grupo</p><div class="row" style="gap:4px">${(ESC.grupo || []).map((n, i) => `<input type="number" min="1" max="20" data-esc="grupo.${i}" data-rc value="${esc(n)}" aria-label="Nível do jogador ${i + 1}" style="width:64px">`).join('')}
      <button class="sm ghost" data-act="escGrupo" data-d="1">+</button><button class="sm ghost" data-act="escGrupo" data-d="-1">−</button></div>
    <p class="note" style="margin-top:6px">Inimigos (ND e quantidade)</p>${(ESC.inim || []).map((x, i) => `<div class="row" style="gap:4px"><select data-esc="inim.${i}.nd" data-rc aria-label="ND">${N.xpPorND.linhas.map(r => `<option ${String(r.nd) === String(x.nd) ? 'selected' : ''}>${esc(r.nd)}</option>`).join('')}</select><input type="number" min="1" data-esc="inim.${i}.n" data-rc value="${esc(x.n)}" aria-label="Quantidade" style="width:70px"><button class="del" data-act="escInimDel" data-i="${i}" aria-label="Remover">×</button></div>`).join('')}
    <button class="sm ghost" data-act="escInimAdd">+ Tipo de inimigo</button>
    <p style="margin-top:8px">XP ${base.toLocaleString('pt-BR')} × ${String(mult).replace('.', ',')} (${qtd} inimigo${qtd === 1 ? '' : 's'}) = <b>${aj.toLocaleString('pt-BR')}</b> → <b>${dif}</b></p>
    <p class="note">Limites do grupo: fácil ${lim.facil}, média ${lim.media}, difícil ${lim.dificil}, mortal ${lim.mortal}. XP que o grupo ganha: ${base.toLocaleString('pt-BR')} (sem multiplicador).</p></div>
  <div class="calc"><h3 class="cg">PV negativos <small class="note">LJ p293</small></h3><p class="note">Dano além de 0 vira PV negativo; quando os negativos chegam ao PV máximo do personagem, ele morre. O livro não usa salvaguardas contra a morte.</p></div>`;
}
function vCamp() {
  if (!supaOn()) return `<div class="grid"><section class="p c12"><h2>Campanhas</h2><p class="note">As campanhas e o escudo do Narrador precisam do login Google (config.js com o Supabase).</p></section></div>`;
  if (!RB) return `<div class="grid"><section class="p c12"><h2>Campanhas</h2><p>Entre com o Google para criar uma campanha ou entrar numa.</p><button class="pri" id="bIn">Entrar com Google</button></section></div>`;
  const ms = CAMPS || []; const cur = ms.find(m => m.id === ESC.camp);
  const joga = fichas().filter(f => f.campId);
  const top = `<section class="p c12"><h2>Campanhas <small>quem cria é o Narrador</small></h2>
    <div class="row" style="align-items:end">
      ${ms.length ? `<label style="flex:1 1 220px">Campanha que eu narro<select id="campSel">${ms.map(m => `<option value="${esc(m.id)}" ${m.id === ESC.camp ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>` : ''}
      <label style="flex:1 1 200px">Nova campanha<input id="campNome" placeholder="ex.: Rumo à Grand Line"></label><button class="sm" data-act="campNova">Criar campanha</button></div>
    ${cur ? `<div class="code"><span>Link de convite</span><code id="campLink">${esc(linkDe(cur.id))}</code><button class="sm ghost" data-act="campCopy">Copiar link</button></div>
      <p class="note">Quem abrir o link entra com o Google e escolhe qual ficha vai para a campanha. Só você vê o escudo abaixo, e você só lê: não dá para editar a ficha dos jogadores.</p>` : ''}
    ${joga.length ? `<h3 style="font-size:15px;margin-top:14px">Campanhas em que eu jogo</h3><ul class="joga">${joga.map(f => `<li><b>${esc(f.nome || 'Sem nome')}</b> está em <b>${esc((CINFO[f.campId] || {}).nome || 'campanha')}</b> <button class="sm ghost" data-act="campSair" data-id="${esc(f.id)}">Tirar da campanha</button></li>`).join('')}</ul>` : ''}
    ${campMsg && !cur ? `<p class="note">${esc(campMsg)}</p>` : ''}</section>`;
  if (!cur) return `<div class="grid">${top}</div>`;
  const aba = ['inimigos', 'bestiario'].includes(ESC.aba) ? ESC.aba : 'escudo';
  const tabs = `<div class="row c12" role="tablist" style="gap:6px">${[['escudo', 'Escudo e combate'], ['inimigos', `Inimigos (${inimigos().length + inimGerais().length})`], ['bestiario', `Bestiário (${bestiario().length})`]].map(([k, l]) => `<button class="sm ${aba === k ? 'pri' : 'ghost'}" role="tab" aria-selected="${aba === k}" data-act="escAba" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (aba === 'inimigos') return `<div class="grid escudo">${top}${tabs}${vInimigos()}</div>`;
  if (aba === 'bestiario') return `<div class="grid escudo">${top}${tabs}${vBestiario()}</div>`;
  const L = ESC.lista.slice().sort((a, b) => num(b.v) - num(a.v));
  const pvCel = (x, i) => x.inimId != null || x.pvMax
    ? `<input type="number" data-esc="lista.${i}.pv" data-rc value="${esc(x.pv)}" aria-label="PV atual de ${esc(x.n)}" style="width:72px"> <small class="note">/ ${num(x.pvMax)}</small>${num(x.pv) <= 0 ? ' <span class="tag red">caído</span>' : ''}${num(x.ppMax) ? `<br><small class="note">PP</small> <input type="number" data-esc="lista.${i}.pp" value="${esc(x.pp)}" aria-label="PP atual de ${esc(x.n)}" style="width:60px"> <small class="note">/ ${num(x.ppMax)}</small>` : ''}`
    : `<input data-esc="lista.${i}.pv" value="${esc(x.pv || '')}" placeholder="${x.pj ? 'na ficha' : '—'}" aria-label="PV" style="width:80px">`;
  return `<div class="grid escudo">${top}${tabs}
  <section class="p c12 shield"><h2>Escudo do Narrador: ${esc(cur.nome)} <small>PV, PP e números de combate ao vivo</small></h2>
    <p class="note"><span id="campMsg">${esc(campMsg)}</span> · atualiza sozinho a cada 10 segundos <button class="sm ghost" data-act="campRef">Atualizar agora</button></p>
    <div id="campMem" style="margin-bottom:12px">${campMembros()}</div>
    <div id="campGrid" class="pjgrid">${campGrid()}</div></section>
  <section class="p c7"><h2>Combate</h2>
    <div class="row" style="align-items:end"><label style="flex:0 1 110px">Rodada<input type="number" data-esc="rodada" value="${ESC.rodada}"></label>
      <button class="sm" data-act="escProx">Próxima rodada</button><button class="sm ghost" data-act="escReset">Novo combate</button></div>
    <div class="scroll"><table class="ini"><tr><th>Inic.</th><th>Nome</th><th>PV</th><th>CR</th><th>Notas</th><th></th></tr>
    ${L.map(x => { const i = ESC.lista.indexOf(x); return `<tr><td><input type="number" data-esc="lista.${i}.v" value="${esc(x.v)}" aria-label="Iniciativa"></td><td><input data-esc="lista.${i}.n" value="${esc(x.n)}" aria-label="Nome"></td><td style="white-space:nowrap">${pvCel(x, i)}</td><td>${x.cr !== undefined && x.cr !== '' ? `<b>${esc(x.cr)}</b>` : '<span class="muted">—</span>'}</td><td><input data-esc="lista.${i}.o" value="${esc(x.o || '')}" placeholder="condições…" aria-label="Notas"></td><td style="white-space:nowrap">${x.inimId && inimAchar(x.inimId) ? `<button class="sm ghost" data-act="escFicha" data-i="${i}" aria-expanded="${ESC.ficha === i}" title="Ver a ficha">Ficha</button>` : ''}<button class="del" data-act="escDel" data-i="${i}" aria-label="Remover">×</button></td></tr>${ESC.ficha === i && x.inimId && inimAchar(x.inimId) ? `<tr class="fichaini"><td colspan="6">${blocoInim(inimAchar(x.inimId), !inimLoad().itens[x.inimId])}</td></tr>` : ''}`; }).join('')}</table></div>
    <div class="row" style="margin-top:8px;align-items:end">
      <label style="flex:1 1 220px">Pôr inimigo<select id="escPoeInim"><option value="">— escolha —</option>
        ${[['Desta campanha', inimigos()], ['Todas as campanhas', inimGerais()]].filter(([, L]) => L.length).map(([g, L]) => `<optgroup label="${g}">${L.map(e => `<option value="${esc(e.id)}">${esc(e.n || 'Sem nome')} (PV ${num(e.pv)}, CR ${esc(e.cr)})</option>`).join('')}</optgroup>`).join('')}
        ${GRUPOS_BEST.map(g => `<optgroup label="Bestiário: ${g}">${bestiario().filter(e => grupoBest(e) === g).map(e => `<option value="${esc(e.id)}">${esc(e.nome)} (${e.nd ? 'ND ' + e.nd + ', ' : ''}PV ${num(e.pv)}, CR ${e.cr})</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="qtd">Qtd.<input type="number" min="1" max="30" value="1" id="escPoeQtd" aria-label="Quantidade"></label>
      <button class="sm ghost" data-act="escAdd">+ Linha livre</button>
      <button class="sm ghost" data-act="escAba" data-v="inimigos">Criar inimigo</button>
      ${ESC.lista.some(x => x.inimId && x.nd) ? '<button class="sm ghost" data-act="escCalcIni">Calcular dificuldade deste combate</button>' : ''}</div></section>
  <section class="p c5"><h2>Calculadoras</h2>${calcs()}</section></div>`;
}
// o Narrador tira do escudo uma ficha que não deveria estar lá (a ficha continua na conta do jogador)
async function campTirar(dono, id, nome) {
  if (!SB || !RB || !ESC.camp) return;
  if (dono === RB.uid) { // ficha da própria conta do Narrador
    const all = loadLocal(); const f = all.fichas && all.fichas[id];
    if (f) { f.campId = ''; f.updated = Date.now(); if (S.id === id) S = migrate(f); saveLocal(all); try { await RB.save(f); } catch (e) { toast('Não consegui salvar: ' + (e.message || e)); return; } }
    else { const {error} = await SB.from('fichas').update({campanha_id: null}).eq('user_id', dono).eq('id', id); if (error) { toast('Não consegui tirar: ' + error.message); return; } }
  } else {
    const {error} = await SB.rpc('campanha_tirar_ficha', {cid: ESC.camp, dono, fid: id});
    if (error) { toast(faltaTabela(String(error.message || error.code)) ? 'Para tirar fichas de jogadores, rode o supabase.sql de novo no Supabase.' : 'Não consegui tirar: ' + error.message); return; }
  }
  toast('“' + nome + '” saiu da campanha.'); await loadCampFichas(); render();
}
function campTimer(on) { clearInterval(campT); campT = null; if (on && SB && RB) campT = setInterval(() => { if (route() === 'campanhas' && !document.hidden && ESC.camp) loadCampFichas(); }, 10000); }
let campBusy = false;
async function enterCamp() { if (!(SB && RB) || campBusy) return; campBusy = true; try { if (CAMPS === null) { await loadCamps(); if (route() === 'campanhas') render(); } await loadCampFichas(); } finally { campBusy = false; } campTimer(true); }
/* convite por link: ?campanha=<uuid> */
async function handleInvite() {
  const id = lsGet('op-convite'); if (!id || !SB || !RB) return;
  const info = await campInfo(id);
  if (!info) { localStorage.removeItem('op-convite'); toast('Convite inválido ou campanha apagada (ou o supabase.sql ainda não foi rodado).'); return; }
  if (info.sou_mestre) { localStorage.removeItem('op-convite'); ESC.camp = id; escSave(); location.hash = '#campanhas'; return; }
  const fs = fichas();
  $('#dlgConv').innerHTML = `<h2>Convite para a campanha</h2><p>Você foi chamado para <b>${esc(info.nome)}</b>. Qual ficha entra nela?</p>
    <label>Ficha<select id="convFicha">${fs.map(f => `<option value="${esc(f.id)}" ${f.id === S.id ? 'selected' : ''}>${esc(f.nome || 'Sem nome')}</option>`).join('')}<option value="__nova">Criar uma ficha nova</option></select></label>
    <p class="note">O Narrador vai ver PV, PP e os números de combate dessa ficha. Ele não consegue editar nada.</p>
    <div class="row" style="margin-top:12px"><button class="pri" id="bConvOk">Entrar na campanha</button><button class="ghost" id="bConvNo">Agora não</button></div>`;
  $('#dlgConv').showModal();
  $('#bConvNo').onclick = () => { localStorage.removeItem('op-convite'); $('#dlgConv').close(); };
  $('#bConvOk').onclick = async () => {
    const v = $('#convFicha').value;
    if (v === '__nova') { await saveNow(); S = blank(); } else if (v !== S.id) { await saveNow(); const f = loadLocal().fichas[v]; if (f) S = migrate(f); }
    S.campId = id; S.updated = Date.now(); await saveNow();
    localStorage.removeItem('op-convite'); $('#dlgConv').close(); render(); refreshChars(); toast('A ficha entrou em ' + info.nome + '.');
  };
}
(() => { const p = new URLSearchParams(location.search); const c = p.get('campanha'); if (c && isUuid(c)) { try { localStorage.setItem('op-convite', c); } catch (e) {} p.delete('campanha'); const q = p.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash); } })();
