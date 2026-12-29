(()=> {
 const root=document.getElementById('heart47')
 if(!root)return
 const choices=[
 ['lo-lang','Tôi đang lo','Trở về với điều đang có','Đặt hai bàn chân xuống sàn. Thở tự nhiên ba nhịp. Việc nhỏ nào trong tầm tay mà bạn có thể làm ngay lúc này?','an lac|binh an|chanh niem|hoi tho|bat nha'],
 ['san-gian','Tôi đang giận','Để lời nói chờ một chút','Thử nói thầm “Mình đang giận”. Buông lỏng hai bàn tay. Trước khi trả lời, hãy chọn một câu nói rõ điều bạn cần mà vẫn giữ được lòng từ.','tu tam|tu bi|san gian|nhan nhuc|phap cu'],
 ['nho-cha-me','Tôi nhớ cha mẹ','Một điều còn ở lại','Nhớ lại một câu cha mẹ từng nói. Nếu còn có thể, hãy gọi về hỏi thăm. Nếu người đã khuất, bạn có thể làm một việc lành để tưởng nhớ.','hieu hanh|vu lan|dia tang|cha me|bao an|bao hieu'],
 ['buong-bo','Tôi muốn buông bỏ','Đặt xuống một điều','Chọn một chuyện đã qua mà bạn vẫn nhắc lại trong lòng. Hỏi mình còn điều gì cần sửa. Nếu đã làm hết phần mình, hãy cho phép bản thân nghỉ một lúc.','buong|vo thuong|bat nha|het kho'],
 ['song-lanh','Tôi muốn sống tốt hơn','Một việc lành trong ngày','Hôm nay, hãy nghe một người nói hết câu. Trước khi góp ý, thử hỏi họ cần được lắng nghe hay muốn cùng tìm cách giải quyết.','phuoc duc|phap cu|thap thien|tu tam'],
 ['phat-phap','Tôi muốn tìm hiểu Phật pháp','Bắt đầu từ một câu kinh','Đọc chậm một bài kệ. Chọn một câu dễ hiểu và thử đem câu ấy vào một việc rất bình thường trong ngày.','phap cu|nhat tung|phuoc duc|nhap mon']
 ]
 const group=root.children[1],panel=root.children[2]
 let selected=-1,data
 function render(){
 panel.replaceChildren()
 panel.hidden=selected<0
 if(panel.hidden)return
 const [slug,,heading,practice,pattern]=choices[selected]
 function add(tag,value,url){
 const n=document.createElement(tag);n.textContent=value.normalize('NFC')
 if(url)n.href=url
 panel.append(n)
 }
 add('h3',heading);add('p',practice)
 let list=[]
 if(data){
 const [collections,joins,rows]=data
 const custom=collections.find(c=>c.slug===slug)
 if(custom)list=joins.filter(j=>j.collection_id===custom.id).sort((a,b)=>a.position-b.position).map(j=>rows.find(r=>r.id===j.resource_id)).filter(Boolean)
 if(!list.length)list=rows.filter(r=>new RegExp(pattern).test(r.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d')))
 }
 for(const r of list.slice(0,3))add('a',(r.kind==='video'?'Xem · ':'Đọc · ')+r.title,'/tac-pham/'+encodeURIComponent(r.id))
 if(!list.length)add('a','Cách đọc Kinh cho người mới','/doc-kinh-cho-nguoi-moi')
 add('a','Khám phá thư viện →','/thu-vien')
 }
 choices.forEach(([,name],i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed','false')
 b.onclick=()=>{selected=selected===i?-1:i;Array.from(group.children).forEach((el,k)=>el.setAttribute('aria-pressed',String(k===selected)));render()}
 group.append(b)
 })
 window.addEventListener('catalog47',e=>{data=e.detail;render()},{once:true})
 root.hidden=false
})();
(()=>{'use strict';const c=window.HVT,$=s=>document.querySelector(s),fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase();let collections=[],joins=[],resources=new Map(),page=1;async function all(path,anonymous=false){const out=[];for(let offset=0;;offset+=1000){const rows=await (anonymous?c.publicApi:c.api)(path+'&limit=1000&offset='+offset);out.push(...rows);if(rows.length<1000)return out}}const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};function url(slug){return '/tuyen-tap.html?collection='+encodeURIComponent(slug)}function card(row){const box=el('article',undefined,'collection-card');box.dataset.theme=row.theme;const entries=joins.filter(j=>j.collection_id===row.id).sort((a,b)=>a.position-b.position).map(j=>resources.get(j.resource_id)).filter(Boolean);const a=el('a');a.href=url(row.slug);const cover=entries.map(r=>c.cover(r)).find(Boolean);if(cover){const img=document.createElement('img');img.src=cover;img.alt='Bìa một tác phẩm trong '+row.name;img.loading='lazy';img.onerror=()=>img.remove();a.append(img)}a.append(el('small','TUYỂN TẬP · '+entries.length+' nội dung'),el('h3',row.name),el('p',row.description),el('span','Khám phá tuyển tập →'));box.append(a);return box}
function draw(){const host=$('#collectionGrid');if(!host)return;host.replaceChildren();const query=fold($('#collectionSearch')?.value||'');const chosen=new URLSearchParams(location.search).get('collection');if(chosen){const row=collections.find(r=>r.slug===chosen);if(!row){$('#collectionStatus').textContent='Tuyển tập không còn công khai hoặc đường dẫn chưa đúng.';return}$('#collectionHeading').textContent=row.name;$('#collectionIntro').textContent=row.description;const matches=joins.filter(j=>j.collection_id===row.id).sort((a,b)=>a.position-b.position).map(j=>resources.get(j.resource_id)).filter(Boolean).filter(r=>fold(r.title+' '+r.author).includes(query));const pages=Math.max(1,Math.ceil(matches.length/10));page=Math.min(page,pages);for(const r of matches.slice((page-1)*10,page*10)){const box=el('article',undefined,'collection-resource'),link=el('a');link.href='/?read='+encodeURIComponent(r.id);const cover=c.cover(r);if(cover){const img=document.createElement('img');img.src=cover;img.alt='Bìa '+r.title;img.loading='lazy';img.onerror=()=>img.remove();link.append(img)}const text=el('div');text.append(el('small',r.kind==='video'?'VIDEO':r.kind==='kinh'?'KINH':'SÁCH'),el('h3',r.title),el('p',r.author||'Chưa ghi tác giả'),el('span',r.kind==='video'?'Mở video →':'Mở trang đọc →'));link.append(text);box.append(link);host.append(box)}$('#collectionStatus').textContent=matches.length+' nội dung · Trang '+page+'/'+pages;if(!matches.length)host.append(el('p','Tuyển tập đang được biên soạn hoặc chưa có nội dung phù hợp.'));const nav=$('#collectionPages');nav.replaceChildren();if(pages>1){const add=(label,n,disabled=false)=>{const b=el('button',String(label));b.type='button';b.disabled=disabled;if(n===page&&typeof label==='number')b.setAttribute('aria-current','page');b.onclick=()=>{page=n;draw();$('#collectionStatus').scrollIntoView({block:'start'})};nav.append(b)};add('← Trước',page-1,page===1);for(let n=1;n<=pages;n++)if(n===1||n===pages||Math.abs(n-page)<=1)add(n,n);add('Tiếp →',page+1,page===pages)}}else{const rows=collections.filter(r=>fold(r.name+' '+r.description).includes(query));for(const row of rows)host.append(card(row));$('#collectionStatus').textContent=rows.length+' tuyển tập';if(!rows.length)host.append(el('p','Tuyển tập đang được bổ sung. Bạn vẫn có thể khám phá thư viện.'))}}
async function load(){if(!$('#collectionGrid')&&!$('#homeCollectionGrid'))return;try{if(!c.configured)throw Error('Chưa kết nối dữ liệu.');const results=await Promise.all([all('/rest/v1/curated_collections?select=*&published=eq.true&order=updated_at.desc,id.asc',true),all('/rest/v1/collection_resources?select=*&order=collection_id.asc,position.asc',true),all('/rest/v1/resources?select=id,kind,title,author,cover_path,cover_url&order=id.asc',true)]);window.dispatchEvent(new CustomEvent('catalog47',{detail:results}));collections=results[0];joins=results[1];resources=new Map(results[2].map(r=>[r.id,r]));draw();const home=$('#homeCollectionGrid');if(home){home.replaceChildren();for(const row of collections.slice(0,3))home.append(card(row));if(!collections.length)home.append(el('p','Các tuyển tập đang được biên soạn. Mời bạn ghé thư viện.'))}}catch{if($('#collectionStatus'))$('#collectionStatus').textContent='Chưa tải được tuyển tập. Vui lòng thử lại; thư viện vẫn mở cho mọi người.';if($('#homeCollectionGrid'))$('#homeCollectionGrid').textContent='Tuyển tập đang được chuẩn bị. Bạn vẫn có thể khám phá thư viện bên dưới.'}}
if($('#collectionSearch'))$('#collectionSearch').oninput=()=>{page=1;draw()};load();})();

