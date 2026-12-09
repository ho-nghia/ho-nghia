// ---------- phiếu nhập: Thành phẩm / Bán thành phẩm + chủ hàng ----------
const OWNSEL={'EW':['EW','MÙA EW'],'TOUCAN':['TOUCAN'],'MÙA':['MÙA'],'WARNING ZONE':['WARNING ZONE']};
const ownOk=(sku,o)=>(OWNSEL[o]||['EW','MÙA EW']).includes(chu(sku));
function nhapMode(){const fe=frm.elements;if(!fe.loainhap)return;const btp=fe.loainhap.value==='btp',cl=fe.loainhap.value==='btpcl',o=fe.chuhang.value;
  $('#tpbox').style.display=btp?'none':'';$('#btpbox').style.display=btp?'contents':'none';
  if(cl&&!$('#btpmk'))$('#tpbox').insertAdjacentHTML('afterbegin',`<div id="btpmk" class="btpmk"><span>Nhập <b>bán thành phẩm chai/lon chưa dán nhãn</b>: ô mã chỉ gợi ý mã bán thành phẩm. Không tính vào thành phẩm cho tới khi lập phiếu dán nhãn.</span>
    <span class="btpmk-r">Chưa có mã? <input id="btpName" placeholder="Tên bia, vd IPA" style="width:12em"><select id="btpPack">${['Chai 330ml','Chai 500ml','Chai 250ml','Lon 330ml','Lon 500ml','Lon 250ml'].map(x=>`<option>${x}</option>`).join('')}</select><button type="button" id="btpMake">Tạo mã bán thành phẩm</button></span></div>`);
  if($('#btpmk'))$('#btpmk').style.display=cl?'':'none';
  const d=$('#skus');if(d){const its=[...IT.values()].filter(i=>ownOk(i.sku,o)&&kindOk(i)&&(cl?isBTPItem(i):!isBTPItem(i)));setDL(d,its.map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)}${cl?` · còn ${num(tonOf(i.sku))}`:''}</option>`).join(''))}
  if(btp)nhapBtpSum();
  for(const l of lines('nhap'))if(IT.get(l.sku)){if(!ownOk(l.sku,o))bad(l,`Mã này không thuộc chủ hàng ${o}`);else if(cl&&!isBTP(l.sku))bad(l,'Đang chọn nhập bán thành phẩm chai/lon: mã này không phải bán thành phẩm');else if(!cl&&!btp&&isBTP(l.sku))bad(l,'Mã bán thành phẩm: đổi Loại nhập sang "Bán thành phẩm chai/lon"')}}
function nhapBtpSum(){const fe=frm.elements,b=C.bon.find(x=>x.ten===fe.bon.value),lit=+fe.lit.value||0,box=$('#btpsum');if(!box)return;
  if(!b){box.innerHTML='';return}const after=r3(b.level+lit),over=after>n0(b.dungtich)+1e-6;
  box.innerHTML=`<div><b>${num(r3(b.level))} L</b>Tank ${esc(b.ten)} đang có${b.level>0.5?` · ${esc(b.bia||b.me?.bia||'')}`:''}</div><div><b>${num(lit)} L</b>Nhập thêm</div><div class="${over?'badv':''}"><b>${num(after)} / ${num(b.dungtich)} L</b>Sau khi nhập${over?' (vượt dung tích)':''}</div>`}
async function nhapBTP(fd,save){const b=C.bon.find(x=>x.ten===fd.bon),lit=+fd.lit;if(!b)throw'Chọn tank nhận bia.';if(!fd.biabtp)throw'Điền tên bia.';if(!(lit>0))throw'Nhập số lít > 0.';
  if(b.level+lit>n0(b.dungtich)+1e-6)throw`Vượt dung tích: tank ${b.ten} đang có ${num(b.level)} L, chứa tối đa ${num(b.dungtich)} L.`;
  const o=fd.chuhang||'EW',own=ckOwnOf(fd.biabtp),bia=o!=='EW'&&own!==o&&!(o==='MÙA'&&own==='MÙA EW')?`${o==='WARNING ZONE'?'WZ':o} · ${fd.biabtp}`:fd.biabtp;
  save.disabled=true;await S.db.collection('bonlog').add({loai:'nap',ngay:fd.ngay,so:fd.so,bon:b.ten,lit:r3(lit),bia,chuhang:o,ngaylm:0,ngaysan:fd.ngay,ghichu:`Nhập bán thành phẩm từ ${fd.tu||''}${fd.lydo?' · '+fd.lydo:''}${fd.ghichu?' · '+fd.ghichu:''}`,ts:Date.now()});
  if(b.level<=0.5)try{await S.db.collection('bon').doc(b.id).update({bia})}catch(e){}}
frm.addEventListener('input',e=>{if(mode!=='nhap')return;const n=e.target.name;if(n==='loainhap'||n==='chuhang'){const er=$('#err');if(er)er.textContent='';nhapMode()}else if(['bon','lit'].includes(n))nhapBtpSum();else if(n==='sku')setTimeout(nhapMode,0)});
ONOPEN.nhap=()=>nhapMode();
// ---------- bán thành phẩm chai/lon (chiết ra chai/lon chưa dán nhãn) ----------
const isBTPItem=i=>!!i&&(i.nhom==='Bán Thành Phẩm'||/chưa dán/i.test(i.ten||''));
const isBTP=sku=>isBTPItem(IT.get(sku));
const chietOk=sku=>isKeg(sku)||isBTP(sku);
try{
frm.addEventListener('input',e=>{if(e.target.id==='btpName')e.target.dataset.touched=1});
frm.addEventListener('click',async e=>{if(e.target.id!=='btpMake')return;const b=e.target,name=($('#btpName').value||'').trim(),pk=$('#btpPack').value;if(!name){$('#err').textContent='Điền tên bia để tạo mã.';return}
  const[kind,mlx]=pk.split(' '),ml=parseInt(mlx),own=ckOwnOf(name)||'EW';
  const key=String(name).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/gi,'d').toUpperCase().replace(/[^A-Z0-9]+/g,'').slice(0,12);
  const sku=`BTP-${key}-${kind==='Chai'?'C':'L'}${ml}`;if(IT.has(sku)){$('#err').textContent=`Mã ${sku} đã có.`;return}
  const kg=[...frm.querySelectorAll('#chietskus option')].map(o=>IT.get(o.value)).find(i=>i&&isKeg(i.sku));
  const doc={sku,ten:`Bia ${name} ${kind.toLowerCase()} ${ml}ml - chưa dán nhãn`,nhom:'Bán Thành Phẩm',quycach:`${ml}ml`,dvt:kind.toLowerCase(),shelf:kg?.shelf||12,giacong:own==='EW'||own==='MÙA EW'?'':own,ghichu:own==='EW'||own==='MÙA EW'?'EW':'GIA CÔNG'};
  b.disabled=true;try{await S.db.collection('mahang').doc(sid(sku)).set(doc);$('#err').textContent=`Đã tạo mã ${sku} · ${doc.ten}. Chọn mã này ở dòng thành phẩm.`;
    setTimeout(()=>{if(mode==='nhap')nhapMode();else chietFilter();const row=[...frm.querySelectorAll('#L-nhap .ln')].find(r=>!val(r,'sku'));if(row){row.querySelector('[name=sku]').value=sku;updLine(row,'sku')}},900)}catch(x){$('#err').textContent='Không tạo được mã: '+(x?.message||x)}b.disabled=false});

}catch(err){console.error('btp addon',err)}
// ---------- phiếu dán nhãn / đóng thùng: bán thành phẩm chai/lon -> thùng thành phẩm ----------
try{
PRE.dannhan='DN';
const packOf=i=>{const t=String(i?.ten||''),q=String(i?.quycach||'');let m;if(m=t.match(/x\s*(\d+)/i))return+m[1];if(m=q.match(/(\d+)\s*(chai|lon)/i))return+m[1];if(m=t.match(/(\d+)\s*(chai|lon)\b/i))return+m[1];return 0};
const contOf=i=>/\blon\b/i.test((i?.ten||'')+' '+(i?.dvt||''))?'lon':/\bchai\b/i.test((i?.ten||'')+' '+(i?.dvt||''))?'chai':'';
const mlOf=i=>{const m=String(i?.ten||'').match(/(\d+)\s*ml/i)||String(i?.quycach||'').match(/(\d+)\s*ml/i);return m?+m[1]:0};
const tokOf=s=>ckTok(s);
const ownI=i=>ckItemOwn(i);
function tpFor(sku){const b=IT.get(sku);if(!b)return[];const k=tokOf(b.ten),c=contOf(b),ml=mlOf(b),o=ownI(b);
  const pool=[...IT.values()].filter(i=>BIA.has(i.nhom)&&!isKeg(i.sku)&&!isBTPItem(i)&&(!c||contOf(i)===c)&&(!ml||!mlOf(i)||mlOf(i)===ml));
  const same=pool.filter(i=>{const t=tokOf(i.ten);if(t.size!==k.size)return false;for(const w of k)if(!t.has(w))return false;return true});
  const r=(same.length?same:pool).filter(i=>{const x=ownI(i);return x===o||(o==='EW'&&x==='MÙA EW')||(o==='MÙA EW'&&x==='EW')});return r.length?r:same}
FORMS.dannhan=c=>{const bt=[...IT.values()].filter(i=>isBTPItem(i)&&tonOf(i.sku)>0);return`<h2>Phiếu dán nhãn / đóng thùng</h2><div class="f f3">
 <label>Ngày<input type="date" name="ngay" required value="${todayISO()}"></label><label style="display:none">Số phiếu<input name="so" value="${esc(nextSo('dannhan',todayISO()))}"></label><label>Ghi chú<input name="ghichu" placeholder="VD: dán nhãn ca sáng"></label></div>
 <div class="two"><section class="half out"><div class="sec">Bán thành phẩm đem dán nhãn</div><div class="f">
  <label class="w">Mã bán thành phẩm (chai/lon)<select name="btp"><option value="">— chọn —</option>${bt.map(i=>`<option value="${esc(i.sku)}">${esc(i.sku)} · ${esc(i.ten)} · còn ${num(tonOf(i.sku))} ${esc(i.dvt||'')}</option>`).join('')}</select></label>
  <label>Lô<select name="btplo"><option value="">—</option></select></label><label>Hỏng / vỡ khi dán (chai/lon)<input type="number" name="hong" min="0" step="1" placeholder="0"></label></div></section>
 <section class="half in"><div class="sec">Thành phẩm nhập kho</div><div class="f">
  <label class="w">Mã thùng thành phẩm<input name="tp" list="dntp" autocomplete="off" placeholder="Chọn mã bán thành phẩm trước"></label>
  <label>Số chai/lon mỗi thùng<input type="number" name="pack" min="1" step="1"></label><label>Số thùng<input type="number" name="thung" min="0" step="1"></label>
  <label>Lô thành phẩm<input name="lotp" placeholder="Mặc định = lô bán thành phẩm"></label><label>HSD<input type="date" name="hsd"></label></div></section></div>
 <p class="hint" id="dnHint" style="margin-top:8px">${bt.length?'':'<span class="t-soon">Chưa có bán thành phẩm chai/lon nào còn tồn. Chiết chai/lon từ tank trước.</span>'}</p>
 ${block('xuat','Xuất nhãn & thùng carton',0)}<p class="hint" style="margin:2px 0 0">Tự điền nhãn (1 nhãn / chai-lon) và thùng carton (1 thùng / thùng thành phẩm) khi chọn mã thùng. Sửa hoặc xóa được.</p>
 <div class="sum" id="sum"></div><datalist id="dntp"></datalist>${skuList()}`};
function dnCalc(){const fe=frm.elements,b=IT.get(fe.btp.value),L=fe.btplo.value?C.lots.find(l=>l.sku===fe.btp.value&&l.lo===fe.btplo.value):null,pack=+fe.pack.value||0,th=+fe.thung.value||0,hong=+fe.hong.value||0,can=L?L.t:(b?tonOf(b.sku):0);
  return{b,L,pack,th,hong,dung:th*pack,tru:th*pack+hong,can,du:r3(can-th*pack-hong)}}
function dnSum(){const c=dnCalc(),box=$('#sum');if(!box)return;if(!c.b){box.innerHTML='';return}
  box.innerHTML=`<div><b>${num(c.can)}</b>${esc(c.b.dvt||'chai')} đang có${c.L?' (lô '+esc(c.L.lo)+')':''}</div><div><b>${num(c.dung)}</b>Đóng vào ${num(c.th)} thùng</div><div><b>${num(c.hong)}</b>Hỏng / vỡ</div><div class="${c.du<0?'badv':''}"><b>${num(c.du)}</b>Còn lại bán thành phẩm</div>`}
ONOPEN.dannhan=c=>{dnSum()};
// gợi ý bao bì: nhãn cùng loại bia (1 nhãn / chai-lon), thùng carton cùng quy cách (1 thùng / thùng thành phẩm)
const dnSameOwn=(a,b)=>{const x=ownI(a),y=ownI(b),n=v=>v==='MÙA EW'?'EW':v;return n(x)===n(y)};
function dnPick(tp,kind,pack){const tk=tokOf(tp.ten),ml=mlOf(tp),c=contOf(tp);let best=null,bs=0;
  for(const i of IT.values()){if(BIA.has(i.nhom))continue;const t=flN(i.ten);if(kind==='nhan'?!t.startsWith('nhan'):!t.includes('thung'))continue;if(!dnSameOwn(tp,i))continue;
    let s=0,n=0;for(const w of tokOf(i.ten))if(tk.has(w)){n++;s+=kind==='nhan'?3:1}if(kind==='nhan'&&n*2<tk.size)continue;
    if(kind==='thung'){if(c&&t.includes(c))s+=2;if(ml&&t.includes(ml+'ml'))s+=2;if(pack&&(t.includes(pack+' pack')||t.includes('lon '+pack)))s+=2}else if(ml&&t.includes(ml+'ml'))s+=1;
    if(s>bs){bs=s;best=i}}
  return kind==='nhan'&&bs<3?null:best}
function dnBB(){const c=dnCalc(),tp=IT.get((frm.elements.tp?.value||'').trim()),box=$('#L-xuat');if(!box)return;
  for(const r of [...box.children])if(r.dataset.auto&&!r.dataset.man)r.remove();
  if(!tp||!(c.th>0))return;const want=[];const nh=dnPick(tp,'nhan'),th=dnPick(tp,'thung',c.pack);
  if(nh)want.push([nh.sku,c.dung]);if(th)want.push([th.sku,c.th]);
  for(const[sku,sl]of want){if([...box.children].some(r=>val(r,'sku')===sku))continue;const row=addLine('xuat');row.dataset.auto=1;
    const a=row.querySelector('[name=sku]');a.value=sku;a.dispatchEvent(new Event('input',{bubbles:true}));const q=row.querySelector('[name=sl]');q.value=sl;q.dispatchEvent(new Event('input',{bubbles:true}))}}
frm.addEventListener('input',e=>{if(mode!=='dannhan'||!e.isTrusted)return;const r=e.target.closest('#L-xuat .ln');if(r)r.dataset.man=1},true);
ONINPUT.dannhan=e=>{const t=e.target,fe=frm.elements;
  if(t.name==='btp'){const sku=t.value,ls=C.lots.filter(l=>l.sku===sku&&l.t>0).sort((a,b)=>(a.hsd||'9').localeCompare(b.hsd||'9'));
    fe.btplo.innerHTML=ls.map(l=>`<option value="${esc(l.lo)}">${esc(l.lo)} · còn ${num(l.t)} · HSD ${dmy(l.hsd)}</option>`).join('')||'<option value="">—</option>';
    const tps=tpFor(sku);$('#dntp').innerHTML=tps.map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)}</option>`).join('');
    if(tps.length===1){fe.tp.value=tps[0].sku;fe.pack.value=packOf(tps[0])||''}
    $('#dnHint').innerHTML=tps.length?`Gợi ý thùng thành phẩm: ${tps.map(i=>`<b>${esc(i.sku)}</b> (${esc(i.ten)})`).join(', ')}`:'<span class="t-soon">Không tìm thấy mã thùng thành phẩm cùng loại bia. Gõ mã thùng vào ô "Mã thùng thành phẩm" hoặc thêm mã ở tab Mã hàng.</span>';
    t.dataset.x=1}
  if(t.name==='btp'||t.name==='btplo'){const L=C.lots.find(l=>l.sku===fe.btp.value&&l.lo===fe.btplo.value);fe.lotp.placeholder=L?`Mặc định: ${L.lo}`:'Mặc định = lô bán thành phẩm';if(L&&!fe.hsd.dataset.man)fe.hsd.value=L.hsd||''}
  if(t.name==='tp'){const i=IT.get(t.value.trim());if(i&&packOf(i))fe.pack.value=packOf(i)}
  if(t.name==='hsd')t.dataset.man=1;
  if(['btp','btplo','tp','pack'].includes(t.name)&&!fe.thung.dataset.man){const c=dnCalc();if(c.pack>0)fe.thung.value=Math.floor(c.can/c.pack)||''}
  if(t.name==='thung')t.dataset.man=1;
  if(['btp','btplo','tp','pack','thung','hong'].includes(t.name))dnBB();
  dnSum()};
