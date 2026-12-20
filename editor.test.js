const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = vm.createContext({
  TextEncoder, Blob, document: {querySelector:()=>({}), querySelectorAll:()=>[]}
});
const run = source => vm.runInContext(source, context);
for (const file of ['dist/zip.js','dist/media.js','dist/paper.js','dist/editor.js']) {
  run(fs.readFileSync(file,'utf8').replace(/\nstart\(\)\.catch[^\n]*/, ''));
}
test('ZIP directory and checksums', async()=>{
  const blob=run("makeZip(['01.jpg','02.jpg'].map(name=>({name,bytes:new TextEncoder().encode('123456789')})))");
  const bytes=Buffer.from(await blob.arrayBuffer());
  assert.equal(bytes.readUInt32LE(),0x04034b50);
  assert.equal(bytes.readUInt32LE(14),0xcbf43926);
  assert.equal(bytes.readUInt16LE(bytes.length-12),2);
  const offset=bytes.readUInt32LE(bytes.length-6);
  assert.equal(bytes.readUInt32LE(offset),0x02014b50);
  assert.equal(bytes.subarray(offset+46,offset+52).toString(),'01.jpg');
  assert.equal(bytes.subarray(-28,-22).toString(),'02.jpg');
});
test('sample and blank documents load, invalid image sources are rejected',()=>{
  assert.equal(run('validProject(summer(),{})'),true);
  assert.equal(run('validProject(blank(),{})'),true);
  assert.equal(run('validProject({...blank(),n:21},{})'),false);
  assert.equal(run("validProject(blank(),{bad:'https://example.com/image'})"),false);
});
test('adjacent output canvases use matching coordinates at their shared edge',()=>{
  const transforms=[];
  context.cv={getContext:()=>({setTransform:(...a)=>transforms.push(a),fillRect(){}})};
  run('render(cv,0,1080,blank());render(cv,1,1080,blank())');
  assert.equal(context.cv.width,1080);
  assert.equal(context.cv.height,1350);
  assert.equal(transforms[0][4]-transforms[1][4],1080);
});
test('every paper and grid template is a valid project with available media',()=>{
  assert.equal(run('paperTemplates(base).length'),9);
  assert.equal(run('[...paperTemplates(base),...extraTemplates(base)].every(d=>validProject(d,{}))'),true);
});
test('ripped edges are stable at the seam regardless of output scale',()=>{
  assert.equal(run('tear(0.5,4)'),run('tear(1080/2160,4)'));
  assert.notEqual(run('tear(0.4,4)'),run('tear(0.5,4)'));
});
test('a valid video project can be opened and unrelated URLs cannot',()=>{
  assert.equal(run("videoSource('data:video/mp4;base64,AA==')"),true);
  assert.equal(run("videoSource('https://example.com/file.mp4')"),false);
});

const evaluate = source => JSON.parse(run('JSON.stringify((()=>{'+source+'})())'));

test('all paper and grid templates can be emptied, saved and refilled without moving decorations',()=>{
  const result=evaluate(`
    const examples=[summer(),...paperTemplates(base),...extraTemplates(base)];
    return examples.map(d=>{
      const before=JSON.stringify(d.layers);
      const ids=photoFrames(d).map(l=>l.id);
      unsetFrames(d,()=>true);
      const clean=JSON.parse(JSON.stringify(d));
      const empty=photoFrames(clean).every(l=>l.id===null);
      if(!empty||!validProject(clean,{}))return d.name;
      ids.forEach(id=>seatPhoto(clean,id));
      return JSON.stringify(clean.layers)===before?null:d.name;
    }).filter(Boolean);
  `);
  assert.deepEqual(result,[]);
});
test('untick followed by a new tick keeps position, frame, filter and layer order',()=>{
  const [before,after,other]=evaluate(`
    const d=paperTemplates(base)[0],l=d.layers[0];
    Object.assign(l,{zoom:2,dx:.3,dy:-.4,look:'warm',contrast:125});
    const rest=JSON.stringify(d.layers.slice(1));
    const expected={...l,id:'photo4',zoom:1,dx:0,dy:0};
    unsetFrames(d,x=>x===l);
    seatPhoto(d,'photo4');
    return [expected,d.layers[0],rest===JSON.stringify(d.layers.slice(1))];
  `);
  assert.deepEqual(before,after);assert.ok(other);
});
test('full template grows in its existing rotated frame and contracts to the original',()=>{
  const result=evaluate(`
    const d=paperTemplates(base)[0],before=JSON.stringify(d.layers);
    const extra=seatPhoto(d,'photo5');
    const first=photoFrames(d)[0];
    const fit=extra.frame===first.frame&&extra.a===first.a&&extra.x!==first.x;
    unsetFrames(d,l=>l===extra);
    return [fit,JSON.stringify(d.layers)===before];
  `);
  assert.deepEqual(result,[true,true]);
});
test('photos uploaded as a batch fill gaps, then sample frames, leaving locked images untouched',()=>{
  assert.deepEqual(evaluate(`
    const d=summer(),p=photoFrames(d);
    p[0].locked=true;
    unsetFrames(d,l=>l===p[2]||l.locked);
    seatPhoto(d,'a',true);seatPhoto(d,'b',true);seatPhoto(d,'c',true);
    return photoFrames(d).map(l=>l.id)
  `),['coast','b','a','c']);
});
test('additional ticks across a blank carousel fill its slides before sharing a frame',()=>{
  const result=evaluate(`
    const d=blank();
    const centers=base.slice(0,3).map(id=>seatPhoto(d,id).x);
    for(const id of base.slice(3))seatPhoto(d,id);
    const count=photoFrames(d).length;
    unsetFrames(d,()=>true);
    return [centers,count,photoFrames(d).length];
  `);
  assert.deepEqual(result,[[540,1620,2700],7,3]);
});
test('empty frame placeholders are editor-only and never drawn into preview or download',()=>{
  const calls=[];
  context.ghostCtx={save(){},restore(){},translate(){},rotate(){},setLineDash(){},strokeRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){},fillRect(){calls.push(1)}};
  run('drawLayer(ghostCtx,photo(null,540,675,1080,1350))');
  assert.equal(calls.length,0);
  run('drawLayer(ghostCtx,photo(null,540,675,1080,1350),true)');
  assert.equal(calls.length,1);
});

