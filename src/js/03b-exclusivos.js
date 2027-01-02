/* ================= ESTILOS EXCLUSIVOS: REGRAS =================
   Automações dos cinco Estilos do material extra "Estilos de Combate Exclusivos" (livro: 'ec' no data.js).
   As páginas têm o prefixo EC e são as do PDF (a numeração impressa recomeça em cada Estilo).
   Estado na ficha: S.ex = {u: usos gastos, t: efeitos ligados, e: escolhas e contadores, ult: última Técnica paga}. */
const EC_NOME = 'Estilos Exclusivos';
const ehEC = p => String(p ?? '').startsWith('EC');
const pgTx = p => ehEC(p) ? 'Exclusivos p' + String(p).slice(2) : 'p' + p;
const ecChip = p => ehEC(p) ? `<span class="chip ec">${EC_NOME}</span>` : '';
const estEC = n => (EST[n] || {}).livro === 'ec';
const exNv = (s, est) => num((s.classes.find(c => c.est === est) || {}).nivel);
const exE = s => (s.ex || {}).e || {}, exT = s => (s.ex || {}).t || {}, exU = s => (s.ex || {}).u || {};
const exTem = s => s.classes.some(c => estEC(c.est));

/* ---------- Herói ---------- */
const HEROI_TIPOS = [['poder', 'Guerreiro do Poder Oculto'], ['harem', 'Mestre do Harém'], ['arma', 'Deus da Arma']];
const ARMA_SAGRADA = {
  Espada: {dano: '2d8', tipo: 'Cortante', atk: 2, dn: 2, armas: ['Sabre', 'Daito Katana', 'Espada Montante']},
  Lança: {dano: '2d8', tipo: 'Perfurante', atk: 1, dn: 2, cr: 1, armas: ['Lança']},
  Escudo: {dano: '1d8', tipo: 'Contundente', atk: 0, dn: 0, cr: 3, armas: ['Escudo de Ferro']},
  Arco: {dano: '1d12', tipo: 'Perfurante', atk: 3, dn: 1, dist: true, armas: ['Arco/Estilingue']}
};
const exTipos = s => { const L = exNv(s, 'Herói'), e = exE(s); return L ? [e.tipo, L >= 15 && e.lend !== 'dados' ? e.lend : ''].filter(Boolean) : []; };
const COMP_HEROI = {Healer: {cr: 10, pv: .5, dano: '1d4+1', desl: '9 metros', eq: '10 kits de primeiros socorros', v: 'SAB'}, Tanker: {cr: 19, pv: 2, dano: '1d6+3', desl: '6 metros', eq: '1 escudo', v: 'FOR'}, Warrior: {cr: 16, pv: 1, dano: '1d10+5', desl: '15 metros', eq: '1 arma corpo a corpo', v: 'VON'}};
function exDadosHeroicos(s) {
  const L = exNv(s, 'Herói'); if (!L) return 0;
  if (L >= 15 && exE(s).lend === 'dados') return 30;
  return Math.min(10, L) + (L >= 10 && exTipos(s).includes('poder') ? 5 : 0);
}

/* ---------- Usuário Ínsito ---------- */
const PT_CAT = {S: 3, A: 4, B: 6, C: 6};
const ESC_DIAB = ['Objeto Infundido', 'Defesa Infundida', 'Selvageria Infundida'];
const exFruto = s => /Mítica/.test(s.akuma.tipo) ? 'Zoan Mítica' : /Zoan/.test(s.akuma.tipo) ? 'Zoan' : s.akuma.tipo;   // 'Zoan' = Comum ou Ancestral
const exZoan = s => exNv(s, 'Usuário Ínsito') > 0 && exFruto(s) === 'Zoan';
const exDiab = s => { const L = exNv(s, 'Usuário Ínsito'), e = exE(s); return [L >= 2 ? e.diab1 : '', L >= 11 ? e.diab2 : ''].filter(Boolean); };
const exSing = s => {
  const L = exNv(s, 'Usuário Ínsito'), e = exE(s), f = exFruto(s);
  return [L >= 15 ? (f === 'Zoan Mítica' ? e.sing1 : f) : '', L >= 18 ? e.sing2 : ''].filter(Boolean);
};

