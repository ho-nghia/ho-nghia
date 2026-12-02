// bấm nhóm trong chú thích màu → lọc theo nhóm đó (bấm lại để bỏ lọc)
$('#view').addEventListener('click',e=>{const g=e.target.closest('[data-nhom]');if(!g)return;const n=g.dataset.nhom;F.nhom=(n&&F.nhom===n)?'':n;render()});
// ---------- delete with in-page confirm ----------
$('#view').addEventListener('click',async e=>{const b=e.target.closest('[data-del]');if(!b)return;
  if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent='Chắc chắn?';setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent='Xóa'}},4000);return}
  b.disabled=true;try{await S.db.collection(b.dataset.del).doc(b.dataset.id).delete()}catch(err){msg('Không xóa được: '+(err?.message||err))}});

// ---------- forms ----------
const dlg=$('#dlg'),frm=$('#frm');let mode='';
const skuList=()=>`<datalist id="skus">${[...IT.values()].map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)}</option>`).join('')}</datalist>`;
const kegList=()=>`<datalist id="kegskus">${[...IT.values()].filter(i=>isKeg(i.sku)&&isEWc(i.sku)||isKeg(i.sku)&&tonSku(i.sku)>0).sort((a,b)=>tonSku(b.sku)-tonSku(a.sku)).map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)} · còn ${num(tonSku(i.sku))}</option>`).join('')}</datalist>`;
const tonSku=sku=>C.sk.get(sku)?.t||0;
function sanSrcKey(){const v=lines('vao').find(l=>IT.get(l.sku)),K=frm.elements.klma?.value?C.kl.find(k=>k.ma===frm.elements.klma.value):null;const sku=v?.sku||K?.sku;return sku?{sku,k:bkey(IT.get(sku)?.ten)}:null}
function sanFilter(){const dl=$('#raskus'),h=$('#raHint');if(!dl)return;
  // keg lẻ: chỉ gợi ý keg lẻ cùng loại bia với keg đem san
  {const sel=frm.elements.klma,v=lines('vao').find(l=>IT.get(l.sku));if(sel){const key=v?bkey(IT.get(v.sku).ten):null,kls=C.kl.filter(k=>k.con>0&&(!key||bkey(IT.get(k.sku)?.ten)===key)),cur=sel.value;
    const html=`<option value="">${key&&!kls.length?'— không có keg lẻ cùng loại —':'— không dùng —'}</option>`+kls.map(k=>`<option value="${esc(k.ma)}">${esc(k.ma)} · ${esc(k.sku)}${k.lo?' · lô '+esc(k.lo):''} · còn ${num(k.con)} L</option>`).join('');
    if(sel._h!==html){sel.innerHTML=html;sel._h=html;sel.value=kls.some(k=>k.ma===cur)?cur:''}}}
  const s=sanSrcKey();
  const ok=[...IT.values()].filter(i=>isKeg(i.sku)&&(!s||bkey(i.ten)===s.k));
  setDL(dl,ok.map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)} · còn ${num(tonSku(i.sku))}</option>`).join(''));
  h.innerHTML=s?`Chỉ chọn được bia cùng loại với <b>${esc(s.sku)}</b>: ${ok.map(i=>esc(i.sku)).join(', ')}`:'Chọn keg đem san trước, danh sách sẽ chỉ hiện bia cùng loại.';
  if(s)for(const l of lines('ra'))if(IT.get(l.sku)&&bkey(IT.get(l.sku).ten)!==s.k)bad(l,'Khác loại bia với keg đem san')}
const dl=(id,arr)=>`<datalist id="${id}">${arr.map(a=>`<option value="${esc(a)}">`).join('')}</datalist>`;
const yymmdd=s=>s?s.slice(2,4)+s.slice(5,7)+s.slice(8,10):'';
const r3=v=>Math.round(v*1000)/1000;
const PRE={nhap:'NK',xuat:'XK',san:'SB',huy:'HH'};
function nextSo(m,ngay){const tag=PRE[m]+yymmdd(ngay);const n=Math.max(0,...[...S.nhap,...S.xuat,...S.san,...S.huy,...S.bonlog].map(r=>String(r.so||'')).filter(s=>s.startsWith(tag+'-')).map(s=>+s.split('-').pop()||0));return tag+'-'+String(n+1).padStart(2,'0')}
const SKUIN=(list='skus')=>`<input name="sku" list="${list}" placeholder="Mã SKU" autocomplete="off" aria-label="Mã SKU">`;
const SLIN=(ph='SL')=>`<input type="number" name="sl" step="any" min="0" placeholder="${ph}" aria-label="Số lượng">`;
const RM=`<button type="button" class="rm" aria-label="Xóa dòng">×</button><small></small>`;
const LN={
  nhap:()=>`<div class="ln nhap">${SKUIN()}<input name="lo" placeholder="Lô" aria-label="Lô"><input type="date" name="nsx" aria-label="NSX"><input type="date" name="hsd" aria-label="HSD">${SLIN()}${RM}</div>`,
  xuat:()=>`<div class="ln xuat">${SKUIN()}<select name="lo" aria-label="Lô"><option value="">—</option></select>${SLIN()}${RM}</div>`,
  vao:()=>`<div class="ln vao">${SKUIN('kegskus')}<select name="lo" aria-label="Lô"><option value="">—</option></select>${SLIN('Số keg')}${RM}</div>`,
  ra:()=>`<div class="ln ra">${SKUIN('raskus')}${SLIN('Số lượng')}${RM}</div>`};
const HEAD={nhap:['Mã SKU','Lô','NSX','HSD','Số lượng',''],xuat:['Mã SKU','Lô','Số lượng',''],vao:['Mã keg đem san','Lô','Số keg',''],ra:['Mã SKU sau san','Số lượng','']};
const block=(k,title,n,paste)=>`<div class="sec">${esc(title)}<button type="button" data-add="${k}">+ Thêm dòng</button></div>
  <div class="ln colh ${k}">${HEAD[k].map(h=>`<span>${h}</span>`).join('')}</div><div class="lines" id="L-${k}">${LN[k]().repeat(n)}</div>
  ${paste?`<details class="paste"><summary>Dán nhiều dòng từ Excel</summary><p class="note" style="margin:4px 0">Copy các cột <b>${paste}</b> trong Excel rồi dán vào đây.</p><textarea id="pasteTx" spellcheck="false" placeholder="EWKEG007&#9;L260926&#9;5"></textarea><button type="button" id="pasteBtn">Đưa vào phiếu</button></details>`:''}`;
const FORMS={
nhap:()=>`<h2>Phiếu nhập kho</h2><div class="f">
 <label>Ngày nhập<input type="date" name="ngay" required value="${todayISO()}"></label>
 <label style="display:none">Số phiếu<input name="so" value="${esc(nextSo('nhap',todayISO()))}"></label>
 <label>Loại nhập<select name="loainhap"><option value="tp">Thành phẩm / NVL (vào kho)</option><option value="btpcl">Bán thành phẩm chai/lon (chưa dán nhãn)</option><option value="btp">Bán thành phẩm (bia vào tank)</option></select></label>
 <label>Chủ hàng<select name="chuhang"><option value="EW">EW</option><option value="TOUCAN">TOUCAN</option><option value="MÙA">MÙA</option><option value="WARNING ZONE">WZ (Warning Zone)</option></select></label>
 <label>Nhập từ<input name="tu" list="nguon" required placeholder="CBB, ABA, KH, VL, nhà cung cấp…"></label>
 <label>Lý do nhập <small>(có thể để trống)</small><input name="lydo" list="lydos" placeholder="VD: Nhập hàng mới sản xuất, khách trả hàng…"></label>
 <label class="w">Ghi chú<input name="ghichu"></label>
 <div id="btpbox" style="display:none"><label>Tank nhận bia<select name="bon"><option value="">— chọn tank —</option>${bonOpts('')}</select></label><label>Số lít<input type="number" name="lit" step="any" min="0"></label>
 <label class="w">Tên bia<input name="biabtp" list="btpbias" placeholder="VD: IPA, Pale Ale, Ổi, Pale Wheat…"></label><div class="sum w" id="btpsum" style="grid-column:1/-1"></div></div></div>
 <datalist id="btpbias">${[...new Set([...S.bonlog.map(x=>x.bia),...C.bon.map(b=>b.bia)].filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="lydos">${['Nhập hàng mới sản xuất','Nhập từ nhà cung cấp','Khách trả hàng','Chuyển kho','Hàng gia công','Kiểm kê thừa','Tồn đầu kỳ'].map(x=>`<option value="${x}">`).join('')}</datalist>
 <div id="tpbox">${block('nhap','Danh sách hàng nhập',3,'SKU | Lô | NSX | Số lượng')}
 <p class="hint" style="margin-top:6px">Nhập NSX là tự điền Lô (L+yymmdd) và HSD theo hạn dùng của mã hàng. NVL có thể bỏ trống Lô/NSX/HSD. Ô mã chỉ gợi ý hàng của chủ hàng đã chọn.</p></div>${skuList()}${dl('nguon',NGUON)}`,
xuat:()=>`<h2>Phiếu xuất kho</h2><div class="f">
 <label>Ngày xuất<input type="date" name="ngay" required value="${todayISO()}"></label>
 <label style="display:none">Số phiếu<input name="so" value="${esc(nextSo('xuat',todayISO()))}"></label>
 <label>Khách hàng / Nơi nhận<input name="kh" list="khs" required></label>
 <label>PO<input name="po"></label>
 <label class="w">Lý do / Ghi chú<input name="lydo" placeholder="VD: Nấu bia WIT 4500L, giao gia công…"></label></div>
 ${block('xuat','Danh sách hàng xuất',3,'SKU | Lô | Số lượng (bỏ cột Lô để tự chia lô theo HSD)')}
 <p class="hint" style="margin-top:6px">Bia để Lô "Tự động" thì hệ thống tự chia số lượng vào các lô có HSD gần nhất trước (FIFO).</p>${skuList()}${dl('khs',KH)}`,
san:()=>{const kls=C.kl.filter(k=>k.con>0);return`<h2>Phiếu san bia</h2><div class="f f3">
 <label>Ngày san<input type="date" name="ngay" required value="${todayISO()}"></label>
 <label style="display:none">Số phiếu<input name="so" value="${esc(nextSo('san',todayISO()))}"></label>
 <label>Ghi chú<input name="ghichu" placeholder="VD: san keg50 sang keg20"></label></div>
 <div class="two"><section class="half out">${block('vao','Xuất đi san',1)}
 <div class="f" style="margin-top:8px"><label>Keg lẻ dùng thêm<select name="klma"><option value="">— không dùng —</option>${kls.map(k=>`<option value="${esc(k.ma)}">${esc(k.ma)} · ${esc(k.sku)} · còn ${num(k.con)} L</option>`).join('')}</select></label>
 <label>Lít lẻ dùng<input type="number" name="kllit" step="any" min="0"></label></div></section>
 <section class="half in">${block('ra','Nhập sau san',1)}<p class="hint" id="raHint" style="margin:4px 0 0"></p>
 <div class="f" style="margin-top:8px"><label>Lô nhập<input name="lonhap" placeholder="Mặc định = lô xuất đầu tiên"></label>
 <label>Lít lẻ còn lại (tạo keg lẻ)<input type="number" name="litle" step="any" min="0" placeholder="0"></label></div></section></div>
 <p class="hint" id="sanTxt" style="margin:10px 0 0;font-size:15px"></p><div class="sum" id="sum"></div>${kegList()}<datalist id="raskus"></datalist>`},
huy:()=>{const kls=C.kl.filter(k=>k.con>0);return`<h2>Phiếu hủy hàng</h2><div class="f">
 <label>Ngày hủy<input type="date" name="ngay" required value="${todayISO()}"></label>
 
 <label class="w">Hủy loại<select name="kind"><option value="hang">Hàng trong kho (bia / NVL)</option><option value="kl" ${kls.length?'':'disabled'}>Keg lẻ (tính bằng lít)</option></select></label>
 <div class="w" id="g-hang" style="display:contents"><label class="w">Mã SKU<input name="sku" list="skus" autocomplete="off"></label><p class="hint" id="info"></p>
 <label class="w">Lô<select name="lo"><option value="">—</option></select></label><label>Số lượng<input type="number" name="sl" step="any" min="0"></label></div>
 <div class="w" id="g-kl" style="display:none"><label class="w">Keg lẻ<select name="makl">${kls.map(k=>`<option value="${esc(k.ma)}">${esc(k.ma)} · ${esc(k.sku)} lô ${esc(k.lo||'')} · còn ${num(k.con)} L</option>`).join('')}</select></label><label>Số lít hủy<input type="number" name="lit" step="any" min="0"></label></div>
 <label>Người duyệt<input name="duyet"></label>
 <label class="w">Lý do<input name="lydo" required placeholder="Hết hạn, vỡ, hư hỏng…"></label></div>${skuList()}`},
mahang:()=>`<h2>Mã hàng mới</h2><div class="f">
 <label>Mã SKU<input name="sku" required></label>
 <label>Nhóm<input name="nhom" list="nhoms" required></label>
 <label class="w">Tên sản phẩm<input name="ten" required></label>
 <label>ĐVT<input name="dvt" list="dvts" required></label>
 <label>Hạn dùng (tháng)<input type="number" name="shelf" min="0"></label>
 <label>Quy cách<input name="quycach" placeholder="Keg: 20L · Thùng: 330ml x 24"></label>
 <label>Chủ hàng<select name="giacong">${CHU.map(c=>`<option value="${c==='EW'?'':esc(c)}">${esc(c)}</option>`).join('')}</select></label></div>
 ${dl('nhoms',[...new Set([...IT.values()].map(i=>i.nhom).filter(Boolean))])}${dl('dvts',['thùng','Keg','KG','CÁI','Chai','Lít'])}`};
let CTX={};
function openForm(m,ctx={}){CTX=ctx;if(!S.db){msg('Chưa kết nối được kho dữ liệu nên chưa thể ghi phiếu.');return}if(!S.write){msg('Bạn chỉ có quyền xem.');return}
  mode=m;dlg.classList.toggle('wide',m==='san'||m==='ct'||m==='chiet'||m==='dannhan');frm.dataset.auto='';frm.innerHTML=FORMS[m](ctx)+`<p class="err" id="err"></p><div class="dact"><button type="button" id="cancel">Đóng</button><button class="pri" type="submit" id="save">Lưu phiếu</button></div>`;
  dlg.showModal();frm.querySelector('.lines [name=sku],[name=sku]:not([readonly])')?.focus();if(m==='san')sanSum();ONOPEN[m]?.(ctx)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-new]');if(b&&!b.closest('dialog'))openForm(b.dataset.new,{...b.dataset});if(e.target.id==='cancel')dlg.close()});
// lô còn hàng theo HSD (FIFO); ngoài phiếu hủy, phần bia hư được trừ ra (không cho xuất)
function lotsOf(sku){const ls=C.lots.filter(l=>l.sku===sku&&l.t>0).sort((a,b)=>(a.hsd||'9').localeCompare(b.hsd||'9'));
  if(mode==='huy'&&dlg.open)return ls;return ls.map(l=>l.bad>0?{...l,t:r3(l.t-l.bad),badHidden:l.bad}:l).filter(l=>l.t>0)}
const lotOpt=l=>`<option value="${esc(l.lo)}">${esc(l.lo)} · còn ${num(l.t)} · HSD ${dmy(l.hsd)}${l.st[0]==='Còn hạn'?'':' · '+esc(l.st[0])}${l.badHidden?` · (${num(l.badHidden)} hư, không xuất)`:(l.bad?` · trong đó ${num(l.bad)} hư`:'')}</option>`;
const val=(row,n)=>row.querySelector(`[name=${n}]`)?.value.trim()||'';
function fillLots(sel,sku,auto){const ls=lotsOf(sku);
  sel.innerHTML=isBia(sku)?(auto?'<option value="">Tự động theo HSD (FIFO)</option>':'')+(ls.map(lotOpt).join('')||(auto?'':'<option value="">Không có lô còn hàng</option>')):'<option value="">— không theo lô —</option>'}
function updLine(row,ch){
  const sku=val(row,'sku'),it=IT.get(sku),info=row.querySelector('small'),k=row.classList;
  if(ch==='sku'){const sel=row.querySelector('select[name=lo]');if(sel)fillLots(sel,sku,k.contains('xuat'))}
  if(k.contains('nhap')){const nsx=row.querySelector('[name=nsx]'),hsd=row.querySelector('[name=hsd]'),lo=row.querySelector('[name=lo]');
    if(ch==='hsd')hsd.dataset.man=1;if(ch==='lo')delete lo.dataset.auto;
    if((ch==='nsx'||ch==='sku')&&nsx.value&&it){if(it.shelf&&!hsd.dataset.man)hsd.value=addMonths(nsx.value,it.shelf);if(!lo.value||lo.dataset.auto){lo.value='L'+yymmdd(nsx.value);lo.dataset.auto=1}}}
  info.className='';
  if(!sku){info.textContent='';return}
  if(k.contains('vao')&&IT.get(sku)&&!isKeg(sku)){info.textContent='San bia chỉ dùng cho bia keg';info.className='bad';return}
  if(!it){info.textContent='Mã chưa có trong danh mục';info.className='bad';return}
  const lit=(k.contains('vao')||k.contains('ra'))?litre(sku):0;
  const loSel=row.querySelector('select[name=lo]'),L=loSel?.value?C.lots.find(x=>x.sku===sku&&x.lo===loSel.value):null;
  info.innerHTML=`${esc(it.ten)} · ${esc(it.dvt||'')} · còn <b>${num(C.sk.get(sku)?.t||0)}</b>`+(L?` · lô ${esc(L.lo)} còn <b>${num(L.t)}</b>`:'')+(lit?` · ${num(lit)} L/đv`:(k.contains('vao')||k.contains('ra'))?' · chưa rõ dung tích (thêm Quy cách, vd 20L)':'');
}
function addLine(k,focus){const box=$('#L-'+k);box.insertAdjacentHTML('beforeend',LN[k]());const row=box.lastElementChild;if(mode==='chiet')row.querySelector('[name=sku]')?.setAttribute('list','chietskus');if(focus)row.querySelector('[name=sku]').focus();return row}
const lines=k=>[...frm.querySelectorAll('#L-'+k+' .ln')].map(row=>({row,sku:val(row,'sku'),lo:val(row,'lo'),nsx:val(row,'nsx'),hsd:val(row,'hsd'),sl:+val(row,'sl')||0,raw:val(row,'sl')})).filter(l=>l.sku||l.raw);
function bad(l,t){const s=l.row.querySelector('small');s.textContent=t;s.className='bad';return true}
// ----- dán từ Excel -----
const toNum=s=>{s=String(s).replace(/\s/g,'');if(!s)return NaN;if(s.includes(',')&&s.includes('.'))s=s.replace(/\./g,'').replace(',','.');else if(s.includes(','))s=s.replace(',','.');return Number(s)};
function toISO(s){s=String(s||'').trim();let m;if(!s)return'';if(m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))return`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;
  if(m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/)){const y=m[3].length===2?'20'+m[3]:m[3];return`${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
  if(/^\d{5}$/.test(s))return new Date(Date.UTC(1899,11,30)+(+s)*864e5).toISOString().slice(0,10);return''}
function doPaste(){if(mode==='ct'){const tx=$('#pasteTx');let n=0;
    for(const c of tx.value.split(/\r?\n/).map(l=>l.split('\t').map(x=>x.trim())).filter(c=>c[0]&&!/^(mã|sku)/i.test(c[0]))){
      const k='c'+CAT.indexOf(IT.get(c[0])?catOf(c[0]):'Phụ gia');$('#L-'+k).querySelectorAll('.ln').forEach(r=>{if(!val(r,'sku')&&!val(r,'sl'))r.remove()});
      const row=addLine(k);row.querySelector('[name=sku]').value=c[0];const q=toNum(c[c.length-1]);if(!isNaN(q)&&c.length>1)row.querySelector('[name=sl]').value=q;updLine(row,'sku');n++}
    CAT.forEach((c,i)=>{if(!$('#L-c'+i).children.length)addLine('c'+i)});tx.value='';frm.querySelector('details.paste').open=false;$('#err').textContent=`Đã thêm ${n} dòng, kiểm tra lại rồi bấm Lưu.`;return}
  const k=frm.querySelector('details.paste')?.previousElementSibling?.id?.slice(2)||mode,tx=$('#pasteTx'),rows=tx.value.split(/\r?\n/).map(l=>l.split('\t').map(c=>c.trim())).filter(c=>c.some(Boolean));if(!rows.length)return;
  frm.querySelectorAll('#L-'+k+' .ln').forEach(r=>{if(!val(r,'sku')&&!val(r,'sl'))r.remove()});let n=0;
  for(const c of rows){if(/^(mã|sku)/i.test(c[0]))continue;const row=addLine(k),set=(nm,v)=>{const el=row.querySelector(`[name=${nm}]`);if(el)el.value=v};
    set('sku',c[0]);updLine(row,'sku');const q=toNum(c[c.length-1]);if(!isNaN(q))set('sl',q);
    if(k==='nhap'){if(c.length>=4){set('lo',c[1]);set('nsx',toISO(c[2]))}else if(c.length===3)set('lo',c[1]);if(val(row,'nsx'))updLine(row,'nsx')}
    else if(c.length>=3&&c[1]&&row.querySelector('select[name=lo]')){const sel=row.querySelector('select[name=lo]');if([...sel.options].some(o=>o.value===c[1]))sel.value=c[1];else bad({row},`Lô ${c[1]} không còn hàng`)}
    if(!IT.get(c[0]))updLine(row,'');n++}
  if(!frm.querySelector('#L-'+k+' .ln'))addLine(k);tx.value='';frm.querySelector('details.paste').open=false;$('#err').textContent=`Đã thêm ${n} dòng, kiểm tra lại rồi bấm Lưu.`}
// ----- san: tổng hợp lít -----
function sanCalc(){const vao=lines('vao'),ra=lines('ra'),fd=frm.elements;
  const klLit=fd.klma.value?(+fd.kllit.value||0):0;
  const litvao=r3(vao.reduce((s,l)=>s+litre(l.sku)*l.sl,0)+klLit),littp=r3(ra.reduce((s,l)=>s+litre(l.sku)*l.sl,0)),litle=+fd.litle.value||0;
  return{vao,ra,klLit,litvao,littp,litle,hao:r3(litvao-littp-litle)}}
function sanSum(){sanFilter();const c=sanCalc(),p=c.litvao?c.hao/c.litvao:0,lo=frm.elements.lonhap;
  const first=c.vao.find(l=>l.lo)?.lo;lo.placeholder=first?`Mặc định: ${first}`:'Mặc định = lô xuất đầu tiên';
  {const t=$('#sanTxt'),ok=c.vao.some(l=>IT.get(l.sku))||c.klLit;if(t)t.innerHTML=ok?`<b>${esc(sanText({vao:c.vao.filter(l=>IT.get(l.sku)),ra:c.ra.filter(l=>IT.get(l.sku)),kl:c.klLit?{lit:c.klLit}:null,klsku:C.kl.find(k=>k.ma===frm.elements.klma.value)?.sku,litle:c.litle}))}</b>`:''}
  $('#sum').innerHTML=`<div><b>${num(c.litvao)}</b>Lít đầu vào</div><div><b>${num(c.littp)}</b>Lít thành phẩm</div><div><b>${num(c.litle)}</b>Lít lẻ còn lại</div><div class="${c.hao<0?'badv':p>.05?'warn':''}"><b>${num(c.hao)} L · ${(p*100).toFixed(1)}%</b>Hao hụt${p>.05?' (vượt 5%)':''}</div>`}
frm.addEventListener('input',e=>{const t=e.target,row=t.closest('.ln');if(t.id==='pasteTx')return;
  if(row)updLine(row,t.name);
  ONINPUT[mode]?.(e);
  if(mode==='san')sanSum();
  if(mode==='huy'){const fd=frm.elements;if(t.name==='kind'){const kl=t.value==='kl';$('#g-kl').style.display=kl?'contents':'none';$('#g-hang').style.display=kl?'none':'contents'}
    if(t.name==='sku'){const sku=fd.sku.value.trim(),it=IT.get(sku);$('#info').textContent=it?`${it.ten} · tồn ${num(C.sk.get(sku)?.t||0)} ${it.dvt||''}`:sku?'Mã chưa có trong danh mục.':'';fillLots(fd.lo,sku,false)}}
  if(mode==='mahang'||!t.name)return;
  if(t.name==='ngay'&&frm.elements.so&&/^[A-Z]{2}\d{6}-\d+$/.test(frm.elements.so.value))frm.elements.so.value=nextSo(mode,t.value)});
frm.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){addLine(a.dataset.add,true);return}
  const rm=e.target.closest('.rm');if(rm){const row=rm.closest('.ln'),box=row.parentElement;if(box.children.length>1)row.remove();else{row.querySelectorAll('input').forEach(i=>i.value='');updLine(row,'sku')}if(mode==='san')sanSum();return}
  if(e.target.id==='pasteBtn')doPaste()});
frm.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName==='TEXTAREA'||e.target.tagName==='BUTTON')return;e.preventDefault();
  const row=e.target.closest('.ln');if(row&&e.target.name==='sl'&&row===row.parentElement.lastElementChild){const k=[...row.classList].find(c=>LN[c]);addLine(k,true)}});
// xuất 1 bộ NVL với ghi chú "Nấu bia X 4500L" → tự lưu công thức "X - 01" nếu bia X chưa có công thức
// lưu công thức từ 1 bộ NVL: mỗi lần nấu với bộ NVL khác công thức đã có thì thêm bản mới (“Tên - 02”…); trùng thì thôi
async function saveCT(bia,lit,ngaylm,ls,fd){try{
  const k=flN(bia),nv=new Map();for(const l of ls)nv.set(l.sku,r3((nv.get(l.sku)||0)+n0(l.sl)));if(!nv.size)return;
  const batch=lit||1000,same=S.congthuc.filter(c=>flN(c.bia)===k||flN(c.ten)===k||flN(c.ten).startsWith(k+' -'));
  const dup=same.some(c=>{const f=batch/(n0(c.batch)||1),a=new Map((c.nvl||[]).map(x=>[x.sku,n0(x.sl)*f]));return a.size===nv.size&&[...nv].every(([s,q])=>a.has(s)&&Math.abs(a.get(s)-q)<=Math.max(0.01,q*0.01))});
  if(dup)return;
  let n=same.length+1;while(S.congthuc.some(c=>c.ten===`${bia} - ${String(n).padStart(2,'0')}`))n++;
  const ten=`${bia} - ${String(n).padStart(2,'0')}`;
  await S.db.collection('congthuc').add({ten,bia,batch,ngaylm:ngaylm||14,nvl:[...nv].map(([sku,sl])=>({sku,sl})),ghichu:`Tự lưu từ phiếu nấu ${fd.so||''} ngày ${dmy(fd.ngay)}${lit?'':' · chưa ghi số lít, tạm tính mẻ 1.000 L'}`,ts:Date.now()});
  setTimeout(()=>msg(`Đã tự lưu công thức “${ten}” (xem ở mục Công thức).`),400)}catch(e){}}
async function autoCT(fd,ls){try{if(!ls.length||ls.some(l=>isBia(l.sku)))return;
  const t=[fd.lydo,fd.ghichu,fd.kh].filter(Boolean).join(' · ').normalize('NFC');if(!/\bnau\b/.test(flN(t)))return;
  const cl=s=>String(s||'').replace(/\b\d[\d.,]*\s*(l|lít|lit)\b.*$/i,'').replace(/\s*[–—-]\s*b[ồo]n.*$/i,'').replace(/^[\s\-–·,:;.]+|[\s\-–·,:;.]+$/g,'').trim();
  const m=t.match(/n[aàáảãạăắằẳẵặâấầẩẫậu]u\s+(?:(?:bia|mẻ|me)\s+)*([^·]*)/i);
  let bia=cl(m?m[1]:'');if(!bia&&fd.lydo&&!/\bnau\b/.test(flN(fd.lydo)))bia=cl(fd.lydo);if(!bia)bia='Bia nấu '+dmy(fd.ngay);
  const lm=t.match(/(\d[\d.,]*)\s*(l|lít|lit)\b/i),lit=lm?+lm[1].replace(/[.,](?=\d{3}\b)/g,'').replace(',','.'):0;
  await saveCT(bia,lit,14,ls,fd)}catch(e){}}
async function saveMany(col,recs){const b=$('#save');let i=0,bad=null;
  for(let k=0;k<recs.length&&!bad;k+=10){b.textContent=`Đang lưu ${Math.min(k+10,recs.length)}/${recs.length}…`;
    for(const r of await Promise.allSettled(recs.slice(k,k+10).map(r=>S.db.collection(col).add(r))))if(r.status==='fulfilled')i++;else bad=bad||r.reason}
  if(bad)throw`Đã lưu ${i}/${recs.length} dòng thì lỗi: ${bad?.message||bad}. Các dòng đã lưu nằm trong danh sách; kiểm tra rồi nhập tiếp phần còn lại.`}
frm.addEventListener('submit',async e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(frm));for(const k in fd)fd[k]=String(fd[k]).trim();const err=$('#err');err.textContent='';
  const save=$('#save');
  try{
    if(frm.elements.ngay&&!fd.ngay)throw'Chọn ngày.';
    if(SUBMIT[mode]){const r=await SUBMIT[mode](fd,save);dlg.close();msg('');if(typeof r==='string')$('#msg').innerHTML=r;return}
    const ts=Date.now(),base=sku=>{const it=IT.get(sku);return{ten:it.ten,loai:it.nhom,dvt:it.dvt}};
    if(mode==='mahang'){if(!fd.sku||!fd.ten||!fd.nhom||!fd.dvt)throw'Điền đủ Mã SKU, Tên, Nhóm, ĐVT.';if(IT.has(fd.sku))throw'Mã SKU đã tồn tại.';
      fd.shelf=fd.shelf?+fd.shelf:null;fd.ghichu=fd.giacong?'GIA CÔNG':'EW';save.disabled=true;await S.db.collection('mahang').doc(fd.sku.replace(/[^A-Za-z0-9_.~:@+-]/g,'_')).set(fd)}
    else if(mode==='nhap'&&fd.loainhap==='btp'){if(!fd.tu)throw'Điền "Nhập từ".';await nhapBTP(fd,save)}
    else if(mode==='nhap'){if(!fd.tu)throw'Điền "Nhập từ".';{const nk=NGUON.find(x=>x.toLowerCase()===fd.tu.toLowerCase());if(nk)fd.tu=nk}const ls=lines('nhap');if(!ls.length)throw'Thêm ít nhất 1 dòng hàng.';let er=false;
      for(const l of ls){if(!IT.get(l.sku))er=bad(l,'Mã chưa có trong danh mục');else if(fd.chuhang&&!ownOk(l.sku,fd.chuhang))er=bad(l,`Mã này không thuộc chủ hàng ${fd.chuhang}`);else if(fd.loainhap==='btpcl'&&!isBTP(l.sku))er=bad(l,'Mã này không phải bán thành phẩm chai/lon');else if(fd.loainhap==='tp'&&isBTP(l.sku))er=bad(l,'Mã bán thành phẩm: đổi Loại nhập sang "Bán thành phẩm chai/lon"');else if(!(l.sl>0))er=bad(l,'Số lượng phải > 0');else if(isBia(l.sku)&&!l.lo)er=bad(l,'Bia phải có số lô (nhập NSX để tự tạo)');else if(isBia(l.sku)&&!/^L\d{6}/i.test(l.lo))er=bad(l,'Lô bia phải dạng L + ngày SX, vd L261201 (nhập NSX để tự tạo)')}
      if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';
      save.disabled=true;await saveMany('nhap',ls.map((l,i)=>({ngay:fd.ngay,so:fd.so,tu:fd.tu,lydo:fd.lydo||'',ghichu:fd.ghichu,sku:l.sku,lo:l.lo||null,nsx:l.nsx||null,hsd:l.hsd||null,sl:l.sl,chuhang:chu(l.sku),...base(l.sku),ts:ts+i})))}
    else if(mode==='xuat'){if(!fd.kh)throw'Điền khách hàng / nơi nhận.';const ls=lines('xuat');if(!ls.length)throw'Thêm ít nhất 1 dòng hàng.';
      const out=allocOut(ls);
      save.disabled=true;await saveMany('xuat',out.map((o,i)=>({ngay:fd.ngay,so:fd.so,kh:fd.kh,po:fd.po,lydo:fd.lydo,sku:o.l.sku,lo:o.lo,nsx:o.nsx,hsd:o.hsd,sl:o.sl,...base(o.l.sku),ts:ts+i})));autoCT(fd,ls)}
    else if(mode==='san'){const c=sanCalc();let er=false;const used=new Map();
      if(!c.vao.length&&!c.klLit)throw'Thêm bia đem san (mục 1).';if(!c.ra.length)throw'Thêm bia nhập sau san (mục 2).';
      for(const l of c.vao){if(!IT.get(l.sku)){er=bad(l,'Mã chưa có trong danh mục');continue}if(!(l.sl>=0)){er=bad(l,'Số keg không được âm');continue}if(!litre(l.sku)){er=bad(l,'Chưa rõ dung tích: thêm Quy cách (vd 20L) cho mã này');continue}
        if(l.sl===0)continue; // cho phép 0 keg: chỉ dùng để chọn loại bia, lấy bia từ keg lẻ
        if(isBia(l.sku)&&!l.lo){er=bad(l,'Chọn lô');continue}const k=l.sku+'|'+l.lo,L=C.lots.find(x=>x.sku===l.sku&&x.lo===l.lo),a=(L?L.t:(C.sk.get(l.sku)?.t||0))-(used.get(k)||0);
        if(l.sl>a+1e-9){er=bad(l,`Vượt tồn: lô ${l.lo} chỉ còn ${num(a)}`);continue}used.set(k,(used.get(k)||0)+l.sl)}
      for(const l of c.ra){if(!IT.get(l.sku))er=bad(l,'Mã chưa có trong danh mục');else if(!(l.sl>0))er=bad(l,'Số lượng phải > 0');else if(!litre(l.sku))er=bad(l,'Chưa rõ dung tích: thêm Quy cách (vd 20L) cho mã này')}
      {const s=sanSrcKey();if(s)for(const l of [...c.vao,...c.ra])if(IT.get(l.sku)&&bkey(IT.get(l.sku).ten)!==s.k)er=bad(l,`Khác loại bia với ${s.sku}, không san chung được`)}
      {const s=sanSrcKey(),K=fd.klma?C.kl.find(k=>k.ma===fd.klma):null;if(s&&K&&bkey(IT.get(K.sku)?.ten)!==s.k)throw`Keg lẻ ${K.ma} (${K.sku}) khác loại bia với ${s.sku}, không san chung được.`}
      if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';
      if(!(c.litvao>0))throw'Chưa có bia đầu vào: nhập số keg > 0 hoặc chọn keg lẻ dùng thêm.';
      let kl=null;if(fd.klma){const K=C.kl.find(k=>k.ma===fd.klma);if(!(c.klLit>0))throw'Nhập số lít lẻ dùng.';if(c.klLit>K.con+1e-9)throw`Keg lẻ ${K.ma} chỉ còn ${num(K.con)} L.`;kl={ma:K.ma,lit:c.klLit}}
      if(c.hao<-1e-6)throw`Lít thành phẩm + lít lẻ còn (${num(r3(c.littp+c.litle))}) lớn hơn lít đầu vào (${num(c.litvao)}).`;
      const K=kl?C.kl.find(k=>k.ma===kl.ma):null,src=c.vao[0]?C.lots.find(x=>x.sku===c.vao[0].sku&&x.lo===c.vao[0].lo):(K?C.lots.find(x=>x.sku===K.sku&&x.lo===K.lo):null);
      const lonhap=fd.lonhap||c.vao.find(l=>l.lo)?.lo||K?.lo||'';if(!lonhap)throw'Điền Lô nhập.';
      const makl=c.litle>0?nextKL(fd.ngay):null;
      save.disabled=true;await S.db.collection('san').add({ngay:fd.ngay,so:fd.so,ghichu:fd.ghichu,
        vao:c.vao.map(l=>({sku:l.sku,lo:l.lo,sl:l.sl,dt:litre(l.sku)})),ra:c.ra.map(l=>({sku:l.sku,sl:l.sl,dt:litre(l.sku)})),kl,
        lonhap,nsx:src?.nsx||K?.nsx||null,hsd:src?.hsd||K?.hsd||null,litvao:c.litvao,littp:c.littp,litle:c.litle,hao:c.hao,makl,ts})}
    else if(mode==='huy'){if(!fd.lydo)throw'Điền lý do hủy.';
      if(fd.kind==='kl'){const K=C.kl.find(k=>k.ma===fd.makl),lit=+fd.lit;if(!K)throw'Chọn keg lẻ.';if(!(lit>0))throw'Số lít phải > 0.';if(lit>K.con+1e-9)throw`Keg lẻ chỉ còn ${num(K.con)} L.`;
        save.disabled=true;await S.db.collection('huy').add({ngay:fd.ngay,bb:fd.bb,makl:K.ma,sku:K.sku,lo:K.lo||null,sl:lit,ten:IT.get(K.sku)?.ten||'',lydo:fd.lydo,duyet:fd.duyet,ts})}
      else{const it=IT.get(fd.sku),sl=+fd.sl;if(!it)throw'Mã SKU không có trong danh mục.';if(!(sl>0))throw'Số lượng phải > 0.';if(isBia(fd.sku)&&!fd.lo)throw'Bia phải chọn lô.';
        const L=fd.lo?C.lots.find(l=>l.sku===fd.sku&&l.lo===fd.lo):null,a=fd.lo?(L?.t||0):(C.sk.get(fd.sku)?.t||0);if(sl>a+1e-9)throw`Vượt tồn: chỉ còn ${num(a)}.`;
        save.disabled=true;await S.db.collection('huy').add({ngay:fd.ngay,bb:fd.bb,sku:fd.sku,lo:fd.lo||null,sl,...base(fd.sku),nsx:L?.nsx||null,hsd:L?.hsd||null,lydo:fd.lydo,duyet:fd.duyet,ts})}}
    dlg.close();msg('')
  }catch(x){err.textContent=typeof x==='string'?x:'Không lưu được: '+(x?.message||x);save.disabled=false;save.textContent='Lưu phiếu'}});

