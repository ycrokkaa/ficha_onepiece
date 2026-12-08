/* ================= SALVAR ================= */
let saveT=null;
function loadLocal(){try{return JSON.parse(localStorage.getItem(LKEY)||'{}')}catch(e){return{}}}
function saveLocal(all){try{localStorage.setItem(LKEY,JSON.stringify(all));return true}catch(e){return false}}
const status=t=>$('#status').textContent=t;
let toastT=0;const toast=t=>{const e=$('#toast');if(!e)return status(t);e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3500)};
function queueSave(){S.updated=Date.now();status('salvando…');clearTimeout(saveT);saveT=setTimeout(saveNow,700)}
const docOf=f=>({json:JSON.stringify(f),nome:f.nome||'',updated:f.updated||Date.now(),apagada:false});
/* Banco remoto: Supabase (site próprio) ou banco do Claude (artifact). RB = {nome,save,del,list} */
let RB=null,SB=null;
function claudeBackend(c,id){const col=()=>c.collection('data/users/'+id+'/fichas');return{nome:'sua conta',
  save:f=>col().doc(f.id).set(docOf(f)),
  del:f=>col().doc(f.id).set({...docOf(f),updated:Date.now(),apagada:true}),
  list:async()=>{const snap=await col().get();const docs=snap.docs||snap||[];return docs.map(d=>{const x=d.data?d.data():d;if(!x||!x.json)return null;try{return{f:JSON.parse(x.json),apagada:!!x.apagada,updated:+x.updated||0}}catch(e){return null}}).filter(Boolean)}}}
function supaBackend(sb,uid){const T=()=>sb.from('fichas');const ok=({error})=>{if(error)throw error};return{nome:'sua conta Google',
  save:async f=>{const row={user_id:uid,id:f.id,nome:f.nome||'',dados:f,updated:f.updated||Date.now(),apagada:false,campanha_id:/^[0-9a-f-]{36}$/i.test(f.campId||'')?f.campId:null};
    let r=await T().upsert(row);if(r.error&&r.error.code==='23503'){row.campanha_id=null;r=await T().upsert(row);status('a campanha desta ficha não existe mais')}ok(r)},
  del:async f=>ok(await T().upsert({user_id:uid,id:f.id,nome:f.nome||'',dados:{id:f.id},updated:Date.now(),apagada:true})),
  list:async()=>{const {data,error}=await T().select('id,dados,updated,apagada');if(error)throw error;
    return (data||[]).map(r=>({f:{...(r.dados||{}),id:r.id},apagada:!!r.apagada,updated:+r.updated||0}))}}}
