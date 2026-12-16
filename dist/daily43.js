(()=>{
'use strict';
const $=s=>document.querySelector(s), c=window.HVT, day=()=>window.HVTPhaseTwo.today(), user=()=>c.currentUser?.()?.id||'guest';
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=String(text).normalize('NFC');if(cls)n.className=cls;return n};
const link=(text,url)=>{const a=node('a',text);a.href=url;return a};
const button=(text,fn)=>{const b=node('button',text);b.type='button';b.onclick=fn;return b};
const valid=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&x<=day();
const date=x=>x.split('-').reverse().join('/');
const href=x=>'/?daily='+x+'#dailyReflection';
const key=()=>'hvt-days43-'+user();
function saved(){try{return JSON.parse(localStorage.getItem(key())||'[]').filter(valid)}catch{return []}}
function show({row,id}){
 const dialog=$('#reader'),host=$('#readerContent'),root=node('article',null,'paper43');
 dialog.classList.remove('chapter-reader');dialog.classList.add('reader-content-first');
 host.replaceChildren(node('small','KHOẢNG LẶNG · '+date(row.display_date)),node('h2',row.title),root);
 if(row.excerpt)root.append(node('blockquote',row.excerpt),node('p','Nguồn trích · '+row.source_label));
 root.append(node('h3','Lời suy ngẫm của Hiểu và Thương'),node('p',row.reflection),node('h3','Một việc lành hôm nay'),node('p',row.practice));
 dialog.showModal();dialog.scrollTop=0;
 window.HVTListen.attach({item:{id,title:row.title,daily43:true,kind:'sach'},before:root,root});
 const panel=host.querySelector('.listen-panel');if(panel){const fold=node('details',null,'reader-audio-fold');fold.open=true;panel.before(fold);fold.append(node('summary','Giọng đọc và hẹn giờ'),panel)}
}
window.Daily43={show};
let current;
function decorate(row){
 const host=$('#dailyContent');if(!host||!row||!valid(row.display_date))return;
 current=row;host.querySelector('.tools43')?.remove();const tools=node('div',null,'tools43 garden43'),d=row.display_date,id='daily43-'+d;
 const listen=button('▷  Nghe lời suy ngẫm',()=>window.openDaily43({daily43:true,id,row}));
 const mark=button('',()=>{const list=saved(),has=list.includes(d);try{localStorage.setItem(key(),JSON.stringify(has?list.filter(x=>x!==d):[d,...list]));sync();corner()}catch{mark.textContent='Thiết bị chưa cho phép lưu'}});
 function sync(){const has=saved().includes(d);mark.textContent=has?'♥  Đã lưu trên máy':'♡  Lưu trên máy';mark.setAttribute('aria-pressed',String(has))}
 sync();tools.append(listen,mark,button('Bài đã lưu',()=>{archive.open=true;$('#savedFold43').open=true;archive.scrollIntoView({block:'start'})}));host.append(tools);
}
window.addEventListener('daily43',e=>decorate(e.detail));decorate($('#dailyContent')?.daily43);
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d');
const archive=$('#archive43'),results=$('#results43'),more=$('#more43');
let rows=[],offset=0,version=0,done=false,busy=false;
function draw(){
 const query=fold($('#search43').value.trim());results.replaceChildren();
 for(const row of rows.filter(r=>fold(r.title).includes(query)))results.append(link(date(row.display_date)+'  ·  '+row.title,href(row.display_date)));
 if(!results.childElementCount)results.append(node('p',done?'Chưa có bài phù hợp.':'Chưa thấy trong các bài đã tải. Chọn Xem thêm để tìm tiếp.'));
 more.hidden=done
}
async function load(reset){
 if(busy&&!reset)return;const ticket=++version;busy=true;more.disabled=true;
 if(reset){rows=[];offset=0;done=false;results.textContent='Đang tìm bài…'}
 const exact=$('#date43').value;
 try{const list=await c.publicApi('/rest/v1/daily_reflections?select=display_date,title&published=eq.true&display_date=lte.'+day()+(exact?'&display_date=eq.'+encodeURIComponent(exact):'')+'&order=display_date.desc&limit=13&offset='+offset);
 if(ticket!==version)return;rows.push(...list.slice(0,12).filter(r=>valid(r.display_date)));offset+=12;done=list.length<13;draw()
 }catch{if(ticket===version){results.append(node('p','Chưa tải được kho bài. Vui lòng thử lại.'));more.hidden=false}}
 finally{if(ticket===version){busy=false;more.disabled=false}}
}
if(archive){archive.ontoggle=()=>{if(archive.open&&!rows.length)load(true)};$('#date43').max=day();$('#date43').onchange=()=>load(true);$('#search43').oninput=draw;more.onclick=()=>load(false)}
let generation=0;
async function corner(){
 const box=$('#saved43');if(!box)return;
 const stamp=++generation,days=[...new Set(saved())].sort().reverse();
 box.replaceChildren(node('h2','Khoảng lặng đã lưu'),node('p','Lưu riêng cho từng tài khoản trong trình duyệt này.'),link('Tìm bài theo ngày →','/#archive43'));
 if(archive)box.querySelector('a')?.remove();if(!days.length){box.append(node('p','Khi gặp một bài muốn đọc lại, hãy chọn ♡ Lưu trên máy.'));return}
 for(let i=0;i<days.length;i+=30){
 const group=days.slice(i,i+30);let map;
 try{const list=await c.publicApi('/rest/v1/daily_reflections?select=display_date,title&published=eq.true&display_date=in.('+group.join(',')+')');map=new Map(list.map(r=>[r.display_date,r.title]))}catch{}
 if(stamp!==generation)return;
 for(const d of group){const line=node('div',null,'savedrow43');line.append(link(date(d)+' · '+(map?.get(d)||(map?'Bài không còn công khai':'Xem lại bài')),href(d)),button('Bỏ lưu',()=>{try{localStorage.setItem(key(),JSON.stringify(saved().filter(x=>x!==d)));corner()}catch{}}));box.append(line)}
 }
}
corner();for(const event of ['hvt-auth-change','hvt-auth-lost','storage','pageshow'])window.addEventListener(event,()=>{if(current&&$('#dailyContent')?.daily43===current)decorate(current);corner()});
if(archive&&location.hash==='#archive43'){archive.open=true;archive.scrollIntoView?.()}
const topics=$('#topics43');
if(topics){
 topics.append(node('p','Tìm trong thư viện theo điều bạn quan tâm'));
 for(const [title,query] of [['Hiếu hạnh','hiếu'],['Lòng từ','từ tâm'],['Trí tuệ','trí tuệ'],['Giác ngộ','giác']]){
 topics.append(button(title,()=>{const search=$('#search');if($('#savedBtn').classList.contains('active'))$('#savedBtn').click();$('[data-filter=all]').click();search.value=query;search.dispatchEvent(new Event('input'));$('#library').scrollIntoView();search.focus({preventScroll:true})}))
 }
}
if(topics&&c.configured)c.publicApi('/rest/v1/curated_collections?select=name,slug&published=eq.true&order=name.asc&limit=60').then(list=>{
 if(!list.length)return;
 topics.append(node('p','Chọn chủ đề bạn muốn dành thời gian hôm nay'));
 for(const t of list)topics.append(link(t.name,'/tuyen-tap.html?collection='+encodeURIComponent(t.slug)))
}).catch(()=>{});
})();
