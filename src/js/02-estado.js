/* ================= ESTADO ================= */
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
function blank(){return{id:uid(),v:1,updated:Date.now(),nome:'Novo feiticeiro',jogador:'',campanha:'',grau:'',xp:0,imagem:'',
  origem:'Inato',cla:'',classes:[{esp:'Lutador',nivel:1,chave:'FOR'}],atrTec:'',
  atributos:Object.fromEntries(ATR.map(a=>[a,{base:10,bonus:0,penal:0}])),
  pv:{perdidos:0,curados:0,temp:0},pe:{perdidos:0,curados:0,temp:0},alma:{dano:0},alt:{nome:'Valor extra',atual:0,max:0},exaustao:0,conds:[],morte:{s:0,f:0},dvGastos:0,
  aptN:{AU:0,CL:0,BAR:0,DOM:0,ER:0},unif:'Comum',escudo:'',restDef:'',
  per:{},perAtr:{},oficios:['','',''],extras:[{nome:'',atr:'-'},{nome:'',atr:'-'}],tr:{},
  atk:{cc:{atr:'FOR',t:true,o:0},dist:{atr:'DES',t:true,o:0},am:{o:0}},cdAtr:'',
  outros:{def:0,desl:0,aten:0,ini:0,cd:0,cdt:0,pv:0,pe:0},vidaNvl:0,treino:{},treinoRep:[],
  rd:[{tipo:'Geral',cond:'-',v:0}],habs:[],armas:[],inv:[],ferr:[],
  tec:{nome:'',desc:'',func:'',benef:'',feiticos:[],dom:{nome:'',tipo:'',desc:'',efeitos:[],acerto:''},votos:[],invoc:[]},
  reg:{aparencia:'',idade:'',genero:'',altura:'',tendencia:'',tracos:'',ideais:'',ligacoes:'',complicacoes:'',dominio:'',historia:'',notas:''}}}
let DATA=null,S=null,ALL=[];
const LKEY='fm-fichas-v1';

