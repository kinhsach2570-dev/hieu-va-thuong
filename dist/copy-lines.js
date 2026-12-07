/* Display-only line alignment. Never rewrites the member's manuscript. */
(() => {
'use strict';
let source=null,editor=null,grid=null,locked=false;
function enabled(){return !!(source&&editor&&document.querySelector('.copy-guide-follow input')?.checked)}
function side(){return !!grid&&!grid.classList.contains('stacked')&&window.matchMedia('(min-width:851px)').matches}
function scroll(from,to){if(locked||!enabled()||!side())return;locked=true;to.scrollTop=from.scrollTop;locked=false}
function prepareSource(root){const rich=root.querySelector('.rich-document');const text=rich?window.HVTRich.text(rich.innerHTML):root.textContent;const lines=text.replace(/\r\n?/g,'\n').split('\n').map(s=>s.trim()).filter(Boolean);root.replaceChildren();for(const text of lines){const line=document.createElement('div');line.className='copy-aligned-line';line.textContent=text;root.append(line)}}
function syncAlignment(){if(!source||!editor)return;const lines=source.querySelectorAll('.copy-aligned-line'),blocks=[...editor.children].filter(el=>/^(P|DIV|H2|H3|BLOCKQUOTE)$/.test(el.tagName));lines.forEach((line,i)=>{const block=blocks[i]||editor;line.style.textAlign=getComputedStyle(block).textAlign||'left'})}
function attach(){source=document.querySelector('#copyReference');editor=document.querySelector('#copyRich .rich-content');grid=document.querySelector('#copyGrid');if(!source||!editor||!grid)return;source.addEventListener('scroll',()=>scroll(source,editor),{passive:true});editor.addEventListener('scroll',()=>scroll(editor,source),{passive:true});editor.addEventListener('input',syncAlignment);document.querySelector('#copyRich .rich-toolbar')?.addEventListener('click',()=>requestAnimationFrame(syncAlignment));document.querySelector('#copyLayout')?.addEventListener('change',()=>{source.scrollTop=editor.scrollTop;syncAlignment()});document.querySelector('.copy-guide-follow input')?.addEventListener('change',()=>{if(enabled())source.scrollTop=editor.scrollTop});document.fonts?.ready.then(syncAlignment);syncAlignment()}
window.HVTLineSync={prepareSource,syncAlignment,active:side,attach};
})();
