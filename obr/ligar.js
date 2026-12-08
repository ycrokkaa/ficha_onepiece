/* Popover "Ligar à ficha": aberto pelo menu do token. */
(function () {
  const {KEY, limpaCodigo, lerFichas, cartao, esc} = window.FOP;
  const OBR = window.OBR;
  const $ = s => document.querySelector(s);
  const itemId = new URLSearchParams(location.search).get('item');
  let achada = null, t = null, seq = 0;

  async function previa() {
    const c = limpaCodigo($('#cod').value), meu = ++seq;
    achada = null; $('#ok').disabled = true;
    if (!c) { $('#prev').innerHTML = $('#cod').value.trim() ? '<p class="erro">Isso não parece um código. Ele tem 36 caracteres, com hifens.</p>' : ''; return; }
    $('#prev').innerHTML = '<p class="nota pulsa">Procurando a ficha…</p>';
    try {
      const r = await lerFichas([c]); if (meu !== seq) return;
      const f = r[c];
      if (!f) { $('#prev').innerHTML = '<p class="erro">Nenhuma ficha com esse código. Confira se copiou inteiro, se a ficha está salva na sua conta e se o código não foi trocado.</p>'; return; }
      if (!f.resumo) { $('#prev').innerHTML = '<p class="erro">Achei a ficha, mas ela ainda não mandou PV e PP. Abra a ficha no site e mexa em qualquer coisa para salvar.</p>'; return; }
      achada = {codigo: c, nome: f.nome};
      $('#prev').innerHTML = cartao(f.nome, 'é esta a ficha?', f.resumo);
      $('#ok').disabled = false;
    } catch (e) { if (meu === seq) $('#prev').innerHTML = `<p class="erro">${esc(e.message || e)}</p>`; }
  }
  $('#cod').addEventListener('input', () => { clearTimeout(t); t = setTimeout(previa, 250); });

  OBR.onReady(async () => {
    const [it] = await OBR.scene.items.getItems([itemId]).catch(() => []);
    if (!it) { $('main').innerHTML = '<p class="erro">Não achei esse token na cena.</p>'; return; }
    $('#tok').textContent = 'token: ' + ((it.text && it.text.plainText) || it.name || 'sem nome');
    const v = it.metadata[KEY];
    if (v) {
      $('#cod').value = v.codigo || '';
      for (const k of ['quem', 'numeros']) { const r = document.querySelector(`input[name=${k}][value="${v[k] === 'mestre' ? 'mestre' : 'todos'}"]`); if (r) r.checked = true; }
      const rl = document.querySelector(`input[name=layout][value="${v.layout === 'lados' ? 'lados' : 'dentro'}"]`); if (rl) rl.checked = true;
      $('#ok').textContent = 'Salvar';
      previa();
    } else $('#sair').textContent = 'Cancelar';
    $('#cod').focus();

    $('#f').addEventListener('submit', async e => {
      e.preventDefault(); if (!achada) return;
      const quem = document.querySelector('input[name=quem]:checked').value, numeros = document.querySelector('input[name=numeros]:checked').value, layout = document.querySelector('input[name=layout]:checked').value;
      try {
        const dono = OBR.player.id || await OBR.player.getId();
        await OBR.scene.items.updateItems([itemId], ds => { for (const d of ds) d.metadata[KEY] = {codigo: achada.codigo, nome: achada.nome, dono, quem, numeros, layout}; });
        OBR.broadcast.sendMessage('app.netlify.fichaonepiece/atualizar', 1, {destination: 'ALL'}).catch(() => {});
        OBR.notification.show(`Ficha de ${achada.nome || 'personagem'} ligada ao token.`, 'SUCCESS');
        OBR.popover.close('app.netlify.fichaonepiece/ligar');
      } catch (err) { $('#prev').insertAdjacentHTML('beforeend', `<p class="erro">O Owlbear não deixou mudar este token (${esc(err.message || err)}). Peça ao mestre para ligar, ou para dar permissão de editar tokens.</p>`); }
    });
    $('#sair').addEventListener('click', async () => {
      if (v) {
        try { await OBR.scene.items.updateItems([itemId], ds => { for (const d of ds) delete d.metadata[KEY]; }); OBR.notification.show('Token desligado da ficha.', 'INFO'); }
        catch (err) { OBR.notification.show('O Owlbear não deixou mudar este token.', 'ERROR'); return; }
      }
      OBR.popover.close('app.netlify.fichaonepiece/ligar');
    });
  });
})();
