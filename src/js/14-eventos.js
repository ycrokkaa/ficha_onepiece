/* ================= EVENTOS ================= */
const main = $('#main');
const setEsc = (p, v) => { setP(ESC, p, v); escSave(); };
function gastaPP(n, l) {
  const c = calc(S); n = num(n); if (!n) return true;
  const disp = c.ppAtual + num(S.pp.temp);
  if (n > disp) { toast(`PP insuficientes para ${l}: precisa de ${n}, você tem ${disp}. Dá para usar Sobrecarga (exaustão) pelas regras do livro.`); return false; }
  const t = Math.min(num(S.pp.temp), n); S.pp.temp = num(S.pp.temp) - t; S.pp.gasto = num(S.pp.gasto) + (n - t);
  toast(`−${n} PP: ${l}. Restam ${disp - n}.`); return true;
}
function aplicaXP() {
  const nx = Math.min(20, nivelDoXP(S.xp)), atual = Math.min(20, nivelTotal(S));
  if (nx === atual) return false;
  const c1 = S.classes[0]; c1.nivel = Math.max(1, num(c1.nivel) + (nx - atual)); // o nível novo vai para o Estilo principal
  return true;
}
main.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'fq') { F.q = t.value; lim = 60; renderCatalog(); return; }
  if (t.id === 'gq') { GF.q = t.value; gLim = 40; keepScroll(render); return; }
  if (t.id === 'aq') { armQ = t.value; keepScroll(render); return; }
  if (t.id === 'eq') { eqQ = t.value; keepScroll(render); return; }
  if (t.id === 'inimQ') { IN.q = t.value; const el = $('.ilist'); if (el) { const q = IN.q.trim().toLowerCase(); let L = IN.escopo === 'todos' ? inimTodos() : [...inimigos(), ...inimGerais()]; if (q) L = L.filter(x => (x.n || '').toLowerCase().includes(q)); el.innerHTML = L.map(cardInim).join('') || '<p class="note">Nenhum inimigo com esse nome.</p>'; } return; }
  if (t.id === 'bestQ') { IN.bq = t.value; keepScroll(render); const x = $('#bestQ'); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } return; }
  if (t.dataset.ini !== undefined) { if (t.tagName !== 'SELECT' && t.dataset.rc === undefined) inimCampo(t, false); return; }
  if (t.dataset.esc !== undefined && t.dataset.rc === undefined && t.tagName !== 'SELECT') { setEsc(t.dataset.esc, t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value); return; }
  const p = t.dataset.p; if (!p) return;
  let v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value;
  if (p === 'xp') { const d = t.value.replace(/\D/g, ''); v = d === '' ? '' : +d; }
  setP(S, p, v); queueSave();
  if (t.dataset.cz !== undefined) { pintaCartaz(); if (p === 'nome') refreshChars(); if (t.tagName === 'SELECT') return; return; }
  if (p === 'xp') { if (aplicaXP()) { keepScroll(render); toast('Nível ' + nivelTotal(S) + ' pelo XP: o nível novo foi para ' + S.classes[0].est + '. ' + pendNivel()); } else upd(); return; }
  if (t.dataset.rn !== undefined) { const d = t.closest('details'); const b = d && d.querySelector('.ht b'); if (b) b.textContent = v || 'Sem nome'; }
  if (t.dataset.r === 'names') { refreshChars(); const pb = document.querySelector('.plate b'); if (pb) pb.textContent = S.nome || 'Sem nome'; upd(); return; }
  if (t.dataset.r !== undefined && (t.tagName === 'SELECT' || t.type === 'checkbox')) { keepScroll(render); return; }
  upd();
});
main.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.p && t.dataset.r !== undefined && t.dataset.r !== 'names' && t.tagName === 'INPUT' && t.type !== 'checkbox') {
    if (/^classes\.\d+\.est$/.test(t.dataset.p) || /^classes/.test(t.dataset.p)) S.classes.forEach(c => { if (!atrsPrimarios(c.est).includes(c.prim)) c.prim = atrsPrimarios(c.est)[0]; });
    keepScroll(render); return;
  }
  if (t.dataset.p && /^classes\.\d+\.est$/.test(t.dataset.p)) { S.classes.forEach(c => { if (!atrsPrimarios(c.est).includes(c.prim)) c.prim = atrsPrimarios(c.est)[0]; }); if (!atrsCD(S.classes[0].est).includes(S.cdAtr)) S.cdAtr = ''; if (!((EST[S.classes[0].est] || {}).hbInata || []).includes(S.hbInata)) S.hbInata = ''; queueSave(); keepScroll(render); return; }
  if (t.dataset.esc !== undefined) { setEsc(t.dataset.esc, t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value); if (t.dataset.rc !== undefined || t.dataset.esc === 'rodada') keepScroll(render); return; }
  if (t.id === 'escPoeInim' && t.value) { poeInimigo(t.value, ($('#escPoeQtd') || {}).value); escSave(); keepScroll(render); return; }
  if (t.dataset.ini !== undefined) { inimCampo(t, true); return; }
  if (t.id === 'fInim' && t.files[0]) { impArquivo(t.files[0]); t.value = ''; return; }
  if (t.id === 'impCamp') { IMP.camp = t.value; return; }
  if (t.dataset.impok !== undefined) { const x = IMP.itens[+t.dataset.impok]; if (x) x.ok = t.checked; const bt = document.querySelector('[data-act=impOk]'); if (bt) bt.textContent = `Importar ${IMP.itens.filter(y => y.ok && !y.erros.length).length} inimigo(s)`; return; }
  if (t.id === 'campSel') { ESC.camp = t.value; escSave(); CAMP_FICHAS = []; campMsg = ''; render(); return; }
  if (t.id === 'fcat') { F.cat = t.value; lim = 60; renderCatalog(); return; }
  if (t.id === 'fonly') { F.only = t.checked; renderCatalog(); return; }
  if (t.id === 'gcap') { GF.cap = t.value; gLim = 40; render(); return; }
  if (t.id === 'fFundoCz' && t.files[0]) { cartazFundo(t.files[0]); t.value = ''; return; }
  if (t.id === 'fImgCz' && t.files[0]) { cartazRetrato(t.files[0]); t.value = ''; return; }
  if (t.id === 'fImg' && t.files[0]) { comprimeImg(t.files[0], 900).then(u => { S.imagem = u; queueSave(); render(); }).catch(er => toast(er.message)); return; }
  if (t.dataset.imgi !== undefined && t.files[0]) { imgComp(t.files[0], +t.dataset.imgi, t.dataset.k); t.value = ''; return; }
  const a = t.dataset.actSel; if (!a || t.value === '') return;
  const i = +t.dataset.i, val = t.value;
  const A = {
    addEf() { const T = getP(S, t.dataset.b)[i]; const ef = DATA.efeitosTecnica[+val]; (T.efeitos = T.efeitos || []).push({nome: ef.nome, cat: ef.cat, p: ef.p, pp: ppEfeito(ef, +T.grau || 1)}); openT = T.id; },
    pegaMP() { const m = [...DATA.akuma.mpExemplos, ...DATA.akuma.mpEspeciais][+val]; const r = (m.nome.match(/\((Passiva|Inação|Ação Bônus|Reação|Ação Poderosa)\)/) || [])[1] || 'Ação Bônus'; S.akuma.mps.push({n: m.nome, req: r, pts: 0, d: m.texto + '\n(p' + m.p + ')'}); toast(m.nome + ' adicionada às Manifestações.'); },
    pegaPoint() { const m = DATA.akuma.pointsModelo[+val]; S.akuma.points.push({n: m.nome, d: ''}); },
    pegaTecEx() { const x = DATA.tecnicasExemplo[+val]; S.akuma.tecnicas.push({id: uid(), fixa: true, n: x.nome, grau: x.grau || 1, pp: x.pp, dano: x.dano, alc: x.alc, dur: x.dur, req: x.req, desc: x.desc, ac: x.ac, tipo: x.aux ? 'auxiliar' : 'combate', p: x.p}); toast(x.nome + ' copiada: troque o texto para o seu fruto com o Narrador.'); },
    talHaki() {},
    trGrau() { const x = S.treinos[i], g = +val; Object.assign(x, {gr: g, pt: GI_PT[g], tempo: GI_DIAS[g] + ' dias', etapas: x.tut ? Math.ceil(GI_DIAS[g] / 2) : GI_DIAS[g]}); x.feitas = Math.min(num(x.feitas), x.etapas - 1); },
    treinoA() { S.comp[i].treinos.push(val); },
    animal() {}
  };
  if (a === 'talHaki') { S.haki.tal = S.haki.tal || {}; if (val) S.haki.tal[t.dataset.n] = val; else delete S.haki.tal[t.dataset.n]; queueSave(); keepScroll(render); return; }
  if (a === 'animal') { const m = DATA.animalVinculado.animais.find(x => x.nome === val); const x = S.comp[i]; if (m && x) Object.assign(x, {modelo: m.nome, FOR: m.FOR, DES: m.DES, CON: m.CON, tamanho: m.tamanho, desl: m.desl, voo: m.voo, nado: m.nado, n: x.n === 'Animal Vinculado' ? m.nome.split('/')[0] : x.n}); queueSave(); keepScroll(render); return; }
  if (!A[a]) return; A[a](); queueSave(); keepScroll(render);
});
main.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.fid) { if (d.open) openT = d.dataset.fid; else if (openT === d.dataset.fid) openT = ''; } }, true);
main.addEventListener('click', async e => {
  if (e.target.closest('[data-stop]') && !e.target.closest('[data-act]')) { if (e.target.closest('summary') && !e.target.closest('input[type=checkbox]')) e.preventDefault(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, i = +b.dataset.i, j = +b.dataset.j;
  if (b.tagName === 'BUTTON') e.preventDefault();
  // ---- início, temas, campanhas ----
  if (a === 'temaUsar') { aplicaTema(b.dataset.id); render(); return; }
  if (a === 'temaModo') { aplicaTema('washi', b.dataset.v); render(); return; }
  if (a === 'hImp') { $('#bIO').click(); return; }
  if (a === 'hNova') { await wzComeca(); return; }
  if (a === 'hGuia') { location.hash = '#guia'; return; }
  if (a === 'hCamp') { location.hash = '#campanhas'; return; }
  if (a === 'hAbrir') { const id = b.dataset.id; if (id !== S.id) { await saveNow(); const f = loadLocal().fichas[id]; if (f) { S = migrate(f); const all = loadLocal(); all.atual = S.id; saveLocal(all); } } refreshChars(); location.hash = '#ficha'; return; }
  if (a === 'hDup') { await saveNow(); const f = (loadLocal().fichas || {})[b.dataset.id] || S; const c = JSON.parse(JSON.stringify(f)); c.id = uid(); c.nome = (f.nome || 'Ficha') + ' (cópia)'; c.campId = ''; c.updated = Date.now(); S = migrate(c); await saveNow(); render(); return; }
  if (a === 'hDel') { armDel(b, 'Confirmar', () => delFicha(b.dataset.id)); return; }
  if (/^esc|^camp/.test(a)) { await campAct(a, b, i); return; }
  if (/^inim|^best/.test(a)) { inimAct(a, b); return; }
  if (a === 'impAbre') { IMP.aberto = !IMP.aberto; keepScroll(render); return; }
  if (a === 'impFecha') { IMP.aberto = false; IMP.itens = []; IMP.msg = ''; keepScroll(render); return; }
  if (a === 'impTexto') { const t = ($('#tInim') || {}).value || ''; if (!t.trim()) { toast('Cole o texto primeiro.'); return; } impPrevia(lerTextoInim(t), 'Texto colado'); return; }
  if (a === 'impOk') { impConfirma(); return; }
  if (a === 'impExporta') { inimExportar(); return; }
  if (/^ex[A-Z]/.test(a)) { exAct(a, b); queueSave(); keepScroll(render); return; }
  if (/^ind[A-Z]/.test(a)) { indAct(a, S.habs[i]); queueSave(); keepScroll(render); return; }
  if (/^tr[A-Z]/.test(a)) { if (trAct(a, S.treinos[i], b) === false) return; queueSave(); keepScroll(render); return; }
  if (a === 'rmTec') { armDel(b, 'Confirmar', () => { const [x] = getP(S, b.dataset.b).splice(i, 1); if (x && x.gi) S.treinos = S.treinos.filter(t => t.gi !== x.id); queueSave(); keepScroll(render); }); return; }
  if (a === 'rmComp') { armDel(b, 'Confirmar', () => { S.comp.splice(i, 1); queueSave(); keepScroll(render); }); return; }
  if (a === 'more') { lim += 60; renderCatalog(); return; }
  if (a === 'cond' || a === 'traco' || a === 'quebrador' || a === 'salvP' || a === 'etapa') e.preventDefault();
  const A = {
    addClass() { const usados = S.classes.map(c => c.est); const e2 = DATA.estilos.find(x => !usados.includes(x.nome)); S.classes.push({est: e2.nome, nivel: 1, prim: e2.primario[0]}); },
    delClass() { S.classes.splice(i, 1); },
    addProf() { S.profissoes.push({n: '', grad: 'Profissional'}); },
    rmImg() { S.imagem = ''; },
    cond() { const n = b.dataset.n; const k = S.conds.indexOf(n); if (k >= 0) S.conds.splice(k, 1); else S.conds.push(n); },
    traco() { const n = b.dataset.n; const L = S.akuma.tracos; const k = L.indexOf(n); if (k >= 0) L.splice(k, 1); else L.push(n); },
    quebrador() { const n = b.dataset.n; const k = S.quebrador.indexOf(n); if (k >= 0) S.quebrador.splice(k, 1); else S.quebrador.push(n); },
    rmHb() { const n = b.dataset.n; if (S.hbInata === n) S.hbInata = ''; S.hbs = S.hbs.map(h => h === n ? '' : h); toast(n + ' removida.'); },
    salvP() { const x = S.salv[b.dataset.a] = S.salv[b.dataset.a] || {}; x.p = !C.salv[b.dataset.a].prof; },
    dano() { const v = num(($('#qPV') || {}).value); if (!v) return; const t = Math.min(num(S.pv.temp), v); S.pv.temp = num(S.pv.temp) - t; S.pv.dano = num(S.pv.dano) + v - t; toast(`−${v} PV${t ? ` (${t} no escudo)` : ''}.` + trDano(v)); },
    cura() { const v = num(($('#qPV') || {}).value); if (!v) return; S.pv.dano = Math.max(0, num(S.pv.dano) - v); toast(`+${v} PV.`); },
    gastaPP() { gastaPP(num(($('#qPP') || {}).value), 'gasto manual'); },
    recPP() { const v = num(($('#qPP') || {}).value); S.pp.gasto = Math.max(0, num(S.pp.gasto) - v); toast(`+${v} PP.`); },
    usarPP() { const n = +b.dataset.n, l = b.dataset.l || 'Técnica', id = b.dataset.t; if (exPagaPV(n, l, id)) return; if (gastaPP(n, l)) exPagou(id, n, l); },
    descCurto() { if (indQt(indDef(S, 'Vício')) >= 2) { toast('Vício: com 2 dias ou mais sem consumir, o descanso curto não dá benefício.'); return; }
      exDescanso(false); const r = indDescanso(S, false); trDescanso(S, false); toast('Descanso curto: gaste dados de vida com os botões “Gastar dN” (cada um rola o dado + mod. CON).' + r.tx); },
    descLongo() { exDescanso(true); trDescanso(S, true); const c = calc(S); S.pv.dano = 0; S.pv.temp = 0;
      S.pp.gasto = num(S.exaustao) > 0 ? Math.max(0, num(S.pp.gasto) - Math.floor(c.ppMax / 2)) : 0; S.pp.temp = 0;
      S.dvGastos = Math.max(0, num(S.dvGastos) - Math.max(1, Math.floor(c.N / 2)));
      const ex = num(S.exaustao) > 0, menos = Math.min(num(S.exaustao), 1 + indDescanso(S, true).ex); if (ex) S.exaustao = num(S.exaustao) - menos;
      S.habs.forEach(h => { if (h.um !== '' && h.um != null) h.ua = h.um; }); S.comp.forEach(x => { x.dano = 0; });
      toast('Descanso longo: PV cheios' + (ex ? ', metade dos PP (estava exausto), exaustão −' + menos : ', PP cheios') + ', metade dos dados de vida de volta.'); },
    gastaDV() { const c = calc(S); if (c.dvLivres <= 0) { toast('Sem dados de vida sobrando.'); return; } const d = +b.dataset.d, r = 1 + Math.floor(Math.random() * d), cura = Math.max(0, r + c.A.CON.m);
      S.dvGastos = num(S.dvGastos) + 1; S.pv.dano = Math.max(0, num(S.pv.dano) - cura); toast(`d${d} rolou ${r} ${sg(c.A.CON.m)} CON = +${cura} PV.`); },
    addArma() { S.armas.push({nome: '', bonus: '', dano: '', props: ''}); }, rmArma() { S.armas.splice(i, 1); },
    atkOff() { S.atk.off.push(b.dataset.n); toast('Ataque escondido. Dá para mostrar de novo logo abaixo.'); }, atkOn() { S.atk.off = S.atk.off.filter(k => k !== b.dataset.n); },
    addInv() { S.inv.push({nome: '', qtd: 1, peso: '', nota: ''}); }, rmInv() { S.inv.splice(i, 1); },
    pegaArma() { const w = DATA.armas[+b.dataset.k]; if (!w) return;
      S.inv.push({nome: w.nome, qtd: 1, peso: pesoNum(w.peso) || '', nota: fmtB(w.preco)}); toast(w.cat === 'Munição' ? w.nome + ' foi para o inventário.' : w.nome + ' foi para o inventário, e o ataque já aparece na aba Ficha.'); },
    pegaEq() { const w = DATA.equipamentos[+b.dataset.k]; if (!w) return; S.inv.push({nome: w.nome, qtd: 1, peso: pesoNum(w.peso) || '', nota: fmtB(w.preco)}); toast(w.nome + ' foi para o inventário.'); },
    ganhaB() { S.belly = num(S.belly) + num(($('#qB') || {}).value); }, gastaB() { const v = num(($('#qB') || {}).value); if (v > num(S.belly)) { toast('Bellys insuficientes.'); return; } S.belly = num(S.belly) - v; },
    etapa() { const x = S.treinos[i], k = +b.dataset.k; x.feitas = num(x.feitas) === k ? k - 1 : k; trFim(x); },
    rmTreino() { S.treinos.splice(i, 1); },
    addHab() { addDoCatalogo(b.dataset.id); }, rmHab() { S.habs.splice(i, 1); },
    custom() { S.habs.push({id: 'custom-' + uid(), custom: true, n: 'Nova habilidade', cat: 'Personalizada', k: 'gen', d: '', on: true, custo: '', ua: '', um: ''}); },
    fChip() { F.cat = F.cat === b.dataset.c ? '' : b.dataset.c; lim = 60; },
    irHabs() { F.cat = b.dataset.c || ''; location.hash = '#habilidades'; },
    irGuia() { GF.q = b.dataset.q || ''; GF.cap = ''; location.hash = '#guia'; },
    gTag() { GF.q = b.dataset.q; gLim = 40; }, gMais() { gLim += 40; },
    novaTec() { const t = novaTec(b.dataset.o, b.dataset.t); (b.dataset.o === 'akuma' ? S.akuma.tecnicas : S.tecnicas).push(t); openT = t.id; },
    pegaTec() { const e2 = EST[b.dataset.e]; const x = e2 && e2.tecnicas.find(y => y.nome === b.dataset.n); if (!x) return; if (S.tecnicas.some(t => t.n === x.nome)) { toast('Você já tem ' + x.nome + '.'); return; }
      S.tecnicas.push(tecDoLivro(x, e2.nome)); toast(x.nome + ' entrou nas suas Técnicas.'); },
    rmEf() { const T = getP(S, b.dataset.b)[i]; T.efeitos.splice(j, 1); openT = T.id; },
    addMP() { S.akuma.mps.push({n: '', req: 'Ação Bônus', pts: 0, d: '', aberta: true}); }, rmMP() { S.akuma.mps.splice(i, 1); },
    addPoint() { S.akuma.points.push({n: 'Point', d: ''}); }, rmPoint() { S.akuma.points.splice(i, 1); },
    addComp() { const t = b.dataset.t, x = compBlank(t); if (t === 'criatura') { const c = DATA.criaturas[j]; Object.assign(x, {n: c.nome, modelo: c.nome, pvMax: c.pv, cr: c.cr}); } if (t === 'heroi') Object.assign(x, {n: b.dataset.k, modelo: b.dataset.k}); S.comp.push(x); },
    rmTreinoA() { S.comp[i].treinos.splice(j, 1); },
    invocar() { const x = S.comp[i]; if (!x) return; if (!gastaPP(num(x.custo), (x.n || 'companheiro') + (b.dataset.aut ? ' com Autonomia' : ''))) return; x.ativa = true; x.autonoma = !!b.dataset.aut; if (!num(x.custo)) toast((x.n || 'Companheiro') + ' invocado' + (x.autonoma ? ' com Autonomia.' : '.')); },
    dispensar() { const x = S.comp[i]; if (x) { x.ativa = false; x.autonoma = false; toast((x.n || 'Companheiro') + ' dispensado.'); } },
    copiaImg() { const x = S.comp[i]; if (x && x[b.dataset.k]) copiaImg(x[b.dataset.k]); },
    rmImgC() { const x = S.comp[i]; if (x) x[b.dataset.k] = ''; },
    czBaixar() { cartazBaixar(); }, czSemFundo() { delete S.cartaz.fundo; }, czCopiar() { cartazCopiar(); },
    hbLer() { lerHomebrew(null); }, hbImp() { hbImportar(); }, hbLimpa() { HBI = {itens: [], msg: ''}; }
  };
  if (!A[a]) return; A[a](); queueSave();
  if (a === 'fChip') { keepScroll(render); return; }
  keepScroll(render);
});
async function campAct(a, b, i) {
  if (a === 'escProx') { ESC.rodada = num(ESC.rodada) + 1; }
  else if (a === 'escReset') { ESC.rodada = 1; ESC.lista = ESC.lista.filter(x => x.pj).map(x => ({...x, o: ''})); }
  else if (a === 'escAdd') ESC.lista.push({n: 'Inimigo', v: 0, o: '', pv: ''});
  else if (a === 'escDel') { ESC.lista.splice(i, 1); ESC.ficha = -1; }
  else if (a === 'escAddPj') { const n = b.dataset.n; if (!ESC.lista.find(x => x.n === n)) ESC.lista.push({n, v: +b.dataset.v || 0, o: '', pj: true, cr: b.dataset.cr}); }
  else if (a === 'escGrupo') { if (+b.dataset.d > 0) ESC.grupo.push(1); else if (ESC.grupo.length > 1) ESC.grupo.pop(); }
  else if (a === 'escInimAdd') ESC.inim.push({nd: '1', n: 1});
  else if (a === 'escAba') ESC.aba = b.dataset.v;
  else if (a === 'escFicha') ESC.ficha = ESC.ficha === i ? -1 : i;
  else if (a === 'escCalcIni') calcDoCombate();
  else if (a === 'escInimDel') ESC.inim.splice(i, 1);
  else if (a === 'campNova') {
    const nome = ($('#campNome').value || '').trim() || 'Minha campanha';
    const {data, error} = await SB.from('campanhas').insert({nome}).select('id,nome').single();
    if (error) { campMsg = faltaTabela(String(error.message || error.code)) ? 'O banco não tem a tabela de campanhas: rode o arquivo supabase.sql no SQL Editor do Supabase.' : 'Não consegui criar: ' + error.message; render(); return; }
    (CAMPS = CAMPS || []).push(data); ESC.camp = data.id; CAMP_FICHAS = []; campMsg = 'Campanha criada. Copie o link e mande para os jogadores.';
  }
  else if (a === 'campCopy') { const l = $('#campLink').textContent; try { await navigator.clipboard.writeText(l); toast('Link copiado.'); } catch (err) { const r = document.createRange(); r.selectNodeContents($('#campLink')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('Link selecionado: copie com Ctrl+C.'); } return; }
  else if (a === 'campRef') { loadCampFichas(); return; }
  else if (a === 'campPoeMinha') { const v = ($('#campPoeMinha') || {}).value; if (v) await campPoeMinha(v); return; }
  else if (a === 'campTirar') { armDel(b, 'Toque de novo para tirar', () => campTirar(b.dataset.dono, b.dataset.id, b.dataset.n)); return; }
  else if (a === 'campSair') { const id = b.dataset.id; const all = loadLocal(); const f = all.fichas && all.fichas[id]; if (!f) return; f.campId = ''; f.updated = Date.now(); if (S.id === id) S = migrate(f); saveLocal(all); if (RB) await RB.save(f).catch(() => {}); }
  escSave(); keepScroll(render);
}
// imagens dos companheiros: enviar, colar (Ctrl+V), copiar, remover
function imgComp(file, i, k) {
  const x = S.comp[i]; if (!x) return;
  comprimeImg(file, k === 'token' ? 280 : 520, k === 'token').then(u => { x[k] = u; queueSave(); keepScroll(render); toast((k === 'token' ? 'Token' : 'Aparência') + ' salvo.'); }).catch(er => toast(er.message));
}
document.addEventListener('paste', e => {
  if (route() === 'cartaz' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'range')) {
    const it = [...((e.clipboardData || {}).items || [])].find(x => x.type.startsWith('image/'));
    if (it) { e.preventDefault(); cartazRetrato(it.getAsFile()); return; }
  }
  const z = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-pastei]'); if (!z) return;
  const it = [...((e.clipboardData || {}).items || [])].find(x => x.type.startsWith('image/'));
  if (!it) { toast('A área de transferência não tem imagem.'); return; }
  e.preventDefault(); imgComp(it.getAsFile(), +z.dataset.pastei, z.dataset.k);
});
main.addEventListener('click', e => { const z = e.target.closest('[data-pastei]'); if (z && !e.target.closest('button,label,input')) z.focus(); });
addEventListener('hashchange', () => { render(); scrollTo(0, 0); if (route() === 'criar') { const t = $('#wzT'); if (t) t.focus({preventScroll: true}); } pendFoca(); });
$('#charSel').addEventListener('change', async e => { const f = (loadLocal().fichas || {})[e.target.value]; if (f) { await saveNow(); S = migrate(f); const all = loadLocal(); all.atual = S.id; saveLocal(all); render(); refreshChars(); } });
$('#bNew').addEventListener('click', wzComeca);
$('#bDup').addEventListener('click', async () => { if (S._vazia) return; await saveNow(); const c = JSON.parse(JSON.stringify(S)); c.id = uid(); c.nome = (S.nome || 'Ficha') + ' (cópia)'; c.campId = ''; c.obrCodigo = ''; c.updated = Date.now(); S = migrate(c); queueSave(); render(); refreshChars(); });
const dlg = $('#dlgIO');
$('#bIO').addEventListener('click', () => { $('#ioMsg').textContent = ''; $('#tImp').value = ''; dlg.showModal(); });
$('#bClose').addEventListener('click', () => dlg.close());
$('#bCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); $('#ioMsg').textContent = 'Ficha copiada.'; } catch (e) { $('#tImp').value = JSON.stringify(S); $('#tImp').select(); $('#ioMsg').textContent = 'Não deu para copiar direto: o texto está na caixa, selecionado.'; } });
function importText(t) {
  try {
    const f = JSON.parse(t); if (!f || !f.atr || !f.classes) throw f && (f.atributos || f.resp) ? 1 : 0;
    f.id = uid(); f.updated = Date.now(); f.campId = ''; S = migrate(f); saveNow(); render(); dlg.close(); toast('Ficha importada.');
  } catch (e) { $('#ioMsg').textContent = e === 1 ? 'Essa ficha é de outro sistema (outro site): ela não serve aqui.' : 'Esse texto não parece uma ficha deste site.'; }
}
$('#bImp').addEventListener('click', () => importText($('#tImp').value));
$('#fImp').addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => importText(r.result); r.readAsText(f); e.target.value = ''; });
$('#bDown').addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], {type: 'application/json'})); a.download = (S.nome || 'ficha').replace(/[^\wÀ-ÿ -]/g, '') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); $('#ioMsg').textContent = 'Arquivo baixado.'; });
$('#bDel').addEventListener('click', e => S._vazia ? null : armDel(e.currentTarget, 'Toque de novo para excluir “' + (S.nome || 'ficha') + '”', () => { dlg.close(); delFicha(S.id); }));
$('#bDelTop').addEventListener('click', e => S._vazia ? null : armDel(e.currentTarget, 'Confirmar exclusão', () => delFicha(S.id)));
document.addEventListener('click', e => {
  const id = e.target.id;
  if (id === 'bIn' || id === 'bIn2') loginGoogle();
  else if (id === 'bOut') logout();
  else if (id === 'bSem') { try { localStorage.setItem('op-semconta', '1'); } catch (er) {} $('#dlgLogin').close(); }
});
