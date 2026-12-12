{
const $=id=>document.getElementById(id);
const fmt=v=>v.toFixed(2);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* dates from today, in the app's formats */
const now=new Date(),mm=String(now.getMonth()+1).padStart(2,'0');
const mname=now.toLocaleString('en-US',{month:'long'})+', '+now.getFullYear();
document.querySelectorAll('.mname').forEach(e=>e.textContent=mname);
const day=n=>String(Math.max(1,Math.min(now.getDate(),n))).padStart(2,'0')+'.'+mm;
document.querySelectorAll('.d1').forEach(e=>e.textContent=day(now.getDate()));
document.querySelectorAll('.d2').forEach(e=>e.textContent=day(now.getDate()-3));
document.querySelectorAll('.d3').forEach(e=>e.textContent=day(now.getDate()-6));
const fd=$('fDate'); if(fd) fd.textContent=now.getDate()+' '+now.toLocaleString('en-US',{month:'short'})+' '+now.getFullYear();

/* pricing: switchable Free/Pro card on mobile (both shown side by side on desktop via CSS) */
const planGrid=$('planGrid'),planBtns=[...document.querySelectorAll('[data-plan-btn]')];
if(planGrid&&planBtns.length){
  const toggle=document.querySelector('.planToggle'); if(toggle) toggle.hidden=false;
  const setPlan=p=>{planGrid.dataset.plan=p;planBtns.forEach(b=>{const on=b.dataset.planBtn===p;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})};
  planBtns.forEach(b=>b.addEventListener('click',()=>setPlan(b.dataset.planBtn)));
  setPlan('pro');
}

/* sticky header hairline */
const bar=$('bar');
if(bar) addEventListener('scroll',()=>bar.classList.toggle('scrolled',scrollY>8),{passive:true});

/* hero: random balance 500-10000 per visit (income = balance + actual expenses); the static
   HTML numbers are only the no-JS fallback. Counts up once when first seen, then settles. */
const hp=$('heroPhone'),hBal=$('hBal'),hInc=$('hInc');
if(hp&&hBal){
  const ACTUAL=3016.32;
  const final=Math.round((500+Math.random()*9500)*100)/100;
  if(hInc) hInc.textContent='+'+fmt(final+ACTUAL);
  hBal.dataset.value=String(final);
  if(reduce){ hBal.textContent=fmt(final); }
  else{
  hBal.textContent=fmt(0);
  let done=false;
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting && !done){
      done=true; hp.classList.add('on');
      const t0=performance.now(),step=t=>{const k=Math.min(1,(t-t0)/1200);hBal.textContent=fmt(final*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);else setTimeout(()=>hp.classList.remove('on'),1600)};
      requestAnimationFrame(step); io.disconnect();
    }
  }),{threshold:.4});
  io.observe(hp);
  }
}

/* scenes loop while visible (they restart themselves), pause off-screen */
const scenes=[...document.querySelectorAll('.scene')];
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('play',e.isIntersecting&&!reduce)),{threshold:.3});
  scenes.forEach(s=>io.observe(s));
}

/* add-expense loop: tap a suggested store (random per load), suggestions collapse, type amount */
const fS=$('fStore'),fA=$('fAmt'),sugg=$('sugg'),addBtn=$('addBtn'),addScene=$('addScene');
if(fS&&fA&&sugg&&addScene){
  const stores=[["Super Valu","23.80"],["Lidl","12.45"],["Tesco","31.06"]];
  const [pick,amt]=stores[Math.floor(Math.random()*stores.length)];
  const chip=[...sugg.querySelectorAll('.chip')].find(c=>c.textContent===pick);
  const caret='<span class="caret"></span>';
  const set=(el,txt,ph,active)=>{el.innerHTML=txt?txt.replace(/&/g,'&amp;').replace(/</g,'&lt;')+(active?caret:''):(active?caret:'')+'<span class="ph">'+ph+'</span>'};
  const finalState=()=>{set(fS,pick,'Description',false);set(fA,amt,'Amount',false);if(chip)chip.classList.add('on');sugg.classList.add('gone')};
  let runId=0;
  const loop=async(my)=>{
    if(reduce){finalState();return}
    while(my===runId){
      if(!addScene.classList.contains('play')){finalState();await sleep(500);continue}
      if(chip)chip.classList.remove('on'); sugg.classList.remove('gone'); set(fS,'','Description',true); set(fA,'','Amount',false); await sleep(1300); if(my!==runId)return;
      if(chip){chip.classList.add('tap','on'); await sleep(180); chip.classList.remove('tap')}
      set(fS,pick,'Description',false); await sleep(350); if(my!==runId)return;
      sugg.classList.add('gone'); set(fA,'','Amount',true); await sleep(650);
      for(let i=1;i<=amt.length;i++){set(fA,amt.slice(0,i),'Amount',true); await sleep(200); if(my!==runId)return}
      set(fA,amt,'Amount',false); await sleep(500);
      if(addBtn){addBtn.classList.add('flash'); await sleep(220); addBtn.classList.remove('flash')}
      await sleep(1900);
    }
  };
  finalState(); loop(runId);
}

/* sticky download bar: show after the hero CTA scrolls away, hide over the final CTA / footer */
const sticky=$('stickyCta'),heroCta=$('heroCta'),finalCta=$('finalCta');
if(sticky&&heroCta&&'IntersectionObserver' in window){
  let pastHero=false,atFinal=false;
  const render=()=>sticky.classList.toggle('show',pastHero&&!atFinal);
  new IntersectionObserver(es=>es.forEach(e=>{pastHero=!e.isIntersecting;render()}),{rootMargin:'-80px 0px 0px 0px'}).observe(heroCta);
  const tail=finalCta||document.querySelector('footer');
  if(tail) new IntersectionObserver(es=>es.forEach(e=>{atFinal=e.isIntersecting;render()}),{threshold:.15}).observe(tail);
  if(reduce) render();
}
}
