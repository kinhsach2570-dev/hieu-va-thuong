(function(root){'use strict';
const normalize=s=>String(s||'').normalize('NFC');
async function sourceCover(api,cover,row){
 const get=async(table,id)=>{if(!id)throw Error('Bài này thiếu liên kết nội dung gốc.');const rows=await api('/rest/v1/'+table+'?id=eq.'+encodeURIComponent(id)+'&select=*');if(!rows?.[0])throw Error('Nội dung gốc không còn công khai.');return rows[0]};
 if(row.kind==='announcement')return '';
 let item;
 if(row.kind==='post')item=await get('home_posts',row.post_id||row.source_id);
 else if(row.kind==='resource')item=await get('resources',row.resource_id||row.source_id);
 else if(row.kind==='section'){const section=await get('published_sections',row.section_id||row.source_id);item=await get('resources',section.resource_id)}
 else if(row.kind==='episode'){const episode=await get('video_episodes',row.episode_id||row.source_id);item=episode.inherit_cover===false&&cover(episode)?episode:await get('resources',episode.resource_id)}
 else throw Error('Loại nội dung chưa hỗ trợ ảnh bìa.');
 const url=cover(item);if(!url)throw Error('Nội dung gốc chưa có ảnh bìa. Hãy thêm ảnh bìa rồi mở lại bản nháp TikTok.');return url;
}
async function sourceLogo(api,resolve){
 const rows=await api('/rest/v1/site_branding?select=*&id=eq.1');
 const logo=resolve(rows?.[0]||{}).logo;
 if(!logo)throw Error('Chưa có logo Hiểu và Thương. Vào Giao diện & hình ảnh để tải logo và lưu trước khi xuất ảnh TikTok.');
 return logo;
}
function wrap(ctx,text,width,maxLines){
 const parts=normalize(text).trim().split(/\s+/),lines=[];let line='';
 const graphemes=s=>typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('vi',{granularity:'grapheme'}).segment(s),v=>v.segment):Array.from(s);
 for(const word of parts){if(!word)continue;const next=line?line+' '+word:word;if(ctx.measureText(next).width<=width){line=next;continue}if(line){lines.push(line);line=''}for(const char of graphemes(word)){if(line&&ctx.measureText(line+char).width>width){lines.push(line);line=''}line+=char}}
 if(line)lines.push(line);if(lines.length>maxLines){lines.length=maxLines;const chars=graphemes(lines[maxLines-1]);while(chars.length&&ctx.measureText(chars.join('')+'…').width>width)chars.pop();lines[maxLines-1]=chars.join('')+'…'}return lines;
}
function draw(canvas,title,image,logo){const ctx=canvas.getContext('2d');canvas.width=1080;canvas.height=1920;ctx.fillStyle='#0c382c';ctx.fillRect(0,0,1080,1920);ctx.strokeStyle='#c8a75a';ctx.lineWidth=3;ctx.strokeRect(48,48,984,1824);ctx.textAlign='center';ctx.fillStyle='#e5cf95';ctx.font='36px HVTTikTok';ctx.fillText('HIỂU VÀ THƯƠNG',logo?630:540,155);
 if(logo){const ratio=Math.min(160/logo.naturalWidth,160/logo.naturalHeight),w=logo.naturalWidth*ratio,h=logo.naturalHeight*ratio;ctx.fillStyle='#faf6e9';ctx.fillRect(85,70,180,180);ctx.drawImage(logo,175-w/2,160-h/2,w,h)}
 if(image){const ratio=Math.min(920/image.naturalWidth,980/image.naturalHeight),w=image.naturalWidth*ratio,h=image.naturalHeight*ratio;ctx.drawImage(image,540-w/2,290+(980-h)/2,w,h)}
 ctx.fillStyle='#fff6df';ctx.font='bold 62px HVTTikTok';wrap(ctx,title,900,4).forEach((line,i)=>ctx.fillText(line,540,(image?1380:690)+i*100));ctx.fillStyle='#e5cf95';ctx.font='30px HVTTikTok';ctx.fillText('Một khoảng lặng cho tâm hồn',540,1780);ctx.fillText('www.tutamhieuhanh.com',540,1830);
}
const api={normalize,sourceCover,sourceLogo,wrap,draw};if(typeof module==='object'&&module.exports)module.exports=api;else root.HVTTikTokArtwork=api;
})(typeof window==='object'?window:globalThis);
