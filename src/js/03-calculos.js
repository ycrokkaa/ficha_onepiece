/* ================= CÁLCULOS ================= */
const mod=v=>Math.floor((v-10)/2);
const has=n=>S.habs.some(h=>h.n===n);
const sg=n=>n==null||n===''||isNaN(n)?'—':(n>=0?'+':'')+n;
function calc(s){
  const C={};
  const N=Math.max(1,s.classes.reduce((a,c)=>a+(+c.nivel||0),0));C.N=N;C.half=Math.floor(N/2);
  C.tb=N<=20?2+Math.floor((N-1)/4):6;C.tbM=Math.floor(C.tb*1.5);
  const ex=Math.max(0,+s.exaustao||0);C.ex=ex;
  const lv=e=>s.classes.filter(c=>c.esp===e).reduce((a,c)=>a+(+c.nivel||0),0);
  // nível efetivo para efeitos com multiclasse (p. 47): nível nela + metade dos outros
  const ef=e=>{const l=lv(e);return l?l+Math.floor((N-l)/2):0};C.lv=lv;
  const main=[...s.classes].sort((a,b)=>(+b.nivel||0)-(+a.nivel||0))[0]||{};C.main=main.esp;
  // origem Restringido já basta: a origem é presa à especialização (p. 33 e 114)
  if(s.origem==='Restringido'&&s.classes[0]&&s.classes[0].esp!=='Restringido')s.classes[0].esp='Restringido';
  C.restr=s.origem==='Restringido'||s.classes.some(c=>c.esp==='Restringido'&&(+c.nivel||0)>0);
  C.semTec=SEM_TEC.includes(s.origem)||C.restr;
  C.orig=DATA.orig[s.origem]?s.origem:'';C.cla=s.origem==='Herdado'?s.cla:'';
  C.at={};C.m={};C.auto={};
  for(const a of ATR){const x=s.atributos[a];const v=(+x.base||0)+(+x.bonus||0)-(+x.penal||0);C.at[a]=v;C.m[a]=mod(v);C.auto[a]=''}
  C.limAtr=a=>s.origem==='Restringido'&&FIS.includes(a)?30:20;
  ATR.forEach(a=>{if(C.at[a]>C.limAtr(a))C.auto[a]='acima do limite natural ('+C.limAtr(a)+')'});
  // atributo de técnica (CD amaldiçoada e ataque amaldiçoado, p. 279-280)
  C.atrTec=s.atrTec||(()=>{const c=s.classes.find(c=>ESP[c.esp]&&ESP[c.esp].mod);if(c)return c.chave;return ['INT','SAB','PRE'].sort((a,b)=>C.at[b]-C.at[a])[0]})();
  // Integridade da Alma (p. 311-312)
  // ---- Vida (p. 20, 44, 46-47) ----
  const fc=has('Físico Controlado');const con=fc?Math.min(4,Math.max(C.m.PRE,C.m.SAB)):C.m.CON;let pv=0;const dv=[],pvSrc=[];
  const TB=treinoBonus(s);C.TB=TB;const escO=(DATA.escudos||[]).find(e=>e.n===s.escudo);C.escRd=escO?escO.rd:0;
  const PS=passivos(s,C);C.PS=PS;
  s.classes.forEach((c,i)=>{const e=ESP[c.esp],n=+c.nivel||0;if(!e||!n)return;
    pv+=i===0?e.pv1+con+(n-1)*(e.fixo+con):n*(e.fixo+con);dv.push({n,d:e.dv});
    pvSrc.push(c.esp+': '+(i===0?(e.pv1+'+CON no 1º nível'+(n>1?`, +${e.fixo}+CON em cada um dos outros ${n-1}`:'')):(n+'× ('+e.fixo+'+CON), multiclasse')))});
  if(C.cla==='Clã Kamo'){const k=(N-1)+(N>=10?con:0);pv+=k;pvSrc.push('Valor do Sangue +'+k)}
  const vn=N*(+s.vidaNvl||0);if(vn){pv+=vn;pvSrc.push('extra por nível +'+vn)}
  if(fc)pvSrc.push('Físico Controlado: '+sg(con)+' no lugar da CON (limite +4)');
  [['Robustez Aprimorada','Robustez Aprimorada'],['Vigor Infindável','Vigor Infindável'],['Desenvolvimento Exagerado','Desenvolvimento Exagerado']].forEach(([h,l])=>{if(has(h)){pv+=N;pvSrc.push(l+' +'+N)}});
  if(TB.pv){pv+=TB.pv;pvSrc.push('Treino de Resistência +'+TB.pv)}
  PS.fontes.forEach(f=>{if(f.o.pv){pv+=f.o.pv;pvSrc.push(f.n+' +'+f.o.pv)}});
  pv+=(+s.outros.pv||0);
  C.pvSrc=pvSrc.join(' · ');C.pvBase=Math.max(0,pv);
  C.almaMax=C.pvBase;C.almaDano=Math.max(0,+s.alma.dano||0);C.alma=Math.max(0,C.almaMax-C.almaDano);
  const fr=C.almaMax?C.alma/C.almaMax:1;
  C.almaEst=C.alma<=0?'Morto':fr<.25?'Crítico':fr<.5?'Instável':fr<.75?'Danificado':'Estável';
  C.almaPen={Estável:0,Danificado:3,Instável:6,'Crítico':8,Morto:8}[C.almaEst];C.almaCusto={Estável:0,Danificado:2,Instável:3,'Crítico':5,Morto:5}[C.almaEst];
  const pen=ex+C.almaPen;C.pen=pen;
  // condições marcadas na ficha (p. 317-320): só as que mexem em números
  const cs=new Set(s.conds||[]);C.cs=cs;
  C.cAtk=(cs.has('Amedrontado')?3:cs.has('Abalado')?1:0)+(cs.has('Envenenado')?2:0)+(cs.has('Enredado')?2:0)+(cs.has('Caído')?3:0);
  C.cPer=(cs.has('Amedrontado')?3:cs.has('Abalado')?1:0)+(cs.has('Envenenado')?2:0);
  C.cTr=cs.has('Envenenado')?2:0;
  C.cDes=cs.has('Desprevenido')&&ex<2?3:0;
  C.cDef=C.cDes+(cs.has('Enredado')?2:0)+(cs.has('Paralisado')?10:0);
  let mx=C.pvBase-C.almaDano;
  if(ex>=5)mx-=Math.max(50,Math.floor(C.pvBase*.5));else if(ex>=3)mx-=Math.max(20,Math.floor(C.pvBase*.25));
  C.pvMax=Math.max(0,mx);C.pvAtual=C.pvMax-(+s.pv.perdidos||0)+(+s.pv.curados||0)+(+s.pv.temp||0);
  let g=+s.dvGastos||0;C.dv=dv.map(x=>{const r=Math.max(0,x.n-g);g=Math.max(0,g-x.n);return r+'d'+x.d}).join(' + ')||'—';
  // ---- PE ou Estamina (p. 21, 44, 114) ----
  let pe=0;const peSrc=[];
  if(C.restr){pe=4*N;peSrc.push('Restringido: 4 × '+N+' (Pontos de Estamina)')}
  else{s.classes.forEach(c=>{const e=ESP[c.esp],n=+c.nivel||0;if(e&&n&&e.pe){pe+=n*e.pe;peSrc.push(c.esp+': '+e.pe+' × '+n)}});
    const c0=s.classes[0];if(c0&&ESP[c0.esp]&&ESP[c0.esp].mod){const v=C.m[c0.chave]||0;pe+=v;peSrc.push(c0.esp+': + mod. de '+c0.chave+' uma vez ('+sg(v)+')')}
    if(C.cla==='Clã Gojo'){pe+=C.half;peSrc.push('Potencial Lendário +'+C.half)}}
  if(C.restr){const pas=(s.tec.feiticos||[]).filter(f=>f.passiva).reduce((a,f)=>a+2*(+f.nivel||0),0);if(pas){pe-=pas;peSrc.push('técnicas marciais passivas −'+pas)}}
  if(C.restr){const est=TB.est+(has('Vigor Infindável')?Math.floor(N/2):0);if(est){pe+=est;peSrc.push('estamina extra (treino/Vigor) +'+est)}}
  else if(TB.pe){pe+=TB.pe;peSrc.push('treinos +'+TB.pe)}
  PS.fontes.forEach(f=>{if(f.o.pe){pe+=f.o.pe;peSrc.push(f.n+' +'+f.o.pe)}});
  pe+=(+s.outros.pe||0);C.peNome=C.restr?'Pontos de Estamina':'Pontos de Energia (PE)';
  C.peSrc=peSrc.join(' · ');C.peMax=Math.max(0,pe);C.peAtual=C.peMax-(+s.pe.perdidos||0)+(+s.pe.curados||0)+(+s.pe.temp||0);
  // ---- carga (p. 129) ----
  C.carga=8+2*C.m.FOR;const u=UNIF[s.unif]||[0,0];const esc=(DATA.escudos||[]).find(e=>e.n===s.escudo);
  C.esp=s.inv.reduce((a,i)=>a+(+i.peso||0)*(+i.qtd||0),0);C.sobre=C.esp>C.carga;C.cargaMax=C.carga*2;
  C.penDes=u[1]+(esc?esc.pen:0);
  // ---- perícias e TR (p. 278-280) ----
  const prof=(T,M)=>M?C.tbM:(T?C.tb:0);
  const rN=lv('Restringido');C.versa=rN>=2?(ef('Restringido')>=10?2:1):0;
  const sobMed=s.unif==='Sob Medida';
  const perV=(n,at,p)=>C.m[at]+C.half+prof(p.t,p.m)+(+p.o||0)+C.versa-pen-C.cPer-(at==='DES'?C.penDes:0)+(sobMed&&/^(Acrobacia|Furtividade)$/.test(n)?2:0);
  C.per={};
  PER.forEach(([n,a])=>{const p=s.per[n]||{};C.per[n]=perV(n,s.perAtr[n]||a,p)});
  PER.forEach(([n,a])=>{C.per[n]+=(PS.per[n]||0)+(PS.atr[ATRPER(s,n,a)]||0)+(PS.atrPer[ATRPER(s,n,a)]||0)});
  if(TB.acro)C.per['Acrobacia']+=TB.acro;if(TB.feit){C.per['Feitiçaria*']+=TB.feit;C.per['Ocultismo']+=TB.feit}
  s.oficios.forEach((o,i)=>{const p=s.per['Ofício#'+i]||{};C.per['Ofício#'+i]=perV('',s.perAtr['Ofício#'+i]||'INT',p)});
  s.extras.forEach((o,i)=>{const p=s.per['Extra#'+i]||{};C.per['Extra#'+i]=o.atr==='-'?null:perV('',o.atr,p)});
  const esq=rN>=3?1+(ef('Restringido')>=9?1:0)+(ef('Restringido')>=16?1:0):0;C.esq=esq;
  const lutE=ef('Lutador');C.gosto=lv('Lutador')>=5?{atk:2+[8,12,16,20].filter(x=>lutE>=x).length,fort:1+[9,13,17].filter(x=>lutE>=x).length}:null;
  C.tr={};TRS.forEach(([n,a])=>{const p=s.tr[n]||{};C.tr[n]=C.m[a]+C.half+prof(p.t,p.m)+(+p.o||0)-pen-C.cTr-(n==='Reflexos'?C.cDes:0)-(n==='Reflexos'&&ex>=2?3:0)+(n==='Reflexos'?esq:0)+(n==='Fortitude'&&C.gosto?C.gosto.fort:0)+(n==='Reflexos'?TB.refl:0)+(PS.tr[n]||0)+(PS.atr[a]||0)+(n==='Fortitude'?TB.fort+(has('Robustez Aprimorada')?2:0):0)});
  // ---- Defesa (p. 19, 140-141) ----
  const db=[];const add=(v,l)=>{if(v)db.push(l+' '+sg(v));return v||0};
  const ecN=ef('Especialista em Combate');
  let def=10+C.m.DES+C.half+(+s.outros.def||0);
  def+=add(u[0],s.unif);
  if(C.restr&&s.restDef){def+=add(Math.min(C.m[s.restDef],N),'Restrito pelos Céus ('+s.restDef+')')}
  def+=add(esq,'Esquiva Sobre-humana');
  def+=add(TB.def,'Treino de Luta');
  PS.fontes.forEach(f=>{if(f.o.def)def+=add(f.o.def,f.n+(f.cond?' ('+f.cond+')':''))});
  if(has('Estilo Defensivo'))def+=add(2+[4,8,12,16].filter(x=>ecN>=x).length,'Estilo Defensivo');
  def-=ex+(ex>=2?3:0)+(C.sobre?5:0)+C.cDef;
  C.def=def;C.defSrc=db.join(' · ');
  // ---- RD automática ----
  C.rdAuto=[];if(lv('Lutador')>=2)C.rdAuto.push(['Reflexo Evasivo','todo tipo, menos alma',Math.floor(lv('Lutador')/2)]);
  if(esc)C.rdAuto.push([esc.n,'empunhando o escudo',esc.rd]);
  PS.rd.forEach(x=>C.rdAuto.push(x));
  // ---- deslocamento, iniciativa, atenção ----
  const dl=9+TB.desl+PS.desl+(+s.outros.desl||0)+(s.origem==='Restringido'?3:0)+(ef('Restringido')>=10&&rN>=10?3:0);
  C.desl=Math.max(0,Math.ceil(dl/1.5)*1.5-1.5*ex-(C.sobre?4.5:0));if(cs.has('Lento')||cs.has('Enredado'))C.desl=Math.floor(C.desl/3)*1.5;if(cs.has('Imóvel')||cs.has('Paralisado'))C.desl=0;
  C.ini=C.m.DES+TB.ini+PS.ini+(+s.outros.ini||0)-pen;
  C.aten=10+C.per['Percepção']+PS.aten+(+s.outros.aten||0);
  // ---- CDs (p. 280) ----
  const impl=e=>lv(e)>=4?2+(ef(e)>=8?1:0)+(ef(e)>=16?1:0):0;
  const implM=Math.max(impl('Lutador'),impl('Especialista em Combate'));C.implM=implM;
  const cdA=s.cdAtr||((s.classes[0]||{}).chave)||'FOR';C.cdAtr=cdA;
  C.cd=10+C.half+C.tb+C.m[cdA]+PS.cd+(+s.outros.cd||0)+implM+(rN>=4?impl('Restringido'):0)-ex;
  C.honrado=ef('Especialista em Técnica')>=20&&lv('Especialista em Técnica')>=20?5:0;
  C.cdt=10+C.half+C.tb+C.m[C.atrTec]+PS.cdt+(+s.outros.cdt||0)+implM+C.honrado-ex;
  // ---- ataques (p. 279) ----
  const a=s.atk,lib=rN>=20?5:0;
  C.cc=PS.cc+(a.cc.t?C.tb:0)+C.half+(+a.cc.o||0)+C.m[a.cc.atr]+lib-pen-C.cAtk;
  C.dist=(a.dist.t?C.tb:0)+C.half+(+a.dist.o||0)+C.m[a.dist.atr]+lib-pen-C.cAtk;
  C.am=PS.am+C.tb+C.half+(+a.am.o||0)+C.m[C.atrTec]+C.honrado-pen-C.cAtk;
  // ---- progressão (p. 46, 173, 199) ----
  C.ptsAtr=2*Math.floor(N/4)+(s.origem==='Derivado'?Math.floor(N/4):0);
  C.habEsp=Math.max(0,N-s.classes.filter(c=>(+c.nivel||0)>0).length)
    +(s.origem==='Inato'?1+(N>=4?1:0):0)
    +(s.origem==='Sem Técnica'?(N>=6)+(N>=15)+(N>=19?2:0):0);
  C.flex=s.origem==='Sem Técnica'?1+(N>=10?1:0):0; // talento ou aptidão, à escolha
  C.aptExp=C.restr?0:Math.max(0,N-1)+(s.origem==='Derivado'?1:0)+(lv('Suporte')>=5&&ef('Suporte')>=6?1:0)+(lv('Suporte')>=5&&ef('Suporte')>=8?1:0);
  C.aptPts=C.restr?0:Math.floor(N/2)+(N>=10?1:0)+(N>=20?1:0);
  C.aptGasto=APT.reduce((x,[k])=>x+(+s.aptN[k]||0),0);
  const etN=lv('Especialista em Técnica');
  if(C.restr){C.nFeit=2+[3,5,7,9,11,13,15,17,19].filter(x=>N>=x).length;C.fMax=N>=15?4:N>=9?3:N>=5?2:1}
  else if(C.semTec){C.nFeit=0;C.fMax=0}
  else{C.nFeit=2+(etN?N-1:Math.floor(N/2))+(N>=10?1:0)+(N>=20?1:0)+(s.origem==='Inato'?1:0)+(C.cla==='Clã Gojo'?1+[5,10,15,20].filter(x=>N>=x).length:0);
    C.fMax=etN>=4?(N>=15?5:N>=11?4:N>=7?3:2):(N>=17?5:N>=13?4:N>=9?3:N>=5?2:1)}
  C.nVotos=C.tb;
  C.nHab=s.habs.filter(h=>/^Habilidade de |^Talento$/.test(h.c)||h.o==='Tal.'&&h.custom).length;
  C.nApt=s.habs.filter(h=>h.c==='Aptidão Amaldiçoada').length;
  C.xpNiv=nivelXp(s.xp);C.xpProx=C.xpNiv<20?XP_TAB[C.xpNiv]:null;
  C.grau=s.grau||grauNivel(N);
  // avisos de regra
  C.av=[];
  if(C.restr&&s.classes.length>1)C.av.push('Restringidos não fazem multiclasse, e ninguém faz multiclasse para Restringido (p. 47).');
  if(C.restr&&s.origem!=='Restringido')C.av.push('A especialização Restringido é limitada à origem Restringido (p. 114).');
  s.classes.forEach((c,i)=>{if(i>0&&!C.restr){const e=ESP[c.esp];if(!e)return;const req=(e.multi.match(/\b(FOR|DES|INT|SAB|PRE)\b/g)||[]);if(req.length&&!req.some(x=>C.at[x]>=16))C.av.push(`Multiclasse em ${c.esp} pede ${e.multi} (p. 47).`)}});
  if(N>20)C.av.push('O livro vai até o nível 20. Para passar disso, veja o Guia do Narrador (p. 24).');
  if(C.sobre&&C.esp>C.cargaMax)C.av.push('Você carrega mais que o dobro do limite: o livro diz que isso é impossível (p. 129).');
  return C;
}
function nivelXp(xp){xp=+xp||0;let l=1;XP_TAB.forEach((v,i)=>{if(xp>=v)l=i+1});return l}
const milhar=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function xpInfo(){let t=`XP dá nível ${C.xpNiv}`+(C.xpProx!=null?` · faltam ${milhar(C.xpProx-(+S.xp||0))} para o ${C.xpNiv+1}`:' (máximo)');
  if((+S.xp||0)>0&&C.xpNiv!==C.N)t+=` · a ficha está no ${C.N}`;return t}
