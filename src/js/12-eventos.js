/* ================= EVENTOS ================= */
const main=$('#main');
const setEsc=(p,v)=>{const k=p.split('.');let o=ESC;while(k.length>1){if(o[k[0]]==null)o[k[0]]={};o=o[k.shift()]}o[k[0]]=v;escSave()};
const keepFocus=(id,fn)=>{const t=$('#'+id),pos=t?t.selectionStart:0;fn();const x=$('#'+id);if(x){x.focus();try{x.setSelectionRange(pos,pos)}catch(_){}}};
main.addEventListener('input',e=>{const t=e.target;
  if(t.id==='rgQ'){$('#rgList').innerHTML=regrasHtml(t.value);return}
  const p=t.dataset.esc;if(!p)return;setEsc(p,t.type==='number'?(t.value===''?'':+t.value):t.value)});
main.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.esc==='rodada')render();
  if(t.id==='campSel'){ESC.camp=t.value;escSave();CAMP_FICHAS=[];campMsg='';render()}});
main.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(!/^(esc|camp|h[A-Z]|tema)/.test(a))return;e.preventDefault();
  if(a==='temaUsar'){aplicaTema(b.dataset.id);render();return}
  if(a==='temaModo'){aplicaTema('washi',b.dataset.v);render();return}
  if(a==='hNova'){await saveNow();S=blank();queueSave();refreshChars();location.hash='#ficha';return}
  if(a==='hCamp'){location.hash='#campanhas';return}
  if(a==='hAbrir'){const id=b.dataset.id;if(id!==S.id){await saveNow();const f=loadLocal().fichas[id];if(f){S=migrate(f);const all=loadLocal();all.atual=S.id;saveLocal(all)}}refreshChars();location.hash='#ficha';return}
  if(a==='hDup'){await saveNow();const f=(loadLocal().fichas||{})[b.dataset.id]||S;const c=JSON.parse(JSON.stringify(f));c.id=uid();c.nome=(f.nome||'Ficha')+' (cópia)';c.campId='';c.updated=Date.now();S=migrate(c);await saveNow();render();return}
  if(a==='hDel'){armDel(b,'Confirmar',()=>delFicha(b.dataset.id));return}
  if(a==='escProx'){ESC.rodada=(+ESC.rodada||0)+1;escSave();render()}
  else if(a==='escReset'){ESC.rodada=1;ESC.lista=ESC.lista.filter(x=>x.pj).map(x=>({...x,o:''}));escSave();render()}
  else if(a==='escAdd'){ESC.lista.push({n:'Inimigo',v:0,o:'',pv:''});escSave();render()}
  else if(a==='escDel'){ESC.lista.splice(+b.dataset.i,1);escSave();render()}
  else if(a==='escAddPj'){const n=b.dataset.n;if(!ESC.lista.find(x=>x.n===n))ESC.lista.push({n,v:+b.dataset.v||0,o:'',pj:true});escSave();render()}
  else if(a==='campNova'){const nome=($('#campNome').value||'').trim()||'Minha campanha';
    const {data,error}=await SB.from('campanhas').insert({nome}).select('id,nome').single();
    if(error){campMsg='Não consegui criar: '+error.message;render();return}
    (CAMPS=CAMPS||[]).push(data);ESC.camp=data.id;escSave();CAMP_FICHAS=[];campMsg='Campanha criada. Copie o link e mande para os jogadores.';render()}
  else if(a==='campCopy'){const l=$('#campLink').textContent;try{await navigator.clipboard.writeText(l);b.textContent='Copiado ✓'}catch(err){const r=document.createRange();r.selectNodeContents($('#campLink'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selecionado: copie'}}
  else if(a==='campRef'){loadCampFichas()}
  else if(a==='campSair'){const id=b.dataset.id;const all=loadLocal();const f=all.fichas&&all.fichas[id];if(!f)return;f.campId='';f.updated=Date.now();
    if(S.id===id)S=migrate(f);saveLocal(all);if(RB)await RB.save(f).catch(()=>{});render()}
});
main.addEventListener('input',e=>{
  const t=e.target;if(t.id==='fq'){F.q=t.value;lim=60;renderCatalog();return}
  if(t.id==='gq'){GF.q=t.value;keepFocus('gq',render);return}
  if(t.id==='aq'){invQ=t.value;keepFocus('aq',()=>{const sc=scrollY;render();scrollTo(0,sc)});return}
  if(t.id==='icq'){invCatQ=t.value;keepFocus('icq',()=>{const sc=scrollY;render();scrollTo(0,sc)});return}
  if(t.id==='iq'){itQ=t.value;keepFocus('iq',()=>{const sc=scrollY;render();scrollTo(0,sc)});return}
  const p=t.dataset.p;if(!p)return;
  let v=t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?'':+t.value):t.value;
  if(p==='xp'){const d=t.value.replace(/\D/g,'');v=d===''?'':+d}
  setP(S,p,v);
  if(p==='xp'&&xpNivel()){queueSave();const sc=scrollY,pos=t.selectionStart;render();scrollTo(0,sc);const x=document.querySelector('[data-p="xp"]');if(x){x.focus({preventScroll:true});try{x.setSelectionRange(pos,pos)}catch(_){}}status('nível '+C.N+' pelo XP');return}
  if(/^(per|tr)\..+\.m$/.test(p)&&v)setP(S,p.replace(/\.m$/,'.t'),true);
  if(/^classes\.\d+\.esp$/.test(p)){S.classes.forEach(c=>{if(!ESP[c.esp].chave.includes(c.chave))c.chave=ESP[c.esp].chave[0]})}
  if(p==='origem'&&v!=='Herdado')S.cla='';
  queueSave();
  if(t.dataset.rn!==undefined){const d=t.closest('details');const b=d&&d.querySelector('.ht b');if(b)b.textContent=v||'Sem nome'}
  if(t.dataset.r!==undefined&&t.dataset.r!=='names'&&t.tagName!=='SELECT'&&t.type!=='checkbox'){upd();return}
  if(t.dataset.r!==undefined&&t.dataset.r!=='names'){const sc=scrollY;render();scrollTo(0,sc)}else upd();
  if(t.dataset.r==='names'){refreshChars();const pb=document.querySelector('.plate b');if(pb)pb.textContent=S.nome||'Sem nome'}
});
main.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.r!==undefined&&t.dataset.r!=='names'&&t.tagName==='INPUT'&&t.type!=='checkbox'){const sc=scrollY;render();scrollTo(0,sc);return}
  if(t.dataset.rc!==undefined){const sc=scrollY;render();scrollTo(0,sc);return}
  if(t.dataset.actSel==='invCat'&&t.value!==''){const i=+t.dataset.i,e=INVENC()[+t.value],old=S.tec.invoc[i];if(!e||!old)return;
    invUndo={i,prev:JSON.parse(JSON.stringify(old))};S.tec.invoc[i]=invFromCat(e,old.id);queueSave();status(e.nome+' preenchida');const sc=scrollY;render();scrollTo(0,sc);return}
  if(t.dataset.actSel==='addEnc'&&t.value){const x=S.ferr[+t.dataset.i];(x.enc=x.enc||[]).push(t.value);openF=x.id;queueSave();const sc=scrollY;render();scrollTo(0,sc);return}
  if(t.id==='fcat'){F.cat=t.value;lim=60;renderCatalog()}else if(t.id==='flvl'){F.lvl=t.value;renderCatalog()}else if(t.id==='fonly'){F.only=t.checked;renderCatalog()}else if(t.id==='fapt'){F.apt=t.checked;renderCatalog()}
  else if(t.id==='fImg'&&t.files[0])loadImg(t.files[0])});
