// ---------- form: phiếu nấu (xuất NVL + nạp bồn) ----------
FORMS.nau=c=>`<h2>Phiếu nấu bia · nạp bồn</h2><div class="f">
  <label>Ngày nấu<input type="date" name="ngay" required value="${todayISO()}"></label><label style="display:none">Số phiếu<input name="so" value="${esc(nextSo('nau',todayISO()))}"></label>
  <label>Bồn nạp vào<select name="bon"><option value="">— chọn bồn —</option>${bonOpts(c.bon)}</select></label>
  <label>Công thức<select name="ct"><option value="">— không dùng —</option>${S.congthuc.map(x=>`<option value="${esc(x.id)}" ${x.id===c.ct?'selected':''}>${esc(x.ten)} (${num(x.batch)} L)</option>`).join('')}</select></label>
  <label>Chủ hàng<select name="chuhang">${CHU.map(x=>`<option value="${esc(x)}">${x==='EW'?'EW':'Gia công · '+esc(x)}</option>`).join('')}</select></label>
  <label>Tên bia<input name="bia" required list="bias" placeholder="VD: East West Pale Ale"></label>
  <label>Số lít nạp vào bồn<input type="number" name="lit" step="any" min="0" required value="${esc(c.lit||'')}"></label>
  <label>Số ngày lên men / ủ<input type="number" name="ngaylm" min="0" value="14"></label><label>Ghi chú<input name="ghichu"></label></div>
  ${block('xuat','Nguyên vật liệu xuất kho cho mẻ nấu',0)}
  <p class="hint" style="margin-top:6px">Chọn công thức là tự điền NVL theo số lít. Dòng nào thiếu tồn sẽ hiện nút đổi sang NVL thay thế bạn đã khai báo.</p>
  <div class="sum" id="sum"></div>${skuList()}${dl('bias',[...new Set([...S.congthuc.map(x=>x.bia),...S.bonlog.map(x=>x.bia)].filter(Boolean))])}`;
function fillFromCt(){const fe=frm.elements,ct=S.congthuc.find(x=>x.id===fe.ct.value),box=$('#L-xuat');if(!ct){return}
  if(!fe.bia.value||frm.dataset.auto==='1')fe.bia.value=ct.bia||ct.ten;if(!+fe.lit.value)fe.lit.value=ct.batch;if(ct.ngaylm!=null&&frm.dataset.auto!=='0')fe.ngaylm.value=ct.ngaylm;
  const k=(+fe.lit.value||n0(ct.batch))/(n0(ct.batch)||1);box.innerHTML='';
  for(const n of ct.nvl||[]){const row=addLine('xuat');row.querySelector('[name=sku]').value=n.sku;updLine(row,'sku');row.querySelector('[name=sl]').value=r3(n0(n.sl)*k)}
  if(!box.children.length)addLine('xuat');frm.dataset.auto='1'}
function nauHints(){for(const row of frm.querySelectorAll('#L-xuat .ln')){row.querySelector('.subs')?.remove();const sku=val(row,'sku'),sl=+val(row,'sl')||0,ton=tonOf(sku);
  if(!sku||sl<=ton+1e-9)continue;const ss=subsOf(sku);const th=r3(sl-ton);
  row.insertAdjacentHTML('beforeend',`<div class="subs"><span class="t-bad" style="font-size:13px;align-self:center">Thiếu ${num(th)}.</span>${ss.length?ss.map(s=>`<button type="button" data-sub="${esc(s.sku)}" data-ty="${n0(s.tyle||1)}">Thay bằng ${esc(s.sku)} · ${pct(s.tyle)} (tồn ${num(tonOf(s.sku))})</button>`).join('')+(ton>0?`<button type="button" data-split="1">Dùng hết tồn + thay phần thiếu</button>`:''):'<span class="t-mute" style="font-size:13px;align-self:center">Chưa khai báo NVL thay thế (tab Công thức).</span>'}</div>`)}}
