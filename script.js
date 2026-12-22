const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('nav');
toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));

const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.08});
document.querySelectorAll('.reveal').forEach(el=>{
  if(document.body.classList.contains('services-page') && el.id==='advisory') return;
  observer.observe(el);
});

const sections=[...document.querySelectorAll('main section[id]')];
const links=[...document.querySelectorAll('nav a')];
if(document.body.classList.contains('home-page')){
  const updateHomeNav=()=>{
    let current='home';
    sections.forEach(s=>{if(scrollY>=s.offsetTop-140)current=s.id});
    const activeHref = current==='what-we-do' ? 'services.html'
      : (current==='darin'||current==='why') ? 'about.html'
      : current==='market' ? '#market'
      : current==='insights' ? 'insights.html'
      : current==='contact' ? ''
      : '#home';
    links.forEach(a=>a.classList.toggle('active',activeHref && (a.getAttribute('href')||'')===activeHref));
  };
  updateHomeNav();
  window.addEventListener('scroll',updateHomeNav,{passive:true});
}

const slides=[...document.querySelectorAll('.hero-slide')];
const dots=[...document.querySelectorAll('.hero-dots button')];
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let activeSlide=0;
let heroTimer;
let slideRequest=0;
const heroImages=new Map();
function prepareSlide(index){
 const slide=slides[index]; const name=slide?.dataset.heroImage;
 if(!name||index===0)return Promise.resolve(true);
 const suffix=window.matchMedia('(max-width: 767px)').matches?'-mobile':'';
 const url=`assets/${name}${suffix}.webp`;
 if(!heroImages.has(url))heroImages.set(url,new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>{heroImages.delete(url);resolve(false)};img.src=url;}));
 return heroImages.get(url).then(ok=>{if(ok)slide.style.backgroundImage=`url('${url}')`;return ok;});
}
async function showSlide(index){if(!slides.length)return;const next=(index+slides.length)%slides.length;const request=++slideRequest;if(!await prepareSlide(next)||request!==slideRequest)return;activeSlide=next;slides.forEach((slide,i)=>slide.classList.toggle('active',i===activeSlide));dots.forEach((dot,i)=>dot.classList.toggle('active',i===activeSlide));if(!reduceMotion)prepareSlide((activeSlide+1)%slides.length);}
function startHero(){if(reduceMotion||slides.length<2)return;clearInterval(heroTimer);heroTimer=setInterval(()=>showSlide(activeSlide+1),7000);}
dots.forEach((dot,i)=>dot.addEventListener('click',()=>{showSlide(i);startHero();}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(heroTimer);else startHero();});
function initializeHero(){if(!reduceMotion&&slides.length>1)prepareSlide(1);startHero();}
if(document.readyState==='complete')initializeHero();else window.addEventListener('load',initializeHero,{once:true});
const homeMap=document.querySelector('.home-page #market .market-map');
if(homeMap){const mapObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){homeMap.classList.add('image-ready');mapObserver.disconnect();}},{rootMargin:'400px'});mapObserver.observe(homeMap);}



const siteHeader=document.querySelector('.site-header');
const updateHeaderState=()=>siteHeader?.classList.toggle('scrolled',window.scrollY>48);
updateHeaderState();
window.addEventListener('scroll',updateHeaderState,{passive:true});

// Latitude Stone CRE Community modal
const communityModal=document.querySelector('#community-modal');
const communityTriggers=[...document.querySelectorAll('.community-trigger')];
const communityForm=document.querySelector('#community-form');
const communityCloseButtons=[...document.querySelectorAll('[data-community-close]')];
const roleInputs=[...document.querySelectorAll('input[name="role"]')];
const rolePanels=[...document.querySelectorAll('[data-role-panel]')];
let communityLastFocus=null;

