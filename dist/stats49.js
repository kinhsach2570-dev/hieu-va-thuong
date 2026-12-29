(()=>{
 const btn=document.getElementById('opt49')
 let off=navigator.globalPrivacyControl===true,ready=false,clock=0,last=Date.now(),timer
 try{off=off||localStorage.getItem('off49')==='1'}catch{off=true}
 const host=document.referrer?new URL(document.referrer).hostname:''
 let src=''
 if(host&&!/(^|\.)tutamhieuhanh\.com$/.test(host)){
 src=[['Google',/(^|\.)google\./],['Facebook',/(^|\.)(facebook\.com|fb\.com)$/],['TikTok',/(^|\.)tiktok\.com$/],['Zalo',/(^|\.)zalo\.(me|vn)$/],['YouTube',/(^|\.)youtube\.com$/]].find(x=>x[1].test(host))?.[0]||'Khác'
 }
 const seen=new Set()
 function send(event,id=null){
 if(off)return
 const b=document.cookie.match(/(?:^|; *)hvt44=([a-f0-9-]{36})(?:;|$)/i)?.[1]
 if(!b)return
 const key=new Date(Date.now()+25200000).toISOString().slice(0,10)+event+id
 if((id||event==='visit')&&seen.has(key))return
 if(id||event==='visit')seen.add(key)
 window.HVT.publicApi('/rest/v1/rpc/hvt49_event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_b:b,p_event:event,p_src:src,p_work:id})}).catch(()=>seen.delete(key))
 }
 window.stats49=send
 const label=()=>{if(btn)btn.textContent=off?'Bật thống kê chi tiết':'Tắt thống kê chi tiết'}
 label()
 if(btn)btn.onclick=()=>{
 if(navigator.globalPrivacyControl===true){btn.textContent='Đã tắt theo trình duyệt';return}
 try{localStorage.setItem('off49',off?'0':'1');off=!off;clock=0;label();if(!off)send('visit')}catch{btn.textContent='Không thể lưu lựa chọn'}
 }
 const visit=()=>{if(!document.hidden)send('visit')}
 setTimeout(visit,800)
 document.addEventListener('visibilitychange',()=>{last=Date.now();visit()})
 setInterval(()=>{
 const now=Date.now(),delta=now-last;last=now
 if(document.hidden||off)return
 visit()
 if(delta>0&&delta<20000)clock+=delta
 if(clock>=60000){send('tick');clock-=60000}
 },10000)
 const search=document.querySelector('#search')
 search?.addEventListener('input',()=>{
 clearTimeout(timer)
 timer=setTimeout(()=>{if(search.value.trim()&&Number.isInteger(window.results49))send(window.results49?'search':'miss')},1400)
 })
})()