function nauSum(){const fe=frm.elements,b=C.bon.find(x=>x.ten===fe.bon.value),lit=+fe.lit.value||0;if(!$('#sum'))return;
  if(!b){$('#sum').innerHTML='<div><b>—</b>Chọn bồn</div>';return}const after=r3(b.level+lit),over=after>n0(b.dungtich)+1e-6;
  $('#sum').innerHTML=`<div><b>${num(r3(b.level))} L</b>Bồn ${esc(b.ten)} đang có</div><div><b>${num(lit)} L</b>Nạp thêm</div><div class="${over?'badv':''}"><b>${num(after)} / ${num(b.dungtich)} L</b>Sau khi nạp${over?' (vượt dung tích)':''}</div><div><b>${fe.ngay.value?dmy(addDays(fe.ngay.value,fe.ngaylm.value)):'—'}</b>Dự kiến sẵn sàng chiết</div>`}
ONOPEN.nau=c=>{if(c.ct)fillFromCt();else addLine('xuat');nauHints();nauSum()};
ONINPUT.nau=e=>{const t=e.target;if(t.name==='ct')fillFromCt();else if(t.name==='lit'&&frm.dataset.auto==='1')fillFromCt();else if(t.closest('.ln'))frm.dataset.auto='0';nauHints();nauSum()};
frm.addEventListener('click',e=>{const b=e.target.closest('[data-sub],[data-split]');if(!b)return;const row=b.closest('.ln'),sku=val(row,'sku'),sl=+val(row,'sl')||0;
  if(b.dataset.sub){const ty=+b.dataset.ty||1;row.querySelector('[name=sku]').value=b.dataset.sub;updLine(row,'sku');row.querySelector('[name=sl]').value=r3(sl*ty)}
  else{const ton=tonOf(sku),ss=subsOf(sku)[0];if(!ss)return;row.querySelector('[name=sl]').value=r3(ton);const nr=addLine('xuat');row.after(nr);nr.querySelector('[name=sku]').value=ss.sku;updLine(nr,'sku');nr.querySelector('[name=sl]').value=r3((sl-ton)*n0(ss.tyle||1))}
  frm.dataset.auto='0';nauHints()});
SUBMIT.nau=async(fd,save)=>{const b=C.bon.find(x=>x.ten===fd.bon),lit=+fd.lit;if(!b)throw'Chọn bồn nạp vào.';if(!(lit>0))throw'Nhập số lít nạp vào bồn.';if(!fd.bia)throw'Điền tên bia.';
  if(b.level+lit>n0(b.dungtich)+1e-6)throw`Vượt dung tích: bồn ${b.ten} có ${num(b.level)} L, chứa tối đa ${num(b.dungtich)} L.`;
  const ls0=lines('xuat'),out=allocOut(ls0),ct=S.congthuc.find(x=>x.id===fd.ct),ts=Date.now();save.disabled=true;
  await S.db.collection('bonlog').add({loai:'nap',ngay:fd.ngay,so:fd.so,bon:b.ten,lit:r3(lit),bia:fd.bia,chuhang:fd.chuhang||'EW',congthuc:ct?.ten||'',ctid:ct?.id||'',ngaylm:+fd.ngaylm||0,ngaysan:addDays(fd.ngay,fd.ngaylm),ghichu:fd.ghichu,ts});
  if(out.length)await saveMany('xuat',out.map((o,i)=>({ngay:fd.ngay,so:fd.so,kh:'Nấu bia',lydo:`Nấu ${fd.bia} – bồn ${b.ten}`,bon:b.ten,sku:o.l.sku,lo:o.lo,nsx:o.nsx,hsd:o.hsd,sl:o.sl,...baseOf(o.l.sku),ts:ts+i+1})));saveCT(fd.bia,lit,+fd.ngaylm||14,ls0,fd)};

// ---------- form: phiếu chiết ----------
FORMS.chiet=c=>{const has=C.bon.filter(b=>b.level>0.5);return`<h2>Phiếu chiết bia từ bồn</h2><div class="f">
  <label>Ngày chiết<input type="date" name="ngay" required value="${todayISO()}"></label><label style="display:none">Số phiếu<input name="so" value="${esc(nextSo('chiet',todayISO()))}"></label>
  <label class="w">Chiết từ bồn<select name="bon">${has.length?bonOpts(c.bon,b=>b.level>0.5):'<option value="">Không có bồn nào đang chứa bia</option>'}</select></label></div>
  <p class="hint" id="chHint" style="margin-top:8px"></p>
  ${block('nhap','Thành phẩm chiết ra (tự nhập vào kho)',2,'SKU | Lô | NSX | Số lượng')}
  <p class="hint" style="margin-top:6px">Lô do bạn điền (nhập NSX là gợi ý L+yymmdd, sửa lại được). Lít chiết = số lượng × dung tích theo Quy cách mã hàng.</p>
  <div class="f" style="margin-top:8px"><label>Lít bia keg lẻ (dư, chưa đủ 1 keg)<input type="number" name="kle" step="any" min="0" placeholder="0"></label><label>Keg lẻ thuộc mã keg<select name="klesku"><option value="">— chọn mã keg —</option></select></label><label>Hao hụt khi chiết (L)<input type="number" name="hao" step="any" min="0" placeholder="0"></label>
  <label style="align-self:end;display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="xong" style="min-height:auto;width:auto"> Chiết xong – phần còn lại trong bồn tính là hao hụt / xả bỏ</label></div>
  <div class="sum" id="sum"></div>${skuList()}<datalist id="chietskus"></datalist>`};
