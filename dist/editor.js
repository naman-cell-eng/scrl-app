'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const art=$('#art'),board=$('#board'),scrollBox=$('#scroll'),panel=$('#panel'),dialog=$('dialog'),body=$('#body'),pop=$('#pop'),bounds=$('#bounds'),controls=$('#controls');
const paths={
 Photos:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM3 17L8 12L12 16L17 10L21 14M10 8A2 2 0 1 1 6 8A2 2 0 1 1 10 8',
 Templates:'M3 3H11V13H3ZM15 3H21V8H15ZM3 17H11V21H3ZM15 12H21V21H15Z',
 Text:'M4 8V4H20V8M12 4V20M8 20H16',
 Stickers:'M21 12C21 6.6 17 3 12 3A9 9 0 1 0 12 21Q15 21 18 18T21 12ZM14 20.7V17Q14 14 17 14H20.7M8.5 9V9.5M14.5 9V9.5M8 13Q10 15 12 14',
 Background:'M3 3H21V21H3ZM3 10L10 3M3 17L17 3M6 21L21 6M13 21L21 13',
 Layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9Q9 6.5 12 6.5T15 9Q15 10.5 13 11.5Q12 12 12 13.5M12 17V17.1',
 undo:'M8 4L3 9L8 14M3 9H14A6 6 0 0 1 14 21H10',redo:'M16 4L21 9L16 14M21 9H10A6 6 0 0 0 10 21H14',
 down:'M6 9L12 15L18 9',save:'M7 19H6A5 5 0 0 1 5 9A7 7 0 0 1 18.5 9A5 5 0 0 1 18 19H17M8.5 13.5L11 16L16 11',
 eye:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
 download:'M12 3V15M7 10L12 15L17 10M3 15V19Q3 21 5 21H19Q21 21 21 19V15',
 upload:'M12 16V3M7 8L12 3L17 8M3 15V19Q3 21 5 21H19Q21 21 21 19V15',
 close:'M6 6L18 18M6 18L18 6',minus:'M5 12H19',plus:'M5 12H19M12 5V19',
 crop:'M6 2V16Q6 18 8 18H22M2 6H16Q18 6 18 8V22',slides:'M3 5H10V19H3ZM14 5H21V19H14Z',
 rotate:'M3 11A9 9 0 1 1 5 18M3 5V11H9',fit:'M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15',
 dots:'M5 12H5.25M12 12H12.25M19 12H19.25',check:'M4 12L10 18L20 6',
 pointer:'M4 3L10 21L13 13L21 10Z',
 hand:'M7 13V5A1.7 1.7 0 0 1 10.4 5V11V3A1.7 1.7 0 0 1 13.8 3V11V5A1.7 1.7 0 0 1 17.2 5V12V8A1.7 1.7 0 0 1 20.6 8V14Q20.6 22 13 22Q9 22 6 18L2.5 13Q1 10 4.5 10.5Z',
 copy:'M9 9H21V21H9ZM5 15H3V3H15V5',trash:'M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17',
 edit:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10',
 left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',
 grid:'M3 4H8V9H3ZM15 4H20V9H15ZM3 15H8V20H3ZM15 15H20V20H15Z',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10',unlock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7',
 replace:'M3 8H21L17 4M21 16H3L7 20'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='pointer'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='dots'?3.2:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
function button(title,fn,symbol,label='',cls=''){
 const b=el('button',cls);b.title=title;b.setAttribute('aria-label',title);
 if(symbol)b.innerHTML=icon(symbol);if(label)b.append(label);b.onclick=fn;return b
}
$$('[data-i]').forEach(n=>{n.innerHTML=icon(n.dataset.i);if(n.title)n.setAttribute('aria-label',n.title)});
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a)), rad=a=>a*Math.PI/180;
const base=['coast','photo2','photo1','photo0','photo5','photo3','photo4'];
const names=['Positano','Beach umbrellas','Lemons','Red Fiat','Balcony','Sailboat','Gelato'];
const library={},imgs={},W=1080,formats={1350:'4:5',1080:'1:1',1440:'3:4',1920:'9:16',566:'1.91:1'};
const mobile=()=>innerWidth<=760;
const demo=typeof location!=='undefined'&&new URLSearchParams(location.search).has('demo');
let doc,sel=null,scale=.3,autoFit=true,tool='',guide=true,pan=false,compact=false,replacing=false;
let past=[],future=[],db,saveTimer,timer,drag,previewIndex=0;
function notify(s){const t=$('#toast');t.textContent=s;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,2600)}
const photo=(id,x,y,w,h,a=0,frame='none')=>({type:'photo',id,x,y,w,h,a,frame,zoom:1,dx:0,dy:0});
const textLayer=(txt,x,y,w,h,font='DM',color='#ffffff',a=0)=>({type:'text',txt,x,y,w,h,font,color,a});
const sticker=(shape,x,y,w,h,color,a=0)=>({type:'sticker',shape,x,y,w,h,color,a});
function summer(){return {name:'Italian Summer',n:3,h:1350,bg:'#fff8e7',layers:[
 photo('coast',1080,675,2160,1350),
 photo('photo2',2700,965,1080,770,0,'torn'),
 textLayer('Dolce',480,305,789,370,'Dolce'),
 textLayer('Vita',565,594,690,382,'Dolce'),
 textLayer('A M A L F I   C O A S T',483,881,555,58),
 sticker('Sun',900,177,208,210,'#ffdf69',-8),
 photo('photo1',1148,990,564,551,-10,'print'),
 sticker('Tape',1102,728,263,76,'#f2dcaf',-17),
 sticker('Loop',1650,1036,366,216,'#ffffff',-14),
 photo('photo0',2681,475,793,731,8,'print'),
 sticker('Tape',2710,113,330,94,'#e0c69c',-6),
 textLayer('Ciao, Italia!',2620,780,460,101,'Ink','#1b3655',8),
 sticker('Heart',2920,819,84,80,'#ef4833',16)
]}}
function blank(){return {name:'Untitled carousel',n:3,h:1350,bg:'#ffffff',layers:[]}}
function loadImg(id,url){if(videoSource(url))return loadClip(id,url);return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{imgs[id]=im;resolve(im)};im.onerror=reject;im.src=url})}
function record(){past.push(JSON.stringify(doc));if(past.length>65)past.shift();future=[]}
function commit(fn,resize=false){record();fn();if(resize)fit();refresh()}
function restore(back){const stack=back?past:future;if(!stack.length)return;(back?future:past).push(JSON.stringify(doc));doc=JSON.parse(stack.pop());sel=null;fit();refresh()}
function save(){
 if(db)$('#saved').title='Saving…';
 clearTimeout(saveTimer);
 saveTimer=setTimeout(()=>{
 if(!db)return;
 try{let tx=db.transaction('draft','readwrite');tx.objectStore('draft').put({doc,library},'latest');
 tx.oncomplete=()=>{$('#saved').innerHTML=icon('save');$('#saved').title='Saved on this device'};
 tx.onabort=()=>warnSave()}catch{warnSave()}
 },200)
}
function warnSave(){$('#saved').title='Local saving unavailable';$('#saved').innerHTML='!';notify('Local save unavailable. Download your project from the title menu.')}
async function readDraft(){
 return new Promise((ok,fail)=>{let r=indexedDB.open(demo?'scrl-paper-demo':'scrl-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('draft');r.onerror=fail;
 r.onsuccess=()=>{db=r.result;let read=db.transaction('draft').objectStore('draft').get('latest');read.onsuccess=()=>ok(read.result);read.onerror=fail}})
}
function drawSticker(c,l){
 const {shape,w,h,color}=l;c.scale(w/100,h/100);c.strokeStyle=c.fillStyle=color;c.lineWidth=4;c.lineCap='round';c.lineJoin='round';
 const path=(d,fill=false)=>c[fill?'fill':'stroke'](new Path2D(d));
 if(shape==='Tape'){
 c.globalAlpha*=.82;c.beginPath();for(let i=0;i<=20;i++)c.lineTo(i%2?2:0,i*5);
 for(let i=20;i>=0;i--)c.lineTo(i%2?98:100,i*5);c.closePath();c.fill();
 c.globalAlpha*=.17;c.strokeStyle='#fff';c.lineWidth=.5;
 for(let i=0;i<45;i++)path('M2 '+(i*2)+'h96');
 }else if(shape==='Sun'){
 c.lineWidth=4.6;path('M49 28 C76 27 78 68 52 71 C22 75 18 31 50 28');
 for(let i=0;i<12;i++){c.save();c.translate(50,50);c.rotate(i*Math.PI/6);path('M0 32 Q1 38 '+(i%3-1)*2+' '+(i%2?46:49));c.restore()}
 }else if(shape==='Heart')path('M51 92C25 69 -12 33 12 15Q32 0 48 37Q67 -4 87 12C112 36 69 69 51 92');
 else if(shape==='Loop'){c.lineWidth=3.3;path('M97 11 C83 81 49 86 52 47 C55 12 86 40 52 67 Q30 81 5 73 M19 57L4 73L17 91')}
 else if(shape==='Star')path('M50 0 Q53 46 99 50 Q53 53 50 100 Q46 54 1 50 Q47 46 50 0',true);
 else if(shape==='Flower'){for(let i=0;i<7;i++){c.translate(50,50);c.rotate(2*Math.PI/7);c.translate(-50,-50);c.beginPath();c.ellipse(50,25,13,24,0,0,7);c.fill()}c.fillStyle='#fec945';c.beginPath();c.arc(50,50,13,0,7);c.fill()}
 else if(shape==='Wave')path('M3 49Q12 12 24 49T47 49T70 49T96 49');
 else if(shape==='Smiley'){c.beginPath();c.arc(50,50,46,0,7);c.fill();c.strokeStyle='#242426';path('M34 32V45 M66 32V45 M24 57Q48 95 76 57')}
}
// World coordinates are in output pixels. The same layers feed the editor, preview and export.
function drawLayer(c,l,editing=false){
 const {x,y,w,h,a}=l;c.save();c.translate(x,y);c.rotate(rad(a));c.translate(-w/2,-h/2);c.globalAlpha=clamp((l.opacity??100)/100,0,1);
 if(l.type==='photo'){
 let im=imgs[l.id];
 if(!l.id&&editing){
   const size=Math.min(w,h);
   c.globalAlpha=1;c.fillStyle='rgba(242,241,237,.86)';c.fillRect(0,0,w,h);
   c.strokeStyle='#86817b';c.lineWidth=size*.007;c.setLineDash([size*.03,size*.02]);c.strokeRect(1,1,w-2,h-2);
   c.setLineDash([]);c.translate(w/2,h/2);
   c.beginPath();c.arc(0,0,size*.105,0,Math.PI*2);c.fillStyle='#fff';c.fill();
   c.beginPath();c.lineWidth=size*.012;c.strokeStyle='#444';
   c.moveTo(-size*.049,0);c.lineTo(size*.049,0);c.moveTo(0,-size*.049);c.lineTo(0,size*.049);c.stroke();
 }
 if(im){
 const print=l.frame==='print',pad=print?Math.min(w,h)*.043:l.frame==='film'?h*.089:l.frame==='stamp'?Math.min(w,h)*.060:0,iw=w-2*pad,ih=h-pad*2-(print?h*.107:0);
 if(print){c.save();c.fillStyle='#fffdf6';c.shadowColor='#14131355';const k=Math.hypot(c.getTransform().a,c.getTransform().b);c.shadowBlur=28*k;c.shadowOffsetY=10*k;c.fillRect(0,0,w,h);c.restore()}
 clipFrame(c,l,pad,iw,ih);applyLook(c,l);
 const s=Math.max(iw/im.width,ih/im.height)*l.zoom;
 const dw=im.width*s,dh=im.height*s;
 c.drawImage(im,pad+(iw-dw)*(1-l.dx)/2,pad+(ih-dh)*(1-l.dy)/2,dw,dh)
 }
 }else if(l.type==='text'){
 const lines=l.txt.split('\n'),size=h/lines.length;
 c.fillStyle=l.color;c.font=(l.font==='DM'?'bold ':'')+'100px '+l.font;c.textAlign='center';c.textBaseline='alphabetic';
 const m=c.measureText('Ag'),factor=Math.min(size*.98/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent),w/Math.max(1,...lines.map(v=>c.measureText(v).width)));
 lines.forEach((v,i)=>{let a=c.measureText(v);c.save();c.translate(w/2,size*(i+.5));c.scale(factor,factor);c.fillText(v,0,(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2);c.restore()})
 }else drawSticker(c,l);
 c.restore()
}
// Render only one slice at a time to keep memory bounded even for long carousels.
function render(cv,index,width=W,d=doc,editing=false){
 const k=width/W;
 if(cv.width!==width||cv.height!==Math.round(d.h*k)){cv.width=width;cv.height=Math.round(d.h*k)}
 const c=cv.getContext('2d');c.setTransform(k,0,0,cv.height/d.h,-index*width,0);
 paintBackground(c,d,index);c.imageSmoothingQuality='high';
 for(const l of d.layers){const r=Math.hypot(l.w,l.h)/2;if(l.x+r>index*W&&l.x-r<(index+1)*W)drawLayer(c,l,editing)}
 return cv
}
function paint(){const width=clamp(Math.round(W*scale*2),250,doc.n>10?640:1080);$$('#art canvas').forEach((cv,i)=>render(cv,i,width,doc,true));position()}
function position(){
 bounds.hidden=!sel||pan;if(bounds.hidden)return;
 Object.assign(bounds.style,{left:(sel.x-sel.w/2)*scale+'px',top:(sel.y-sel.h/2)*scale+'px',width:sel.w*scale+'px',height:sel.h*scale+'px',transform:'rotate('+sel.a+'deg)'});
 bounds.querySelectorAll('button').forEach(b=>b.hidden=!!sel.locked)
}
function fit(){autoFit=true;scrollBox.scrollLeft=scrollBox.scrollTop=0;layout()}
function layout(){
 if(!doc)return;
 if(autoFit)scale=Math.max(.05,Math.min((scrollBox.clientWidth-(mobile()?57:100))/(W*Math.min(3,doc.n)),(scrollBox.clientHeight-100)/doc.h,.72));
 board.style.width=scale*W*doc.n+'px';board.style.height=scale*doc.h+'px';$('#zoom').textContent=Math.round(scale*100)+'%';
 art.replaceChildren();$('#labels').replaceChildren();
 for(let i=0;i<doc.n;i++){
 const cv=el('canvas');cv.setAttribute('aria-label','Slide '+(i+1));art.append(cv);
 const line=el('div','',String(i+1).padStart(2,'0'));line.append(button('Slide '+(i+1)+' options',e=>slideMenu(i,e.currentTarget),'dots'));$('#labels').append(line);
 if(guide&&i){const g=el('div','guide');g.style.left=100*i/doc.n+'%';art.append(g)}
 }
 $('#guides').hidden=doc.n===1;
 $('#append').hidden=doc.n===20;paint()
}
function refresh(){
 $('#project span').textContent=doc.name;
 $('#ratio span').textContent=formats[doc.h]+(mobile()?'':({'1350':' Portrait','1080':' Square','1440':' Portrait','1920':' Story','566':' Landscape'}[doc.h]));
 $('#count span').textContent=doc.n+(doc.n===1?' slide':' slides');
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length;
 if(!doc.layers.includes(sel))sel=null;
 layout();showTools();if(tool&&tool!=='Templates')showPanel();else if(tool==='Templates'&&panel.dataset.count!==doc.n+'-'+doc.h)showPanel();save()
}
function zoomBy(factor){
 const p=visibleCenter();scale=clamp(scale*factor,.06,1.2);autoFit=false;layout();
 scrollToPoint(p)
}
function visibleCenter(){
 const r=board.getBoundingClientRect(),s=scrollBox.getBoundingClientRect();
 return {x:(s.left+s.width/2-r.left)/scale,y:(s.top+s.height/2-r.top)/scale}
}
function scrollToPoint(p){
 const now=visibleCenter();scrollBox.scrollBy((p.x-now.x)*scale,(p.y-now.y)*scale)
}
function menu(anchor,items){
 pop.replaceChildren();for(let [label,fn,symbol,cls] of items){
 let b=button(label,()=>{pop.hidden=true;fn()},symbol,label,cls);pop.append(b)}
 pop.hidden=false;const r=anchor.getBoundingClientRect();pop.style.left=clamp(r.left,8,innerWidth-pop.offsetWidth-8)+'px';
 pop.style.top=(r.bottom+pop.offsetHeight+8<innerHeight?r.bottom+6:Math.max(4,r.top-pop.offsetHeight-6))+'px'
}
function modal(title,...nodes){$('dialog h2').textContent=title;body.replaceChildren(...nodes);if(!dialog.open)dialog.showModal()}
function confirmChange(title,msg,fn){modal(title,el('p','',msg),button(title,()=>{dialog.close();fn()},null,title,'btn red'))}
function field(txt,input){const l=el('label','',txt);l.append(input);return l}
function input(type,val){const n=el('input');n.type=type;n.value=val;return n}
function selectOf(values,value){const n=el('select');for(const [id,name] of Object.entries(values))n.add(new Option(name,id));n.value=value;return n}
function showPanel(){
 const side=$('aside');side.hidden=!tool;
 $$('nav button').forEach(b=>b.classList.toggle('active',b.title===tool));
 if(!tool)return;$('aside h2').textContent=tool;panel.replaceChildren();panel.className='';
 if(tool==='Photos')photosPanel();
 if(tool==='Text'){
 panel.className='list';
 for(let [font,name] of [['DM','Add heading'],['Dolce','Editorial'],['Ink','Handwritten'],['Georgia','Classic'],['monospace','Typewriter']]){
 let b=button(name,()=>{let t=textLayer(name,0,0,740,150,font,'#202023');add(t);edit()},null,name,'sample border');
 b.style.fontFamily=font;b.style.fontSize=font==='Ink'?'33px':'23px';panel.append(b)}
 }
 if(tool==='Stickers'){
 panel.className='grid';
 ['Heart','Sun','Star','Loop','Flower','Tape','Wave','Smiley'].forEach((shape,i)=>{
 let l=sticker(shape,150,150,265,shape==='Tape'?80:255,['#fa5136','#ffbd20','#212121','#222222','#f993b5','#ddc08c','#2d63d8','#ffd652'][i]);
 const b=button(shape,()=>add({...l}),null,'','border');const cv=el('canvas');cv.width=cv.height=300;cv.style.width='76%';drawLayer(cv.getContext('2d'),l);b.append(cv);panel.append(b)})
 }
 if(tool==='Layers'){
 panel.className='list';if(!doc.layers.length)panel.append(el('p','','Add a photo, text or sticker to begin.'));
 [...doc.layers].reverse().forEach(l=>{
 const name=l.type==='photo'?photoName(l.id):l.txt||l.shape;
 const b=button(name,()=>{choose(l);scrollToPoint(l)},l.type==='photo'?null:l.type==='text'?'Text':'Stickers','','border '+(l===sel?'chosen':''));
 if(l.type==='photo'&&l.id){let im=el('img');im.src=thumbnail(l.id);b.append(im)}
 b.append(el('span','',name));if(l.locked)b.insertAdjacentHTML('beforeend',icon('lock'));panel.append(b)})
 }
 if(tool==='Background'){
 panel.className='list';let color=input('color',doc.bg);color.onchange=()=>commit(()=>{doc.bg=color.value;delete doc.gradient;delete doc.paper});panel.append(field('Background color',color));
 const colors=el('div','grid compact');for(const c of ['#ffffff','#fff8e7','#1d1d1f','#f9d5d9','#ffde67','#f65942','#bbd6ec','#abc6ab','#223653']){let b=button(c,()=>commit(()=>{doc.bg=c;delete doc.gradient;delete doc.paper}),null,'','border');b.style.background=c;colors.append(b)}
 panel.append(colors);paperOptions(panel);addGradients(panel);panel.append(el('p','','Applies across the carousel. Move or resize full-slide photos to reveal the background.'))
 }
 if(tool==='Templates')templates()
}
function openPanel(name){tool=name;showPanel();if(tool)$('aside').scrollTop=0}
function photoName(id){if(!id)return 'Empty frame';return names[base.indexOf(id)]||(isClip(imgs[id])?'Video clip':'Uploaded photo')}
function clearUnused(){
 const unused=Object.keys(library).filter(id=>!doc.layers.some(l=>l.id===id));
 if(!unused.length){notify('All uploaded photos are in use.');return}
 confirmChange('Remove unused photos?', 'This removes '+unused.length+' unused uploads from this browser and clears undo history. Original files stay on your device.',()=>{
  for(const id of unused){delete library[id];delete imgs[id]}
  past=[];future=[];refresh()
 })
}
// Empty frames stay in the layer stack, preserving masks, effects and z-order.
// A filled template can grow by tiling one frame without moving the rest.
function photoFrames(d){
  return d.layers.filter(l=>l.type==='photo');
}
function frameBox(l){
  const {x,y,w,h,a}=l;
  return {x,y,w,h,a};
}
function tileBox(box,i,count){
  const {x,y,w,h,a}=box;
  const cols=Math.min(count,Math.max(1,Math.round(Math.sqrt(count*w/h))));
  const rows=Math.ceil(count/cols);
  const row=Math.floor(i/cols);
  const across=Math.min(cols,count-row*cols);
  const width=w/across,height=h/rows;
  const u=(i%cols+.5)*width-w/2,v=(row+.5)*height-h/2;
  const c=Math.cos(rad(a)),s=Math.sin(rad(a));
  return {x:x+u*c-v*s,y:y+u*s+v*c,w:width,h:height,a};
}
function tileMembers(d,key){
  return photoFrames(d).filter(l=>l.tile?.key===key);
}
function arrangeTiles(group){
  const box=group[0].tile.box;
  group.forEach((l,i)=>{
    Object.assign(l,group.length===1?box:tileBox(box,i,group.length));
    if(group.length===1)delete l.tile;
    else l.tile={key:l.tile.key,box,index:i,count:group.length};
  });
}
// Once the user manually edits the geometry or locks a tile, leave it alone.
function releaseEditedTiles(d){
  const keys=new Set(photoFrames(d).filter(l=>l.tile).map(l=>l.tile.key));
  for(const key of keys){
    const group=tileMembers(d,key);
    const edited=group.some((l,i)=>{
      const t=l.tile;
      if(l.locked||!t.box||t.index!==i||t.count!==group.length)return true;
      const expected=tileBox(t.box,i,group.length);
      return Object.keys(expected).some(k=>!Number.isFinite(expected[k])||Math.abs(expected[k]-l[k])>.001);
    });
    if(edited)for(const l of group)delete l.tile;
  }
}
function unsetFrames(d,match){
  releaseEditedTiles(d);
  const removed=new Set();
  for(const l of photoFrames(d)){
    if(!l.locked&&l.id&&match(l)){
      l.id=null;
      removed.add(l);
    }
  }
  for(const key of new Set([...removed].filter(l=>l.tile).map(l=>l.tile.key))){
    const group=tileMembers(d,key);
    const keep=group.filter(l=>l.id);
    if(!keep.length)keep.push(group[0]);
    d.layers=d.layers.filter(l=>!group.includes(l)||keep.includes(l));
    arrangeTiles(keep);
  }
}
function fillFrame(l,id){
  Object.assign(l,{id,zoom:1,dx:0,dy:0});
  return l;
}
function seatPhoto(d,id,preferSample=false,preferred=null){
  releaseEditedTiles(d);
  const slots=photoFrames(d).filter(l=>!l.locked);
  const vacant=slots.includes(preferred)&&!preferred.id?preferred:slots.find(l=>!l.id);
  const target=vacant||(preferSample&&slots.find(l=>base.includes(l.id)));
  if(target)return fillFrame(target,id);

  // On a blank carousel, fill unused slides from left to right first.
  const all=photoFrames(d);
  for(let i=0;i<d.n;i++){
    if(all.some(l=>l.x+l.w/2>W*i&&l.x-l.w/2<W*(i+1)))continue;
    const l=photo(id,W*(i+.5),d.h/2,W,d.h);
    d.layers.unshift(l);
    return l;
  }
  if(!slots.length||d.layers.length>=500)return null;
  const host=slots.reduce((best,l)=>l.w*l.h>best.w*best.h?l:best);
  if(!host.tile){
    d.nextTile=(Number.isSafeInteger(d.nextTile)?d.nextTile:0)+1;
    host.tile={key:d.nextTile,box:frameBox(host)};
  }
  const group=tileMembers(d,host.tile.key);
  const extra=fillFrame({...host},id);
  d.layers.splice(d.layers.indexOf(group.at(-1))+1,0,extra);
  arrangeTiles([...group,extra]);
  return extra;
}
function togglePicture(id){
  const matches=photoFrames(doc).filter(l=>l.id===id);
  if(matches.length&&matches.every(l=>l.locked)){
    notify('Unlock this photo in Layers to remove it.');return;
  }
  const top=$('aside').scrollTop;
  let placed;
  commit(()=>{
    if(matches.length)unsetFrames(doc,l=>l.id===id);
    else placed=seatPhoto(doc,id,false,sel);
    sel=null;
  });
  if(!matches.length&&!placed)notify('Unlock a frame or add a slide first.');
  else if(placed)revealFrame(placed);
  $('aside').scrollTop=top;
  const current=$$('#panel [role=checkbox]').find(n=>n.dataset.photo===id);
  current?.focus({preventScroll:true});
}
function revealFrame(l){
  const viewport=scrollBox.getBoundingClientRect(),r=board.getBoundingClientRect();
  const x=r.left+scale*l.x,y=r.top+scale*l.y;
  if(x<viewport.left||x>viewport.right||y<viewport.top||y>viewport.bottom)scrollToPoint(l);
}
function photosPanel(){
  const upload=button('Upload photos and videos',()=>{replacing=false;$('#files').click()},'upload','Upload photos & videos','btn black');
  upload.id='upload';
  const ids=[...Object.keys(library).reverse(),...base];
  const frames=photoFrames(doc);
  const count=frames.filter(l=>l.id).length;
  const title=el('div','line sub');
  const clear=button('Clear unlocked photos',()=>commit(()=>{
    unsetFrames(doc,()=>true);sel=null;
  }),null,'Clear','clearPicks');
  clear.disabled=!frames.some(l=>l.id&&!l.locked);
  const status=el('h3','',count+' of '+frames.length+' filled');
  status.setAttribute('aria-live','polite');
  title.append(status,el('div','spacer'),clear,button('Change thumbnail size',()=>{compact=!compact;showPanel()},'grid'));
  const tip=el('p','pickTip',count<frames.length?'Tick a photo to fill an empty frame.':'Untick to replace. Tick another to add.');
  const grid=el('div','grid picks'+(compact?' compact':''));
  for(let id of ids){
    const used=frames.filter(l=>l.id===id);
    const name=photoName(id)+(base.includes(id)?'':' '+(ids.indexOf(id)+1));
    const b=button(name,()=>togglePicture(id)),img=el('img');
    b.dataset.photo=id;
    b.setAttribute('role','checkbox');
    b.setAttribute('aria-checked',String(used.length>0));
    b.title=used.length?'Remove '+name+' from unlocked frames':'Fit '+name+' into the layout';
    img.src=thumbnail(id);img.alt='';img.draggable=true;
    img.ondragstart=e=>{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='copy'};
    b.append(img);
    if(isClip(imgs[id]))b.append(el('span','videoTag','Video'));
    if(used.length>1)b.append(el('span','repeatCount','×'+used.length));
    const check=el('strong');check.setAttribute('aria-hidden','true');
    if(used.length)check.innerHTML=icon('check');
    b.append(check);grid.append(b);
  }
  grid.append(button('Add photos',()=>upload.click(),'plus','','add'));
  const meter=el('div','meter');
 const bar=el('div');bar.style.width=(frames.length?count/frames.length*100:0)+'%';meter.append(bar);
 meter.hidden=!frames.length;
 if(!frames.length){status.textContent='Your gallery';tip.textContent='Pick a picture or start with a template.'}
 panel.append(upload,title,meter,tip,grid);
  if(Object.keys(library).length)panel.append(button('Remove unused uploads',clearUnused,'trash','Remove unused uploads','cleanup'));
}
let templateTab='Featured';
function templates(){
 panel.dataset.count=doc.n+'-'+doc.h;
 panel.className='list';const ids=[...Object.keys(library).reverse(),...base];
 const frames=blank();frames.name='Film prints';frames.bg='#f9f2e7';frames.layers=[0,1,2].map(i=>photo(ids[i],W*(i+.5),675,930,1030,i%2?5:-5,'print'));
 const strip=blank();strip.name='Full bleed';strip.layers=[0,1,2].map(i=>photo(ids[i],W*(i+.5),675,W,1350));
 const panorama=blank();panorama.name='Panorama';panorama.n=2;panorama.layers=[photo(ids[0],W,675,W*2,1350)];
 const sets={
   Featured:[...paperTemplates(ids),summer(),panorama,frames,strip,...extraTemplates(ids),blank()],
   Paper:paperTemplates(ids),
   Grids:[...extraTemplates(ids).slice(1),frames,strip,panorama],
   Basic:[blank(),panorama,strip,frames,summer()]
 };
 const tabs=el('div','tabs');
 panel.append(tabs);
 for(const name of Object.keys(sets)){
   const b=button(name,()=>{templateTab=name;showPanel();$('aside').scrollTop=0},null,name==='Featured'?'All':name,name===templateTab?'chosen':'');
   tabs.append(b)
 }
 for(const d of sets[templateTab]){
 // The gallery and the inserted layout share the selected slide count.
 setHeight(setSlideCount(d,doc.n),doc.h);
 const b=button(d.name,()=>applyTemplate(d),null,'','template border');
 const cv=el('canvas');const shown=Math.min(d.n,3);cv.width=shown*200;cv.height=Math.round(200*d.h/W);for(let i=0;i<shown;i++)cv.getContext('2d').drawImage(render(el('canvas'),i,200,d),i*200,0);
 b.append(cv,d.name);panel.append(b)}
}
function applyTemplate(d){confirmChange('Use '+d.name+'?','This replaces the current layout. You can undo it. Your photos stay available.',()=>{commit(()=>{doc=d;sel=null},true);openPanel(innerWidth>970?'Photos':'')})}
function choose(l){
 sel=l;setPan(false);if(innerWidth<=970&&sel)openPanel('');if(tool==='Layers')showPanel();
 position();showTools()
}
function add(l,p=visibleCenter()){
 l.x=clamp(p.x,0,W*doc.n);l.y=clamp(p.y,0,doc.h);
 commit(()=>{doc.layers.push(l);sel=l});choose(l)
}
function insertPhoto(id,p){
 const im=imgs[id],w=Math.min(870,doc.h*.8*im.width/im.height);
 add(photo(id,0,0,w,w*im.height/im.width),p)
}
function showTools(){
 controls.hidden=!sel||pan;controls.replaceChildren();if(controls.hidden)return;
 const l=sel;
 controls.append(button('Finish editing',()=>choose(null),'check','','finish'),button('Slide count',countMenu,'slides',String(doc.n)));
 if(!l.locked&&l.type==='photo'&&!l.id){
 controls.append(button('Choose photo',pickPhoto,'Photos','Choose photo'),button('Upload replacement',()=>{replacing=true;$('#files').click()},'upload'),button('Delete empty frame',remove,'trash','','danger'));
 return
 }
 if(!l.locked){
 controls.append(button('Edit',edit,'edit','Edit'));
 if(l.type==='photo')controls.append(button('Replace photo',e=>menu(e.currentTarget,[['Upload replacement',()=>{replacing=true;$('#files').click()},'upload'],['Choose from photos',pickPhoto,'Photos'],['Fill slide',()=>fillPhoto(false),'fit'],['Span carousel',()=>fillPhoto(true),'slides']]),'replace'));
 controls.append(button('Arrange layers',e=>arrangeMenu(e.currentTarget),'Layers'),el('i'),button('Duplicate',duplicate,'copy'),button('Delete',remove,'trash','','danger'))
 }
 controls.append(button(l.locked?'Unlock':'Lock',()=>commit(()=>l.locked=!l.locked),l.locked?'unlock':'lock'))
}
function pickPhoto(){
 const grid=el('div','grid compact');for(let id of [...Object.keys(library).reverse(),...base]){
 let b=button(photoName(id),()=>{dialog.close();replace(id)});let im=el('img');im.src=thumbnail(id);b.append(im);grid.append(b)}
 modal('Replace photo',grid)
}
function replace(id){if(sel?.type==='photo')commit(()=>Object.assign(sel,{id,zoom:1,dx:0,dy:0}))}
function fillPhoto(full){commit(()=>Object.assign(sel,photo(sel.id,full?doc.n*W/2:(Math.min(doc.n-1,Math.floor(sel.x/W))+.5)*W,doc.h/2,full?W*doc.n:W,doc.h)))}
function duplicate(){if(!sel||sel.locked)return;add({...sel},{x:sel.x+55,y:sel.y+55})}
function remove(){if(!sel||sel.locked)return;commit(()=>{doc.layers.splice(doc.layers.indexOf(sel),1);sel=null})}
function arrangeMenu(anchor){
 const i=doc.layers.indexOf(sel);
 const move=to=>commit(()=>{doc.layers.splice(i,1);doc.layers.splice(Math.max(0,to),0,sel)});
 menu(anchor,[['Bring to front',()=>move(doc.layers.length)],['Move forward',()=>move(i+1)],['Move backward',()=>move(i-1)],['Send to back',()=>move(0)]])
}
function edit(){
 if(!sel||sel.locked)return;if(sel.type==='photo'&&!sel.id)return pickPhoto();const l=sel,copy={brightness:100,contrast:100,saturate:100,look:'original',opacity:100,...l};
 const nodes=[],cv=el('canvas');cv.width=620;cv.height=270;cv.style.cssText='width:100%;height:135px;border-radius:8px;background:#e6e6e8';
 function update(){
 const c=cv.getContext('2d');c.clearRect(0,0,620,270);
 const s=Math.min(560/copy.w,240/copy.h);c.save();c.translate(310,135);c.scale(s,s);drawLayer(c,{...copy,x:0,y:0,a:0});c.restore()
 }
 function bind(n,key,name,number=false){n.oninput=()=>{copy[key]=number?+n.value:n.value;update()};nodes.push(name?field(name,n):n)}
 function range(k,name,min,max,step=1){const n=input('range',0);Object.assign(n,{min,max,step,value:copy[k]});bind(n,k,name,true)}
 if(l.type==='text'){
 const t=el('textarea');t.value=l.txt;t.rows=2;t.maxLength=500;t.setAttribute('aria-label','Text');bind(t,'txt');
 bind(selectOf({DM:'DM Sans',Dolce:'Bodoni Italic',Ink:'Caveat',Georgia:'Georgia',monospace:'Monospace'},l.font),'font','Typeface')
 }
 if(l.type==='photo'){
 bind(selectOf(frameNames,l.frame),'frame','Frame');
 bind(selectOf(Object.fromEntries(Object.entries(looks).map(([k,v])=>[k,v[0]])),copy.look),'look','Filter');
 range('brightness','Brightness',20,200);range('contrast','Contrast',20,200);range('saturate','Saturation',0,225);
 range('zoom','Crop zoom',1,5,.01);range('dx','Horizontal',-1,1,.01);range('dy','Vertical',-1,1,.01)
 }else bind(input('color',l.color),'color','Color');
 range('opacity','Opacity',5,100);range('w','Width',40,W*doc.n*1.4);range('h','Height',30,doc.h*2);range('a','Rotation',-180,180);
 const settings=el('div','settings');settings.append(...nodes);
 update();modal('Edit '+(isClip(imgs[l.id])?'clip':l.type),cv,settings,button('Apply',()=>{if(copy.type==='text'&&!copy.txt.trim()){nodes[0].focus();return}commit(()=>Object.assign(l,copy));dialog.close()},null,'Apply','btn red'));
 if(l.type==='text')nodes[0].select()
}
function setPan(v){
 pan=v;$('#select').classList.toggle('chosen',!v);$('#pan').classList.toggle('chosen',v);art.style.cursor=v?'grab':'';position();showTools()
}
function coords(e){const r=board.getBoundingClientRect();return {x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale}}
function hit(p){
 return [...doc.layers].reverse().find(l=>{
 const x=p.x-l.x,y=p.y-l.y,s=Math.sin(rad(l.a)),c=Math.cos(rad(l.a));
 return !l.locked&&Math.abs(x*c+y*s)<=l.w/2&&Math.abs(y*c-x*s)<=l.h/2
 })
}
function startDrag(e){
 if(drag||e.button>1||!doc)return;
 const p=coords(e),op=e.target.closest('[data-op]')?.dataset.op;
 if(!op&&!art.contains(e.target)&&e.target!==$('#space'))return;
 if(pan||e.button===1||!art.contains(e.target)&&!op){
 if(!pan&&!op)choose(null);
 drag={type:'pan',x:e.clientX,y:e.clientY,left:scrollBox.scrollLeft,top:scrollBox.scrollTop}
 }else{
 if(!op)choose(hit(p)||null);
 if(!sel||sel.locked)return;
 drag={type:op||'move',p,l:{...sel},before:JSON.stringify(doc),id:e.pointerId}
 }
 if(drag.type==='pan')scrollBox.setPointerCapture(e.pointerId);else art.setPointerCapture(e.pointerId);e.preventDefault()
}
scrollBox.onpointerdown=startDrag;
scrollBox.onpointermove=e=>{
 const p=coords(e),d=drag;
 if(!d){if(!pan&&art.contains(e.target))art.style.cursor=hit(p)?'move':'default';return}
 if(d.type==='pan'){scrollBox.scrollTo(d.left+d.x-e.clientX,d.top+d.y-e.clientY);return}
 if(!sel||d.id!==e.pointerId)return;
 const l=d.l,dx=p.x-d.p.x,dy=p.y-d.p.y;
 if(Math.hypot(dx,dy)*scale<2&&!d.moved)return;d.moved=true;
 if(d.type==='move'){
 sel.x=clamp(l.x+dx,0,doc.n*W);sel.y=clamp(l.y+dy,0,doc.h);
 if(!e.altKey){let center=(Math.floor(sel.x/W)+.5)*W;
 if(Math.abs(sel.x-center)*scale<4)sel.x=center;
 if(Math.abs(sel.y-doc.h/2)*scale<4)sel.y=doc.h/2}
 }else if(d.type==='scale'){
 const k=clamp(Math.hypot(p.x-l.x,p.y-l.y)/Math.hypot(d.p.x-l.x,d.p.y-l.y),32/Math.min(l.w,l.h),W*24/Math.max(l.w,l.h));sel.w=l.w*k;sel.h=l.h*k
 }else{
 let a=l.a+(Math.atan2(p.y-l.y,p.x-l.x)-Math.atan2(d.p.y-l.y,d.p.x-l.x))*180/Math.PI;
 sel.a=((e.shiftKey?Math.round(a/15)*15:a)+540)%360-180
 }
 paint()
};
scrollBox.onlostpointercapture=scrollBox.onpointerup=scrollBox.onpointercancel=()=>{const ended=drag;drag=null;if(ended?.moved){past.push(ended.before);if(past.length>65)past.shift();future=[];refresh()}};
art.ondblclick=e=>{if(!pan&&sel&&hit(coords(e))===sel)edit()};
scrollBox.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoomBy(e.deltaY>0?.9:1.1)}};
function addSlide(){
 if(doc.n>=20)return;
 commit(()=>{doc.n++;sel=null});if(autoFit)fit();scrollToPoint({x:(doc.n-.5)*W,y:doc.h/2})
}
function slideMenu(i,a){
 const items=[['Preview slide',()=>preview(i),'eye']];
 if(doc.n<20)items.push(['Add slide at end',addSlide,'plus']);
 const moveSlide = target=> {
  confirmChange('Move slide '+(i+1)+'?', 'Layers move with the slide containing their center. Check photos spanning multiple slides afterwards.',()=>{
   commit(()=>{
    for(const layer of doc.layers){
     const slide=Math.min(doc.n-1,Math.floor(layer.x/W));
     if(slide===i)layer.x+=(target-i)*W;
     else if(slide===target)layer.x+=(i-target)*W;
    }
    sel=null;
   });
   scrollToPoint({x:(target+.5)*W,y:doc.h/2});
  });
 };
 if(i>0)items.push(['Move left',()=>moveSlide(i-1),'left']);
 if(i<doc.n-1)items.push(['Move right',()=>moveSlide(i+1),'right']);
 if(doc.n<20)items.push(['Copy to end',()=>commit(()=>{
 const copies=doc.layers.filter(l=>Math.floor(l.x/W)===i).map(l=>({...l,x:l.x+(doc.n-i)*W}));
 doc.layers.push(...copies);doc.n++;sel=null;requestAnimationFrame(()=>scrollToPoint({x:(doc.n-.5)*W,y:doc.h/2}))
 },true),'copy']);
 if(doc.n>1)items.push(['Delete slide',()=>confirmChange('Delete slide '+(i+1)+'?','Layers centered on this slide will be removed. Later layers shift left.',()=>commit(()=>{
 doc.layers=doc.layers.filter(l=>Math.min(doc.n-1,Math.floor(l.x/W))!==i);
 doc.layers.forEach(l=>{if(l.x>=(i+1)*W)l.x-=W});doc.n--;sel=null
 },true)),'trash','danger']);
 menu(a,items)
}
// Portrait versions use the same editable layers as the wide designs.
// Each entry is the center and size of a layer in the 1080 x 1350 layout.
const portraitLayouts={
 'Italian Summer':[
  [540,452,1080,904],[540,1102,1080,562],
  [283,198,489,235],[317,388,442,237],[279,549,352,40],[553,113,133,133],
  [291,925,414,412],[262,732,189,53],[577,697,227,124],
  [783,923,493,469],[821,694,215,62],[748,1117,298,59],[938,1142,63,56]
 ],
 'Ripped paper':[
  [506,434,1330,830],[851,1016,816,807],[792,674,461,433],[822,460,173,57],
  [288,949,442,434],[351,225,618,175],[360,384,488,137],
  [584,414,79,79],[222,1253,380,71],[960,876,95,95]
 ],
 'After hours':[
  [299,492,581,853],[772,419,642,606],[634,1016,908,596],
  [297,174,519,194],[307,340,570,193],[270,819,264,264],
  [387,1193,640,121],[786,728,415,132],[787,137,196,65]
 ],
 'Scrapbook':[
  [540,650,1165,1120],[233,366,358,393],[228,173,170,56],
  [343,968,351,400],[814,275,427,387],[789,836,496,602],
  [803,538,183,58],[482,575,543,167],[743,1109,350,60],
  [131,785,139,148],[556,850,110,110],[935,1193,141,141]
 ],
 '35 mm diary':[
  [278,264,495,438],[781,229,495,438],[297,723,495,438],[800,688,495,438],
  [279,1095,502,199],[294,1254,488,66],[797,1125,469,350],[806,953,190,60]
 ],
 'Electric cutouts':[
  [349,465,581,764],[814,460,436,469],[737,939,708,742],
  [359,171,642,197],[408,345,423,182],[245,874,410,139],[357,1039,676,154],
  [588,755,236,236],[900,127,154,154]
 ],
 'Love notes':[
  [308,460,595,583],[651,699,609,718],[281,1001,452,483],[703,343,197,64],
  [353,128,629,122],[604,1015,398,76],[751,1197,403,122],[962,1097,107,103],
  [335,708,154,154]
 ],
 'Air mail':[
  [540,676,1190,1494],[822,478,427,402],[441,852,494,485],[410,620,189,56],
  [375,180,644,157],[392,338,465,150],[110,603,171,177],[699,1202,580,111]
 ],
 'Festival flyer':[
  [317,544,622,716],[793,453,546,820],[648,967,685,530],
  [261,132,487,161],[346,277,546,162],[255,868,227,227],
  [713,1223,519,127],[932,694,207,207]
 ],
 'Analog journal':[
  [275,229,516,411],[800,217,516,411],[275,672,516,414],
  [803,679,516,414],[277,1120,516,411],[809,1123,516,411],
  [310,381,546,132],[792,459,181,181],[745,880,199,199]
 ],
 'Travel journal':[
  [540,427,1080,854],[334,944,514,603],[340,195,613,171],
  [350,331,476,43],[799,953,466,725],[883,172,154,154]
 ],
 'Postcards':[
  [275,248,501,442],[279,596,432,248],[805,469,501,468],
  [811,152,432,248],[405,1025,709,535],[857,1013,407,279]
 ]
};

