/* GA4 direct tag: no analytics network requests before explicit opt-in. */
(()=>{
const key='ls-analytics-consent-v1',id='G-BWCZFKTK94';let choice=null,loaded=false;
try{choice=localStorage.getItem(key)}catch(e){}
window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
const consent={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
gtag('consent','default',consent);
function enable(){if(loaded)return;loaded=true;window['ga-disable-'+id]=false;gtag('consent','update',{...consent,analytics_storage:'granted'});gtag('js',new Date());gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname});const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(s)}
const allowed=new Set(['consultation','community','investment_review','valuation_review','investment_results','valuation_results']);
window.lsLeadEvent=(type)=>{if(choice==='yes'&&loaded&&allowed.has(type))gtag('event',type+'_success')};
window.lsCalculatorEvent=(type)=>{if(choice==='yes'&&loaded&&['investment','valuation'].includes(type))gtag('event','calculator_open',{calculator_type:type})};
const banner=document.createElement('section');banner.className='ls-consent';banner.setAttribute('aria-label','Analytics cookie preferences');banner.hidden=choice==='yes'||choice==='no';banner.innerHTML='<p><strong>Cookie preferences</strong></p><p>We use optional analytics cookies to understand website usage. You can decline without affecting website features. <a href="privacy.html">Privacy policy</a></p><button type="button" data-choice="yes">Accept analytics</button><button type="button" data-choice="no">Decline analytics</button>';document.body.append(banner);
function choose(v){choice=v;try{localStorage.setItem(key,v)}catch(e){}banner.hidden=true;if(v==='yes'){window['ga-disable-'+id]=false;if(loaded)gtag('consent','update',{...consent,analytics_storage:'granted'});else enable()}else{window['ga-disable-'+id]=true;if(loaded)gtag('consent','update',consent);document.cookie.split(';').forEach(c=>{const n=c.split('=')[0].trim();if(/^_ga($|_)/.test(n)){for(const d of ['', ';domain='+location.hostname,';domain=latitudestonegroup.com'])document.cookie=n+'=; Max-Age=0; path=/'+d}})}}
banner.addEventListener('click',e=>{if(e.target.dataset.choice)choose(e.target.dataset.choice)});document.querySelectorAll('[data-ls-privacy]').forEach(b=>b.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('button').focus()}));if(choice==='yes')enable();
const calculator=document.querySelector('main [data-tool-panel]');
if(calculator){const type=calculator.dataset.toolPanel;let engaged=false;window.lsCalculatorEvent(type);calculator.addEventListener('input',()=>{if(!engaged&&choice==='yes'&&loaded){engaged=true;gtag('event','calculator_engagement',{calculator_type:type})}});}

})();
