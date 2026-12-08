/* ================= IMPORTAR TÉCNICA HOMEBREW (PDF, .docx, .xlsx, texto) ================= */
let HB={itens:[],tec:null,msg:'',lendo:false};
async function textoPdf(file,pags){const lib=await import(new URL('vendor/pdf.min.js',location.href).href);
  lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.js',location.href).href;
  const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  let [a,b]=[1,doc.numPages];const m=String(pags||'').match(/(\d+)\s*(?:-\s*(\d+))?/);if(m){a=+m[1];b=+(m[2]||m[1])}
  a=Math.max(1,a);b=Math.min(doc.numPages,b);if(b-a>80)b=a+80;const out=[];
  for(let n=a;n<=b;n++){const pg=await doc.getPage(n);const tc=await pg.getTextContent();let line='';
    let fimX=null,y=null;for(const it of tc.items){const x=it.transform[4],yy=it.transform[5];if(line&&y!==null&&Math.abs(yy-y)>2){out.push(line);line=''}else if(line&&fimX!==null&&x-fimX>1&&!/\s$/.test(line))line+=' ';line+=it.str;fimX=x+(it.width||0);y=yy;if(it.hasEOL){out.push(line);line='';fimX=null}}if(line)out.push(line);out.push('')}
  return {txt:out.join('\n'),info:`páginas ${a}-${b} de ${doc.numPages}`}}
async function textoDocx(file){const z=await unzip(await file.arrayBuffer());if(!z['word/document.xml'])throw new Error('esse .docx não tem texto');
  const x=new DOMParser().parseFromString(await z['word/document.xml'](),'application/xml');const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  return {txt:[...x.getElementsByTagNameNS(W,'p')].map(p=>[...p.getElementsByTagNameNS(W,'t')].map(t=>t.textContent).join('')).join('\n'),info:'documento Word'}}
async function textoXlsx(file){const W=await readXlsx(await file.arrayBuffer());const L=[];
  for(const [n,cells] of Object.entries(W)){const rows={};for(const [a,v] of Object.entries(cells)){const m=a.match(/^([A-Z]+)(\d+)$/);(rows[m[2]]=rows[m[2]]||[]).push([colN(m[1]),v])}
    Object.keys(rows).sort((a,b)=>a-b).forEach(r=>rows[r].sort((a,b)=>a[0]-b[0]).forEach(([,v])=>{if(typeof v!=='boolean')L.push(String(v))}))}
  return {txt:L.join('\n'),info:'planilha'}}
const RX={niv:/feiti[çc]o\s+de\s+n[íi]vel\s*(\d)|^\s*n[íi]vel\s*(\d)\s*$/i,campo:/^\s*(conjura[çc][ãa]o|execu[çc][ãa]o|alcance|alvos?|[áa]rea|dura[çc][ãa]o)\s*:\s*(.*)$/i,pe:/(\d+)\s*(?:PE|pontos? de energia)\b/i};
const isTit=l=>{const t=l.replace(/\d+\s*PE\b/i,'').trim();return t.length>=3&&t.length<60&&!/[a-zà-ú]/.test(t)&&/[A-ZÀ-Ú]{3}/.test(t)};
function parseHomebrew(txt){const L=txt.replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+/g,' ').trim());const it=[];
  const idx=[];L.forEach((l,i)=>{const m=l.match(RX.niv);if(m)idx.push([i,+(m[1]??m[2])])});
  idx.forEach(([i,nv],k)=>{let j=i-1,nome='',pe='';
    for(let t=0;t<4&&j>=0;t++,j--){const l=L[j];if(!l)continue;const p=l.match(RX.pe);if(p&&!pe)pe=+p[1];const s=l.replace(RX.pe,'').trim();if(isTit(l)&&s&&!RX.niv.test(l)){nome=s;break}}
    const fim=k+1<idx.length?idx[k+1][0]:L.length;const f={n:nome?nome.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()):'Feitiço '+(k+1),nivel:nv,pe,conj:'',alc:'',alvo:'',dur:'',ef:[]};
    let stop=fim;if(k+1<idx.length){let q=idx[k+1][0]-1,t=0;while(q>i&&t<4){if(L[q]&&isTit(L[q])){stop=q;break}if(L[q]&&RX.pe.test(L[q])&&L[q].replace(RX.pe,'').trim()===''){stop=q}q--;t++}}
    for(let q=i+1;q<stop;q++){const l=L[q];if(!l)continue;const c=l.match(RX.campo);
      if(c){const k2=c[1].toLowerCase();const v=c[2].trim();if(/conj|exec/.test(k2))f.conj=v;else if(/alc/.test(k2))f.alc=v;else if(/alv|[áa]rea/.test(k2))f.alvo=(f.alvo?f.alvo+'; ':'')+v;else f.dur=v;continue}
      if(/^\d{1,3}$/.test(l))continue;f.ef.push(l)}
    f.ef=f.ef.join(' ').replace(/- (\p{Ll})/gu,'$1');it.push(f)});
  // nome e funcionamento da técnica (opcional)
  let tec=null;const fb=L.findIndex(l=>/funcionamento b[áa]sico/i.test(l));
  if(fb>=0){let n='';for(let q=fb-1;q>=0&&q>fb-40;q--){if(isTit(L[q])&&!/FEITI|N[ÍI]VEL/.test(L[q])){n=L[q]}}
    const fim=(idx[0]||[L.length])[0];const corpo=[];for(let q=fb+1;q<fim&&corpo.join(' ').length<1500;q++){if(L[q]&&!isTit(L[q]))corpo.push(L[q])}
    tec={nome:n?n.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()):'',func:corpo.join(' ')}}
  return {it,tec}}