/* ---------- o que entra nas contas ---------- */
function exHbs(s) {
  const L = [], t = exTipos(s);
  if (t.includes('poder')) L.push('Corpo de Guerreiro');
  if (t.includes('arma')) L.push('Defesa Ofensiva');
  if (exZoan(s)) L.push('Corpo de Guerreiro', 'Prodígio do Combate');
  return L;
}
// dado de vida que muda com a escolha: Poder Oculto d12 e Deus da Arma d10 (EC16–18), Zoan Comum/Ancestral d12 (EC32)
function exDv(est, s, dv) {
  if (est === 'Herói') { const t = exTipos(s); return Math.max(dv, t.includes('poder') ? 12 : 0, t.includes('arma') ? 10 : 0); }
  return est === 'Usuário Ínsito' && exZoan(s) ? 12 : dv;
}
const exCon = s => -2 * ((exE(s).conPerda || []).length);   // Recuperação Heroica (EC20)
function exPVParts(s) {
  const L = [], n = num(exE(s).pd30);
  if (exDiab(s).includes('Defesa Infundida') && n) L.push(pt(`Defesa Infundida × ${n}`, 30 * n, 'EC32'));
  const z = exSing(s).filter(x => x === 'Zoan').length; if (z) L.push(pt('Singularidade Exaltada (Zoan)', 150, 'EC34'));
  return L;
}
const exPPParts = s => exNv(s, 'Usuário Ínsito') ? [pt('Usuário Ínsito (+1 por nível)', exNv(s, 'Usuário Ínsito'), 'EC31')] : [];
function exCRParts(s) {
  const L = [], t = exT(s), e = exE(s), a = exTipos(s).includes('arma') && ARMA_SAGRADA[e.arma];
  if (exNv(s, 'Esgrimista') && t.veloz) L.push(pt('“Eu Sou a Velocidade”', 2, 'EC11'));
  if (a && a.cr && s.togs.armaFav) L.push(pt('Arma Sagrada: ' + e.arma, a.cr, 'EC18'));
  if (exNv(s, 'Herói') >= 7 && t.super && t.superCr) L.push(pt('Super Hero (gastou dado heroico)', 1, 'EC20'));
  if (exNv(s, 'Solfista') >= 5 && num(e.danca)) L.push(pt('Dança Defensiva', num(e.danca), 'EC26'));
  if (exDiab(s).includes('Defesa Infundida') && num(e.pdCr)) L.push(pt('Defesa Infundida', num(e.pdCr), 'EC32'));
  return L;
}
function exDesl(s) {   // prevalece o maior; devolve {v, l, p} ou null
  const O = [], t = exT(s), b = exNv(s, 'Black Leg'), g = exNv(s, 'Esgrimista');
  if (b >= 3) O.push({v: b >= 12 ? 18 : b >= 8 ? 15 : 12, l: 'Speed Walk', p: 'EC5'});
  if (g) O.push({v: g >= 10 ? 15 : 12, l: 'Passo da Liberdade', p: 'EC11'});
  if (exNv(s, 'Solfista') >= 5 && t.danca) O.push({v: 15, l: 'Dança de Lâminas', p: 'EC26'});
  if (exNv(s, 'Herói') >= 7 && t.super) O.push({v: 18, l: 'Super Hero', p: 'EC20'});
  return O.sort((x, y) => y.v - x.v)[0] || null;
}
// dano extra que o Estilo põe em todo ataque comum e no desarmado
function exDanoAtaque(s, desarmado) {
  const L = [], t = exT(s), i = exNv(s, 'Usuário Ínsito'), f = exFruto(s);
  if (desarmado && exNv(s, 'Black Leg') >= 3 && t.diable) L.push(exNv(s, 'Black Leg') >= 15 && t.ifrit ? '1d8 + 5 de Fogo' : '1d4 de Fogo');
  if (i && (f === 'Logia' || f === 'Zoan Mítica')) L.push((i >= 10 ? '1d8' : '1d4') + ' do fruto');
  return L;
}
// quantas jogadas de ataque a ação Atacar dá
function exAtaques(s) {
  let n = s.classes.some(c => estEC(c.est) && c.est !== 'Herói' && num(c.nivel) >= 7) ? 2 : 1;
  const L = exNv(s, 'Herói'), t = exTipos(s), e = exE(s);
  if (t.includes('poder') && L >= 10) n = Math.max(n, 2);
  if (t.includes('arma')) n = Math.max(n, L >= 11 ? 3 : L >= 7 ? 2 : 1, (e.arma === 'Arco' && L >= 10) || (e.sup10 === 'Arco' && L >= 15) ? 4 : 1);
  return n;
}
// Arma Sagrada e Objeto Infundido: linha pronta para a tabela de ataques
function exArmas(s, C) {
  const L = [], e = exE(s), m = a => C.A[a].m, H = exNv(s, 'Herói'), a = exTipos(s).includes('arma') && ARMA_SAGRADA[e.arma];
  if (a) {
    const k = Math.max(m('FOR'), m(C.prim), a.dist ? m('DES') : -9), d = k + a.dn + (exT(s).sint ? C.prof : 0);
    const crit = e.arma === 'Lança' && H >= 10 ? (H >= 15 ? 'crítico 17–20' : 'crítico 18–20') : e.sup15 === 'Lança' && H >= 15 ? 'crítico 18–20' : '';
    L.push({nome: e.arma + ' (Arma Sagrada)', bonus: sg(C.prof + k + a.atk), dano: (e.arma === 'Escudo' && exT(s).super ? '1d12' : a.dano) + ' ' + sg(d), props: [a.tipo, crit, 'ignora resistências', e.arma === 'Escudo' ? 'duas mãos, pesada' : ''].filter(Boolean).join(', '), p: 'EC18'});
  }
  if (exDiab(s).includes('Objeto Infundido')) L.push({nome: 'Objeto Infundido', bonus: sg(C.prof + m('VON')), dano: '2d8 ' + sg(m('VON')), props: exNv(s, 'Usuário Ínsito') >= 8 ? 'sem custo' : '2 PP até o fim do encontro', p: 'EC32'});
  return L;
}

