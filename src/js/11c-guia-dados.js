/* ================= DADOS DO GUIA DE CRIAÇÃO =================
   Tirados do Livro do Jogador 2.1, com a página. Só o que o data.js não traz em forma de lista. */
// variantes que o livro manda escolher, com o que muda nos números (Celestiais p18, Humanos p22–24, Minks p28, Povo do Mar p30)
const VAR_ESP = {
  Celestiais: {Birkans: {per: {Atuação: 5}}, Shandians: {per: {Atletismo: 5}}, Skypeans: {per: {Persuasão: 5}}},
  Humanos: {'Humanos Comuns': {exp: 1}, Humanozarrões: {tam: 'Grande', salv: {FOR: 2}}, 'Tribo Braços Longos': {per: {Prestidigitação: 2}}, 'Tribo Kujas': {}, 'Tribo Pernas Longas': {desl: 12}, 'Tribo Pescoço de Cobra': {}, 'Tribo dos 3 Olhos': {escolhe: ['Haki', 'Sobrenatural', 'Sorte']}},
  Minks: {Ágeis: {desl: 12}, Meãos: {desl: 18}, Robustos: {desl: 12}},
  'Povo do Mar': {'Homem-Peixe': {}, Sireno: {nado: 18}}
};
// Aspectos Humanos (p22): uma falha de caráter; ou a regra opcional
const FALHAS_HUMANAS = [['Ganância', 'Ganância'], ['Gula', 'Gula'], ['Inveja', 'Inveja'], ['Ira', 'Ira'], ['Luxúria', 'Luxúria'], ['Preguiça', 'Preguiça'], ['Orgulho', 'Orgulho'], ['opcional', 'Nenhuma (regra opcional: só 1 perícia da espécie)']];
const CAMINHOS = ['Companheirismo', 'Força', 'Enganação'].flatMap(f => ['Conhecimento', 'Liberdade', 'Poder'].map(t => `${t} ${f === 'Companheirismo' ? 'pelo' : 'pela'} ${f}`)); // p161
const SEM_RARAS = ['Haki', 'Sobrenatural', 'Sorte'];
// equipamento inicial de cada Estilo: opções de armas + dados de Bellys (× 1000)
const MUN = ['Munição Esférica', 80], MARCIAL = {cat: 'Marciais', n: 1};
const EQ_ESTILO = {
  Atirador: {op: [[['Pistola', 2], MUN], [['Mosquete', 1], MUN]], d: [5, 10]},
  Aventureiro: {op: [[['Pistola', 1], MUN, ['Chicote', 1], ['Adaga/Kunai', 1]]], d: [10, 10]},
  Brutamontes: {op: [[['Kanabo/Tacape', 1]]], d: [6, 10]},
  'Carateca Homem-Peixe': {op: [MARCIAL, 40000], d: [15, 10]},
  Ciborgue: {op: [[['Combustível de Motor', 20]]], d: [10, 10]},
  Espadachim: {op: [[['Sabre', 2]], [['Katana', 2]]], d: [5, 10]},
  Guerrilheiro: {op: [[['Pistola', 2], MUN], [['Mosquete', 1], MUN], {cat: 'Cortantes', n: 2}], d: [5, 10]},
  Lutador: {op: [MARCIAL, 40000], d: [15, 10]},
  Ninja: {op: [[['Katana', 1], ['Adaga/Kunai', 5], ['Shuriken', 30]]], d: [6, 10]},
  'Okama Kenpo': {op: [MARCIAL, 40000], d: [15, 10]},
  Rokushiki: {op: [MARCIAL, 40000], d: [15, 10]},
  Samurai: {op: [[['Katana', 2]]], d: [7, 10]},
  // Estilos Exclusivos (EC4, EC10, EC15, EC23, EC30); mais = Bellys que vêm junto com os itens
  'Black Leg': {op: [[['Roupa de Gala', 1]]], mais: 90000, d: [15, 10]},
  Esgrimista: {op: [[['Rapieira', 1], ['Roupa de Gala', 1]], [['Katana', 1], ['Roupa de Gala', 1]]], d: [5, 10]},
  Herói: {op: [], d: [12, 10]},
  Solfista: {op: [[['Instrumento Musical', 1], ['Shikomizue', 1]]], d: [5, 10]},
  'Usuário Ínsito': {op: [], d: [12, 10]}
};
// arma favorita (p37): nomes do livro ou {cat}; "Corporal" = os próprios golpes
const FAVORITA = {
  Atirador: ['Pistola', 'Mosquete'], Aventureiro: ['Chicote', 'Pistola'],
  Brutamontes: ['Kanabo/Tacape', 'Machado Grande', 'Martelo de Guerra', 'Espada Montante', 'Corporal'],
  'Carateca Homem-Peixe': ['Tridente', 'Corporal'], Ciborgue: ['Canhão/Bazuca', 'Escopeta', 'Metralhadora'],
  Espadachim: [{cat: 'Cortantes'}], Guerrilheiro: [{cat: '*'}, 'Corporal'], Lutador: [{cat: 'Marciais'}, 'Corporal'],
  Ninja: ['Katana', 'Adaga/Kunai', 'Shuriken', 'Foice', 'Arco/Estilingue'], 'Okama Kenpo': [{cat: 'Marciais'}, 'Corporal'],
  Rokushiki: ['Adaga/Kunai', 'Katana', 'Bastão', 'Corporal'],
  Samurai: ['Arco/Estilingue', 'Daito Katana', 'Foice', 'Kanabo/Tacape', 'Katana', 'Lança', 'Nodachi', 'Pistola', 'Shikomizue'],
  'Black Leg': ['Corporal'], Herói: ['Corporal'], 'Usuário Ínsito': ['Corporal'],
  Esgrimista: ['Rapieira', 'Shikomizue', 'Katana'], Solfista: ['Rapieira', 'Shikomizue', 'Katana']
};
// Deus da Arma: a favorita é a Arma Sagrada (EC17)
const favoritasDe = est => (est === 'Herói' && exTipos(S).includes('arma') && ARMA_SAGRADA[exE(S).arma] ? ARMA_SAGRADA[exE(S).arma].armas : FAVORITA[est] || []).flatMap(x => typeof x === 'string' ? [x] : DATA.armas.filter(a => a.cat !== 'Munição' && (x.cat === '*' || a.cat === x.cat)).map(a => a.nome));
// benefícios de 1º nível de cada profissão (p133–134): 2 perícias da lista + ferramentas
const PROF1 = {
  Adestrador: ['Acrobacia, Atuação, Intuição, Percepção, Persuasão, Sobrevivência', '1 Mochila Pequena; 30 Ração para Animais; 1 Livros de veterinária, nutrição e treinamento animal; 1 Chicote; 1 Apito; 1 Kit Médico; 3 Kit de Primeiros Socorros'],
  Arqueólogo: ['História, Intuição, Investigação, Percepção, Persuasão, Sobrevivência', '1 Mochila Pequena; 1 Lanterna; 1 Corda; 1 Tenda; 1 Livros de história, geografia e culturas antigas; 1 Chicote; 1 Porta-mapas; 1 Caderno e caneta; 1 Kit de Escalada'],
  Botânico: ['História, Intuição, Investigação, Natureza, Percepção, Sobrevivência', '1 Mochila Pequena; 1 Lupa de análise; 1 Ferramentas de coleta de plantas; 1 Livros de botânica e ecossistemas; 5 Frasco de armazenamento; 1 Estilete de poda'],
  'Caçador de Recompensas': ['Furtividade, Intimidação, Investigação, Percepção, Persuasão, Sobrevivência', '1 Mochila Pequena; 1 Livros de comportamento e temas diversos; 3 Kit de Primeiros Socorros; 2 Corda; 2 Algemas; 1 Bússola ou Log Pose (à sua escolha)'],
  Carpinteiro: ['Acrobacia, Atletismo, História, Investigação, Persuasão, Prestidigitação', '1 Mochila Pequena; 1 Livros de marcenaria; 10 Planta de construção; 1 Serrote; 1 Martelo; 1 Kit de Construção'],
  Cientista: ['Investigação, Intuição, Medicina, Percepção, Prestidigitação, Natureza', '1 Mochila Pequena; 1 Kit Médico; 1 Kit de Pesquisa; 1 Kit de Primeiros Socorros; 1 Kit de Chaves; 1 Kit de Construção; 1 Livros científicos diversos; 1 Mini computador'],
  Contrabandista: ['Enganação, Furtividade, Intimidação, Intuição, Persuasão, Provocação', '1 Mochila Pequena; 1 Capa ou casaco com bolsos falsos; 1 Kit de Falsificação; 1 Registro codificado de contatos; 1 Mapa de rotas clandestinas'],
  Cozinheiro: ['Atuação, Intuição, Persuasão, Prestidigitação, Provocação, Sobrevivência', '1 Mochila Pequena; 1 Livros gastronômicos, receitas e nutrição; 1 Kit de Cozinha; 3 Kit de Temperos; 1 Roupa de Gala'],
  Engenheiro: ['História, Intuição, Investigação, Percepção, Prestidigitação, Sobrevivência', '1 Mochila Pequena; 1 Livros de engenharia mecânica, física e computação; 1 Martelo; 1 Kit de Chaves; 1 Kit de Construção; 1 Mini computador'],
  Espião: ['Enganação, Furtividade, Intuição, Investigação, Percepção, Prestidigitação', '1 Mochila Pequena; 1 Óculos com lente ampliadora; 1 Aparelho de escuta; 1 Caderno criptografado; 1 Kit de Disfarce; 1 Kit para Abrir Cadeado; 1 Kit de Falsificação; 1 Mini câmera'],
  Farmacêutico: ['História, Intuição, Investigação, Medicina, Natureza, Percepção', '1 Mochila Pequena; 1 Kit Médico; 1 Kit de Pesquisa; 1 Kit de Primeiros Socorros; 1 Kit de Herbalismo; 1 Kit de Venenos; 1 Livros de farmácia e biologia química; 1 Conjunto de reagentes básicos'],
  Ferreiro: ['Atletismo, História, Intuição, Investigação, Percepção, Prestidigitação', '1 Mochila Pequena; 1 Livros de metalurgia e armas; 1 Martelo de forja pequeno; 1 Ferramentas de metal; 1 Pedra de amolar; 1 Bigorna pequena; 1 Molde simples'],
  Informante: ['Enganação, Furtividade, Investigação, Intuição, Percepção, Persuasão', '1 Mochila Pequena; 1 Caderno codificado; 1 Mapa da cidade ou região de operação; 1 Ferramentas de comunicação discreta (sinalizadores, apitos, espelhos)'],
  Inventor: ['História, Investigação, Intuição, Natureza, Prestidigitação, Percepção', '1 Mochila Pequena; 1 Kit de Chaves; 1 Kit de Construção; 1 Livros de engenharia criativa; 1 Caixa com peças diversas'],
  Jornalista: ['Enganação, História, Investigação, Intuição, Percepção, Persuasão', '1 Mochila Pequena; 1 Caderno de anotações; 1 Máquina fotográfica portátil; 1 Gravador de voz; 1 Livro de técnicas de entrevista'],
  Médico: ['Intuição, Investigação, Medicina, Percepção, Prestidigitação, Sobrevivência', '1 Mochila Pequena; 1 Livros de anatomia, medicina e bioquímica; 1 Kit Médico; 3 Kit de Primeiros Socorros'],
  Músico: ['Atuação, Enganação, Furtividade, Intimidação, Persuasão, Prestidigitação, Provocação', '1 Mochila Pequena; 1 Livros de canto, instrumentos e partituras; 1 Instrumento Musical'],
  Navegador: ['Enganação, Intuição, Investigação, Percepção, Persuasão, Sobrevivência', '1 Mochila Pequena; 1 Livros de astronomia, geografia e navegação; 1 Bússola, Log Pose ou Log Pose de 3 agulhas (à sua escolha); 1 Compasso; 1 Balestilha; 1 Astrolábio'],
  Psiquiatra: ['Intuição, Investigação, Medicina, Percepção, Persuasão, Provocação', '1 Mochila Pequena; 1 Livros de psicologia, psiquiatria e comportamento humano; 1 Caderno para anotações clínicas; 1 Kit Médico'],
  Timoneiro: ['Atletismo, Atuação, Intuição, Percepção, Persuasão, Prestidigitação', '1 Mochila Pequena; 1 Livros de navegação e comportamento humano; 1 Bússola, Log Pose ou Log Pose de 3 agulhas (à sua escolha); 10 Corda; 1 Tambor']
};
const perDaProf = n => PROF1[n] ? PROF1[n][0].split(', ') : [];
const itensDaProf = n => PROF1[n] ? PROF1[n][1].split('; ').map(t => { const m = t.match(/^(\d+) (.*)$/); return [m[2], +m[1]]; }) : [];
const varDe = s => (VAR_ESP[s.especie] || {})[s.varEsp] || null;
// trecho do livro que descreve a variante escolhida
function textoVariante(esp, v) {
  const t = (ESPC[esp] || {}).texto || '', i = t.indexOf('▸ ' + v + ':'); if (i < 0) return '';
  const resto = t.slice(i + v.length + 3), f = resto.search(/\n▸ /); return (f < 0 ? resto : resto.slice(0, f)).trim();
}

