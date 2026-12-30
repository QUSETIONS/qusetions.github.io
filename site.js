'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,bar=$('header');
let zh=false, dark=false;
function save(key,value){try{localStorage.setItem('cz-'+key,value)}catch{}}
try{zh=localStorage.getItem('cz-language')==='zh'; dark=localStorage.getItem('cz-theme')==='dark'}catch{}
const preferences=new URLSearchParams(location.search);
if(preferences.has('lang'))zh=preferences.get('lang')==='zh';
if(preferences.has('mode'))dark=preferences.get('mode')==='dark';
function menu(show){bar.classList.toggle('open',show);$('#menu').setAttribute('aria-expanded',String(show))}
$('#menu').onclick=()=>menu(!bar.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){menu(false);$('#menu').focus()}});
function mark(){
 let active='about';
 for(const s of document.querySelectorAll('.block'))if(s.getBoundingClientRect().top<=135)active=s.id;
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4){
  const target=document.getElementById(location.hash.slice(1));
  active=target && target.getBoundingClientRect().top>=60 ? target.id : 'projects';
 }
 document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#'+active;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',mark,{passive:true});addEventListener('hashchange',mark);addEventListener('resize',mark);
const canvas=$('canvas'),ctx=canvas.getContext('2d');
const names=[['Latent manifold','潜在流形'],['Feature clusters','特征簇'],['Lorenz attractor','洛伦兹吸引子']];
let mode=0, yaw=0, pitch=0, points=[], seed=1, drag=null, frame=0;
const {cos,sin,PI}=Math, tau=2*PI;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function noise(){return rand()+rand()+rand()+rand()-2}
function make(){
 points=[];seed=1251;
 if(mode===0){
  // A thickened torus knot, sampled along a family of twisting elliptical sections.
  for(let i=0;i<390;i++){
   const t=tau*i/390, a=sin(t)+2*sin(2*t),b=cos(t)-2*cos(2*t),c=-1.12*sin(3*t);
   const dx=cos(t)+4*cos(2*t),dy=-sin(t)+4*sin(2*t),dz=-3.36*cos(3*t);
   const h=Math.hypot(dx,dy),l=Math.hypot(h,dz);
   for(let j=0;j<79;j++){
    let v=tau*j/79, w=.83+.24*cos(3*t+.5),r=.96+.025*noise(),m=t*1.5+.4;
    const dust=rand()<.105;
    if(dust)r+=Math.abs(noise())*.66;
    let u=w*r*(cos(v)*cos(m)-.46*sin(v)*sin(m)),s=w*r*(cos(v)*sin(m)+.46*sin(v)*cos(m));
    points.push([a-u*dy/h-s*dz*dx/h/l,b+u*dx/h-s*dz*dy/h/l,c+s*h/l,dust?.26:.62+.24*cos(v),dust?.63:.71+.3*rand()]);
   }
  }
 }else if(mode===1){
  for(let i=0;i<16400;i++){
   const k=i%6,t=k*tau/6,x=noise(),y=noise(),z=noise(),a=cos(t),b=sin(t);
   points.push([2.35*a+.95*x*b+.48*y*a,1.45*b+.83*x*a-.57*y*b,.7*sin(3*t+1)+z*.7,.42+rand()*.55,.67+rand()*.74]);
  }
 }else{
  let x=.12,y=1,z=1;
  for(let i=0;i<22500;i++){
   const dt=.004;[x,y,z]=[x+10*(y-x)*dt,y+(x*(28-z)-y)*dt,z+(x*y-8*z/3)*dt];
   if(i>600)points.push([x/6,(z-25)/7,y/9,.48+.26*sin(i/300),.72+rand()*.39]);
  }
 }
}
function draw(){
 frame=0;
 const W=550,H=380;
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 ctx.clearRect(0,0,W,H);
 const ax=pitch+[.72,.23,.04][mode],ay=yaw+[.11,.05,-.42][mode],az=[-.29,-.19,-.12][mode];
 const ca=cos(ax),sa=sin(ax),cb=cos(ay),sb=sin(ay),cc=cos(az),sc=sin(az);
 const buckets=Array.from({length:52},()=>[]);let minX=10,maxX=-10,minY=10,maxY=-10;
 for(const [x,y,z,alpha,r] of points){
  const a=x*cb+z*sb,b=z*cb-x*sb,e=y*ca-b*sa,f=b*ca+y*sa;
  const u=a*cc-e*sc,v=e*cc+a*sc;
  minX=Math.min(minX,u);minY=Math.min(minY,v);maxX=Math.max(maxX,u);maxY=Math.max(maxY,v);
  const d=Math.max(0,Math.min(12,Math.floor(f*1.85+6.5)));
  buckets[4*d+Math.min(3,Math.floor(alpha*4))].push([u,v,r]);
 }
 const scale=Math.min(542/(maxX-minX),371/(maxY-minY));
 const sx=Math.min(1.23,541/(maxX-minX)/scale)*scale,sy=scale;
 for(let k=0;k<buckets.length;k++){
  const dep=Math.floor(k/4)/12;
  ctx.fillStyle=dark?'hsl('+(208+19*dep)+' 98% '+(80-15*dep)+'%)':'hsl('+(213+17*dep)+' 81% '+(69-23*dep)+'%)';
  ctx.globalAlpha=(.1+.19*(k%4))*(.63+dep*.5);
  ctx.beginPath();
  for(const [x,y,r] of buckets[k]){
   const px=275+(x-(minX+maxX)/2)*sx,py=189+(y-(minY+maxY)/2)*sy,rad=r*(.8+dep*.42);
   ctx.moveTo(px+rad,py);ctx.arc(px,py,rad,0,tau);
  }
  ctx.fill();
 }
 ctx.globalAlpha=1;
}
function label(){
 $('#caption').innerHTML='<b>Fig. 0'+(mode+1)+'</b>'+names[mode][+zh];
 canvas.title=zh?'拖动旋转 · 数学示意图，非实验结果':'Drag to rotate · Mathematical illustration, not experimental data';
 canvas.setAttribute('aria-label',names[mode][+zh]+' — '+canvas.title);
}
function select(delta){mode=(mode+delta+3)%3;yaw=pitch=0;label();make();draw()}
function update(){
 document.querySelectorAll('.note-link').forEach(link=>{
  link.setAttribute('href',link.getAttribute('href').split('?')[0]+'?lang='+(zh?'zh':'en')+'&mode='+(dark?'dark':'light'));
 });
 root.lang=zh?'zh-CN':'en';root.classList.toggle('dark',dark);
 document.title=zh?'张晨钰 · 表征学习与可解释性':'Chenyu Zhang · Representation Learning & Interpretability';
 $('#theme').setAttribute('aria-pressed',String(dark));label();mark();
}
$('#prev').onclick=()=>select(-1);$('#next').onclick=()=>select(1);
$('#language').onclick=()=>{zh=!zh;save('language',zh?'zh':'en');update()};
$('#theme').onclick=()=>{dark=!dark;save('theme',dark?'dark':'light');update();draw()};
canvas.onpointerdown=e=>{if(e.button!==0)return;drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.009;pitch=drag[3]+(e.clientY-drag[1])*.009;if(!frame)frame=requestAnimationFrame(draw)};
canvas.onlostpointercapture=()=>{drag=null};
update();select(0);
// file:// origins may not grant download permission to a sibling file.
const citation=document.querySelector('.pubbuttons a[download]');
if (location.protocol==='file:') {
 citation.download='isbi.bib';
 citation.href=URL.createObjectURL(new Blob([document.querySelector('.pubbuttons pre').textContent+'\n'],{type:'application/octet-stream'}));
}