function validBox(b){
 return b&&['x','y','w','h','a'].every(k=>Number.isFinite(b[k]))&&b.w>0&&b.h>0&&b.w<=50000&&b.h<=50000;
}
function layoutSource(d){
 const saved=d.slideLayout;
 // Reuse original boxes only while the user hasn't moved or reordered layers.
 if(saved&&saved.h===d.h&&saved.to===d.n&&Number.isInteger(saved.n)&&saved.n>=1&&saved.n<=20&&
    Array.isArray(saved.boxes)&&saved.boxes.length===d.layers.length&&saved.boxes.every(validBox)&&
    saved.signature===geometrySignature(d))return saved;
 return {n:d.n,h:d.h,boxes:d.layers.map(frameBox),preset:d.name};
}
function geometrySignature(d){
 return JSON.stringify(d.layers.map(l=>[l.type,l.shape,l.frame,l.x,l.y,l.w,l.h,l.a]));
}
function fitGrid(d,source,count){
 const photos=d.layers.map((l,i)=>({l,i,b:source.boxes[i]})).filter(t=>t.l.type==='photo');
 if(!photos.length)return false;
 const region={x:W*count/2,y:d.h/2,w:W*count,h:d.h,a:0};
 const rects=photos.map((p,j)=>{
   const page=Math.floor(j*count/photos.length);
   const start=Math.ceil(page*photos.length/count),end=Math.ceil((page+1)*photos.length/count);
   const box=tileBox({...region,x:(page+.5)*W,w:W},j-start,end-start);
   const gap=p.l.frame==='none'&&p.b.w>=W&&p.b.h>=d.h?0:Math.min(box.w,box.h)*.048;
   return {...box,w:box.w-gap,h:box.h-gap,a:p.b.a};
 });
 const boxes=source.boxes.map((b,i)=>{
   const exact=photos.findIndex(t=>t.i===i);
   if(exact!==-1)return rects[exact];
   // Keep captions and decorations with their nearest image.
   const distance=t=>Math.hypot((t.b.x-b.x)/t.b.w,(t.b.y-b.y)/t.b.h);
   const nearest=photos.reduce((a,t)=>distance(a)<distance(t)?a:t);
   const box=rects[photos.indexOf(nearest)],origin=nearest.b;
   const k=Math.min(box.w/origin.w,box.h/origin.h,W/b.w,d.h/b.h,1);
   return {...b,x:clamp(box.x+(b.x-origin.x)*k,b.w*k/2,W*count-b.w*k/2),
    y:clamp(box.y+(b.y-origin.y)*k,b.h*k/2,d.h-b.h*k/2),w:b.w*k,h:b.h*k};
 });
 return boxes;
}

