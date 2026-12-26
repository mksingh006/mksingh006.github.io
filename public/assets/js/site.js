/* AD Capital site script (shared by every page). Based on the original single-page script;
   each feature runs only if its elements are on the current page. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const short=n=>n>=1e7?'₹'+(n/1e7).toFixed(2)+' Cr':n>=1e5?'₹'+(n/1e5).toFixed(2)+' L':inr(n);
const PAGE=document.body.dataset.page||'';

/* old single-page links (adcapital.in/#contact etc.) now point to their own pages */
if(PAGE==='home'){const old={'#about':'/about-mk-singh/','#team':'/about-mk-singh/','#services':'/services/','#nfo':'/nfo/','#calculators':'/sip-calculator/','#contact':'/contact/'}[location.hash];if(old)location.replace(old)}

/* nav */
const mb=$('#menuBtn'),lk=$('#links');
if(mb&&lk){mb.addEventListener('click',()=>{const o=lk.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
lk.addEventListener('click',e=>{if(e.target.tagName==='A'){lk.classList.remove('open');mb.setAttribute('aria-expanded',false)}})}

/* hero staircase */
if($('#steps')){const g=$('#steps');let h='';const n=9;for(let i=0;i<n;i++){const x=20+i*64,ht=60+i*i*4.2+i*14,y=470-ht;
h+=`<g class="rise" style="animation-delay:${i*70}ms"><rect x="${x}" y="${y}" width="58" height="${ht}" rx="6" fill="url(#st)"/><rect x="${x}" y="${y}" width="58" height="8" rx="4" fill="#c99bff"/><rect x="${x+46}" y="${y+8}" width="12" height="${ht-8}" fill="#000" opacity=".18"/></g>`}
g.innerHTML=h}

/* NFO posters: loaded from /posters.json (or set a full URL, e.g. a GitHub/jsDelivr link).
   Only open offers are shown; closed ones drop off after their "closes" date. */
if($('#posters')){
const POSTER_SOURCE='/posters.json';
const ART={mf:'<svg class="art" viewBox="0 0 200 200"><g fill="#fff"><rect x="10" y="120" width="34" height="70" rx="4"/><rect x="58" y="90" width="34" height="100" rx="4"/><rect x="106" y="55" width="34" height="135" rx="4"/><rect x="154" y="15" width="34" height="175" rx="4"/></g></svg>',
 sif:'<svg class="art" viewBox="0 0 200 200" fill="none" stroke="#F2A93B" stroke-width="10" stroke-linecap="round"><path d="M10 150 60 100l40 30 90-100"/><path d="M10 60l50 30 40-20 90 90" stroke="#fff"/></svg>'};
const safeUrl=u=>/^(https:\/\/|\/?[\w\-][\w\-./]*$)/i.test(u||'')?(/^https:|^\//.test(u)?u:'/'+u):'';
function posterHtml(p){const t=p.type==='sif'?'sif':'mf',lab=p.title+(t==='sif'?' (SIF NFO)':' (MF NFO)');
 const cta=`<button class="btn gold" data-interest="${esc(lab)}">${esc(p.cta||'I\'m interested')}</button><div class="fine">${esc(p.fine||'')}</div>`;
 const img=safeUrl(p.image);
 if(img)return `<article class="poster ${t} img"><img src="${esc(img)}" alt="${esc(p.title)} — NFO poster" loading="lazy"><div class="foot">${cta}</div></article>`;
 return `<article class="poster ${t}">${ART[t]}<span class="ribbon">${esc(p.ribbon||'NFO')}</span><h3>${esc(p.title)}</h3><div class="sub">${esc(p.sub||'')}</div><dl>${(p.facts||[]).slice(0,4).map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>${cta}</article>`}
function showPosters(list){const today=new Date().toLocaleDateString('en-CA');
 const open=list.filter(p=>p&&p.title&&(!p.closes||p.closes>=today));
 $('#posters').innerHTML=open.length?open.map(posterHtml).join(''):'<p class="lede">No new fund offers are open right now. <a href="/contact/?topic=Upcoming%20NFOs">Ask us</a> about upcoming NFOs.</p>';
 $('#posterNote').hidden=!open.length}
showPosters([]);
if(POSTER_SOURCE)fetch(POSTER_SOURCE,{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>showPosters(Array.isArray(d)?d:d.posters||[])).catch(()=>{});
}

/* legal links open the matching panel */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#legal-"]');if(!a)return;const d=document.querySelector(a.getAttribute('href'));if(d&&d.tagName==='DETAILS')d.open=true});

/* contact: topic buttons fill the form here, or open the contact page with the topic */
const cform=$('#cform');
function setTopic(t){const s=$('#topic');if(!s)return;if(![...s.options].some(o=>o.text===t))s.add(new Option(t));s.value=t}
document.addEventListener('click',e=>{const t=e.target.closest('[data-interest]');if(!t)return;e.preventDefault();
 if(cform){setTopic(t.dataset.interest);closeQuiz&&closeQuiz();$('#contact').scrollIntoView();setTimeout(()=>$('#cform [name=name]').focus(),400)}
 else location.href='/contact/?topic='+encodeURIComponent(t.dataset.interest)});
if(cform){const t=new URLSearchParams(location.search).get('topic');if(t)setTopic(t.slice(0,80))}
const LEAD_WHATSAPP='919266662692';
const LEAD_EMAIL_ENDPOINT='https://formsubmit.co/ajax/mksingh@adcapital.in';
const validMobile=m=>/^[6-9]\d{9}$/.test(m),validEmail=m=>!m||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
if(cform)cform.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
 let err=!d.name.trim()?'Please enter your name.':!validMobile(d.mobile)?'Please enter a valid 10-digit Indian mobile number.':!validEmail(d.email)?'Please check your email address.':!f.consent.checked?'Please tick the consent box so we can contact you.':'';
 $('#cErr').textContent=err;if(err)return;
 const L=sendLead('New website enquiry (contact form)',[['Name',d.name],['Mobile',d.mobile],['Email',d.email],['City',d.city],['Interested in',d.topic],['Message',d.msg]]);
 const ok=document.createElement('div');ok.className='ok';ok.innerHTML=`Thank you, ${esc(d.name.split(' ')[0])}. M K Singh will call you on ${esc(d.mobile)} within one working day.`;f.replaceWith(ok);leadStatus(ok,L)});

/* lead routing: every enquiry goes to AD Capital by email (form service) and WhatsApp */
function sendLead(title,rows){
 rows=rows.filter(r=>r[1]&&String(r[1]).trim());rows.push(['Submitted',new Date().toLocaleString('en-IN')],['Page',location.pathname]);
 const wa='https://wa.me/'+LEAD_WHATSAPP+'?text='+encodeURIComponent(title+'\n'+rows.map(r=>r[0]+': '+r[1]).join('\n'));
 window.open(wa,'_blank','noopener');
 const mail=LEAD_EMAIL_ENDPOINT?fetch(LEAD_EMAIL_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({_subject:title,_template:'table',...Object.fromEntries(rows)})})
  .then(r=>r.ok?r.json():{success:false}).then(j=>String(j.success)==='true').catch(()=>false):Promise.resolve(false);
 return{wa,mail}}
function leadStatus(el,L){
 const s=document.createElement('div');
 s.style.cssText='font-weight:500;font-size:14px;margin-top:10px';
 s.setAttribute('role','status');
 s.setAttribute('aria-live','polite');
 s.innerHTML=`<span data-st>Email status: sending your details…</span><br>For an earlier response, send your details on WhatsApp to <a href="${esc(L.wa)}" target="_blank" rel="noopener">+91 92666 62692</a>. WhatsApp has opened with your details; please tap <b>Send</b>.`;
 el.append(s);
 L.mail.then(ok=>{
  s.querySelector('[data-st]').textContent=ok
   ?'Your details have been submitted and one of our representatives will contact you soon. If your details do not reach us because of a technical error, you can call or WhatsApp us directly on +91 92666 62692, or write to us at mksingh@adcapital.in.'
   :'Email status: could not be sent. Please send your details on WhatsApp to +91 92666 62692 for an earlier response.'
 })
}

/* details from the health-check pop-up fill the contact form (also on a later page view) */
function prefillContact(d,topic){if(cform)['name','mobile','email','city'].forEach(k=>{if(d[k]&&cform[k]&&!cform[k].value.trim())cform[k].value=d[k]});if(topic)setTopic(topic);
 try{sessionStorage.setItem('adlead',JSON.stringify({name:d.name,mobile:d.mobile,email:d.email,city:d.city}))}catch(e){}}
try{const s=JSON.parse(sessionStorage.getItem('adlead')||'null');if(s)prefillContact(s)}catch(e){}

/* calculators: the page lists its tabs in <div id="tabs" data-calcs="sip step ..."> */
let pickCalc=null;
if($('#tabs')){
const C={
 sip:{t:'SIP',f:[['amt','Monthly SIP (₹)',500,200000,500,10000],['r','Expected return (% p.a.)',1,20,.5,12],['y','Time period (years)',1,40,1,15]],
  run:v=>{const i=v.r/1200;let bal=0,inv=0,s=[];for(let m=1;m<=v.y*12;m++){bal=(bal+v.amt)*(1+i);inv+=v.amt;if(m%12==0)s.push([inv,bal])}return{l:'Estimated value after '+v.y+' years',big:bal,kv:[['Invested',inv],['Est. returns',bal-inv],['Wealth gain',(bal/inv).toFixed(2)+'×']],s}}},
 step:{t:'Step-up SIP',f:[['amt','Starting monthly SIP (₹)',500,200000,500,10000],['st','Annual step-up (%)',0,25,1,10],['r','Expected return (% p.a.)',1,20,.5,12],['y','Time period (years)',1,40,1,15]],
  run:v=>{const i=v.r/1200;let bal=0,inv=0,a=v.amt,s=[];for(let m=1;m<=v.y*12;m++){bal=(bal+a)*(1+i);inv+=a;if(m%12==0){s.push([inv,bal]);a*=1+v.st/100}}return{l:'Estimated value with '+v.st+'% yearly step-up',big:bal,kv:[['Invested',inv],['Est. returns',bal-inv],['Final SIP',a/(1+v.st/100)]],s}}},
 lump:{t:'Lump sum',f:[['amt','One-time investment (₹)',5000,50000000,5000,500000],['r','Expected return (% p.a.)',1,20,.5,12],['y','Time period (years)',1,40,1,10]],
  run:v=>{const s=[];for(let y=1;y<=v.y;y++)s.push([v.amt,v.amt*(1+v.r/100)**y]);const b=s.at(-1)[1];return{l:'Estimated value after '+v.y+' years',big:b,kv:[['Invested',v.amt],['Est. returns',b-v.amt],['CAGR',v.r+'%']],s}}},
 goal:{t:'Goal planner',f:[['cost','Goal cost today (₹)',100000,50000000,50000,2500000],['y','Years to goal',1,30,1,12],['inf','Inflation (% p.a.)',3,12,.5,7],['r','Expected return (% p.a.)',1,20,.5,12],['have','Already saved (₹)',0,20000000,10000,0]],
  run:v=>{const fv=v.cost*(1+v.inf/100)**v.y,i=v.r/1200,n=v.y*12,gap=Math.max(0,fv-v.have*(1+v.r/100)**v.y),sip=gap*i/(((1+i)**n-1)*(1+i));let bal=v.have,inv=v.have,s=[];for(let m=1;m<=n;m++){bal=bal*(1+i)+sip*(1+i);inv+=sip;if(m%12==0)s.push([inv,bal])}
  return{l:'Monthly SIP needed to reach your goal',big:sip,kv:[['Goal value then',fv],['Total invested',inv],['Years',v.y]],s,note:'Goal of '+short(v.cost)+' today becomes '+short(fv)+' in '+v.y+' years at '+v.inf+'% inflation.'}}},
 ret:{t:'Retirement',f:[['age','Current age',20,60,1,32],['ra','Retirement age',40,70,1,60],['exp','Monthly expenses today (₹)',10000,500000,5000,60000],['inf','Inflation (% p.a.)',3,10,.5,6],['r','Return before retirement (%)',4,16,.5,11],['pr','Return after retirement (%)',3,10,.5,7]],
  run:v=>{const y=Math.max(1,v.ra-v.age),life=85-v.ra,e=v.exp*12*(1+v.inf/100)**y,rr=(1+v.pr/100)/(1+v.inf/100)-1,corpus=rr===0?e*life:e*(1-(1+rr)**-life)/rr*(1+rr),i=v.r/1200,n=y*12,sip=corpus*i/(((1+i)**n-1)*(1+i));let bal=0,inv=0,s=[];for(let m=1;m<=n;m++){bal=(bal+sip)*(1+i);inv+=sip;if(m%12==0)s.push([inv,bal])}
  return{l:'Monthly SIP to retire at '+v.ra,big:sip,kv:[['Corpus needed',corpus],['Monthly expense then',e/12],['Years to go',y]],s,note:'Assumes the corpus must last until age 85.'}}},
 swp:{t:'SWP',f:[['amt','Corpus invested (₹)',100000,100000000,50000,5000000],['w','Monthly withdrawal (₹)',1000,1000000,1000,30000],['r','Expected return (% p.a.)',1,15,.5,8],['y','Period (years)',1,40,1,20]],
  run:v=>{const i=v.r/1200;let bal=v.amt,out=0,s=[],last=v.y*12;for(let m=1;m<=v.y*12;m++){bal=bal*(1+i)-v.w;if(bal<0){bal=0;out+=v.w;last=m;s.push([out,0]);break}out+=v.w;if(m%12==0)s.push([out,bal])}
  return{l:'Corpus left after '+(last<v.y*12?Math.ceil(last/12):v.y)+' years',big:bal,kv:[['Total withdrawn',out],['Monthly payout',v.w],['Lasts',last<v.y*12?(last/12).toFixed(1)+' yrs':v.y+'+ yrs']],s,lab:['Withdrawn so far','Corpus remaining']}}}};
const keys=($('#tabs').dataset.calcs||Object.keys(C).join(' ')).split(/\s+/).filter(k=>C[k]);
let cur=keys.includes(location.hash.slice(1))?location.hash.slice(1):keys[0];const vals={};for(const k of keys){vals[k]={};C[k].f.forEach(f=>vals[k][f[0]]=f[5])}
$('#tabs').innerHTML=keys.map(k=>`<button role="tab" data-k="${k}" aria-selected="${k===cur}">${C[k].t}</button>`).join('');
$('#tabs').hidden=keys.length<2;
pickCalc=k=>{if(!keys.includes(k))return false;cur=k;$$('#tabs button').forEach(x=>x.setAttribute('aria-selected',x.dataset.k===k));drawInputs();calc();return true};
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pickCalc(b.dataset.k)});
function drawInputs(){$('#inputs').innerHTML=C[cur].f.map(([id,l,mn,mx,st,dv])=>`<div class="field"><label for="n_${id}"><span>${l}</span><input type="number" id="n_${id}" data-id="${id}" min="${mn}" max="${mx}" step="${st}" value="${vals[cur][id]}"></label><input type="range" aria-label="${l}" data-id="${id}" min="${mn}" max="${mx}" step="${st}" value="${vals[cur][id]}"></div>`).join('')}
$('#inputs').addEventListener('input',e=>{const id=e.target.dataset.id;if(!id)return;let v=parseFloat(e.target.value);if(isNaN(v))return;vals[cur][id]=v;$$(`#inputs [data-id="${id}"]`).forEach(x=>{if(x!==e.target)x.value=v});calc()});
let last=null;
function calc(){const v={...vals[cur]};const r=C[cur].run(v);last=r;$('#rLabel').textContent=r.l;$('#rBig').textContent=inr(r.big);
 $('#rKv').innerHTML=r.kv.map(([k,x])=>`<div><b>${typeof x==='number'?short(x):x}</b><span>${k}</span></div>`).join('');$('#rNote').textContent=r.note||'';
 const lg=r.lab||['Amount invested','Estimated value'];$$('.legend span').forEach((s,i)=>s.lastChild.textContent=lg[i]);draw()}