function xpNivel(){C=calc(S);const alvo=nivelXp(S.xp);let d=alvo-C.N;if(!d)return false;
  if(d>0){S.classes[0].nivel=(+S.classes[0].nivel||0)+d}
  else{for(let k=S.classes.length-1;k>=0&&d<0;k--){const c=S.classes[k],tira=Math.min(-d,Math.max(0,(+c.nivel||0)-(k===0?1:0)));c.nivel=(+c.nivel||0)-tira;d+=tira}}
  return true}
function custoF(f){const n=+f.nivel||0;if(C.restr){const b=CUSTO_TM[Math.min(4,Math.max(1,n))]||0;return Math.max(1,b-(+f.red||0)+C.almaCusto)}
  if(!n)return 0;let c=(CUSTO_F[n]??20)-(+f.red||0)-(f.marca?1:0)+C.almaCusto;return Math.max(1,c)}
/* ---- Treinamentos (interlúdio, p. 338-346) ---- */
const TREINOS=[
 {n:'Agilidade',p:339,req:['','','DES 14','DES 16'],e:['Deslocamento +1,5 m.','+2 em Acrobacia.','+2 em Iniciativa.','+2 em Reflexos.'],c:'Crítico em TR de Reflexos com margem −2. Deslocamento +4,5 m.'},
 {n:'Barreiras',p:339,req:['Técnicas de Barreira','','Barreiras 2','Barreiras 3'],e:['Paredes da Técnica de Barreira +10 PV.','Nível de Aptidão em Barreiras +1.','Paredes +10 PV.','Máximo de paredes +2.'],c:'Paredes recebem RD igual ao seu nível em Barreiras.'},
 {n:'Compreensão',p:340,req:['','','Aura 2','Aura 3'],e:['PE máximo +2.','+1 em Feitiçaria e Ocultismo.','PE máximo +3.','+2 em Feitiçaria e Ocultismo.'],c:'+1 em um nível de aptidão à sua escolha.'},
 {n:'Controle de Energia',p:340,req:['','','Controle e Leitura 2','Controle e Leitura 3'],e:['PE máximo +2.','4 PE temporários no início de cada combate.','PE máximo +3.','Nível de Aptidão em Controle e Leitura +1.'],c:'Em combate, no começo de toda rodada, PE temporário igual à metade do treino.'},
 {n:'Domínios',p:341,req:['Expansão Incompleta','','Expansão Completa','Domínio 5'],e:['+1 em confrontos e contestações de expansões.','Área da expansão +3 m.','+1 em confrontos e contestações.','Um efeito adicional na expansão.'],c:'Recebe a aptidão Modificação Completa.'},
 {n:'Energia Reversa',p:342,req:['Energia Reversa','','Energia Reversa 4','Energia Reversa 5'],e:['+1 de energia reversa gasta em aptidões de ER.','Nível de Aptidão em Energia Reversa +1.','Regenerar membro/ferida interna custa 2 a menos.','Fluxo Constante também regenera membros.'],c:'Regeneração Aprimorada cura exaustão de técnica após a expansão (1 turno por 2 pontos).'},
 {n:'Luta',p:343,req:['','','FOR ou DES 14','FOR ou DES 16'],e:['Dano desarmado +1 nível.','+2 na Defesa e em Agarrar, Derrubar e Empurrar.','Dano desarmado +1 nível.','Dano desarmado +2 níveis.'],c:'Efeito crítico de pugilato; uma vez por rodada, Acrobacia ou Atletismo com vantagem.'},
 {n:'Potencial Físico',p:346,so:'Restringido',req:['','Nível 4','',''],e:['Estamina máxima +2.','2 pontos de atributo físico.','Estamina máxima +4.','Uma Dádiva do Céu adicional.'],c:'Em combate, no começo de toda rodada, estamina temporária igual à metade do treino.'},
 {n:'Resistência',p:346,req:['','','CON 14','CON 16'],e:['PV máximo +4.','+2 dados de vida por descanso.','+2 em Fortitude.','PV máximo +6.'],c:'Crítico em TR de Fortitude com margem −2; ignora a 1ª falha em teste de morte por cena; PV máximo +10.'}];
