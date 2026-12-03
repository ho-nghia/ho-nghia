// ---------- giao diện điện thoại: trang chủ nút lớn, tra cứu nhanh, thanh menu dưới ----------
// Trên máy tính các phần này bị ẩn bằng CSS (.mhome, #mnav, .mkpi chỉ hiện khi màn hình ≤ 760px).
F.mq='';F.mseg='all';F.mopen='';
// nút nhanh "Nhập bia / Nhập NVL / Xuất bia / Xuất NVL": lọc ô mã theo loại
function kindOk(i){const k=CTX&&CTX.kind;if(!k)return true;const b=isBia(i.sku)||isBTPItem(i);return k==='bia'?b:!b}
function mHead(biaSku,nXL){const t=todayISO(),xk=new Set(S.xuat.filter(r=>r.ngay===t).map(r=>r.so||r.id)).size,nk=new Set(S.nhap.filter(r=>r.ngay===t).map(r=>r.so||r.id)).size;
  $('#mdate').textContent=dmy(t);
  $('#mkpi').innerHTML=[['Mã bia còn hàng',num(biaSku),''],['Phiếu nhập / xuất',`${nk} / ${xk}`,''],['Lô cần xử lý',num(nXL),nXL?'soon':'']]
    .map(([l,v,c])=>`<div class="${c}"><small>${l}</small><b>${v}</b></div>`).join('')}
const MACT=[['nhap','bia','Nhập bia','🍺','var(--lime)'],['nhap','nvl','Nhập NVL','📦','var(--teal)'],['xuat','bia','Xuất bia','🚚','var(--coral)'],['xuat','nvl','Xuất NVL','⚗️','var(--mint)']];
const mAct=([m,k,t,ic,bg])=>`<button type="button" class="mq-a" data-new="${m}" data-kind="${k}"><i style="background:${bg}">${ic}</i>${t}</button>`;
function mHome(){const w=S.write&&S.db;
  return`<section class="mhome">${w?`<div class="mqa">${MACT.map(mAct).join('')}</div>`:''}
  <div class="mseg">${[['all','Tất cả'],['bia','Bia'],['nvl','NVL'],['han','Sắp hết hạn']].map(([k,t])=>`<button type="button" data-mseg="${k}" class="${F.mseg===k?'on':''}">${t}</button>`).join('')}</div>
  <div class="msrch"><span>🔍</span><input id="mq" type="search" inputmode="search" autocomplete="off" placeholder="Tra cứu: tên, mã, lô… vd ipa keg" value="${esc(F.mq)}"></div>
  <div class="mlist" id="mres">${mRes()}</div>
  ${mWarn()}${C.bon.length?`<div class="mh"><b>Tank</b><a href="#bon">Xem chi tiết</a></div>${vgroups('mv')}`:''}${mToday()}
  <button type="button" class="mmore" id="tqmore">Xem báo cáo tổng quan đầy đủ</button></section>`}