/* ---------- perícias: de onde vem cada proficiência ---------- */
const TODAS_PER = () => PERICIAS.map(p => p[0]);
// "Escolha 2 entre A, B e C" → {n, de}; "Escolha 3 perícias quaisquer" → todas
function leEscolha(t) {
  const n = (String(t || '').match(/Escolha (\d+|uma)/) || [])[1]; if (!n) return null;
  const de = /quaisquer/.test(t) ? TODAS_PER() : TODAS_PER().filter(p => new RegExp('(^|[^\\wÀ-ÿ])' + p + '($|[^\\wÀ-ÿ])').test(t));
  return {n: n === 'uma' ? 1 : +n, de};
}
function fontesPericia(s) {
  const L = [], w = s.wz && !s.wz.velha ? s.wz : null, add = (l, n, de, p) => { if (n && de.length) L.push({l, n, de, p}); };
  const e = EST[s.classes[0].est], comuns = TODAS_PER().filter(p => !SEM_RARAS.includes(p));
  if (e && (!w || w.est)) { const x = leEscolha(e.pericias); if (x) add('Estilo: ' + e.nome, x.n, x.de, e.p); }
  const pf = (s.profissoes[0] || {}).n;
  if (s.semProf) add('Sem profissão (Foco)', 2, comuns, 134); else if (PROF1[pf]) add('Profissão: ' + pf, 2, perDaProf(pf), 133);
  const a = DATA.antecedentes.find(x => x.nome === s.antecedente), xa = a && leEscolha((a.texto.match(/Perícia: [^\n]*/) || [])[0]);
  if (xa) add('Antecedente: ' + a.nome, xa.n, xa.de, a.p);
  if (!w || w.esp) {
    if (s.especie === 'Humanos') add('Espécie: Adaptação', s.falha === 'opcional' ? 1 : 3, comuns, 22);
    if (s.especie === 'Celestiais') add('Espécie: Herança Cultural', 2 - ((s.habs || []).some(h => h.n === 'Haki da Observação Inato') ? 1 : 0), TODAS_PER().filter(p => p !== 'Sobrenatural' && p !== 'Sorte'), 18);
    const v = varDe(s); if (v && v.escolhe) add('Variante: ' + s.varEsp, 1, v.escolhe, 24);
  }
  return L;
}
// encaixa cada perícia marcada numa fonte que a permite (a fonte mais restrita primeiro); o que sobra fica em "fora"
function encaixaPericias(s) {
  const F = fontesPericia(s), tem = TODAS_PER().filter(p => { const x = (s.per || {})[p]; return x && (x.p || x.e); });
  const vagas = F.flatMap((f, i) => Array.from({length: f.n}, () => ({i, per: ''}))).sort((a, b) => F[a.i].de.length - F[b.i].de.length);
  const tenta = (p, visto) => { for (const v of vagas) { if (visto.has(v) || !F[v.i].de.includes(p)) continue; visto.add(v); if (!v.per || tenta(v.per, visto)) { v.per = p; return true; } } return false; };
  const fora = tem.filter(p => !tenta(p, new Set()));
  const fontes = F.map((f, i) => ({...f, tem: vagas.filter(v => v.i === i && v.per).map(v => v.per)}));
  return {fontes, fora, tem: vagas.filter(v => v.per).length, dev: vagas.length};
}

