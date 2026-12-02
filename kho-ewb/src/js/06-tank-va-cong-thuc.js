// ================= mở rộng: sửa/hủy, bồn chứa, chiết, nấu, công thức =================
const addDays=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+Number(n||0));return d.toISOString().slice(0,10)};
const sid=s=>String(s).replace(/[^A-Za-z0-9_.~:@+-]/g,'_')||'_';
const baseOf=sku=>{const it=IT.get(sku)||{};return{ten:it.ten||'',loai:it.nhom||'',dvt:it.dvt||''}};
const SUBMIT={},ONOPEN={},ONINPUT={};
PRE.nau='NB';PRE.chiet='CB';
LN.ct=()=>`<div class="ln ct">${SKUIN()}<input type="number" name="sl" step="any" min="0" placeholder="Định mức" aria-label="Định mức">${RM}</div>`;
LN.tt=()=>`<div class="ln tt">${SKUIN()}<input type="number" name="sl" step="any" min="0" placeholder="% (mặc định 100)" aria-label="Tỷ lệ %">${RM}</div>`;
HEAD.ct=['Mã NVL','Định mức / mẻ chuẩn',''];HEAD.tt=['Mã NVL thay thế','Tỷ lệ (%)',''];
CAT.forEach((c,i)=>{LN['c'+i]=()=>`<div class="ln c${i} ct">${SKUIN('dl-c'+i)}<input type="number" name="sl" step="any" min="0" placeholder="Định mức" aria-label="Định mức">${RM}</div>`;HEAD['c'+i]=['Mã NVL','Định mức','']});
const catOfN=n=>n.cat&&CAT.includes(n.cat)?n.cat:catOf(n.sku);
const subsOf=sku=>(S.thaythe.find(t=>t.sku===sku)?.ds)||[];
const tonOf=sku=>C.sk.get(sku)?.t||0;

