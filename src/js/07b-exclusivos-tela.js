/* ================= ESTILOS EXCLUSIVOS: TELA E BOTÕES ================= */
let exLog = '';      // última rolagem feita no painel (não é salva)
let exPaga = null;   // Selvageria: confirmação de pagar a Técnica com PV
const exBt = (a, l, d = '', cls = 'ghost') => `<button class="sm ${cls}" data-act="${a}" ${d}>${l}</button>`;
const exIni = n => `<option value="">${n}</option>`;

/* escolhas que o Estilo pede; a mesma parte aparece na Ficha e no passo Estilo do guia */
function exEscolhas() {
  const e = exE(S), L = [], t = exTipos(S), h = exNv(S, 'Herói'), i = exNv(S, 'Usuário Ínsito');
  const s1 = (k, rot, p, ops) => L.push(`<label>${rot} ${pg(p)}${sel('ex.e.' + k, [['', '— escolha —'], ...ops], 'data-r')}</label>`);
  if (h) {
    s1('tipo', 'Tipo de Herói', 'EC16', HEROI_TIPOS);
    if (h >= 15) s1('lend', 'Herói Lendário', 'EC20', [...HEROI_TIPOS.filter(x => x[0] !== e.tipo), ['dados', '30 dados heroicos']]);
    if (t.includes('arma')) {
      const outras = Object.keys(ARMA_SAGRADA).filter(x => x !== e.arma);
      s1('arma', 'Arma Sagrada', 'EC17', Object.keys(ARMA_SAGRADA));
      if (h >= 10) s1('sup10', 'Superação: 5º nível de outra arma', 'EC18', outras);
      if (h >= 15) s1('sup15', 'Superação: 10º nível de outra arma', 'EC18', outras);
    }
    if (t.includes('poder') && h >= 10) s1('herTec', 'Técnica Assinatura (até 4º grau)', 'EC16', S.tecnicas.filter(x => x.tipo !== 'auxiliar' && +x.grau <= 4).map(x => [x.id, x.n || 'sem nome']));
  }
  if (i) {
    L.push(`<label>Tipo do fruto ${pg('EC31')}${sel('akuma.tipo', AK_TIPOS, 'data-r')}</label><label>Categoria ${pg('EC31')}${sel('akuma.categoria', [['', '— escolha —'], ...Object.entries(PT_CAT).map(([c, n]) => [c, `${c} (+${n} PT)`])], 'data-r')}</label>`);
    if (i >= 2) s1('diab1', 'Escolha Diabólica', 'EC32', ESC_DIAB.filter(x => x !== e.diab2 || i < 11));
    if (i >= 11) s1('diab2', 'Segunda Escolha Diabólica', 'EC33', ESC_DIAB.filter(x => x !== e.diab1));
    if (i >= 3) s1('insTec', 'Técnica Principal (até 4º grau)', 'EC33', S.tecnicas.filter(x => x.tipo !== 'auxiliar' && +x.grau <= 4).map(x => [x.id, x.n || 'sem nome']));
    if (exDiab(S).includes('Selvageria Infundida')) L.push(`<label>Dano que ignora resistência ${pg('EC33')}${inp('ex.e.selDano', 'text', 'placeholder="tipo de dano"')}</label>`);
    if (exDiab(S).includes('Objeto Infundido')) { L.push(`<label>Objeto ${pg('EC32')}${inp('ex.e.obj', 'text', 'placeholder="espada, pincel, chicote…"')}</label>`); s1('objBen', 'Benefício do objeto', 'EC32', [['conc', 'Mantém uma Técnica sem concentração'], ['dur', 'Técnicas de 1 minuto custam 1 PP a menos']]); }
    const S3 = [['Logia', 'Dano máximo 3 vezes'], ['Paramecia', 'Ação bônus ou reação extra 3 vezes'], ['Zoan', '+150 PV']], f = exFruto(S);
    if (i >= 15 && f === 'Zoan Mítica') s1('sing1', 'Singularidade Exaltada', 'EC34', S3);
    if (i >= 18) s1('sing2', 'Segunda Singularidade', 'EC34', S3.filter(x => x[0] !== (f === 'Zoan Mítica' ? e.sing1 : f)));
  }
  if (exNv(S, 'Black Leg')) L.push(`<label style="flex:2 1 220px">Pacto Sagrado: sua vocação ${pg('EC5')}${inp('ex.e.pacto', 'text', 'placeholder="cozinhar, tocar piano…"')}</label>`);
  return L.length ? `<div class="row">${L.join('')}</div>` : '';
}

