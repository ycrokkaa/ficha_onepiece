/* ================= TÉCNICA AMALDIÇOADA ================= */
const ACOES=['Comum','Completa','Bônus','Reação','Livre','Movimento'];
const TIPOF=[['dtr','Dano · alvo único com TR'],['dat','Dano · alvo único com ataque'],['dar','Dano · área ou vários alvos'],['cur','Cura · alvo único'],['cua','Cura · área'],['aux','Auxiliar (bônus, Defesa, RD…)'],['esp','Especial / utilidade'],['shk','Criação de shikigami'],['trf','Transformação'],['gol','Golpeador']];
// tabelas de referência (p. 205, 206 e 228): [dados, faces]
const REFD={dtr:[[1,10],[3,8],[7,8],[12,8],[14,10],[18,12]],dat:[[1,10],[4,8],[8,8],[14,8],[16,10],[20,12]],dar:[[0,0],[2,8],[4,8],[5,12],[10,10],[12,12]],
  cur:[[0,0],[3,6],[6,6],[7,8],[10,10],[16,10]],cua:[[0,0],[2,6],[4,6],[4,10],[7,10],[12,10]]};
const ALC=['9 m','12 m','18 m','24 m','30 m','48 m'],AREA=['–','4,5 m','6 m','9 m','12 m','18 m'];
const REQ=[['0','Sem requisito'],['1','Fácil (+1 dado)'],['2','Médio (+2 dados)'],['3','Difícil (+3 dados)'],['5','Impossível (+5 dados)']];
const CONDC=[['0','Nenhuma'],['1','Fraca (−1 dado)'],['3','Média (−3 dados)'],['5','Forte (−5 dados)'],['8','Extrema (−8 dados)']];
const media=(n,f)=>Math.floor(n*(f+1)/2);
function balCalc(f){const n=Math.max(0,Math.min(5,+f.nivel||0)),r=REFD[f.tipo];if(!r||!r[n][0])return null;const b=f.bal||{};
  const [d0,fc]=r[n];
  const acao=f.conj==='Completa'?n:f.conj==='Bônus'?-(1+n):0;
  const troca=-((+b.acerto||0)/2)-(+b.cd||0)-((+b.alc||0)/6)-((+b.area||0)/1.5);
  const ajuste=acao+troca;
  const total=Math.round(d0+ajuste+(+b.req||0)-(+b.cond||0));
  const av=[];const lim=1+n;
  if(Math.abs(ajuste)>lim)av.push(`as trocas mexem em ${Math.round(ajuste*10)/10} dados; o limite é ±${lim}`);
  if(Math.abs(+b.acerto||0)>2*n)av.push(`acerto ${sg(+b.acerto)} passa do limite de ±${2*n}`);
  if(Math.abs(+b.cd||0)>lim)av.push(`CD ${sg(+b.cd)} passa do limite de ±${lim}`);
  if(+b.cond>0){const need={1:1,3:2,5:3,8:4}[+b.cond];if(n<need)av.push(`essa condição só a partir do nível ${need}`)}
  if(f.conj==='Reação'&&/^d/.test(f.tipo))av.push('dano não pode virar Reação');
  if(total<1)av.push('ficou com menos de 1 dado');
  return {d0,fc,total:Math.max(1,total),ajuste,av,n}}
function balHtml(f){const r=balCalc(f);if(!r)return '<p class="note">Este tipo não tem tabela de dados. Use o Guia (Auxiliares, RD, Defesa…) como régua.</p>';
  const cur=/^cu/.test(f.tipo);
  return `<div class="balres ${r.av.length?'bad':'good'}"><span>Referência nível ${r.n}: <b>${r.d0}d${r.fc}</b> (média ${media(r.d0,r.fc)})</span>
    <span>Com seus ajustes: <b>${r.total}d${r.fc}</b> (média ${media(r.total,r.fc)}) ${cur?'de cura':'de dano'}</span>
    ${r.av.length?`<span class="warn">${r.av.map(esc).join(' · ')}</span>`:'<span class="okt">Dentro dos limites da p. 207 ✓</span>'}</div>`}
function feitCard(f,i){const P='tec.feiticos.'+i;const tm=C.restr;
  const nivs=tm?[1,2,3,4]:[0,1,2,3,4,5];
  const vars=(f.vars||[]).map((v,j)=>`<div class="vrow"><label style="flex:0 1 90px">Nível${sel(P+'.vars.'+j+'.nivel',nivs.filter(x=>x>=(+f.nivel||0)&&x<=C.fMax).map(String),'data-r')}</label>
      <label style="flex:1 1 160px">Nome${inp(P+'.vars.'+j+'.n')}</label><span class="chip pe">${cv('fv'+i+'_'+j,custoF({...f,nivel:v.nivel}))} PE</span>${usarBtn(custoF({...f,nivel:v.nivel}),(v.n||f.n||'variação'))}
      <button class="del" data-act="rmVar" data-i="${i}" data-j="${j}" aria-label="Remover variação">×</button>
      <label style="flex:1 1 100%">O que muda${ta(P+'.vars.'+j+'.d')}</label></div>`).join('');
  return `<details class="hab k-apt rpc" ${openF===f.id?'open':''} data-fid="${esc(f.id)}"><summary><span class="seal"><span><small>nv</small>${esc(f.nivel??0)}</span></span>
    <span class="ht"><b>${esc(f.n||'Feitiço sem nome')}</b><span class="hsub">${esc(preview(f.ef||'',''))||'Toque para editar'}</span></span>
    <span class="hend"><span data-stop>${f.passiva?'':usarBtn(custoF(f),f.n||'feitiço')}<button class="del" data-act="rmFeit" data-i="${i}" aria-label="Excluir feitiço">×</button></span><span class="chev" aria-hidden="true"></span></span>
    <span class="chips"><span class="chip pe">${cv('fc'+i,custoF(f))} ${tm?'estamina':'PE'}</span>${tm?(f.passiva?'<span class="chip plain">passiva</span>':''):`<span class="chip plain">${esc((TIPOF.find(t=>t[0]===f.tipo)||[])[1]||'')}</span>`}<span class="chip plain">${esc(f.conj||'')}</span>${(f.vars||[]).length?`<span class="chip plain">${f.vars.length} variação(ões)</span>`:''}</span></summary>
    <div class="body rpf" style="white-space:normal">
      <div class="row"><label style="flex:2 1 200px">Nome${inp(P+'.n','text','data-rn')}</label>
        <label style="flex:0 1 90px">Nível${sel(P+'.nivel',nivs.map(String),'data-r')}</label>
        ${tm?`<label class="chk" style="flex:0 1 auto;padding-bottom:8px">${inp(P+'.passiva','checkbox','data-r')} passiva (−${2*(+f.nivel||0)} de estamina máx.)</label>`:`<label style="flex:1 1 200px">Tipo${sel(P+'.tipo',TIPOF,'data-r')}</label>`}
        <label style="flex:0 1 130px">Conjuração${sel(P+'.conj',ACOES,'data-r')}</label></div>
      <div class="row" style="margin-top:6px"><label>Alcance${inp(P+'.alc','text','placeholder="'+(tm?'':ALC[+f.nivel||0])+'"')}</label><label>Alvo ou área${inp(P+'.alvo','text','placeholder="'+(tm?'':AREA[+f.nivel||0])+'"')}</label><label>Duração${inp(P+'.dur','text','placeholder="instantânea"')}</label>
        <label style="flex:0 1 110px">Redução de custo${inp(P+'.red','number','min="0"')}</label>${S.origem==='Inato'&&!tm?`<label class="chk" style="flex:0 1 auto;padding-bottom:8px">${inp(P+'.marca','checkbox','data-r')} Marca Registrada (−1)</label>`:''}</div>
      <label style="margin-top:6px">Efeito${ta(P+'.ef','O que o feitiço faz: dano, TR, condições…')}</label>
      ${tm?'':`<details class="regra"><summary>Assistente de equilíbrio (p. 205-210)</summary>
        <div class="row" style="margin-top:8px">
          <label>Acerto extra${inp(P+'.bal.acerto','number','step="2" title="cada +2 custa 1 dado"')}</label>
          <label>CD extra${inp(P+'.bal.cd','number','title="cada +1 custa 1 dado"')}</label>
          <label>Alcance extra (m)${inp(P+'.bal.alc','number','step="6" title="cada 6 m custam 1 dado"')}</label>
          <label>Área extra (m)${inp(P+'.bal.area','number','step="1.5" title="cada 1,5 m custa 1 dado"')}</label>
          <label>Requisito${sel(P+'.bal.req',REQ)}</label><label>Condição${sel(P+'.bal.cond',CONDC)}</label></div>
        <div data-bal="${i}">${balHtml(f)}</div>
        <p class="note">1 dado = +2 de acerto = 6 m de alcance = +1 de CD. Ação Completa dá +nível dados; Ação Bônus tira 1 + nível. Valores negativos devolvem dados. <button class="sm ghost" data-act="irGuia" data-g="feit">Abrir o Guia de criação</button></p></details>
      <h4 class="rph">Variações de liberação <small class="note">(p. 200: o mesmo feitiço em outro nível; cada uma ocupa um feitiço novo)</small></h4>
      ${vars}<button class="sm ghost" data-act="addVar" data-i="${i}">+ Variação</button>`}
    </div></details>`}
