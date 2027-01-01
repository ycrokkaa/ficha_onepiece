/* ================= ARTES =================
   Todas as imagens ficam em img/ e saem dos livros por tools/artes.py.
   Para trocar uma arte, ponha outro arquivo com o mesmo nome em img/. */
const arteSlug = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ARTE_ESTILOS = ['atirador', 'aventureiro', 'brutamontes', 'carateca-homem-peixe', 'ciborgue', 'espadachim', 'guerrilheiro', 'lutador', 'rokushiki', 'samurai', 'black-leg', 'esgrimista', 'heroi', 'solfista', 'usuario-insito'];
const ARTE_EMBLEMAS = [...ARTE_ESTILOS, 'ninja', 'okama-kenpo'];
const ARTE_ESPECIES = ['anoes', 'celestiais', 'gigantes', 'humanos', 'lunarianos', 'mesticos', 'minks', 'povo-do-mar'];
function arteEmblema(nome) { const s = arteSlug(nome); return ARTE_EMBLEMAS.includes(s) ? `img/emblema-${s}.webp` : ''; }
// Ninja e Okama Kenpo não têm personagem recortado nos livros: usam o emblema do Estilo
function arteEstilo(nome) { const s = arteSlug(nome); return ARTE_ESTILOS.includes(s) ? `img/estilo-${s}.webp` : arteEmblema(nome); }
function arteEspecie(nome) { const s = arteSlug(nome); return ARTE_ESPECIES.includes(s) ? `img/especie-${s}.webp` : ''; }

/* Capa de cada aba: [título, frase, ponto da imagem que não pode ser cortado] */
const CAPAS = {
  cartaz: ['Cartaz', 'O rosto, o nome e a recompensa que o mundo vai conhecer.', '50% 34%'],
  habilidades: ['Habilidades', 'O que o personagem aprendeu, com a página do livro.', '60% 40%'],
  tecnicas: ['Técnicas', 'Monte o golpe, confira o custo e gaste os PP ao usar.', '55% 45%'],
  akuma: ['Akuma no Mi', 'O poder da fruta, o preço do mar.', '60% 45%'],
  haki: ['Haki', 'Armamento, Observação e a vontade de um rei.', '50% 26%'],
  companheiros: ['Companheiros', 'Quem luta ao seu lado sem ser da tripulação dos jogadores.', '60% 50%'],
  inventario: ['Inventário e registro', 'Armas, equipamento, Bellys e as anotações da viagem.', '50% 50%'],
  guia: ['Guia', 'As regras dos livros com a página para conferir.', '50% 50%'],
  campanhas: ['Campanhas', 'A tripulação inteira no mesmo lugar, com o escudo do Narrador.', '50% 22%'],
  temas: ['Temas', 'Mude a aparência do site. Suas fichas continuam iguais.', '60% 50%']
};
function capa(r) {
  const c = CAPAS[r]; if (!c) return '';
  return `<div class="capa" style="--arte:url(img/${r === 'guia' ? 'cena-mapa' : 'capa-' + r}.webp);--foco:${c[2]}"><h2>${c[0]}</h2><p>${c[1]}</p></div>`;
}

/* No celular o menu rola de lado: traz a aba aberta para a vista */
function menuNaAba() {
  const n = $('#nav'), a = n.querySelector('a.on'); if (!a) return;
  n.scrollLeft += a.getBoundingClientRect().left - n.getBoundingClientRect().left - (n.clientWidth - a.offsetWidth) / 2;
}

/* Topo fixo da ficha: retrato, PV, PP e números de combate sempre à vista */
function fichaTopo() {
  const m = flat(), est = S.classes.map(c => c.est + ' ' + c.nivel).join(' / '), emb = arteEmblema(S.classes[0].est);
  return `<section class="fxtopo" aria-label="Resumo da ficha"><div class="fxid">
    <label class="fxfoto ${S.imagem ? '' : 'vazia ' + (emb ? 'emb' : '')}" for="fImg"><img src="${esc(S.imagem || emb || 'img/retrato.webp')}" alt=""><span>Foto</span></label>
    <div class="fxnome"><b>${esc(S.nome || 'Sem nome')}</b><small>${esc(est)} · ${esc(S.especie)}</small></div>
    <div class="fxv"><span><small>PV</small><b>${cv('pvAtual', C.pvAtual)}</b> / ${cv('pvMax', C.pvMax)}</span><div class="bar"><i data-w="pvW" style="width:${m.pvW}"></i></div></div>
    <div class="fxv"><span><small>PP</small><b>${cv('ppAtual', C.ppAtual)}</b> / ${cv('ppMax', C.ppMax)}</span><div class="bar pe"><i data-w="ppW" style="width:${m.ppW}"></i></div></div>
    <div class="fxn"><small>CR</small><b>${cv('cr', C.cr)}</b></div>
    <div class="fxn ex"><small>CD</small><b>${cv('cd', C.cd)}</b></div>
    <div class="fxn ex"><small>Iniciativa</small><b>${cv('ini', sg(C.ini))}</b></div>
    <div class="fxn ex"><small>Desloc.</small><b>${cv('desl', fmtM(C.desl))}</b></div></div></section>`;
}
