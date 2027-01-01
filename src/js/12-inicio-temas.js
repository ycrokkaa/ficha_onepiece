/* ================= INÍCIO ================= */
function vHome() {
  const fs = fichas(); if (!S._vazia && !fs.find(f => f.id === S.id) && S.updated) fs.push(S);
  fs.sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const cards = fs.map(f => { const r = calcOf(f); if (!r) return ''; const {s, c} = r;
    return `<article class="fc ${s.id === S.id ? 'on' : ''}">${s.imagem ? `<div class="fcimg"><img src="${esc(s.imagem)}" alt=""></div>` : arteEmblema(s.classes[0].est) ? `<div class="fcimg emb"><img src="${arteEmblema(s.classes[0].est)}" alt=""></div>` : '<div class="fcimg"><span>☠</span></div>'}
      <div class="fcb"><b>${esc(s.nome || 'Sem nome')}</b><small>${esc(s.classes.map(x => x.est + ' ' + x.nivel).join(' / '))} · ${esc(s.especie)}</small>
      <small>PV ${c.pvAtual}/${c.pvMax} · PP ${c.ppAtual}/${c.ppMax}${s.recompensa ? ' · ฿ ' + esc(s.recompensa) : ''}${s.campId && CINFO[s.campId] ? ' · ' + esc(CINFO[s.campId].nome) : ''}</small>
      <div class="row" style="gap:6px;margin-top:8px"><button class="sm pri" data-act="hAbrir" data-id="${esc(s.id)}">Abrir</button><button class="sm ghost" data-act="hDup" data-id="${esc(s.id)}">Duplicar</button><button class="sm ghost" data-act="hDel" data-id="${esc(s.id)}">Excluir</button></div></div></article>`; }).join('');
  const faixa = (img, solta, h, p, act) => `<article class="faixa"><figure class="${solta ? 'solta' : 'inteira'}"><img class="cena" src="img/${img}.webp" alt="" loading="lazy"></figure><h3>${h}</h3><p>${p}</p>${act}</article>`;
  return `<div class="home">
  <section class="hero heroimg"><h2>One Piece RPG</h2><p>Crie seu pirata e deixe a ficha fazer as contas enquanto você joga.</p>
    <div class="hbtns"><button class="pri" data-act="hNova">Criar ficha</button><button data-act="hCamp">Criar campanha</button></div></section>
  <section class="p"><h2>Minhas fichas <small>${fs.length}</small></h2>
    ${cards ? `<div class="fcgrid">${cards}</div>` : '<p class="note">Você ainda não tem nenhuma ficha. Crie uma quando quiser em Criar ficha.</p>'}</section>
  <div class="faixas">
    ${faixa('cena-dado', true, 'A ficha faz a conta', 'PV, PP, CR, CDs, perícias e custo de Técnica mudam sozinhos quando você sobe de nível ou ganha uma habilidade.', '<button data-act="hNova">Criar ficha</button>')}
    ${faixa('cena-tripulacao', true, 'A tripulação numa campanha', 'O Narrador manda um link, e as fichas do grupo aparecem juntas no escudo, com PV, PP e condições.', '<button data-act="hCamp">Abrir campanhas</button>')}
    ${faixa('cena-mapa', false, 'O livro à mão', 'Busque qualquer regra do Livro do Jogador e do Guia do Narrador. Cada trecho mostra a página.', '<button data-act="hGuia">Abrir o guia</button>')}
  </div></div>`;
}

