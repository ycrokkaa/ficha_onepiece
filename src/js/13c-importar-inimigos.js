/* ================= IMPORTAR E EXPORTAR INIMIGOS (JSON, .xlsx, .docx, .txt) ================= */
// Um formato só, com os mesmos nomes de campo nos três jeitos (modelos em /modelos/):
//   JSON  -> {"inimigos": [{"nome": …, "nd": …, "atributos": {"FOR": …}, "acoes": [{"nome": …, "texto": …}]}]}
//   .xlsx -> 1ª linha = nomes das colunas, uma linha por inimigo; nas colunas de lista, um item por linha ("Nome: texto")
//   texto (.txt, .docx, colado do Docs) -> "Rótulo: valor", seções entre colchetes ([Ações]) e "---" entre inimigos
const IMP = {aberto: false, itens: [], msg: '', camp: null};
const normK = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
// rótulo (já normalizado) -> campo do inimigo
const SIN_IMP = (() => {
  const m = {nome: 'n', n: 'n', tipo: 'tipo', nd: 'nd', niveldedesafio: 'nd', xp: 'xp', experiencia: 'xp', cr: 'cr', classederesistencia: 'cr',
    pv: 'pv', pontosdevida: 'pv', dadosdepv: 'pvDados', dadospv: 'pvDados', pvdados: 'pvDados', pp: 'pp', pontosdepoder: 'pp',
    prof: 'prof', proficiencia: 'prof', bonusdeproficiencia: 'prof', cd: 'cd', classededificuldade: 'cd', desl: 'desl', deslocamento: 'desl',
    outrosdeslocamentos: 'outrosDesl', outrosdesl: 'outrosDesl', outros: 'outrosDesl', nado: '+nado', voo: '+voo', escalada: '+escalada', escavacao: '+escavacao',
    tamanho: 'tamanho', categoriadetamanho: 'tamanho', notas: 'notas', notasdonarrador: 'notas', atributos: 'atr', atr: 'atr',
    forca: 'atr.FOR', destreza: 'atr.DES', constituicao: 'atr.CON', sabedoria: 'atr.SAB', vontade: 'atr.VON', presenca: 'atr.PRE',
    caracteristicas: 'carac', carac: 'carac', aspectos: 'aspectos', acoes: 'acoes', acoesbonus: 'bonus', bonus: 'bonus', reacoes: 'reacoes',
    acoespoderosas: 'poderosas', poderosas: 'poderosas', acoeslendarias: 'lendarias', lendarias: 'lendarias', id: '-', campid: '-', origem: '-', updated: '-'};
  ATR.forEach(a => { m[normK(a)] = 'atr.' + a; });
  return m;
})();
const SECS_IMP = SECOES_INIM.map(s => s[0]);
// "Nome: texto" por linha; "Acerto:"/"Efeito:" continuam o item anterior (mesma regra do leitor dos livros)
function itensDeTexto(t) {
  const out = [];
  for (const l0 of String(t || '').split(/\r?\n/)) {
    const s = l0.trim().replace(/^[-•▸*]\s+/, ''); if (!s) continue;
    let d = 0, k = -1;
    for (let i = 0; i < Math.min(s.length, 140); i++) { const ch = s[i]; if (ch === '(') d++; else if (ch === ')') d--; else if (ch === ':' && !d) { k = i; break; } }
    const nome = k > 0 ? s.slice(0, k).trim() : '';
    if (nome && /^[“"A-ZÀ-Ý0-9]/.test(nome) && !/^(Acerto|Efeito)$/i.test(nome) && !/[.,;]$/.test(nome) && nome.length <= 110) out.push({n: nome, t: s.slice(k + 1).trim()});
    else if (out.length) out[out.length - 1].t = (out[out.length - 1].t + (/^(Acerto|Efeito):/i.test(s) ? '\n' : ' ') + s).trim();
    else out.push({n: '', t: s});
  }
  return out;
}
function listaImp(v) {
  if (v == null || v === '') return [];
  if (Array.isArray(v)) return v.flatMap(x => typeof x === 'string' ? itensDeTexto(x) : x && typeof x === 'object' ? [{n: String(x.nome ?? x.n ?? '').trim(), t: String(x.texto ?? x.t ?? x.descricao ?? '').trim()}] : []).filter(x => x.n || x.t);
  return itensDeTexto(String(v));
}
// objeto cru (chaves = rótulos em qualquer formato) -> {e, erros, avisos}
function impNormaliza(raw) {
  const e = inimBlank(''), erros = [], avisos = [], outros = [];
  Object.assign(e, {nd: '', cr: '', pv: '', pp: '', prof: '', cd: '', desl: '', tamanho: '', atr: {}}); let xpDado = null;
  const num1 = (rot, v) => { if (v === '' || v == null || /^[-–—]$/.test(String(v).trim())) return ''; const m = String(v).replace(/\./g, '').replace(',', '.').match(/^\s*([+\-−]?\d+(?:\.\d+)?)/); if (!m) { erros.push(`${rot}: “${v}” não é número`); return ''; } return Math.round(+m[1].replace('−', '-')); };
  for (const [k0, v] of Object.entries(raw || {})) {
    const k = SIN_IMP[normK(k0)];
    if (k === '-') continue;
    if (!k) { if (v !== '' && v != null) avisos.push(`campo “${k0}” não faz parte do modelo e foi ignorado`); continue; }
    if (k === 'atr') { if (v && typeof v === 'object') for (const [a, x] of Object.entries(v)) { const kk = SIN_IMP[normK(a)]; if (kk && kk.startsWith('atr.')) e.atr[kk.slice(4)] = num1(a, x); else avisos.push(`atributo “${a}” ignorado`); } continue; }
    if (k.startsWith('atr.')) { e.atr[k.slice(4)] = num1(k0, v); continue; }
    if (k.startsWith('+')) { if (String(v).trim()) outros.push(k0.trim().replace(/^./, c => c.toUpperCase()) + ' ' + String(v).trim()); continue; }
    if (SECS_IMP.includes(k)) { e[k] = listaImp(v); continue; }
    if (k === 'n' || k === 'notas' || k === 'pvDados' || k === 'desl' || k === 'outrosDesl' || k === 'tamanho') { e[k] = String(v ?? '').trim(); continue; }
    if (k === 'tipo') { e.tipo = /objeto/i.test(String(v)) ? 'objeto' : 'criatura'; continue; }
    if (k === 'nd') { const s = String(v ?? '').trim().replace(/^ND\s*/i, ''); if (!s || s === '-') { e.nd = ''; continue; } const ok = DATA.narrador.xpPorND.linhas.find(r => String(r.nd) === s || (typeof v === 'number' && Math.abs(eval(String(r.nd)) - v) < 1e-9)); if (ok) e.nd = String(ok.nd); else erros.push(`ND: “${v}” não existe na tabela do Guia (0, 1/8, 1/4, 1/2, 1 a 30)`); continue; }
    if (k === 'xp') { xpDado = num1('XP', v); continue; }
    if (k === 'pv') { const m = String(v ?? '').match(/\(([^)]+)\)/); if (m && !e.pvDados) e.pvDados = m[1].trim(); e.pv = num1('PV', v); continue; }
    e[k] = num1(k0, v);
  }
  if (outros.length) e.outrosDesl = [e.outrosDesl, ...outros].filter(Boolean).join(', ');
  if (!e.n) erros.push('falta o nome');
  if (e.pv === '' || e.pv == null) erros.push('falta o PV'); else if (e.pv < 1) erros.push('PV precisa ser 1 ou mais');
  if (e.cr === '' || e.cr == null) avisos.push('sem CR');
  const na = ATR.filter(a => e.atr[a] !== undefined && e.atr[a] !== '');
  ATR.forEach(a => { if (e.atr[a] !== '' && e.atr[a] !== undefined && (e.atr[a] < 1 || e.atr[a] > 40)) erros.push(`${a}: ${e.atr[a]} fora de 1 a 40`); });
  if (!na.length) { if (e.tipo === 'objeto') e.atr = {}; else { e.atr = Object.fromEntries(ATR.map(a => [a, 10])); avisos.push('sem atributos: ficaram todos em 10'); } }
  else if (na.length < 6) { const f = ATR.filter(a => !na.includes(a)); f.forEach(a => { e.atr[a] = 10; }); avisos.push(`sem ${f.join(', ')}: ficou 10`); }
  if (xpDado !== null && xpDado !== '' && e.nd !== '' && num(xpDoND(e.nd)) !== xpDado) avisos.push(`XP ${xpDado} não bate com o ND ${e.nd} (${xpDoND(e.nd)} pela tabela do Guia, p126); o site usa a tabela`);
  if (!SECS_IMP.some(k => k !== 'carac' && (e[k] || []).length)) avisos.push('sem ações nem aspectos');
  if (e.n && inimTodos().some(x => (x.n || '').trim().toLowerCase() === e.n.toLowerCase())) avisos.push('você já tem um inimigo com esse nome: vai entrar mais um');
  return {e, erros, avisos};
}
/* ---------- leitores ---------- */
function lerJSONInim(t) {
  const d = JSON.parse(t);
  const L = Array.isArray(d) ? d : Array.isArray(d.inimigos) ? d.inimigos : [d];
  return L.filter(x => x && typeof x === 'object');
}
async function lerXlsxInim(buf) {
  const W = await readXlsx(buf); const nomes = Object.keys(W);
  const sh = W[nomes.find(n => normK(n) === 'inimigos')] || W[nomes[0]]; if (!sh) throw new Error('planilha vazia');
  const linhas = {}; for (const [r, v] of Object.entries(sh)) { const m = r.match(/^([A-Z]+)(\d+)$/); if (m) (linhas[+m[2]] = linhas[+m[2]] || {})[m[1]] = v; }
  const ns = Object.keys(linhas).map(Number).sort((a, b) => a - b); if (!ns.length) throw new Error('planilha vazia');
  const cab = linhas[ns[0]];
  return ns.slice(1).map(n => { const o = {}; for (const [c, h] of Object.entries(cab)) if (linhas[n][c] !== undefined) o[h] = linhas[n][c]; return o; }).filter(o => Object.keys(o).length);
}
async function lerDocxInim(buf) {
  const z = await unzip(buf); if (!z['word/document.xml']) throw new Error('não é um arquivo .docx');
  const x = new DOMParser().parseFromString(await z['word/document.xml'](), 'application/xml');
  return [...x.getElementsByTagName('w:p')].map(p => [...p.getElementsByTagName('w:t')].map(t => t.textContent).join('')).join('\n');
}
// texto padronizado: "Rótulo: valor" (vários por linha, separados por 2+ espaços ou |), [Seção] e "---" entre inimigos.
// Também entende o bloco do livro colado (linha "FOR DES CON SAB PRE VON" seguida dos valores).
function lerTextoInim(txt) {
  const out = []; let cur = null, sec = '', buf = [], atrCab = null;
  const fecha = () => { if (cur) { if (sec) cur[sec] = (cur[sec] ? cur[sec] + '\n' : '') + buf.join('\n'); out.push(cur); } cur = null; sec = ''; buf = []; };
  const novo = () => { if (!cur) cur = {}; };
  for (const l0 of String(txt || '').split(/\r?\n/)) {
    const l = l0.replace(/ /g, ' ').trimEnd(), s = l.trim();
    if (/^-{3,}$|^={3,}$/.test(s)) { fecha(); continue; }
    if (!s) continue;
    const secM = s.match(/^\[(.+)\]$/) || s.match(/^#+\s*(.+)$/) || s.match(/^([^:]{3,30}):?$/);
    if (secM && SECS_IMP.includes(SIN_IMP[normK(secM[1])])) { novo(); if (sec) cur[sec] = (cur[sec] ? cur[sec] + '\n' : '') + buf.join('\n'); sec = SIN_IMP[normK(secM[1])]; buf = []; continue; }
    if (s.startsWith('#') || s.startsWith('//')) continue; // comentário
    if (sec && /^nome\s*:/i.test(s)) fecha();
    if (sec) { buf.push(s); continue; }
    const toks = s.split(/\s{2,}|\s*\|\s*/).filter(Boolean);
    if (s.split(/\s+/).length >= 3 && s.split(/\s+/).every(w => ATR.includes(w.toUpperCase()))) { atrCab = s.split(/\s+/).map(w => w.toUpperCase()); continue; }
    if (atrCab) { const vals = [...s.matchAll(/(\d+)\s*(?:\([+\-−]?\d+\))?/g)].map(m => m[1]); if (vals.length >= atrCab.length) { novo(); atrCab.forEach((a, i) => { cur[a] = vals[i]; }); atrCab = null; continue; } atrCab = null; }
    let usou = false;
    for (const t of toks) {
      const m = t.match(/^([^:]{1,40}):\s*(.*)$/); if (!m) continue;
      const k = SIN_IMP[normK(m[1])]; if (!k) continue;
      if (k === 'n' && cur && cur.Nome !== undefined) fecha();
      novo(); cur[k === 'n' ? 'Nome' : m[1].trim()] = m[2].trim(); usou = true;
    }
    if (!usou) { if (!cur) { novo(); cur.Nome = s; } else { cur['Notas'] = ((cur['Notas'] || '') + ' ' + s).trim(); } }
  }
  fecha();
  return out.filter(o => Object.keys(o).length);
}
async function impArquivo(f) {
  IMP.msg = ''; let crus = [];
  try {
    const nome = (f.name || '').toLowerCase();
    if (nome.endsWith('.json')) crus = lerJSONInim(await f.text());
    else if (nome.endsWith('.xlsx')) crus = await lerXlsxInim(await f.arrayBuffer());
    else if (nome.endsWith('.docx')) crus = lerTextoInim(await lerDocxInim(await f.arrayBuffer()));
    else if (nome.endsWith('.txt') || nome.endsWith('.md')) crus = lerTextoInim(await f.text());
    else throw new Error('formato não aceito: use .json, .xlsx, .docx ou .txt');
  } catch (er) { IMP.itens = []; IMP.msg = 'Não consegui ler “' + f.name + '”: ' + (er instanceof SyntaxError ? 'o JSON tem erro de sintaxe (' + er.message + ')' : er.message); keepScroll(render); return; }
  impPrevia(crus, f.name);
}
function impPrevia(crus, origem) {
  IMP.itens = crus.map(impNormaliza).map(r => ({...r, ok: !r.erros.length}));
  const ruins = IMP.itens.filter(x => x.erros.length).length;
  IMP.msg = IMP.itens.length ? `${origem}: ${IMP.itens.length} inimigo${IMP.itens.length > 1 ? 's' : ''} encontrado${IMP.itens.length > 1 ? 's' : ''}${ruins ? `, ${ruins} com erro (não entram até corrigir no arquivo)` : ''}. Confira e importe.` : `${origem}: não achei nenhum inimigo. Confira se o arquivo segue o modelo.`;
  keepScroll(render);
}
function impConfirma() {
  const L = IMP.itens.filter(x => x.ok && !x.erros.length); if (!L.length) { toast('Nada marcado para importar.'); return; }
  const camp = IMP.camp === null ? ESC.camp : IMP.camp;
  L.forEach(x => { const e = {...x.e, id: uid(), campId: camp}; inimSalvar(e); });
  toast(`${L.length} inimigo${L.length > 1 ? 's' : ''} importado${L.length > 1 ? 's' : ''}.`);
  IMP.itens = []; IMP.msg = ''; IMP.aberto = false; IN.escopo = camp ? 'camp' : 'todos'; keepScroll(render);
}
/* ---------- exportar no mesmo formato ---------- */
const CHAVES_EXP = {carac: 'caracteristicas', aspectos: 'aspectos', acoes: 'acoes', bonus: 'acoesBonus', reacoes: 'reacoes', poderosas: 'acoesPoderosas', lendarias: 'acoesLendarias'};
function inimParaModelo(e) {
  const o = {nome: e.n, tipo: e.tipo, nd: e.nd, cr: e.cr, pv: e.pv, dadosPV: e.pvDados, pp: e.pp, proficiencia: e.prof, cd: e.cd, deslocamento: e.desl, outrosDeslocamentos: e.outrosDesl, tamanho: e.tamanho, atributos: e.atr};
  for (const [k, n] of Object.entries(CHAVES_EXP)) o[n] = (e[k] || []).map(x => ({nome: x.n, texto: x.t}));
  o.notas = e.notas || ''; return o;
}
function inimExportar() {
  const L = IN.escopo === 'todos' ? inimTodos() : [...inimigos(), ...inimGerais()];
  if (!L.length) { toast('Nenhum inimigo para exportar.'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({formato: 'ficha-op-inimigos', versao: 1, inimigos: L.map(inimParaModelo)}, null, 1)], {type: 'application/json'}));
  a.download = 'inimigos.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast(`${L.length} inimigos exportados em inimigos.json.`);
}
/* ---------- painel ---------- */
function vImportar() {
  if (!IMP.aberto) return '';
  const camps = CAMPS || [], camp = IMP.camp === null ? ESC.camp : IMP.camp;
  const prev = IMP.itens.map((x, i) => `<div class="impi ${x.erros.length ? 'ruim' : ''}"><label class="row" style="gap:8px;align-items:center"><input type="checkbox" data-impok="${i}" ${x.ok && !x.erros.length ? 'checked' : ''} ${x.erros.length ? 'disabled' : ''} aria-label="Importar ${esc(x.e.n || 'inimigo ' + (i + 1))}">
      <b>${esc(x.e.n || '(sem nome)')}</b><span class="note">${esc([x.e.nd !== '' ? 'ND ' + x.e.nd : '', x.e.cr !== '' ? 'CR ' + x.e.cr : '', x.e.pv !== '' ? 'PV ' + x.e.pv : '', num(x.e.pp) ? 'PP ' + x.e.pp : '', SECS_IMP.filter(k => (x.e[k] || []).length).map(k => (x.e[k].length) + ' ' + SECOES_INIM.find(s => s[0] === k)[1].toLowerCase()).join(', ')].filter(Boolean).join(' · '))}</span></label>
      ${x.erros.map(t => `<p class="warn">✕ ${esc(t)}</p>`).join('')}${x.avisos.map(t => `<p class="note">• ${esc(t)}</p>`).join('')}</div>`).join('');
  return `<div class="impbox"><h3 style="margin:0 0 6px">Importar inimigos</h3>
    <p class="note">Aceita <b>.json</b>, <b>.xlsx</b> (Excel ou Google Planilhas › Fazer download › .xlsx), <b>.docx</b> (Word ou Google Docs › Fazer download › .docx) e <b>.txt</b>, ou texto colado abaixo. Todos usam os mesmos campos: baixe um modelo, que já vem com um exemplo do Manual dos Inimigos preenchido.</p>
    <div class="row" style="gap:6px"><a class="sm ghost btnlink" href="modelos/inimigos-modelo.xlsx" download>Modelo .xlsx</a><a class="sm ghost btnlink" href="modelos/inimigos-modelo.json" download>Modelo .json</a><a class="sm ghost btnlink" href="modelos/inimigos-modelo.txt" download>Modelo de texto (.txt)</a></div>
    <div class="row" style="align-items:end;margin-top:8px"><label style="flex:1 1 260px">Arquivo<input type="file" id="fInim" accept=".json,.xlsx,.docx,.txt,application/json"></label>
      <label style="flex:1 1 200px">Os importados aparecem em<select id="impCamp"><option value="" ${camp === '' ? 'selected' : ''}>Todas as minhas campanhas</option>${camps.map(c => `<option value="${esc(c.id)}" ${c.id === camp ? 'selected' : ''}>Só em ${esc(c.nome)}</option>`).join('')}</select></label></div>
    <label style="margin-top:6px">Ou cole o texto (Docs, bloco de notas…)<textarea id="tInim" rows="5" placeholder="Nome: Capitão Tubarão&#10;ND: 5&#10;CR: 16&#10;PV: 191 (22d10+70)&#10;FOR: 16 | DES: 14 | CON: 15 | SAB: 10 | VON: 10 | PRE: 12&#10;[Ações]&#10;Espada: Ataque Corpo a Corpo com Arma: +7 para atingir, alcance 1,5 metro, um alvo.&#10;Acerto: 20 (3d10+4) de dano Cortante.&#10;---&#10;Nome: outro inimigo…"></textarea></label>
    <div class="row" style="gap:6px;margin-top:6px"><button class="sm" data-act="impTexto">Ler o texto</button><button class="sm ghost" data-act="impFecha">Fechar</button></div>
    ${IMP.msg ? `<p class="note" role="status" style="margin-top:6px">${esc(IMP.msg)}</p>` : ''}
    ${prev ? `<div class="implist">${prev}</div><button class="sm pri" data-act="impOk" style="margin-top:8px">Importar ${IMP.itens.filter(x => x.ok && !x.erros.length).length} inimigo(s)</button>` : ''}</div>`;
}
