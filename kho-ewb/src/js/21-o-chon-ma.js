// ---------- ô chọn mã hàng: gõ tên / nhóm / mã, không dấu cũng được (thay danh sách gợi ý của trình duyệt) ----------
// vd "ipa" → keg IPA, lon IPA · "malt" → các loại malt · "citra" → hop Citra. Vẫn giữ bộ lọc của phiếu (chủ hàng, bia/NVL, bán thành phẩm…).
const nd=flN;
let PK=null;
function pickClose(){if(PK){PK.box.remove();PK=null}setTimeout(()=>{if(!PK)frm.classList.remove('picking')},400)}
function pickShow(i){const id=i.getAttribute('list');if(id){i.dataset.dl=id;i.removeAttribute('list')}const dl=document.getElementById(i.dataset.dl||'');if(!dl)return;
  const tk=nd(i.value).split(/\s+/).filter(Boolean);
  let rs=[...dl.options].map(o=>{const it=IT.get(o.value),w=chu(o.value);return{v:o.value,t:it?.ten||o.label||o.textContent,n:it?.nhom||'',dv:it?.dvt||'',c:C.sk.get(o.value)?.t||0,o:w==='EW'||w==='MÙA EW'?'':w}});
  if(tk.length)rs=rs.filter(r=>{const h=nd(r.v+' '+r.t+' '+r.n+' '+r.o);if(!tk.every(x=>h.includes(x)))return false;const w=new Set(h.split(/[^a-z0-9]+/));r.s=tk.filter(x=>w.has(x)).length;return true});
  const q=nd(i.value).trim();rs.sort((a,b)=>(nd(b.v).startsWith(q)-nd(a.v).startsWith(q))||((b.s||0)-(a.s||0))||((b.c>0)-(a.c>0))||b.c-a.c||a.t.localeCompare(b.t));rs=rs.slice(0,40);
  const ow=mode==='nhap'&&frm.elements.chuhang;if(ow&&tk.length){const have=new Set([...dl.options].map(o=>o.value)),cl=frm.elements.loainhap?.value==='btpcl',vals=new Set([...ow.options].map(o=>o.value));
    const alt=[...IT.values()].filter(i=>!have.has(i.sku)&&kindOk(i)&&(cl?isBTPItem(i):!isBTPItem(i))).map(i=>{const o=chu(i.sku),v=o==='MÙA EW'?'EW':o;return{v:i.sku,t:i.ten,n:i.nhom||'',dv:i.dvt||'',c:C.sk.get(i.sku)?.t||0,own:v}})
      .filter(r=>vals.has(r.own)&&r.own!==ow.value&&tk.every(x=>nd(r.v+' '+r.t+' '+r.n+' '+r.own).includes(x))).slice(0,15);rs=rs.concat(alt)}
  const row=i.closest('.ln')||i.closest('label');if(!PK||PK.i!==i){pickClose();const box=document.createElement('div');box.className='pick';row.append(box);PK={i,box,k:0};frm.classList.add('picking');if(isPhone())setTimeout(()=>i.scrollIntoView({block:'start',behavior:'smooth'}),60)}
  PK.rs=rs;PK.k=Math.min(PK.k,Math.max(0,rs.length-1));PK.box.style.top=(i.offsetTop+i.offsetHeight+4)+'px';
  PK.box.innerHTML=rs.length?rs.map((r,j)=>`${r.own&&!rs[j-1]?.own?'<p class="pk-h">Hàng của chủ hàng khác · chọn là tự đổi chủ hàng</p>':''}<button type="button" tabindex="-1" data-pk="${j}" class="${j===PK.k?'on':''}${r.own?' alt':''}"><b>${esc(r.t)}${r.own||r.o?` <em>${esc(r.own||r.o)}</em>`:''}</b><small>${esc(r.v)}${r.n?' · '+esc(r.n):''} · còn ${num(r.c)} ${esc(r.dv)}</small></button>`).join(''):`<p>Không có mã nào khớp "${esc(i.value)}"${frm.dataset.kind?' trong nhóm đang chọn':''}.</p>`}