const TREINOS_REP=[
 {n:'Manejo de Arma',p:344,e:['Treinado na arma (ou +2 de dano se já for).','+1 no ataque com ela.','Acesso ao efeito crítico dela.','+1 no ataque e +2 no dano.'],c:'A arma recebe um encantamento de ferramenta amaldiçoada adicional.'},
 {n:'Perícia',p:345,e:['Treinado na perícia (ou +1 se já for).','Vantagem 2× por descanso.','Mestre na perícia (ou +2 se já for).','Sucesso garantido 1× por cena (não oposto).'],c:'Rola de novo resultados menores que 5 no d20.'}];
function treinoBonus(s){const k=n=>Math.max(0,Math.min(5,+((s.treino||{})[n])||0));const T={desl:0,acro:0,ini:0,refl:0,fort:0,pe:0,pv:0,def:0,feit:0,est:0};
  const a=k('Agilidade');if(a>=1)T.desl+=1.5;if(a>=2)T.acro+=2;if(a>=3)T.ini+=2;if(a>=4)T.refl+=2;if(a>=5)T.desl+=4.5;
  const c=k('Compreensão');if(c>=1)T.pe+=2;if(c>=2)T.feit+=1;if(c>=3)T.pe+=3;if(c>=4)T.feit+=2;
  const e=k('Controle de Energia');if(e>=1)T.pe+=2;if(e>=3)T.pe+=3;
  if(k('Luta')>=2)T.def+=2;
  const r=k('Resistência');if(r>=1)T.pv+=4;if(r>=3)T.fort+=2;if(r>=4)T.pv+=6;if(r>=5)T.pv+=10;
  const p=k('Potencial Físico');if(p>=1)T.est+=2;if(p>=3)T.est+=4;
  return T}