// Map an arbitrary edited collage into rows without removing or flattening layers.
function fitCustom(d,src,count){
 const used=Math.max(1,...src.boxes.map(b=>Math.ceil((b.x+Math.min(b.w/2,W/2)-.01)/W)));
 const span=Math.min(src.n,used);
 if(count>=span)return src.boxes;
 const perPage=span/count;
 const rows=Math.max(1,Math.round(Math.sqrt(perPage)));
 const columns=Math.ceil(span/rows);
 // Avoid cutting a photo at a row boundary.
 const crosses=src.boxes.some(b=>Math.floor(Math.max(0,b.x-b.w/2+1)/(columns*W))!==
   Math.floor(Math.min(span*W-1,b.x+b.w/2-1)/(columns*W)));
 if(crosses&&rows>1&&photoFrames(d).length>1)return fitGrid(d,src,count);
 const bands=crosses?1:rows;
 const stride=bands===1?span:columns;
 return src.boxes.map((b,i)=>{
   const row=clamp(Math.floor(b.x/(stride*W)),0,bands-1);
   const sx=count/Math.min(stride,span-row*stride),sy=1/bands;
   const uniform=d.layers[i].type!=='photo'||['circle','print','stamp','heart','burst'].includes(d.layers[i].frame);
   const k=Math.min(sx,sy);
   return {...b,x:clamp((b.x-row*stride*W)*sx,0,count*W),y:(b.y+row*d.h)*sy,
      w:b.w*(uniform?k:sx),h:b.h*(uniform?k:sy)};
 });
}
function setSlideCount(d,count){
 if(!Number.isInteger(count)||count<1||count>20)throw RangeError('Choose 1 to 20 slides');
 if(count===d.n)return d;
 const src=layoutSource(d);
 const preset=Object.hasOwn(portraitLayouts,src.preset)?portraitLayouts[src.preset]:null;
 const authored=src.n===3&&preset&&preset.length===d.layers.length;
 let boxes=src.boxes;
 if(count===1&&authored){
   boxes=preset.map(([x,y,w,h],i)=>({x,y:y*d.h/1350,w,h:h*d.h/1350,a:src.boxes[i].a}));
 }else if(count===2&&authored){
   boxes=src.boxes.map((b,i)=>{
     const uniform=d.layers[i].type!=='photo'||['print','stamp','circle','heart','burst'].includes(d.layers[i].frame);
     const k=2/3;
     // Scale the vertical offsets of tape, hearts and captions relative to the print.
     const anchors={
       'Ripped paper':{3:2,9:2},'Italian Summer':{7:6,10:9,11:9,12:9},
       'Scrapbook':{2:1,6:5,8:5},'Love notes':{3:1,5:1},
       'Air mail':{3:2}
     };
     const anchor=src.boxes[anchors[src.preset]?.[i]];
     const y=anchor?anchor.y+(b.y-anchor.y)*k:b.y;
     return {...b,x:b.x*k,y,w:b.w*k,h:uniform?b.h*k:b.h};
   });
 }else if(count!==src.n&&d.layers.length){
   const total=photoFrames(d).length;
   if(total&&total===d.layers.length&&total>1){
     boxes=fitGrid(d,src,Math.min(total,count));
   }else if(count<src.n){
     boxes=fitCustom(d,src,count);
   }else if(src.n===1&&total>1){
     boxes=fitGrid(d,src,Math.min(total,count));
   }else if(total===1&&d.layers.length===1){
     boxes=[{...boxes[0],x:W*count/2,w:W*count}];
   }
 }
 d.layers.forEach((l,i)=>{Object.assign(l,boxes[i]);delete l.tile});
 d.n=count;
 d.slideLayout={...src,to:count,signature:geometrySignature(d)};
 return d;
}
function countMenu(){
 const grid=el('div','countGrid');
 for(let i=1;i<=20;i++){
   const b=button(i+(i===1?' slide':' slides'),()=>{
     dialog.close();
     if(i!==doc.n){
       commit(()=>{setSlideCount(doc,i);sel=null},true);
     }
   },null,String(i),i===doc.n?'red':'border');
   b.setAttribute('aria-pressed',String(i===doc.n));grid.append(b);
 }
 modal('Slide count',el('p','','Choose one slide for a single post, or up to 20 for a carousel. Your layers stay editable.'),grid,
   el('p','pickTip','Extra slides are ready for more photos. Use Undo to restore the previous layout.'));
}
function setHeight(d,h){
 if(!Object.hasOwn(formats,h)||!Number.isInteger(h))throw RangeError('Unsupported post size');
 if(h===d.h)return d;
 const k=h/d.h,src=layoutSource(d);
 function resize(l,type){
   l.y*=k;
   if(type==='photo'||type==='text')l.h*=k
 }
 d.layers.forEach(l=>resize(l,l.type));
 src.boxes.forEach((box,i)=>resize(box,d.layers[i].type));
 d.h=h;
 d.slideLayout={...src,h,to:d.n,signature:geometrySignature(d)};
 return d
}
function changeHeight(h){
 if(h===doc.h)return;
 commit(()=>{setHeight(doc,h);sel=null},true)
}
const sizes=[
 [1350,'Portrait','Instagram feed'],
 [1080,'Square','Feed & carousel'],
 [1440,'Tall portrait','Instagram photos'],
 [1920,'Full screen','Stories & Reels'],
 [566,'Landscape','Wide feed post']
];
function sizeMenu(){
 const list=el('div','sizes');
 for(const [height,label,use] of sizes){
   const b=button(label+' '+formats[height],()=>{dialog.close();changeHeight(height)},null,'','sizeChoice border');
   const sample=el('span','shape'),rect=el('span');
   rect.style.aspectRatio=W+'/'+height;
   rect.style[height>W?'height':'width']='100%';
   sample.append(rect);
   const text=el('span','sizeText');
   text.append(el('strong','',label+' · '+formats[height]),el('small','',use+' · 1080 × '+height));
   b.append(sample,text);
   b.setAttribute('aria-pressed',String(height===doc.h));
   if(height===doc.h)b.insertAdjacentHTML('beforeend',icon('check'));
   list.append(b)
 }
 modal('Post size',list,el('p','pickTip','All slides use the same size. Check your crops in Preview.'))

}
async function importImages(files,p){
 const rep=replacing;replacing=false;
 let ids=[];
 for(const file of Array.from(files).slice(0,rep?1:30)){
 if(/^video\/(mp4|webm)$/.test(file.type)){
  if(file.size>32*1024*1024){notify('Choose a clip under 32 MB.');continue}
  try{
    const id=crypto.randomUUID(),src=await readClip(file);
    await loadClip(id,src);library[id]=src;ids.push(id)
  }catch{notify('This browser cannot decode the selected clip.')}
  continue
 }
 if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)){notify('Choose JPG, PNG, WebP or AVIF photos.');continue}
 let url=URL.createObjectURL(file);
 try{
 const id=crypto.randomUUID();let im=await loadImg(id,url);
 const cv=el('canvas'),k=Math.min(1,3200/Math.max(im.width,im.height));cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));
 cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
 const src=cv.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.94);await loadImg(id,src);library[id]=src;ids.push(id)
 }catch{notify('Unable to open this image. Try another photo.')}finally{URL.revokeObjectURL(url)}
 }
 if(ids.length){
 if(rep)replace(ids[0]);
 else if(p&&ids.length===1)insertPhoto(ids[0],p);
 else {
   let last,placed=0;
   commit(()=>{
     for(const id of ids){
       const slot=seatPhoto(doc,id,true,sel);
       if(slot){last=slot;placed++}
     }
     sel=null;
   });
   if(tool!=='Photos')openPanel('Photos');
   $('aside').scrollTop=0;
   if(last)revealFrame(last);
   if(placed<ids.length)notify('Some uploads need an unlocked frame or a new slide.');
 }
 if(tool==='Photos'||tool==='Templates')showPanel();save()
 }
}
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>{
 e.preventDefault();if(dialog.open)return;let p=art.contains(e.target)?coords(e):null;
 const id=e.dataTransfer.getData('text/plain');
 if(e.dataTransfer.files.length){replacing=false;importImages(e.dataTransfer.files,p)}
 else if(p&&Object.hasOwn(imgs,id))insertPhoto(id,p)
};
$('#files').onchange=e=>{importImages([...e.target.files]);e.target.value=''};
function download(blob,name){
 const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)
}
const safeName=()=>doc.name.replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,60)||'carousel';
function saveFile(){
 const used = new Set(doc.layers.filter(l=>l.type==='photo').map(l=>l.id));
 const included=Object.fromEntries(Object.entries(library).filter(([id])=>used.has(id)));
 download(new Blob([JSON.stringify({v:1,doc,library:included})],{type:'application/json'}),safeName()+'.scrl')}