// ---------- bồn: tính mực bia, mẻ hiện tại, mốc ----------
function computeBon(){
  const out=S.bon.map(b=>({...b,ev:[]})).sort((a,b)=>String(a.ten).localeCompare(String(b.ten),'vi',{numeric:true}));
  const by=new Map(out.map(b=>[b.ten,b]));
  for(const l of S.bonlog){const b=by.get(l.bon);if(!b)continue;
    b.ev.push({id:l.id,ngay:l.ngay,ts:l.ts||0,loai:l.loai,lit:l.loai==='nap'?n0(l.lit):-n0(l.lit),so:l.so,src:l,
      ghi:l.loai==='nap'?`${l.bia||''}${l.congthuc?' · CT '+l.congthuc:''}`:(l.ghichu||'')})}
  for(const r of S.nhap)if(r.bon&&by.has(r.bon))by.get(r.bon).ev.push({id:r.id,ngay:r.ngay,ts:r.ts||0,loai:'chiet',lit:-r3(litre(r.sku)*n0(r.sl)),so:r.so,ghi:`${r.sku} · lô ${r.lo||''} × ${num(r.sl)}`});
  for(const b of out){b.ev.sort((x,y)=>(x.ngay||'').localeCompare(y.ngay||'')||x.ts-y.ts);let lv=0,me=null;
    for(const e of b.ev){const prev=lv;lv=r3(lv+e.lit);e.lv=lv;
      if(e.loai==='nap'){if(!me||prev<=0.5)me={so:e.so,chu:e.src.chuhang||'',bia:e.src.bia,ngay:e.ngay,ngaysan:e.src.ngaysan,congthuc:e.src.congthuc,nap:e.lit,chiet:0,hao:0};else me.nap=r3(me.nap+e.lit)}
      else if(me){if(e.loai==='chiet'||e.loai==='kegle')me.chiet=r3(me.chiet-e.lit);else me.hao=r3(me.hao-e.lit)}
      if(lv<=0.5&&e.loai!=='nap')me=null}
    b.level=Math.max(0,lv);b.raw=lv;b.me=me;const cap=n0(b.dungtich);b.pct=cap?b.level/cap:0;
    const dl=me?.ngaysan?days(me.ngaysan):null;
    b.st=b.level<=0.5?['Trống','t-mute']:dl!==null&&dl>0?[`Đang lên men · còn ${dl} ngày`,'t-soon']:me?.chiet>0?['Đang chiết','t-ok']:['Sẵn sàng chiết','t-ok'];
    b.tuoi=me?.ngay?-days(me.ngay):null}
  return out;
}
function gauge(b){const W=130,H=270,top=12,bot=256,cap=n0(b.dungtich)||6000,mx=Math.max(cap,b.level,b.me?.nap||0),y=v=>bot-(v/mx)*(bot-top);
  let s=`<svg viewBox="0 0 ${W} ${H}" class="gauge" role="img" aria-label="Bồn ${esc(b.ten)} còn ${num(b.level)} lít trên ${num(cap)} lít">`;
  s+=`<rect x="46" y="${top}" width="46" height="${bot-top}" rx="9" fill="var(--paper)" stroke="var(--mute)" stroke-width="1.5"/>`;
  if(b.level>0){const yl=y(b.level);s+=`<rect x="48" y="${yl}" width="42" height="${bot-yl-2}" rx="7" fill="#d99a07"/><rect x="48" y="${yl}" width="42" height="6" rx="3" fill="#fff3d6"/>`}
  for(let v=500;v<=cap;v+=500){const yy=y(v),major=v%1500===0||v===cap;s+=`<line x1="${major?36:40}" x2="46" y1="${yy}" y2="${yy}" stroke="var(--mute)" stroke-width="${major?1.5:1}"/>`;
    if(major)s+=`<text x="34" y="${yy+4}" text-anchor="end" font-size="11" fill="var(--mute)">${num(v)}</text>`}
  if(b.me?.nap){const yy=y(b.me.nap);s+=`<line x1="46" x2="100" y1="${yy}" y2="${yy}" stroke="var(--ink)" stroke-dasharray="4 3"/><text x="102" y="${yy+4}" font-size="11" fill="var(--ink)">nạp</text>`}
  if(b.level>0){const yy=y(b.level);s+=`<text x="102" y="${Math.min(bot-2,Math.max(top+10,yy+(b.me?.nap&&Math.abs(y(b.me.nap)-yy)<14?16:4)))}" font-size="11" font-weight="700" fill="var(--ink)">còn</text>`}
  return s+'</svg>'}
