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
