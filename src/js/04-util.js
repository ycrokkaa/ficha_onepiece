/* ================= UTIL ================= */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = q => document.querySelector(q);
const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
function setP(o, p, v) { const k = p.split('.'); let x = o; for (let i = 0; i < k.length - 1; i++) { if (x[k[i]] == null) x[k[i]] = /^\d+$/.test(k[i + 1]) ? [] : {}; x = x[k[i]]; } x[k[k.length - 1]] = v; }
const inp = (p, type = 'text', extra = '') => {
  const v = getP(S, p);
  if (type === 'checkbox') return `<input type="checkbox" data-p="${esc(p)}" ${v ? 'checked' : ''} ${extra}>`;
  return `<input type="${type}" data-p="${esc(p)}" value="${esc(v ?? '')}" ${type === 'number' ? 'inputmode="numeric"' : ''} ${extra}>`;
};
const sel = (p, opts, extra = '') => {
  const v = getP(S, p);
  return `<select data-p="${esc(p)}" ${extra}>${opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(v ?? '') === String(val) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
};
const ta = (p, ph = '', extra = '') => `<textarea data-p="${esc(p)}" placeholder="${esc(ph)}" ${extra}>${esc(getP(S, p) || '')}</textarea>`;
// valor calculado que se atualiza sem redesenhar a página (data-k; data-c dá conflito com estilos antigos)
const cv = (k, v) => `<span data-k="${esc(k)}">${esc(v)}</span>`;
const pg = p => p ? `<span class="pg">${esc(pgTx(p))}</span>` : '';
// "de onde veio": lista das partes de um número
const partsTxt = ps => ps.map(x => `${typeof x.v === 'number' ? sg(x.v) : x.v} ${x.l}${x.p ? ' (' + pgTx(x.p) + ')' : ''}`).join(' · ');
const partsHtml = (ps, k) => `<small class="src"${k ? ` data-k="${esc(k)}"` : ''}>${esc(partsTxt(ps))}</small>`;
const fmtM = v => String(+(+v).toFixed(1)).replace('.', ',') + ' m';
const fmtB = v => '฿ ' + (+v || 0).toLocaleString('pt-BR');
let toastT = 0;
function toast(t) { const e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3800); }
const status = t => { const e = $('#status'); if (e) e.textContent = t; };
// excluir com dois toques, sem alert/confirm
function armDel(b, label, go) {
  const old = b.dataset.old || b.textContent;
  if (b.dataset.armed) { delete b.dataset.armed; b.textContent = old; b.classList.remove('danger'); delete b.dataset.old; go(); return; }
  b.dataset.armed = '1'; b.dataset.old = old; b.textContent = label; b.classList.add('danger');
  setTimeout(() => { if (b.isConnected && b.dataset.armed) { delete b.dataset.armed; delete b.dataset.old; b.textContent = old; b.classList.remove('danger'); } }, 4000);
}
const keepScroll = fn => { const sc = scrollY; fn(); scrollTo(0, sc); };
function bar(a, b, cls) { const p = b ? Math.max(0, Math.min(100, a / b * 100)) : 0; return `<div class="bar ${cls || ''}"><i style="width:${p}%"></i></div>`; }
// texto do livro: parágrafos e marcadores ▸
const txt = t => esc(t || '').replace(/\n/g, '<br>');
function preview(d, n) {
  d = String(d || '').replace(/\s+/g, ' ').replace(/▸/g, '').trim();
  if (n && d.toLowerCase().startsWith(n.toLowerCase())) d = d.slice(n.length).replace(/^[\s.:—–-]+/, '');
  const m = d.match(/^.{20,160}?[.!?](\s|$)/);
  return m ? m[0].trim() : d.slice(0, 140) + (d.length > 140 ? '…' : '');
}
// reduz e comprime imagem antes de salvar (dataURL)
function comprimeImg(file, max, png) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type)) return no(new Error('isso não é uma imagem'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .84));
    };
    img.onerror = () => no(new Error('imagem inválida')); img.src = url;
  });
}
async function copiaImg(u) {
  try {
    const blob = await (await fetch(u)).blob();
    const png = blob.type === 'image/png' ? blob : await new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); c.toBlob(res, 'image/png'); }; im.src = u; });
    await navigator.clipboard.write([new ClipboardItem({'image/png': png})]); toast('Imagem copiada: cole com Ctrl+V.');
  } catch (e) { toast('O navegador não deixou copiar: clique com o botão direito na imagem e use “Copiar imagem”.'); }
}