let openF='';
/* ---- domínio ---- */
const DOMT=[
 ['tdano','Técnica: aumento de dano',['+1 dado e +5 de dano fixo','+2 dados e +5','+3 dados e +10','+4 dados e +10','+5 dados e +15']],
 ['tcd','Técnica: aumento de CD',['+2 CD','+4 CD','+6 CD','+8 CD','+10 CD']],
 ['trd','Técnica ou corpo: negar RD',['−3 RD','−6 RD','−10 RD','perdem resistências; −12 RD','perdem resistências; −15 RD']],
 ['cdano','Corporal: aumento de dano',['+2 níveis de dano e +5 fixo','+4 níveis e +5','+6 níveis e +10','+8 níveis e +10','+10 níveis e +15']],
 ['catr','Corporal: atributos',['+2 em dois físicos','+4 em dois físicos','+6 em dois físicos','+8 em dois físicos','+10 em dois físicos (máx. 30)']],
 ['crd','Corporal: RD',['+3 RD contra 3 tipos','+6 contra 3','+9 contra 4','+12 contra 4','+15 contra 5']],
 ['cdef','Corporal: Defesa',['+3 DEF','+5 DEF','+7 DEF','+9 DEF','+12 DEF']],
 ['adano','Ambiental: dano',['1d10 + 10','2d8 + 15','2d10 + 20','2d12 + 25','3d10 + 35']],
 ['acond','Ambiental: condições (só uma vez)',['fracas, 2 dados','fracas ou médias, 4 dados','até fortes, 6 dados','até fortes, 8 dados','até fortes, 12 dados']],
 ['alen','Ambiental: lentidão',['−3 m','−6 m','−9 m','−12 m','−18 m']],
 ['esp','Efeito especial (com o Narrador)',['','','','','']]];
function domHtml(){const d=S.tec.dom,DOM=+S.aptN.DOM||0;const slots=DOM>=5?3:DOM>=3?2:DOM>=1?1:0;
  const efN=d.tipo==='Incompleta'?Math.min(3,DOM):DOM;const ef=d.efeitos||[];
  const usados=ef.length,cnt={};ef.forEach(e=>cnt[e.k]=(cnt[e.k]||0)+1);
  const av=[];if(usados>slots)av.push(`Você tem ${usados} efeitos e o DOM ${DOM} permite ${slots}.`);
  if(cnt.acond>1)av.push('Condições ambientais só podem entrar uma vez.');
  Object.entries(cnt).forEach(([k,v])=>{if(v>1&&k!=='esp'&&k!=='acond')av.push('Efeitos repetidos precisam ser diferentes entre si (p. 240).')});
  const temAG=S.habs.some(h=>/Acerto Garantido/i.test(h.n));
  return `<section class="p c12"><h2>Expansão de Domínio <small>p. 239-246 · DOM ${DOM}</small></h2>
    ${DOM?'':'<p class="note">Seu nível de aptidão em Domínio é 0. Os efeitos aparecem conforme ele sobe (aba Ficha → Perfil amaldiçoado).</p>'}
    <div class="row"><label style="flex:2 1 220px">Nome do domínio${inp('tec.dom.nome')}</label><label>Modelo${sel('tec.dom.tipo',[['','Escolha'],'Incompleta','Completa','Sem Barreiras'],'data-r')}</label></div>
    <label style="margin-top:6px">Descrição${ta('tec.dom.desc','Como é o interior do domínio')}</label>
    <h4 class="rph">Efeitos de expansão <small class="note">${usados} / ${slots}${d.tipo==='Incompleta'&&DOM>3?' · Incompleta usa no máximo o nível 3':''}</small></h4>
    ${ef.map((e,j)=>{const t=DOMT.find(x=>x[0]===e.k)||DOMT[DOMT.length-1];const v=efN?t[2][efN-1]:'';
      return `<div class="vrow"><label style="flex:1 1 220px">Efeito${sel('tec.dom.efeitos.'+j+'.k',DOMT.map(x=>[x[0],x[1]]),'data-r')}</label>
        <label class="chk" style="flex:0 1 auto;padding-bottom:8px">${inp('tec.dom.efeitos.'+j+'.forte','checkbox','data-r')} fortalecido</label>
        ${v?`<span class="chip">${esc(v)}${e.forte?' + metade':''}</span>`:''}<button class="del" data-act="rmDomEf" data-j="${j}" aria-label="Remover efeito">×</button>
        <label style="flex:1 1 100%">Detalhes${inp('tec.dom.efeitos.'+j+'.d','text','placeholder="tipos de dano, atributos, como funciona…"')}</label></div>`}).join('')}
    <button class="sm ghost" data-act="addDomEf">+ Efeito</button>
    ${av.map(a=>`<p class="warn" style="margin-top:6px">${esc(a)}</p>`).join('')}
    <p class="note" style="margin-top:6px">Fortalecer: em vez de um efeito novo, some metade do efeito ao que já existe (p. 240).</p>
    <h4 class="rph">Acerto garantido</h4>
    ${temAG?ta('tec.dom.acerto','Qual efeito é garantido (p. 245)'):'<p class="note">Precisa da aptidão Acerto Garantido. Ela não conta no limite de efeitos.</p>'}
    <details class="regra"><summary>O que toda expansão já dá (p. 239)</summary><ul>
      <li>+2 em todos os níveis de aptidão, menos Barreira e Domínio (precisa ter 1 na aptidão).</li><li>+2 em Confronto de Domínio.</li><li>Movimento dobrado dentro dela.</li>
      <li>Feitiços custam ${DOM} PE a menos lá dentro (o seu DOM).</li><li>Benefício de ritual nos feitiços, escolhido para Dano, Especiais, Auxiliares e Cura.</li>
      <li>Abrir é Ação Comum, com duas mãos livres e fala. Inimigos ao alcance podem dar Golpe de Oportunidade.</li></ul></details></section>`}
