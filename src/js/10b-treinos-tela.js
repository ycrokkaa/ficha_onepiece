/* ================= TREINAMENTOS: TELA E BOTÕES ================= */
let trSorte = null;   // última rolagem do Apostador ou do Punho Bêbado (não é salva)
const trBt = (a, l, i, d = '', cls = 'ghost') => `<button class="sm ${cls}" data-act="${a}" data-i="${i}" ${d}>${l}</button>`;
const gnPg = p => `<span class="pg">Guia do Narrador p${p}</span>`;
// o que o treinamento ensina ou libera, com a regra da própria coisa
function trTecHtml(t, usar) {
  return `<div class="exr trtec"><div class="exh"><b>${esc(t.nome)}</b> ${pg(t.p)}<span class="chip pe">${t.pp} PP</span><span class="chip plain">${t.tipo === 'auxiliar' ? 'Técnica Auxiliar' : `Técnica de ${t.grau}º grau`}</span></div>
    <small>${txt(t.desc)}</small><small><b>Requisito:</b> ${esc(t.req)} · <b>Alcance:</b> ${esc(t.alc)} · <b>Duração:</b> ${esc(t.dur)}${t.dano ? ' · <b>Dano:</b> ' + esc(t.dano) : ''}</small>${usar ? `<div class="row" data-stop>${exUsar({...t, id: ''}, t.pp, t.nome)}</div>` : ''}</div>`;
}
function trSobre(n, usar) {
  const x = trInfo(n); if (!x) return '';
  return `<p><b>Em resumo:</b> ${esc(x.r)}</p>${trTecDe(n).map(t => trTecHtml(t, usar)).join('')}${(x.ex || []).map(([q, p, d]) => `<div class="exr trtec"><div class="exh"><b>O que é: ${esc(q)}</b> ${gnPg(p)}</div><small>${esc(d)}</small></div>`).join('')}`;
}
const trAplica = (t, x) => { const f = x && x.fx && x.fx(S, t, C); return f || ''; };
// escolhas, situações e usos: a mesma parte aparece no Inventário e na aba Ficha
function trControles(t, i) {
  const x = trInfo(t.n); if (!x) return '';
  const P = 'treinos.' + i, b = [], mx = x.u ? x.u[0] : 0, us = Math.min(mx, num(t.usd)), fim = trIgual.bind(null, t);
  (x.esc || []).forEach(([k, rot, ops]) => b.push(`<label>${esc(rot)}${sel(P + '.' + k, [['', '— escolha —'], ...ops(t)], 'data-r')}</label>`));
  if (x.lig) b.push(`<label class="tog chk ${t.lig ? 'on' : ''}">${inp(P + '.lig', 'checkbox', 'data-r')} ${esc(x.lig)}</label>`);
  if (fim('Controle Corporal')) {
    if (/Zoan/.test(S.akuma.tipo) && S.akuma.tem) { [['largo', 'Corpo Largo'], ['magro', 'Corpo Magro'], ['grande', 'Corpo Grande']].forEach(([k, l]) => b.push(trBt('trForma', l, i, `data-v="${k}" ${us < mx && t.forma !== k ? '' : 'disabled'}`, t.forma === k ? 'pri' : 'ghost'))); if (t.forma) b.push(trBt('trForma', 'Voltar ao normal', i, 'data-v=""')); }
  } else if (mx) b.push(trBt('trUsa', esc(x.ub || 'Usar'), i, us < mx ? '' : 'disabled', 'pri'));
  if (us) b.push(trBt('trDev', 'Devolver 1', i));
  if (fim('Apostador')) b.push(trBt('trAposta', 'Apostar: rolar d6', i, '', 'pri'));
  if (fim('Punho Bêbado')) { const on = S.conds.includes('Bêbado'); b.push(trBt('trBebado', on ? 'Encerrar a bebedeira' : 'Ficar bêbado', i, '', on ? 'ghost' : 'pri')); if (on) b.push(trBt('trTurno', 'Início do turno: rolar d12', i, '', 'pri')); }
  if (fim('Resistência dos Gigantes') && S.pvModo !== 'media' && C.niveisSeg.length) b.push(trBt('trRolar', 'Apagar as rolagens de vida para rolar de novo com d12', i));
  if (fim('Iniciada em Haki')) b.push(`<label>Nível em que terminou${inp(P + '.nv', 'number', 'min="1" max="20" data-r')}</label>`);
  const cop = fim('Copiador') ? [0, 1, 2].map(j => `<div class="row"><label style="flex:2 1 130px">Técnica ${j + 1}${inp(`${P}.cop.${j}.n`)}</label><label style="flex:0 1 70px">PP${inp(`${P}.cop.${j}.pp`, 'number', 'min="0" data-r')}</label>${num(getP(t, `cop.${j}.pp`)) ? usarBtn(num(t.cop[j].pp) + 1, t.cop[j].n || 'Técnica copiada') : ''}</div>`).join('') : '';
  const gs = trSorte && trSorte.n === t.n ? `<p class="exlog" role="status">${esc(trSorte.tx)}</p>${trSorte.pp ? `<div class="row">${trBt('trPP', `Recuperar ${trSorte.pp} PP`, i, '', 'pri')}</div>` : ''}` : '';
  return (b.length ? `<div class="row">${b.join('')}</div>` : '') + cop + gs;
}
const trNum = t => { const x = trInfo(t.n), f = trAplica(t, x), m = x && x.nu ? x.nu(C) : ''; return (f ? `<small><b>Já aplicado:</b> ${esc(f)}.</small>` : '') + (m ? `<small>${esc(m)}</small>` : ''); };
const trLivres = (t, x) => x && x.u ? `<span class="exn">${x.u[0] - Math.min(x.u[0], num(t.usd))} / ${x.u[0]} · volta no descanso ${x.u[1] === 'curto' ? 'curto' : 'longo'}</span>` : '';

