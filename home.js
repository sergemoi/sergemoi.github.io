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
$('fDate').textContent=now.getDate()+' '+now.toLocaleString('en-US',{month:'short'})+' '+now.getFullYear();

/* hero: random balance 500..10000 on each page load; actual expenses fixed at 3016.32, income = balance + actual */
const ACTUAL=3016.32;
const balance=Math.round((500+Math.random()*9500)*100)/100;
const income=Math.round((balance+ACTUAL)*100)/100;
const hp=$('heroPhone'),slogan=$('slogan'),hBal=$('hBal'),hbc=hp.querySelector('.bc');
$('hInc').textContent='+'+fmt(income);
let popped=false,raf=0;
const countUp=()=>{cancelAnimationFrame(raf);const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/1300);hBal.textContent=fmt(balance*(1-Math.pow(1-k,3)));if(k<1)raf=requestAnimationFrame(step);else slogan.classList.add('said')};raf=requestAnimationFrame(step)};
if(reduce){hBal.textContent=fmt(balance);slogan.classList.add('said')}
else{
  /* in place on load; pops out and counts while the card sits in the upper half of the screen; settles back once scrolled past */
  hBal.textContent=fmt(0);
  const check=()=>{const r=hbc.getBoundingClientRect(),c=(r.top+r.bottom)/2/innerHeight,want=c>.1&&c<.55;
    if(want!==popped){popped=want;hp.classList.toggle('on',want);if(want)countUp()}};
  addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check();
}

/* scenes play only while visible */
const scenes=[...document.querySelectorAll('.scene')];
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('play',e.isIntersecting&&!reduce)),{threshold:.35});
  scenes.forEach(s=>io.observe(s));
}

/* add-expense loop: tap a suggested store (random per page load), suggestions collapse, type the amount */
const stores=[["Super Valu","23.80"],["Lidl","12.45"],["Tesco","31.06"]];
const [pick,amt]=stores[Math.floor(Math.random()*stores.length)];
const fS=$('fStore'),fA=$('fAmt'),sugg=$('sugg'),addBtn=$('addBtn'),addScene=$('addScene');
const chip=[...sugg.querySelectorAll('.chip')].find(c=>c.textContent===pick);
const caret='<span class="caret"></span>';
const set=(el,txt,ph,active)=>{el.innerHTML=txt?txt.replace(/&/g,'&amp;').replace(/</g,'&lt;')+(active?caret:''):(active?caret:'')+'<span class="ph">'+ph+'</span>'};
const finalState=()=>{set(fS,pick,'Description',false);set(fA,amt,'Amount',false);chip.classList.add('on');sugg.classList.add('gone')};
const addLoop=async()=>{
  if(reduce){finalState();return}
  for(;;){
    if(!addScene.classList.contains('play')){finalState();await sleep(400);continue}
    chip.classList.remove('on');sugg.classList.remove('gone');set(fS,'','Description',true);set(fA,'','Amount',false);await sleep(1300);
    chip.classList.add('tap','on');await sleep(180);chip.classList.remove('tap');
    set(fS,pick,'Description',false);await sleep(350);
    sugg.classList.add('gone');set(fA,'','Amount',true);await sleep(650);
    for(let i=1;i<=amt.length;i++){set(fA,amt.slice(0,i),'Amount',true);await sleep(200)}
    set(fA,amt,'Amount',false);await sleep(500);
    addBtn.classList.add('flash');await sleep(220);addBtn.classList.remove('flash');await sleep(1900);
  }
};
finalState();addLoop();

/* carousel dots */
const car=$('car'),dots=$('dots'),items=[...car.children];
dots.innerHTML=items.map(()=>'<i></i>').join('');
const ds=[...dots.children];
const sync=()=>{const c=car.scrollLeft+car.clientWidth/2;let best=0,bd=1e9;items.forEach((it,i)=>{const d=Math.abs(it.offsetLeft-car.offsetLeft+it.clientWidth/2-c);if(d<bd){bd=d;best=i}});ds.forEach((d,i)=>d.classList.toggle('on',i===best))};
car.addEventListener('scroll',()=>requestAnimationFrame(sync),{passive:true});
sync();

/* pricing */
const rows=[["Months per year","3","Unlimited"],["Categories per month","3","15"],["Transactions per category","10","100"],["Recurring templates","3","10"]];
$('rows').innerHTML=rows.map(([l,f,p])=>`<tr><td>${l}</td><td class="free">${f}</td><td class="pro">${p}</td></tr>`).join('');
const plans=$('plans');
plans.querySelectorAll('.toggle button').forEach(b=>b.onclick=()=>{plans.dataset.plan=b.dataset.p;plans.querySelectorAll('.toggle button').forEach(x=>x.classList.toggle('on',x===b))});

/* sticky bar edge */
const bar=$('bar');
addEventListener('scroll',()=>bar.classList.toggle('scrolled',scrollY>8),{passive:true});
}