const evName={nap:'Nạp (nấu)',chiet:'Chiết',hao:'Hao hụt / xả',dc:'Điều chỉnh'};
V['bon']=()=>{
  const bs=C.bon,tot=bs.reduce((s,b)=>s+b.level,0),dang=bs.filter(b=>b.level>0.5).length;
  const w=S.write&&S.db;
  let h=`<div class="bar"><h2>Tank chứa bia</h2>${w?`<button class="pri" data-new="nau">+ Phiếu nấu (nạp bồn)</button><button class="pri" data-new="chiet">+ Phiếu chiết</button><button data-new="hao">Hao hụt / điều chỉnh</button><button data-new="kegle">+ Tạo keg lẻ</button><button data-new="bon">+ Thêm bồn</button>`:''}</div>`;
  if(!bs.length)return h+`<div class="empty">Chưa có bồn nào. Bấm “+ Thêm bồn”, gõ tên ví dụ <b>F1-F8</b> và dung tích để tạo nhanh nhiều bồn.</div>`+archTable();
  h+=`<p class="note">${num(bs.length)} bồn · ${dang} bồn đang chứa (EW ${bs.filter(b=>bOwn(b)==='EW').length} · GIA CÔNG ${bs.filter(b=>bOwn(b).startsWith('GIA')).length}) · TRỐNG ${bs.length-dang} · tổng <b>${num(r3(tot))} L</b> bia trong bồn. Vạch chia mỗi 500 L, số ghi ở các mốc 1.500 – 3.000 – 4.500 – 6.000 L; đường gạch “nạp” là mực lúc nạp mẻ.</p><div class="tanks">`;
  for(const b of bs){const me=b.me,evs=[...b.ev].reverse();
    h+=`<div class="tank" id="tk-${esc(b.ten)}"><div>${gauge(b)}</div><div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 8px;align-items:baseline"><h3>${esc(b.ten)}</h3><span>${ownTag(b)} ${tag(b.st)}</span></div>
      <div class="big">${num(r3(b.level))} <small style="font-size:16px">/ ${num(b.dungtich)} L</small></div>
      <div class="meter"><i style="width:${Math.min(100,b.pct*100).toFixed(1)}%"></i></div>${tankMile(b)}
      <dl>${me?`<dt>Bia</dt><dd>${esc(me.bia||'—')}</dd><dt>Mẻ</dt><dd>${esc(me.so||'')}</dd><dt>Ngày nạp</dt><dd>${dmy(me.ngay)} (${b.tuoi} ngày)</dd>
        <dt>Sẵn sàng chiết</dt><dd>${me.ngaysan?dmy(me.ngaysan):'—'}</dd><dt>Đã nạp</dt><dd>${num(me.nap)} L</dd><dt>Đã chiết</dt><dd>${num(me.chiet)} L</dd><dt>Hao hụt</dt><dd>${num(me.hao)} L${me.nap?` (${(me.hao/me.nap*100).toFixed(1)}%)`:''}</dd>`
        :`<dt>Trạng thái</dt><dd>Sẵn sàng nạp mẻ mới</dd>`}${b.ghichu?`<dt>Ghi chú</dt><dd>${esc(b.ghichu)}</dd>`:''}</dl></div>
      ${w?`<div class="acts">${b.level>0.5?`<button class="pri" data-new="chiet" data-bon="${esc(b.ten)}">Chiết</button>`:`<button class="pri" data-new="nau" data-bon="${esc(b.ten)}">Nạp mẻ</button>`}<button data-new="hao" data-bon="${esc(b.ten)}">Hao / điều chỉnh</button><button data-new="bon" data-id="${esc(b.id)}">Sửa / đổi tên</button>${!b.ev.length?`<button class="del" data-del="bon" data-id="${esc(b.id)}">Xóa</button>`:''}</div>`:''}
      <details><summary>Lịch sử bồn (${b.ev.length})</summary>${b.ev.length?`<div class="scroll" style="margin-top:6px"><table><thead><tr><th>Ngày</th><th>Việc</th><th class="n">Lít</th><th class="n">Còn</th><th>Chi tiết</th>${w?'<th></th>':''}</tr></thead><tbody>${evs.map(e=>`<tr><td class="d">${dmy(e.ngay)}</td><td>${evName[e.loai]||esc(e.loai)}</td><td class="n">${e.lit>0?'+':''}${num(e.lit)}</td><td class="n">${num(e.lv)}</td><td>${esc(e.ghi)}</td>${w?`<td><div class="act nw">${e.loai==='chiet'&&e.so?`<button class="b-pdf" data-pdf="${esc(e.so)}">PDF</button>`:''}${e.so?`<button class="del b-void" data-delso="${esc(e.so)}">Hủy phiếu</button>`:e.loai!=='chiet'?`<button class="del b-del" data-del="bonlog" data-id="${esc(e.id)}">Xóa</button>`:''}</div></td>`:''}</tr>`).join('')}</tbody></table></div>`:'<p class="note">Chưa có phát sinh.</p>'}</details></div>`}
  return h+'</div>'+archTable();
};
// ---------- công thức + dự toán ----------
function duToan(ct,lit,me){const k=(lit/(n0(ct.batch)||1))*me;
  return(ct.nvl||[]).map(n=>{const need=r3(n0(n.sl)*k),ton=tonOf(n.sku),thieu=r3(need-ton);
    return{...n,it:IT.get(n.sku),need,ton,con:r3(ton-need),thieu,subs:subsOf(n.sku).map(s=>({...s,it:IT.get(s.sku),ton:tonOf(s.sku),can:thieu>0?r3(thieu*n0(s.tyle||1)):0}))}})}
