/* Shared public Supabase client. Session survives navigation within this tab. */
(() => {
  'use strict';
  const cfg=window.APP_CONFIG||{};
  const base=(cfg.supabaseUrl||'').trim().replace(/\/$/,'');
  const key=(cfg.supabaseKey||'').trim();
  const https=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u:null}catch{return null}};
  let unsafe=key.startsWith('sb_secret_');
  if(key.startsWith('eyJ')){try{unsafe=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{unsafe=true}}
  const configured=!!(https(base)&&key&&!unsafe);
  let session=null, refreshPending=null;
  const sessionKey='hvt-session:'+base;
  function clearSession(){session=null;try{window.sessionStorage.removeItem(sessionKey)}catch{}try{window.localStorage.removeItem(sessionKey)}catch{}}
  function syncSession(){try{const shared=window.localStorage?.getItem(sessionKey),old=window.sessionStorage?.getItem(sessionKey);const cached=JSON.parse(shared||old||'null');if(cached?.access_token&&cached?.refresh_token&&cached?.user?.id&&Number.isFinite(cached.expires_at))session=cached;else if(shared===null&&old===null)session=null}catch{}}if(configured)syncSession();window.addEventListener?.('storage',e=>{if(e.key===sessionKey){try{window.sessionStorage?.removeItem(sessionKey)}catch{}syncSession();window.dispatchEvent(new Event('hvt-auth-change'))}});
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function raw(path,options={}){
    if(!configured)throw Error(unsafe?'Cấu hình không hợp lệ: chỉ dùng publishable key hoặc anon key.':'Chưa kết nối Supabase. Điền cấu hình trong config.js trước.');
    const {anonymous,...requestOptions}=options;
    const headers={apikey:key,...(!anonymous&&session?.access_token?{Authorization:'Bearer '+session.access_token}:key.startsWith('eyJ')?{Authorization:'Bearer '+key}:{}),...options.headers};
    const response=await fetch(base+path,{...requestOptions,headers});
    const data=await response.text();let result=null;try{result=data?JSON.parse(data):null}catch{}
    if(!response.ok){const error=Error(result?.message||result?.error_description||result?.msg||'Yêu cầu chưa thành công ('+response.status+').');error.status=response.status;throw error}
    return result;
  }
  async function refresh(){
    if(!session?.refresh_token)return;
    if(!refreshPending)refreshPending=(async()=>{
      try{const next=await raw('/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refresh_token:session.refresh_token})});setSession(next)}
      catch(e){clearSession();window.dispatchEvent(new Event('hvt-auth-lost'));throw Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')}
      finally{refreshPending=null}
    })();
    return refreshPending;
  }
  function setSession(next){session={...next,expires_at:next.expires_at||Math.floor(Date.now()/1000)+(next.expires_in||3600)};try{window.sessionStorage.setItem(sessionKey,JSON.stringify(session))}catch{}try{window.localStorage?.setItem(sessionKey,JSON.stringify(session))}catch{}}
  async function api(path,options={}){syncSession();if(session&&session.expires_at<Date.now()/1000+60)await refresh();try{return await raw(path,options)}catch(e){if(e.status===401&&session?.refresh_token&&path==='/functions/v1/sutra-voice'){await refresh();return raw(path,options)}throw e}}
  async function signIn(email,password){
    const result=await raw('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});setSession(result);
    try{const membership=await api('/rest/v1/admins?select=user_id&user_id=eq.'+encodeURIComponent(result.user.id));if(!membership?.length)throw Error('Tài khoản này chưa được cấp quyền quản trị.');return result.user}
    catch(e){try{await raw('/auth/v1/logout',{method:'POST'})}catch{}clearSession();throw e}
  }
  async function signOut(){try{if(session)await api('/auth/v1/logout',{method:'POST'})}finally{clearSession();window.dispatchEvent(new Event('hvt-auth-change'))}}
  const publicApi=(path,options={})=>raw(path,{...options,anonymous:true});
  async function memberSignIn(email,password){const result=await raw('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});setSession(result);window.dispatchEvent(new Event('hvt-auth-change'));return result.user}
  async function changePassword(currentPassword,newPassword){
    if(!session?.user?.email)throw Error('Đăng nhập trước khi đổi mật khẩu.');
    if(newPassword.length<8||newPassword.length>128)throw Error('Mật khẩu mới cần từ 8 đến 128 ký tự.');
    const id=session.user.id;
    const verified=await raw('/auth/v1/token?grant_type=password',{method:'POST',anonymous:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({email:session.user.email,password:currentPassword})});
    if(verified?.user?.id!==id)throw Error('Không xác minh được tài khoản.');
    setSession(verified);
    const result=await api('/auth/v1/user',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:newPassword,current_password:currentPassword})});
    setSession({...session,user:result.user||result});return result;
  }
  async function register(email,password,name){const origin=window.location?.origin;const redirect=origin&&https(origin)?'?redirect_to='+encodeURIComponent(origin+'/'):'';const result=await raw('/auth/v1/signup'+redirect,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,data:{display_name:name}})});if(result?.access_token){setSession(result);window.dispatchEvent(new Event('hvt-auth-change'))}return result}
  async function consumeAuthRedirect(){const params=new URLSearchParams(window.location?.hash?.slice(1)||'');if(!params.has('access_token')&&!params.has('error_description'))return null;window.history.replaceState(null,'',window.location.pathname+window.location.search);if(params.has('error_description'))throw Error(params.get('error_description'));const token=params.get('access_token'),user=await raw('/auth/v1/user',{headers:{Authorization:'Bearer '+token}});setSession({access_token:token,refresh_token:params.get('refresh_token'),expires_in:Number(params.get('expires_in'))||3600,user});window.dispatchEvent(new Event('hvt-auth-change'));return user}
  async function resources(){let all=[],offset=0;while(true){const page=await publicApi('/rest/v1/resources?select=*&order=created_at.desc,id.desc&limit=1000&offset='+offset);all.push(...page);if(page.length<1000)return all;offset+=page.length}}
  function publicFile(bucket,path){return path?base+'/storage/v1/object/public/'+bucket+'/'+path.split('/').map(encodeURIComponent).join('/'):''}
  function cover(item){return item.cover_path?publicFile('covers',item.cover_path):https(item.cover_url)?.href||''}
  function youtubeId(value){const u=https(value);if(!u)return '';let id='';if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]}else if(u.hostname==='youtu.be')id=u.pathname.slice(1).split('/')[0];return /^[A-Za-z0-9_-]{11}$/.test(id||'')?id:''}
  function embed(value){const id=youtubeId(value);if(id)return 'https://www.youtube-nocookie.com/embed/'+id;const u=https(value);const v=u&&['vimeo.com','www.vimeo.com'].includes(u.hostname)&&u.pathname.match(/^\/(\d+)\/?$/);return v?'https://player.vimeo.com/video/'+v[1]:''}
  async function upload(bucket,blob,extension){const path=crypto.randomUUID()+'.'+extension;await api('/storage/v1/object/'+bucket+'/'+path,{method:'POST',headers:{'Content-Type':blob.type,'x-upsert':'false'},body:blob});return path}
  async function removeFiles(bucket,paths){const prefixes=paths.filter(Boolean);if(prefixes.length)await api('/storage/v1/object/'+bucket,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes})})}
  async function imageFile(file){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Ảnh bìa chỉ nhận JPG, PNG hoặc WebP.');
    if(file.size>5*1024*1024)throw Error('Ảnh bìa tối đa 5 MB.');
    let image;try{image=await createImageBitmap(file)}catch{throw Error('Không đọc được ảnh. Hãy chọn ảnh JPG, PNG hoặc WebP khác.')}
    if(image.width*image.height>40000000){image.close();throw Error('Ảnh quá lớn. Vui lòng giảm kích thước ảnh trước khi tải lên.')}
    const canvas=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));const ctx=canvas.getContext('2d');ctx.fillStyle='#f8f7f2';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close();
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.88));if(!blob)throw Error('Chưa xử lý được ảnh bìa.');return blob;
  }
  window.HVT={configured,unsafe,base,esc,https,api,publicApi,resources,signIn,signOut,memberSignIn,changePassword,register,consumeAuthRedirect,currentUser:()=>session?.user||null,publicFile,cover,youtubeId,embed,upload,removeFiles,imageFile,hasSession:()=>!!session};
})();
