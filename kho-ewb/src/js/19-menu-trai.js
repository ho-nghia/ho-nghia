// ---------- menu trái: biểu tượng + số đếm (kiểu Breww: nền xanh than, mục đang chọn vàng chanh) ----------
const NAVI={
 'tong-quan':'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 'ton-bia':'<path d="M6 7h10v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM16 10h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M6 7c0-2 2-3 3.5-2.5C10 3 13 3 14 4.5 15.5 4 17 5 16 7"/>',
 'ton-lo':'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5"/>',
 'ton-nvl':'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
 'nxt':'<path d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4M8 14h3M8 17h6"/>',
 'nhap':'<path d="M12 3v12M7 10l5 5 5-5M4 19h16"/>',
 'xuat':'<path d="M12 21V9M7 14l5-5 5 5M4 5h16"/>',
 'san':'<path d="M4 7h13l-3-3M20 17H7l3 3"/>',
 'huy':'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 'vo-keg':'<path d="M6 5c0-1 2.7-2 6-2s6 1 6 2v14c0 1-2.7 2-6 2s-6-1-6-2zM6 5c0 1 2.7 2 6 2s6-1 6-2M6 12c0 1 2.7 2 6 2s6-1 6-2"/>',
 'bon':'<path d="M7 3h10v13a5 5 0 0 1-10 0zM7 9h10M10 21v-2M14 21v-2"/>',
 'cong-thuc':'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 14h9"/>',
 'ma-hang':'<path d="M3 12V4h8l10 10-8 8zM7.5 8.5h.01"/>',
 'ton-dau':'<path d="M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5"/>'};
for(const b of document.querySelectorAll('#tabs button')){const p=NAVI[b.dataset.v]||'<circle cx="12" cy="12" r="4"/>';
  b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg><span class="tl">${esc(b.textContent)}</span><span class="cnt" hidden></span>`}
function navBadges(){const set=(v,n,c='')=>{const e=document.querySelector(`#tabs [data-v="${v}"] .cnt`);if(!e)return;e.hidden=!n;e.textContent=n>99?'99+':n;e.className='cnt '+c};
  const T=C.todo||[],t=todayISO();
  set('tong-quan',T.filter(x=>x.cap===1).length,'bad');
  set('ton-lo',C.lots.filter(l=>l.t>0&&l.st[0]!=='Còn hạn').length,'soon');
  set('bon',C.bon.filter(b=>b.level>0.5&&b.st[0]==='Sẵn sàng chiết').length,'ok');
  set('nhap',new Set(S.nhap.filter(r=>r.ngay===t).map(r=>r.so||r.id)).size);
  set('xuat',new Set(S.xuat.filter(r=>r.ngay===t).map(r=>r.so||r.id)).size)}
