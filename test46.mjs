import app from './seo46.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let rows=['kinh','sach','video','kinh'].map((kind,i)=>({id:'10000000-0000-0000-0000-00000000000'+i,title:'Đức & <script>',kind,author:'Thầy',cover_path:'bìa.jpg'}))
global.fetch=async url=>Response.json(rows.slice(+new URL(url).searchParams.get('offset')))
const get=p=>app.fetch(new Request('https://tutamhieuhanh.com'+p),{ASSETS:{fetch:()=>new Response(fs.readFileSync(fs.existsSync('dist/sitemap.xml')?'dist/sitemap.xml':'../sitemap.xml'))}})
const count=async()=>((await (await get('/sitemap.xml')).text()).match(/<loc>/g)||[]).length
assert.equal(await count(),13)
for(const row of rows){
const html=await (await get('/tac-pham/'+row.id)).text()
for(const v of ['Đức &amp; &lt;script&gt;','?read='+row.id,'og:image','b%C3%ACa.jpg',row.kind==='video'?'Xem video':'Mở trang đọc'])assert.ok(html.includes(v),v)
}
const removed=rows.pop()
assert.equal(await count(),12)
assert.equal((await get('/tac-pham/'+removed.id)).status,404)
rows.push(removed)
assert.equal(await count(),13)
assert.ok((await (await get('/thu-vien')).text()).includes(removed.id))
global.fetch=async()=>new Response(null,{status:500})
assert.equal((await get('/sitemap.xml')).status,503)
console.log('V46 tests passed')
