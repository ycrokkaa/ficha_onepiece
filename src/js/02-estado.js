/* ================= ESTADO ================= */
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const LKEY = 'op-fichas-v1';
// sem ficha nenhuma: um rascunho só na memória, que nunca é salvo nem aparece na lista
function semFicha() { const b = blank(); b._vazia = true; return b; }
function blank() {
  return {
    id: uid(), v: 1, updated: Date.now(), nome: 'Novo pirata', jogador: '', alcunha: '', recompensa: '', campId: '', xp: 0, imagem: '',
    especie: 'Humanos', especie2: '', especie2b: '', variante: '', varEsp: '', falha: '', tamanho: 'Médio',
    classes: [{est: 'Lutador', nivel: 1, prim: 'FOR'}], cdAtr: '',
    profissoes: [{n: '', grad: 'Profissional'}], semProf: false,
    antecedente: '', sonho: '', caminho: '', codigo: '', tripulacao: '', funcao: '',
    atr: Object.fromEntries(ATR.map(a => [a, {base: 10, bonus: 0}])),
    hbInata: '', hbs: [], avaFeitos: 0, quebrador: [], armaFav: '', corporal: false, maestria: '',
    per: {}, salv: {}, oficio: {atr: 'SAB', o: 0},
    pvModo: 'rolagem', pvRol: [],
    pv: {dano: 0, temp: 0, neg: 0}, pp: {gasto: 0, temp: 0}, dvGastos: 0, exaustao: 0, conds: [],
    outros: {cr: 0, pv: 0, pp: 0, ini: 0, desl: 0, nado: 0, cd: 0, cdAk: 0, atk: 0, carga: 0, pt: 0, pa: 0, dv: 0},
    togs: {},
    habs: [], tecnicas: [], ex: {u: {}, t: {}, e: {}},
    akuma: {tem: false, nome: '', tipo: 'Paramecia', usuario: 'simples', desperto: false, categoria: '', aspecto: '', cdAtr: '', mps: [], tecnicas: [], tracos: [], points: [], notas: ''},
    haki: {desperto: false, prematuro: false, aptidao: 'Haki do Armamento', principal: 'Haki do Armamento', rei: false, tal: {}, extra: 0, usado: 0},
    treinos: [], armas: [], atk: {t: {}, o: {}, off: []}, inv: [], belly: 0,
    comp: [], cartaz: {}, avOff: {},
    reg: {aparencia: '', personalidade: '', historia: '', idade: '', altura: '', peso: '', ideais: '', ligacoes: '', notas: ''}
  };
}
let S = null;
function migrate(f) {
  const b = blank();
  const o = Object.assign(b, f);
  for (const k of ['pv', 'pp', 'outros', 'reg', 'akuma', 'haki', 'oficio', 'togs', 'per', 'salv', 'cartaz', 'avOff']) o[k] = Object.assign(blank()[k], f[k] || {});
  o.atr = Object.fromEntries(ATR.map(a => [a, Object.assign({base: 10, bonus: 0}, (f.atr || {})[a] || {})]));
  for (const k of ['classes', 'profissoes', 'hbs', 'quebrador', 'pvRol', 'conds', 'habs', 'tecnicas', 'treinos', 'armas', 'inv', 'comp']) if (!Array.isArray(o[k])) o[k] = blank()[k];
  for (const k of ['mps', 'tecnicas', 'tracos', 'points']) if (!Array.isArray(o.akuma[k])) o.akuma[k] = [];
  o.ex = Object.assign({}, f.ex || {}); for (const k of ['u', 't', 'e']) if (!o.ex[k] || typeof o.ex[k] !== 'object') o.ex[k] = {};
  o.atk = Object.assign({}, f.atk || {}); for (const k of ['t', 'o']) if (!o.atk[k] || typeof o.atk[k] !== 'object') o.atk[k] = {}; if (!Array.isArray(o.atk.off)) o.atk.off = [];
  if (!o.profissoes.length) o.profissoes = blank().profissoes;
  // guia de criação: ficha de antes do guia não tem wz
  if (o.wz) { if (typeof o.wz !== 'object') delete o.wz; else for (const k of ['ob', 'b', 'vis', 'eq']) if (!o.wz[k] || typeof o.wz[k] !== 'object') o.wz[k] = {}; }
  if (!o.classes.length) o.classes = blank().classes;
  // Técnica copiada do livro: o custo segue o data.js (três saíram erradas da leitura do PDF até 01/2027)
  o.tecnicas.forEach(t => { const x = t.fixa && t.estilo && ((EST[t.estilo] || {}).tecnicas || []).find(y => y.nome === t.n); if (x) t.pp = x.pp; });
  o.classes.forEach(c => { if (!EST[c.est]) c.est = 'Lutador'; if (!atrsPrimarios(c.est).includes(c.prim)) c.prim = atrsPrimarios(c.est)[0]; c.nivel = Math.max(1, num(c.nivel) || 1); });
  return o;
}
