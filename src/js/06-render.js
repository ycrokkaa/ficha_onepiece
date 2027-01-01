/* ================= RENDER ================= */
let C = {};
const route = () => (location.hash || '#inicio').slice(1).split('?')[0];
const VIEWS = () => ({inicio: vHome, ficha: vFicha, cartaz: vCartaz, habilidades: vHabs, tecnicas: vTec, akuma: vAkuma, haki: vHaki, companheiros: vComp, inventario: vInv, guia: vGuia, campanhas: vCamp, temas: vTemas, criar: vCriar});
let rendering = false;
function render() {
  if (rendering || !DATA) return; rendering = true;
  const a = document.activeElement, fp = a && a.dataset && a.dataset.p, fid = a && a.id, pos = a && a.selectionStart;
  try { render_(); } finally { rendering = false; }
  const x = fp ? document.querySelector(`[data-p="${CSS.escape(fp)}"]`) : fid ? document.getElementById(fid) : null;
  if (x && x !== document.activeElement) { x.focus({preventScroll: true}); try { if (pos != null) x.setSelectionRange(pos, pos); } catch (_) {} }
}
function vSemFicha() {
  return `<div class="grid"><section class="p c12"><h2>Nenhuma ficha aberta</h2><p>Você está sem fichas. Esta parte do site mostra a ficha de um personagem, então só aparece quando existir uma.</p>
    <div class="row" style="margin-top:10px"><button class="pri" data-act="hNova">Criar ficha</button><button class="ghost" data-act="hImp">Importar ficha</button></div></section></div>`;
}
function render_() {
  wzSinc(); exSinc(); C = calc(S); const r = route(); const mudouAba = document.body.dataset.route !== r; document.body.dataset.route = r;
  document.querySelectorAll('#nav a').forEach(a => { const on = a.getAttribute('href') === '#' + r; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (mudouAba) menuNaAba();
  const daFicha = ['ficha', 'cartaz', 'habilidades', 'tecnicas', 'akuma', 'haki', 'companheiros', 'inventario'].includes(r);
  const semFicha = S._vazia && (daFicha || r === 'criar');
  let h = semFicha ? vSemFicha() : (VIEWS()[r] || vHome)();
  // o painel de pendências aparece em todas as abas da ficha
  if (daFicha && !S._vazia && !/class="p c12 lemb"/.test(h)) h = `<div class="grid" style="margin-bottom:14px">${lembrete()}</div>` + h;
  $('#main').innerHTML = semFicha ? h : capa(r) + (r === 'ficha' ? fichaTopo() : '') + h;
  const passo = $('.wzs.on'); if (passo) passo.closest('.wzsteps').scrollLeft = passo.offsetLeft - 40; // no celular o passo atual fica à vista
  if (r === 'campanhas') enterCamp(); else campTimer(false);
  if (r === 'habilidades' && !S._vazia) renderCatalog();
  upd();
}
function xpInfo() {
  const nx = nivelDoXP(S.xp), e = epicoDoXP(S.xp), px = proxXP(S.xp);
  return `XP dá nível ${e || nx}` + (px ? ` · faltam ${px.falta.toLocaleString('pt-BR')} para o ${px.nivel}º` : ' · nível máximo');
}
function flat() {
  const pct = (a, b) => (b ? Math.max(0, Math.min(100, a / b * 100)) : 0) + '%';
  const m = {N: C.N + (C.epico ? ' (épico ' + C.epico + ')' : ''), prof: sg(C.prof), pvMax: C.pvMax, pvAtual: C.pvAtual, ppMax: C.ppMax, ppAtual: C.ppAtual,
    pvNeg: Math.max(0, num(S.pv.dano) - C.pvMax), cr: C.cr, cd: C.cd, atkTec: sg(C.atkTec), cdAk: C.cdAk, atkAk: sg(C.atkAk), cdHaki: C.cdHaki,
    ini: sg(C.ini), desl: fmtM(C.desl), nado: fmtM(C.nado), carga: String(+C.carga.toFixed(1)).replace('.', ','), cargaMax: C.cargaMax, oficio: sg(C.oficio),
    dvLiv: C.dvLivres, ptTotal: C.ptTotal, ptGasto: C.ptGasto, paTotal: C.paTotal, paLivre: C.paLivre, paGasto: C.paGasto, hakiEst: C.hakiEstagio,
    desAtk: sg(C.desarmado.atk), desDano: C.desarmado.dano + (C.desarmado.extra ? ' + ' + C.desarmado.extra : ''), xpInfo: xpInfo(), pvTemp: num(S.pv.temp), ppTemp: num(S.pp.temp), nPend: C.pend.length,
    pvSrc: partsTxt(C.pvParts), ppSrc: partsTxt(C.ppParts), crSrc: partsTxt(C.crParts), cdSrc: partsTxt(C.cdParts),
    pvW: pct(C.pvAtual, C.pvMax), ppW: pct(C.ppAtual, C.ppMax), negW: pct(Math.max(0, num(S.pv.dano) - C.pvMax), C.pvMax)};
  for (const a of ATR) { m['m' + a] = sg(C.A[a].m); m['v' + a] = C.A[a].v; m['s' + a] = sg(C.salv[a].t); m['ss' + a] = partsTxt(C.salv[a].parts); m['sf' + a] = C.salv[a].fl; }
  for (const [n] of PERICIAS) { m['p' + n] = sg(C.per[n].t); m['pp' + n] = C.per[n].pas; m['ps' + n] = partsTxt(C.per[n].parts); m['pf' + n] = C.per[n].fl; }
  return m;
}
function upd() {
  C = calc(S); const m = flat();
  document.querySelectorAll('[data-k]:not([data-act]):not([data-wz])').forEach(el => { const k = el.dataset.k; if (k in m) el.textContent = m[k]; });
  document.querySelectorAll('[data-w]').forEach(el => { const k = el.dataset.w; if (k in m) el.style.width = m[k]; });
  avisaPend();
  const nb = $('#negBox'); if (nb) nb.classList.toggle('hidden', !(num(S.pv.dano) > C.pvMax));
}

/* ---------- aba Ficha ---------- */
const GRADS = ['Profissional', 'Especialista', 'Mestre', 'Grão-Mestre'];
// Estilos separados por livro, para deixar claro o que é material extra
const estGrupos = () => [['Livro do Jogador 2.1', DATA.estilos.filter(e => e.livro !== 'ec')], [EC_NOME + ' (material extra)', DATA.estilos.filter(e => e.livro === 'ec')]];
const selEstilo = i => `<select data-p="classes.${i}.est" data-r>${estGrupos().map(([g, L]) => `<optgroup label="${esc(g)}">${L.map(e => `<option ${S.classes[i].est === e.nome ? 'selected' : ''}>${esc(e.nome)}</option>`).join('')}</optgroup>`).join('')}</select>`;
const antOpcoes = () => DATA.antecedentes.map(a => a.livro === 'ec' ? [a.nome, `${a.nome} (${EC_NOME}, só Hito-Hito no Mi)`] : a.nome);
function vFicha() {
  const m = flat();
  const cls = S.classes.map((c, i) => `<div class="row" style="margin-bottom:6px;align-items:end">
    <label style="flex:2 1 170px">${i === 0 ? 'Estilo de Combate' : 'Multiestilo'}${selEstilo(i)}</label>
    <label style="flex:0 1 80px">Nível${inp('classes.' + i + '.nivel', 'number', 'min="1" max="20" data-r')}</label>
    <label style="flex:1 1 120px">Atributo primário${sel('classes.' + i + '.prim', atrsPrimarios(c.est).map(a => [a, ATRN[a]]), 'data-r')}</label>
    ${i > 0 ? `<button class="del" data-act="delClass" data-i="${i}" aria-label="Remover multiestilo">×</button>` : ''}</div>`).join('');
  const e1 = EST[S.classes[0].est] || {};
  const esp = ESPC[S.especie] || {};
  const especies = DATA.especies.map(e => e.nome);
  const profs = [['', '— escolha —'], ...DATA.profissoes.map(p => p.nome)];
  return `<div class="grid">${lembrete()}
  <section class="p c8" id="sec-pers"><h2>Personagem</h2>
    <div class="row"><label style="flex:2 1 200px">Nome${inp('nome', 'text', 'data-r="names"')}</label><label>Alcunha${inp('alcunha')}</label><label>Jogador${inp('jogador')}</label></div>
    <div class="row" style="margin-top:8px">
      <label>Espécie ${pg(esp.p)}${sel('especie', especies, 'data-r')}</label>
      ${S.especie === 'Mestiços' ? `<label>1ª espécie${sel('especie2', [['', '—'], ...especies.filter(x => x !== 'Mestiços')], 'data-r')}</label><label>2ª espécie${sel('especie2b', [['', '—'], ...especies.filter(x => x !== 'Mestiços')], 'data-r')}</label>` : ''}
      ${VAR_ESP[S.especie] ? `<label>Variante${sel('varEsp', [['', '— escolha —'], ...Object.keys(VAR_ESP[S.especie])], 'data-r')}</label>` : ''}
      ${S.especie === 'Humanos' ? `<label>Falha de caráter ${pg(22)}${sel('falha', [['', '— escolha —'], ...FALHAS_HUMANAS], 'data-r')}</label>` : ''}
      <label>Variação rara ${pg(32)}${sel('variante', [['', 'Nenhuma'], ...DATA.variacoesRaras.map(v => v.nome)])}</label>
      <label style="flex:0 1 120px">Tamanho${sel('tamanho', TAMANHOS, 'data-r')}</label>
      <label style="flex:0 1 170px">Experiência (XP)${inp('xp', 'text', 'inputmode="numeric" autocomplete="off"')}<small class="note" style="display:block;margin-top:2px">${cv('xpInfo', xpInfo())}</small></label></div>
    <div style="margin-top:12px">${cls}
      <button class="sm ghost" data-act="addClass">+ Multiestilo</button>
      <p class="note" style="margin-top:6px"><b>${esc(S.classes[0].est)}</b> ${pg(e1.p)}: dado de vida d${dvDe(S.classes[0].est, S)}; salvaguardas ${esc((e1.salvaguardas || []).join(' e '))}; ${esc(e1.pericias || '')} Equipamentos: ${esc(e1.equipProf || '')} Arma favorita: ${esc(e1.armaFavorita || '')}</p></div>
    <div class="row" style="margin-top:8px">
      ${S.profissoes.map((p, i) => `<label style="flex:2 1 170px">Profissão ${i + 1}${sel('profissoes.' + i + '.n', profs)}</label><label style="flex:1 1 120px">Graduação${sel('profissoes.' + i + '.grad', GRADS, 'data-r')}</label>`).join('')}
      <button class="sm ghost" data-act="addProf" style="align-self:end">+ Profissão</button></div>
    <div class="row" style="margin-top:8px">
      <label>Antecedente ${pg(170)}${sel('antecedente', [['', '— escolha —'], ...antOpcoes()])}</label>
      <label>Tripulação${inp('tripulacao')}</label><label>Função a bordo${inp('funcao')}</label></div>
    <div class="row" style="margin-top:8px"><label style="flex:2 1 260px">Sonho${inp('sonho')}</label><label>Caminho ${pg(161)}${sel('caminho', [['', '— escolha —'], ...CAMINHOS])}</label><label>Código de honra${inp('codigo')}</label></div>
  </section>
  <section class="p c4"><h2>Cartaz</h2>
    <div class="frame"><span class="tsuba a"></span><div class="wanted">PROCURADO</div>
    <label class="portrait" for="fImg">${S.imagem ? `<img src="${esc(S.imagem)}" alt="Retrato do personagem">` : 'Toque para escolher uma imagem'}</label>
    <div class="plate"><b>${esc(S.nome || 'Sem nome')}</b><small>${esc([S.alcunha, S.classes.map(c => c.est + ' ' + c.nivel).join(' / ')].filter(Boolean).join(' · '))}</small>
      <div class="bounty"><i>฿</i>${inp('recompensa', 'text', 'inputmode="numeric" aria-label="Recompensa em Bellys" placeholder="0"')}</div></div>
    <div class="marine">MARINHA</div></div>
    <input type="file" id="fImg" accept="image/*" class="hidden">${S.imagem ? '<button class="sm ghost" data-act="rmImg" style="margin-top:8px">Remover imagem</button>' : ''}</section>

  <section class="c12 vitals">
    <div class="vit"><label>Pontos de Vida ${pg(10)}</label><div class="big">${cv('pvAtual', C.pvAtual)} <small>/ ${cv('pvMax', C.pvMax)}</small> <small class="tag">+${cv('pvTemp', num(S.pv.temp))} escudo</small></div>
      <div class="bar"><i data-w="pvW" style="width:${m.pvW}"></i></div>
      <div class="mini"><label>Dano recebido${inp('pv.dano', 'number', 'min="0"')}</label><label>Pontos de Escudo (temp.)${inp('pv.temp', 'number', 'min="0"')}</label></div>
      <div class="row" style="gap:6px;margin-top:6px"><input id="qPV" type="number" inputmode="numeric" placeholder="valor" aria-label="Quanto de dano ou cura" style="width:90px"><button class="sm" data-act="dano">Dano</button><button class="sm ghost" data-act="cura">Cura</button></div>
      <div id="negBox" class="${num(S.pv.dano) > C.pvMax ? '' : 'hidden'}"><p class="warn" style="margin-top:6px">PV negativos: ${cv('pvNeg', m.pvNeg)} de ${cv('pvMax', C.pvMax)}. Chegou ao máximo, o personagem morre ${pg(293)}.</p><div class="bar"><i data-w="negW" style="width:${m.negW}"></i></div></div>
      <details class="src"><summary>De onde veio</summary>${cv('pvSrc', m.pvSrc)}<label style="margin-top:6px">Outros${inp('outros.pv', 'number')}</label>
        <div class="row" style="margin-top:6px"><label>Vida por nível${sel('pvModo', [['rolagem', 'Rolagem (o livro)'], ['media', 'Média (regra de mesa)']], 'data-r')}</label></div>
        ${S.pvModo === 'rolagem' && C.niveisSeg.length ? `<div class="row" style="gap:4px;margin-top:6px">${C.niveisSeg.map((x, i) => `<label style="flex:0 1 74px">${i + 2}º d${x.d}${inp('pvRol.' + i, 'number', `min="1" max="${x.d}"`)}</label>`).join('')}</div>` : ''}</details></div>
    <div class="vit"><label>Pontos de Poder ${pg(36)}</label><div class="big">${cv('ppAtual', C.ppAtual)} <small>/ ${cv('ppMax', C.ppMax)}</small> <small class="tag">+${cv('ppTemp', num(S.pp.temp))} temp.</small></div>
      <div class="bar pe"><i data-w="ppW" style="width:${m.ppW}"></i></div>
      <div class="mini"><label>Energia gasta${inp('pp.gasto', 'number', 'min="0"')}</label><label>PP temporários${inp('pp.temp', 'number', 'min="0"')}</label></div>
      <div class="row" style="gap:6px;margin-top:6px"><input id="qPP" type="number" inputmode="numeric" placeholder="valor" aria-label="Quantos PP" style="width:90px"><button class="sm" data-act="gastaPP">Gastar</button><button class="sm ghost" data-act="recPP">Recuperar</button></div>
      <details class="src"><summary>De onde veio</summary>${cv('ppSrc', m.ppSrc)}<label style="margin-top:6px">Outros${inp('outros.pp', 'number')}</label></details></div>
    <div class="vit"><label>Exaustão ${pg(37)}</label><div class="big">${inp('exaustao', 'number', 'min="0" max="6" data-r style="font-size:28px;width:90px"')}</div>
      <p class="note">${C.desmaio ? '<b>Nível 6: desmaio.</b>' : C.exD20 ? `${C.exD20} em testes de d20 e −${String(C.exDesl).replace('.', ',')} m de deslocamento.` : 'Cada nível: −2 no d20 e −1,5 m.'}</p>
      <div class="row" style="margin-top:6px"><button class="sm ghost" data-act="descCurto">Descanso curto</button><button class="sm ghost" data-act="descLongo">Descanso longo</button></div>
      <p class="note" style="margin-top:4px">Longo ${pg(278)}: PV e PP cheios (só metade dos PP se exausto), recupera metade dos dados de vida e −1 exaustão.</p></div>
    <div class="vit"><label>Dados de vida ${pg(278)}</label><div class="big">${cv('dvLiv', C.dvLivres)} <small>/ ${C.dvTot}</small></div>
      <div class="row" style="gap:6px;margin-top:6px">${Object.entries(C.dvs).map(([d, n]) => `<button class="sm" data-act="gastaDV" data-d="${d}" title="Rola 1d${d} + mod. CON e cura">Gastar d${d} <small>(${n})</small></button>`).join('')}</div>
      <label style="margin-top:6px">Gastos${inp('dvGastos', 'number', 'min="0" data-r')}</label></div>
  </section>
  ${exPainel()}
  ${indPainel()}
  ${obrPainel()}

  <section class="p c12"><h2>Condições ${pg(269)} <small>toque para ligar; passe o mouse para ler</small></h2>
    <div class="cgrid">${DATA.condicoes.map(c => { const on = S.conds.includes(c.nome); return `<label class="tog chk ${on ? 'on' : ''}" title="${esc(c.texto)}"><input type="checkbox" data-act="cond" data-n="${esc(c.nome)}" ${on ? 'checked' : ''}> ${esc(c.nome)}</label>`; }).join('')}</div>
    ${S.conds.length ? `<div class="list" style="margin-top:8px">${DATA.condicoes.filter(c => S.conds.includes(c.nome)).map(c => `<p class="note"><b>${esc(c.nome)}</b> ${pg(c.p)}: ${esc(c.texto)}</p>`).join('')}</div>` : ''}</section>

  <section class="p c12" id="sec-atr"><h2>Atributos ${pg(11)} <small>valor = base + bônus (espécie, AVA, itens)</small></h2>
    <div class="attrs">${ATR.map(a => `<div class="attr"><b>${ATRN[a]}</b><div class="mod">${cv('m' + a, sg(C.A[a].m))}</div><div class="val">valor ${cv('v' + a, C.A[a].v)}</div>
      <div class="ins"><label>Base${inp('atr.' + a + '.base', 'number')}</label><label>Bônus${inp('atr.' + a + '.bonus', 'number')}</label></div></div>`).join('')}</div>
    <p class="note">${esc((esp.campos || {})['Ajuste de Atributo'] || '')} ${S.wz && !S.wz.velha ? `<button class="sm ghost" data-act="pendIr" data-k="bonus">Escolher de onde vêm os bônus (espécie, antecedente, AVA)</button>` : `<span class="row" style="display:inline-flex;gap:6px;align-items:center">AVA aplicados ${inp('avaFeitos', 'number', 'min="0" data-r style="width:64px" aria-label="AVA aplicados"')}</span>`}</p></section>

  <section class="p c7" id="sec-per"><h2>Perícias ${pg(260)} <small>P proficiente · E expertise (dobra) · passiva = 10 + total</small></h2>
    <div class="scroll"><table><thead><tr><th>Perícia</th><th>Atr.</th><th>P</th><th>E</th><th class="n">Outros</th><th class="n">Total</th><th class="n">Pas.</th></tr></thead><tbody>
    ${PERICIAS.map(([n, a]) => `<tr title="${esc(partsTxt(C.per[n].parts))}"><td>${esc(n)}<small class="indfl" data-k="pf${esc(n)}">${esc(C.per[n].fl)}</small></td><td>${sel('per.' + n + '.a', [['', a], ...ATR.filter(x => x !== a)], 'aria-label="Atributo de ' + esc(n) + '" style="padding:2px;width:auto" data-r')}</td>
      <td>${inp('per.' + n + '.p', 'checkbox', 'aria-label="Proficiente em ' + esc(n) + '"')}</td><td>${inp('per.' + n + '.e', 'checkbox', 'aria-label="Expertise em ' + esc(n) + '"')}</td>
      <td class="n">${inp('per.' + n + '.o', 'number', 'aria-label="Outros"')}</td><td class="tot">${cv('p' + n, sg(C.per[n].t))}</td><td class="n muted">${cv('pp' + n, C.per[n].pas)}</td></tr>`).join('')}
    <tr><td>Teste de profissão ${pg(131)}</td><td>${sel('oficio.atr', ATR, 'style="padding:2px;width:auto" aria-label="Atributo do teste de profissão"')}</td><td class="muted" colspan="2">sempre</td><td class="n">${inp('oficio.o', 'number', 'aria-label="Outros"')}</td><td class="tot">${cv('oficio', sg(C.oficio))}</td><td></td></tr>
    </tbody></table></div></section>

  <section class="c5" style="display:flex;flex-direction:column;gap:14px">
    <div class="p"><h2>Salvaguardas ${pg(11)}</h2><table><thead><tr><th>Atributo</th><th>Prof.</th><th class="n">Outros</th><th class="n">Total</th></tr></thead><tbody>
      ${ATR.map(a => `<tr title="${esc(partsTxt(C.salv[a].parts))}"><td>${ATRN[a]}${C.salv[a].auto ? ' <span class="tag">estilo</span>' : ''}<small class="indfl" data-k="sf${a}">${esc(C.salv[a].fl)}</small></td><td><input type="checkbox" data-act="salvP" data-a="${a}" ${C.salv[a].prof ? 'checked' : ''} aria-label="Proficiente em ${ATRN[a]}"></td><td class="n">${inp('salv.' + a + '.o', 'number', 'aria-label="Outros"')}</td><td class="tot">${cv('s' + a, sg(C.salv[a].t))}</td></tr>`).join('')}
    </tbody></table><p class="note">Multiestilo não dá salvaguardas novas: valem as do 1º Estilo ${pg(113)}.</p></div>
    <div class="p"><h2>Ataque desarmado ${pg(290)}</h2><p><b>${cv('desAtk', sg(C.desarmado.atk))}</b> para acertar · dano <b>${cv('desDano', m.desDano)}</b> Contundente <span class="note">(${esc(C.desarmado.atr)}; ${esc(C.desarmado.fonte)})</span></p>
      <label class="chk">${inp('corporal', 'checkbox', 'data-r')} Arma favorita: corpo (usa o atributo primário)</label></div>
  </section>

  <section class="p c12"><h2>Estatísticas <small>o campo sob cada número soma outros bônus</small></h2>
    <div class="stats">
      <div class="stat"><span>Classe de Resistência ${pg(12)}</span><b>${cv('cr', C.cr)}</b>${inp('outros.cr', 'number', 'aria-label="Outros bônus de CR"')}${partsHtml(C.crParts, 'crSrc')}
        <label class="chk">${inp('togs.armadura', 'checkbox', 'data-r')} de armadura</label>${temHB(S, 'Defesa Ofensiva') ? `<label class="chk">${inp('togs.armaFav', 'checkbox', 'data-r')} empunhando a arma favorita</label>` : ''}</div>
      <div class="stat"><span>CD das Técnicas ${pg(36)}</span><b>${cv('cd', C.cd)}</b><div class="row" style="gap:4px;flex-wrap:nowrap">${sel('cdAtr', atrsCD(S.classes[0].est).map(a => [a, a]), 'data-r style="padding:3px;font-size:13px" aria-label="Atributo da CD"')}${inp('outros.cd', 'number', 'style="width:60px" aria-label="Outros bônus de CD"')}</div>${partsHtml(C.cdParts, 'cdSrc')}</div>
      <div class="stat"><span>Ataque das Técnicas</span><b>${cv('atkTec', sg(C.atkTec))}</b>${inp('outros.atk', 'number', 'aria-label="Outros bônus de ataque"')}<small class="src">proficiência + mod. ${esc(C.cdAtr)}${C.indAtk.length ? ' · ' + esc(partsTxt(C.indAtk)) : ''}</small></div>
      ${S.akuma.tem ? `<div class="stat"><span>CD da Akuma no Mi ${pg(192)}</span><b>${cv('cdAk', C.cdAk)}</b>${inp('outros.cdAk', 'number', 'aria-label="Outros bônus de CD da Akuma"')}<small class="src">8 + proficiência + mod. ${esc(C.akAtr)} · ataque ${cv('atkAk', sg(C.atkAk))}</small></div>` : ''}
      ${C.hakiDesperto ? `<div class="stat"><span>CD do Haki ${pg(233)}</span><b>${cv('cdHaki', C.cdHaki)}</b><small class="src">8 + proficiência + mod. VON</small></div>` : ''}
      <div class="stat"><span>Iniciativa ${pg(289)}</span><b>${cv('ini', sg(C.ini))}</b>${inp('outros.ini', 'number', 'aria-label="Outros bônus de iniciativa"')}<small class="src">teste de Destreza</small>${C.iniFl ? `<small class="indfl">${esc(C.iniFl)}</small>` : ''}</div>
      <div class="stat"><span>Deslocamento</span><b>${cv('desl', fmtM(C.desl))}</b>${inp('outros.desl', 'number', 'step="1.5" aria-label="Outros bônus de deslocamento"')}<small class="src">nado ${cv('nado', fmtM(C.nado))}${C.deslFonte ? ' · ' + esc(C.deslFonte.l) + ' (' + pgTx(C.deslFonte.p) + ')' : ''}</small></div>
      <div class="stat"><span>Nado (outros)</span>${inp('outros.nado', 'number', 'step="1.5" aria-label="Outros bônus de nado"')}</div>
    </div></section>

  <section class="p c12" id="sec-hb"><h2>Habilidades Básicas ${pg(38)} <small>1 inata do Estilo + 1 no 1º, 2º e 3º nível</small></h2>
    <div class="row"><label>Inata do Estilo${sel('hbInata', [['', '— escolha —'], ...(e1.hbInata || [])], 'data-r')}</label>
      ${[0, 1, 2].map(i => `<label>${i + 1}º nível${sel('hbs.' + i, [['', '— escolha —'], ...DATA.habilidadesBasicas.map(h => h.nome)], 'data-r' + (C.N < i + 1 ? ' disabled' : ''))}</label>`).join('')}</div>
    ${temHB(S, 'Quebrador de Regras') ? `<p class="note" style="margin-top:6px">Quebrador de Regras: <label class="chk"><input type="checkbox" data-act="quebrador" data-n="Vitalidade Exuberante" ${(S.quebrador || []).includes('Vitalidade Exuberante') ? 'checked' : ''}> Vitalidade Exuberante (dado de vida sobe um passo)</label></p>` : ''}
    <div class="hlist" style="margin-top:8px">${hbsDe(S).map(n => HB[n] ? `<details class="hab k-esp"><summary><span class="seal" aria-hidden="true">${esc(n[0])}</span><span class="ht"><b>${esc(n)}</b><span class="hsub">${esc(preview(HB[n].texto, n))}</span></span><span class="hend"><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip">Habilidade Básica</span><span class="chip plain">p${HB[n].p}</span></span></summary><div class="body">${txt(HB[n].texto)}</div></details>` : '').join('')}</div></section>

  <section class="p c12"><h2>Ataques <small>pegue armas prontas no Inventário</small></h2>
    <div class="scroll"><table><thead><tr><th>Arma</th><th>Bônus</th><th>Dano</th><th>Propriedades</th><th></th></tr></thead><tbody>
    ${S.armas.map((a, i) => `<tr>${['nome', 'bonus', 'dano', 'props'].map(k => `<td>${inp('armas.' + i + '.' + k, 'text', `style="min-width:${k === 'nome' || k === 'props' ? 140 : 70}px" aria-label="${k}"`)}</td>`).join('')}<td><button class="del" data-act="rmArma" data-i="${i}" aria-label="Remover ataque">×</button></td></tr>`).join('')}
    </tbody></table></div><button class="sm ghost" data-act="addArma" style="margin-top:6px">+ Ataque</button>
    <p class="note">Ataque comum = proficiência (se proficiente) + mod. de FOR, ou DES com Acuidade/à distância ${pg(290)}.</p></section>
  </div>`;
}
