/* ================= OWLBEAR RODEO: código que liga a ficha a um token ================= */
const OBR_MANIFEST = location.origin + '/obr/manifest.json';
function obrPainel() {
  const cod = isUuid(S.obrCodigo) ? S.obrCodigo : '';
  let corpo;
  if (!supaOn()) corpo = '<p class="note">Este site está sem banco de dados configurado, então o Owlbear não tem de onde ler a ficha.</p>';
  else if (!RB) corpo = '<p class="note">Entre com Google primeiro. A extensão lê a ficha salva na sua conta, não a deste navegador.</p>';
  else if (!cod) corpo = `<p class="note">Crie um código secreto para esta ficha. Quem tiver o código vê só os números de PV e PP, nada mais.</p>
    <button class="sm pri" data-obr="gerar">Criar código do Owlbear</button>`;
  else corpo = `<div class="obrcod"><code id="obrCod">${esc(cod)}</code><button class="sm pri" data-obr="copiar">Copiar</button><button class="sm ghost" data-obr="trocar">Trocar código</button></div>
    <ol class="obrpassos">
      <li>No Owlbear Rodeo, instale a extensão com este link (uma vez só): <code class="obrman">${esc(OBR_MANIFEST)}</code> <button class="sm ghost" data-obr="manifest">Copiar link</button></li>
      <li>Ligue a extensão na sala (o dono da sala faz isso).</li>
      <li>Clique com o botão direito no seu token › <b>Ligar à ficha</b> › cole o código.</li>
    </ol>
    <p class="note">PV e PP aparecem no token para todos da sala e mudam sozinhos alguns segundos depois de você mexer aqui. Trocar o código desliga os tokens que usavam o antigo.</p>`;
  const aviso = OBR_COLS === false ? '<p class="warn">O banco ainda não tem as colunas do Owlbear: rode o arquivo <b>supabase.sql</b> de novo no SQL Editor do Supabase.</p>' : '';
  return `<section class="p c12 obrbox"><details${cod && !aviso ? '' : ' open'}><summary><span class="obrico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10" fill="#0a4f8c" stroke="#f2c230" stroke-width="2"/><rect x="6" y="8" width="12" height="3" rx="1.5" fill="#e65a2b"/><rect x="6" y="13" width="9" height="3" rx="1.5" fill="#1d8fd6"/></svg></span>Owlbear Rodeo <small>barras de PV e PP no seu token</small></summary>${aviso}${corpo}</details></section>`;
}
let obrTrocaArmada = 0;
const novoUuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-obr]'); if (!b) return;
  const a = b.dataset.obr;
  const copia = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch (err) { toast('Não deu para copiar direto: selecione o texto e use Ctrl+C.'); } };
  if (a === 'copiar') return copia(S.obrCodigo, 'Código copiado. Cole no Owlbear: botão direito no token › Ligar à ficha.');
  if (a === 'manifest') return copia(OBR_MANIFEST, 'Link da extensão copiado.');
  if (a === 'trocar' && Date.now() - obrTrocaArmada > 4000) { obrTrocaArmada = Date.now(); b.textContent = 'Toque de novo para trocar'; return; }
  if (a === 'gerar' || a === 'trocar') {
    S.obrCodigo = novoUuid(); obrTrocaArmada = 0;
    queueSave(); await saveNow(); keepScroll(render);
    toast(a === 'gerar' ? 'Código criado. Agora copie e cole no Owlbear.' : 'Código trocado. Os tokens ligados ao código antigo param de atualizar.');
  }
});
