/* ================= RENDER ================= */
let C={};
const route=()=>(location.hash||'#inicio').slice(1).split('?')[0];
const VIEWS=()=>({ficha:vFicha,habilidades:vHabs,tecnica:vTec,marcial:vMarcial,invocacoes:vInv,registro:vReg,campanhas:vCamp,inicio:vHome,temas:vTemas,guia:vGuia});
let rendering=false;
function render(){if(rendering)return;rendering=true;try{render_()}finally{rendering=false}}
function render_(){
  C=calc(S);const r=route();
  if((r==='tecnica'||r==='invocacoes')&&C.restr){history.replaceState(null,'','#marcial');return render_()}
  const nt=document.querySelector('#nav a[href="#tecnica"]'),nm=document.querySelector('#nav a[href="#marcial"]');if(nt&&nm){nt.hidden=C.restr;nm.hidden=!C.restr}const ni=document.querySelector('#nav a[href="#invocacoes"]');if(ni)ni.hidden=C.restr
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+r));
  $('#main').innerHTML=(VIEWS()[r]||vHome)();
  if(r==='campanhas')enterCamp();else campTimer(false);
  if(r==='habilidades')renderCatalog();
  upd();
}
function flat(){
  const pct=(a,b)=>(b?Math.max(0,Math.min(100,a/b*100)):0)+'%';
  const m={N:C.N,tb:sg(C.tb),pvMax:C.pvMax,pvAtual:C.pvAtual,peMax:C.peMax,peAtual:C.peAtual,dv:C.dv,def:C.def,defSrc:C.defSrc||'',pvSrc:C.pvSrc||'',peSrc:C.peSrc||'',ini:sg(C.ini),aten:C.aten,
    desl:String(C.desl).replace('.',',')+' m',cd:C.cd,cdt:C.cdt,cc:sg(C.cc),dist:sg(C.dist),am:sg(C.am),carga:C.carga,espOc:String(C.esp).replace('.',','),
    sobre:C.sobre,ex3:C.ex>=3,pvW:pct(C.pvAtual,C.pvMax),peW:pct(C.peAtual,C.peMax),altW:pct(+S.alt.atual||0,+S.alt.max||0),
    alma:C.alma,almaMax:C.almaMax,almaEst:C.almaEst,almaW:pct(C.alma,C.almaMax),almaRuim:C.almaPen>0,
    almaTxt:C.almaPen?`−${C.almaPen} em testes e rolagens · técnicas +${C.almaCusto} PE`:'sem penalidade',
    aptGasto:C.aptGasto,aptPts:C.aptPts,aptOver:C.aptGasto>C.aptPts,grauSug:grauNivel(C.N)};
  for(const a of ATR){m['at'+a]=C.at[a];m['m'+a]=sg(C.m[a]);m['au'+a]=C.auto[a]}
  for(const k in C.per)m['per'+k]=sg(C.per[k]);for(const k in C.tr)m['tr'+k]=sg(C.tr[k]);
  (S.tec.feiticos||[]).forEach((f,i)=>{m['fc'+i]=custoF(f);(f.vars||[]).forEach((v,j)=>m['fv'+i+'_'+j]=custoF({...f,nivel:v.nivel}))});
  m.xpInfo=xpInfo();
  return m;
}
function upd(){C=calc(S);const m=flat();
  document.querySelectorAll('[data-c]').forEach(el=>{const k=el.dataset.c;if(k in m)el.textContent=m[k]});
  document.querySelectorAll('[data-w]').forEach(el=>{const k=el.dataset.w;if(k in m)el.style.width=m[k]});
  document.querySelectorAll('[data-show]').forEach(el=>el.classList.toggle('hidden',!m[el.dataset.show]));
  document.querySelectorAll('[data-bal]').forEach(el=>{const i=+el.dataset.bal;const f=S.tec.feiticos[i];if(f)el.innerHTML=balHtml(f)})}