/* ---------- cartão no Inventário ---------- */
function trCartao(t, i) {
  const ok = trFeito(t), x = trInfo(t.n), b = trBase(t.n), id = 'tr' + i, req = t.req || (b || {}).req, atende = t.semReq || trReq(t, C), fora = t.on === false, P = 'treinos.' + i;
  const gen = nrm(t.n) === 'genialidade inusitada' && !t.gi && !exGenio(S).length, esp = trEspecie(t.n);
  return `<details class="hab k-desp ${ok ? 'have' : ''}" data-fid="${id}" ${openT === id ? 'open' : ''}><summary><span class="seal" aria-hidden="true">${t.pt ?? ''}</span><span class="ht"><b>${esc(t.n)}</b><span class="hsub">${esc((x && x.r) || preview(t.d))}</span></span>
    <span class="hend"><span data-stop><button class="del" data-act="rmTreino" data-i="${i}" aria-label="Remover ${esc(t.n)}">×</button></span><span class="chev" aria-hidden="true"></span></span>
    <span class="chips"><span class="chip ${ok ? 'okc' : ''}">${ok ? 'concluído' : `${num(t.feitas)} de ${num(t.etapas)} dia(s)`}</span><span class="chip">${num(t.pt)} PT</span>${req && !ok ? `<span class="chip ${atende ? 'plain' : 'noc'}">${esc(req)}${atende ? ' ✓' : ': falta'}</span>` : ''}${esp ? `<span class="chip plain">só ${esc(esp)}</span>` : ''}${fora ? '<span class="chip noc">fora da conta</span>' : ''}${t.p ? `<span class="chip plain">${pgTx(t.p)}</span>` : ''}</span></summary>
    <div class="body" style="white-space:normal">
      ${ok ? '' : `<div class="trdias"><span class="tsteps">${Array.from({length: Math.min(30, num(t.etapas))}, (_, k) => `<input type="checkbox" data-act="etapa" data-i="${i}" data-k="${k + 1}" ${num(t.feitas) > k ? 'checked' : ''} aria-label="Dia ${k + 1}">`).join('')}</span>${trBt('trConclui', 'Concluir agora', i, '', 'pri')}</div>
      ${b && b.tutor === 'Sim' ? `<p class="note">Precisa de um tutor do começo ao fim ${pg(177)}.</p>` : b ? `<label class="chk"><input type="checkbox" data-act="trTutor" data-i="${i}" ${t.tut ? 'checked' : ''}> Com tutor: metade dos dias ${pg(177)}</label>` : ''}<p class="note">Os efeitos entram na ficha quando o treinamento terminar.</p>`}
      ${gen ? `<div class="row"><label>Grau da Técnica ${pg(178)}<select data-act-sel="trGrau" data-i="${i}">${[1, 2, 3, 4, 5, 6, 7].filter(g => g <= Math.max(1, grauMax(Math.min(20, C.N))) || g === num(t.gr)).map(g => `<option value="${g}" ${g === (num(t.gr) || 1) ? 'selected' : ''}>${g}º grau · ${GI_PT[g]} PT · ${GI_DIAS[g]} dias</option>`).join('')}</select></label>${S.akuma.tem ? `<label>Técnica de${sel(P + '.esc', [['', 'Estilo de Combate'], ['akuma', 'Akuma no Mi']], 'data-r')}</label>` : ''}</div>${ok ? `<p class="note">Concluído: a contagem de Técnicas ${t.esc === 'akuma' ? 'da Akuma no Mi' : 'do Estilo'} já espera uma a mais.</p>` : ''}` : ''}
      ${ok && !fora ? `<div class="exr trag">${trLivres(t, x)}${trNum(t)}${trControles(t, i)}</div>` : ''}
      ${trSobre(t.n, ok && !fora)}
      <details class="atqd"><summary>Texto do livro e ajustes</summary><p class="note">${txt(t.d || (b || {}).texto)}</p>
        <div class="row"><label style="flex:0 1 90px">PT${inp(P + '.pt', 'number', 'data-r')}</label><label style="flex:0 1 110px">Dias${inp(P + '.etapas', 'number', 'min="1" max="30" data-r')}</label></div>
        <div class="row" style="margin-top:8px">${ok ? trBt('trReabre', 'Marcar como não concluído', i) : ''}<label class="chk"><input type="checkbox" data-act="trOn" data-i="${i}" ${fora ? '' : 'checked'}> aplicar na ficha</label></div></details></div></details>`;
}
/* ---------- painel na aba Ficha: só os concluídos ---------- */
function trPainel() {
  const L = S.treinos.map((t, i) => [t, i]).filter(([t]) => t.on !== false && trFeito(t) && trInfo(t.n)); if (!L.length) return '';
  return `<section class="p c12" id="sec-tr"><h2>Treinamentos concluídos ${pg(176)} <small>ligue a situação quando ela acontecer</small></h2><div class="exg">${L.map(([t, i]) => { const x = trInfo(t.n), T = trTecDe(t.n);
    return `<div class="exr ${t.lig || t.forma ? 'on' : ''}"><div class="exh"><b>${esc(t.n)}</b> ${pg(t.p)}${trLivres(t, x)}</div><small>${esc(x.r)}</small>${trNum(t)}${trControles(t, i)}${T.length ? `<div class="row">${T.map(y => `<span class="trusa">${esc(y.nome)} ${exUsar({...y, id: ''}, y.pp, y.nome)}</span>`).join('')}</div>` : ''}</div>`; }).join('')}</div></section>`;
}
function trDadasHtml() {
  const L = trTecs(S); if (!L.length) return '';
  return `<section class="p c12"><h2>Aprendidas em treinamentos <small>não contam no total de Técnicas</small></h2><div class="hlist">${L.map(t => habCard({n: t.nome, d: [`Requisito: ${t.req} · Alcance: ${t.alc} · Duração: ${t.dur}${t.dano ? ' · Dano: ' + t.dano : ''}`, t.desc].join('\n'), p: t.p, k: 'esp', cat: t.de}, {have: true, end: exUsar({...t, id: ''}, t.pp, t.nome)})).join('')}</div></section>`;
}

