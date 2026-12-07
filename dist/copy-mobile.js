/* Keep the original editor, selection, guide and autosave instances intact. */
(()=>{'use strict';const grid=document.querySelector('#copyGrid');if(!grid)return;const media=matchMedia('(max-width:850px)'),body=document.body;
let active=false,raf=0,previousScroll=0;
const entry=document.createElement('button');entry.type='button';entry.className='button primary copy-mobile-entry';entry.textContent='Mở màn hình vừa xem Kinh vừa chép';grid.before(entry);
const bar=document.createElement('div');bar.className='copy-mobile-bar';bar.innerHTML='<strong>Chép Kinh</strong><button type="button" data-mobile-format aria-expanded="false">Định dạng</button><button type="button" data-mobile-save>Lưu</button><button type="button" data-mobile-close aria-label="Đóng màn hình chép tập trung">Xong</button><span class="copy-mobile-status" role="status" aria-live="polite"></span>';grid.prepend(bar);
const status=bar.querySelector('.copy-mobile-status'),save=bar.querySelector('[data-mobile-save]'),originalSave=document.querySelector('#copySave');
function sync(){status.textContent=document.querySelector('#copyStatus')?.textContent||'';save.disabled=originalSave?.disabled??true}
new MutationObserver(sync).observe(document.querySelector('#copyStatus'),{childList:true,subtree:true,characterData:true});if(originalSave)new MutationObserver(sync).observe(originalSave,{attributes:true,attributeFilter:['disabled']});sync();
function viewport(){raf=0;if(!active)return;const v=window.visualViewport;grid.style.setProperty('--copy-vh',(v?.height||innerHeight)+'px');grid.style.setProperty('--copy-vtop',(v?.offsetTop||0)+'px');grid.style.setProperty('--copy-vleft',(v?.offsetLeft||0)+'px');grid.style.setProperty('--copy-vwidth',(v?.width||innerWidth)+'px')}
function schedule(){if(!raf)raf=requestAnimationFrame(viewport)}
function enter(){if(active||!media.matches)return;active=true;previousScroll=scrollY;body.classList.add('copy-mobile-focus');entry.setAttribute('aria-expanded','true');viewport()}
function exit(){if(!active)return;active=false;if(grid.contains(document.activeElement))document.activeElement.blur();body.classList.remove('copy-mobile-focus','copy-mobile-format');bar.querySelector('[data-mobile-format]').setAttribute('aria-expanded','false');entry.setAttribute('aria-expanded','false');if(raf)cancelAnimationFrame(raf);raf=0;scrollTo(0,previousScroll);entry.focus({preventScroll:true})}
entry.setAttribute('aria-expanded','false');entry.onclick=enter;
bar.querySelector('[data-mobile-close]').onclick=exit;
bar.querySelector('[data-mobile-format]').onclick=e=>{const open=body.classList.toggle('copy-mobile-format');e.currentTarget.setAttribute('aria-expanded',String(open))};
save.onclick=()=>{if(originalSave&&!originalSave.disabled)originalSave.click()};
grid.addEventListener('focusin',e=>{if(e.target.matches('#copyRich .rich-content[contenteditable="true"]'))enter()});
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){e.preventDefault();exit()}});
const change=()=>{if(!media.matches)exit()};if(media.addEventListener)media.addEventListener('change',change);else media.addListener(change);
window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);window.addEventListener('resize',schedule);
})();
