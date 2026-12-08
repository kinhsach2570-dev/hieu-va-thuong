function makeRefreshHandler(env,request=fetch){
 const base=(env.SUPABASE_URL||'').replace(/\/$/,''),key=env.SUPABASE_SERVICE_ROLE_KEY||'';
 const origins=(env.ALLOWED_ORIGINS||'https://tutamhieuhanh.com,https://www.tutamhieuhanh.com,https://hieu-va-thuong.kinhsach2570.workers.dev').split(',').map(x=>x.trim());
 const owner=env.TEMPLE_GITHUB_OWNER||'kinhsach2570-dev',repo=env.TEMPLE_GITHUB_REPO||'hieu-va-thuong',ref=env.TEMPLE_GITHUB_REF||'main';
 const authHeaders={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'};
 return async req=>{const origin=req.headers.get('origin')||'',headers={'Content-Type':'application/json','Access-Control-Allow-Origin':origins.includes(origin)?origin:'null','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin'};const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&!origins.includes(origin))return reply({message:'Tên miền chưa được cho phép.'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({message:'Chỉ hỗ trợ POST.'},405);
 let claimed=null,id=null;
 async function state(status,message=''){if(claimed)await request(base+'/rest/v1/temple_news_dispatch?source_id=eq.'+encodeURIComponent(id)+'&requested_at=eq.'+encodeURIComponent(claimed),{method:'PATCH',headers:authHeaders,body:JSON.stringify({status,message}),signal:AbortSignal.timeout(12000)})}
 try{
 const bearer=req.headers.get('authorization');if(!bearer?.startsWith('Bearer '))return reply({message:'Đăng nhập quản trị để cập nhật nguồn.'},401);
 if(!base||!key)return reply({message:'Chưa cấu hình kết nối máy chủ.'},503);
 const auth=await request(base+'/auth/v1/user',{headers:{apikey:key,Authorization:bearer},signal:AbortSignal.timeout(12000)});if(!auth.ok||!(await auth.json())?.id)return reply({message:'Vui lòng đăng nhập lại.'},401);
 const admin=await request(base+'/rest/v1/rpc/is_admin',{method:'POST',headers:{apikey:key,Authorization:bearer,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(12000)});if(!admin.ok||await admin.json()!==true)return reply({message:'Chỉ quản trị viên được yêu cầu cập nhật.'},403);
 if(!env.TEMPLE_GITHUB_TOKEN)return reply({message:'Nguồn đã lưu nhưng chưa kết nối tác vụ cập nhật ngay. Quản trị cần cài Edge Function và TEMPLE_GITHUB_TOKEN.'},503);
 const raw=await req.text();if(raw.length>1000)return reply({message:'Yêu cầu quá dài.'},413);id=JSON.parse(raw).source_id;if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(id))return reply({message:'Nguồn không hợp lệ.'},400);
 const claim=await request(base+'/rest/v1/rpc/hvt_claim_temple_dispatch',{method:'POST',headers:authHeaders,body:JSON.stringify({p_source_id:id}),signal:AbortSignal.timeout(12000)});if(!claim.ok)return reply({message:'Chưa tạo được yêu cầu. Kiểm tra SQL V31.'},503);claimed=await claim.json();
 if(!claimed)return reply({message:'Nguồn đang tắt hoặc vừa được yêu cầu cập nhật trong 60 giây. Hãy tải lại trạng thái.',queued:false},409);
 const gh=await request('https://api.github.com/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo)+'/actions/workflows/temple-news-weekly.yml/dispatches',{method:'POST',headers:{Authorization:'Bearer '+env.TEMPLE_GITHUB_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2026-03-10','User-Agent':'HieuVaThuong'},body:JSON.stringify({ref,inputs:{source_id:id}}),signal:AbortSignal.timeout(20000)});
 if(!gh.ok){await state('error','Không gửi được tác vụ GitHub. Kiểm tra quyền Actions và workflow V31.');return reply({message:'Nguồn đã lưu nhưng chưa khởi chạy được. Kiểm tra quyền Actions: write, nhánh và workflow V31.'},502)}
 await state('queued');return reply({queued:true,requested_at:claimed,message:'Đã gửi yêu cầu cập nhật ngay. Đang chờ GitHub xử lý và website nhận dữ liệu.'},202);
 }catch{try{await state('error','Chưa xác nhận được tác vụ. Kiểm tra Actions trước khi yêu cầu lại.')}catch{}return reply({message:'Chưa xác nhận được yêu cầu cập nhật. Nguồn vẫn được lưu; kiểm tra Actions rồi thử lại nếu chưa có tác vụ.'},503)}
 };
}

Deno.serve(makeRefreshHandler(Deno.env.toObject()));
