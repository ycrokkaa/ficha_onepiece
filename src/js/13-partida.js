/* ================= PARTIDA ================= */
async function start(){
  const all=loadLocal(),fs=Object.values(all.fichas||{});
  if(window.FM_DATA)DATA=window.FM_DATA;
  else{try{const r=await fetch('data.json');if(!r.ok)throw 0;DATA=await r.json()}catch(e){$('#main').innerHTML='<p class="warn">Não consegui carregar o livro (arquivos data.js e data.json). Confira se eles estão na mesma pasta que o index.html.</p>';status('erro ao carregar');return}}
  S=all.fichas&&all.fichas[all.atual]?migrate(all.fichas[all.atual]):fs[0]?migrate(fs[0]):blank();
  ALL=DATA.hab;render();refreshChars();status(fs.length?'salvo neste navegador':'ficha nova');
  if(supaOn())initSupabase();
  else if(window.claude&&claude.use)initDb();
}