/* ---------- bônus de atributo: cada fonte guarda o que foi escolhido em S.wz.ob ---------- */
const avaDevidos = s => s.classes.reduce((a, c) => a + [4, 8, 12, 16, 20].filter(l => num(c.nivel) >= l).length, 0);
// n = quantas escolhas, v = quanto cada uma soma (duas escolhas no mesmo atributo = +2)
function fontesBonus(s) {
  const ob = (s.wz || {}).ob || {}, L = [];
  if (!s.wz || s.wz.velha) return L;
  if (s.wz.esp) L.push({k: 'esp', l: 'Espécie', n: 2, v: 1, p: (ESPC[s.especie] || {}).p, d: '+1 em dois atributos, ou os dois pontos no mesmo'});
  const a = DATA.antecedentes.find(x => x.nome === s.antecedente), rec = a && (a.texto.match(/Recomendado: ([^\n.]*)/) || [])[1];
  L.push({k: 'ant', l: 'Antecedente', n: 1, v: 2, p: 170, d: '+2 em um atributo à sua escolha' + (rec ? ` (o livro recomenda ${rec})` : '')});
  if (temHB(s, 'Aprimoramento de Atributo')) L.push({k: 'hb', l: 'Aprimoramento de Atributo', n: 2, v: 1, p: 38, d: 'Habilidade Básica: +1 em dois atributos, ou +2 em um'});
  // Mestre do Estilo no 18º nível (Estilos Exclusivos): 6 pontos livres, até 24, e dois atributos até 30
  s.classes.filter(c => estEC(c.est) && num(c.nivel) >= 18).forEach(c => { const m = EST[c.est].caracteristicas.find(x => x.nivel === 18); L.push({k: 'mestre-' + arteSlug(c.est), l: m.nome, n: 6, v: 1, p: m.p, d: '6 pontos livres, até 24; em dois atributos, até 30'}); });
  const nAva = Math.max(avaDevidos(s), ...Object.keys(ob).filter(k => /^ava\d+$/.test(k) && (ob[k] || []).some(Boolean)).map(k => +k.slice(3)), 0);
  for (let i = 1; i <= nAva; i++) L.push({k: 'ava' + i, l: `AVA ${i}º`, n: 2, v: 1, p: (EST[s.classes[0].est] || {}).p, d: 'Aumento no Valor de Atributo: +1 em dois, ou +2 em um'});
  return L.map(f => ({...f, esc: Array.from({length: f.n}, (_, i) => (ob[f.k] || [])[i] || '')}));
}

