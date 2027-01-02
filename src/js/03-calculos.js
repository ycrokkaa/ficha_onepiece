/* ================= CÁLCULOS =================
   Cada número guarda as partes que o formam ({l: rótulo, v: valor, p: página}) para a ficha mostrar de onde veio. */
const pt = (l, v, p) => ({l, v, p});
const soma = ps => ps.reduce((a, x) => a + (typeof x.v === 'number' ? x.v : 0), 0);
const temHB = (s, n) => hbsDe(s).includes(n);
// so = só as escolhidas pelo jogador, sem as que um Estilo Exclusivo dá de graça
function hbsDe(s, so) {
  const l = so ? [] : exHbs(s).filter((h, i, L) => L.indexOf(h) === i);
  if (s.hbInata && !l.includes(s.hbInata)) l.push(s.hbInata);
  for (const h of s.hbs || []) if (h && !l.includes(h)) l.push(h);
  return l;
}
const nivelTotal = s => s.classes.reduce((a, c) => a + Math.max(1, num(c.nivel)), 0);
const especieTxt = s => (ESPC[s.especie] || {}).texto || '';
function pvBaseEspecie(s) {
  const e = ESPC[s.especie];
  if (!e) return {v: 0, l: 'espécie'};
  if (e.pvBase != null) return {v: e.pvBase, l: e.nome, p: e.p};
  // Mestiços: média das duas espécies, arredondada para baixo (p27)
  const os = [ESPC[s.especie2], ESPC[s.especie2b]].filter(x => x && x.pvBase != null);
  if (os.length < 2) return {v: os.length ? os[0].pvBase : 0, l: 'Mestiço: escolha as duas espécies', p: e.p};
  return {v: Math.floor((os[0].pvBase + os[1].pvBase) / 2), l: `Mestiço (${s.especie2} + ${s.especie2b}, média)`, p: e.p};
}
function deslEspecie(s) {
  const e = ESPC[s.especie];
  if (!e) return {d: 9, n: 0};
  const v = varDe(s) || {};   // variante da espécie: prevalece o maior deslocamento
  if (e.desl != null) return {d: Math.max(e.desl, v.desl || 0), n: Math.max(e.nado || 0, v.nado || 0)};
  const os = [ESPC[s.especie2], ESPC[s.especie2b]].filter(Boolean);   // p27: maior entre as duas
  return {d: Math.max(0, ...os.map(x => x.desl || 0)), n: Math.max(0, ...os.map(x => x.nado || 0))};
}