/* ---------- recursos com usos ----------
   nv: nível em que chega · max: usos (Infinity = sem limite) · r: 'curto' ou 'longo' (curto também volta no longo)
   tog: efeito que liga ao usar · at: false = gasta por outro botão · dh: dados heroicos gastos ao usar */
function exRecursos(s, C) {
  const R = [], t = exTipos(s), e = exE(s);
  const lv = {b: exNv(s, 'Black Leg'), g: exNv(s, 'Esgrimista'), h: exNv(s, 'Herói'), f: exNv(s, 'Solfista'), i: exNv(s, 'Usuário Ínsito')};
  const ES = {b: 'Black Leg', g: 'Esgrimista', h: 'Herói', f: 'Solfista', i: 'Usuário Ínsito'};
  const add = (c, nv, k, n, max, r, p, d, o = {}) => { if (lv[c] >= nv && max > 0) R.push({est: ES[c], k, n, max, r, p: 'EC' + p, d, gasto: num(exU(s)[k]), ...o}); };
  add('b', 3, 'diable', 'Diable Jambe', lv.b >= 19 ? Infinity : 3, 'longo', 6, 'Resistência a Fogo e Fogo extra nos chutes e nas Técnicas, por até 1 minuto.', {tog: 'diable'});
  add('b', 15, 'ifrit', 'Ifrit Jambe', lv.b >= 19 ? 3 : 1, 'longo', 7, 'Junto com o Diable Jambe: o Fogo vira 1d8 e soma +5.', {tog: 'ifrit'});
  add('b', 10, 'enfer', 'Enfer de Flammes', lv.b >= 15 ? 3 : 1, 'longo', 7, lv.b >= 15 ? 'Só uma vez por encontro.' : 'Um ataque contra cada criatura que agir na área, por 1 minuto.');
  add('g', 2, 'erro', 'Erro Planejado', lv.g >= 10 ? Infinity : lv.g >= 5 ? 3 : 1, 'longo', 11, 'Errou uma Técnica instantânea com jogada de ataque: devolve os PP dela.', {at: false});
  add('g', 10, 'critMax', 'Crítico com dano máximo', 1, 'curto', 12, 'Com a arma favorita (Esgrima Aperfeiçoada).');
  add('g', 18, 'critAuto', 'Acerto automático vira crítico', 1, 'curto', 12, 'Pode Ser o Céu ou o Inferno, forma alternativa.');
  add('h', 1, 'hd', 'Dados Heroicos (d10)', exDadosHeroicos(s), 'longo', 16, 'Também volta 1 dado ao socorrer um desconhecido ou dividir ฿ 70.000 ou mais.', {at: false});
  add('h', 2, 'protag', 'Protagonismo', 1, 'curto', 19, 'Assuma uma rolagem: só você vê o resultado.');
  if (t.includes('poder')) {
    add('h', 2, 'recobra', 'Recobrar a consciência', 1, 'longo', 19, 'Depois de 2 minutos caído no encontro, volta com um terço dos PV.');
    add('h', 5, 'impulso', 'Impulso Heroico', 1, 'curto', 16, 'Uma ação adicional no fim do turno.');
    add('h', 5, 'discurso', 'Discurso Heroico', 1, 'longo', 16, `Inimigo abaixo da metade dos PV: Salvaguarda de Vontade CD ${C.cd} ou vira aliado por 24 horas.`);
    add('h', 10, 'assin', 'Técnica Assinatura', C.prof, 'longo', 16, 'Metade dos PP e +2 dados de dano. Gaste pelo botão da Técnica.', {at: false});
  }
  if (t.includes('arma')) {
    add('h', 2, 'sint', 'Sintonia com a arma', 1, 'longo', 19, `+${C.prof} de dano com a Arma Sagrada por 1 minuto.`, {tog: 'sint'});
    const A15 = {Espada: 'Até 3 Técnicas de até 5º grau com a arma favorita, sem gastar PP.', Lança: 'Uma Técnica com a arma favorita e 3 dados de dano a mais.', Escudo: 'Uma ação: recupera todos os PV.', Arco: 'Técnicas com a arma favorita pela metade dos PP por 1 minuto.'};
    if (A15[e.arma]) add('h', 15, 'arma15', `${e.arma}: poder do 15º nível`, 1, 'curto', 18, A15[e.arma], {dh: 5, tog: e.arma === 'Arco' ? 'arco' : ''});
  }
  add('h', 6, 'trunfo', 'Trunfo', 1, 'curto', 20, 'Golpe de 1º grau, só dano, sem custo em PP.', {at: false});
  add('h', 7, 'super', 'Super Hero', 1, 'longo', 20, 'Ação bônus, 1 minuto: ataques com d12 e deslocamento de 18 m.', {tog: 'super'});
  add('h', 11, 'plot', 'Plot Armor', 1, 'longo', 20, 'Até 1 minuto sem sofrer dano, com desvantagem nas Salvaguardas; depois, 1 minuto Inconsciente.', {tog: 'plot'});
  add('h', 19, 'versus', 'Versus', 1, 'longo', 20, 'Duelo especial: os dois com 8 PV, CR 10, +1 para acertar e 1 de dano.');
  add('f', 2, 'insp', 'Inspiração (d8)', Math.max(0, lv.f + C.A.PRE.m), 'longo', 24, 'Nível de Solfista + mod. de Presença.', {at: false});
  if (lv.i) {
    const f = exFruto(s), d = exDiab(s), g = exSing(s);
    if (f === 'Paramecia') add('i', 1, 'auxGratis', 'Auxiliar sem PP', 3, 'longo', 32, `Técnicas Auxiliares de até ${Math.max(2, Math.floor(lv.i / 2))} PP. Gaste pelo botão da Técnica.`, {at: false});
    if (d.includes('Defesa Infundida')) add('i', 2, 'pd', 'Pontos de Defesa', lv.i - 5 * num(e.pd30), 'longo', 32, 'PD usados para aumentar o máximo de PV não voltam.', {at: false});
    if (d.includes('Selvageria Infundida')) add('i', 2, 'selv', 'Selvageria: Técnica sem PP', 3, 'longo', 33, 'Combate de até 3º grau, uma por turno. Gaste pelo botão da Técnica.', {at: false});
    add('i', 3, 'princ', 'Técnica Principal', 3, 'longo', 33, 'Metade dos PP e +2 dados, sem resistência nem invulnerabilidade. Gaste pelo botão da Técnica.', {at: false});
    add('i', 5, 'rompante', 'Rompante Diabólico', lv.i >= 15 ? 3 : lv.i >= 10 ? 2 : 1, lv.i >= 15 ? 'longo' : 'curto', 33, 'Uma ação ou ação poderosa adicional (Auxiliar ou Combate até 3º grau), uma vez por rodada.');
    add('i', 14, 'transf', 'Transformação Diabólica', 1, 'longo', 33, '1 minuto: crítico 18–20 e Técnicas de 1º grau sem custo.', {tog: 'transf'});
    if (exT(s).transf) add('i', 14, 'falhas', 'Forçar falha em Salvaguarda', 3, 'longo', 33, 'Só durante a Transformação.');
    if (g.includes('Logia')) add('i', 15, 'danoMax', 'Dano máximo na Técnica', 3, 'longo', 34, 'Singularidade Exaltada (Logia).');
    if (g.includes('Paramecia')) add('i', 15, 'extraPar', 'Ação bônus ou reação adicional', 3, 'longo', 34, 'Uma vez por rodada, sem atacar nem causar dano (Paramecia).');
  }
  R.forEach(x => { x.livre = x.max - x.gasto; });
  return R;
}
const exRec = (k, s = S) => exRecursos(s, C).find(x => x.k === k);