const svg=$('#chart');
function draw(){if(!last)return;const W=svg.clientWidth,H=svg.clientHeight,s=last.s;if(!W||!s.length)return;const pad={l:W<520?8:58,b:24,t:10,r:8},mx=Math.max(...s.flat())||1,bw=(W-pad.l-pad.r)/s.length,ih=H-pad.t-pad.b;let h='';
 for(let k=0;k<=4&&W>=520;k++){const y=pad.t+ih-ih*k/4;h+=`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pad.l-6}" y="${y+4}" font-size="11" text-anchor="end" fill="var(--mute)">${short(mx*k/4).replace('₹','')}</text>`}
 s.forEach(([a,b],i)=>{const x=pad.l+i*bw+bw*.15,w=Math.max(2,bw*.7),hb=ih*b/mx,ha=ih*a/mx;h+=`<rect x="${x}" y="${pad.t+ih-hb}" width="${w}" height="${hb}" rx="2" fill="var(--v)"/><rect x="${x+w*.2}" y="${pad.t+ih-ha}" width="${w*.6}" height="${ha}" rx="2" fill="var(--line)" opacity=".9"/>`;
  if(s.length<=12||(i+1)%Math.ceil(s.length/8)==0)h+=`<text x="${x+w/2}" y="${H-6}" font-size="11" text-anchor="middle" fill="var(--mute)">Y${i+1}</text>`});
 svg.innerHTML=h}
