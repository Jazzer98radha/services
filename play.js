// Small interactive touches. Ideas from Magic UI (magicui.design, MIT licence), written from scratch in plain JavaScript.
(()=>{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion:reduce)'),root=document.documentElement;root.classList.add('js');
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// Sand that blows when you move or scroll, then settles
const hero=$('.hero');
if(hero&&!calm.matches){
 const c=el('canvas',{className:'sand'});c.setAttribute('aria-hidden','true');hero.prepend(c);
 const g=c.getContext('2d');let w=0,h=0,wind=1.6,lift=0,px=null,py=null,sy=scrollY,seen=true,raf=0,grains=[];
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);
  grains=Array.from({length:Math.min(130,Math.round(w/9))},()=>({x:Math.random()*w,y:h*(.3+.65*Math.random()**.7),z:.35+Math.random(),a:.25+.6*Math.random(),k:Math.random()*6}))};
 const draw=t=>{raf=0;g.clearRect(0,0,w,h);const power=Math.min(1,Math.abs(wind)/1.2);
  for(const p of grains){p.x+=wind*p.z*2.2;p.y+=(Math.sin(t/700+p.k)*.35+lift*.5)*p.z;
   if(p.x>w+20)p.x=-20;if(p.x<-20)p.x=w+20;if(p.y>h)p.y=h*.3;if(p.y<h*.2)p.y=h*.95;
   g.strokeStyle=`rgba(255,214,160,${(p.a*power).toFixed(3)})`;g.lineWidth=p.z*1.3;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-wind*p.z*5-1,p.y);g.stroke()}
  wind*=.988;lift*=.93;if(Math.abs(wind)>.03&&seen&&!document.hidden)go();else g.clearRect(0,0,w,h)};
 const go=()=>{if(!raf)raf=requestAnimationFrame(draw)};
 const push=(x,y)=>{wind=Math.max(-3,Math.min(3,wind+x));lift=Math.max(-2,Math.min(2,lift+y));if(seen)go()};
 hero.addEventListener('pointermove',e=>{if(px!==null)push((e.clientX-px)*.012,(e.clientY-py)*.01);px=e.clientX;py=e.clientY});
 hero.addEventListener('pointerleave',()=>px=py=null);
 addEventListener('scroll',()=>{const d=scrollY-sy;sy=scrollY;push(Math.min(.5,Math.abs(d)*.006),-d*.01)},{passive:true});
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)go()}).observe(hero);
 new ResizeObserver(()=>{if(c.clientWidth!==w||c.clientHeight!==h){size();go()}}).observe(c);
 calm.addEventListener('change',()=>{if(calm.matches)c.remove()});
}

// A warm light that follows the pointer over the dark sections
if(matchMedia('(hover:hover)').matches)$$('.dark').forEach(s=>s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect();s.style.setProperty('--x',e.clientX-r.left+'px');s.style.setProperty('--y',e.clientY-r.top+'px')}));

