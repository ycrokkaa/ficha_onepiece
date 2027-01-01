/* ================= IMPORTAR PLANILHA .XLSX (Ficha Editável OP RPG 2.0 By Lucco) ================= */
/* leitor mínimo de .xlsx: zip (DecompressionStream) + XML; sem biblioteca externa */
async function unzip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf); let e = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('não é um arquivo .xlsx');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const files = {}; const td = new TextDecoder();
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const met = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    files[name] = async () => {
      const ln = dv.getUint16(off + 26, true), lx = dv.getUint16(off + 28, true); const data = u8.subarray(off + 30 + ln + lx, off + 30 + ln + lx + csz);
      if (met === 0) return td.decode(data);
      const st = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return await new Response(st).text();
    };
  }
  return files;
}
const colN = c => [...c].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0);
const colL = n => { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
async function readXlsx(buf) {
  const z = await unzip(buf); const P = new DOMParser(); const X = t => P.parseFromString(t, 'application/xml');
  const get = async n => z[n] ? await z[n]() : null;
  const ss = []; const sst = await get('xl/sharedStrings.xml');
  if (sst) X(sst).querySelectorAll('si').forEach(si => ss.push([...si.getElementsByTagName('t')].map(t => t.textContent).join('')));
  const wb = X(await get('xl/workbook.xml')), rel = X(await get('xl/_rels/workbook.xml.rels')); const rm = {};
  rel.querySelectorAll('Relationship').forEach(r => rm[r.getAttribute('Id')] = r.getAttribute('Target'));
  const out = {};
  for (const sh of wb.getElementsByTagName('sheet')) {
    const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let t = rm[rid] || ''; t = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); const x = await get(t); if (!x) continue; const cells = {};
    for (const c of X(x).getElementsByTagName('c')) {
      const r = c.getAttribute('r'), ty = c.getAttribute('t'); const v = c.getElementsByTagName('v')[0];
      let val = null;
      if (ty === 's' && v) val = ss[+v.textContent]; else if (ty === 'inlineStr') val = [...c.getElementsByTagName('t')].map(t => t.textContent).join('');
      else if (ty === 'b' && v) val = v.textContent === '1'; else if (ty === 'str' && v) val = v.textContent; else if (ty === 'e') val = null; else if (v) val = +v.textContent;
      if (val !== null && val !== '') cells[r] = val;
    }
    out[sh.getAttribute('name')] = cells;
  }
  return out;
}
const nrm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const achaNome = (lista, v) => { const n = nrm(v); if (!n || n === '-') return ''; return lista.find(x => nrm(x) === n) || lista.find(x => nrm(x).startsWith(n) || n.startsWith(nrm(x))) || ''; };
function xlsxParaFicha(W, base) {
  const pick = re => { const k = Object.keys(W).find(n => re.test(nrm(n))); return k ? W[k] : {}; };
  const V = pick(/^valores/), P = pick(/^personaliza/), E = pick(/^estilo de combate/);
  if (!Object.keys(V).length) throw new Error('não achei a aba “Valores”: essa planilha não segue a Ficha Editável OP RPG 2.0 By Lucco');
  const s = migrate(JSON.parse(JSON.stringify(base))); const log = [];
  const tx = v => v == null ? '' : String(v).trim(), nm = v => { const n = +String(v ?? '').replace(/[^\d.-]/g, ''); return isNaN(n) ? 0 : n; };
  const vazio = v => !tx(v) || tx(v) === '-';
  if (!vazio(V.B2) && tx(V.B2) !== 'Placeholder') s.nome = tx(V.B2);
  if (!vazio(V.AC4) && nm(V.AC4)) s.recompensa = nm(V.AC4).toLocaleString('pt-BR');
  if (!vazio(V.G8)) s.xp = nm(V.G8);
  // espécie, estilo, profissão, antecedente (fora do livro 2.1 vira anotação)
  const esp = achaNome(DATA.especies.map(e => e.nome), V.U7) || achaNome(DATA.especies.map(e => e.nome), tx(V.U7) + 's');
  if (esp) s.especie = esp; else if (!vazio(V.U7)) log.push(`espécie “${tx(V.U7)}” não está no Livro do Jogador 2.1: ficou nas anotações`);
  const est = achaNome(DATA.estilos.map(e => e.nome), V.U8), nv = Math.max(1, nm(V.G7) || 1);
  if (est) s.classes = [{est, nivel: nv, prim: atrsPrimarios(est)[0]}]; else { s.classes[0].nivel = nv; if (!vazio(V.U8)) log.push(`estilo “${tx(V.U8)}” não está no Livro do Jogador 2.1 nem nos Estilos Exclusivos: ficou nas anotações e o nível foi para ${s.classes[0].est}`); }
  const pr = achaNome(DATA.profissoes.map(e => e.nome), V.U9); if (pr) s.profissoes = [{n: pr, grad: 'Profissional'}]; else if (!vazio(V.U9)) log.push(`profissão “${tx(V.U9)}” não reconhecida`);
  const an = achaNome(DATA.antecedentes.map(e => e.nome), V.G10); if (an) s.antecedente = an;
  if (!vazio(V.U10)) { s.akuma.tem = true; s.akuma.nome = tx(V.U10); }
  // atributos: o valor da planilha vira base
  [['FOR', 'G15'], ['DES', 'G17'], ['CON', 'G19'], ['SAB', 'T15'], ['PRE', 'T17'], ['VON', 'T19']].forEach(([k, a]) => { if (nm(V[a])) s.atr[k] = {base: nm(V[a]), bonus: 0}; });
  // recursos
  if (V.AI15 != null) s.pv.dano = nm(V.AI15); if (V.AI8 != null) s.pv.temp = nm(V.AI8); if (V.AS8 != null) s.pp.temp = nm(V.AS8);
  // salvaguardas (só muda o que difere do Estilo)
  const ordS = ['FOR', 'DES', 'CON', 'SAB', 'PRE', 'VON'];
  ordS.forEach((a, k) => { const v = V['AH' + (21 + k)]; if (typeof v === 'boolean') s.salv[a] = Object.assign(s.salv[a] || {}, {p: v}); });
  // perícias: colunas B (prof K, outros I) e O (prof X, outros V)
  const lado = (col, pc, oc, ec, r0, r1) => { for (let r = r0; r <= r1; r++) { const n = achaNome(PERICIAS.map(x => x[0]), String(V[col + r] || '').replace('Prestigitação', 'Prestidigitação')); if (!n) continue; s.per[n] = {p: V[pc + r] === true, e: false, o: nm(V[oc + r])}; } };
  lado('B', 'K', 'I', 'N', 25, 34); lado('O', 'X', 'V', 'AA', 25, 33);
  // exaustão: caixas AP30..AU30
  const ex = ['AP', 'AQ', 'AR', 'AS', 'AT', 'AU'].filter(c => V[c + '30'] === true).length; if (ex) s.exaustao = ex;
  // vida: modo e rolagens (níveis 2–10 em C49..K49, 11–20 em B52..K52)
  if (V.K46 === true) s.pvModo = 'media'; else if (V.F46 === true) s.pvModo = 'rolagem';
  const rol = []; ['C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'].forEach(c => rol.push(V[c + '49'])); ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'].forEach(c => rol.push(V[c + '52']));
  if (rol.some(v => typeof v === 'number')) s.pvRol = rol.map(v => typeof v === 'number' ? v : '');
  // personalização e inventário
  const lerAbaixo = (cells, col, r0, r1) => { const o = []; for (let r = r0; r <= r1; r++) if (!vazio(cells[col + r])) o.push([r, cells[col + r]]); return o; };
  const rotulo = (cells, txt) => Object.entries(cells).find(([, v]) => nrm(v) === nrm(txt));
  const aoLado = (cells, txt) => { const r = rotulo(cells, txt); if (!r) return ''; const m = r[0].match(/^([A-Z]+)(\d+)$/); for (let c = colN(m[1]) + 1; c < colN(m[1]) + 8; c++) { const v = cells[colL(c) + m[2]]; if (!vazio(v)) return tx(v); } return ''; };
  const al = aoLado(P, 'Alcunha'); if (al) s.alcunha = al; const so = aoLado(P, 'Sonho'); if (so) s.sonho = so; const tr = aoLado(P, 'Tripulação'); if (tr) s.tripulacao = tr;
  const ca = aoLado(P, 'Caminho'); if (ca) s.caminho = ca;
  for (const [k, l] of [['altura', 'Altura'], ['peso', 'Peso'], ['idade', 'Idade']]) { const v = aoLado(P, l); if (v) s.reg[k] = v; }
  const inv = lerAbaixo(P, 'AC', 5, 18).filter(([, v]) => nrm(v) !== 'capacidade de carga').map(([r, v]) => ({nome: tx(v), qtd: nm(P['AM' + r]) || 1, peso: nm(P['AN' + r]) || '', nota: ''}));
  if (inv.length) s.inv = inv;                       // lista vazia na planilha não apaga
  const armas = lerAbaixo(P, 'B', 20, 25).map(([r, v]) => ({nome: tx(v), bonus: tx(P['G' + r]), dano: tx(P['I' + r]), props: [P['K' + r], P['N' + r], P['P' + r]].filter(x => !vazio(x)).join(' · ')}));
  if (armas.length) s.armas = armas;
  if (nm(P.AC24)) s.belly = nm(P.AC24);
  const tre = lerAbaixo(P, 'AQ', 25, 40).map(([r, v]) => { const d = DATA.treinamentos.find(t => nrm(t.nome) === nrm(v)); return {n: tx(v), p: d && d.p, pt: d ? d.pt : nm(P['AX' + r]), req: d && d.req, tempo: d && d.tempo, d: d ? d.texto : '', etapas: d ? etapasDe(d) : 1, feitas: 0}; });
  if (tre.length) { const tem = new Set(s.treinos.map(t => nrm(t.n))); tre.forEach(t => { if (!tem.has(nrm(t.n))) s.treinos.push(t); }); }
  // habilidades básicas (B13..B17) e técnicas do Estilo (Q5..Q11 e X5..X11)
  const hbs = lerAbaixo(E, 'B', 13, 17).map(([, v]) => achaNome(DATA.habilidadesBasicas.map(h => h.nome), v)).filter(Boolean);
  if (hbs.length) { const est1 = EST[s.classes[0].est] || {}; const ina = hbs.find(h => (est1.hbInata || []).includes(h)); if (ina) s.hbInata = ina; s.hbs = hbs.filter(h => h !== ina).slice(0, 3); }
  const tecN = [...lerAbaixo(E, 'Q', 5, 11), ...lerAbaixo(E, 'X', 5, 11)].map(([, v]) => tx(v));
  const todas = DATA.estilos.flatMap(e => (e.tecnicas || []).map(t => ({...t, estilo: e.nome})));
  const tem = new Set(s.tecnicas.map(t => nrm(t.n)));
  tecN.forEach(n => { if (tem.has(nrm(n))) return; const x = todas.find(t => nrm(t.nome) === nrm(n));
    s.tecnicas.push(x ? {id: uid(), fixa: true, n: x.nome, grau: x.grau || 1, pp: x.pp, dano: x.dano, alc: x.alc, dur: x.dur, req: x.req, desc: x.desc, ac: x.ac, tipo: x.tipo, estilo: x.estilo, p: x.p} : Object.assign(novaTec('estilo', 'combate'), {n})); tem.add(nrm(n)); });
  if (log.length) s.reg.notas = (s.reg.notas ? s.reg.notas + '\n' : '') + '[Importado da planilha] ' + log.join('; ') + '.';
  return {s, log};
}
let xlsxUndo = null;
$('#fXlsx').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; e.target.value = '';
  const msg = $('#ioMsg'); msg.textContent = 'Lendo a planilha…';
  try {
    if (typeof DecompressionStream === 'undefined') throw new Error('este navegador não descompacta .xlsx; use Chrome, Edge, Firefox ou Safari atualizados');
    const W = await readXlsx(await f.arrayBuffer());
    const {s, log} = xlsxParaFicha(W, S);
    xlsxUndo = JSON.parse(JSON.stringify(S)); if (s.wz) { s.wz.velha = true; s.wz.fim = true; } // a planilha traz atributos já somados
    s.updated = Date.now(); S = s; await saveNow(); render();
    msg.innerHTML = `Planilha importada na ficha aberta.${log.length ? ' Atenção: ' + esc(log.join('; ')) + '.' : ''} <button class="sm ghost" id="bUndoX">Desfazer</button>`;
    $('#bUndoX').onclick = async () => { if (!xlsxUndo) return; S = migrate(xlsxUndo); xlsxUndo = null; S.updated = Date.now(); await saveNow(); render(); msg.textContent = 'Importação desfeita.'; };
  } catch (er) { msg.textContent = 'Não consegui importar: ' + (er && er.message || er); }
});
