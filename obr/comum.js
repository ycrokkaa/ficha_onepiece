/* Extensão "Ficha OP RPG" para o Owlbear Rodeo: partes usadas pelo fundo e pelos painéis.
   O vínculo token ↔ ficha mora no metadata do token (sincroniza para toda a sala).
   Os números (PV/PP) vêm do Supabase pela função ficha_barras, com o código secreto da ficha. */
(function () {
  const CFG = window.OP_CONFIG || {};
  const KEY = 'app.netlify.fichaonepiece/ficha';        // metadata no token
  const KEY_BARRA = 'app.netlify.fichaonepiece/barra';  // metadata nos itens locais das barras
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const limpaCodigo = t => { const m = String(t || '').match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i); return m ? m[0].toLowerCase() : ''; };

  // Lê vários códigos de uma vez. Devolve {codigo: {nome, resumo, updated}}; códigos que não existem não aparecem.
  async function lerFichas(codigos) {
    const lista = [...new Set(codigos.filter(c => UUID.test(c)))].slice(0, 60);
    if (!lista.length) return {};
    if (!CFG.supabaseUrl || !CFG.supabaseKey) throw new Error('O site está sem a configuração do Supabase (config.js).');
    const r = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/ficha_barras', {
      method: 'POST', cache: 'no-store',
      headers: {'Content-Type': 'application/json', apikey: CFG.supabaseKey},
      body: JSON.stringify({codigos: lista})
    });
    if (!r.ok) {
      const t = await r.text().catch(() => '');
      if (r.status === 404 || /ficha_barras|PGRST202/.test(t)) throw new Error('O banco ainda não tem a função do Owlbear: rode o supabase.sql de novo no Supabase.');
      throw new Error('O Supabase respondeu ' + r.status + '.');
    }
    const out = {};
    for (const x of await r.json()) out[x.codigo] = {nome: x.nome || '', resumo: x.resumo || null, updated: +x.updated || 0};
    return out;
  }
  const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };
  // números prontos para desenhar
  function numeros(res) {
    const r = res || {};
    return {pv: n(r.pv), pvMax: Math.max(1, n(r.pvMax)), pvTemp: n(r.pvTemp), neg: n(r.neg), pp: n(r.pp), ppMax: n(r.ppMax), ppTemp: n(r.ppTemp), exaustao: n(r.exaustao)};
  }
  window.FOP = {CFG, KEY, KEY_BARRA, UUID, limpaCodigo, lerFichas, numeros, SITE: location.origin + '/'};
})();
/* cartão de personagem usado nos dois painéis */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const pct = (a, m) => (m > 0 ? Math.max(0, Math.min(100, a / m * 100)) : 0).toFixed(1) + '%';
  const iniciais = t => (String(t || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('') || '?').toUpperCase();
  function cartao(nome, sub, res, acoes) {
    const N = window.FOP.numeros(res);
    const caido = N.pv <= 0;
    const temp = (t, m) => t > 0 && m > 0 ? `<s style="width:${pct(t, m)}" title="${t} temporários"></s>` : '';
    return `<article class="pj"><div class="topo"><span class="ini" aria-hidden="true">${esc(iniciais(nome))}</span><div class="nomes"><b>${esc(nome || 'Sem nome')}</b><span>${esc(sub || '')}</span></div>${acoes ? `<div class="acoes">${acoes}</div>` : ''}</div>
      <div class="linha"><i style="color:var(--verm)">PV</i><div class="bar ${caido ? 'caido' : ''}" role="meter" aria-label="Pontos de Vida" aria-valuemin="0" aria-valuemax="${N.pvMax}" aria-valuenow="${N.pv}"><u style="width:${pct(N.pv, N.pvMax)}"></u>${temp(N.pvTemp, N.pvMax)}</div><span class="num">${N.pv}<small>/${N.pvMax}</small></span></div>
      <div class="linha"><i style="color:var(--azul)">PP</i><div class="bar pp" role="meter" aria-label="Pontos de Poder" aria-valuemin="0" aria-valuemax="${N.ppMax}" aria-valuenow="${N.pp}"><u style="width:${pct(N.pp, N.ppMax)}"></u>${temp(N.ppTemp, N.ppMax)}</div><span class="num">${N.pp}<small>/${N.ppMax}</small></span></div>
      ${N.pvTemp ? `<span class="tag">+${N.pvTemp} escudo</span>` : ''}${N.ppTemp ? `<span class="tag">+${N.ppTemp} PP temp.</span>` : ''}${N.neg ? `<span class="tag neg">PV negativos ${N.neg}/${N.pvMax}</span>` : caido ? '<span class="tag neg">Caído</span>' : ''}${N.exaustao ? `<span class="tag">Exaustão ${N.exaustao}</span>` : ''}
    </article>`;
  }
  Object.assign(window.FOP, {esc, cartao});
})();
