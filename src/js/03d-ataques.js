/* ================= ATAQUES CALCULADOS =================
   Monta sozinho o ataque desarmado e o de cada arma do inventário (p251–254, p290), com o que o personagem escolheu.
   C.ataques é refeito a cada conta; na ficha só ficam as escolhas, em S.atk:
   t: situações e opções ligadas · o: ajustes por ataque {a: acerto, d: dano, p: proficiente} · off: ataques escondidos.
   Os ataques digitados à mão continuam em S.armas e nunca são apagados por aqui. */
const atkK = n => nrm(n).replace(/ /g, '-');
const mediaDado = d => { const m = /^(\d+)d(\d+)$/.exec(d); return m ? m[1] * (+m[2] + 1) / 2 : num(d); };
const maiorDado = (a, b) => mediaDado(b) > mediaDado(a) ? b : a;
// fora da escala do livro (2d8, 3d10…) o passo não muda o dado
const sobeDado = (d, n) => { const i = PASSO_DADO.indexOf(d); return i < 0 ? d : PASSO_DADO[Math.min(PASSO_DADO.length - 1, i + n)]; };
const treinoOk = (s, n) => !!trT(s, n);
const maeTem = (s, n) => s.habs.some(h => h.cat === 'Maestria' && h.n === n && h.on !== false);
const ehEsp = (s, e) => s.especie === e || (s.especie === 'Mestiços' && [s.especie2, s.especie2b].includes(e));
const ehArma = (a, ...L) => !!a.w && L.some(n => a.w.nome.split('/').includes(n) || a.w.nome === n);
const talF = (s, C, n) => C.hakiDesperto ? {possui: 1, dominado: 2, avancado: 3}[(s.haki.tal || {})[n]] || 0 : 0;
const opcAtk = (s, r) => { const v = ((s.atk || {}).t || {})[r.op]; return v === undefined ? r.pad : v; };

/* ---------- regras ----------
   se(s, C): o personagem tem isso · al(a): em quais ataques vale · p: página · l: nome
   op: precisa ser ligada na ficha (r: texto do botão; qt: é um número; sel: escolhe a arma; pad: valor inicial)
   O que muda: atr (atributo que pode usar) · prof · dado (vira este, se for maior) · passo · pos (dado depois dos passos)
   · at e dn (bônus fixos) · ex (dano extra escrito) · cr (margem de crítico) · nt (lembrete) · g (não acumula com o mesmo grupo) */
