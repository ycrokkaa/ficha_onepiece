/* ================= COMPANHEIROS ================= */
// Animal Vinculado (Adestrador, p135): CR do dono, metade do PV máximo, proficiência do dono, 1d4 + mod.
const passoDado = (d, n) => PASSO_DADO[Math.min(PASSO_DADO.length - 1, Math.max(0, PASSO_DADO.indexOf(d) + n))];
function compBlank(tipo) { return {id: uid(), tipo, n: tipo === 'animal' ? 'Animal Vinculado' : 'Companheiro', modelo: '', FOR: 10, DES: 10, CON: 10, tamanho: 'Médio', desl: '9 metros', voo: '-', nado: '', atkAtr: 'FOR', treinos: [], dano: 0, temp: 0, cr: 10, pvMax: 10, prof: 2, atk: '', danoTxt: '', custo: 0, notas: '', img: '', token: '', ativa: false, autonoma: false}; }
function compCalc(x) {
  if (x.tipo === 'animal') {
    const nPB = x.treinos.filter(t => t === 'Poder Bruto').length;
    const nSN = x.treinos.filter(t => t === 'Super Nutrição').length;
    const ti = Math.min(TAMANHOS.indexOf('Enorme'), TAMANHOS.indexOf(x.tamanho) + nSN);
    const m = mod(x[x.atkAtr] || 10);
    const dado = passoDado('1d4', nPB);
    return {pvMax: Math.floor(C.pvMax / 2), cr: C.cr, prof: C.prof, atk: m + C.prof, dano: dado + (m ? ' ' + sg(m) : ''), tamanho: TAMANHOS[ti], ini: C.ini,
      salv: {FOR: mod(x.FOR) + C.prof, DES: mod(x.DES) + C.prof, CON: mod(x.CON) + C.prof, SAB: C.salv.SAB.t, VON: C.salv.VON.t, PRE: C.salv.PRE.t},
      fonte: 'PV = metade do seu PV máximo; CR = a sua; ataque = mod. ' + x.atkAtr + ' do animal + sua proficiência; dano ' + dado + ' + mod. (p135)'};
  }
  if (x.tipo === 'criatura') {
    const c = DATA.criaturas.find(y => y.nome === x.modelo) || {};
    return {pvMax: c.pv || num(x.pvMax), cr: c.cr || num(x.cr), prof: c.prof || '', atk: x.atk, dano: x.danoTxt, tamanho: c.tamanho || x.tamanho, ini: mod((c.atr || {}).DES || 10), salv: null, fonte: 'Ficha do livro, p' + (c.p || '?') + ' (não escala com o nível)'};
  }
  if (x.tipo === 'heroi') {   // Mestre do Harém (EC16–17): CR, PV e dano da tabela; o resto é igual ao do Herói
    const k = COMP_HEROI[x.modelo] || COMP_HEROI.Healer;
    return {pvMax: Math.max(1, Math.floor(C.pvMax * k.pv)), cr: k.cr, prof: C.prof, atk: C.prof + C.A[C.prim].m, dano: k.dano, tamanho: x.tamanho, ini: C.ini, salv: null,
      fonte: `${x.modelo}: ${{0.5: 'metade do', 1: 'igual ao', 2: 'dobro do'}[k.pv]} seu PV, deslocamento ${k.desl}, ${k.eq}, vantagem na Salvaguarda de ${ATRN[k.v]}. Ataque = sua proficiência + mod. ${C.prim} (${pgTx('EC16')})`};
  }
  return {pvMax: num(x.pvMax), cr: num(x.cr), prof: x.prof, atk: x.atk, dano: x.danoTxt, tamanho: x.tamanho, ini: '', salv: null, fonte: 'valores digitados'};
}
function imgSlot(i, k, url, label) {
  return `<div class="islot" tabindex="0" data-pastei="${i}" data-k="${k}" aria-label="${label}: clique e cole com Ctrl+V">
    ${url ? `<img src="${esc(url)}" alt="${label}">` : `<span class="note">${label}<br>clique e Ctrl+V, ou envie</span>`}
    <div class="row" style="gap:4px;margin-top:4px"><label class="filebtn sm">Enviar<input type="file" accept="image/*" class="hidden" data-imgi="${i}" data-k="${k}"></label>
    ${url ? `<button class="sm ghost" data-act="copiaImg" data-i="${i}" data-k="${k}">Copiar</button><button class="sm ghost" data-act="rmImgC" data-i="${i}" data-k="${k}">Remover</button>` : ''}</div></div>`;
}
function compCard(x, i) {
  const k = compCalc(x), P = 'comp.' + i, pvAt = Math.max(0, k.pvMax - num(x.dano));
  const nTreinos = Math.floor(C.N / 2);
  return `<article class="icard ${x.ativa ? 'on' : ''}"><div class="ihead"><b>${esc(x.n || 'Companheiro')}</b>${x.ativa ? `<span class="tag red">● INVOCADA${x.autonoma ? ' com Autonomia' : ''}</span>` : ''}
      <span class="row" style="gap:4px;margin-left:auto">${x.ativa ? `<button class="sm ghost" data-act="dispensar" data-i="${i}">Dispensar</button>` : `<button class="sm pri" data-act="invocar" data-i="${i}">Invocar${num(x.custo) ? ' · ' + num(x.custo) : ''}</button><button class="sm ghost" data-act="invocar" data-aut="1" data-i="${i}">Invocar com Autonomia${num(x.custo) ? ' · ' + num(x.custo) : ''}</button>`}
      <button class="del" data-act="rmComp" data-i="${i}" aria-label="Remover companheiro">×</button></span></div>
    <div class="row" style="align-items:flex-start;gap:12px">
      <div class="imgs">${imgSlot(i, 'img', x.img, 'Aparência')}${imgSlot(i, 'token', x.token, 'Token')}</div>
      <div style="flex:1 1 280px">
        <div class="row"><label style="flex:2 1 160px">Nome${inp(P + '.n', 'text', 'data-r="names"')}</label>
          ${x.tipo === 'animal' ? `<label>Animal ${pg(135)}${sel(P + '.modelo', [['', '— tabela —'], ...DATA.animalVinculado.animais.map(a => a.nome)], 'data-act-sel="animal" data-i="' + i + '"')}</label>` : ''}
          <label style="flex:0 1 110px">PP para invocar${inp(P + '.custo', 'number', 'min="0" data-r')}</label></div>
        <div class="istats" style="margin-top:8px">
          <div class="stat"><span>PV</span><b>${pvAt} / ${k.pvMax}</b>${bar(pvAt, k.pvMax)}<label>Dano${inp(P + '.dano', 'number', 'min="0" data-r')}</label></div>
          <div class="stat"><span>CR</span><b>${k.cr}</b></div>
          <div class="stat"><span>Ataque</span><b>${typeof k.atk === 'number' ? sg(k.atk) : esc(k.atk || '—')}</b><small class="src">${esc(k.dano || '')}</small></div>
          <div class="stat"><span>Tamanho</span><b style="font-size:18px">${esc(k.tamanho)}</b></div></div>
        <p class="note" style="margin-top:6px">${esc(k.fonte)}</p>
        ${x.tipo === 'animal' ? `<div class="row" style="margin-top:6px">${['FOR', 'DES', 'CON'].map(a => `<label style="flex:0 1 80px">${a}${inp(P + '.' + a, 'number', 'data-r')}</label>`).join('')}<label style="flex:0 1 120px">Atributo do ataque${sel(P + '.atkAtr', ['FOR', 'DES'], 'data-r')}</label></div>
          <p class="note">Salvaguardas: ${Object.entries(k.salv).map(([a, v]) => a + ' ' + sg(v)).join(' · ')} · deslocamento ${esc(x.desl)}${x.voo && x.voo !== '-' ? ' · voo ' + esc(x.voo) : ''} · nado ${esc(x.nado || '—')}</p>
          <h3 style="font-size:14px;margin:8px 0 4px">Treinamento Animal <small class="note">${x.treinos.length} de ${nTreinos} (um a cada nível par)</small></h3>
          <div class="row" style="gap:6px">${x.treinos.map((t, j) => `<span class="chip">${esc(t)} <button class="del" data-act="rmTreinoA" data-i="${i}" data-j="${j}" aria-label="Remover treino">×</button></span>`).join('')}
          <select data-act-sel="treinoA" data-i="${i}" aria-label="Adicionar treino"><option value="">+ treino</option>${DATA.animalVinculado.regras.map(r => `<option title="${esc(r.texto)}">${esc(r.nome)}</option>`).join('')}</select></div>`
        : x.tipo === 'livre' ? `<div class="row" style="margin-top:6px"><label style="flex:0 1 90px">PV máx.${inp(P + '.pvMax', 'number', 'data-r')}</label><label style="flex:0 1 80px">CR${inp(P + '.cr', 'number', 'data-r')}</label><label style="flex:0 1 90px">Ataque${inp(P + '.atk', 'text', 'data-r')}</label><label>Dano${inp(P + '.danoTxt', 'text', 'data-r')}</label><label style="flex:0 1 110px">Tamanho${sel(P + '.tamanho', TAMANHOS, 'data-r')}</label></div>`
        : x.tipo === 'heroi' ? `<p>${ecChip('EC16')}</p>`
        : `<details class="src"><summary>Ficha do livro</summary>${txt((DATA.criaturas.find(c => c.nome === x.modelo) || {}).texto)}</details>`}
        <label style="margin-top:6px">Notas${ta(P + '.notas')}</label></div></div></article>`;
}
function vComp() {
  return `<div class="grid"><section class="p c12"><h2>Companheiros <small>animal vinculado, criaturas do livro ou do zero</small></h2>
    <div class="row"><button class="sm pri" data-act="addComp" data-t="animal">+ Animal Vinculado (Adestrador)</button>
      ${DATA.criaturas.map((c, j) => `<button class="sm ghost" data-act="addComp" data-t="criatura" data-j="${j}">+ ${esc(c.nome)} ${pg(c.p)}</button>`).join('')}
      ${exTipos(S).includes('harem') ? Object.keys(COMP_HEROI).filter(k => !S.comp.some(x => x.tipo === 'heroi' && x.modelo === k)).map(k => `<button class="sm pri" data-act="addComp" data-t="heroi" data-k="${k}">+ ${k} (Herói) ${pg('EC16')}</button>`).join('') : ''}
      <button class="sm ghost" data-act="addComp" data-t="livre">+ Do zero</button></div>
    <p class="note" style="margin-top:6px">O Animal Vinculado acompanha seu nível sozinho: PV, CR e proficiência vêm da sua ficha. Imagens: clique no quadro e cole com Ctrl+V, ou envie um arquivo; elas são reduzidas antes de salvar.</p></section>
    <section class="c12" style="display:flex;flex-direction:column;gap:14px">${S.comp.map(compCard).join('') || '<p class="note p">Nenhum companheiro ainda.</p>'}</section></div>`;
}