// Try it: pick a job, watch the message turn into a finished draft
const demo=$('.eg');
if(demo){
 const jobs=[
  {tab:'After a visit',cap:'You say this after a visit',say:$('.say',demo).textContent,title:$('.paper h3',demo).textContent,rows:$$('.paper dl div',demo).map(d=>[...d.children].map(x=>x.textContent))},
  {tab:'A quote',cap:'You type a few details',say:"Quote for Mrs Lee, 7 Hill Street. Lounge and hallway, two coats. She has a dog. Wants to start in March.",title:'Quote for Mrs Lee, draft',rows:[['Job','Paint lounge and hallway, two coats'],['Price','$1,700, from your price list'],['Note','Dog at the house'],['To check','No exact start date yet']]},
  {tab:'A cross email',cap:'This email comes in',say:"Hi, this is the third time I've asked. When is someone coming to fix the gate? Moana",title:'Reply to Moana, draft',rows:[['Urgent','Yes, answer today'],['Draft',"Hi Moana, I'm sorry you've had to ask three times. I'll call you today with a day for the gate."],['For you','Pick a day, then call']]},
  {tab:'An invoice',cap:'You share what was agreed',say:"They agreed to $95 a visit from June. The July invoice says four visits at $85.",title:'July invoice, checked',rows:[['Agreed','$95 a visit'],['Invoiced','$85 a visit'],['Short by','$40 for the month'],['For you','Decide whether to bill it']]}];
 const caps=$$('.cap',demo),say=$('.say',demo),paper=$('.paper',demo),dl=$('dl',paper),tabs=el('div',{className:'tabs'}),again=el('button',{type:'button',className:'again',textContent:'Play it again'});
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Choose a job to try');
 const head=el('div',{className:'try-it'},el('h3',{textContent:'Try it: pick a job'}),tabs);demo.before(head);
 const beam=el('i',{className:'beam'});beam.setAttribute('aria-hidden','true');demo.append(beam);$('small',demo).append(' ',again);
 let turn=0,now=0;
 const fill=j=>{caps[0].textContent=j.cap;say.replaceChildren(j.say);$('h3',paper).textContent=j.title;dl.replaceChildren(...j.rows.map(([a,b])=>el('div',{},el('dt',{textContent:a}),el('dd',{textContent:b}))))};
 const play=async(i,move=true)=>{const me=++turn;now=i;const j=jobs[i];[...tabs.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));fill(j);demo.classList.remove('wait','send');
  if(!move||calm.matches)return;
  demo.classList.add('wait');const a=el('span'),z=el('span',{className:'rest',textContent:j.say});say.replaceChildren(a,z);
  const t0=performance.now(),long=Math.min(2200,j.say.length*16);
  for(;;){await new Promise(requestAnimationFrame);if(me!==turn)return;const n=Math.min(j.say.length,Math.ceil((performance.now()-t0)/long*j.say.length));a.textContent=j.say.slice(0,n);z.textContent=j.say.slice(n);if(n===j.say.length)break}
  demo.classList.add('send');await wait(480);if(me===turn)demo.classList.remove('wait')};
 jobs.forEach((j,i)=>{const b=el('button',{type:'button',textContent:j.tab});b.onclick=()=>play(i);tabs.append(b)});again.onclick=()=>play(now);
 // keep the space steady so nothing jumps between examples
 const steady=()=>{say.style.minHeight=paper.style.minHeight='';let a=0,b=0;const keep=now;++turn;demo.classList.remove('wait','send');for(const j of jobs){fill(j);a=Math.max(a,say.offsetHeight);b=Math.max(b,paper.offsetHeight)}fill(jobs[keep]);say.style.minHeight=a+'px';paper.style.minHeight=b+'px'};
 play(0,false);let wide=0;const fit=()=>{if(demo.clientWidth!==wide){wide=demo.clientWidth;steady()}};document.fonts.ready.then(()=>{wide=0;fit()});addEventListener('resize',fit);
 const first=new IntersectionObserver(([e])=>{if(e.isIntersecting){first.disconnect();if(turn<4&&now===0)play(0)}},{threshold:.7});document.fonts.ready.then(()=>first.observe(demo));
}

// Sample posts: swap between them without the page jumping
const sampler=$('.sampler');
if(sampler){
 const looks=$$('.look',sampler),tabs=el('div',{className:'tabs'});tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Choose a sample');sampler.classList.add('on');
 const show=k=>{looks.forEach((x,i)=>x.hidden=i!==k);[...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k))};let now=0;
 looks.forEach((x,i)=>{const b=el('button',{type:'button',textContent:x.dataset.tab});b.setAttribute('aria-controls',x.id);b.onclick=()=>show(now=i);tabs.append(b)});$('.head',sampler).append(tabs);
 const steady=()=>{sampler.style.minHeight='';let h=0;looks.forEach((x,i)=>{show(i);h=Math.max(h,sampler.offsetHeight)});show(now);sampler.style.minHeight=h+'px'};
 show(0);let wide=0;const fit=()=>{if(sampler.clientWidth!==wide){wide=sampler.clientWidth;steady()}};document.fonts.ready.then(()=>{wide=0;fit()});addEventListener('resize',fit);
}

// How many working days admin takes
const hours=$('#hours');let told=false;
if(hours){
 const sky=$('#days'),out=$('#total'),said=$('#hours-now');[[24,29],[30,36],[36,43]].forEach(([n,r])=>{for(let i=0;i<n;i++){const d=el('i'),a=i/n*2*Math.PI;d.style.left=50+r*Math.sin(a)+'%';d.style.top=50-r*Math.cos(a)+'%';sky.append(d)}});let shown=0,raf=0;
 const set=()=>{const n=+hours.value,days=n*6;said.textContent=n+(n===1?' hour':' hours')+' a week';hours.setAttribute('aria-valuetext',`${said.textContent}, about ${days} working days a year`);hours.style.setProperty('--at',(n-1)/14*100+'%');
  [...sky.children].forEach((d,i)=>d.classList.toggle('on',i<days));cancelAnimationFrame(raf);
  if(calm.matches){shown=days;out.textContent=days;return}
  const from=shown,t0=performance.now(),step=t=>{const k=Math.min(1,Math.max(0,(t-t0)/420));shown=from+(days-from)*(1-(1-k)**3);out.textContent=Math.round(shown);if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)};
 hours.addEventListener('input',()=>{told=true;set();write()});shown=hours.value*6;out.textContent=shown;set();
}

