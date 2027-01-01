/* ================= INVENTÁRIO E REGISTRO ================= */
let armQ = '', eqQ = '';
function vInv() {
  const aq = armQ.trim().toLowerCase(), eq = eqQ.trim().toLowerCase();
  const armas = DATA.armas.map((a, k) => ({...a, k})).filter(a => !aq || (a.nome + ' ' + a.cat + ' ' + a.prop).toLowerCase().includes(aq));
  const eqs = DATA.equipamentos.map((a, k) => ({...a, k})).filter(a => !eq || (a.nome + ' ' + a.cat).toLowerCase().includes(eq));
  return `<div class="grid">
  <section class="p c8"><h2>Inventário <small>carga ${cv('carga', String(+C.carga.toFixed(1)).replace('.', ','))} / ${cv('cargaMax', C.cargaMax)} kg ${pg(265)}</small></h2>
    ${bar(C.carga, C.cargaMax)}
    <div class="scroll" style="margin-top:8px"><table><thead><tr><th>Item</th><th class="n">Qtd.</th><th class="n">Peso (kg)</th><th>Notas</th><th></th></tr></thead><tbody>
    ${S.inv.map((x, i) => `<tr><td>${inp('inv.' + i + '.nome', 'text', 'aria-label="Item" style="min-width:150px"')}</td><td class="n">${inp('inv.' + i + '.qtd', 'number', 'aria-label="Quantidade"')}</td><td class="n">${inp('inv.' + i + '.peso', 'text', 'inputmode="decimal" aria-label="Peso"')}</td><td>${inp('inv.' + i + '.nota', 'text', 'aria-label="Notas"')}</td><td><button class="del" data-act="rmInv" data-i="${i}" aria-label="Remover item">×</button></td></tr>`).join('')}
    </tbody></table></div><button class="sm ghost" data-act="addInv" style="margin-top:6px">+ Item</button>
    <p class="note">Capacidade = 10 × Força, dobra a cada tamanho acima de Médio e cai à metade para Miúdo ${pg(265)}. Outros: ${inp('outros.carga', 'number', 'style="width:70px;display:inline-block" aria-label="Outros na carga"')}</p></section>
  <section class="p c4"><h2>Bellys</h2><div class="stat"><b>${fmtB(S.belly)}</b>${inp('belly', 'number', 'aria-label="Bellys" data-r')}</div>
    <div class="row" style="gap:6px;margin-top:8px"><input id="qB" type="number" inputmode="numeric" placeholder="valor" aria-label="Valor em Bellys" style="width:110px"><button class="sm" data-act="ganhaB">Ganhar</button><button class="sm ghost" data-act="gastaB">Gastar</button></div></section>
  <section class="p c12"><h2>Treinamentos ${pg(176)} <small>PT ${cv('ptGasto', C.ptGasto)} / ${cv('ptTotal', C.ptTotal)} · ${esc(partsTxt(C.ptParts))}</small></h2>
    <div class="hlist">${S.treinos.map((t, i) => `<details class="hab k-desp ${t.feitas >= t.etapas ? 'have' : ''}"><summary><span class="seal" aria-hidden="true">${t.pt ?? ''}</span><span class="ht"><b>${esc(t.n)}</b><span class="hsub">${t.feitas >= t.etapas ? 'concluído' : `${t.feitas || 0} de ${t.etapas} etapa(s) · ${esc(t.tempo || '')}`}</span></span>
      <span class="hend"><span data-stop><span class="tsteps">${Array.from({length: t.etapas}, (_, k) => `<input type="checkbox" data-act="etapa" data-i="${i}" data-k="${k + 1}" ${(t.feitas || 0) > k ? 'checked' : ''} aria-label="Etapa ${k + 1}">`).join('')}</span><button class="del" data-act="rmTreino" data-i="${i}" aria-label="Remover treinamento">×</button></span><span class="chev" aria-hidden="true"></span></span>
      <span class="chips"><span class="chip">${t.pt} PT</span>${t.req ? `<span class="chip plain">${esc(t.req)}</span>` : ''}${t.p ? `<span class="chip plain">${pgTx(t.p)}</span>` : ''}</span></summary>
      <div class="body"><div class="row"><label style="flex:0 1 90px">PT${inp('treinos.' + i + '.pt', 'number', 'data-r')}</label><label style="flex:0 1 110px">Etapas${inp('treinos.' + i + '.etapas', 'number', 'min="1" max="20" data-r')}</label></div>${txt(t.d)}</div></details>`).join('') || '<p class="note">Nenhum treinamento. Adicione pelo catálogo da aba Habilidades.</p>'}</div>
    <div class="row" style="margin-top:8px"><button class="sm ghost" data-act="irHabs" data-c="Treinamentos Simples">Ver treinamentos no catálogo</button><label style="flex:0 1 160px">PT extras (Narrador)${inp('outros.pt', 'number', 'data-r')}</label></div></section>
  <section class="p c6"><h2>Armas do livro ${pg(251)}</h2><input id="aq" value="${esc(armQ)}" placeholder="buscar arma, ex.: katana" aria-label="Buscar arma" style="margin-bottom:8px">
    <div class="scroll" style="max-height:420px"><table><thead><tr><th>Arma</th><th>Dano</th><th>Propriedades</th><th></th></tr></thead><tbody>
    ${armas.map(a => `<tr><td><b>${esc(a.nome)}</b><br><small class="note">${esc(a.cat)} · ${fmtB(a.preco)} · ${esc(a.peso)} · p${a.p}</small></td><td>${esc(a.dano || a.danoNota || '—')}</td><td><small>${esc(a.prop)}</small></td><td><button class="sm" data-act="pegaArma" data-k="${a.k}">Pegar</button></td></tr>`).join('')}</tbody></table></div></section>
  <section class="p c6"><h2>Equipamentos ${pg(244)}</h2><input id="eq" value="${esc(eqQ)}" placeholder="buscar, ex.: kit" aria-label="Buscar equipamento" style="margin-bottom:8px">
    <div class="scroll" style="max-height:420px"><table><thead><tr><th>Item</th><th>Preço</th><th></th></tr></thead><tbody>
    ${eqs.map(a => `<tr title="${esc(a.texto)}"><td><b>${esc(a.nome)}</b><br><small class="note">${esc(a.cat)} · ${esc(a.peso || '')} · p${a.p}</small></td><td>${fmtB(a.preco)}</td><td><button class="sm" data-act="pegaEq" data-k="${a.k}">Pegar</button></td></tr>`).join('')}</tbody></table></div></section>
  <section class="p c12"><h2>Registro do personagem</h2>
    <div class="row"><label>Idade${inp('reg.idade')}</label><label>Altura${inp('reg.altura')}</label><label>Peso${inp('reg.peso')}</label></div>
    <div class="row" style="margin-top:8px"><label>Aparência${ta('reg.aparencia')}</label><label>Personalidade${ta('reg.personalidade')}</label></div>
    <div class="row" style="margin-top:8px"><label>Ideais${ta('reg.ideais')}</label><label>Ligações${ta('reg.ligacoes')}</label></div>
    <label style="margin-top:8px">História${ta('reg.historia', '', 'rows="6"')}</label></section></div>`;
}
const pesoNum = s => { const m = String(s || '').replace(',', '.').match(/[\d.]+/); return m ? +m[0] : 0; };
