/* Painel da extensão (ícone no canto do Owlbear): lista os tokens ligados com PV e PP. */
(function () {
  const {KEY, lerFichas, cartao, esc} = window.FOP;
  const OBR = window.OBR;
  const $ = s => document.querySelector(s);
  let tokens = [], dados = {}, erro = '', lido = false, papel = 'PLAYER', eu = '', pronto = false;

  const vazio = () => `<div class="vazio"><svg width="72" height="72" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fbf3dc" stroke="#2b1d0e" stroke-width="2"/><rect x="11" y="16" width="26" height="6" rx="3" fill="#e3cf9f" stroke="#2b1d0e"/><rect x="11" y="16" width="17" height="6" rx="3" fill="#c62828"/><rect x="11" y="26" width="26" height="6" rx="3" fill="#e3cf9f" stroke="#2b1d0e"/><rect x="11" y="26" width="11" height="6" rx="3" fill="#0a4f8c"/></svg>
    <h2>Nenhum token ligado</h2>
    <ol class="passos">
      <li>No site da ficha, abra a seção <b>Owlbear Rodeo</b> (abaixo de PV e PP) e copie o código.</li>
      <li>Aqui no mapa, clique com o botão direito no seu token › <b>Ligar à ficha</b>.</li>
      <li>Cole o código. As barras aparecem em cima do token para toda a mesa.</li>
    </ol></div>`;

  function desenhar() {
    if (!pronto) { $('#m').innerHTML = '<p class="nota">Abra uma cena para ver os tokens.</p>'; return; }
    const vis = tokens.filter(t => papel === 'GM' || (t.visible && (t.metadata[KEY].quem !== 'mestre' || t.metadata[KEY].dono === eu)));
    let h = erro ? `<p class="erro">${esc(erro)}</p>` : '';
    if (!vis.length) h += vazio();
    for (const t of vis) {
      const v = t.metadata[KEY], f = dados[v.codigo];
      const tokNome = (t.text && t.text.plainText) || t.name || '';
      const sub = [tokNome && tokNome !== (f && f.nome) ? 'token: ' + tokNome : '', !t.visible ? 'oculto' : '', v.quem === 'mestre' ? 'só mestre e dono' : ''].filter(Boolean).join(' · ');
      const acoes = `<button class="mini" data-ver="${esc(t.id)}" title="Centralizar o mapa neste token">Ver</button>${papel === 'GM' || v.dono === eu ? `<button class="mini" data-edit="${esc(t.id)}" title="Trocar o código ou quem vê">⚙</button>` : ''}`;
      const podeNum = v.numeros !== 'mestre' || papel === 'GM' || v.dono === eu;
      h += f ? (podeNum ? cartao(f.nome || v.nome, sub, f.resumo, acoes) : cartao(f.nome || v.nome, sub, {pv: 1, pvMax: 1, pp: 1, ppMax: 1}, acoes).replace(/<span class="num">.*?<\/span>/g, '<span class="num">—</span>'))
        : `<article class="pj"><div class="topo"><div class="nomes"><b>${esc(v.nome || 'Ficha')}</b><span>${lido && !erro ? 'código sem ficha: trocado ou apagado no site' : erro ? 'sem conexão' : 'carregando…'}</span></div><div class="acoes">${acoes}</div></div></article>`;
    }
    $('#m').innerHTML = h;
  }

  async function lerTokens() {
    if (!pronto) { tokens = []; return; }
    tokens = await OBR.scene.items.getItems(it => it.type === 'IMAGE' && it.metadata && it.metadata[KEY] && it.metadata[KEY].codigo).catch(() => []);
  }
  async function atualizar() {
    await lerTokens();
    try { dados = await lerFichas(tokens.map(t => t.metadata[KEY].codigo)); erro = ''; }
    catch (e) { erro = e.message || String(e); }
    lido = true;
    $('#hora').textContent = 'atualizado às ' + new Date().toLocaleTimeString('pt-BR');
    desenhar();
  }

  document.addEventListener('click', async e => {
    const ver = e.target.closest('[data-ver]'), ed = e.target.closest('[data-edit]');
    if (ver) { const b = await OBR.scene.items.getItemBounds([ver.dataset.ver]).catch(() => null); if (b) OBR.viewport.animateToBounds(b); OBR.player.select([ver.dataset.ver]); }
    if (ed) OBR.popover.open({id: 'app.netlify.fichaonepiece/ligar', url: '/obr/ligar.html?item=' + encodeURIComponent(ed.dataset.edit), width: 340, height: 600, anchorReference: 'POSITION', anchorPosition: {left: 420, top: 80}});
  });

  OBR.onReady(async () => {
    try { papel = await OBR.player.getRole(); eu = OBR.player.id || await OBR.player.getId(); } catch (e) {}
    pronto = await OBR.scene.isReady();
    OBR.scene.onReadyChange(ok => { pronto = ok; atualizar(); });
    OBR.scene.items.onChange(async () => { await lerTokens(); desenhar(); if (tokens.some(t => !dados[t.metadata[KEY].codigo])) atualizar(); });
    OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; desenhar(); } });
    await atualizar();
    setInterval(atualizar, 4000);
  });
})();