// linhas que pedem Nível de Aptidão ou técnica ficam fora para o Restringido; Potencial Físico é só dele
const TREINO_ENERGIA=['Barreiras','Compreensão','Controle de Energia','Domínios','Energia Reversa'];
function treinoVisivel(t){const k=+((S.treino||{})[t.n])||0;if(k)return true;if(C.restr)return !TREINO_ENERGIA.includes(t.n);return t.so!=='Restringido'}
function treinoHtml(){const tr=S.treino||{};const lin=(t,k,act,extra)=>`<div class="trow"><div class="tname"><b>${esc(t.n)}</b> <small class="note">p. ${t.p}${t.so?' · só '+t.so:''}</small>${extra||''}</div>
    <div class="tsteps" role="group" aria-label="Etapas de ${esc(t.n)}">${[1,2,3,4,5].map(j=>`<button class="tstep ${k>=j?'on':''}" data-act="${act}" data-k="${j}" title="${esc(j<5?(j+'ª etapa: '+t.e[j-1]+(t.req&&t.req[j-1]?' (pede '+t.req[j-1]+')':'')):'Completo: '+t.c)}" aria-pressed="${k>=j}">${j<5?j+'ª':'✓'}</button>`).join('')}</div>
    <div class="tdesc note">${k?esc([...t.e.slice(0,Math.min(k,4)),...(k>=5?['Completo: '+t.c]:[])].join(' · ')):'Sem etapas.'}</div></div>`;
  return `<section class="p c12"><h2>Treinamentos <small>interlúdio, p. 338-346</small></h2>
    <p class="note">Marque as etapas concluídas. PV, PE, Defesa, Deslocamento, Iniciativa, Acrobacia, Feitiçaria, Ocultismo, Reflexos e Fortitude são somados na ficha; o resto fica como lembrete.</p>
    ${TREINOS.filter(treinoVisivel).map(t=>lin(t,+tr[t.n]||0,'treino" data-n="'+esc(t.n))).join('')}
    ${(S.treinoRep||[]).map((x,i)=>{const t=TREINOS_REP.find(y=>y.n===x.l)||TREINOS_REP[0];return lin(t,+x.k||0,'treinoR" data-i="'+i,` <input data-p="treinoRep.${i}.alvo" value="${esc(x.alvo||'')}" placeholder="${t.n==='Perícia'?'qual perícia':'qual arma'}" aria-label="Alvo" style="max-width:160px"> <button class="del" data-act="rmTreinoR" data-i="${i}" aria-label="Remover treino">×</button>`)}).join('')}
    <div class="row"><button class="sm ghost" data-act="addTreinoR" data-l="Manejo de Arma">+ Manejo de Arma</button><button class="sm ghost" data-act="addTreinoR" data-l="Perícia">+ Treino de Perícia</button></div></section>`}