// Pick a job and the message writes itself
const box=$('#message');let edited=false,pick='';
const links=()=>{const body=encodeURIComponent(box.value);$('#send').href=`mailto:jarrodsingh@xtra.co.nz?subject=${encodeURIComponent('Free 30-minute chat')}&body=${body}`;$('#text').href=`sms:+64278199056?&body=${body}`};
function write(){if(!box)return;if(!edited)box.value=`Hi Jarrod,\n\n${pick||"I'd like some help with my admin."}${told?` Admin takes me about ${$('#hours-now').textContent}.`:''} Could we set up a free chat?\n\nThanks`;links()}
if(box){
 $('.builder').hidden=false;const chips=$$('.builder .chips button'),note=$('#copied-note');
 chips.forEach(b=>b.onclick=()=>{const off=b.getAttribute('aria-pressed')==='true';chips.forEach(x=>x.setAttribute('aria-pressed',x===b&&!off));pick=off?'':b.dataset.say;
  if(edited&&!off){box.value=box.value.trimEnd()+'\n\n'+pick;links()}else write()});
 box.addEventListener('input',()=>{edited=box.value.trim()!=='';links()});
 $('#copy-message').onclick=async()=>{try{await navigator.clipboard.writeText(box.value);note.textContent='Copied. Paste it into an email or a text.'}catch{box.select();note.textContent='Select the message and copy it.'}};
 write();
}

// Look at the flyer up close
const shots=$$('a.zoom');
if(shots.length&&window.HTMLDialogElement){
 const img=el('img',{alt:''}),sides=shots.map(a=>el('button',{type:'button',textContent:a.dataset.side})),x=el('button',{type:'button',textContent:'Close',className:'shut'}),d=el('dialog',{className:'big'},el('div',{className:'bar'},...sides,x),img);
 d.setAttribute('aria-label','Flyer, full size');document.body.append(d);
 const show=i=>{img.src=shots[i].href;img.alt=$('img',shots[i]).alt;sides.forEach((s,k)=>s.setAttribute('aria-pressed',k===i));d.scrollTop=0};
 shots.forEach((a,i)=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(i);d.showModal()}));sides.forEach((s,i)=>s.onclick=()=>show(i));
 x.onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
}

// On phones, examples open with a tap
$$('.jobs.pairs .ex').forEach((p,i)=>{p.id='ex'+i;p.classList.add('fold');const b=el('button',{type:'button',className:'more-ex',textContent:'Show an example'});b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',p.id);
 b.setAttribute('aria-label','Show an example: '+$('h3',p.parentElement).textContent);
 b.onclick=()=>{const open=p.classList.toggle('open');b.setAttribute('aria-expanded',open);b.textContent=open?'Hide the example':'Show an example';b.setAttribute('aria-label',b.textContent+': '+$('h3',p.parentElement).textContent)};p.before(b)});

// What's bothering you about AI
const worries=$$('.worry button'),answers=$$('.worry article');
if(worries.length){const show=k=>{worries.forEach((x,i)=>x.setAttribute('aria-pressed',i===k));answers.forEach((x,i)=>x.hidden=i!==k)};
 worries.forEach((x,i)=>x.addEventListener('click',()=>{show(i);if(innerWidth<760)answers[i].scrollIntoView({block:'nearest'})}));show(0)}

// Five slow breaths
const ring=$('.ring'),start=$('#breathe');
if(ring&&start){
 const word=$('span',ring),count=$('#count');let run=0;start.hidden=false;
 const stop=msg=>{run++;ring.classList.remove('in','out');word.textContent='Ready?';count.textContent=msg;start.textContent=msg?'Go again':'Start'};
 start.onclick=async()=>{if(start.textContent==='Stop')return stop('');const me=++run;start.textContent='Stop';
  for(let i=1;i<=5;i++){count.textContent=`Breath ${i} of 5`;word.textContent='Breathe in';ring.classList.remove('out');ring.classList.add('in');await wait(4000);if(me!==run)return;
   word.textContent='Breathe out';ring.classList.remove('in');ring.classList.add('out');await wait(6000);if(me!==run)return}
  stop("That's five. Nicely done.")};
}
})();