// bồn chứa bia gì -> chỉ cho chiết mã cùng loại bia + cùng chủ hàng (keg / chai / lon)
const ckNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const CK_OWN=[['TOUCAN',/\btoucan\b/],['MÙA EW',/\bmua ew\b/],['MÙA',/\bmua\b/],['WARNING ZONE',/\bwarning zone\b|\bwz\b/],['RV',/\brv\b/]];
const CK_SYN={berry:'berries',berrie:'berries',tao:'apple',dua:'pineapple',thom:'pineapple',ipas:'ipa',pils:'pilsner',pilsener:'pilsner'};
const CK_STOP=new Set('bia beer keg kegs lon chai can cans bottle bottles thung hop x ml l lit east west ew da lat dalat the va loai ban thanh pham tp gia cong toucan mua warning zone wz rv bon chua dan nhan'.split(' '));
const ckTok=s=>{const n=ckNorm(s);return new Set(n.split(' ').filter(w=>w&&!CK_STOP.has(w)&&!/^\d/.test(w)&&!/^(keg|lon|chai|f)\d+/.test(w)&&!/^\d+(ml|l)$/.test(w)).map(w=>CK_SYN[w]||w))};
const ckOwnOf=s=>{const n=' '+ckNorm(s)+' ';for(const[o,re]of CK_OWN)if(re.test(n))return o;return null};
const ckItemOwn=i=>{const g=String(i.giacong||'').trim().toUpperCase();if(g)return g==='MUA'?'MÙA':g==='WZ'?'WARNING ZONE':g;const s=String(i.sku).toUpperCase();
  return s.startsWith('MUA')?'MÙA EW':s.startsWith('TOU')?'TOUCAN':s.startsWith('WZ')?'WARNING ZONE':s.startsWith('RV')?'RV':ckOwnOf(i.ten)||'EW'};
// so khớp tên bia của tank với danh mục (loại bia + chủ hàng)
function bonMatch(b){if(!b)return null;const bias=[...IT.values()].filter(i=>BIA.has(i.nhom));
  for(const cand of [b.me?.bia,b.ghichu,b.ten]){const k=ckTok(cand);if(!k.size)continue;const own=ckOwnOf(cand);
    const sub=bias.filter(i=>{const t=ckTok(i.ten);for(const w of k)if(!t.has(w))return false;return true}),same=sub.filter(i=>ckTok(i.ten).size===k.size);
    const pick=a=>own?a.filter(i=>ckItemOwn(i)===own||(own==='MÙA'&&ckItemOwn(i)==='MÙA EW')):a.filter(i=>ckItemOwn(i)==='EW');let fit=pick(same).length?same:sub;
    let ok=pick(fit);if(!ok.length&&!own)ok=same.length?same:sub;
    if(ok.length){const o=own||ckItemOwn(ok[0]);return{ten:`${cand}${o!=='EW'?` (${o})`:''}`,set:new Set(ok.map(i=>i.sku)),items:ok}}}
  for(const cand of [b.me?.bia,b.ghichu,b.ten]){const own=ckOwnOf(cand);if(!own)continue;const ok=bias.filter(i=>ckItemOwn(i)===own||(own==='MÙA'&&ckItemOwn(i)==='MÙA EW'));
    if(ok.length)return{ten:`bia ${own} (chưa rõ loại trong tên "${cand}")`,set:new Set(ok.map(i=>i.sku)),items:ok}}
  return null}
