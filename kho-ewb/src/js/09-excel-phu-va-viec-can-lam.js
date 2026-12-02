// ---------- Excel: thêm sheet ----------
function exportExtra(add){
  add('BỒN CHỨA',C.bon.map(b=>({'Bồn':b.ten,'Dung tích (L)':n0(b.dungtich),'Đang có (L)':r3(b.level),'% đầy':+(b.pct*100).toFixed(1),'Trạng thái':b.st[0],'Bia':b.me?.bia||'','Mẻ':b.me?.so||'','Ngày nạp':b.me?.ngay||'','Sẵn sàng chiết':b.me?.ngaysan||'','Đã nạp (L)':b.me?.nap||'','Đã chiết (L)':b.me?.chiet||'','Hao hụt (L)':b.me?.hao||''})));
  add('LỊCH SỬ BỒN',C.bon.flatMap(b=>b.ev.map(e=>({'Bồn':b.ten,'Ngày':e.ngay,'Việc':evName[e.loai]||e.loai,'Số phiếu':e.so||'','Lít':e.lit,'Còn lại (L)':e.lv,'Chi tiết':e.ghi}))));
  add('CÔNG THỨC',S.congthuc.flatMap(c=>(c.nvl||[]).map(n=>({'Công thức':c.ten,'Bia':c.bia,'Mẻ chuẩn (L)':c.batch,'Nhóm':catOfN(n),'Mã NVL':n.sku,'Tên NVL':IT.get(n.sku)?.ten||'','ĐVT':IT.get(n.sku)?.dvt||'','Định mức':n.sl}))));
  add('NVL THAY THẾ',S.thaythe.flatMap(t=>(t.ds||[]).map(s=>({'NVL chính':t.sku,'Tên NVL chính':IT.get(t.sku)?.ten||'','Thay bằng':s.sku,'Tên thay thế':IT.get(s.sku)?.ten||'','Tỷ lệ (%)':r3(n0(s.tyle||1)*100)}))));
}