function calc(s) {
  const C = {avisos: [], lembretes: []};
  const N = nivelTotal(s);
  C.N = N;
  C.epico = s.classes.length && N >= 20 ? epicoDoXP(s.xp) : 0;
  C.prof = profDe(N);
  C.estagio = estagioDe(N);
  const c1 = s.classes[0];
  C.est1 = c1.est;
  C.prim = c1.prim;
  // ---------- atributos ----------
  C.A = {};
  for (const a of ATR) {
    const x = s.atr[a] || {};
    const v = num(x.base) + num(x.bonus) + (a === 'CON' ? exCon(s) : 0) + indAtr(s, a) + trAtr(s, a);
    C.A[a] = {v, m: mod(v)};
    if (v > 30) C.avisos.push(`${ATRN[a]} ${v} passa de 30, o máximo das Bênçãos Épicas (p116).`);
    else if (v > 20 && N < 12 && !C.epico) C.avisos.push(`${ATRN[a]} ${v} passa de 20: o AVA só leva acima de 20 a partir do 12º nível (p41 e seguintes).`);
  }
  const M = a => C.A[a].m;
  // ---------- proficiência e exaustão ----------
  const ex = indLig(s, 'Zona') ? 0 : Math.max(0, Math.min(6, num(s.exaustao)));   // Zona ignora a exaustão (p165)
  C.exD20 = EXAUSTAO[ex][0] || 0;
  C.exDesl = EXAUSTAO[ex][1] || 0;
  C.desmaio = ex >= 6;
  // ---------- salvaguardas: proficiência do Estilo do 1º nível (p34) ----------
  const salvEst = (EST[c1.est] || {}).salvaguardas || [];
  C.salv = {};
  for (const a of ATR) {
    const x = s.salv[a] || {};
    const mente = ['SAB', 'VON', 'PRE'].includes(a) && exNv(s, 'Solfista') >= 14;   // Mente Imprevisível (EC27)
    const resil = trEsc(s, 'Resiliência') === a;
    const prof = resil || (x.p === undefined || x.p === null ? salvEst.includes(a) || mente : !!x.p);
    const parts = [pt('mod. ' + a, M(a), 11)];
    if (prof) parts.push(pt('proficiência' + (salvEst.includes(a) ? ' (' + c1.est + ')' : mente ? ' (Mente Imprevisível)' : resil ? ' (Resiliência)' : ''), C.prof, mente && !salvEst.includes(a) ? 'EC27' : 11));
    if (((varDe(s) || {}).salv || {})[a]) parts.push(pt(s.varEsp, varDe(s).salv[a], 22));
    if (num(x.o)) parts.push(pt('outros', num(x.o)));
    if (C.exD20) parts.push(pt('exaustão', C.exD20, 37));
    parts.push(...indD20(s, 'salv'), ...trSalv(s, a));
    C.salv[a] = {fl: [indSalv(s, a), ...trSalvFl(s, C, a, prof)].filter(Boolean).join(' · '), t: soma(parts), parts, prof, auto: salvEst.includes(a) || mente, resil};
  }
  // ---------- perícias (p260) ----------
  C.per = {};
  for (const [n, a] of PERICIAS) {
    const x = s.per[n] || {};
    const atr = x.a || a;
    const parts = [pt('mod. ' + atr, M(atr), 260)];
    const som = x.p && !x.e && exNv(s, 'Solfista') >= 11 && ['Atuação', 'Acrobacia', 'Furtividade'].includes(n);   // Mestre do Som (EC27)
    if (som) parts.push(pt('proficiência dobrada (Mestre do Som)', C.prof * 2, 'EC27'));
    else if (x.p || x.e) parts.push(pt(x.e ? 'proficiência dobrada' : 'proficiência', x.e ? C.prof * 2 : C.prof, x.e ? 22 : 260));
    if (((varDe(s) || {}).per || {})[n]) parts.push(pt(s.varEsp, varDe(s).per[n], (ESPC[s.especie] || {}).p));
    if (num(x.o)) parts.push(pt('outros', num(x.o)));
    if (C.exD20) parts.push(pt('exaustão', C.exD20, 37));
    if (x.p && !x.e && !som && (indHab(s, 'Estudioso') || {}).esc === n) parts.push(pt('Estudioso (proficiência em dobro)', C.prof, 164));
    if (n === 'Intimidação' && indHab(s, 'Aparência Inofensiva')) parts.push(pt('Aparência Inofensiva', -5, 164));
    parts.push(...indD20(s, 'teste'), ...trPer(s, C, n, atr, !!(x.p || x.e)));
    const t = soma(parts);
    C.per[n] = {fl: [indPer(s, n, atr, !!(x.p || x.e)), ...trPerFl(s, n, atr)].filter(Boolean).join(' · '), t, parts, atr, pas: 10 + t};
  }
  // Treinado em Haki dá proficiência na perícia Haki (p232) — calculado depois do Haki
  // ---------- teste de profissão (p131/p132): atributo + proficiência ----------
  C.oficio = M(s.oficio.atr || 'SAB') + C.prof + num(s.oficio.o) + C.exD20 + soma(indD20(s, 'teste')) + soma(trPlano(s));
  // ---------- Pontos de Vida ----------
  const pvp = [];
  const dv1 = Math.max(dvDe(c1.est, s), 0);
  const pe = pvBaseEspecie(s);
  const vitalidade = temHB(s, 'Quebrador de Regras') && (s.quebrador || []).includes('Vitalidade Exuberante');
  const passo = d => vitalidade ? (d >= 12 ? 12 : d + 2) : d;            // p40: d8→d10→d12
  pvp.push(pt(`dado de vida máximo (d${passo(dv1)}, ${c1.est})`, passo(dv1), 10));
  pvp.push(pt('PV base da espécie (' + pe.l + ')', pe.v, pe.p || 15));
  const pvCon = Math.max(1, M('CON') + passo(dv1) + pe.v) - passo(dv1) - pe.v;  // mínimo de 1 no total inicial (p10)
  pvp.push(pt('mod. CON no 1º nível', pvCon, 10));
  // níveis seguintes: um dado por nível, de cada Estilo
  const niveisSeg = [];
  s.classes.forEach((c, i) => { for (let k = i === 0 ? 2 : 1; k <= num(c.nivel); k++) niveisSeg.push({est: c.est, d: passo(dvDe(c.est, s))}); });
  let semRol = 0, somaDados = 0;
  niveisSeg.forEach((x, i) => {
    const r = s.pvRol[i];
    if (s.pvModo === 'media') somaDados += Math.floor(x.d / 2) + 1;
    else if (r === '' || r == null || isNaN(+r)) { semRol++; somaDados += Math.floor(x.d / 2) + 1; }
    else {
      const v = Math.max(1, Math.min(x.d, +r));
      if (+r > x.d) C.avisos.push(`A rolagem ${+r} do ${i + 2}º nível passa do d${x.d}.`);
      somaDados += v;
    }
  });
  C.niveisSeg = niveisSeg;
  if (niveisSeg.length) {
    pvp.push(pt(s.pvModo === 'media' ? `média dos dados nos níveis 2–${N} (regra de mesa)` : `dados rolados nos níveis 2–${N}` + (semRol ? ` (${semRol} sem rolagem: usando a média)` : ''), somaDados, 37));
    pvp.push(pt(`mod. CON × ${niveisSeg.length} níveis`, M('CON') * niveisSeg.length, 37));
  }
  C.semRol = semRol;   // vira pendência em lembretes()
  if (vitalidade && dv1 >= 12) pvp.push(pt('Vitalidade Exuberante (d12: +1/nível)', N, 40));
  if (temHB(s, 'Robusto')) pvp.push(pt('Robusto (3 × nível)', 3 * N, 40));
  if (C.epico) { const vig = DATA.epicos.linhas.filter(r => r.nivel <= C.epico && r.nivel % 2 === 1).length; if (vig) pvp.push(pt(`Vigor Lendário × ${vig}`, 20 * vig, 116)); }
  const tracoRob = (s.akuma.tracos || []).includes('Criatura Robusta');
  if (s.akuma.tem && tracoRob) pvp.push(pt('Criatura Robusta (Traço Ancestral)', 20, 219));
  pvp.push(...exPVParts(s), ...trPV(s, C));
  for (const h of s.habs) if (h.on !== false && num(h.pv)) pvp.push(pt(h.n, num(h.pv), h.p));
  if (num(s.outros.pv)) pvp.push(pt('outros', num(s.outros.pv)));
  C.pvParts = pvp;
  C.pvMax = Math.max(1, soma(pvp));
  // Heavy Point (Físico Animalesco, p221): PV fixos pela tabela quando ativo
  C.heavy = s.akuma.tem && (s.akuma.points || []).some(p => /heavy/i.test(p.n || p)) ? DATA.akuma.heavyPoint.pv[Math.min(20, N) - 1] + (trT(s, 'Resistência dos Gigantes') ? 3 * N : 0) : 0;   // +3 por nível (p187)
  C.pvAtual = Math.max(0, C.pvMax - num(s.pv.dano));
  C.pvNegMax = C.pvMax;
  // ---------- Pontos de Poder (p36; épicos p116) ----------
  const ppp = [];
  if (C.epico) ppp.push(pt(`Nível Épico ${C.epico}`, DATA.epicos.linhas.find(r => r.nivel === C.epico).pp, 116));
  else ppp.push(pt(`4 × nível (${N})`, 4 * N, 36));
  ppp.push(...exPPParts(s), ...indPP(s));
  for (const h of s.habs) if (h.on !== false && num(h.ppb)) ppp.push(pt(h.n, num(h.ppb), h.p));
  if (num(s.outros.pp)) ppp.push(pt('outros', num(s.outros.pp)));
  C.ppParts = ppp;
  C.ppMax = Math.max(0, soma(ppp));
  C.ppAtual = Math.max(0, C.ppMax - num(s.pp.gasto));
  // ---------- Classe de Resistência ----------
  const crp = [pt('base', 10, 12)];
  const armadura = !!s.togs.armadura;
  const cg = temHB(s, 'Corpo de Guerreiro'), dofs = temHB(s, 'Defesa Ofensiva');
  // Armadura de Músculos (p162): a Força pode entrar no lugar do atributo que a CR usaria
  const musc = a => a !== 'FOR' && indHab(s, 'Armadura de Músculos') && M('FOR') > M(a);
  if (cg && !armadura) {
    crp.push(musc(C.prim) ? pt(`mod. FOR no lugar de ${C.prim} (mín. +1), Armadura de Músculos e Corpo de Guerreiro`, Math.max(1, M('FOR')), 162) : pt(`mod. ${C.prim} (Atributo Primário, mín. +1) — Corpo de Guerreiro`, Math.max(1, M(C.prim)), 38));
    const lim = N === 1 ? 1 : Math.floor(N / 2);
    const con = Math.min(M('CON'), lim);
    crp.push(pt(`mod. CON (limite ${lim}) — Corpo de Guerreiro`, con, 38));
  } else if (dofs) {
    crp.push(musc(C.prim) ? pt(`mod. FOR no lugar de ${C.prim}, Armadura de Músculos`, M('FOR'), 162) : pt(`mod. ${C.prim} no lugar de DES — Defesa Ofensiva`, M(C.prim), 38));
    if (s.togs.armaFav) crp.push(pt('Em Guarda (½ proficiência, empunhando a Arma Favorita)', Math.floor(C.prof / 2), 38));
  } else crp.push(musc('DES') ? pt('mod. FOR no lugar de DES, Armadura de Músculos', M('FOR'), 162) : pt('mod. DES', M('DES'), 12));
  // Tanker (EC17): a até 3 m dele a CR se torna 10 + proficiência + VON
  if (exTipos(s).includes('harem') && exT(s).tanker && s.comp.some(x => x.tipo === 'heroi' && x.modelo === 'Tanker')) crp.splice(1, crp.length, pt('proficiência (perto do Tanker)', C.prof, 'EC17'), pt('mod. VON (perto do Tanker)', M('VON'), 'EC17'));
  crp.push(...exCRParts(s), ...trCR(s, C));
  for (const h of s.habs) if (h.on !== false && num(h.cr)) crp.push(pt(h.n, num(h.cr), h.p));
  if (num(s.outros.cr)) crp.push(pt('outros (escudo, armadura, efeitos)', num(s.outros.cr)));
  C.crParts = crp;
  C.cr = soma(crp);
  if (cg && dofs) C.avisos.push('Corpo de Guerreiro e Defesa Ofensiva são HB defensivas: o livro não deixa somar as duas (p38). A ficha usa Corpo de Guerreiro.');
  // ---------- CD das Técnicas e ataque ----------
  const cdOpc = atrsCD(c1.est);
  C.cdAtr = cdOpc.includes(s.cdAtr) ? s.cdAtr : cdOpc[0];
  const cdp = [pt('base', 8, 36), pt('proficiência', C.prof, 36), pt('mod. ' + C.cdAtr, M(C.cdAtr), (EST[c1.est] || {}).p)];
  if (temHB(s, 'Dificuldade Inefável')) cdp.push(pt('Dificuldade Inefável', Math.max(Math.floor(C.prof / 2), N >= 9 ? 3 : N >= 6 ? 2 : 0), 38));
  if (num(s.outros.cd)) cdp.push(pt('outros', num(s.outros.cd)));
  C.cdParts = cdp;
  C.cd = soma(cdp);
  C.indAtk = indD20(s, 'atk'); const ia = soma(C.indAtk);
  C.atkTec = C.prof + M(C.cdAtr) + num(s.outros.atk) + ia + C.exD20;
  // Akuma no Mi (p192): 8 + proficiência + atributo apropriado
  const akA = s.akuma.cdAtr || C.cdAtr;
  C.akAtr = akA;
  C.cdAk = 8 + C.prof + M(akA) + num(s.outros.cdAk) + (temHB(s, 'Dificuldade Inefável') ? Math.max(Math.floor(C.prof / 2), N >= 9 ? 3 : N >= 6 ? 2 : 0) : 0);
  C.atkAk = C.prof + M(akA) + ia + C.exD20;
  // Haki do Rei (p233)
  C.cdHaki = 8 + C.prof + M('VON');
  // ---------- iniciativa (teste de Destreza, p289) e deslocamento ----------
  C.iniTr = [...trMeia(s, C), ...trPlano(s)];
  C.ini = M('DES') + num(s.outros.ini) + C.exD20 + soma(indD20(s, 'teste')) + soma(C.iniTr);
  C.iniFl = indIni(s);
  const de = deslEspecie(s), dx = exDesl(s);
  C.deslFonte = dx && dx.v > de.d ? dx : null;
  if (C.deslFonte) de.d = dx.v;
  C.deslNt = trDesl(s, de);
  if (exNv(s, 'Black Leg') >= 5) de.n = Math.max(de.n || 0, de.d);   // Blue Walk (EC5)
  C.desl = Math.max(0, de.d + num(s.outros.desl) - C.exDesl);
  C.nado = Math.max(0, (de.n || 0) + num(s.outros.nado) - (de.n ? C.exDesl : 0));
  const kai = trKairo(s);   // enfraquecido por kairoseki, com o treinamento (p180 e p182)
  if (kai) { C.desl = Math.max(0, de.d + (kai === 1 ? Math.min(0, num(s.outros.desl)) : num(s.outros.desl)) - C.exDesl - (kai === 1 ? 3 : 1.5)); C.nado = 0; C.deslNt.push(kai === 1 ? 'kairoseki: −3 m' : 'kairoseki: −1,5 m'); }
  // ---------- carga (p265): 10 × FOR, dobra por categoria acima de Médio, metade se Miúdo ----------
  const ti = TAMANHOS.indexOf(s.tamanho || 'Médio');
  const multT = ti <= 0 ? 0.5 : ti <= 2 ? 1 : Math.pow(2, ti - 2);
  C.cargaMax = Math.floor(10 * C.A.FOR.v * multT) + num(s.outros.carga);
  C.carga = s.inv.reduce((a, i) => a + num(i.qtd) * pesoNum(i.peso), 0);
  if (C.carga > C.cargaMax) C.avisos.push(`Carga ${C.carga.toFixed(1)} kg acima da capacidade de ${C.cargaMax} kg: deslocamento cai para 1,5 m ao arrastar (p265).`);
  // ---------- Pontos de Treinamento (p176) ----------
  const ptp = [pt('3 PT a cada nível par até o 10º', Math.min(15, 3 * Math.floor(Math.min(N, 10) / 2)), 176)];
  if (/Traços Culturais/.test(especieTxt(s)) && M('SAB') > 0) ptp.push(pt('Traços Culturais da espécie (mod. SAB)', M('SAB'), (ESPC[s.especie] || {}).p));
  if (indHab(s, 'Disciplinado')) ptp.push(pt('Disciplinado (1 por nível par)', Math.floor(N / 2), 162));
  if (num(s.outros.pt)) ptp.push(pt('recompensas do Narrador / outros', num(s.outros.pt), 176));
  ptp.push(...exPT(s).parts);
  C.ptParts = ptp;
  C.ptTotal = soma(ptp);
  C.ptGasto = s.treinos.reduce((a, t) => a + num(t.pt), 0);
  if (C.ptGasto > C.ptTotal) C.avisos.push(`Treinamentos somam ${C.ptGasto} PT, mas você tem ${C.ptTotal} (p176).`);
  // ---------- Haki (p231–232) ----------
  const h = s.haki;
  const pap = [];
  C.hakiDesperto = N >= 8 || !!h.prematuro;
  if (N >= 8) {
    pap.push(pt('5 PA no 8º nível', 5, 231));
    if (N > 8) pap.push(pt(`12 PA por nível após o 8º (${N - 8})`, 12 * (N - 8), 231));
  } else if (h.prematuro) pap.push(pt('Despertar Prematuro: 2 + 2 por nível', 2 + 2 * Math.max(0, N - num(h.premNivel || N)), 231));
  if ((N >= 8 || h.prematuro) && h.aptidao) pap.push(pt('Aptidão para Haki (' + h.aptidao + ')', 2, 232));
  if ((N >= 8 || h.prematuro) && indHab(s, 'Haki da Observação Inato')) pap.push(pt('Haki da Observação Inato', 5, 165));
  if (C.hakiDesperto && trPA(s, N)) pap.push(pt('Iniciada em Haki', trPA(s, N), 188));
  if (num(h.extra)) pap.push(pt('recompensas do Narrador / outros', num(h.extra), 234));
  C.paParts = pap;
  C.paTotal = soma(pap);
  const talPA = DATA.hakiTalentos.reduce((a, t) => {
    const f = (h.tal || {})[t.nome];
    return a + (f ? (t.pa || 0) * ({possui: 1, dominado: 2, avancado: 3}[f] || 0) : 0);
  }, 0);
  C.paGasto = talPA;
  C.paLivre = C.paTotal - talPA - num(h.usado);
  C.hakiEstagio = talPA >= 71 ? 'Perito' : talPA >= 21 ? 'Treinado' : talPA >= 1 ? 'Inexperiente' : 'Latente';
  if (C.paLivre < 0) C.avisos.push(`Talentos de Haki usam ${talPA} PA, mas você tem ${C.paTotal - num(h.usado)} (p231).`);
  if (C.paLivre > 20) C.avisos.push(`${C.paLivre} PA ociosos: o máximo guardado é 20, o excedente se perde (p231).`);
  if ((C.hakiEstagio === 'Treinado' || C.hakiEstagio === 'Perito') && !(s.per.Haki || {}).p) {
    const x = C.per.Haki, d = x.t;
    x.parts = [...x.parts.filter(p => !/^Versatilidade Humana/.test(p.l)), pt('proficiência (Haki Treinado)', C.prof, 232)];
    x.t = soma(x.parts); x.pas += x.t - d;
  }
  // ---------- dados de vida ----------
  const dvs = {};
  s.classes.forEach(c => { const d = passo(dvDe(c.est, s)); dvs[d] = (dvs[d] || 0) + num(c.nivel); });
  C.dvs = dvs;
  C.dvTot = N;
  C.dvLivres = Math.max(0, N - num(s.dvGastos));
  // ---------- avisos de regra (não bloqueiam) ----------
  const pre = DATA.multiestiloPre || {};
  s.classes.slice(1).forEach(c => {
    const req = pre[c.est];
    if (req && !requisitoAtr(req, C)) C.avisos.push(`Multiestilo em ${c.est} pede ${req} (p113).`);
  });
  calcAtaques(s, C);   // depois do Haki, que também entra nos ataques
  exAvisos(s, C); indAvisos(s, C); trAvisos(s, C);
  if (s.classes.length > 1 && new Set(s.classes.map(c => c.est)).size < s.classes.length) C.avisos.push('O mesmo Estilo aparece duas vezes na lista de Estilos.');
  if (num(s.pv.dano) > C.pvMax + C.pvNegMax) C.avisos.push('Dano acumulado passa dos PV negativos: pelas regras o personagem morreu (p293).');
  lembretes(s, C);
  return C;
}
// "Força ou Destreza 15 e Presença 15" → true/false
function requisitoAtr(req, C) {
  const NOME = Object.fromEntries(Object.entries(ATRN).map(([k, v]) => [v, k]));
  return req.split(/\s+e\s+(?=[A-ZÀ-Ü])/).every(parte => {
    const m = parte.match(/(\d+)/);
    if (!m) return true;
    const min = +m[1];
    const atrs = Object.keys(NOME).filter(n => parte.includes(n)).map(n => NOME[n]);
    return !atrs.length || atrs.some(a => C.A[a].v >= min);
  });
}
/* Lembretes: tudo o que a ficha espera, com tem × deveria ter. É a fonte única do painel de pendências,
   dos números nas abas e do fim do guia de criação.
   k: chave fixa · passo: passo do guia · aba/sec: onde resolver na ficha (sem aba, resolve no guia)
   livre: não conta como pendência (pode ficar guardado) */