// mã được chiết từ tank: đúng loại bia của tank, chỉ keg (thành phẩm) hoặc chai/lon bán thành phẩm
function bonAllowed(b){if(!b)return null;if(b.bia&&!b.me?.bia)b={...b,me:{...(b.me||{}),bia:b.bia}};
  const a=bonMatch(b);if(!a)return null;const items=a.items.filter(i=>chietOk(i.sku));return{...a,items,set:new Set(items.map(i=>i.sku))}}
// phiếu chiết: lọc mã được chiết theo tank, gợi ý keg lẻ và mã bán thành phẩm
function chietFilter(){const b=C.bon.find(x=>x.ten===frm.elements.bon?.value),a=bonAllowed(b),dl=$('#chietskus');if(!dl)return;
  const items=(a?a.items:[...IT.values()].filter(i=>BIA.has(i.nhom))).filter(i=>chietOk(i.sku));
  setDL(dl,items.map(i=>`<option value="${esc(i.sku)}">${esc(i.ten)}</option>`).join(''));
  frm.querySelectorAll('#L-nhap [name=sku]').forEach(x=>x.setAttribute('list','chietskus'));
  $('#chHint').innerHTML=!b?'':a?`Bồn <b>${esc(b.ten)}</b> đang chứa <b>${esc(a.ten)}</b> → chỉ chiết được: ${items.map(i=>`<b>${esc(i.sku)}</b>`).join(', ')}`:`Chưa xác định được bồn ${esc(b.ten)} chứa bia gì (đặt tên bồn theo loại bia hoặc ghi tên bia ở phiếu nấu), nên hiện tất cả mã bia.`;
  if(a)for(const l of lines('nhap'))if(IT.get(l.sku)&&!a.set.has(l.sku))bad(l,`Bồn ${b.ten} chứa ${a.ten}, không chiết được mã này`)
  // mã keg cho phần keg lẻ
  {const s=frm.elements.klesku;if(s){
  const inl=lines('nhap').map(l=>l.sku).filter(x=>isKeg(x)),pool=[...new Set([...inl,...(a?a.items:[...IT.values()]).map(i=>i.sku||i).filter(x=>isKeg(x))])];
  const cur=s.value;s.innerHTML='<option value="">— chọn mã keg —</option>'+pool.map(x=>`<option value="${esc(x)}">${esc(x)} · ${esc(IT.get(x)?.ten||'')}</option>`).join('');
  s.value=pool.includes(cur)?cur:(inl[0]||'')}}
  // gợi ý / tạo nhanh mã bán thành phẩm chai/lon
  {
  const hint=$('#chHint');
  if(!$('#btpmk')&&hint)hint.insertAdjacentHTML('afterend',`<div id="btpmk" class="btpmk"><span><b>Chiết keg</b> → nhập kho thành phẩm. <b>Chiết chai/lon</b> → nhập <b>bán thành phẩm</b> (chưa dán nhãn), không tính vào thành phẩm.</span>
    <span class="btpmk-r">Chưa có mã chai/lon cho bia này? <input id="btpName" placeholder="Tên bia" style="width:12em"><select id="btpPack">${['Chai 330ml','Chai 500ml','Chai 250ml','Lon 330ml','Lon 500ml','Lon 250ml'].map(x=>`<option>${x}</option>`).join('')}</select><button type="button" id="btpMake">Tạo mã bán thành phẩm</button></span></div>`);
  const nm=$('#btpName');if(nm&&!nm.dataset.touched)nm.value=b?.bia||b?.me?.bia||'';
  const btps=[...dl.options].filter(o=>isBTP(o.value)).map(o=>o.value);
  if(hint&&b)hint.insertAdjacentHTML('beforeend',btps.length?` <br>Mã bán thành phẩm chai/lon: ${btps.map(x=>`<b>${esc(x)}</b>`).join(', ')}`:' <br><span class="t-soon">Chưa có mã bán thành phẩm chai/lon cho bia này, tạo ở ô bên dưới nếu chiết chai/lon.</span>')}}
function chietCalc(){const fe=frm.elements,b=C.bon.find(x=>x.ten===fe.bon.value),ls=lines('nhap'),lit=r3(ls.reduce((s,l)=>s+litre(l.sku)*l.sl,0));
  const lv=b?b.level:0,kle=+(fe.kle?.value)||0,hao=fe.xong.checked?Math.max(0,r3(lv-lit-kle)):(+fe.hao.value||0);return{b,ls,lit,kle,hao,con:r3(lv-lit-kle-hao)}}