function openCommunityModal(){
  if(!communityModal)return;
  communityLastFocus=document.activeElement;
  communityModal.classList.add('open');
  communityModal.setAttribute('aria-hidden','false');
  document.body.classList.add('modal-open');
  setTimeout(()=>communityModal.querySelector('input[name="first_name"]')?.focus(),0);
}
function closeCommunityModal(){
  if(!communityModal)return;
  communityModal.classList.remove('open');
  communityModal.setAttribute('aria-hidden','true');
  document.body.classList.remove('modal-open');
  communityLastFocus?.focus?.();
}
communityTriggers.forEach(trigger=>trigger.addEventListener('click',event=>{event.preventDefault();openCommunityModal();}));
communityCloseButtons.forEach(button=>button.addEventListener('click',closeCommunityModal));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&communityModal?.classList.contains('open'))closeCommunityModal();});
roleInputs.forEach(input=>input.addEventListener('change',()=>{
  rolePanels.forEach(panel=>{panel.hidden=panel.dataset.rolePanel!==input.value;});
}));
communityForm?.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!communityForm.reportValidity())return;
  const result=await submitLead(communityForm,'community');
  if(result){closeCommunityModal();communityForm.reset();rolePanels.forEach(panel=>panel.hidden=true);showLeadConfirmation('Welcome to the Community!','Thank you for joining the Latitude Stone Community. We look forward to sharing North Texas commercial real estate insights with you.');}
});

// Schedule consultation page calendar and submission
const scheduleForm=document.querySelector('#consultation-form');
const calendarDays=document.querySelector('#calendar-days');
const calendarMonth=document.querySelector('#calendar-month');
const selectedDateLabel=document.querySelector('#selected-date-label');
const consultationDate=document.querySelector('#consultation-date');
const consultationTime=document.querySelector('#consultation-time');
const scheduleSubmit=document.querySelector('#schedule-submit');

