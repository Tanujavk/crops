let token=null,data={crops:[],markets:[],prices:[]};
const say=m=>{$('#note').textContent=m;scrollTo(0,0)};
const call=(p,o)=>api('/rest/v1/'+p,o,token);
const opts=(a,first)=>`<option value="">${first}</option>`+a.map(x=>`<option value="${+x.id}">${esc(x.name_en)}</option>`).join('');
function logout(){token=null;$('#panel').hidden=true;$('#login').hidden=false}
function fail(e){if(e.status===401){logout();say('Session expired. Log in again.')}else say('Not saved: '+e.message)}
async function refresh(){
  const [crops,markets,prices]=await Promise.all([call('crops?order=name_en'),call('markets?order=name_en'),call('prices?order=price_date.desc,id.desc&limit=50')]);
  data={crops,markets,prices};
  $('#price').crop_id.innerHTML=opts(crops.filter(c=>c.active),'Choose crop');
  $('#price').market_id.innerHTML=opts(markets.filter(m=>m.active),'Choose market');
  $('#crops').elements.id.innerHTML=opts(crops,'New crop');$('#markets').elements.id.innerHTML=opts(markets,'New market');
  $('#counts').textContent=`${crops.length} crops, ${markets.length} markets`;
  const name=(a,id)=>esc(a.find(x=>x.id===id)?.name_en);
  $('#recent').innerHTML=prices.map(p=>`<p>${esc(p.price_date)} ${name(crops,p.crop_id)}, ${name(markets,p.market_id)}: ₹${+p.min_price} / ₹${+p.modal_price} / ₹${+p.max_price} <button data-edit="${+p.id}">Edit</button> <button data-del="${+p.id}">Delete</button></p>`).join('');
}
$('#login').onsubmit=async e=>{e.preventDefault();const f=e.target;try{
  const s=await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:f.email.value,password:f.password.value})});
  token=s.access_token;
  if(!await call('rpc/is_admin',{method:'POST',body:'{}'})){token=null;return say('This account is not an admin.')}
  await refresh();f.reset();f.hidden=true;$('#panel').hidden=false;say('')
}catch(x){token=null;say('Login failed: '+x.message)}};
$('#logout').onclick=async()=>{try{await api('/auth/v1/logout',{method:'POST'},token)}catch{}logout();say('Logged out.')};
for(const table of ['crops','markets','prices']){
  const form=$(table==='prices'?'#price':'#'+table);
  form.onsubmit=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(form));
    for(const k in v)v[k]=v[k].trim();
    const id=v.id;delete v.id;
    if(table==='prices'){if(!(+v.min_price<=+v.modal_price&&+v.modal_price<=+v.max_price))return say('Check prices: minimum ≤ modal ≤ maximum.')}
    else v.active=v.active==='true';
    const b=form.querySelector('button');b.disabled=true;
    try{
      await call(table==='prices'?'prices?on_conflict=crop_id,market_id,price_date':table+(id?'?id=eq.'+id:''),{method:id?'PATCH':'POST',headers:table==='prices'?{Prefer:'resolution=merge-duplicates'}:{},body:JSON.stringify(v)});
      form.reset();await refresh();say('Saved.')
    }catch(x){fail(x)}finally{b.disabled=false}
  };
  if(table!=='prices')form.elements.id.onchange=e=>{const id=e.target.value,x=data[table].find(r=>r.id==id);if(!x)return form.reset();for(const el of form.elements)if(el.name&&el.name!=='id')el.value=String(x[el.name]??'')};
}
$('#recent').onclick=async e=>{const {edit,del}=e.target.dataset,f=$('#price');
  if(edit){const p=data.prices.find(x=>x.id==edit);for(const el of f.elements)if(el.name)el.value=p[el.name];f.scrollIntoView()}
  if(del&&confirm('Delete this price record?'))try{await call('prices?id=eq.'+del,{method:'DELETE'});await refresh();say('Deleted.')}catch(x){fail(x)}
};