function chietSum(){const c=chietCalc();if(!c.b){$('#sum').innerHTML='';return}
  $('#sum').innerHTML=`<div><b>${num(r3(c.b.level))} L</b>Bồn ${esc(c.b.ten)} đang có</div><div><b>${num(c.lit)} L</b>Chiết ra</div><div><b>${num(c.kle||0)} L</b>Keg lẻ</div><div><b>${num(c.hao)} L</b>Hao hụt / xả${c.b.level?` (${(c.hao/c.b.level*100).toFixed(1)}%)`:''}</div><div class="${c.con<-1e-6?'badv':''}"><b>${num(c.con)} L</b>Còn lại trong bồn</div>`}
ONOPEN.chiet=()=>{chietFilter();chietSum()};ONINPUT.chiet=()=>{chietFilter();chietSum()};
async function chietSave(fd,save){const c=chietCalc();if(!c.b)throw'Chọn bồn.';if(!c.ls.length)throw'Thêm ít nhất 1 dòng thành phẩm.';let er=false;
  for(const l of c.ls){if(!IT.get(l.sku))er=bad(l,'Mã chưa có trong danh mục');else if(!(l.sl>0))er=bad(l,'Số lượng phải > 0');else if(!litre(l.sku))er=bad(l,'Chưa rõ dung tích: sửa Quy cách mã hàng (vd 20L, 330ml x 24)');else if(isBia(l.sku)&&!l.lo)er=bad(l,'Điền số lô')}
  {const a=bonAllowed(c.b);if(a)for(const l of c.ls)if(IT.get(l.sku)&&!a.set.has(l.sku))er=bad(l,`Bồn ${c.b.ten} chứa ${a.ten}, không chiết được mã này`)}
  if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';if(c.kle>0&&!isKeg(fd.klesku))throw'Chọn mã keg cho phần bia keg lẻ.';if(c.con<-1e-6)throw`Chiết ${num(c.lit)} L + keg lẻ ${num(c.kle)} L + hao ${num(c.hao)} L vượt lượng trong bồn (${num(c.b.level)} L).`;
  const ts=Date.now();save.disabled=true;
  await saveMany('nhap',c.ls.map((l,i)=>({ngay:fd.ngay,so:fd.so,tu:`Bồn ${c.b.ten}`,bon:c.b.ten,me:c.b.me?.so||'',sku:l.sku,lo:l.lo||null,nsx:l.nsx||null,hsd:l.hsd||null,sl:l.sl,...baseOf(l.sku),ts:ts+i})));
  if(c.hao>0)await S.db.collection('bonlog').add({loai:'hao',ngay:fd.ngay,so:fd.so,bon:c.b.ten,lit:c.hao,ghichu:fd.xong?'Xả bồn sau khi chiết xong':'Hao hụt khi chiết',ts:ts+99});
  if(c.kle>0){const ma=nextKL(fd.ngay),L0=c.ls.find(l=>l.sku===fd.klesku)||c.ls.find(l=>l.lo)||c.ls[0];
    await S.db.collection('kegle').add({ma,ngay:fd.ngay,so:fd.so,bon:c.b.ten,sku:fd.klesku,lo:L0?.lo||null,nsx:L0?.nsx||null,hsd:L0?.hsd||null,lit:r3(c.kle),nguon:`Chiết bồn ${c.b.ten}`,ts:ts+98});
    await S.db.collection('bonlog').add({loai:'kegle',ngay:fd.ngay,so:fd.so,bon:c.b.ten,lit:r3(c.kle),ghichu:`Keg lẻ ${ma}`,ts:ts+97})}
  return`Đã lưu phiếu chiết <b>${esc(fd.so)}</b>. <button class="b-pdf" data-pdf="${esc(fd.so)}" style="min-height:34px;margin-left:8px">Tải phiếu chiết PDF</button>`};
