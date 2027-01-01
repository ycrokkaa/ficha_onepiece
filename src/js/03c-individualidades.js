/* ================= SINGULARIDADES E DEFEITOS NA CONTA (p161–169) =================
   Só entra na conta o que o livro define em número ou em regra fixa; o resto fica no resumo.
   Cada habilidade guarda o próprio estado em S.habs[i]:
   lig: a situação está valendo agora · qt: contador · esc: escolha · usd: usos gastos · on: false = fora da conta */
const indHab = (s, n) => (s.habs || []).find(h => h.n === n && ehInd(h.cat) && h.on !== false);
const indLig = (s, n) => !!(indHab(s, n) || {}).lig;
// Álter Ego Heroico ligado: "ignora quaisquer efeitos negativos dos seus defeitos" (p164)
const indDef = (s, n) => indLig(s, 'Álter Ego Heroico') ? null : indHab(s, n);
const indQt = h => Math.max(0, Math.floor(num((h || {}).qt)));
const ESTUDO = ['História', 'Investigação', 'Medicina', 'Natureza', 'Sobrevivência'];
const NEG_IMUNE = ['Empoderado', 'Enfeitiçado', 'Enfurecido', 'Letárgico', 'Sonolento'];
const PER_FALA = ['Atuação', 'Enganação', 'Intimidação', 'Persuasão', 'Provocação'];
// pontos de atributo já perdidos: não voltam quando o Álter Ego liga
const indAtr = (s, a) => -(a === 'CON' ? indQt(indHab(s, 'Doença Terminal')) : a === 'VON' ? indQt(indHab(s, 'Teimoso')) : 0);
/* parcelas em d20. tipo: 'teste' (perícias, iniciativa, profissão), 'salv' ou 'atk' */
function indD20(s, tipo) {
  const L = [], h = n => { const x = indDef(s, n); return x && x.lig; };
  if (h('Dependente')) L.push(pt('Dependente (sem companheiro à vista)', -2, 168));
  if (h('Ganancioso')) L.push(pt('Ganancioso', -2, 168));
  if (h('Trauma Profundo/fobia')) L.push(pt('Trauma Profundo', -5, 169));
  if (tipo === 'teste' && h('Narcisista')) L.push(pt('Narcisista (sujo ou desalinhado)', -3, 167));
  return L;
}
// avisos curtos que aparecem ao lado do número: desvantagem, falha automática…
function indPer(s, n, atr, prof) {
  const L = [], f = (nome, per) => { if (per === n && indDef(s, nome)) L.push(`falha automática (${nome})`); };
  f('Falta de Higiene', 'Persuasão'); f('Voz Fina', 'Intimidação'); f('Sinceridade Excessiva', 'Enganação');
  if (indDef(s, 'Mudo') && PER_FALA.includes(n)) L.push('falha automática se depender da fala (Mudo)');
  if (indDef(s, 'Churriado') && atr === 'FOR') L.push('desvantagem (Churriado)');
  if ((indDef(s, 'Dupla Personalidade') || {}).lig && prof) L.push('desvantagem (Dupla Personalidade)');
  return L.join(' · ');
}
function indSalv(s, a) {
  const L = [];
  if (a === 'FOR' && indDef(s, 'Churriado')) L.push('desvantagem (Churriado)');
  if ((a === 'SAB' || a === 'VON') && (indDef(s, 'Dupla Personalidade') || {}).lig) L.push('falha automática (Dupla Personalidade)');
  return L.join(' · ');
}
function indIni(s) {
  const L = [];
  if (indLig(s, 'Álter Ego Heroico')) L.push('vantagem; se for o último, age primeiro (Álter Ego)');
  if (indDef(s, 'Medroso')) L.push('sempre o último (Medroso)');
  if (indQt(indDef(s, 'Vício')) >= 1) L.push('desvantagem (Vício)');
  return L.join(' · ');
}
// a partir do 3º dia sem a substância, −1 PP máximo por dia (p167)
function indPP(s) { const d = indQt(indDef(s, 'Vício')) - 2; return d > 0 ? [pt(`Vício (${d + 2} dias sem consumir)`, -d, 167)] : []; }
function indAvisos(s, C) {
  const A = C.avisos;
  for (const a of ['CON', 'VON']) if (indAtr(s, a) && C.A[a].v <= 0) A.push(a === 'CON' ? 'Doença Terminal: a Constituição chegou a 0 e o personagem morre (p169).' : 'Teimoso: a Vontade chegou a 0 (p167).');
  const atk = soma(indD20(s, 'atk')); if (atk && s.armas.length) A.push(`Os ataques com arma são digitados à mão: aplique ${atk} neles enquanto durar.`);
  const im = indHab(s, 'Negativo') ? s.conds.filter(c => NEG_IMUNE.includes(c)) : []; if (im.length) A.push(`Negativo: você é imune a ${im.join(', ')} (p164).`);
  const ig = indHab(s, 'Ignorante'); if (ig && (s.profissoes.filter(p => p.n).length > 1 || s.profissoes.some(p => p.n && (p.grad || 'Profissional') !== 'Profissional'))) A.push('Ignorante: só uma profissão, e a graduação dela não sobe (p169).');
}

