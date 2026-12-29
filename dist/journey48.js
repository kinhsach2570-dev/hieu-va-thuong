(()=>{
'use strict'
const root=document.getElementById('journey48')
if(!root)return
const $=id=>root.querySelector('#'+id+'48'), say=s=>root.querySelector('output').textContent=s
const acts=[
['Một hơi thở','Trước khi mở tin nhắn đầu tiên, đặt điện thoại xuống và lắng nghe ba hơi thở tự nhiên.'],
['Lắng nghe trọn câu','Trong một cuộc trò chuyện, đợi người kia nói xong. Thử nhắc lại điều bạn hiểu trước khi góp ý.'],
['Nhớ ơn cha mẹ','Nhớ một việc nhỏ cha mẹ từng làm cho bạn. Nếu có thể, hãy nói lời cảm ơn. Hoặc làm một việc lành để tưởng nhớ.'],
['Một lời dịu dàng','Khi sắp buông lời trách móc, dừng lại. Hãy nói điều bạn mong muốn bằng một câu nhẹ nhàng.'],
['Bữa cơm tỉnh thức','Ăn ba miếng đầu tiên trong yên lặng. Nhớ đến những bàn tay đã góp phần làm nên bữa cơm.'],
['Bước chân thảnh thơi','Đi mười bước chậm rãi, cảm nhận từng lần bàn chân chạm đất. Nếu đang ngồi, hãy cảm nhận hai bàn tay đặt trên đùi.'],
['Bố thí một chút thời gian','Hỏi một người đang bận xem bạn có thể đỡ họ một việc nhỏ nào hôm nay.'],
['Tùy hỷ','Khi thấy người khác gặp điều tốt, hãy dành cho họ một lời chúc mừng thật lòng.'],
['Một câu kinh','Đọc chậm một câu kinh bạn yêu thích. Chọn một việc cụ thể để thực hành ý nghĩa của câu ấy.'],
['Chăm sóc chính mình','Dành vài phút ngồi yên. Nhận ra một điều mình đang cần và làm điều nhỏ nhất để chăm sóc mình.'],
['Giữ lời hứa','Nhớ lại một lời hứa còn dang dở. Hãy làm bước đầu tiên hoặc chủ động báo lại thời gian bạn có thể thực hiện.'],
['Biết đủ','Trước một món đồ định mua, thử nhìn lại thứ mình đã có và cân nhắc liệu có thể dùng tiếp.'],
['Gìn giữ sự sống','Chọn một hành động giúp bảo vệ sự sống quanh mình, như chăm một cây nhỏ hoặc dọn rác trên lối đi.'],
['Buông một điều','Viết ra một việc ngoài tầm tay. Gấp tờ giấy lại và quay về với việc bạn có thể làm trong hôm nay.'],
['Một lời xin lỗi','Nhớ một lần mình đã làm ai đó buồn. Nếu phù hợp, hãy xin lỗi cụ thể và nói cách bạn sẽ sửa.'],
['Chánh ngữ','Trước khi chuyển tiếp một câu chuyện, hãy kiểm tra xem điều ấy có thật, có ích và có đúng lúc hay không.'],
['Nhìn sâu','Khi thấy mình vội phán xét ai đó, thử tự hỏi người ấy có thể đang trải qua khó khăn gì.'],
['Vô thường','Quan sát ánh sáng trên một chiếc lá hoặc bên khung cửa. Dành một phút nhận ra điều đang đổi thay.'],
['Gieo lòng từ','Thầm chúc một người bạn gặp hôm nay được bình an. Nếu thuận duyên, trao cho họ một nụ cười.'],
['Một khoảng yên','Tắt thông báo trong năm phút. Dọn một góc nhỏ quanh mình và chú tâm vào từng động tác.']
]
const questions=[
'Bạn nhận ra điều gì khi chậm lại?','Trước và sau khi thực tập, lòng bạn có gì khác?','Điều gì khiến bạn thấy biết ơn?','Bạn muốn mang điều gì từ phút này sang ngày mai?','Khoảnh khắc nào khiến bạn muốn dừng lại lâu hơn?','Lúc nào bạn thấy mình dễ xao nhãng nhất?','Bạn có thể nhẹ nhàng hơn với mình ở đâu?','Điều gì hôm nay khác với dự tính của bạn?','Bạn muốn gửi lời cảm ơn đến ai?','Có điều gì bạn muốn thử lại theo cách khác?','Bạn thấy mình đang giữ chặt điều gì?','Bạn đã nhận ra nhu cầu nào của mình?','Điều nhỏ nào đáng được bạn trân trọng?','Bạn muốn chia sẻ điều vừa học với ai?','Lần sau, điều gì sẽ giúp bạn bắt đầu dễ hơn?','Bạn có nhận ra một thói quen cũ nào không?','Điều gì đã giúp bạn quay lại với hiện tại?','Nếu ghi lại một câu về hôm nay, bạn sẽ viết gì?','Bạn muốn dành thêm thời gian cho điều gì?']
const day=86400000,today=()=>Date.parse(new Date(Date.now()+7*3600000).toISOString().slice(0,10))
const format=d=>new Date(d).toLocaleDateString('vi-VN',{timeZone:'UTC'})
const prefix='hvt48:',start=Date.UTC(2026,0,1)
let date=today(),goal=365,records={},available=true,url='',file,words,dirty=false
try{
 const g=Number(localStorage.getItem(prefix+'goal'))
 if([7,14,21,30,365].includes(g))goal=g
 for(const k of Object.keys(localStorage))if(/^hvt48:\d+$/.test(k)){
 const v=JSON.parse(localStorage.getItem(k))
 if(v&&typeof v.note==='string')records[k.slice(prefix.length)]=v
 }
}catch{available=false;say('Không mở được bộ nhớ. Bạn vẫn có thể đọc và tạo ảnh.')}
function store(k,v){
 try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}
 catch{say('Không thể lưu. Hãy sao chép ghi chú trước khi rời trang.');return false}
}
function close(){
 if(url)URL.revokeObjectURL(url)
 url='';file=null;$('preview').hidden=true
}
function stats(){
 const r=records[date]||{}
 $('done').textContent=r.done?'✓ Đã thực tập · Hoàn tác':'Đánh dấu đã thực tập'
 $('done').setAttribute('aria-pressed',String(!!r.done))
 const days=Object.keys(records).map(Number).filter(d=>records[d].done||records[d].note).sort((a,b)=>b-a)
 const count=days.filter(d=>records[d].done).length
 $('progress').textContent=count+' ngày đã thực tập · '+(count>=goal?'Bạn đã đạt mục tiêu '+goal+' ngày.':'Mục tiêu '+goal+' ngày, không cần liên tiếp.')
 $('bar').max=goal;$('bar').value=Math.min(goal,count);$('bar').setAttribute('aria-label','Số ngày đã thực tập')
 $('history').replaceChildren(new Option('Chọn ngày…',''),...days.map(d=>new Option(format(d)+(records[d].done?' ✓':''),d)))
}
function show(d){
 if(dirty&&!confirm('Rời ngày này và bỏ thay đổi chưa lưu?'))return stats()
 date=d;dirty=false;close()
 const i=((date-start)/day%365+365)%365
 const [title,act]=acts[i%20],q=questions[i%19]
 words=[title,act,q]
 $('theme').textContent=title;$('act').textContent=act;$('ask').textContent=q
 $('date').textContent=format(date)+' · Ngày '+(i+1)+'/365'
 $('next').disabled=date>=today()
 $('prev').disabled=date<=today()-364&&!Object.keys(records).some(k=>+k<date)
 $('note').value=records[date]?.note||''
 if(available)say('')
 stats()
}
function write(note,done,message){
 const v={note,done}
 if(!store(date,v))return false
 records[date]=v;stats();say(message);return true
}
$('goal').value=goal
$('goal').onchange=()=>{if(store('goal',+$('goal').value)){goal=+$('goal').value;stats();say('Đã lưu mục tiêu.')}else $('goal').value=goal}
$('history').onchange=()=>{if($('history').value)show(+$('history').value)}
$('prev').onclick=()=>show(date-day)
$('next').onclick=()=>show(Math.min(today(),date+day))
$('today').onclick=()=>show(today())
$('note').oninput=()=>{dirty=true;say('Ghi chép chưa lưu.')}
$('done').onclick=()=>{const r=records[date]||{};write(r.note||'',!r.done,(r.done?'Đã bỏ đánh dấu.':'Đã ghi nhận ngày thực tập.')+(dirty?' Ghi chép chưa lưu.':''))}
$('save').onclick=()=>{if(write($('note').value,!!records[date]?.done,'Đã lưu trên trình duyệt này.'))dirty=false}
$('delete').onclick=()=>{if(confirm('Xóa ghi chép ngày '+format(date)+'?')&&write('',!!records[date]?.done,'Đã xóa ghi chép.')){$('note').value='';dirty=false}}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
$('close').onclick=close
$('image').onclick=()=>{
 close()
 const c=document.createElement('canvas');c.width=1080;c.height=1350
 const ctx=c.getContext('2d'),bg=ctx.createLinearGradient(0,0,600,1350)
 bg.addColorStop(0,'#153e35');bg.addColorStop(1,'#305b48');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350)
 ctx.strokeStyle='#dfc584';ctx.lineWidth=2;ctx.strokeRect(44,44,992,1262)
 ctx.save();ctx.translate(540,243)
 for(let i=-2;i<=2;i++){ctx.save();ctx.rotate(i*.59);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-50,-45,-23,-93,0,-128);ctx.bezierCurveTo(23,-93,50,-45,0,0);ctx.stroke();ctx.restore()}
 ctx.restore();ctx.textAlign='center'
 function lines(text,y,size,color,bold=false){
 ctx.font=(bold?'600 ':'')+size+'px Arial, sans-serif';ctx.fillStyle=color
 let line=''
 for(const word of text.split(' ')){
 if(ctx.measureText((line+' '+word).trim()).width>855){ctx.fillText(line,540,y);y+=size*1.55;line=''}
 line=(line+' '+word).trim()
 }
 ctx.fillText(line,540,y);return y+size*1.55
 }
 const gold='#f2d99d',ivory='#fffcf1'
 lines('365 NGÀY HIỂU VÀ THƯƠNG',324,31,gold,true)
 let y=lines(words[0],452,60,ivory,true)
 y=lines(words[1],y+35,44,ivory)
 lines(words[2],y+52,39,gold)
 lines(format(date)+'   ·   tutamhieuhanh.com',1220,33,ivory)
 const chosen=date
 c.toBlob(blob=>{
 if(chosen!==date)return
 if(!blob)return say('Chưa tạo được ảnh. Vui lòng thử lại.')
 close();url=URL.createObjectURL(blob)
 const preview=$('preview')
 preview.querySelector('img').src=url;preview.querySelector('a').href=url
 preview.hidden=false
 if(typeof File==='function')file=new File([blob],'Hieu-va-Thuong.png',{type:'image/png'})
 $('send').hidden=!(file&&navigator.share&&navigator.canShare?.({files:[file]}))
 },'image/png')
}
$('send').onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')say('Hãy tải ảnh về để chia sẻ.')}}
show(date);root.hidden=false
})()