// ---------- việc cần làm: tính + hiển thị + lưu bản tóm tắt cho skill ----------
const CAP=[null,['Gấp','t-bad'],['Sắp tới','t-soon'],['Theo dõi','t-mute']];
function computeTodo(){const T=[],add=(cap,muc,viec,ct,tab,ext={})=>T.push({cap,muc,viec,ct,tab,...ext}),dv=s=>IT.get(s)?.dvt||'',tn=s=>IT.get(s)?.ten||s;
  for(const a of C.sk.values())if(a.t<-1e-9)add(1,'Số liệu',`Tồn âm: ${a.sku}`,`${tn(a.sku)} đang âm ${num(r3(a.t))} ${dv(a.sku)}. Kiểm tra lại phiếu xuất/nhập.`,isBia(a.sku)?'ton-bia':'ton-nvl',{sku:a.sku});
  for(const L of C.lots){if(L.t<=0)continue;const x={sku:L.sku,lo:L.lo,hsd:L.hsd||null,ton:L.t};
    if(!L.hsd)add(3,'Số liệu',`Lô thiếu HSD: ${L.sku} ${L.lo}`,`${tn(L.sku)} còn ${num(L.t)} ${dv(L.sku)}. Bổ sung HSD ở phiếu nhập.`,'nhap',x);
    else if(L.d<0)add(1,'Hạn dùng',`Lô đã hết hạn: ${L.sku} ${L.lo}`,`${tn(L.sku)} còn ${num(L.t)} ${dv(L.sku)}, HSD ${dmy(L.hsd)} (quá ${-L.d} ngày). Lập biên bản hủy hoặc xử lý.`,'ton-lo',x);
    else if(L.d<=30)add(1,'Hạn dùng',`Lô còn ${L.d} ngày: ${L.sku} ${L.lo}`,`${tn(L.sku)} còn ${num(L.t)} ${dv(L.sku)}, HSD ${dmy(L.hsd)}. Xuất ngay.`,'ton-lo',x);
    else if(L.d<=thr)add(2,'Hạn dùng',`Lô sắp hết hạn: ${L.sku} ${L.lo}`,`${tn(L.sku)} còn ${num(L.t)} ${dv(L.sku)}, HSD ${dmy(L.hsd)} (còn ${L.d} ngày). Ưu tiên xuất trước.`,'ton-lo',x)}
  const trong=[];
  for(const b of C.bon){const me=b.me,x={bon:b.ten,lit:r3(b.level)};
    if(b.raw<-0.5)add(1,'Bồn',`Bồn ${b.ten} âm ${num(r3(-b.raw))} L`,`Đã chiết nhiều hơn lượng nạp. Lập phiếu nấu (nạp bồn) còn thiếu hoặc điều chỉnh bồn.`,'bon',x);
    if(b.level<=0.5){if(b.raw>=-0.5)trong.push(b.ten);continue}
    if(!me)continue;const dl=me.ngaysan?days(me.ngaysan):null;Object.assign(x,{bia:me.bia,ngaysan:me.ngaysan||null,me:me.so});
    if(dl!==null&&dl<=0&&!me.chiet)add(1,'Bồn',`Bồn ${b.ten} sẵn sàng chiết`,`${me.bia||''} · ${num(r3(b.level))} L · sẵn sàng từ ${dmy(me.ngaysan)}${dl<0?` (${-dl} ngày trước)`:''}. Lập phiếu chiết.`,'bon',x);
    else if(dl!==null&&dl>0&&dl<=3)add(2,'Bồn',`Bồn ${b.ten} còn ${dl} ngày tới ngày chiết`,`${me.bia||''} · ${num(r3(b.level))} L · sẵn sàng ${dmy(me.ngaysan)}. Chuẩn bị keg/lon/chai, nhãn.`,'bon',x);
    if(dl!==null&&dl<-14&&me.chiet)add(2,'Bồn',`Bồn ${b.ten} chiết dở lâu`,`${me.bia||''} còn ${num(r3(b.level))} L, quá ngày sẵn sàng ${-dl} ngày. Chiết nốt hoặc xả.`,'bon',x);
    if(me.nap&&me.hao/me.nap>0.05)add(2,'Bồn',`Hao hụt cao bồn ${b.ten}`,`${num(me.hao)} L (${(me.hao/me.nap*100).toFixed(1)}%) trên ${num(me.nap)} L nạp, vượt 5%. Kiểm tra.`,'bon',x)}
  if(trong.length)add(3,'Bồn',`${trong.length} bồn trống`,`${trong.join(', ')} sẵn sàng nạp mẻ mới.`,'bon',{bons:trong});
  for(const ct of S.congthuc){const rs=duToan(ct,n0(ct.batch),1).filter(r=>r.thieu>0);if(!rs.length)continue;
    add(2,'Nguyên liệu',`Thiếu NVL cho 1 mẻ ${ct.ten}`,rs.map(r=>`${r.sku} ${r.it?.ten||''} thiếu ${num(r.thieu)} ${r.it?.dvt||''}${r.subs.some(s=>s.ton>=s.can)?' (có NVL thay thế đủ)':''}`).join('; ')+'. Đặt mua hoặc dùng thay thế.','cong-thuc',{ct:ct.ten,thieu:rs.map(r=>({sku:r.sku,sl:r.thieu}))})}
  for(const k of C.kl){if(k.con<=0)continue;const age=k.ngay?-days(k.ngay):0,d=days(k.hsd),x={ma:k.ma,lit:k.con};
    if(d!==null&&d<0)add(1,'Keg lẻ',`Keg lẻ hết hạn: ${k.ma}`,`${tn(k.sku)} còn ${num(k.con)} L. Hủy theo lít.`,'san',x);
    else if(age>7)add(2,'Keg lẻ',`Keg lẻ để ${age} ngày: ${k.ma}`,`${tn(k.sku)} còn ${num(k.con)} L. Dùng cho phiếu san tới hoặc hủy.`,'san',x)}
  // tank: sắp tới ngày mix hương / dryhop
  for(const b of C.bon||[])for(const[f,l]of MOC.slice(1)){const v=b[f];if(!v)continue;const d=days(v);if(d===null||d<0||d>2)continue;
    T.push({cap:d===0?1:2,muc:'Tank',viec:`${d===0?'Hôm nay':d===1?'Ngày mai':'Còn 2 ngày'} ${l.toLowerCase()} tank ${b.ten}`,ct:`${b.bia||b.me?.bia||''} · ${l} ngày ${dmy(v)}.`,tab:'bon',bon:b.ten,ngay_moc:v})}
  // bia hư chờ xử lý
  for(const L of C.lots)if(L.bad>0)T.push({cap:1,muc:'Bia hư',viec:`Bia hư chờ xử lý: ${L.sku} ${L.lo}`,ct:`${IT.get(L.sku)?.ten||''} · ${num(L.bad)} ${IT.get(L.sku)?.dvt||''} hư (${L.badNote}). Lập phiếu hủy hoặc xuất trả, không xuất bán.`,tab:'ton-lo',sku:L.sku,lo:L.lo,ton:L.bad});
  return T.sort((a,b)=>a.cap-b.cap||a.muc.localeCompare(b.muc,'vi'))}
// hiển thị gọn: 1 dòng / việc = tên hàng · lô — điều cần biết — việc phải làm (chi tiết đầy đủ khi rê chuột / chạm giữ)
// tên ngắn cho bia: "Bia lon 500ml x 12 Trifecta IPA" → "Trifecta IPA · lon 500"
function shortBia(sku){const t=String(IT.get(sku)?.ten||sku),m=t.match(/\b(lon|chai)\s*(\d+)\s*ml/i),pk=isKeg(sku)?packName(sku):m?m[1].toLowerCase()+' '+m[2]:'';
  const n=(t.includes(' - ')?t.slice(t.indexOf(' - ')+3):t.replace(/^bia\s+/i,'').replace(/^(lon|chai|keg)\s*\d*\s*(ml|l)?\s*(x\s*\d+)?\s*/i,'')).trim()||t;return pk?`${n} · ${pk}`:n}
