// ---------- tables ----------
function table(cols,rows,{foot=null,cls='stack',row=null,xl=false,stk=false}={}){
  if(!rows.length)return`<div class="empty">Không có dòng nào phù hợp.</div>`;
  const th=cols.map(c=>`<th class="${c.n?'n':''}${c.cls?' '+c.cls:''}">${esc(c.h)}</th>`).join('');
  const NW=/^(Ngày|Số phiếu|Số BB|Mã SKU|Mã keg lẻ|Lô|Lô nhập|HSD|NSX|PO|Số lượng|ĐVT|Loại|Nhóm|Chủ hàng|Khách hàng|Nhập từ|Quy cách)$/,LG=/^(Lý do|Lý do nhập|Ghi chú|Nguồn \/ Khách \/ Lý do)$/;
  const tr=rows.map(r=>'<tr'+(row?` class="${row(r)}"`:'')+'>'+cols.map(c=>{const v=c.html?c.html(r):esc(c.n?num(c.f(r)):c.f(r)),lg=LG.test(c.h);return`<td class="${c.n?'n':c.d?'d':''}${/^Tên/.test(c.h)?' nm':''}${NW.test(c.h)?' nw':''}${lg?' lg':''}${c.cls?' '+c.cls:''}"${lg&&!c.html?` title="${v}"`:''}>${v}</td>`}).join('')+'</tr>').join('');
  const tf=foot?'<tfoot><tr>'+cols.map((c,i)=>`<td class="${c.n?'n':''}">${i===0?'Tổng':foot[c.k]!==undefined?num(foot[c.k]):''}</td>`).join('')+'</tr></tfoot>':'';
  return`<div class="scroll"><table class="${cls}${xl?' xl':''}${stk===3?' sl3':stk?' sk':''}"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody>${tf}</table></div>`;
}
const tag=([t,c])=>`<span class="tag ${c}">${esc(t)}</span>`;
// phân loại để tô màu: loại hàng bia (theo tên) và nhóm NVL; legend = chú thích màu
const lotCat=sku=>{const i=IT.get(sku)||{},t=String(i.ten||'').toLowerCase();if(i.giacong||i.ghichu==='GIA CÔNG')return'gc';let m;if(m=t.match(/keg\s*(\d+)/))return m[1]==='20'?'keg20':m[1]==='30'?'keg30':m[1]==='50'?'keg50':'x';const ci=/cider/.test(t);if(/\blon\b/.test(t))return ci?'lonci':/500\s*ml/.test(t)?'lon500':'lon';if(/\bchai\b/.test(t))return ci?'chaici':'chai';return'x'};
const LOTG=[['chai','Bia chai'],['chaici','Bia chai cider'],['keg20','Keg20'],['keg30','Keg30'],['keg50','Keg50'],['lon','Bia lon'],['lon500','Bia lon 500'],['lonci','Bia lon cider'],['gc','Gia công']];
const NVLK={'Bao Bì':'bb','Hóa chất':'hc','HOP':'hop','Men':'men','Malt':'malt','Phụ gia':'pg','Hương':'huong','Muối':'muoi','Nước ép':'nep'};
const nvlCat=n=>NVLK[n]||'x';
const NVLG=Object.entries(NVLK).map(([n,k])=>[k,n]);
const BIAK={'Bia Chai':'chai','Bia lon':'lon','Bia Keg':'keg30','Bán Thành Phẩm':'btp','Bia':'gc'};
const tableXL=(c,r,o)=>table(c,r,{xl:1,...o});
// nút chọn nhanh loại hàng bia (Bia chai, Keg20, Keg30, Bia lon…): bấm để lọc, bấm lại để bỏ
const lotPick=skus=>{const n=new Map();for(const s of skus){const k=lotCat(s);n.set(k,(n.get(k)||0)+1)}
  return`<div class="lgd pick-l"><button type="button" class="lgb" data-lcat="" aria-pressed="${!F.lcat}">Tất cả</button>${LOTG.filter(([k])=>n.get(k)||F.lcat===k).map(([k,t])=>`<button type="button" class="lgb rg-${k}" data-lcat="${k}" aria-pressed="${F.lcat===k}">${esc(t)} <small>${num(n.get(k)||0)}</small></button>`).join('')}</div>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-lcat]');if(!b)return;const k=b.dataset.lcat;F.lcat=(k&&F.lcat===k)?'':k;render()});
const legend=(a,clk)=>clk?`<div class="lgd"><button type="button" class="lgb" data-nhom="" aria-pressed="${!F.nhom}">Tất cả</button>${a.map(([k,n])=>`<button type="button" class="lgb rg-${k}" data-nhom="${esc(n)}" aria-pressed="${F.nhom===n}">${esc(n)}</button>`).join('')}</div>`:`<div class="lgd">${a.map(([k,n])=>`<span class="rg-${k}">${esc(n)}</span>`).join('')}</div>`;
// nhập/xuất/tồn đầu kỳ trong khoảng [m0,m1): theo SKU hoặc theo SKU+lô (gồm phiếu san, trừ hủy)
function period(m0,m1,byLot){const a=new Map(),g=k=>{if(!a.has(k))a.set(k,{dau:0,n:0,x:0});return a.get(k)},K=(s,l)=>byLot?s+'|'+(l||''):s;
  const put=(k,d,q,sg)=>{if(!d)return;if(d<m0)g(k).dau+=sg*q;else if(d<m1){if(sg>0)g(k).n+=q;else g(k).x+=q}};
  for(const r of S.nhap)put(K(r.sku,r.lo),r.ngay,n0(r.sl),1);
  for(const r of S.xuat)put(K(r.sku,r.lo),r.ngay,n0(r.sl),-1);
  for(const r of S.huy)if(!r.makl)put(K(r.sku,r.lo),r.ngay,n0(r.sl),-1);
  for(const p of S.san){for(const o of p.ra||[])put(K(o.sku,p.lonhap),p.ngay,n0(o.sl),1);for(const v of p.vao||[])put(K(v.sku,v.lo),p.ngay,n0(v.sl),-1)}
  return a}
const F={q:'',nhom:'',chu:'',st:'',month:todayISO().slice(0,7),kind:'bia',zero:false};
const match=(r,...fs)=>!F.q||fs.some(f=>String(f??'').toLowerCase().includes(F.q.toLowerCase()));
const opts=(arr,v,all)=>(all?`<option value="">${esc(all)}</option>`:'')+arr.map(a=>`<option ${a===v?'selected':''}>${esc(a)}</option>`).join('');
const search=()=>`<input type="search" id="q" placeholder="Tìm mã, tên, lô…" value="${esc(F.q)}">`;
const nhoms=bia=>[...new Set([...IT.values()].map(i=>i.nhom).filter(n=>n&&BIA.has(n)===bia))].sort();

// thẻ tóm tắt tank ở Tổng quan
// tank trực quan: hình bồn có mức bia, màu theo loại bia, tên bia + trạng thái
const VCOL=[[/stout|porter|dark|đen/i,'#6d4c41'],[/rose|rosé|berr|dâu|pomelo|bưởi|ổi|hibiscus/i,'#f48fb1'],[/cider|táo|apple/i,'#86dc8f'],[/ipa|hazy|amber|red/i,'#ff8f6b'],[/wit|wheat|blanc|lúa mì/i,'#f3e27a'],[/pils|lager|pale|summer|golden|blonde/i,'#e4e44c'],[/sour|gose|passion|chanh|lime/i,'#a6d9de']];
const VPAL=['#a6d9de','#c9b8f0','#ff8f6b','#e4e44c','#86dc8f','#f7b3a1'];
function vColor(bia){bia=String(bia||'');for(const[r,c]of VCOL)if(r.test(bia))return c;let h=0;for(const ch of flN(bia))h=(h*31+ch.charCodeAt(0))>>>0;return VPAL[h%VPAL.length]}
function vTag(b){if(b.level<=0.5)return['',''];for(const[f,l]of MOC.slice(1)){const d=days(b[f]);if(d!==null&&d>=0&&d<=2)return[`${l.toLowerCase()} ${d===0?'hôm nay':d===1?'mai':'2 ngày'}`,'soon']}
  const me=b.me,dl=me?.ngaysan?days(me.ngaysan):null;if(dl!==null&&dl>0)return[`lên men · ${dl} ngày`,'info'];if(me?.chiet>0)return['đang chiết','ok'];return['sẵn sàng chiết','ok']}
// chủ hàng gia công: theo phiếu nấu, không có thì đoán theo tên bia (TOUCAN · Pale Ale…)
const gcOf=b=>{const x=b.me?.chu;if(x&&x!=='EW')return x;const t=flN(b.me?.bia||b.bia||'');return /toucan/.test(t)?'TOUCAN':/warning\s*zone|\bwz\b/.test(t)?'WARNING ZONE':/\bmua\b/.test(t)?'MÙA':/\brv\b/.test(t)?'RV':''};
const bOwn=b=>b.level<=0.5?'TRỐNG':(gcOf(b)?'GIA CÔNG · '+gcOf(b):'EW');
const ownTag=b=>tag([bOwn(b),b.level<=0.5?'t-mute':gcOf(b)?'t-soon':'t-ok']);
const vgroups=cls=>[['EW',b=>b.level>0.5&&!gcOf(b)],['GIA CÔNG',b=>b.level>0.5&&!!gcOf(b)],['TRỐNG',b=>b.level<=0.5]].map(([n,f])=>{const l=C.bon.filter(f).sort((a,b)=>gcOf(a).localeCompare(gcOf(b)));if(!l.length)return'';const L=r3(l.reduce((s,b)=>s+b.level,0));
  return`<div class="vgh"><b>${n}</b><span>${l.length} tank${n==='TRỐNG'?'':' · '+num(L)+' L'}</span></div><div class="vgrid${cls?' '+cls:''}">${l.map(vessel).join('')}</div>`}).join('');
function vessel(b){const e=b.level<=0.5,bia=b.me?.bia||b.bia||'',c=vColor(bia),[t,tc]=vTag(b),p=Math.min(100,Math.max(e?0:6,b.pct*100));
  return`<a class="vs${e?' empty':''}" href="#bon" data-vt="${esc(b.ten)}" title="${esc(`Tank ${b.ten}${bia?' · '+bia:''} · ${num(r3(b.level))}/${num(n0(b.dungtich))} L · ${b.st[0]}`)}">
    <span class="vt ${tc}">${esc(t)}</span><span class="vb">${e?'<i>Trống</i>':`<b style="height:${p.toFixed(0)}%;background:${c}"></b><i>${Math.round(b.pct*100)}%</i>`}</span>
    <span class="vn">${esc(b.ten)}</span><span class="vbia">${esc(e?'Sẵn sàng nạp':bia||'Chưa ghi tên bia')}</span><small><b>${esc(bOwn(b))}</b>${e?'':' · '+num(r3(b.level))+' L'}</small></a>`}
function bonCard(){if(!C.bon.length)return'';const bs=C.bon.filter(b=>b.level>0.5),al=(C.todo||[]).filter(t=>t.cap===1&&(t.muc==='Bồn'||t.muc==='Tank'));
  return`<div class="card vcard" style="margin-top:28px"><div class="ch"><h3>Tank · ${num(r3(bs.reduce((s,b)=>s+b.level,0)))} L bia trong ${bs.length}/${C.bon.length} tank</h3><a class="vpill" href="#bon">${C.bon.length-bs.length} tank trống</a></div>
    ${vgroups('')}${al.map(t=>`<a class="valert" href="#bon">${esc(t.viec)}</a>`).join('')}</div>`}

// bảng keg lẻ tạo tay / từ phiếu chiết (tab San bia)
function kegleTable(){const w=S.write&&S.db;
  const rows=[...S.kegle].sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||'')||(b.ts||0)-(a.ts||0));if(!rows.length)return'';
  return`<div class="bar" style="margin-top:20px"><h2 style="font-size:17px!important">Keg lẻ tạo tay / từ phiếu chiết</h2></div>`+table([{h:'Mã keg lẻ',f:r=>r.ma},{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Bia',html:r=>`<span class="nw" title="${esc(r.sku+' · '+(IT.get(r.sku)?.ten||''))}"><b>${esc(beerName(r.sku))}</b> <small class="t-mute">${esc(packName(r.sku))}</small></span>`},{h:'Lô',f:r=>r.lo||''},{h:'Lít',n:1,f:r=>r.lit},{h:'Còn (L)',n:1,f:r=>(C.kl||[]).find(k=>k.ma===r.ma)?.con??''},{h:'Nguồn',f:r=>r.nguon||''},
    ...(w?[{h:'',html:r=>`<div class="act"><button class="del" data-delkl="${esc(r.id)}">Xóa</button></div>`}]:[])],rows)}

// tab Tồn theo lô: khung cảnh báo + bảng bia đã báo hư
function huBanner(){const bl=C.lots.filter(l=>l.bad>0);
  const top=bl.length?`<div class="msg" style="border-left-color:var(--bad)"><b class="t-bad">${bl.length} lô có bia hư chờ xử lý</b> (${bl.map(l=>`${esc(l.sku)} ${esc(l.lo)}: ${num(l.bad)}`).join(' · ')}). Phần hư không được xuất; lập phiếu hủy để trừ khỏi kho.</div>`:'';
  return top}
function huTable(){const w=S.write&&S.db,bl=C.lots.filter(l=>l.bad>0),marks=[...(S.luhu||[])].sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||''));
  return`<div class="bar" style="margin-top:28px"><h2>Bia đã báo hư</h2></div><p class="note">Bia hư đến từ 2 nguồn: lý do nhập có chữ "hư/chua/oxi hóa/đậm màu…", hoặc bấm "Báo hư" trên từng lô. Lập phiếu hủy cho lô đó sẽ trừ phần hư trước.</p>`+
   table([{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>IT.get(r.sku)?.ten||''},{h:'Lô',f:r=>r.lo},{h:'Còn lại lô',n:1,f:r=>r.t},{h:'Đang hư',n:1,html:r=>`<b class="t-bad">${num(r.bad)}</b>`},{h:'Lý do',f:r=>r.badNote}],bl)+
   (marks.length?`<p class="note" style="margin-top:12px">Các lần bấm "Báo hư":</p>`+table([{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Mã SKU',f:r=>r.sku},{h:'Lô',f:r=>r.lo},{h:'Số lượng',n:1,f:r=>r.sl},{h:'Lý do',f:r=>r.lydo},...(w?[{h:'',html:r=>`<div class="act"><button class="del b-del" data-del="luhu" data-id="${esc(r.id)}">Xóa</button></div>`}]:[])],marks):'')}

const V={
'tong-quan'(){
  const live=C.lots.filter(l=>l.t>0&&l.st[0]!=='Còn hạn').sort((a,b)=>a.d-b.d);
  const top=bia=>{const id=bia?'tqb':'tqn',g=F[id]||'',gs=nhoms(bia);
    const rs=[...C.sk.values()].filter(a=>a.t>0&&IT.has(a.sku)&&isBia(a.sku)===bia&&(!g||IT.get(a.sku).nhom===g)).sort((a,b)=>b.t-a.t).slice(0,10),m=Math.max(1,...rs.map(r=>r.t));
    return`<div class="card"><div class="ch"><h3>Top 10 ${bia?'bia':'NVL'} tồn nhiều nhất</h3><select id="${id}" aria-label="Chọn nhóm">${opts(gs,g,'Tất cả nhóm')}</select></div>
    ${rs.map((a,i)=>{const it=IT.get(a.sku);return`<div class="top10 ${bia?'':'nvl'}"><span class="rk">${i+1}</span><span class="nm"><b title="${esc(it.ten)}">${esc(it.ten)}</b><small>${esc(a.sku)} · ${esc(it.nhom)}</small></span><span class="v">${num(a.t)} <small>${esc(it.dvt||'')}</small></span><i style="width:${(a.t/m*100).toFixed(1)}%"></i></div>`}).join('')||'<p class="note">Nhóm này chưa có hàng.</p>'}
    ${!g?'<p class="note" style="margin:8px 0 0">Đang so chung mọi đơn vị (thùng, keg, kg…). Chọn 1 nhóm để so cùng đơn vị.</p>':''}</div>`};
  const recent=[...S.nhap.map(r=>({...r,k:'Nhập',ai:r.tu})),...S.xuat.map(r=>({...r,k:'Xuất',ai:r.kh})),...S.huy.map(r=>({...r,k:'Hủy',ai:r.lydo})),...S.san.flatMap(p=>[...(p.vao||[]).map(v=>({...v,ngay:p.ngay,ts:p.ts,k:'Xuất san',ai:p.so})),...(p.ra||[]).map(o=>({...o,lo:p.lonhap,ngay:p.ngay,ts:p.ts,k:'Nhập san',ai:p.so}))])].sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||'')||(b.ts||0)-(a.ts||0)).slice(0,12);
  return`${mHome()}<div class="tqfull">${todoPanel()}
  
  
  
  ${bonCard()}<div class="bar" style="margin-top:28px"><h2>Phát sinh gần đây</h2></div>
  ${table([{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Loại',f:r=>r.k},{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>IT.get(r.sku)?.ten||r.ten||''},{h:'Lô',f:r=>r.lo||''},{h:'SL',n:1,f:r=>r.sl},{h:'Nguồn / Khách / Lý do',f:r=>r.ai||''}],recent)}</div>`;
},
'ton-bia'(){
  const rows=[...IT.values()].filter(i=>BIA.has(i.nhom)).map(i=>{const a=C.sk.get(i.sku)||{n:0,x:0,h:0,sr:0,sv:0,t:0};const ls=C.lots.filter(l=>l.sku===i.sku&&l.t>0).sort((a,b)=>(a.hsd||'9').localeCompare(b.hsd||'9'));
    const st=!(a.n||a.sr)?['Chưa phát sinh','t-mute']:a.t<=0?['Hết hàng','t-mute']:ls.some(l=>l.st[0]==='Đã hết hạn')?['Có lô hết hạn','t-bad']:ls.some(l=>l.st[0]==='Sắp hết hạn')?['Có lô sắp hết hạn','t-soon']:['Bình thường','t-ok'];
    return{...i,...a,nlo:ls.length,hsd:ls[0]?.hsd,st,c:chu(i.sku)}})
   .filter(r=>(!F.nhom||r.nhom===F.nhom)&&(!F.chu||r.c===F.chu)&&(F.zero||r.n>0||r.sr>0)&&match(r,r.sku,r.ten));
  const all=[...rows];rows.splice(0,rows.length,...rows.filter(r=>!F.lcat||lotCat(r.sku)===F.lcat));
  const foot={n:0,sr:0,x:0,sv:0,h:0,t:0};rows.forEach(r=>{for(const k in foot)foot[k]+=r[k]});
  return`<div class="bar"><h2>Tồn kho bia</h2>${search()}<select id="nhom">${opts(nhoms(true),F.nhom,'Tất cả nhóm')}</select><select id="chu">${opts(CHU,F.chu,'Tất cả chủ hàng')}</select><label class="note" style="margin:0"><input type="checkbox" id="zero" ${F.zero?'checked':''} style="min-height:auto"> Hiện mã chưa phát sinh</label>
  <span style="display:inline-flex;gap:6px;align-items:center"><label class="note" style="margin:0">Ngày báo cáo <input type="date" id="pdfday" value="${esc(repDay())}" style="min-height:40px"></label><button class="pri" id="tbpdf">Xuất PDF tồn bia</button><button class="pri" id="tbxls">Xuất Excel tồn bia</button></span></div>
  ${lotPick(all.length?[...all].map(r=>r.sku):[])}<p class="note">Tồn = Nhập + Nhập sau san − Xuất − Xuất đi san − Hủy. Tổng cộng các đơn vị khác nhau (thùng, keg) chỉ để đối chiếu.</p>
  ${table([{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>r.ten},{h:'ĐVT',f:r=>r.dvt},{h:'Nhóm',cls:'gi',f:r=>r.nhom},{h:'Chủ hàng',f:r=>r.c},{h:'Tổng nhập',n:1,k:'n',cls:'cl-g',f:r=>r.n},{h:'Nhập san',n:1,k:'sr',cls:'cl-g',f:r=>r.sr},{h:'Tổng xuất',n:1,k:'x',cls:'cl-o',f:r=>r.x},{h:'Xuất san',n:1,k:'sv',cls:'cl-o',f:r=>r.sv},{h:'Hủy',n:1,k:'h',cls:'cl-o',f:r=>r.h},{h:'Tồn hiện tại',n:1,k:'t',cls:'cl-b',html:r=>`<b>${num(r.t)}</b>`},{h:'Số lô còn',n:1,cls:'cl-y',f:r=>r.nlo},{h:'HSD gần nhất',d:1,cls:'cl-y',f:r=>dmy(r.hsd)},{h:'Tình trạng',html:r=>tag(r.st)},{h:'Lý do nhập',f:r=>r.ld?[...r.ld].join('; '):''}],rows,{foot,xl:1,stk:1,row:r=>'rg-'+(BIAK[r.nhom]||'x')})}`;
},
'ton-lo'(){
  const P=period(F.month+'-01',addMonths(F.month+'-01',1),true);const rows=C.lots.map(l=>{const p=P.get(l.sku+'|'+l.lo)||{dau:0,n:0,x:0};return{...l,dau:p.dau,pn:p.n,px:p.x,cuoi:p.dau+p.n-p.x}}).filter(l=>(F.zero||l.t>0||l.dau||l.pn||l.px)&&(!F.st||l.st[0]===F.st)&&(!F.chu||chu(l.sku)===F.chu)&&(!F.lcat||lotCat(l.sku)===F.lcat)&&match(l,l.sku,l.lo,IT.get(l.sku)?.ten)).sort((a,b)=>a.sku.localeCompare(b.sku)||(a.hsd||'').localeCompare(b.hsd||''));
  const sm={};for(const l of C.lots)if(l.t>0){sm[l.st[0]]=sm[l.st[0]]||[0,0];sm[l.st[0]][0]++;sm[l.st[0]][1]+=l.t}
  const foot={n:0,sr:0,x:0,sv:0,h:0,t:0,nn:0,xx:0,dau:0,pn:0,px:0,cuoi:0};rows.forEach(r=>{for(const k in foot)if(k in r)foot[k]+=r[k];foot.nn+=r.n+r.sr;foot.xx+=r.x+r.sv});
  return`<div class="bar"><h2>Nhập – Xuất – Tồn bia theo lô</h2>${search()}<input type="month" id="month" value="${esc(F.month)}" title="Tháng báo cáo"><select id="st">${opts(['Còn hạn','Sắp hết hạn','Đã hết hạn','Đã xuất hết'],F.st,'Tất cả trạng thái')}</select><select id="chu">${opts(CHU,F.chu,'Tất cả chủ hàng')}</select><label class="note" style="margin:0"><input type="checkbox" id="zero" ${F.zero?'checked':''} style="min-height:auto"> Hiện lô đã xuất hết</label></div>
  ${huBanner()}<p class="note">Các cột <b>có màu</b> (Tồn đầu kỳ → Nhập → Xuất → Tồn cuối kỳ) tính theo tháng đã chọn. Các cột xám và Trạng thái tính đến hôm nay. Mỗi loại hàng một màu.</p>${lotPick(C.lots.filter(l=>F.zero||l.t>0).map(l=>l.sku))}<p class="note">${Object.entries(sm).map(([k,v])=>`${esc(k)}: ${v[0]} lô / ${num(v[1])}`).join(' · ')}</p>
  ${table([{h:'Mã SKU',cls:'gi',f:r=>r.sku},{h:'Tên hàng',cls:'gi',f:r=>IT.get(r.sku)?.ten||''},{h:'Lô',cls:'gi',f:r=>r.lo},{h:'Nhập từ',f:r=>[...r.tu].join(', ')},{h:'NSX',d:1,f:r=>dmy(r.nsx)},{h:'HSD',d:1,f:r=>dmy(r.hsd)},{h:'Còn (ngày)',n:1,f:r=>r.d},{h:'Tồn đầu kỳ',n:1,k:'dau',cls:'cl-b',f:r=>r.dau},{h:'Nhập trong kỳ',n:1,k:'pn',cls:'cl-g',f:r=>r.pn},{h:'Xuất trong kỳ',n:1,k:'px',cls:'cl-o',f:r=>r.px},{h:'Tồn cuối kỳ',n:1,k:'cuoi',cls:'cl-p',html:r=>`<b>${num(r.cuoi)}</b>`},{h:'Tổng nhập',n:1,k:'nn',cls:'cl-x',f:r=>r.n+r.sr},{h:'Tổng xuất',n:1,k:'xx',cls:'cl-x',f:r=>r.x+r.sv},{h:'Hủy',n:1,k:'h',cls:'cl-x',f:r=>r.h},{h:'Tồn hiện tại',n:1,k:'t',cls:'cl-x',html:r=>`<b>${num(r.t)}</b>`},{h:'Trạng thái',html:r=>tag(r.st)+(r.bad>0?' '+tag([`${num(r.bad)} hư`,'t-bad']):'')},{h:'Lý do nhập',f:r=>[...(r.ld||[])].join('; ')},...(S.write&&S.db?[{h:'',html:r=>r.t>0?`<div class="act"><button class="del b-void" data-new="baohu" data-sku="${esc(r.sku)}" data-lo="${esc(r.lo)}">Báo hư</button></div>`:''}]:[])],rows,{foot,xl:1,stk:1,row:r=>'rg-'+lotCat(r.sku)})}`+huTable();
},
'ton-nvl'(){const NP=period(F.month+'-01',addMonths(F.month+'-01',1),false);
  const rows=[...IT.values()].filter(i=>!BIA.has(i.nhom)).map(i=>{const p=NP.get(i.sku)||{dau:0,n:0,x:0};return{...i,...(C.sk.get(i.sku)||{n:0,x:0,h:0,sr:0,sv:0,t:0}),dau:p.dau,pn:p.n,px:p.x,cuoi:p.dau+p.n-p.x,c:chu(i.sku)}})
   .filter(r=>(!F.nhom||r.nhom===F.nhom)&&(!F.chu||r.c===F.chu)&&(F.zero||r.n>0)&&match(r,r.sku,r.ten));
  return`<div class="bar"><h2>Tồn kho nguyên vật liệu</h2>${search()}<input type="month" id="month" value="${esc(F.month)}" title="Tháng báo cáo"><select id="nhom">${opts(nhoms(false),F.nhom,'Tất cả nhóm')}</select><select id="chu">${opts(CHU,F.chu,'Tất cả chủ hàng')}</select><label class="note" style="margin:0"><input type="checkbox" id="zero" ${F.zero?'checked':''} style="min-height:auto"> Hiện mã chưa phát sinh</label>
  <span style="display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap"><label class="note" style="margin:0">Ngày báo cáo <input type="date" id="pdfday" value="${esc(repDay())}" style="min-height:40px"></label><button class="pri" id="nvpdf">Xuất PDF tồn NVL</button><button class="pri" id="nvxls">Xuất Excel tồn NVL</button></span></div>
  <p class="note">Các cột <b>có màu</b> (Tồn đầu kỳ → Nhập → Xuất → Tồn cuối kỳ) tính theo tháng đã chọn. Các cột xám tính đến hôm nay. Mỗi nhóm một màu.</p>${legend(NVLG,1)}${table([{h:'Mã SKU',cls:'gi',f:r=>r.sku},{h:'Tên hàng',cls:'gi',f:r=>r.ten},{h:'ĐVT',cls:'gi',f:r=>r.dvt},{h:'Nhóm',cls:'gi',f:r=>r.nhom},{h:'Chủ hàng',f:r=>r.c},{h:'Tồn đầu kỳ',n:1,cls:'cl-b',f:r=>r.dau},{h:'Nhập trong kỳ',n:1,cls:'cl-g',f:r=>r.pn},{h:'Xuất trong kỳ',n:1,cls:'cl-o',f:r=>r.px},{h:'Tồn cuối kỳ',n:1,cls:'cl-p',html:r=>`<b>${num(r.cuoi)}</b>`},{h:'Tổng nhập',n:1,cls:'cl-x',f:r=>r.n},{h:'Tổng xuất',n:1,cls:'cl-x',f:r=>r.x},{h:'Hủy',n:1,cls:'cl-x',f:r=>r.h},{h:'Tồn hiện tại',n:1,cls:'cl-x',html:r=>`<b>${num(r.t)}</b>`},{h:'Tình trạng',html:r=>tag(!r.n?['Chưa phát sinh','t-mute']:r.t<=0?['Hết hàng','t-bad']:['Còn hàng','t-ok'])},{h:'Lý do nhập',f:r=>r.ld?[...r.ld].join('; '):''}],rows,{xl:1,stk:1,row:r=>'rg-'+nvlCat(r.nhom)})}`;
},
'nxt'(){
  const m0=F.month+'-01',m1=addMonths(m0,1);
  const acc=new Map();const g=s=>{if(!acc.has(s))acc.set(s,{dau:0,n:0,x:0});return acc.get(s)};
  for(const r of S.nhap){if(!r.ngay)continue;if(r.ngay<m0)g(r.sku).dau+=+r.sl;else if(r.ngay<m1)g(r.sku).n+=+r.sl}
  for(const r of [...S.xuat,...S.huy.filter(h=>!h.makl)]){if(!r.ngay)continue;if(r.ngay<m0)g(r.sku).dau-=+r.sl;else if(r.ngay<m1)g(r.sku).x+=+r.sl}
  for(const p of S.san){if(!p.ngay)continue;for(const [arr,s] of [[p.ra||[],1],[p.vao||[],-1]])for(const o of arr){const q=n0(o.sl);if(p.ngay<m0)g(o.sku).dau+=s*q;else if(p.ngay<m1){if(s>0)g(o.sku).n+=q;else g(o.sku).x+=q}}}
  const rows=[...IT.values()].filter(i=>(F.kind==='all'||BIA.has(i.nhom)===(F.kind==='bia'))&&(!F.chu||chu(i.sku)===F.chu)&&(!F.nhom||i.nhom===F.nhom))
   .map(i=>{const a=acc.get(i.sku)||{dau:0,n:0,x:0};return{...i,...a,cuoi:a.dau+a.n-a.x,c:chu(i.sku)}}).filter(r=>(F.zero||r.dau||r.n||r.x)&&match(r,r.sku,r.ten));
  const foot={dau:0,n:0,x:0,cuoi:0};rows.forEach(r=>{for(const k in foot)foot[k]+=r[k]});
  return`<div class="bar"><h2>Nhập – Xuất – Tồn theo tháng</h2><input type="month" id="month" value="${esc(F.month)}">
  <select id="kind">${[['bia','Bia'],['nvl','Nguyên vật liệu'],['all','Tất cả']].map(([v,t])=>`<option value="${v}" ${F.kind===v?'selected':''}>${t}</option>`).join('')}</select>
  <select id="chu">${opts(CHU,F.chu,'Tất cả chủ hàng (EW + gia công)')}</select>${search()}</div>
  <p class="note">Chọn chủ hàng TOUCAN / WARNING ZONE / MÙA / RV để có báo cáo tổng hợp gia công. Nhập/Xuất trong kỳ đã gồm phiếu san bia; Xuất gồm cả hàng hủy. Màu tồn cuối kỳ: <b class="t-bad">dưới 10</b> · <b class="t-soon">10 – dưới 40</b> · <b class="t-ok">từ 40 trở lên</b>.</p>
  ${table([{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>r.ten},{h:'ĐVT',f:r=>r.dvt},{h:'Nhóm',f:r=>r.nhom},{h:'Chủ hàng',f:r=>r.c},{h:'Tồn đầu kỳ',n:1,k:'dau',cls:'cl-b',f:r=>r.dau},{h:'Nhập trong kỳ',n:1,k:'n',cls:'cl-g',f:r=>r.n},{h:'Xuất trong kỳ',n:1,k:'x',cls:'cl-o',f:r=>r.x},{h:'Tồn cuối kỳ',n:1,k:'cuoi',cls:'cl-p',html:r=>`<b class="${r.cuoi<10?'t-bad':r.cuoi<40?'t-soon':'t-ok'}">${num(r.cuoi)}</b>`}],rows,{foot,xl:1,stk:1})}`;
},
'nhap'(){return ledger('nhap','Phiếu nhập kho',[{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>IT.get(r.sku)?.ten||r.ten},{h:'Lô',f:r=>r.lo||''},{h:'NSX',d:1,f:r=>dmy(r.nsx)},{h:'HSD',d:1,f:r=>dmy(r.hsd)},{h:'Số lượng',n:1,f:r=>r.sl},{h:'Nhập từ',f:r=>r.tu||''},{h:'Lý do nhập',f:r=>r.lydo||''},{h:'ĐVT',f:r=>r.dvt||IT.get(r.sku)?.dvt||''},{h:'Loại',html:r=>nhomTag(IT.get(r.sku)?.nhom||r.loai)}],r=>[r.sku,r.lo,r.tu,r.ten,r.so,r.lydo])},
'xuat'(){return ledger('xuat','Phiếu xuất kho',[{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>IT.get(r.sku)?.ten||r.ten},{h:'Lô',f:r=>r.lo||''},{h:'HSD',d:1,f:r=>dmy(r.hsd)},{h:'Số lượng',n:1,f:r=>r.sl},{h:'ĐVT',f:r=>r.dvt||IT.get(r.sku)?.dvt||''},{h:'Loại',html:r=>nhomTag(IT.get(r.sku)?.nhom||r.loai)},{h:'Lý do',f:r=>r.lydo||''},...(S.xuat.some(r=>r.po)?[{h:'PO',f:r=>r.po||''}]:[]),{h:'Khách hàng',f:r=>r.kh||''}],r=>[r.sku,r.lo,r.kh,r.po,r.ten,r.lydo,r.so])},
'huy'(){return ledger('huy','Phiếu hủy hàng',[{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Mã SKU',f:r=>r.sku},{h:'Tên hàng',f:r=>IT.get(r.sku)?.ten||r.ten},{h:'Lô',f:r=>r.lo||''},{h:'Keg lẻ',f:r=>r.makl||''},{h:'Số lượng',n:1,f:r=>r.sl},{h:'ĐVT',f:r=>r.makl?'Lít':(IT.get(r.sku)?.dvt||'')},{h:'Lý do',f:r=>r.lydo||''},{h:'Người duyệt',f:r=>r.duyet||''}],r=>[r.sku,r.lo,r.lydo,r.ten,r.makl])},
'san'(){const table=(c,r,o)=>tableXL(c,r,{...o,cls:'stack wr'});
  // phiếu san dạng dễ nhìn: [keg30 ×1] + [keg lẻ 10 L] → [keg20 ×3]
  const pk=o=>`<span class="sp">${esc(packName(o.sku)||o.sku)} <b>×${num(o.sl)}</b></span>`,bn=r=>{const s=(r.vao||[])[0]?.sku||(r.ra||[])[0]?.sku||r.kl?.sku;return s?beerName(s):''};
  const cols=[{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Bia',html:r=>`<b>${esc(bn(r))}</b>${r.ghichu?`<br><small class="t-mute">${esc(r.ghichu)}</small>`:''}`},
    {h:'San từ',html:r=>`<span class="sflow">${(r.vao||[]).map(pk).join('')}${r.kl?.ma?`<span class="sp kl">keg lẻ <b>${num(r.kl.lit)} L</b></span>`:''}</span>`},
    {h:'→ Thành',html:r=>`<span class="sflow">${(r.ra||[]).map(pk).join('')}</span>`},{h:'Lô nhập',f:r=>r.lonhap||''},
    {h:'Lít vào → TP',n:1,html:r=>`${num(r.litvao)} → <b>${num(r.littp)}</b>`},{h:'Dư lẻ',n:1,html:r=>n0(r.litle)?`<b>${num(r.litle)} L</b>${r.makl?`<br><small class="t-mute">${esc(r.makl)}</small>`:''}`:'<span class="t-mute">—</span>'},
    {h:'Hao hụt',n:1,html:r=>{const v=r.litvao?r.hao/r.litvao:0;return n0(r.hao)?`<span class="${v>.05?'t-bad':''}">${num(r.hao)} L · ${(v*100).toFixed(1)}%</span>`:'<span class="t-mute">0</span>'}}];
  if(S.write&&S.db)cols.push({h:'',html:r=>`<button class="del" data-del="san" data-id="${esc(r.id)}">Xóa</button>`});
  const rows=S.san.filter(r=>(F.monthAll||(r.ngay||'').startsWith(F.month))&&match(r,r.so,r.lonhap,r.makl,...(r.vao||[]).map(o=>o.sku),...(r.ra||[]).map(o=>o.sku))).sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||'')||(b.ts||0)-(a.ts||0));
  const kls=C.kl.filter(k=>F.zero||k.con!==0).sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||''));
  const tl=rows.reduce((s,r)=>s+n0(r.litvao),0),th=rows.reduce((s,r)=>s+n0(r.hao),0);
  return`<div class="bar"><h2>Phiếu san bia</h2>${search()}<input type="month" id="month" value="${esc(F.month)}" ${F.monthAll?'disabled':''}><label class="note" style="margin:0"><input type="checkbox" id="mall" ${F.monthAll?'checked':''} style="min-height:auto"> Tất cả các tháng</label><button class="pri" data-new="san">+ Phiếu san</button></div>
  <p class="note">${num(rows.length)} phiếu · ${num(tl)} lít đầu vào · hao hụt ${num(+th.toFixed(2))} L${tl?` (${(th/tl*100).toFixed(1)}%)`:''}. Cảnh báo khi hao hụt > 5%.</p>${table(cols,rows)}
  <div class="bar" style="margin-top:28px"><h2>Keg lẻ trong kho</h2>${S.write&&S.db?'<button class="pri" data-new="kegle">+ Tạo keg lẻ</button>':''}<label class="note" style="margin:0"><input type="checkbox" id="zero" ${F.zero?'checked':''} style="min-height:auto"> Hiện keg lẻ đã dùng hết</label></div>
  <p class="note">Keg lẻ sinh ra khi phiếu san còn lít lẻ. Dùng lại ở phiếu san sau, hoặc hủy theo lít ở phiếu hủy.</p>
  ${table([{h:'Mã keg lẻ',f:r=>r.ma},{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Bia',html:r=>`<span class="nw" title="${esc(r.sku+' · '+(IT.get(r.sku)?.ten||''))}"><b>${esc(beerName(r.sku))}</b> <small class="t-mute">${esc(packName(r.sku))}</small></span>`},{h:'Lô',f:r=>r.lo||''},{h:'HSD',d:1,f:r=>dmy(r.hsd)},{h:'Lít đầu',n:1,f:r=>r.goc},{h:'Dùng / hủy',n:1,html:r=>`${num(r.dung)} / ${num(r.huy)}`},{h:'Còn lại',n:1,html:r=>`<b>${num(r.con)} L</b>`},{h:'Trạng thái',html:r=>tag(r.st)},{h:'Lưu',n:1,html:r=>r.ngay?num(-days(r.ngay))+' ngày':''}],kls)}`+kegleTable();
},
'ma-hang'(){
  const ids=new Set(BASE.map(i=>i.sku)),own=new Map(S.mahang.map(m=>[m.sku,m]));
  const rows=[...IT.values()].filter(i=>(!F.nhom||i.nhom===F.nhom)&&(!F.chu||chu(i.sku)===F.chu)&&match(i,i.sku,i.ten));
  return`<div class="bar"><h2>Danh mục mã hàng</h2>${search()}<select id="nhom">${opts([...new Set([...IT.values()].map(i=>i.nhom).filter(Boolean))].sort(),F.nhom,'Tất cả nhóm')}</select><select id="chu">${opts(CHU,F.chu,'Tất cả chủ hàng')}</select><button data-new="mahang">+ Mã hàng mới</button></div>
  <p class="note">${num(IT.size)} mã. Hạn dùng (tháng) được dùng để tự tính HSD khi nhập kho.</p>
  ${table([{h:'Mã SKU',f:r=>r.sku},{h:'Tên sản phẩm',f:r=>r.ten},{h:'Nhóm',html:r=>nhomTag(r.nhom)},{h:'Quy cách',f:r=>r.quycach||''},{h:'ĐVT',f:r=>r.dvt},{h:'HSD',html:r=>r.shelf?`${num(r.shelf)} tháng`:'<span class="t-mute">—</span>'},{h:'Chủ hàng',html:r=>{const c=chu(r.sku);return c==='EW'?'EW':`<span class="tag t-mute">${esc(c)}</span>`}},
    ...(S.write&&S.db?[{h:'',html:r=>{const m=own.get(r.sku),used=C.sk.has(r.sku);return`<div class="act"><button data-new="suamh" data-id="${esc(r.sku)}">Sửa</button>${m?(ids.has(r.sku)?`<button class="del" data-del="mahang" data-id="${esc(m.id)}" title="Quay về thông tin gốc từ Excel">Bỏ sửa</button>`:used?'':`<button class="del" data-del="mahang" data-id="${esc(m.id)}">Xóa</button>`):''}</div>`}}]:[])],rows)}`;
}};
function ledger(col,title,cols,keys){const table=tableXL;
  const rows=S[col].filter(r=>(!F.month||F.monthAll||(r.ngay||'').startsWith(F.month))&&match(r,...keys(r))).sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||'')||(b.ts||0)-(a.ts||0));
  const tot=rows.length;
  if(S.write&&S.db)cols=[...cols,{h:'',html:r=>rowAct(col,r)}];
  return`<div class="bar"><h2>${esc(title)}</h2>${search()}<input type="month" id="month" value="${esc(F.month)}" ${F.monthAll?'disabled':''}><label class="note" style="margin:0"><input type="checkbox" id="mall" ${F.monthAll?'checked':''} style="min-height:auto"> Tất cả các tháng</label><button class="pri" data-new="${col}">+ Thêm</button></div>
  <p class="note">${num(tot)} dòng · tổng số lượng ${num(rows.reduce((s,r)=>s+(+r.sl||0),0))}${S.write&&S.db&&(col==='nhap'||col==='xuat')?' · Nút: <b class="k1">Sửa</b> / <b class="t-bad">Xóa</b> từng dòng':''}</p>${table(cols,rows,{stk:col==='huy'?0:3})}`;
}

let view='tong-quan';
function render(){
  if(!C)return;document.body.dataset.v=view;header();navBadges();
  const tabs=[...document.querySelectorAll('#tabs button')];tabs.forEach(b=>b.setAttribute('aria-selected',b.dataset.v===view));
  const ae=document.activeElement,aid=ae?.id,pos=ae?.selectionStart;
  $('#view').innerHTML=V[view]();applySort();
  if(aid&&$('#view #'+aid)){const el=$('#'+aid);el.focus();try{if(pos!=null)el.setSelectionRange(pos,pos)}catch(e){}}
}
function go(){const h=location.hash.slice(1);view=V[h]?h:'tong-quan';F.nhom='';F.st='';render();const t=$('#tabs'),a=t.querySelector('[aria-selected=true]');if(a&&t.scrollWidth>t.clientWidth)t.scrollLeft=a.offsetLeft-t.offsetLeft-t.clientWidth/2+a.offsetWidth/2}
addEventListener('hashchange',go);
// bấm hình tank → mở trang Tank và cuộn tới đúng tank đó
document.addEventListener('click',e=>{const a=e.target.closest('[data-vt]');if(!a)return;e.preventDefault();const go2=()=>document.getElementById('tk-'+a.dataset.vt)?.scrollIntoView({behavior:'smooth',block:'start'});if(location.hash!=='#bon'){location.hash='bon';setTimeout(go2,80)}else go2()});
// bảng trên điện thoại hiện dạng thẻ: mỗi ô cần nhãn cột (data-l)
new MutationObserver(()=>{for(const c of $('#view').querySelectorAll('.stack tbody td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').tHead?.rows[0].cells[i]?.textContent||''}}).observe($('#view'),{childList:true});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.v});
$('#view').addEventListener('input',e=>{const t=e.target;
  if(t.id==='q')F.q=t.value;else if(t.id==='zero')F.zero=t.checked;else if(t.id==='mall')F.monthAll=t.checked;else if(t.id==='month'){if(!t.value)return;F.month=t.value}else if(['nhom','chu','st','kind','tqb','tqn'].includes(t.id)){F[t.id]=t.value;if(t.id==='kind')F.nhom=''}else return;render()});
$('#thr').addEventListener('change',e=>{thr=Math.max(1,+e.target.value||100);try{localStorage.setItem('ewb-thr',thr)}catch(x){}compute();render()});