function mRes(){const q=F.mq.trim().toLowerCase(),tk=q.split(/\s+/).filter(Boolean),seg=F.mseg;
  const lotsBy=new Map();for(const l of C.lots)if(l.t>0){if(!lotsBy.has(l.sku))lotsBy.set(l.sku,[]);lotsBy.get(l.sku).push(l)}
  let rs=[...IT.values()].map(i=>({i,t:C.sk.get(i.sku)?.t||0,ls:(lotsBy.get(i.sku)||[]).sort((a,b)=>(a.hsd||'9').localeCompare(b.hsd||'9'))}))
    .filter(r=>seg==='bia'?isBia(r.i.sku):seg==='nvl'?!isBia(r.i.sku):seg==='han'?r.ls.some(l=>l.st[0]!=='Còn hạn'):true);
  if(tk.length)rs=rs.filter(r=>{const h=(r.i.sku+' '+r.i.ten+' '+(r.i.nhom||'')+' '+r.ls.map(l=>l.lo).join(' ')).toLowerCase();return tk.every(x=>h.includes(x))}).sort((a,b)=>(b.t>0)-(a.t>0)||b.t-a.t).slice(0,30);
  else rs=rs.filter(r=>r.t>0&&(seg!=='all'||isBia(r.i.sku))).sort((a,b)=>seg==='han'?(a.ls[0]?.d??0)-(b.ls[0]?.d??0):b.t-a.t).slice(0,8);
  if(!rs.length)return`<p class="mempty">${tk.length?'Không tìm thấy mặt hàng nào.':'Chưa có hàng.'}</p>`;
  const mx=Math.max(1,...rs.map(r=>r.t)),w=S.write&&S.db;
  return(tk.length?'':`<p class="mcap">${seg==='han'?'Lô sắp / đã hết hạn':seg==='nvl'?'NVL tồn nhiều nhất':'Bia tồn nhiều nhất'} · gõ để tìm thêm</p>`)+rs.map(r=>{const i=r.i,warn=r.ls.find(l=>l.st[0]!=='Còn hạn'),c=r.t<=0?'bad':warn?'soon':'ok',op=F.mopen===i.sku,bia=isBia(i.sku);
    return`<div class="mit ${op?'op':''}"><button type="button" class="mrow" data-mopen="${esc(i.sku)}"><span class="mn"><b>${esc(i.ten)}</b><small>${esc(i.sku)} · ${esc(i.nhom||'')}${warn?` · <em class="${warn.d<0?'bad':'soon'}">${warn.d<0?'quá hạn '+(-warn.d):'còn '+warn.d} ngày</em>`:''}</small></span>
      <span class="mbar"><i class="${c}" style="width:${Math.max(r.t>0?4:0,r.t/mx*100).toFixed(0)}%"></i></span><span class="mv ${c==='bad'?'bad':''}">${num(r.t)}<small>${esc(i.dvt||'')}</small></span></button>
     ${op?`<div class="mdet">${r.ls.length?r.ls.slice(0,6).map(l=>`<div><b>${esc(l.lo||'—')}</b><span>${l.hsd?'HSD '+dmy(l.hsd)+' · ':''}còn ${num(l.t)}</span></div>`).join(''):'<p class="mempty">Không còn lô nào trong kho.</p>'}
      ${w?`<div class="mtwo"><button type="button" class="in" data-new="nhap" data-kind="${bia?'bia':'nvl'}" data-pre="${esc(i.sku)}">⬇ Nhập</button><button type="button" class="out" data-new="xuat" data-kind="${bia?'bia':'nvl'}" data-pre="${esc(i.sku)}"${r.t>0?'':' disabled'}>⬆ Xuất</button></div>`:''}</div>`:''}</div>`}).join('')}
function mWarn(){const ls=C.lots.filter(l=>l.t>0&&l.st[0]!=='Còn hạn').sort((a,b)=>a.d-b.d),neg=[...C.sk.values()].filter(a=>a.t<0);
  const it=[...neg.map(a=>({c:'bad',n:IT.get(a.sku)?.ten||a.sku,s:`${a.sku} · tồn âm, cần kiểm tra`,v:a.t})),...ls.map(l=>({c:l.d<0?'bad':'soon',n:IT.get(l.sku)?.ten||l.sku,s:`Lô ${l.lo} · ${l.d<0?'quá hạn '+(-l.d):'còn '+l.d} ngày`,v:l.t}))];
  if(!it.length)return'';
  return`<div class="mh"><b>Cần chú ý</b><span>${it.length} mục</span></div><div class="mlist">${it.slice(0,5).map(x=>`<div class="mli"><i class="dot ${x.c}"></i><span class="mn"><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span><span class="mv ${x.c==='bad'?'bad':''}">${num(x.v)}</span></div>`).join('')}
   ${it.length>5?`<button type="button" class="mli mlink" data-mseg="han">Xem tất cả ${it.length} mục →</button>`:''}</div>`}