/* ---- votos ---- */
const PESOS=['Leve','Médio','Pesado','Extremo'];
const TIPOV=['Próprio temporário','Próprio permanente','Emergencial','Contratual','Restrição congênita'];
function votoAv(v){const a=[],b=PESOS.indexOf(v.pb),m=PESOS.indexOf(v.pm);
  if(v.t==='Próprio temporário'&&(b>2||m>2))a.push('Votos temporários vão no máximo até Pesado (p. 355).');
  if(v.t==='Próprio permanente'&&(m>=0&&m<1))a.push('Votos permanentes começam em Médio (p. 355).');
  if(v.t==='Emergencial'&&b>=0&&m>=0&&m<=b)a.push('No voto emergencial o malefício precisa ser mais pesado que o benefício (p. 356).');
  if(/^Próprio/.test(v.t)&&b>=0&&m>=0&&b!==m)a.push('Em votos próprios, benefício e malefício costumam ter o mesmo peso.');
  if(/^Próprio|Emergencial/.test(v.t)&&(v.pb==='Leve'||v.pm==='Leve')&&/aptid/i.test((v.b||'')+(v.m||'')))a.push('Votos de Peso Leve não envolvem aptidões (p. 352).');
  return a}
function votosHtml(){const V=S.tec.votos;
  return `<section class="p c12"><h2>Votos de restrição <small>p. 350-358 · ${V.length} / ${C.nVotos} (bônus de treinamento)</small></h2>
    ${V.map((v,i)=>{const P='tec.votos.'+i,cont=/Contratual|congênita/.test(v.t);const av=votoAv(v);
      return `<div class="rpf vcard"><div class="row"><label style="flex:2 1 200px">Nome${inp(P+'.n')}</label><label>Tipo${sel(P+'.t',TIPOV,'data-r')}</label>
        ${cont?'':`<label>Peso do benefício${sel(P+'.pb',PESOS,'data-r')}</label><label>Peso do malefício${sel(P+'.pm',PESOS,'data-r')}</label>`}
        <label class="chk" style="flex:0 1 auto;padding-bottom:8px">${inp(P+'.on','checkbox')} ativo</label><button class="del" data-act="rmVoto" data-i="${i}" aria-label="Excluir voto">×</button></div>
        <div class="row"><label style="flex:1 1 260px">Benefício${ta(P+'.b')}</label><label style="flex:1 1 260px">Malefício${ta(P+'.m')}</label></div>
        ${av.map(a=>`<p class="warn">${esc(a)}</p>`).join('')}</div>`}).join('')||'<p class="note">Nenhum voto ainda.</p>'}
    ${V.length>C.nVotos?'<p class="warn">Mais votos que o seu bônus de treinamento.</p>':''}
    <button class="sm ghost" data-act="addVoto" style="margin-top:8px">+ Voto</button>
    <p class="note" style="margin-top:6px">Votos próprios só mexem em aptidões, feitiços e PE (p. 351). Restrição Congênita é feita na criação, com o Narrador (p. 357).</p></section>`}
/* ---- invocações ---- */
const GI=['4º Grau','3º Grau','2º Grau','1º Grau','Grau Especial'];
const INV={custo:[2,4,6,8,12],pts:[10,15,20,30,40],max:[16,20,24,26,30],acoes:[2,2,3,3,4],pv:[[10,.5,1],[25,.5,1],[40,1,1],[60,1,1.5],[80,1,2]],def:[10,12,16,20,24],per:[1,1,2,2,3]};
function invCalc(v){const g=Math.max(0,GI.indexOf(v.grau));const a=v.atr||{};const val=k=>+a[k]||8;
  const gasto=ATR.reduce((s,k)=>s+(val(k)-8),0);const pv=INV.pv[g];const ctrl=C.lv('Controlador');
  const it=v.itens||[];const extra=it.filter(x=>x.extra);
  const custo=INV.custo[g]+extra.reduce((s,x)=>s+(x.t==='Complexa'?2:1),0);
  const chave=v.chave||'FOR';
  return {g,gasto,pts:INV.pts[g],max:INV.max[g],pvMax:Math.floor(pv[0]+pv[1]*val('CON')+pv[2]*C.N),def:INV.def[g]+mod(val('DES'))+C.tb,custo,
    base:INV.acoes[g],extraMax:g+1,nBase:it.length-extra.length,nExtra:extra.length,bonus:mod(val(chave))+C.tb+Math.floor(ctrl/2),bonusNT:mod(val(chave))+Math.floor(ctrl/2),
    over:ATR.filter(k=>val(k)>INV.max[g]),low:ATR.filter(k=>val(k)<6),pericias:1+Math.floor(Math.max(mod(val('INT')),mod(val('SAB')))/2)+INV.per[g]}}
