/* ================= CRIAÇÃO GUIADA (#criar?p=passo) =================
   S.wz guarda só o que é da criação: met (método dos atributos), b (valores por método), ob (bônus por fonte),
   esp/est (espécie e Estilo escolhidos), vis (passos já visitados), eq (equipamento recebido), fim.
   Ficha de antes do guia entra com velha: true: o guia serve para preencher o que falta, sem recalcular bônus digitados. */
const PASSOS = [['especie', 'Espécie'], ['estilo', 'Estilo'], ['profissao', 'Profissão'], ['historia', 'História'], ['atributos', 'Atributos'], ['pericias', 'Perícias'], ['tecnicas', 'Técnicas'], ['equipamento', 'Equipamento'], ['final', 'Final']];
const FIXOS = [15, 14, 13, 12, 10, 8];
const ATR_TX = {FOR: 'golpes, Atletismo, carga', DES: 'CR, iniciativa, armas à distância', CON: 'Pontos de Vida', SAB: 'Investigação, Medicina, treinamentos', VON: 'Percepção, Haki, Sorte', PRE: 'Persuasão, Intimidação, Enganação'};
const ESP_TX = {Anões: 'Miúdos e quase impossíveis de achar.', Celestiais: 'Asas, dials e 2 perícias à escolha.', Gigantes: 'Força colossal e a maior vida base.', Humanos: 'Adaptáveis: 3 perícias à escolha e várias tribos.', Lunarianos: 'Chamas nas costas e a cabeça a prêmio.', Mestiços: 'Um benefício de cada uma das duas espécies.', Minks: 'Golpes elétricos e deslocamento alto.', 'Povo do Mar': 'Homens-peixe e sirenos, fortes e em casa na água.'};
const EST_TX = {Atirador: 'Pistolas ou mosquete, sempre de longe.', Aventureiro: 'Chicote e pistola, com muitos recursos.', Brutamontes: 'Armas enormes e pancada pesada.', 'Carateca Homem-Peixe': 'Golpes que movem a água.', Ciborgue: 'O corpo é o arsenal.', Espadachim: 'Lâminas, cortes voadores e precisão.', Guerrilheiro: 'Domina armas e tática de grupo.', Lutador: 'Punhos, chutes e resistência.', Ninja: 'Furtividade e jutsus.', 'Okama Kenpo': 'Balé, presença e chutes.', Rokushiki: 'As seis habilidades do corpo treinado.', Samurai: 'Honra e katana.',
  'Black Leg': 'Chutes em chamas; as mãos nunca lutam.', Esgrimista: 'Duelista veloz que reage a tudo.', Herói: 'Poder oculto, companheiros fiéis ou arma sagrada.', Solfista: 'Esgrima e música que inspira.', 'Usuário Ínsito': 'Começa com uma Akuma no Mi e vive dela.'};
const wzPasso = () => { const p = (location.hash.split('?p=')[1] || '').split('&')[0]; return PASSOS.some(x => x[0] === p) ? p : 'especie'; };
const wzSt = () => S.wz || (S.wz = {met: '', b: {}, ob: {}, esp: true, est: true, vis: {}, eq: {}, velha: true, fim: true});
const wzAberta = () => !!S.wz && !S.wz.fim;
function wzNova() { const b = blank(); b.nome = ''; b.wz = {met: 'fixo', b: {}, ob: {}, esp: false, est: false, vis: {}, eq: {}}; ATR.forEach((a, i) => { b.atr[a].base = FIXOS[i]; }); return b; }
async function wzComeca() {
  await saveNow(); S = wzNova(); wzQ = wzInd = ''; await saveNow(); refreshChars();
  if (location.hash === '#criar') { render(); scrollTo(0, 0); } else location.hash = '#criar';
}
// um passo está pronto quando foi visto e não tem pendência; "Ignorar" também vale
function wzOk(p) {
  const w = wzSt(); if (p === 'final') return !!w.fim && !w.velha;
  return (w.velha || !!w.vis[p]) && !C.pend.some(x => x.passo === p);
}

/* ---------- atributos ---------- */
const wzBase = () => Object.fromEntries(ATR.map(a => [a, num(S.atr[a].base)]));
const d6 = () => dado(6);
function dado(n) { const x = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; do crypto.getRandomValues(x); while (x[0] >= lim); return x[0] % n + 1; }
const wzRola = () => Object.fromEntries(ATR.map(a => { const d = [d6(), d6(), d6(), d6()].sort((x, y) => x - y); return [a, d[1] + d[2] + d[3]]; }));
function wzMet(m) {
  const w = wzSt(); if (m === w.met) return;
  w.b[w.met] = wzBase();
  const b = w.b[m] || (m === 'fixo' ? Object.fromEntries(ATR.map((a, i) => [a, FIXOS[i]])) : m === 'rola' ? wzRola() : wzBase());
  w.met = m; ATR.forEach(a => { S.atr[a].base = b[a]; });
}
// + e − trocam de lugar com o valor vizinho
function wzTroca(a, d) {
  const v = num(S.atr[a].base), o = ATR.filter(k => k !== a && (d > 0 ? num(S.atr[k].base) > v : num(S.atr[k].base) < v)).sort((x, y) => d * (S.atr[x].base - S.atr[y].base))[0];
  return o || null;
}
// sugestão ao escolher o Estilo, enquanto o passo não foi visto: o maior valor no atributo primário (p36), depois CON
function wzSugere() {
  const w = wzSt(); if (w.velha || w.vis.atributos || w.met !== 'fixo') return;
  const o = [S.classes[0].prim, 'CON', ...ATR].filter((a, i, L) => L.indexOf(a) === i); o.forEach((a, i) => { S.atr[a].base = FIXOS[i]; });
}
function bonusPoe(k, i, a) {
  const f = fontesBonus(S).find(x => x.k === k); if (!f) return; const w = wzSt(), antes = f.esc.slice(), cheio = L => L.filter(Boolean).length === f.n;
  if (antes[i]) S.atr[antes[i]].bonus = num(S.atr[antes[i]].bonus) - f.v;
  if (a) S.atr[a].bonus = num(S.atr[a].bonus) + f.v;
  const novo = antes.slice(); novo[i] = a; w.ob[k] = novo;
  if (/^ava/.test(k) && cheio(antes) !== cheio(novo)) S.avaFeitos = Math.max(0, num(S.avaFeitos) + (cheio(novo) ? 1 : -1));
}
// trocou a Habilidade Básica: o bônus que ela dava sai junto
function wzSinc() {
  const w = S.wz; if (!w || w.velha || !w.ob.hb || temHB(S, 'Aprimoramento de Atributo')) return;
  w.ob.hb.forEach(a => { if (a) S.atr[a].bonus = num(S.atr[a].bonus) - 1; }); delete w.ob.hb; queueSave();
}