const AT = a => true, DES = a => a.des, PURO = a => a.k === 'desarmado', CC = a => !a.dist, DIST = a => a.dist, FAV = a => a.fav, CORT = a => !!a.w && a.w.cat === 'Cortantes';
const E_ = (e, n) => s => exNv(s, e) >= n;
const SAMURAI = ['Arco', 'Daito Katana', 'Foice', 'Kanabo', 'Katana', 'Lança', 'Nodachi', 'Pistola', 'Shikomizue'];
const BARB = ['Espada Montante', 'Kanabo', 'Machado Grande', 'Naginata', 'Martelo de Guerra'];
const acuid = a => /Acuidade/.test(a.w.prop);
const TR = (n, p, al, o) => ({l: n, p, se: s => treinoOk(s, n), al, ...o});
const REGRAS_ATK = [
  // Habilidades Básicas
  {l: 'Mira Treinada', p: 39, se: s => temHB(s, 'Mira Treinada'), al: DIST, passo: 1},
  {l: 'Crítico Marcial', p: 39, se: s => temHB(s, 'Prodígio do Combate'), op: 'prod', pad: 'cc', r: 'Crítico Marcial vale para', lst: [['cc', 'Corpo a corpo'], ['dist', 'À distância']], al: (a, v) => a.dist === (v === 'dist'), cr: 19},
  {l: 'Força Magnífica', p: 40, se: s => temHB(s, 'Quebrador de Regras') && (s.quebrador || []).includes('Força Magnífica'), op: 'forca', pad: 'desarmado', sel: a => !a.dist, r: 'Força Magnífica vale para', passo: 1},
  // Estilos do livro
  {l: 'Atirador de Elite: proficiência em dobro', p: 43, se: E_('Atirador', 3), al: a => a.dist && a.prof, at: (s, C) => C.prof},
  {l: 'Disparo arriscado', p: 43, se: E_('Atirador', 3), op: 'risco', r: 'Disparo arriscado: −5 para acertar, +10 no dano', al: a => a.dist && a.prof, at: -5, dn: 10},
  {l: 'Melhorar Munição', p: 43, se: E_('Atirador', 5), op: 'munic', r: 'Usando munição melhorada (1d10)', al: a => !!a.mun, dado: '1d10'},
  {l: 'Rei Atirador', p: 44, se: E_('Atirador', 11), op: 'rei', sel: a => a.dist, r: 'Arma melhorada pelo Rei Atirador', at: 3, cr: 18},
  {l: 'Poder e Precisão Máximos', p: 50, se: E_('Aventureiro', 1), al: a => ehArma(a, 'Chicote'), dado: '1d10'},
  {l: 'Arsenal do Desbravador', p: 52, se: E_('Aventureiro', 19), al: a => ehArma(a, 'Chicote'), dado: '4d8'},
  {l: 'Tiro Oportunista', p: 50, se: E_('Aventureiro', 1), al: a => ehArma(a, 'Pistola'), nt: 'no crítico, role os dados da arma três vezes'},
  {l: 'Arma Brutal', p: 57, se: E_('Brutamontes', 5), al: FAV, dado: '2d6'},
  {l: 'Invencibilidade', p: 58, se: E_('Brutamontes', 19), al: FAV, dado: '4d8'},
  {l: 'Demônio Incarnado', p: 56, se: E_('Brutamontes', 1), op: 'demonio', qt: s => Math.max(1, Math.floor(exNv(s, 'Brutamontes') / 2)), r: 'Demônio Incarnado: bônus de dano atual', al: FAV, dn: (s, C, v) => v},
  {l: 'Modo Sanguinário', p: 56, se: E_('Brutamontes', 3), op: 'sang', r: '8 Trigramas: Modo Sanguinário', al: a => a.fav && !a.dist, cr: s => exNv(s, 'Brutamontes') >= 10 ? 18 : 19},
  {l: 'Modo Brigão', p: 58, se: E_('Brutamontes', 14), op: 'brigao', r: '6 Caminhos: Modo Brigão', al: a => a.fav && !a.dist, ex: '1d8'},
  {l: 'Modo Risonho', p: 58, se: E_('Brutamontes', 14), op: 'risonho', r: '6 Caminhos: Modo Risonho', al: AT, at: 5},
  {l: 'Strong Hammer', p: 67, se: E_('Ciborgue', 1), op: 'hammer', r: 'Tenho a modificação Strong Hammer', al: PURO, dado: '1d10', atr: 'SAB'},
  {l: 'Mira Robótica', p: 68, se: E_('Ciborgue', 2), al: AT, atr: 'SAB'},
  {l: 'Arma Assimilada', p: 69, se: E_('Ciborgue', 6), op: 'assim', sel: a => !!a.w, r: 'Arma Assimilada', prof: true, dado: '2d6', ex: '1d6 elemental'},
  {l: 'Overclock', p: 69, se: E_('Ciborgue', 11), op: 'over', r: 'Overclock ativo', al: AT, ex: '1d6 Elétrico'},
  {l: 'Protocolo Ofensivo', p: 69, se: E_('Ciborgue', 15), op: 'proto', r: 'Protocolo Ofensivo ativo', al: AT, at: 3, dn: 5},
  {l: 'Foco Único', p: 73, se: E_('Espadachim', 1), op: 'foco', r: 'Foco Único: uma espada, um só inimigo por perto', al: CORT, at: 2, dn: 3},
  {l: 'Empunhadura', p: 74, se: E_('Espadachim', 3), al: CORT, cr: s => { const L = exNv(s, 'Espadachim'); return L >= 18 ? 17 : L >= 15 ? 18 : 19; }},
  {l: 'Lâmina Forte: Poder', p: 74, se: s => exNv(s, 'Espadachim') >= 3 && exNv(s, 'Espadachim') < 6, op: 'forte', r: 'Minha empunhadura é Lâmina Forte', al: a => CORT(a) && !acuid(a), dn: s => Math.min(5, Math.floor(exNv(s, 'Espadachim') / 2))},
  {l: 'Lâmina Gentil: Estabilidade', p: 74, se: s => exNv(s, 'Espadachim') >= 3 && exNv(s, 'Espadachim') < 6, op: 'gentil', r: 'Minha empunhadura é Lâmina Gentil', al: a => CORT(a) && acuid(a) && !a.dist, dado: '1d10'},
  {l: 'Lâmina Forte: Poder', p: 74, se: E_('Espadachim', 6), al: CORT, dn: s => Math.min(5, Math.floor(exNv(s, 'Espadachim') / 2))},
  {l: 'Lâmina Gentil: Estabilidade', p: 74, se: E_('Espadachim', 6), al: a => CORT(a) && !a.dist, dado: '1d10'},
  {l: 'Músculos e Cérebro', p: 81, se: E_('Guerrilheiro', 2), al: AT, atr: 'SAB'},
  {l: 'Potencializador', p: 82, se: E_('Guerrilheiro', 7), al: AT, cr: s => exNv(s, 'Guerrilheiro') >= 12 ? 18 : 19},
  {l: 'Mestre Arqueiro', p: 80, se: E_('Guerrilheiro', 1), op: 'gArq', r: 'Aptidão Bélica: Mestre Arqueiro', al: a => ehArma(a, 'Arco'), at: 3, dn: 1, g: 'apt'},
  {l: 'Mestre Bárbaro', p: 80, se: E_('Guerrilheiro', 1), op: 'gBar', r: 'Aptidão Bélica: Mestre Bárbaro', al: a => ehArma(a, ...BARB) && !a.dist, at: 1, dn: 3, g: 'apt'},
  {l: 'Mestre Espadachim', p: 80, se: E_('Guerrilheiro', 1), op: 'gEsp', r: 'Aptidão Bélica: Mestre Espadachim', al: a => ehArma(a, 'Daito Katana', 'Katana', 'Rapieira', 'Sabre') && !a.dist, at: 2, dn: 2, g: 'apt'},
  {l: 'Ataque Estável desarmado', p: 80, se: E_('Guerrilheiro', 1), op: 'gDesE', r: 'Desarmado com Ataque Estável', al: PURO, at: 2, dn: 2, g: 'apt'},
  {l: 'Ataque Bruto desarmado', p: 80, se: E_('Guerrilheiro', 1), op: 'gDesB', r: 'Desarmado com Ataque Bruto', al: PURO, at: 1, dn: 3, g: 'apt'},
  {l: 'Lunático', p: 80, se: E_('Guerrilheiro', 1), op: 'luna', r: 'Lunático (1× por turno): −5 para acertar, +10 no dano', al: a => ehArma(a, ...BARB) && !a.dist, at: -5, dn: 10},
  {l: 'Mãos Letais', p: 86, se: E_('Lutador', 2), op: 'letais', r: 'Mãos Letais também sobe o dado em 1 passo (combine com o Narrador)', al: PURO, passo: 1},
  {l: 'Combatente Selvagem', p: 86, se: E_('Lutador', 1), op: 'selvagem', r: 'Voadora ou Golpe Baixo neste ataque', al: DES, ex: '1d6'},
  {l: 'Golpe Brutal', p: 87, se: E_('Lutador', 6), al: CC, nt: s => `no crítico, +${exNv(s, 'Lutador')} de dano`},
  {l: 'Corpo Forjado', p: 88, se: E_('Lutador', 15), al: DES, ex: '1d6'},
  {l: 'Arauto das Sombras', p: 91, se: E_('Ninja', 1), op: 'sombra', r: 'Estado Sombrio (sem luz plena)', al: AT, ex: '1d6 Psíquico'},
  {l: 'Assassinar', p: 92, se: E_('Ninja', 3), op: 'assass', r: 'Assassinar neste ataque (1× por rodada)', al: AT, ex: s => exNv(s, 'Ninja') + 'd4'},
  {l: 'Arauto Mortal', p: 92, se: E_('Ninja', 5), op: 'mortal', r: 'Arauto Mortal: caminho Assassino, em Estado Sombrio', al: AT, at: 3, dn: 5},
  {l: 'Afinidade Ninja', p: 92, se: E_('Ninja', 6), op: 'traje', pad: true, r: 'Usando o traje do Equipamento Ninja', al: a => !!a.w && a.prof, dado: '1d10', cr: 19},
  {l: 'Brutalidade Graciosa', p: 97, se: E_('Okama Kenpo', 2), al: CC, atr: 'PRE'},
  {l: 'Armas de Samurai', p: 108, se: E_('Samurai', 1), al: a => ehArma(a, ...SAMURAI), prof: true, cr: 19, ex: s => { const L = exNv(s, 'Samurai'); return (L >= 10 ? '1d10' : L >= 5 ? '1d8' : '1d6') + ` (${L >= 12 ? 2 : 1}× por turno)`; }},
  {l: 'Promessa Nobre', p: 109, se: E_('Samurai', 3), op: 'vassalo', r: 'Sigo o Caminho do Vassalo', al: a => ehArma(a, ...SAMURAI), at: 2},
  {l: 'Punição do Soberano', p: 109, se: E_('Samurai', 5), op: 'punicao', r: 'Punição do Soberano (Shogun): −5 para acertar, +10 no dano', al: FAV, at: -5, dn: 10},
  {l: 'Desvantagem Favorável', p: 109, se: E_('Samurai', 9), op: 'ronin', qt: () => 5, r: 'Desvantagem Favorável (Ronin): inimigos a até 9 m', al: AT, dn: (s, C, v) => v > 1 ? 2 * v : 0},
  // Estilos Exclusivos
  {l: 'Corte Petulante', p: 'EC11', se: E_('Esgrimista', 1), al: CORT, atr: 'PRE'},
  {l: 'Esgrima Aperfeiçoada', p: 'EC12', se: E_('Esgrimista', 10), al: FAV, dado: '1d12'},
  {l: 'Punho da Vontade', p: 'EC16', se: s => exTipos(s).includes('poder'), al: CC, atr: 'VON'},
  {l: 'Super Hero', p: 'EC20', se: s => exNv(s, 'Herói') >= 7 && !!exT(s).super, al: AT, pos: '1d12'},
  {l: 'Zoan do Usuário Ínsito', p: 'EC32', se: exZoan, al: PURO, passo: 1},
  {l: 'Transformação Diabólica', p: 'EC33', se: s => exNv(s, 'Usuário Ínsito') >= 14 && !!exT(s).transf, al: AT, cr: 18},
  // Treinamentos concluídos
  TR('Guerreiro Treinado', 181, PURO, {dado: '1d4'}),
  {l: 'Punho Bêbado', p: 182, se: s => treinoOk(s, 'Punho Bêbado') && s.conds.includes('Bêbado'), al: PURO, dado: '1d8', atrDn: 'DES', nt: 'com vantagem'},
  TR('Arqueiro Treinado', 183, a => ehArma(a, 'Arco') && !a.estil, {prof: true, dado: '1d10', nt: 'alcance 36/45 m; ignora meia-cobertura e cobertura de três quartos'}),
  TR('Estilingueiro Treinado', 184, a => ehArma(a, 'Estilingue') && a.estil, {prof: true, dado: '1d10', nt: 'dano do tipo que quiser; ignora meia-cobertura e cobertura de três quartos'}),
  TR('Bombardeador', 183, a => ehArma(a, 'Canhão', 'Bazuca'), {prof: true}),
  TR('Combatente Exótico', 183, a => ehArma(a, 'Chicote', 'Mangual', 'Naginata', 'Zarabatana'), {prof: true, nt: 'vantagem no primeiro ataque depois da iniciativa'}),
  TR('Combatente Versátil', 183, a => !!a.w && a.w.cat === 'Fogo', {prof: true}),
  TR('Espadachim Treinado', 184, a => CORT(a) && !ehArma(a, 'Machado Grande'), {prof: true}),
  TR('Ceifador', 185, a => ehArma(a, 'Foice'), {prof: true, nt: 'crítico natural corta uma cabeça ou causa +2d10; ação bônus: outro ataque, Contundente'}),
  TR('Guerreiro Atroz', 185, a => ehArma(a, 'Martelo de Guerra'), {prof: true, nt: (s, C) => `19 ou 20 no dado: Salvaguarda de CON CD ${C.cd} ou Atordoado`}),
  TR('Lutar com Machado', 185, a => ehArma(a, 'Machado', 'Machado Grande'), {prof: true}),
  TR('Lutar com Machado', 185, a => a.arr && ehArma(a, 'Machado'), {ex: '1d6'}),
  TR('Lutar com Machado', 185, a => ehArma(a, 'Machado Grande') && !a.arr, {nt: 'ação bônus: ataque em círculo de 1,5 m, só com o dano da arma'}),
  TR('Lanceiro Treinado', 186, a => ehArma(a, 'Lança', 'Tridente'), {prof: true}),
  TR('Lanceiro Treinado', 186, a => ehArma(a, 'Lança', 'Tridente') && !a.arr, {nt: 'ação bônus: outro ataque, Contundente'}),
  TR('Lanceiro Treinado', 186, a => a.arr && ehArma(a, 'Lança', 'Tridente'), {atr: 'DES', ex: (s, C, v, a) => '1' + a.dado.replace(/^\d+/, '') + ' Perfurante'}),
  TR('Combatente Ardiloso', 186, a => ehArma(a, 'Adaga', 'Kunai', 'Kogatana') && !a.dist, {cr: 18, nt: 'ação bônus: um ataque extra'}),
  TR('Espadachim Negro', 186, a => ehArma(a, 'Espada Montante', 'Naginata'), {prof: true, nt: 'ação bônus: ataque em círculo de 1,5 m, só com o dano da arma'}),
  TR('Pequeno Gigante', 187, AT, {dado: '1d12'}),
  TR('Guerreiro Nato', 187, CC, {dado: '1d12', at: 1}),
  TR('Expertise Cultural', 187, a => ehArma(a, 'Tridente'), {prof: true}),
  {l: 'Expertise Cultural', p: 187, se: s => treinoOk(s, 'Expertise Cultural'), op: 'submerso', r: 'Estou submerso (+2 corpo a corpo)', al: CC, at: 2},
  {l: 'Corpo Magro', p: 179, se: s => (trT(s, 'Controle Corporal') || {}).forma === 'magro' && /Zoan/.test(s.akuma.tipo) && s.akuma.tem, al: AT, at: 1},
  {l: 'Combate Aéreo', p: 180, se: s => trLig(s, 'Especialista em Combate Aéreo'), al: AT, nt: 'com vantagem (no ar)'},
  {l: 'Combatente Montado', p: 179, se: s => trLig(s, 'Combatente Montado'), al: CC, nt: 'vantagem contra quem está a pé e é menor que a montaria'},
  {l: 'Resistência à Kairoseki', p: 180, se: s => trKairo(s) === 1, al: AT, nt: 'no máximo 2 ataques por rodada (kairoseki)'},
  // Haki, espécie, fruto, maestria e singularidade
  {l: 'Previsão (Haki da Observação)', p: 238, se: (s, C) => talF(s, C, 'Previsão'), al: AT, at: (s, C) => talF(s, C, 'Previsão')},
  {l: 'Endurecimento Ofensivo', p: 236, se: (s, C) => talF(s, C, 'Endurecimento Ofensivo') === 1, al: AT, dn: 1},
  {l: 'Endurecimento Ofensivo', p: 236, se: (s, C) => talF(s, C, 'Endurecimento Ofensivo') > 1, al: AT, ex: (s, C) => talF(s, C, 'Endurecimento Ofensivo') === 3 ? '1d6' : '1d4'},
  {l: 'Destruição Interna', p: 237, se: (s, C) => talF(s, C, 'Destruição Interna'), al: AT, nt: 'o dano vira Verdadeiro'},
  {l: 'Heat', p: 25, se: s => ehEsp(s, 'Lunarianos'), op: 'heat', r: 'Heat neste ataque (1× por rodada)', al: AT, ex: '1d10 de Fogo'},
  {l: 'Electro', p: 28, se: s => ehEsp(s, 'Minks'), op: 'electro', r: 'Electro neste ataque (1× por rodada)', al: AT, ex: '1d10 Elétrico'},
  {l: 'Potencializador Ofensivo', p: 210, se: s => s.akuma.tem && s.akuma.mps.some(m => /Potencializador Ofensivo/i.test(m.n || '')), op: 'mpOf', r: 'Potencializador Ofensivo neste ataque (1× por rodada)', al: AT, ex: '1d10 do fruto'},
  {l: 'Chifre/Garra', p: 218, se: s => s.akuma.tem && (s.akuma.tracos || []).includes('Chifre/Garra'), op: 'garra', r: 'Chifre ou Garra neste ataque (1× por turno)', al: DES, ex: '1d6 (Cortante ou Perfurante)'},
  {l: 'Ambição Gotejante', p: 128, se: s => maeTem(s, 'Soberano'), op: 'gotej', r: 'Tenho o traço Ambição Gotejante (Soberano)', al: CC, dn: (s, C) => C.A.VON.m},
  {l: 'Indomável', p: 163, se: s => indHab(s, 'Indomável'), op: 'indom', r: 'Estou agarrado (Indomável)', al: AT, ex: (s, C, v, a) => '1' + a.dado.replace(/^\d+/, '')}
];
/* ---------- armas do inventário ---------- */
// acha a arma do livro pelo começo do nome: "Katana do meu pai" é Katana; "Bastão de Fumaça" é equipamento, não Bastão
function armaDoNome(n, mun) {
  const x = nrm(n); if (!x || DATA.equipamentos.some(e => nrm(e.nome) === x)) return null;
  let r = null, t = 0;
  for (const w of DATA.armas) {
    if ((w.cat === 'Munição') !== !!mun) continue;
    for (const v of [w.nome, ...w.nome.split('/')].map(nrm)) if (v.length > t && (x === v || x.startsWith(v + ' ') || (mun && x === v + 's'))) { r = w; t = v.length; }
  }
  return r;
}
const temQtd = i => i.qtd === '' || i.qtd == null || num(i.qtd) > 0;
const MUN_DE = {'Arco/Estilingue': ['Flecha'], Pistola: ['Munição Perfurante', 'Munição Esférica', 'Munição de Kairoseki'], Mosquete: ['Munição Perfurante', 'Munição Esférica', 'Munição de Kairoseki'], 'Canhão/Bazuca': ['Bola de Chumbo', 'Bola Explosiva'], Zarabatana: ['Dardo']};
// armas de área: o alvo faz Salvaguarda de DES CD 16, sem jogada de ataque (p253–254)
const AREA_ARMA = {Escopeta: ['3d8 Contundente', 'cone de 3 m; sucesso evita tudo'], Metralhadora: ['4d6 Perfurante', 'cone de 6 m; sucesso sofre metade'], Dinamite: ['3d6 Fogo', 'raio de 1,5 m; sucesso sofre metade']};
const GANGSTER = {Escopeta: ['3d8 Contundente', 'cone de 4,5 m; sucesso sofre metade (Gangster, p184)'], Metralhadora: ['4d6 Perfurante', 'cone de 9 m; sucesso sempre sofre metade (Gangster, p184)']};
const danoDe = t => { const m = /^(\d+d\d+|\d+)\s*(.*)$/.exec(t || ''); return m ? [m[1], m[2]] : ['', t || '']; };
function profArma(s, w) {
  const CAT = {Cortantes: 'Armas Cortantes', Fogo: 'Armas de Fogo', Especiais: 'Armas Especiais', Marciais: 'Armas Marciais'};
  for (const c of s.classes) {
    const e = (EST[c.est] || {}).equipProf || '', x = ' ' + nrm(e) + ' ';
    if (e.includes(CAT[w.cat]) || w.nome.split('/').some(v => x.includes(' ' + nrm(v) + ' '))) return c.est;
  }
  return '';
}
function basesAtk(s) {
  const L = [{k: 'desarmado', nome: 'Ataque desarmado', des: true, dist: false, fav: !!s.corporal, prof: true, tipo: 'Contundente', dado: '1', atrs: ['FOR'], pr: [], nt: []}], visto = new Set();
  const A = exNv(s, 'Herói') && exTipos(s).includes('arma') ? exE(s).arma : '', sag = ARMA_SAGRADA[A];
  if (sag) { const w = DATA.armas.find(x => x.nome === sag.armas[0]); L.push({k: 'arma-sagrada', nome: A + ' (Arma Sagrada)', w, sag, fav: true, prof: true, dist: !!sag.dist, dado: sag.dano, tipo: sag.tipo, atrs: ['FOR', ...(sag.dist ? ['DES'] : [])], pr: [A === 'Escudo' ? 'duas mãos, pesada' : '', 'ignora resistências'].filter(Boolean), nt: []}); }
  if (exDiab(s).includes('Objeto Infundido')) L.push({k: 'objeto-infundido', nome: 'Objeto Infundido', obj: true, fav: false, prof: true, dist: false, dado: '2d8', tipo: '', atrs: ['VON'], pr: [exNv(s, 'Usuário Ínsito') >= 8 ? 'sem custo' : '2 PP até o fim do encontro'], nt: []});
  const mun = s.inv.filter(temQtd).map(i => armaDoNome(i.nome, true)).filter(Boolean);
  for (const it of s.inv) {
    const w = temQtd(it) && armaDoNome(it.nome), k = w && atkK(it.nome); if (!w || visto.has(k)) continue; visto.add(k);
    if (AREA_ARMA[w.nome]) { const gg = w.nome !== 'Dinamite' && treinoOk(s, 'Gangster');
      L.push({k, nome: it.nome, w, area: gg ? GANGSTER[w.nome] : AREA_ARMA[w.nome], pr: [gg ? w.prop + ' (ignora recarga: Gangster)' : w.prop], nt: []}); continue; }
    const estil = /estilingue/.test(nrm(it.nome)) && (!/arco/.test(nrm(it.nome)) || (treinoOk(s, 'Estilingueiro Treinado') && !treinoOk(s, 'Arqueiro Treinado')));
    const dist = w.cat === 'Fogo' || /^Distância/.test(w.prop), ac = /Acuidade/.test(w.prop), marc = w.cat === 'Marciais';
    const a = {k, nome: it.nome, w, estil, marc, des: marc, dist, fav: s.armaFav === w.nome || (marc && !!s.corporal), prof: !!profArma(s, w) || trProfArma(s, w), atrs: dist ? ['DES'] : ac ? ['FOR', 'DES'] : ['FOR'], pr: [w.prop === '-' ? '' : w.prop].filter(Boolean), nt: []};
    if (MUN_DE[w.nome]) {
      const ok = estil ? [] : mun.filter(m => MUN_DE[w.nome].includes(m.nome)), m = ok.sort((x, y) => mediaDado(danoDe(y.dano)[0]) - mediaDado(danoDe(x.dano)[0]))[0] || (estil ? null : DATA.armas.find(x => x.nome === MUN_DE[w.nome][0]));
      a.mun = m ? m.nome : 'pedras e objetos'; [a.dado, a.tipo] = m ? danoDe(m.nome === 'Bola Explosiva' ? '3d10 Contundente' : m.dano) : ['1d4', 'à escolha'];
      a.nt.push(estil ? 'o Narrador define 1d4, 1d6 ou 1d8 pela munição' : `com ${a.mun}${ok.length ? '' : ' (não está no inventário)'}`);
      if (a.mun === 'Bola Explosiva') a.nt.push('explode: mais 3d6 de Fogo em 1,5 m, Salvaguarda de DES CD 16 para metade');
    } else if (marc) { a.dado = ''; a.tipo = w.dano; } else [a.dado, a.tipo] = danoDe(w.dano);
    const v = /Versátil \((\d+d\d+)\)/.exec(w.prop); if (v) a.dado2 = v[1];
    L.push(a);
    if (/Arremesso/.test(w.prop) || (ehArma(a, 'Tridente') && treinoOk(s, 'Lanceiro Treinado'))) L.push({...a, k: k + '-arr', nome: it.nome + ' (arremesso)', arr: true, dist: true, dado2: '', pr: [(ehArma(a, 'Lança', 'Tridente') && treinoOk(s, 'Lanceiro Treinado') ? 'distância 9/15 metros' : (/Arremesso \(([^)]+)\)/.exec(w.prop) || [])[1]) || ''], nt: []});
  }
  return L;
}
/* ---------- a conta ---------- */
function calcAtaques(s, C) {
  const K = s.atk || {}, O = K.o || {}, M = a => C.A[a].m, B = basesAtk(s), cg = temHB(s, 'Corpo de Guerreiro');
  const val = (x, v, a) => typeof x === 'function' ? x(s, C, v, a) : x;
  const ativas = REGRAS_ATK.filter(r => r.se(s, C)).map(r => {
    let v = r.op ? opcAtk(s, r) : true; if (r.qt) v = Math.max(0, Math.min(r.qt(s), Math.floor(num(v))));
    return {r, v};
  });
  C.atkOps = ativas.filter(x => x.r.op);
  const d20 = [...(C.exD20 ? [pt('exaustão', C.exD20, 37)] : []), ...indD20(s, 'atk')];
  const calcula = a => {
    const o = O[a.k] || {}, P = {at: [], dn: []}, ex = [], g = {}; let cr = 20, atrDn = '';
    if (a.area) return Object.assign(a, {atk: null, acerto: 'DES CD 16', dano: a.area[0], parts: [], crit: '', nt: [a.area[1]]});
    const vale = x => x.v && (x.r.sel ? x.v === a.k : x.r.al(a, x.v)) && !(x.r.sel && !x.r.sel(a)), R = ativas.filter(vale);
    if (R.some(x => x.r.prof) || a.fav) a.prof = true;
    if (o.p !== undefined) a.prof = !!o.p;
    // regras que dependem da proficiência são conferidas de novo
    const RR = ativas.filter(vale);
    const atrs = [...a.atrs, ...(a.fav ? [C.prim] : []), ...RR.filter(x => x.r.atr).map(x => x.r.atr)];
    a.atr = atrs.reduce((x, y) => M(y) > M(x) ? y : x);
    const dd = [];
    const veste = d0 => {
      let d = d0;
      if (a.k === 'desarmado' && cg) { d = maiorDado(d, (DATA.ataqueDesarmado.faixas.find(f => Math.min(C.N, 20) >= f.de && Math.min(C.N, 20) <= f.ate) || {}).dado || '1d4'); dd.push('Corpo de Guerreiro (p38)'); }
      if (a.marc) { d = sobeDado(C.dadoDes, 1); dd.push('dado desarmado + 1 passo (p252)'); }
      for (const {r} of RR) if (r.dado && maiorDado(d, r.dado) !== d) { d = r.dado; dd.push(`${r.l} (${pgTx(r.p)})`); }
      for (const {r} of RR) if (r.passo) { const n = sobeDado(d, r.passo); if (n !== d) dd.push(`${r.l}: +1 passo (${pgTx(r.p)})`); d = n; }
      return d;
    };
    a.dado = veste(a.dado);
    if (a.k === 'desarmado') C.dadoDes = RR.some(x => x.r.op === 'letais') && PASSO_DADO.includes(a.dado) ? veste0(a.dado) : a.dado;
    for (const {r} of RR) if (r.pos && maiorDado(a.dado, r.pos) !== a.dado) { a.dado = r.pos; dd.push(`${r.l} (${pgTx(r.p)})`); }
    let d2 = ''; if (a.dado2) { const n = dd.length; d2 = veste(a.dado2); dd.length = n; for (const {r} of RR) if (r.pos) d2 = maiorDado(d2, r.pos); }
    P.at.push(pt('mod. ' + a.atr, M(a.atr), 290)); if (a.prof) P.at.push(pt('proficiência', C.prof, 251));
    for (const {r, v} of RR) {
      if (r.atrDn && M(r.atrDn) > M(a.atr)) atrDn = r.atrDn;
      if (r.cr) cr = Math.min(cr, val(r.cr, v, a));
      if (r.ex) ex.push([val(r.ex, v, a), r]);
      if (r.nt) a.nt.push(val(r.nt, v, a));
      for (const t of ['at', 'dn']) {
        const n = r[t] ? val(r[t], v, a) : 0; if (!n) continue; const p = pt(r.l, n, r.p);
        if (r.g) { const ja = g[r.g + t]; if (ja) { if (ja.v < n) Object.assign(ja, p); continue; } g[r.g + t] = p; }
        P[t].push(p);
      }
    }
    if (a.sag) {
      const H = exNv(s, 'Herói'), e = exE(s);
      if (a.sag.atk) P.at.push(pt('Arma Sagrada', a.sag.atk, 'EC18')); if (a.sag.dn) P.dn.push(pt('Arma Sagrada', a.sag.dn, 'EC18'));
      if (exT(s).sint) P.dn.push(pt('Sintonia', C.prof, 'EC19'));
      if (e.arma === 'Lança' && H >= 10) cr = Math.min(cr, H >= 15 ? 17 : 18); else if (e.sup15 === 'Lança' && H >= 15) cr = Math.min(cr, 18);
    }
    P.at.push(...d20); if (num(o.a)) P.at.push(pt('outros', num(o.a)));
    const od = String(o.d ?? '').trim().replace(/^\+\s*/, ''), fixo = /^[-−]?\d+$/.test(od); if (fixo && +od.replace('−', '-')) P.dn.push(pt('outros', +od.replace('−', '-')));
    const mm = M(atrDn || a.atr), soFixo = a.dado === '1'; P.dn.unshift(pt('mod. ' + (atrDn || a.atr), soFixo ? Math.max(0, mm) : mm, 290));
    const fx = soma(P.dn), escreve = d => d === '1' ? String(Math.max(1, 1 + fx)) : d + (fx ? ' ' + sg(fx) : '');
    const EX = [...ex.map(x => x[0]), ...exDanoAtaque(s, !!a.des)]; if (od && !fixo) EX.push(od);
    a.atk = soma(P.at); a.acerto = sg(a.atk); a.base = escreve(a.dado); a.extra = EX.join(' + '); a.dano = a.base + (a.extra ? ' + ' + a.extra : '');
    if (d2 && d2 !== a.dado) a.nt.unshift('com as duas mãos: ' + escreve(d2));
    a.crit = cr < 20 ? cr + '–20' : ''; a.P = P; a.dd = dd;
    if (/Pesada/.test((a.w || {}).prop || '') && ['Miúdo', 'Pequeno'].includes(s.tamanho)) a.nt.push('desvantagem: arma Pesada para o seu tamanho (p251)');
    if (!a.prof) a.nt.push('sem proficiência');
    a.src = `Acerto: ${partsTxt(P.at)}. Dano: ${a.dado}${dd.length ? ' [' + dd.join('; ') + ']' : ''} · ${partsTxt(P.dn)}${ex.length ? ' · ' + ex.map(([t, r]) => `+${t} ${r.l} (${pgTx(r.p)})`).join(' · ') : ''}.`;
    return a;
  };
  // Mãos Letais é lida como "igual a uma arma marcial": não conta duas vezes quando há arma marcial na mão
  const veste0 = d => PASSO_DADO[Math.max(0, PASSO_DADO.indexOf(d) - 1)];
  const L = B.map(calcula);
  // o arremesso só ganha linha própria quando os números mudam
  C.ataques = L.filter(a => !a.arr || (x => x.atk !== a.atk || x.dano !== a.dano)(L.find(y => y.k === a.k.slice(0, -4))));
  const d = L[0];
  C.desarmado = {atk: d.atk, dano: d.base, extra: d.extra, atr: d.atr, fonte: cg ? 'Corpo de Guerreiro p38' : 'p290'};
  C.nAtaques = atkQtd(s);
}
// jogadas de ataque na ação Atacar: Ataque Extra não soma entre Estilos, vale o maior
function atkQtd(s) {
  let n = exAtaques(s);
  for (const c of s.classes) {
    const L = num(c.nivel), e = EST[c.est] || {}; if (L < 7 || !(c.est === 'Ninja' || (e.caracteristicas || []).some(x => x.nome === 'Ataque Extra'))) continue;
    n = Math.max(n, 2 + (L >= 19 ? {Atirador: 2, Brutamontes: 1, Aventureiro: 1}[c.est] || 0 : 0));
  }
  return n;
}
/* Ataque digitado que é cópia automática antiga (mesmo nome, dano e propriedades do livro) fica escondido enquanto o
   calculado for igual ou melhor. Se alguém mudou o texto ou aumentou o bônus, ele aparece. Nada é apagado. */
