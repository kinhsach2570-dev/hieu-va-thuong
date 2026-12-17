(()=>{
 const box=document.querySelector('#visits44'),status=box?.querySelector('[role=status]');
 const fmt=new Intl.NumberFormat('vi-VN');
 const name='hvt44',shared=['www.tutamhieuhanh.com','tutamhieuhanh.com'].includes(location.hostname);
 function identity(){
  const read=()=>document.cookie.split('; ').find(x=>x.startsWith(name+'='))?.slice(name.length+1);
  try{
   let id=read();
   if(!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id||'')){
    id=crypto.randomUUID();
    document.cookie=name+'='+id+'; Max-Age=31536000; Path=/; Secure; SameSite=Lax'+(shared?'; Domain=tutamhieuhanh.com':'');
   }
   return read()===id?id:null
  }catch{return null}
 }
 let busy=false,last=0;
 async function refresh(){
  if(busy||document.hidden||Date.now()-last<30000)return;
  busy=true;
  try{
   const id=navigator.locks?await navigator.locks.request(name,identity):identity();
   if(!id&&!box)return;
   const data=await window.HVT.api('/rest/v1/rpc/hvt44_visitors',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_browser:id})});
   if(!box)return;
   const counts=[data.today,data.month,data.year];
   if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0)||!data.day)throw Error();
   box.querySelectorAll('dd').forEach((n,i)=>n.textContent=fmt.format(counts[i]));
   status.textContent='Ngày '+data.day.split('-').reverse().join('/')+' · Mỗi trình duyệt được tính một lần trong từng kỳ.'+(id?'':' Trình duyệt này chưa được tính vì không lưu được mã.');
  }catch{
   if(box){box.querySelectorAll('dd').forEach(n=>n.textContent='—');status.textContent='Tạm thời chưa tải được thống kê.'}
  }finally{last=Date.now();busy=false}
 }
 refresh();document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh);
 if(box)setInterval(refresh,300000)
})();