function invHtml(){const L=S.tec.invoc,ctrl=C.lv('Controlador');const gmax=ctrl>=17?4:ctrl>=13?3:ctrl>=9?2:ctrl>=5?1:0;
  const nInv=ctrl?2+Math.floor(ctrl/3):0;
  return `<section class="p c12"><h2>Invocações <small>p. 256-268${ctrl?` · Controlador ${ctrl}: ${L.length} / ${nInv}`:''}</small></h2>
    ${ctrl?`<p class="note">Graus liberados: até ${GI[gmax]}.</p>`:'<p class="note">Sem nível de Controlador, invocações vêm de interlúdios (p. 338).</p>'}
    ${L.map((v,i)=>{const P='tec.invoc.'+i,r=invCalc(v);const av=[];
      if(r.gasto>r.pts)av.push(`Gastou ${r.gasto} pontos de atributo; o grau dá ${r.pts}.`);
      if(r.over.length)av.push(`Acima do máximo de ${r.max}: ${r.over.join(', ')}.`);if(r.low.length)av.push(`Abaixo de 6: ${r.low.join(', ')}.`);
      if(r.nBase>r.base)av.push(`O grau dá ${r.base} ações/características; marque as outras como “extra” (custam PE).`);
      if(r.nExtra>r.extraMax)av.push(`No máximo ${r.extraMax} ações/características extras neste grau.`);
      if(ctrl&&r.g>gmax)av.push(`Seu nível de Controlador ainda não libera ${GI[r.g]}.`);
      return `<details class="hab k-cla rpc" ${openF===v.id?'open':''} data-fid="${esc(v.id)}"><summary><span class="seal" aria-hidden="true">式</span><span class="ht"><b>${esc(v.n||'Invocação sem nome')}</b><span class="hsub">${esc(v.tipo||'')} · ${esc(v.grau)}</span></span>
        <span class="hend"><span data-stop><button class="del" data-act="rmInv" data-i="${i}" aria-label="Excluir invocação">×</button></span><span class="chev" aria-hidden="true"></span></span>
        <span class="chips"><span class="chip pe">${r.custo} PE</span><span class="chip plain">PV ${r.pvMax}</span><span class="chip plain">Def ${r.def}</span><span class="chip plain">testes ${sg(r.bonus)}</span></span></summary>
        <div class="body rpf" style="white-space:normal">
        <div class="row"><label style="flex:2 1 180px">Nome${inp(P+'.n','text','data-rn')}</label><label>Tipo${sel(P+'.tipo',['Shikigami','Corpo Amaldiçoado','Maldição Domada'])}</label><label>Grau${sel(P+'.grau',GI,'data-r')}</label><label>Atributo-chave${sel(P+'.chave',ATR,'data-r')}</label></div>
        <div class="attrs" style="margin-top:8px">${ATR.map(k=>`<div class="attr"><b>${k}</b><div class="mod">${sg(mod(+(v.atr||{})[k]||8))}</div>${inp(P+'.atr.'+k,'number','data-r aria-label="'+k+'" placeholder="8"')}</div>`).join('')}</div>
        <p class="note">Pontos ${r.gasto} / ${r.pts} · máximo ${r.max} · reduzir até 6 devolve pontos. PV = ${esc(['10 + metade da CON','25 + metade da CON','40 + CON','60 + CON','80 + CON'][r.g])} + ${['nível','nível','nível','1,5 × nível','2 × nível'][r.g]} do usuário. Defesa = ${INV.def[r.g]} + mod. DES + seu treino. Perícias treinadas: ${r.pericias}. Sem treino na perícia: ${sg(r.bonusNT)}.</p>
        <div class="row"><label>Ataque treinado${sel(P+'.atk',['Corpo a corpo','À distância'])}</label><label>TR treinado${sel(P+'.trt',['Fortitude','Reflexos','Vontade','Astúcia'])}</label><label style="flex:2 1 200px">Perícias${inp(P+'.per')}</label><label style="flex:0 1 110px">Desl.${inp(P+'.desl','text','placeholder="9 m"')}</label></div>
        <h4 class="rph">Ações e características <small class="note">${r.nBase} / ${r.base} do grau · extras ${r.nExtra} / ${r.extraMax}</small></h4>
        ${(v.itens||[]).map((x,j)=>`<div class="vrow"><label style="flex:1 1 160px">Nome${inp(P+'.itens.'+j+'.n')}</label><label style="flex:0 1 150px">Tipo${sel(P+'.itens.'+j+'.t',['Simples','Complexa','Característica'],'data-r')}</label>
          <label class="chk" style="flex:0 1 auto;padding-bottom:8px">${inp(P+'.itens.'+j+'.extra','checkbox','data-r')} extra (+${x.t==='Complexa'?2:1} PE)</label><button class="del" data-act="rmInvIt" data-i="${i}" data-j="${j}" aria-label="Remover">×</button>
          <label style="flex:1 1 100%">Efeito${ta(P+'.itens.'+j+'.d')}</label></div>`).join('')}
        <button class="sm ghost" data-act="addInvIt" data-i="${i}">+ Ação ou característica</button>
        <div class="row" style="margin-top:8px"><label style="flex:0 1 130px">Vida atual${inp(P+'.pv','number','placeholder="'+r.pvMax+'"')}</label><label style="flex:2 1 200px">Notas${inp(P+'.nota')}</label></div>
        ${av.map(a=>`<p class="warn" style="margin-top:6px">${esc(a)}</p>`).join('')}</div></details>`}).join('')||'<p class="note">Nenhuma invocação ainda.</p>'}
    <button class="sm ghost" data-act="addInv" style="margin-top:8px">+ Invocação</button></section>`}
function vTec(){const tm=C.restr;
  if(C.semTec&&!tm)return `<div class="grid">${lembrete()}<section class="p c12"><h2>Sem técnica</h2><p>A origem Sem Técnica não tem técnica inata nem feitiços. Você ainda usa energia, aptidões e pode ter votos e invocações.</p></section>${votosHtml()}${invHtml()}</div>`;
  return `<div class="grid">${lembrete()}
  <section class="p c12"><h2>${tm?'Estilo marcial':'Técnica amaldiçoada'} <small>${tm?'p. 122-124: o Restringido não tem técnica, e sim técnicas marciais':'p. 196-200'}</small></h2>
    <div class="row"><label style="flex:2 1 240px">Nome${inp('tec.nome','text','placeholder="'+(tm?'ex.: Estilo da Lâmina Partida':'ex.: Manipulação de Sangue')+'"')}</label></div>
    <label style="margin-top:6px">${tm?'Fundamento do estilo':'Descrição e conceito'}${ta('tec.desc')}</label>
    ${tm?'':`<label style="margin-top:6px">Funcionamento básico${ta('tec.func','O que a técnica faz sem gastar feitiços')}</label>`}
    <label style="margin-top:6px">${tm?'Observações':'Benefícios e limitações'}${ta('tec.benef')}</label>
    <p class="note" style="margin-top:6px">${tm?'Custo em estamina: 2, 5, 8 ou 12 conforme o nível (1 a 4).':'Custo do feitiço: 0, 2, 5, 8, 12 ou 20 PE (níveis 0 a 5). Mínimo 1 PE a partir do nível 1.'} Integridade da alma abalada soma ${C.almaCusto} ao custo. <button class="sm ghost" data-act="irGuia" data-g="feit">Guia de criação</button></p></section>
  <section class="p c12"><h2>${tm?'Técnicas marciais':'Feitiços'} <small>${nFeitUsados()} / ${C.nFeit} · nível máximo ${C.fMax}</small></h2>
    <div class="hlist">${S.tec.feiticos.map(feitCard).join('')||'<p class="note">Nenhum ainda.</p>'}</div>
    <button class="sm pri" data-act="addFeit" style="margin-top:10px">+ ${tm?'Técnica marcial':'Feitiço'}</button></section>
  ${tm?'':hbHtml()}${tm?'':domHtml()}${votosHtml()}${invHtml()}</div>`}
