const SB_URL='https://zklkuhuaihbledgtylhy.supabase.co';
const SB_KEY='sb_publishable_uHvKLAkkRsmb2PIWQYGpcA_s2GXc6p6';
const T={en:{title:'Mandi Price',search:'Crop name or price (₹)',all:'All districts',allT:'All taluks',allM:'All markets',min:'Min',max:'Max',modal:'Modal',top:'Highest today',old:'Older date',none:'No price found. Try another crop, price or market.',offline:'Offline. Showing prices saved earlier.',fail:'Could not load prices. Check your internet. Admin: run schema.sql in Supabase.',trend:'Last 7 recorded days',up:'Up',down:'Down',same:'No change',first:'No earlier record',back:'Close',install:'Install app',ios:'To install: open the browser menu or Share button, then choose "Add to Home Screen".',manual:'Prices are entered manually by the administrator. Confirm at the market before selling.',updated:'Updated',admin:'Admin',near:'Choose your district and taluk to see nearby markets'},
kn:{title:'ಮಂಡಿ ಬೆಲೆ',search:'ಬೆಳೆ ಹೆಸರು ಅಥವಾ ಬೆಲೆ (₹)',all:'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು',allT:'ಎಲ್ಲಾ ತಾಲ್ಲೂಕುಗಳು',allM:'ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆಗಳು',min:'ಕನಿಷ್ಠ',max:'ಗರಿಷ್ಠ',modal:'ಮಾದರಿ ಬೆಲೆ',top:'ಇಂದಿನ ಗರಿಷ್ಠ',old:'ಹಳೆಯ ದಿನಾಂಕ',none:'ಬೆಲೆ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಬೆಳೆ, ಬೆಲೆ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಪ್ರಯತ್ನಿಸಿ.',offline:'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ಹಿಂದೆ ಉಳಿಸಿದ ಬೆಲೆಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ.',fail:'ಬೆಲೆಗಳನ್ನು ತರಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.',trend:'ದಾಖಲಾದ ಕೊನೆಯ 7 ದಿನಗಳು',up:'ಏರಿಕೆ',down:'ಇಳಿಕೆ',same:'ಬದಲಾವಣೆ ಇಲ್ಲ',first:'ಹಿಂದಿನ ದಾಖಲೆ ಇಲ್ಲ',back:'ಮುಚ್ಚಿ',install:'ಆ್ಯಪ್ ಸ್ಥಾಪಿಸಿ',ios:'ಸ್ಥಾಪಿಸಲು: ಬ್ರೌಸರ್ ಮೆನು ಅಥವಾ Share ಒತ್ತಿ, "Add to Home Screen" ಆಯ್ಕೆಮಾಡಿ.',manual:'ಬೆಲೆಗಳನ್ನು ನಿರ್ವಾಹಕರು ಕೈಯಿಂದ ನಮೂದಿಸುತ್ತಾರೆ. ಮಾರುವ ಮೊದಲು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',updated:'ನವೀಕರಣ',admin:'ನಿರ್ವಾಹಕ',near:'ಹತ್ತಿರದ ಮಾರುಕಟ್ಟೆಗಳಿಗೆ ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲ್ಲೂಕು ಆಯ್ಕೆಮಾಡಿ'}};
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
async function api(path,opt={},token){
  const h={apikey:SB_KEY,'Content-Type':'application/json',...opt.headers};
  if(token)h.Authorization='Bearer '+token;
  const r=await fetch(SB_URL+path,{...opt,headers:h});
  const text=await r.text();
  if(!r.ok){let m=text;try{const j=JSON.parse(text);m=j.message||j.msg||j.error_description||text}catch{}const e=new Error(m);e.status=r.status;throw e}
  return text?JSON.parse(text):null;
}