function mToday(){const t=todayISO(),g=new Map();
  for(const[k,arr,ai]of[['Nhập',S.nhap,'tu'],['Xuất',S.xuat,'kh'],['Hủy',S.huy,'lydo']])for(const r of arr)if(r.ngay===t){const key=k+(r.so||r.id);if(!g.has(key))g.set(key,{k,so:r.so||'(không số)',ai:r[ai]||'',n:0,sl:0,ts:0});const x=g.get(key);x.n++;x.sl+=n0(r.sl);x.ts=Math.max(x.ts,r.ts||0)}
  for(const p of S.san)if(p.ngay===t)g.set('San'+p.so,{k:'San',so:p.so,ai:sanText?sanText(p):'',n:(p.vao||[]).length+(p.ra||[]).length,sl:0,ts:p.ts||0});
  const rs=[...g.values()].sort((a,b)=>b.ts-a.ts);
  return`<div class="mh"><b>Phiếu hôm nay</b><span>${dmy(t)}</span></div><div class="mlist">${rs.length?rs.slice(0,8).map(x=>`<button type="button" class="mli" data-go="${x.k==='Nhập'?'nhap':x.k==='Xuất'?'xuat':x.k==='San'?'san':'huy'}"><i class="ico ${x.k==='Nhập'?'in':x.k==='Xuất'?'out':''}">${x.k==='Nhập'?'⬇':x.k==='Xuất'?'⬆':x.k==='San'?'⇄':'✕'}</i><span class="mn"><b>${esc(x.so)}${x.ai&&x.k!=='San'?' · '+esc(x.ai):''}</b><small>${x.k==='San'?esc(x.ai):`${x.k} · ${x.n} dòng · ${num(r3(x.sl))} đv`}</small></span></button>`).join(''):'<p class="mempty">Hôm nay chưa có phiếu nào.</p>'}</div>`}
// sự kiện trên trang chủ điện thoại (không vẽ lại cả trang khi gõ tìm)
$('#view').addEventListener('input',e=>{if(e.target.id!=='mq')return;F.mq=e.target.value;F.mopen='';$('#mres').innerHTML=mRes()});
$('#view').addEventListener('click',e=>{const s=e.target.closest('[data-mseg]');if(s){F.mseg=s.dataset.mseg;F.mopen='';document.querySelectorAll('.mseg button').forEach(b=>b.classList.toggle('on',b.dataset.mseg===F.mseg));$('#mres').innerHTML=mRes();if(s.classList.contains('mlink'))$('#mq').scrollIntoView({behavior:'smooth',block:'center'});return}
  const o=e.target.closest('[data-mopen]');if(o){F.mopen=F.mopen===o.dataset.mopen?'':o.dataset.mopen;$('#mres').innerHTML=mRes();return}
  if(e.target.id==='tqmore'){document.body.classList.toggle('tqopen');e.target.textContent=document.body.classList.contains('tqopen')?'Ẩn báo cáo tổng quan đầy đủ':'Xem báo cáo tổng quan đầy đủ'}});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){mClose();location.hash=g.dataset.go}});