function lembretes(s, C) {
  const L = C.lembretes, N = C.N, w = s.wz && !s.wz.velha ? s.wz : null, off = s.avOff || {};
  const add = (k, nome, tem, dev, p, dica, o = {}) => {
    const st = tem > dev && !o.semTeto ? 'over' : tem < dev && !o.livre ? 'falta' : 'ok';
    L.push({k, nome, tem, dev, p, dica, st, ign: st === 'falta' && off[k] === dev, ...o});
  };
  const sim = x => x ? 1 : 0, e1 = s.classes[0].est;
  const PERS = {aba: 'ficha', sec: 'sec-pers'};
  // ---------- quem é ----------
  add('nome', 'Nome', sim((s.nome || '').trim() && s.nome !== 'Novo pirata'), 1, 160, 'como o personagem é conhecido', {passo: 'especie', ...PERS});
  if (w) add('especie', 'Espécie', sim(w.esp), 1, 10, w.esp ? s.especie : 'escolha uma das oito', {passo: 'especie'});
  if (!w || w.esp) {
    if (s.especie === 'Mestiços') add('mestico', 'Espécies do Mestiço', sim(ESPC[s.especie2]) + sim(ESPC[s.especie2b]), 2, 27, 'PV e deslocamento saem das duas', {passo: 'especie', ...PERS});
    if (VAR_ESP[s.especie]) add('varEsp', 'Variante da espécie', sim(varDe(s)), 1, (ESPC[s.especie] || {}).p, varDe(s) ? s.varEsp : 'o livro manda escolher uma', {passo: 'especie', ...PERS});
    if (s.especie === 'Humanos') add('falha', 'Falha de caráter', sim(s.falha), 1, 22, 'Aspectos Humanos: escolha uma', {passo: 'especie', ...PERS});
  }
  // ---------- Estilo ----------
  if (w) add('estilo', 'Estilo de Combate', sim(w.est), 1, 34, w.est ? e1 : `escolha um dos ${DATA.estilos.length}`, {passo: 'estilo'});
  if (!w || w.est) add('fav', 'Arma favorita', sim(s.armaFav || s.corporal), 1, 37, s.armaFav || (s.corporal ? 'Corporal' : 'pode mudar a cada nível'), {passo: 'estilo'});
  if (C.niveisSeg.length && s.pvModo !== 'media') add('pvRol', 'Dados de vida rolados', C.niveisSeg.length - C.semRol, C.niveisSeg.length, 37, 'sem rolagem, a ficha usa a média do dado', {passo: 'estilo'});
  if (!w || w.est) exLembretes(s, C, add);
  // ---------- profissão ----------
  const grads = ['Profissional', 'Especialista', 'Mestre', 'Grão-Mestre'], nProf = s.profissoes.filter(p => p.n).length;
  if (s.semProf) add('prof', 'Profissão', 1, 1, 134, 'sem profissão, por escolha', {passo: 'profissao'});
  else {
    const pau = !!indHab(s, 'Pau-Para-Toda-Obra'), dev = indHab(s, 'Ignorante') ? 1 : 1 + (pau ? 1 : 0) + NIVEIS_PROFISSAO.filter(l => N >= l).length;
    add('prof', N >= 5 ? 'Profissões e graduações' : 'Profissão', nProf + s.profissoes.reduce((a, p) => a + (p.n ? Math.max(0, grads.indexOf(p.grad || 'Profissional')) : 0), 0), dev, 131,
      N >= 5 ? 'nova profissão ou graduação no 5º, 10º, 15º e 20º nível (precisa de livro ou tutor; Grandes Feitos podem passar disso)' : pau ? 'Pau-Para-Toda-Obra: escolha duas; só uma delas dá perícias e ferramentas' : 'a função que você exerce a bordo', {passo: nProf ? '' : 'profissao', semTeto: true, ...PERS});
  }
  // ---------- história ----------
  add('ant', 'Antecedente', sim(s.antecedente), 1, 170, s.antecedente || 'dá 1 perícia, +2 num atributo e uma característica', {passo: 'historia', ...PERS});
  add('sonho', 'Sonho', sim((s.sonho || '').trim()), 1, 160, 'o que move o personagem', {passo: 'historia', ...PERS});
  add('caminho', 'Caminho', sim(s.caminho), 1, 161, s.caminho || 'como ele busca o sonho', {passo: 'historia', ...PERS});
  const I = individualidades(s);
  if (I.nSing) {
    add('sing', 'Espaços de Singularidade', I.esp, I.lim, 161, 'Suave 1, Média 3, Forte 4', {passo: 'historia', aba: 'habilidades', livre: true});
    add('def', 'Defeitos', I.falta ? I.nSing - I.falta : I.nSing, I.nSing, 161, '1 Defeito do mesmo nível para cada Singularidade', {passo: 'historia', aba: 'habilidades'});
  }
  if (indHab(s, 'Estudioso')) { const x = indHab(s, 'Estudioso').esc; add('estudo', 'Perícia do Estudioso', sim(x && (s.per[x] || {}).p), 1, 164, x ? `${x} precisa estar proficiente` : 'escolha uma perícia em que você já é proficiente', {aba: 'ficha', sec: 'sec-ind'}); }
  // ---------- atributos ----------
  add('base', 'Valores de atributo', sim(w ? w.vis.atributos : ATR.some(a => num((s.atr[a] || {}).base) !== 10)), 1, 11, '15, 14, 13, 12, 10 e 8, ou 4d6 sem o menor', {passo: 'atributos', ...(w ? {} : {aba: 'ficha', sec: 'sec-atr'})});
  const fb = fontesBonus(s), pts = fs => fs.reduce((a, f) => a + f.esc.filter(Boolean).length * f.v, 0), max = fs => fs.reduce((a, f) => a + f.n * f.v, 0);
  const inic = fb.filter(f => !/^ava/.test(f.k)); if (inic.length) add('bonus', 'Bônus de atributo', pts(inic), max(inic), 11, inic.map(f => f.l).join(', '), {passo: 'atributos'});
  const ava = avaDevidos(s);
  if (ava || num(s.avaFeitos)) add('ava', 'AVA aplicados', num(s.avaFeitos), ava, 41, '4º, 8º, 12º, 16º e 20º nível de cada Estilo: +2 num atributo ou +1 em dois', w ? {passo: 'atributos'} : {aba: 'ficha', sec: 'sec-atr'});
  // ---------- perícias ----------
  const P = C.perFontes = encaixaPericias(s);
  if (P.dev) add('per', 'Perícias', P.tem, P.dev, 260, P.fontes.filter(f => f.tem.length < f.n).map(f => `${f.l}: ${f.n - f.tem.length}`).join(' · ') || 'todas as fontes usadas', {passo: 'pericias', aba: 'ficha', sec: 'sec-per'});
  if ((!w || w.esp) && (varDe(s) || {}).exp) add('exp', 'Perícia com proficiência dobrada', Math.min(1, PERICIAS.filter(([n]) => (s.per[n] || {}).e).length), 1, 22, 'Aptidão Natural dos Humanos Comuns', {passo: 'pericias', aba: 'ficha', sec: 'sec-per'});
  // ---------- habilidades e Técnicas ----------
  if (!w || w.est) {
    add('hb', 'Habilidades Básicas', hbsDe(s, true).length, Math.min(N, 3) + 1, 38, '1 inata do Estilo + 1 no 1º, 2º e 3º nível', {passo: 'tecnicas', aba: 'ficha', sec: 'sec-hb'});
    let tecDev = 0;
    s.classes.forEach(c => {
      if (c.est === 'Herói' || c.est === 'Usuário Ínsito') return;   // só pela Genialidade Inusitada (EC16, EC31)
      tecDev += 1 + [1, 3, 6, 9, 12, 16, 20].filter(l => num(c.nivel) >= l).length;
      if (c.est === 'Rokushiki') tecDev += 2 * [1, 3, 6].filter(l => num(c.nivel) >= l).length;   // 6 Habilidades (p102)
    });
    tecDev += trGenios(s, false);   // cada Genialidade Inusitada concluída (p178)
    const T = s.tecnicas.filter(t => t.fonte !== 'akuma' && !t.gi && !t.uc), aux = T.filter(t => t.tipo === 'auxiliar').length, tA = {passo: 'tecnicas', aba: 'tecnicas'};
    if (tecDev || T.length) add('tec', 'Técnicas do Estilo', T.length, tecDev, 35, 'Combate + Auxiliar no 1º; mais uma no 3º, 6º, 9º, 12º, 16º e 20º nível do Estilo' + (s.classes.some(c => c.est === 'Rokushiki') ? '; Rokushiki ganha mais 2 no 1º, 3º e 6º (p102)' : ''), tA);
    if (tecDev && T.length >= tecDev && !aux) add('tecAux', 'Técnica Auxiliar', 0, 1, 35, 'uma das Técnicas do 1º nível é Auxiliar', tA);
    if (tecDev && T.length >= tecDev && aux === T.length) add('tecCom', 'Técnica de Combate', 0, 1, 35, 'uma das Técnicas do 1º nível é de Combate', tA);
  }
  let mae = 0;
  s.classes.forEach(c => { mae += NIVEIS_MAESTRIA.filter(l => num(c.nivel) >= l).length; });
  if (mae) add('maestria', 'Traços de Maestria', s.habs.filter(h => h.cat === 'Maestria').length, mae, 117, '9º, 13º e 17º nível de um Estilo', {aba: 'habilidades', cat: 'Maestria'});
  if (s.akuma.tem) {
    const ak = akumaGanhos(s, C);
    add('akNome', 'Nome da Akuma no Mi', sim((s.akuma.nome || '').trim()), 1, 191, 'combine o fruto com o Narrador', {aba: 'akuma'});
    if (ak.tecnicas || !exGenio(s).length) add('akTec', 'Técnicas de Akuma no Mi', s.akuma.tecnicas.length + (/Zoan/.test(s.akuma.tipo) ? s.akuma.points.length : 0), ak.tecnicas + trGenios(s, true), 211, ak.dica, {aba: 'akuma'});
    add('akMp', 'Manifestações de Poder', s.akuma.mps.length, ak.mps, 208, 'pela tabela do tipo de usuário', {aba: 'akuma'});
  }
  // ---------- equipamento inicial: só em ficha criada pelo guia, porque depois os itens são gastos em jogo ----------
  if (w && w.est) {
    if (!EQ_ESTILO[e1] || EQ_ESTILO[e1].op.length) add('eqEst', 'Equipamento do Estilo', sim(w.eq.est), 1, 34, (EST[e1] || {}).equipInicial || '', {passo: 'equipamento'});
    add('eqBel', 'Bellys iniciais', sim(w.eq.bel), 1, 34, EQ_ESTILO[e1] ? `${EQ_ESTILO[e1].d.join('d')} × 1000` : '', {passo: 'equipamento'});
  }
  if (w && PROF1[(s.profissoes[0] || {}).n] && !s.semProf) add('eqProf', 'Ferramentas da profissão', sim(w.eq.prof), 1, 133, s.profissoes[0].n, {passo: 'equipamento'});
  // ---------- pontos que podem ficar guardados ----------
  if (C.ptTotal) add('pt', 'PT gastos', C.ptGasto, C.ptTotal, 176, 'podem ficar guardados', {aba: 'inventario', livre: true});
  if (C.hakiDesperto && C.paTotal) add('pa', 'PA de Haki gastos', C.paGasto + num(s.haki.usado), C.paTotal, 231, 'até 20 podem ficar guardados', {aba: 'haki', livre: true});
  trLembretes(s, C, add);
  C.pend = L.filter(x => x.st !== 'ok' && !x.ign);
}
// ganhos da Akuma no Mi pelo tipo de usuário (tabelas p211, p217, p225)
function akumaGanhos(s, C) {
  const ak = s.akuma, T = DATA.akuma, N = C.N;
  let col = [];
  if (/Zoan Mítica/.test(ak.tipo)) col = T.tiposMitica[ak.desperto ? 'miticaDesperto' : 'mitica'];
  else if (/Zoan/.test(ak.tipo)) col = T.tiposZoan[/Ancestral/.test(ak.tipo) ? 'ancestral' : 'comum'];
  else col = T.tiposLP[(ak.usuario === 'avancado' ? 'avancado' : 'simples') + (ak.desperto ? 'Desperto' : '')];
  const ate = col.filter(r => r.nivel <= N);
  let tecnicas = 0, mps = 0;
  for (const r of ate) {
    if (/Técnica|Point/.test(r.ganho)) tecnicas += 1 + (/\+ Auxiliar/.test(r.ganho) ? 1 : 0);
    const m = r.ganho.match(/^(\d+) Manifesta/);
    if (m) mps += +m[1];
  }
  if (ak.aspecto === 'MP extra') mps += 1;   // p211: MP adicional no lugar do Aspecto Inato
  if (exGenio(s).length) tecnicas = 0;                              // Herói e Ínsito não aprendem Técnicas do fruto sozinhos (EC16, EC31)
  if (exNv(s, 'Usuário Ínsito') >= 19) mps += 1;                    // Poder Sem Limites (EC34)
  return {tecnicas, mps, linhas: col, dica: ate.filter(r => r.nivel).map(r => r.nivel + 'º: ' + r.ganho).join(' · ')};
}
function calcOf(f) { try { const s = migrate(f); return {s, c: calc(s)}; } catch (e) { console.warn(e); return null; } }