/* ---- aba Invocações (formato da planilha, catálogo da Enciclopédia Maldita) ---- */
const INVENC=()=>DATA.invEnc||[];
let invUndo=null,invCatQ='';
function perAtrInv(n){n=String(n||'');
  if(/fortitude/i.test(n))return 'CON';if(/reflexos/i.test(n))return 'DES';if(/vontade/i.test(n))return 'SAB';if(/astúcia/i.test(n))return 'INT';
  if(/corpo a corpo/i.test(n))return 'FOR';if(/dist/i.test(n))return 'DES';
  const p=PER.find(x=>x[0].replace('*','').toLowerCase()===n.toLowerCase());return p?p[1]:'FOR'}
function invFromCat(e,keepId){const at={};ATR.forEach((k,i)=>at[k]=e.at[i]??8);const sombras=/^Dez Sombras/.test(e.origem),rika=/^Rika/.test(e.origem);
  return {id:keepId||uid(),n:e.nome,cat:e.id,origem:e.origem,tipo:'Shikigami',grau:GI[e.grau?4-e.grau:4],chave:'FOR',atr:at,
    pvMaxO:sombras?'':e.pv,defO:sombras?'':e.def,custoO:e.custo,pvLivro:e.pv,defLivro:e.def,escala:sombras?'sombras':'',serie:rika?'rika':'',desl:e.desl,sent:e.sent,tam:e.tam,rd:e.rd,resist:e.resist,vuln:e.vuln,desc:e.desc,
    itens:[...e.car.map(c=>({n:c.nome,t:'Característica',extra:false,d:c.texto})),...e.acoes.map(a=>({n:a.nome,t:a.tipo==='Simples'?'Simples':'Complexa',extra:false,d:a.texto}))],
    pers:e.pericias.map(p=>{const a=perAtrInv(p.nome);return {n:p.nome,a,t:true,o:p.bonus-mod(at[a]??8)-2}}),
    nota:e.notas.map(x=>x.nome+': '+x.texto).join(' · '),pv:'',mortes:[false,false,false]}}
function invBlank(){return {id:uid(),n:'',cat:'',origem:'',tipo:'Shikigami',grau:'4º Grau',chave:'FOR',atr:{},pvMaxO:'',defO:'',custoO:'',desl:'9 m',sent:'',tam:'Média',rd:'',resist:'',vuln:'',desc:'',
  itens:[],pers:[{n:'Ataque corpo a corpo',a:'FOR',t:true,o:0},{n:'TR Fortitude',a:'CON',t:true,o:0}],nota:'',pv:'',mortes:[false,false,false]}}
/* invocações antigas (antes da aba) usavam atk/trt/per em texto: converte na primeira abertura */
function invMig(v){if(!Array.isArray(v.pers)){v.pers=[{n:'Ataque '+String(v.atk||'Corpo a corpo').toLowerCase(),a:/dist/i.test(v.atk||'')?'DES':'FOR',t:true,o:0},{n:'TR '+(v.trt||'Fortitude'),a:perAtrInv(v.trt||'Fortitude'),t:true,o:0}];
  String(v.per||'').split(/[,;]/).map(x=>x.trim()).filter(Boolean).forEach(n=>v.pers.push({n,a:perAtrInv(n),t:true,o:0}))}
  if(!Array.isArray(v.mortes))v.mortes=[false,false,false];return v}
function invHtml(){return `<section class="p c12"><h2>Invocações</h2><p class="note">As invocações agora têm uma aba própria, no formato da planilha. <a href="#invocacoes">Abrir Invocações →</a></p></section>`}
function invCatHtml(){const q=invCatQ.trim().toLowerCase();const L=INVENC();const grupos={};
  L.forEach((e,k)=>{if(q&&!(e.nome+' '+e.origem).toLowerCase().includes(q))return;const g=e.origem.replace(/\s*\(p\. \d+\)/,'');(grupos[g]=grupos[g]||[]).push([e,k])});
  return `<section class="p c12"><h2>Catálogo <small>Enciclopédia Maldita 2.5.2 · ${L.length} fichas prontas</small></h2>
    <p class="note">Use “Adicionar” para criar uma caixa já preenchida, ou escolha no seletor “Preencher do catálogo” dentro de uma caixa existente. Os valores são os do livro, que considera usuário de nível 1 e treino +2. As perícias acompanham o seu treino.</p>
    <div class="row"><label style="flex:1 1 220px">Buscar${`<input id="icq" type="search" value="${esc(invCatQ)}" placeholder="Rika, Nue, Dez Sombras…">`}</label></div>
    ${Object.entries(grupos).map(([g,it])=>`<h4 class="rph">${esc(g)}</h4><div class="invcat">${it.map(([e,k])=>`<div class="icard"><b>${esc(e.nome)}</b><span class="hsub">${esc(GI[e.grau?4-e.grau:4])} · ${esc(e.tam)} · ${e.custo} PE</span>
      <span class="chips"><span class="chip plain">PV ${e.pv}</span><span class="chip plain">Def ${e.def}</span><span class="chip plain">${esc(e.origem.match(/p\. \d+/)[0])}</span></span>
      <button class="sm" data-act="pegaInv" data-k="${k}">Adicionar</button></div>`).join('')}</div>`).join('')||'<p class="note">Nada encontrado.</p>'}</section>`}
