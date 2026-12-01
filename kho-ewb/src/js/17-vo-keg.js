// ================= QUẢN LÝ VỎ KEG (keg rỗng) =================
try{
PRE.vokeg='VK';
const VKZ=[20,30,50],VKI=/^(nấu bia|dán nhãn|keg lẻ|san bia|hủy hàng)$/i;
const vkSize=sku=>{if(!isKeg(sku)||!isEWc(sku))return null;const l=Math.round(litre(sku));return VKZ.includes(l)?l:null};
const vkZ=()=>({20:0,30:0,50:0}),vkSum=o=>VKZ.reduce((a,s)=>a+o[s],0);
const VKL={nhan:'Nhận vỏ từ khách',tra:'Trả / chuyển vỏ đi',nhap:'Nhập vỏ (tồn đầu / mua mới)',khdau:'Khai báo khách đang giữ (đầu kỳ)',huy:'Thanh lý vỏ hỏng',sua:'Vỏ hỏng đã sửa xong'};
function vkCalc(){const rong=vkZ(),hong=vkZ(),day=vkZ(),kh=new Map(),ko=n=>{const k=String(n||'').trim();const key=k.toLowerCase();if(!kh.has(key))kh.set(key,{ten:k,v:vkZ(),last:null,lastNhan:null});return kh.get(key)};
  for(const a of C.sk.values()){const s=vkSize(a.sku);if(s&&a.t>0)day[s]+=a.t}
  for(const r of S.xuat){const s=vkSize(r.sku);if(!s)continue;const k=String(r.kh||'').trim();if(!k||VKI.test(k))continue;const o=ko(k);o.v[s]+=n0(r.sl);if(!o.last||(r.ngay||'')>o.last)o.last=r.ngay}
  for(const r of S.nhap){const s=vkSize(r.sku);if(s&&r.bon)rong[s]-=n0(r.sl)}
  for(const p of S.san){for(const o of p.ra||[]){const s=vkSize(o.sku);if(s)rong[s]-=n0(o.sl)}for(const v of p.vao||[]){const s=vkSize(v.sku);if(s)rong[s]+=n0(v.sl)}}
  for(const r of S.huy){if(r.makl)continue;const s=vkSize(r.sku);if(s)rong[s]+=n0(r.sl)}
  for(const d of S.vokeg||[])for(const s of VKZ){const g=n0(d['s'+s]),h=n0(d['h'+s]);
    if(d.loai==='nhan'){rong[s]+=g;hong[s]+=h;const o=ko(d.kh);o.v[s]-=g+h;if(!o.lastNhan||(d.ngay||'')>o.lastNhan)o.lastNhan=d.ngay}
    else if(d.loai==='tra')rong[s]-=g;else if(d.loai==='nhap')rong[s]+=g;else if(d.loai==='khdau')ko(d.kh).v[s]+=g;
    else if(d.loai==='huy')hong[s]-=g;else if(d.loai==='sua'){hong[s]-=g;rong[s]+=g}}
  const khs=[...kh.values()].filter(o=>VKZ.some(s=>o.v[s]!==0)).sort((a,b)=>vkSum(b.v)-vkSum(a.v));const ok=vkZ();for(const o of khs)for(const s of VKZ)ok[s]+=o.v[s];
  return{rong,hong,day,ok,khs}}
V['vo-keg']=()=>{const c=vkCalc(),w=S.write&&S.db,cell=(v,neg)=>`<td class="n"${v<0?' style="color:var(--bad);font-weight:700"':''}>${num(v)}</td>`;
  const rows=[['Rỗng trong kho',c.rong],['Đầy trong kho (bia)',c.day],['Đang ở khách',c.ok],['Hỏng chờ sửa',c.hong]],tot=vkZ();rows.forEach(([,o])=>VKZ.forEach(s=>tot[s]+=o[s]));
  const old=c.khs.filter(o=>vkSum(o.v)>0&&o.last&&-days(o.last)>30);
  let h=`<div class="bar"><h2>Quản lý vỏ keg</h2>${w?`<button class="pri" data-new="vokeg" data-loai="nhan">+ Nhận vỏ từ khách</button><button data-new="vokeg" data-loai="tra">Trả / chuyển vỏ</button><button data-new="vokeg" data-loai="nhap">Nhập vỏ</button><button data-new="vokeg" data-loai="khdau">Khách giữ đầu kỳ</button><button data-new="vokeg" data-loai="huy">Vỏ hỏng</button>`:''}</div>
  <p class="note">Tự tính từ phiếu: <b>xuất keg cho khách</b> → khách giữ thêm vỏ · <b>chiết / san ra keg</b> → dùng vỏ rỗng · <b>san đi, hủy bia keg</b> → trả lại vỏ rỗng. Bạn chỉ cần lập phiếu <b>Nhận vỏ</b> khi khách trả, và <b>Trả / chuyển vỏ</b> khi gửi vỏ đi (vd gửi CBB chiết). Chỉ tính keg EW 20/30/50 L.</p>
  ${VKZ.some(s=>c.rong[s]<0)?`<div class="msg" style="border-left-color:var(--bad)">Vỏ rỗng đang <b class="t-bad">âm</b>: chưa khai báo số vỏ rỗng ban đầu. Bấm <b>Nhập vỏ</b> để nhập số vỏ rỗng hiện có (đếm thực tế), và <b>Khách giữ đầu kỳ</b> cho số vỏ khách đang giữ trước khi dùng trang.</div>`:''}
  <div class="scroll" style="max-width:720px"><table><thead><tr><th>Vỏ keg</th>${VKZ.map(s=>`<th class="n">Keg ${s}L</th>`).join('')}<th class="n">Tổng</th></tr></thead><tbody>
  ${rows.map(([t,o])=>`<tr><td>${t}</td>${VKZ.map(s=>cell(o[s])).join('')}${cell(vkSum(o))}</tr>`).join('')}</tbody>
  <tfoot><tr><td>Tổng vỏ đang có</td>${VKZ.map(s=>`<td class="n">${num(tot[s])}</td>`).join('')}<td class="n">${num(vkSum(tot))}</td></tr></tfoot></table></div>
  <div class="bar" style="margin-top:24px"><h2>Khách đang giữ vỏ</h2></div>
  ${old.length?`<p class="note"><b class="t-soon">${old.length} khách giữ vỏ quá 30 ngày</b> kể từ lần xuất gần nhất: ${old.map(o=>esc(o.ten)).join(', ')}.</p>`:''}
  ${table([{h:'Khách hàng',f:r=>r.ten},...VKZ.map(s=>({h:`Keg ${s}L`,n:1,html:r=>r.v[s]<0?`<span class="t-bad">${num(r.v[s])}</span>`:num(r.v[s])})),{h:'Tổng',n:1,html:r=>`<b>${num(vkSum(r.v))}</b>`},
    {h:'Xuất gần nhất',d:1,f:r=>dmy(r.last)},{h:'Số ngày',n:1,html:r=>{const d=r.last?-days(r.last):null;return d===null?'':d>30?`<b class="t-soon">${d}</b>`:num(d)}},{h:'Nhận vỏ gần nhất',d:1,f:r=>dmy(r.lastNhan)},
    ...(w?[{h:'',html:r=>vkSum(r.v)>0?`<div class="act"><button class="b-edit" data-new="vokeg" data-loai="nhan" data-kh="${esc(r.ten)}">Nhận vỏ</button></div>`:''}]:[])],c.khs)}
  <p class="note" style="margin-top:6px">Số âm = khách trả nhiều hơn số đã xuất trên sổ (vỏ khách giữ từ trước khi dùng trang). Dùng "Khách giữ đầu kỳ" để khai báo.</p>
  <div class="bar" style="margin-top:24px"><h2>Phiếu vỏ keg</h2></div>
  ${table([{h:'Ngày',d:1,f:r=>dmy(r.ngay)},{h:'Số phiếu',f:r=>r.so||''},{h:'Loại',html:r=>tag([VKL[r.loai]||r.loai,r.loai==='nhan'?'t-ok':r.loai==='huy'?'t-bad':'t-mute'])},{h:'Khách / nơi nhận',f:r=>r.kh||''},
    ...VKZ.map(s=>({h:`${s}L`,n:1,f:r=>n0(r['s'+s])+n0(r['h'+s])||''})),{h:'Trong đó hỏng',f:r=>VKZ.filter(s=>n0(r['h'+s])).map(s=>`${n0(r['h'+s])}×${s}L`).join(', ')},{h:'Ghi chú',f:r=>r.ghichu||''},
    ...(w?[{h:'',html:r=>`<div class="act"><button class="del b-del" data-del="vokeg" data-id="${esc(r.id)}">Xóa</button></div>`}]:[])],[...(S.vokeg||[])].sort((a,b)=>(b.ngay||'').localeCompare(a.ngay||'')||(b.ts||0)-(a.ts||0)))}`;
  return h};
FORMS.vokeg=c=>{const l=c.loai||'nhan',v=vkCalc(),khs=[...new Set([...v.khs.map(o=>o.ten),...KH,...S.xuat.map(r=>r.kh).filter(Boolean)])].filter(k=>!VKI.test(k));
  return`<h2>Phiếu vỏ keg</h2><div class="f">
  <label>Loại<select name="loai">${Object.entries(VKL).map(([k,t])=>`<option value="${k}" ${k===l?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>Ngày<input type="date" name="ngay" value="${todayISO()}" required></label>
  <label>Số phiếu<input name="so" value="${esc(nextSo('vokeg',todayISO()))}"></label>
  <label id="vkKhL">Khách hàng / nơi nhận<input name="kh" list="vkkhs" value="${esc(c.kh||'')}" autocomplete="off"></label>
  <p class="hint" id="vkInfo"></p>
  ${VKZ.map(s=>`<label>Keg ${s}L <span class="vkg">(tốt)</span><input type="number" name="s${s}" min="0" step="1"></label>`).join('')}
  ${VKZ.map(s=>`<label class="vkh">Keg ${s}L hỏng<input type="number" name="h${s}" min="0" step="1"></label>`).join('')}
  <label class="w">Ghi chú<input name="ghichu" placeholder="VD: gửi CBB chiết bia, vỏ móp…"></label></div><datalist id="vkkhs">${khs.map(k=>`<option value="${esc(k)}">`).join('')}</datalist>`};
function vkForm(){const fe=frm.elements,l=fe.loai.value,v=vkCalc(),o=v.khs.find(x=>x.ten.toLowerCase()===fe.kh.value.trim().toLowerCase());
  frm.querySelectorAll('.vkh').forEach(e=>e.style.display=l==='nhan'?'':'none');frm.querySelectorAll('.vkg').forEach(e=>e.style.display=l==='nhan'?'':'none');
  $('#vkKhL').style.display=['nhan','tra','khdau'].includes(l)?'':'none';
  $('#vkInfo').innerHTML=l==='nhan'?(o?`${esc(o.ten)} đang giữ theo sổ: ${VKZ.map(s=>`<b>${num(o.v[s])}</b> keg ${s}L`).join(' · ')}`:'Chọn khách để xem số vỏ đang giữ.'):
    l==='huy'||l==='sua'?`Vỏ hỏng hiện có: ${VKZ.map(s=>`<b>${num(v.hong[s])}</b>×${s}L`).join(' · ')}`:`Vỏ rỗng trong kho: ${VKZ.map(s=>`<b>${num(v.rong[s])}</b>×${s}L`).join(' · ')}`}
ONOPEN.vokeg=()=>vkForm();ONINPUT.vokeg=()=>vkForm();
SUBMIT.vokeg=async fd=>{const l=fd.loai,d={loai:l,ngay:fd.ngay,so:fd.so,kh:['nhan','tra','khdau'].includes(l)?fd.kh:'',ghichu:fd.ghichu||'',ts:Date.now()};let t=0;
  for(const s of VKZ){d['s'+s]=Math.max(0,Math.round(+fd['s'+s]||0));d['h'+s]=l==='nhan'?Math.max(0,Math.round(+fd['h'+s]||0)):0;t+=d['s'+s]+d['h'+s]}
  if(!t)throw'Nhập số vỏ.';if(['nhan','khdau'].includes(l)&&!d.kh)throw'Điền tên khách.';if(l==='tra'&&!d.kh)throw'Điền nơi nhận vỏ (vd CBB).';
  await S.db.collection('vokeg').add(d);return`Đã lưu phiếu vỏ keg <b>${esc(fd.so)}</b>.`};
document.querySelector('#tabs [data-v="huy"]')?.insertAdjacentHTML('afterend','<button data-v="vo-keg">Vỏ keg</button>');
}catch(err){console.error('vo keg addon',err)}
