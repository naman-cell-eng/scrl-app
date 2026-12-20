'use strict';
// Browser-native photo effects. Only fixed filter names and numeric adjustments
// are accepted, including when the source is an imported project.
const looks = {
  original: ['Original', ''],
  soft: ['Soft film', 'contrast(88%) saturate(90%) brightness(110%) sepia(9%)'],
  warm: ['Golden hour', 'sepia(27%) saturate(130%) brightness(106%)'],
  vivid: ['Vivid', 'saturate(150%) contrast(110%)'],
  cold: ['Cool', 'hue-rotate(12deg) saturate(84%) contrast(107%)'],
  mono: ['Monochrome', 'grayscale(1) contrast(112%)'],
  sepia: ['Sepia', 'sepia(1)'],
  fade: ['Faded print', 'brightness(110%) contrast(80%) sepia(18%)']
};

function applyLook(ctx,layer) {
  const selected=Object.hasOwn(looks,layer.look)?looks[layer.look][1]:'';
  const values=['brightness','contrast','saturate'].map(key=>{
    const value=layer[key];
    return Number.isFinite(value)&&value!==100?key+'('+clamp(value,0,250)+'%)':'';
  });
  const css=[selected,...values].filter(Boolean).join(' ');
  if(css)ctx.filter=css;
}

function extraTemplates(ids){
  const list=[];
  const grid=(name,cols,rows,gap,bg,frame='none',slides=3)=>{
    const d={...blank(),name,bg,n:slides};
    const w=(W-(cols+1)*gap)/cols,h=(d.h-(rows+1)*gap)/rows;
    for(let i=0;i<slides*cols*rows;i++){
      const x=Math.floor(i/(cols*rows))*W+gap+w/2+(i%cols)*(w+gap);
      const y=gap+h/2+Math.floor(i/cols)%rows*(h+gap);
      d.layers.push(photo(ids[i%ids.length],x,y,w,h,0,frame));
    }
    list.push(d);
  };
  grid('Contact sheet',2,2,26,'#ffffff');
  grid('Diptych',1,2,24,'#17181b');
  grid('Photo booth',1,3,30,'#fff7e5');
  grid('Split screen',2,1,0,'#222222');
  grid('Instant pairs',1,2,58,'#d5e5e0','print');
  grid('Nine squares',3,3,12,'#ffffff','none',1);
  grid('Portholes',2,2,24,'#fdd2bc','circle');
  const alternating={...blank(),name:'Postcards',bg:'#fff8e9'};
  for(let i=0;i<3;i++){
    const x=i*W+540;
    alternating.layers.push(photo(ids[i],x,i===1?855:495,1000,910),
      photo(ids[i+3],x,i===1?260:1090,790,440,i===1?5:-5,'print'));
  }
  list.push(alternating);
  const magazine={...blank(),name:'Travel journal',bg:'#f5efe3',layers:[
    photo(ids[0],W,675,W*2,1350),
    photo(ids[1],2090,640,725,890,7,'print'),
    textLayer('Summer',545,283,928,252,'Dolce'),
    textLayer('O N   T H E   R O A D',520,504,640,63),
    photo(ids[2],2800,675,712,1180),
    sticker('Sun',2410,170,200,200,'#ffca3d')
  ]};
  return [magazine,...list];
}

function addGradients(panel){
  panel.append(el('h3','','Gradients'));
  const group=el('div','grid compact');
  for(const [start,end] of [['#ffd6b4','#f88a87'],['#b1c2ff','#f8dbee'],['#a3e9d4','#faf1bd'],
    ['#181b39','#b780ca'],['#f8dc91','#fffcf6'],['#263f91','#59c9ef']]){
    const b=button('Gradient '+start+' to '+end,()=>commit(()=>{
      doc.bg=start;doc.gradient=end;delete doc.paper
    }),null,'','border');
    b.style.background='linear-gradient(150deg,'+start+','+end+')';group.append(b);
  }
  panel.append(group);
  if(doc.gradient){
    const end=input('color',doc.gradient);
    end.onchange=()=>commit(()=>doc.gradient=end.value);
    panel.append(field('End color',end),button('Use solid color',()=>commit(()=>delete doc.gradient),null,'Use solid color','border'));
  }
}

function videoSource(src){return /^data:video\/(mp4|webm);base64,/.test(src)}
function readClip(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=reject;
    reader.readAsDataURL(file);
  });
}
function loadClip(id,src){
  return new Promise((resolve,reject)=>{
    const v=document.createElement('video');
    v.muted=true;v.playsInline=true;v.loop=true;v.preload='auto';
    v.onloadeddata=()=>{
      if(!v.videoWidth||!v.videoHeight)return reject(Error('No video track'));
      v.width=v.videoWidth;v.height=v.videoHeight;
      const cv=el('canvas');cv.width=320;cv.height=Math.max(1,320*v.height/v.width);
      cv.getContext('2d').drawImage(v,0,0,cv.width,cv.height);
      v.poster=cv.toDataURL('image/jpeg',.8);
      imgs[id]=v;
      resolve(v);
    };
    v.onerror=reject;v.src=src;
  });
}
const isClip=im=>im?.tagName==='VIDEO';
const thumbnail=id=>isClip(imgs[id])?imgs[id].poster:imgs[id].src;
function activeClips(){
  return [...new Set(doc.layers.map(l=>imgs[l.id]).filter(isClip))];
}
let playback=0;
function stopPreview(){
  cancelAnimationFrame(playback);
  for(const v of activeClips())v.pause();
}
function livePreview(cv){
  const clips=activeClips();
  if(!clips.length)return;
  for(const v of clips)v.play().catch(()=>notify('Video playback unavailable.'));
  const frame=()=>{
    if(!dialog.open||!cv.isConnected)return stopPreview();
    render(cv,previewIndex);playback=requestAnimationFrame(frame);
  };
  frame();
}
function videoMime(){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return '';
  return ['video/mp4;codecs=avc1.42E032','video/mp4','video/webm;codecs=vp8','video/webm']
    .find(m=>MediaRecorder.isTypeSupported(m))||'';
}
async function recordSlide(cv,index,duration,mime){
  const clips=activeClips();
  await Promise.all(clips.map(async v=>{
    if(v.currentTime>.02)await new Promise((resolve,reject)=>{
      v.onseeked=()=>{v.onseeked=null;resolve()};
      v.currentTime=0;
      setTimeout(()=>reject(Error('Seek failed')),5000);
    });
  }));
  render(cv,index);
  const stream=cv.captureStream(30);
  const chunks=[];
  let tick;
  try {
    const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8000000});
    const finished=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      recorder.onerror=reject;
      recorder.onstop=()=>resolve(new Blob(chunks,{type:mime.split(';')[0]}));
    });
    await Promise.all(clips.map(v=>v.play()));
    recorder.start();
    render(cv,index);
    stream.getVideoTracks()[0].requestFrame?.();
    tick=setInterval(()=>render(cv,index),1000/30);
    const timer=setTimeout(()=>{
      if(recorder.state!=='inactive'){
        render(cv,index);stream.getVideoTracks()[0].requestFrame?.();
        setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop()},80);
      }
    },duration*1000);
    const result=await finished;
    clearTimeout(timer);
    if(!result.size)throw Error('Empty recording');
    return result;
  } finally{
    clearInterval(tick);
    clips.forEach(v=>v.pause());
    stream.getTracks().forEach(t=>t.stop());
  }
}