function validProject(d,lib){
 const color=x=>/^#[0-9a-f]{6}$/i.test(x);
 return d&&Number.isInteger(d.n)&&d.n>0&&d.n<=20&&Object.hasOwn(formats,d.h)&&Number.isInteger(d.h)&&typeof d.name==='string'&&color(d.bg)&&(!d.gradient||color(d.gradient))&&(!d.paper||paperIds.includes(d.paper))&&d.layers.length<=500&&
 Object.entries(lib).every(([k,v])=>/^[a-f0-9-]{36}$/i.test(k)&&(/^data:image\/(png|jpeg);base64,/.test(v)||videoSource(v)))&&
 d.layers.every(l=>[l.x,l.y,l.w,l.h,l.a].every(Number.isFinite)&&l.w>0&&l.h>0&&l.w<=50000&&l.h<=50000&&(
 l.type==='photo'?(l.id===null||base.includes(l.id)||Object.hasOwn(lib,l.id))&&[l.zoom,l.dx,l.dy].every(Number.isFinite):
 l.type==='text'?typeof l.txt==='string'&&l.txt.length<=500&&['DM','Ink','Dolce','Georgia','monospace'].includes(l.font)&&color(l.color):
 l.type==='sticker'&&typeof l.shape==='string'&&color(l.color)))
}
$('#open').onchange=async e=>{
 try{const data=JSON.parse(await e.target.files[0].text());
 if(data.v!==1||!validProject(data.doc,data.library))throw Error();
 await Promise.all(Object.entries(data.library).map(([id,url])=>loadImg(id,url)));
 Object.assign(library,data.library);commit(()=>{doc=data.doc;sel=null},true);notify('Project opened')
 }catch{notify('Choose a valid .scrl project.')}e.target.value=''
};
function rename(){
 const n=input('text',doc.name);n.maxLength=65;
 const ok=()=>{if(n.value.trim()){dialog.close();commit(()=>doc.name=n.value.trim())}};
 n.onkeydown=e=>{if(e.key==='Enter')ok()};
 modal('Rename project',n,button('Rename',ok,null,'Rename','btn red'));n.select()
}
function preview(i=0){
 previewIndex=i;
 const cv=el('canvas');cv.id='view';
 const dots=el('div');dots.id='dots';
 const row=el('div','row'),counter=el('span');
 const prev=button('Previous slide',()=>go(previewIndex-1),'left'),next=button('Next slide',()=>go(previewIndex+1),'right');
 function go(j){
 previewIndex=clamp(j,0,doc.n-1);render(cv,previewIndex);
 counter.textContent=(previewIndex+1)+' / '+doc.n;
 prev.disabled=previewIndex===0;next.disabled=previewIndex===doc.n-1;
 [...dots.children].forEach((b,k)=>b.classList.toggle('chosen',k===previewIndex))
 }
 let x;cv.onpointerdown=e=>{x=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointerup=e=>{if(Math.abs(e.clientX-x)>25)go(previewIndex+Math.sign(x-e.clientX))};
 for(let j=0;j<doc.n;j++)dots.append(button('View slide '+(j+1),()=>go(j)));
 row.append(prev,counter,next);go(i);
 row.hidden=dots.hidden=doc.n===1;
 modal('Preview',cv,dots,row,button('Export',()=>{stopPreview();exportDialog(previewIndex)},'download','Export','btn red'));
 livePreview(cv)
}
function exportAdvice(h,ext,clips){
 const video=ext==='mp4'||ext==='webm';
 const tips=[];
 if(h===1920)tips.push(video?'Vertical video for Reels or Stories.':'Story size. Choose 4:5 for a feed post to avoid cropping.');
 else if(video)tips.push('For full-screen Reels or Shorts, choose 9:16 before exporting.');
 else tips.push(ext==='png'?'Lossless image. Use JPEG for a smaller upload.':'Sized for Instagram feed photos.');
 if(ext==='webm')tips.push('This browser records WebM. Convert to H.264 MP4 before uploading to Instagram.');
 if(video)tips.push('Muted video. Keep this tab visible during recording.');
 else if(clips)tips.push('This saves a still frame. Motion is not included.');
 return tips.join(' ')
}
function unusedSlides(d){
 const empty=[];
 for(let i=0;i<d.n;i++){
   const visible=d.layers.some(l=>{
     if((l.type==='photo'&&!l.id)||l.opacity===0||(l.type==='text'&&!l.txt.trim()))return false;
     const c=Math.abs(Math.cos(rad(l.a))),s=Math.abs(Math.sin(rad(l.a)));
     const x=(c*l.w+s*l.h)/2,y=(s*l.w+c*l.h)/2;
     return l.x+x>W*i+.01&&l.x-x<W*(i+1)-.01&&l.y+y>0&&l.y-y<d.h
   });
   if(!visible)empty.push(i+1)
 }
 return empty
}
function exportDialog(i=-1){
 const mime=videoMime(),clips=activeClips(),suffix=mime.startsWith('video/mp4')?'mp4':'webm';
 const formatsOut={jpg:'JPEG · High quality',png:'PNG · Lossless'};
 if(mime&&clips.length)formatsOut[suffix]=suffix.toUpperCase()+' · Muted video';
 const format=selectOf(formatsOut,mime&&clips.length?suffix:'jpg');
 const duration=selectOf({3:'3 seconds',5:'5 seconds',10:'10 seconds',15:'15 seconds'},'5');
 const lengthField=field('Clip length',duration);
 const hint=el('p','exportHint');hint.setAttribute('aria-live','polite');
 const summary=el('div','exportSummary'),thumb=el('canvas'),detail=el('div'),info=el('small');
 detail.append(el('strong','',doc.name),info);
 summary.append(thumb,detail);
 const options={all:'All slides (.zip)'};for(let j=1;j<=doc.n;j++)options[j]='Slide '+j;
 const which=selectOf(options,doc.n===1?'1':i<0?'all':String(i+1));
 const btn=button('Download',async()=>{
 const ext=format.value,all=which.value==='all';btn.disabled=true;
 format.disabled=duration.disabled=which.disabled=true;
 $('#closeModal').disabled=true;dialog.oncancel=e=>e.preventDefault();
 try{
 const entries=[],cv=el('canvas'),name=safeName();
 for(let j=0;j<doc.n;j++){
 if(!all&&j!==+which.value-1)continue;
 btn.replaceChildren('Rendering slide '+(j+1)+'…');
 render(cv,j);const blob=ext===suffix?await recordSlide(cv,j,+duration.value,mime):await new Promise(ok=>cv.toBlob(ok,ext==='png'?'image/png':'image/jpeg',.96));
 if(!blob?.size)throw Error();
 const file=String(j+1).padStart(2,'0')+'.'+ext;
 if(!all){download(blob,name+'-'+file);break}
 entries.push({name:file,bytes:new Uint8Array(await blob.arrayBuffer())})
 }
 if(all)download(makeZip(entries),name+'.zip');
 dialog.close();notify('Export ready')
 }catch{btn.textContent='Try again';btn.setAttribute('aria-label','Try again');btn.disabled=false;hint.hidden=false;hint.textContent='Export failed. Try one slide or a different format.'}
 finally{format.disabled=duration.disabled=which.disabled=$('#closeModal').disabled=false;dialog.oncancel=null}
 },'download','Download','btn red');
 format.onchange=which.onchange=()=>{
   const all=which.value==='all',ext=format.value;
   lengthField.hidden=ext!==suffix;
   const idx=all?0:Number(which.value)-1;
   render(thumb,idx,108);
   info.textContent=(all?doc.n+' slides':'Slide '+(idx+1))+' · 1080 × '+doc.h+' px';
   hint.textContent=exportAdvice(doc.h,ext,clips.length)+(all?' Unzip and select the files in number order.':'');
   const empty=doc.layers.some(l=>l.type==='photo'&&!l.id&&(all||Math.floor(l.x/W)===idx));
   const unused=unusedSlides(doc).filter(j=>all||j===idx+1);
   if(unused.length)hint.textContent+=' Background only on '+(unused.length===1?'slide ':'slides ')+unused.join(', ')+'.';
   else if(empty)hint.textContent+=' Empty frames will be omitted.';
   btn.lastChild.textContent='Download '+(all?'ZIP':ext.toUpperCase());
   btn.setAttribute('aria-label',btn.lastChild.textContent)
 };
 format.onchange();
 modal(doc.n===1?'Export post':'Export carousel',summary,field('Format',format),...(doc.n===1?[]:[field('Slides',which)]),lengthField,hint,btn)
}
function help(){
 modal('Using Scrl',el('p','','New posts start on one slide. Click the slide count above the canvas to fit your project to 1–20 slides. The + button adds a blank slide.'),el('p','','Tick photos to fit them into the template. Untick to free a frame. Clear removes all unlocked photos while keeping the design. Drag a photo for free placement.'),el('p','','Upload photos or drag them onto the canvas. Select a layer to move it, drag a corner to resize, or use the round handle to rotate. Double-click to edit.'),
 el('p','','Select a photo and choose Replace to keep its framing or span the carousel. Use Layers to select covered or locked items.'),
 el('p','','Press V to select, H to pan, Delete to remove and Ctrl/⌘ + Z to undo. Use the project menu to download a backup.'),
 el('p','','Export all slides, unzip the file and select the numbered images in order for your Instagram carousel.'))
}
// The workspace palette never enters the project or its exported artwork.
function setupAppearance(){
 paths.moon='M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z';
 paths.sun='M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5';
 const system=matchMedia('(prefers-color-scheme: dark)');
 const key='scrl.appearance';
 let choice;
 try{choice=localStorage.getItem(key)}catch{}
 const toggle=button('Appearance',()=>{
   choice=document.documentElement.dataset.theme==='dark'?'light':'dark';
   try{localStorage.setItem(key,choice)}catch{}
   paintTheme()
 });
 toggle.id='theme';
 $('#undo').before(toggle);
 function paintTheme(){
   const dark=choice?choice==='dark':system.matches;
   document.documentElement.dataset.theme=dark?'dark':'light';
   toggle.title='Switch to '+(dark?'light':'dark')+' mode';
   toggle.setAttribute('aria-label',toggle.title);
   toggle.innerHTML=icon(dark?'sun':'moon')
 }
 system.addEventListener?.('change',paintTheme);
 paintTheme()
}
function connect(){
 setupAppearance();
 $('#preview').setAttribute('aria-label','Preview');
 $('#project').setAttribute('aria-label','Project menu');
 $('dialog h2').id='dialogTitle';
 dialog.setAttribute('aria-labelledby','dialogTitle');
 $('#guides').title='Show slide boundaries';
 $('#ratio').title='Choose post size';
 $('#count').title='Change slide count';
 $('#saved').setAttribute('role','status');
 $$('.handle').forEach(b=>b.setAttribute('aria-label','Resize from corner'));
 const nav=$('nav');
 for(const name of ['Photos','Templates','Text','Stickers','Background','Layers']){
 const b=button(name,()=>openPanel(tool===name?'':name),name,name==='Background'?'Canvas':name);if(name==='Background')b.setAttribute('aria-label','Canvas background');nav.append(b)
 }
 const h=button('Help',help,'help','Help');h.id='help';nav.append(h);
 $('#closePanel').onclick=()=>openPanel('');$('#closeModal').onclick=()=>dialog.close();
 dialog.onclose=stopPreview;dialog.onclick=e=>{if(!$('#closeModal').disabled&&e.target===dialog&&e.clientX!==0){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
 document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target))pop.hidden=true});
 $('#project').onclick=e=>menu(e.currentTarget,[['Rename',rename,'edit'],[demo?'Main editor':'Paper demo',()=>location.assign(demo?'./':'?demo=paper'),'Templates'],['New post',()=>applyTemplate(setSlideCount(blank(),1)),'plus'],['Open project',()=>$('#open').click(),'upload'],['Download project',saveFile,'download'],['Help',help,'help']]);
 $('#preview').onclick=()=>preview();$('#export').onclick=()=>exportDialog();
 $('#undo').onclick=()=>restore(true);$('#redo').onclick=()=>restore(false);
 $('#ratio').onclick=sizeMenu;
 $('#count').onclick=countMenu;$('#append').onclick=addSlide;
 $('#guides').onclick=e=>{guide=!guide;e.currentTarget.setAttribute('aria-pressed',guide);layout()};
 $('#plus').onclick=()=>zoomBy(1.25);$('#minus').onclick=()=>zoomBy(.8);$('#fit').onclick=$('#zoom').onclick=fit;
 $('#pan').onclick=()=>setPan(true);$('#select').onclick=()=>setPan(false);
 document.onkeydown=e=>{
 if(dialog.open){if(doc.n>1&&$('#view')&&['ArrowLeft','ArrowRight'].includes(e.key))$('button[title="'+(e.key==='ArrowLeft'?'Previous':'Next')+' slide"]').click();return}
 if(drag)return;
 if(e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
 const key=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
 if(mod&&['z','y','d','s'].includes(key)){e.preventDefault();if(key==='s')saveFile();else if(key==='d')duplicate();else restore(key==='z'&&!e.shiftKey);return}
 if(mod||e.altKey)return;
 if(key==='escape'){if(!pop.hidden)pop.hidden=true;else if(sel)choose(null);else openPanel('')}
 if(key==='h'||key==='v')setPan(key==='h');
 if(key==='delete'||key==='backspace')remove();
 if(sel&&!sel.locked&&key.startsWith('arrow')){
 e.preventDefault();const delta=e.shiftKey?10:1;
 commit(()=>{sel.x=clamp(sel.x+delta*((key==='arrowright')-(key==='arrowleft')),0,W*doc.n);sel.y=clamp(sel.y+delta*((key==='arrowdown')-(key==='arrowup')),0,doc.h)})
 }
 };
 new ResizeObserver(()=>layout()).observe(scrollBox)
}
async function start(){
 const draft=readDraft().catch(()=>{warnSave();return null});
 await Promise.all([...paperIds.map((id,i)=>loadImg(id,'assets/paper'+i+'.jpg')),...base.map(id=>loadImg(id,'assets/'+id+'.jpg')),...['16px DM','bold 16px DM','16px Ink','16px Dolce'].map(f=>document.fonts.load(f))]);
 const stored=await draft;
 if(stored){Object.assign(library,stored.library);await Promise.all(Object.entries(library).map(([id,url])=>loadImg(id,url)))}
 doc=stored?.doc||setSlideCount(demo?paperTemplates(base)[0]:summer(),1);connect();openPanel(innerWidth>970?(demo?'Templates':'Photos'):'');refresh()
}
start().catch(()=>notify('Could not load editor assets. Reload to try again.'));
