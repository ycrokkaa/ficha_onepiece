/* ================= TREINAMENTOS NA CONTA (p176–188) =================
   Um treinamento só mexe na ficha depois de concluído. Cada um guarda o próprio estado em S.treinos[i]:
   on: false = fora da conta · esc, esc2: escolhas · lig: a situação vale agora · usd: usos gastos
   nv: nível em que terminou · forma: forma do Controle Corporal · cop: Técnicas do Copiador · gr: grau da Genialidade · tut: teve tutor
   Os bônus de ataque das armas ficam em 03d-ataques.js. */
const trIgual = (t, n) => { const x = nrm(t.n), y = nrm(n); return x === y || x.startsWith(y + ' apenas'); };
const trFeito = t => num(t.etapas) > 0 && num(t.feitas) >= num(t.etapas);
const trT = (s, n) => (s.treinos || []).find(t => t.on !== false && trFeito(t) && trIgual(t, n));
const trLig = (s, n) => !!(trT(s, n) || {}).lig;
const trEsc = (s, n) => (trT(s, n) || {}).esc || '';
const trBase = n => DATA.treinamentos.find(x => x.pt != null && trIgual({n: x.nome}, n)) || DATA.treinamentos.find(x => x.pt != null && nrm(x.nome) === nrm(n));
// os treinamentos de espécie vêm em ordem, depois do título com o nome da espécie (p187–188)
let TR_ESP = null;
function trEspecie(n) {
  if (!TR_ESP) { TR_ESP = {}; let e = ''; for (const x of DATA.treinamentos) if (x.cat === 'Treinamento de Espécie') { if (x.pt == null) e = x.nome === 'Anão' ? 'Anões' : x.nome; else TR_ESP[nrm(x.nome)] = e; } }
  const b = trBase(n); return b ? TR_ESP[nrm(b.nome)] || '' : '';
}
const trRepete = n => /^(Autoaperfeicoamento|Genialidade Inusitada)/i.test(String(n).normalize('NFD').replace(/[̀-ͯ]/g, ''));
const trDias = t => { const b = trBase(t.n), m = String((b || t).tempo || t.tempo || '').match(/\d+/); return m ? +m[0] : 1; };

/* ---------- o que cada um dá ----------
   r: resumo · au: o que a ficha já aplica · g: Técnicas que ele ensina · ex: explica a coisa que ele libera · nu: números de agora
   u: usos [máximo, descanso] · lig: situação que liga e desliga · esc: escolhas [campo, rótulo, opções] */