main.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.fid){if(d.open)openF=d.dataset.fid;else if(openF===d.dataset.fid)openF=''}},true);
main.addEventListener('click',e=>{
  if(e.target.closest('[data-stop]')&&!e.target.closest('[data-act]')){if(e.target.closest('summary'))e.preventDefault();return}
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,i=+b.dataset.i,j=+b.dataset.j;if(b.tagName==='BUTTON')e.preventDefault();
  const T=S.tec;
  if(a==='rmFeit'){armDel(b,'Confirmar',()=>{T.feiticos.splice(i,1);queueSave();const sc=scrollY;render();scrollTo(0,sc)});return}
  if(a==='rmInv'){armDel(b,'Confirmar',()=>{T.invoc.splice(i,1);queueSave();const sc=scrollY;render();scrollTo(0,sc)});return}
  if(a==='rmFerr'){armDel(b,'Confirmar',()=>{S.ferr.splice(i,1);queueSave();const sc=scrollY;render();scrollTo(0,sc)});return}
  const A={
    addClass(){S.classes.push({esp:'Especialista em Técnica',nivel:1,chave:'INT'})},delClass(){S.classes.splice(i,1)},rmImg(){S.imagem=''},
    descanso(){const c=calc(S);S.pv.perdidos=0;S.pv.curados=0;S.pv.temp=0;S.pe.perdidos=0;S.pe.curados=0;S.pe.temp=0;S.dvGastos=0;S.morte={s:0,f:0};
      if(S.exaustao>0)S.exaustao--;S.alma.dano=Math.ceil((+S.alma.dano||0)/2);S.habs.forEach(h=>{if(h.um!==''&&h.um!=null)h.ua=h.um});S.ferr.forEach(x=>x.cargas=0);status('descanso longo feito')},
    descCurto(){const c=calc(S);let r=Math.floor(c.peMax/2);const pd=+S.pe.perdidos||0,t=Math.min(pd,r);S.pe.perdidos=pd-t;r-=t;S.pe.curados=Math.max(0,(+S.pe.curados||0)-r);status('descanso curto: +'+Math.floor(c.peMax/2)+' PE (gaste dados de vida à mão)')},
    morte(){const k=b.dataset.k,n=+b.dataset.n;S.morte[k]=S.morte[k]>=n?n-1:n},
    cond(){const n=b.dataset.n;S.conds=S.conds||[];const k=S.conds.indexOf(n);if(k>=0)S.conds.splice(k,1);else S.conds.push(n)},
    addHab(){const h=ALL.find(x=>x.id===b.dataset.id);if(!h)return;const pe=peOf(h.d);
      S.habs.push({id:h.id,n:h.n,c:h.c,l:h.l||'',p:h.p,d:h.d,g:h.g||'',ap:h.ap||[],o:/Talento/.test(h.c)?'Tal.':/Aptidão/.test(h.c)?'Apt.':/Origem/.test(h.c)?'Orig.':/^Habilidade/.test(h.c)?'Esp.':'Extra',nv:C.N,ua:'',um:'',custo:pe?pe+' PE':''});status('adicionada: '+h.n)},
    rmHab(){S.habs.splice(i,1)},custom(){S.habs.push({id:'custom-'+uid(),custom:true,n:'Nova habilidade',c:'Personalizada',p:'',d:'',o:'Extra',nv:C.N,ua:'',um:'',custo:''})},
    more(){lim+=60},
    addRd(){S.rd.push({tipo:'Geral',cond:'-',v:0})},rmRd(){S.rd.splice(i,1)},
    addA(){S.armas.push({nome:'',bonus:'',dano:'',crit:'',props:''})},rmA(){S.armas.splice(i,1)},
    addI(){S.inv.push({nome:'',qtd:1,peso:1,preco:''})},rmI(){S.inv.splice(i,1)},
    gCat(){GF.cat=b.dataset.g},irGuia(){GF.cat='tec';GF.q='';location.hash='#guia'},irTec(){location.hash='#tecnica'},
    addFeit(){const f={id:uid(),n:'',tipo:'dtr',nivel:C.restr?'1':'1',conj:'Comum',alc:'',alvo:'',dur:'',red:0,ef:'',vars:[],bal:{}};T.feiticos.push(f);openF=f.id},
    addVar(){const f=T.feiticos[i];(f.vars=f.vars||[]).push({nivel:String(Math.min(C.fMax,(+f.nivel||0)+1)),n:'',d:''});openF=f.id},
    rmVar(){const f=T.feiticos[i];f.vars.splice(j,1);openF=f.id},
    addDomEf(){(T.dom.efeitos=T.dom.efeitos||[]).push({k:'tdano',forte:false,d:''})},rmDomEf(){T.dom.efeitos.splice(j,1)},
    addVoto(){T.votos.push({n:'',t:'Próprio temporário',pb:'Leve',pm:'Leve',b:'',m:'',on:false})},rmVoto(){T.votos.splice(i,1)},
    addInv(){const v=invBlank();T.invoc.push(v);invUndo=null;setTimeout(()=>{const e=document.querySelector('[data-fid="'+v.id+'"] .iname input');if(e){e.scrollIntoView({block:'center'});e.focus()}},0)},
    pegaInv(){const e=INVENC()[+b.dataset.k];if(!e)return;const v=invFromCat(e);T.invoc.push(v);invUndo=null;status(e.nome+' adicionada às invocações');setTimeout(()=>{const x=document.querySelector('[data-fid="'+v.id+'"]');if(x)x.scrollIntoView({block:'start'})},0)},
    invDesfaz(){if(invUndo&&invUndo.i===i){T.invoc[i]=invUndo.prev;invUndo=null;status('preenchimento desfeito')}},
    treino(){const n=b.dataset.n,k=+b.dataset.k;S.treino=S.treino||{};S.treino[n]=(+S.treino[n]||0)===k?k-1:k},
    treinoR(){const x=S.treinoRep[i],k=+b.dataset.k;x.k=(+x.k||0)===k?k-1:k},
    addTreinoR(){(S.treinoRep=S.treinoRep||[]).push({l:b.dataset.l,alvo:'',k:0})},rmTreinoR(){S.treinoRep.splice(i,1)},
    copiaImg(){const v=T.invoc[i];if(v&&v[b.dataset.k])copiaImg(v[b.dataset.k])},rmImgI(){const v=T.invoc[i];if(v)v[b.dataset.k]=''},
    hbLer(){lerHomebrew(null)},hbImp(){hbImportar()},hbLimpa(){HB={itens:[],tec:null,msg:''}},
    usarPE(){gastaPE(+b.dataset.n,b.dataset.l||'habilidade')},
    invocar(){const v=T.invoc[i];if(!v)return;if(!gastaPE(+b.dataset.n,(v.n||'invocação')+(b.dataset.aut?' com Autonomia':'')))return;v.ativa=true;v.autonoma=!!b.dataset.aut;if(v.pv===''||v.pv==null)v.pv=''},
    dispensar(){const v=T.invoc[i];if(v){v.ativa=false;v.autonoma=false;toast((v.n||'invocação')+' dispensada')}},
    rikaSobe(){const v=T.invoc[i],e=INVENC().find(x=>x.id===b.dataset.id);if(!v||!e)return;invUndo={i,prev:JSON.parse(JSON.stringify(v))};const n=invFromCat(e,v.id);n.ativa=v.ativa;n.autonoma=v.autonoma;n.n=v.n&&!/^Rika \(/.test(v.n)?v.n:n.n;T.invoc[i]=n;status('Rika atualizada para '+e.nome)},
    addInvPer(){const v=invMig(T.invoc[i]);v.pers.push({n:'',a:'FOR',t:true,o:0})},rmInvPer(){T.invoc[i].pers.splice(j,1)},
    addInvIt(){const v=T.invoc[i];(v.itens=v.itens||[]).push({n:'',t:'Simples',extra:false,d:''});openF=v.id},rmInvIt(){const v=T.invoc[i];v.itens.splice(j,1);openF=v.id},
    addFerr(){const x={id:uid(),n:'',tipo:'Arma',grau:'4º Grau',base:'',enc:[],unica:'',cargas:0};S.ferr.push(x);openF=x.id},
    rmEnc(){const x=S.ferr[i];x.enc.splice(j,1);openF=x.id},
    pegaArma(){const w=DATA.armas[+b.dataset.k];if(!w)return;S.inv.push({nome:w.n,qtd:1,peso:w.esp,preco:'custo '+w.custo});S.armas.push({nome:w.n,bonus:/distância/i.test(w.cat)?sg(C.dist):sg(C.cc),dano:w.dano,crit:w.crit,props:w.props});status(w.n+' foi para o inventário e os ataques')},
    pegaItem(){const w=DATA.itens[+b.dataset.k];if(!w)return;S.inv.push({nome:w.n,qtd:1,peso:1,preco:'custo '+w.custo});status(w.n+' foi para o inventário')}};
  if(!A[a])return;A[a]();queueSave();
  if(a==='more'){renderCatalog();return}
  const sc=scrollY;render();scrollTo(0,sc);
});
function imgInv(file,i,k){const v=S.tec.invoc[i];if(!v||!file||!/^image\//.test(file.type)){status('isso não é uma imagem');return}const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const max=k==='token'?280:520,r=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*r);cv.height=Math.round(img.height*r);
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);v[k]=k==='token'?cv.toDataURL('image/png'):cv.toDataURL('image/jpeg',.85);URL.revokeObjectURL(url);queueSave();const sc=scrollY;render();scrollTo(0,sc);status((k==='token'?'token':'aparência')+' salvo')};
  img.onerror=()=>status('imagem inválida');img.src=url}
