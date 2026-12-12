/* ================= FICHA COMPLETA DO INIMIGO (bloco detalhado, janela e rolagens) ================= */
const ATR_NOME = {forca: 'FOR', destreza: 'DES', constituicao: 'CON', sabedoria: 'SAB', vontade: 'VON', presenca: 'PRE'};
const fmtN = v => num(v).toLocaleString('pt-BR');
// "Golpe (Técnica de Combate – 4º Grau | Custo: 6 PP | 5/dia)" -> nome + etiquetas
function partesNome(n) {
  const m = String(n || '').match(/^(.*?)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/);
  if (!m || !/Técnica|Custo|Recarga|\/dia|Ações Lendárias|Ação/i.test(m[2])) return {nome: n || '', tags: []};
  return {nome: m[1], tags: m[2].split('|').map(s => s.trim()).filter(Boolean)};
}
// lê o texto de uma ação: ataque, alcance, dano, CD, área
function lerAcao(t) {
  t = String(t || '');
  const r = {};
  const a = t.match(/([+\-−]\d+)\s*para atingir/i); if (a) r.atk = +a[1].replace('−', '-');
  if (/Ataque\s+Corpo a Corpo(?: com Arma)?:/i.test(t)) r.tipo = 'Corpo a corpo'; else if (/Ataque\s+(?:com Arma\s+)?(?:à|a) Distância(?: com Arma)?:/i.test(t)) r.tipo = 'À distância';
  const al = t.match(/alcance (?:de )?([\d,]+ metros?)/i); if (al && r.tipo) r.alc = al[1];
  const di = t.match(/distância ([\d,\/]+ (?:metros?|m))/i); if (di) r.dist = di[1];
  const alvo = t.match(/\b(um alvo|uma criatura|até \w+ (?:alvos|criaturas)|\w+ alvos)\b/i); if (alvo && r.tipo) r.alvo = alvo[1];
  const ar = t.match(/Efeito em área,?\s*alcance de ([^.]+?)(?:\.|$)/i); if (ar) r.area = ar[1].trim();
  r.danos = [...t.matchAll(/(\d+)\s*\((\d+d\d+(?:\s*[+\-]\s*\d+)?)\)\s*(?:pontos\s+)?(?:de\s+dano\s+)?(?:de\s+)?([A-ZÀ-Ú][a-zà-ú]+(?:\s+ou\s+[A-ZÀ-Ú][a-zà-ú]+|,\s*[A-ZÀ-Ú][a-zà-ú]+)*)?/g)]
    .map(m => ({med: +m[1], dados: m[2].replace(/\s+/g, ''), tipo: m[3] && !/^(Toda|Se|Até|Em|Ao|O|A|Uma|Um)$/.test(m[3]) ? m[3] : ''}));
  r.cds = [...t.matchAll(/Salvaguarda de ([A-Za-zÀ-ú]+)(?: com [A-Za-zÀ-ú]+)? CD (\d+)/gi)].map(m => ({atr: m[1], cd: +m[2]}));
  const esc2 = t.match(/CD (\d+) para escapar/i); if (esc2) r.escapar = +esc2[1];
  return r;
}
const linhasAcao = t => esc(t || '').replace(/(^|\n)(Acerto|Efeito|Dano|Falha|Sucesso):/g, '$1<b>$2:</b>').replace(/\n/g, '<br>');
function rolarDados(expr) {
  const m = String(expr).replace(/\s+/g, '').match(/^(\d+)d(\d+)([+\-]\d+)?$/); if (!m) return null;
  const q = Math.min(200, +m[1]), d = +m[2], b = +(m[3] || 0); const rs = Array.from({length: q}, () => 1 + Math.floor(Math.random() * d));
  return {total: rs.reduce((a, x) => a + x, 0) + b, rs, b};
}
function cartaoAcao(x, secao, iid) {
  const {nome, tags} = partesNome(x.n), r = lerAcao(x.t), id = 'r' + Math.random().toString(36).slice(2, 8);
  const chips = [];
  if (r.atk !== undefined) chips.push(`<span class="chip">${sg(r.atk)} para atingir</span>`);
  if (r.tipo) chips.push(`<span class="chip plain">${esc([r.tipo, r.alc || r.dist, r.alvo].filter(Boolean).join(' · '))}</span>`);
  if (r.area) chips.push(`<span class="chip plain">Área: ${esc(r.area)}</span>`);
  r.danos.forEach((d, k) => chips.push(`<span class="chip dano">${k ? '+ ' : ''}${d.med} (${esc(d.dados)})${d.tipo ? ' ' + esc(d.tipo) : ''}</span>`));
  r.cds.forEach(c => chips.push(`<span class="chip cd">CD ${c.cd} ${esc(c.atr)}</span>`));
  if (r.escapar) chips.push(`<span class="chip cd">escapar CD ${r.escapar}</span>`);
  const roll = (r.atk !== undefined ? `<button class="sm ghost" data-roll="atk" data-crit="1" data-v="${r.atk}" data-out="${id}" data-l="${esc(nome)}">Rolar ataque</button>` : '') +
    r.danos.map((d, k) => `<button class="sm ghost" data-roll="dano" data-v="${esc(d.dados)}" data-out="${id}" data-l="${esc(nome)}${d.tipo ? ' (' + esc(d.tipo) + ')' : ''}">Rolar ${esc(d.dados)}</button>`).join('');
  return `<div class="acao ${secao}"><div class="acao-h"><b>${esc(nome) || '<i>regra</i>'}</b>${tags.map(t => `<span class="tag ${/Custo/.test(t) ? 'red' : /Recarga|dia/.test(t) ? 'ind' : ''}">${esc(t)}</span>`).join('')}</div>
    ${chips.length ? `<div class="chips acao-c">${chips.join('')}</div>` : ''}<p>${linhasAcao(x.t)}</p>
    ${roll ? `<div class="row acao-r">${roll}<output id="${id}" class="rollout" aria-live="polite"></output></div>` : ''}</div>`;
}
// bloco completo, igual em todo lugar (lista, combate e janela)
function blocoInim(e, best) {
  const nome = best ? e.nome : e.n, org = best ? e : e.origem;
  const prof = e.prof === '' || e.prof == null ? null : num(String(e.prof).replace('+', ''));
  const xp = e.xp ?? (e.nd !== '' && e.nd != null ? xpDoND(e.nd) : null);
  const temAtr = Object.keys(e.atr || {}).length;
  const car = e.carac || [], achar = re => car.find(x => re.test(x.n));
  const salvTxt = (achar(/^Salvaguarda/) || {}).t || '', salv = {};
  salvTxt.split(',').forEach(p => { const m = p.trim().match(/^(\S+)\s*([+\-−]\d+)/); if (m && ATR_NOME[normK(m[1])]) salv[ATR_NOME[normK(m[1])]] = +m[2].replace('−', '-'); });
  const sentidos = (achar(/^Sentidos/) || {}).t || '', pas = (sentidos.match(/Percep[cç][aã]o [Pp]assiva\s*(\d+)/) || [])[1];
  const pericias = ((achar(/^Per[ií]cia/) || {}).t || '').replace(/\.$/, '').split(/,\s*/).filter(Boolean);
  const outrasCar = car.filter(x => !/^(Salvaguarda|Sentidos|Per[ií]cia|Tamanho|Categoria de Tamanho)/.test(x.n));
  const ini = temAtr ? modA(e.atr.DES) : null;
  const est = (l, v, s) => v === null || v === undefined || v === '' ? '' : `<div class="est"><small>${l}</small><b>${v}</b>${s ? `<span>${s}</span>` : ''}</div>`;
  const pvMed = (() => { const m = String(e.pvDados || '').replace(/\s/g, '').match(/^(\d+)d(\d+)([+\-]\d+)?$/); return m ? Math.floor(+m[1] * (+m[2] + 1) / 2) + +(m[3] || 0) : null; })();
  const secs = SECOES_INIM.slice(1).filter(([k]) => (e[k] || []).length);
  return `<div class="bloco">
    <div class="bmeta">${esc([e.tipo === 'objeto' ? 'Objeto' : 'Criatura', e.tamanho, e.grupo].filter(Boolean).join(' · '))}${org && org.p ? ` · ${LIVROS[org.livro] || ''} ${pg(org.p)}` : ''}${(org && org.livro === 'mi') ? ' <span class="tag">playtest</span>' : ''}</div>
    <div class="ests">${est('ND', e.nd !== '' && e.nd != null ? esc(e.nd) : null, xp != null ? fmtN(xp) + ' XP' : '')}${est('CR', e.cr !== '' && e.cr != null ? esc(e.cr) : null)}
      ${est('PV', e.pv !== '' && e.pv != null ? fmtN(e.pv) : null, e.pvDados ? esc(e.pvDados) + (pvMed !== null && pvMed !== num(e.pv) ? ` (média ${pvMed})` : '') : '')}${est('PP', num(e.pp) ? num(e.pp) : null)}
      ${est('Prof.', prof !== null ? sg(prof) : null)}${est('CD', num(e.cd) ? num(e.cd) : null, 'das técnicas')}${est('Iniciativa', ini !== null ? sg(ini) : null, 'd20 + DES')}
      ${est('Percepção passiva', pas || null)}</div>
    ${e.desl || e.outrosDesl ? `<p class="bdesl"><b>Deslocamento:</b> ${esc([e.desl, e.outrosDesl].filter(Boolean).join(', '))}</p>` : ''}
    ${temAtr ? `<table class="tatr"><tr><th></th>${ATR.map(a => `<th>${a}</th>`).join('')}</tr>
      <tr><th>Valor</th>${ATR.map(a => `<td><b>${num(e.atr[a])}</b></td>`).join('')}</tr>
      <tr><th>Mod.</th>${ATR.map(a => `<td>${sg(modA(e.atr[a]))}</td>`).join('')}</tr>
      <tr><th>Salvag.</th>${ATR.map(a => `<td class="${salv[a] !== undefined ? 'prof' : ''}"><button class="lnk" data-roll="atk" data-v="${salv[a] ?? modA(e.atr[a])}" data-l="Salvaguarda de ${ATRN[a]}" title="Rolar salvaguarda">${sg(salv[a] ?? modA(e.atr[a]))}</button></td>`).join('')}</tr></table>
      ${Object.keys(salv).length ? '<p class="note">Salvaguardas destacadas: proficientes (texto do livro). As outras usam só o modificador.</p>' : ''}` : ''}
    ${pericias.length ? `<p><b>Perícias:</b> ${pericias.map(p => { const m = p.match(/^(.*?)\s*([+\-−]\d+)$/); return m ? `<button class="chip plain lnkchip" data-roll="atk" data-v="${+m[2].replace('−', '-')}" data-l="${esc(m[1])}" title="Rolar">${esc(p)}</button>` : `<span class="chip plain">${esc(p)}</span>`; }).join(' ')}</p>` : ''}
    ${sentidos ? `<p><b>Sentidos:</b> ${esc(sentidos)}</p>` : ''}
    ${outrasCar.map(x => `<p><b>${esc(x.n)}:</b> ${txt(x.t)}</p>`).join('')}
    ${secs.map(([k, t]) => `<h4>${t}</h4><div class="acoes">${e[k].map(x => cartaoAcao(x, k)).join('')}</div>`).join('')}
    ${e.notas ? `<h4>Notas do Narrador</h4><p>${txt(e.notas)}</p>` : ''}
    <p class="note rollnote">Rolagens aqui são só para consulta rápida: não gastam PP nem mexem no PV.</p></div>`;
}
/* ---------- janela ---------- */
function abreFicha(id) {
  const e = inimAchar(id); if (!e) return; const best = !inimLoad().itens[id];
  const d = $('#dlgInim');
  d.innerHTML = `<div class="dlgtop"><h2>${esc((best ? e.nome : e.n) || 'Sem nome')}</h2><button class="sm ghost" data-fecha aria-label="Fechar ficha">Fechar</button></div>
    ${blocoInim(e, best)}
    <div class="row" style="margin-top:10px;align-items:end;gap:6px"><label class="qtd">Qtd.<input type="number" min="1" max="30" value="1" id="dlgQtd" aria-label="Quantidade"></label>
      <button class="sm pri" data-dlg="ini" data-id="${esc(id)}">Pôr no combate</button>
      ${best ? `<button class="sm ghost" data-dlg="copia" data-id="${esc(id)}">Copiar para meus inimigos</button>` : `<button class="sm ghost" data-dlg="edita" data-id="${esc(id)}">Editar</button>`}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0;
}
function rolarDe(b) {
  const out = b.dataset.out ? document.getElementById(b.dataset.out) : null; let msg;
  if (b.dataset.roll === 'atk') { const d = 1 + Math.floor(Math.random() * 20), v = +b.dataset.v; msg = `${b.dataset.l}: d20 (${d}) ${sg(v)} = ${d + v}${b.dataset.crit && d === 20 ? ' · CRÍTICO' : b.dataset.crit && d === 1 ? ' · falha crítica' : ''}`; }
  else { const r = rolarDados(b.dataset.v); if (!r) return; msg = `${b.dataset.l}: ${r.rs.length <= 12 ? '[' + r.rs.join(', ') + ']' : r.rs.length + ' dados'}${r.b ? ' ' + sg(r.b) : ''} = ${r.total}`; }
  if (out) out.textContent = msg; toast(msg);
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-roll]'); if (r) { e.preventDefault(); rolarDe(r); return; }
  const d = $('#dlgInim'); if (!d || !d.contains(e.target)) return;
  if (e.target === d || e.target.closest('[data-fecha]')) { d.close(); return; }
  const b = e.target.closest('[data-dlg]'); if (!b) return; const id = b.dataset.id;
  if (b.dataset.dlg === 'ini') { poeInimigo(id, ($('#dlgQtd') || {}).value); d.close(); keepScroll(render); }
  else if (b.dataset.dlg === 'copia') { const bb = bestiario().find(x => x.id === id); if (!bb) return; const c = inimDoBest(bb, ESC.camp); inimSalvar(c); ESC.aba = 'inimigos'; IN.escopo = 'camp'; IN.aberto = c.id; escSave(); d.close(); toast(bb.nome + ' copiado para os seus inimigos.'); keepScroll(render); }
  else if (b.dataset.dlg === 'edita') { IN.editar = id; IN.aberto = ''; ESC.aba = 'inimigos'; escSave(); d.close(); render(); setTimeout(() => { const x = document.querySelector(`[data-iid="${CSS.escape(id)}"][data-ini="n"]`); if (x) x.scrollIntoView({block: 'center'}); }, 50); }
});