/* ---------- lembrete do nível ---------- */
function nFeitUsados(){return S.tec.feiticos.reduce((a,f)=>a+1+(f.vars||[]).length,0)}
function lembrete(){
  const chip=(cls,html)=>`<div class="lchip ${cls}">${html}</div>`;
  const falta=C.habEsp-C.nHab,nf=nFeitUsados(),acima=S.tec.feiticos.filter(f=>(+f.nivel||0)>C.fMax).length;
  const nV=S.tec.votos.length;
  return `<section class="p c12 lemb" aria-label="Lembrete do nível"><div class="lrow">
    ${chip('',`<span>Nível · ${esc(C.grau)}</span><b>${C.N}</b><small>${cv('xpInfo',xpInfo())}</small>`)}
    ${chip(C.nHab>C.habEsp?'over':falta>0?'falta':'ok',`<span>Hab. de especialização + talentos</span><b>${C.nHab} / ${C.habEsp}</b><small>${C.nHab>C.habEsp?'passou do limite':falta>0?`falta${falta>1?'m':''} ${falta} para escolher`:'tudo certo'}${C.flex?` · +${C.flex} talento ou aptidão (Sem Técnica)`:''}</small>`)}
    ${C.semTec&&!C.restr?'':chip(nf>C.nFeit||acima?'over':nf<C.nFeit?'falta':'ok',`<span>${C.restr?'Técnicas marciais':'Feitiços'}</span><b>${nf} / ${C.nFeit}</b><small>nível máximo ${C.fMax}${acima?` · ${acima} acima do nível`:''}${C.restr?'':' · variações contam'}</small>`)}
    ${C.restr?'':chip(C.nApt>C.aptExp?'over':C.nApt<C.aptExp?'falta':'ok',`<span>Aptidões amaldiçoadas</span><b>${C.nApt} / ${C.aptExp}</b><small>${C.nApt<C.aptExp?'ainda pode escolher':C.nApt>C.aptExp?'passou do limite':'no limite'}</small>`)}
    ${C.restr?'':chip(C.aptGasto>C.aptPts?'over':C.aptGasto<C.aptPts?'falta':'ok',`<span>Pontos de aptidão</span><b>${C.aptGasto} / ${C.aptPts}</b><small>1 a cada nível par, +1 no 10 e no 20</small>`)}
    ${chip('',`<span>Pontos de atributo</span><b>${C.ptsAtr}</b><small>2 a cada 4 níveis${S.origem==='Derivado'?' (+1 do Derivado)':''}</small>`)}
    ${nV?chip(nV>C.nVotos?'over':'ok',`<span>Votos de restrição</span><b>${nV} / ${C.nVotos}</b><small>limite = bônus de treinamento</small>`):''}
  </div>${C.av.length?`<div class="list" style="margin-top:8px">${C.av.map(a=>`<p class="warn">${esc(a)}</p>`).join('')}</div>`:''}</section>`}