async function saveNow(){
  clearTimeout(saveT);
  const all=loadLocal();all.fichas=all.fichas||{};all.fichas[S.id]=S;all.atual=S.id;const okL=saveLocal(all);
  let okD=false;if(RB){try{await RB.save(S);okD=true}catch(e){console.warn(e)}}
  status(okD?'salvo na '+RB.nome+' ✓':RB?'sem conexão: salvo neste navegador':okL?'salvo neste navegador ✓':'não foi possível salvar');refreshChars();
}
const fichas=()=>Object.values(loadLocal().fichas||{});
async function syncRemote(){
  try{
    const rows=await RB.list();
    const all=loadLocal();all.fichas=all.fichas||{};let changed=false;const seen=new Set();
    for(const x of rows){const f=x.f;if(!f||!f.id)continue;seen.add(f.id);
      const loc=all.fichas[f.id];
      if(x.apagada){if(loc&&(loc.updated||0)<=x.updated){delete all.fichas[f.id];changed=true}continue}
      if(!loc||(f.updated||0)>(loc.updated||0)){all.fichas[f.id]=f;changed=true}
      else if((loc.updated||0)>(f.updated||0))RB.save(loc).catch(()=>{})}
    for(const f of Object.values(all.fichas))if(!seen.has(f.id))RB.save(f).catch(()=>{});
    if(changed){saveLocal(all);const cur=all.fichas[S.id]||Object.values(all.fichas)[0];if(cur){S=migrate(cur);render()}}
    status('sincronizado com a '+RB.nome+' ✓');refreshChars();
  }catch(e){console.warn(e);const m=String((e&&(e.message||e.code))||'');status(/does not exist|could not find|PGRST205|42P01|schema cache/i.test(m)?'o banco ainda não tem a tabela de fichas (rode o supabase.sql): salvo neste navegador':'sem conexão com o banco ('+m.slice(0,80)+'): salvo neste navegador')}
}
async function initDb(){
  try{const c=await claude.use('db'),u=await claude.use('user');if(!c||!u)return;
    const id=await u.id();if(!id)return;RB=claudeBackend(c,id);await syncRemote()}catch(e){status('salvo neste navegador')}
}
/* ---------- Supabase + login com Google ---------- */
const CFG=window.FM_CONFIG||{};
const supaOn=()=>!!(CFG.supabaseUrl&&CFG.supabaseKey);
async function initSupabase(){
  const load=src=>new Promise((ok,no)=>{const el=document.createElement('script');el.src=src;el.onload=ok;el.onerror=no;document.head.appendChild(el)});
  try{await load('supabase.js')}catch(e){try{await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js')}catch(e2){}}
  if(!window.supabase||!window.supabase.createClient){status('não consegui carregar o login: salvo neste navegador');return}
  SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true}});
  const {data}=await SB.auth.getSession();
  if(location.search.includes('code='))history.replaceState(null,'',location.pathname+location.hash);
  await onSession(data.session);
  SB.auth.onAuthStateChange((ev,ses)=>{if(ev==='SIGNED_IN'&&!RB)onSession(ses);if(ev==='SIGNED_OUT')onSession(null)});
}
async function onSession(ses){
  if(ses&&ses.user){
    const u=ses.user,md=u.user_metadata||{};
    RB=supaBackend(SB,u.id);
    const all=loadLocal();
    if(all.dono&&all.dono!==u.id){localStorage.removeItem(LKEY);S=blank();render()} // outra pessoa usou este navegador
    const a2=loadLocal();a2.dono=u.id;saveLocal(a2);
    acct(`${md.avatar_url?`<img src="${esc(md.avatar_url)}" alt="" referrerpolicy="no-referrer">`:''}<span>${esc((md.full_name||md.name||u.email||'').split(' ')[0])}</span><button class="sm" id="bOut">Sair</button>`);
    $('#dlgLogin').open&&$('#dlgLogin').close();
    await syncRemote();
    await handleInvite();
    if(route()==='campanhas')enterCamp();
  }else{
    RB=null;
    acct(`<button class="sm pri" id="bIn">Entrar com Google</button>`);
    if(!localStorage.getItem('fm-semconta')||localStorage.getItem('fm-convite'))$('#dlgLogin').showModal();
    CAMPS=null;campTimer(false);
    status('sem conta: salvo só neste navegador');
  }
}
function acct(h){const el=$('#acct');el.innerHTML=h;el.classList.remove('hidden')}
async function loginGoogle(){
  const {error}=await SB.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
  if(error)status('o login falhou: '+error.message)}
async function logout(){
  await saveNow();await SB.auth.signOut();
  localStorage.removeItem(LKEY);S=blank();render();refreshChars();status('você saiu da conta');
}
function migrate(f){const b=blank();const o=Object.assign(b,f);for(const k of ['atributos','pv','pe','alma','alt','morte','atk','outros','reg','perAtr','aptN','tec'])o[k]=Object.assign(b[k]||{},f[k]||{});o.tec.dom=Object.assign(blank().tec.dom,o.tec.dom||{});['feiticos','votos','invoc'].forEach(k=>{if(!Array.isArray(o.tec[k]))o.tec[k]=[]});return o}
function refreshChars(){const fs=fichas();if(!fs.find(f=>f.id===S.id))fs.push(S);fs.sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
  $('#charSel').innerHTML=fs.map(f=>`<option value="${esc(f.id)}" ${f.id===S.id?'selected':''}>${esc(f.nome||'Sem nome')}</option>`).join('')}

