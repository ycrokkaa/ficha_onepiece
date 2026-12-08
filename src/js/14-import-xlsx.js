/* ================= IMPORTAR PLANILHA .XLSX (Modelo de Ficha F&M 2.5) ================= */
/* leitor mínimo de .xlsx: zip (DecompressionStream) + XML; sem biblioteca externa */
async function unzip(buf){const u8=new Uint8Array(buf),dv=new DataView(buf);let e=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-66000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw new Error('não é um arquivo .xlsx');
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};const td=new TextDecoder();
  for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;
    const met=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    const name=td.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
    files[name]=async()=>{const ln=dv.getUint16(off+26,true),lx=dv.getUint16(off+28,true);const data=u8.subarray(off+30+ln+lx,off+30+ln+lx+csz);
      if(met===0)return td.decode(data);
      const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return await new Response(s).text()}}
  return files}
const colN=c=>[...c].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0);
const colL=n=>{let s='';while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
async function readXlsx(buf){const z=await unzip(buf);const P=new DOMParser();const X=t=>P.parseFromString(t,'application/xml');
  const get=async n=>z[n]?await z[n]():null;
  const ss=[];const sst=await get('xl/sharedStrings.xml');
  if(sst)X(sst).querySelectorAll('si').forEach(si=>ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join('')));
  const wb=X(await get('xl/workbook.xml')),rel=X(await get('xl/_rels/workbook.xml.rels'));const rm={};
  rel.querySelectorAll('Relationship').forEach(r=>rm[r.getAttribute('Id')]=r.getAttribute('Target'));
  const out={};
  for(const sh of wb.getElementsByTagName('sheet')){const rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
    let t=rm[rid]||'';t=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'');const x=await get(t);if(!x)continue;const cells={};
    for(const c of X(x).getElementsByTagName('c')){const r=c.getAttribute('r'),ty=c.getAttribute('t');const v=c.getElementsByTagName('v')[0];
      let val=null;if(ty==='s'&&v)val=ss[+v.textContent];else if(ty==='inlineStr')val=[...c.getElementsByTagName('t')].map(t=>t.textContent).join('');
      else if(ty==='b'&&v)val=v.textContent==='1';else if(ty==='str'&&v)val=v.textContent;else if(ty==='e')val=null;else if(v)val=+v.textContent;
      if(val!==null&&val!=='')cells[r]=val}
    out[sh.getAttribute('name')]=cells}
  return out}
