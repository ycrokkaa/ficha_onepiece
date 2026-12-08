/* ================= TEMAS ================= */
const TEMAS=[
 {id:'manga',nome:'Mangá Amaldiçoado',k:'呪',d:'O padrão deste site: tinta preta, retícula de mangá, painéis com contorno grosso e vermelho de sangue. Letreiro em pincel.',pad:'Retícula e linhas de ação'},
 {id:'washi',nome:'Papel Washi',k:'紙',d:'Papel claro e tinta sumi com vermelho. Pode seguir o claro ou escuro do aparelho.',pad:'Ondas seigaiha'},
 {id:'jujutsu',nome:'Energia Amaldiçoada',k:'呪',d:'Índigo escuro com violeta e azul brilhando devagar, como energia vazando.',pad:'Treliça kagome'},
 {id:'ofuda',nome:'Talismã Ofuda',k:'符',d:'Papel de talismã, tinta preta e selos vermelhos. Sóbrio e fácil de ler.',pad:'Penas de flecha (yabane)'},
 {id:'noite',nome:'Noite Sem Lua',k:'夜',d:'Preto profundo, carmesim e um céu estrelado. Feito para sessões de madrugada.',pad:'Estrelas e lua de sangue'},
 {id:'agua',nome:'Água Corrente',k:'水',d:'Azuis calmos, cantos arredondados e ondas no cabeçalho.',pad:'Ondas seigaiha'},
 {id:'chamas',nome:'Chamas',k:'炎',d:'Carvão quente, laranja e dourado, com letreiro pesado.',pad:'Vapor subindo (tachiwaki)'},
 {id:'trovao',nome:'Trovão',k:'雷',d:'Preto e amarelo, cantos retos e sombras duras.',pad:'Escamas uroko'},
 {id:'glicinia',nome:'Flor de Glicínia',k:'藤',d:'Lilás suave e formas arredondadas.',pad:'Sete tesouros (shippō)'},
 {id:'pergaminho',nome:'Pergaminho Antigo',k:'巻',d:'Papel envelhecido, molduras duplas e serifa clássica.',pad:'Casco de tartaruga (kikkō)'},
 {id:'fofo',nome:'Sakura Fofinho',k:'桜',d:'Rosa, florzinhas de sakura e estrelinhas, cantos bem redondos e letras gordinhas.',pad:'Sakuras e estrelinhas'},
 {id:'yozakura',nome:'Noite Rosa',k:'兎',d:'Preto com rosa neon brilhando, letra de terminal, coraçõezinhos em pixel e margaridas.',pad:'Corações em pixel e margaridas'},
 {id:'caverna',nome:'Cachoeira Luminosa',k:'滝',d:'Caverna escura com água azul que brilha, vaga-lumes, cristais e ondas que se mexem.',pad:'Ondas seigaiha, cristais e vaga-lumes'},
 {id:'violeta',nome:'Céu Violeta',k:'星',d:'Preto com roxo e lilás que brilha: estrelas cadentes, brilhos, lótus e vitórias-régias.',pad:'Estrelas cadentes, lótus e vitórias-régias'},
 {id:'contraste',nome:'Alto contraste',k:'視',d:'Preto, branco e amarelo, bordas grossas e sem padrões. Para leitura fácil.',pad:'Sem padrão'},
];
const temaAtual=()=>document.documentElement.getAttribute('data-tema')||'manga';
function aplicaTema(id,modo){const el=document.documentElement;el.setAttribute('data-tema',id);carregaFonte(id);
  if(modo!==undefined){try{modo?localStorage.setItem('fm-modo',modo):localStorage.removeItem('fm-modo')}catch(e){}}
  const m=(()=>{try{return localStorage.getItem('fm-modo')||''}catch(e){return ''}})();
  if(id==='washi'&&m)el.setAttribute('data-theme',m);else el.removeAttribute('data-theme');
  try{localStorage.setItem('fm-tema',id)}catch(e){}
  const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=getComputedStyle(el).getPropertyValue('--hd').trim()||'#141414';}
function vTemas(){
  TEMAS.forEach(t=>carregaFonte(t.id));
  const cur=temaAtual(),modo=(()=>{try{return localStorage.getItem('fm-modo')||''}catch(e){return ''}})();
  return `<div class="grid"><section class="p c12"><h2>Temas <small>muda só a aparência; suas fichas não mudam</small></h2>
    <p class="note" style="margin:-4px 0 14px">Cada tema tem cores, letreiro, padrão japonês tradicional e formato de cantos próprios. A escolha fica salva neste aparelho.</p>
    <div class="themes">${TEMAS.map(t=>`<button class="tcard ${t.id===cur?'on':''}" data-tema="${t.id}" data-act="temaUsar" data-id="${t.id}" aria-pressed="${t.id===cur}">
      <div class="tprev"><i aria-hidden="true">${t.k}</i><b>Feiticeiro</b><small style="position:relative;font-size:12px;opacity:.8">${esc(t.pad)}</small></div>
      <div class="tbody"><div class="tmini"><span class="big">33</span><div class="bar"><i style="width:72%"></i></div></div>
        <div class="tmini"><span class="big">16</span><div class="bar pe"><i style="width:45%"></i></div></div>
        <span class="tname">${esc(t.nome)}</span><span class="tdesc">${esc(t.d)}</span>
        <span class="tbtn">${t.id===cur?'Em uso ✓':'Usar este tema'}</span></div></button>`).join('')}</div></section>
    ${cur==='washi'?`<section class="p c12"><h2>Claro ou escuro</h2><div class="row" style="align-items:center">
      ${[['','Automático (segue o aparelho)'],['light','Sempre claro'],['dark','Sempre escuro']].map(([v,l])=>`<button class="sm ${modo===v?'pri':'ghost'}" data-act="temaModo" data-v="${v}">${l}</button>`).join('')}</div></section>`:''}
  </div>`;
}