if(scheduleForm&&calendarDays){
  const centralParts=()=>Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const now=centralParts();const today=new Date(+now.year,+now.month-1,+now.day);
  const dateKey=d=>`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  function holiday(d){const y=d.getFullYear(),days=new Set();const add=(m,n)=>{const x=new Date(y,m,n);if(x.getDay()===6)x.setDate(x.getDate()-1);else if(x.getDay()===0)x.setDate(x.getDate()+1);days.add(dateKey(x));};const nth=(m,w,n)=>days.add(dateKey(new Date(y,m,1+(w-new Date(y,m,1).getDay()+7)%7+7*(n-1))));add(0,1);add(5,19);add(6,4);add(10,11);add(11,25);nth(0,1,3);nth(1,1,3);nth(8,1,1);nth(9,1,2);nth(10,4,4);const may=new Date(y,5,0);may.setDate(may.getDate()-(may.getDay()+6)%7);days.add(dateKey(may));if(new Date(y+1,0,1).getDay()===6)days.add(dateKey(new Date(y,11,31)));return days.has(dateKey(d));}
  function updateTimes(){const n=centralParts(),same=selectedDate&&dateKey(selectedDate)===dateKey(new Date(+n.year,+n.month-1,+n.day));document.querySelectorAll('#time-grid button').forEach((b,i)=>{b.disabled=!selectedDate||(same&&[9,10,11,13,14,15][i]*60<=+n.hour*60 + +n.minute);if(b.disabled&&b.classList.contains('selected')){b.classList.remove('selected');consultationTime.value='';}});}

  let viewDate=new Date(today.getFullYear(),today.getMonth(),1);
  let selectedDate=null;

  const requiredFormComplete=()=>{
    const required=[...scheduleForm.querySelectorAll('[required]')];
    return required.every(field=>{
      if(field.type==='radio') return !!scheduleForm.querySelector(`[name="${field.name}"]:checked`);
      return String(field.value||'').trim()!=='';
    });
  };

  const updateScheduleCTA=()=>{
    if(!scheduleSubmit)return;
    const formComplete=requiredFormComplete();
    const hasDate=!!consultationDate?.value;
    const hasTime=!!consultationTime?.value;

    if(!formComplete){
      scheduleSubmit.textContent='Complete the form to continue';
      scheduleSubmit.disabled=true;
    }else if(!hasDate||!hasTime){
      scheduleSubmit.textContent='Select a date & time';
      scheduleSubmit.disabled=true;
    }else{
      scheduleSubmit.textContent='Request My Consultation';
      scheduleSubmit.disabled=false;
    }
  };

  const renderCalendar=()=>{
    calendarMonth.textContent=viewDate.toLocaleDateString('en-US',{month:'long',year:'numeric'});
    calendarDays.innerHTML='';
    const y=viewDate.getFullYear(),m=viewDate.getMonth();
    const first=new Date(y,m,1).getDay(), total=new Date(y,m+1,0).getDate();
    for(let i=0;i<first;i++){
      const b=document.createElement('span');
      b.className='calendar-placeholder';b.setAttribute('aria-hidden','true');
      calendarDays.appendChild(b);
    }
    for(let d=1;d<=total;d++){
      const b=document.createElement('button');
      b.type='button';b.textContent=d; const day=new Date(y,m,d);b.setAttribute('aria-label',day.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}));b.disabled=day<today||[0,6].includes(day.getDay())||holiday(day);if(selectedDate&&dateKey(day)===dateKey(selectedDate))b.classList.add('selected');
      b.addEventListener('click',()=>{
        selectedDate=new Date(y,m,d);
        document.querySelectorAll('#calendar-days button').forEach(x=>x.classList.remove('selected'));
        b.classList.add('selected');
        const label=selectedDate.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
        selectedDateLabel.textContent=label;
        consultationDate.value=label;consultationTime.value='';document.querySelectorAll('#time-grid button').forEach(x=>x.classList.remove('selected'));updateTimes();
        updateScheduleCTA();
      });
      calendarDays.appendChild(b);
    }
  };

  document.querySelector('#prev-month')?.addEventListener('click',()=>{
    viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()-1,1);
    renderCalendar();
  });
  document.querySelector('#next-month')?.addEventListener('click',()=>{
    viewDate=new Date(viewDate.getFullYear(),viewDate.getMonth()+1,1);
    renderCalendar();
  });

  document.querySelectorAll('#time-grid button').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('#time-grid button').forEach(x=>x.classList.remove('selected'));
    b.classList.add('selected');
    consultationTime.value=b.textContent.trim();
    updateScheduleCTA();
  }));

  scheduleForm.addEventListener('input',updateScheduleCTA);
  scheduleForm.addEventListener('change',updateScheduleCTA);

  scheduleForm.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!scheduleForm.reportValidity())return;
    if(!consultationDate.value||!consultationTime.value){
      alert('Please select a date and time.');
      return;
    }
    updateTimes();if(!consultationTime.value){updateScheduleCTA();return;}
    const result=await submitLead(scheduleForm,'consultation',{},scheduleSubmit);
    if(result){scheduleForm.reset();selectedDate=null;consultationDate.value='';consultationTime.value='';selectedDateLabel.textContent='Select a date';document.querySelectorAll('#time-grid button').forEach(x=>x.classList.remove('selected'));renderCalendar();updateTimes();updateScheduleCTA();showLeadConfirmation('Consultation Requested','Thank you for reaching out. Someone from Latitude Stone will be in touch shortly to confirm availability.');}
  });

  renderCalendar();
  updateTimes();
  updateScheduleCTA();
}

// v4.8: service-page deep links + reliable automatic first-section reveal
if(document.body.classList.contains('services-page')){
  const serviceIds=['advisory','investment-sales','property-disposition','tenant-representation','property-management'];
  const hashId=location.hash.replace('#','');
  const target=serviceIds.includes(hashId)?document.getElementById(hashId):null;
  const advisory=document.getElementById('advisory');

  if(target){
    target.classList.add('visible');
    requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }else if(advisory){
    advisory.classList.remove('visible');
    if(reduceMotion){
      advisory.classList.add('visible');
    }else{
      const revealOnScroll=()=>{if(window.scrollY>0){observer.observe(advisory);window.removeEventListener('scroll',revealOnScroll);}};
      window.addEventListener('scroll',revealOnScroll,{passive:true});revealOnScroll();
    }
  }
}


// v5.1 — Market Intelligence dual calculators
(() => {
  const $=id=>document.getElementById(id);
  const investmentForm=$('investment-calculator-form');
  const valuationForm=$('valuation-calculator-form');
  if(!investmentForm && !valuationForm) return;

  const fmtCurrency=value=>{
    if(!Number.isFinite(value)) return '—';
    return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
  };
  const rawNumber=value=>{
    const cleaned=String(value??'').replace(/[^0-9.]/g,'');
    return Math.max(0,parseFloat(cleaned)||0);
  };
  const formatMoneyInput=el=>{
    if(!el) return;
    const pos=el.selectionStart??el.value.length;
    const left=el.value.slice(0,pos).replace(/\D/g,'').length;
    const digits=el.value.replace(/\D/g,'');
    el.value=digits.replace(/\B(?=(\d{3})+(?!\d))/g,',');
    let caret=0,count=0;while(caret<el.value.length&&count<left){if(/\d/.test(el.value[caret]))count++;caret++;}el.setSelectionRange(caret,caret);
  };
  const bindMoneyInput=el=>{
    if(!el) return;
    el.addEventListener('input',()=>{
      formatMoneyInput(el);
      calculateInvestment();
      calculateValuation();
    });
  };

  // Tool selector
  const toolButtons=[...document.querySelectorAll('[data-tool]')];
  const panels=[...document.querySelectorAll('[data-tool-panel]')];
  function selectTool(name){
    toolButtons.forEach(btn=>{
      const active=btn.dataset.tool===name;
      btn.classList.toggle('active',active);
      btn.setAttribute('aria-pressed',active?'true':'false');
    });
    panels.forEach(panel=>{
      const active=panel.dataset.toolPanel===name;
      panel.classList.toggle('active',active);
      panel.hidden=!active;
    });
  }
  toolButtons.forEach(btn=>btn.addEventListener('click',()=>{selectTool(btn.dataset.tool);window.lsCalculatorEvent?.(btn.dataset.tool)}));

  // Direct calculator links: reveal the requested panel before scrolling.
  function openCalculatorHash(){
    const names={'#investment-calculator':'investment','#valuation-calculator':'valuation'};
    const name=names[location.hash];
    if(!name) return;
    selectTool(name);
    const panel=panels.find(p=>p.dataset.toolPanel===name);
    if(panel) requestAnimationFrame(()=>panel.scrollIntoView({block:'start',behavior:'instant'}));
  }
  window.addEventListener('hashchange',openCalculatorHash);
  if(document.readyState==='complete') openCalculatorHash();
  else window.addEventListener('load',openCalculatorHash,{once:true});
  openCalculatorHash();

  // Investment Analysis
  const inv={
    price:$('calc-price'), noi:$('calc-noi'), ltv:$('calc-ltv'), down:$('calc-down'),
    rate:$('calc-rate'), amort:$('calc-amort'),
    vacancy:$('calc-vacancy'), reserves:$('calc-reserves'), management:$('calc-management')
  };
  bindMoneyInput(inv.price);
  bindMoneyInput(inv.noi);

  function clearInvestmentResults(){
    ['result-cap','result-loan','result-equity','result-monthly','result-adjusted-noi',
     'result-annual-debt','result-cashflow','result-dscr'].forEach(id=>{if($(id)) $(id).textContent='—'});
    if($('result-dscr-label')) $('result-dscr-label').textContent='Enter property assumptions';
  }

  function calculateInvestment(){
    if(!investmentForm) return {};
    const price=rawNumber(inv.price?.value);
    const noi=rawNumber(inv.noi?.value);
    const downPct=Math.min(100,rawNumber(inv.down?.value));
    const ltvPct=Math.min(100,rawNumber(inv.ltv?.value));
    const ratePct=rawNumber(inv.rate?.value);
    const amortYears=Math.max(1,rawNumber(inv.amort?.value)||25);
    const vacancyPct=Math.min(100,rawNumber(inv.vacancy?.value));
    const reservesPct=Math.min(100,rawNumber(inv.reserves?.value));
    const managementPct=Math.min(100,rawNumber(inv.management?.value));

    if(!(price>0 && noi>0)){
      clearInvestmentResults();
      return {price,noi,ltvPct,downPct,ratePct,amortYears,vacancyPct,reservesPct,managementPct};
    }

    const equity=price*(downPct/100);
    const loan=Math.max(0,price-equity);
    const monthlyRate=(ratePct/100)/12;
    const n=amortYears*12;
    const monthlyDebt=loan===0 ? 0 :
      (monthlyRate===0 ? loan/n :
       loan*(monthlyRate*Math.pow(1+monthlyRate,n))/(Math.pow(1+monthlyRate,n)-1));
    const annualDebt=monthlyDebt*12;
    const adjustedNoi=noi*Math.max(0,1-vacancyPct/100-reservesPct/100-managementPct/100);
    const cashflow=adjustedNoi-annualDebt;
    const cap=noi/price;
    const dscr=annualDebt>0 ? adjustedNoi/annualDebt : 0;

    $('result-cap').textContent=(cap*100).toFixed(2)+'%';
    $('result-loan').textContent=fmtCurrency(loan);
    $('result-equity').textContent=fmtCurrency(equity);
    $('result-adjusted-noi').textContent=fmtCurrency(adjustedNoi);
    $('result-annual-debt').textContent=fmtCurrency(annualDebt);
    $('result-cashflow').textContent=fmtCurrency(cashflow);
    $('result-dscr').textContent=annualDebt>0 ? dscr.toFixed(2)+'x' : '—';

    let label='—';
    if(annualDebt>0){
      if(dscr>=1.50) label='Strong';
      else if(dscr>=1.25) label='Healthy';
      else if(dscr>=1.00) label='Limited';
      else label='Shortfall';
    }
    $('result-dscr-label').textContent=label;
    return {price,noi,ltvPct,downPct,ratePct,amortYears,vacancyPct,reservesPct,managementPct,equity,loan,monthlyDebt,annualDebt,adjustedNoi,cashflow,cap,dscr,label};
  }

  let syncingLeverage=false;
  inv.ltv?.addEventListener('input',()=>{if(syncingLeverage)return;syncingLeverage=true;const v=Math.min(100,rawNumber(inv.ltv.value));inv.down.value=(100-v).toFixed(0);syncingLeverage=false;calculateInvestment();});
  inv.down?.addEventListener('input',()=>{if(syncingLeverage)return;syncingLeverage=true;const v=Math.min(100,rawNumber(inv.down.value));inv.ltv.value=(100-v).toFixed(0);syncingLeverage=false;calculateInvestment();});
  [inv.rate,inv.amort,inv.vacancy,inv.reserves,inv.management].forEach(el=>el?.addEventListener('input',calculateInvestment));
  $('calculator-reset')?.addEventListener('click',()=>{
    inv.price.value='';
    inv.noi.value='';
    inv.ltv.value=65;
    inv.down.value=35;
    inv.rate.value=6;
    inv.amort.value=25;
    inv.vacancy.value=0;
    inv.reserves.value=0;
    inv.management.value=0;
    clearInvestmentResults();
  });

  const investmentModal=$('investment-modal');
  function openInvestment(){
    const r=calculateInvestment();
    const summary=$('investment-summary');
    if(summary){
      summary.innerHTML=
        '<strong>Scenario summary</strong><br>'+
        'Purchase Price: '+(r.price?fmtCurrency(r.price):'Not entered')+'<br>'+
        'Annual NOI: '+(r.noi?fmtCurrency(r.noi):'Not entered')+'<br>'+
        'Adjusted NOI: '+(Number.isFinite(r.adjustedNoi)?fmtCurrency(r.adjustedNoi):'—')+'<br>'+
        'Purchase Cap Rate: '+(Number.isFinite(r.cap)?(r.cap*100).toFixed(2)+'%':'—')+'<br>'+
        'Loan Amount: '+(Number.isFinite(r.loan)?fmtCurrency(r.loan):'—')+'<br>'+
        'DSCR: '+(Number.isFinite(r.dscr)&&r.annualDebt>0?r.dscr.toFixed(2)+'x':'—');
    }
    investmentModal?.classList.add('open');
    investmentModal?.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
  }
  function closeInvestment(){
    investmentModal?.classList.remove('open');
    investmentModal?.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  }
  document.querySelector('.investment-lead-trigger')?.addEventListener('click',openInvestment);
  document.querySelectorAll('[data-investment-close]').forEach(el=>el.addEventListener('click',closeInvestment));

  // Property Value Calculator
  const val={
    noi:$('valuation-noi'), type:$('valuation-type'),
    low:$('valuation-low-cap'), high:$('valuation-high-cap')
  };
  bindMoneyInput(val.noi);

  // Illustrative starting cap-rate assumptions. Users can edit them.
  const capRanges={
    retail:[6.25,7.25],
    industrial:[5.75,6.75],
    office:[7.00,8.50],
    medical:[6.25,7.25],
    multifamily:[5.00,6.25],
    mixed:[6.50,7.50],
    other:[6.50,7.50]
  };
  const propertyLabels={
    retail:'Retail',industrial:'Industrial',office:'Office',medical:'Medical Office',
    multifamily:'Multifamily',mixed:'Mixed Use',other:'Other'
  };

  function clearValuationResults(){
    if($('valuation-range')) $('valuation-range').textContent='—';
    if($('valuation-midpoint')) $('valuation-midpoint').textContent='—';
    if($('valuation-cap-range')) $('valuation-cap-range').textContent='—';
    if($('valuation-cap-note')) $('valuation-cap-note').textContent='Select a property type to apply a starting cap-rate range.';
  }

  function applyPropertyRange(){
    const range=capRanges[val.type?.value];
    if(range){
      val.low.value=range[0].toFixed(2);
      val.high.value=range[1].toFixed(2);
    }
    calculateValuation();
  }

  function calculateValuation(){
    if(!valuationForm) return {};
    const noi=rawNumber(val.noi?.value);
    const type=val.type?.value||'';
    const lowCap=rawNumber(val.low?.value);
    const highCap=rawNumber(val.high?.value);

    if(!(noi>0 && type && lowCap>0 && highCap>0)){
      clearValuationResults();
      return {noi,type,lowCap,highCap};
    }

    const lowRate=Math.min(lowCap,highCap)/100;
    const highRate=Math.max(lowCap,highCap)/100;
    const lowValue=noi/highRate;
    const highValue=noi/lowRate;
    const midpoint=(lowValue+highValue)/2;

    $('valuation-range').textContent=fmtCurrency(lowValue)+' – '+fmtCurrency(highValue);
    $('valuation-midpoint').textContent=fmtCurrency(midpoint);
    $('valuation-cap-range').textContent=(lowRate*100).toFixed(2)+'% – '+(highRate*100).toFixed(2)+'%';
    $('valuation-cap-note').textContent='Based on the cap-rate range shown below. Adjust assumptions if appropriate.';
    return {noi,type,lowCap:lowRate*100,highCap:highRate*100,lowValue,highValue,midpoint};
  }

  val.type?.addEventListener('change',applyPropertyRange);
  [val.low,val.high].forEach(el=>el?.addEventListener('input',calculateValuation));
  $('valuation-reset')?.addEventListener('click',()=>{
    val.noi.value='';
    val.type.value='';
    val.low.value='6.50';
    val.high.value='7.50';
    clearValuationResults();
  });

  const valuationModal=$('valuation-modal');
  function openValuation(){
    const r=calculateValuation();
    const summary=$('valuation-summary');
    if(summary){
      summary.innerHTML=
        '<strong>Property estimate summary</strong><br>'+
        'Property Type: '+(propertyLabels[r.type]||'Not selected')+'<br>'+
        'Annual NOI: '+(r.noi?fmtCurrency(r.noi):'Not entered')+'<br>'+
        'Cap Rate Range: '+(r.lowCap&&r.highCap?r.lowCap.toFixed(2)+'% – '+r.highCap.toFixed(2)+'%':'—')+'<br>'+
        'Estimated Value Range: '+(Number.isFinite(r.lowValue)?fmtCurrency(r.lowValue)+' – '+fmtCurrency(r.highValue):'—');
    }
    valuationModal?.classList.add('open');
    valuationModal?.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
  }
  function closeValuation(){
    valuationModal?.classList.remove('open');
    valuationModal?.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  }
  document.querySelector('.valuation-lead-trigger')?.addEventListener('click',openValuation);
  document.querySelectorAll('[data-valuation-close]').forEach(el=>el.addEventListener('click',closeValuation));

  [$('investment-review-form'),$('valuation-review-form')].forEach(formEl=>{
    formEl?.addEventListener('submit',async e=>{e.preventDefault();const type=formEl.id.startsWith('investment')?'investment':'valuation';const result=await submitLead(formEl,type+'_review',{report:reportData(type)});if(result){type==='investment'?closeInvestment():closeValuation();formEl.reset();showLeadConfirmation('Review Requested','Thank you. Someone from Latitude Stone will be in touch shortly.');}});
  });

  // v5.4 contextual definitions
  let tooltip;
  function closeTooltip(){if(tooltip){tooltip.remove();tooltip=null}document.querySelectorAll('.term-info.active').forEach(b=>b.classList.remove('active'))}
  document.addEventListener('click',e=>{
    const btn=e.target.closest('.term-info');
    if(!btn){closeTooltip();return}
    e.preventDefault();e.stopPropagation();closeTooltip();btn.classList.add('active');
    tooltip=document.createElement('div');tooltip.className='term-tooltip';tooltip.textContent=btn.dataset.definition||'';document.body.appendChild(tooltip);
    const r=btn.getBoundingClientRect(), tw=tooltip.offsetWidth, th=tooltip.offsetHeight;
    tooltip.style.left=Math.max(10,Math.min(window.innerWidth-tw-10,r.right-tw))+'px';
    tooltip.style.top=Math.max(10,r.top-th-8)+'px';
  });

  // v5.4 branded result summaries / print preview / email fallback
  let exportType='investment';
  const emailModal=$('results-email-modal'), previewModal=$('results-preview-modal');
  const esc=s=>String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
  const pct=n=>{if(!Number.isFinite(n))return '—';const v=Number(n);return (Number.isInteger(v)?v.toFixed(0):v.toFixed(2).replace(/0+$/,'').replace(/\.$/,''))+'%'};
  function reportData(type){
    if(type==='valuation'){
      const r=calculateValuation();
      return {title:'Property Value Summary', sections:[['Property Summary',[['Property Type',propertyLabels[r.type]||'—'],['Annual NOI',r.noi?fmtCurrency(r.noi):'—'],['Cap Rate Range',r.lowCap&&r.highCap?pct(r.lowCap)+' – '+pct(r.highCap):'—']]],['Estimated Results',[['Estimated Value Range',Number.isFinite(r.lowValue)?fmtCurrency(r.lowValue)+' – '+fmtCurrency(r.highValue):'—'],['Midpoint Estimate',Number.isFinite(r.midpoint)?fmtCurrency(r.midpoint):'—']]]], disclaimer:'For informational and preliminary estimation purposes only. Results are based on user-provided NOI and selected cap-rate assumptions and do not constitute an appraisal, broker opinion of value, or guarantee of market value. Actual property value may vary based on property-specific information and market conditions. Prepared by Latitude Stone Real Estate Group for preliminary informational purposes only.'};
    }
    const r=calculateInvestment();
    return {title:'Investment Analysis Summary',sections:[['Property Overview',[['Purchase Price',r.price?fmtCurrency(r.price):'—'],['Annual NOI',r.noi?fmtCurrency(r.noi):'—'],['Purchase Cap Rate',Number.isFinite(r.cap)?pct(r.cap*100):'—']]],['Financing Assumptions',[['LTV',pct(r.ltvPct)],['Down Payment',pct(r.downPct)],['Interest Rate',pct(r.ratePct)],['Amortization',(r.amortYears||25)+' years']]],['Operating Assumptions',[['Vacancy',pct(r.vacancyPct)],['Reserves',pct(r.reservesPct)],['Management',pct(r.managementPct)] ]],['Calculation Results',[['Adjusted NOI',Number.isFinite(r.adjustedNoi)?fmtCurrency(r.adjustedNoi):'—'],['Annual Debt Service',Number.isFinite(r.annualDebt)?fmtCurrency(r.annualDebt):'—'],['Annual Cash Flow',Number.isFinite(r.cashflow)?fmtCurrency(r.cashflow):'—'],['Loan Amount',Number.isFinite(r.loan)?fmtCurrency(r.loan):'—'],['Down Payment',Number.isFinite(r.equity)?fmtCurrency(r.equity):'—'],['DSCR',Number.isFinite(r.dscr)&&r.annualDebt>0?r.dscr.toFixed(2)+'x':'—']]]],disclaimer:'For informational and preliminary analysis purposes only. Results are estimates based on user-provided information and assumptions and are not financial, lending, tax, legal, appraisal, or investment advice. Actual financing terms, lender requirements, expenses, and investment performance may vary. Users should independently verify all information before making a real estate or financing decision.'};
  }
  function reportHTML(type){const d=reportData(type),date=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});return `<div class="report-sheet"><div class="report-header"><div class="report-brand"><strong>LATITUDE STONE</strong><span>REAL ESTATE GROUP</span></div><div class="report-title"><strong>${esc(d.title)}</strong><span>${esc(date)}</span></div></div>${d.sections.map(([h,items])=>`<div class="report-section"><h4>${esc(h)}</h4><div class="report-grid">${items.map(([k,v])=>`<div class="report-item"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join('')}</div></div>`).join('')}<div class="report-disclaimer">${esc(d.disclaimer)}</div></div>`}
  function plainSummary(type){const d=reportData(type);return [d.title,'Latitude Stone Real Estate Group','',...d.sections.flatMap(([h,items])=>[h,...items.map(([k,v])=>k+': '+v),'']),d.disclaimer].join('\n')}
  function openResultsModal(modal){modal?.classList.add('open');modal?.setAttribute('aria-hidden','false');document.body.classList.add('modal-open')}
  function closeResultsModals(){[emailModal,previewModal].forEach(m=>{m?.classList.remove('open');m?.setAttribute('aria-hidden','true')});document.body.classList.remove('modal-open')}
  document.querySelectorAll('[data-results-close]').forEach(b=>b.addEventListener('click',closeResultsModals));
  document.querySelectorAll('[data-email-results]').forEach(b=>b.addEventListener('click',()=>{exportType=b.dataset.emailResults;$('results-email-form-view').hidden=false;$('results-email-confirmation').hidden=true;$('results-email-address').value='';openResultsModal(emailModal)}));
  document.querySelectorAll('[data-print-results]').forEach(b=>b.addEventListener('click',()=>{exportType=b.dataset.printResults;$('results-report-preview').innerHTML=reportHTML(exportType);openResultsModal(previewModal)}));
  $('results-email-form')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,email=$('results-email-address').value.trim();const result=await submitLead(form,exportType+'_results',{report:reportData(exportType)});if(result?.emailAccepted===true){$('results-confirm-email').textContent=email;$('results-email-form-view').hidden=true;$('results-email-confirmation').hidden=false;}});
  $('results-print-confirm')?.addEventListener('click',()=>{const html=reportHTML(exportType);const w=window.open('','_blank','width=900,height=1100');if(!w)return;w.document.write(`<!doctype html><html><head><title>Latitude Stone Results</title><style>body{font-family:Arial,sans-serif;margin:0;padding:32px;color:#17202a}.report-sheet{max-width:760px;min-height:920px;margin:auto}.report-header{display:flex;justify-content:space-between;gap:30px;padding-bottom:24px;border-bottom:1px solid #d9d2c3}.report-brand{text-align:left}.report-brand strong{display:block;letter-spacing:4px;font-size:18px;font-weight:500}.report-brand span{display:block;letter-spacing:3px;font-size:8px;color:#8b7248;margin-top:4px}.report-title{text-align:right;font-size:11px}.report-title strong{display:block;font-size:14px}.report-section{margin-top:46px}.report-section h4{font-size:12px;margin:0 0 12px;padding-bottom:8px;border-bottom:1px solid #ddd}.report-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px 22px}.report-item span{display:block;color:#69737c;font-size:9px}.report-item strong{display:block;margin-top:4px;font-size:12px}.report-disclaimer{margin-top:48px;padding-top:18px;border-top:1px solid #ddd;color:#69737c;font-size:8px;line-height:1.55}@media print{body{padding:0}.report-sheet{min-height:0}}</style></head><body>${html}<script>window.onload=()=>setTimeout(()=>window.print(),200)<\/script></body></html>`);w.document.close();});

  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(investmentModal?.classList.contains('open')) closeInvestment();
    if(valuationModal?.classList.contains('open')) closeValuation();
    if(emailModal?.classList.contains('open')||previewModal?.classList.contains('open')) closeResultsModals();
  });

  clearInvestmentResults();
  clearValuationResults();
  selectTool(investmentForm?'investment':'valuation');
})();

function showLeadConfirmation(title,message){const d=document.createElement('dialog');d.className='lead-confirm-dialog';d.innerHTML='<div class="results-confirm-icon">✓</div><h2></h2><p></p><button type="button" class="community-submit">Close</button>';d.querySelector('h2').textContent=title;d.querySelector('p').textContent=message;d.setAttribute('aria-label',title);document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();}