SUBMIT.dannhan=async(fd,save)=>{const c=dnCalc(),tp=IT.get(fd.tp);if(!c.b)throw'Chọn mã bán thành phẩm.';if(isBia(c.b.sku)&&!fd.btplo)throw'Chọn lô bán thành phẩm.';
  if(!tp)throw'Chọn mã thùng thành phẩm.';if(isKeg(tp.sku)||isBTPItem(tp))throw'Mã thành phẩm phải là thùng chai/lon (không phải keg hay bán thành phẩm).';
  if(!(c.pack>0))throw'Nhập số chai/lon mỗi thùng.';if(!(c.th>0)&&!(c.hong>0))throw'Nhập số thùng.';if(c.du<-1e-9)throw`Không đủ: lô chỉ còn ${num(c.can)} ${c.b.dvt||''}, cần ${num(c.tru)}.`;
  const bb=lines('xuat'),out=bb.length?allocOut(bb):[];const ts=Date.now(),L=c.L,lotp=fd.lotp||L?.lo||null;save.disabled=true;
  const recs=[];if(c.dung>0)recs.push(['xuat',{ngay:fd.ngay,so:fd.so,kh:'Dán nhãn',lydo:`Dán nhãn → ${tp.sku} (${num(c.th)} thùng)`,sku:c.b.sku,lo:L?.lo||null,nsx:L?.nsx||null,hsd:L?.hsd||null,sl:c.dung,...baseOf(c.b.sku),ts:ts}]);
  if(c.hong>0)recs.push(['xuat',{ngay:fd.ngay,so:fd.so,kh:'Dán nhãn',lydo:'Hỏng / vỡ khi dán nhãn',sku:c.b.sku,lo:L?.lo||null,nsx:L?.nsx||null,hsd:L?.hsd||null,sl:c.hong,...baseOf(c.b.sku),ts:ts+1}]);
  if(c.th>0)recs.push(['nhap',{ngay:fd.ngay,so:fd.so,tu:'Dán nhãn',lydo:'Dán nhãn / đóng thùng',ghichu:fd.ghichu||'',sku:tp.sku,lo:lotp,nsx:L?.nsx||null,hsd:fd.hsd||L?.hsd||null,sl:c.th,chuhang:chu(tp.sku),tu_btp:c.b.sku,...baseOf(tp.sku),ts:ts+2}]);
  out.forEach((o,i)=>recs.push(['xuat',{ngay:fd.ngay,so:fd.so,kh:'Dán nhãn',lydo:`Bao bì dán nhãn ${tp.sku}`,sku:o.l.sku,lo:o.lo,nsx:o.nsx,hsd:o.hsd,sl:o.sl,...baseOf(o.l.sku),ts:ts+3+i}]));
  let n=0;try{for(const[col,d]of recs){save.textContent=`Đang lưu ${n+1}/${recs.length}…`;await S.db.collection(col).add(d);n++}}catch(x){throw`Đã lưu ${n}/${recs.length} dòng thì lỗi: ${x?.message||x}. Kiểm tra phiếu ${fd.so} ở tab Nhập/Xuất.`}
  return`Đã lưu phiếu <b>${esc(fd.so)}</b>: ${num(c.dung+c.hong)} ${esc(c.b.dvt||'chai')} bán thành phẩm → <b>${num(c.th)} thùng ${esc(tp.sku)}</b>.`};
document.querySelector('header .acts [data-new=chiet]')?.insertAdjacentHTML('afterend','<button class="pri" data-new="dannhan">+ Dán nhãn</button>');
}catch(err){console.error('dan nhan addon',err)}
