'use strict';
const paperIds=['ivory','ink','kraft','cobalt'];
const paperNames=['Crumpled ivory','Charcoal','Kraft paper','Cobalt'];
const frameNames={
  none:'None',print:'Instant print',rip:'Torn paper',deckle:'Ripped cutout',
  strip:'Torn strip',torn:'Torn top',film:'35 mm film',stamp:'Postage stamp',
  circle:'Oval',heart:'Heart',burst:'Starburst',arch:'Arch',ticket:'Ticket'
};

function paperOptions(panel){
  panel.append(el('h3','','Paper textures'));
  const swatches=el('div','grid');
  paperIds.forEach((id,i)=>{
    const b=button(paperNames[i],()=>commit(()=>{doc.paper=id;delete doc.gradient}),null,'','border');
    const im=el('img');im.src=imgs[id].src;im.alt=paperNames[i];b.append(im);swatches.append(b);
  });
  panel.append(swatches);
  if(doc.paper)panel.append(button('Remove paper',()=>commit(()=>delete doc.paper),null,'Remove paper','border'));
}
function paintBackground(c,d,index){
  if(d.gradient){
    let grad=c.createLinearGradient(0,0,d.n*W,d.h);
    grad.addColorStop(0,d.bg);grad.addColorStop(1,d.gradient);
    c.fillStyle=grad;
  }else c.fillStyle=d.bg;
  c.fillRect(index*W,0,W,d.h);
  if(d.paper&&paperIds.includes(d.paper)){
    c.save();
    if(index%2){c.translate((2*index+1)*W,0);c.scale(-1,1)}
    c.drawImage(imgs[d.paper],index*W,0,W,d.h);
    c.restore();
  }
}
// A deterministic multi-scale profile keeps every tear aligned across export seams.
function tear(t,seed){
  let v=0;
  for(let i=0;i<7;i++){
    const u=t*5*(2**i)+seed*97;
    const n=Math.floor(u);
    const rnd=j=>{const mix=Math.sin(j*158.73+seed*70.81+i*15.57)*43758.5453;return (mix-Math.floor(mix))*2-1};
    const q=u-n;
    v+=((1-q)*rnd(n)+q*rnd(n+1))*Math.pow(.68,i);
  }
  return v;
}
const edgeCache=new Map();
function tornPath(w,h,frame,pad=0,edgeSeed=0){
  const key=[w,h,frame,pad,edgeSeed].join('/');
  if(edgeCache.has(key))return edgeCache.get(key);
  if(edgeCache.size>95)edgeCache.clear();
  const path=new Path2D(),size=Math.min(w,h);
  for(let side=0;side<4;side++){
    const rough=frame!=='strip'||side%2===0;
    const distance=side%2?h:w;
    const steps=rough?Math.min(700,Math.ceil(distance/2.1)):1;
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      const jagged=rough?(frame==='deckle'?.023:.013)*size*tear(t,side+4):0;
      const fiber=rough?Math.sin(j*930.73+side+edgeSeed)*size*.0035:0;
      const depth=(rough?size*(frame==='deckle'?.057:.034):0)+jagged+fiber+pad;
      const u=pad+t*(distance-2*pad);
      const x=[u,w-depth,w-u,depth][side],y=[depth,u,h-depth,h-u][side];
      if(side===0&&j===0)path.moveTo(x,y);else path.lineTo(x,y);
    }
  }
  path.closePath();
  edgeCache.set(key,path);return path;
}
function shadow(c,k){
  c.shadowColor='#160e0e49';c.shadowOffsetY=10*k;c.shadowBlur=18*k;
}
function clipFrame(c,l,pad,iw,ih){
  const {frame:f,w,h}=l;
  const k=Math.hypot(c.getTransform().a,c.getTransform().b);
  if(['rip','strip','deckle'].includes(f)){
    c.save();shadow(c,k);c.fillStyle='#fffdf5';c.fill(tornPath(w,h,f));
    c.restore();c.clip(tornPath(w,h,f,Math.min(w,h)*.015,2));return;
  }
  if(f==='film'||f==='stamp'){
    c.save();shadow(c,k);
    c.fillStyle=f==='film'?'#171412':'#fffcf3';
    c.beginPath();c.rect(0,0,w,h);
    if(f==='stamp'){
      const size=Math.min(w,h)/21;
      for(let i=0;i<=Math.ceil(w/size);i++)for(const y of [0,h]){
        c.moveTo(i*size+size*.34,y);c.arc(i*size,y,size*.34,0,Math.PI*2);
      }
      for(let i=1;i*size<h-size*.6;i++)for(const x of [0,w]){
        c.moveTo(x+size*.34,i*size);c.arc(x,i*size,size*.34,0,Math.PI*2);
      }
    }
    c.fill('evenodd');c.restore();
    if(f==='film'){
      c.save();c.fillStyle='#f5edd4';
      for(let i=0;i<12;i++)for(let y of [h*.022,h*.94]){
        c.beginPath();c.roundRect((i+.235)*w/12,y,w*.043,h*.036,4);c.fill()
      }
      c.restore()
    }
  }
  c.beginPath();
  if(f==='torn'){
    c.moveTo(0,h);
    for(let i=0;i<=400;i++)c.lineTo(i*w/400,26+10*tear(i/400,7));
    c.lineTo(w,h);
  }else if(f==='circle')c.ellipse(w/2,h/2,w/2,h/2,0,0,7);
  else if(f==='arch'){
    c.moveTo(0,h);c.lineTo(0,h*.45);c.bezierCurveTo(0,-h*.15,w,-h*.15,w,h*.45);c.lineTo(w,h);
  }else if(f==='heart'){
    c.moveTo(w*.5,h);
    c.bezierCurveTo(-w*.5,h*.27,w*.24,-h*.32,w*.5,h*.19);
    c.bezierCurveTo(w*.76,-h*.32,w*1.5,h*.27,w*.5,h);
  }else if(f==='burst'){
    for(let i=0;i<32;i++){
      const a=Math.PI*i/16,r=i%2?.375:.5;
      c.lineTo(w*(.5+r*Math.cos(a)),h*(.5+r*Math.sin(a)));
    }
  }else if(f==='ticket'){
    c.rect(0,0,w,h);
    for(let x of [0,w]){c.moveTo(x+45,h/2);c.arc(x,h/2,45,0,Math.PI*2)}
    c.clip('evenodd');return;
  }else c.rect(pad,pad,iw,ih);
  c.clip()
}

