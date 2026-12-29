let lang=store.get('lang')||'kn',rows=[],problem='',deferred=null,open=null;
const t=k=>T[lang][k];
const nm=(o,p)=>o[p+(lang==='kn'?'_kn':'_en')];
const options=(sel,first,items)=>{const el=$(sel),old=el.value;el.innerHTML=`<option value="">${esc(first)}</option>`+items.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');el.value=items.some(i=>String(i[0])===old)?old:''};
const uniq=a=>[...new Map(a).entries()];
function filters(){
  options('#district',t('all'),uniq(rows.map(r=>[r.district_en,nm(r,'district')])));
  const d=rows.filter(r=>!$('#district').value||r.district_en===$('#district').value);
  options('#taluk',t('allT'),uniq(d.map(r=>[r.taluk,r.taluk])));
  const k=d.filter(r=>!$('#taluk').value||r.taluk===$('#taluk').value);
  options('#market',t('allM'),uniq(k.map(r=>[String(r.market_id),nm(r,'market')])));
}
function matches(){
  const q=$('#q').value.trim().toLowerCase(),price=/^₹?\s*\d+(\.\d+)?$/.test(q)?Number(q.replace(/[₹\s]/g,'')):null;
  return rows.filter(r=>(price!==null?price>=r.min_price&&price<=r.max_price:(r.crop_en+' '+r.crop_kn).toLowerCase().includes(q))
    &&(!$('#district').value||r.district_en===$('#district').value)
    &&(!$('#taluk').value||r.taluk===$('#taluk').value)
    &&(!$('#market').value||String(r.market_id)===$('#market').value))
    .sort((a,b)=>nm(a,'crop').localeCompare(nm(b,'crop'))||b.price_date.localeCompare(a.price_date)||b.modal_price-a.modal_price);
}
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const day=d=>d.split('-').reverse().join('-');
function render(){
  const list=matches(),newest={},best={};
  rows.forEach(r=>{if(!(newest[r.crop_id]>=r.price_date))newest[r.crop_id]=r.price_date});
  list.forEach(r=>{if(r.price_date===newest[r.crop_id])best[r.crop_id]=Math.max(best[r.crop_id]||0,r.modal_price)});
  $('#note').textContent=problem?t(problem):(list.length?'':t('none'));
  $('#list').innerHTML=list.map(r=>`<button class="row" data-c="${+r.crop_id}" data-m="${+r.market_id}">
<span><b>${esc(nm(r,'crop'))}</b><br>${esc(nm(r,'market'))}<br><small>${day(r.price_date)} (${t('updated')} ${new Date(r.updated_at).toLocaleDateString('en-GB')})</small>
${r.price_date<newest[r.crop_id]?`<em>${t('old')}</em>`:r.modal_price===best[r.crop_id]?`<em class="top">${t('top')}</em>`:''}</span>
<span class="price"><small>${t('modal')}</small><strong>${money(r.modal_price)}</strong><small>/${esc(r.unit)}</small><br><small>${t('min')} ${money(r.min_price)}<br>${t('max')} ${money(r.max_price)}</small></span></button>`).join('');
}
function chart(h){
  const all=h.flatMap(r=>[+r.min_price,+r.max_price]),lo=Math.min(...all),span=Math.max(...all)-lo||1;
  const line=(k,c)=>{const p=h.map((r,i)=>[h.length>1?10+i*300/(h.length-1):160,130-(r[k]-lo)*120/span]);return `<polyline fill="none" stroke="${c}" stroke-width="3" points="${p.join(' ')}"/>`+p.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join('')};
  return `<svg viewBox="0 0 320 140" role="img" aria-label="chart">${line('max_price','#c2410c')}${line('modal_price','#14523a')}${line('min_price','#2563eb')}</svg>`;
}
async function trend(){
  if(!open)return;
  const [c,m]=open,box=$('#trend'),r=rows.find(x=>x.crop_id===c&&x.market_id===m);
  if(!r){box.hidden=true;return}
  let h=store.get(`h${c}-${m}`)||[];
  try{h=await api(`/rest/v1/prices?crop_id=eq.${c}&market_id=eq.${m}&order=price_date.desc&limit=7`);store.set(`h${c}-${m}`,h)}catch{}
  if(open?.[0]!==c||open?.[1]!==m)return;
  const d=h.length>1?h[0].modal_price-h[1].modal_price:null;
  h=[...h].reverse();box.hidden=false;
  box.innerHTML=`<button id="close">${t('back')}</button><h2>${esc(nm(r,'crop'))}, ${esc(nm(r,'market'))}</h2><p>${t('trend')}: <b>${d===null?t('first'):d>0?t('up')+' '+money(d):d<0?t('down')+' '+money(-d):t('same')}</b></p>${h.length?chart(h):''}
<p class="key"><span>${t('max')}</span><span>${t('modal')}</span><span>${t('min')}</span></p><table><tr><th></th><th>${t('min')}</th><th>${t('modal')}</th><th>${t('max')}</th></tr>${h.map(x=>`<tr><td>${day(x.price_date).slice(0,5)}</td><td>${money(x.min_price)}</td><td>${money(x.modal_price)}</td><td>${money(x.max_price)}</td></tr>`).join('')}</table>`;
}
function language(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  $('#q').placeholder=t('search');$('#q').setAttribute('aria-label',t('search'));
  $('#lang').textContent=lang==='kn'?'English':'ಕನ್ನಡ';
  filters();render();trend();
}
async function load(){
  try{rows=[];for(let o=0;;o+=1000){const p=await api(`/rest/v1/latest_prices?order=crop_id,market_id&limit=1000&offset=${o}`);rows.push(...p);if(p.length<1000)break}store.set('rows',rows);problem=''}
  catch{rows=store.get('rows')||[];problem=rows.length?'offline':'fail'}
  filters();render();trend();
}
$('#lang').onclick=()=>{lang=lang==='kn'?'en':'kn';store.set('lang',lang);language()};
$('#q').oninput=render;
['#district','#taluk','#market'].forEach(s=>$(s).onchange=()=>{filters();render()});
$('#list').onclick=e=>{const b=e.target.closest('.row');if(b){open=[+b.dataset.c,+b.dataset.m];trend().then(()=>$('#trend').scrollIntoView())}};
$('#trend').onclick=e=>{if(e.target.id==='close'){open=null;$('#trend').hidden=true}};
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').hidden=false});
addEventListener('appinstalled',()=>$('#install').hidden=true);
if(!standalone)$('#install').hidden=false;
$('#install').onclick=async()=>{if(!deferred)return alert(t('ios'));deferred.prompt();await deferred.userChoice;deferred=null};
addEventListener('online',load);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
language();load();