const ARMAS_TR = () => DATA.armas.filter(a => ['Cortantes', 'Fogo', 'Especiais', 'Marciais'].includes(a.cat)).map(a => a.nome);
const perTx = (C, n) => `${n} ${sg(C.per[n].t)}`;
const favTx = 'A arma dele também entra na lista de Arma favorita, na aba Ficha.';
const TREINO = {
  'Apostador': {r: 'Antes de saber se a Técnica acertou, aposte num d6. De 1 a 3 ela erra; 4, 5 ou 6 dá 1, 2 ou 3 dados de dano extra, ou devolve 1, 2 ou 3 PP.'},
  'Bom Nadador': {r: 'Nada 15 m, prende a respiração por 10 minutos e luta na água sem penalidade.', fx: s => s.akuma.tem ? '' : 'nado de 15 m'},
  'Corredor': {r: 'Escolha um: ignorar o terreno difícil ou ter deslocamento de 15 m.', esc: [['esc', 'O que você treinou', () => [['longa', 'Longa Distância: deslocamento de 15 m'], ['obst', 'Obstáculos: ignora terreno difícil']]]],
    fx: s => ({longa: 'deslocamento de 15 m', obst: 'aviso de terreno difícil no Deslocamento'})[trEsc(s, 'Corredor')]},
  'Desarmador': {r: 'Uma vez por rodada, troque o dano de um ataque corpo a corpo por um desarme. No crítico natural o alvo perde a arma sem teste.', nu: () => 'O alvo faz Salvaguarda de DES CD 18.'},
  'Improvisador': {r: 'Resolva a falta de um material com algo adaptado, se o Narrador aprovar.', nu: C => `Teste de Sabedoria ${sg(C.A.SAB.m + C.exD20)}.`},
  'Jogador Experiente': {r: 'Lê jogos de azar: percebe trapaça, mede os jogadores e estima chances.', fx: () => 'vantagem em Intuição para jogos de azar'},
  'Ladrão': {r: 'Rouba um objeto sem a vítima notar e acha onde os ladrões se reúnem.', nu: C => `Furtar: ${perTx(C, 'Prestidigitação')} contra CD 16. Achar o ponto dos ladrões: ${perTx(C, 'Percepção')} contra CD 14.`},
  'Genialidade Inusitada': {r: 'Você aprende mais uma Técnica, do Estilo ou da Akuma no Mi. Pode repetir, e o grau define PT e dias.'},
  'Soru': {g: ['Soru'], r: 'Você aprende o Soru do Rokushiki: uma investida que dá +6 m de deslocamento sem sofrer reações, e vantagem no próximo ataque comum.'},
  'Geppo': {g: ['Geppo'], r: 'Você aprende o Geppo do Rokushiki: salta no ar e ganha voo igual ao seu deslocamento por uma rodada.', nu: C => `Voo de ${fmtM(C.desl)}. Se levar dano, Salvaguarda de CON ${sg(C.salv.CON.t)} contra CD ${17 - C.A.CON.m} para não cair.`},
  'Kamie': {g: ['Kamie'], r: 'Você aprende o Kamie do Rokushiki: o corpo fica mole como papel e você tenta esquivar de cada ataque comum com um d20.', nu: C => `Role 1d20 ${sg(C.prof)}: se passar do número que saiu no dado do ataque, você não sofre dano.`},
  'Tekkai': {g: ['Tekkai'], r: 'Você aprende o Tekkai do Rokushiki: endurece o corpo e ganha 6d10 PV temporários contra dano físico, mas não sai do lugar.'},
  'Entusiasta de Plantas': {r: 'Conhece a flora do mundo e pode usar e cultivar Pop Greens.', fx: () => 'vantagem em seis perícias quando o assunto é planta',
    ex: [['Pop Green', 91, 'Sementes que viram plantas de combate na hora, cada tipo com um efeito. Você arremessa a até 9 m como ataque comum à distância, ou dispara com pistola ou mosquete modificados, ou com o Kabuto. Sem este treinamento é preciso passar em Prestidigitação CD 15 para não acionar a semente sem querer. Para cultivar: Prestidigitação CD 20; a planta mãe floresce em uma semana e, a cada dia, 15 ou mais num d20 dá uma semente aleatória.']]},
  'Combatente Montado': {r: 'Doma montarias, ataca com vantagem quem está a pé e é menor que ela, e pode sofrer o dano no lugar dela.', lig: 'Estou montado', nu: C => `Domar: ${perTx(C, 'Persuasão')} contra CD 12 + ND do animal.`, fx: s => trLig(s, 'Combatente Montado') && 'lembrete de vantagem nos ataques corpo a corpo'},
  'Copiador': {r: 'Depois de ver uma Técnica duas vezes, você pode repeti-la. Guarda até 3 e paga o custo original + 1 PP.', nu: C => `Salvaguardas contra as Técnicas copiadas: CD ${C.cd}.`},
  'Controle Corporal': {r: 'Controla cabelo, pelos e metabolismo. Usuário de Zoan em forma híbrida pode mudar o corpo por 1 minuto, 3 vezes por descanso longo.', u: [3, 'longo'], fx: s => ({largo: '+1 dado de dano nas suas Técnicas', magro: '+1 nos ataques comuns', grande: '20 PV temporários'})[(trT(s, 'Controle Corporal') || {}).forma]},
  'Especialista em Combate Aéreo': {r: 'No ar, sobe sem penalidade e luta com vantagem. Com 1 PP a mais numa Técnica de voo, voa 9 m por 1 minuto.', lig: 'Estou lutando no ar', fx: s => trLig(s, 'Especialista em Combate Aéreo') && 'vantagem nos ataques comuns e na Salvaguarda de Destreza'},
  'Estrategista': {r: 'Quem segue o seu plano ganha +2 em Testes de Atributo e Salvaguardas enquanto tudo sair como planejado.', lig: 'Estou seguindo o plano', fx: s => trLig(s, 'Estrategista') && '+2 em perícias, iniciativa e Salvaguardas'},
  'Resistência à Kairoseki': {r: 'O contato com kairoseki enfraquece você bem menos que o normal (a água do mar não conta).', lig: 'Kairoseki está me enfraquecendo', fx: s => trLig(s, 'Resistência à Kairoseki') && !trT(s, 'Resistência à Kairoseki Superior') && '−3 m de deslocamento, nado 0 e desvantagem em Força e na Salvaguarda de Constituição', nu: () => 'Enfraquecido assim: sem reações nem ações poderosas, sem poderes do fruto e no máximo 2 ataques por rodada.'},
  'Resistência à Kairoseki Superior': {r: 'O kairoseki quase não pesa: você só perde o fruto, o nado e um pouco de força.', lig: 'Kairoseki está me enfraquecendo', fx: s => trLig(s, 'Resistência à Kairoseki Superior') && '−1,5 m de deslocamento, nado 0 e −2 em testes e Salvaguardas de Força', nu: () => 'Enfraquecido assim: sem poderes do fruto.'},
  'Técnica Ás': {r: 'Uma Técnica de Combate vira o seu trunfo: vantagem no ataque (ou desvantagem na Salvaguarda do alvo) e você rola o dano duas vezes e fica com o maior. Troca a cada nível.',
    esc: [['esc', 'Técnica Ás', () => [...S.tecnicas, ...S.akuma.tecnicas].filter(t => t.tipo !== 'auxiliar' && t.id).map(t => [t.id, t.n || 'sem nome'])]], fx: s => trEsc(s, 'Técnica Ás') && 'etiqueta na Técnica escolhida'},
  'Algoz de Usuários de Akuma no Mi': {r: 'Resiste a poderes de Akuma no Mi, pode transformar 3 falhas em sucesso e ganha uma arma capaz de ferir usuários, combinada com o Narrador.', u: [3, 'longo'], ub: 'Transformar falha em sucesso', fx: () => 'lembrete nas Salvaguardas'},
  'Arte do Tempo': {r: 'Entende o clima e pode lutar com o Clima-Tact.',
    ex: [['Clima-Tact', 92, 'Bastão desmontável em 3 partes que cria fenômenos climáticos. Com uma ação bônus, solta bolhas num ataque comum à distância: 1d6 de dano Elétrico (Thunder Ball), de Frio (Cool Ball) ou de Fogo (Heat Ball), a 6/9 m. O Perfect causa 1d8 a 12/18 m e o Sorcery 1d10 a 15/21 m. Precisa ser construído com dials.']]},
  'Autoaperfeiçoamento': {r: '+1 permanente num atributo, até 20. Pode repetir.', esc: [['esc', 'Atributo', t => ATR.filter(a => t.esc === a || C.A[a].v < 20).map(a => [a, ATRN[a]])]], fx: (s, t) => t.esc && `+1 em ${ATRN[t.esc]}`},
  'Conhecimento Celestial': {r: 'Identifica e usa qualquer dial com proficiência. Absorver pode custar só a reação; apertar o botão, só uma ação bônus.',
    ex: [['Dial', 85, 'Conchas das ilhas do céu que guardam e soltam algo: fogo, vento, frio, som, impacto. Cada uma tem um botão para absorver e liberar, e pode virar peça de arma nas mãos de um inventor. Sem este treinamento, usar um dial em combate gasta a ação, e a absorção rápida exige Preparar.']]},
  'Guerreiro Treinado': {r: 'Mais vida, soco de 1d4 no mínimo e, uma vez por descanso longo, dano máximo num ataque comum que não seja crítico.', u: [1, 'longo'], ub: 'Dano máximo', fx: (s, t, C) => `+${3 * C.prof} PV e dado desarmado de pelo menos 1d4`},
  'Hipnotizador': {r: 'Com uma ação, põe em transe por 1 minuto quem falhar na Salvaguarda, a até 15 m. Depois, com ação bônus, interroga, ilude ou comanda.', nu: C => `O alvo faz Salvaguarda de SAB CD ${8 + C.A.SAB.m + C.prof}. Cada hipnose dá a ele +3 contra as próximas, por 24 horas.`},
  'Punho Bêbado': {r: 'Bêbado, você luta melhor: soco de 1d8 com vantagem, ninguém tem vantagem contra você e andar não provoca reações. No início de cada turno, um d12 decide como ele vai ser.', fx: s => s.conds.includes('Bêbado') && 'desarmado de 1d8 com Destreza'},
  'Bombardeador': {r: 'Proficiência com canhões, armas de navio e bazucas. ' + favTx, fx: () => 'proficiência nos Ataques'},
  'Combatente Exótico': {r: 'Proficiência com chicote, mangual, naginata, zarabatana e mais uma arma. O primeiro ataque depois da iniciativa tem vantagem. ' + favTx, esc: [['esc', 'Arma extra', ARMAS_TR]], fx: () => 'proficiência nos Ataques'},
  'Combatente Versátil': {r: 'Proficiência com todas as armas de fogo e mais duas armas. ' + favTx, esc: [['esc', 'Arma extra', ARMAS_TR], ['esc2', 'Outra arma extra', ARMAS_TR]], fx: () => 'proficiência nos Ataques'},
  'Arqueiro Treinado': {g: ['Chuva de Flechas'], r: 'Domina o arco: 1d10 de dano, alcance de 36/45 m, ignora cobertura parcial, e aprende a Chuva de Flechas. ' + favTx, fx: () => 'proficiência e dado do arco nos Ataques', nu: C => `Técnicas que pedem arco: ${sg(C.A.DES.m)} no dano em alvo único, ${sg(Math.floor(C.A.DES.m / 2))} com vários alvos.`},
  'Espadachim Treinado': {g: ['Lâmina Voadora'], r: 'Proficiência com armas cortantes, menos o machado grande, e aprende a Lâmina Voadora. ' + favTx, fx: () => 'proficiência nos Ataques'},
  'Estilingueiro Treinado': {g: ['Hissatsu – Metallic Star'], r: 'Domina o estilingue: 1d10 de dano do tipo que quiser, munição sem fim, ignora cobertura parcial, e aprende a Metallic Star. ' + favTx, fx: () => 'proficiência e dado do estilingue nos Ataques', nu: C => `Técnicas que pedem estilingue: ${sg(C.A.DES.m)} no dano em alvo único, ${sg(Math.floor(C.A.DES.m / 2))} com vários alvos.`},
  'Gangster': {g: ['My Little Friend'], r: 'Para quem já é proficiente com armas de fogo: escopeta e metralhadora sem recarga, com cone maior e sempre pelo menos metade do dano. ' + favTx, fx: () => 'cone e dano mínimo nos Ataques'},
  'Ceifador': {r: 'Domina a foice: no crítico natural corta uma cabeça (ou causa +2d10), e a ação bônus dá um golpe com o cabo. ' + favTx, fx: () => 'proficiência nos Ataques'},
  'Guerreiro Atroz': {g: ['Rompe Montanhas'], r: 'Domina o martelo de guerra: com 19 ou 20 no dado, o alvo pode ficar Atordoado. Aprende a Rompe Montanhas. ' + favTx, fx: () => 'proficiência nos Ataques', nu: C => `Salvaguarda de CON CD ${C.cd}.`},
  'Lutar com Machado': {r: 'Domina os machados: o pequeno causa +1d6 arremessado e o grande faz um ataque em círculo com a ação bônus. ' + favTx, fx: () => 'proficiência e +1d6 do arremesso nos Ataques'},
  'Lanceiro Treinado': {g: ['Perfuração Giratória'], r: 'Domina lança e tridente: arremessa a 9/15 m com um dado a mais, bate com o cabo na ação bônus e aprende a Perfuração Giratória. ' + favTx, fx: () => 'proficiência e arremesso nos Ataques'},
  'Combatente Ardiloso': {g: ['Adagas Voadoras'], r: 'Com adaga, kunai ou kogatana: crítico com 18 a 20, um ataque extra com a ação bônus e arremesso longo sem desvantagem. Aprende as Adagas Voadoras. ' + favTx, fx: () => 'margem de crítico nos Ataques'},
  'Espadachim Negro': {r: 'Domina espada montante e naginata: ataque em círculo com a ação bônus e defesa com a lâmina na reação. ' + favTx, lig: 'Reação: me defendendo com a lâmina', fx: s => 'proficiência nos Ataques' + (trLig(s, 'Espadachim Negro') ? ', +3 na CR e na Salvaguarda de Destreza até o fim do seu próximo turno' : '')},
  'Pequeno Gigante': {r: 'Ataques comuns de 1d12, +2 na CR com mais da metade da vida e, uma vez por dia, sucesso garantido numa Salvaguarda.', u: [1, 'longo'], ub: 'Sucesso na Salvaguarda', fx: (s, t, C) => 'dado de 1d12 nos Ataques' + (C.pvAtual > C.pvMax / 2 ? ' e +2 na CR' : '; a CR perdeu o +2 porque você está com metade da vida ou menos')},
  'Conexão com a Natureza': {r: '+2 em Sobrevivência na mata, conversa com insetos e animais não hostis com vantagem, e pega Entusiasta de Plantas por 1 PT, sem treinar.', lig: 'Estou em meio à vegetação', fx: s => trLig(s, 'Conexão com a Natureza') && '+2 em Sobrevivência'},
  'Afinidade Cultural': {r: 'Em alturas elevadas, vantagem em Acrobacia e na Salvaguarda de Destreza. Queda causa 2d6 a menos. Pega Conhecimento Celestial por 1 PT, sem treinar.', fx: () => 'lembretes em Acrobacia e na Salvaguarda de Destreza'},
  'Guerreiro Nato': {r: '+1 para acertar e 1d12 de dano no corpo a corpo. Quando um golpe tira 10 ou mais, você recupera 1d6 + CON, se estiver consciente.', fx: () => 'acerto e dado nos Ataques, e a cura quando você aplica 10 ou mais de dano na ficha'},
  'Resistência dos Gigantes': {r: 'Seu dado de vida é sempre o d12, e o Heavy Point ganha 3 PV por nível.', fx: (s, t, C) => 'd12 em todos os níveis' + (C.heavy ? ` e +${3 * C.N} PV no Heavy Point` : '')},
  'Expertise Cultural': {r: 'Proficiência com tridente, +2 corpo a corpo debaixo d’água, conversa com animais marinhos com vantagem e enxerga a 36 m no mar.', fx: () => 'proficiência nos Ataques; o botão de submerso fica lá'},
  'Iniciada em Haki': {r: 'Pontos de Ambição iguais ao seu nível, mais 2 a cada nível par depois disso, até 10. Não desperta o Haki.', fx: (s, t, C) => C.hakiDesperto ? `+${trPA(s, C.N)} Pontos de Ambição` : ''},
  'Resiliência': {r: 'Proficiência em uma Salvaguarda.', esc: [['esc', 'Salvaguarda', () => ATR.map(a => [a, ATRN[a]])]], fx: s => trEsc(s, 'Resiliência') && `proficiência na Salvaguarda de ${ATRN[trEsc(s, 'Resiliência')]}`},
  'Versatilidade Humana': {r: 'Metade da proficiência em todo Teste de Atributo em que você ainda não é proficiente.', fx: (s, t, C) => `+${Math.floor(C.prof / 2)} nas perícias sem proficiência e na iniciativa`},
  'Hakka': {r: 'Com a reação, um ataque comum que acertou você causa 0 de dano e devolve 1 uso do Heat.', u: [3, 'longo'], ub: 'Converter o golpe em calor'},
  'Asas Funcionais': {r: 'Plana por até 15 m e sofre 2d6 a menos em quedas.'},
  'Leão da Lua': {r: 'Fica consciente na forma Sulong por 5 minutos sem desgaste; depois, cada minuto custa 2 PP ou 1 nível de exaustão. Imune a dano Elétrico.', u: [1, 'curto'], ub: 'Entrar na forma Sulong', fx: () => 'vantagem nas Salvaguardas de Constituição e Vontade'},
  'Furtividade Animal': {r: 'Ninguém tem vantagem em Percepção para achar você, nem com Haki da Observação.', fx: () => 'lembrete em Furtividade'}
};
const trInfo = n => { const k = Object.keys(TREINO).find(x => trIgual({n}, x)); return k ? TREINO[k] : null; };