const ro=new ResizeObserver(draw);ro.observe(svg);drawInputs();calc();
}

/* questionnaire pop-up */
let closeQuiz=null;
const modal=$('#quiz'),box=$('#qBody');
if(modal){
const Q=[
 ['What is your age?',['Under 30','30 – 40','40 – 50','Over 50']],
 ['Your monthly take-home income?',['Up to ₹50,000','₹50,000 – ₹1 lakh','₹1 – 2 lakh','Above ₹2 lakh']],
 ['How much of it do you save or invest each month?',['Less than 10%','10 – 20%','20 – 30%','More than 30%']],
 ['How many people depend on your income?',['None','1 – 2','3 – 4','5 or more']],
 ['Do you have an emergency fund?',['No','Less than 3 months of expenses','3 – 6 months','More than 6 months']],
 ['Which insurance do you have (beyond employer cover)?',['None','Health insurance only','Term life only','Both term life and health']],
 ['What is your most important financial goal?',['Retirement','Child\'s education or marriage','Buying a home','Growing long-term wealth','Saving tax']],
 ['When will you need this money?',['Within 3 years','3 – 5 years','5 – 10 years','More than 10 years']],
 ['If your investments fell 20% in a month, you would…',['Sell everything','Sell some to limit losses','Hold and wait','Invest more at lower prices']],
 ['Where is most of your money invested today?',['Savings account / FDs only','Some mutual funds or SIPs','Mutual funds and stocks','Diversified, including PMS / SIF / property']]];
let qi=-1,lastFocus=null;const ans=[];
const markSeen=()=>{try{sessionStorage.setItem('adq','1')}catch(e){}};
function open(){if(modal.classList.contains('on'))return;lastFocus=document.activeElement;markSeen();modal.classList.add('on');document.body.style.overflow='hidden';render();setTimeout(()=>$('#qClose').focus(),50)}
function close(){if(!modal.classList.contains('on'))return;modal.classList.remove('on');document.body.style.overflow='';markSeen();if(lastFocus&&lastFocus.focus)lastFocus.focus()}
closeQuiz=close;
$$('[data-open-quiz]').forEach(b=>b.addEventListener('click',open));$('#qClose').addEventListener('click',close);
modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('on'))close()});
function render(){
 if(qi<0){box.innerHTML=`<div class="qn">Free financial health check</div><h3 id="qTitle" style="margin-right:48px">How healthy are your finances? Find out in 2 minutes.</h3>
  <p style="color:var(--mute);font-size:15px;margin-top:-6px">Answer 10 quick questions about your income, savings, insurance and goals. You will get:</p>
  <ul class="flags" style="margin-bottom:14px"><li>Your investor risk profile (conservative, moderate or growth)</li><li>An indicative asset mix for your main goal</li><li>The gaps to fix first, such as an emergency fund or insurance</li></ul>
  <p style="color:var(--mute);font-size:13px">Free and with no obligation. Your answers also help M K Singh prepare for a personal call, if you want one. This is not investment advice.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="qStart">Start the check</button><button class="btn ghost" id="qLater">Maybe later</button></div>`;
  $('#qStart').addEventListener('click',()=>{qi=0;render()});$('#qLater').addEventListener('click',close);return}
 if(qi<Q.length){const [q,o]=Q[qi];box.innerHTML=`<div class="qn">Financial health check · Question ${qi+1} of ${Q.length}</div><div class="bar"><i style="width:${qi/(Q.length+1)*100}%"></i></div><h3 id="qTitle">${q}</h3><div class="opts">${o.map((t,i)=>`<button data-a="${i}" class="${ans[qi]===i?'sel':''}">${t}</button>`).join('')}</div><div class="qnav">${qi?'<button class="linkbtn" id="qBack">← Back</button>':'<span style="font-size:13px;color:var(--mute)">Takes about 2 minutes</span>'}<button class="linkbtn" id="qLater">Maybe later</button></div>`;
  box.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{ans[qi]=+b.dataset.a;qi++;render()}));
  $('#qBack')?.addEventListener('click',()=>{qi--;render()});$('#qLater').addEventListener('click',close);return}
 if(qi===Q.length){box.innerHTML=`<div class="qn">Almost done</div><div class="bar"><i style="width:${Q.length/(Q.length+1)*100}%"></i></div><h3 id="qTitle">Where should we send your personalised summary?</h3><p style="color:var(--mute);font-size:15px;margin-top:-8px">M K Singh will also call to walk you through it — free, no obligation.</p>
  <form class="form" id="qForm" novalidate style="background:none;border:0;padding:0"><label>Full name<input name="name" autocomplete="name"></label><div class="row"><label>Mobile number<input name="mobile" inputmode="numeric" maxlength="10" autocomplete="tel-national"></label><label>City<input name="city" autocomplete="address-level2"></label></div><label>Email (optional)<input name="email" type="email" autocomplete="email"></label><label>Best time to call<select name="time"><option>Morning (9–12)</option><option>Afternoon (12–4)</option><option>Evening (4–8)</option></select></label>
  <label class="chk"><input type="checkbox" name="consent"><span>I agree to be contacted by AD Capital by phone, WhatsApp or email, and have read the privacy notice.</span></label><div class="err" id="qErr"></div><button class="btn" type="submit">See my results</button></form><div class="qnav"><button class="linkbtn" id="qBack">← Back</button></div>`;
  $('#qBack').addEventListener('click',()=>{qi--;render()});
  $('#qForm').addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
   const err=!d.name.trim()?'Please enter your name.':!validMobile(d.mobile)?'Please enter a valid 10-digit Indian mobile number.':!validEmail(d.email)?'Please check your email address.':!f.consent.checked?'Please tick the consent box to continue.':'';
   $('#qErr').textContent=err;if(err)return;qi++;result(d)});return}}
