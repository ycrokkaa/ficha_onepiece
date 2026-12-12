/* ================= INÍCIO ================= */
function vHome() {
  const fs = fichas(); if (!S._vazia && !fs.find(f => f.id === S.id) && S.updated) fs.push(S);
  fs.sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const cards = fs.map(f => { const r = calcOf(f); if (!r) return ''; const {s, c} = r;
    return `<article class="fc ${s.id === S.id ? 'on' : ''}"><div class="fcimg">${s.imagem ? `<img src="${esc(s.imagem)}" alt="">` : '<span>☠</span>'}</div>
      <div class="fcb"><b>${esc(s.nome || 'Sem nome')}</b><small>${esc(s.classes.map(x => x.est + ' ' + x.nivel).join(' / '))} · ${esc(s.especie)}</small>
      <small>PV ${c.pvAtual}/${c.pvMax} · PP ${c.ppAtual}/${c.ppMax}${s.recompensa ? ' · ฿ ' + esc(s.recompensa) : ''}${s.campId && CINFO[s.campId] ? ' · ' + esc(CINFO[s.campId].nome) : ''}</small>
      <div class="row" style="gap:6px;margin-top:8px"><button class="sm pri" data-act="hAbrir" data-id="${esc(s.id)}">Abrir</button><button class="sm ghost" data-act="hDup" data-id="${esc(s.id)}">Duplicar</button><button class="sm ghost" data-act="hDel" data-id="${esc(s.id)}">Excluir</button></div></div></article>`; }).join('');
  const login = supaOn() && !RB;
  return `<div class="home">
  <section class="hero"><span class="hkanji" aria-hidden="true">☠</span>
    <h2>Ficha <span class="amp">OP</span> RPG</h2><p>Monte sua ficha automatizada pelo Livro do Jogador 2.1 ou reúna sua tripulação numa campanha.</p>
    <div class="choices">
      <button class="choice" data-act="hNova"><span class="ck" aria-hidden="true">⚓</span><b>Criar ficha</b><small>PV, PP, CR, CDs, perícias e lembretes de nível calculados sozinhos.</small></button>
      <button class="choice ind" data-act="hCamp"><span class="ck" aria-hidden="true">🧭</span><b>Criar campanha</b><small>Você vira o Narrador, convida por link e tem o escudo.</small></button>
    </div>
    ${login ? `<p class="note" style="margin-top:14px">Entre com o Google para salvar na sua conta e usar campanhas. <button class="sm pri" id="bIn">Entrar com Google</button></p>` : ''}</section>
  <section class="p"><h2>Minhas fichas <small>${fs.length}</small></h2>
    ${cards ? `<div class="fcgrid">${cards}</div>` : '<p class="note">Você não tem nenhuma ficha. Tudo bem ficar assim: crie uma quando quiser em Criar ficha.</p>'}</section></div>`;
}

/* ================= TEMAS ================= */
const TEMAS = [
  {id: 'grandline', nome: 'Grand Line', k: '⚓', d: 'O padrão: mar azul vivo, papel de cartaz de procurado, vermelho e amarelo-palha, corda e ondas no cabeçalho.', pad: 'Ondas, corda e rosa dos ventos'},
  {id: 'washi', nome: 'Papel Claro', k: '紙', d: 'Papel claro e tinta escura com vermelho. Pode seguir o claro ou escuro do aparelho.', pad: 'Ondas seigaiha'},
  {id: 'noite', nome: 'Noite Sem Lua', k: '夜', d: 'Preto profundo, carmesim e um céu estrelado. Feito para sessões de madrugada.', pad: 'Estrelas'},
  {id: 'fofo', nome: 'Sakura Fofinho', k: '桜', d: 'Rosa, florzinhas de sakura e estrelinhas, cantos bem redondos e letras gordinhas.', pad: 'Sakuras e estrelinhas'},
  {id: 'yozakura', nome: 'Noite Rosa', k: '兎', d: 'Preto com rosa neon, letra de terminal, coraçõezinhos em pixel e margaridas.', pad: 'Corações em pixel e margaridas'},
  {id: 'caverna', nome: 'Cachoeira Luminosa', k: '滝', d: 'Caverna escura com água azul que brilha, vaga-lumes, cristais e ondas que se mexem.', pad: 'Ondas, cristais e vaga-lumes'},
  {id: 'violeta', nome: 'Céu Violeta', k: '星', d: 'Preto com roxo e lilás que brilha: estrelas cadentes, lótus e vitórias-régias.', pad: 'Estrelas cadentes e lótus'},
  {id: 'contraste', nome: 'Alto contraste', k: '視', d: 'Preto, branco e amarelo, bordas grossas e sem padrões. Para leitura fácil.', pad: 'Sem padrão'}
];
const temaAtual = () => document.documentElement.getAttribute('data-tema') || 'grandline';
const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
function aplicaTema(id, modo) {
  const el = document.documentElement; el.setAttribute('data-tema', id); carregaFonte(id);
  if (modo !== undefined) { try { modo ? localStorage.setItem('op-modo', modo) : localStorage.removeItem('op-modo'); } catch (e) {} }
  const m = lsGet('op-modo');
  if (id === 'washi' && m) el.setAttribute('data-theme', m); else el.removeAttribute('data-theme');
  try { localStorage.setItem('op-tema', id); } catch (e) {}
  const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = getComputedStyle(el).getPropertyValue('--hd').trim() || '#0a4f8c';
}
function vTemas() {
  TEMAS.forEach(t => carregaFonte(t.id));
  const cur = temaAtual(), modo = lsGet('op-modo');
  return `<div class="grid"><section class="p c12"><h2>Temas <small>muda só a aparência; suas fichas não mudam</small></h2>
    <p class="note" style="margin:-4px 0 14px">A escolha fica salva neste aparelho. Nenhum tema usa arte, logotipo ou fonte oficial de One Piece.</p>
    <div class="themes">${TEMAS.map(t => `<button class="tcard ${t.id === cur ? 'on' : ''}" data-tema="${t.id}" data-act="temaUsar" data-id="${t.id}" aria-pressed="${t.id === cur}">
      <div class="tprev"><i aria-hidden="true">${t.k}</i><b>Pirata</b><small style="position:relative;font-size:12px;opacity:.8">${esc(t.pad)}</small></div>
      <div class="tbody"><div class="tmini"><span class="big">25</span><div class="bar"><i style="width:72%"></i></div></div>
        <div class="tmini"><span class="big">12</span><div class="bar pe"><i style="width:45%"></i></div></div>
        <span class="tname">${esc(t.nome)}</span><span class="tdesc">${esc(t.d)}</span>
        <span class="tbtn">${t.id === cur ? 'Em uso ✓' : 'Usar este tema'}</span></div></button>`).join('')}</div></section>
    ${cur === 'washi' ? `<section class="p c12"><h2>Claro ou escuro</h2><div class="row" style="align-items:center">
      ${[['', 'Automático (segue o aparelho)'], ['light', 'Sempre claro'], ['dark', 'Sempre escuro']].map(([v, l]) => `<button class="sm ${modo === v ? 'pri' : 'ghost'}" data-act="temaModo" data-v="${v}">${l}</button>`).join('')}</div></section>` : ''}</div>`;
}