/* ---------- parcelas para calc() ---------- */
const trAtr = (s, a) => s.treinos.filter(t => t.on !== false && trFeito(t) && trIgual(t, 'Autoaperfeiçoamento') && t.esc === a).length;
const trKairo = s => trLig(s, 'Resistência à Kairoseki Superior') ? 2 : trT(s, 'Resistência à Kairoseki Superior') ? 0 : trLig(s, 'Resistência à Kairoseki') ? 1 : 0;
const PLANTA = ['História', 'Intuição', 'Investigação', 'Percepção', 'Prestidigitação', 'Sobrevivência'];
const trPlano = s => trLig(s, 'Estrategista') ? [pt('Estrategista (dentro do plano)', 2, 180)] : [];
const trMeia = (s, C) => trT(s, 'Versatilidade Humana') ? [pt('Versatilidade Humana (½ proficiência)', Math.floor(C.prof / 2), 188)] : [];
function trPer(s, C, n, atr, prof) {
  const L = [...(prof ? [] : trMeia(s, C)), ...trPlano(s)];
  if (n === 'Sobrevivência' && trLig(s, 'Conexão com a Natureza')) L.push(pt('Conexão com a Natureza', 2, 187));
  if (atr === 'FOR' && trKairo(s) === 2) L.push(pt('kairoseki', -2, 182));
  return L;
}
function trPerFl(s, n, atr) {
  const L = [];
  if (PLANTA.includes(n) && trT(s, 'Entusiasta de Plantas')) L.push('vantagem com plantas');
  if (n === 'Intuição' && trT(s, 'Jogador Experiente')) L.push('vantagem em jogos de azar');
  if (n === 'Acrobacia' && trT(s, 'Afinidade Cultural')) L.push('vantagem em alturas elevadas');
  if (n === 'Furtividade' && trT(s, 'Furtividade Animal')) L.push('ninguém procura você com vantagem');
  if (atr === 'FOR' && trKairo(s) === 1) L.push('desvantagem (kairoseki)');
  return L;
}
function trSalv(s, a) {
  const L = trPlano(s);
  if (a === 'DES' && trLig(s, 'Espadachim Negro')) L.push(pt('Espadachim Negro (contra dano)', 3, 186));
  if (a === 'FOR' && trKairo(s) === 2) L.push(pt('kairoseki', -2, 182));
  return L;
}
function trSalvFl(s, C, a, prof) {
  const L = [];
  if (a === 'DES' && trLig(s, 'Especialista em Combate Aéreo')) L.push('vantagem (no ar)');
  if (a === 'DES' && trT(s, 'Afinidade Cultural')) L.push('vantagem em alturas elevadas');
  if ((a === 'CON' || a === 'VON') && trT(s, 'Leão da Lua')) L.push('vantagem (Leão da Lua)');
  if ((a === 'FOR' || a === 'CON') && trKairo(s) === 1) L.push('desvantagem (kairoseki)');
  if (trT(s, 'Algoz de Usuários de Akuma no Mi')) L.push(`contra Akuma no Mi: vantagem${prof ? '' : ` e ${sg(C.prof)}`}`);
  return L;
}
const trPV = (s, C) => trT(s, 'Guerreiro Treinado') ? [pt('Guerreiro Treinado (3 × proficiência)', 3 * C.prof, 181)] : [];
function trCR(s, C) {
  const L = [];
  if (trT(s, 'Pequeno Gigante') && C.pvAtual > C.pvMax / 2) L.push(pt('Pequeno Gigante (mais da metade dos PV)', 2, 187));
  if (trLig(s, 'Espadachim Negro')) L.push(pt('Espadachim Negro (reação)', 3, 186));
  return L;
}
// muda o deslocamento base {d, n} e devolve os recados; prevalece o maior
function trDesl(s, de) {
  const L = [], c = trEsc(s, 'Corredor');
  if (c === 'longa' && de.d < 15) { de.d = 15; L.push('Corredor: 15 m (p177)'); }
  if (c === 'obst') L.push('ignora terreno difícil (Corredor, p177)');
  // quem comeu uma Akuma no Mi não nada: o livro troca o Bom Nadador por PT (p177)
  if (trT(s, 'Bom Nadador') && !s.akuma.tem && (de.n || 0) < 15) { de.n = 15; L.push('nado do Bom Nadador (p177)'); }
  return L;
}
// nível da conclusão + 2 por nível par seguinte, no máximo 10 (p188)
function trPA(s, N) {
  const t = trT(s, 'Iniciada em Haki'); if (!t) return 0;
  const n = Math.max(1, Math.min(N, num(t.nv) || N)); return Math.min(10, n + 2 * Math.max(0, Math.floor(N / 2) - Math.floor(n / 2)));
}
const trProfArma = (s, w) => { const v = trT(s, 'Combatente Versátil') || {}; return [trEsc(s, 'Combatente Exótico'), v.esc, v.esc2].includes(w.nome); };
// armas que os treinamentos deixam virar favorita
const TR_FAV = {'Bombardeador': ['Canhão/Bazuca'], 'Combatente Exótico': ['Chicote', 'Mangual', 'Naginata', 'Zarabatana'], 'Combatente Versátil': ['Pistola', 'Mosquete'], 'Arqueiro Treinado': ['Arco/Estilingue'], 'Estilingueiro Treinado': ['Arco/Estilingue'], 'Gangster': ['Escopeta', 'Metralhadora'],
  'Ceifador': ['Foice'], 'Guerreiro Atroz': ['Martelo de Guerra'], 'Lutar com Machado': ['Machado', 'Machado Grande'], 'Lanceiro Treinado': ['Lança', 'Tridente'], 'Combatente Ardiloso': ['Adaga'], 'Espadachim Negro': ['Espada Montante', 'Naginata']};