/* ---------- ações ---------- */
function trFim(t) {
  if (!trFeito(t)) { delete t.nv; return; }
  if (!num(t.nv)) t.nv = nivelTotal(S);
  const x = trInfo(t.n), falta = x && (x.esc || []).some(([k]) => !t[k]); openT = 'tr' + S.treinos.indexOf(t);
  toast(t.n + ' concluído!' + (falta ? ' Falta fazer a escolha dele.' : x && x.fx ? ' Os efeitos já estão na ficha.' : ''));
}
function trAct(a, t, b) {
  if (!t) return;
  const mx = ((trInfo(t.n) || {}).u || [0])[0], gasta = () => num(t.usd) < mx && !!(t.usd = num(t.usd) + 1);
  const A = {
    trConclui() { t.feitas = t.etapas = Math.max(1, num(t.etapas)); trFim(t); },
    trReabre() { t.feitas = Math.max(0, num(t.etapas) - 1); t.lig = false; delete t.nv; trSaiForma(t); },
    trOn() { if (t.on === false) delete t.on; else { t.on = false; t.lig = false; trSaiForma(t); } },
    trTutor() { t.tut = !t.tut; const d = num(t.gr) ? GI_DIAS[t.gr] : trDias(t); t.etapas = t.tut ? Math.ceil(d / 2) : d; t.feitas = Math.min(num(t.feitas), t.etapas - 1); },
    trUsa() { if (gasta()) toast(`${t.n}: restam ${mx - t.usd} de ${mx}.`); },
    trDev() { t.usd = Math.max(0, num(t.usd) - 1); },
    trForma() {
      const v = b.dataset.v; if (!v) { trSaiForma(t); return; } if (!gasta()) return;
      trSaiForma(t); t.forma = v; if (v === 'grande') { t.ptemp = Math.max(0, 20 - num(S.pv.temp)); S.pv.temp = num(S.pv.temp) + t.ptemp; }   // PV temporários não somam
      toast(b.textContent + ' por até 1 minuto. Restam ' + (mx - t.usd) + ' usos.');
    },
    trAposta() {
      const r = dado(6), n = r - 3; trSorte = {n: t.n, pp: n > 0 ? n : 0, tx: n > 0 ? `d6: ${r}. Escolha: +${n} dado(s) de dano na Técnica ou recuperar ${n} PP.` : `d6: ${r}. A Técnica erra o alvo.`}; toast(trSorte.tx);
    },
    trPP() { const n = (trSorte || {}).pp; if (!n) return; S.pp.gasto = Math.max(0, num(S.pp.gasto) - n); trSorte = null; toast(`+${n} PP.`); },
    trBebado() { const k = S.conds.indexOf('Bêbado'); trSorte = null; if (k >= 0) S.conds.splice(k, 1); else { S.conds.push('Bêbado'); toast('Bêbado por até 1 minuto: o ataque desarmado já mudou.'); } },
    trTurno() { const r = dado(12); trSorte = {n: t.n, tx: `d12: ${r}. ` + (r <= 4 ? 'Neste turno, sem ações, ações bônus nem movimento.' : r <= 8 ? 'Turno normal.' : 'Você ganha uma ação adicional: Atacar (um ataque desarmado), Disparada, Esconder ou Usar um Objeto.')}; toast(trSorte.tx); },
    trRolar() { armDel(b, 'Toque de novo para apagar', () => { S.pvRol = []; toast('Role de novo os dados de vida com d12.'); queueSave(); keepScroll(render); }); return false; }
  };
  return A[a] ? A[a]() : undefined;
}
// ao sair do Corpo Grande, os PV temporários que ele deu somem
function trSaiForma(t) { if (t.forma === 'grande') S.pv.temp = Math.max(0, num(S.pv.temp) - num(t.ptemp)); delete t.forma; delete t.ptemp; }
// Guerreiro Nato (p187): golpe de 10 ou mais devolve 1d6 + CON, se ainda estiver consciente
function trDano(v) {
  if (v < 10 || !trT(S, 'Guerreiro Nato')) return '';
  const c = calc(S); if (c.pvAtual <= 0) return '';
  const r = dado(6), x = Math.max(0, r + c.A.CON.m); S.pv.dano = Math.max(0, num(S.pv.dano) - x); return ` Guerreiro Nato: d6 ${r} ${sg(c.A.CON.m)} CON = +${x} PV.`;
}
function trDescanso(s, longo) {
  s.treinos.forEach(t => {
    const u = (trInfo(t.n) || {}).u; if (t.usd && u && (longo || u[1] === 'curto')) t.usd = 0;
    trSaiForma(t); if (['Espadachim Negro', 'Especialista em Combate Aéreo'].some(n => trIgual(t, n))) t.lig = false;
  });
  trSorte = null;
}