const nrm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function xlsxParaFicha(W,base){
  const pick=re=>{const k=Object.keys(W).find(n=>re.test(nrm(n)));return k?W[k]:{}};
  const F=pick(/^ficha pessoal/),R=pick(/^registro/),P=pick(/^perfil/),I=pick(/^invocac/),T=pick(/^treinament/);
  if(!Object.keys(F).length)throw new Error('não achei a aba “Ficha Pessoal”: essa planilha não segue o Modelo de Ficha F&M 2.5');
  const s=migrate(JSON.parse(JSON.stringify(base)));const log=[];const txt=v=>v==null?'':String(v).trim();const num=v=>{const n=+String(v??'').replace(/[^\d.-]/g,'');return isNaN(n)?0:n};
  const fv=a=>F[a];
  // identidade e classe
  if(txt(fv('S2')))s.nome=txt(fv('S2'));if(txt(fv('S4')))s.jogador=txt(fv('S4'));
  const og=nrm(fv('AH2'));const oo=Object.keys(DATA.orig||{}).concat(['Inato','Derivado','Herdado','Restringido','Sem Técnica']).find(o=>og&&nrm(o).startsWith(og.slice(0,4)));if(oo)s.origem=oo;else if(og)log.push('origem “'+fv('AH2')+'” não reconhecida');
  const es=Object.keys(ESP).find(e=>nrm(e)===nrm(fv('AH3')))||Object.keys(ESP).find(e=>nrm(fv('AH3'))&&nrm(e).includes(nrm(fv('AH3'))));
  const nv=Math.max(1,num(fv('BD3'))||1);
  if(es)s.classes=[{esp:es,nivel:nv,chave:ESP[es].chave.includes(s.classes[0]?.chave)?s.classes[0].chave:ESP[es].chave[0]}];else log.push('especialização “'+txt(fv('AH3'))+'” não reconhecida');
  if(txt(fv('AU4')))s.xp=num(fv('AU4'));
  if(txt(fv('AP3')))s.grau=txt(fv('AP3'));if(txt(fv('AP2')))s.campanha=txt(fv('AP2'));
  // atributos (valor total da planilha vira base; bônus e penalidades zerados)
  [['FOR','B10'],['DES','F10'],['CON','J10'],['INT','B14'],['SAB','F14'],['PRE','J14']].forEach(([k,a])=>{if(fv(a)!=null)s.atributos[k]={base:num(fv(a)),bonus:0,penal:0}});
  // recursos
  s.pv.perdidos=num(fv('R8'));s.pe.perdidos=num(fv('AF8'));s.alma.dano=num(fv('AP8'));
  s.outros.pv=num(fv('Z11'))||num(fv('AA11'));s.outros.def=num(fv('BE8'))+num(fv('BE11'));
  s.outros.aten=num(fv('G20'));s.outros.ini=num(fv('M20'));
  if(fv('AA7')===true&&s.cla!=='Clã Kamo')log.push('Kamo marcado na planilha: escolha o clã na ficha (origem Herdado)');
  // ataques
  s.atk.cc.t=fv('O18')!==false;s.atk.dist.t=fv('R18')!==false;s.atk.cc.o=num(fv('P18'));s.atk.dist.o=num(fv('S18'));s.atk.am.o=num(fv('V18'));
  if(ATR.includes(txt(fv('O20'))))s.atk.cc.atr=txt(fv('O20'));if(ATR.includes(txt(fv('R20'))))s.atk.dist.atr=txt(fv('R20'));
  if(ATR.includes(txt(fv('U20'))))s.atrTec=txt(fv('U20'));
  const L1={F:'FOR',D:'DES',C:'CON',I:'INT',S:'SAB',P:'PRE'};if(L1[txt(fv('AX15'))])s.cdAtr=L1[txt(fv('AX15'))];
  // TR
  [['Astúcia','Y','Z','AA'],['Fortitude','AB','AC','AD'],['Integridade','AE','AF','AG'],['Reflexos','AH','AI','AJ'],['Vontade','AK','AL','AM']].forEach(([n,t,m,o])=>{
    if(TRS.some(x=>x[0]===n))s.tr[n]={t:fv(t+'18')===true,m:fv(m+'18')===true,o:num(fv(o+'18'))}});
  // testes de morte
  s.morte={s:['BD15','BE15','BF15'].filter(a=>fv(a)===true).length,f:['BD16','BE16','BF16'].filter(a=>fv(a)===true).length};
  // perícias
  let of=0;for(let r=25;r<=35;r++)for(const [cn,ca,co,ct,cm] of [['B','F','H','J','K'],['N','R','T','V','W']]){const n=txt(fv(cn+r));if(!n)continue;
    const p={t:fv(ct+r)===true,m:fv(cm+r)===true,o:num(fv(co+r))};const at=txt(fv(ca+r));
    if(/^of[ií]cio/i.test(n)){const i=of++;if(i>2)continue;const nome=(n.match(/\((.*)\)/)||[])[1]||'';s.oficios[i]=/^_+$/.test(nome)?'':nome;s.per['Ofício#'+i]=p;if(ATR.includes(at))s.perAtr['Ofício#'+i]=at;continue}
    const k=PER.find(x=>nrm(x[0])===nrm(n));if(!k){log.push('perícia “'+n+'” não existe no livro');continue}
    s.per[k[0]]=p;if(ATR.includes(at)&&at!==k[1])s.perAtr[k[0]]=at}
  // RD
  const RDN={COR:'Cortante',IMP:'Impacto',PER:'Perfurante',CON:'Congelante',QUE:'Queimante',CHO:'Chocante',SON:'Sônico',ENE:'Energético',PSI:'Psíquico',RAD:'Radiante',NEC:'Necrótico',VEN:'Venenoso'};
  const rds=[];for(let c=colN('AA');c<=colN('AL');c++){const ab=txt(fv(colL(c)+'21')),v=num(fv(colL(c)+'22'));if(v)rds.push({tipo:RDN[ab]||ab,cond:'-',v})}
  if(rds.length)s.rd=rds;
  const extra=[];if(txt(fv('AN21')))extra.push('Resistências: '+txt(fv('AN21')));if(txt(fv('AT21')))extra.push('Treinamentos (texto da planilha): '+txt(fv('AT21')));
  s.dvGastos=['BB21','BB22','BB23'].reduce((a,c)=>a+num(fv(c)),0);
  // ataques/armas
  const armas=[];for(let r=27;r<=31;r++){const n=txt(fv('AA'+r));if(!n)continue;armas.push({nome:n,bonus:txt(fv('AF'+r)),dano:txt(fv('AH'+r)),crit:txt(fv('AL'+r)),props:[txt(fv('AN'+r)),txt(fv('AQ'+r)),txt(fv('AT'+r))].filter(Boolean).join(' · ')})}
  if(armas.length)s.armas=armas;
  // habilidades e talentos (procura no livro pelo nome)
  const habs=[];const achaHab=n=>ALL.find(h=>nrm(h.n)===nrm(n));
  const addHab=(n,ua,um,custo)=>{const h=achaHab(n);if(h)habs.push({id:h.id,n:h.n,c:h.c,l:h.l||'',p:h.p,d:h.d,g:h.g||'',ap:h.ap||[],o:/Talento/.test(h.c)?'Tal.':/Aptidão/.test(h.c)?'Apt.':/Origem/.test(h.c)?'Orig.':/^Habilidade/.test(h.c)?'Esp.':'Extra',nv:s.classes.reduce((a,c)=>a+(+c.nivel||0),0),ua:ua??'',um:um??'',custo:custo??''});
    else habs.push({id:'custom-'+uid(),custom:true,n:String(n),c:'Personalizada',p:'',d:'',o:'Extra',nv:1,ua:ua??'',um:um??'',custo:custo??''});return !!h};
  let semLivro=0,auto=0;const AUTO=new Set();Object.values(DATA.base||{}).forEach(L=>(L||[]).forEach(h=>AUTO.add(nrm(h.n))));
  [DATA.orig,DATA.clas].forEach(O=>Object.values(O||{}).forEach(o=>(o.h||o.habs||[]).forEach(h=>h&&h.n&&AUTO.add(nrm(h.n)))));
  for(let r=9;r<=35;r++){const n=txt(fv('BH'+r));if(!n)continue;if(AUTO.has(nrm(n))){auto++;continue}if(!addHab(n,fv('BN'+r),fv('BP'+r),fv('BR'+r)))semLivro++}
  if(txt(fv('AA33')))extra.push('Anotações: '+txt(fv('AA33')));
  // registro e inventário
  const rv=a=>txt(R[a]);
  const reg=Object.assign({},s.reg);
  if(rv('B6'))reg.aparencia=rv('B6');if(rv('N7'))reg.idade=rv('N7');if(rv('N8'))reg.altura=rv('N8');if(rv('N10'))reg.genero=rv('N10');
  const fis=[['Peso','N9'],['Cabelos','N11'],['Olhos','N12'],['Pele','N13'],['Roupas','N14'],['Marca','N15']].filter(([,a])=>rv(a)).map(([l,a])=>l+': '+rv(a));
  if(fis.length)reg.aparencia=[reg.aparencia,fis.join(' · ')].filter(Boolean).join('\n');
  if(rv('B17'))reg.tracos=rv('B17');if(rv('B21'))reg.ideais=rv('B21');if(rv('B25'))reg.ligacoes=rv('B25');if(rv('B29'))reg.complicacoes=rv('B29');if(rv('B33'))reg.dominio=rv('B33');
  const inv=[];for(let r=8;r<=33;r++)for(const [n,q,p,c] of [['Y','AG','AI','AK'],['AN','AV','AX','AZ']]){const nm=rv(n+r);if(nm)inv.push({nome:nm,qtd:num(R[q+r])||1,peso:num(R[p+r]),preco:rv(c+r)})}
  if(inv.length)s.inv=inv;
  // perfil amaldiçoado
  const pv=a=>txt(P[a]);
  if(pv('B8'))s.tec.nome=pv('B8');if(pv('B11'))s.tec.desc=pv('B11');
  for(let r=8;r<=28;r++){const n=pv('N'+r);if(n&&!/^nome$/i.test(n)){if(!addHab(n,P['T'+r],P['V'+r],P['X'+r]))semLivro++}}
  const fe=[];[['AA',8,0],['AJ',8,1],['AS',8,2],['AA',19,3],['AJ',19,4],['AS',19,5]].forEach(([c,r0,nvl])=>{for(let r=r0;r<r0+10;r++){const n=pv(c+r);if(n&&!/^feiti/i.test(n))fe.push({id:uid(),n,tipo:'dtr',nivel:String(nvl),conj:'Comum',alc:'',alvo:'',dur:'',red:0,ef:'',vars:[],bal:{}})}});
  if(fe.length)s.tec.feiticos=fe;
  if(pv('BB8'))s.tec.dom.nome=pv('BB8');if(pv('BB11'))s.tec.dom.tipo=pv('BB11');if(pv('BB13'))s.tec.dom.desc=pv('BB13');
  if(pv('BB21')||pv('BB25'))extra.push('Técnica máxima: '+[pv('BB21'),pv('BB25')].filter(Boolean).join(' — '));
  [['AU','AB32'],['CL','AG32'],['BAR','AL32'],['DOM','AQ32'],['ER','AV32']].forEach(([k,a])=>{if(P[a]!=null)s.aptN[k]=num(P[a])});
  if(L1[pv('E28')])s.atrTec=L1[pv('E28')];s.outros.cdt=num(P['E30']);
  if(habs.length)s.habs=habs;
  // treinamentos: etapas marcadas (4 etapas = completo)
  const TRX=[['Agilidade','I',5],['Barreiras','R',5],['Compreensão','AA',5],['Controle de Energia','AJ',5],['Domínios','AS',5],['Energia Reversa','BB',5],['Luta','I',17],['Potencial Físico','AJ',17],['Resistência','AS',17]];
  const tn={};TRX.forEach(([n,c,r])=>{let k=0;while(k<4&&T[c+(r+k)]===true)k++;if(k)tn[n]=k===4?5:k});if(Object.keys(tn).length)s.treino=tn;
  const rep=[];[['Manejo de Arma','R'],['Perícia','AA']].forEach(([l,c])=>{let k=0;while(k<4&&T[c+(17+k)]===true)k++;if(k)rep.push({l,alvo:'',k:k===4?5:k})});if(rep.length)s.treinoRep=rep;
  // invocações: 12 caixas (4 colunas × 3 faixas)
  const GX={'quarto grau':'4º Grau','terceiro grau':'3º Grau','segundo grau':'2º Grau','primeiro grau':'1º Grau','grau especial':'Grau Especial'};
  const invs=[];for(const r0 of [5,45,85])for(const c0 of [2,17,32,47]){const at=(dr,dc)=>I[colL(c0+dc)+(r0+dr)];
    const titulo=txt(at(0,0)),grau=txt(at(3,1));const atr={};ATR.forEach((k,j)=>{const v=at(13+j,5);if(v!=null&&v!=='')atr[k]=num(v)});
    const itens=[];for(let j=0;j<5;j++){const n=txt(at(20+j,1)),d=txt(at(20+j,7));if(n||d)itens.push({n:n||'Ação',t:'Complexa',extra:false,d})}
    const pers=[];for(let j=0;j<12;j++){const n=txt(at(27+j,1));if(n){const a=ATR.includes(txt(at(27+j,5)))?txt(at(27+j,5)):perAtrInv(n);pers.push({n,a,t:true,o:num(at(27+j,8))})}}
    const usado=Object.keys(atr).length||itens.length||pers.length||(titulo&&!/^invoca[cç][aã]o \d+$/i.test(titulo));if(!usado)continue;
    const v=invBlank();Object.assign(v,{n:/^invoca[cç][aã]o \d+$/i.test(titulo)?'':titulo,grau:GX[nrm(grau)]||'4º Grau',atr,itens,pers:pers.length?pers:v.pers,
      pv:at(5,1)!=null?num(at(5,1)):'',pvMaxO:at(5,4)!=null?num(at(5,4)):'',defO:at(5,7)!=null?num(at(5,7)):'',desl:txt(at(5,10))?txt(at(5,10))+' m':'9 m',nota:txt(at(4,1))});
    invs.push(v)}
  if(invs.length)s.tec.invoc=invs;
  if(extra.length)s.reg.notas=[s.reg.notas,'— Importado da planilha —',...extra].filter(Boolean).join('\n');
  s.reg=Object.assign(s.reg,reg,{notas:s.reg.notas});
  if(auto)log.push(auto+' habilidade(s) de base da especialização já entram sozinhas na ficha');
  if(semLivro)log.push(semLivro+' habilidade(s) não estão no livro com esse nome e viraram personalizadas');
  return {s,log,resumo:{habs:habs.length,feit:fe.length,inv:invs.length,itens:inv.length}}}