/* ---- Bônus passivos de habilidades (somados na ficha automaticamente) ---- */
/* cada regra recebe (C,s,h) e devolve um objeto com: pv pe def desl ini aten cd cdt am cc per{} tr{} atr{} rd[[nome,tipos,v]] inv{} txt
   cond: aviso de que só vale em certa situação (aplicado por padrão; dá para desligar na habilidade)
   esc: opções que o jogador escolhe na própria habilidade (h.esc) */
const TRN=['Astúcia','Fortitude','Reflexos','Vontade'];
const chaveDe=(s,e)=>{const c=s.classes.find(c=>c.esp===e);return c?c.chave:'FOR'};
const PASSIVOS={
 'Defesa Marcial':{cond:'desarmado ou com arma marcial',f:C=>({def:1+Math.floor(C.tb/2)})},
 'Músculos Desenvolvidos':{f:C=>({def:Math.max(0,C.m.FOR-C.m.DES),txt:'FOR no lugar de DES na Defesa'})},
 'Aprimoramento Marcial':{f:C=>({cd:Math.floor(C.tb/2)})},
 'Corpo Calejado':{f:C=>({def:Math.floor(C.m.CON/2),pv:C.lv('Lutador')})},
 'Corpo Supremo':{f:C=>({desl:3,def:4,rd:[['Corpo Supremo','cortante, perfurante, impacto e 1 à escolha',Math.floor(C.N/2)],['Corpo Supremo','demais tipos (menos alma)',Math.floor(C.N/4)]]})},
 'Seja Água':{f:()=>({desl:3})},
 'Extensão do Corpo':{cond:'ataques com arma corpo a corpo',f:()=>({cc:2})},
 'Presença Suprimida':{f:()=>({per:{Furtividade:2}})},
 'Guarda Estudada':{esc:TRN.concat(['Integridade']),f:(C,s,h)=>({def:Math.min(Math.floor(C.m.SAB/2),C.N),tr:h.esc?{[h.esc]:2}:{}})},
 'Aprimoramento Especializado':{f:(C,s)=>({cd:Math.floor(C.m[chaveDe(s,'Especialista em Combate')]/2)})},
 'Especialista em Escudo':{cond:'com escudo',f:C=>C.escRd?{tr:{Reflexos:C.escRd,Fortitude:C.escRd}}:{}},
 'Reforço Amaldiçoado':{f:C=>{const v=C.N>=20?4:C.N>=10?3:2;return {cd:v,cdt:v}}},
 'Energia Focalizada':{esc:TRN,f:(C,s,h)=>h.esc?{tr:{[h.esc]:Math.floor(Math.max(C.m.SAB,C.m.INT)/2)}}:{}},
 'Energia Inacabável':{f:C=>({pe:Math.floor(C.lv('Especialista em Técnica')/2)})},
 'Feitiços Refinados':{f:C=>({cdt:Math.floor(C.tb/2)})},
 'Olhar Preciso':{f:C=>({am:2+Math.floor(C.N/4)})},
 'Revestimento Constante':{f:C=>({rd:[['Revestimento Constante','todos, menos alma',C.tb]]})},
 'Sentidos Aguçados':{f:C=>({per:{'Percepção':Math.floor(Math.max(C.m.INT,C.m.SAB)/2)}})},
 'Pronto para Agir':{f:C=>({ini:C.m.PRE})},
 'Pré-análise':{f:()=>({aten:5})},
 'Existência Imperceptível':{f:()=>({per:{Furtividade:2}})},
 'Corpo de Aço':{f:C=>({pv:C.at.CON})},
 'Aprimoramento Celeste':{f:(C,s)=>({cd:Math.floor(C.m[chaveDe(s,'Restringido')]/2)})},
 'Atenção Infalível':{f:()=>({aten:5})},
 'Técnicas de Reação Rápida':{f:()=>({ini:5})},
 'Técnicas de Mobilidade':{f:()=>({desl:3})},
 'Técnicas de Ocultamento':{f:C=>({per:{Furtividade:C.tb}})},
 'Técnicas de Empunhadura Dupla':{cond:'com uma arma em cada mão',f:()=>({def:1})},
 'Físico Aperfeiçoado':{esc:['Deslocamento +4,5 m','Acrobacia +2','Atletismo +2','Empurrar/arremessar +3 m','Pulos +50%'],f:(C,s,h)=>h.esc==='Deslocamento +4,5 m'?{desl:4.5}:h.esc==='Acrobacia +2'?{per:{Acrobacia:2}}:h.esc==='Atletismo +2'?{per:{Atletismo:2}}:{}},
 'Agilidade Exímia':{f:()=>({atr:{DES:2},desl:3})},
 'Físico Robusto':{f:C=>({atr:{CON:2},rd:[['Físico Robusto','todos',Math.floor(C.N/2)]]})},
 'Força Devastadora':{f:()=>({atrPer:{FOR:2}})},
 'Mente Afiada':{f:()=>({atr:{INT:2}})},
 'Percepção Aguçada':{f:C=>({aten:Math.floor(C.N/2),per:{'Percepção':3},atr:{SAB:2}})},
 'Indulgente a Feitiçaria':{f:C=>({rd:[['Indulgente a Feitiçaria','de técnicas e aptidões',Math.floor(C.N/2)]]})},
 'Braços Extras':{f:()=>({per:{'Prestidigitação*':2}})},
 'Carapaça Mutante':{f:C=>({rd:[['Carapaça Mutante','físicos',C.tb]]})},
 'Olhos Sombrios':{f:()=>({per:{'Percepção':2}})},
 'Pernas Extras':{f:()=>({desl:4.5})},
 'Aura Controlada':{f:(C,s)=>({per:{Furtividade:Math.floor((+s.aptN.AU||0)/2)}})},
 'Aura Maciça':{f:(C,s)=>({def:+s.aptN.AU||0})},
 // invocações
 'Invocações Resistentes':{f:C=>({inv:{pv:5*C.tb}})},
 'Invocações Móveis':{f:C=>({inv:{desl:1.5*(1+[6,12,18].filter(x=>C.N>=x).length)}})},
 'Invocações Treinadas':{f:C=>({inv:{per:Math.floor(C.tb/2)}})},
};
/* opções de Controlador que valem só para invocações escolhidas (marcadas na caixa da invocação) */
const MELHORIA={
 'Resistência':N=>({def:2+(N>=8)+(N>=16)+(N>=18?2:0),rd:(N>=4?2:0)+(N>=12?3:0)}),
 'Mobilidade':N=>({desl:1.5*(1+[4,8,12,16,18].filter(x=>N>=x).length)}),
 'Precisão':N=>({atk:2+(N>=4?2:0)+(N>=8?1:0)+(N>=16?2:0)+(N>=18?2:0)}),
 'Agressividade':N=>({dano:(N>=18?'1d12':N>=16?'1d10':N>=8?'1d8':'1d6')+(N>=12?' +6':N>=4?' +3':'')})};
