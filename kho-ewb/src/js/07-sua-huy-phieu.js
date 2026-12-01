// ---------- nút trên từng dòng: sửa / xóa / hủy phiếu ----------
function rowAct(col,r){const del=`<button class="del b-del" data-del="${esc(col)}" data-id="${esc(r.id)}" title="Xóa riêng dòng này">Xóa</button>`;
  if(col!=='nhap'&&col!=='xuat')return del;
  return`<div class="act nw"><button class="b-edit" data-new="suadong" data-col="${col}" data-id="${esc(r.id)}">Sửa</button>${del}${r.so?`<button class="del b-void" data-delso="${esc(r.so)}" title="Xóa toàn bộ các dòng của phiếu ${esc(r.so)}">Hủy phiếu</button>`:''}${r.bon&&r.so&&col==='nhap'?`<button class="b-pdf" data-pdf="${esc(r.so)}" title="Tải phiếu chiết PDF">PDF</button>`:''}</div>`}
const docsOfSo=so=>[...S.nhap.filter(r=>r.so===so).map(r=>['nhap',r.id]),...S.xuat.filter(r=>r.so===so).map(r=>['xuat',r.id]),...S.bonlog.filter(r=>r.so===so).map(r=>['bonlog',r.id]),...S.kegle.filter(r=>r.so===so).map(r=>['kegle',r.id])];
$('#view').addEventListener('click',async e=>{const b=e.target.closest('[data-delso]');if(!b)return;const so=b.dataset.delso,ds=docsOfSo(so);
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent=`Hủy ${ds.length} dòng?`;setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Hủy phiếu'}},5000);return}
  b.disabled=true;let i=0;try{for(const[c,id]of ds){await S.db.collection(c).doc(id).delete();i++}msg(`Đã hủy phiếu ${so} (${i} dòng).`)}catch(err){msg(`Hủy phiếu ${so} lỗi sau ${i}/${ds.length} dòng: ${err?.message||err}`)}});