/* ---------- Pontos de Treinamento só da Genialidade Inusitada (EC16 e EC31) ---------- */
const exGenio = s => s.classes.map(c => c.est).filter(n => n === 'Herói' || n === 'Usuário Ínsito');
const exTreinoGi = t => !!t.gi || /^Genialidade Inusitada/.test(t.n || '');
function exPT(s) {
  const L = [], h = exNv(s, 'Herói'), i = exNv(s, 'Usuário Ínsito'), cat = PT_CAT[s.akuma.categoria] || 0;
  if (h) L.push(pt('Esforço Heroico (só Genialidade Inusitada)', 5 + 2 * Math.floor(h / 2), 'EC16'));
  if (i >= 2) L.push(pt('Usuário Ínsito (só Genialidade Inusitada)', 2 * Math.floor(i / 2), 'EC31'));
  if (i && cat) L.push(pt(`Fruto de Categoria ${s.akuma.categoria}` + (exZoan(s) && cat > 3 ? '' : ' (só Genialidade Inusitada)'), cat, 'EC31'));
  const livreUso = i && exZoan(s) && cat > 3 ? cat : 0;   // Zoan Comum/Ancestral de Categoria A, B ou C: em qualquer treinamento
  return {parts: L, so: soma(L) - livreUso, gasto: s.treinos.filter(exTreinoGi).reduce((a, t) => a + num(t.pt), 0)};
}
// preço e dias por grau (LJ p178); Auxiliar: 1 PT + 1 por Auxiliar que já tem (EC16, EC31)
const GI_PT = [0, 1, 1, 2, 2, 2, 3, 3], GI_DIAS = [0, 5, 5, 10, 10, 10, 15, 15];
const giCusto = (s, aux, grau) => aux ? 1 + s.tecnicas.filter(t => t.tipo === 'auxiliar').length : GI_PT[grau];