const CONCENTRAR=[['Nível 18',18,{pv:30,def:5,tr:5}],['Nível 12',12,{pv:20,def:3,tr:3}],['Nível 6',6,{pv:10,def:2,tr:2}],['Inicial',1,{pv:5,def:1,tr:0}]];
const ATRPER=(s,n,a)=>(s.perAtr&&s.perAtr[n])||a;
function passivos(s,C){const T={pv:0,pe:0,def:0,desl:0,ini:0,aten:0,cd:0,cdt:0,am:0,cc:0,per:{},tr:{},atr:{},rd:[],atrPer:{},inv:{pv:0,desl:0,per:0},fontes:[]};
  const add=(o,h,r)=>{const src=[];['pv','pe','def','desl','ini','aten','cd','cdt','am','cc'].forEach(k=>{if(o[k]){T[k]+=o[k];src.push(k)}});
    for(const [k,v] of Object.entries(o.atrPer||{}))if(v){T.atrPer[k]=(T.atrPer[k]||0)+v;src.push(k)}
    for(const g of ['per','tr','atr'])for(const [k,v] of Object.entries(o[g]||{}))if(v){T[g][k]=(T[g][k]||0)+v;src.push(k)}
    (o.rd||[]).forEach(x=>{if(x[2])T.rd.push(x)});if(o.inv)for(const [k,v] of Object.entries(o.inv))T.inv[k]+=v;
    T.fontes.push({n:h.n,cond:r.cond||'',o})};
  (s.habs||[]).forEach(h=>{const r=PASSIVOS[h.n];if(!r||h.off)return;try{add(r.f(C,s,h)||{},h,r)}catch(e){}});
  return T}
