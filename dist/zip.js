'use strict';
// A small ZIP writer for already-compressed images. All entries use method 0 (store).
function makeZip(entries){
  const table=Uint32Array.from({length:256},(_,i)=>{
    for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);
    return i;
  });
  const body=[],directory=[];
  let offset=0,size=0;
  for(const {name,bytes} of entries){
    const filename=new TextEncoder().encode(name);
    let sum=0xffffffff;
    for(const byte of bytes)sum=(sum>>>8)^table[(sum^byte)&255];
    const header=new DataView(new ArrayBuffer(30));
    header.setUint32(0,0x04034b50,true);
    header.setUint16(4,20,true);
    header.setUint16(12,33,true);
    header.setUint32(14,~sum,true);
    header.setUint32(18,bytes.length,true);
    header.setUint32(22,bytes.length,true);
    header.setUint16(26,filename.length,true);
    body.push(header,filename,bytes);
    const central=new DataView(new ArrayBuffer(46));
    central.setUint32(0,0x02014b50,true);
    central.setUint16(4,20,true);
    new Uint8Array(central.buffer,6,26).set(new Uint8Array(header.buffer,4));
    central.setUint32(42,offset,true);
    directory.push(central,filename);
    offset+=30+filename.length+bytes.length;
    size+=46+filename.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,entries.length,true);
  end.setUint16(10,entries.length,true);
  end.setUint32(12,size,true);
  end.setUint32(16,offset,true);
  return new Blob([...body,...directory,end],{type:'application/zip'});
}
