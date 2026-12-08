/* ================= CARTAZ DE PROCURADO =================
   Desenhado em <canvas> com arte e texto próprios (sem imagem oficial), para virar PNG. */
const CW = 600, CH = 960, MOL = 34;   // proporção do modelo (~0,62) e moldura preta
const FONTE_CARTAZ = 'Playfair Display';
function carregaFonteCartaz() {
  if (document.getElementById('fonte-cartaz')) return document.fonts.load(`900 40px "${FONTE_CARTAZ}"`).then(() => document.fonts.load(`700 40px "${FONTE_CARTAZ}"`));
  const l = document.createElement('link'); l.id = 'fonte-cartaz'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&display=swap'; document.head.appendChild(l);
  return new Promise(ok => { l.onload = ok; l.onerror = ok; setTimeout(ok, 2500); })
    .then(() => Promise.all([document.fonts.load(`900 40px "${FONTE_CARTAZ}"`), document.fonts.load(`700 40px "${FONTE_CARTAZ}"`)])).catch(() => {});
}
// aleatório com semente: o papel fica igual a cada redesenho da mesma ficha
function rnd(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
const fmtRecompensa = v => { const n = String(v || '').replace(/\D/g, ''); return (n ? (+n).toLocaleString('pt-BR') : '0') + '-'; };
function textoAjustado(ctx, t, x, y, maxW, peso, tam, min = 18) {
  let s = tam; do { ctx.font = `${peso} ${s}px "${FONTE_CARTAZ}", Georgia, serif`; s -= 2; } while (ctx.measureText(t).width > maxW && s > min);
  ctx.fillText(t, x, y);
}
function floreio(ctx, x, y, dir) {
  // arabesco próprio: duas volutas em S
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * 1.25, 1.6); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -28); ctx.bezierCurveTo(-14, -28, -16, -10, -6, -6); ctx.bezierCurveTo(4, -2, 4, 10, -6, 14); ctx.bezierCurveTo(-16, 18, -16, 34, -2, 40); ctx.stroke();
  ctx.beginPath(); ctx.arc(-3, -21, 4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(-1, 37, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function simboloBelly(ctx, x, y, h) {
  ctx.save(); ctx.font = `700 ${h}px "${FONTE_CARTAZ}", Georgia, serif`; ctx.textBaseline = 'alphabetic'; ctx.fillText('B', x, y);
  const w = ctx.measureText('B').width; ctx.lineWidth = Math.max(2, h / 18);
  ctx.beginPath(); ctx.moveTo(x + w * .38, y - h * .86); ctx.lineTo(x + w * .38, y + h * .12); ctx.moveTo(x + w * .62, y - h * .86); ctx.lineTo(x + w * .62, y + h * .12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w * .15, y - h * .36); ctx.lineTo(x + w * .2, y - h * .36); ctx.stroke();
  ctx.restore(); return w;
}
function desenhaCartaz(cv, img, fundo) {
  const K = S.cartaz || {}, mol = K.moldura === false ? 0 : MOL;
  const dpr = 2, W = CW + 2 * mol, H = CH + 2 * mol;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = W + '/' + H;
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  if (mol) { // moldura preta com um filete de brilho
    ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, W, H);
    const gm = ctx.createLinearGradient(0, 0, W, H); gm.addColorStop(0, 'rgba(255,255,255,.10)'); gm.addColorStop(.5, 'rgba(255,255,255,0)'); gm.addColorStop(1, 'rgba(255,255,255,.06)');
    ctx.fillStyle = gm; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#000'; ctx.fillRect(mol - 3, mol - 3, CW + 6, CH + 6);
  }
  ctx.translate(mol, mol); ctx.beginPath(); ctx.rect(0, 0, CW, CH); ctx.clip();
  const R = rnd(S.id), tinta = '#33241a';
  // papel: imagem do próprio jogador, ou papel envelhecido feito por código
  if (fundo) { const sc = Math.max(CW / fundo.width, CH / fundo.height); ctx.drawImage(fundo, (CW - fundo.width * sc) / 2, (CH - fundo.height * sc) / 2, fundo.width * sc, fundo.height * sc); }
  else {
    ctx.fillStyle = '#e8d3a2'; ctx.fillRect(0, 0, CW, CH);
    let g = ctx.createRadialGradient(CW / 2, CH * .45, CH * .15, CW / 2, CH / 2, CH * .72); g.addColorStop(0, 'rgba(255,246,214,.45)'); g.addColorStop(.7, 'rgba(160,115,55,.18)'); g.addColorStop(1, 'rgba(95,60,22,.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    for (let i = 0; i < 22; i++) { const x = R() * CW, y = R() * CH, r = 25 + R() * 110; g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(125,85,35,${.04 + R() * .1})`); g.addColorStop(1, 'rgba(125,85,35,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 4200; i++) { ctx.fillStyle = `rgba(${R() < .55 ? '85,55,20' : '255,250,232'},${R() * .13})`; ctx.fillRect(R() * CW, R() * CH, 1 + R() * 1.6, 1 + R() * 1.6); }
    // bordas queimadas
    for (const [x0, y0, x1, y1] of [[0, 0, 0, 40], [0, CH, 0, CH - 40], [0, 0, 30, 0], [CW, 0, CW - 30, 0]]) { g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(70,40,12,.45)'); g.addColorStop(1, 'rgba(70,40,12,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH); }
  }
  ctx.fillStyle = tinta; ctx.strokeStyle = tinta; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  // WANTED: ocupa ~92% da largura, base a 20% da altura
  ctx.save(); ctx.translate(CW / 2, CH * .195); ctx.scale(1, 1.32); textoAjustado(ctx, 'WANTED', 0, 0, CW * .9, 700, 150); ctx.restore();
  // retrato: 8% a 96% na largura, 21,5% a 66,5% na altura
  const bx = CW * .075, by = CH * .215, bw = CW * .85, bh = CH * .45;
  ctx.fillStyle = 'rgba(205,185,140,.9)'; ctx.fillRect(bx, by, bw, bh);
  if (img) {
    const z = Math.max(1, num(K.zoom) || 1), sc = Math.max(bw / img.width, bh / img.height) * z, iw = img.width * sc, ih = img.height * sc;
    const px = num(K.x ?? 50) / 100, py = num(K.y ?? 35) / 100;
    ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip(); ctx.drawImage(img, bx - (iw - bw) * px, by - (ih - bh) * py, iw, ih);
    ctx.fillStyle = 'rgba(170,125,60,.10)'; ctx.fillRect(bx, by, bw, bh); ctx.restore();
  } else { ctx.fillStyle = 'rgba(51,36,26,.45)'; ctx.font = `700 28px "${FONTE_CARTAZ}", Georgia, serif`; ctx.fillText('SEM RETRATO', CW / 2, by + bh / 2 + 10); }
  ctx.fillStyle = tinta; ctx.lineWidth = 2.5; ctx.strokeRect(bx, by, bw, bh);
  // DEAD OR ALIVE (base a 74%) com volutas dos dois lados descendo até o nome
  const cond = K.cond || 'DEAD OR ALIVE';
  ctx.save(); ctx.translate(CW / 2, CH * .742); ctx.scale(1, 1.18); textoAjustado(ctx, cond.replace(/ /g, '  '), 0, 0, CW * .74, 700, 54); ctx.restore();
  floreio(ctx, CW * .075, CH * .71, 1); floreio(ctx, CW * .925, CH * .71, -1);
  // nome (base a 81,5%)
  const nome = (S.nome || 'Sem nome').replace(/\./g, ' ').trim().toUpperCase().replace(/\s+/g, '·');
  ctx.save(); ctx.translate(CW / 2, CH * .818); ctx.scale(.86, 1.3); textoAjustado(ctx, nome, 0, 0, CW * .8 / .86, 700, 64, 20); ctx.restore();
  // recompensa (base a 91%)
  ctx.textAlign = 'left';
  const bw2 = simboloBelly(ctx, CW * .1, CH * .9, 46);
  ctx.save(); ctx.translate(CW * .1 + bw2 + 10, CH * .9); ctx.scale(1, 1.12); textoAjustado(ctx, fmtRecompensa(S.recompensa), 0, 0, CW * .66, 400, 50, 22); ctx.restore();
  // letra miúda à esquerda, MARINE à direita
  ctx.globalAlpha = .72; ctx.font = '700 6.5px Georgia, serif';
  const miuda = 'ESTE CARTAZ AUTORIZA A CAPTURA DO INDIVÍDUO ACIMA. QUALQUER INFORMAÇÃO SOBRE SEU PARADEIRO DEVE SER LEVADA À BASE MAIS PRÓXIMA. A RECOMPENSA SERÁ PAGA NA ENTREGA. ';
  for (let l = 0; l < 5; l++) { let t = miuda.repeat(3).slice((l * 31) % 70); while (ctx.measureText(t).width > CW * .58) t = t.slice(0, -1); ctx.fillText(t, CW * .085, CH * .925 + l * 8.5); }
  ctx.globalAlpha = 1; ctx.textAlign = 'right';
  ctx.save(); ctx.translate(CW * .93, CH * .962); ctx.scale(1, 1.15); ctx.font = `400 38px "${FONTE_CARTAZ}", Georgia, serif`; ctx.fillText('MARINE', 0, 0); ctx.restore();
  ctx.textAlign = 'center';
}
let cartazImg = null, cartazSrc = '', fundoImg = null, fundoSrc = '';
async function pintaCartaz() {
  const cv = $('#cartazCv'); if (!cv) return;
  await carregaFonteCartaz();
  if (S.imagem && S.imagem !== cartazSrc) { cartazSrc = S.imagem; cartazImg = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = S.imagem; }); }
  if (!S.imagem) { cartazImg = null; cartazSrc = ''; }
  const fu = (S.cartaz || {}).fundo;
  if (fu && fu !== fundoSrc) { fundoSrc = fu; fundoImg = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = fu; }); }
  if (!fu) { fundoImg = null; fundoSrc = ''; }
  desenhaCartaz(cv, cartazImg, fundoImg);
}
function vCartaz() {
  S.cartaz = S.cartaz || {};
  setTimeout(pintaCartaz, 0);
  return `<div class="grid"><section class="p c7 cartaz-wrap"><canvas id="cartazCv" class="cartaz" role="img" aria-label="Cartaz de procurado de ${esc(S.nome || 'Sem nome')}"></canvas></section>
  <section class="p c5"><h2>Cartaz de procurado</h2>
    <label>Nome no cartaz${inp('nome', 'text', 'data-r="names" data-cz')}</label>
    <label style="margin-top:8px">Recompensa (Bellys)${inp('recompensa', 'text', 'inputmode="numeric" data-cz')}</label>
    <label style="margin-top:8px">Condição${sel('cartaz.cond', ['DEAD OR ALIVE', 'ONLY ALIVE', 'ONLY DEAD'], 'data-cz')}</label>
    <div class="row" style="margin-top:10px;align-items:end"><label class="filebtn sm" style="flex:0 0 auto">Trocar retrato<input type="file" accept="image/*" class="hidden" id="fImgCz"></label><span class="note">o mesmo retrato da ficha; dá para colar com Ctrl+V nesta aba</span></div>
    ${S.imagem ? `<label style="margin-top:8px">Zoom${inp('cartaz.zoom', 'range', 'min="1" max="3" step="0.05" data-cz')}</label>
    <label>Horizontal${inp('cartaz.x', 'range', 'min="0" max="100" step="1" data-cz')}</label>
    <label>Vertical${inp('cartaz.y', 'range', 'min="0" max="100" step="1" data-cz')}</label>` : ''}
    <label class="chk" style="margin-top:8px"><input type="checkbox" data-p="cartaz.moldura" data-cz ${S.cartaz.moldura === false ? '' : 'checked'}> Moldura preta</label>
    <div class="row" style="margin-top:8px;align-items:center"><label class="filebtn sm" style="flex:0 0 auto">${S.cartaz.fundo ? 'Trocar' : 'Escolher'} fundo do cartaz<input type="file" accept="image/*" class="hidden" id="fFundoCz"></label>${S.cartaz.fundo ? '<button class="sm ghost" data-act="czSemFundo">Voltar ao papel do site</button>' : ''}</div>
    <p class="note">Opcional: uma imagem de papel sua. Ela fica só na sua ficha, não vai para o site.</p>
    <div class="row" style="margin-top:12px"><button class="pri" data-act="czBaixar">Baixar PNG</button><button class="ghost" data-act="czCopiar">Copiar imagem</button></div>
    <p class="note" style="margin-top:8px">Arte, papel e letreiro feitos pelo site, sem imagem oficial. O PNG sai em alta resolução para usar como token ou em outro site.</p></section></div>`;
}
function cartazBlob() { return new Promise(ok => $('#cartazCv').toBlob(ok, 'image/png')); }
async function cartazBaixar() { const b = await cartazBlob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'procurado-' + (S.nome || 'pirata').replace(/[^\wÀ-ÿ -]/g, '').trim().replace(/\s+/g, '-') + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Cartaz baixado.'); }
async function cartazCopiar() { try { const b = await cartazBlob(); await navigator.clipboard.write([new ClipboardItem({'image/png': b})]); toast('Cartaz copiado: cole com Ctrl+V.'); } catch (e) { toast('O navegador não deixou copiar: use Baixar PNG.'); } }
async function cartazFundo(file) { try { S.cartaz.fundo = await comprimeImg(file, 1000); queueSave(); keepScroll(render); toast('Fundo do cartaz trocado.'); } catch (e) { toast(e.message); } }
async function cartazRetrato(file) { try { S.imagem = await comprimeImg(file, 900); queueSave(); keepScroll(render); toast('Retrato trocado.'); } catch (e) { toast(e.message); } }
