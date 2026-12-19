const assert=require('node:assert/strict')
const fs=require('node:fs')
eval(fs.readFileSync('src/modbus.js','utf8')+`
const base={fc:4,unit:1,start:0,n:76,tid:1,values:[],error:0}
const pair=framesMB(base)
assert.equal(showMB(pair[0].bytes),'01 04 00 00 00 4C F1 FF')
assert.equal(pair[1].bytes.length,157)
assert.equal(pair[1].bytes[2],152)
assert.equal(showMB(framesMB({...base,unit:17,fc:3,start:107,n:3})[0].bytes),'11 03 00 6B 00 03 76 87')
assert.equal(showMB(framesMB({...base,fc:6,start:1,n:1,values:[3],tcp:true})[1].bytes),'00 01 00 00 00 06 01 06 00 01 00 03')
assert.equal(showMB(framesMB({...base,fc:16,start:1,n:2,values:[10,258],tcp:true})[0].bytes),'00 01 00 00 00 0B 01 10 00 01 00 02 04 00 0A 01 02')
for(const fc of [3,4,6,16])for(const error of [0,1,2,3,4])for(const n of fc===6?[1]:[1,2,fc===16?123:125]){
 const opt={...base,n,fc,error,values:Array(n).fill(65535)}
 const r=framesMB(opt),t=framesMB({...opt,tcp:true})
 for(let i of [0,1]){
  assert.deepEqual(r[i].bytes.slice(0,-2),t[i].bytes.slice(6))
  assert.deepEqual(crcMB(r[i].bytes),[0,0])
  assert.equal(t[i].bytes.length-6,256*t[i].bytes[4]+t[i].bytes[5])
 }
 if(error)assert.deepEqual(r[1].bytes.slice(1,-2),[fc+128,error])
 else if(fc===6)assert.deepEqual(r[1].bytes,r[0].bytes)
 else if(fc===16)assert.equal(r[1].bytes.length,8)
 else assert.equal(r[1].bytes.length,n*2+5)
}
for(const bad of [{start:65535},{unit:0},{n:126},{n:0},{fc:16,n:124},{fc:6,n:1,values:[65536]}])assert.throws(()=>framesMB({...base,...bad}))
console.log('Modbus vectors, boundaries, RTU/TCP and exceptions passed')
`)