/* ---------- usos por descanso longo ---------- */
const IND_USOS = {'Ambiente Familiar': () => 3, 'Chefe': () => 1, 'Corpo Fechado': C => C.prof, 'Determinação': () => 10, 'Rotina Tranquila': () => 1, 'Tesouro Precioso': () => 1, 'Álter Ego Heroico': () => 1, 'Zona': () => 1};
// situação que liga e desliga; 'uso' = ligar gasta um uso
const IND_LIG = {
  'Álter Ego Heroico': 'uso', 'Zona': 'uso',
  'Dependente': 'Sem companheiro à vista', 'Ganancioso': 'Perdi dinheiro ou a chance de ganhar', 'Trauma Profundo/fobia': 'Falhei na salvaguarda (1 minuto)',
  'Narcisista': 'Sujo ou desalinhado', 'Dupla Personalidade': 'A outra personalidade está no controle', 'Recuperação Espantosa': 'Vou descansar só 4 horas (sem a exaustão extra)'
};
const IND_QT = {'Vício': 'Dias sem consumir', 'Doença Terminal': 'Pontos de CON perdidos', 'Teimoso': 'Pontos de VON perdidos'};
// o que já está na conta sem precisar tocar em nada
const IND_AUTO = {
  'Armadura de Músculos': 'na CR, quando a Força é maior', 'Disciplinado': 'nos Pontos de Treinamento', 'Corpo Vigoroso': 'no descanso curto e ao rolar a vida no guia', 'Aparência Inofensiva': '−5 em Intimidação',
  'Estudioso': 'na perícia escolhida', 'Haki da Observação Inato': 'nos Pontos de Ambição, quando o Haki desperta', 'Pau-Para-Toda-Obra': 'na lista de pendências', 'Ignorante': 'na lista de pendências', 'Negativo': 'avisa se marcar uma condição a que você é imune',
  'Recuperação Espantosa': 'no descanso longo', 'Churriado': 'nas perícias e na salvaguarda de Força', 'Falta de Higiene': 'em Persuasão', 'Voz Fina': 'em Intimidação', 'Sinceridade Excessiva': 'em Enganação', 'Mudo': 'nas perícias de fala', 'Medroso': 'na iniciativa'
};
const indMax = (h, C) => IND_USOS[h.n] ? IND_USOS[h.n](C) : 0;
function indDescanso(s, longo) {
  const r = {ex: 0, tx: ''};
  if (!longo) {
    if (indHab(s, 'Corpo Vigoroso')) { if (num(s.dvGastos) > 0) { s.dvGastos = num(s.dvGastos) - 1; r.tx = ' Corpo Vigoroso devolveu 1 dado de vida.'; } else r.tx = ' Corpo Vigoroso: você tem 1 dado de vida extra para gastar agora.'; }
    return r;
  }
  if (indHab(s, 'Recuperação Espantosa') && !indLig(s, 'Recuperação Espantosa')) r.ex = 1;
  s.habs.forEach(h => { if (!ehInd(h.cat)) return; if (h.usd) h.usd = 0; if (['Álter Ego Heroico', 'Zona', 'Dupla Personalidade', 'Recuperação Espantosa'].includes(h.n)) h.lig = false; });
  return r;
}

