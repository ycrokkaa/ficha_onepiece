/* ================= INIMIGOS DO NARRADOR (na conta Google) E BESTIÁRIO ================= */
// Cada inimigo é uma ficha do Narrador: fica neste navegador e, com login, na tabela "inimigos" do Supabase.
// campId = campanha em que ele aparece; vazio = biblioteca geral (aparece em todas as campanhas do Narrador).
const IKEY = 'op-inimigos-v1';
const IN = {aberto: '', editar: '', escopo: 'camp', q: '', bq: '', btipo: '', msg: ''};
let INIM_TAB = null; // o banco tem a tabela "inimigos"? (null = ainda não sei)
const inimTimers = {};
const SECOES_INIM = [['carac', 'Características', 'ex.: Salvaguarda', 'Característica'], ['aspectos', 'Aspectos', 'ex.: Agarrador', 'Aspecto'], ['acoes', 'Ações', 'ex.: Mordida', 'Ação'], ['bonus', 'Ações Bônus', 'ex.: Avanço de Território', 'Ação Bônus'], ['reacoes', 'Reações', 'ex.: Redirecionar Ataque', 'Reação'], ['poderosas', 'Ações Poderosas', 'ex.: Golpe Poderoso (Técnica de Combate – 1º Grau | Custo: 1 PP)', 'Ação Poderosa'], ['lendarias', 'Ações Lendárias', 'ex.: Movimento', 'Ação Lendária']];
const LIVROS = {lj: 'Livro do Jogador', gn: 'Guia do Narrador', mi: 'Manual dos Inimigos (prévia/playtest)'};
const grupoBest = b => b.grupo || (b.tipo === 'objeto' ? 'Armas de cerco' : 'Livro e Guia');
const GRUPOS_BEST = ['Marinheiros', 'Pacifistas', 'Cipher Pol', 'Piratas', 'Animais', 'Livro e Guia', 'Armas de cerco'];
const modA = v => Math.floor((num(v) - 10) / 2);
function inimLoad() { try { const a = JSON.parse(localStorage.getItem(IKEY) || '{}'); a.itens = a.itens || {}; a.apagados = a.apagados || {}; return a; } catch (e) { return {itens: {}, apagados: {}}; } }
function inimStore(a) { try { localStorage.setItem(IKEY, JSON.stringify(a)); return true; } catch (e) { toast('O armazenamento do navegador está cheio: o inimigo não foi salvo aqui.'); return false; } }
const inimTodos = () => Object.values(inimLoad().itens).sort((a, b) => (a.n || '').localeCompare(b.n || ''));
const inimigos = () => inimTodos().filter(e => e.campId === ESC.camp);
const inimGerais = () => inimTodos().filter(e => !e.campId);
const bestiario = () => DATA.bestiario || [];
const inimAchar = id => inimLoad().itens[id] || bestiario().find(b => b.id === id) || null;
const xpDoND = nd => (DATA.narrador.xpPorND.linhas.find(x => String(x.nd) === String(nd)) || {}).xp;
const statsND = nd => (DATA.narrador.statsPorND ? DATA.narrador.statsPorND.linhas : []).find(x => String(x.nd) === String(nd));
function inimBlank(campId) {
  return {id: uid(), n: '', campId: campId || '', tipo: 'criatura', nd: '1', cr: 14, pv: 40, pvDados: '', pp: '', prof: 2, cd: 13, desl: '9 metros', outrosDesl: '', tamanho: 'Médio',
    atr: Object.fromEntries(ATR.map(a => [a, 10])), carac: [], aspectos: [], acoes: [], bonus: [], reacoes: [], poderosas: [], lendarias: [], notas: '', origem: null, updated: Date.now()};
}
// cópia editável de uma ficha do bestiário
function inimDoBest(b, campId) {
  const e = inimBlank(campId), c = JSON.parse(JSON.stringify(b));
  Object.assign(e, {n: c.nome, tipo: c.tipo, nd: c.nd || '', cr: c.cr ?? '', pv: c.pv ?? '', pvDados: c.pvDados || '', pp: c.pp ?? '', prof: c.prof ? num(String(c.prof).replace('+', '')) : '', cd: c.cd ?? '',
    desl: c.desl || '', outrosDesl: c.outrosDesl || '', tamanho: c.tamanho || '', atr: Object.keys(c.atr || {}).length ? c.atr : {},
    carac: c.carac || [], aspectos: c.aspectos || [], acoes: c.acoes || [], bonus: c.bonus || [], reacoes: c.reacoes || [], poderosas: c.poderosas || [], lendarias: c.lendarias || [], origem: {id: c.id, nome: c.nome, livro: c.livro, p: c.p}});
  return e;
}
// a lista simples da versão anterior (ESC.inimigos, por campanha) vira fichas
(() => {
  if (!ESC.inimigos) return; const a = inimLoad();
  for (const [cid, L] of Object.entries(ESC.inimigos)) for (const x of L || []) if (x && x.id && !a.itens[x.id]) a.itens[x.id] = {...inimBlank(cid), id: x.id, n: x.n || '', pv: num(x.pv), cr: num(x.cr), notas: x.o || ''};
  if (inimStore(a)) { delete ESC.inimigos; escSave(); }
})();
/* ---------- salvar e sincronizar ---------- */
function inimMsg(t) { IN.msg = t; const el = $('#inimMsg'); if (el) el.textContent = t; }
async function inimPush(e) {
  if (!SB || !RB || INIM_TAB === false) return;
  const row = {user_id: RB.uid, id: e.id, nome: e.n || '', dados: e, updated: e.updated || Date.now(), apagada: false, campanha_id: isUuid(e.campId) ? e.campId : null};
  let r = await SB.from('inimigos').upsert(row);
  // campanha apagada (23503) ou que não é mais deste Narrador (42501): vai para a biblioteca geral
  if (r.error && /23503|42501/.test(r.error.code) && row.campanha_id) { row.campanha_id = null; r = await SB.from('inimigos').upsert(row); }
  if (r.error) { if (faltaTabela(String(r.error.message || r.error.code))) INIM_TAB = false; throw r.error; }
  INIM_TAB = true;
}
const inimErro = er => { const m = String((er && (er.message || er.code)) || ''); inimMsg(faltaTabela(m) || INIM_TAB === false ? 'O banco ainda não tem a tabela de inimigos: rode o supabase.sql de novo no SQL Editor do Supabase. Por enquanto, os inimigos ficam só neste navegador.' : 'Sem conexão com o banco: salvo neste navegador (' + m.slice(0, 60) + ').'); };
function inimSalvar(e, ja) {
  e.updated = Date.now(); const a = inimLoad(); a.itens[e.id] = e; inimStore(a);
  clearTimeout(inimTimers[e.id]);
  const vai = () => inimPush(e).then(() => { if (RB && INIM_TAB) inimMsg('Salvo na sua conta Google ✓'); }).catch(inimErro);
  if (ja) return vai(); inimMsg(RB ? 'salvando…' : 'Salvo neste navegador.'); inimTimers[e.id] = setTimeout(vai, 700);
}
function inimApagar(id) {
  const a = inimLoad(), e = a.itens[id]; if (!e) return;
  delete a.itens[id]; a.apagados[id] = Date.now(); inimStore(a);
  if (RB && SB && INIM_TAB !== false) SB.from('inimigos').upsert({user_id: RB.uid, id, nome: e.n || '', dados: {id}, updated: Date.now(), apagada: true, campanha_id: null})
    .then(({error}) => { if (!error) { const b = inimLoad(); delete b.apagados[id]; inimStore(b); } });
  if (IN.aberto === id) IN.aberto = ''; if (IN.editar === id) IN.editar = '';
  toast('Inimigo “' + (e.n || 'sem nome') + '” apagado.');
}
// a mais nova (updated) vence; exclusões viajam pela marca "apagada"
async function inimSync() {
  if (!SB || !RB) return;
  const a = inimLoad();
  if (a.dono && a.dono !== RB.uid) { a.itens = {}; a.apagados = {}; } // outra pessoa usou este navegador
  a.dono = RB.uid; inimStore(a);
  const {data, error} = await SB.from('inimigos').select('id,dados,updated,apagada,campanha_id');
  if (error) { if (faltaTabela(String(error.message || error.code))) INIM_TAB = false; inimErro(error); return; }
  INIM_TAB = true; const b = inimLoad(); const visto = new Set(); let mudou = false;
  for (const r of data || []) {
    visto.add(r.id); const loc = b.itens[r.id], up = +r.updated || 0;
    if (r.apagada) { if (loc && (loc.updated || 0) <= up) { delete b.itens[r.id]; mudou = true; } delete b.apagados[r.id]; continue; }
    if (b.apagados[r.id] && b.apagados[r.id] >= up) continue; // apagado aqui sem internet: o lado de cá vence
    if (!loc || up > (loc.updated || 0)) { b.itens[r.id] = {...(r.dados || {}), id: r.id, campId: r.campanha_id || ''}; mudou = true; }
    else if (!r.campanha_id && loc.campId && (loc.updated || 0) <= up) { loc.campId = ''; mudou = true; } /* campanha apagada: vai para a biblioteca geral */ else if ((loc.updated || 0) > up) inimPush(loc).catch(() => {});
  }
  for (const e of Object.values(b.itens)) if (!visto.has(e.id)) inimPush(e).catch(() => {});
  for (const [id, t] of Object.entries(b.apagados)) SB.from('inimigos').upsert({user_id: RB.uid, id, nome: '', dados: {id}, updated: t, apagada: true, campanha_id: null}).then(({error: er}) => { if (!er) { const c = inimLoad(); delete c.apagados[id]; inimStore(c); } });
  inimStore(b); inimMsg('Inimigos sincronizados com a sua conta Google ✓');
  if (mudou && route() === 'campanhas') keepScroll(render);
}
function inimSair() { try { localStorage.removeItem(IKEY); } catch (e) {} INIM_TAB = null; }
/* ---------- bloco de estatísticas (leitura) ---------- */
function blocoInim(e, best) {
  const nome = best ? e.nome : e.n, prof = e.prof === '' || e.prof == null ? '' : sg(num(String(e.prof).replace('+', '')));
  const xp = e.xp ?? (e.nd !== '' && e.nd != null ? xpDoND(e.nd) : null);
  const org = best ? e : e.origem;
  const linha = [e.nd !== '' && e.nd != null ? `<span>ND <b>${esc(e.nd)}</b>${xp != null ? ` (${num(xp).toLocaleString('pt-BR')} XP)` : ''}</span>` : '',
    e.cr !== '' && e.cr != null ? `<span>CR <b>${esc(e.cr)}</b></span>` : '', e.pv !== '' && e.pv != null ? `<span>PV <b>${num(e.pv).toLocaleString('pt-BR')}</b>${e.pvDados ? ` (${esc(e.pvDados)})` : ''}</span>` : '',
    num(e.pp) ? `<span>PP <b>${num(e.pp)}</b></span>` : '', prof ? `<span>Prof. <b>${prof}</b></span>` : '', num(e.cd) ? `<span>CD <b>${num(e.cd)}</b></span>` : '',
    e.desl ? `<span>Desl. <b>${esc(e.desl)}</b>${e.outrosDesl ? ', ' + esc(e.outrosDesl) : ''}</span>` : ''].filter(Boolean).join('');
  const atr = Object.keys(e.atr || {}).length ? `<div class="batr">${ATR.map(a => `<div><small>${a}</small><b>${num((e.atr || {})[a])}</b><span>${sg(modA((e.atr || {})[a]))}</span></div>`).join('')}</div>` : '';
  const sec = (k, t) => (e[k] || []).length ? `<h4>${t}</h4>${e[k].map(x => `<p>${x.n ? `<b>${esc(x.n)}.</b> ` : ''}${txt(x.t)}</p>`).join('')}` : '';
  return `<div class="bloco"><div class="bmeta">${esc([e.tipo === 'objeto' ? 'Objeto' : 'Criatura', e.tamanho].filter(Boolean).join(' · '))}${org && org.p ? ` · ${LIVROS[org.livro] || ''} ${pg(org.p)}` : ''}</div>
    <div class="blin">${linha}</div>${atr}
    ${(e.carac || []).length ? `<div class="bcar">${e.carac.map(x => `<p><b>${esc(x.n)}:</b> ${txt(x.t)}</p>`).join('')}</div>` : ''}
    ${SECOES_INIM.slice(1).map(([k, t]) => sec(k, t)).join('')}
    ${e.notas ? `<h4>Notas do Narrador</h4><p>${txt(e.notas)}</p>` : ''}</div>`;
}
/* ---------- editor ---------- */
const iIn = (e, p, type = 'text', extra = '') => `<input type="${type}" data-ini="${esc(p)}" data-iid="${esc(e.id)}" value="${esc(getP(e, p) ?? '')}" ${type === 'number' ? 'inputmode="numeric"' : ''} ${extra}>`;
function editorInim(e) {
  const camps = CAMPS || [], st = statsND(e.nd);
  const dica = st ? `Tabela do Guia do Narrador (p124) para ND ${esc(e.nd)}: CR ${st.cr}, PV ${st.pvMin.toLocaleString('pt-BR')}–${st.pvMax.toLocaleString('pt-BR')}, ataque +${st.atk}, dano por rodada ${st.danoMin}–${st.danoMax}, CD ${st.cd}, proficiência +${st.prof}${st.pp ? `, PP ${st.pp}` : ''}.` : '';
  const lista = ([k, t, ph, um]) => `<div class="isec"><h4>${t}</h4>${(e[k] || []).map((x, j) => `<div class="iitem"><div class="row" style="gap:6px"><input data-ini="${k}.${j}.n" data-iid="${esc(e.id)}" value="${esc(x.n)}" placeholder="${esc(ph)}" aria-label="Nome (${t})" style="flex:1 1 200px"><button class="del" data-act="inimItemDel" data-id="${esc(e.id)}" data-k="${k}" data-i="${j}" aria-label="Remover ${esc(x.n || 'item')}">×</button></div>
      <textarea data-ini="${k}.${j}.t" data-iid="${esc(e.id)}" rows="2" aria-label="Texto de ${esc(x.n || t)}" placeholder="${k === 'acoes' || k === 'poderosas' ? 'Ataque Corpo a corpo: +5 para atingir, alcance 1,5 metro, um alvo. Acerto: 10 (2d6+3) de dano Cortante.' : ''}">${esc(x.t)}</textarea></div>`).join('')}
    <button class="sm ghost" data-act="inimItemAdd" data-id="${esc(e.id)}" data-k="${k}">+ ${um}</button></div>`;
  return `<div class="ied">
    <div class="row" style="align-items:end">
      <label style="flex:2 1 220px">Nome${iIn(e, 'n', 'text', 'placeholder="ex.: Capitão da Marinha" data-rn')}</label>
      <label style="flex:1 1 130px">Tipo<select data-ini="tipo" data-iid="${esc(e.id)}"><option value="criatura" ${e.tipo !== 'objeto' ? 'selected' : ''}>Criatura / PdN</option><option value="objeto" ${e.tipo === 'objeto' ? 'selected' : ''}>Objeto</option></select></label>
      <label style="flex:1 1 200px">Aparece em<select data-ini="campId" data-iid="${esc(e.id)}" data-rc><option value="">Todas as minhas campanhas</option>${camps.map(c => `<option value="${esc(c.id)}" ${c.id === e.campId ? 'selected' : ''}>Só em ${esc(c.nome)}</option>`).join('')}</select></label></div>
    <div class="row" style="align-items:end">
      <label style="flex:0 1 100px">ND<select data-ini="nd" data-iid="${esc(e.id)}" data-rc><option value="">—</option>${DATA.narrador.xpPorND.linhas.map(r => `<option ${String(r.nd) === String(e.nd) ? 'selected' : ''}>${esc(r.nd)}</option>`).join('')}</select></label>
      <span class="note" style="flex:0 1 auto;padding-bottom:8px">XP <b>${e.nd !== '' ? num(xpDoND(e.nd)).toLocaleString('pt-BR') : '—'}</b> ${pg(126)}</span>
      <label style="flex:0 1 80px">CR${iIn(e, 'cr', 'number')}</label><label style="flex:0 1 100px">PV${iIn(e, 'pv', 'number')}</label>
      <label style="flex:0 1 120px">Dados de PV${iIn(e, 'pvDados', 'text', 'placeholder="7d8+7"')}</label><label style="flex:0 1 80px">PP${iIn(e, 'pp', 'number')}</label>
      <label style="flex:0 1 80px">Prof.${iIn(e, 'prof', 'number')}</label><label style="flex:0 1 80px">CD${iIn(e, 'cd', 'number')}</label></div>
    ${dica ? `<p class="note">${dica} <button class="sm ghost" data-act="inimND" data-id="${esc(e.id)}">Usar esses números</button></p>` : ''}
    <div class="row" style="align-items:end">
      <label style="flex:1 1 130px">Deslocamento${iIn(e, 'desl', 'text', 'placeholder="9 metros"')}</label><label style="flex:1 1 160px">Outros (nado, voo…)${iIn(e, 'outrosDesl', 'text', 'placeholder="Nado 9 metros"')}</label>
      <label style="flex:1 1 150px">Tamanho${iIn(e, 'tamanho', 'text', 'placeholder="Médio"')}</label></div>
    ${e.tipo === 'objeto' && !Object.keys(e.atr || {}).length ? `<p class="note">Objeto sem atributos. <button class="sm ghost" data-act="inimAtr" data-id="${esc(e.id)}">Pôr atributos</button></p>`
      : `<div class="row iatr">${ATR.map(a => `<label>${a}${iIn(e, 'atr.' + a, 'number', 'data-rc min="1" max="40"')}<small class="note">${sg(modA((e.atr || {})[a] ?? 10))}</small></label>`).join('')}</div>`}
    ${SECOES_INIM.map(lista).join('')}
    <label>Notas do Narrador<textarea data-ini="notas" data-iid="${esc(e.id)}" rows="2" placeholder="táticas, recompensa, onde aparece…">${esc(e.notas || '')}</textarea></label>
    <div class="row" style="margin-top:6px"><button class="sm pri" data-act="inimFecha" data-id="${esc(e.id)}">Pronto</button></div></div>`;
}
/* ---------- abas Inimigos e Bestiário ---------- */
function cardInim(e) {
  const ab = IN.aberto === e.id, ed = IN.editar === e.id;
  const camp = e.campId ? ((CAMPS || []).find(c => c.id === e.campId) || {}).nome : '';
  return `<article class="icard inim ${ab || ed ? 'aberto' : ''}">
    <div class="ihead"><b>${esc(e.n || 'Sem nome')}</b>
      <span class="note">${esc([e.nd !== '' && e.nd != null ? 'ND ' + e.nd : '', e.cr !== '' ? 'CR ' + e.cr : '', e.pv !== '' ? 'PV ' + num(e.pv) : '', num(e.pp) ? 'PP ' + num(e.pp) : ''].filter(Boolean).join(' · '))}</span>
      ${e.origem ? `<span class="tag">do livro: ${esc(e.origem.nome)}</span>` : ''}${!e.campId ? '<span class="tag ind">todas as campanhas</span>' : IN.escopo === 'todos' && camp ? `<span class="tag">${esc(camp)}</span>` : ''}</div>
    <div class="row iacts"><label class="qtd">Qtd.<input type="number" min="1" max="30" value="1" id="q-${esc(e.id)}" aria-label="Quantos ${esc(e.n || 'inimigos')} entram"></label>
      <button class="sm pri" data-act="inimIni" data-id="${esc(e.id)}">Pôr no combate</button>
      <button class="sm ghost" data-act="inimVer" data-id="${esc(e.id)}" aria-expanded="${ab}">${ab ? 'Fechar ficha' : 'Ver ficha'}</button>
      <button class="sm ghost" data-act="inimEdita" data-id="${esc(e.id)}">${ed ? 'Fechar edição' : 'Editar'}</button>
      <button class="sm ghost" data-act="inimDup" data-id="${esc(e.id)}">Duplicar</button>
      <button class="sm ghost" data-act="inimApaga" data-id="${esc(e.id)}">Apagar</button></div>
    ${ed ? editorInim(e) : ab ? blocoInim(e) : ''}</article>`;
}
function vInimigos() {
  const q = IN.q.trim().toLowerCase();
  let L = IN.escopo === 'todos' ? inimTodos() : [...inimigos(), ...inimGerais()];
  if (q) L = L.filter(e => (e.n || '').toLowerCase().includes(q));
  const nota = !RB ? 'Entre com o Google para guardar os inimigos na sua conta.' : INIM_TAB === false ? '' : 'Os inimigos ficam na sua conta Google: aparecem em qualquer aparelho em que você entrar. Só você vê.';
  return `<section class="p c12"><h2>Inimigos <small>fichas do Narrador, guardadas na sua conta</small></h2>
    <div class="row" style="align-items:end">
      <label style="flex:1 1 200px">Procurar<input id="inimQ" value="${esc(IN.q)}" placeholder="nome do inimigo"></label>
      <div class="row" role="group" aria-label="Quais inimigos mostrar" style="gap:4px">${[['camp', 'Desta campanha'], ['todos', 'Todos os meus']].map(([k, l]) => `<button class="sm ${IN.escopo === k ? 'pri' : 'ghost'}" data-act="inimEscopo" data-v="${k}" aria-pressed="${IN.escopo === k}">${l}</button>`).join('')}</div>
      <button class="sm" data-act="inimNovo">+ Novo inimigo</button><button class="sm ghost" data-act="escAba" data-v="bestiario">Copiar do bestiário</button>
      <button class="sm ghost" data-act="impAbre" aria-expanded="${IMP.aberto}">Importar</button><button class="sm ghost" data-act="impExporta">Exportar (.json)</button></div>
    ${vImportar()}
    <p class="note"><span id="inimMsg">${esc(IN.msg || nota)}</span></p>
    <div class="ilist">${L.map(cardInim).join('') || `<p class="note">${q ? 'Nenhum inimigo com esse nome.' : 'Nenhum inimigo ainda. Crie um do zero (o ND preenche os números sugeridos pelo Guia do Narrador) ou copie uma ficha do bestiário.'}</p>`}</div>
    <p class="note" style="margin-top:8px">“Pôr no combate” coloca cópias com a vida cheia na iniciativa (Pirata, Pirata 2…) e faz uma única jogada de iniciativa para o grupo, como manda o livro (LJ p284: Teste de Destreza). O dano de um não mexe no outro nem na ficha salva.</p></section>`;
}
function vBestiario() {
  const q = IN.bq.trim().toLowerCase();
  const L = bestiario().filter(b => (!IN.btipo || grupoBest(b) === IN.btipo) && (!q || b.nome.toLowerCase().includes(q)));
  return `<section class="p c12"><h2>Bestiário <small>fichas que estão nos livros</small></h2>
    <div class="row" style="align-items:end"><label style="flex:1 1 200px">Procurar<input id="bestQ" value="${esc(IN.bq)}" placeholder="nome"></label>
      <div class="row" role="group" aria-label="Tipo" style="gap:4px">${[['', 'Tudo'], ...GRUPOS_BEST.map(g => [g, g])].map(([k, l]) => `<button class="sm ${IN.btipo === k ? 'pri' : 'ghost'}" data-act="bestTipo" data-v="${k}" aria-pressed="${IN.btipo === k}">${l} <small>${k ? bestiario().filter(b => grupoBest(b) === k).length : bestiario().length}</small></button>`).join('')}</div></div>
    <div class="ilist">${L.map(b => `<article class="icard inim"><details data-stop><summary><span class="ihead"><b>${esc(b.nome)}</b><span class="note">${esc([b.nd ? 'ND ' + b.nd : '', 'CR ' + b.cr, 'PV ' + num(b.pv).toLocaleString('pt-BR'), b.pp ? 'PP ' + b.pp : ''].filter(Boolean).join(' · '))}</span>${b.livro === 'mi' ? '<span class="tag">playtest</span>' : ''}${pg(b.p)}</span></summary>${blocoInim(b, true)}</details>
      <div class="row iacts"><label class="qtd">Qtd.<input type="number" min="1" max="30" value="1" id="q-${esc(b.id)}" aria-label="Quantos ${esc(b.nome)} entram"></label>
      <button class="sm pri" data-act="inimIni" data-id="${esc(b.id)}">Pôr no combate</button><button class="sm ghost" data-act="bestCopia" data-id="${esc(b.id)}">Copiar para meus inimigos</button></div></article>`).join('') || '<p class="note">Nada com esse filtro.</p>'}</div>
    <p class="note" style="margin-top:8px">Fontes: Manual dos Inimigos, <b>versão de prévia (playtest, V 2.0, atualizada em 13/04/2026)</b>, com 74 fichas; os números podem mudar na versão final. Do Livro do Jogador 2.1 e do Guia do Narrador 2.0 vêm a Cobra Bélica (LJ p23), o Robô do Engenheiro (LJ p146), a Planta Carnívora Diabólica (GN p91) e as armas de cerco (GN p119–120). A Cobra Bélica aparece duas vezes porque o Manual traz uma versão própria dela. Para um inimigo do zero, use “Novo inimigo” e escolha o ND: o site mostra os números da tabela do Guia (p124).</p></section>`;
}
/* ---------- combate ---------- */
function poeInimigo(id, qtd) {
  const e = inimAchar(id); if (!e) return;
  const best = !inimLoad().itens[id], base = ((best ? e.nome : e.n) || 'Inimigo').trim();
  qtd = Math.max(1, Math.min(30, num(qtd) || 1));
  const dm = Object.keys(e.atr || {}).length ? modA(e.atr.DES) : 0, d = 1 + Math.floor(Math.random() * 20), ini = d + dm;
  let n = ESC.lista.filter(x => x.inimId === id).length;
  for (let k = 0; k < qtd; k++) { n++; ESC.lista.push({n: n > 1 || qtd > 1 ? `${base} ${n}` : base, v: ini, pv: num(e.pv), pvMax: num(e.pv), pp: num(e.pp), ppMax: num(e.pp), cr: e.cr ?? '', nd: e.nd || '', o: '', inimId: id}); }
  escSave();
  toast(`${qtd > 1 ? qtd + '× ' : ''}${base} no combate. Iniciativa do grupo: d20 (${d}) ${sg(dm)} DES = ${ini}.`);
}
// a calculadora de dificuldade usa os inimigos que estão na iniciativa
function calcDoCombate() {
  const cont = {}; ESC.lista.filter(x => x.inimId && x.nd !== '' && x.nd != null).forEach(x => { cont[x.nd] = (cont[x.nd] || 0) + 1; });
  const L = Object.entries(cont).map(([nd, n]) => ({nd, n}));
  if (!L.length) { toast('Nenhum inimigo com ND na iniciativa.'); return; }
  ESC.inim = L; toast('Calculadora preenchida com os inimigos do combate.');
}
function inimAct(a, b) {
  const id = b.dataset.id, a2 = inimLoad(), e = a2.itens[id];
  if (a === 'inimNovo') { const n = inimBlank(IN.escopo === 'todos' ? '' : ESC.camp); inimSalvar(n); IN.editar = n.id; IN.aberto = ''; setTimeout(() => { const x = document.querySelector(`[data-iid="${n.id}"][data-ini="n"]`); if (x) x.focus(); }, 0); }
  else if (a === 'inimVer') { IN.aberto = IN.aberto === id ? '' : id; IN.editar = ''; }
  else if (a === 'inimEdita') { IN.editar = IN.editar === id ? '' : id; IN.aberto = ''; }
  else if (a === 'inimFecha') { IN.editar = ''; IN.aberto = id; if (e) inimSalvar(e, true); }
  else if (a === 'inimDup' && e) { const c = JSON.parse(JSON.stringify(e)); c.id = uid(); c.n = (e.n || 'Inimigo') + ' (cópia)'; inimSalvar(c); IN.editar = c.id; IN.aberto = ''; }
  else if (a === 'inimApaga') { armDel(b, 'Confirmar', () => { inimApagar(id); keepScroll(render); }); return; }
  else if (a === 'inimEscopo') IN.escopo = b.dataset.v;
  else if (a === 'bestTipo') IN.btipo = b.dataset.v;
  else if (a === 'bestCopia') { const bb = bestiario().find(x => x.id === id); if (!bb) return; const c = inimDoBest(bb, ESC.camp); inimSalvar(c); IN.editar = ''; IN.aberto = c.id; ESC.aba = 'inimigos'; IN.escopo = 'camp'; escSave(); toast(bb.nome + ' copiado para os seus inimigos desta campanha. Pode editar à vontade.'); }
  else if (a === 'inimIni') { const q = ($('#q-' + CSS.escape(id)) || {}).value; poeInimigo(id, q); }
  else if (a === 'inimItemAdd' && e) { (e[b.dataset.k] = e[b.dataset.k] || []).push({n: '', t: ''}); inimSalvar(e); setTimeout(() => { const L = document.querySelectorAll(`[data-iid="${id}"][data-ini^="${b.dataset.k}."][data-ini$=".n"]`); if (L.length) L[L.length - 1].focus(); }, 0); }
  else if (a === 'inimItemDel' && e) { e[b.dataset.k].splice(+b.dataset.i, 1); inimSalvar(e); }
  else if (a === 'inimAtr' && e) { e.atr = Object.fromEntries(ATR.map(k => [k, 10])); inimSalvar(e); }
  else if (a === 'inimND' && e) { const st = statsND(e.nd); if (!st) return; Object.assign(e, {cr: st.cr, pv: Math.round((st.pvMin + st.pvMax) / 2), prof: st.prof, cd: st.cd, pp: st.pp || ''}); inimSalvar(e); toast(`ND ${e.nd}: CR ${st.cr}, PV ${e.pv} (meio da faixa), proficiência +${st.prof}, CD ${st.cd}${st.pp ? ', PP ' + st.pp : ''}. Escreva os ataques com ataque +${st.atk} e ${st.danoMin}–${st.danoMax} de dano por rodada.`); }
  keepScroll(render);
}
// campos do editor: data-ini = caminho dentro do inimigo, data-iid = id
function inimCampo(t, fim) {
  const e = inimLoad().itens[t.dataset.iid]; if (!e) return;
  let v = t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value;
  setP(e, t.dataset.ini, v); inimSalvar(e);
  if (t.dataset.rn !== undefined) { const h = t.closest('.inim'); const nb = h && h.querySelector('.ihead>b'); if (nb) nb.textContent = v || 'Sem nome'; }
  if (fim && (t.dataset.rc !== undefined || t.tagName === 'SELECT')) keepScroll(render);
}
