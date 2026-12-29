(()=>{
 const box=document.getElementById('growth49'),workspace=document.getElementById('workspace')
 const find=s=>box.querySelector(s),report=find('[data-report]'),status=find('[role=status]'),range=find('select')
 let serial=0
 function add(parent,tag,value='',cls=''){
 const n=document.createElement(tag);n.textContent=value;n.className=cls;parent.append(n);return n
 }
 function draw(data){
 const {visitors,returns,minutes,searches,misses,members,series,sources,ranked,since,today}=data
 const date=s=>s.split('-').reverse().join('/')
 status.textContent='Đến '+date(today)+' · Giờ Việt Nam · '+(since?'Dữ liệu truy cập từ '+date(since):'Chưa ghi nhận lượt truy cập')
 const tiles=add(report,'div','','tiles49')
 const pct=(a,b)=>b?(100*a/b).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%':'—'
 for(const [name,value] of [['Trình duyệt riêng biệt',visitors],['Quay lại trong 90 ngày',returns+' · '+pct(returns,visitors)],['Tài khoản mới',members],['Phút hiển thị / trình duyệt',visitors?(minutes/visitors).toLocaleString('vi-VN',{maximumFractionDigits:1}):'—'],['Lần tìm kiếm',searches],['Không có kết quả',misses+' · '+pct(misses,searches)]]){
 add(add(tiles,'div',name),'strong',value)
 }
 const heading=t=>add(report,'h3',t)
 heading('Bạn đọc từng ngày')
 const chart=add(report,'div','','chart49');chart.tabIndex=0
 const max=Math.max(1,...series.map(s=>s.n))
 for(const s of series){
 const n=add(chart,'div'),known=since&&s.day_key>=since
 add(n,'b',known?s.n:'—')
 add(n,'i').style.height=known?Math.round(125*s.n/max)+'px':'0px'
 add(n,'span',date(s.day_key).slice(0,5))
 }
 chart.scrollLeft=chart.scrollWidth
 const list=(title,rows,key)=>{
 heading(title)
 if(!rows.length)add(report,'p','Chưa có dữ liệu trong kỳ này.')
 for(const r of rows){const row=add(report,'div','','row49');add(row,'span',String(r[key]).normalize('NFC'));add(row,'b',r.n)}
 }
 list('Nguồn truy cập đầu tiên trong ngày',sources||[],'src')
 for(const [kind,action,title] of [['kinh','open','Kinh được mở nhiều'],['sach','open','Sách được mở nhiều'],['video','open','Video được mở nhiều'],['kinh','listen','Kinh được nghe nhiều'],['sach','listen','Sách được nghe nhiều']]){
 list(title,(ranked||[]).filter(r=>r.kind===kind&&r.action===action),'title')
 }
 add(report,'p','Nguồn và tác phẩm tính mỗi trình duyệt một lần mỗi ngày cho từng mục. Quay lại nghĩa là từng ghé vào ngày khác trong 90 ngày trước lần ghé gần nhất. Dấu — trên biểu đồ là ngày trước khi bắt đầu đo.')
 add(report,'p','Thời gian chỉ tính phút trọn vẹn khi trang hiển thị. Lượt mở video không xác nhận đã phát. Số tài khoản mới lấy theo ngày tạo, loại quản trị viên và tài khoản đã xóa.')
 }
 async function refresh(){
 const ticket=++serial;report.replaceChildren();status.textContent=''
 if(!box.open||workspace.hidden)return
 if(!document.getElementById('exitPreview').hidden){status.textContent='Đăng nhập quản trị để xem số liệu.';return}
 status.textContent='Đang tổng hợp…'
 try{
 const data=await window.HVT.api('/rest/v1/rpc/hvt49_report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_days:Number(range.value)})})
 if(ticket===serial&&box.open&&!workspace.hidden)draw(data)
 }catch{if(ticket===serial){report.replaceChildren();status.textContent='Chưa tải được báo cáo. Kiểm tra kết nối, quyền quản trị và việc chạy V49.sql.'}}
 }
 box.ontoggle=range.onchange=find('button').onclick=refresh
 new MutationObserver(()=>{if(workspace.hidden){box.open=false;refresh()}}).observe(workspace,{attributes:true,attributeFilter:['hidden']})
})()