/* ---------- Ficha ---------- */
const CONDS_FICHA=['Abalado','Amedrontado','Envenenado','Desprevenido','Enredado','Caído','Lento','Imóvel','Paralisado','Agarrado','Cego','Surdo','Atordoado','Condenado','Enjoado','Exposto','Fragilizado','Sangramento'];
function vFicha(){
  const cls=S.classes.map((c,i)=>`<div class="row" style="margin-bottom:6px">
    <label style="flex:2 1 190px">${i===0?'Especialização':'Multiclasse'}${sel('classes.'+i+'.esp',S.origem==='Restringido'?['Restringido']:Object.keys(ESP).filter(e=>e!=='Restringido'||c.esp==='Restringido'),'data-r')}</label>
    <label style="flex:0 1 90px">Nível${inp('classes.'+i+'.nivel','number','min="0" max="20" data-r')}</label>
    <label style="flex:1 1 130px">Atributo-chave${sel('classes.'+i+'.chave',ESP[c.esp].chave.map(a=>[a,ATRN[a]]),'data-r')}</label>
    ${i>0?`<button class="del" data-act="delClass" data-i="${i}" aria-label="Remover multiclasse">×</button>`:''}</div>`).join('');
  const m=flat(),orgs=Object.keys(DATA.orig),clas=Object.keys(DATA.clas);
  const tecOpts=[['','Automático ('+C.atrTec+')'],...['INT','SAB','PRE','FOR','DES','CON'].map(a=>[a,ATRN[a]])];
  return `<div class="grid">${lembrete()}
  <section class="p c8"><h2>Personagem</h2>
    <div class="row"><label style="flex:2 1 200px">Nome${inp('nome','text','data-r="names"')}</label><label>Jogador${inp('jogador')}</label><label>Campanha${inp('campanha')}</label></div>
    <div class="row" style="margin-top:8px">
      <label>Origem${sel('origem',orgs,'data-r')}</label>
      ${S.origem==='Herdado'?`<label>Clã${sel('cla',[['','Escolha o clã'],...clas,['Outro','Outro (escreva nas notas)']],'data-r')}</label>`:''}
      <label>Grau${sel('grau',[['','Sugestão pelo nível: '+grauNivel(C.N)],...GRAUS])}</label>
      <label style="flex:0 1 160px">Experiência (XP)${inp('xp','text','inputmode="numeric" autocomplete="off"')}<small class="note" style="display:block;margin-top:2px">${cv('xpInfo',xpInfo())}</small></label></div>
    <div style="margin-top:12px">${cls}
      ${S.classes.length<3&&!C.restr?'<button class="sm ghost" data-act="addClass">+ Multiclasse</button>':''}
      <p class="note" style="margin-top:6px"><span class="tag red">Nível ${cv('N',C.N)}</span> <span class="tag">Treinamento ${cv('tb',sg(C.tb))}</span>
      ${S.classes.map(c=>` <b>${esc(c.esp)}</b> (p. ${ESP[c.esp].pg}): TR ${ESP[c.esp].tr}; perícias ${ESP[c.esp].per}; ${ESP[c.esp].eq}.`).join('')}</p></div>
    ${C.semTec?'':`<div class="row" style="margin-top:8px"><label style="flex:0 1 260px">Atributo da técnica (CD e ataque amaldiçoado)${sel('atrTec',tecOpts,'data-r')}</label></div>`}
  </section>
  <section class="p c4"><h2>Retrato</h2>
    <div class="frame"><span class="tsuba a"></span><span class="tsuba b"></span><span class="tsuba c"></span><span class="tsuba d"></span>
    <label class="portrait" for="fImg">${S.imagem?`<img src="${esc(S.imagem)}" alt="Retrato do personagem">`:'Toque para escolher uma imagem'}</label></div>
    <div class="plate"><span class="hanko" aria-hidden="true">${C.restr?'縛':'呪'}</span><b>${esc(S.nome||'Sem nome')}</b><small>${esc([C.grau,S.origem,S.origem==='Herdado'?S.cla:''].filter(Boolean).join(' · '))}</small></div>
    <input type="file" id="fImg" accept="image/*" class="hidden">${S.imagem?'<button class="sm ghost" data-act="rmImg" style="margin-top:6px">Remover imagem</button>':''}</section>

  <section class="c12 vitals">
    <div class="vit"><label>Pontos de Vida</label><div class="big">${cv('pvAtual',C.pvAtual)} <small>/ ${cv('pvMax',C.pvMax)}</small></div>
      <div class="bar"><i data-w="pvW" style="width:${m.pvW}"></i></div>
      <div class="mini"><label>Perdidos${inp('pv.perdidos','number')}</label><label>Curados${inp('pv.curados','number')}</label><label>Temp.${inp('pv.temp','number')}</label></div>
      <p class="note" style="margin-top:6px">${cv('pvSrc',C.pvSrc)}</p>
      <p class="note warn" data-show="ex3" style="margin-top:6px">Exaustão 3+ reduz a vida máxima.</p></div>
    <div class="vit"><label>${esc(C.peNome)}</label><div class="big">${cv('peAtual',C.peAtual)} <small>/ ${cv('peMax',C.peMax)}</small></div>
      <div class="bar pe"><i data-w="peW" style="width:${m.peW}"></i></div>
      <div class="mini"><label>Gastos${inp('pe.perdidos','number')}</label><label>Recup.${inp('pe.curados','number')}</label><label>Temp.${inp('pe.temp','number')}</label></div>
      <p class="note" style="margin-top:6px">${cv('peSrc',C.peSrc)}</p></div>
    <div class="vit"><label>Integridade da alma <small class="note">(p. 311)</small></label><div class="big">${cv('alma',C.alma)} <small>/ ${cv('almaMax',C.almaMax)}</small></div>
      <div class="bar alma"><i data-w="almaW" style="width:${m.almaW}"></i></div>
      <div class="row" style="gap:8px"><label style="flex:0 1 110px">Dano na alma${inp('alma.dano','number','min="0"')}</label><div><span class="tag" >${cv('almaEst',C.almaEst)}</span><br><small class="note">${cv('almaTxt',m.almaTxt)}</small></div></div></div>
    <div class="vit"><label>Exaustão (0 a 6)</label><div class="big">${inp('exaustao','number','min="0" max="6" style="font-size:28px;width:90px"')}</div>
      <p class="note">−1 em tudo e −1,5 m por nível; 2: Desprevenido; 3: −vida máx.; 6: morte.</p>
      <div class="row"><button class="sm ghost" data-act="descCurto" title="Recupera metade do PE máximo">Descanso curto</button><button class="sm ghost" data-act="descanso">Descanso longo</button></div></div>
    <div class="vit"><label>Portas da Morte <small class="note">(p. 313)</small></label>
      <div class="dots" style="margin:6px 0">Sucessos ${[1,2,3].map(n=>`<input type="checkbox" data-act="morte" data-k="s" data-n="${n}" ${S.morte.s>=n?'checked':''} aria-label="Sucesso ${n}">`).join('')}</div>
      <div class="dots">Falhas ${[1,2,3].map(n=>`<input type="checkbox" data-act="morte" data-k="f" data-n="${n}" ${S.morte.f>=n?'checked':''} aria-label="Falha ${n}">`).join('')}</div>
      <div class="row" style="margin-top:8px"><label style="flex:0 1 110px">Dados gastos${inp('dvGastos','number','min="0"')}</label><div><span class="note">Dados de vida</span><br><b>${cv('dv',C.dv)}</b></div></div></div>
    <div class="vit"><label>${inp('alt.nome','text','style="padding:2px 6px;font-size:13px" aria-label="Nome do valor extra"')}</label><div class="big">${inp('alt.atual','number','style="width:80px;font-size:26px;display:inline-block" aria-label="Atual"')} <small>/ ${inp('alt.max','number','style="width:70px;display:inline-block" aria-label="Máximo"')}</small></div>
      <div class="bar"><i data-w="altW" style="width:${m.altW}"></i></div><p class="note">Para cargas, empolgação, acúmulos…</p></div>
  </section>

  <section class="p c12"><h2>Condições ativas <small>as marcadas com * mudam os números sozinhas</small></h2>
    <div class="cgrid">${CONDS_FICHA.map(c=>`<label class="tog chk ${C.cs.has(c)?'on':''}"><input type="checkbox" data-act="cond" data-n="${esc(c)}" ${C.cs.has(c)?'checked':''}> ${esc(c)}${['Abalado','Amedrontado','Envenenado','Desprevenido','Enredado','Caído','Lento','Imóvel','Paralisado'].includes(c)?' *':''}</label>`).join('')}</div>
    <p class="note" style="margin-top:6px">Efeitos completos na aba Campanhas → Regras rápidas, ou no livro p. 317-320. Condições iguais não acumulam.</p></section>

  <section class="p c12"><h2>Atributos <small>valor = base + bônus − penalidade</small></h2>
    <div class="attrs">${ATR.map(a=>`<div class="attr"><b>${ATRN[a]}</b><div class="mod">${cv('m'+a,sg(C.m[a]))}</div><div class="val">valor ${cv('at'+a,C.at[a])}</div>
      <div class="auto">${cv('au'+a,C.auto[a])}</div>
      <div class="ins"><label>Base${inp('atributos.'+a+'.base','number')}</label><label>Bônus${inp('atributos.'+a+'.bonus','number')}</label><label>Penal.${inp('atributos.'+a+'.penal','number')}</label></div></div>`).join('')}</div>
    <p class="note">Limite natural 20${S.origem==='Restringido'?' (30 nos físicos para o Restringido)':''}. Bônus da origem: veja a habilidade “Bônus em Atributo” na lista abaixo.</p></section>

  ${C.restr?'':`<section class="p c12"><h2>Perfil amaldiçoado <small>níveis de aptidão de 0 a 5 · pontos ${cv('aptGasto',C.aptGasto)} / ${cv('aptPts',C.aptPts)}</small></h2>
    <div class="apts">${APT.map(([k,n])=>`<div class="apt"><b>${k}</b><span>${n}</span>${inp('aptN.'+k,'number','min="0" max="5" data-r')}</div>`).join('')}</div>
    <p class="warn" data-show="aptOver">Você distribuiu mais pontos de aptidão do que tem.</p>
    <p class="note">Ganha 1 ponto a cada nível par e +1 extra no 10 e no 20 (p. 173). Os níveis liberam aptidões no catálogo (os selos “com AU 2” etc.).</p></section>`}

  <section class="p c7"><h2>Perícias <small>T treinado · M mestre (1,5× o bônus) · * exige treino</small></h2>
    <div class="scroll"><table><thead><tr><th>Perícia</th><th>Atr.</th><th>T</th><th>M</th><th class="n">Outros</th><th class="n">Total</th></tr></thead><tbody>
    ${PER.map(([n,a,c])=>perRow(n,esc(n)+(c?' <span class="tag" title="Perícia complementar: use se a mesa adotar">compl.</span>':''),'perAtr.'+n,a)).join('')}
    ${S.oficios.map((o,i)=>perRow('Ofício#'+i,`Ofício ${inp('oficios.'+i,'text','placeholder="tipo" style="width:120px;padding:3px 6px" aria-label="Tipo de ofício"')}`,'perAtr.Ofício#'+i,'INT')).join('')}
    ${S.extras.map((o,i)=>perRow('Extra#'+i,inp('extras.'+i+'.nome','text','placeholder="Extra" style="width:130px;padding:3px 6px" aria-label="Perícia extra"'),'extras.'+i+'.atr','-',true)).join('')}
    </tbody></table></div>${C.versa?`<p class="note">Versatilidade do Restringido: +${C.versa} em todas as perícias.</p>`:''}</section>

  <section class="c5" style="display:flex;flex-direction:column;gap:14px">
    <div class="p"><h2>Testes de resistência</h2><table><thead><tr><th>Teste</th><th>Atr.</th><th>T</th><th>M</th><th class="n">Outros</th><th class="n">Total</th></tr></thead><tbody>
      ${TRS.map(([n,a])=>`<tr><td>${n}</td><td class="muted">${a}</td><td>${inp('tr.'+n+'.t','checkbox')}</td><td>${inp('tr.'+n+'.m','checkbox')}</td><td class="n">${inp('tr.'+n+'.o','number')}</td><td class="tot">${cv('tr'+n,sg(C.tr[n]))}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="p"><h2>Jogadas de ataque</h2><table><thead><tr><th>Ataque</th><th>Atr.</th><th>T</th><th class="n">Outros</th><th class="n">Total</th></tr></thead><tbody>
      <tr><td>Corpo a corpo</td><td>${sel('atk.cc.atr',['FOR','DES'])}</td><td>${inp('atk.cc.t','checkbox')}</td><td class="n">${inp('atk.cc.o','number')}</td><td class="tot">${cv('cc',sg(C.cc))}</td></tr>
      <tr><td>Distância</td><td>${sel('atk.dist.atr',['FOR','DES'])}</td><td>${inp('atk.dist.t','checkbox')}</td><td class="n">${inp('atk.dist.o','number')}</td><td class="tot">${cv('dist',sg(C.dist))}</td></tr>
      ${C.semTec?'':`<tr><td>Amaldiçoado</td><td class="muted">${esc(C.atrTec)}</td><td class="muted">sempre</td><td class="n">${inp('atk.am.o','number')}</td><td class="tot">${cv('am',sg(C.am))}</td></tr>`}
    </tbody></table><p class="note">Ataque = treino + metade do nível + atributo (p. 279).</p></div>
  </section>

  <section class="p c12"><h2>Estatísticas <small>o campo sob cada número soma outros bônus</small></h2>
    <div class="stats">
      <div class="stat"><span>Defesa</span><b>${cv('def',C.def)}</b>${inp('outros.def','number','aria-label="Outros bônus de Defesa"')}<span class="note">${cv('defSrc',C.defSrc)}</span></div>
      <div class="stat"><span>Uniforme</span>${sel('unif',Object.keys(UNIF),'data-r')}${C.restr?`<label style="margin-top:4px">Restrito pelos Céus${sel('restDef',[['','—'],...ATR],'data-r')}</label>`:''}</div>
      <div class="stat"><span>Escudo</span>${sel('escudo',[['','Nenhum'],...DATA.escudos.map(e=>[e.n,`${e.n} (RD ${e.rd})`])],'data-r')}</div>
      <div class="stat"><span>CD de especialização</span><b>${cv('cd',C.cd)}</b><div class="row" style="gap:4px;flex-wrap:nowrap">${sel('cdAtr',[['','Atrib. da 1ª esp.'],...ATR],'data-r style="padding:3px;font-size:13px" aria-label="Atributo da CD"')}${inp('outros.cd','number','style="width:60px" aria-label="Outros bônus de CD"')}</div></div>
      ${C.semTec?'':`<div class="stat"><span>CD amaldiçoada</span><b>${cv('cdt',C.cdt)}</b>${inp('outros.cdt','number','aria-label="Outros bônus de CD amaldiçoada"')}</div>`}
      <div class="stat"><span>Deslocamento</span><b>${cv('desl','')}</b>${inp('outros.desl','number','step="1.5" aria-label="Outros bônus de deslocamento"')}</div>
      <div class="stat"><span>Atenção</span><b>${cv('aten',C.aten)}</b>${inp('outros.aten','number','aria-label="Outros bônus de Atenção"')}</div>
      <div class="stat"><span>Iniciativa</span><b>${cv('ini',sg(C.ini))}</b>${inp('outros.ini','number','aria-label="Outros bônus de Iniciativa"')}</div>
      <div class="stat"><span>Vida e ${C.restr?'estamina':'PE'} extras</span><div class="row" style="gap:4px;flex-wrap:nowrap"><label>PV${inp('outros.pv','number')}</label><label>${C.restr?'Estamina':'PE'}${inp('outros.pe','number')}</label></div><label style="margin-top:4px">PV por nível${inp('vidaNvl','number')}</label></div>
    </div>
    <p class="warn" data-show="sobre" style="margin-top:10px">Sobrecarregado: −5 Defesa e −4,5 m (veja o inventário).</p></section>

  <section class="p c6"><h2>RD, vulnerabilidades, resistências e imunidades</h2>
    ${C.rdAuto.length?`<p class="note">${C.rdAuto.map(r=>`<span class="tag ind">${esc(r[0])}: RD ${r[2]} (${esc(r[1])})</span>`).join(' ')}</p>`:''}
    <table><tbody>${S.rd.map((r,i)=>`<tr><td>${sel('rd.'+i+'.tipo',DANOS,'style="width:auto" aria-label="Tipo"')}</td><td>${sel('rd.'+i+'.cond',['-','Vulnerável','Resistente','Imune'],'style="width:auto" aria-label="Condição"')}</td><td class="n">${inp('rd.'+i+'.v','number','aria-label="RD"')}</td><td><button class="del" data-act="rmRd" data-i="${i}" aria-label="Remover">×</button></td></tr>`).join('')}</tbody></table>
    <button class="sm ghost" data-act="addRd" style="margin-top:6px">+ Linha</button></section>
  <section class="p c6"><h2>Ataques <small>pegue armas prontas no inventário</small></h2>
    <div class="scroll"><table><thead><tr><th>Arma</th><th>Bônus</th><th>Dano</th><th>Crítico</th><th>Propriedades</th><th></th></tr></thead><tbody>
    ${S.armas.map((a,i)=>`<tr>${['nome','bonus','dano','crit','props'].map(k=>`<td>${inp('armas.'+i+'.'+k,'text',`style="min-width:${k==='nome'||k==='props'?130:64}px" aria-label="${k}"`)}</td>`).join('')}<td><button class="del" data-act="rmA" data-i="${i}" aria-label="Remover ataque">×</button></td></tr>`).join('')}
    </tbody></table></div><button class="sm ghost" data-act="addA" style="margin-top:6px">+ Ataque</button></section>

  <section class="p c12"><h2>Habilidades e talentos <small>escolha na aba Habilidades</small></h2>${habList(true)}
    <label style="margin-top:12px">Anotações${ta('reg.notas')}</label></section>
  </div>`;
}
function perRow(key,label,atrPath,def,extra){const p=S.per[key]||{};const at=getP(S,atrPath)||def;
  return `<tr><td>${label}</td><td>${sel(atrPath,extra?['-',...ATR]:ATR,'aria-label="Atributo"').replace(`value="${esc(at)}"`,`value="${esc(at)}" selected`)}</td><td>${inp('per.'+key+'.t','checkbox','aria-label="Treinado"')}</td><td>${inp('per.'+key+'.m','checkbox','aria-label="Mestre"')}</td><td class="n">${inp('per.'+key+'.o','number','aria-label="Outros"')}</td><td class="tot">${cv('per'+key,sg(C.per[key]))}</td></tr>`}

/* ---------- habilidades automáticas ---------- */
function autoHabs(){
  const out=[];
  S.classes.forEach(c=>(DATA.base[c.esp]||[]).filter(b=>b.l<=(+c.nivel||0)).forEach(b=>out.push({n:b.n,c:'Base de '+c.esp,l:b.l,d:b.d})));
  const o=DATA.orig[S.origem];if(o)o.f.forEach(f=>out.push({n:f.n,c:'Origem: '+S.origem,d:f.d}));
  const k=S.origem==='Herdado'&&DATA.clas[S.cla];if(k)k.f.forEach(f=>out.push({n:f.n,c:'Clã: '+S.cla,d:f.d}));
  return out;
}
function kindOf(c){c=c||'';
  if(/^Base de|^Habilidade de|^Opção de (?!Origem)/.test(c))return 'esp';
  if(/^Talento/.test(c))return 'tal';if(/^Aptidão/.test(c))return 'apt';
  if(/^Clã/.test(c))return 'cla';if(/Origem/.test(c))return 'ori';return 'gen'}
function preview(d,n){d=String(d||'').replace(/\s+/g,' ').trim();if(n){const k=n.replace(/\s*\(.*\)$/,'').trim();if(d.toLowerCase().startsWith(k.toLowerCase()))d=d.slice(k.length).replace(/^[\s.:—–-]+/,'')}const m=d.match(/^.{20,160}?[.!?](\s|$)/);return m?m[0].trim():d.slice(0,140)+(d.length>140?'…':'')}
function peOf(d){const m=String(d||'').match(/(\d+)\s?(?:PE\b|pontos? de energia)/i);return m?m[1]:''}
function seal(h){return h.l?`<span class="seal" aria-label="Nível ${h.l}"><span><small>nv</small>${h.l}</span></span>`:h.nv?`<span class="seal" aria-label="Nível ${h.nv}"><span><small>nv</small>${h.nv}</span></span>`:`<span class="seal" aria-hidden="true">${esc((h.n||'?').trim()[0]||'?')}</span>`}
function aptChips(h){return (h.ap||[]).map(r=>{const [k,v]=r.split(' ');const ok=(+S.aptN[k]||0)>=+v;return `<span class="chip ${ok?'okc':'noc'}" title="${ok?'Você já tem':'Ainda não tem'} ${esc(r)}">com ${esc(r)}</span>`}).join('')}
function habCard(h,o={}){
  const k=kindOf(h.c),pe=o.custo||peOf(h.d);
  const chips=[`<span class="chip">${esc(h.c)}</span>`];
  if(h.g&&!/^Habilidade|^Talento/.test(h.c))chips.push(`<span class="chip plain">${esc(h.g.replace(/^Aptidões De /,''))}</span>`);
  chips.push(aptChips(h));
  if(h.nv&&!h.l)chips.push(`<span class="chip plain">nível ${h.nv}</span>`);
  if(pe)chips.push(`<span class="chip pe">${esc(/PE/i.test(pe)?pe:pe+' PE')}</span>`);
  if(o.usos)chips.push(`<span class="chip plain">usos ${esc(o.usos)}</span>`);
  return `<details class="hab k-${k} ${o.ribbon?'has-ribbon':''} ${o.have?'have':''}"><summary>${o.ribbon?`<span class="ribbon">${esc(o.ribbon)}</span>`:''}${seal(h)}
    <span class="ht"><b>${esc(h.n)}</b><span class="hsub">${esc(preview(h.d,h.n))}</span></span>
    <span class="hend">${o.end?`<span data-stop>${o.end}</span>`:''}<span class="chev" aria-hidden="true"></span></span>
    <span class="chips">${chips.join('')}</span></summary>
    <div class="body">${o.ctl||''}${h.p?`<p class="note"><b>Pré-requisito:</b> ${esc(h.p)}</p>`:''}${o.custom||esc(h.d)}</div></details>`}
function usarBtn(n,l,extra=''){n=parseInt(n,10);if(!n)return '';return `<button class="sm usar" data-act="usarPE" data-n="${n}" data-l="${esc(l||'')}" ${extra} title="Gastar ${n} ${C.restr?'estamina':'PE'}">Usar · ${n}</button>`}
function passivoCtl(h,i){const r=PASSIVOS[h.n];if(!r)return '';const f=(C.PS&&C.PS.fontes||[]).find(x=>x.n===h.n);
  return `<div class="pasv" data-stop><b>Soma na ficha:</b> ${h.off?'<i>desligado</i>':esc(f?passivoResumo(f.o)||'escolha a opção abaixo':'—')}${r.cond?` <span class="note">(só ${esc(r.cond)})</span>`:''}
    <div class="row">${r.esc?`<label style="flex:1 1 180px">Escolha${sel('habs.'+i+'.esc',[['','— escolher —'],...r.esc.map(x=>[x,x])],'data-r')}</label>`:''}<label class="chk">${inp('habs.'+i+'.off','checkbox','data-r')} não somar agora</label></div></div>`}
function habList(withAuto){
  const auto=withAuto?autoHabs():[];
  const R=S.habs.map((h,i)=>{const usos=(h.um!==''&&h.um!=null&&+h.um)?`${h.ua??h.um}/${h.um}`:'';
    return habCard(h,{have:true,custo:h.custo,usos,
      end:`${usarBtn(h.custo||peOf(h.d),h.n)}<button class="del" data-act="rmHab" data-i="${i}" aria-label="Remover ${esc(h.n)}">×</button>`,
      ctl:`${passivoCtl(h,i)}<div class="hctl" data-stop><label class="w">Tipo${sel('habs.'+i+'.o',['Esp.','Tal.','Apt.','Orig.','Extra'])}</label><label>Nível${inp('habs.'+i+'.nv','number')}</label><label>Usos atuais${inp('habs.'+i+'.ua','number')}</label><label>Usos máx.${inp('habs.'+i+'.um','number')}</label><label class="w">Custo${inp('habs.'+i+'.custo','text','placeholder="PE"')}</label></div>`,
      custom:h.custom?`<label>Nome${inp('habs.'+i+'.n')}</label><label>Descrição${ta('habs.'+i+'.d')}</label>`:null})}).join('');
  const groups=[];
  S.classes.forEach(c=>{const L=auto.filter(h=>h.c==='Base de '+c.esp);if(L.length)groups.push({k:'esp',t:'Pela especialização: '+c.esp,sub:'nível '+(+c.nivel||0),L,rib:'Pela especialização'})});
  const ori=auto.filter(h=>/^Origem/.test(h.c));if(ori.length)groups.push({k:'ori',t:'Pela origem: '+S.origem,sub:'',L:ori,rib:'Pela origem'});
  const cla=auto.filter(h=>/^Clã/.test(h.c));if(cla.length)groups.push({k:'cla',t:'Pelo clã: '+S.cla,sub:'',L:cla,rib:'Pelo clã'});
  const G=groups.map(g=>`<section class="hgroup k-${g.k}"><div class="hhead"><h3>${esc(g.t)}</h3><span class="chip">${g.L.length} ${g.L.length>1?'habilidades':'habilidade'}${g.sub?' · '+esc(g.sub):''}</span></div>
    <div class="hlist">${g.L.map(h=>habCard(h,{auto:true,ribbon:g.rib})).join('')}</div></section>`).join('');
  return `<div class="hlist">${G}${withAuto&&G?'<h3 style="font-size:15px;margin-top:6px">Escolhidas por você</h3>':''}${R||'<p class="note">Nenhuma habilidade escolhida ainda. Abra a aba Habilidades e toque em Adicionar.</p>'}</div>`;
}

/* ---------- aba Habilidades ---------- */
let F={q:'',cat:'',lvl:'meu',only:false,apt:false},lim=60;
function vHabs(){
  const cats=[...new Set(ALL.map(h=>h.c))];
  return `<div class="grid">${lembrete()}
  <section class="p c12"><h2>Na ficha</h2>${habList(false)}<button class="sm ghost" data-act="custom" style="margin-top:10px">+ Habilidade personalizada</button></section>
  <section class="p c12"><h2>Livro de Regras <small>${ALL.length} entradas: habilidades, talentos e aptidões</small></h2>
    <div class="filters">
      <label>Buscar<input id="fq" value="${esc(F.q)}" placeholder="nome ou texto, ex.: cobrir-se"></label>
      <label>Categoria<select id="fcat"><option value="">Tudo que combina com a ficha</option><option value="*" ${F.cat==='*'?'selected':''}>Tudo</option>${cats.map(c=>`<option ${F.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
      <label>Nível<select id="flvl"><option value="meu" ${F.lvl==='meu'?'selected':''}>Até o meu nível</option><option value="todos" ${F.lvl==='todos'?'selected':''}>Qualquer nível</option></select></label>
      <div class="list" style="gap:4px"><label class="chk"><input type="checkbox" id="fonly" ${F.only?'checked':''}> esconder as que já tenho</label>
      <label class="chk"><input type="checkbox" id="fapt" ${F.apt?'checked':''}> só aptidões que meu perfil libera</label></div>
    </div>
    <div id="cat" class="hlist"></div><p id="catMore" class="note"></p></section></div>`;
}
function catFilter(){
  const q=F.q.trim().toLowerCase(),mine=new Set(S.habs.map(h=>h.id)),esps=S.classes.map(c=>c.esp);
  const lv=e=>S.classes.filter(c=>c.esp===e).reduce((a,c)=>a+(+c.nivel||0),0);
  return ALL.filter(h=>{
    if(F.only&&mine.has(h.id))return false;
    if(F.cat&&F.cat!=='*'&&h.c!==F.cat)return false;
    if(!F.cat){
      const m=h.c.match(/^(?:Habilidade|Opção) de (.+)$/);
      if(m&&m[1]!=='Origem'&&!esps.includes(m[1]))return false;
      if(h.c==='Aptidão Amaldiçoada'&&C.restr)return false;
    }
    if(F.apt&&(h.ap||[]).some(r=>{const [k,v]=r.split(' ');return (+S.aptN[k]||0)<+v}))return false;
    if(F.lvl==='meu'){const m=h.c.match(/^Habilidade de (.+)$/);if(h.l&&m&&h.l>lv(m[1]))return false;if(h.nv&&h.nv>C.N)return false}
    if(q&&!(h.n.toLowerCase().includes(q)||h.d.toLowerCase().includes(q)))return false;
    return true});
}
function renderCatalog(){
  const list=catFilter(),mine=new Set(S.habs.map(h=>h.id));
  $('#cat').innerHTML=list.slice(0,lim).map(h=>habCard(h,{have:mine.has(h.id),
    end:`<button class="sm ${mine.has(h.id)?'ghost':'pri'}" data-act="addHab" data-id="${esc(h.id)}">${mine.has(h.id)?'Adicionar de novo':'Adicionar'}</button>`})).join('')||'<p class="note">Nada encontrado com esses filtros.</p>';
  $('#catMore').innerHTML=list.length>lim?`Mostrando ${lim} de ${list.length}. <button class="sm ghost" data-act="more">Mostrar mais</button>`:`${list.length} resultado(s).`;
}

