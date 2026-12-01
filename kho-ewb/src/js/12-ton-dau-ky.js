// ================= NHẬP TỒN ĐẦU KỲ + LÀM LẠI TỪ ĐẦU =================
const TD=new Map();try{for(const[k,v]of JSON.parse(localStorage.getItem('ewb-tdk')||'[]'))TD.set(k,v)}catch(e){}
const tdSave=()=>{try{localStorage.setItem('ewb-tdk',JSON.stringify([...TD]))}catch(e){}};
F.tdk='bia';F.tdnhom='';F.tdngay=todayISO().slice(0,8)+'01';
const tdItems=()=>[...IT.values()].filter(i=>i.nhom).sort((a,b)=>(BIA.has(b.nhom)-BIA.has(a.nhom))||String(a.nhom).localeCompare(String(b.nhom),'vi')||a.sku.localeCompare(b.sku));
const tdHsd=(sku,nsx)=>{const s=IT.get(sku)?.shelf;return nsx&&s?addMonths(nsx,s):''};
const tdLo=(sku,d)=>d.lo||(isBia(sku)?(d.nsx?'L'+yymmdd(d.nsx):'TDK'+yymmdd(F.tdngay)):'');
function tdStat(){const ch=[...TD].filter(([k,v])=>v.chon&&IT.has(k)),b=ch.filter(([k])=>isBia(k)).length,q=ch.filter(([,v])=>n0(v.sl)>0).length;return{n:ch.length,b,nv:ch.length-b,q}}
const tdSumTxt=()=>{const s=tdStat();return`Đã chọn <b>${s.n}</b> mã (<b>${s.b}</b> bia · <b>${s.nv}</b> NVL) · <b>${s.q}</b> mã đã có số lượng`};
V['ton-dau']=()=>{const w=S.write&&S.db,cnt=c=>S[c].length;
  const all=tdItems(),idx=new Map(all.map((i,n)=>[i.sku,n]));
  const rows=all.filter(i=>{const d=TD.get(i.sku);if(F.tdk==='chon')return d?.chon;if(F.tdk==='bia'&&!BIA.has(i.nhom))return false;if(F.tdk==='nvl'&&BIA.has(i.nhom))return false;return(!F.tdnhom||i.nhom===F.tdnhom)&&match(i,i.sku,i.ten)});
  const gs=[...new Set(all.filter(i=>F.tdk==='all'||F.tdk==='chon'||BIA.has(i.nhom)===(F.tdk==='bia')).map(i=>i.nhom))];
  const tr=rows.map(i=>{const d=TD.get(i.sku)||{},n=idx.get(i.sku),bia=BIA.has(i.nhom);return`<tr data-sku="${esc(i.sku)}" class="${d.chon?'on':''}">
    <td><input type="checkbox" id="td${n}c" data-f="chon" ${d.chon?'checked':''} aria-label="Chọn ${esc(i.sku)}"></td><td>${esc(i.sku)}</td><td>${esc(i.ten)}<br><span class="tag ${NHK[i.nhom]||'k9'}" style="font-size:11px;padding:0 6px">${esc(i.nhom)}</span></td><td>${esc(i.dvt||'')}</td>
    <td><input id="td${n}lo" data-f="lo" value="${esc(d.lo||'')}" placeholder="${bia?'Tự tạo':'—'}"></td><td><input type="date" id="td${n}nsx" data-f="nsx" value="${esc(d.nsx||'')}"></td>
    <td class="d" data-h>${dmy(tdHsd(i.sku,d.nsx))}</td><td><input type="number" step="any" min="0" id="td${n}sl" data-f="sl" value="${esc(d.sl??'')}" placeholder="0"></td></tr>`}).join('');
  return`<div class="bar"><h2>Nhập tồn đầu kỳ</h2></div>
  <p class="note">Dùng khi bắt đầu lại sổ kho: chỉ cần <b>chọn mã bia và NVL đang có trong kho</b>. Lô, NSX, số lượng điền được ngay hoặc để trống rồi sửa sau ở tab Nhập kho (nút <b class="k1">Sửa</b>). Bia để trống lô sẽ tự đặt lô theo NSX (L+yymmdd), không có NSX thì đặt lô <b>TDK${yymmdd(F.tdngay)}</b>.</p>
  <div class="grid2" style="margin-bottom:18px">
   <div class="card"><h3>Cách 1 · Điền bằng file Excel</h3><p class="note">Tải file mẫu (có sẵn toàn bộ mã bia và NVL), điền cột Lô / NSX / Số lượng cho mã đang có, rồi tải file lên. Dòng nào bỏ trống cả 3 cột thì bỏ qua. Dùng được cả file Excel khác có cột <b>Mã SKU</b> và <b>Số lượng</b>.</p>
    <div class="acts"><button id="tdtpl">Tải file mẫu</button><label class="btn pri" style="display:inline-flex;align-items:center">Tải file lên<input type="file" id="tdfile" accept=".xlsx,.csv,.txt" hidden></label></div></div>
   <div class="card"><h3>Cách 2 · Dán từ Excel hoặc chọn ngay trên bảng</h3><p class="note">Copy các cột <b>SKU | Lô | NSX | Số lượng</b> (hoặc chỉ <b>SKU</b>, hoặc <b>SKU | Số lượng</b>) rồi dán vào ô dưới. Hoặc tick chọn mã ở bảng bên dưới.</p>
    <textarea id="tdpaste" spellcheck="false" placeholder="EWKEG007&#9;L260926&#9;26/09/2026&#9;5" style="width:100%;min-height:70px;padding:8px;font:14px ui-monospace,monospace"></textarea><button id="tdpbtn" style="margin-top:6px">Đưa vào bảng</button></div></div>
  <div class="bar" style="position:sticky;top:0;z-index:3;background:var(--bg);padding:8px 0;margin:0">
   <select id="tdk">${[['bia','Bia'],['nvl','Nguyên vật liệu'],['all','Tất cả'],['chon','Đã chọn']].map(([v,t])=>`<option value="${v}" ${F.tdk===v?'selected':''}>${t}</option>`).join('')}</select>
   <select id="tdnhom">${opts(gs,F.tdnhom,'Tất cả nhóm')}</select>${search()}
   <button id="tdall">Chọn tất cả đang hiện</button><button id="tdnone">Bỏ chọn tất cả</button>
   <label class="note" style="margin:0">Ngày tồn đầu <input type="date" id="tdngay" value="${esc(F.tdngay)}" style="min-height:40px"></label>
   ${w?`<button class="pri" id="tdsave">Lưu tồn đầu kỳ</button>`:''}</div>
  <p class="note" id="tdsum">${tdSumTxt()}</p>
  ${rows.length?`<div class="scroll"><table class="tdk"><thead><tr><th></th><th>Mã SKU</th><th>Tên hàng</th><th>ĐVT</th><th>Lô</th><th>NSX</th><th>HSD (tự tính)</th><th class="n">Số lượng</th></tr></thead><tbody>${tr}</tbody></table></div>`:'<div class="empty">Không có mã nào. Chọn “Tất cả” hoặc đổi bộ lọc.</div>'}
  <div class="card reset" style="margin-top:32px"><h3 class="t-bad">Làm lại từ đầu · xóa dữ liệu phát sinh cũ</h3>
   <p class="note">Nên bấm <b>Tải Excel</b> (đầu trang) để sao lưu trước. Danh mục mã hàng, bồn chứa, công thức, NVL thay thế được giữ nguyên.</p>
   <div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-bottom:10px">${[['nhap','Phiếu nhập'],['xuat','Phiếu xuất'],['huy','Phiếu hủy'],['san','Phiếu san bia'],['bonlog','Lịch sử bồn (nạp / hao hụt)']].map(([c,t])=>`<label class="note" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" class="rsc" value="${c}" checked style="min-height:auto"> ${t} (${num(cnt(c))})</label>`).join('')}</div>
   ${w?`<div class="acts"><input id="rsok" placeholder='Gõ chữ XOA để xác nhận' autocomplete="off" style="width:min(260px,100%)"><button class="del b-del" id="rsbtn" style="min-height:44px;font-size:15px;border:1px solid var(--bad)">Xóa dữ liệu đã chọn</button></div>`:''}</div>`};
// lưu nháp khi gõ trong bảng (không vẽ lại cả bảng)
$('#view').addEventListener('input',e=>{const t=e.target,f=t.dataset.f,tr=t.closest('table.tdk tr[data-sku]');if(!f||!tr)return;const sku=tr.dataset.sku,d={...(TD.get(sku)||{})};
  if(f==='chon')d.chon=t.checked;else{d[f]=t.value;if(t.value){d.chon=true;tr.querySelector('[data-f=chon]').checked=true}}
  TD.set(sku,d);tr.classList.toggle('on',!!d.chon);tr.querySelector('[data-h]').textContent=dmy(tdHsd(sku,d.nsx));$('#tdsum').innerHTML=tdSumTxt();tdSave()});
$('#view').addEventListener('input',e=>{const t=e.target;if(t.id==='tdk'){F.tdk=t.value;F.tdnhom='';render()}else if(t.id==='tdnhom'){F.tdnhom=t.value;render()}else if(t.id==='tdngay'&&t.value){F.tdngay=t.value}});
// đọc bảng (mảng các dòng) từ file / dán -> bản nháp
const cellTx=v=>{if(v==null)return'';if(v instanceof Date)return v.toISOString().slice(0,10);if(typeof v==='object'){if(v.result!==undefined)return cellTx(v.result);if(v.richText)return v.richText.map(x=>x.text).join('');if(v.text)return String(v.text)}return String(v).trim()};
function tdMerge(rows){rows=rows.map(r=>r.map(cellTx)).filter(r=>r.some(Boolean));let hi=rows.findIndex((r,i)=>i<15&&r.some(c=>/^(mã|sku|mã sku|mã hàng)$/i.test(c)));
  let col={sku:0,lo:-1,nsx:-1,sl:-1};
  if(hi>=0){const h=rows[hi].map(c=>c.toLowerCase());const f=re=>h.findIndex(c=>re.test(c));col={sku:f(/^(mã sku|sku|mã|mã hàng)$/),lo:f(/^(lô|số lô)/),nsx:f(/nsx|ngày sx|ngày sản xuất/),sl:f(/số lượng|^sl$|^tồn/)};rows=rows.slice(hi+1)}
  else{const n=Math.max(...rows.map(r=>r.length));col=n>=4?{sku:0,lo:1,nsx:2,sl:3}:n===3?{sku:0,lo:1,nsx:-1,sl:2}:n===2?{sku:0,lo:-1,nsx:-1,sl:1}:col}
  let ok=0,skip=0;const bad=[];
  for(const r of rows){const sku=r[col.sku];if(!sku)continue;if(!IT.has(sku)){bad.push(sku);continue}
    const lo=col.lo>=0?r[col.lo]:'',nsx=col.nsx>=0?toISO(r[col.nsx]):'',slr=col.sl>=0?r[col.sl]:'',sl=slr?toNum(slr):NaN;
    if(hi>=0&&!lo&&!nsx&&!slr){skip++;continue}
    const d={...(TD.get(sku)||{}),chon:true};if(lo)d.lo=lo;if(nsx)d.nsx=nsx;if(!isNaN(sl))d.sl=sl;TD.set(sku,d);ok++}
  tdSave();F.tdk='chon';F.tdnhom='';render();
  $('#msg').innerHTML=`Đã đưa <b>${ok}</b> mã vào bảng tồn đầu kỳ${skip?` (bỏ qua ${skip} dòng trống)`:''}. Kiểm tra lại rồi bấm <b>Lưu tồn đầu kỳ</b>.${bad.length?` <span class="t-bad">${bad.length} mã không có trong danh mục: ${esc(bad.slice(0,15).join(', '))}${bad.length>15?'…':''}</span>`:''}`}
document.addEventListener('change',async e=>{if(e.target.id!=='tdfile')return;const fl=e.target.files[0];e.target.value='';if(!fl)return;
  try{let rows;if(/\.xlsx$/i.test(fl.name)){await loadXLSX();const wb=new ExcelJS.Workbook();await wb.xlsx.load(await fl.arrayBuffer());
      const ws=wb.worksheets.find(w=>w.name.toUpperCase().includes('TỒN ĐẦU'))||wb.worksheets[0];rows=[];ws.eachRow({includeEmpty:false},r=>{const a=[];r.eachCell({includeEmpty:true},(c,i)=>{a[i-1]=c.value});rows.push(a)})}
    else{const tx=await fl.text();rows=tx.split(/\r?\n/).map(l=>l.split(l.includes('\t')?'\t':l.includes(';')?';':','))}
    tdMerge(rows)}catch(x){msg('Không đọc được file: '+(x?.message||x))}});
document.addEventListener('click',async e=>{const id=e.target.id;
  if(id==='tdpbtn'){const t=$('#tdpaste');tdMerge(t.value.split(/\r?\n/).map(l=>l.split('\t')));return}
  if(id==='tdall'||id==='tdnone'){if(id==='tdnone'){for(const[k,v]of TD)TD.set(k,{...v,chon:false})}else document.querySelectorAll('table.tdk tr[data-sku]').forEach(tr=>{const k=tr.dataset.sku;TD.set(k,{...(TD.get(k)||{}),chon:true})});tdSave();render();return}
  if(id==='tdtpl'){const b=e.target;b.disabled=true;try{await loadXLSX();const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('TỒN ĐẦU KỲ',{views:[{state:'frozen',ySplit:1}]});
      ws.columns=[{header:'Mã SKU',key:'sku',width:16},{header:'Tên hàng',key:'ten',width:48},{header:'Nhóm',key:'nhom',width:15},{header:'ĐVT',key:'dvt',width:8},{header:'Lô',key:'lo',width:14},{header:'NSX',key:'nsx',width:13,style:{numFmt:'dd/mm/yyyy'}},{header:'Số lượng',key:'sl',width:12,style:{numFmt:'#,##0.###'}}];
      for(const i of tdItems()){const d=TD.get(i.sku)||{};const r=ws.addRow({sku:i.sku,ten:i.ten,nhom:i.nhom,dvt:i.dvt,lo:d.lo||null,nsx:d.nsx?new Date(d.nsx+'T00:00:00Z'):null,sl:d.sl!==undefined&&d.sl!==''?+d.sl:null});
        r.eachCell({includeEmpty:true},(c,n)=>{c.border={bottom:{style:'thin',color:{argb:'FFE3DDD6'}}};if(n>=5)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:BIA.has(i.nhom)?'FFFFF8E6':'FFEEF6E8'}}})}
      ws.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFF6EFE4'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF2B1A12'}};c.alignment={horizontal:'center'}});ws.getRow(1).height=22;
      ws.autoFilter='A1:G1';
      const g=wb.addWorksheet('HƯỚNG DẪN');g.getColumn(1).width=100;['CÁCH ĐIỀN FILE TỒN ĐẦU KỲ','1. Chỉ điền các cột tô màu: Lô, NSX, Số lượng cho mã đang có trong kho. Mã không có hàng thì để trống, không cần xóa dòng.','2. NSX gõ dạng ngày (vd 26/09/2026). HSD trang web tự tính theo hạn dùng của mã.','3. Bia không có lô: để trống, trang web tự đặt lô theo NSX (L+yymmdd).','4. Không đổi tên cột, không sửa cột Mã SKU.','5. Lưu file rồi vào trang, tab Nhập tồn đầu → Tải file lên → kiểm tra → Lưu tồn đầu kỳ.'].forEach((t,n)=>{const c=g.getCell(n+1,1);c.value=t;if(!n)c.font={bold:true,size:14}});
      const buf=await wb.xlsx.writeBuffer();await S.dl.save({filename:'Mau_TonDauKy_EWB.xlsx',data:new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})})}
    catch(x){if(x?.code!=='declined')msg('Không tạo được file mẫu: '+(x?.message||x))}b.disabled=false;return}
  if(id==='tdsave'){const b=e.target,ch=tdItems().filter(i=>TD.get(i.sku)?.chon);if(!ch.length){msg('Chưa chọn mã nào.');return}
    const old=S.nhap.filter(r=>r.tu==='Tồn đầu kỳ').length;
    if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent=`Lưu ${ch.length} mã?${old?` (đã có ${old} dòng tồn đầu)`:''} Bấm lần nữa`;setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Lưu tồn đầu kỳ'}},6000);return}
    b.disabled=true;const ngay=F.tdngay||todayISO(),so='TDK'+yymmdd(ngay),ts=Date.now();let n=0;
    try{for(const i of ch){const d=TD.get(i.sku);b.textContent=`Đang lưu ${n+1}/${ch.length}…`;const nsx=d.nsx||null;
        await S.db.collection('nhap').add({ngay,so,tu:'Tồn đầu kỳ',ghichu:'Tồn đầu kỳ',sku:i.sku,lo:tdLo(i.sku,d)||null,nsx,hsd:tdHsd(i.sku,nsx)||null,sl:n0(d.sl),...baseOf(i.sku),ts:ts+n});n++}
      TD.clear();tdSave();$('#msg').innerHTML=`Đã lưu <b>${n}</b> dòng tồn đầu kỳ (phiếu <b>${so}</b>). Sửa lô / NSX / số lượng từng dòng ở tab <a href="#nhap">Nhập kho</a>.`;F.month=ngay.slice(0,7)}
    catch(x){msg(`Lưu được ${n}/${ch.length} dòng thì lỗi: ${x?.message||x}. Bản nháp vẫn còn, kiểm tra rồi lưu tiếp.`)}
    if(b.isConnected){b.disabled=false;b.dataset.armed='';b.textContent='Lưu tồn đầu kỳ'}return}
  if(id==='rsbtn'){const b=e.target;if(($('#rsok').value||'').trim().toUpperCase()!=='XOA'){msg('Gõ chữ XOA vào ô xác nhận rồi bấm lại.');return}
    const cols=[...document.querySelectorAll('.rsc:checked')].map(x=>x.value),ds=cols.flatMap(c=>S[c].map(r=>[c,r.id]));if(!ds.length){msg('Không có dữ liệu để xóa.');return}
    b.disabled=true;let n=0;try{for(let k=0;k<ds.length;k+=10){await Promise.all(ds.slice(k,k+10).map(([c,id])=>S.db.collection(c).doc(id).delete()));n=Math.min(ds.length,k+10);b.textContent=`Đang xóa ${n}/${ds.length}…`}
      msg(`Đã xóa ${n} dòng. Giờ có thể nhập tồn đầu kỳ.`)}catch(x){msg(`Xóa được ${n}/${ds.length} dòng thì lỗi: ${x?.message||x}. Bấm lại để xóa tiếp.`)}
    if(b.isConnected){b.disabled=false;b.textContent='Xóa dữ liệu đã chọn'}}});

