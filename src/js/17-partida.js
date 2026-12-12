/* ================= PARTIDA ================= */
async function start() {
  const all = loadLocal(), fs = Object.values(all.fichas || {});
  if (window.OP_DATA) DATA = window.OP_DATA;
  else {
    try { const r = await fetch('data.json'); if (!r.ok) throw 0; DATA = await r.json(); }
    catch (e) { $('#main').innerHTML = '<p class="warn">Não consegui carregar os livros (arquivos data.js e data.json). Confira se eles estão na mesma pasta que o index.html.</p>'; status('erro ao carregar'); return; }
  }
  indexaDados();
  S = all.fichas && all.fichas[all.atual] ? migrate(all.fichas[all.atual]) : fs[0] ? migrate(fs[0]) : semFicha();
  render(); refreshChars(); status(fs.length ? 'salvo neste navegador' : 'nenhuma ficha');
  if (supaOn()) initSupabase();
}
start();
// para testes automáticos e depuração no console
window.OP_DEBUG = () => ({S, C, calc, custoTec, compCalc, xpInfo, akumaGanhos, hbsDe, fichas, textoPdf, parseHomebrew});
