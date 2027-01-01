/* ================= O QUE CADA SINGULARIDADE E DEFEITO FAZ (p161–169) =================
   Resumo de uma linha do efeito; o texto do livro aparece inteiro logo abaixo, na tela. */
const RES_IND = {
  // Singularidades Suaves
  'Amante': 'Informações ou pequenos favores de alguém importante, com aprovação do Narrador. Demoram 3d6 dias para chegar.',
  'Ambiente Familiar': 'Escolha um ambiente. Nele, refaça qualquer d20 e fique com o resultado que quiser, 3 vezes por descanso longo.',
  'Armadura de Músculos': 'Sua CR pode usar Força no lugar de Destreza.',
  'Beleza Natural': 'Preconceito severo vira medíocre, e medíocre vira débil.',
  'Bom Senso': 'O Narrador pode avisar quando você vai fazer uma burrice.',
  'Chefe': '1 vez por dia, fora de combate, ao ferir alguém sem usar Técnica: Intimidação CD 16 para não começar briga e ter vantagem em testes de Presença contra a criatura até o fim do dia.',
  'Corpo Fechado': 'Transforma falha em sucesso contra Sangramento e Queimado. Usos iguais à proficiência, por descanso longo.',
  'Corpo Vigoroso': 'Ao subir de nível, role o Dado de Vida duas vezes e fique com o maior. Ganha 1 Dado de Vida extra no descanso curto.',
  'Determinação': '10 pontos por descanso longo: cada um soma +1 num teste ou salvaguarda ligado às suas ambições.',
  'Disciplinado': '+1 Ponto de Treinamento a cada nível par.',
  'Equilíbrio Perfeito': 'Fica em pé em cordas, mastros e tremores. Vantagem na salvaguarda para não cair.',
  'Forasteiro': 'Começa com itens raros: uma Planta Mãe, ou 6 dials aleatórios, ou um Clima-Tact.',
  'Indomável': 'Preso de qualquer forma, dobra o modificador de Força para se soltar. Agarrado, causa 1 dado de dano a mais no ataque comum.',
  'Instintos Animais': 'Intuição CD 15 para saber se um inimigo é ameaça. Percebe e localiza quem quer atacar você a até 18 m.',
  'Integrante Fantasma': 'Fora de combate, pode aparecer numa cena dos outros jogadores a até 1 km, como se já estivesse lá.',
  'Má Fama': 'Começa com uma alcunha, e os inimigos evitam matar você quando o derrotam.',
  'Metabolismo Anormal': 'Depois de comer muito, fique 1 minuto Paralisado e recupere 1 PV por refeição.',
  'Rotina Tranquila': 'Depois de um descanso longo, 1 jogada cotidiana fora de combate é rolada duas vezes e vale a melhor.',
  'Sono Seguro': 'Dormindo, você conta como consciente: percebe, testa e acorda quando quiser.',
  'Tesouro Precioso': 'Com o objeto em mãos, troca 1 Nível de Exaustão por sucesso numa salvaguarda que falhou, 1 vez por descanso longo. Perder o objeto deixa você Letárgico por 2d6 meses.',
  // Singularidades Médias
  'Álter Ego Heroico': 'Vestido de herói, por até 5 minutos: vantagem na iniciativa, o último a agir vira o primeiro e seus defeitos são ignorados. 1 vez por descanso longo.',
  'Aparência Inofensiva': '+5 para acertar quem não desconfia de você e preconceito 1 nível menor. Em troca, −5 em Intimidação.',
  'Ator': 'Atuação contra cada pessoa: 1º teste é sucesso automático, 2º tem vantagem, 3º ganha +2. Volta em 24 horas.',
  'Aura Assassina': 'Com os PV cheios, o primeiro ataque comum contra você no combate tem desvantagem.',
  'Estudioso': 'Proficiência em dobro em História, Investigação, Medicina, Natureza ou Sobrevivência, numa que você já tenha.',
  'Físico Perfeito': 'Seu descanso curto leva só 15 minutos.',
  'Negativo': 'Imune a Empoderado, Enfeitiçado, Enfurecido, Letárgico e Sonolento.',
  'Vocação': 'Ao concluir uma obra importante, recupere 1 de Exaustão, ou PV iguais a 3× o nível, ou PP iguais ao nível. 1 vez a cada 7 dias.',
  // Singularidades Fortes
  'Ambição do Rei': 'Pode manifestar o Haki do Rei no estágio Inexperiente. Só com aprovação do Narrador.',
  'Grande Planejador': 'Provoca grandes eventos à distância: 1 dia por semana de preparo e 1d10 × ฿ 200.000 por semana, no prazo do Narrador.',
  'Haki da Observação Inato': 'Fora de batalha, percebe emoções, presenças e desafios. A Observação vira seu Haki principal e dá 5 Pontos de Ambição quando você a controla.',
  'Pau-Para-Toda-Obra': 'Começa com duas profissões. Perícias e ferramentas vêm só de uma delas.',
  'Recuperação Espantosa': 'Descanso longo em 4 horas, ou em 8 horas recuperando 1 Nível de Exaustão a mais.',
  'Voz de Todas As Coisas': 'Pode sentir o que seres, objetos e textos misteriosos querem passar, com teste de Sobrenatural.',
  'Zona': 'Um 20 natural dá 1 minuto sem efeitos de Exaustão e com mais de uma concentração ao mesmo tempo, sem testes. 1 vez por descanso longo.',
  // Defeitos Suaves
  'Casamento Marcado': 'A cada dia de navio ou ilha nova, Sorte CD 18. Se falhar, aparecem emissários para capturar você.',
  'Chantagem': 'Alguém poderoso tem algo seu e de tempos em tempos manda você cumprir ordens perigosas.',
  'Churriado': 'Desvantagem em testes e salvaguardas de Força.',
  'Dupla Personalidade': 'Outra personalidade pode assumir: desvantagem nas perícias proficientes e falha automática em salvaguardas de Sabedoria e Vontade.',
  'Falta de Higiene': 'Falha automática em Persuasão.',
  'Falta de Sorte': '1 vez por dia, o Narrador transforma um sucesso em falha para atrapalhar você.',
  'Hipocondríaco': 'Ao ouvir falar de doença desconhecida, Constituição CD 16. Se falhar, sente os sintomas por 1d4 dias.',
  'Medroso': 'É sempre o último na iniciativa.',
  'Monstruoso': 'Ganha 1 nível de Preconceito, ou aumenta 1 nível do que já tem.',
  'Mudo': 'Falha automática em testes que dependem da fala.',
  'Narcisista': 'Sujo ou desalinhado, −3 em todos os Testes de Atributo.',
  'Orgulho Cego': 'Falha automática contra Provocação e não pode ser acalmado.',
  'Rosto Debochado': 'Na dúvida, os inimigos atacam você. Sua recompensa sobe no máximo ฿ 1.000 por vez.',
  'Sedutor Incorrigível': 'Perto de quem atrai você, não consegue manter concentração.',
  'Senso de Direção Ruim': 'Ao se deslocar fora de encontros, role 1d6: com 3 ou menos, você se perde a até 500 m.',
  'Sinceridade Excessiva': 'Falha automática em Enganação.',
  'Vício': 'Sem a substância: 1 dia, desvantagem na iniciativa; 2 dias, descanso curto sem benefício; do 3º em diante, −1 PP máximo por dia.',
  'Voz Fina': 'Falha automática em Intimidação.',
  'Teimoso': 'Perde 1 ponto de Vontade sempre que volta atrás numa decisão. Cada ponto volta em 1d4 semanas.',
  'Trapalhão': 'Falha crítica no ataque comum também fere você ou um aliado (até 5), derruba a arma ou deixa você Caído.',
  // Defeitos Médios
  'Coração Mole': 'Desvantagem para atacar ou prejudicar quem desperta sua empatia.',
  'Dependente': 'Sem um companheiro à vista, −2 em todas as jogadas de d20.',
  'Dívida de Jogo': 'Toda semana cobram 10d10 milhões de Bellys. Sem pagar, Vontade CD nível + semanas em atraso; falhar pode custar o personagem.',
  'Ferida Fantasma': 'Em momentos decisivos, Vontade CD 16 (até 3 por descanso longo). Se falhar, perde as ações até o próximo turno e sofre 10 de dano Psíquico.',
  'Ganancioso': 'Recusar ou perder dinheiro dá −2 em ataques, testes e salvaguardas por até 1d6 dias.',
  'Linhagem Demoníaca': 'Preconceito severo de quem odeia o seu antepassado.',
  'Paranoico': 'Precisa de 2 horas para se acalmar antes de qualquer descanso e não aceita ajuda.',
  'Preguiçoso': 'Role 1d4 por dia: passar desse número de tarefas corta seus PP atuais pela metade.',
  // Defeitos Fortes
  'Consumidor Compulsivo': 'Em cada loja, Vontade CD 18 para não gastar metade do seu dinheiro.',
  'Doença Terminal': 'Cada vez que cai a 0 PV, perde 1 de Constituição para sempre. Em 0, o personagem morre.',
  'Ignorante': 'Só uma profissão para sempre, e ela nunca sobe de graduação.',
  'Medíocre': 'Seus acertos críticos naturais não dão nenhum benefício.',
  'Pacifista': 'Só causa dano se um aliado estiver abaixo de 50% dos PV ou se um inocente correr risco de vida.',
  'Sonolência': 'No início do combate, role 1d6: com 3 ou menos, passa a primeira rodada Inconsciente.',
  'Trauma Profundo/fobia': 'Diante do gatilho, Vontade CD 17. Se falhar, −5 em todo d20 por 1 minuto.'
};
const ehInd = cat => /^(Singularidades|Defeitos) /.test(cat || '');
const resInd = h => ehInd(h.cat) ? RES_IND[h.n || h.nome] || '' : '';
// o leitor do PDF colou a abertura da seção seguinte no fim do último item de cada nível
const textoInd = t => String(t || '').replace(/\s*(Essas características (definem|representam)|Esses defeitos (refletem|representam))[\s\S]*$/, '').replace('sofrer 168 penalidades', 'sofrer penalidades').replace('várias฿ semanas', 'várias semanas').replace('1d10 × 200.000', '1d10 × ฿ 200.000');
// como funcionam os espaços (p161): aparece no guia e no catálogo, onde se escolhe
function expInd(s) {
  const I = individualidades(s), cl = s.variante === 'Clone', sobra = I.lim - I.esp;
  return `<div class="indexp"><p><b>Como funciona</b> ${pg(161)}</p><ul>
    <li>Você tem <b>${I.lim} espaços</b>, e só as Singularidades ocupam: Suave 1, Média 3, Forte 4.</li>
    <li>O Defeito é o preço da Singularidade: cada uma pede 1 Defeito do mesmo nível.${cl ? ' Por ser Clone, você deixa de escolher 1 Defeito Médio ou até 3 Suaves.' : ''}</li>
    <li><b>Defeito não devolve espaço.</b> O limite continua ${I.lim}, não importa quantos Defeitos você pegue.</li>
    <li>Exemplo: uma Singularidade Forte ocupa 4, pede 1 Defeito Forte e deixa ${I.lim - 4} espaço${I.lim - 4 > 1 ? 's' : ''}.</li>
    <li>Se o Narrador aceitar a regra alternativa do livro, os Defeitos só precisam somar os mesmos espaços: 1 Médio e 1 Suave pagam uma Forte. A ficha não cobra nada nesse caso, mas o limite de espaços é o mesmo.</li></ul>
    <p role="status"><b>${I.esp} de ${I.lim}</b> espaços usados${sobra > 0 ? `, ${sobra > 1 ? 'sobram' : 'sobra'} ${sobra}` : sobra < 0 ? `: passou em ${-sobra}` : ''}.</p></div>`;
}