const conjMap=v=>{v=nrm(v);return v.includes('bonus')?'Bônus':v.includes('reac')?'Reação':v.includes('livre')?'Livre':v.includes('complet')?'Completa':v.includes('moviment')?'Movimento':'Comum'};
const tipoGuess=f=>{const t=nrm(f.ef);if(/\bcura|recupera/.test(t))return /area|criaturas/.test(nrm(f.alvo))?'cua':'cur';if(/dano/.test(t))return /teste de resist|\btr\b/.test(t)?(/area|esfera|cone|linha|criaturas/.test(nrm(f.alvo))?'dar':'dtr'):'dat';if(/invoca|shikigami/.test(t))return 'shk';return 'esp'};
async function lerHomebrew(file,pags){const colado=file?'':(($('#hbTxt')||{}).value||'');HB={itens:[],tec:null,msg:'Lendo…',lendo:true,txt:colado};render();
  try{let r;const n=(file&&file.name||'').toLowerCase();
    if(!file){r={txt:colado,info:'texto colado'}}
    else if(n.endsWith('.pdf'))r=await textoPdf(file,pags);else if(n.endsWith('.docx'))r=await textoDocx(file);else if(n.endsWith('.xlsx'))r=await textoXlsx(file);
    else if(/\.(txt|md)$/.test(n))r={txt:await file.text(),info:'texto'};else throw new Error('formato não suportado (use PDF, .docx, .xlsx ou texto; Google Docs: Arquivo › Baixar › .docx ou PDF)');
    const {it,tec}=parseHomebrew(r.txt);HB={itens:it.map(x=>({...x,ok:true})),tec,msg:it.length?`Achei ${it.length} feitiço(s) em ${r.info}. Confira e escolha o que importar.`:`Não achei blocos de feitiço em ${r.info}. O leitor procura “Feitiço de Nível N” seguido de Conjuração/Alcance/Alvo/Duração. Tente colar só o trecho da técnica.`,lendo:false,raw:r.txt.slice(0,4000)}}
  catch(e){HB={itens:[],tec:null,msg:'Não consegui ler: '+(e&&e.message||e),lendo:false}}
  const sc=scrollY;render();scrollTo(0,sc)}
