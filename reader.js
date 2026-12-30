'use strict';
const $=q=>document.querySelector(q),root=document.documentElement, params=new URLSearchParams(location.search);
let zh=params.get('lang')==='zh',dark=params.get('mode')==='dark';
const word=(en,cn)=>zh?cn:en;
const demo=$('.lab').dataset.demo;
let a=1,b=1,group=4,people=false;
function label(x){return x>0?'+1':'−1'}
function render(){
 let picture='',message='';
 const colors=['#4673dc','#9771d7','#13988d','#df9865'];
 const line=(x1,y1,x2,y2,c='var(--muted)',w=1)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>';
 const dot=(x,y,c,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const text=(x,y,v,c='var(--ink)',size=17)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'">'+v+'</text>';
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="4"/>';
 let height=180;
 if(demo==='probe'){
  [a,b].forEach((v,i)=>{
   let x=117+206*i,c=colors[i];
   picture+=box(x-60,8,120,47,c)+text(x,39,'x'+(i?'₂':'₁')+' = '+label(v),'white',22);
   picture+=line(x,55,x,97,c,2)+dot(x,97,c,4);
   picture+=text(x,123,i?word('Probe','探针输出'):word('Model','原模型输出'))+text(x,160,label(v),'var(--ink)',29);
  });
  message=a===b?word('Same prediction. Each classifier reads a different copy of the label.','预测一致。两个分类器各自读取了标签的一份副本。'):word('Different predictions. This pair never appeared in the original examples.','预测不同。这对坐标在原始样本中从未出现过。');
 } else if(demo==='residual'){
  const angle=Number($('#angle').value),r=angle*Math.PI/180;
  const score=.2+.3*Math.cos(r),x=265+104*Math.cos(r),y=153-104*Math.sin(r);
  $('#degrees').textContent=angle+'°';height=210;
  picture+=line(195.67,32,195.67,183,'var(--muted)',1.6)+text(195.67,21,'x = 0');
  picture+=line(40,153,403,153)+text(408,159,'x');
  picture+='<path d="M161 153 A104 104 0 0 1 369 153" fill="none" stroke="var(--muted)" stroke-dasharray="4 5"/>';
  picture+=line(265,153,x,y,colors[0],2.5)+dot(265,153,'var(--ink)')+dot(x,y,colors[0],8)+text(265,190,word('Original','原始状态'));
  message=word('Score: ','当前分数：')+score.toFixed(3)+word('  ·  Squared error: 0.09  ·  ','  ·  平方误差：0.09  ·  ')+(score>0?word('Positive','正类'):word('Negative','负类'));
 } else if(demo==='timing'){
  height=217;
  for(let i=0;i<2;i++){
   const pos=i?3:1,c=colors[i],y=16+i*103;
   picture+=text(18,y+26,i?'B':'A');
   for(let k=0;k<8;k++){
    picture+=box(45+k*47,y,44,37,k===pos?c:'var(--bg)')+text(67+k*47,y+25,k===pos?1:0,k===pos?'white':'var(--text)');
   }
   for(let j=0;j<8;j+=group){
    let avg=pos>=j&&pos<j+group?1/group:0;
    picture+=line(47+j*47,y+47,39+(j+group)*47,y+47,c,3)+text(43+(j+group/2)*47,y+74,avg);
   }
  }
  message=group<4?word('Different encodings. The pulses fall in different groups.','编码不同。两个脉冲落在不同的组。'):word('Identical encodings. The average loses the position of the pulse.','编码相同。取均值丢掉了脉冲在组内的位置。');
 }else{
  height=267;let correct=0,total=0;
  for(let i=0;i<6;i++){
   let y=11+i*34;
   picture+=text(42,y+18,'ABCDEF'[i]+'  ·  '+(i%2));
   for(let j=0;j<4;j++){
    let test=people?i>=4:j===3;
    picture+=box(86+j*83,y,75,24,test?colors[1]:colors[0]);
    if(test){total++;if(!people||i%2===0)correct++}
   }
  }
  picture+=dot(85,238,colors[0])+text(135,244,word('Train','训练'))+dot(275,238,colors[1])+text(325,244,word('Test','测试'));
  message=word('Identity lookup: ','按编号查表：')+correct+'/'+total+' = '+(100*correct/total)+'%'+word(' correct. ',' 正确。')+(people?word('E and F are new. Both receive 0.','E 和 F 都没见过，统一猜 0。'):word('Every test participant was seen in training.','每名测试被试都在训练时出现过。'));
 }
 $('.plot').innerHTML='<svg viewBox="0 0 440 '+height+'" xmlns="http://www.w3.org/2000/svg">'+picture+'</svg>';
 $('.outcome').textContent=message;
 document.querySelectorAll('[data-key]').forEach(el=>{
  if(demo==='timing'||demo==='transfer')el.setAttribute('aria-pressed',String(el.dataset.key===(demo==='timing'?String(group):people?'people':'windows')));
 });
}
function update(){
 root.lang=zh?'zh-CN':'en';root.classList.toggle('dark',dark);
 $('#theme').setAttribute('aria-pressed',String(dark));
 document.title=$('h1 [lang="'+root.lang+'"]').innerText+' · Chenyu Zhang';
 document.querySelectorAll('a[href*=".html"]').forEach(el=>{
  const href=el.getAttribute('href'),file=href.split(/[?#]/)[0];
  el.setAttribute('href',file+'?lang='+(zh?'zh':'en')+'&mode='+(dark?'dark':'light')+(el.hash||''));
 });
 render();
}
$('#language').onclick=()=>{zh=!zh;update()};
$('#theme').onclick=()=>{dark=!dark;update()};
document.querySelectorAll('[data-key]').forEach(el=>el.onclick=()=>{
 const k=el.dataset.key;
 if(k==='reset'){a=1;b=1}else if(k==='a')a=-a;else if(k==='b')b=-b;else if(demo==='timing')group=Number(k);else people=k==='people';
 render();
});
if($('#angle'))$('#angle').oninput=render;
update();