async function copiaImg(u){try{const blob=await (await fetch(u)).blob();const png=blob.type==='image/png'?blob:await new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);c.toBlob(res,'image/png')};im.src=u});
  await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);toast('imagem copiada: cole com Ctrl+V')}catch(e){toast('o navegador não deixou copiar: clique com o botão direito na imagem e “Copiar imagem”')}}
document.addEventListener('paste',e=>{const z=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[data-pastei]');if(!z)return;
  const it=[...(e.clipboardData||{}).items||[]].find(x=>x.type.startsWith('image/'));if(!it){status('a área de transferência não tem imagem');return}e.preventDefault();imgInv(it.getAsFile(),+z.dataset.pastei,z.dataset.k)});
main.addEventListener('change',e=>{const t=e.target;if(t.dataset.imgi!==undefined&&t.files[0]){imgInv(t.files[0],+t.dataset.imgi,t.dataset.k);t.value=''}});
main.addEventListener('click',e=>{const z=e.target.closest('[data-pastei]');if(z&&!e.target.closest('button,label,input'))z.focus()});
function loadImg(file){const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const r=Math.min(1,360/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*r);cv.height=Math.round(img.height*r);
    cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);S.imagem=cv.toDataURL('image/jpeg',.82);URL.revokeObjectURL(url);queueSave();render()};
  img.onerror=()=>status('imagem inválida');img.src=url}