V['cong-thuc']=()=>{
  const w=S.write&&S.db,cts=[...S.congthuc].sort((a,b)=>String(a.ten).localeCompare(String(b.ten),'vi'));
  let h=`<div class="bar"><h2>Công thức nấu bia</h2>${w?`<button class="pri" data-new="ct">+ Công thức mới</button><button data-new="tt">+ Khai báo NVL thay thế</button>`:''}</div>`;
  if(!cts.length)h+=`<div class="empty">Chưa có công thức. Bấm “+ Công thức mới”, nhập định mức NVL cho 1 mẻ chuẩn (vd 4.500 L), có thể dán cả bảng SKU | Số lượng từ Excel.</div>`;
  else{
    h+=table([{h:'Công thức',f:r=>r.ten},{h:'Bia',f:r=>r.bia||''},{h:'Mẻ chuẩn (L)',n:1,f:r=>r.batch},{h:'Ngày lên men',n:1,f:r=>r.ngaylm},{h:'Thành phần',html:r=>CAT.map((c,i)=>{const k=(r.nvl||[]).filter(n=>catOfN(n)===c).length;return k?`<span class="tag ${CATK[i]}" style="margin:1px">${c} ${k}</span>`:''}).join(' ')},{h:'Ghi chú',f:r=>r.ghichu||''},
      ...(w?[{h:'',html:r=>`<div class="act"><button data-new="ct" data-id="${esc(r.id)}">Sửa</button><button data-new="ct" data-copy="${esc(r.id)}">Nhân bản</button><button class="del" data-del="congthuc" data-id="${esc(r.id)}">Xóa</button></div>`}]:[])],cts);
    // kế hoạch nấu: nhiều loại bia, mỗi loại có lít/mẻ và số mẻ riêng
    const plan=ctPlan(cts),agg=new Map();
    for(const p of plan){const ct=cts.find(c=>c.id===p.ct);for(const r of duToan(ct,p.lit,p.me)){
      if(!agg.has(r.sku))agg.set(r.sku,{sku:r.sku,cat:r.cat,it:r.it,need:0,ds:[]});const a=agg.get(r.sku);a.need=r3(a.need+r.need);a.ds.push([ct.bia||ct.ten,r.need])}}
    const rows=[...agg.values()].map(a=>{const ton=tonOf(a.sku),thieu=r3(a.need-ton);return{...a,ton,con:r3(ton-a.need),thieu,
      subs:subsOf(a.sku).map(s=>({...s,it:IT.get(s.sku),ton:tonOf(s.sku),can:thieu>0?r3(thieu*n0(s.tyle||1)):0}))}}),thieu=rows.filter(r=>r.thieu>0);
    const totLit=plan.reduce((s,p)=>s+p.lit*p.me,0),litOpts=[...new Set([...cts.map(c=>n0(c.batch)),1500,3000,4500,6000,...C.bon.map(b=>n0(b.dungtich))].filter(Boolean))].sort((a,b)=>a-b);
    h+=`<div class="bar" style="margin-top:28px"><h2>Dự toán nguyên liệu</h2><button id="plAdd">+ Thêm loại bia</button></div>
      <datalist id="litopts">${litOpts.map(v=>`<option value="${v}">${num(v)} L</option>`).join('')}</datalist>
      <div class="scroll" style="max-height:none"><table class="plan"><thead><tr><th>#</th><th>Công thức / bia</th><th class="n">Lít / mẻ</th><th class="n">Số mẻ</th><th class="n">Tổng lít</th><th></th></tr></thead><tbody>
      ${plan.map((p,i)=>{const ct=cts.find(c=>c.id===p.ct);return`<tr><td>${i+1}</td>
        <td><select id="pl${i}ct" data-pi="${i}" data-pf="ct" aria-label="Công thức">${cts.map(c=>`<option value="${esc(c.id)}" ${c.id===p.ct?'selected':''}>${esc(c.ten)}${c.bia&&c.bia!==c.ten?' · '+esc(c.bia):''}</option>`).join('')}</select></td>
        <td class="n"><input id="pl${i}lit" data-pi="${i}" data-pf="lit" type="number" min="1" step="any" list="litopts" value="${esc(p.rawLit??p.lit)}" style="width:7.5em"></td>
        <td class="n"><input id="pl${i}me" data-pi="${i}" data-pf="me" type="number" min="1" step="1" value="${esc(p.rawMe??p.me)}" style="width:5em"></td>
        <td class="n"><b>${num(r3(p.lit*p.me))}</b></td>
        <td><div class="act nw">${w?`<button class="b-edit" data-new="nau" data-ct="${esc(ct.id)}" data-lit="${p.lit}">Lập phiếu nấu 1 mẻ</button>`:''}${plan.length>1?`<button class="del b-del" data-plrm="${i}">Bỏ</button>`:''}</div></td></tr>`}).join('')}
      </tbody><tfoot><tr><td></td><td>Tổng ${plan.length} loại bia</td><td></td><td class="n">${num(plan.reduce((s,p)=>s+p.me,0))}</td><td class="n">${num(r3(totLit))}</td><td></td></tr></tfoot></table></div>
      <p class="note" style="margin-top:8px">Mỗi dòng: định mức mẻ chuẩn × (lít/mẻ ÷ mẻ chuẩn) × số mẻ, rồi cộng dồn NVL của tất cả các loại bia. ${thieu.length?`<b class="t-bad">${thieu.length} NVL không đủ tồn</b>; xem cột gợi ý thay thế.`:'<b class="t-ok">Đủ toàn bộ NVL trong kho.</b>'}</p>`;
    const subHtml=r=>r.subs.length?r.subs.map(s=>`<div><b>${esc(s.sku)}</b> ${esc(s.it?.ten||'')} · ${pct(s.tyle)} · tồn ${num(s.ton)}${r.thieu>0?` · cần ${num(s.can)} ${s.ton>=s.can?'<span class="t-ok">đủ</span>':'<span class="t-bad">thiếu</span>'}`:''}</div>`).join(''):(r.thieu>0?'<span class="t-mute">Chưa khai báo thay thế</span>':'');
    const dcols=[{h:'Mã NVL',f:r=>r.sku},{h:'Tên',f:r=>r.it?.ten||'Mã chưa có'},{h:'ĐVT',f:r=>r.it?.dvt||''},
      ...(plan.length>1?[{h:'Dùng cho',html:r=>r.ds.map(([b,q])=>`<div>${esc(b)}: ${num(q)}</div>`).join('')}]:[]),
      {h:'Cần',n:1,html:r=>`<b>${num(r.need)}</b>`},{h:'Tồn',n:1,f:r=>r.ton},{h:'Còn sau nấu',n:1,f:r=>r.con},
      {h:'Trạng thái',html:r=>tag(r.thieu>0?[`Thiếu ${num(r.thieu)}`,'t-bad']:r.con<r.need*0.2?['Đủ – sắp hết','t-soon']:['Đủ','t-ok'])},{h:'Gợi ý thay thế',html:subHtml}];
    CAT.forEach((c,i)=>{const rs=rows.filter(r=>catOfN(r)===c);if(!rs.length)return;const tt=rs.reduce((s,r)=>s+r.need,0),u=[...new Set(rs.map(r=>r.it?.dvt).filter(Boolean))];
      h+=`<div class="cath ${CATK[i]}">${c} <small>${rs.length} NVL${u.length===1?` · tổng cần ${num(r3(tt))} ${esc(u[0])}`:''}${rs.some(r=>r.thieu>0)?' · <b class="t-bad">có NVL thiếu</b>':''}</small></div>`+table(dcols,rs)});
    if(thieu.length)h+=`<div class="card" style="margin-top:14px"><h3>Cần mua thêm (nếu không dùng thay thế)</h3>${thieu.map(r=>`<div class="hb" style="grid-template-columns:8em minmax(0,1fr) 7em"><span>${esc(r.sku)}</span><span>${esc(r.it?.ten||'')}</span><span class="n" style="text-align:right">${num(r.thieu)} ${esc(r.it?.dvt||'')}</span></div>`).join('')}</div>`;
  }
  const tts=[...S.thaythe].sort((a,b)=>String(a.sku).localeCompare(String(b.sku)));
  h+=`<div class="bar" style="margin-top:28px"><h2>NVL thay thế</h2></div><p class="note">Bạn khai báo NVL nào có thể thay cho NVL nào. Tỷ lệ % = lượng NVL thay thế so với NVL chính: 100% là thay 1:1, 110% là cần nhiều hơn 10%, 80% là cần ít hơn 20%.</p>`;
  h+=table([{h:'NVL chính',f:r=>r.sku},{h:'Tên',f:r=>IT.get(r.sku)?.ten||''},{h:'Tồn',n:1,f:r=>tonOf(r.sku)},{h:'Có thể thay bằng',html:r=>(r.ds||[]).map(s=>`<div>${esc(s.sku)} · ${esc(IT.get(s.sku)?.ten||'')} · <b>${pct(s.tyle)}</b> · tồn ${num(tonOf(s.sku))}</div>`).join('')},{h:'Ghi chú',f:r=>r.ghichu||''},
    ...(w?[{h:'',html:r=>`<div class="act"><button data-new="tt" data-id="${esc(r.id)}">Sửa</button><button class="del" data-del="thaythe" data-id="${esc(r.id)}">Xóa</button></div>`}]:[])],tts);
  return h;
};
// kế hoạch dự toán (nhiều loại bia) – nhớ trên máy
let ctT=0;F.plan=null;try{F.plan=JSON.parse(localStorage.getItem('ewb-plan')||'null')}catch(e){}
const planSave=()=>{try{localStorage.setItem('ewb-plan',JSON.stringify(F.plan.map(({ct,lit,me})=>({ct,lit,me}))))}catch(e){}};
function ctPlan(cts){if(!Array.isArray(F.plan)||!F.plan.length)F.plan=[{ct:cts[0].id}];
  for(const p of F.plan){const ct=cts.find(c=>c.id===p.ct)||cts[0];p.ct=ct.id;p.lit=+p.lit>0?+p.lit:n0(ct.batch);p.me=+p.me>0?Math.round(+p.me):1}
  return F.plan}