function trFavs(s) {
  const L = Object.entries(TR_FAV).filter(([n]) => trT(s, n)).flatMap(x => x[1]), v = trT(s, 'Combatente Versátil') || {};
  if (trT(s, 'Espadachim Treinado')) L.push(...DATA.armas.filter(a => a.cat === 'Cortantes' && a.nome !== 'Machado Grande').map(a => a.nome));
  return [...L, trEsc(s, 'Combatente Exótico'), v.esc, v.esc2].filter(n => DATA.armas.some(a => a.nome === n));
}
/* Técnicas ensinadas: as do Rokushiki (p102) e as das armas (p183–186) */
const trTecDe = n => ((trInfo(n) || {}).g || []).map(g => (EST.Rokushiki.tecnicas || []).find(t => t.nome === g) || DATA.tecnicasTreino.find(t => t.nome === g)).filter(Boolean);
const trTecs = s => s.treinos.filter(t => t.on !== false && trFeito(t)).flatMap(t => trTecDe(t.n).map(x => ({...x, de: 'Treinamento: ' + t.n}))).filter((x, i, L) => !s.tecnicas.some(t => t.n === x.nome) && L.findIndex(y => y.nome === x.nome) === i);
// etiquetas nas Técnicas que o jogador já tem
function trDadosTec(s, t) {
  const L = [];
  if (t.id && trEsc(s, 'Técnica Ás') === t.id) L.push('Ás: vantagem, role o dano 2 vezes');
  if (t.tipo !== 'auxiliar' && (trT(s, 'Controle Corporal') || {}).forma === 'largo') L.push('Corpo Largo: +1 dado');
  return L;
}
// Genialidade Inusitada comum: cada uma concluída vale mais uma Técnica
const trGenios = (s, ak) => s.treinos.filter(t => !t.gi && t.on !== false && trFeito(t) && nrm(t.n) === 'genialidade inusitada' && (t.esc === 'akuma') === ak).length;