function invBloco(v,i){invMig(v);const P='tec.invoc.'+i,r=invCalc(v);const val=k=>+(v.atr||{})[k]||8;
  const gi=Math.max(0,GI.indexOf(v.grau));let pvBase=r.pvMax,defBase=r.def;
  if(v.cat&&v.pvLivro!=null){pvBase=+v.pvLivro;defBase=+v.defLivro}
  if(v.escala==='sombras'){const k=v.cat==='enc88'?0:[1,1,1,1.5,2][gi];pvBase=Math.floor(+v.pvLivro+k*(C.N-1));defBase=+v.defLivro+(C.tb-2)}
  const B=invBonus(v,gi);const ov=x=>x!==''&&x!=null;
  const pvMax=(ov(v.pvMaxO)?+v.pvMaxO:pvBase)+B.pv,def=(ov(v.defO)?+v.defO:defBase)+B.def,custo=ov(v.custoO)?+v.custoO:r.custo;
  const deslN=parseFloat(String(v.desl||'').replace(',','.'));const aut=2*(gi+1);
  const ctrl=C.lv('Controlador');const gmax=ctrl>=17?4:ctrl>=13?3:ctrl>=9?2:ctrl>=5?1:0;const av=[];
  if(!v.cat){if(r.gasto>r.pts)av.push(`Gastou ${r.gasto} pontos de atributo; o grau dá ${r.pts}.`);
    if(r.over.length)av.push(`Acima do máximo de ${r.max}: ${r.over.join(', ')}.`);if(r.low.length)av.push(`Abaixo de 6: ${r.low.join(', ')}.`);
    if(r.nBase>r.base)av.push(`O grau dá ${r.base} ações/características; marque as outras como “extra” (custam PE).`);
    if(r.nExtra>r.extraMax)av.push(`No máximo ${r.extraMax} ações/características extras neste grau.`);
    const nt=v.pers.filter(p=>p.t&&!/^(ataque|tr )/i.test(p.n)).length,lim=r.pericias+((C.PS&&C.PS.inv.per)||0);if(nt>lim)av.push(`${nt} perícias treinadas; o limite é ${lim}.`)}
  if(ctrl&&r.g>gmax)av.push(`Seu nível de Controlador ainda não libera ${GI[r.g]}.`);
  const pvA=v.pv===''||v.pv==null?pvMax:+v.pv;const opts=[['','Preencher do catálogo…'],...INVENC().map((e,k)=>[String(k),e.nome+' · '+GI[e.grau?4-e.grau:4]])];
  return `<article class="iblk ${v.ativa?'on':''}" data-fid="${esc(v.id)}">
    ${v.ativa?`<div class="iativa">● INVOCADA${v.autonoma?' · com Autonomia (turno próprio)':''}</div>`:''}
    <div class="ihead"><span class="seal" aria-hidden="true">式</span><label class="iname">Nome${inp(P+'.n','text','placeholder="Invocação sem nome"')}</label>
      <button class="del" data-act="rmInv" data-i="${i}" aria-label="Excluir invocação">×</button></div>
    <div class="row"><label>Grau${sel(P+'.grau',GI,'data-r')}</label><label>Tipo${sel(P+'.tipo',['Shikigami','Corpo Amaldiçoado','Maldição Domada'])}</label><label>Tamanho${sel(P+'.tam',['Minúscula','Pequena','Média','Grande','Enorme','Colossal'])}</label>
      <label style="flex:1 1 200px">Catálogo<select data-act-sel="invCat" data-i="${i}">${opts.map(([a,b])=>`<option value="${a}">${esc(b)}</option>`).join('')}</select></label></div>
    ${invUndo&&invUndo.i===i?`<p class="note">Preenchido do catálogo. <button class="sm ghost" data-act="invDesfaz" data-i="${i}">Desfazer</button></p>`:''}
    <div class="row iuse">${v.ativa?`<button data-act="dispensar" data-i="${i}">Dispensar</button>`:`<button class="pri" data-act="invocar" data-i="${i}" data-n="${custo}">Invocar · ${custo} PE</button>${has('Autonomia')?`<button data-act="invocar" data-i="${i}" data-n="${custo+aut}" data-aut="1" title="Autonomia: +${aut} PE, turno próprio">Invocar com Autonomia · ${custo+aut} PE</button>`:''}`}
      <span class="note">Você tem ${C.peAtual} ${C.restr?'de estamina':'PE'}.</span></div>
    ${v.serie==='rika'?rikaAviso(v,i):''}
    ${invToggles(v,P)}
    ${B.fontes.length?`<p class="note ibon"><b>Bônus aplicados:</b> ${esc(B.fontes.join(' · '))}</p>`:''}
    ${v.escala==='sombras'?`<p class="note">Sombra das Dez Sombras: PV e Defesa acompanham o seu nível (${C.N}) e treino (${sg(C.tb)}); o livro mostra nível 1 e treino +2.</p>`:''}
    ${v.cat?`<p class="note">Base: ${esc(v.origem||'Enciclopédia Maldita')}. Edite à vontade; apague PV máx, Defesa ou Custo para voltar ao cálculo automático.</p>`:`<p class="note">Invocação própria: PV, Defesa e Custo saem das regras (p. 256-268) enquanto os campos ficarem vazios.</p>`}
    <div class="istats">
      <label>PV atuais${inp(P+'.pv','number','placeholder="'+pvMax+'"')}</label>
      <label>PV máx.${B.pv?` <small class="note">+${B.pv}</small>`:''}${inp(P+'.pvMaxO','number','data-r placeholder="'+pvBase+'"')}</label>
      <label>Defesa${B.def?` <small class="note">+${B.def}</small>`:''}${inp(P+'.defO','number','data-r placeholder="'+defBase+'"')}</label>
      <label>Custo (PE)${inp(P+'.custoO','number','data-r placeholder="'+r.custo+'"')}</label>
      <label>Deslocamento${B.desl?` <small class="note">+${String(B.desl).replace('.',',')} m${isNaN(deslN)?'':' = '+String(deslN+B.desl).replace('.',',')+' m'}</small>`:''}${inp(P+'.desl','text','placeholder="9 m"')}</label></div>
    <div class="bar" style="margin:6px 0" title="${pvA} / ${pvMax} PV"><i style="width:${pvMax?Math.max(0,Math.min(100,pvA/pvMax*100)):0}%"></i></div>
    <div class="iattrs">${ATR.map(k=>`<div class="attr"><b>${k}</b><div class="mod">${sg(mod(val(k)))}</div>${inp(P+'.atr.'+k,'number','data-r aria-label="'+k+'" placeholder="8"')}</div>`).join('')}</div>
    ${v.cat?'':`<p class="note">Pontos ${r.gasto} / ${r.pts} · máximo ${r.max} por atributo · perícias treinadas extras: ${r.pericias}.</p>`}
    <div class="imgs">${['img','token'].map(k=>{const u=v[k];const t=k==='img'?'Aparência':'Token';return `<div class="islot ${k}" tabindex="0" data-pastei="${i}" data-k="${k}" aria-label="${t}: clique e cole com Ctrl+V">
      <b>${t}</b>${u?`<img src="${esc(u)}" alt="${t} de ${esc(v.n||'invocação')}">`:`<span class="note">Clique aqui e cole (Ctrl+V), ou escolha um arquivo</span>`}
      <span class="row" style="gap:4px"><label class="sm ghost filebtn">Arquivo<input type="file" accept="image/*" data-imgi="${i}" data-k="${k}" hidden></label>${u?`<button class="sm" data-act="copiaImg" data-i="${i}" data-k="${k}">Copiar</button><button class="sm ghost" data-act="rmImgI" data-i="${i}" data-k="${k}">Remover</button>`:''}</span></div>`}).join('')}</div>
    <div class="row"><label style="flex:1 1 160px">Sentidos${inp(P+'.sent')}</label><label style="flex:1 1 120px">RD${inp(P+'.rd')}</label><label style="flex:1 1 120px">Resistências${inp(P+'.resist')}</label><label style="flex:1 1 120px">Vulnerabilidades${inp(P+'.vuln')}</label></div>
    <h4 class="rph">Ações e características <small class="note">${v.cat?(v.itens||[]).length+' do livro':r.nBase+' / '+r.base+' do grau · extras '+r.nExtra+' / '+r.extraMax}</small></h4>
    ${(v.itens||[]).map((x,j)=>`<details class="iit"><summary><span class="ht"><b>${esc(x.n||'Sem nome')}</b></span> <span class="chip plain">${esc(x.t)}</span>${x.extra?' <span class="chip pe">extra</span>':''}</summary>
      <div class="vrow"><label style="flex:1 1 160px">Nome${inp(P+'.itens.'+j+'.n','text','data-rn')}</label><label style="flex:0 1 150px">Tipo${sel(P+'.itens.'+j+'.t',['Simples','Complexa','Característica'],'data-r')}</label>
      <label class="chk" style="flex:0 1 auto;padding-bottom:8px">${inp(P+'.itens.'+j+'.extra','checkbox','data-r')} extra (+${x.t==='Complexa'?2:1} PE)</label><button class="del" data-act="rmInvIt" data-i="${i}" data-j="${j}" aria-label="Remover">×</button>
      <label style="flex:1 1 100%">Efeito${ta(P+'.itens.'+j+'.d')}</label></div></details>`).join('')}
    <button class="sm ghost" data-act="addInvIt" data-i="${i}">+ Ação ou característica</button>
    <h4 class="rph">Perícias</h4>
    <table class="itab"><thead><tr><th>Perícia</th><th>Atributo</th><th>Treinada</th><th>Outros</th><th>Bônus</th><th></th></tr></thead><tbody>
    ${v.pers.map((p,j)=>{const isA=/^ataque/i.test(p.n||''),isT=/^tr /i.test(p.n||'');const b=mod(val(p.a||'FOR'))+(p.t?C.tb:0)+(+p.o||0)+(isA?B.atk:B.teste+(isT?B.tr:0));return `<tr><td>${inp(P+'.pers.'+j+'.n','text','aria-label="Perícia"')}</td><td>${sel(P+'.pers.'+j+'.a',ATR,'data-r aria-label="Atributo"')}</td>
      <td>${inp(P+'.pers.'+j+'.t','checkbox','data-r aria-label="Treinada"')}</td><td>${inp(P+'.pers.'+j+'.o','number','data-r aria-label="Outros" placeholder="0"')}</td><td><b>${sg(b)}</b></td>
      <td><button class="del" data-act="rmInvPer" data-i="${i}" data-j="${j}" aria-label="Remover perícia">×</button></td></tr>`}).join('')}</tbody></table>
    <button class="sm ghost" data-act="addInvPer" data-i="${i}">+ Perícia</button>
    <div class="row" style="margin-top:10px"><label style="flex:2 1 220px">Descrição${ta(P+'.desc')}</label><label style="flex:2 1 220px">Notas${ta(P+'.nota')}</label></div>
    <p class="note imortes">Contadores de morte (Enciclopédia, p. 67): ${[0,1,2].map(m=>inp(P+'.mortes.'+m,'checkbox','aria-label="Contador de morte '+(m+1)+'"')).join(' ')}</p>
    ${av.map(a=>`<p class="warn" style="margin-top:6px">${esc(a)}</p>`).join('')}
    <div class="chips" style="margin-top:8px"><span class="chip pe">${custo} PE</span><span class="chip plain">PV ${pvMax}</span><span class="chip plain">Def ${def}</span>${B.rd?`<span class="chip plain">RD ${B.rd}</span>`:''}${B.dano?`<span class="chip plain">dano +${esc(B.dano)}</span>`:''}</div>
  </article>`}