test('all designs survive 1, 2 and 20 slides and return to their original layout',()=>{
  const failures=evaluate(`
    const cases=[...paperTemplates(base),...extraTemplates(base),summer(),blank()];
    return cases.filter(d=>{
      const original=JSON.stringify(d.layers),n=d.n;
      for(const count of [1,2,20,1,7,2,n]){
        setSlideCount(d,count);
        if(!validProject(d,{})||d.n!==count||d.layers.some(l=>l.x<0||l.x>count*W||l.y<0||l.y>d.h))return true;
      }
      return JSON.stringify(d.layers)!==original;
    }).map(d=>d.name)
  `);
  assert.deepEqual(failures,[]);
});
test('custom 20-slide carousel fits in one post with all photos still editable',()=>{
  const result=evaluate(`
    const d={...blank(),n:20};
    for(let i=0;i<20;i++)d.layers.push(photo(base[i%7],(i+.5)*W,675,W,1350));
    setSlideCount(d,1);
    const centers=new Set(d.layers.map(l=>[l.x,l.y].join(':')));
    const fits=d.layers.every(l=>l.x-l.w/2>=0&&l.y-l.h/2>=0&&l.x+l.w/2<=W&&l.y+l.h/2<=d.h);
    return [centers.size,d.layers.length,fits];
  `);
  assert.deepEqual(result,[20,20,true]);
});
test('reflow keeps replacement media, effects, locks and caption edits across save and reload',()=>{
  assert.equal(run(`(()=>{
    const d=setSlideCount(summer(),1);
    d.layers[2].txt='Changed';d.layers[0].locked=true;d.layers[0].contrast=135;
    fillFrame(d.layers[6],'photo4');
    const saved=JSON.parse(JSON.stringify(d));
    for(const count of [2,20,1]){
      setSlideCount(saved,count);
      if(saved.layers[2].txt!=='Changed'||!saved.layers[0].locked||saved.layers[0].contrast!==135||saved.layers[6].id!=='photo4')return false;
    }
    return true;
  })()`),true);
});
test('invalid counts cannot remove layers',()=>{
  for(const count of [0,21,2.5])assert.throws(()=>run('setSlideCount(summer(),'+count+')'),/1 to 20/);
});
test('tape and caption stay attached to a resized instant print',()=>{
  const result=evaluate(`
    const d=setSlideCount(summer(),2);
    const [p,tape,caption]=d.layers.slice(9);
    return [Math.abs(tape.y-(p.y-p.h/2))<tape.h,Math.abs(caption.y-p.y)<p.h/2];
  `);
  assert.deepEqual(result,[true,true]);
});

test('post sizes match the five output dimensions',()=>{
 assert.deepEqual(evaluate('return sizes.map(([h])=>[W,h,formats[h]])'),[
  [1080,1350,'4:5'],[1080,1080,'1:1'],[1080,1440,'3:4'],[1080,1920,'9:16'],[1080,566,'1.91:1']
 ]);
 assert.throws(()=>run('setHeight(blank(),0)'),/Unsupported/);
});
test('paper templates keep all layers when resizing and switching slide counts',()=>{
 assert.equal(run(`paperTemplates(base).every(d=>sizes.every(([h])=>{
   const count=d.layers.length;
   setHeight(setSlideCount(d,1),h);
   for(const n of [2,20,1])setSlideCount(d,n);
   return d.h===h && d.layers.length===count && validProject(d,{}) && d.slideLayout.h===h
 }))`),true)
});
test('export warnings distinguish photos, silent videos and WebM fallback',()=>{
 assert.match(run("exportAdvice(1350,'jpg',0)"),/Instagram feed/);
 assert.match(run("exportAdvice(1920,'jpg',1)"),/still frame/);
 assert.match(run("exportAdvice(1920,'webm',1)"),/Convert to H.264/);
 assert.match(run("exportAdvice(1920,'mp4',1)"),/Muted video/);
 assert.doesNotMatch(run("exportAdvice(1920,'mp4',1)"),/WebM/);
});
test('background-only checks skip empty frames and respect spanning photos',()=>{
 assert.deepEqual(evaluate(`const d=blank();
 d.layers=[photo(null,540,675,1080,1350),photo(base[0],2160,675,2160,1350)];
 return unusedSlides(d)`),[1]);
 assert.deepEqual(evaluate(`const d=blank();d.layers=[photo(base[0],1080,675,300,300,45)];
 return unusedSlides(d)`),[3]);
});
