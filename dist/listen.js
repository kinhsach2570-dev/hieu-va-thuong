/* Hiểu và Thương: text-only listening; public documents remain unchanged. */
(()=>{'use strict';
let active=null;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
function chunks(root){const copy=root.cloneNode(true);copy.querySelectorAll('script,style,iframe,button,select,audio,video').forEach(e=>e.remove());copy.querySelectorAll('br').forEach(e=>e.replaceWith('\n'));copy.querySelectorAll('p,div,h1,h2,h3,h4,li').forEach(e=>e.append('\n'));return(copy.textContent||'').split(/\n+/).flatMap(line=>line.trim().match(/[^.!?。！？]+[.!?。！？]*(?:\s|$)|.+$/gu)||[]).flatMap(line=>{const words=line.trim().split(/\s+/),out=[];for(let j=0;j<words.length;j+=38)out.push(words.slice(j,j+38).join(' '));return out}).filter(Boolean)}
function close(){active?.destroy();active=null}
function attach({item,part,root,before,next}){
 close();const continueNext=window.HVTListen.continueNext;window.HVTListen.continueNext=false;if(item.kind==='video')return;
 const lines=chunks(root);if(!lines.length)return;
 const panel=document.createElement('section');panel.className='listen-panel';panel.setAttribute('aria-label','Nghe Kinh và Sách');
 panel.innerHTML='<strong>Nghe Kinh / Sách</strong><p class="listen-note">Giọng đọc văn bản trên thiết bị · không phải bản tụng thu âm.</p><div class="listen-controls"><button type="button" data-play>Nghe từ vị trí đã lưu</button><button type="button" data-prev aria-label="Nghe đoạn trước">Đoạn trước</button><button type="button" data-next>Đoạn tiếp</button><button type="button" data-reset>Nghe từ đầu</button></div><div class="listen-options"><label>Giọng đọc<select data-voice></select></label><label>Tốc độ<select data-rate><option value="0.75">0,75×</option><option value="0.9">0,9×</option><option value="1">1×</option><option value="1.15">1,15×</option><option value="1.3">1,3×</option></select></label><label>Hẹn giờ dừng<select data-sleep><option value="0">Không hẹn giờ</option><option value="10">10 phút</option><option value="20">20 phút</option><option value="30">30 phút</option></select></label></div><label class="listen-auto"><input type="checkbox" data-auto> Tự nghe phần tiếp theo</label><progress max="1" value="0" aria-label="Tiến độ nghe"></progress><p data-status role="status"></p><p data-line class="listen-current"></p><p class="listen-note">Vị trí nghe lưu trên trình duyệt này. Khi khóa màn hình hoặc chuyển ứng dụng, thiết bị có thể ngừng đọc.</p>';
 before.before(panel);
 const q=s=>panel.querySelector(s),synth=window.speechSynthesis,key='hvt-listen:'+item.id+':'+(part?.id||'body');
 const fingerprint=lines.join('\n');const old=read(key,{});let index=old.text===fingerprint?Math.min(old.index||0,lines.length-1):0,playing=false,epoch=0,disposed=false,sleepTimer,voices=[];
 const prefs=read('hvt-listen-prefs',{});q('[data-rate]').value=String(prefs.rate||0.9);q('[data-auto]').checked=!!prefs.auto;
 function save(){write(key,{text:fingerprint,index});write('hvt-listen-prefs',{rate:Number(q('[data-rate]').value),voice:q('[data-voice]').value,auto:q('[data-auto]').checked})}
 function update(message){q('[data-play]').textContent=playing?'Tạm dừng':'Nghe tiếp';q('progress').max=lines.length;q('progress').value=index;q('[data-line]').textContent=lines[index]||'';q('[data-status]').textContent=message||`Đoạn ${index+1} / ${lines.length}`;q('[data-prev]').disabled=index===0;q('[data-next]').disabled=index>=lines.length-1}
 function stop(){playing=false;epoch++;synth?.cancel();save();update()}
 function speak(){if(disposed||!playing)return;const voice=voices.find(v=>v.voiceURI===q('[data-voice]').value);if(!voice){stop();update('Thiết bị chưa có giọng tiếng Việt. Hãy cài giọng tiếng Việt trong phần Ngôn ngữ / Giọng nói của thiết bị rồi mở lại trang.');return}const stamp=++epoch,u=new SpeechSynthesisUtterance(lines[index]);u.lang='vi-VN';u.voice=voice;u.rate=Number(q('[data-rate]').value);u.onend=()=>{if(disposed||stamp!==epoch||!playing)return;if(index+1<lines.length){index++;save();update();speak()}else{playing=false;save();update('Đã nghe hết phần này.');q('progress').value=lines.length;if(q('[data-auto]').checked&&next)next()}};u.onerror=e=>{if(disposed||stamp!==epoch)return;playing=false;update('Chưa phát được giọng đọc. Nhấn Nghe tiếp để thử lại hoặc chọn giọng khác.');};active.utterance=u;update();synth.speak(u)}
 function populate(){if(disposed)return;voices=synth.getVoices().filter(v=>/^vi(?:-|_|$)/i.test(v.lang));const wanted=q('[data-voice]').value||prefs.voice;q('[data-voice]').replaceChildren();for(const v of voices){const o=document.createElement('option');o.value=v.voiceURI;o.textContent=v.name;q('[data-voice]').append(o)}if(voices.some(v=>v.voiceURI===wanted))q('[data-voice]').value=wanted;q('[data-play]').disabled=!voices.length;if(!voices.length)update('Chưa tìm thấy giọng tiếng Việt trên thiết bị. Cài giọng tiếng Việt hoặc thử trên thiết bị khác.');else update()}
 active={destroy(){disposed=true;epoch++;playing=false;clearTimeout(sleepTimer);save();synth?.cancel();synth?.removeEventListener('voiceschanged',populate);panel.remove()}};
 if(!synth||!window.SpeechSynthesisUtterance){panel.querySelectorAll('button,select,input').forEach(e=>e.disabled=true);update('Trình duyệt này chưa hỗ trợ đọc văn bản. Vui lòng mở bằng trình duyệt có hỗ trợ giọng nói.');return}
 q('[data-play]').onclick=()=>{if(playing)stop();else{playing=true;synth.cancel();speak()}};
 for(const [selector,delta] of [['[data-prev]',-1],['[data-next]',1]])q(selector).onclick=()=>{const resume=playing;stop();index=Math.max(0,Math.min(lines.length-1,index+delta));save();update();if(resume){playing=true;speak()}};
 q('[data-reset]').onclick=()=>{stop();index=0;save();playing=true;speak()};
 for(const selector of ['[data-rate]','[data-voice]'])q(selector).onchange=()=>{const resume=playing;stop();if(resume){playing=true;speak()}};
 q('[data-auto]').onchange=save;q('[data-sleep]').onchange=()=>{clearTimeout(sleepTimer);const mins=Number(q('[data-sleep]').value);if(mins)sleepTimer=setTimeout(()=>{stop();q('[data-sleep]').value='0';update('Đã dừng theo hẹn giờ.');},mins*60000)};
 synth.addEventListener('voiceschanged',populate);populate();save();
 if(continueNext){playing=true;speak()}
}
window.addEventListener('pagehide',close);window.HVTListen={attach,close,continueNext:false,chunks};
})();