let xlsxUndo=null;
async function importXlsx(file){const msg=$('#ioMsg');msg.textContent='Lendo a planilha…';
  try{if(typeof DecompressionStream==='undefined')throw new Error('este navegador não sabe abrir .xlsx; atualize-o');
    const W=await readXlsx(await file.arrayBuffer());const {s,log,resumo}=xlsxParaFicha(W,S);
    xlsxUndo=JSON.parse(JSON.stringify(S));s.id=S.id;s.campId=S.campId||'';s.updated=Date.now();S=migrate(s);await saveNow();render();refreshChars();
    msg.innerHTML=`Planilha importada na ficha aberta (${esc(S.nome)}): ${resumo.habs} habilidades, ${resumo.feit} feitiços, ${resumo.inv} invocações, ${resumo.itens} itens. Listas vazias na planilha não apagam o que já estava na ficha. ${log.length?'<br>Atenção: '+log.map(esc).join('; ')+'.':''} <button class="sm ghost" id="bUndoX">Desfazer importação</button>`}
  catch(e){msg.textContent='Não consegui importar: '+(e&&e.message||e)}}
document.addEventListener('click',async e=>{if(e.target.id==='bUndoX'&&xlsxUndo){S=migrate(xlsxUndo);xlsxUndo=null;await saveNow();render();refreshChars();$('#ioMsg').textContent='Importação desfeita: a ficha voltou como estava.'}});
$('#fXlsx').addEventListener('change',e=>{const f=e.target.files[0];if(f)importXlsx(f);e.target.value=''});
