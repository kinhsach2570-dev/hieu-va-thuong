const button=document.querySelector('button')
if(button){
 button.hidden=false
 button.onclick=async()=>{
 const url=document.querySelector('link[rel=canonical]').href
 try{
 if(navigator.share)return await navigator.share({title:document.title,url})
 await navigator.clipboard.writeText(url)
 document.querySelector('output').textContent='Đã sao chép liên kết.'
 }catch(e){if(e.name!=='AbortError')prompt('Sao chép liên kết',url)}
 }
}
