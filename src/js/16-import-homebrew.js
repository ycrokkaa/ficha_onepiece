/* ================= IMPORTAR TÉCNICAS HOMEBREW (PDF, .docx, .xlsx, texto) ================= */
let HBI = {itens: [], msg: '', lendo: false, txt: '', destino: 'tecnicas'};
async function textoPdf(file, pags) {
  const lib = await import(new URL('vendor/pdf.min.js', location.href).href).catch(() => null) || window.pdfjsLib;
  if (!lib) throw new Error('não consegui carregar o leitor de PDF');
  lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.js', location.href).href;
  const doc = await lib.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
  let [a, b] = [1, doc.numPages]; const m = String(pags || '').match(/(\d+)\s*(?:-\s*(\d+))?/); if (m) { a = +m[1]; b = +(m[2] || m[1]); }
  a = Math.max(1, a); b = Math.min(doc.numPages, b); if (b - a > 80) b = a + 80; const out = [];
  for (let n = a; n <= b; n++) {
    const pg = await doc.getPage(n); const tc = await pg.getTextContent(); let line = '', fimX = null, y = null;
    // junta com espaço quando há vão em x e quebra a linha quando y muda (evita texto grudado)
    for (const it of tc.items) {
      const x = it.transform[4], yy = it.transform[5];
      if (line && y !== null && Math.abs(yy - y) > 2) { out.push(line); line = ''; }
      else if (line && fimX !== null && x - fimX > 1 && !/\s$/.test(line)) line += ' ';
      line += it.str; fimX = x + (it.width || 0); y = yy;
      if (it.hasEOL) { out.push(line); line = ''; fimX = null; }
    }
    if (line) out.push(line); out.push('');
  }
  return {txt: out.join('\n'), info: `páginas ${a}-${b} de ${doc.numPages}`};
}
async function textoDocx(file) {
  const z = await unzip(await file.arrayBuffer()); if (!z['word/document.xml']) throw new Error('esse .docx não tem texto');
  const x = new DOMParser().parseFromString(await z['word/document.xml'](), 'application/xml'); const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  return {txt: [...x.getElementsByTagNameNS(W, 'p')].map(p => [...p.getElementsByTagNameNS(W, 't')].map(t => t.textContent).join('')).join('\n'), info: 'documento Word'};
}
async function textoXlsx(file) {
  const W = await readXlsx(await file.arrayBuffer()); const L = [];
  for (const cells of Object.values(W)) {
    const rows = {}; for (const [a, v] of Object.entries(cells)) { const m = a.match(/^([A-Z]+)(\d+)$/); (rows[m[2]] = rows[m[2]] || []).push([colN(m[1]), v]); }
    Object.keys(rows).sort((a, b) => a - b).forEach(r => rows[r].sort((a, b) => a[0] - b[0]).forEach(([, v]) => { if (typeof v !== 'boolean') L.push(String(v)); }));
  }
  return {txt: L.join('\n'), info: 'planilha'};
}
// formato do livro e da comunidade: título, “Nº Grau”, “N Pontos de Poder”/“N PP”, Duração, Alcance, Requisito, Dano, descrição
const RXH = {campo: /^\s*(dura[çc][ãa]o|alcance|requisitos?|dano|ataque combinado)\s*[:\s]\s*(.+)$/i, grau: /(\d)\s*[ºo°]?\s*grau/i, pp: /(\d+)\s*(?:PP\b|pontos? de poder)/i, aux: /auxiliar/i};
const isTitH = l => { const t = l.trim(); return t.length >= 3 && t.length < 70 && !/[a-zà-ú]{3}/.test(t.replace(/\b(no|de|da|do|e)\b/g, '')) && /[A-ZÀ-Ú]{3}/.test(t) && !RXH.campo.test(t); };
function parseHomebrew(txt) {
  const L = txt.replace(/\r/g, '').split('\n').map(l => l.replace(/\s+/g, ' ').trim());
  const idx = []; L.forEach((l, i) => { if (isTitH(l) && !/^T[ÉE]CNICAS? /.test(l)) idx.push(i); });
  const it = [];
  idx.forEach((i, k) => {
    const fim = k + 1 < idx.length ? idx[k + 1] : L.length;
    const t = {n: L[i].toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase()), grau: '', pp: '', dur: '', alc: '', req: '', dano: '', ac: '', aux: false, desc: []};
    // no livro, “1º / Grau” vem logo antes do título
    for (let q = i - 1; q >= Math.max(0, i - 4); q--) { if (/^grau$/i.test(L[q]) && /^\d[ºo°]$/.test(L[q - 1] || '')) { t.grau = +L[q - 1][0]; break; } const g = (L[q] || '').match(/^(\d)[ºo°]\s*grau$/i); if (g) { t.grau = +g[1]; break; } }
    const soVazio = q => L.slice(q, fim).every(x => !x);
    for (let q = i + 1; q < fim; q++) {
      const l = L[q]; if (!l) continue;
      if (/^\d[ºo°]$/.test(l) && /^grau$/i.test(L[q + 1] || '') && soVazio(q + 2)) break;   // grau da próxima Técnica
      if (/^\d[ºo°]\s*grau$/i.test(l) && soVazio(q + 1)) break;
      const c = l.match(RXH.campo);
      if (c) { const k2 = nrm(c[1]); const v = c[2].trim(); if (k2.startsWith('dura')) t.dur = v; else if (k2.startsWith('alc')) t.alc = v; else if (k2.startsWith('req')) t.req = v; else if (k2.startsWith('ataque')) t.ac = v; else t.dano = v; continue; }
      if (/^\d[ºo°]$/.test(l) && /^grau$/i.test(L[q + 1] || '')) { if (!t.grau) t.grau = +l[0]; q++; continue; }
      const g = l.match(RXH.grau); if (g && l.length < 30) { if (!t.grau) t.grau = +g[1]; continue; }
      const p = l.match(RXH.pp); if (p && l.length < 30) { t.pp = +p[1]; continue; }
      if (/^\d{1,3}$/.test(l)) { if (!t.pp) t.pp = +l; continue; }
      if (/^pontos de poder$|^grau$/i.test(l)) continue;
      t.desc.push(l);
    }
    t.desc = t.desc.join(' ').replace(/- (\p{Ll})/gu, '$1');
    t.aux = RXH.aux.test(t.req + ' ' + t.desc.slice(0, 40)) || /reação|ação bônus/i.test(t.req);
    if (t.dur || t.alc || t.req || t.dano || t.pp !== '') it.push(t);
  });
  return it;
}
async function lerHomebrew(file, pags) {
  const colado = file ? '' : (($('#hbTxt') || {}).value || '');
  HBI = {...HBI, itens: [], msg: 'Lendo…', lendo: true, txt: colado}; keepScroll(render);
  try {
    let r; const n = (file && file.name || '').toLowerCase();
    if (!file) r = {txt: colado, info: 'texto colado'};
    else if (n.endsWith('.pdf')) r = await textoPdf(file, pags); else if (n.endsWith('.docx')) r = await textoDocx(file); else if (n.endsWith('.xlsx')) r = await textoXlsx(file);
    else if (/\.(txt|md)$/.test(n)) r = {txt: await file.text(), info: 'texto'};
    else throw new Error('formato não suportado (use PDF, .docx, .xlsx ou texto; Google Docs: Arquivo › Baixar › .docx ou PDF)');
    const it = parseHomebrew(r.txt);
    HBI = {...HBI, itens: it.map(x => ({...x, ok: true})), lendo: false, msg: it.length ? `Achei ${it.length} Técnica(s) em ${r.info}. Confira e escolha o que importar.` : `Não achei Técnicas em ${r.info}. O leitor procura um título em MAIÚSCULAS seguido de Duração, Alcance, Requisito, Dano ou Pontos de Poder. Tente colar só o trecho da Técnica.`};
  } catch (e) { HBI = {...HBI, itens: [], msg: 'Não consegui ler: ' + (e && e.message || e), lendo: false}; }
  keepScroll(render);
}
function hbHtml(destino) {
  HBI.destino = destino;
  return `<section class="p c12" id="hbSec"><h2>Importar Técnicas homebrew <small>PDF, Word (.docx), Excel (.xlsx) ou texto</small></h2>
  <p class="note">Lê documentos no formato do livro: título em maiúsculas, grau, Pontos de Poder, Duração, Alcance, Requisito, Dano e a descrição. Cada documento é diferente: confira a prévia antes de importar. Google Docs: baixe como .docx ou PDF.</p>
  <div class="row"><label style="flex:2 1 240px">Arquivo<input type="file" id="hbFile" accept=".pdf,.docx,.xlsx,.txt,.md"></label><label style="flex:0 1 160px">Páginas do PDF<input id="hbPag" placeholder="ex.: 24-27"></label></div>
  <label>Ou cole o texto<textarea id="hbTxt" placeholder="SOCO DE BORRACHA&#10;1º Grau · 2 Pontos de Poder&#10;Duração: Instantâneo&#10;Alcance: Toque&#10;Requisito: Ação Poderosa&#10;Dano: 2d10 de dano Contundente&#10;Você estica o braço…">${esc(HBI.txt || '')}</textarea></label>
  <div class="row"><button class="sm" data-act="hbLer">Ler texto colado</button></div>
  ${HBI.msg ? `<p class="note" style="margin-top:8px">${esc(HBI.msg)}</p>` : ''}
  ${HBI.itens.length ? `<div class="hbl">${HBI.itens.map((t, k) => `<label class="hbi"><input type="checkbox" data-hbk="${k}" ${t.ok ? 'checked' : ''}><span><b>${esc(t.n)}</b>${t.grau ? ' · ' + t.grau + 'º grau' : ''}${t.pp !== '' ? ' · ' + t.pp + ' PP' : ''}${t.aux ? ' · Auxiliar' : ''}<br><span class="note">${esc([t.req && 'Requisito ' + t.req, t.alc && 'Alcance ' + t.alc, t.dur && 'Duração ' + t.dur, t.dano && 'Dano ' + t.dano].filter(Boolean).join(' · '))}</span><br><span class="hbe">${esc(t.desc.slice(0, 260))}${t.desc.length > 260 ? '…' : ''}</span></span></label>`).join('')}</div>
    <div class="row"><button class="pri" data-act="hbImp">Importar ${HBI.itens.filter(t => t.ok).length} Técnica(s)</button><button class="ghost" data-act="hbLimpa">Descartar</button></div>` : ''}</section>`;
}
function hbImportar() {
  const L = HBI.destino === 'akuma' ? S.akuma.tecnicas : S.tecnicas; let n = 0;
  HBI.itens.filter(t => t.ok).forEach(t => { L.push({id: uid(), fixa: true, hb: true, n: t.n + ' (homebrew)', grau: t.grau || 1, pp: t.pp === '' ? 0 : t.pp, dano: t.dano, alc: t.alc, dur: t.dur, req: t.req, desc: t.desc, ac: t.ac, tipo: t.aux ? 'auxiliar' : 'combate'}); n++; });
  HBI = {itens: [], msg: `${n} Técnica(s) importadas, marcadas como homebrew. Confira o custo com o Narrador.`, destino: HBI.destino}; toast(n + ' Técnica(s) importadas.');
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'hbFile' && t.files[0]) { lerHomebrew(t.files[0], ($('#hbPag') || {}).value); t.value = ''; }
  else if (t.dataset && t.dataset.hbk !== undefined) { HBI.itens[+t.dataset.hbk].ok = t.checked; const b = document.querySelector('[data-act=hbImp]'); if (b) b.textContent = `Importar ${HBI.itens.filter(x => x.ok).length} Técnica(s)`; }
});
