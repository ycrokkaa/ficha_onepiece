/* ================= UTIL ================= */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=q=>document.querySelector(q);
const getP=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function setP(o,p,v){const k=p.split('.');let x=o;for(let i=0;i<k.length-1;i++){if(x[k[i]]==null)x[k[i]]={};x=x[k[i]]}x[k[k.length-1]]=v}
const inp=(p,type='text',extra='')=>{const v=getP(S,p);
  if(type==='checkbox')return `<input type="checkbox" data-p="${esc(p)}" ${v?'checked':''} ${extra}>`;
  return `<input type="${type}" data-p="${esc(p)}" value="${esc(v??'')}" ${type==='number'?'inputmode="numeric"':''} ${extra}>`};
const sel=(p,opts,extra='')=>{const v=getP(S,p);return `<select data-p="${esc(p)}" ${extra}>${opts.map(o=>{const [val,lab]=Array.isArray(o)?o:[o,o];return `<option value="${esc(val)}" ${String(v??'')===String(val)?'selected':''}>${esc(lab)}</option>`}).join('')}</select>`};
const ta=(p,ph='')=>`<textarea data-p="${esc(p)}" placeholder="${esc(ph)}">${esc(getP(S,p)||'')}</textarea>`;
const cv=(k,v)=>`<span data-c="${esc(k)}">${esc(v)}</span>`;
const findHab=n=>ALL.find(h=>h.n===n);

