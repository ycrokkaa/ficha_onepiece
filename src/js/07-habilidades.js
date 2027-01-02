/* ================= HABILIDADES ================= */
let CAT = null;
function catalogo() {
  if (CAT) return CAT;
  const L = [], add = (cat, k, x, extra = {}) => L.push(Object.assign({id: k + ':' + x.nome, n: x.nome, cat, k, p: x.p, d: x.texto || ''}, extra));
  DATA.habilidadesBasicas.forEach(x => add('Habilidade Básica', 'esp', x));
  DATA.estilos.forEach(e => (e.caracteristicas || []).forEach(c => add('Estilo: ' + e.nome, 'esp', c, {id: 'car:' + e.nome + ':' + c.nome, nv: c.nivel, est: e.nome})));
  DATA.maestrias.forEach(x => add('Maestria', 'tal', x));
  DATA.singularidades.forEach(x => add(x.cat || 'Singularidade', 'ori', x));
  DATA.defeitos.forEach(x => add(x.cat || 'Defeito', 'oni', x));
  DATA.antecedentes.forEach(x => add('Antecedente', 'gen', x));
  DATA.profissoes.forEach(x => add('Profissão', 'apt', x));
  DATA.variacoesRaras.forEach(x => add('Variação Rara', 'cla', x));
  DATA.treinamentos.filter(x => x.pt != null).forEach(x => add(x.cat, 'desp', x, {pt: x.pt, req: x.req, tempo: x.tempo, tutor: x.tutor}));
  return CAT = L;
}
// automáticas: características do Estilo até o nível, espécie, variação, antecedente
function autoHabs() {
  const out = [];
  S.classes.forEach(c => ((EST[c.est] || {}).caracteristicas || []).filter(x => x.nivel <= num(c.nivel)).forEach(x => out.push({g: 'Pelo Estilo: ' + c.est, n: x.nome, nv: x.nivel, p: x.p, d: x.texto, k: 'esp'})));
  const e = ESPC[S.especie]; if (e) out.push({g: 'Pela espécie: ' + e.nome, n: 'Traços da espécie', p: e.p, d: e.texto, k: 'ori'});
  const v = DATA.variacoesRaras.find(x => x.nome === S.variante); if (v) out.push({g: 'Variação rara', n: v.nome, p: v.p, d: v.texto, k: 'cla'});
  const a = DATA.antecedentes.find(x => x.nome === S.antecedente); if (a) out.push({g: 'Antecedente', n: a.nome, p: a.p, d: a.texto, k: 'gen'});
  S.profissoes.forEach(pf => { const x = DATA.profissoes.find(y => y.nome === pf.n); if (x) out.push({g: 'Profissão', n: x.nome + ' (' + (pf.grad || 'Profissional') + ')', p: x.p, d: x.texto, k: 'apt'}); });
  return out;
}
const ppDe = d => { const m = String(d || '').match(/(\d+)\s?PP\b/); return m ? m[1] : ''; };
function habCard(h, o = {}) {
  const chips = [`<span class="chip">${esc(h.cat || h.g || '')}</span>`];
  if (h.p) chips.push(`${ecChip(h.p)}<span class="chip plain">${esc(pgTx(h.p))}</span>`);
  if (h.nv) chips.push(`<span class="chip plain">nível ${h.nv}</span>`);
  if (h.k === 'desp' && trEspecie(h.n)) chips.push(`<span class="chip plain">só ${esc(trEspecie(h.n))}</span>`);
  if (h.pt) chips.push(`<span class="chip plain">${h.pt} PT</span>`);
  if (h.req && h.req !== 'Nenhum') chips.push(`<span class="chip plain">${esc(h.req)}</span>`);
  if (o.usos) chips.push(`<span class="chip plain">usos ${esc(o.usos)}</span>`);
  const seal = h.nv ? `<span class="seal" aria-label="Nível ${h.nv}"><span><small>nv</small>${h.nv}</span></span>` : `<span class="seal" aria-hidden="true">${esc((h.n || '?').trim()[0] || '?')}</span>`;
  return `<details class="hab k-${h.k || 'gen'} ${o.ribbon ? 'has-ribbon' : ''} ${o.have ? 'have' : ''}"${o.open ? ' open' : ''}><summary>${o.ribbon ? `<span class="ribbon">${esc(o.ribbon)}</span>` : ''}${seal}
    <span class="ht"><b>${esc(h.n)}</b><span class="hsub">${esc(resInd(h) || (h.k === 'desp' && (trInfo(h.n) || {}).r) || preview(h.d, h.n))}</span></span>
    <span class="hend">${o.end ? `<span data-stop>${o.end}</span>` : ''}<span class="chev" aria-hidden="true"></span></span>
    <span class="chips">${chips.join('')}</span></summary>
    <div class="body">${o.ctl || ''}${o.custom || (resInd(h) ? `<p><b>Em resumo:</b> ${esc(resInd(h))}</p>` + txt(textoInd(h.d)) : (h.k === 'desp' ? trSobre(h.n) : '') + txt(h.d))}</div></details>`;
}
function usarBtn(n, l, extra = '') { n = parseInt(n, 10); if (!n) return ''; return `<button class="sm usar" data-act="usarPP" data-n="${n}" data-l="${esc(l || '')}" ${extra} title="Gastar ${n} PP">Usar · ${n}</button>`; }
function habList(withAuto) {
  const auto = withAuto ? autoHabs() : [];
  const R = S.habs.map((h, i) => {
    const usos = (h.um !== '' && h.um != null && +h.um) ? `${h.ua ?? h.um}/${h.um}` : '';
    const soma = [['pv', 'PV'], ['ppb', 'PP'], ['cr', 'CR']].filter(([k]) => num(h[k])).map(([k, l]) => sg(num(h[k])) + ' ' + l).join(', ');
    return habCard(h, {have: true, usos,
      end: `${usarBtn(h.custo, h.n)}<button class="del" data-act="rmHab" data-i="${i}" aria-label="Remover ${esc(h.n)}">×</button>`,
      ctl: `<div class="pasv" data-stop><b>Soma na ficha:</b> ${soma ? (h.on === false ? '<i>desligado</i>' : esc(soma)) : '<i>nada (preencha se a habilidade der bônus fixo)</i>'}
        <div class="hctl"><label>PV${inp('habs.' + i + '.pv', 'number')}</label><label>PP${inp('habs.' + i + '.ppb', 'number')}</label><label>CR${inp('habs.' + i + '.cr', 'number')}</label>
        <label class="chk">${inp('habs.' + i + '.on', 'checkbox', 'data-r')} somar agora</label></div>
        <div class="hctl"><label>Custo (PP)${inp('habs.' + i + '.custo', 'number')}</label><label>Usos atuais${inp('habs.' + i + '.ua', 'number')}</label><label>Usos máx.${inp('habs.' + i + '.um', 'number')}</label></div></div>`,
      custom: h.custom ? `<label>Nome${inp('habs.' + i + '.n', 'text', 'data-rn')}</label><label>Descrição${ta('habs.' + i + '.d')}</label>` : null});
  }).join('');
  const groups = {};
  auto.forEach(h => (groups[h.g] = groups[h.g] || []).push(h));
  const G = Object.entries(groups).map(([g, L]) => `<section class="hgroup k-${L[0].k}"><div class="hhead"><h3>${esc(g)}</h3><span class="chip">${L.length}</span></div>
    <div class="hlist">${L.map(h => habCard(h, {ribbon: 'Automática'})).join('')}</div></section>`).join('');
  return `<div class="hlist">${G}${withAuto && G ? '<h3 style="font-size:15px;margin-top:6px">Escolhidas por você</h3>' : ''}${R || '<p class="note">Nenhuma habilidade escolhida ainda. Use o catálogo abaixo.</p>'}</div>`;
}
let F = {q: '', cat: '', only: false}, lim = 60;
function vHabs() {
  const cats = [...new Set(catalogo().map(h => h.cat))];
  return `<div class="grid">${lembrete()}
  <section class="p c12"><h2>Na ficha <small>as automáticas vêm do Estilo, da espécie, do antecedente e da profissão</small></h2>${habList(true)}
    <button class="sm ghost" data-act="custom" style="margin-top:10px">+ Habilidade personalizada</button>
    <label style="margin-top:12px">Anotações${ta('reg.notas')}</label></section>
  <section class="p c12"><h2>Catálogo <small>Livro do Jogador 2.1 e ${EC_NOME}, ${catalogo().length} entradas</small></h2>
    <div class="filters">
      <label>Buscar<input id="fq" value="${esc(F.q)}" placeholder="nome ou texto, ex.: navegador"></label>
      <label>Categoria<select id="fcat"><option value="">Tudo</option><option value="ec" ${F.cat === 'ec' ? 'selected' : ''}>Só ${EC_NOME}</option>${cats.map(c => `<option ${F.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="chk"><input type="checkbox" id="fonly" ${F.only ? 'checked' : ''}> esconder as que já tenho</label>
    </div>
    <div class="chips" style="margin:8px 0">${['Habilidade Básica', 'Maestria', 'Singularidades Suaves', 'Defeitos Suaves', 'Treinamentos Simples', 'Profissão', 'Antecedente'].filter(c => cats.includes(c)).map(c => `<button class="chip ${F.cat === c ? '' : 'plain'}" data-act="fChip" data-c="${esc(c)}">${esc(c)}</button>`).join('')}<button class="chip ec ${F.cat === 'ec' ? '' : 'plain'}" data-act="fChip" data-c="ec">${EC_NOME}</button></div>
    <div id="cat" class="hlist"></div><p id="catMore" class="note"></p></section></div>`;
}
function catFilter() {
  const q = F.q.trim().toLowerCase(), mine = new Set(S.habs.map(h => h.id).concat(S.treinos.map(t => 'desp:' + t.n)));
  return catalogo().filter(h => {
    if (F.only && mine.has(h.id)) return false;
    if (F.cat && (F.cat === 'ec' ? !ehEC(h.p) : h.cat !== F.cat)) return false;
    if (q && !(h.n.toLowerCase().includes(q) || h.d.toLowerCase().includes(q))) return false;
    return true;
  });
}
function renderCatalog() {
  const el = $('#cat'); if (!el) return;
  const list = catFilter(), mine = new Set(S.habs.map(h => h.id).concat(S.treinos.map(t => 'desp:' + t.n)));
  el.innerHTML = (ehInd(F.cat) ? expInd(S) : '') + list.slice(0, lim).map(h => habCard(h, {have: mine.has(h.id),
    end: `<button class="sm ${mine.has(h.id) ? 'ghost' : 'pri'}" data-act="addHab" data-id="${esc(h.id)}">${mine.has(h.id) ? 'Adicionar de novo' : 'Adicionar'}</button>`})).join('') || '<p class="note">Nada encontrado com esses filtros.</p>';
  $('#catMore').innerHTML = list.length > lim ? `Mostrando ${lim} de ${list.length}. <button class="sm ghost" data-act="more">Mostrar mais</button>` : `${list.length} resultado(s).`;
}
function addDoCatalogo(id) {
  const h = catalogo().find(x => x.id === id); if (!h) return;
  if (h.cat === 'Habilidade Básica') {
    const k = [0, 1, 2].find(i => i < C.N && !S.hbs[i]);   // só as vagas que o nível já abriu (p38)
    if (k == null) { toast(C.N < 3 ? `No nível ${C.N} você escolhe ${C.N} Habilidade${C.N > 1 ? 's Básicas' : ' Básica'} além da inata. Remova uma na aba Ficha para trocar.` : 'As três Habilidades Básicas de nível já estão escolhidas. Remova uma na aba Ficha para trocar.'); return; }
    S.hbs[k] = h.n; toast(h.n + ' entrou como Habilidade Básica do ' + (k + 1) + 'º nível.'); return;
  }
  if (h.k === 'desp') {
    const t = {n: h.n, p: h.p, pt: h.pt || 0, req: h.req, tempo: h.tempo, d: h.d, etapas: etapasDe(h), feitas: 0}, atalho = {'Entusiasta de Plantas': 'Conexão com a Natureza', 'Conhecimento Celestial': 'Afinidade Cultural'}[h.n];
    S.treinos.push(t);
    if (atalho && trT(S, atalho)) { Object.assign(t, {pt: 1, feitas: t.etapas, semReq: true}); toast(`${h.n} entrou pronto por 1 PT, graças a ${atalho} (p187).`); return; }
    toast(h.n + ' foi para os treinamentos (aba Inventário e registro).'); return;
  }
  if (h.cat === 'Antecedente') { S.antecedente = h.n; toast('Antecedente: ' + h.n); return; }
  S.habs.push({id: h.id, n: h.n, cat: h.cat, k: h.k, p: h.p, nv: h.nv || '', d: h.d, on: true, custo: ppDe(h.d), ua: '', um: ''});
  if (h.n === 'Ambição do Rei') S.haki.rei = true;   // libera o Haki do Rei (p231)
  toast('Adicionada: ' + h.n);
}
// treinamento: uma etapa por dia do tempo do livro
function etapasDe(h) { const m = String(h.tempo || '').match(/(\d+)/); return Math.max(1, Math.min(20, m ? +m[1] : 1)); }