// ---------- form: sửa mã hàng ----------
FORMS.suamh=c=>{const i=IT.get(c.id)||{};return`<h2>Sửa mã hàng ${esc(c.id)}</h2><div class="f">
 <label>Mã SKU<input name="sku" value="${esc(i.sku)}" readonly></label>
 <label>Nhóm<input name="nhom" list="nhoms" required value="${esc(i.nhom||'')}"></label>
 <label class="w">Tên sản phẩm<input name="ten" required value="${esc(i.ten||'')}"></label>
 <label>ĐVT<input name="dvt" list="dvts" required value="${esc(i.dvt||'')}"></label>
 <label>Hạn dùng (tháng)<input type="number" name="shelf" min="0" value="${esc(i.shelf??'')}"></label>
 <label>Quy cách<input name="quycach" value="${esc(i.quycach||'')}" placeholder="Keg: 20L · Thùng: 330ml x 24"></label>
 <label>Chủ hàng<select name="giacong">${CHU.map(x=>`<option value="${x==='EW'?'':esc(x)}" ${(i.giacong||'')===(x==='EW'?'':x)?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
 <p class="hint">Mã SKU không đổi được vì đã gắn với các phiếu. Tên, nhóm, ĐVT mới sẽ áp dụng cho mọi báo cáo.</p></div>
 ${dl('nhoms',[...new Set([...IT.values()].map(x=>x.nhom).filter(Boolean))])}${dl('dvts',['thùng','Keg','KG','CÁI','Chai','Lít'])}`};
SUBMIT.suamh=async fd=>{if(!fd.ten||!fd.nhom||!fd.dvt)throw'Điền đủ Tên, Nhóm, ĐVT.';const o=IT.get(fd.sku)||{};
  await S.db.collection('mahang').doc(sid(fd.sku)).set({...o,...fd,shelf:fd.shelf?+fd.shelf:null,ghichu:fd.giacong?'GIA CÔNG':'EW',sua:true})};

// ---------- form: sửa 1 dòng nhập / xuất ----------
FORMS.suadong=c=>{const r=S[c.col].find(x=>x.id===c.id);if(!r)return'<h2>Không tìm thấy dòng</h2>';const nh=c.col==='nhap';
  const ls=lotsOf(r.sku);if(r.lo&&!ls.some(l=>l.lo===r.lo)){const L=C.lots.find(l=>l.sku===r.sku&&l.lo===r.lo);if(L)ls.unshift(L)}
  return`<h2>Sửa dòng ${nh?'nhập':'xuất'} ${esc(r.so||'')}</h2><div class="f">
  <label>Ngày<input type="date" name="ngay" required value="${esc(r.ngay||'')}"></label><label>Số phiếu<input name="so" value="${esc(r.so||'')}"></label>
  ${nh?`<label>Nhập từ<input name="tu" list="nguon" value="${esc(r.tu||'')}"></label><label>Lý do nhập<input name="lydo" list="lydos" value="${esc(r.lydo||'')}" placeholder="Có thể để trống"></label><datalist id="lydos">${['Nhập hàng mới sản xuất','Nhập từ nhà cung cấp','Khách trả hàng','Chuyển kho','Hàng gia công','Kiểm kê thừa','Tồn đầu kỳ'].map(x=>`<option value="${x}">`).join('')}</datalist>`:`<label>Khách hàng / Nơi nhận<input name="kh" list="khs" value="${esc(r.kh||'')}"></label><label>PO<input name="po" value="${esc(r.po||'')}"></label>`}
  <label class="w">Mã SKU<input name="sku" value="${esc(r.sku)}" readonly></label><p class="hint">${esc(IT.get(r.sku)?.ten||'')} · Muốn đổi mã thì xóa dòng này và lập dòng mới.</p>
  ${nh?`<label>Lô<input name="lo" value="${esc(r.lo||'')}"></label><label>Số lượng<input type="number" name="sl" step="any" min="0" value="${esc(r.sl)}"></label><label>NSX<input type="date" name="nsx" value="${esc(r.nsx||'')}"></label><label>HSD<input type="date" name="hsd" value="${esc(r.hsd||'')}"></label>`
     :`<label>Lô<select name="lo">${isBia(r.sku)?ls.map(l=>`<option value="${esc(l.lo)}" ${l.lo===r.lo?'selected':''}>${esc(l.lo)} · còn ${num(l.t)}${l.lo===r.lo?' (+'+num(r.sl)+' của dòng này)':''}</option>`).join(''):'<option value="">— không theo lô —</option>'}</select></label><label>Số lượng<input type="number" name="sl" step="any" min="0" value="${esc(r.sl)}"></label>
       <label class="w">Lý do / Ghi chú<input name="lydo" value="${esc(r.lydo||'')}"></label>`}
  </div>${dl('nguon',NGUON)}${dl('khs',KH)}`};
SUBMIT.suadong=async fd=>{const c=CTX,r=S[c.col].find(x=>x.id===c.id);if(!r)throw'Dòng không còn.';const sl=+fd.sl;if(!(sl>0))throw'Số lượng phải > 0.';
  const L=k=>C.lots.find(l=>l.sku===r.sku&&l.lo===k);
  if(c.col==='xuat'){const lo=fd.lo||'';let a;if(isBia(r.sku)){if(!lo)throw'Chọn lô.';a=(L(lo)?.t||0)+(lo===(r.lo||'')?n0(r.sl):0)}else a=tonOf(r.sku)+n0(r.sl);
    if(sl>a+1e-9)throw`Vượt tồn: chỉ còn ${num(a)}.`;const LL=L(lo);
    await S.db.collection('xuat').doc(r.id).update({ngay:fd.ngay,so:fd.so,kh:fd.kh,po:fd.po,lydo:fd.lydo,lo:lo||null,nsx:LL?.nsx||null,hsd:LL?.hsd||null,sl})}
  else{if(isBia(r.sku)&&!fd.lo)throw'Bia phải có số lô.';
    const old=L(r.lo||''),after=old?old.t-n0(r.sl)+(fd.lo===(r.lo||'')?sl:0):0;if(old&&after<-1e-9)throw`Lô ${r.lo} đã xuất/chiết, nếu sửa thì lô bị âm ${num(after)}. Sửa các dòng xuất trước.`;
    if(r.bon){const b=C.bon.find(x=>x.ten===r.bon),extra=r3(litre(r.sku)*(sl-n0(r.sl)));if(b&&extra>b.level+1e-6)throw`Bồn ${r.bon} chỉ còn ${num(b.level)} L.`}
    await S.db.collection('nhap').doc(r.id).update({ngay:fd.ngay,so:fd.so,tu:fd.tu,lydo:fd.lydo||'',lo:fd.lo||null,nsx:fd.nsx||null,hsd:fd.hsd||null,sl})}};

// ---------- form: bồn ----------
FORMS.bon=c=>{const b=c.id?S.bon.find(x=>x.id===c.id):null;return`<h2>${b?'Sửa bồn '+esc(b.ten):'Thêm bồn chứa'}</h2><div class="f">
  <label>Tên bồn<input name="ten" required value="${esc(b?.ten||'')}" placeholder="${b?'VD: IPA, F1-IPA':'F1  ·  hoặc F1-F8  ·  hoặc F1,F2,F5'}"></label>
  <label>Dung tích (L)<input type="number" name="dungtich" required min="1500" max="6000" step="1" value="${esc(b?.dungtich||'')}" placeholder="1500 – 6000"></label>
  <label class="w">Ghi chú<input name="ghichu" value="${esc(b?.ghichu||'')}" placeholder="VD: bồn lên men, bồn thành phẩm (BBT)…"></label>
  <p class="hint">${b?'Đổi tên bồn sẽ cập nhật luôn lịch sử nạp / chiết của bồn. Đặt tên theo loại bia (vd <b>IPA</b>) thì khi chiết chỉ chọn được bia IPA.':'Tạo nhiều bồn cùng lúc: gõ F1-F8 (tạo F1 đến F8) hoặc F1,F3,F9.'}</p></div>`};
SUBMIT.bon=async fd=>{const dt=+fd.dungtich;if(!(dt>=1500&&dt<=6000))throw'Dung tích phải từ 1.500 đến 6.000 L.';
  if(CTX.id){const b=S.bon.find(x=>x.id===CTX.id),nt=fd.ten.trim();if(!nt)throw'Điền tên bồn.';
    if(nt!==b.ten&&S.bon.some(x=>x.ten===nt))throw`Đã có bồn tên ${nt}.`;
    await S.db.collection('bon').doc(CTX.id).update({ten:nt,dungtich:dt,ghichu:fd.ghichu});
    if(nt!==b.ten){const old=b.ten;
      for(const l of S.bonlog.filter(x=>x.bon===old))await S.db.collection('bonlog').doc(l.id).update({bon:nt});
      for(const r of S.nhap.filter(x=>x.bon===old))await S.db.collection('nhap').doc(r.id).update({bon:nt,...(r.tu===`Bồn ${old}`?{tu:`Bồn ${nt}`}:{})});
      for(const r of S.xuat.filter(x=>x.bon===old))await S.db.collection('xuat').doc(r.id).update({bon:nt,...(r.lydo?{lydo:String(r.lydo).replace(`bồn ${old}`,`bồn ${nt}`)}:{})});
      return`Đã đổi tên bồn <b>${esc(old)}</b> thành <b>${esc(nt)}</b>.`}
    return}
  let names=[];const m=fd.ten.match(/^([A-Za-z]*)(\d+)\s*-\s*\1?(\d+)$/);
  if(m){for(let i=+m[2];i<=+m[3];i++)names.push(m[1]+i)}else names=fd.ten.split(/[,;\s]+/).filter(Boolean);
  if(!names.length)throw'Điền tên bồn.';if(names.length>40)throw'Tối đa 40 bồn mỗi lần.';
  const dup=names.filter(n=>S.bon.some(b=>b.ten===n));if(dup.length)throw`Đã có bồn: ${dup.join(', ')}`;
  for(const n of names){const d={ten:n,dungtich:dt,ghichu:fd.ghichu,ts:Date.now()};if(S.bon.some(b=>b.id===sid(n)))await S.db.collection('bon').add(d);else await S.db.collection('bon').doc(sid(n)).set(d)}};

// ---------- form: hao hụt / điều chỉnh bồn ----------
const bonOpts=(sel,filt=()=>true)=>C.bon.filter(filt).map(b=>`<option value="${esc(b.ten)}" ${b.ten===sel?'selected':''}>${esc(b.ten)} · ${b.level>0.5?`${esc(b.me?.bia||'')} · còn ${num(r3(b.level))} L`:'trống'} / ${num(b.dungtich)} L</option>`).join('');
FORMS.hao=c=>`<h2>Hao hụt / điều chỉnh bồn</h2><div class="f">
  <label>Ngày<input type="date" name="ngay" required value="${todayISO()}"></label><label>Bồn<select name="bon">${bonOpts(c.bon)}</select></label>
  <label>Loại<select name="kind"><option value="hao">Giảm: hao hụt / xả bỏ</option><option value="dc">Tăng: điều chỉnh (đo lại thấy nhiều hơn)</option></select></label>
  <label>Số lít<input type="number" name="lit" step="any" min="0" required></label><label class="w">Ghi chú<input name="ghichu" placeholder="VD: xả cặn men, đo lại mực bồn…"></label></div>`;
SUBMIT.hao=async fd=>{const b=C.bon.find(x=>x.ten===fd.bon),lit=+fd.lit;if(!b)throw'Chọn bồn.';if(!(lit>0))throw'Số lít phải > 0.';
  if(fd.kind==='hao'&&lit>b.level+1e-6)throw`Bồn chỉ còn ${num(b.level)} L.`;
  if(fd.kind==='dc'&&b.level+lit>n0(b.dungtich)+1e-6)throw`Vượt dung tích bồn ${num(b.dungtich)} L.`;
  await S.db.collection('bonlog').add({loai:fd.kind,ngay:fd.ngay,bon:b.ten,lit:fd.kind==='hao'?lit:-lit,ghichu:fd.ghichu||(fd.kind==='hao'?'Hao hụt':'Điều chỉnh'),ts:Date.now()})};

// ---------- chia lô xuất (FIFO) dùng chung ----------
function allocOut(ls){const used=new Map(),u=k=>used.get(k)||0,out=[];let er=false;
  for(const l of ls){if(!IT.get(l.sku)){er=bad(l,'Mã chưa có trong danh mục');continue}if(!(l.sl>0)){er=bad(l,'Số lượng phải > 0');continue}
    if(isBia(l.sku)&&!l.lo){let rem=l.sl;const L2=lotsOf(l.sku),tot=L2.reduce((s,L)=>s+L.t-u(l.sku+'|'+L.lo),0);if(rem>tot+1e-9){er=bad(l,`Vượt tồn: cả mã chỉ còn ${num(tot)}`);continue}
      for(const L of L2){const k=l.sku+'|'+L.lo,a=L.t-u(k);if(a<=0)continue;const q=r3(Math.min(a,rem));out.push({l,lo:L.lo,nsx:L.nsx,hsd:L.hsd,sl:q});used.set(k,u(k)+q);rem=r3(rem-q);if(rem<=0)break}}
    else{const k=l.sku+'|'+(l.lo||'*'),L=l.lo?C.lots.find(x=>x.sku===l.sku&&x.lo===l.lo):null,a=(l.lo?((L?.t||0)-(L?.bad||0)):tonOf(l.sku))-u(k);
      if(l.sl>a+1e-9){er=bad(l,`Vượt tồn: ${l.lo?'lô '+l.lo+' ':''}chỉ còn ${num(a)}`);continue}used.set(k,u(k)+l.sl);out.push({l,lo:l.lo||null,nsx:L?.nsx||null,hsd:L?.hsd||null,sl:l.sl})}}
  if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';return out}

