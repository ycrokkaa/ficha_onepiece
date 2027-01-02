# Ficha OP RPG

Ficha automatizada para o **OP RPG – Livro do Jogador 2.1**, com campanhas e escudo do Narrador.
Site: https://fichaonepiece.netlify.app/

## Como o site é montado

- `src/` tem o HTML, o CSS e o JavaScript separados. `sh build.sh` junta tudo em `index.html`. O Netlify só serve os arquivos, sem build.
- `data.js` (e `data.json` de reserva) vêm de `tools/extrair.py`, que lê os PDFs. Cada item guarda a página do livro. Não edite à mão: rode o script de novo.
- `config.js` tem a URL do Supabase e a chave **publicável**. Ela é pública por natureza; quem protege os dados é o RLS do `supabase.sql`. A chave secreta e a `service_role` **nunca** entram no repositório.
- Sem `config.js` preenchido, o site funciona só com o navegador (localStorage).
- Bibliotecas de terceiros, com as licenças ao lado: `supabase.js` (MIT) e `vendor/pdf*.js` (Apache 2.0).

## Visual e imagens

- O tema padrão é o **Novo Mundo** (`src/css/30-visual.css`): mar escuro, palha e a fita vermelha do chapéu. A estrutura (cabeçalho, início com arte, guia de criação) veio do ficha_f-M. Fontes: Ranchers e Alegreya Sans (OFL). Os outros temas continuam na aba *Temas*.
- As artes em `img/` são ilustrações dos três livros de OP RPG, recortadas por `tools/artes.py`. **Para trocar uma arte, ponha outro arquivo com o mesmo nome em `img/`**: não precisa mexer no código. `hero` é a do início, `capa-*` é o topo de cada aba, `especie-*`, `estilo-*` e `emblema-*` são os personagens e símbolos.
- As artes têm direitos autorais e estão aqui para uso do grupo. Se o site for aberto ao público em geral, troque os arquivos de `img/`.

## Passo a passo do Supabase (uma vez)