function exCartao(r) {
  const on = r.tog && exT(S)[r.tog], inf = r.max === Infinity, usar = r.at === false ? '' : on ? exBt('exFim', 'Encerrar', `data-k="${r.tog}"`, 'pri') : exBt('exUsa', r.tog ? 'Ativar' : 'Usar', `data-k="${r.k}" ${r.livre > 0 ? '' : 'disabled'}`, 'pri');
  return `<div class="exr ${on ? 'on' : ''}"><div class="exh"><b>${esc(r.n)}</b> ${pg(r.p)}<span class="exn">${inf ? 'sem limite' : `${r.livre} / ${r.max}`}</span></div>
    <small>${esc(r.d)}${r.dh ? ` Gasta ${r.dh} dados heroicos.` : ''} ${inf ? '' : `Volta no descanso ${r.r === 'curto' ? 'curto ou longo' : 'longo'}.`}</small>
    <div class="row">${usar}${exBotoes(r)}${!inf && r.gasto > 0 ? exBt('exDev', 'Devolver 1', `data-k="${r.k}"`) : ''}</div></div>`;
}
function exBotoes(r) {
  const L = [], e = exE(S), d = (n, l) => L.push(exBt('exDado', l || `Rolar ${n}d10`, `data-n="${n}" ${r.livre >= n ? '' : 'disabled'}`));
  if (r.k === 'hd') { [1, 2, 3, 5].filter(n => n <= r.max).forEach(n => d(n)); }
  if (r.k === 'trunfo') L.push(exBt('exTrunfo', `Usar: ${exTrunfo()} dados`, r.livre > 0 ? '' : 'disabled', 'pri'), exBt('exTrunfoMais', 'Encontro acabou sem usar: +2', exTrunfo() < Math.max(2, exNv(S, 'Herói')) ? '' : 'disabled'));
  if (r.k === 'erro') { const u = S.ex.ult; L.push(exBt('exErro', u ? `Devolver ${u.pp} PP de ${esc(u.n)}` : 'Nenhuma Técnica paga ainda', u && r.livre > 0 ? '' : 'disabled', 'pri')); }
  if (r.k === 'insp') {
    const f = exNv(S, 'Solfista'), ok = r.livre > 0 ? '' : 'disabled';
    L.push(exBt('exInsp', 'Gastar e rolar d8', ok, 'pri'));
    if (f >= 5) L.push(exBt('exDanca', 'Dança Defensiva', ok), f >= 10 ? exBt('exDanca', 'Dança com d6, sem gastar', 'data-n="6"') : '');
    if (f >= 14) L.push(exBt('exInspIni', `Iniciativa sem dados: +${Math.max(0, C.A.PRE.m)}`, r.livre <= 0 && C.A.PRE.m > 0 ? '' : 'disabled'));
    if (f >= 15) L.push(exBt('exManto', 'Manto da Inspiração', ok));
  }
  if (r.k === 'pd') L.push(exBt('exPd', '+1 CR (3 PD)', `data-n="3" ${r.livre >= 3 && num(e.pdCr) < 3 ? '' : 'disabled'}`), exBt('exPd', 'Cura 20 PV (2 PD)', `data-n="2" ${r.livre >= 2 && num(e.pdCura) < 5 * exNv(S, 'Usuário Ínsito') ? '' : 'disabled'}`), exBt('exPd', '+30 PV máx. (5 PD para sempre)', `data-n="5" ${r.livre >= 5 ? '' : 'disabled'}`));
  return L.join('');
}
const exTrunfo = () => Math.max(2, num(exE(S).trunfo));
const exTog = (k, l, p) => `<label class="tog chk ${exT(S)[k] ? 'on' : ''}"><input type="checkbox" data-p="ex.t.${k}" data-r ${exT(S)[k] ? 'checked' : ''}> ${l} ${pg(p)}</label>`;