// Uso Controlado (EC33): Técnicas sem PT no 10º, 12º, 16º e 20º nível
function exUsoControlado(s) {
  const L = exNv(s, 'Usuário Ínsito'); if (L < 10) return 0;
  const T = s.tecnicas.filter(t => !t.uc), falta = [1, 2, 3, 4].filter(g => !T.some(t => t.tipo !== 'auxiliar' && +t.grau === g)).length + Math.max(0, 2 - T.filter(t => t.tipo === 'auxiliar').length);
  return (falta || 3) + (L >= 12 ? 2 : 0) + (L >= 16 ? 1 : 0) + (L >= 20 ? 1 : 0);
}
// Técnicas que a característica dá sem escolha: Repertório do Solfista (EC24) e Geppo do Black Leg (EC5)
function exTecDadas(s) {
  const L = [], f = exNv(s, 'Solfista');
  if (f) (EST.Solfista.repertorio || []).filter(t => t.repertorio <= f).forEach(t => L.push({...t, de: 'Repertório'}));
  const g = exNv(s, 'Black Leg') >= 7 && EST.Rokushiki && EST.Rokushiki.tecnicas.find(t => t.nome === 'Geppo');
  if (g && !s.classes.some(c => c.est === 'Rokushiki')) L.push({...g, de: 'Sky Walk'});
  return L;
}
// dados a mais numa Técnica, para mostrar no cartão
function exDadosTec(s, t) {
  const L = [], e = exE(s), b = exNv(s, 'Black Leg'), g = +t.grau || 1;
  L.push(...trDadosTec(s, t));
  if (t.tipo === 'auxiliar') return L;
  if (b >= 3 && exT(s).diable) L.push(`+${b >= 19 ? g : Math.max(1, Math.floor(g / 2))} dado(s) de Fogo`);
  if (e.insTec === t.id && exNv(s, 'Usuário Ínsito') >= 3) L.push('principal: +2 dados');
  if (e.herTec === t.id && exTipos(s).includes('poder') && exNv(s, 'Herói') >= 10) L.push('assinatura: +2 dados');
  return L;
}
// custo mostrado no botão Usar depois do que está ligado
function exCusto(s, t, pp) {
  const i = exNv(s, 'Usuário Ínsito');
  if (i >= 19 || (i >= 14 && exT(s).transf && t.tipo !== 'auxiliar' && +t.grau === 1)) return 0;
  return pp;
}