function trLembretes(s, C, add) {
  let tem = 0, dev = 0; const q = [];
  s.treinos.filter(t => t.on !== false && trFeito(t)).forEach(t => ((trInfo(t.n) || {}).esc || []).forEach(([k]) => { dev++; if (t[k]) tem++; else q.push(t.n); }));
  if (dev) add('trEsc', 'Escolhas dos treinamentos', tem, dev, 176, q.length ? 'falta escolher em ' + [...new Set(q)].join(', ') : 'todas feitas', {aba: 'inventario', sec: 'sec-treinos'});
}
const trReq = (t, C) => { const r = t.req || (trBase(t.n) || {}).req || ''; return !r || (/^Qualquer/.test(r) ? ATR.some(a => C.A[a].v >= num((r.match(/\d+/) || [])[0])) : requisitoAtr(r, C)); };
function trAvisos(s, C) {
  const A = C.avisos, n = {};
  s.treinos.forEach(t => {
    if (!trBase(t.n) || t.gi) return;
    if (!trFeito(t) && !t.semReq && !trReq(t, C)) A.push(`Treinamento ${t.n} pede ${t.req || trBase(t.n).req} (p${trBase(t.n).p}).`);
    const e = trEspecie(t.n); if (e && !ehEsp(s, e)) A.push(`Treinamento ${t.n} é só para ${e} e seus mestiços (p${trBase(t.n).p}).`);
    const k = nrm(t.n); n[k] = (n[k] || 0) + 1; if (n[k] === 2 && !trRepete(t.n)) A.push(`${t.n} aparece duas vezes: este treinamento só pode ser feito uma vez (p176).`);
  });
  if (trT(s, 'Bom Nadador') && s.akuma.tem) A.push('Bom Nadador: quem comeu uma Akuma no Mi pode trocar este treinamento pelos mesmos PT (p177). O nado dele não entra na conta.');
  if (trT(s, 'Resistência à Kairoseki Superior') && !s.treinos.some(t => nrm(t.n) === nrm('Resistência à Kairoseki') && trFeito(t))) A.push('Resistência à Kairoseki Superior pede a Resistência à Kairoseki antes (p182).');
}
// guarda o nível em que a Iniciada em Haki terminou; roda antes de cada desenho
function trSinc() { if (!S || S._vazia) return; const t = S.treinos.find(x => trFeito(x) && trIgual(x, 'Iniciada em Haki')); if (t && !num(t.nv)) { t.nv = nivelTotal(S); queueSave(); } }