function exBloco(est) {
  const L = exNv(S, est), e = exE(S), T = exT(S), R = exRecursos(S, C).filter(r => r.est === est), tg = [], ex = [], inf = [], t = exTipos(S);
  const caixa = (n, p, tx, bts, val = '') => ex.push(`<div class="exr"><div class="exh"><b>${n}</b> ${pg(p)}<span class="exn">${val}</span></div><small>${tx}</small><div class="row">${bts}</div></div>`);
  if (est === 'Black Leg') {
    tg.push(exTog('pacto', 'Pacto Sagrado quebrado (usou as mãos em combate)', 'EC5'));
    if (L >= 5) inf.push(`Way of the Kick: ${Math.floor(L / 4) + (L >= 11 ? 1 : 0)} chute(s) a mais por turno${L >= 11 ? ', junto do primeiro ataque' : ', com ação bônus'}.`);
    inf.push('Kicker: +1 para acertar e no dano do primeiro ataque a cada 4,5 m percorridos no turno.');
    if (L >= 6) caixa('Kicker: quebrar coisas', 'EC5', 'Objeto ou construção a até 1,5 m. Grande e Enorme levam 30 segundos; Imenso, 1 minuto.',
      exBt('exKick', 'Médio: 1 PP', 'data-n="1"') + (L >= 11 ? exBt('exKick', 'Grande ou Enorme: 2 PP e 1 exaustão', 'data-n="2"') : '') + (L >= 16 ? exBt('exKick', 'Imenso: 3 PP e 2 exaustões', 'data-n="3"') : ''));
  }
  if (est === 'Esgrimista') {
    tg.push(exTog('veloz', '“Eu Sou a Velocidade”: andei 3 m no turno (+2 CR)', 'EC11'));
    inf.push('Corte Petulante: armas cortantes usam Presença para acertar e no dano.');
    if (L >= 3) inf.push(`Resposta para Tudo: ${L >= 6 ? 'cada uso dá 1 Ponto de Resiliência; ' : ''}bônus, redução ou dano de ${L}.`);
    if (L >= 10) inf.push('Arma favorita: dado de dano 1d12.');
    if (L >= 6) {
      const n = num(e.pr), b = (g, l) => exBt('exPr', l, `data-n="-${g}" ${n >= g ? '' : 'disabled'}`);
      caixa('Pontos de Resiliência', 'EC12', 'Ganhe 1 ao tirar 8 ou menos no dado de um ataque, ou ao usar Resposta para Tudo. Somem no descanso.',
        exBt('exPr', '+1', `data-n="1" ${n < 20 ? '' : 'disabled'}`, 'pri') + (L >= 10 ? exBt('exPr', '+2 (crítico)', `data-n="2" ${n < 20 ? '' : 'disabled'}`) : '') + b(3, '3: Resposta sem reação') + b(5, '5: +20 PV') + b(7, '7: +5 PP') + b(10, '10: −1 exaustão'), n + ' / 20');
    }
  }
  if (est === 'Herói') {
    if (T.super) tg.push(exTog('superCr', 'Gastei dado heroico neste turno (+1 CR)', 'EC20'));
    if (t.includes('arma')) tg.push(`<label class="tog chk ${S.togs.armaFav ? 'on' : ''}"><input type="checkbox" data-p="togs.armaFav" data-r ${S.togs.armaFav ? 'checked' : ''}> Empunhando a arma favorita</label>`);
    if (t.includes('harem')) {
      const n = new Set(S.comp.filter(x => x.tipo === 'heroi').map(x => x.modelo)).size;
      tg.push(exTog('tanker', 'Estou a até 3 m do Tanker (CR 10 + proficiência + Vontade)', 'EC17'));
      inf.push(`Ações de Companheiros por rodada: ${n ? 1 + 2 * n : 0} (deslocar 1, atacar 2). <a href="#companheiros">Abrir companheiros</a>`);
    }
    if (t.includes('arma') && e.arma === 'Escudo') caixa('Escudo: início do turno', 'EC18', '10 PV temporários que se renovam.', exBt('exEscudo', 'Renovar 10 PV temporários', '', 'pri'));
    if (L >= 3) caixa('Último a Chegar', 'EC19', 'Ao entrar num encontro já começado. O que passar do máximo some no fim do encontro.',
      `<label>Rodadas passadas<input id="exA" type="number" min="0" value="1"></label><label>Aliados de pé<input id="exB" type="number" min="0" value="0"></label><label>Aliados caídos<input id="exC" type="number" min="0" value="0"></label>${exBt('exChegar', 'Aplicar', '', 'pri')}`);
    if (L >= 14) { const c = (e.conPerda || []).length, h = R.find(r => r.k === 'hd'); caixa('Recuperação Heroica', 'EC20', `No fim de um descanso: 10 dados heroicos por PV e PP cheios e zero exaustão. Custa 2 de Constituição por 3 descansos longos.${c ? ` Agora: −${2 * c} CON.` : ''}`, exBt('exRecup', 'Gastar 10 dados', h && h.livre >= 10 ? '' : 'disabled', 'pri')); }
  }
  if (est === 'Solfista') {
    caixa('Corte Musical', 'EC24', 'No fim do efeito de uma Técnica com instrumento: dano Trovejante.', exBt('exRola', `Rolar ${C.prof}d8`, `data-n="${C.prof}" data-d="8" data-l="Corte Musical"`, 'pri'));
    if (L >= 5) tg.push(exTog('danca', 'Ataquei neste turno (deslocamento 15 m)', 'EC26'));
    if (num(e.danca)) caixa('Dança Defensiva', 'EC26', 'Até o início do seu próximo turno.', exBt('exDancaFim', 'Encerrar'), '+' + num(e.danca) + ' CR');
    if (L >= 11) inf.push(`Mestre do Som: ${sg(C.A.VON.m)} de dano com a arma favorita (mod. de Vontade).`);
    if (L >= 19) tg.push(exTog('majest', 'Majestade Inquebrável', 'EC27'));
  }
  if (est === 'Usuário Ínsito') {
    const d = exDiab(S);
    if (d.includes('Objeto Infundido')) {
      const g = num(e.objPP), m = Math.min(10, L);
      caixa('PP guardados no objeto', 'EC32', 'Guarde 1 por dia; ao tirar, eles viram PP temporários para pagar uma Técnica da sua Akuma no Mi.', exBt('exObj', 'Guardar 1 PP', `data-n="1" ${g < m && !e.objHoje ? '' : 'disabled'}`, 'pri') + exBt('exObj', 'Tirar 1 PP', `data-n="-1" ${g ? '' : 'disabled'}`), `${g} / ${m}`);
    }
    if (num(e.pdCr)) caixa('Defesa Infundida', 'EC32', 'Até o fim do encontro.', exBt('exPdFim', 'Encerrar'), '+' + num(e.pdCr) + ' CR');
    if (d.includes('Selvageria Infundida')) inf.push('Selvageria: com 0 PP, o botão Usar da Técnica cobra 5 PV por PP (pede um segundo toque).');
    if (L >= 6) {
      const n = num(e.sobre), k = num(e.sobreN);
      caixa('Sobrecarga Explosiva', 'EC33', k ? `${k} rolagem(ns) de d4. Com 6 ou mais, descontrola.` : 'Role ao usar uma Técnica de Combate do fruto; a partir da segunda rolagem dá para gastar.',
        e.sobrePend ? exBt('exSobreDano', `Sofrer metade de ${e.sobrePend}d6`, '', 'pri') + exBt('exSobreReac', 'Perder a reação no lugar') : exBt('exSobre', 'Rolar d4', '', 'pri') + exBt('exSobreUsa', `Somar ${n}d6 na Técnica`, k >= 2 ? '' : 'disabled') + (k ? exBt('exSobreZera', 'Fim do encontro') : ''), n + ' d6');
    }
    if (L >= 19) inf.push('Poder Sem Limites: Técnicas sem custo em PP e 2 ações poderosas por turno.');
    if (L >= 1 && ['Logia', 'Zoan Mítica'].includes(exFruto(S))) inf.push(`${L >= 10 ? '1d8' : '1d4'} de dano do fruto em todo ataque e Técnica; Técnicas de Combate causam ao menos metade do dano possível.`);
  }
  const A = exArmas(S, C).filter(a => (est === 'Herói') === /Arma Sagrada/.test(a.nome) && (est === 'Herói' || est === 'Usuário Ínsito'));
  A.forEach((a, j) => caixa(esc(a.nome), a.p, esc(a.props), exBt('exArma', 'Pôr nos ataques', `data-k="${esc(a.nome)}"`), esc(a.bonus + ' · ' + a.dano)));
  return `<h3 class="exest">${esc(est)} ${L}</h3>${tg.length ? `<div class="cgrid">${tg.join('')}</div>` : ''}<div class="exg">${R.map(exCartao).join('')}${ex.join('')}</div>${inf.length ? `<ul class="exi">${inf.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
}
function exPainel() {
  if (!exTem(S)) return '';
  const n = exAtaques(S), E = exEscolhas();
  return `<section class="p c12" id="sec-ex"><h2>Poderes do Estilo <span class="chip ec">${EC_NOME}</span> <small>${n > 1 ? n + ' ataques na ação Atacar' : 'material extra, fora do Livro do Jogador'}</small></h2>${E}
    ${exLog ? `<p class="exlog" role="status">${esc(exLog)}</p>` : ''}${S.classes.map(c => c.est).filter((c, i, L) => estEC(c) && L.indexOf(c) === i).map(exBloco).join('')}</section>`;
}

/* ---------- botões das Técnicas ---------- */
function exUsar(t, pp, nome) {
  const c = exCusto(S, t, pp), L = [], id = `data-t="${esc(t.id || '')}"`, aux = t.tipo === 'auxiliar', e = exE(S), h = k => { const r = exRec(k); return r && r.livre > 0; };
  const bt = (n, rot, k) => L.push(`<button class="sm ghost" data-act="exTec" data-n="${n}" data-k="${k || ''}" data-l="${esc(nome)}" ${id}>${rot} · ${n}</button>`);
  if (c !== pp) bt(c, 'Usar'); else L.push(usarBtn(pp, nome, id));
  if (c > 0) {
    if (e.insTec === t.id && h('princ')) bt(Math.ceil(c / 2), 'Principal', 'princ');
    if (e.herTec === t.id && h('assin')) bt(Math.max(1, Math.floor(c / 2)), 'Assinatura', 'assin');
    if (!aux && +t.grau <= 3 && h('selv')) bt(0, 'Selvageria', 'selv');
    if (aux && h('auxGratis') && pp <= Math.max(2, Math.floor(exNv(S, 'Usuário Ínsito') / 2))) bt(0, 'Sem PP', 'auxGratis');
    if (exT(S).arco && !aux) bt(Math.max(1, Math.floor(c / 2)), 'Arco: metade', '');
  }
  return L.join('');
}
const exChips = t => exDadosTec(S, t).map(x => `<span class="chip dano">${esc(x)}</span>`).join('') + (t.gi ? `<span class="chip plain">${exTreinado(t) ? 'Genialidade Inusitada' : 'em treinamento'}</span>` : '') + (t.uc ? '<span class="chip plain">Uso Controlado</span>' : '');
const exTreinado = t => { const x = S.treinos.find(y => y.gi && y.gi === t.id); return !x || num(x.feitas) >= num(x.etapas); };

/* ---------- Genialidade Inusitada e Uso Controlado: aprender Técnica ---------- */
function exGenHtml() {
  const G = exGenio(S); if (!G.length) return '';
  const P = exPT(S), nv = Math.max(...G.map(g => exNv(S, g))), gm = grauMax(Math.min(20, nv)), livre = C.ptTotal - C.ptGasto, uc = exUsoControlado(S), ucT = S.tecnicas.filter(t => t.uc).length;
  const est = G[0], modelos = (EST[est].tecnicas || []).filter(t => t.tipo === 'auxiliar' || t.grau <= gm);
  return `<div class="exgi"><h3>Genialidade Inusitada <span class="chip ec">${EC_NOME}</span></h3>
    <p>O ${esc(G.join(' e o '))} não ganha Técnicas ao subir de nível: você aprende cada uma gastando Pontos de Treinamento. <b>${P.gasto} PT</b> usados aqui, <b>${livre}</b> livres (${P.so} só servem para isto). ${pg(est === 'Herói' ? 'EC16' : 'EC31')} ${pg(178)}</p>
    ${uc ? `<p>Uso Controlado: <b>${ucT} de ${uc}</b> Técnicas sem gastar PT. ${pg('EC33')}</p>` : ''}
    <div class="row"><label style="flex:2 1 260px">Técnica<select id="exGi"><optgroup label="Modelos prontos (troque o nome)">${modelos.map(t => `<option value="m:${esc(t.nome)}">${esc(t.nome)} (${t.tipo === 'auxiliar' ? 'Auxiliar' : t.grau + 'º grau'}, ${t.pp} PP)</option>`).join('')}</optgroup>
      <optgroup label="Criar do zero">${Array.from({length: gm}, (_, i) => `<option value="g:${i + 1}">Combate de ${i + 1}º grau (${GI_PT[i + 1]} PT, ${GI_DIAS[i + 1]} dias)</option>`).join('')}<option value="g:aux">Auxiliar (${giCusto(S, true)} PT, 5 dias)</option></optgroup></select></label>
      ${exBt('exAprende', 'Aprender com PT', '', 'pri')}${uc > ucT ? exBt('exAprende', 'Aprender pelo Uso Controlado', 'data-n="uc"') : ''}</div>
    <p class="note">O treinamento entra no Inventário com os dias para marcar. Auxiliar custa 1 PT, mais 1 para cada Auxiliar que você já tem.</p></div>`;
}
function exAprende(uc) {
  const v = ($('#exGi') || {}).value || '', m = v.startsWith('m:') && EST[exGenio(S)[0]].tecnicas.find(t => t.nome === v.slice(2));
  const aux = m ? m.tipo === 'auxiliar' : v === 'g:aux', g = aux ? 1 : m ? m.grau : +v.slice(2), custo = giCusto(S, aux, g);
  if (!uc && custo > C.ptTotal - C.ptGasto) { toast(`Faltam PT: custa ${custo} e você tem ${C.ptTotal - C.ptGasto} livre(s).`); return; }
  const ins = exGenio(S).includes('Usuário Ínsito');
  const t = m ? Object.assign(tecDoLivro(m, m.estilo), {nomeavel: true}) : Object.assign(novaTec(ins ? 'akuma' : 'estilo', aux ? 'auxiliar' : 'combate'), {grau: g, dados: aux ? 0 : 2 * g});
  if (uc) t.uc = true; else {
    t.gi = true; const dias = aux ? 5 : GI_DIAS[g];
    S.treinos.push({n: 'Genialidade Inusitada: ' + (m ? m.nome : aux ? 'Técnica Auxiliar' : `Técnica de ${g}º grau`), p: 178, pt: custo, req: 'Constituição ou Sabedoria 12', tempo: dias + ' dias', d: (DATA.treinamentos.find(x => x.nome === 'Genialidade Inusitada') || {}).texto || '', etapas: dias, feitas: 0, gi: t.id});
  }
  S.tecnicas.push(t); openT = t.id; toast(uc ? 'Técnica aprendida pelo Uso Controlado.' : `Técnica aprendida por ${custo} PT: marque os dias no Inventário.`);
}
// Técnicas que vêm prontas com a característica (Repertório, Geppo)
function exDadasHtml() {
  const L = exTecDadas(S); if (!L.length) return '';
  return `<section class="p c12"><h2>Dadas pelo Estilo <span class="chip ec">${EC_NOME}</span> <small>não contam no total de Técnicas</small></h2><div class="hlist">${L.map(t => habCard({n: t.nome, d: [`Requisito: ${t.req} · Alcance: ${t.alc} · Duração: ${t.dur}`, t.desc].join('\n'), p: t.p, k: 'esp', cat: t.de}, {have: true, end: exUsar({...t, id: t.repertorio ? 'rep' : ''}, t.pp, t.nome)})).join('')}</div>
    ${L.some(t => t.repertorio) ? `<p class="note">Cada música devolve dados de Inspiração iguais aos PP gastos ${pg('EC24')}: o botão Usar já faz isso.</p>` : ''}</section>`;
}

/* ---------- ações ---------- */
const exGasta = (k, n = 1) => { S.ex.u[k] = num(S.ex.u[k]) + n; };
const exSomaDados = (n, d) => Array.from({length: n}, () => dado(d)).reduce((a, b) => a + b, 0);
function exRola(n, d, l) { const r = exSomaDados(n, d); exLog = `${l}: ${n}d${d} = ${r}`; toast(exLog); return r; }
const exCura = v => { S.pv.dano = Math.max(0, num(S.pv.dano) - v); };
// depois de pagar uma Técnica: guarda para o Erro Planejado e devolve Inspiração nas músicas
function exPagou(id, n, l) {
  S.ex.ult = id && n ? {n: l, pp: n} : null;
  if (id === 'rep') { const k = Math.min(n, num(S.ex.u.insp)); S.ex.u.insp = num(S.ex.u.insp) - k; if (k) toast(`−${n} PP: ${l}. +${k} de Inspiração.`); }
}
// Selvageria Infundida: sem PP nenhum, a Técnica custa 5 PV por PP; pede confirmação
function exPagaPV(n, l, id) {
  if (!exDiab(S).includes('Selvageria Infundida') || !id || C.ppAtual + num(S.pp.temp) > 0) return false;
  if (!exPaga || exPaga.id !== id || Date.now() - exPaga.t > 6000) { exPaga = {id, t: Date.now()}; toast(`Sem PP. Toque de novo em Usar para pagar ${l} com ${5 * n} PV.`); return true; }
  exPaga = null; const v = 5 * n, t = Math.min(num(S.pv.temp), v); S.pv.temp = num(S.pv.temp) - t; S.pv.dano = num(S.pv.dano) + v - t; toast(`−${v} PV: ${l} (Selvageria Infundida).`); return true;
}
function exDescanso(longo) {
  const R = exRecursos(S, C), e = S.ex.e;
  R.forEach(r => { if (longo || r.r === 'curto') delete S.ex.u[r.k]; });
  delete S.ex.u.falhas; if (num(S.ex.u.hd) < 0) delete S.ex.u.hd;   // dados sobressalentes somem no fim do encontro (EC19)
  for (const k of ['diable', 'ifrit', 'veloz', 'super', 'superCr', 'plot', 'sint', 'arco', 'danca', 'majest', 'transf']) delete S.ex.t[k];
  for (const k of ['pr', 'danca', 'pdCr', 'sobre', 'sobreN', 'sobrePend']) delete e[k];
  if (longo) { delete e.pdCura; delete e.objHoje; if (e.conPerda) e.conPerda = e.conPerda.map(n => n - 1).filter(n => n > 0); }
  S.ex.ult = null;
}
function exAct(a, b) {
  const k = b.dataset.k, n = num(b.dataset.n), e = S.ex.e, u = S.ex.u, t = S.ex.t, r = k ? exRec(k) : null, pvTemp = v => { S.pv.temp = num(S.pv.temp) + v; };
  const A = {
    exUsa() {
      if (!r || r.livre <= 0) return;
      if (r.dh) { const h = exRec('hd'); if (!h || h.livre < r.dh) { toast(`Precisa de ${r.dh} dados heroicos.`); return; } exGasta('hd', r.dh); }
      if (k === 'ifrit' && !t.diable) { const d = exRec('diable'); if (!d || d.livre <= 0) { toast('O Ifrit Jambe precisa do Diable Jambe, que está sem usos.'); return; } exGasta('diable'); t.diable = true; }
      exGasta(k); if (r.tog) t[r.tog] = true;
      if (k === 'arma15' && exE(S).arma === 'Escudo') { S.pv.dano = 0; }
      if (k === 'recobra') exCura(Math.max(0, num(S.pv.dano) - C.pvMax) + Math.floor(C.pvMax / 3));
      toast(r.n + (r.tog ? ' ativado.' : ' usado.'));
    },
    exFim() { delete t[k]; if (k === 'diable') delete t.ifrit; if (k === 'super') delete t.superCr; if (k === 'transf') delete u.falhas; },
    exDev() { u[k] = Math.max(0, num(u[k]) - 1); },
    exDado() { const h = exRec('hd'); if (!h || h.livre < n) return; exGasta('hd', n); exRola(n, 10, 'Dados Heroicos'); if (t.super) t.superCr = true; },
    exTrunfo() { toast(`Trunfo: ${exTrunfo()} dados de dano. Voltou para 2.`); exLog = `Trunfo usado com ${exTrunfo()} dados`; exGasta('trunfo'); e.trunfo = 2; },
    exTrunfoMais() { e.trunfo = Math.min(Math.max(2, exNv(S, 'Herói')), exTrunfo() + 2); },
    exErro() { const x = S.ex.ult; if (!x) return; S.pp.gasto = Math.max(0, num(S.pp.gasto) - x.pp); exGasta('erro'); S.ex.ult = null; toast(`+${x.pp} PP: ${x.n} não custou nada.`); },
    exInsp() { exGasta('insp'); exRola(1, 8, 'Inspiração'); },
    exDanca() { if (n !== 6) exGasta('insp'); e.danca = exRola(1, n === 6 ? 6 : 8, 'Dança Defensiva (CR)'); },
    exDancaFim() { delete e.danca; },
    exInspIni() { u.insp = Math.max(0, num(u.insp) - Math.max(0, C.A.PRE.m)); },
    exManto() { exGasta('insp'); toast(`Manto da Inspiração: até ${Math.max(1, C.A.PRE.m)} criatura(s) recebem um d8.`); },
    exPd() {
      const L = exNv(S, 'Usuário Ínsito');
      if (n === 5) { e.pd30 = num(e.pd30) + 1; toast('+30 PV máximos, para sempre. O máximo de PD caiu 5.'); return; }
      exGasta('pd', n); if (n === 3) e.pdCr = Math.min(3, num(e.pdCr) + 1); else { const v = Math.min(20, 5 * L - num(e.pdCura)); e.pdCura = num(e.pdCura) + v; exCura(v); toast(`+${v} PV.`); }
    },
    exPdFim() { delete e.pdCr; },
    exPr() { const p = num(e.pr); if (n < 0 && p < -n) return; e.pr = Math.max(0, Math.min(20, p + n)); if (n === -5) exCura(20); if (n === -7) S.pp.gasto = Math.max(0, num(S.pp.gasto) - 5); if (n === -10) S.exaustao = Math.max(0, num(S.exaustao) - 1); },
    exKick() { if (!gastaPP(n, 'Kicker')) return; S.exaustao = Math.min(6, num(S.exaustao) + n - 1); },
    exEscudo() { S.pv.temp = Math.max(10, num(S.pv.temp)); },
    exChegar() {
      const v = q => Math.max(0, num(($(q) || {}).value)), pv = 10 * v('#exB'), pp = 5 * v('#exC'), cv_ = Math.min(pv, num(S.pv.dano)), cp = Math.min(pp, num(S.pp.gasto));
      u.hd = num(u.hd) - v('#exA'); S.pv.dano = num(S.pv.dano) - cv_; pvTemp(pv - cv_); S.pp.gasto = num(S.pp.gasto) - cp; S.pp.temp = num(S.pp.temp) + pp - cp;
      toast(`+${v('#exA')} dado(s) heroico(s), +${pv} PV, +${pp} PP.`);
    },
    exRecup() { const h = exRec('hd'); if (!h || h.livre < 10) return; exGasta('hd', 10); S.pv.dano = 0; S.pp.gasto = 0; S.exaustao = 0; e.conPerda = [...(e.conPerda || []), 3]; toast('PV e PP cheios, sem exaustão. −2 CON por 3 descansos longos.'); },
    exRola() { exRola(n, num(b.dataset.d), b.dataset.l || 'Rolagem'); },
    exObj() { if (n > 0) { if (!gastaPP(1, 'guardar no objeto')) return; e.objPP = num(e.objPP) + 1; e.objHoje = true; } else { e.objPP = Math.max(0, num(e.objPP) - 1); S.pp.temp = num(S.pp.temp) + 1; } },
    exSobre() {
      const d = dado(4); e.sobre = num(e.sobre) + d; e.sobreN = num(e.sobreN) + 1; exLog = `Sobrecarga: d4 = ${d}, total ${e.sobre}d6`;
      if (e.sobre >= 6) { const q = e.sobre; delete e.sobre; delete e.sobreN; if (exNv(S, 'Usuário Ínsito') >= 12) { e.sobrePend = q; exLog += '. Descontrole: escolha o que sofrer.'; } else { e.sobrePend = q; A.exSobreDano(); } }
      else toast(exLog);
    },
    exSobreDano() { const q = num(e.sobrePend), s = exSomaDados(q, 6), v = Math.floor(s / 2); delete e.sobrePend; S.pv.dano = num(S.pv.dano) + v; exLog = `Descontrole: ${q}d6 = ${s}, −${v} PV (Verdadeiro)`; toast(exLog); },
    exSobreReac() { delete e.sobrePend; exLog = 'Descontrole: perdeu a reação'; toast(exLog); },
    exSobreUsa() { if (num(e.sobreN) < 2) return; exRola(num(e.sobre), 6, 'Sobrecarga na Técnica'); delete e.sobre; delete e.sobreN; },
    exSobreZera() { delete e.sobre; delete e.sobreN; },
    exArma() { const x = exArmas(S, C).find(y => y.nome === k); if (!x) return; const o = {nome: x.nome, bonus: x.bonus, dano: x.dano, props: x.props}, i = S.armas.findIndex(y => y.nome === k); if (i >= 0) S.armas[i] = {...S.armas[i], ...o}; else S.armas.push(o); toast(x.nome + (i >= 0 ? ' atualizada nos ataques.' : ' foi para os ataques.')); },
    exTec() { if (k && (!r || r.livre <= 0)) return; if (n && !gastaPP(n, b.dataset.l)) return; if (k) exGasta(k); if (!n) toast(b.dataset.l + ': sem gastar PP.'); exPagou(b.dataset.t, n, b.dataset.l); },
    exAprende() { exAprende(b.dataset.n === 'uc'); }
  };
  if (A[a]) A[a]();
}
