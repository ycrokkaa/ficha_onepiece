/* ================= TÉCNICAS (Estilo e Akuma no Mi) ================= */
// tipos de alvo e o dado por PP (p192)
const ALVOS = [['unico', 'Alvo único, jogada de ataque (d10)', 10], ['salvNada', 'Alvo único, Salvaguarda: sucesso evita tudo (d10)', 10], ['salvMetade', 'Alvo único, Salvaguarda: sucesso sofre metade (d8)', 8],
  ['area', 'Área (d6)', 6], ['areaRestrita', 'Área restrita: linha de 1,5 m, quem toca você… (d8)', 8]];
const grauInfo = g => DATA.akuma.graus.find(x => x.grau === +g) || DATA.akuma.graus[0];
// PP sugerido de um efeito no grau g (p196–207)
function ppEfeito(e, g) {
  const n = e.nome;
  if (/Vantagem\/desvantagem|Condição\/efeito em Área|Dano Insistente/.test(n)) return Math.ceil(g / 2);
  if (/Técnica Rápida|Acerto Automático/.test(n)) return g;
  if (/Dano Contínuo/.test(n)) return 1 + Math.ceil(g / 2);
  return e.pp == null ? 0 : e.pp;
}
function custoTec(t) {
  const g = Math.max(1, +t.grau || 1), aux = t.tipo === 'auxiliar';
  const dados = aux ? 0 : Math.max(0, num(t.dados));
  const ef = (t.efeitos || []).reduce((a, e) => a + num(e.pp), 0);
  const pos = (t.efeitos || []).filter(e => num(e.pp) > 0).reduce((a, e) => a + num(e.pp), 0);
  const forma = t.origem === 'akuma' && (t.forma === 'aperfeicoada' || t.forma === 'alternativa') && !aux ? Math.floor(g / 2) : 0;
  const bruto = dados + ef + forma + num(t.extra);
  let red = 0;
  if (t.origem !== 'akuma' || t.gi || t.uc) red = aux ? 1 : Math.floor(g / 2);        // p35
  const total = Math.max(1, bruto - red);
  const investido = dados + pos + forma + Math.max(0, num(t.extra));
  const max = aux ? (t.desperta ? 15 : 10) : grauInfo(g).maxPP;
  const av = [];
  if (!aux && dados > 2 * g) av.push(`${dados} dados passam do máximo de ${2 * g} para o ${g}º grau (p192).`);
  if (investido > max) av.push(`${investido} PP investidos passam do máximo de ${max} PP ${aux ? 'da Técnica Auxiliar' : 'do ' + g + 'º grau'} (p${aux ? 195 : 194}).`);
  if (!aux && grauMax(Math.min(20, C.N)) < g) av.push(`O ${g}º grau só chega no ${grauInfo(g).nivel}º nível (p35).`);
  if (aux && dados) av.push('Técnica Auxiliar não causa dano direto (p195).');
  const dado = (ALVOS.find(a => a[0] === (t.alvo || 'unico')) || ALVOS[0])[2];
  return {total, bruto, red, dados, ef, forma, investido, max, av, dano: dados ? dados + 'd' + dado : ''};
}
function novaTec(origem, tipo) { return {id: uid(), n: '', origem, tipo, grau: 1, desperta: false, alvo: 'unico', dados: tipo === 'auxiliar' ? 0 : 2, tipoDano: '', efeitos: [], forma: '', extra: 0, alc: '', dur: 'Instantâneo', req: tipo === 'auxiliar' ? 'Ação Bônus' : 'Ação Poderosa', desc: '', ac: false}; }
// cópia de uma Técnica do livro para a ficha
const tecDoLivro = (x, estilo) => ({id: uid(), fixa: true, n: x.nome, grau: x.grau || 1, pp: x.pp, dano: x.dano, alc: x.alc, dur: x.dur, req: x.req, desc: x.desc, ac: x.ac, tipo: x.tipo, estilo, p: x.p});
let openT = '';
function tecCard(t, i, base) {
  const P = base + '.' + i;
  if (t.fixa) {
    return `<details class="hab k-esp" data-fid="${esc(t.id)}" ${openT === t.id ? 'open' : ''}><summary><span class="seal" aria-label="Grau ${t.grau}"><span><small>gr</small>${t.grau}</span></span>
      <span class="ht"><b>${esc(t.n)}</b><span class="hsub">${esc([t.dano, t.alc].filter(Boolean).join(' · '))}</span></span>
      <span class="hend"><span data-stop>${exUsar(t, t.pp, t.n)}<button class="del" data-act="rmTec" data-b="${base}" data-i="${i}" aria-label="Remover ${esc(t.n)}">×</button></span><span class="chev" aria-hidden="true"></span></span>
      <span class="chips"><span class="chip">${t.tipo === 'auxiliar' ? 'Auxiliar' : 'Combate'}${t.estilo ? ' · ' + esc(t.estilo) : ''}</span><span class="chip pe">${t.pp} PP</span>${t.p ? `${ecChip(t.p)}<span class="chip plain">${pgTx(t.p)}</span>` : ''}${t.ac === 'Possível' ? '<span class="chip plain">AC</span>' : ''}${exChips(t)}</span></summary>
      <div class="body">${t.nomeavel ? `<label>Nome da sua Técnica${inp(P + '.n', 'text', 'data-rn')}</label>` : ''}<p class="note"><b>Requisito:</b> ${esc(t.req)} · <b>Alcance:</b> ${esc(t.alc)} · <b>Duração:</b> ${esc(t.dur)}${t.dano ? ' · <b>Dano:</b> ' + esc(t.dano) : ''}</p>${txt(t.desc)}</div></details>`;
  }
  const k = custoTec(t), aux = t.tipo === 'auxiliar';
  const efs = (t.efeitos || []).map((e, j) => `<div class="row" style="gap:6px;align-items:end"><span style="flex:2 1 180px">${esc(e.nome)} <span class="note">${esc(e.cat || '')} ${pg(e.p)}</span></span><label style="flex:0 1 80px">PP${inp(P + '.efeitos.' + j + '.pp', 'number', 'data-r')}</label><button class="del" data-act="rmEf" data-b="${base}" data-i="${i}" data-j="${j}" aria-label="Remover efeito">×</button></div>`).join('');
  const efOpts = DATA.efeitosTecnica.map((e, j) => [j, `${e.cat}: ${e.nome}`]);
  return `<details class="hab ${t.origem === 'akuma' ? 'k-dom' : 'k-tal'}" data-fid="${esc(t.id)}" ${openT === t.id ? 'open' : ''}><summary><span class="seal" aria-label="Grau ${t.grau}"><span><small>gr</small>${t.grau}</span></span>
    <span class="ht"><b>${esc(t.n || 'Técnica sem nome')}</b><span class="hsub">${esc([k.dano && k.dano + (t.tipoDano ? ' ' + t.tipoDano : ''), t.alc].filter(Boolean).join(' · ') || 'toque para editar')}</span></span>
    <span class="hend"><span data-stop>${exUsar(t, k.total, t.n || 'Técnica')}<button class="del" data-act="rmTec" data-b="${base}" data-i="${i}" aria-label="Remover técnica">×</button></span><span class="chev" aria-hidden="true"></span></span>
    <span class="chips"><span class="chip">${aux ? 'Auxiliar' : 'Combate'} · ${t.origem === 'akuma' ? 'Akuma no Mi' : 'criada (Estilo)'}</span><span class="chip pe">${k.total} PP</span>${k.av.length ? '<span class="chip noc">revisar</span>' : '<span class="chip okc">equilibrada</span>'}${exChips(t)}</span></summary>
    <div class="body" style="white-space:normal">
      <div class="row"><label style="flex:2 1 200px">Nome${inp(P + '.n', 'text', 'data-rn')}</label>
        <label style="flex:0 1 110px">Tipo${sel(P + '.tipo', [['combate', 'Combate'], ['auxiliar', 'Auxiliar']], 'data-r')}</label>
        ${aux ? `<label class="chk" style="flex:0 1 160px">${inp(P + '.desperta', 'checkbox', 'data-r')} Auxiliar desperta (até 15 PP)</label>` : `<label style="flex:0 1 110px">Grau${sel(P + '.grau', [1, 2, 3, 4, 5, 6, 7].map(g => [g, g + 'º']), 'data-r')}</label>`}</div>
      ${aux ? '' : `<div class="row" style="margin-top:6px"><label style="flex:2 1 260px">Alvo e dado${sel(P + '.alvo', ALVOS.map(a => [a[0], a[1]]), 'data-r')}</label>
        <label style="flex:0 1 110px">Dados de dano${inp(P + '.dados', 'number', 'min="0" data-r')}</label><label style="flex:1 1 140px">Tipo de dano${inp(P + '.tipoDano', 'text', 'placeholder="Contundente…"')}</label>
        ${t.origem === 'akuma' ? `<label style="flex:1 1 160px">Forma ${pg(193)}${sel(P + '.forma', [['', 'Normal'], ['aperfeicoada', 'Aperfeiçoada'], ['alternativa', 'Alternativa']], 'data-r')}</label>` : ''}</div>`}
      <div class="row" style="margin-top:6px"><label>Requisito${inp(P + '.req')}</label><label>Alcance${inp(P + '.alc', 'text', `placeholder="${aux ? 'até 21 m em linha' : esc(grauInfo(t.grau).linha.trim())}"`)}</label><label>Duração${inp(P + '.dur')}</label></div>
      <h3 style="font-size:15px;margin:10px 0 4px">Efeitos e reduções ${pg('196–207')}</h3>${efs || '<p class="note">Nenhum efeito.</p>'}
      <div class="row" style="margin-top:6px;align-items:end"><label style="flex:2 1 260px">Adicionar efeito<select data-act-sel="addEf" data-b="${base}" data-i="${i}"><option value="">— escolha —</option>${efOpts.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label>
        <label style="flex:0 1 120px">Ajuste manual (PP)${inp(P + '.extra', 'number', 'data-r')}</label><button class="sm ghost" data-act="irGuia" data-q="efeito">Ver efeitos no Guia</button></div>
      <div class="balres" style="margin-top:10px"><b>Custo: ${k.total} PP</b> = ${aux ? '' : k.dados + ' dado(s) '}${k.ef ? sg(k.ef) + ' efeitos ' : ''}${k.forma ? '+' + k.forma + ' forma ' : ''}${num(t.extra) ? sg(num(t.extra)) + ' ajuste ' : ''}${k.red ? '− ' + k.red + (aux ? ' (Auxiliar do Estilo, p35)' : ' (metade do grau, Técnica do Estilo, p35)') : ''}; mínimo 1.
        <br><span class="note">Máximo do ${aux ? 'tipo' : 'grau'}: ${k.max} PP investidos${aux ? '' : `, ${2 * (+t.grau || 1)} dados (${grauInfo(t.grau).danoUnico} em alvo único ou ${grauInfo(t.grau).danoArea} em área)`}. Investido: ${k.investido} PP.</span>
        ${k.av.map(a => `<p class="warn">${esc(a)}</p>`).join('')}</div>
      <label style="margin-top:8px">Descrição${ta(P + '.desc')}</label>
      ${aux ? '' : `<label class="chk">${inp(P + '.ac', 'checkbox')} Pode ser usada em Ataque Combinado ${pg(36)}</label>`}
    </div></details>`;
}
function vTec() {
  const est = S.classes.map(c => c.est);
  // Herói e Ínsito não escolhem da lista: aprendem pela Genialidade Inusitada
  const doEstilo = DATA.estilos.filter(e => est.includes(e.nome) && !exGenio(S).includes(e.nome)).flatMap(e => (e.tecnicas || []).map(t => ({...t, estilo: e.nome})));
  const tem = new Set(S.tecnicas.map(t => t.n));
  return `<div class="grid">${lembrete()}
  <section class="p c12"><h2>Minhas Técnicas do Estilo <small>CD ${C.cd} · ataque ${sg(C.atkTec)} · PP ${cv('ppAtual', C.ppAtual)}/${C.ppMax}</small></h2>
    <div class="hlist">${S.tecnicas.map((t, i) => tecCard(t, i, 'tecnicas')).join('') || '<p class="note">Nenhuma Técnica ainda. Pegue uma do seu Estilo abaixo ou crie a sua.</p>'}</div>
    ${exGenHtml()}
    ${!est.every(e => exGenio(S).includes(e)) ? `<div class="row" style="margin-top:10px"><button class="sm pri" data-act="novaTec" data-o="estilo" data-t="combate">+ Criar Técnica de Combate</button><button class="sm ghost" data-act="novaTec" data-o="estilo" data-t="auxiliar">+ Criar Técnica Auxiliar</button></div>` : ''}
    <p class="note" style="margin-top:6px">Criar no lugar da predefinida é permitido, com aprovação do Narrador: Combate tem redução igual à metade do grau e Auxiliar −1 PP, sempre no mínimo 1 PP ${pg(35)}. Grau máximo pelo seu nível: ${grauMax(Math.min(20, C.N))}º.</p></section>
  ${exDadasHtml()}${trDadasHtml()}
  ${doEstilo.length ? `<section class="p c12"><h2>Técnicas do livro para ${esc(est.filter(e => !exGenio(S).includes(e)).join(' / '))}</h2>
    <div class="hlist">${doEstilo.map(t => { const nv = (S.classes.find(c => c.est === t.estilo) || {}).nivel || 0; const ok = grauMax(+nv) >= t.grau;
      return `<details class="hab k-esp ${tem.has(t.nome) ? 'have' : ''}"><summary><span class="seal" aria-label="Grau ${t.grau}"><span><small>gr</small>${t.grau}</span></span><span class="ht"><b>${esc(t.nome)}</b><span class="hsub">${esc([t.dano, t.alc].filter(Boolean).join(' · '))}</span></span>
        <span class="hend"><span data-stop><button class="sm ${tem.has(t.nome) ? 'ghost' : 'pri'}" data-act="pegaTec" data-e="${esc(t.estilo)}" data-n="${esc(t.nome)}">${tem.has(t.nome) ? 'Já tenho' : 'Adicionar'}</button></span><span class="chev" aria-hidden="true"></span></span>
        <span class="chips"><span class="chip">${t.tipo === 'auxiliar' ? 'Auxiliar' : 'Combate'} · ${esc(t.estilo)}</span><span class="chip pe">${t.pp} PP</span>${ecChip(t.p)}<span class="chip plain">${pgTx(t.p)}</span>${ok ? '' : `<span class="chip noc">grau acima do seu nível</span>`}</span></summary>
        <div class="body"><p class="note"><b>Requisito:</b> ${esc(t.req)} · <b>Alcance:</b> ${esc(t.alc)} · <b>Duração:</b> ${esc(t.dur)}${t.dano ? ' · <b>Dano:</b> ' + esc(t.dano) : ''}</p>${txt(t.desc)}</div></details>`; }).join('')}</div></section>` : ''}
  ${hbHtml('tecnicas')}</div>`;
}