function result(d){
 const [age,inc,sav,dep,em,ins,goal,hz,fall,exp]=ans;
 let sc=(3-age)+hz+fall+exp;let p=sc<=4?0:sc<=8?1:2;if(hz===0)p=0;else if(hz===1)p=Math.min(p,1);
 const P=[['Conservative',[30,60,10],9],['Moderate',[55,35,10],10.5],['Growth',[75,15,10],12]][p];
 const income=[40000,75000,150000,250000][inc],rate=[.08,.15,.25,.33][sav],surplus=Math.round(income*rate/500)*500,yrs=[3,5,8,15][hz],i=P[2]/1200,n=yrs*12,fv=surplus*(((1+i)**n-1)/i)*(1+i);
 const flags=[];
 if(em<2)flags.push(['Build an emergency fund of 6 months\' expenses first — a liquid fund works well.','#c0262d']);
 if(ins<3&&dep>0)flags.push([ins===0?'You have dependents but no personal insurance. A term plan and family health cover come before investing.':ins===1?'Consider a term life plan — your family depends on your income.':'Add family health insurance so a hospital bill doesn\'t derail your goals.','#c0262d']);
 if(sav<1)flags.push(['Aim to save at least 20% of income. Even a ₹500 step-up each year makes a big difference.','#b7791f']);
 if(exp===0)flags.push(['All your money is in savings or FDs, which may lag inflation over the long term.','#b7791f']);
 if(goal===4)flags.push(['ELSS funds offer 80C tax savings with a 3-year lock-in (old tax regime).','#1f8a5b']);
 if(exp>=2&&inc>=2)flags.push(['With your profile, SIFs (min. ₹10 lakh) may be worth exploring as a satellite allocation.','#1f8a5b']);
 if(!flags.length)flags.push(['Your foundations look solid — the next step is matching each goal to the right funds.','#1f8a5b']);
 const goals=Q[6][1];
 const L=sendLead('New lead: financial health check',[['Name',d.name],['Mobile',d.mobile],['Email',d.email],['City',d.city],['Best time to call',d.time],['Investor profile',P[0]],...Q.map((q,i)=>[q[0],q[1][ans[i]]])]);
 prefillContact(d,['Retirement planning / NPS','Child education planning','Goal-based financial plan','Goal-based financial plan','Tax saving (ELSS)'][goal]);
 const calcKey=goal===0?'ret':'goal',calcHref=goal===0?'/retirement-calculator/':'/sip-calculator/#goal';
 box.innerHTML=`<div class="res"><div class="qn">Your financial health summary</div><h3 id="qTitle">${esc(d.name.split(' ')[0])}, your investor profile is <span class="pill">${P[0]}</span></h3>
 <p style="color:var(--mute);font-size:15px">Goal: <b style="color:var(--ink)">${goals[goal]}</b> · Horizon: <b style="color:var(--ink)">${Q[7][1][hz]}</b></p>
 <h4>Indicative asset mix for this goal</h4><div class="mix"><div style="width:${P[1][0]}%;background:#7412C4">Equity ${P[1][0]}%</div><div style="width:${P[1][1]}%;background:#1B032B">Debt ${P[1][1]}%</div><div style="width:${P[1][2]}%;background:#F2A93B;color:#1B032B">Gold ${P[1][2]}%</div></div>
 <h4>What your savings could become</h4><p style="margin:0">Investing about <b>${inr(surplus)}/month</b> for ${yrs} years at an assumed ${P[2]}% a year could grow to roughly <b style="color:var(--vlt);font-size:20px">${short(fv)}</b>.</p>
 <h4>Things to fix first</h4><ul class="flags">${flags.map(f=>`<li style="border-left:4px solid ${f[1]}">${f[0]}</li>`).join('')}</ul>
 <p class="note">Thank you — M K Singh will call you on ${esc(d.mobile)} (${esc(d.time)}). For a faster response, please WhatsApp us at +91 92666 62692. This summary is indicative, based on your answers, and is not investment advice. Mutual Fund investments are subject to market risks.</p><div class="ok" id="qSent" style="font-size:14px">Your details are on their way.</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"><a class="btn" href="${calcHref}" id="qCalc">Plan this goal in detail</a><button class="btn ghost" id="qDone">Close</button></div></div>`;
 leadStatus($('#qSent'),L);
 $('#qDone').addEventListener('click',close);
 $('#qCalc').addEventListener('click',e=>{if(pickCalc&&pickCalc(calcKey)){e.preventDefault();close();$('#calculators').scrollIntoView()}})}

