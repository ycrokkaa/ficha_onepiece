/* Fundo da extensão: roda escondido para cada pessoa da sala.
   - cria os itens do menu de contexto (Ligar à ficha / Desligar)
   - lê PV/PP das fichas ligadas a cada poucos segundos
   - desenha as barras como itens LOCAIS presos ao token: cada pessoa desenha as suas,
     a partir do metadata do token, que o Owlbear sincroniza para toda a sala. */
(function () {
  const {KEY, KEY_BARRA, lerFichas, numeros} = window.FOP;
  const SDK = window.OBRSDK, OBR = window.OBR;
  const INTERVALO = 4000;
  const dados = {};            // codigo -> {nome, resumo, updated}
  const desenhado = new Map(); // tokenId -> {sig, ids}
  let pronto = false, papel = 'PLAYER', eu = '', dpi = 150, ocupado = false, de_novo = false;

  // ---------- paleta Grand Line (a mesma do site) ----------
  const COR = {
    tinta: '#2b1d0e', papel: '#4a3820', borda: '#c5a96c', texto: '#fff7e0',
    pv: '#c62828', pvLuz: '#e65a2b', pp: '#0a4f8c', ppLuz: '#1d8fd6', palha: '#f2c230', caido: '#4a0d0d'
  };

  // retângulo de cantos redondos como Path (coordenadas relativas à posição do item)
  function retRedondo(w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    const M = 0, L = 1, Q = 2, Z = 5;
    return [[M, r, 0], [L, w - r, 0], [Q, w, 0, w, r], [L, w, h - r], [Q, w, h, w - r, h], [L, r, h], [Q, 0, h, 0, h - r], [L, 0, r], [Q, 0, 0, r, 0], [Z]];
  }
  function forma(token, x, y, w, h, r, cor, op, borda, bordaW, z, vis) {
    return SDK.buildPath().commands(retRedondo(w, h, r)).position({x, y})
      .fillColor(cor).fillOpacity(op).strokeColor(borda || cor).strokeOpacity(borda ? 1 : 0).strokeWidth(bordaW || 0)
      .attachedTo(token.id).layer('ATTACHMENT').locked(true).disableHit(true).disableAutoZIndex(true).zIndex(z).visible(vis)
      .metadata({[KEY_BARRA]: token.id}).build();
  }
  function texto(token, x, y, w, h, t, tam, alin, z, vis) {
    return SDK.buildText().textType('PLAIN').plainText(t).position({x, y}).width(w).height(h)
      .fontFamily('Roboto').fontWeight(800).fontSize(tam).textAlign(alin).textAlignVertical('MIDDLE').padding(0).lineHeight(1)
      .fillColor(COR.texto).fillOpacity(1).strokeColor(COR.tinta).strokeOpacity(1).strokeWidth(Math.max(1, tam * .1))
      .attachedTo(token.id).layer('ATTACHMENT').locked(true).disableHit(true).disableAutoZIndex(true).zIndex(z).visible(vis)
      .metadata({[KEY_BARRA]: token.id}).build();
  }

  // caixa do token na cena (sem rotação)
  function caixa(it) {
    const k = dpi / ((it.grid && it.grid.dpi) || dpi), sx = Math.abs(it.scale.x), sy = Math.abs(it.scale.y);
    const off = (it.grid && it.grid.offset) || {x: 0, y: 0};
    const w = (it.image ? it.image.width : dpi) * k * sx, h = (it.image ? it.image.height : dpi) * k * sy;
    return {x: it.position.x - off.x * k * sx, y: it.position.y - off.y * k * sy, w, h};
  }

  function itensDoToken(token, info) {
    const v = token.metadata[KEY] || {};
    const ve = token.visible && (v.quem !== 'mestre' || papel === 'GM' || v.dono === eu);
    const vis = papel === 'GM' ? true : ve;
    if (!vis) return [];
    const mostraNum = v.numeros !== 'mestre' || papel === 'GM' || v.dono === eu;
    const N = numeros(info && info.resumo);
    const b = caixa(token);
    // barras finas por cima da parte de baixo do token (dentro do círculo, acima do rótulo de nome):
    // PV mais larga; PP logo abaixo, mais estreita, acompanhando a curva
    const H = Math.max(b.w * .065, dpi * .04);
    const pad = H * .14, gap = H * .55;
    const larg = {pv: b.w * .76, pp: b.w * .64};
    const yPV = b.y + b.h * .6, yPP = yPV + H + gap;
    let x = 0, W = 0;
    const z0 = 1e6, out = [];
    let z = z0;
    const barra = (y, atual, max, temp, base, luz, rot, extra, Wb) => {
      W = Wb; x = b.x + (b.w - W) / 2;
      const vazio = max <= 0; const ratio = vazio ? 0 : Math.max(0, Math.min(1, atual / max));
      const caido = !vazio && atual <= 0;
      // moldura de tinta + trilho de papel
      out.push(forma(token, x - pad, y - pad, W + pad * 2, H + pad * 2, (H + pad * 2) / 2, COR.tinta, .92, null, 0, z++, vis));
      out.push(forma(token, x, y, W, H, H / 2, caido ? COR.caido : COR.papel, 1, COR.borda, Math.max(1, H * .06), z++, vis));
      const fw = ratio > 0 ? Math.max(H * .5, W * ratio) : 0;
      if (temp > 0 && max > 0) { // escudo / temporários: segmento palha logo depois do preenchimento
        const tw = Math.min(W - Math.max(0, fw - H / 2), Math.max(H * .5, W * Math.min(1, temp / max)) + (fw ? H / 2 : 0));
        out.push(forma(token, x + Math.max(0, fw - H / 2), y, tw, H, H / 2, COR.palha, 1, null, 0, z++, vis));
      }
      if (fw) {
        out.push(forma(token, x, y, fw, H, H / 2, base, 1, null, 0, z++, vis));
        out.push(forma(token, x + H * .15, y + H * .1, Math.max(0, fw - H * .3), H * .38, H * .19, luz, .75, null, 0, z++, vis)); // brilho
      }
      // rótulo à esquerda, números à direita
      const tam = H * .86;
      out.push(texto(token, x + H * .4, y, W * .4, H, rot, tam, 'LEFT', z++, vis));
      if (mostraNum) out.push(texto(token, x + W * .3, y, W * .7 - H * .35, H, extra, tam, 'RIGHT', z++, vis));
    };
    if (!info) { W = larg.pv; x = b.x + (b.w - W) / 2; // ainda sem dados (carregando) ou código que não acha ficha
      const sem = dados.__erro && dados.__lidos;
      out.push(forma(token, x - pad, yPP - pad, W + pad * 2, H + pad * 2, (H + pad * 2) / 2, COR.tinta, .85, null, 0, z++, vis));
      out.push(texto(token, x, yPP, W, H, sem ? 'sem ficha' : '…', H * .72, 'CENTER', z++, vis));
      return out;
    }
    if (v.layout === 'lados') { // barras verticais finas dos dois lados: PV à esquerda, PP à direita, enchendo de baixo para cima
      const L = Math.max(b.w * .07, dpi * .04), A = b.h * .76, y0 = b.y + b.h * .14, p2 = L * .14, folga = b.w * .02;
      const vertical = (xb, atual, max, temp, base, luz, txt) => {
        const vazio = max <= 0, ratio = vazio ? 0 : Math.max(0, Math.min(1, atual / max)), caido = !vazio && atual <= 0;
        out.push(forma(token, xb - p2, y0 - p2, L + p2 * 2, A + p2 * 2, (L + p2 * 2) / 2, COR.tinta, .92, null, 0, z++, vis));
        out.push(forma(token, xb, y0, L, A, L / 2, caido ? COR.caido : COR.papel, 1, COR.borda, Math.max(1, L * .06), z++, vis));
        const fh = ratio > 0 ? Math.max(L * .5, A * ratio) : 0;
        if (temp > 0 && max > 0) { // escudo / temporários: segmento palha logo acima do preenchimento
          const th = Math.min(A - Math.max(0, fh - L / 2), Math.max(L * .5, A * Math.min(1, temp / max)) + (fh ? L / 2 : 0));
          out.push(forma(token, xb, y0 + A - Math.max(0, fh - L / 2) - th, L, th, L / 2, COR.palha, 1, null, 0, z++, vis));
        }
        if (fh) {
          out.push(forma(token, xb, y0 + A - fh, L, fh, L / 2, base, 1, null, 0, z++, vis));
          out.push(forma(token, xb + L * .12, y0 + A - fh + L * .15, L * .34, Math.max(0, fh - L * .3), L * .17, luz, .75, null, 0, z++, vis)); // brilho
        }
        if (mostraNum) { const tw = L * 6, th = L * 1.3; out.push(texto(token, xb + L / 2 - tw / 2, y0 + A + p2 + L * .15, tw, th, txt, L * 1.05, 'CENTER', z++, vis)); }
      };
      vertical(b.x - folga - L, N.pv, N.pvMax, N.pvTemp, COR.pv, COR.pvLuz, N.pv <= 0 && N.neg > 0 ? `−${N.neg}` : String(N.pv));
      vertical(b.x + b.w + folga, N.pp, N.ppMax, N.ppTemp, COR.pp, COR.ppLuz, String(N.pp));
      return out;
    }
    const pvTxt = N.pv <= 0 && N.neg > 0 ? `0/${N.pvMax} (−${N.neg})` : `${N.pv}/${N.pvMax}${N.pvTemp ? ' +' + N.pvTemp : ''}`;
    barra(yPV, N.pv, N.pvMax, N.pvTemp, COR.pv, COR.pvLuz, 'PV', pvTxt, larg.pv);
    barra(yPP, N.pp, N.ppMax, N.ppTemp, COR.pp, COR.ppLuz, 'PP', `${N.pp}/${N.ppMax}${N.ppTemp ? ' +' + N.ppTemp : ''}`, larg.pp);
    return out;
  }

  const token_nome = t => !!(t.text && String(t.text.plainText || '').trim());
  async function desenhar() {
    if (!pronto) return;
    if (ocupado) { de_novo = true; return; }
    ocupado = true;
    try {
      const tokens = await OBR.scene.items.getItems(it => it.type === 'IMAGE' && it.metadata && it.metadata[KEY] && it.metadata[KEY].codigo);
      const vivos = new Set();
      const add = [], del = [];
      for (const t of tokens) {
        vivos.add(t.id);
        const v = t.metadata[KEY], info = dados[v.codigo];
        const sig = JSON.stringify([v, token_nome(t), info && info.resumo, info ? 0 : !!dados.__erro, t.visible, t.scale, t.image && [t.image.width, t.image.height], t.grid, papel, eu, dpi, t.position]);
        const old = desenhado.get(t.id);
        if (old && old.sig === sig) continue;
        if (old) del.push(...old.ids);
        const novos = itensDoToken(t, info);
        add.push(...novos);
        desenhado.set(t.id, {sig, ids: novos.map(x => x.id)});
      }
      for (const [id, d] of desenhado) if (!vivos.has(id)) { del.push(...d.ids); desenhado.delete(id); }
      if (del.length) await OBR.scene.local.deleteItems(del);
      if (add.length) await OBR.scene.local.addItems(add);
    } catch (e) { console.warn('[Ficha OP]', e); }
    ocupado = false;
    if (de_novo) { de_novo = false; desenhar(); }
  }

  async function atualizar() {
    if (!pronto) return;
    try {
      const tokens = await OBR.scene.items.getItems(it => it.metadata && it.metadata[KEY] && it.metadata[KEY].codigo);
      const cods = tokens.map(t => t.metadata[KEY].codigo);
      if (!cods.length) return;
      const r = await lerFichas(cods);
      delete dados.__erro; dados.__lidos = true;
      for (const c of cods) { if (r[c]) dados[c] = r[c]; else delete dados[c]; }
      if (cods.some(c => !r[c])) dados.__erro = true;
      await desenhar();
    } catch (e) { dados.__erro = true; console.warn('[Ficha OP]', e.message || e); }
  }

  async function limparLocais() {
    try { const v = await OBR.scene.local.getItems(it => it.metadata && it.metadata[KEY_BARRA]); if (v.length) await OBR.scene.local.deleteItems(v.map(x => x.id)); } catch (e) {}
    desenhado.clear();
  }

  async function aoAbrirCena(ok) {
    pronto = ok;
    if (!ok) { desenhado.clear(); return; }
    try { dpi = await OBR.scene.grid.getDpi(); } catch (e) {}
    await limparLocais();
    await atualizar(); await desenhar();
  }

  function menus() {
    const icone = location.origin + '/obr/icone-ligar.svg';
    const abre = (ctx, elementId) => {
      const it = ctx.items[0]; if (!it) return;
      OBR.popover.open({id: 'app.netlify.fichaonepiece/ligar', url: '/obr/ligar.html?item=' + encodeURIComponent(it.id), width: 340, height: 600, anchorElementId: elementId});
    };
    OBR.contextMenu.create({
      id: 'app.netlify.fichaonepiece/menu',
      icons: [
        {icon: icone, label: 'Ligar à ficha', filter: {min: 1, max: 1, every: [{key: 'type', value: 'IMAGE'}, {key: ['metadata', KEY], value: undefined}]}},
        {icon: icone, label: 'Ficha ligada', filter: {min: 1, max: 1, every: [{key: 'type', value: 'IMAGE'}, {key: ['metadata', KEY], value: undefined, operator: '!='}]}}
      ],
      onClick: abre
    });
  }

  OBR.onReady(async () => {
    try { papel = await OBR.player.getRole(); eu = OBR.player.id || await OBR.player.getId(); } catch (e) {}
    menus();
    OBR.player.onChange(p => { if (p.role !== papel) { papel = p.role; desenhar(); } });
    OBR.scene.onReadyChange(aoAbrirCena);
    OBR.scene.items.onChange(() => { desenhar(); atualizarSeNovo(); });
    OBR.scene.grid.onChange(g => { if (g && g.dpi && g.dpi !== dpi) { dpi = g.dpi; desenhado.clear(); limparLocais().then(desenhar); } });
    OBR.broadcast.onMessage('app.netlify.fichaonepiece/atualizar', () => atualizar());
    if (await OBR.scene.isReady()) await aoAbrirCena(true);
    setInterval(atualizar, INTERVALO);
  });
  // código novo num token: busca na hora, sem esperar o próximo ciclo
  let tNovo = null;
  function atualizarSeNovo() { clearTimeout(tNovo); tNovo = setTimeout(async () => {
    if (!pronto) return;
    const t = await OBR.scene.items.getItems(it => it.metadata && it.metadata[KEY] && it.metadata[KEY].codigo).catch(() => []);
    if (t.some(x => !dados[x.metadata[KEY].codigo])) atualizar();
  }, 300); }
})();
