(()=>{
 const d=document, reader=d.querySelector('#reader'), host=d.querySelector('#readerContent');
 if(!reader||!host)return;
 let session,mini=false,skip=0,scroll=0,clock,deadline=0,timer,prepared=false;
 const bar=d.createElement('section');
 bar.className='lotus42';bar.setAttribute('aria-label','Điều khiển nghe');
 bar.innerHTML='<div class="line42"><button data-return></button><button data-settings>Giọng & giờ</button><button data-mini>Thu nhỏ</button></div><div class="keys42"><button data-back></button><button data-toggle></button><button data-forward></button><button data-line42>Dòng đọc</button></div>';
 const b=k=>bar.querySelector('[data-'+k+']'), q=k=>session.panel.querySelector('[data-'+k+']');
 function reset(){
 clearInterval(clock);clearTimeout(timer);deadline=0;prepared=false;mini=false;session=null;bar.remove();d.body.classList.remove('mini42');reader.classList.remove('has42')
 }
 function restore(){
 if(!mini)return;mini=false;d.body.classList.remove('mini42');host.append(bar);reader.showModal();reader.scrollTop=scroll;paint()
 }
 function line(){
 restore();const cue=session.position().cue;
 const rect=cue?.range?.getBoundingClientRect?.();
 if(rect)reader.scrollTop+=rect.top-reader.getBoundingClientRect().top-reader.clientHeight*.33;
 else (cue?.element||session.root).scrollIntoView({block:'center'})
 }
 function audio(){return prepared?session.panel.querySelector('audio:not([data-audio])'):session.position().audio}
 function paint(){
 if(!session||session.position().disposed)return;
 const {playing,index,total}=session.position(),a=audio(),seek=a&&Number.isFinite(a.duration)&&a.duration>0;
 const voice=q('voice').selectedOptions[0]?.textContent.split(' — ')[0]||'';
 const label=[session.item.title,session.part?.title,voice,(index+1)+'/'+total,deadline?'Còn '+Math.ceil(Math.max(0,deadline-Date.now())/60000)+' phút':''].filter(Boolean).join(' · ');
 if(b('return').textContent!==label){b('return').textContent=label;b('return').title=label}
 b('mini').textContent=mini?'Dừng & đóng':'Thu nhỏ';
 b('back').textContent=seek?'−15 giây':'Đoạn trước';b('forward').textContent=seek?'+15 giây':'Đoạn sau';
 b('back').disabled=!seek&&q('prev').disabled;b('forward').disabled=!seek&&q('next').disabled;
 b('toggle').textContent=(prepared?a&&!a.paused:playing)?'Tạm dừng':'Nghe tiếp';b('toggle').disabled=!prepared&&q('play').disabled;
 }
 function step(n){const a=audio();if(a&&Number.isFinite(a.duration)&&a.duration>0)a.currentTime=Math.max(0,Math.min(a.duration,a.currentTime+n));else q(n<0?'prev':'next').click();paint()}
 b('back').onclick=()=>step(-15);b('forward').onclick=()=>step(15);
 b('toggle').onclick=()=>{const a=audio();if(prepared&&a){if(a.paused)a.play().catch(()=>b('settings').click());else a.pause()}else q('play').click();paint()};
 b('settings').onclick=()=>{restore();const fold=session.panel.closest('details');if(fold)fold.open=true;session.panel.scrollIntoView({block:'start'});q('voice').focus({preventScroll:true})};
 b('return').onclick=b('line42').onclick=line;
 b('mini').onclick=()=>{
 if(mini){restore();session.pause();reader.close();return}
 scroll=reader.scrollTop;mini=true;skip++;reader.close();d.body.append(bar);d.body.classList.add('mini42');paint()
 };
 function attach(s){
 clearInterval(clock);session=s;prepared=false;reader.classList.add('has42');
 const panel=s.panel;
 if(!mini)reader.classList.add('has42');
 panel.addEventListener('play',e=>{prepared=!e.target.hasAttribute('data-audio');paint()},true);
 q('play').addEventListener('click',()=>prepared=false);
 if(deadline){const option=new Option('Đang hẹn giờ','remaining',true,true);q('sleep').add(option);q('sleep').value='remaining'}
 q('sleep').onchange=()=>{q('sleep').querySelector('[value=remaining]')?.remove();clearTimeout(timer);const mins=Number(q('sleep').value);deadline=mins?Date.now()+mins*60000:0;
 if(mins)timer=setTimeout(()=>{deadline=0;session?.pause();if(session){q('sleep').value='0';q('status').textContent='Đã tạm dừng theo hẹn giờ.';paint()}},mins*60000);paint()};
 queueMicrotask(()=>{if(session!==s||s.position().disposed)return;
 (mini?d.body:host).append(bar);paint();clock=setInterval(paint,600);
 });
 }
 reader.addEventListener('close',()=>{if(!mini&&!reader.open)reset()});
 window.HVT42={attach,foldedClose(){if(skip){skip--;return true}return false},opening(id){if(mini&&session?.item.id===id){restore();return true}reset();return false}};
 for(const event of ['hvt-auth-lost','hvt-auth-change'])window.addEventListener(event,()=>{if(session&&session.actor!==(window.HVT.currentUser?.()?.id||'guest')){restore();reader.close()}});
 d.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!mini||!a||a.target||a.download||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const url=new URL(a.href,location.href);if(url.origin===location.origin&&(url.pathname!==location.pathname||url.search!==location.search)){e.preventDefault();window.open(url.href,'_blank','noopener')}});
 const last=window.HVTListeningJournal?.list()?.[0],hero=d.querySelector('.phase-entry');
 if(last&&hero&&!window.HVT.currentUser?.()){const link=d.createElement('a');link.className='resume42';link.textContent='Nghe tiếp · '+last.title;link.href='/?read='+encodeURIComponent(last.id)+(last.part?'&section='+encodeURIComponent(last.part):'')+'&listen=1';hero.after(link)}
})();
