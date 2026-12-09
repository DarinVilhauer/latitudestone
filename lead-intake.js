/* Public browser integration. API secrets remain in Cloudflare. */
const LEAD_ENDPOINT='https://latitudestone-lead-intake.darin-vilhauer.workers.dev/lead';
const TURNSTILE_SITE_KEY='0x4AAAAAAGetPm7NNJ-TrGdO';
let turnstileLoader;
function loadTurnstile(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!turnstileLoader)turnstileLoader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
  script.onload=()=>window.turnstile?resolve(window.turnstile):reject(new Error('Security service unavailable.'));
  script.onerror=()=>{turnstileLoader=null;script.remove();reject(new Error('Unable to load security verification.'));};document.head.append(script);
 });return turnstileLoader;
}
async function submitLead(form,formType,extra={},button){
 if(form.dataset.pending||!form.reportValidity())return;
 button=button||form.querySelector('button[type="submit"]');
 const original=button?.innerHTML;
 let status=form.querySelector('.lead-status');if(!status){status=document.createElement('p');status.className='lead-status';status.setAttribute('role','status');form.append(status);}
 const setStatus=(message,error=false)=>{status.textContent=message;status.classList.toggle('lead-error',error);};
 const data=new FormData(form),get=k=>String(data.get(k)||'').trim();
 const details=[];
 for(const [k,v] of data){const field=form.elements.namedItem(k);if(field?.closest?.('[data-role-panel][hidden]'))continue;if(!['first_name','last_name','email','phone','company','role','market_updates','community_consent'].includes(k)&&String(v).trim())details.push(`${k.replaceAll('_',' ')}: ${v}`);}
 const payload={firstName:get('first_name'),lastName:get('last_name'),email:get('email'),phone:get('phone'),companyName:get('company')||get('broker_company'),clientType:get('role'),formType,message:details.join('\n'),consent:data.has('community_consent')||data.has('market_updates'),...extra};
 if(extra.report){const rows=extra.report.sections.flatMap(x=>x[1]);if(rows.some(([k,v])=>v==='—'&&k!=='DSCR')){setStatus('Please complete the calculator assumptions before submitting.',true);return;}}
 form.dataset.pending='true';if(button){button.disabled=true;button.textContent='Verifying…';}setStatus('Completing security verification…');
 const holder=document.createElement('div');holder.className='lead-verification';form.append(holder);let widget,ts,timer;
 try{
  ts=await Promise.race([loadTurnstile(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Security service timed out.')),15000))]);
  payload.turnstileToken=await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(new Error('Security verification timed out. Please try again.')),120000);
   widget=ts.render(holder,{sitekey:TURNSTILE_SITE_KEY,appearance:'interaction-only',size:'flexible','before-interactive-callback':()=>{setStatus('Please complete the human verification below to continue.');requestAnimationFrame(()=>{if(holder.isConnected)holder.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});});},callback:resolve,'error-callback':()=>reject(new Error('Security verification failed. Please try again.')),'expired-callback':()=>reject(new Error('Security verification expired. Please try again.'))});
  });
  clearTimeout(timer);if(button)button.textContent='Submitting…';setStatus('Submitting your request…');
  const response=await fetch(LEAD_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(30000)});
  const result=await response.json();if(!response.ok||!result.success)throw new Error(result.message||'Unable to submit. Please try again.');
  if(!formType.endsWith('_results')||result.emailAccepted===true)window.lsLeadEvent?.(formType);
  setStatus(formType==='consultation'?'Request received. We will contact you to confirm availability.':result.message||'Thank you. Your request was received.');return result;
 }catch(error){setStatus(error.message||'Unable to submit. Please try again.',true);return null;}
 finally{clearTimeout(timer);if(widget!==undefined)ts.remove(widget);holder.remove();delete form.dataset.pending;if(button){button.disabled=false;button.innerHTML=original;}}
}