/* ---------- pendências próprias ---------- */
function exLembretes(s, C, add) {
  const e = exE(s), sim = x => x ? 1 : 0, o = {passo: 'estilo', aba: 'ficha', sec: 'sec-ex'}, h = exNv(s, 'Herói'), i = exNv(s, 'Usuário Ínsito'), t = exTipos(s);
  if (h) {
    add('exTipo', 'Tipo de Herói', sim(e.tipo), 1, 'EC16', 'Poder Oculto, Mestre do Harém ou Deus da Arma', o);
    if (h >= 15) add('exLend', 'Herói Lendário', sim(e.lend), 1, 'EC20', 'um segundo caminho ou 30 dados heroicos', o);
    if (t.includes('arma')) {
      add('exArma', 'Arma Sagrada', sim(e.arma), 1, 'EC17', 'escolha única e permanente', o);
      if (h >= 10) add('exSup10', 'Superação Heroica (10º nível)', sim(e.sup10), 1, 'EC18', 'poder de 5º nível de outra arma', o);
      if (h >= 15) add('exSup15', 'Superação Heroica (15º nível)', sim(e.sup15), 1, 'EC18', 'poder de 10º nível de outra arma', o);
    }
    if (t.includes('harem')) add('exHarem', 'Companheiros do Herói', new Set(s.comp.filter(x => x.tipo === 'heroi').map(x => x.modelo)).size, h >= 5 ? 3 : h >= 3 ? 2 : 1, 'EC16', 'um tipo no 1º, 3º e 5º nível', {aba: 'companheiros'});
    if (t.includes('poder') && h >= 10) add('exAssin', 'Técnica Assinatura', sim(s.tecnicas.some(x => x.id === e.herTec)), 1, 'EC16', 'uma Técnica de até 4º grau', o);
  }
  if (i) {
    add('exCat', 'Categoria do fruto', sim(PT_CAT[s.akuma.categoria]), 1, 'EC31', 'S, A, B ou C: define os PT extras', o);
    if (i >= 2) add('exDiab', 'Escolha Diabólica', exDiab(s).length, i >= 11 ? 2 : 1, 'EC32', 'Objeto, Defesa ou Selvageria', o);
    if (i >= 3 && s.tecnicas.some(x => x.tipo !== 'auxiliar')) add('exPrinc', 'Técnica Principal', sim(s.tecnicas.some(x => x.id === e.insTec)), 1, 'EC33', 'uma Técnica de Combate de até 4º grau', o);
    if (i >= 15 && exFruto(s) === 'Zoan Mítica') add('exSing1', 'Singularidade Exaltada', sim(e.sing1), 1, 'EC34', 'Zoan Mítica escolhe qualquer uma', o);
    if (i >= 18) add('exSing2', 'Segunda Singularidade', sim(e.sing2), 1, 'EC34', 'outra característica qualquer', o);
    if (i >= 10) add('exUso', 'Técnicas do Uso Controlado', s.tecnicas.filter(x => x.uc).length, exUsoControlado(s), 'EC33', 'sem gastar PT; aprenda na aba Técnicas', {passo: 'tecnicas', aba: 'tecnicas', semTeto: true});
  }
}
function exAvisos(s, C) {
  const P = exPT(s), g = Math.max(0, s.treinos.reduce((a, t) => a + num(t.pt), 0) - P.gasto);
  if (P.so && g > C.ptTotal - P.so) C.avisos.push(`${P.so} dos seus PT só valem para a Genialidade Inusitada (Exclusivos p16 e p31): outros treinamentos usam ${g} de ${C.ptTotal - P.so}.`);
  if (s.antecedente === 'Berço Animalesco' && !/hito/i.test(s.akuma.nome || '')) C.avisos.push('O antecedente Berço Animalesco é para quem comeu a Hito-Hito no Mi (Exclusivos p32).');
}
// o Usuário Ínsito já começa com uma Akuma no Mi; roda antes de cada desenho
function exSinc() {
  if (!S || S._vazia) return;
  if (exNv(S, 'Usuário Ínsito') && !S.akuma.tem) { S.akuma.tem = true; queueSave(); }
}