/* ================= AKUMA NO MI ================= */
const AK_TIPOS = ['Paramecia', 'Logia', 'Zoan', 'Zoan Ancestral', 'Zoan Mítica'];
const REQ_MP = ['Passiva', 'Inação', 'Ação Bônus', 'Reação', 'Ação Poderosa'];
function mpCard(m, i) {
  const pv = DATA.akuma.pontoVirtual, lin = pv.linhas.find(l => l.requisito === m.req) || {ajuste: 0};
  const parBonus = exNv(S, 'Usuário Ínsito') && exFruto(S) === 'Paramecia', mais = parBonus && m.ins ? 2 : 0, orc = Math.min(pv.maxEfeitos, pv.base + lin.ajuste) + mais, usado = num(m.pts);
  return `<details class="hab k-dom" ${m.aberta ? 'open' : ''}><summary><span class="seal" aria-hidden="true">M</span><span class="ht"><b>${esc(m.n || 'Manifestação sem nome')}</b><span class="hsub">${esc(m.req || '')} · ${usado}/${orc} Pontos Virtuais</span></span>
    <span class="hend"><span data-stop><button class="del" data-act="rmMP" data-i="${i}" aria-label="Remover manifestação">×</button></span><span class="chev" aria-hidden="true"></span></span>
    <span class="chips"><span class="chip">Manifestação de Poder</span>${usado > orc ? '<span class="chip noc">passou do orçamento</span>' : ''}</span></summary>
    <div class="body" style="white-space:normal"><div class="row"><label style="flex:2 1 200px">Nome${inp('akuma.mps.' + i + '.n', 'text', 'data-rn')}</label><label>Requisito ${pg(208)}${sel('akuma.mps.' + i + '.req', REQ_MP, 'data-r')}</label><label style="flex:0 1 130px">Pontos usados${inp('akuma.mps.' + i + '.pts', 'number', 'min="0" data-r')}</label></div>
    <p class="note">Orçamento: ${pv.base} base ${sg(lin.ajuste)} (${esc(m.req || '—')})${mais ? ' +2 (Ínsito)' : ''} = <b>${orc}</b> Pontos Virtuais; máximo de ${pv.maxEfeitos} em efeitos ${pg(208)}.</p>
    ${parBonus ? `<label class="chk">${inp('akuma.mps.' + i + '.ins', 'checkbox', 'data-r' + (!m.ins && S.akuma.mps.some(x => x.ins) ? ' disabled' : ''))} +2 Pontos Virtuais do Usuário Ínsito (só em uma Manifestação) ${pg('EC32')}</label>` : ''}
    <label>Descrição${ta('akuma.mps.' + i + '.d')}</label></div></details>`;
}
function vAkuma() {
  const ak = S.akuma, T = DATA.akuma;
  if (!ak.tem) return `<div class="grid"><section class="p c12"><h2>Akuma no Mi</h2><p>Seu personagem comeu uma Akuma no Mi?</p><label class="chk" style="margin-top:8px">${inp('akuma.tem', 'checkbox', 'data-r')} Sim, sou usuário</label>
    <p class="note" style="margin-top:8px">O livro manda criar as habilidades do fruto com o Narrador, usando o Capítulo 6 ${pg(191)}. A aba monta a tabela de ganhos pelo tipo e pelo nível, o orçamento das Manifestações e o custo das Técnicas.</p></section></div>`;
  const zoan = /Zoan/.test(ak.tipo), mit = /Mítica/.test(ak.tipo);
  const G = akumaGanhos(S, C);
  const asp = T.aspectosInatos.filter(a => ak.tipo.startsWith(a.tipo));
  const trac = (lista, chave, titulo, p) => `<h3 style="font-size:15px;margin:12px 0 4px">${titulo} ${pg(p)}</h3><div class="cgrid">${lista.map(x => { const on = (ak.tracos || []).includes(x.nome); return `<label class="tog chk ${on ? 'on' : ''}" title="${esc(x.texto)}"><input type="checkbox" data-act="traco" data-n="${esc(x.nome)}" ${on ? 'checked' : ''}> ${esc(x.nome)}${x.grupo ? ` <small class="note">${esc(x.grupo)}</small>` : ''}</label>`; }).join('')}</div>`;
  const pts = T.criacaoPoints.linhas.filter(l => l.nivel <= C.N).pop();
  return `<div class="grid">${lembrete()}
  <section class="p c8"><h2>Akuma no Mi <small>CD ${C.cdAk} · ataque ${sg(C.atkAk)}</small></h2>
    <div class="row"><label style="flex:2 1 200px">Nome do fruto${inp('akuma.nome')}</label><label>Tipo${sel('akuma.tipo', AK_TIPOS, 'data-r')}</label>
      ${zoan ? '' : `<label>Usuário ${pg(212)}${sel('akuma.usuario', [['simples', 'Simples'], ['avancado', 'Avançado']], 'data-r')}</label>`}
      <label class="chk" style="align-self:end">${inp('akuma.desperto', 'checkbox', 'data-r')} Desperto</label></div>
    <div class="row" style="margin-top:8px"><label>Atributo da CD ${pg(192)}${sel('akuma.cdAtr', [['', 'Mesmo do Estilo (' + C.cdAtr + ')'], ...ATR.map(a => [a, ATRN[a]])], 'data-r')}</label>
      <label style="flex:2 1 240px">Aspecto Inato ${pg(211)}${sel('akuma.aspecto', [['', '— escolha —'], ...asp.map(a => [a.texto.split(':')[0], a.texto.split(':')[0] + ' (' + a.tipo + ')']), ['MP extra', 'Trocar por uma Manifestação extra']], 'data-r')}</label>
      <label style="flex:0 1 110px">Outros na CD${inp('outros.cdAk', 'number')}</label></div>
    ${asp.length ? `<details class="src" style="margin-top:8px"><summary>Texto dos Aspectos Inatos</summary>${asp.map(a => `<p class="note">${txt(a.texto)} ${pg(a.p)}</p>`).join('')}</details>` : ''}
    <label style="margin-top:8px">Anotações do fruto (fraquezas, limites combinados com o Narrador)${ta('akuma.notas')}</label></section>
  <section class="p c4"><h2>Ganhos pelo nível ${pg(mit ? 225 : zoan ? 217 : 211)}</h2>
    <ul class="list" style="list-style:none;padding:0">${G.linhas.map(r => `<li class="${r.nivel <= C.N ? '' : 'muted'}">${r.nivel <= C.N ? '✓' : '○'} <b>${r.nivel ? r.nivel + 'º' : 'Ao comer'}</b>: ${esc(r.ganho)}</li>`).join('')}</ul></section>
  <section class="p c12"><h2>Manifestações de Poder ${pg(208)} <small>${ak.mps.length} de ${G.mps}</small></h2>
    <div class="hlist">${ak.mps.map(mpCard).join('') || '<p class="note">Nenhuma Manifestação ainda.</p>'}</div>
    <div class="row" style="margin-top:8px;align-items:end"><button class="sm pri" data-act="addMP">+ Criar Manifestação</button>
      <label style="flex:1 1 260px">Ou pegar um exemplo do livro<select data-act-sel="pegaMP"><option value="">— escolha —</option>${[...T.mpExemplos, ...T.mpEspeciais].map((m, j) => `<option value="${j}">${esc(m.nome)} (p${m.p})</option>`).join('')}</select></label></div></section>
  ${zoan ? `<section class="p c12"><h2>Traços e Points <small>Point atual: ${pts ? pts.point : 0} · máx. de traços ${pts && pts.maxTracos != null ? pts.maxTracos : '—'} · máx. da Técnica ${pts ? pts.maxTecnica : '—'} PP</small></h2>
    ${trac(T.tracosComuns, 'c', 'Traços Comuns', 217)}
    <p class="note" style="margin-top:8px"><label class="chk"><input type="checkbox" data-act="traco" data-n="Predador" ${(ak.tracos || []).includes('Predador') ? 'checked' : ''}> Predador</label> ${pg(218)}: ${esc(preview(T.predador.texto))}</p>
    ${trac(T.tracosEspecificos, 'e', 'Traços Específicos', 218)}
    ${/Ancestral|Mítica/.test(ak.tipo) ? trac(T.tracosAncestrais, 'a', 'Traços Ancestrais', 219) : ''}
    <h3 style="font-size:15px;margin:12px 0 4px">Points ${pg(220)}</h3>
    <div class="hlist">${ak.points.map((p, i) => { const mdl = T.pointsModelo.find(x => x.nome === p.n); return `<details class="hab k-dom"><summary><span class="seal" aria-hidden="true">P</span><span class="ht"><b>${esc(p.n || 'Point')}</b><span class="hsub">${esc(preview(mdl ? mdl.texto : p.d || ''))}</span></span><span class="hend"><span data-stop><button class="del" data-act="rmPoint" data-i="${i}" aria-label="Remover Point">×</button></span><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip">Point</span>${mdl ? `<span class="chip plain">p${mdl.p}</span>` : ''}</span></summary><div class="body">${mdl ? txt(mdl.texto) : `<label>Nome${inp('akuma.points.' + i + '.n', 'text', 'data-rn')}</label><label>Descrição${ta('akuma.points.' + i + '.d')}</label>`}</div></details>`; }).join('') || '<p class="note">Nenhum Point.</p>'}</div>
    <div class="row" style="margin-top:8px;align-items:end"><label style="flex:1 1 240px">Pegar Point do livro<select data-act-sel="pegaPoint"><option value="">— escolha —</option>${T.pointsModelo.map((m, j) => `<option value="${j}">${esc(m.nome)}</option>`).join('')}</select></label><button class="sm ghost" data-act="addPoint">+ Point próprio</button></div>
    ${C.heavy ? `<p class="note" style="margin-top:6px">Heavy Point: PV na forma ${C.heavy} pela tabela Físico Animalesco ${pg(221)}.</p>` : ''}</section>` : ''}
  <section class="p c12"><h2>Técnicas da Akuma no Mi <small>${ak.tecnicas.length} de ${G.tecnicas}${zoan ? ' (Points contam)' : ''}</small></h2>
    <div class="hlist">${ak.tecnicas.map((t, i) => tecCard(t, i, 'akuma.tecnicas')).join('') || '<p class="note">Nenhuma Técnica de fruto ainda.</p>'}</div>
    <div class="row" style="margin-top:10px;align-items:end"><button class="sm pri" data-act="novaTec" data-o="akuma" data-t="combate">+ Criar Técnica de Combate</button><button class="sm ghost" data-act="novaTec" data-o="akuma" data-t="auxiliar">+ Criar Técnica Auxiliar</button>
      <label style="flex:1 1 240px">Copiar exemplo do livro<select data-act-sel="pegaTecEx"><option value="">— escolha —</option>${DATA.tecnicasExemplo.map((t, j) => `<option value="${j}">${esc(t.nome)} (${t.grau ? t.grau + 'º grau' : 'aux.'}, p${t.p})</option>`).join('')}</select></label></div></section>
  ${hbHtml('akuma')}</div>`;
}

