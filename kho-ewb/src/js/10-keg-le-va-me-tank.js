// ---------- keg lẻ: tạo tay + từ phiếu chiết; chủ hàng MÙA EW ----------
function nextKL(ngay){const tag='KL'+yymmdd(ngay)+'-';const n=Math.max(0,...(C.kl||[]).map(k=>String(k.ma||'')).filter(m=>m.startsWith(tag)).map(m=>+m.slice(tag.length)||0));return tag+(n+1)}
const kegLots=sku=>C.lots.filter(l=>l.sku===sku).sort((a,b)=>(b.t>0)-(a.t>0)||(a.hsd||'9').localeCompare(b.hsd||'9'));
try{
if(!CHU.includes('MÙA EW'))CHU.splice(CHU.indexOf('MÙA')>=0?CHU.indexOf('MÙA'):1,0,'MÙA EW');
if(typeof evName==='object')evName.kegle='Keg lẻ (từ chiết)';
FORMS.kegle=()=>`<h2>Tạo keg lẻ</h2><div class="f">
 <label>Ngày<input type="date" name="ngay" required value="${todayISO()}"></label><label>Mã keg lẻ<input name="ma" value="${esc(nextKL(todayISO()))}"></label>
 <label class="w">Mã bia keg<input name="sku" list="klskus" required autocomplete="off" placeholder="Gõ mã hoặc tên keg, vd EWKEG008"></label><p class="hint" id="info"></p>
 <label>Lô<select name="lo"><option value="">— không rõ lô —</option></select></label><label>Số lít trong keg lẻ<input type="number" name="lit" step="any" min="0" required></label>
 <label class="w" style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="khui" style="min-height:auto;width:auto"> Lấy từ 1 keg đầy trong kho (tự trừ tồn 1 keg của lô đã chọn)</label>
 <label class="w">Nguồn / ghi chú<input name="ghichu" placeholder="VD: keg khách trả còn dư, keg khui dở ở quầy…"></label></div>
 <datalist id="klskus">${[...IT.values()].filter(i=>isKeg(i.sku)).map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)}</option>`).join('')}</datalist>`;
ONINPUT.kegle=e=>{const t=e.target,fe=frm.elements,sku=fe.sku.value.trim(),it=IT.get(sku);
  if(t.name==='sku'){$('#info').textContent=it?`${it.ten} · ${num(litre(sku))} L/keg · tồn ${num(tonOf(sku))} keg`:sku?'Mã chưa có trong danh mục.':'';
    fe.lo.innerHTML='<option value="">— không rõ lô —</option>'+kegLots(sku).map(l=>`<option value="${esc(l.lo)}">${esc(l.lo)} · còn ${num(l.t)} keg · HSD ${dmy(l.hsd)}</option>`).join('');
    if(kegLots(sku)[0]?.t>0)fe.lo.value=kegLots(sku)[0].lo}
  if((t.name==='sku'||t.name==='khui')&&fe.khui.checked&&it&&!fe.lit.value)fe.lit.value=litre(sku)||''};
SUBMIT.kegle=async(fd,save)=>{const it=IT.get(fd.sku),lit=+fd.lit,ma=fd.ma||nextKL(fd.ngay);
  if(!it||!isKeg(fd.sku))throw'Chọn mã bia keg (Keg 20/30/50).';if(!(lit>0))throw'Nhập số lít > 0.';
  const cap=litre(fd.sku);if(cap&&lit>cap+1e-6)throw`Keg này chứa tối đa ${num(cap)} L.`;
  if((C.kl||[]).some(k=>k.ma===ma))throw`Mã ${ma} đã có, đổi mã khác.`;
  const L=fd.lo?C.lots.find(l=>l.sku===fd.sku&&l.lo===fd.lo):null;
  if(fd.khui){if(isBia(fd.sku)&&!fd.lo)throw'Chọn lô của keg đầy cần khui.';const a=fd.lo?(L?.t||0):tonOf(fd.sku);if(a<1)throw`Lô ${fd.lo||''} không còn keg đầy để khui.`}
  const ts=Date.now();save.disabled=true;
  await S.db.collection('kegle').add({ma,ngay:fd.ngay,so:ma,sku:fd.sku,lo:fd.lo||null,nsx:L?.nsx||null,hsd:L?.hsd||null,lit:r3(lit),nguon:fd.ghichu||(fd.khui?'Khui 1 keg đầy':'Tạo tay'),ts});
  if(fd.khui)await S.db.collection('xuat').add({ngay:fd.ngay,so:ma,kh:'Keg lẻ',lydo:`Khui keg tạo keg lẻ ${ma}`,sku:fd.sku,lo:fd.lo||null,nsx:L?.nsx||null,hsd:L?.hsd||null,sl:1,...baseOf(fd.sku),ts:ts+1});
  return`Đã tạo keg lẻ <b>${esc(ma)}</b> · ${esc(fd.sku)} · ${num(r3(lit))} L.`};
// nút + danh sách keg lẻ (có xóa) trong tab San bia, nút ở tab Bồn chứa
$('#view').addEventListener('click',async e=>{const b=e.target.closest('[data-delkl]');if(!b)return;const k=S.kegle.find(x=>x.id===b.dataset.delkl);if(!k)return;
  const ds=[['kegle',k.id],...S.bonlog.filter(l=>l.loai==='kegle'&&l.so===k.so&&String(l.ghichu||'').includes(k.ma)).map(l=>['bonlog',l.id]),...S.xuat.filter(r=>r.so===k.ma&&r.kh==='Keg lẻ').map(r=>['xuat',r.id])];
  const used=(C.kl||[]).find(x=>x.ma===k.ma);if(used&&(used.dung>0||used.huy>0)){msg(`Keg lẻ ${k.ma} đã được dùng ở phiếu san / hủy, xóa các phiếu đó trước.`);return}
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Chắc chắn?';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Xóa'}},4000);return}
  b.disabled=true;try{for(const[c,id]of ds)await S.db.collection(c).doc(id).delete();msg(`Đã xóa keg lẻ ${k.ma}.`)}catch(err){msg('Không xóa được: '+(err?.message||err))}});
// phiếu chiết: chọn mã keg cho keg lẻ
}catch(err){console.error('keg le addon',err)}

// ---------- tank: thông tin mẻ (bia, cấy men, mix hương, dryhop) + lưu trữ mẻ ----------
const MOC=[['capmen','Cấy men'],['mixhuong','Mix hương'],['dryhop','Dryhop']];
function tankBatch(b){const t0=n0(b.arch_ts),ev=(b.ev||[]).filter(e=>!t0||n0(e.ts)>t0);let nap=0,chiet=0,hao=0,kle=0,first=null;
  for(const e of ev){if(e.ngay&&(!first||e.ngay<first))first=e.ngay;if(e.loai==='nap')nap+=e.lit;else if(e.loai==='chiet')chiet-=e.lit;else if(e.loai==='kegle'){kle-=e.lit;chiet-=e.lit}else hao-=e.lit}
  return{nap:r3(nap),chiet:r3(chiet),kle:r3(kle),hao:r3(hao),first,n:ev.length,so:[...new Set(ev.map(e=>e.so).filter(Boolean))]}}
async function archiveTank(ten,auto){const b=C.bon.find(x=>x.ten===ten);if(!b)throw'Không tìm thấy tank.';const k=tankBatch(b);
  await S.db.collection('bonluutru').add({bon:b.ten,dungtich:n0(b.dungtich),bia:b.bia||b.me?.bia||'',capmen:b.capmen||null,mixhuong:b.mixhuong||null,dryhop:b.dryhop||null,ghichume:b.ghichume||'',
    batdau:b.capmen||b.me?.ngay||k.first||null,ketthuc:todayISO(),nap:k.nap,chiet:k.chiet,kegle:k.kle,hao:k.hao,phieu:k.so,tudong:!!auto,ts:Date.now()});
  await S.db.collection('bon').doc(b.id).update({bia:null,capmen:null,mixhuong:null,dryhop:null,ghichume:null,arch_ts:Date.now()})}
function tankMile(b){const w=S.write&&S.db,bia=b.bia||b.me?.bia||'',cm=b.capmen?-days(b.capmen):null,k=tankBatch(b);
  const chips=MOC.map(([f,l])=>{const v=b[f],d=v?-days(v):null;return`<span class="mc ${v?(d>=0?'done':'next'):''}"><small>${l}</small><b>${v?dmy(v):'—'}</b>${v?`<i>${d>0?d+' ngày trước':d===0?'hôm nay':'còn '+(-d)+' ngày'}</i>`:''}</span>`}).join('');
  const canArch=b.level<=0.5&&(bia||b.capmen||b.mixhuong||b.dryhop||k.n);
  return`<div class="mile"><div class="mbia"><span>Bia trong tank</span><b>${esc(bia||'— chưa khai báo —')}</b>${cm!==null&&cm>=0?`<em>ngày thứ ${cm+1} từ cấy men</em>`:''}<span style="margin-left:auto">Tối đa ${num(n0(b.dungtich))} L</span></div>
   <div class="mcs">${chips}</div>${w?`<div class="macts"><button data-new="tankinfo" data-id="${esc(b.id)}">${bia||b.capmen?'Cập nhật mẻ':'Khai báo mẻ mới'}</button>${canArch?`<button class="b-void" data-arch="${esc(b.ten)}">Lưu trữ mẻ</button>`:''}</div>`:''}</div>`}
function archTable(){const rs=[...S.bonluutru].sort((a,b)=>(b.ketthuc||'').localeCompare(a.ketthuc||'')||(b.ts||0)-(a.ts||0)),w=S.write&&S.db;
  return`<div class="bar" style="margin-top:28px"><h2>Lưu trữ mẻ đã chiết xong</h2></div><p class="note">${num(rs.length)} mẻ. Tank chiết xong (tích "Chiết xong" ở phiếu chiết) tự được lưu trữ và trở về trống.</p>`+
  table([{h:'Tank',f:r=>r.bon},{h:'Bia',f:r=>r.bia||''},{h:'Cấy men',d:1,f:r=>dmy(r.capmen)},{h:'Mix hương',d:1,f:r=>dmy(r.mixhuong)},{h:'Dryhop',d:1,f:r=>dmy(r.dryhop)},{h:'Kết thúc',d:1,f:r=>dmy(r.ketthuc)},
    {h:'Số ngày',n:1,f:r=>r.batdau&&r.ketthuc?Math.round((Date.parse(r.ketthuc)-Date.parse(r.batdau))/864e5):''},{h:'Nạp (L)',n:1,f:r=>r.nap},{h:'Chiết (L)',n:1,f:r=>r.chiet},{h:'Keg lẻ (L)',n:1,f:r=>r.kegle},{h:'Hao (L)',n:1,f:r=>r.hao},
    {h:'Phiếu',f:r=>(r.phieu||[]).join(', ')},{h:'Ghi chú',f:r=>(r.ghichume||'')+(r.tudong?' (tự động)':'')},
    ...(w?[{h:'',html:r=>`<div class="act"><button class="del" data-del="bonluutru" data-id="${esc(r.id)}">Xóa</button></div>`}]:[])],rs)}
try{
FORMS.tankinfo=c=>{const b=C.bon.find(x=>x.id===c.id)||{};return`<h2>Mẻ trong tank ${esc(b.ten||'')}</h2><div class="f">
  <label class="w">Tên bia<input name="bia" list="tkbias" value="${esc(b.bia||b.me?.bia||'')}" placeholder="VD: IPA, Cider Apple, TOUCAN · Ổi…"></label>
  <label>Ngày cấy men<input type="date" name="capmen" value="${esc(b.capmen||'')}"></label><label>Ngày mix hương<input type="date" name="mixhuong" value="${esc(b.mixhuong||'')}"></label>
  <label>Ngày dryhop<input type="date" name="dryhop" value="${esc(b.dryhop||'')}"></label><label>Dung tích tối đa (L)<input type="number" name="dungtich" min="1" value="${esc(b.dungtich||'')}"></label>
  <label class="w">Ghi chú mẻ<input name="ghichume" value="${esc(b.ghichume||'')}"></label>
  <p class="hint">Mix hương / dryhop để trống nếu loại bia không cần. Tên bia dùng để khóa mã được chiết từ tank này.</p></div>
  <datalist id="tkbias">${[...new Set([...IT.values()].map(i=>flFam(i)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi')).map(f=>`<option value="${esc(f)}">`).join('')}</datalist>`};
SUBMIT.tankinfo=async fd=>{const b=C.bon.find(x=>x.id===CTX.id);if(!b)throw'Không tìm thấy tank.';const dt=+fd.dungtich;
  if(!(dt>0))throw'Nhập dung tích tối đa.';if(dt<b.level-1e-6)throw`Tank đang chứa ${num(b.level)} L, dung tích không thể nhỏ hơn.`;
  for(const[k,l]of[['mixhuong','Mix hương'],['dryhop','Dryhop']])if(fd[k]&&fd.capmen&&fd[k]<fd.capmen)throw`Ngày ${l} phải sau ngày cấy men.`;
  await S.db.collection('bon').doc(b.id).update({bia:fd.bia||null,capmen:fd.capmen||null,mixhuong:fd.mixhuong||null,dryhop:fd.dryhop||null,ghichume:fd.ghichume||null,dungtich:dt})};
$('#view').addEventListener('click',async e=>{const b=e.target.closest('[data-arch]');if(!b)return;
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Lưu trữ & làm trống tank?';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Lưu trữ mẻ'}},5000);return}
  b.disabled=true;try{await archiveTank(b.dataset.arch,false);msg(`Đã lưu trữ mẻ của tank ${b.dataset.arch}.`)}catch(err){msg('Không lưu trữ được: '+(err?.message||err))}});

}catch(err){console.error('tank addon',err)}

function msg(t){$('#msg').textContent=t}

