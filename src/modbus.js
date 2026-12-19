// The encoder is shared by the offline page and the protocol tests.
const functionsMB = {
  3:['读保持寄存器','读取保持寄存器。正常应答只给出字节数和数据，起始地址要从请求中找。'],
  4:['读输入寄存器','读取输入寄存器。即使偏移相同，03 和 04 也访问不同的寄存器表。'],
  6:['写单个寄存器','写一个保持寄存器。正常应答回显地址和值，RTU 请求与正常应答逐字节相同。'],
  16:['写多个寄存器','连续写保持寄存器。正常应答只确认起始地址和数量，不回传写入值。']
}
const hexMB = n=>n.toString(16).toUpperCase().padStart(2,'0')
const showMB = bytes=>bytes.map(hexMB).join(' ')
const wordMB = n=>[n>>8,n&255]
function crcMB(bytes){
  let c=65535
  for(const b of bytes){
    c^=b
    for(let i=0;i<8;i++) c=(c&1)?(c>>>1)^0xA001:c>>>1
  }
  return [c&255,c>>8]
}
const errorsMB=['正常应答','非法功能','非法数据地址','非法数据值','服务器设备故障']
function framesMB({tcp,fc,unit,start,n,values,tid,error}){
  const read=fc===3||fc===4
  const valid=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
  if(!functionsMB[fc]||!valid(error,0,4)) throw Error('请选择功能码与应答类型。')
  if(!valid(unit,tcp?0:1,tcp?255:247)) throw Error(tcp?'单元 ID 范围为 0–255。':'单播站号范围为 1–247。')
  if(tcp&&!valid(tid,0,65535)) throw Error('事务 ID 范围为 0–65535。')
  if(!valid(start,0,65535)) throw Error('起始偏移范围为 0–65535。')
  const max=read?125:fc===6?1:123
  if(!valid(n,1,max)) throw Error('寄存器数量应为 1–'+max+'。')
  if(start+n>65536) throw Error('末地址超过 65535，请减小偏移或数量。')
  if(!read&&(values.length!==n||!values.every(v=>valid(v,0,65535)))) throw Error('每个寄存器需填写 0–65535 的整数，多个值用逗号分隔。')
  const field=(key,label,bytes,tip)=>({key,label,bytes,tip})
  const fcField=field('fc','功能码',[fc],'0x'+hexMB(fc)+' · '+functionsMB[fc][1])
  const address=field('addr','起始偏移',wordMB(start),'从偏移 '+start+' 开始，覆盖 '+start+' 至 '+(start+n-1)+'。按设备手册核对基址，勿直接套用 3xxxx 或 4xxxx 编号。')
  const count=field('size','数量',wordMB(n),n+' 个寄存器 × 2 字节 = '+2*n+' 字节数据。数量字段本身占 2 字节。')
  const size=field('size','数据字节数',[n*2],'0x'+hexMB(n*2)+' = '+n*2+'，只统计后面的 '+n+' 个寄存器值，不包含本字段、功能码或帧头帧尾。')
  const words=Array.from({length:n},(_,i)=>{
    const x=read?(2301+14*i):values[i]
    return field('val'+i,'偏移 '+(start+i),wordMB(x),'第 '+(i+1)+' 个寄存器，偏移 '+(start+i)+'。'+showMB(wordMB(x))+' 按无符号 16 位数解读为 '+x+'。高字节先传。'+(read?'这是模拟读数，量纲与倍率取决于设备手册。':'这是示例写入值。'))
  })
  const req=[fcField,address,...(fc===6?words:fc===16?[count,size,...words]:[count])]
  let rsp=read?[fcField,size,...words]:fc===6?req:[fcField,address,count]
  if(error)rsp=[field('fc','异常功能码',[fc|128],'原功能码 0x'+hexMB(fc)+' 置最高位得到 0x'+hexMB(fc|128)+'。这是有效的异常应答。'),field('error','异常码',[error],errorsMB[error]+'。'+['','检查设备是否支持该功能。','检查寄存器表、偏移和整个访问区间。','检查数量、字节数与请求格式。','设备执行请求时发生故障，查看设备诊断。'][error])]
  function pack(pdu){
    const len=1+pdu.flatMap(f=>f.bytes).length
    const head=tcp?[
      field('tid','事务 ID',wordMB(tid),'客户端分配的编号 '+tid+'，服务器在应答中回显，用它匹配请求和应答。'),
      field('pid','协议 ID',[0,0],'标准 Modbus TCP 的协议标识为 0x0000。'),
      field('length','长度',wordMB(len),'从单元 ID 起算，1 字节单元 ID + '+(len-1)+' 字节 PDU = '+len+'。完整报文为 6 + '+len+' = '+(len+6)+' 字节。')
    ]:[]
    head.push(field('unit',tcp?'单元 ID':'站号',[unit],tcp?'单元 ID 为 '+unit+'。网关可用它路由到串口从站，直连时按设备要求填写。':'单播地址 '+unit+'。地址 0 用于广播写，无应答，本页仅模拟单播。'))
    const bytes=[...head,...pdu].flatMap(f=>f.bytes)
    const crc=crcMB(bytes)
    const tail=tcp?[]:[field('crc','CRC16',crc,'从站号到 PDU 末尾共 '+bytes.length+' 字节参与校验。结果 0x'+hexMB(crc[1])+hexMB(crc[0])+'，低字节 '+hexMB(crc[0])+' 先发。')]
    let offset=0
    const fields=[...head,...pdu,...tail].map(f=>{
      const x={...f,offset,part:pdu.includes(f)?'pdu':tail.includes(f)?'tail':'head'}
      offset+=f.bytes.length
      return x
    })
    return {fields,bytes:fields.flatMap(f=>f.bytes)}
  }
  return [pack(req),pack(rsp)]
}
