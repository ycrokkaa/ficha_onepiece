/* ================= GUIA ================= */
const GF = {q: '', cap: ''};
let gLim = 40;
function vGuia() {
  const R = DATA.regras, q = GF.q.trim().toLowerCase();
  const caps = [...new Set(R.map(r => (r.livro === 'gn' ? 'GN · ' : '') + r.cap))];
  const L = R.filter(r => (!GF.cap || (r.livro === 'gn' ? 'GN · ' : '') + r.cap === GF.cap) && (!q || (r.titulo + ' ' + r.texto).toLowerCase().includes(q)));
  const g = DATA.akuma.graus;
  return `<div class="grid"><section class="p c12"><h2>Guia de regras <small>${R.length} trechos do Livro do Jogador 2.1 e do Guia do Narrador 2.0, com página</small></h2>
    <div class="filters"><label>Buscar<input id="gq" value="${esc(GF.q)}" placeholder="ex.: exaustão, sobrecarga, descanso"></label>
      <label>Capítulo<select id="gcap"><option value="">Todos</option>${caps.map(c => `<option ${GF.cap === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label></div>
    <div class="chips" style="margin:8px 0">${['descanso', 'exaustão', 'sobrecarga', 'ataque combinado', 'efeito', 'condição', 'carga', 'haki'].map(t => `<button class="chip plain" data-act="gTag" data-q="${t}">${t}</button>`).join('')}</div>
    <div class="hlist">${L.slice(0, gLim).map(r => `<details class="hab k-gen" ${q && L.length < 6 ? 'open' : ''}><summary><span class="seal" aria-hidden="true">${r.livro === 'gn' ? 'N' : 'J'}</span><span class="ht"><b>${esc(r.titulo)}</b><span class="hsub">${esc(preview(r.texto))}</span></span><span class="hend"><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip">${esc(r.cap)}</span><span class="chip plain">${r.livro === 'gn' ? 'Guia do Narrador' : 'Livro do Jogador'} p${r.p}</span></span></summary><div class="body">${txt(r.texto)}</div></details>`).join('') || '<p class="note">Nada encontrado.</p>'}</div>
    ${L.length > gLim ? `<p class="note">Mostrando ${gLim} de ${L.length}. <button class="sm ghost" data-act="gMais">Mostrar mais</button></p>` : `<p class="note">${L.length} trecho(s).</p>`}</section>
  <section class="p c12"><h2>${EC_NOME} <small>material extra, fora do Livro do Jogador 2.1</small></h2>
    <p>Fonte: ${esc(DATA.fonte.ec || '')}. Traz ${DATA.estilos.filter(e => e.livro === 'ec').map(e => esc(e.nome)).join(', ')} e o antecedente Berço Animalesco. Tudo o que vem dele aparece com a etiqueta <span class="chip ec">${EC_NOME}</span>; a página é a do PDF.</p>
    <p style="margin-top:8px"><button class="sm" data-act="irHabs" data-c="ec">Ver as características no catálogo</button></p></section>
  <section class="p c12"><h2>Graus de Técnica ${pg('194–195')}</h2><div class="scroll"><table><thead><tr><th>Grau</th><th>Nível</th><th class="n">PP máx.</th><th>Dano máx.</th><th>Esfera</th><th>Cone</th><th>Linha</th></tr></thead><tbody>
    ${g.map(x => `<tr><td>${x.grau}º</td><td>${x.nivel}º</td><td class="n">${x.maxPP}</td><td>${x.danoUnico} / ${x.danoArea}</td><td>${x.esfera} m</td><td>${x.cone} m</td><td>${esc(x.linha)}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Auxiliar: até 10 PP; Auxiliar desperta: até 15 PP. 1 PP por dado: d10 em alvo único, d6 em área, d8 ou d10 com Salvaguarda ${pg(192)}.</p></section>
  <section class="p c12"><h2>Efeitos de Técnica ${pg('196–207')}</h2><div class="hlist">${DATA.efeitosTecnica.map(e => `<details class="hab k-${e.cat === 'Redução no Custo' ? 'ori' : 'tal'}"><summary><span class="seal" aria-hidden="true">${e.pp != null ? e.pp : '±'}</span><span class="ht"><b>${esc(e.nome)}</b><span class="hsub">${esc(e.custo || preview(e.texto))}</span></span><span class="hend"><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip">${esc(e.cat)}</span><span class="chip plain">p${e.p}</span></span></summary><div class="body">${txt(e.texto)}</div></details>`).join('')}</div></section>
  <section class="p c12"><h2>Condições ${pg(269)}</h2><div class="hlist">${DATA.condicoes.map(c => `<details class="hab k-oni"><summary><span class="seal" aria-hidden="true">${esc(c.nome[0])}</span><span class="ht"><b>${esc(c.nome)}</b><span class="hsub">${esc(preview(c.texto))}</span></span><span class="hend"><span class="chev" aria-hidden="true"></span></span><span class="chips"><span class="chip plain">p${c.p}</span>${c.pp != null ? `<span class="chip pe">${c.pp} PP em Técnica</span>` : ''}</span></summary><div class="body">${txt(c.texto)}</div></details>`).join('')}</div></section></div>`;
}