function armaCopia(x) {
  const a = C.ataques.find(y => nrm(y.nome) === nrm(x.nome)), b = String(x.bonus || '').trim(); if (!a || !/^[+-]?\d+$/.test(b)) return false;
  if (a.sag || a.obj) return +b <= a.atk && /^(Arma Sagrada|Objeto Infundido)$/.test(a.sag ? 'Arma Sagrada' : a.nome) && exArmas(S, C).some(y => y.nome === x.nome && y.dano === x.dano && y.props === x.props);
  return !!a.w && x.nome === a.w.nome && (x.dano === a.w.dano || x.dano === a.w.danoNota) && x.props === a.w.prop && (a.area || +b <= a.atk);
}

/* ---------- tela ---------- */
function atkOpcoes() {
  const um = ({r, v}) => {
    const P = 'atk.t.' + r.op, d = `data-p="${P}" data-r`;
    if (r.qt) return `<label class="atqsel">${esc(r.r)} ${pg(r.p)}<input type="number" ${d} min="0" max="${r.qt(S)}" value="${v || ''}" placeholder="0"></label>`;
    if (r.sel || r.lst) {
      const L = r.lst || [['', '— escolha —'], ...C.ataques.filter(a => !a.area && !a.arr && r.sel(a)).map(a => [a.k, a.nome])];
      return `<label class="atqsel">${esc(r.r)} ${pg(r.p)}<select ${d}>${L.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
    }
    return `<label class="tog chk ${v ? 'on' : ''}"><input type="checkbox" ${d} ${v ? 'checked' : ''}> ${esc(r.r)}</label>`;
  };
  const S1 = C.atkOps.filter(x => !x.r.qt && !x.r.sel && !x.r.lst), S2 = C.atkOps.filter(x => x.r.qt || x.r.sel || x.r.lst);
  if (!C.atkOps.length) return '';
  return `<h3>Situações e escolhas <small>ligue o que vale agora; os ataques mudam na hora</small></h3>${S2.length ? `<div class="row">${S2.map(um).join('')}</div>` : ''}${S1.length ? `<div class="cgrid">${S1.map(um).join('')}</div>` : ''}`;
}
function atkCartao(a) {
  const P = 'atk.o.' + a.k, t = [a.tipo, ...a.pr].filter(Boolean).join(' · ');
  return `<div class="exr atq"><div class="exh"><b>${esc(a.nome)}</b>${a.fav ? '<span class="chip plain">favorita</span>' : ''}<button class="del" data-act="atkOff" data-n="${esc(a.k)}" aria-label="Esconder ${esc(a.nome)}" title="Esconder">×</button></div>
    <div class="atqn"><span><small>${a.area ? 'Salvaguarda' : 'Acerto'}</small><b>${cv('aqA' + a.k, a.acerto)}</b></span><span><small>Dano</small><b>${cv('aqD' + a.k, a.dano)}</b></span>${a.crit ? `<span><small>Crítico</small><b>${a.crit}</b></span>` : ''}</div>
    ${t ? `<small>${esc(t)}</small>` : ''}${a.nt.length ? `<small>${esc(a.nt.join(' · '))}</small>` : ''}
    ${a.area ? '' : `<details class="atqd"><summary>De onde vem e ajustes</summary><small data-k="aqS${esc(a.k)}">${esc(a.src)}</small>
      <div class="row"><label>Outros no acerto${inp(P + '.a', 'number')}</label><label>Outros no dano${inp(P + '.d', 'text', 'placeholder="2 ou 1d6"')}</label></div>
      ${a.w && !a.sag ? `<label class="chk"><input type="checkbox" data-p="${P}.p" data-r ${a.prof ? 'checked' : ''}> proficiente com esta arma</label>` : ''}</details>`}</div>`;
}
function vAtaques() {
  const off = (S.atk || {}).off || [], L = C.ataques.filter(a => !off.includes(a.k)), esco = C.ataques.filter(a => off.includes(a.k));
  const M = S.armas.map((a, i) => [a, i]).filter(([a]) => !armaCopia(a)), dup = M.some(([x]) => x.nome && C.ataques.some(a => nrm(a.nome) === nrm(x.nome)));
  const favs = [...new Set([...S.classes.flatMap(c => favoritasDe(c.est)).filter(n => n !== 'Corporal'), ...C.ataques.filter(a => a.w && !a.sag).map(a => a.w.nome), ...trFavs(S), S.armaFav].filter(Boolean))];
  return `<section class="p c12" id="sec-atq"><h2>Ataques ${pg(290)} <small>${C.nAtaques > 1 ? C.nAtaques + ' ataques na ação Atacar · ' : ''}calculados pelas suas habilidades e pelas armas do inventário</small></h2>
    <div class="row"><label style="flex:1 1 200px">Arma favorita ${pg(37)}${sel('armaFav', [['', '— nenhuma —'], ...favs], 'data-r')}</label><label class="chk" style="flex:1 1 220px;align-self:end">${inp('corporal', 'checkbox', 'data-r')} Arma favorita: corpo (usa o atributo primário)</label></div>
    <div class="exg">${L.map(atkCartao).join('')}</div>
    ${esco.length ? `<p class="note">Escondidos: ${esco.map(a => `<button class="sm ghost" data-act="atkOn" data-n="${esc(a.k)}">Mostrar ${esc(a.nome)}</button>`).join(' ')}</p>` : ''}
    ${C.ataques.some(a => a.w) ? '' : '<p class="note">Pegue uma arma na aba Inventário e o ataque dela aparece aqui.</p>'}
    ${atkOpcoes()}
    <h3>Outros ataques <small>digitados por você; a ficha não mexe neles</small></h3>
    ${M.length ? `<div class="scroll"><table><thead><tr><th>Ataque</th><th>Bônus</th><th>Dano</th><th>Propriedades</th><th></th></tr></thead><tbody>
    ${M.map(([, i]) => `<tr>${['nome', 'bonus', 'dano', 'props'].map(k => `<td>${inp('armas.' + i + '.' + k, 'text', `style="min-width:${k === 'nome' || k === 'props' ? 140 : 70}px" aria-label="${k}"`)}</td>`).join('')}<td><button class="del" data-act="rmArma" data-i="${i}" aria-label="Remover ataque">×</button></td></tr>`).join('')}
    </tbody></table></div>` : ''}${dup ? '<p class="note">Um ataque digitado tem o mesmo nome de um calculado. Se for o mesmo, apague o digitado no ×.</p>' : ''}
    <button class="sm ghost" data-act="addArma" style="margin-top:6px">+ Ataque</button></section>`;
}