function vInv(){const L=S.tec.invoc,ctrl=C.lv('Controlador');const nInv=ctrl?2+Math.floor(ctrl/3):0;const gmax=ctrl>=17?4:ctrl>=13?3:ctrl>=9?2:ctrl>=5?1:0;
  return `<div class="grid">
  <section class="p c12"><h2>Invocações <small>${ctrl?`Controlador ${ctrl}: ${L.length} / ${nInv} · até ${GI[gmax]}`:'p. 256-268'}</small></h2>
    <p class="note">${ctrl?'':'Sem nível de Controlador, invocações vêm da técnica ou de interlúdios (p. 338). '}Cada caixa segue a aba Invocações da planilha: grau, PV, Defesa, deslocamento, atributos, ações e características, e perícias.</p>
    <div class="row"><button data-act="addInv">+ Criar invocação própria</button></div>
    <div class="iblks">${L.map(invBloco).join('')||'<p class="note">Nenhuma invocação ainda. Crie uma do zero ou adicione do catálogo abaixo.</p>'}</div></section>
  ${invCatHtml()}</div>`}

function invBonus(v,gi){const PSi=(C.PS&&C.PS.inv)||{pv:0,desl:0,per:0};const ctl=C.lv('Controlador');const B={pv:PSi.pv,def:0,desl:PSi.desl,atk:0,teste:0,tr:0,rd:0,dano:'',fontes:[]};
  const HB=n=>S.habs.some(h=>h.n===n&&!h.off);
  if(PSi.pv)B.fontes.push('Invocações Resistentes: PV +'+PSi.pv);if(PSi.desl)B.fontes.push('Invocações Móveis: +'+String(PSi.desl).replace('.',',')+' m');
  if(ctl>=4){B.teste=2+gi;B.fontes.push('Controle Aprimorado: +'+B.teste+' em testes (perícias e TR)')}
  if(v.fantoche&&HB('Fantoche Supremo')){B.pv+=5*C.tb;B.def+=2*C.tb;B.desl+=4.5;B.fontes.push(`Fantoche Supremo: PV +${5*C.tb}, Defesa +${2*C.tb}, +4,5 m e 1 ação complexa extra`)}
  if(v.melhoria){const nv=ctl||C.N;Object.keys(MELHORIA).forEach(n=>{if(!S.habs.some(h=>h.n===n&&/Controlador/.test(h.c)&&!h.off))return;const o=MELHORIA[n](nv);
    if(o.def)B.def+=o.def;if(o.rd)B.rd+=o.rd;if(o.desl)B.desl+=o.desl;if(o.atk)B.atk+=o.atk;if(o.dano)B.dano=o.dano;B.fontes.push(n+': '+passivoResumo({def:o.def,desl:o.desl})+(o.rd?' RD '+o.rd:'')+(o.atk?' ataque/CD +'+o.atk:'')+(o.dano?' dano +'+o.dano:''))})}
  if(v.concentrar&&HB('Concentrar Poder')){const c=CONCENTRAR.find(x=>C.N>=x[1]);B.pv+=c[2].pv;B.def+=c[2].def;B.tr+=c[2].tr;B.fontes.push(`Concentrar Poder (${c[0]}): PV +${c[2].pv}, Defesa +${c[2].def}${c[2].tr?', TR +'+c[2].tr:''}, dano/cura com níveis a mais`)}
  return B}