/* auto-open once per session: after 30 s, at 50% scroll, or on exit intent (desktop), whichever comes first.
   Pages can opt out with <body data-autopop="off">. */
let seen=false;try{seen=sessionStorage.getItem('adq')==='1'}catch(e){}
if(!seen&&document.body.dataset.autopop!=='off'){
 let done=false,timer=0;
 const typing=()=>{const a=document.activeElement;return a&&a.matches('input,textarea,select')};
 const cleanup=()=>{clearTimeout(timer);removeEventListener('scroll',onScroll);document.documentElement.removeEventListener('mouseleave',onLeave)};
 const fire=()=>{if(done)return true;try{if(sessionStorage.getItem('adq')==='1'){done=true;cleanup();return true}}catch(e){}
  if(typing()||modal.classList.contains('on'))return false;done=true;cleanup();open();return true};
 const onTimer=()=>{if(!fire())timer=setTimeout(onTimer,5000)};
 const onScroll=()=>{const max=document.documentElement.scrollHeight-innerHeight;if(max>0&&scrollY/max>=.5)fire()};
 const onLeave=e=>{if(e.clientY<=0&&!e.relatedTarget)fire()};
 timer=setTimeout(onTimer,30000);
 addEventListener('scroll',onScroll,{passive:true});
 if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.documentElement.addEventListener('mouseleave',onLeave);
}
}

/* newsletter (Brevo): the form posts to Brevo in a hidden frame, so the visitor stays on the page */
const nf=$('#newsForm');
if(nf){nf.addEventListener('submit',e=>{const err=nf.querySelector('.err'),email=nf.EMAIL.value.trim();
 const msg=!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?'Please enter a valid email address.':!nf.OPT_IN.checked?'Please tick the consent box to subscribe.':/REPLACE_WITH_BREVO/.test(nf.action)?'Newsletter sign-up is not live yet. Please email mksingh@adcapital.in to subscribe.':'';
 err.textContent=msg;if(msg){e.preventDefault();return}
 setTimeout(()=>{const ok=document.createElement('p');ok.className='ok';ok.setAttribute('role','status');ok.textContent='Thank you. Please check your inbox and confirm your subscription.';nf.replaceWith(ok)},300)})}
}