/* ================= TEMAS ================= */
const TEMAS = [
  {id: 'novomundo', nome: 'Novo Mundo', k: '', d: 'O padrão: mar fundo, creme de vela, palha e a fita vermelha do chapéu, com as artes dos livros.', pad: 'Lápis de cor'},
  {id: 'grandline', nome: 'Grand Line', k: '⚓', d: 'Claro: mar azul vivo, papel de cartaz de procurado, vermelho e amarelo-palha, corda e ondas no cabeçalho.', pad: 'Ondas, corda e rosa dos ventos'},
  {id: 'washi', nome: 'Papel Claro', k: '紙', d: 'Papel claro e tinta escura com vermelho. Pode seguir o claro ou escuro do aparelho.', pad: 'Ondas seigaiha'},
  {id: 'noite', nome: 'Noite Sem Lua', k: '夜', d: 'Preto profundo, carmesim e um céu estrelado. Feito para sessões de madrugada.', pad: 'Estrelas'},
  {id: 'fofo', nome: 'Sakura Fofinho', k: '桜', d: 'Rosa, florzinhas de sakura e estrelinhas, cantos bem redondos e letras gordinhas.', pad: 'Sakuras e estrelinhas'},
  {id: 'yozakura', nome: 'Noite Rosa', k: '兎', d: 'Preto com rosa neon, letra de terminal, coraçõezinhos em pixel e margaridas.', pad: 'Corações em pixel e margaridas'},
  {id: 'caverna', nome: 'Cachoeira Luminosa', k: '滝', d: 'Caverna escura com água azul que brilha, vaga-lumes, cristais e ondas que se mexem.', pad: 'Ondas, cristais e vaga-lumes'},
  {id: 'violeta', nome: 'Céu Violeta', k: '星', d: 'Preto com roxo e lilás que brilha: estrelas cadentes, lótus e vitórias-régias.', pad: 'Estrelas cadentes e lótus'},
  {id: 'contraste', nome: 'Alto contraste', k: '視', d: 'Preto, branco e amarelo, bordas grossas e sem padrões. Para leitura fácil.', pad: 'Sem padrão'}
];
const temaAtual = () => document.documentElement.getAttribute('data-tema') || 'novomundo';
const lsGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
function aplicaTema(id, modo) {
  const el = document.documentElement; el.setAttribute('data-tema', id); carregaFonte(id);
  if (modo !== undefined) { try { modo ? localStorage.setItem('op-modo', modo) : localStorage.removeItem('op-modo'); } catch (e) {} }
  const m = lsGet('op-modo');
  if (id === 'washi' && m) el.setAttribute('data-theme', m); else el.removeAttribute('data-theme');
  try { localStorage.setItem('op-tema', id); } catch (e) {}
  const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = getComputedStyle(el).getPropertyValue('--hd').trim() || '#091523';
}
function vTemas() {
  TEMAS.forEach(t => carregaFonte(t.id));
  const cur = temaAtual(), modo = lsGet('op-modo');
  return `<div class="grid"><section class="p c12"><h2>Escolha um tema</h2>
    <p class="note" style="margin:-4px 0 14px">A escolha fica salva neste aparelho.</p>
    <div class="themes">${TEMAS.map(t => `<button class="tcard ${t.id === cur ? 'on' : ''}" data-tema="${t.id}" data-act="temaUsar" data-id="${t.id}" aria-pressed="${t.id === cur}">
      <div class="tprev"><i aria-hidden="true">${t.k}</i><b>Pirata</b><small style="position:relative;font-size:12px;opacity:.8">${esc(t.pad)}</small></div>
      <div class="tbody"><div class="tmini"><span class="big">25</span><div class="bar"><i style="width:72%"></i></div></div>
        <div class="tmini"><span class="big">12</span><div class="bar pe"><i style="width:45%"></i></div></div>
        <span class="tname">${esc(t.nome)}</span><span class="tdesc">${esc(t.d)}</span>
        <span class="tbtn">${t.id === cur ? 'Em uso ✓' : 'Usar este tema'}</span></div></button>`).join('')}</div></section>
    ${cur === 'washi' ? `<section class="p c12"><h2>Claro ou escuro</h2><div class="row" style="align-items:center">
      ${[['', 'Automático (segue o aparelho)'], ['light', 'Sempre claro'], ['dark', 'Sempre escuro']].map(([v, l]) => `<button class="sm ${modo === v ? 'pri' : 'ghost'}" data-act="temaModo" data-v="${v}">${l}</button>`).join('')}</div></section>` : ''}</div>`;
}