/* ---------- equipamento inicial ---------- */
function eqLinha(nome, q, tag) {
  const w = DATA.armas.find(a => a.nome === nome) || DATA.equipamentos.find(a => a.nome === nome);
  S.inv.push({nome, qtd: q, peso: w && !/L$/.test(w.peso || '') ? pesoNum(w.peso) || '' : '', nota: 'inicial', wz: tag});
  if (w && w.dano && w.cat !== 'Munição' && !S.armas.some(a => a.wz === tag && a.nome === nome)) S.armas.push({nome, bonus: sg(ataqueDe(w)), dano: w.dano, props: w.prop, wz: tag});
}
// proficiência + FOR, ou DES com Acuidade/à distância; a arma favorita pode usar o atributo primário (p37)
function ataqueDe(w) {
  const m = a => C.A[a].m, L = [/Acuidade|distância/i.test(w.prop + w.cat) || w.cat === 'Fogo' ? m('DES') : m('FOR')];
  if (/Acuidade|Arremesso/i.test(w.prop)) L.push(m('FOR'));
  if (S.armaFav === w.nome) L.push(m(C.prim));
  return C.prof + Math.max(...L);
}
function eqDevolve(tag) {
  const w = wzSt(); S.inv = S.inv.filter(x => x.wz !== tag); S.armas = S.armas.filter(x => x.wz !== tag);
  if (tag === 'est' && w.eq.venda) { S.belly = Math.max(0, num(S.belly) - w.eq.venda); delete w.eq.venda; }
  if (tag === 'bel') S.belly = Math.max(0, num(S.belly) - num(w.eq.bel));
  delete w.eq[tag];
}
function eqPega() {
  const w = wzSt(), E = EQ_ESTILO[S.classes[0].est], i = Math.min(num(w.eq.op), E.op.length - 1), o = E.op[i]; if (!o) return;
  if (typeof o === 'number') { S.belly = num(S.belly) + o; w.eq.venda = o; }
  else if (Array.isArray(o)) o.forEach(([n, q]) => eqLinha(n, q, 'est'));
  else {
    const L = Array.from({length: o.n}, (_, j) => (w.eq.arma || [])[j]); if (!L.every(Boolean)) { toast('Escolha a arma primeiro.'); return; }
    [...new Set(L)].forEach(n => eqLinha(n, L.filter(x => x === n).length, 'est'));
  }
  if (E.mais) { S.belly = num(S.belly) + E.mais; w.eq.venda = num(w.eq.venda) + E.mais; }
  w.eq.est = true;
}
function eqBelly(soma) { const w = wzSt(), v = soma * 1000; S.belly = num(S.belly) + v; w.eq.bel = v; toast(`+${fmtB(v)}`); }