function todoShort(t){const r=todoShort0(t),L=t.sku&&t.lo?C.lots.find(l=>l.sku===t.sku&&l.lo===t.lo):null;r.hsd=t.hsd||L?.hsd||null;return r}
function todoShort0(t){const it=IT.get(t.sku),dv=it?.dvt||'',nm=t.sku?(isBia(t.sku)?shortBia(t.sku):it?.ten||t.sku):'';
  if(t.muc==='Bia hư')return{n:nm,lo:t.lo,d:`${num(t.ton)} ${dv} hư`,a:'Hủy / xuất trả'};
  if(t.muc==='Hạn dùng'){const L=C.lots.find(l=>l.sku===t.sku&&l.lo===t.lo),d=L?.d??0,q=`${num(t.ton)} ${dv}`;
    return d<0?{n:nm,lo:t.lo,d:`quá hạn ${-d} ngày · ${q}`,a:'Hủy'}:{n:nm,lo:t.lo,d:`còn ${d} ngày · ${q}`,a:d<=30?'Xuất ngay':'Ưu tiên xuất'}}
  if(t.muc==='Số liệu')return/^Tồn âm/.test(t.viec)?{n:nm,d:`âm ${num(r3(C.sk.get(t.sku)?.t||0))} ${dv}`,a:'Kiểm tra phiếu'}:{n:nm,lo:t.lo,d:'thiếu HSD',a:'Bổ sung HSD'};
  if(t.bons)return{n:t.viec,d:t.bons.join(', '),a:'Nạp mẻ mới'};
  if(t.thieu)return{n:t.viec,d:`thiếu ${t.thieu.length} loại NVL`,a:'Đặt mua'};
  return{n:t.viec,d:'',a:''}}
function todoPanel(){const T=C.todo||[];if(!T.length)return`<div class="card todo" style="margin-bottom:28px"><h3>Việc cần làm hôm nay</h3><p class="note" style="margin:0">Không có việc gì cần xử lý. Kho ổn.</p></div>`;
  const cnt=k=>T.filter(t=>t.cap===k).length,row=t=>{const x=todoShort(t);return`<li class="c${t.cap}" title="${esc(t.viec+' — '+t.ct)}"><a href="#${t.tab}"><span class="tn"><b>${esc(x.n)}</b>${x.hsd?`<small>HSD ${dmy(x.hsd)}</small>`:''}</span><span class="td">${esc(x.d)}</span>${x.a?`<em>${esc(x.a)}</em>`:''}</a></li>`};
  return`<div class="card todo" style="margin-bottom:28px"><h3>Việc cần làm hôm nay ${[1,2,3].map(k=>cnt(k)?`<span class="tc c${k}">${cnt(k)} ${CAP[k][0].toLowerCase()}</span>`:'').join('')}</h3><ul>${T.slice(0,12).map(row).join('')}</ul>${T.length>12?`<details><summary>Xem thêm ${T.length-12} việc</summary><ul>${T.slice(12).map(row).join('')}</ul></details>`:''}</div>`}
let todoLast=null,todoTimer=0;
function queueTodo(){if(!S.db||!S.write||Object.keys(S.got).length<COLS.length)return;const snap={ngay:todayISO(),nguong_hsd:thr,dem:{gap:0,sap_toi:0,theo_doi:0},
    tong_quan:{lo_het_han:C.lots.filter(l=>l.t>0&&l.d!==null&&l.d<0).length,lo_sap_het_han:C.lots.filter(l=>l.t>0&&l.d!==null&&l.d>=0&&l.d<=thr).length,
      lit_trong_bon:r3(C.bon.reduce((s,b)=>s+b.level,0)),bon:C.bon.map(b=>({ten:b.ten,dung_tich:n0(b.dungtich),con_lit:r3(b.level),bia:b.me?.bia||'',trang_thai:b.st[0],ngay_san_sang:b.me?.ngaysan||null})),
      so_phieu:{nhap:S.nhap.length,xuat:S.xuat.length,huy:S.huy.length,san:S.san.length,bonlog:S.bonlog.length}},
    viec:(C.todo||[]).slice(0,150).map(t=>{const{tab,...o}=t;return{...o,muc_do:CAP[t.cap][0],tab}})};
  for(const t of C.todo||[])snap.dem[['','gap','sap_toi','theo_doi'][t.cap]]++;
  const js=JSON.stringify(snap);if(js===todoLast)return;clearTimeout(todoTimer);
  todoTimer=setTimeout(async()=>{if(js===todoLast)return;try{await S.db.doc('baocao/vieccanlam').set({...snap,cap_nhat:new Date().toISOString(),trang:'Kho EWB – Nhập Xuất Tồn v2'});todoLast=js}catch(e){}},4000)}