function pickSet(r){const i=PK.i;if(r.own&&frm.elements.chuhang){const s=frm.elements.chuhang;s.value=r.own;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}i.value=r.v;pickClose();i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));
  const row=i.closest('.ln');(row?(row.querySelector('[name=nsx]')||row.querySelector('[name=sl]')):(frm.querySelector('#g-hang [name=sl]')||frm.elements.sl))?.focus()}
const isSkuIn=i=>i.matches?.('input[name=sku]')&&!i.readOnly&&(i.getAttribute('list')||i.dataset.dl);
frm.addEventListener('focusin',e=>{const i=e.target;if(isSkuIn(i))pickShow(i)});
frm.addEventListener('input',e=>{const i=e.target;if(!isSkuIn(i)||PK?.i!==i||!e.isTrusted)return;if(IT.has(i.value.trim().toUpperCase())&&PK.rs?.some(r=>r.v===i.value.trim().toUpperCase())){i.value=i.value.trim().toUpperCase();pickClose();return}pickShow(i)},true);
frm.addEventListener('focusout',e=>{if(PK&&e.target===PK.i)setTimeout(()=>{if(PK&&document.activeElement!==PK.i)pickClose()},180)});
frm.addEventListener('pointerdown',e=>{if(!PK)return;const b=e.target.closest('[data-pk]');if(b){e.preventDefault();pickSet(PK.rs[+b.dataset.pk])}else if(e.target!==PK.i&&!PK.box.contains(e.target))pickClose()});
frm.addEventListener('keydown',e=>{if(!PK||e.target!==PK.i)return;const n=PK.rs.length;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();PK.k=(PK.k+(e.key==='ArrowDown'?1:-1)+n)%Math.max(1,n);PK.box.querySelectorAll('[data-pk]').forEach((b,j)=>{b.classList.toggle('on',j===PK.k);if(j===PK.k)b.scrollIntoView({block:'nearest'})})}
  else if(e.key==='Enter'&&n){e.preventDefault();pickSet(PK.rs[PK.k])}else if(e.key==='Escape'){e.preventDefault();pickClose()}});
dlg.addEventListener('close',pickClose);
frm.addEventListener('input',e=>{if(PK&&['chuhang','loainhap'].includes(e.target.name))setTimeout(()=>{if(PK)pickShow(PK.i)},0)});
// phiếu nhập: chỉ cần chọn NGÀY SẢN XUẤT, lô (L+yymmdd) và HSD tự tính — chạm dòng "Lô… · HSD…" để sửa tay
function dateify(root){for(const i of root.querySelectorAll('.ln.nhap input[name=nsx]'))if(!i.parentNode.classList.contains('dwrap')){const s=document.createElement('span');s.className='dwrap';i.before(s);s.innerHTML='<em>Ngày SX</em>';s.append(i)}}
new MutationObserver(()=>{if(dlg.open)dateify(frm)}).observe(frm,{childList:true,subtree:true});
frm.addEventListener('input',e=>{const row=e.target.closest('.ln.nhap');if(!row)return;const lo=val(row,'lo'),hsd=val(row,'hsd'),sm=row.querySelector('small');if(!sm||!val(row,'sku'))return;
  sm.querySelector('.lohsd')?.remove();sm.insertAdjacentHTML('beforeend',`<span class="lohsd"> · ${lo?'Lô <b>'+esc(lo)+'</b>':'chưa có lô'} · ${hsd?'HSD <b>'+dmy(hsd)+'</b>':'HSD chưa có'} <u>sửa</u></span>`)});
frm.addEventListener('click',e=>{const s=e.target.closest('.ln.nhap .lohsd');if(s)s.closest('.ln').classList.toggle('man')});