1. Abra https://supabase.com/dashboard/project/rnxccuhxcwifknumlrop/sql/new
2. Cole todo o conteúdo de `supabase.sql` e clique em **Run** (de novo a cada atualização que mexer no banco, como a tabela `inimigos`). Pode rodar de novo sem problema: o arquivo apaga e recria as regras.
3. Em **Authentication › URL Configuration** (https://supabase.com/dashboard/project/rnxccuhxcwifknumlrop/auth/url-configuration):
   - Site URL: `https://fichaonepiece.netlify.app`
   - Redirect URLs: `https://fichaonepiece.netlify.app/**`
4. O provedor Google já está ligado. O redirect URI no Google Cloud é o do Supabase: `https://rnxccuhxcwifknumlrop.supabase.co/auth/v1/callback`.

Se o site mostrar “o banco ainda não tem as tabelas”, o passo 2 não foi feito.

## O que o RLS garante (testado num Postgres 16 local)

- Cada pessoa lê, cria, edita e apaga só as próprias fichas. Não dá para gravar ficha em nome de outra conta.
- O Narrador **lê** as fichas ligadas à campanha dele, mas não edita nem apaga.
- Quem não é dono nem Narrador não vê nada. Visitante sem login não tem acesso a nenhuma tabela nem à função.
- Quem tem o link de convite descobre só o nome da campanha (`campanha_info`).

## Regras que o livro não fecha (e o que o site faz)

Onde o livro não decide, o site não inventa regra: usa campo livre ou o valor que a mesa digitar, e avisa.

1. **PV por nível:** o livro manda rolar o dado de vida (p37). A “média” (metade do dado + 1) é regra de mesa e fica como opção. Enquanto um nível não tem rolagem anotada, a ficha usa a média e mostra um aviso.
2. **Dificuldade Inefável (p38):** o texto dá o bônus na CD por faixa de nível; a ficha usa o maior entre metade da proficiência e +2 (6º nível) / +3 (9º nível). Confira com o Narrador.
3. **Corpo de Guerreiro (p38):** a CR soma o atributo primário (mínimo +1) e a CON limitada à metade do nível (+1 no 1º). A planilha do Lucco não limita a CON; aqui vale o livro. Com armadura, não se aplica.
4. **Multiestilo:** as salvaguardas vêm só do 1º Estilo (p113).
5. **Máximo de PP de uma Técnica criada (p192–195):** a ficha compara o máximo do grau com os PP **investidos** (dados + efeitos + forma), antes das reduções de custo. O livro não diz se as reduções contam; é a leitura mais conservadora.
6. **Aptidão para Haki (+2 PA, p232):** o livro dá os pontos “ao despertar” o Haki escolhido. A ficha soma quando o Haki desperta (8º nível ou Despertar Prematuro).
7. **Animal Vinculado (p135):** o texto diz que o ataque usa “o atributo primário (à escolha do jogador)” e o dano “1d4 + o modificador do atributo principal do adestrador”. A ficha usa FOR ou DES **do animal**, à escolha; troque nas notas se a mesa ler diferente.
8. **Ataque desarmado (p290):** 1 + mod. de FOR; com Corpo de Guerreiro, o dado da tabela da p38. Armas Marciais usam esse dado (p251).
9. **Heavy Point (p221):** PV fixos pela tabela Físico Animalesco, iguais aos da planilha.
10. **Coisas fora do Livro do Jogador 2.1** que aparecem na planilha e não temos em livro (Guerreiro-Oni, Ogros): não entram nas contas. Use os campos “outros” e as anotações. Black Leg, Esgrimista, Herói, Solfista e Usuário Ínsito entraram pelo PDF dos Estilos Exclusivos (seção abaixo).
11. **Inimigos e bestiário:** o Narrador cria fichas de inimigo na aba *Campanhas › Inimigos*; elas ficam na tabela `inimigos` (só o dono lê e grava). O bestiário tem as 74 fichas do **Manual dos Inimigos – Prévia 2.0 (playtest, atualizado em 13/04/2026)**, lidas pela tabela do PDF (coluna da esquerda = seção), mais o que o LJ e o Guia têm com ficha completa: Cobra Bélica (LJ p23), Robô (LJ p146), Planta Carnívora Diabólica (GN p91) e as armas de cerco (GN p119–120). Como é playtest, os números podem mudar: quando sair a versão final, rode `tools/extrair.py` com o PDF novo. Ao escolher o ND, o site mostra a tabela “Estatísticas de Criatura por ND” (GN p124) e só preenche os números se o Narrador pedir; ataques não são inventados. O livro se contradiz no Robô: a ficha diz 10.000 XP, mas a tabela de XP por ND (GN p126) dá 5.900 para ND 10; a ficha mostra o valor da própria ficha e a calculadora usa a tabela. Iniciativa de inimigos: uma jogada só (d20 + DES) para cada grupo igual (LJ p284).
12. **Importar inimigos:** *Campanhas › Inimigos › Importar* lê .json, .xlsx, .docx (Word/Google Docs) e .txt ou texto colado, todos no mesmo formato. Os modelos ficam em `modelos/` e saem de `tools/modelos_inimigos.py` (o exemplo é o Sargento do Manual). Antes de salvar, o site mostra cada inimigo com os erros (sem nome, sem PV, ND fora da tabela, número inválido, atributo fora de 1–40), que bloqueiam, e os avisos (campo desconhecido, XP que não bate com o ND, atributo vazio = 10), que não bloqueiam. O texto também entende o bloco do livro colado (rótulos como “Pontos de Vida:” e a linha FOR DES CON…). Texto livre sem rótulos não é adivinhado. *Exportar (.json)* sai no mesmo formato, então dá para levar inimigos de uma conta para outra.
13. **Importar a planilha .xlsx:** testado com o modelo vazio do Lucco. As células de técnicas e treinamentos foram mapeadas pelo modelo; se uma planilha preenchida trouxer algo no lugar errado, use **Desfazer** logo depois.

## Estilos Exclusivos (material extra)

Fonte: **Estilos de Combate Exclusivos – OP RPG 2.0** (revisado em 19/03/2026). Traz Black Leg, Esgrimista, Herói, Solfista, Usuário Ínsito e o antecedente Berço Animalesco. `tools/ext_exclusivos.py` lê o PDF e marca cada item com `livro: 'ec'`; a página vem como `EC5` (página do PDF) e o site mostra “Exclusivos p5” e a etiqueta **Estilos Exclusivos**. As regras ficam em `src/js/03b-exclusivos.js`, e a tela e os botões em `src/js/07b-exclusivos-tela.js`. Os usos, efeitos ligados e escolhas ficam em `S.ex`, dentro da ficha.

O PDF foi escrito para o 2.0 e a ficha segue o 2.1. Onde o texto cita uma regra geral (graus, Genialidade Inusitada, Habilidades Básicas), vale o 2.1. Onde o texto não fecha, o site faz assim:

1. **Dado do Fogo extra nas Técnicas (Diable Jambe, EC6):** o texto diz quantos dados, não qual dado. O cartão mostra só a quantidade.
2. **Rompante Diabólico (EC33):** volta no descanso curto até o 14º nível e só no longo a partir do 15º, que é onde o texto cita o descanso longo.
3. **Herói Lendário (EC20):** com dois caminhos, vale o maior dado de vida. A opção de 30 dados não soma os +5 do Despertar Heroico.
4. **Companheiros do Herói (EC16):** o ataque usa a proficiência e o atributo primário do Herói, porque o texto só diz que o que falta é “igual ao seu”.
5. **Tanker (EC17):** a CR “se torna” 10 + proficiência + Vontade. Isso troca os modificadores da CR, e os bônus de itens e outros efeitos continuam somando.
6. **Defesa Infundida (EC32):** a cura é limitada a 5 × nível por descanso longo; o texto não diz o período. Os PD usados no máximo de PV saem do total para sempre.
7. **PP do Objeto Infundido (EC32):** ao tirar do objeto, viram PP temporários. Gaste só em Técnica da Akuma no Mi.
8. **Sobrecarga Explosiva (EC33):** descontrola com 6 ou mais, como no texto.
9. **Genialidade Inusitada (Herói e Ínsito):** estes Estilos não ganham Técnicas por nível nem as da Akuma no Mi. Cada Técnica aprendida lança o treinamento com os dias da p178. A ficha não bloqueia a Técnica em treinamento, só avisa.
10. **Uso Controlado (EC33):** a ficha conta o que faltava de cada grau olhando as Técnicas de agora, não as do dia em que o nível chegou.
11. **Mestre do Estilo (18º nível):** os 6 pontos entram no guia, em Atributos. Em ficha de antes do guia, digite no campo Bônus.

Não é automático, por depender da mesa: condições impostas aos inimigos, reações, dano que ignora resistência, duração em minutos e fim de encontro.

## Guia de criação e pendências

- **Criar ficha** (início) e **Nova** abrem o guia em `#criar?p=<passo>` (`src/js/16c-criar.js`): Espécie, Estilo, Profissão, História, Atributos, Perícias, Técnicas, Equipamento e Final. História vem antes de Atributos porque o antecedente dá +2 num atributo (p170). Dá para pular passos: o que ficar para trás vira pendência.
- `lembretes()` em `src/js/03-calculos.js` é a fonte única das pendências. O guia, o painel no topo das abas da ficha e os números no menu leem a mesma lista (`C.pend`). Para cobrar algo novo, acrescente um `add(...)` lá.
- O progresso do guia fica em `S.wz`, dentro da ficha. Os bônus de atributo escolhidos no guia ficam em `S.wz.ob`, separados por origem (espécie, antecedente, Habilidade Básica, AVA), para poder trocar sem refazer a conta.
- Fichas de antes do guia e planilhas importadas não têm bônus nem equipamento inicial cobrados, porque a ficha não sabe de onde vieram os valores já digitados.
- O que o guia usa e não está no `data.js` (variantes de espécie, equipamento inicial, perícias da 1ª profissão) fica em `src/js/11c-guia-dados.js`, com a página do livro.
- O resumo de uma linha de cada Singularidade e Defeito (p161–169) foi escrito à mão em `src/js/11d-individualidades.js`. O texto completo do livro aparece junto e vale em caso de dúvida.

## Singularidades e Defeitos na conta

`src/js/03c-individualidades.js` aplica o que o livro define em número ou regra fixa (p161–169). O resto fica só no resumo. O painel *Singularidades e Defeitos*, na aba Ficha, liga as situações (ex.: Dependente sem companheiro), conta usos e dias e diz o que já está aplicado. Para tirar uma habilidade da conta, desmarque “somar agora” na aba Habilidades. Leituras onde o livro deixa dúvida:

- **Armadura de Músculos** com Corpo de Guerreiro ou Defesa Ofensiva: a Força entra no lugar do Atributo Primário, só quando for maior.
- **Álter Ego Heroico** ignora os defeitos enquanto dura, mas não devolve pontos de CON ou VON já perdidos.
- **Haki da Observação Inato:** os 5 PA entram quando o Haki desperta (mesmo critério da Aptidão para Haki).
- **Mudo:** a ficha marca as cinco perícias de fala; quem decide se o teste depende da voz é o Narrador.
- **Ataques:** a penalidade entra sozinha nos calculados; nos digitados à mão, a ficha só avisa.

## Ataques calculados

`src/js/03d-ataques.js` monta o ataque desarmado e o de cada arma do inventário. As habilidades que mudam ataques ficam numa tabela só (`REGRAS_ATK`), cada uma com a página. O que depende da situação ou de uma escolha que a ficha não guarda vira um botão em *Situações e escolhas*. Cada ataque tem “outros” no acerto e no dano. Os digitados à mão continuam em `S.armas`: a cópia que o site criava ao pegar uma arma fica escondida, sem ser apagada, enquanto o ataque calculado for igual ou melhor.

Leituras onde o livro deixa dúvida:

- **Atributo:** entre os que o personagem pode usar, vale o de maior modificador.
- **Dado:** primeiro o maior “o dado se torna”, depois os aumentos de passo. Fora da escala da p39 (2d8, 3d10), o passo não muda nada. O d12 do Super Hero entra por último.
- **Armas Marciais** contam como desarmado para habilidades (p251), inclusive o benefício de “Corporal”.
- **Mãos Letais (p86):** “os mesmos benefícios de uma arma marcial” pode ou não incluir o passo no dado. Vem desligado, com botão para ligar.
- **Arma Assimilada (p69):** o bônus igual à proficiência é lido como a proficiência da arma, sem dobrar.
- **Multiestilo:** soma as armas proficientes de todos os Estilos. Dá para desmarcar em cada arma.
- **Exaustão (p37)** reduz todo d20, então entra nos ataques, inclusive nos das Técnicas.
- **Munição:** usa a melhor do inventário; sem nenhuma, a comum, com aviso.

Não entram na conta: modos de postura que só mudam alcance, vantagem ou ataques extras de ação bônus, Nindo Honrado, Impacto Puro (Hasshoken) e as outras Maestrias com dano próprio. Use os campos “outros”.

## Treinamentos na conta

`src/js/03e-treinos.js` tem a tabela `TREINO` (resumo, escolhas, usos, o que ensina) e as parcelas que entram em `calc()`. A tela fica em `src/js/10b-treinos-tela.js`. Um treinamento só mexe na ficha depois de concluído, e dá para tirar cada um da conta em *Texto do livro e ajustes*. As Técnicas dos treinamentos com arma (p183–186) vêm de `tecnicasTreino`, no `data.js`.

Leituras onde o livro deixa dúvida:

- **Corredor e Bom Nadador (p177):** “se torna 15 metros” não reduz quem já passa disso. O nado do Bom Nadador não conta para quem comeu uma Akuma no Mi.
- **Autoaperfeiçoamento (p181):** o limite de 20 vale na hora da escolha. Um aumento posterior não tira o +1.
- **Versatilidade Humana (p188):** entra também na iniciativa, que é um teste de Destreza (p289).
- **Leão da Lua (p188):** a vantagem em Constituição e Vontade vale sempre, porque o texto não a limita à forma Sulong.
- **Iniciada em Haki (p188):** os PA só contam depois que o Haki desperta. A ficha guarda o nível da conclusão; em ficha antiga, usa o nível atual, e dá para corrigir.
- **My Little Friend (p184):** a caixa da Técnica está dentro do Gangster, mas o texto não diz “você recebe acesso”. A ficha dá a Técnica.
- **Estrategista (p180):** o +2 é um botão, para quem está seguindo o plano.

Não entram na conta: dano das Técnicas que pedem arco ou estilingue (o cartão mostra o bônus), redução de dano de queda e o que depende do Narrador.

## Testes antes de cada push

Rodados num Chrome sem interface (Playwright): todas as abas sem erro no console; a Buffy do livro (p11–13: Lutador, FOR 17, CON 16) dá PV 25, CR 14, ataque desarmado +5 e dano 1d4+3; XP sobe o nível do Estilo principal; criar Técnica e “Usar · N” descontam PP; invocar companheiro; excluir ficha com dois toques; trocar tema; importar homebrew de texto e de PDF (p77 do livro); importar a planilha e desfazer; desenhar o cartaz de procurado e baixar o PNG. Estilos Exclusivos: os cinco no 1º, 7º, 11º e 20º nível em todas as abas, mais os usos, descansos, contadores e custos de cada um.

## Cartaz de procurado

A aba **Cartaz** desenha o cartaz num `<canvas>`: papel envelhecido, letreiro, volutas e o símbolo de Belly são feitos pelo próprio código, com a fonte Playfair Display (licença OFL). O desenho do cartaz não usa imagem nem fonte oficial. O jogador pode subir uma imagem de papel própria como fundo; ela fica só na ficha dele.

## Extensão do Owlbear Rodeo (barras de PV e PP no token)

Fica em `obr/` e é servida pelo próprio Netlify. Manifest: **https://fichaonepiece.netlify.app/obr/manifest.json**.

- **Como liga:** na ficha, seção *Owlbear Rodeo* › *Criar código*. No Owlbear, botão direito no token › *Ligar à ficha* › colar o código.
- **Sem login no Owlbear:** dentro do Owlbear o site roda num iframe de outro domínio, e os navegadores separam o armazenamento desse iframe (o login do site não aparece lá). Por isso a extensão não usa conta: usa um código aleatório por ficha. A função `ficha_barras` do `supabase.sql` devolve só nome e PV/PP de quem tem o código. *Trocar código* corta o antigo.
- **Quem vê:** o vínculo fica no metadata do token, que o Owlbear sincroniza para a sala toda. Cada pessoa lê os números e desenha as barras localmente. Dá para deixar barras ou números só para o mestre e o dono.
- **Só leitura:** o Owlbear não escreve PV na ficha. A ficha é a fonte única; escrever pelos dois lados daria conflito (a última gravação apagaria a outra).
- **Precisa** rodar o `supabase.sql` de novo (colunas `resumo` e `obr_codigo` e a função). Antes disso o site salva normalmente e avisa na seção do Owlbear.
- `vendor/obr-sdk.js` é o `@owlbear-rodeo/sdk` 3.1.0 empacotado (licença em `vendor/obr-sdk-LICENSE.txt`). `_headers` libera CORS para `/obr/*`.
