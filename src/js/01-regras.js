/* ================= REGRAS (constantes do Livro do Jogador 2.1; o resto vem de data.js) ================= */
const ATR = ['FOR', 'DES', 'CON', 'SAB', 'VON', 'PRE'];
const ATRN = {FOR: 'Força', DES: 'Destreza', CON: 'Constituição', SAB: 'Sabedoria', VON: 'Vontade', PRE: 'Presença'};
// p260, tabela "Perícias dos Atributos" (Constituição não tem perícia)
const PERICIAS = [['Atletismo', 'FOR'], ['Acrobacia', 'DES'], ['Furtividade', 'DES'], ['Prestidigitação', 'DES'],
  ['História', 'SAB'], ['Investigação', 'SAB'], ['Medicina', 'SAB'], ['Natureza', 'SAB'], ['Sobrevivência', 'SAB'],
  ['Haki', 'VON'], ['Intuição', 'VON'], ['Percepção', 'VON'], ['Sobrenatural', 'VON'], ['Sorte', 'VON'],
  ['Atuação', 'PRE'], ['Enganação', 'PRE'], ['Intimidação', 'PRE'], ['Persuasão', 'PRE'], ['Provocação', 'PRE']];
const mod = v => Math.floor(((+v || 0) - 10) / 2);           // p11
const sg = n => (n >= 0 ? '+' : '') + n;
const num = v => (v === '' || v == null || isNaN(+v)) ? 0 : +v;
// p37: exaustão reduz o d20 em 2×nível e o deslocamento em 1,5 m por nível; 6 = desmaio
const EXAUSTAO = [[0, 0], [-2, 1.5], [-4, 3], [-6, 4.5], [-8, 6], [-10, 7.5], [null, null]];
// p35: grau da Técnica por nível
const GRAU_NIVEL = [[1, 1], [3, 2], [6, 3], [9, 4], [12, 5], [16, 6], [20, 7]];
const grauMax = n => GRAU_NIVEL.filter(([l]) => n >= l).pop()?.[1] || 0;
// p118 (Traços de Maestria nos 9º, 13º e 17º níveis de um Estilo); p131 (nova profissão nos 5º, 10º, 15º e 20º)
const NIVEIS_MAESTRIA = [9, 13, 17];
const NIVEIS_PROFISSAO = [5, 10, 15, 20];
// p233: estágios de Haki pela soma de PA gastos em talentos
const ESTAGIOS_HAKI = [['Inexperiente', 1], ['Treinado', 21], ['Perito', 71]];
const HAKIS = ['Haki do Armamento', 'Haki da Observação', 'Haki do Rei'];
const TAMANHOS = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
const PASSO_DADO = ['1', '1d4', '1d6', '1d8', '1d10', '1d12', '2d6'];   // p39 (Mira Treinada / Quebrador de Regras)

let DATA = null, EST = {}, ESPC = {}, HB = {};
function indexaDados() {
  EST = Object.fromEntries(DATA.estilos.map(e => [e.nome, e]));
  ESPC = Object.fromEntries(DATA.especies.map(e => [e.nome, e]));
  HB = Object.fromEntries(DATA.habilidadesBasicas.map(h => [h.nome, h]));
}
const XP_TAB = () => DATA.avanco.linhas;
function nivelDoXP(xp) {
  xp = num(xp);
  let n = 1;
  for (const r of XP_TAB()) if (xp >= r.xp) n = r.nivel;
  return n;
}
function epicoDoXP(xp) {
  xp = num(xp);
  let n = 0;
  for (const r of DATA.epicos.linhas) if (xp >= r.xp) n = r.nivel;
  return n;
}
function proxXP(xp) {
  xp = num(xp);
  const r = XP_TAB().find(r => r.xp > xp) || DATA.epicos.linhas.find(r => r.xp > xp);
  return r ? {nivel: r.nivel, falta: r.xp - xp} : null;
}
const profDe = n => (XP_TAB().find(r => r.nivel === Math.min(20, Math.max(1, n))) || {prof: 2}).prof;
const estagioDe = n => (XP_TAB().find(r => r.nivel === Math.min(20, Math.max(1, n))) || {}).estagio || '';
// dado de vida "D12" → 12
// s: nos Estilos Exclusivos o dado muda com a escolha feita na ficha (exDv)
const dvDe = (est, s) => { if (s && trT(s, 'Resistência dos Gigantes')) return 12; const d = (EST[est] && EST[est].dv) || 10; return s ? exDv(est, s, d) : d; };
const atrsPrimarios = est => (EST[est] && EST[est].primario.length ? EST[est].primario : ['FOR']);
const atrsCD = est => (EST[est] && EST[est].cdAtr && EST[est].cdAtr.length ? EST[est].cdAtr : atrsPrimarios(est));