$('#view').addEventListener('input',e=>{const t=e.target;if(t.dataset.pi===undefined||!F.plan)return;clearTimeout(ctT);const p=F.plan[+t.dataset.pi];if(!p)return;
  if(t.dataset.pf==='ct'){p.ct=t.value;p.lit=0;delete p.rawLit;planSave();render();return}
  const k=t.dataset.pf;p['raw'+(k==='lit'?'Lit':'Me')]=t.value;if(+t.value>0){p[k]=+t.value;planSave();ctT=setTimeout(()=>{delete p.rawLit;delete p.rawMe;render()},700)}});
$('#view').addEventListener('change',e=>{const t=e.target;if(t.dataset.pi!==undefined&&t.dataset.pf!=='ct'){clearTimeout(ctT);const p=F.plan?.[+t.dataset.pi];if(p){delete p.rawLit;delete p.rawMe}render()}});
$('#view').addEventListener('click',e=>{if(e.target.id==='plAdd'){const cts=[...S.congthuc].sort((a,b)=>String(a.ten).localeCompare(String(b.ten),'vi')),used=new Set((F.plan||[]).map(p=>p.ct));
    const nx=cts.find(c=>!used.has(c.id))||cts[0];(F.plan=F.plan||[]).push({ct:nx.id});planSave();render();return}
  const rm=e.target.closest('[data-plrm]');if(rm){F.plan.splice(+rm.dataset.plrm,1);planSave();render()}});

