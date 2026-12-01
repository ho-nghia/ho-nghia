// ---------- bia hư / chờ xử lý: tách khỏi xuất tự động ----------
const HU_RE=/h[ưu]|hỏng|chua|oxi|đậm màu|lỗi|vỡ|móp|xì|rò/i;
// L.bad = số đang hư của lô: (nhập có lý do hư + báo hư) − (hủy + xuất trả bia hư)
function markBad(){const idx=new Map(),k=(s,l)=>s+'|'+(l||'');
  const add=(key,f,q,note)=>{if(!idx.has(key))idx.set(key,{src:0,con:0,notes:new Set()});const o=idx.get(key);o[f]+=q;if(note)o.notes.add(note)};
  for(const r of S.nhap)if(HU_RE.test(String(r.lydo||'')))add(k(r.sku,r.lo),'src',n0(r.sl),r.lydo);
  for(const m of S.luhu||[])add(k(m.sku,m.lo),'src',n0(m.sl),m.lydo||'Bia hư');
  for(const r of S.huy)if(!r.makl&&idx.has(k(r.sku,r.lo)))add(k(r.sku,r.lo),'con',n0(r.sl));
  for(const r of S.xuat)if((r.hu||HU_RE.test(String(r.lydo||'')))&&idx.has(k(r.sku,r.lo)))add(k(r.sku,r.lo),'con',n0(r.sl));
  for(const L of C.lots){const o=idx.get(k(L.sku,L.lo));L.bad=o?Math.max(0,Math.min(L.t,r3(o.src-o.con))):0;L.badNote=o?[...o.notes].join('; '):''}}
try{
FORMS.baohu=c=>{const L=C.lots.find(l=>l.sku===c.sku&&l.lo===c.lo),it=IT.get(c.sku)||{};return`<h2>Báo bia hư</h2><div class="f">
 <label>Mã SKU<input name="sku" value="${esc(c.sku)}" readonly></label><label>Lô<input name="lo" value="${esc(c.lo||'')}" readonly></label>
 <p class="hint">${esc(it.ten||'')} · lô còn <b>${num(L?.t||0)}</b> ${esc(it.dvt||'')}${L?.bad?`, trong đó đã báo hư <b>${num(L.bad)}</b>`:''}.</p>
 <label>Ngày<input type="date" name="ngay" value="${todayISO()}"></label><label>Số lượng hư<input type="number" name="sl" min="0" step="any" required></label>
 <label class="w">Lý do<input name="lydo" list="hulist" required placeholder="VD: Oxi hóa, đậm màu, bị chua…"></label>
 <p class="hint">Phần hư sẽ không được chọn khi xuất (kể cả xuất tự động theo HSD) cho tới khi lập phiếu hủy, hoặc xóa dòng báo hư này.</p></div>
 <datalist id="hulist">${['Bia hư - oxi hóa','Bia hư - đậm màu','Bia hư - bị chua','Keg xì / rò','Móp / vỡ','Hư - chờ kiểm tra'].map(x=>`<option value="${x}">`).join('')}</datalist>`};
SUBMIT.baohu=async fd=>{const L=C.lots.find(l=>l.sku===fd.sku&&l.lo===fd.lo),sl=+fd.sl;if(!L)throw'Không tìm thấy lô.';if(!(sl>0))throw'Nhập số lượng > 0.';
  if(sl>L.t-(L.bad||0)+1e-9)throw`Lô chỉ còn ${num(r3(L.t-(L.bad||0)))} chưa báo hư.`;if(!fd.lydo)throw'Điền lý do.';
  await S.db.collection('luhu').add({sku:fd.sku,lo:fd.lo,sl,lydo:/^bia hư|^hư/i.test(fd.lydo)?fd.lydo:'Bia hư - '+fd.lydo,ngay:fd.ngay,ts:Date.now()});return`Đã báo hư ${num(sl)} · ${esc(fd.sku)} lô ${esc(fd.lo)}.`};
}catch(err){console.error('bia hu addon',err)}