function invToggles(v,P){const T=[];const HB=n=>S.habs.some(h=>h.n===n);
  if(HB('Fantoche Supremo'))T.push(`<label class="chk">${inp(P+'.fantoche','checkbox','data-r')} Fantoche Supremo</label>`);
  const ms=Object.keys(MELHORIA).filter(n=>S.habs.some(h=>h.n===n&&/Controlador/.test(h.c)));if(ms.length)T.push(`<label class="chk">${inp(P+'.melhoria','checkbox','data-r')} recebe melhoria (${esc(ms.join(', '))})</label>`);
  if(HB('Concentrar Poder'))T.push(`<label class="chk">${inp(P+'.concentrar','checkbox','data-r')} Concentrar Poder (só ela em campo)</label>`);
  return T.length?`<div class="row">${T.join('')}</div>`:''}
const RIKA_BT={2:'enc57',3:'enc58',4:'enc59',5:'enc60',6:'enc61'};
function rikaAviso(v,i){const id=RIKA_BT[Math.min(6,Math.max(2,C.tb))];if(id===v.cat)return `<p class="note">Rika sobe de grau junto com o seu treino: no treino ${sg(C.tb)} ela é ${esc((INVENC().find(e=>e.id===id)||{}).nome||'')}.</p>`;
  const e=INVENC().find(x=>x.id===id);return `<p class="warn">Com treino ${sg(C.tb)}, a Rika passa a ser ${esc(e.nome)}. <button class="sm" data-act="rikaSobe" data-i="${i}" data-id="${id}">Atualizar a Rika</button></p>`}
/* ---- aba Estilo marcial (Restringido, p. 114-125) ---- */
const ARSENAL={2:[['3º Grau',1],['4º Grau',2]],3:[['2º Grau',1],['3º Grau',3]],4:[['1º Grau',2],['2º Grau',2]],5:[['Grau Especial',1],['1º Grau',3]],6:[['Grau Especial',2],['1º Grau',2]]};
function vMarcial(){if(!C.restr)return `<div class="grid"><section class="p c12"><h2>Estilo marcial</h2><p>Só o Restringido tem Estilo Marcial (p. 123). Esta ficha usa técnica amaldiçoada: <a href="#tecnica">abrir Técnica amaldiçoada</a>.</p></section></div>`;
  const rN=C.lv('Restringido');const imp=rN>=4?2+(rN>=8)+(rN>=16):0;const tb=Math.min(6,Math.max(2,C.tb));const ars=ARSENAL[tb];
  const tem=g=>S.ferr.filter(x=>x.grau===g).length;
  const dad=S.habs.filter(h=>h.c==='Opção de Restringido'),nDad=Math.floor(C.N/4)+((S.treino||{})['Potencial Físico']>=4?1:0);
  const DAD=ALL.filter(h=>h.c==='Opção de Restringido');
  return `<div class="grid">${lembrete()}
  <section class="p c12"><h2>Estilo marcial <small>p. 123: o Restringido não tem técnica amaldiçoada</small></h2>
    <div class="row"><label style="flex:2 1 240px">Nome do estilo${inp('tec.nome','text','placeholder="ex.: Estilo da Lâmina Partida, Muay Thai…"')}</label></div>
    <label style="margin-top:6px">Fundamento do estilo <small class="note">(equivale ao funcionamento básico)</small>${ta('tec.desc','Como você luta: arte marcial, abordagem, armas preferidas…')}</label>
    <label style="margin-top:6px">Observações${ta('tec.benef')}</label>
    <div class="chips" style="margin-top:8px"><span class="chip pe">Estamina ${C.peAtual} / ${C.peMax}</span><span class="chip plain">CD de especialização ${C.cd}${imp?` (Implemento Celeste +${imp})`:''}</span><span class="chip plain">técnicas ${nFeitUsados()} / ${C.nFeit}</span><span class="chip plain">nível máximo ${C.fMax}</span></div>
    <p class="note" style="margin-top:6px">Custo em estamina: 2, 5, 8 ou 12 (níveis 1 a 4). Acesso ao 2º, 3º e 4º nível nos níveis 5, 9 e 15. Começa com 2 técnicas e ganha mais uma nos níveis ímpares de 3 a 19. Técnicas passivas reduzem a estamina máxima em 2 × nível.</p></section>
  <section class="p c12"><h2>Técnicas marciais <small>${nFeitUsados()} / ${C.nFeit}</small></h2>
    <div class="hlist">${S.tec.feiticos.map(feitCard).join('')||'<p class="note">Nenhuma ainda.</p>'}</div>
    <button class="sm pri" data-act="addFeit" style="margin-top:10px">+ Técnica marcial</button></section>
  <section class="p c6"><h2>Arsenal amaldiçoado <small>p. 124 · treino ${sg(C.tb)}</small></h2>
    ${rN>=2?`<ul class="ars">${ars.map(([g,n])=>`<li><b>${n}× ${g}</b> <span class="chip ${tem(g)>n?'noc':tem(g)===n?'okc':'plain'}">você tem ${tem(g)}</span></li>`).join('')}</ul>
    <p class="note">Ferramentas de custo 1 ou 2 até o nível 5. Você troca livremente entre as armas do arsenal no seu turno, até durante a ação de ataque. As ferramentas ficam em <a href="#registro">Registro e inventário</a>.</p>`:'<p class="note">O Arsenal Amaldiçoado chega no 2º nível de Restringido.</p>'}</section>
  <section class="p c6"><h2>Dádivas do Céu <small>${dad.length} / ${nDad}</small></h2>
    <p class="note">Uma a cada 4 níveis${(S.treino||{})['Potencial Físico']>=4?', +1 pelo Treino de Potencial Físico':''}. Os bônus fixos já entram na ficha.</p>
    <div class="dadv">${DAD.map(h=>{const k=S.habs.findIndex(x=>x.n===h.n);return `<div class="dad ${k>=0?'on':''}"><b>${esc(h.n)}</b><p class="note">${esc(h.d)}</p>${k>=0?`<button class="sm ghost" data-act="rmHab" data-i="${k}">Remover</button>`:`<button class="sm" data-act="addHab" data-id="${esc(h.id)}">Escolher</button>`}</div>`}).join('')}</div></section>
  ${hbHtml()}</div>`}