function hbHtml(){return `<section class="p c12" id="hbSec"><h2>Importar técnica homebrew <small>PDF, Word (.docx), Excel (.xlsx) ou texto</small></h2>
  <p class="note">Lê documentos da comunidade no formato usual de feitiço (nome, “Feitiço de Nível N”, Conjuração, Alcance, Alvo, Duração, efeito). Cada documento é diferente, então confira a prévia antes de importar. Google Docs: baixe como .docx ou PDF.</p>
  <div class="row"><label style="flex:2 1 240px">Arquivo<input type="file" id="hbFile" accept=".pdf,.docx,.xlsx,.txt,.md"></label><label style="flex:0 1 160px">Páginas do PDF<input id="hbPag" placeholder="ex.: 24-27"></label></div>
  <label>Ou cole o texto da técnica<textarea id="hbTxt" placeholder="DISPARO DE PREGOS   2 PE&#10;FEITIÇO DE NÍVEL 1&#10;Conjuração: Ação Comum&#10;Alcance: 9 metros…">${esc(HB.txt||'')}</textarea></label>
  <div class="row"><button class="sm" data-act="hbLer">Ler texto colado</button></div>
  ${HB.msg?`<p class="note" style="margin-top:8px">${esc(HB.msg)}</p>`:''}
  ${HB.itens.length?`${HB.tec&&(HB.tec.nome||HB.tec.func)?`<label class="chk"><input type="checkbox" id="hbTec" checked> usar também nome e funcionamento da técnica: <b>${esc(HB.tec.nome||'(sem nome)')}</b></label>`:''}
    <div class="hbl">${HB.itens.map((f,k)=>`<label class="hbi"><input type="checkbox" data-hbk="${k}" ${f.ok?'checked':''}><span><b>${esc(f.n)}</b> · nível ${f.nivel}${f.pe!==''?' · '+f.pe+' PE':''}${f.conj?' · '+esc(f.conj):''}<br><span class="note">${esc((f.alc?'Alcance '+f.alc+' · ':'')+(f.alvo?'Alvo '+f.alvo+' · ':'')+(f.dur?'Duração '+f.dur:''))}</span><br><span class="hbe">${esc(f.ef.slice(0,260))}${f.ef.length>260?'…':''}</span></span></label>`).join('')}</div>
    <div class="row"><button class="pri" data-act="hbImp">Importar ${HB.itens.filter(f=>f.ok).length} feitiço(s) na ficha</button><button class="ghost" data-act="hbLimpa">Descartar</button></div>`:''}</section>`}
function hbImportar(){const T=S.tec;let n=0;
  HB.itens.filter(f=>f.ok).forEach(f=>{const nv=String(C.restr?Math.max(1,Math.min(4,f.nivel)):Math.min(5,f.nivel));const base=custoF({nivel:nv,red:0});
    const red=f.pe!==''&&+f.pe<base?base-(+f.pe):0;const nota=f.pe!==''&&+f.pe!==base-red?`\n[Custo no documento: ${f.pe} PE; pela tabela do livro seria ${base}.]`:'';
    T.feiticos.push({id:uid(),n:f.n,tipo:tipoGuess(f),nivel:nv,conj:conjMap(f.conj),alc:f.alc,alvo:f.alvo,dur:f.dur,red,ef:f.ef+(f.conj&&conjMap(f.conj)==='Comum'&&!/comum/i.test(f.conj)?`\n[Conjuração no documento: ${f.conj}]`:'')+nota,vars:[],bal:{},hb:true});n++});
  const ck=$('#hbTec');if(ck&&ck.checked&&HB.tec){if(HB.tec.nome)T.nome=HB.tec.nome;if(HB.tec.func)T.func=T.func?T.func+'\n\n'+HB.tec.func:HB.tec.func}
  HB={itens:[],tec:null,msg:`${n} feitiço(s) importados. Eles estão na lista acima, marcados como homebrew; revise tipo e efeito.`};toast(n+' feitiço(s) importados')}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='hbFile'&&t.files[0]){lerHomebrew(t.files[0],($('#hbPag')||{}).value);t.value=''}
  else if(t.dataset&&t.dataset.hbk!==undefined){HB.itens[+t.dataset.hbk].ok=t.checked;const b=document.querySelector('[data-act=hbImp]');if(b)b.textContent=`Importar ${HB.itens.filter(f=>f.ok).length} feitiço(s) na ficha`}});
start();