/* ================= HAKI ================= */
const FORMAS = [['', '—'], ['possui', 'Base'], ['dominado', 'Dominada'], ['avancado', 'Avançada']];
function vHaki() {
  const h = S.haki;
  const est = C.hakiEstagio, ordem = ['Latente', 'Inexperiente', 'Treinado', 'Perito'];
  const pode = e => ordem.indexOf(est) >= ordem.indexOf(e) || (est === 'Latente' && e === 'Inexperiente');
  const grupos = HAKIS.filter(x => x !== 'Haki do Rei' || h.rei);
  return `<div class="grid">${lembrete()}
  <section class="p c8"><h2>Haki ${pg(231)} <small>${C.hakiDesperto ? 'desperto' : 'ainda não desperto'} · estágio ${cv('hakiEst', est)}</small></h2>
    <div class="row"><label class="chk">${inp('haki.prematuro', 'checkbox', 'data-r')} Despertar Prematuro (o Narrador liberou)</label>
      ${h.prematuro ? `<label style="flex:0 1 160px">Nível em que despertou${inp('haki.premNivel', 'number', 'min="1" max="8" data-r')}</label>` : ''}
      <label class="chk">${inp('haki.rei', 'checkbox', 'data-r')} Tem Haki do Rei</label></div>
    <div class="row" style="margin-top:8px"><label>Aptidão para Haki ${pg(232)}${sel('haki.aptidao', HAKIS.filter(x => x !== 'Haki do Rei' || h.rei), 'data-r')}</label>
      <label>Haki Principal ${pg(232)}${indHab(S, 'Haki da Observação Inato') ? '<br><b>Haki da Observação</b> <small>(Inato, p165)</small>' : sel('haki.principal', ['Haki do Armamento', 'Haki da Observação'])}</label>
      <label style="flex:0 1 150px">PA extras (Narrador, Superando-se)${inp('haki.extra', 'number', 'data-r')}</label>
      <label style="flex:0 1 150px">PA gastos fora de talentos${inp('haki.usado', 'number', 'data-r')}</label></div>
    <p class="note" style="margin-top:8px">${partsTxt(C.paParts) || 'Sem PA ainda: chegam no 8º nível.'}</p></section>
  <section class="p c4"><h2>Pontos de Ambição</h2><div class="stats" style="grid-template-columns:1fr 1fr">
    <div class="stat"><span>Recebidos</span><b>${cv('paTotal', C.paTotal)}</b></div><div class="stat"><span>Em talentos</span><b>${cv('paGasto', C.paGasto)}</b></div>
    <div class="stat"><span>Livres</span><b>${cv('paLivre', C.paLivre)}</b><small class="src">máx. 20 ociosos</small></div><div class="stat"><span>CD do Haki</span><b>${C.cdHaki}</b></div></div>
    <p class="note" style="margin-top:6px">Estágio pela soma em talentos: 1–20 Inexperiente, 21–70 Treinado (proficiência em Haki), 71+ Perito ${pg(232)}. Forma Dominada e Avançada custam o PA base de novo ${pg(234)}.</p></section>
  ${grupos.map(g => `<section class="p c12"><h2>${esc(g)}</h2><div class="hlist">${DATA.hakiTalentos.filter(t => t.haki === g).map(t => { const f = (h.tal || {})[t.nome] || ''; const ok = pode(t.estagio);
    return `<details class="hab ${f ? 'have k-tal' : 'k-gen'}"><summary><span class="seal" aria-hidden="true">${t.pa ?? '★'}</span><span class="ht"><b>${esc(t.nome)}</b><span class="hsub">${esc(preview(t.texto, t.nome))}</span></span>
      <span class="hend"><span data-stop><select data-act-sel="talHaki" data-n="${esc(t.nome)}" aria-label="Forma de ${esc(t.nome)}">${FORMAS.map(([v, l]) => `<option value="${v}" ${f === v ? 'selected' : ''}>${l}</option>`).join('')}</select></span><span class="chev" aria-hidden="true"></span></span>
      <span class="chips"><span class="chip">${esc(t.estagio)}</span>${t.pa != null ? `<span class="chip pe">${t.pa} PA</span>` : ''}${ecChip(t.p)}<span class="chip plain">${pgTx(t.p)}</span>${ok ? '' : '<span class="chip noc">estágio acima do seu</span>'}</span></summary>
      <div class="body">${txt(t.texto)}</div></details>`; }).join('')}</div></section>`).join('')}</div>`;
}