SUBMIT.chiet=async(fd,save)=>{let er=false;for(const l of lines('nhap'))if(IT.get(l.sku)&&!chietOk(l.sku))er=bad(l,'Chiết từ tank chỉ ra keg (thành phẩm) hoặc chai/lon bán thành phẩm. Thùng chai/lon thành phẩm nhập bằng phiếu nhập sau khi dán nhãn.');
  if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';const r=await chietSave(fd,save);if(fd.xong)autoArchive(fd.bon);return r};
// chiết xong (bồn về 0) thì tự lưu trữ mẻ của tank
function autoArchive(ten){(async()=>{for(let i=0;i<25;i++){await new Promise(z=>setTimeout(z,400));const b=C.bon.find(x=>x.ten===ten);
    if(b&&b.level<=0.5){try{await archiveTank(ten,true);$('#msg').insertAdjacentHTML('beforeend',`<br>Tank <b>${esc(ten)}</b> đã chiết xong, mẻ được chuyển vào Lưu trữ.`)}catch(e){msg('Không lưu trữ được mẻ: '+(e?.message||e))}return}}})()}

// ---------- phiếu chiết PDF ----------
function loadPDF(){return window.html2pdf?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function chietHTML(so){const rows=S.nhap.filter(r=>r.so===so&&r.bon).sort((a,b)=>(a.ts||0)-(b.ts||0));if(!rows.length)return null;
  const r0=rows[0],b=C.bon.find(x=>x.ten===r0.bon),nap=S.bonlog.find(l=>l.loai==='nap'&&l.so===r0.me),hao=S.bonlog.filter(l=>l.so===so&&l.loai==='hao').reduce((s,l)=>s+n0(l.lit),0);
  const ev=b?.ev.filter(e=>e.so===so).pop(),lit=r3(rows.reduce((s,r)=>s+litre(r.sku)*n0(r.sl),0)),con=ev?ev.lv:null,truoc=con!=null?r3(con+lit+hao+S.bonlog.filter(l=>l.so===so&&l.loai==='kegle').reduce((s,l)=>s+n0(l.lit),0)):null;
  const td='border:1px solid #999;padding:5px 6px;font-size:12px',th=td+';background:#eee;font-weight:600';
  return`<div class="pdfdoc" style="color-scheme:light;font-family:Barlow,Arial,sans-serif;color:#111;background:#fff;width:720px;padding:8px 10px">
  <div style="display:flex;justify-content:space-between;font-size:12px"><b>KHO EWB</b><span>Số: <b>${esc(so)}</b></span></div>
  <h1 style="text-align:center;font:700 26px 'Barlow Condensed',Arial,sans-serif;margin:14px 0 2px">PHIẾU CHIẾT BIA TỪ BỒN</h1>
  <p style="text-align:center;margin:0 0 14px;font-size:13px">Ngày ${dmy(r0.ngay)}</p>
  <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:13px"><tr><td style="padding:3px 0;width:50%">Bồn: <b>${esc(r0.bon)}</b>${b?` (dung tích ${num(b.dungtich)} L)`:''}</td><td>Mẻ nấu: <b>${esc(r0.me||'—')}</b></td></tr>
  <tr><td style="padding:3px 0">Loại bia: <b>${esc(nap?.bia||'—')}</b></td><td>Ngày nạp bồn: ${nap?dmy(nap.ngay):'—'}</td></tr></table>
  <table style="width:100%;border-collapse:collapse"><thead><tr>${['STT','Mã SKU','Tên hàng','Lô','NSX','HSD','SL','ĐVT','Lít'].map(h=>`<th style="${th}">${h}</th>`).join('')}</tr></thead><tbody>
  ${rows.map((r,i)=>`<tr><td style="${td};text-align:center">${i+1}</td><td style="${td}">${esc(r.sku)}</td><td style="${td}">${esc(IT.get(r.sku)?.ten||r.ten||'')}</td><td style="${td}">${esc(r.lo||'')}</td><td style="${td}">${dmy(r.nsx)}</td><td style="${td}">${dmy(r.hsd)}</td><td style="${td};text-align:right"><b>${num(r.sl)}</b></td><td style="${td}">${esc(IT.get(r.sku)?.dvt||r.dvt||'')}</td><td style="${td};text-align:right">${num(r3(litre(r.sku)*n0(r.sl)))}</td></tr>`).join('')}
  <tr><td colspan="8" style="${th};text-align:right">Tổng lít chiết ra</td><td style="${th};text-align:right">${num(lit)}</td></tr></tbody></table>
  <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:13px"><tr>
  <td style="${td}">Bồn trước khi chiết<br><b style="font-size:15px">${truoc!=null?num(truoc)+' L':'—'}</b></td><td style="${td}">Chiết ra<br><b style="font-size:15px">${num(lit)} L</b></td>
  <td style="${td}">Hao hụt / xả<br><b style="font-size:15px">${num(r3(hao))} L</b></td><td style="${td}">Còn lại trong bồn<br><b style="font-size:15px">${con!=null?num(con)+' L':'—'}</b></td></tr></table>
  <table style="width:100%;margin-top:28px;text-align:center;font-size:13px"><tr><td><b>Người lập phiếu</b><br><i style="font-size:11px">(ký, ghi rõ họ tên)</i></td><td><b>Tổ trưởng chiết</b><br><i style="font-size:11px">(ký, ghi rõ họ tên)</i></td><td><b>Thủ kho</b><br><i style="font-size:11px">(ký, ghi rõ họ tên)</i></td></tr><tr><td style="height:80px"></td><td></td><td></td></tr></table>
  <p style="font-size:10px;color:#777;margin-top:10px">In lúc ${new Date().toLocaleString('vi-VN')}</p></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-pdf]');if(!b)return;const so=b.dataset.pdf,h=chietHTML(so);
  if(!h){msg(`Chưa thấy dữ liệu phiếu ${so}, chờ vài giây rồi bấm lại.`);return}
  const t=b.textContent;b.disabled=true;b.textContent='Đang tạo PDF…';
  const box=document.createElement('div');box.style.cssText='position:absolute;left:0;top:0;width:740px;z-index:-1;pointer-events:none';box.innerHTML=h;document.body.appendChild(box);
  try{await loadPDF();const sx=scrollX,sy=scrollY;scrollTo(0,0);
    const blob=await html2pdf().set({margin:[10,10,10,10],image:{type:'jpeg',quality:.82},html2canvas:{scale:1.6,backgroundColor:'#ffffff',scrollX:0,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait',compress:true}}).from(box.firstElementChild).outputPdf('blob');
    scrollTo(sx,sy);
    const fn=`PhieuChiet_${so}.pdf`;
    if(S.dl)await S.dl.save({filename:fn,data:blob});else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;a.click()}}
  catch(x){if(x?.code!=='declined')msg('Không tạo được PDF: '+(x?.message||x))}
  box.remove();if(b.isConnected){b.disabled=false;b.textContent=t}});

// ---------- form: công thức ----------
FORMS.ct=c=>{const x=S.congthuc.find(r=>r.id===(c.id||c.copy));return`<h2>${c.id?'Sửa công thức':'Công thức nấu bia'}</h2><div class="f">
  <label>Tên công thức<input name="ten" required value="${esc(x?(c.copy?x.ten+' (bản sao)':x.ten):'')}" placeholder="VD: Pale Ale 4500L"></label>
  <label>Tên bia<input name="bia" value="${esc(x?.bia||'')}" placeholder="VD: East West Pale Ale"></label>
  <label>Mẻ chuẩn (L)<input type="number" name="batch" min="1" required value="${esc(x?.batch||4500)}"></label>
  <label>Số ngày lên men / ủ<input type="number" name="ngaylm" min="0" value="${esc(x?.ngaylm??14)}"></label>
  <label class="w">Ghi chú<input name="ghichu" value="${esc(x?.ghichu||'')}"></label></div>
  <p class="hint" style="margin-top:10px">Định mức cho 1 mẻ chuẩn, chia theo 6 nhóm. Ô mã NVL ở mỗi nhóm chỉ gợi ý NVL thuộc nhóm đó.</p>
  <div class="cats">${CAT.map((c,i)=>`<div class="cat ${CATK[i]}">${block('c'+i,c,0)}</div>`).join('')}</div>
  <details class="paste"><summary>Dán nhiều dòng từ Excel</summary><p class="note" style="margin:4px 0">Copy 2 cột <b>SKU | Số lượng</b>, hệ thống tự xếp vào đúng nhóm.</p><textarea id="pasteTx" spellcheck="false" placeholder="MAL00001&#9;850"></textarea><button type="button" id="pasteBtn">Đưa vào công thức</button></details>
  ${CAT.map((c,i)=>{const its=[...IT.values()].filter(x=>!BIA.has(x.nhom)&&catOf(x.sku)===c);return`<datalist id="dl-c${i}">${its.map(x=>`<option value="${esc(x.sku)}">${esc(x.ten)} · tồn ${num(tonOf(x.sku))}</option>`).join('')}</datalist>`}).join('')}${skuList()}`};
ONOPEN.ct=c=>{const x=S.congthuc.find(r=>r.id===(c.id||c.copy));for(const n of x?.nvl||[]){const row=addLine('c'+CAT.indexOf(catOfN(n)));row.querySelector('[name=sku]').value=n.sku;row.querySelector('[name=sl]').value=n.sl;updLine(row,'sku')}
  CAT.forEach((c,i)=>{if(!$('#L-c'+i).children.length)addLine('c'+i)})};
SUBMIT.ct=async fd=>{const ls=CAT.flatMap((c,i)=>lines('c'+i).map(l=>({...l,cat:c})));let er=false;const seen=new Set();
  for(const l of ls){if(!IT.get(l.sku))er=bad(l,'Mã chưa có trong danh mục');else if(!(l.sl>0))er=bad(l,'Định mức phải > 0');else if(seen.has(l.sku))er=bad(l,'Trùng mã, gộp lại 1 dòng');seen.add(l.sku)}
  if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';if(!ls.length)throw'Thêm ít nhất 1 NVL.';if(!(+fd.batch>0))throw'Nhập mẻ chuẩn (L).';
  const doc={ten:fd.ten,bia:fd.bia,batch:+fd.batch,ngaylm:+fd.ngaylm||0,ghichu:fd.ghichu,nvl:ls.map(l=>({sku:l.sku,sl:l.sl,cat:l.cat})),ts:Date.now()};
  if(CTX.id)await S.db.collection('congthuc').doc(CTX.id).set(doc);else{const r=await S.db.collection('congthuc').add(doc);F.ct=r.id}};

// ---------- form: NVL thay thế ----------
FORMS.tt=c=>{const x=S.thaythe.find(r=>r.id===c.id);return`<h2>NVL thay thế</h2><div class="f">
  <label class="w">NVL chính<input name="chinh" list="skus" required value="${esc(x?.sku||c.sku||'')}" ${x?'readonly':''} autocomplete="off"></label><p class="hint" id="info">${esc(IT.get(x?.sku)?.ten||'')}</p>
  <label class="w">Ghi chú<input name="ghichu" value="${esc(x?.ghichu||'')}" placeholder="VD: chỉ dùng cho bia Pale Ale"></label></div>
  ${block('tt','Có thể thay bằng (theo thứ tự ưu tiên)',0)}<p class="hint" style="margin-top:6px">Tỷ lệ %: lượng NVL thay thế so với NVL chính. Ví dụ 100 = thay 1:1, 120 = cần nhiều hơn 20%, 80 = cần ít hơn 20%. Bỏ trống = 100%.</p>${skuList()}`};
ONOPEN.tt=c=>{const x=S.thaythe.find(r=>r.id===c.id);for(const s of x?.ds||[]){const row=addLine('tt');row.querySelector('[name=sku]').value=s.sku;row.querySelector('[name=sl]').value=r3(n0(s.tyle||1)*100);updLine(row,'sku')}if(!x?.ds?.length){addLine('tt');addLine('tt')}};
ONINPUT.tt=e=>{if(e.target.name==='chinh'){const it=IT.get(e.target.value.trim());$('#info').textContent=it?`${it.ten} · tồn ${num(tonOf(it.sku))} ${it.dvt||''}`:''}};
SUBMIT.tt=async fd=>{const sku=fd.chinh;if(!IT.get(sku))throw'NVL chính chưa có trong danh mục.';const ls=lines('tt');let er=false;
  for(const l of ls){if(!IT.get(l.sku))er=bad(l,'Mã chưa có trong danh mục');else if(l.sku===sku)er=bad(l,'Trùng NVL chính');else if(l.raw&&!(l.sl>0))er=bad(l,'Tỷ lệ % phải > 0')}
  if(er)throw'Có dòng bị lỗi (chữ đỏ dưới dòng).';if(!ls.length)throw'Thêm ít nhất 1 NVL thay thế.';
  await S.db.collection('thaythe').doc(sid(sku)).set({sku,ghichu:fd.ghichu,ds:ls.map(l=>({sku:l.sku,tyle:l.sl?r3(l.sl/100):1}))})};

