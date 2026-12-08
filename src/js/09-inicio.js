/* ================= INÍCIO ================= */
function vHome(){
  const fs=fichas();if(!fs.find(f=>f.id===S.id)&&S.updated)fs.push(S);
  fs.sort((a,b)=>(b.updated||0)-(a.updated||0));
  const cards=fs.map(f=>{const r=calcOf(f);if(!r)return '';const {s,c}=r;
    return `<article class="fc ${s.id===S.id?'on':''}"><div class="fcimg">${s.imagem?`<img src="${esc(s.imagem)}" alt="">`:`<span>${c.restr?'縛':'呪'}</span>`}</div>
      <div class="fcb"><b>${esc(s.nome||'Sem nome')}</b><small>${esc(s.classes.map(x=>x.esp+' '+x.nivel).join(' / '))} · ${esc(s.origem)}</small>
      <small>PV ${c.pvAtual}/${c.pvMax} · ${c.restr?'Estamina':'PE'} ${c.peAtual}/${c.peMax}${s.campId&&CINFO[s.campId]?' · '+esc(CINFO[s.campId].nome):''}</small>
      <div class="row" style="gap:6px;margin-top:8px"><button class="sm pri" data-act="hAbrir" data-id="${esc(s.id)}">Abrir</button><button class="sm ghost" data-act="hDup" data-id="${esc(s.id)}">Duplicar</button><button class="sm ghost" data-act="hDel" data-id="${esc(s.id)}">Excluir</button></div></div></article>`}).join('');
  const login=supaOn()&&!RB;
  return `<div class="home">
  <section class="hero"><span class="hkanji" aria-hidden="true">呪術</span>
    <h2>Feiticeiros <span class="amp">&</span> Maldições</h2><p>Monte sua ficha automatizada ou reúna sua mesa numa campanha.</p>
    <div class="choices">
      <button class="choice" data-act="hNova"><span class="ck" aria-hidden="true">術</span><b>Criar ficha</b><small>Atributos, vida, PE, aptidões e feitiços calculados sozinhos.</small></button>
      <button class="choice ind" data-act="hCamp"><span class="ck" aria-hidden="true">帳</span><b>Criar campanha</b><small>Você vira o mestre, convida por link e tem o escudo.</small></button>
    </div>
    ${login?`<p class="note" style="margin-top:14px">Entre com o Google para salvar na sua conta e usar campanhas. <button class="sm pri" id="bIn">Entrar com Google</button></p>`:''}</section>
  <section class="p"><h2>Minhas fichas <small>${fs.length}</small></h2>
    ${cards?`<div class="fcgrid">${cards}</div>`:'<p class="note">Nenhuma ficha ainda. Toque em Criar ficha.</p>'}</section>
  </div>`;
}