// sau khi mở phiếu từ nút nhanh: đổi tiêu đề, lọc ô mã, điền sẵn mã, gợi ý khách hàng / nguồn
document.addEventListener('click',e=>{const b=e.target.closest('[data-new]');if(!b||b.closest('dialog'))return;mClose();frm.dataset.kind=b.dataset.kind||'';
  if(!dlg.open||!['nhap','xuat'].includes(mode))return;const k=b.dataset.kind;
  if(k){const h=frm.querySelector('h2');if(h)h.textContent=(mode==='nhap'?'Phiếu nhập ':'Phiếu xuất ')+(k==='bia'?'bia':'NVL');
    if(mode==='xuat')setDL($('#skus'),[...IT.values()].filter(kindOk).map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)} · còn ${num(tonSku(i.sku))}</option>`).join(''));
    if(mode==='nhap'&&k==='nvl'){const s=frm.elements.loainhap;if(s)s.closest('label').style.display='none'}}
  const f=frm.elements[mode==='xuat'?'kh':'tu'];
  if(f){const cnt=new Map();for(const r of(mode==='xuat'?S.xuat:S.nhap)){const v=r[mode==='xuat'?'kh':'tu'];if(v)cnt.set(v,(cnt.get(v)||0)+1)}
    const top=[...new Set([...[...cnt].sort((a,b)=>b[1]-a[1]).map(x=>x[0]),...(mode==='xuat'?KH:NGUON.filter(x=>x!=='San bia'))])].slice(0,7);
    if(top.length)f.closest('label').insertAdjacentHTML('afterend',`<div class="mchips w">${top.map(v=>`<button type="button" data-chip="${esc(v)}">${esc(v)}</button>`).join('')}</div>`)}
  if(b.dataset.pre){const i=frm.querySelector('.lines [name=sku]');if(i){i.value=b.dataset.pre;i.dispatchEvent(new Event('input',{bubbles:true}));frm.querySelector('.lines [name=sl]')?.focus()}}});
frm.addEventListener('click',e=>{const c=e.target.closest('[data-chip]');if(!c)return;const f=frm.elements[mode==='xuat'?'kh':'tu'];if(!f)return;f.value=c.dataset.chip;f.dispatchEvent(new Event('input',{bubbles:true}));
  c.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===c))});
// thanh menu dưới + bảng chọn (sheet)
document.body.insertAdjacentHTML('beforeend',`<nav id="mnav" aria-label="Menu nhanh"><button type="button" data-go="tong-quan" data-nv="tong-quan"><span>⌂</span>Tổng quan</button><button type="button" data-go="ton-bia" data-nv="ton-bia"><span>▦</span>Tồn kho</button>
 <button type="button" class="plus" id="mplus" aria-label="Tạo phiếu mới">+</button><button type="button" data-go="xuat" data-nv="xuat"><span>☰</span>Phiếu</button><button type="button" id="mmenu" data-nv="more"><span>⋯</span>Thêm</button></nav>
 <div id="msheet" hidden><div class="mdim" data-mclose></div><div class="mbox"><i class="grab" data-mclose></i><div id="msc"></div></div></div>`);
function mClose(){$('#msheet').hidden=true}
function mOpen(h){$('#msc').innerHTML=h;$('#msheet').hidden=false}
$('#msheet').addEventListener('click',e=>{if(e.target.closest('[data-mclose]'))mClose();const a=e.target.closest('[data-mclick]');if(a){mClose();$('#'+a.dataset.mclick)?.click()}});
$('#mplus').addEventListener('click',()=>{if(!S.write||!S.db){msg('Bạn chỉ có quyền xem.');return}
  mOpen(`<h3>Tạo phiếu mới</h3><div class="mqa big">${MACT.map(mAct).join('')}</div><div class="mqa">${[['san','','San bia','⇄','#e0f2fe'],['chiet','','Chiết bồn','🛢️','#fef9c3'],['dannhan','','Dán nhãn','🏷️','#fce7f3'],['huy','','Hủy hàng','✕','#fee2e2']].map(([m,k,t,ic,bg])=>`<button type="button" class="mq-a" data-new="${m}"><i style="background:${bg}">${ic}</i>${t}</button>`).join('')}</div>`)});
$('#mmenu').addEventListener('click',()=>{let h='<h3>Tất cả chức năng</h3><div class="mmenu">';
  for(const el of $('#tabs').children)h+=el.tagName==='P'?`</div><p class="mgrp">${esc(el.textContent)}</p><div class="mmenu">`:`<button type="button" data-go="${esc(el.dataset.v)}" class="${el.dataset.v===view?'on':''}">${esc(el.textContent)}</button>`;
  h+='</div><p class="mgrp">Khác</p><div class="mmenu"><button type="button" data-mclick="theme">'+esc($('#theme').textContent)+'</button>';
  if(!$('#exp').hidden)h+='<button type="button" data-mclick="exp">Tải Excel toàn bộ</button>';
  if($('#ewbUsers'))h+='<button type="button" data-mclick="ewbUsers">Người dùng & sao lưu</button>';
  if($('#ewbOut'))h+='<button type="button" data-mclick="ewbOut">Đăng xuất</button>';
  mOpen(h+'</div>')});
new MutationObserver(()=>{const v=document.body.dataset.v;document.querySelectorAll('#mnav [data-nv]').forEach(b=>b.classList.toggle('on',b.dataset.nv===v||(b.dataset.nv==='xuat'&&['nhap','san','huy'].includes(v))||(b.dataset.nv==='ton-bia'&&['ton-lo','ton-nvl','nxt'].includes(v))))}).observe(document.body,{attributes:true,attributeFilter:['data-v']});
// ---------- phiếu gọn trên điện thoại ----------
const isPhone=()=>matchMedia('(max-width:760px)').matches;
// nút − / + cho ô số lượng (trên máy tính bị ẩn bằng CSS)
function stepify(root){for(const i of root.querySelectorAll('.ln input[name=sl]'))if(!i.parentNode.classList.contains('step')){const s=document.createElement('span');s.className='step';i.before(s);
  s.innerHTML='<button type="button" class="sdn" tabindex="-1" aria-label="Bớt 1">−</button>';s.append(i);s.insertAdjacentHTML('beforeend','<button type="button" class="sup" tabindex="-1" aria-label="Thêm 1">+</button>');i.setAttribute('inputmode','decimal')}}
new MutationObserver(()=>{if(dlg.open)stepify(frm)}).observe(frm,{childList:true,subtree:true});
frm.addEventListener('click',e=>{const b=e.target.closest('.sdn,.sup');if(!b)return;const i=b.parentNode.querySelector('input');i.value=Math.max(0,(+i.value||0)+(b.classList.contains('sup')?1:-1))||'';i.dispatchEvent(new Event('input',{bubbles:true}))});
// đếm số dòng trên nút lưu
frm.addEventListener('input',()=>{if(!isPhone()||!['nhap','xuat'].includes(mode))return;const n=[...frm.querySelectorAll('.lines .ln')].filter(r=>val(r,'sku')).length,s=$('#save');if(s&&!s.disabled)s.textContent=n?`Lưu phiếu · ${n} dòng`:'Lưu phiếu'});
// gom ngày, số phiếu, PO, ghi chú… vào 1 dòng "Thông tin phiếu" thu gọn
function mCompact(){if(!isPhone()||!['nhap','xuat'].includes(mode))return;const f=frm.querySelector('.f');if(!f||frm.querySelector('.minfo'))return;
  const keep=new Set(['kh','tu','chuhang']),labs=[...f.children].filter(el=>el.tagName==='LABEL'&&!keep.has(el.querySelector('input,select')?.name));
  const d=document.createElement('details');d.className='minfo';d.innerHTML='<summary></summary><div class="f"></div>';f.before(d);d.querySelector('.f').append(...labs);
  const sum=()=>{const e=frm.elements,p=[dmy(e.ngay?.value),e.so?.value];if(e.chuhang&&e.chuhang.value!=='EW')p.push(e.chuhang.value);if(e.loainhap&&e.loainhap.value!=='tp'&&e.loainhap.closest('label').style.display!=='none')p.push(e.loainhap.selectedOptions[0].text.split('(')[0].trim());
    d.querySelector('summary').innerHTML=`<span>${esc(p.filter(Boolean).join(' · '))}</span><em>Sửa ▾</em>`};sum();d.addEventListener('input',sum);d.addEventListener('change',sum);
  // chỉ giữ 1 dòng trống
  for(const box of frm.querySelectorAll('.lines')){const em=[...box.children].filter(r=>!val(r,'sku'));em.slice(em.length===box.children.length?1:0).forEach(r=>r.remove())}
  const add=frm.querySelector('.sec [data-add]');if(add){add.textContent='+ Thêm mặt hàng';const box=frm.querySelector('.lines');box.after(add);add.classList.add('madd')}
  stepify(frm)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-new]');if(b&&!b.closest('dialog')&&dlg.open){mCompact();setTimeout(()=>{if(PK)pickShow(PK.i)},0)}});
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