function paperTemplates(ids){
  // Coordinates are measured on a three-slide, 3240 by 1350 canvas.
  const pic=(i,x,y,w,h,angle,frame)=>photo(ids[i%ids.length],x,y,w,h,angle,frame);
  const title=(s,x,y,w,h,c,a=0,font='DM')=>textLayer(s,x,y,w,h,font,c,a);
  const tape=(x,y,a,c='#e6d1a4')=>sticker('Tape',x,y,275,87,c,a);
  const mark=(s,x,y,size,c,a=0)=>sticker(s,x,y,size,size,c,a);
  const white='#fffdf5',red='#ff4021',yellow='#ffdc32',black='#191917',blue='#2345e5',pink='#ffb5d7';
  const pack=(name,paper,layers,bg=white)=>({...blank(),name,paper,bg,layers});
  const torn=pack('Ripped paper','ivory',[
    pic(0,1100,521,2480,1190,-5,'deckle'),
    pic(1,2610,954,1570,1090,7,'rip'),
    pic(4,2670,470,880,799,9,'print'),tape(2700,75,-15),
    pic(2,1160,960,680,640,-13,'stamp'),
    title('SUMMER',506,283,900,240,white,-6),
    title('on film',570,516,750,212,yellow,-9,'Ink'),
    mark('Star',897,568,127,yellow),
    title('from the coast',433,1237,702,111,black,-5,'Ink'),
    mark('Heart',2981,865,135,red,18)
  ]);
  const zine=pack('After hours','ink',[
    {...pic(4,568,722,1010,1310,4,'deckle'),look:'mono'},
    pic(0,1700,565,1450,1030,-10,'rip'),
    {...pic(3,2710,980,1190,970,7,'strip'),look:'vivid'},
    title('AFTER',547,243,972,340,yellow,-6),title('HOURS',562,527,1023,350,white,-6),
    mark('Smiley',984,943,381,yellow,18),
    title('GOOD TIMES',1657,1121,1096,172,white,-9,'monospace'),
    title('no plans.',2680,258,900,270,pink,8,'Ink'),tape(2180,493,31,'#e55c40')
  ]);
  const scrapbook=pack('Scrapbook','kraft',[
    pic(0,1160,652,2430,1200,1,'strip'),
    pic(5,411,474,650,711,-12,'print'),tape(427,121,-8),
    pic(1,909,939,591,650,11,'print'),
    pic(2,1840,933,665,632,-8,'deckle'),
    pic(4,2662,612,979,1128,9,'print'),tape(2709,66,-8),
    title('weekend',1535,322,974,290,white,-9,'Ink'),
    title('memories',2697,1135,662,118,black,9,'Ink'),
    mark('Heart',580,1010,221,red,-9),mark('Flower',2240,357,213,pink),
    mark('Sun',3014,1201,215,yellow)
  ]);
  const film=pack('35 mm diary','ink',[
    ...[0,1,2,3].map((i)=>pic(i,405+810*i,500,823,730,-4,'film')),
    title('35mm',571,1090,881,320,white,0,'Dolce'),title('A  S U M M E R  D I A R Y',1698,1090,1110,120,yellow),
    pic(4,2737,983,827,551,9,'rip'),tape(2815,725,6)
  ]);
  const poster=pack('Electric cutouts','cobalt',[
    pic(4,530,722,936,1180,-7,'arch'),
    pic(1,1411,477,835,853,4,'burst'),
    pic(0,2478,702,1530,1246,5,'deckle'),
    title('ESCAPE',590,209,1100,371,yellow,-7),title('club',773,539,735,333,white,-15,'Ink'),
    title('SUN',1376,982,719,224,pink,-5),title('SEEKERS',1557,1199,1102,224,pink,-5),
    mark('Flower',2140,594,380,yellow),mark('Star',2991,206,262,white)
  ]);
  const love=pack('Love notes','ivory',[
    pic(1,604,777,1270,1112,-7,'heart'),pic(4,1600,661,975,1117,6,'print'),
    pic(6,2631,558,990,962,-7,'stamp'),tape(1610,103,-10,'#ffaebf'),
    title('little things',575,174,972,207,red,-6,'Dolce'),
    title('the good days',1571,1158,690,125,black,6,'Ink'),
    title('with love',2630,1159,693,182,red,-9,'Ink'),mark('Heart',3040,1068,149,red,10),
    mark('Flower',999,788,225,pink)
  ]);
  const travel=pack('Air mail','kraft',[
    pic(0,1620,675,3390,1450,0,'strip'),pic(1,2560,468,768,652,11,'stamp'),
    pic(3,1735,921,700,646,-8,'print'),tape(1688,605,-6),
    title('Postcards',542,390,979,255,white,-6,'Dolce'),
    title('from Italy',582,627,730,212,yellow,-8,'Ink'),
    mark('Loop',1197,774,313,white,124),
    title('wish you were here',2695,1122,902,160,white,-9,'Ink')
  ]);
  const festival=pack('Festival flyer',null,[
    pic(1,506,799,1050,1110,7,'burst'),pic(4,1591,698,950,1270,-6,'rip'),
    pic(3,2710,568,1002,926,6,'ticket'),title('GOOD',443,181,805,261,black),
    title('MOOD',620,407,879,250,white,-6),mark('Smiley',1109,661,397,yellow,-14),
    title('all day',2727,1144,842,230,black,-9,'Ink'),mark('Star',2097,968,324,white)
  ],pink);
  const journal=pack('Analog journal','ivory',[
    ...[0,1,2,3,4,5].map((i)=>pic(i,(i%3+.5)*W,340+Math.floor(i/3)*687,1020,636,i%2?-3:4,'rip')),
    title('take it easy',542,679,924,235,white,-5,'Ink'),
    mark('Sun',1608,710,345,yellow),mark('Flower',2730,616,311,pink)
  ]);
  return [torn,scrapbook,zine,film,poster,love,travel,festival,journal];
}
