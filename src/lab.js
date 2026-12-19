const lesson={fc:4,unit:1,start:0,n:2,values:'10, 258',tid:1,error:0}
function mountLab(tcp){
 const lab=$('#lab'),s=lesson
 if(!tcp&&(s.unit<1||s.unit>247))s.unit=1
 let frames,selected=[0,0],expanded=false
 function controls(){
  const num=(k,title)=>'<label>'+title+'<input inputmode="numeric" type="text" name="'+k+'" value="'+s[k]+'"></label>'
  lab.innerHTML=`<div class="labtools">
    <div class="row"><div class="mode"><a href="#rtu" class="${tcp?'':'hit'}">RTU</a><a href="#tcp" class="${tcp?'hit':''}">TCP</a></div><button class="preset">示例 · 读 76 个</button></div>
    <div class="func">${[3,4,6,16].map(k=>'<button data-f="'+k+'" aria-pressed="'+(k===s.fc)+'"><b>0x'+hexMB(k)+'</b>'+functionsMB[k][0]+'</button>').join('')}</div>
    <div class="params">${tcp?num('tid','事务 ID'):''}${num('unit',tcp?'单元 ID':'站号')}${num('start','起始偏移')}${s.fc<6?num('n','数量'):'<label class="values">'+(s.fc===6?'写入值':'写入值（逗号分隔）')+'<input name="values"></label>'}
    <label>模拟应答<select name="error">${errorsMB.map((x,i)=>'<option value="'+i+'" '+(i===s.error?'selected':'')+'>'+(i?'0'+i+' · ':'')+x+'</option>').join('')}</select></label></div>
    <div class="hint">参数用十进制，报文用十六进制。仅模拟，不连接设备。</div></div>
    <div id="packets"></div><div id="explain" aria-live="polite"></div>`
  if(s.fc>=6)lab.querySelector('[name=values]').value=s.values
  render()
 }
 function render(){
  const box=$('#packets')
  const number=v=>/^\d+$/.test(v)?Number(v):NaN
  const get=k=>number(lab.querySelector('[name='+k+']').value.trim())
  const values=s.fc>=6?lab.querySelector('[name=values]').value.split(/[,，]/).map(x=>number(x.trim())):[]
  const next={tcp,unit:get('unit'),start:get('start'),tid:tcp?get('tid'):s.tid,n:s.fc<6?get('n'):values.length,values,error:get('error'),fc:s.fc}
  try{frames=framesMB(next)}
  catch(e){frames=null;box.innerHTML='<div role="alert">'+esc(e.message)+'</div>';$('#explain').innerHTML='';return}
  Object.assign(s,{unit:next.unit,start:next.start,tid:next.tid,error:next.error})
  if(s.fc<6)s.n=next.n
  else s.values=values.join(', ')
  let offset=frames[0].fields.findIndex(f=>f.key==='fc')
  selected=[0,offset]
  box.innerHTML=`<div class="legend"><span>${tcp?'MBAP · 7 字节':'站号 · 1 字节'}</span><span>功能码 + 数据 · PDU</span>${tcp?'':'<span>CRC · 2 字节</span>'}</div>`+
  frames.map(({fields,bytes},j)=>{
    let folded=fields.length>15&&!expanded
    return `<div class="pkt"><div class="row"><strong>${j?(s.error?'异常应答':'正常应答'):'请求'} <i>${j?'←':'→'}</i></strong><small>${bytes.length} B</small><button data-copy="${j}">复制整帧</button></div><div class="cells">${fields.map((f,i)=>{
      if(folded&&i>=9&&i<fields.length-2)return i===9?'<button data-expand>展开其余 '+(fields.length-11)+' 个字段</button>':''
      return '<button class="'+f.part+'" data-field="'+j+','+i+'"><b>'+showMB(f.bytes)+'</b>'+f.label+'</button>'
    }).join('')}</div></div>`
  }).join('')+(expanded?'<button data-expand>收起长帧</button>':'')
  explain()
 }
 function explain(){
  const [j,i]=selected,f=frames[j].fields[i]
  lab.querySelectorAll('[data-field]').forEach(el=>{
    const [a,b]=el.dataset.field.split(',').map(Number),g=frames[a].fields[b]
    el.classList.toggle('linked',g.key===f.key)
    el.setAttribute('aria-pressed',a===j&&b===i)
  })
  $('#explain').innerHTML=`<div class="row"><strong>${j?'应答':'请求'} · ${f.label}　${showMB(f.bytes)}</strong><small>偏移 ${f.offset}${f.bytes.length===2?'–'+(f.offset+1):''}</small></div><p>${f.tip}</p><div class="row"><button data-step="-1">← 上一字段</button><span>${i+1} / ${frames[j].fields.length}</span><button data-step="1">下一字段 →</button></div>`
 }
 lab.oninput=()=>{expanded=false;render()}
 lab.onclick=async e=>{
  const b=e.target.closest('button')
  if(!b)return
  const a=b.dataset
  if(b.matches('.preset')){Object.assign(s,{fc:4,start:0,unit:1,n:76,error:0,tid:1});expanded=false;controls()}
  else if(a.f){
   const fc=+a.f
   if(fc!==s.fc){s.fc=fc;s.values=fc===6?'10':'10, 258';s.n=2;s.error=0}
   expanded=false;controls()
  }else if(a.field){selected=a.field.split(',').map(Number);explain()}
  else if('expand' in a){expanded=!expanded;render()}
  else if(a.step){
    let [j,i]=selected;i+=Number(a.step)
    if(i<0||i>=frames[j].fields.length){j=1-j;i=i<0?frames[j].fields.length-1:0}
    const target=j+','+i
    if(!lab.querySelector('[data-field="'+target+'"]')){expanded=true;render()}
    selected=[j,i];explain()
    lab.querySelector('[data-step="'+a.step+'"]').focus({preventScroll:true})
  }else if('copy' in a){
    const txt=showMB(frames[a.copy].bytes)
    try{await navigator.clipboard.writeText(txt);b.textContent='已复制';setTimeout(()=>b.textContent='复制整帧',1400)}
    catch{window.prompt('选中并复制完整报文',txt)}
  }
 }
 controls()
}
