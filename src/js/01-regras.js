/* ================= REGRAS (Livro de Regras v2.5.2) ================= */
const ATR=['FOR','DES','CON','INT','SAB','PRE'],FIS=['FOR','DES','CON'];
const ATRN={FOR:'Força',DES:'Destreza',CON:'Constituição',INT:'Inteligência',SAB:'Sabedoria',PRE:'Presença'};
// PV e PE: p. 20, 21, 44 e o começo de cada especialização. fixo = valor sem rolar.
const ESP={
 'Lutador':{pv1:12,dv:10,fixo:6,pe:4,chave:['FOR','DES'],tr:'Fortitude ou Reflexos',per:'1 Ofício, Atletismo ou Acrobacia e mais 3',eq:'armas simples e marciais, escudo leve',multi:'FOR ou DES 16',pg:49},
 'Especialista em Combate':{pv1:12,dv:10,fixo:6,pe:4,chave:['FOR','DES','SAB'],tr:'Fortitude ou Reflexos',per:'2 Ofícios, Atletismo ou Acrobacia e mais 3',eq:'todas as armas e escudos',multi:'FOR ou DES 16',pg:63},
 'Especialista em Técnica':{pv1:10,dv:8,fixo:5,pe:6,mod:true,chave:['INT','SAB'],tr:'Astúcia ou Vontade',per:'2 Ofícios, Feitiçaria, Ocultismo e mais 2',eq:'armas simples e a distância',multi:'INT ou SAB 16',pg:78},
 'Controlador':{pv1:10,dv:8,fixo:5,pe:5,mod:true,chave:['PRE','SAB'],tr:'Astúcia ou Vontade',per:'1 Ofício, Percepção, Persuasão e mais 2',eq:'armas simples e a distância',multi:'PRE ou SAB 16',pg:90},
 'Suporte':{pv1:10,dv:8,fixo:5,pe:5,mod:true,chave:['PRE','SAB'],tr:'Astúcia ou Vontade',per:'2 Ofícios, Medicina, Prestidigitação e mais 3',eq:'armas simples e escudos',multi:'PRE ou SAB 16',pg:102},
 'Restringido':{pv1:16,dv:12,fixo:7,pe:0,est:4,chave:ATR,tr:'Fortitude e Reflexos',per:'1 Ofício e mais 4 (menos Feitiçaria)',eq:'todas as armas e escudos',multi:'não faz multiclasse',pg:114}};
// p. 284. "c" = perícia complementar (opcional na mesa)
const PER=[['Acrobacia','DES'],['Atletismo','FOR'],['Direção','SAB',1],['Enganação','PRE'],['Feitiçaria*','INT'],['Furtividade','DES'],['História','INT'],['Intimidação','PRE'],['Intuição','SAB'],['Investigação','INT'],['Medicina*','SAB'],['Ocultismo','SAB'],['Percepção','SAB'],['Performance','PRE'],['Persuasão','PRE'],['Prestidigitação*','DES'],['Sobrevivência','SAB',1],['Tecnologia','INT'],['Teologia','INT',1]];
const TRS=[['Astúcia','INT'],['Fortitude','CON'],['Integridade','CON'],['Reflexos','DES'],['Vontade','SAB']];
const GRAUS=['4º Grau','3º Grau','2º Grau','1º Grau','Grau Especial'];
const grauNivel=N=>N<=4?'4º Grau':N<=7?'3º Grau':N<=13?'2º Grau':N<=18?'1º Grau':'1º Grau ou Especial';
const DANOS=['Geral','Físicos','Cortante','Impacto','Perfurante','Queimante','Congelante','Chocante','Sônico','Ácido','Venenoso','Energético','Psíquico','Radiante','Necrótico','Alma'];
const UNIF={'Comum':[0,0],'Revestimento Leve':[2,0],'Revestimento Médio':[4,2],'Revestimento Robusto':[6,4],'Sob Medida':[1,0]};
const APT=[['AU','Aura'],['CL','Controle e Leitura'],['BAR','Barreira'],['DOM','Domínio'],['ER','Energia Reversa']];
const CUSTO_F=[0,2,5,8,12,20];          // custo do feitiço por nível (p. 199)
const CUSTO_TM=[0,2,5,8,12];            // custo da técnica marcial (p. 124)
const XP_TAB=[0,1000,3000,6000,10000,15000,21000,28000,36000,45000,55000,66000,78000,91000,105000,120000,136000,153000,171000,190000];
const SEM_TEC=['Restringido','Sem Técnica'];

