(()=>{
 const button=document.querySelector('[data-share45]'),daily=document.querySelector('#dailyContent');
 if(!button)return;
 const sync=()=>button.hidden=!!daily&&!daily.daily43?.display_date;
 sync();window.addEventListener('daily43',sync);
 if(daily)new MutationObserver(sync).observe(daily,{childList:true});
 button.onclick=async()=>{
 const row=daily?.daily43;
 if(daily&&!row)return;
 const url=row?location.origin+'/?daily='+row.display_date+'#dailyReflection':location.origin+location.pathname.replace(/\.html$/,'');
 try{if(navigator.share){await navigator.share({title:row?.title||document.title,url});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);button.textContent='Đã sao chép liên kết';setTimeout(()=>button.textContent=daily?'Chia sẻ Khoảng lặng':'Chia sẻ bài',2200)}catch{window.prompt('Sao chép liên kết',url)}
 };
})();