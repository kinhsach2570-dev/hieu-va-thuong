// Public project URL and publishable (or legacy anon) key only. Never service_role.
const config = {
  supabaseUrl: 'https://lqlfcfguemllbsoubtvg.supabase.co',
  supabaseKey: 'sb_publishable_LJpjZ-v1PJ6BDwm8LAqSEg_JWsCgUDz'
};

const site='https://tutamhieuhanh.com', triad='/assets/jade-gold-buddhist-triad.webp'
const labels={kinh:'Kinh',sach:'Sách',video:'Video'}
const path=r=>'/tac-pham/'+r.id
const esc=s=>String(s??'').replace(/([\p{L}\p{M}])[\s\u200B]+(?=[\u0300\u0301\u0303\u0309\u0323\u0302\u0306\u031B])/gu,'$1').normalize('NFC').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function cover(r){
 if(r.cover_path)return config.supabaseUrl+'/storage/v1/object/public/covers/'+r.cover_path.split('/').map(encodeURIComponent).join('/')
 if(/^https:\/\//i.test(r.cover_url))return r.cover_url
 return ''
}
async function catalog(){
 const rows=[]
 for(;;){
 const u=config.supabaseUrl+'/rest/v1/resources?select=id,kind,title,description,author,cover_path,cover_url&order=created_at.desc,id.desc&limit=500&offset='+rows.length
 const res=await fetch(u,{headers:{apikey:config.supabaseKey,Prefer:'count=exact'},signal:AbortSignal.timeout(8000)})
 if(!res.ok)throw Error('catalog')
 const page=await res.json()
 rows.push(...page)
 const total=Number(res.headers.get('content-range')?.split('/')[1])
 if(!page.length||rows.length>=total||(!Number.isFinite(total)&&page.length<500))break
 if(rows.length>49000)throw Error('split sitemap')
 }
 return rows.filter(r=>Object.hasOwn(labels,r.kind)&&r.title&&/^[a-f0-9-]{36}$/i.test(r.id))
}
function response(body,type='text/html',status=200){
 return new Response(body,{status,headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' https:; frame-ancestors 'none'; base-uri 'none'",...(status===503?{'Retry-After':'60'}:{})}})
}
function page(route,title,desc,content,image=site+triad){
 const name=esc(title)+' · Từ Tâm Hiếu Hạnh',summary=esc(Array.from(desc.replace(/\s+/g,' ')).slice(0,165).join(''))
 return response(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}</title><meta name="description" content="${summary}"><link rel="canonical" href="${site+route}">
<meta property="og:title" content="${name}"><meta property="og:description" content="${summary}"><meta property="og:type" content="${route.startsWith('/tac-pham/')?'article':'website'}"><meta property="og:url" content="${site+route}"><meta property="og:image" content="${esc(image)}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/seo47.css"><script defer src="/share46.js"></script></head><body>
<header><img src="${triad}" width="2048" height="758" alt="Tam Tôn"></header>
<main><nav><a href="/">Hiểu và Thương</a>　/　<a href="/thu-vien">Mục lục</a></nav>${content}</main></body></html>`)
}
function cards(rows){
 return '<div class="grid">'+rows.map(r=>`<a class="tile" href="${path(r)}">${cover(r)?`<img loading="lazy" alt="" src="${esc(cover(r))}">`:'<span aria-hidden="true">❋</span>'}<div><small>${labels[r.kind]}</small><strong>${esc(r.title)}</strong>${esc(r.author)}</div></a>`).join('')+'</div>'
}
export default {async fetch(request,env){
 const p=new URL(request.url).pathname
 if(p!='/sitemap.xml'&&p!='/thu-vien'&&!p.startsWith('/tac-pham/'))return env.ASSETS.fetch(request)
 try{
 const rows=await catalog()
 if(p==='/sitemap.xml'){
 const res=await env.ASSETS.fetch(new Request(site+'/sitemap.xml'))
 const xml=await res.text()
 if(!res.ok||!xml.includes('</urlset>'))throw Error('base sitemap')
 const urls=['/thu-vien',...rows.map(path)].map(v=>'<url><loc>'+site+v+'</loc></url>').join('\n')
 return response(xml.replace('</urlset>',urls+'</urlset>'),'application/xml')
 }
 if(p==='/thu-vien')return page(p,'Mục lục Kinh, Sách và Video','Tìm một bài kinh để đọc, một cuốn sách để suy ngẫm hoặc một bài pháp để lắng nghe.',
 '<h1>Mục lục thư viện</h1>'+Object.entries(labels).map(([k,label])=>{
 const group=rows.filter(x=>x.kind===k)
 return group.length?'<h2>'+label+' · '+group.length+'</h2>'+cards(group):''
 }).join(''))
 const r=rows.find(x=>path(x)===p)
 if(!r)return response('<meta charset="utf-8">Không tìm thấy tác phẩm. <a href="/thu-vien">Về mục lục</a>','text/html',404)
 const related=rows.filter(x=>x.id!==r.id&&x.kind===r.kind).sort((a,b)=>Number(!!r.author&&b.author===r.author)-Number(!!r.author&&a.author===r.author)).slice(0,3)
 const desc=r.description?.trim()||[labels[r.kind],r.title,r.author].filter(Boolean).join(' · ')
 return page(p,labels[r.kind]+' · '+r.title,desc,`<article>${cover(r)?`<img src="${esc(cover(r))}" alt="Bìa tác phẩm">`:''}<div>
 <small>${labels[r.kind]}</small><h1>${esc(r.title)}</h1><b>${esc(r.author)}</b>
 ${r.description?`<p>${esc(r.description)}</p>`:''}
 <a class="go" href="/?read=${r.id}">${r.kind==='video'?'Xem video':'Mở trang đọc'} ↗</a>
 <button hidden>Chia sẻ</button><output aria-live="polite"></output></div></article>
 ${related.length?'<h2>Có thể bạn quan tâm</h2>'+cards(related):''}`,cover(r)||site+triad)
 }catch(e){console.error('V46',e.name);return response('Thư viện đang tải lại. Vui lòng thử lại sau.','text/plain',503)}
}}