/* ---------- telas ---------- */
const wzHead = (t, d, p) => `<div class="wzhead"><h2 id="wzT" tabindex="-1">${t}</h2><p>${d}${p ? ` <span class="pg">${pgTx(p)}</span>` : ''}</p></div>`;
const wzArte = (fn, n) => { const s = typeof fn === 'function' ? fn(n) : ''; return s ? `<span class="wzimg"><img src="${esc(s)}" alt="" loading="lazy"></span>` : ''; };
const wzCard = (act, n, tx, on, img) => `<button class="wzcard ${on ? 'on' : ''}" data-act="${act}" data-k="${esc(n)}" aria-pressed="${!!on}">${img}<b>${esc(n)}</b><small>${esc(tx)}</small><span class="wztag">Escolhido</span></button>`;
const wzFalta = p => { const L = C.pend.filter(x => x.passo === p); return L.length ? `<ul class="wzfalta" role="status">${L.map(x => `<li><span><b>${esc(x.nome)}</b>: ${x.k === 'base' ? 'confira e passe para o próximo passo' : faltaTx(x)}</span><small>${esc(x.dica)}</small></li>`).join('')}</ul>` : ''; };
const wzMore = (t, c) => `<details class="regra"><summary>${t}</summary><p>${txt(c)}</p></details>`;
let wzQ = '', wzInd = ''; // wzInd: lista aberta em História ('ori' Singularidades, 'oni' Defeitos)
const WZ = {
  especie() {
    const w = wzSt(), e = w.esp ? ESPC[S.especie] : null, V = e && VAR_ESP[S.especie], sub = DATA.especies.map(x => x.nome).filter(x => x !== 'Mestiços');
    return `${wzHead('Quem é você?', 'Comece pelo nome e pela espécie. Dá para mudar tudo depois.', 10)}
    <div class="wzconc"><label class="wzret"><input type="file" id="fImg" accept="image/*" class="hidden">${S.imagem ? `<img src="${esc(S.imagem)}" alt="Retrato do personagem">` : '<span>Toque para pôr o retrato</span>'}</label>
      <div class="wzcampos"><label class="larga">Nome${inp('nome', 'text', 'data-r="names" autocomplete="off"')}</label><label>Alcunha${inp('alcunha')}</label><label>Jogador${inp('jogador')}</label>
        <label>Nível em que a campanha começa<select data-wz="nivel">${Array.from({length: 20}, (_, i) => `<option ${C.N === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label><label>Tripulação${inp('tripulacao')}</label></div></div>
    <h3 class="wzh">Espécie</h3><div class="wzcards">${DATA.especies.map(x => wzCard('wzEsp', x.nome, ESP_TX[x.nome] || '', w.esp && S.especie === x.nome, wzArte(typeof arteEspecie === 'function' && arteEspecie, x.nome))).join('')}</div>
    ${e ? `<div class="wzdet"><h3>${esc(e.nome)}</h3><p>PV base ${pvBaseEspecie(S).v} · deslocamento ${fmtM(C.desl)} · nado ${fmtM(C.nado)} ${pg(e.p)}</p>
      <div class="row">${S.especie === 'Mestiços' ? ['especie2', 'especie2b'].map((k, i) => `<label>${i + 1}ª espécie${sel(k, [['', 'Escolha'], ...sub], 'data-r')}</label>`).join('') : ''}
        ${V ? `<label>Variante${sel('varEsp', [['', 'Escolha'], ...Object.keys(V)], 'data-wz="var"')}</label>` : ''}
        ${S.especie === 'Humanos' ? `<label>Falha de caráter${sel('falha', [['', 'Escolha'], ...FALHAS_HUMANAS], 'data-r')}</label>` : ''}
        <label>Tamanho${sel('tamanho', TAMANHOS, 'data-r')}</label></div>
      ${varDe(S) ? wzMore('O que é: ' + esc(S.varEsp), textoVariante(S.especie, S.varEsp)) : ''}${wzMore('Texto completo da espécie', e.texto)}</div>` : ''}`;
  },
  estilo() {
    const w = wzSt(), e = w.est ? EST[S.classes[0].est] : null, pr = e ? atrsPrimarios(e.nome) : [];
    return `${wzHead('Estilo de Combate', 'É a sua vocação: define o dado de vida, as Técnicas e as salvaguardas.', 34)}
    ${estGrupos().map(([g, L], j) => `<h3 class="wzh">${j ? `${EC_NOME} <span class="chip ec">material extra</span>` : esc(g)}</h3>${j ? '<p>Vêm de outro PDF, feito para o OP RPG 2.0, e não do Livro do Jogador. Combine com o Narrador antes de usar.</p>' : ''}<div class="wzcards">${L.map(x => wzCard('wzEst', x.nome, `${EST_TX[x.nome] || ''} d${x.dv}, ${x.primario.map(a => ATRN[a]).join(' ou ')}.`, w.est && S.classes[0].est === x.nome, wzArte(typeof arteEstilo === 'function' && arteEstilo, x.nome))).join('')}</div>`).join('')}
    ${e ? `<div class="wzdet"><h3>${esc(e.nome)} ${pg(e.p)} ${ecChip(e.p)}</h3>${e.livro === 'ec' ? exEscolhas() : ''}<p>Dado de vida d${dvDe(e.nome, S)}. Salvaguardas: ${e.salvaguardas.map(a => ATRN[a]).join(' e ')}. Perícias: ${esc(e.pericias)} Proficiência com: ${esc(e.equipProf)}</p>
      <div class="row"><label>Atributo primário${sel('classes.0.prim', pr.map(a => [a, ATRN[a]]), 'data-wz="prim"' + (pr.length < 2 ? ' disabled' : ''))}</label>
        <label>Arma favorita ${pg(37)}<select data-wz="fav"><option value="">Escolha</option>${favoritasDe(e.nome).map(n => `<option value="${esc(n)}" ${(n === 'Corporal' ? S.corporal : S.armaFav === n && !S.corporal) ? 'selected' : ''}>${n === 'Corporal' ? 'Corporal (os próprios golpes)' : esc(n)}</option>`).join('')}</select></label></div>
      ${(e.caracteristicas || []).filter(c => c.nivel <= num(S.classes[0].nivel) && c.nome !== 'Técnicas').map(c => wzMore(`${esc(c.nome)} <small>nível ${c.nivel}</small>`, c.texto)).join('')}</div>
      ${C.niveisSeg.length ? `<h3 class="wzh">Dados de vida dos níveis seguintes</h3><p>Do 2º ao ${C.N}º nível você rola o dado e soma a Constituição. ${pg(37)}</p>
        <div class="row">${C.niveisSeg.map((x, i) => S.pvModo === 'media' ? '' : `<label style="flex:0 1 84px">${i + 2}º (d${x.d})${inp('pvRol.' + i, 'number', `min="1" max="${x.d}"`)}</label>`).join('')}</div>
        <div class="row" style="margin-top:8px">${S.pvModo === 'media' ? '' : `<button class="sm pri" data-act="wzPv" ${C.semRol ? '' : 'disabled'}>Rolar os que faltam</button>`}<label style="flex:0 1 240px">Como contar${sel('pvModo', [['rolagem', 'Rolagem (o livro)'], ['media', 'Média (regra de mesa)']], 'data-r')}</label></div>` : ''}` : ''}`;
  },
  profissao() {
    const n = (S.profissoes[0] || {}).n, x = DATA.profissoes.find(p => p.nome === n);
    return `${wzHead('Profissão', 'O que você faz a bordo. Dá 2 perícias, ferramentas e características próprias.', 131)}
    <div class="wzcards">${DATA.profissoes.map(p => wzCard('wzProf', p.nome, preview(p.texto), !S.semProf && n === p.nome, '')).join('')}
      ${wzCard('wzProf', 'Sem profissão', 'Você não aprende nenhuma, mas ganha 2 perícias e ajuda os outros (p134).', S.semProf, '')}</div>
    ${x && !S.semProf ? `<div class="wzdet"><h3>${esc(x.nome)} ${pg(x.p)}</h3><p>Perícias: 2 entre ${esc(perDaProf(x.nome).join(', '))}.</p>${wzMore('O que a profissão faz', x.texto)}</div>` : ''}`;
  },
  historia() {
    const a = DATA.antecedentes.find(x => x.nome === S.antecedente), I = individualidades(S), lista = (re, t) => S.habs.map((h, i) => [h, i]).filter(([h]) => re.test(h.cat || '')).map(([h, i]) => `<div class="wzit on"><div><b>${esc(h.n)}</b> <small>${esc(h.cat)} · ${pg(h.p)}</small>${resInd(h) ? `<p class="wzres1">${esc(resInd(h))}</p>` : ''}</div><button data-act="rmHab" data-i="${i}" aria-label="Remover ${esc(h.n)}">Remover</button></div>`).join('');
    const tem = x => S.habs.some(h => h.n === x.nome && h.cat === x.cat), custo = c => /Suaves/.test(c) ? '1 espaço' : /Médi/.test(c) ? '3 espaços' : '4 espaços';
    const catInd = k => { const L = k === 'ori' ? DATA.singularidades : DATA.defeitos; return [...new Set(L.map(x => x.cat))].map(c => `<h4 class="wzniv">${esc(c)} <small>${custo(c)}</small></h4><div class="wzlist wzind">${L.filter(x => x.cat === c).map(x => `<div class="wzit ${tem(x) ? 'on' : ''}"><div><b>${esc(x.nome)}</b><small>${esc(resInd(x))}</small>${wzMore(`Texto do livro ${pg(x.p)}`, textoInd(x.texto))}</div><button data-act="wzInd" data-k="${k}:${esc(x.nome)}" ${tem(x) ? 'class="ghost"' : ''} aria-label="${tem(x) ? 'Remover' : 'Adicionar'} ${esc(x.nome)}">${tem(x) ? 'Remover' : 'Adicionar'}</button></div>`).join('')}</div>`).join(''); };
    return `${wzHead('De onde você vem?', 'O antecedente vem antes dos atributos porque ele dá +2 em um deles.', 170)}
    <div class="wzdet" style="margin-top:0"><div class="row"><label>Antecedente${sel('antecedente', [['', 'Escolha'], ...antOpcoes()], 'data-r')}</label><label>Caminho ${pg(161)}${sel('caminho', [['', 'Escolha'], ...CAMINHOS], 'data-r')}</label></div>
      ${a ? `<p>${esc((a.texto.match(/Perícia: [^\n]*/) || [''])[0])}</p>${wzMore('Texto do antecedente', a.texto)}` : ''}
      <label style="margin-top:10px">Sonho ${pg(160)}${inp('sonho', 'text', 'placeholder="o que faz você ir para o mar"')}</label>
      <label style="margin-top:10px">Código de honra (opcional)${inp('codigo')}</label></div>
    <h3 class="wzh">Singularidades e defeitos <small>regra opcional</small></h3><p>Você tem ${I.lim} espaços: Suave ocupa 1, Média 3 e Forte 4. Cada Singularidade pede um Defeito do mesmo nível. ${pg(161)}</p>
    <p role="status"><b>${I.esp} de ${I.lim}</b> espaços usados.</p>
    <div class="wzlist" style="margin-bottom:12px">${lista(/^Singularidades/)}${lista(/^Defeitos/)}</div>
    <div class="wzseg" role="group" aria-label="Ver a lista">${[['ori', 'Ver Singularidades'], ['oni', 'Ver Defeitos']].map(([k, l]) => `<button data-act="wzIndVer" data-k="${k}" class="${wzInd === k ? 'on' : ''}" aria-expanded="${wzInd === k}">${l}</button>`).join('')}</div>
    ${wzInd ? catInd(wzInd) : ''}
    <h3 class="wzh">Aparência e jeito <small>opcional</small></h3><div class="wzdet" style="margin-top:0"><div class="row"><label>Idade${inp('reg.idade')}</label><label>Altura${inp('reg.altura')}</label><label>Peso${inp('reg.peso')}</label></div>
      <div class="row" style="margin-top:8px"><label>Aparência${ta('reg.aparencia')}</label><label>Personalidade${ta('reg.personalidade')}</label></div><label style="margin-top:8px">História${ta('reg.historia')}</label></div>`;
  },
  atributos() {
    const w = wzSt(), mao = w.velha || w.met === 'mao', B = fontesBonus(S);
    return `${wzHead('Atributos', 'Distribua os seis valores. Seu atributo primário é ' + ATRN[S.classes[0].prim] + ': vale pôr o maior nele.', 11)}
    ${w.velha ? '<p class="note">Esta ficha foi feita antes do guia: mexa direto na base e no bônus.</p>' : `<div class="wzseg" role="group" aria-label="Como gerar os valores">${[['fixo', 'Valores fixos'], ['rola', 'Rolar 4d6'], ['mao', 'Rolei na mesa']].map(([k, l]) => `<button class="${w.met === k ? 'on' : ''}" data-act="wzMet" data-k="${k}" aria-pressed="${w.met === k}">${l}</button>`).join('')}</div>`}
    ${w.met === 'rola' && !w.velha ? '<p><button class="sm" data-act="wzRola">Rolar tudo de novo</button></p>' : ''}
    <div class="wzatr"><div class="wzrows">${ATR.map(a => { const v = num(S.atr[a].base), b = num(S.atr[a].bonus), nm = `<div><b>${ATRN[a]}</b><small>${ATR_TX[a]}${b ? ` · base ${v} ${sg(b)}` : ''}</small></div>`;
      return mao ? `<div class="wzrow mao">${nm}<label>Base${inp('atr.' + a + '.base', 'number', 'min="1" max="30" data-r')}</label>${w.velha ? `<label>Bônus${inp('atr.' + a + '.bonus', 'number', 'data-r')}</label>` : ''}<span class="v">${C.A[a].v}</span><span class="m">${sg(C.A[a].m)}</span></div>`
        : `<div class="wzrow">${nm}<button data-act="wzAt" data-k="${a}" data-n="-1" ${wzTroca(a, -1) ? '' : 'disabled'} aria-label="Diminuir ${ATRN[a]}">−</button><span class="v">${C.A[a].v}</span><button data-act="wzAt" data-k="${a}" data-n="1" ${wzTroca(a, 1) ? '' : 'disabled'} aria-label="Aumentar ${ATRN[a]}">+</button><span class="m">${sg(C.A[a].m)}</span></div>`; }).join('')}</div>
      <div class="wzroda" aria-hidden="true">${ATR.map((a, i) => `<div class="wzn" style="--i:${i}"><b>${C.A[a].v}</b><small>${ATRN[a]}</small></div>`).join('')}</div></div>
    ${B.length ? `<h3 class="wzh">Bônus</h3><p>Cada fonte soma sozinha no atributo escolhido. Não digite de novo no campo Bônus da ficha.</p>
      <div class="wzlist">${B.map(f => `<div class="wzit ${f.esc.every(Boolean) ? 'on' : ''}"><div><b>${esc(f.l)}</b> ${pg(f.p)}<br><small>${esc(f.d)}</small></div><div class="row">${f.esc.map((v, i) => `<label>+${f.v} em<select data-wz="ob" data-k="${f.k}" data-i="${i}"><option value="">Escolha</option>${ATR.map(a => `<option value="${a}" ${v === a ? 'selected' : ''}>${ATRN[a]}</option>`).join('')}</select></label>`).join('')}</div></div>`).join('')}</div>` : ''}`;
  },
  pericias() {
    const P = C.perFontes, pode = new Set(P.fontes.flatMap(f => f.de)), e = (varDe(S) || {}).exp;
    return `${wzHead('Perícias', 'Toque para ficar proficiente' + (e ? ', toque de novo para dobrar a proficiência' : '') + ' e mais uma vez para tirar.', 260)}
    <div class="wzdet" style="margin:0 0 16px"><p role="status"><b>${P.tem} de ${P.dev}</b> escolhidas.</p>
      ${P.fontes.length ? P.fontes.map(f => `<p><b>${esc(f.l)}</b> (${f.tem.length} de ${f.n}) ${pg(f.p)}: ${f.tem.length ? esc(f.tem.join(', ')) : f.de.length > 12 ? 'quase todas valem' : esc(f.de.join(', '))}${f.tem.length && f.tem.length < f.n && f.de.length <= 12 ? '. Ainda pode: ' + esc(f.de.filter(x => !f.tem.includes(x)).join(', ')) : ''}</p>`).join('') : '<p>Escolha antes o Estilo, a profissão e o antecedente: são eles que dão perícias.</p>'}
      ${S.especie === 'Mestiços' ? '<p>Mestiço: se um dos benefícios escolhidos der perícias, marque também. Elas aparecem como “fora das suas opções”, e tudo bem.</p>' : ''}
      ${P.fora.length ? `<p>Fora das suas opções ou a mais: ${esc(P.fora.join(', '))}. Deixe marcada só se vier de outro lugar (Singularidade, treinamento, Narrador).</p>` : ''}</div>
    <div class="wzgrid">${PERICIAS.map(([n]) => { const x = S.per[n] || {}, q = x.e ? 'dobrada' : x.p ? 'proficiente' : 'sem proficiência', t = C.per[n];
      return `<button class="wzp ${x.e ? 'm' : x.p ? 't' : ''}" data-act="wzPer" data-k="${n}" aria-label="${n}, ${q}, ${sg(t.t)}"><b>${n}</b><small>${ATRN[t.atr]}${pode.has(n) ? '' : ' · fora das opções'}</small><span class="v">${sg(t.t)}</span><i aria-hidden="true">${x.e ? '×2' : x.p ? '✓' : '+'}</i></button>`; }).join('')}</div>`;
  },
  tecnicas() {
    const est = S.classes[0].est, e1 = EST[est] || {}, n = Math.min(3, C.N), q = wzQ.trim().toLowerCase(), tem = new Set(hbsDe(S));
    const HBs = DATA.habilidadesBasicas.filter(h => !q || (h.nome + ' ' + h.texto).toLowerCase().includes(q)), nv = num(S.classes[0].nivel), gen = exGenio(S).includes(est), T = (gen ? [] : e1.tecnicas || []).filter(t => t.tipo === 'auxiliar' || t.grau <= grauMax(nv)), minhas = new Set(S.tecnicas.map(t => t.n));
    const L = C.lembretes.find(x => x.k === 'tec') || {tem: 0, dev: 0}, usadas = S.hbs.slice(0, 3).filter(Boolean).length;
    if (!wzSt().est) return `${wzHead('Habilidades e Técnicas', 'Falta escolher o Estilo de Combate: é ele que dá as Técnicas.')}<p><button class="pri" data-act="wzIr" data-k="estilo">Escolher o Estilo</button></p>`;
    const btn = (on, a, k, l) => `<button class="sm ${on ? '' : 'pri'}" data-act="${a}" data-k="${esc(k)}" aria-label="${on ? 'Remover' : 'Adicionar'} ${esc(l)}">${on ? 'Remover' : 'Adicionar'}</button>`;
    return `${wzHead('Habilidades e Técnicas', 'Primeiro as Habilidades Básicas, depois as Técnicas do seu Estilo.', 38)}
    <h3 class="wzh">Habilidade inata do ${esc(est)}</h3><div class="wzcards">${(e1.hbInata || []).map(h => wzCard('wzInata', h, preview((HB[h] || {}).texto, h), S.hbInata === h, '')).join('')}</div>
    <h3 class="wzh">Habilidades Básicas</h3><p role="status"><b>${usadas} de ${n}</b> ${n > 1 ? 'escolhidas' : 'escolhida'}. Nenhuma pode repetir.</p>
    <input id="wzq" class="wzq" value="${esc(wzQ)}" placeholder="buscar, ex.: vida, sorte" aria-label="Buscar Habilidade Básica">
    <div class="hlist" id="wzHb" style="margin-top:10px">${HBs.filter(h => h.nome !== S.hbInata).map(h => habCard({n: h.nome, d: h.texto, p: h.p, k: 'esp', cat: 'Habilidade Básica'}, {have: tem.has(h.nome), end: btn(tem.has(h.nome), 'wzHb', h.nome, h.nome)})).join('') || '<p class="note">Nada encontrado.</p>'}</div>
    <h3 class="wzh">Técnicas</h3>${gen ? exGenHtml() : `<p role="status"><b>${L.tem} de ${L.dev}</b>. No 1º nível são uma de Combate e uma Auxiliar; seu grau máximo é ${grauMax(nv)}º. ${pg(35)}</p>`}
    <div class="hlist">${S.tecnicas.map((t, i) => t.fixa && T.some(x => x.nome === t.n) ? '' : tecCard(t, i, 'tecnicas')).join('')}
      ${T.map(t => habCard({n: t.nome, d: [t.dano, t.alc, t.desc].filter(Boolean).join('\n'), p: t.p, k: 'esp', cat: t.tipo === 'auxiliar' ? 'Auxiliar' : `Combate, ${t.grau}º grau`}, {have: minhas.has(t.nome), end: btn(minhas.has(t.nome), 'wzTec', t.nome, t.nome)})).join('')}</div>
    ${gen ? '' : `<div class="row" style="margin-top:10px"><button class="sm" data-act="novaTec" data-o="estilo" data-t="combate">Criar Técnica de Combate</button><button class="sm" data-act="novaTec" data-o="estilo" data-t="auxiliar">Criar Técnica Auxiliar</button></div>
    <p class="note">Criar a sua no lugar da pronta é permitido, com aprovação do Narrador.</p>`}`;
  },
  equipamento() {
    const w = wzSt(), est = S.classes[0].est, E = EQ_ESTILO[est], pf = (S.profissoes[0] || {}).n, i = E ? Math.min(num(w.eq.op), E.op.length - 1) : 0, o = E && E.op[i];
    if (w.velha) return `${wzHead('Equipamento', 'Esta ficha foi feita antes do guia, então o equipamento inicial não é cobrado dela.')}<p><a href="#inventario">Abrir o inventário</a></p>`;
    if (!w.est) return `${wzHead('Equipamento', 'Falta escolher o Estilo de Combate: é ele que dá as armas e os Bellys.')}<p><button class="pri" data-act="wzIr" data-k="estilo">Escolher o Estilo</button></p>`;
    const nome = x => typeof x === 'number' ? fmtB(x) + ' no lugar da arma' : Array.isArray(x) ? x.map(([n, q]) => (q > 1 ? q + '× ' : '') + n).join(' + ') : `${x.n > 1 ? x.n + ' armas' : 'Uma arma'} ${x.cat === 'Marciais' ? 'marcial' : x.cat.toLowerCase()} à sua escolha`;
    const pronto = (t, tag, d) => `<div class="wzit on"><div><b>${t}</b><br><small>${esc(d)}</small></div><button data-act="wzEqTira" data-k="${tag}">Devolver</button></div>`;
    const do_ = tag => S.inv.filter(x => x.wz === tag).map(x => (num(x.qtd) > 1 ? x.qtd + '× ' : '') + x.nome).join(', ');
    return `${wzHead('Equipamento inicial', 'O Estilo dá armas e Bellys; a profissão dá as ferramentas.', 34)}
    <h3 class="wzh">Do Estilo: ${esc(est)}</h3><div class="wzlist">${w.eq.est ? pronto('Armas recebidas', 'est', E.mais ? do_('est') + ' e ' + fmtB(E.mais) : w.eq.venda ? fmtB(w.eq.venda) + ' no lugar da arma' : do_('est'))
      : !E.op.length ? '<p>Este Estilo só dá Bellys.</p>'
      : `<div class="wzit"><div class="row"><label>Opção${E.op.length > 1 ? `<select data-wz="eqop">${E.op.map((x, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${esc(nome(x))}</option>`).join('')}</select>` : `<br><b>${esc(nome(o))}${E.mais ? ' + ' + fmtB(E.mais) : ''}</b>`}</label>
        ${o && o.cat ? Array.from({length: o.n}, (_, j) => `<label>Arma${o.n > 1 ? ' ' + (j + 1) : ''}<select data-wz="eqarma" data-i="${j}"><option value="">Escolha</option>${DATA.armas.filter(a => a.cat === o.cat).map(a => `<option ${(w.eq.arma || [])[j] === a.nome ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select></label>`).join('') : ''}</div><button class="pri" data-act="wzEqPega">Pegar</button></div>`}
      ${w.eq.bel ? pronto('Bellys iniciais', 'bel', fmtB(w.eq.bel)) : `<div class="wzit"><div><b>Bellys: ${E.d.join('d')} × 1000</b><br><small>role aqui ou ponha a soma dos dados que você rolou na mesa</small></div><div class="row"><button class="pri" data-act="wzBel">Rolar ${E.d.join('d')}</button><label style="flex:0 1 110px">Soma<input id="wzSoma" type="number" inputmode="numeric" min="${E.d[0]}" max="${E.d[0] * E.d[1]}"></label><button data-act="wzBelMao">Usar soma</button></div></div>`}</div>
    ${PROF1[pf] && !S.semProf ? `<h3 class="wzh">Da profissão: ${esc(pf)}</h3><div class="wzlist">${w.eq.prof ? pronto('Ferramentas recebidas', 'prof', do_('prof')) : `<div class="wzit"><div><b>Ferramentas de ${esc(pf)}</b> ${pg(133)}<br><small>${esc(itensDaProf(pf).map(([n, q]) => (q > 1 ? q + '× ' : '') + n).join(', '))}</small></div><button class="pri" data-act="wzEqProf">Pegar</button></div>`}</div>` : ''}
    <p role="status">Carga: <b>${String(+C.carga.toFixed(1)).replace('.', ',')} de ${C.cargaMax} kg</b>. Você tem <b>${fmtB(S.belly)}</b>. O livro não dá o peso de livros e ferramentas soltas, então eles entram sem peso.</p>`;
  },
  final() {
    const w = wzSt(), per = PERICIAS.filter(([n]) => (S.per[n] || {}).p || (S.per[n] || {}).e).map(([n]) => n + ((S.per[n] || {}).e ? ' (×2)' : '')), b = (t, c) => `<div><b>${t}</b><p>${c || 'nada ainda'}</p></div>`;
    const sub = [w.esp ? (S.varEsp && varDe(S) ? S.varEsp : S.especie) : '', w.est ? S.classes.map(c => c.est + ' ' + c.nivel).join(' / ') : '', S.semProf ? 'sem profissão' : (S.profissoes[0] || {}).n].filter(Boolean).join(' · ');
    return `${wzHead(esc((S.nome || '').trim() || 'Sem nome'), esc(sub || 'Confira o que falta antes de zarpar.'))}
    <div class="wzres">${b('Combate', `${C.pvMax} PV, ${C.ppMax} PP<br>CR ${C.cr}, CD ${C.cd}<br>Iniciativa ${sg(C.ini)}, deslocamento ${fmtM(C.desl)}`)}${b('Atributos', ATR.map(a => `${ATRN[a]} ${C.A[a].v} (${sg(C.A[a].m)})`).join('<br>'))}
      ${b('Perícias', esc(per.join(', ')))}${b('Habilidades Básicas', hbsDe(S).map(esc).join('<br>'))}${b('Técnicas', S.tecnicas.map(t => esc(t.n || 'sem nome')).join('<br>'))}${b('História', [S.antecedente, S.caminho, S.sonho].filter(Boolean).map(esc).join('<br>'))}</div>
    ${C.pend.length ? `<h3 class="wzh">Ainda falta</h3><p>Dá para abrir a ficha assim e completar depois: ela continua avisando.</p><ul class="wzfalta">${C.pend.map(x => `<li><span><b>${esc(x.nome)}</b>: ${faltaTx(x)}</span><button class="sm" data-act="pendIr" data-k="${x.k}">Resolver</button></li>`).join('')}</ul>` : '<p role="status" style="margin-top:18px"><b>Tudo certo para este nível. Bons ventos!</b></p>'}`;
  }
};
function vCriar() {
  const w = wzSt(), p = wzPasso(), i = PASSOS.findIndex(x => x[0] === p), b = (l, k, v) => `<span><small>${l}</small><b>${cv(k, v)}</b></span>`, sim = w.esp && w.est;
  return `<div class="wz" data-passo="${p}"><ol class="wzsteps">${PASSOS.map(([k, l]) => { const ok = wzOk(k); return `<li><button class="wzs ${k === p ? 'on' : ''} ${ok ? 'ok' : ''}" data-act="wzIr" data-k="${k}" ${k === p ? 'aria-current="step"' : ''}><i class="wzok" aria-hidden="true">✓</i>${l}${ok ? '<span class="vh"> (pronto)</span>' : ''}</button></li>`; }).join('')}</ol>
  ${WZ[p]()}${p === 'final' ? '' : `<div id="wzFalta">${wzFalta(p)}</div>`}
  <div class="wznav">${i ? `<button data-act="wzIr" data-k="${PASSOS[i - 1][0]}">Voltar</button>` : '<button data-act="wzSai">Ir direto para a ficha</button>'}${i < PASSOS.length - 1 ? `${w.fim ? '<button data-act="wzSai">Voltar para a ficha</button>' : ''}<button class="pri" data-act="wzIr" data-k="${PASSOS[i + 1][0]}">Próximo: ${PASSOS[i + 1][1]}</button>` : '<button class="pri" data-act="wzFim">Abrir a ficha</button>'}</div>
  <div class="wzbar" aria-label="Resumo">${b('Nível', 'N', C.N)}${sim ? b('PV', 'pvMax', C.pvMax) : '<span><small>PV</small><b>–</b></span>'}${b('PP', 'ppMax', C.ppMax)}${b('CR', 'cr', C.cr)}${w.est ? b('CD', 'cd', C.cd) : '<span><small>CD</small><b>–</b></span>'}${b('Faltam', 'nPend', C.pend.length)}</div></div>`;
}

/* ---------- pendências: painel, números nas abas, "Resolver" ---------- */
const faltaTx = x => x.st === 'over' ? `passou em ${x.tem - x.dev}` : x.dev === 1 && !x.tem ? 'falta' : `${x.dev - x.tem > 1 ? 'faltam' : 'falta'} ${x.dev - x.tem}`;
const nPendTx = n => `${n} ${n === 1 ? 'pendência' : 'pendências'}`;
let lembAberto = false, pendAlvo = '';
function lembrete() {
  const P = C.pend, R = C.lembretes.filter(x => !P.includes(x)), nF = P.filter(x => x.st === 'falta').length, nO = P.length - nF;
  const chip = x => `<div class="lchip ${x.ign ? '' : x.st}"><span>${esc(x.nome)} ${pg(x.p)}</span><b>${x.tem} / ${x.dev}</b><small>${x.st === 'ok' ? x.livre && x.tem < x.dev ? 'sem pressa' : 'em dia' : x.ign ? faltaTx(x) + ' (aviso desligado)' : `<strong>${faltaTx(x)}</strong>`}${x.dica ? ' · ' + esc(x.dica) : ''}</small>
    ${x.st === 'ok' ? '' : `<span class="lact">${x.ign ? `<button class="sm ghost" data-act="pendVolta" data-k="${x.k}">Voltar a avisar</button>` : `<button class="sm" data-act="pendIr" data-k="${x.k}" aria-label="Resolver: ${esc(x.nome)}">Resolver</button>${x.st === 'falta' ? `<button class="sm ghost" data-act="pendOff" data-k="${x.k}" data-n="${x.dev}" title="Não avisar até este número mudar" aria-label="Ignorar: ${esc(x.nome)}">Ignorar</button>` : ''}`}</span>`}</div>`;
  return `<section class="p c12 lemb" aria-label="Pendências da ficha"><div class="lhead"><div><b>Nível ${C.N} · ${esc(C.estagio)}</b><small>${cv('xpInfo', xpInfo())} · proficiência ${sg(C.prof)} · Técnicas até o ${grauMax(Math.min(20, C.N))}º grau</small></div>
    <p class="lsum ${P.length ? 'bad' : 'good'}" role="status">${P.length ? [nF ? nPendTx(nF) : '', nO ? `${nO} acima do limite` : ''].filter(Boolean).join(' · ') : 'Tudo em dia para este nível ✓'}</p></div>
    ${wzAberta() ? '<p class="lguia"><button class="sm pri" data-act="wzVolta">Continuar o guia de criação</button> <button class="sm ghost" data-act="wzDispensa">Dispensar o guia</button></p>' : ''}
    ${P.length ? `<div class="lrow">${P.map(chip).join('')}</div>` : ''}
    <details class="lok" ${lembAberto ? 'open' : ''}><summary>Em dia (${R.length})</summary><div class="lrow">${R.map(chip).join('')}</div></details>
    ${C.avisos.length ? `<div class="list" style="margin-top:8px">${C.avisos.map(a => `<p class="warn">${esc(a)}</p>`).join('')}</div>` : ''}</section>`;
}
// aba do menu em que cada pendência conta
const pendAba = x => '#' + (x.aba || 'ficha');
let avNivel = {id: '', N: 0};
// chamado a cada mudança (upd): refaz os números sem redesenhar a página
function avisaPend() {
  const P = S._vazia ? [] : C.pend;
  document.querySelectorAll('#nav a').forEach(a => {
    const n = P.filter(x => pendAba(x) === a.getAttribute('href')).length;
    if (n) { a.dataset.falta = n; a.setAttribute('aria-label', `${a.textContent}: ${nPendTx(n)}`); } else { delete a.dataset.falta; a.removeAttribute('aria-label'); }
  });
  const el = document.querySelector('.lemb');
  if (el && !el.contains(document.activeElement)) { const t = document.createElement('template'); t.innerHTML = lembrete(); if (t.content.firstElementChild.outerHTML !== el.outerHTML) el.replaceWith(t.content); }
  const f = $('#wzFalta'); if (f) f.innerHTML = wzFalta(wzPasso());
  if (!S._vazia && avNivel.id === S.id && C.N > avNivel.N && route() !== 'criar') { const t = pendNivel(); if (t) toast(`Nível ${C.N}! ${t}`); }
  avNivel = {id: S._vazia ? '' : S.id, N: C.N};
}
function pendNivel() { const F = C.pend.filter(x => x.st === 'falta'); return F.length ? 'Falta: ' + F.slice(0, 4).map(x => x.nome.replace(/[A-ZÀ-Ú](?=[a-zà-ú])/g, c => c.toLowerCase()) + (x.dev - x.tem > 1 ? ` (${x.dev - x.tem})` : '')).join(', ') + (F.length > 4 ? ` e mais ${F.length - 4}` : '') + '.' : ''; }
function pendIr(k) {
  const x = C.lembretes.find(y => y.k === k); if (!x) return;
  if (x.passo && (wzAberta() || !x.aba || route() === 'criar')) { location.hash = '#criar?p=' + x.passo; return; }
  if (x.cat) { F.cat = x.cat; F.q = ''; }
  pendAlvo = x.sec || (x.cat ? 'cat' : ''); if (route() === x.aba) { render(); pendFoca(); } else location.hash = '#' + x.aba;
}
// depois de trocar de aba, leva à seção certa
function pendFoca() {
  if (!pendAlvo) return; const el = document.getElementById(pendAlvo); pendAlvo = ''; if (!el) return;
  el.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  el.setAttribute('tabindex', '-1'); el.focus({preventScroll: true});
}

/* ---------- eventos ---------- */
// redesenha sem perder a rolagem nem o foco do teclado
function wzRe(b) {
  const d = b && b.dataset, at = d ? ['act', 'k', 'n', 'i', 'wz'].filter(x => d[x] !== undefined).map(x => `[data-${x}="${CSS.escape(d[x])}"]`).join('') : '';
  queueSave(); keepScroll(render);
  if (at) { const x = main.querySelector(at); if (x && !x.disabled) x.focus({preventScroll: true}); }
}
main.addEventListener('click', e => {
  const b = e.target.closest('[data-act^="wz"],[data-act^="pend"]'); if (!b) return; e.preventDefault();
  const a = b.dataset.act, k = b.dataset.k, w = S.wz;
  if (a === 'pendIr') { if (route() === 'criar') { wzSt().vis[wzPasso()] = true; queueSave(); } pendIr(k); return; }
  if (a === 'pendOff') { S.avOff[k] = +b.dataset.n; wzRe(); return; }
  if (a === 'pendVolta') { delete S.avOff[k]; wzRe(); return; }
  if (a === 'wzDispensa') { w.fim = true; wzRe(); return; }
  if (a === 'wzVolta') { location.hash = '#criar?p=' + (PASSOS.find(([x]) => !wzOk(x)) || ['final'])[0]; return; }
  wzSt();
  if (a === 'wzIr' || a === 'wzSai' || a === 'wzFim') {
    S.wz.vis[wzPasso()] = true; if (a === 'wzFim') S.wz.fim = true; saveNow(); refreshChars();
    location.hash = a === 'wzIr' ? '#criar?p=' + k : '#ficha'; return;
  }
  const A = {
    wzEsp() { if (S.especie !== k) { S.varEsp = ''; S.falha = ''; S.especie2 = S.especie2b = ''; } S.especie = k; S.wz.esp = true; S.tamanho = k === 'Mestiços' ? S.tamanho : /\(Miúdo/.test((ESPC[k].campos || {}).Tamanho) ? 'Miúdo' : /\(Enorme/.test((ESPC[k].campos || {}).Tamanho) ? 'Enorme' : 'Médio'; },
    wzEst() {
      if (S.classes[0].est !== k || !S.wz.est) {
        const antes = S.classes[0].est;
        if (!S.wz.velha) { if (S.wz.eq.est) eqDevolve('est'); if (S.wz.eq.bel) eqDevolve('bel'); S.wz.eq.op = 0; S.wz.eq.arma = []; }
        S.tecnicas = S.tecnicas.filter(t => !(t.fixa && t.estilo === antes && !S.classes.slice(1).some(c => c.est === antes)));
        S.classes[0].est = k; S.classes[0].prim = atrsPrimarios(k)[0]; S.cdAtr = ''; S.armaFav = ''; S.corporal = false; if (!(EST[k].hbInata || []).includes(S.hbInata)) S.hbInata = '';
      }
      S.wz.est = true; wzSugere();
    },
    wzProf() {
      if (!S.wz.velha && S.wz.eq.prof && (S.profissoes[0] || {}).n !== k) eqDevolve('prof');
      if (k === 'Sem profissão') { S.semProf = true; S.profissoes = [{n: '', grad: 'Profissional'}]; } else { S.semProf = false; S.profissoes[0] = {n: k, grad: (S.profissoes[0] || {}).n === k ? S.profissoes[0].grad : 'Profissional'}; }
    },
    wzMet() { wzMet(k); }, wzRola() { const r = wzRola(); ATR.forEach(x => { S.atr[x].base = r[x]; }); },
    wzAt() { const o = wzTroca(k, +b.dataset.n); if (!o) return; const v = S.atr[k].base; S.atr[k].base = S.atr[o].base; S.atr[o].base = v; },
    wzPv() { C.niveisSeg.forEach((x, i) => { const r = S.pvRol[i]; if (r === '' || r == null || isNaN(+r)) S.pvRol[i] = indHab(S, 'Corpo Vigoroso') ? Math.max(dado(x.d), dado(x.d)) : dado(x.d); }); },
    wzPer() { const x = S.per[k] = S.per[k] || {}; if (x.e) { x.e = false; x.p = false; } else if (x.p && (varDe(S) || {}).exp) x.e = true; else x.p = !x.p; },
    wzInata() { S.hbInata = S.hbInata === k ? '' : k; S.hbs = S.hbs.map(h => h === k ? '' : h); },
    wzHb() { const i = S.hbs.indexOf(k); if (i >= 0) { S.hbs[i] = ''; return; } const v = [0, 1, 2].find(j => j < C.N && !S.hbs[j]); if (v === undefined) { toast(`No nível ${C.N} você escolhe ${Math.min(3, C.N)}. Remova uma para trocar.`); return; } S.hbs[v] = k; },
    wzTec() {
      const i = S.tecnicas.findIndex(t => t.n === k); if (i >= 0) { S.tecnicas.splice(i, 1); return; }
      const x = (EST[S.classes[0].est].tecnicas || []).find(y => y.nome === k); if (x) S.tecnicas.push(tecDoLivro(x, S.classes[0].est));
    },
    wzIndVer() { wzInd = wzInd === k ? '' : k; },
    wzInd() { const i = S.habs.findIndex(h => h.id === k && ehInd(h.cat)); if (i >= 0) S.habs.splice(i, 1); else addDoCatalogo(k); },
    wzEqPega() { eqPega(); }, wzEqTira() { eqDevolve(k); },
    wzEqProf() { itensDaProf(S.profissoes[0].n).forEach(([n, q]) => eqLinha(n, q, 'prof')); S.wz.eq.prof = true; },
    wzBel() { const [n, d] = EQ_ESTILO[S.classes[0].est].d; let s = 0; for (let i = 0; i < n; i++) s += dado(d); eqBelly(s); },
    wzBelMao() { const [n, d] = EQ_ESTILO[S.classes[0].est].d, v = num(($('#wzSoma') || {}).value); if (v < n || v > n * d || v % 1) { toast(`A soma de ${n}d${d} vai de ${n} a ${n * d}.`); return; } eqBelly(v); }
  };
  if (!A[a]) return; A[a](); wzRe(b);
});
main.addEventListener('change', e => {
  const t = e.target, z = t.dataset.wz; if (!z) return; const w = wzSt(), v = t.value;
  if (z === 'nivel') { S.classes = [S.classes[0]]; S.classes[0].nivel = +v; S.xp = (XP_TAB().find(r => r.nivel === +v) || {xp: 0}).xp; S.hbs = S.hbs.map((h, i) => i < +v ? h : ''); }
  else if (z === 'var') { S.varEsp = v; const x = varDe(S); if (x && x.tam) S.tamanho = x.tam; else if (S.especie === 'Humanos') S.tamanho = 'Médio'; }
  else if (z === 'prim') { S.classes[0].prim = v; wzSugere(); }
  else if (z === 'fav') { S.corporal = v === 'Corporal'; S.armaFav = v === 'Corporal' ? '' : v; }
  else if (z === 'ob') bonusPoe(t.dataset.k, +t.dataset.i, v);
  else if (z === 'eqop') { w.eq.op = +v; w.eq.arma = []; }
  else if (z === 'eqarma') { w.eq.arma = w.eq.arma || []; w.eq.arma[+t.dataset.i] = v; }
  else return;
  wzRe(t);
});
main.addEventListener('input', e => { if (e.target.id === 'wzq') { wzQ = e.target.value; keepScroll(render); } });
main.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('lok')) lembAberto = e.target.open; }, true);
