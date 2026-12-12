/* ================= SALVAR (localStorage + Supabase) ================= */
let saveT = null;
function loadLocal() { try { return JSON.parse(localStorage.getItem(LKEY) || '{}'); } catch (e) { return {}; } }
function saveLocal(all) { try { localStorage.setItem(LKEY, JSON.stringify(all)); return true; } catch (e) { return false; } }
function queueSave() { if (S._vazia) return; S.updated = Date.now(); status('salvando…'); clearTimeout(saveT); saveT = setTimeout(saveNow, 700); }
let RB = null, SB = null, OBR_COLS = null; // OBR_COLS: o banco tem as colunas do Owlbear? (null = ainda não sei)
// o que a extensão do Owlbear Rodeo lê: só números, já calculados pela ficha
function resumoObr(f) {
  let r = null; try { r = f === S ? {s: S, c: calc(S)} : calcOf(f); } catch (e) {} if (!r) return null; const {s, c} = r;
  return {pv: c.pvAtual, pvMax: c.pvMax, pvTemp: num(s.pv.temp), neg: Math.max(0, num(s.pv.dano) - c.pvMax), pp: c.ppAtual, ppMax: c.ppMax, ppTemp: num(s.pp.temp), exaustao: num(s.exaustao)};
}
const isUuid = v => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || '').trim());
const ERRO_SQL = 'o banco ainda não tem as tabelas: rode o arquivo supabase.sql no SQL Editor do Supabase';
const faltaTabela = m => /does not exist|could not find|PGRST205|PGRST202|42P01|42883|schema cache/i.test(m);
function supaBackend(sb, uid) {
  const T = () => sb.from('fichas'); const ok = ({error}) => { if (error) throw error; };
  return {
    nome: 'sua conta Google', uid,
    save: async f => {
      const row = {user_id: uid, id: f.id, nome: f.nome || '', dados: f, updated: f.updated || Date.now(), apagada: false, campanha_id: isUuid(f.campId) ? f.campId : null};
      if (OBR_COLS !== false) { row.resumo = resumoObr(f); row.obr_codigo = isUuid(f.obrCodigo) ? f.obrCodigo : null; }
      let r = await T().upsert(row);
      // banco sem as colunas do Owlbear (supabase.sql antigo): salva sem elas e avisa uma vez
      if (r.error && OBR_COLS !== false && /resumo|obr_codigo|PGRST204/i.test(String(r.error.message || r.error.code))) { OBR_COLS = false; delete row.resumo; delete row.obr_codigo; r = await T().upsert(row); }
      else if (r.error && r.error.code === '23505' && row.obr_codigo) { f.obrCodigo = ''; row.obr_codigo = null; r = await T().upsert(row); toast('Esta ficha tinha o código do Owlbear de outra (cópia). Crie um código novo para ela.'); }
      else if (!r.error && OBR_COLS !== false) OBR_COLS = true;
      if (r.error && r.error.code === '23503') { row.campanha_id = null; r = await T().upsert(row); toast('A campanha desta ficha não existe mais.'); }
      ok(r);
    },
    del: async (f, t) => ok(await T().upsert({user_id: uid, id: f.id, nome: f.nome || '', dados: {id: f.id}, updated: t || Date.now(), apagada: true, campanha_id: null})),
    // Só as fichas DESTA conta. Sem o filtro, o Narrador recebia também as fichas dos jogadores
    // (a regra "mestre lê as fichas da campanha" soma com "ler as próprias"), e o site as regravava como dele.
    list: async () => {
      const {data, error} = await T().select('id,dados,updated,apagada').eq('user_id', uid); if (error) throw error;
      return (data || []).map(r => ({f: {...(r.dados || {}), id: r.id}, apagada: !!r.apagada, updated: +r.updated || 0}));
    },
    // ids de fichas de OUTRAS contas que esta conta enxerga (as dos jogadores nas campanhas que ela narra)
    alheias: async () => { const {data, error} = await T().select('id').neq('user_id', uid); return error ? [] : (data || []).map(r => r.id); }
  };
}
async function saveNow() {
  clearTimeout(saveT); if (S._vazia) { refreshChars(); return; }
  const all = loadLocal(); all.fichas = all.fichas || {}; all.fichas[S.id] = S; all.atual = S.id;
  const okL = saveLocal(all);
  let okD = false, erro = '';
  if (RB) { try { await RB.save(S); okD = true; } catch (e) { console.warn(e); erro = String(e && (e.message || e.code) || ''); } }
  status(okD ? 'salvo na ' + RB.nome + ' ✓' : RB ? (faltaTabela(erro) ? ERRO_SQL : 'sem conexão: salvo neste navegador') : okL ? 'salvo neste navegador ✓' : 'não foi possível salvar (armazenamento cheio?)');
  refreshChars();
}
const fichas = () => Object.values(loadLocal().fichas || {});
// a mais nova (updated) vence; exclusões viajam pela marca "apagada"
async function syncRemote() {
  try {
    const rows = await RB.list();
    const all = loadLocal(); all.fichas = all.fichas || {}; let changed = false; const seen = new Set();
    // exclusões que não chegaram ao banco (sem internet na hora): manda de novo
    const pend = all.apagados || {};
    for (const [id, t] of Object.entries(pend)) { try { await RB.del({id}, t); delete pend[id]; changed = true; } catch (e) {} }
    // fichas de jogadores que versões antigas do site copiaram para este navegador: não são desta conta
    const alheias = new Set(await RB.alheias());
    for (const id of alheias) if (all.fichas[id]) { delete all.fichas[id]; changed = true; }
    for (const x of rows) {
      const f = x.f; if (!f || !f.id || alheias.has(f.id) || pend[f.id]) continue; seen.add(f.id);
      const loc = all.fichas[f.id];
      if (x.apagada) { if (loc && (loc.updated || 0) <= x.updated) { delete all.fichas[f.id]; changed = true; } continue; }
      if (!loc || (f.updated || 0) > (loc.updated || 0)) { all.fichas[f.id] = f; changed = true; }
      else if ((loc.updated || 0) > (f.updated || 0)) RB.save(loc).catch(() => {});
    }
    for (const f of Object.values(all.fichas)) if (!seen.has(f.id)) RB.save(f).catch(() => {});
    if (changed) { saveLocal(all); const cur = all.fichas[S.id] || Object.values(all.fichas)[0]; S = cur ? migrate(cur) : semFicha(); render(); }
    status('sincronizado com a ' + RB.nome + ' ✓'); refreshChars();
  } catch (e) {
    console.warn(e); const m = String((e && (e.message || e.code)) || '');
    status(faltaTabela(m) ? ERRO_SQL + '; por enquanto, salvo neste navegador' : 'sem conexão com o banco (' + m.slice(0, 80) + '): salvo neste navegador');
  }
}
/* ---------- Supabase + login com Google ---------- */
const CFG = window.OP_CONFIG || {};
const supaOn = () => !!(CFG.supabaseUrl && CFG.supabaseKey);
async function initSupabase() {
  const load = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = no; document.head.appendChild(el); });
  try { await load('supabase.js'); } catch (e) { try { await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js'); } catch (e2) {} }
  if (!window.supabase || !window.supabase.createClient) { status('não consegui carregar o login: salvo neste navegador'); return; }
  SB = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {auth: {flowType: 'pkce', detectSessionInUrl: true, persistSession: true}});
  const {data} = await SB.auth.getSession();
  if (location.search.includes('code=')) history.replaceState(null, '', location.pathname + location.hash);
  await onSession(data.session);
  SB.auth.onAuthStateChange((ev, ses) => { if (ev === 'SIGNED_IN' && !RB) onSession(ses); if (ev === 'SIGNED_OUT') onSession(null); });
}
async function onSession(ses) {
  if (ses && ses.user) {
    const u = ses.user, md = u.user_metadata || {};
    RB = supaBackend(SB, u.id);
    const all = loadLocal();
    if (all.dono && all.dono !== u.id) { localStorage.removeItem(LKEY); S = semFicha(); render(); } // outra pessoa usou este navegador
    const a2 = loadLocal(); a2.dono = u.id; saveLocal(a2);
    acct(`${md.avatar_url ? `<img src="${esc(md.avatar_url)}" alt="" referrerpolicy="no-referrer">` : ''}<span>${esc((md.full_name || md.name || u.email || '').split(' ')[0])}</span><button class="sm" id="bOut">Sair</button>`);
    if ($('#dlgLogin').open) $('#dlgLogin').close();
    await syncRemote(); await inimSync(); keepScroll(render);
    await handleInvite();
    if (route() === 'campanhas') enterCamp();
  } else {
    RB = null;
    acct(`<button class="sm pri" id="bIn">Entrar com Google</button>`);
    if (!localStorage.getItem('op-semconta') || localStorage.getItem('op-convite')) $('#dlgLogin').showModal();
    CAMPS = null; campTimer(false);
    status('sem conta: salvo só neste navegador');
  }
}
function acct(h) { const el = $('#acct'); el.innerHTML = h; el.classList.remove('hidden'); }
async function loginGoogle() {
  if (!SB) { toast('O login ainda está carregando. Tente de novo em instantes.'); return; }
  const {error} = await SB.auth.signInWithOAuth({provider: 'google', options: {redirectTo: location.origin + location.pathname}});
  if (error) toast('O login falhou: ' + error.message);
}
async function logout() {
  await saveNow(); await SB.auth.signOut();
  localStorage.removeItem(LKEY); inimSair(); S = semFicha(); render(); refreshChars(); status('você saiu da conta');
}
function refreshChars() {
  const fs = fichas(); if (!S._vazia && !fs.find(f => f.id === S.id)) fs.push(S);
  fs.sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
  $('#charSel').innerHTML = fs.map(f => `<option value="${esc(f.id)}" ${f.id === S.id ? 'selected' : ''}>${esc(f.nome || 'Sem nome')}</option>`).join('') || '<option value="" selected disabled>Nenhuma ficha</option>';
  for (const id of ['bDup', 'bDelTop']) { const b = $('#' + id); if (b) b.disabled = !!S._vazia; }
}
function delFicha(id) {
  const all = loadLocal(); all.fichas = all.fichas || {};
  const f = all.fichas[id] || (S.id === id ? S : null); if (!f) return;
  delete all.fichas[id];
  // a marca de exclusão fica guardada até o banco confirmar; senão a ficha voltava no próximo login
  const t = Date.now(); if (RB) { all.apagados = all.apagados || {}; all.apagados[id] = t; }
  if (RB) RB.del(f, t).then(() => { const a = loadLocal(); if (a.apagados) { delete a.apagados[id]; saveLocal(a); } }).catch(() => {});
  if (S.id === id) { const rest = Object.values(all.fichas); S = rest[0] ? migrate(rest[0]) : semFicha(); all.atual = S.id; }
  saveLocal(all); render(); refreshChars(); toast('Ficha “' + (f.nome || 'sem nome') + '” excluída.');
}