/* ---------- singularidades e defeitos (regra opcional, p161) ---------- */
function individualidades(s) {
  const E = {Suaves: 1, Médias: 3, Médios: 3, Fortes: 4}, r = {esp: 0, lim: s.variante === 'Clone' ? 8 : 5, espD: 0, falta: 0, nSing: 0, sing: [0, 0, 0], def: [0, 0, 0]};
  const nv = x => /Suaves/.test(x) ? 0 : /Médi/.test(x) ? 1 : 2;
  for (const h of s.habs || []) {
    const m = String(h.cat || '').match(/^(Singularidades|Defeitos) (Suaves|Médias|Médios|Fortes)$/); if (!m) continue;
    if (m[1] === 'Defeitos') { r.def[nv(m[2])]++; r.espD += E[m[2]]; } else { r.sing[nv(m[2])]++; r.esp += E[m[2]]; r.nSing++; }
  }
  const f = r.sing.map((n, i) => Math.max(0, n - r.def[i]));
  // Clone (p32) deixa de escolher 1 Defeito Médio ou até 3 Suaves
  if (s.variante === 'Clone') { if (f[1]) f[1]--; else f[0] = Math.max(0, f[0] - 3); }
  // "Defeitos variáveis" (regra opcional): vale também se os espaços empatarem
  r.falta = r.espD >= r.esp ? 0 : f[0] + f[1] + f[2];
  return r;
}