addEventListener('hashchange',render);
$('#charSel').addEventListener('change',e=>{const f=loadLocal().fichas?.[e.target.value];if(f){saveNow();S=migrate(f);const all=loadLocal();all.atual=S.id;saveLocal(all);render();refreshChars()}});
$('#bNew').addEventListener('click',()=>{saveNow();S=blank();queueSave();if(route()!=='ficha')location.hash='#ficha';else render();refreshChars()});
$('#bDup').addEventListener('click',()=>{saveNow();const c=JSON.parse(JSON.stringify(S));c.id=uid();c.nome=(S.nome||'Ficha')+' (cópia)';c.campId='';c.updated=Date.now();S=c;queueSave();render();refreshChars()});
const dlg=$('#dlgIO');
$('#bIO').addEventListener('click',()=>{$('#ioMsg').textContent='';$('#tImp').value='';dlg.showModal()});
$('#bClose').addEventListener('click',()=>dlg.close());
$('#bCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));$('#ioMsg').textContent='Ficha copiada.'}catch(e){$('#tImp').value=JSON.stringify(S);$('#tImp').select();$('#ioMsg').textContent='Não deu para copiar direto: o texto está na caixa, selecionado.'}});
function importText(t){try{const f=JSON.parse(t);if(!f||!f.atributos||!f.classes)throw 0;if(f.resp||f.patente)throw 1;f.id=uid();f.updated=Date.now();f.campId='';S=migrate(f);saveNow();render();dlg.close()}catch(e){$('#ioMsg').textContent=e===1?'Essa é uma ficha de Caçadores & Demônios: ela não serve neste site.':'Esse texto não parece uma ficha deste site.'}}
$('#bImp').addEventListener('click',()=>importText($('#tImp').value));
$('#fImp').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>importText(r.result);r.readAsText(f)});
$('#bDown').addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download=(S.nome||'ficha').replace(/[^\wÀ-ÿ -]/g,'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);$('#ioMsg').textContent='Arquivo baixado.'});
function gastaPE(n,l){const c=calc(S);const nome=c.restr?'estamina':'PE';if(!n)return true;if(n>c.peAtual){toast(`${nome} insuficiente para ${l}: precisa de ${n}, você tem ${c.peAtual}`);return false}
  S.pe.perdidos=(+S.pe.perdidos||0)+n;toast(`−${n} ${nome}: ${l}. Restam ${c.peAtual-n}.`);return true}
function delFicha(id){const all=loadLocal();all.fichas=all.fichas||{};const f=all.fichas[id]||(S.id===id?S:null);if(!f)return;
  delete all.fichas[id];if(RB)RB.del(f).catch(()=>{});
  if(S.id===id){const rest=Object.values(all.fichas);S=rest[0]?migrate(rest[0]):blank();all.atual=S.id}
  saveLocal(all);render();refreshChars();status('ficha “'+(f.nome||'sem nome')+'” excluída')}
function armDel(b,label,go){if(b.dataset.armed){delete b.dataset.armed;go();return}b.dataset.armed='1';const old=b.textContent;b.textContent=label;b.classList.add('danger');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent=old;b.classList.remove('danger')}},4000)}
$('#bDel').addEventListener('click',e=>armDel(e.currentTarget,'Toque de novo para excluir “'+(S.nome||'ficha')+'”',()=>{dlg.close();delFicha(S.id)}));
$('#bDelTop').addEventListener('click',e=>armDel(e.currentTarget,'Confirmar exclusão',()=>delFicha(S.id)));
document.addEventListener('click',e=>{const id=e.target.id;
  if(id==='bIn'||id==='bIn2')loginGoogle();
  else if(id==='bOut')logout();
  else if(id==='bSem'){localStorage.setItem('fm-semconta','1');$('#dlgLogin').close()}});