function passivoResumo(o){const L=[];const lab={pv:'PV',pe:'PE',def:'Defesa',desl:'Deslocamento',ini:'Iniciativa',aten:'Atenção',cd:'CD de especialização',cdt:'CD amaldiçoada',am:'ataque amaldiçoado',cc:'ataque corpo a corpo'};
  for(const [k,l] of Object.entries(lab))if(o[k])L.push(l+' '+(k==='desl'?'+'+String(o[k]).replace('.',',')+' m':sg(o[k])));
  for(const [k,v] of Object.entries(o.per||{}))L.push(k.replace('*','')+' '+sg(v));
  for(const [k,v] of Object.entries(o.tr||{}))L.push('TR '+k+' '+sg(v));
  for(const [k,v] of Object.entries(o.atr||{}))L.push('testes de '+k+' '+sg(v));
  for(const [k,v] of Object.entries(o.atrPer||{}))L.push('perícias de '+k+' '+sg(v));
  (o.rd||[]).forEach(x=>L.push('RD '+x[2]+' ('+x[1]+')'));
  if(o.inv){if(o.inv.pv)L.push('invocações: PV +'+o.inv.pv);if(o.inv.desl)L.push('invocações: Desl. +'+String(o.inv.desl).replace('.',',')+' m');if(o.inv.per)L.push('invocações: +'+o.inv.per+' perícia(s) treinada(s)')}
  if(o.txt)L.push(o.txt);return L.join(' · ')}