/* ---------- painel na aba Ficha ---------- */
function indPainel() {
  const L = S.habs.map((h, i) => [h, i]).filter(([h]) => ehInd(h.cat)); if (!L.length) return '';
  const ego = indLig(S, 'Álter Ego Heroico');
  const cart = ([h, i]) => {
    const mx = indMax(h, C), us = Math.min(mx, num(h.usd)), lg = IND_LIG[h.n], b = [], P = 'habs.' + i, fora = h.on === false, aut = h.n === 'Estudioso' && !h.esc ? '' : IND_AUTO[h.n];
    if (!fora) {
      if (lg === 'uso') b.push(h.lig ? `<button class="sm pri" data-act="indFim" data-i="${i}">Encerrar</button>` : `<button class="sm pri" data-act="indUsa" data-i="${i}" ${us < mx ? '' : 'disabled'}>Ativar</button>`);
      else if (lg) b.push(`<label class="tog chk ${h.lig ? 'on' : ''}">${inp(P + '.lig', 'checkbox', 'data-r')} ${esc(lg)}</label>`);
      if (mx && lg !== 'uso') b.push(`<button class="sm pri" data-act="indUsa" data-i="${i}" ${us < mx ? '' : 'disabled'}>${h.n === 'Determinação' ? 'Gastar 1' : 'Usar'}</button>`);
      if (us) b.push(`<button class="sm ghost" data-act="indDev" data-i="${i}">Devolver 1</button>`);
      if (IND_QT[h.n]) b.push(`<label>${IND_QT[h.n]}${inp(P + '.qt', 'number', 'min="0" data-r')}</label>`);
      if (h.n === 'Estudioso') b.push(`<label>Perícia${sel(P + '.esc', [['', 'Escolha'], ...ESTUDO], 'data-r')}</label>`);
    }
    return `<div class="exr ${h.lig && !fora ? 'on' : ''}"><div class="exh"><b>${esc(h.n)}</b> ${pg(h.p)}${mx ? `<span class="exn">${mx - us} / ${mx}</span>` : ''}</div>
      <small>${esc(resInd(h))}</small>${fora ? '<small><b>Fora da conta:</b> “somar agora” está desmarcado em Habilidades.</small>' : ego && /^Defeitos/.test(h.cat) ? '<small><b>Ignorado</b> enquanto o Álter Ego estiver ativo.</small>' : aut ? `<small><b>Já aplicado:</b> ${esc(aut)}.</small>` : ''}${b.length ? `<div class="row">${b.join('')}</div>` : ''}</div>`;
  };
  return `<section class="p c12" id="sec-ind"><h2>Singularidades e Defeitos ${pg(161)} <small>ligue a situação quando ela acontecer</small></h2><div class="exg">${L.map(cart).join('')}</div></section>`;
}
function indAct(a, h) {
  if (a === 'indFim') { h.lig = false; return; }
  if (a === 'indDev') { h.usd = Math.max(0, num(h.usd) - 1); return; }
  if (num(h.usd) >= indMax(h, C)) return;
  h.usd = num(h.usd) + 1; if (IND_LIG[h.n] === 'uso') h.lig = true;
  if (h.n === 'Tesouro Precioso') { S.exaustao = Math.min(6, num(S.exaustao) + 1); toast('A falha virou sucesso, e você ganhou 1 Nível de Exaustão.'); }
}
