// ---------- PDF tồn bia theo ngày ----------
F.pdfday=todayISO();
function dayAcc(day){const acc=new Map(),g=s=>{if(!acc.has(s))acc.set(s,{dau:0,n:0,x:0});return acc.get(s)},put=(sku,ngay,q)=>{if(!ngay||ngay>day)return;const a=g(sku);if(ngay<day)a.dau+=q;else if(q>0)a.n+=q;else a.x-=q};
  for(const r of S.nhap)put(r.sku,r.ngay,n0(r.sl));for(const r of S.xuat)put(r.sku,r.ngay,-n0(r.sl));for(const r of S.huy)if(!r.makl)put(r.sku,r.ngay,-n0(r.sl));
  for(const p of S.san){for(const o of p.ra||[])put(o.sku,p.ngay,n0(o.sl));for(const v of p.vao||[])put(v.sku,p.ngay,-n0(v.sl))}
  return acc}
// ---------- báo cáo tồn (PDF + Excel): bia thành phẩm + bán thành phẩm + keg lẻ; NVL ----------
const isEWc=sku=>{const c=chu(sku);return c==='EW'||c==='MÙA EW'};
function stockRows(day,bia,btp){const acc=dayAcc(day);
  return[...IT.values()].filter(i=>i.nhom&&BIA.has(i.nhom)===bia&&(!bia||isEWc(i.sku))&&(!bia||!!btp===isBTPItem(i))&&(!F.nhom||i.nhom===F.nhom)&&(bia||!F.chu||chu(i.sku)===F.chu)&&match(i,i.sku,i.ten))
    .map(i=>{const a=acc.get(i.sku)||{dau:0,n:0,x:0};return{i,dau:r3(a.dau),n:r3(a.n),x:r3(a.x),t:r3(a.dau+a.n-a.x)}}).filter(r=>r.dau||r.n||r.x||r.t)
    .sort((a,b)=>String(a.i.nhom).localeCompare(String(b.i.nhom),'vi')||a.i.sku.localeCompare(b.i.sku))}
const tbKind=v=>v<10?'bad':v<40?'soon':'ok',TBF={bad:['#FDE2DD','#B3261E'],soon:['#FFF1CC','#8A5A00'],ok:['#E6F2DC','#2F6B12'],neg:['#FDE2DD','#B3261E']};
const isN=(s,i)=>s.nc?s.nc.includes(i):i>=s.num;
const ordS=a=>a.sort((x,y)=>parseInt(x.name)-parseInt(y.name));
function repSpec(kind,day){const prev=addDays(day,-1),bia=kind==='bia',S1=stockRows(day,bia);
  const stock={name:bia?'1. BIA THÀNH PHẨM TRONG KHO':'NGUYÊN VẬT LIỆU',head:['STT','Mã SKU','Tên hàng','ĐVT','Nhóm','Tồn đầu','Tổng nhập','Tổng xuất','Tồn hiện tại'],pw:['32px','76px','','40px','62px','62px','62px','62px','70px'],xw:[6,13,46,8,13,11,11,11,13],
    num:5,sum:[5,6,7,8],color:8,rows:S1.map((r,n)=>[n+1,r.i.sku,r.i.ten,r.i.dvt||'',r.i.nhom,r.dau,r.n,r.x,r.t]),ck:bia?v=>tbKind(v):v=>v<=0?'neg':null};
  const hsdMin=sku=>{const h=C.lots.filter(l=>l.sku===sku&&l.t>0&&l.hsd).map(l=>l.hsd).sort()[0];return h?dmy(h):''};
  const stockB=(name,rs,col)=>({name,unit:'loại',head:['STT','Mã SKU','Tên hàng','HSD gần nhất','Tồn đầu','Tổng nhập','Tổng xuất','Tồn hiện tại','ĐVT'],pw:['32px','76px','','70px','58px','58px','58px','66px','44px'],xw:[6,13,46,13,11,11,11,13,9],
    num:99,nc:[4,5,6,7],sum:col?[4,5,6,7]:[],color:col?7:null,ck:v=>tbKind(v),rows:rs.map((r,n)=>[n+1,r.i.sku,r.i.ten,hsdMin(r.i.sku),r.dau,r.n,r.x,r.t,r.i.dvt||''])});
  if(!bia){const ORD=['Malt','HOP','Men','Hương','Phụ gia','Muối','Nước ép','Hóa chất','Bao Bì'],gs=[...new Set(S1.map(r=>r.i.nhom))].sort((a,b)=>((ORD.indexOf(a)+1)||99)-((ORD.indexOf(b)+1)||99)||a.localeCompare(b,'vi'));
    const secs=gs.map((g,k)=>{const rs=S1.filter(r=>r.i.nhom===g);return{...stock,sum:[],name:`${k+1}. ${String(g).toUpperCase()}`,head:['STT','Mã SKU','Tên hàng','ĐVT','Chủ hàng','Tồn đầu','Tổng nhập','Tổng xuất','Tồn hiện tại'],rows:rs.map((r,n)=>[n+1,r.i.sku,r.i.ten,r.i.dvt||'',chu(r.i.sku),r.dau,r.n,r.x,r.t])}});
    return{title:`BÁO CÁO TỒN KHO NGUYÊN VẬT LIỆU NGÀY ${dmy(day)}`,sub:`Kho EWB · Tồn đầu = tồn cuối ngày ${dmy(prev)} · Nhập/xuất tính trong ngày ${dmy(day)}${F.nhom?' · Nhóm '+F.nhom:''}${F.chu?' · Chủ hàng '+F.chu:''} · ${gs.length} nhóm, ${S1.length} mã`,file:`TonNVL_${day}`,sheet:'TỒN NVL',sections:secs.length?secs:[stock]}}
  const ownOf=s=>ckOwnOf(s),ewTank=b=>[b.bia,b.me?.bia,b.ten,b.ghichu].every(x=>{const o=ownOf(x);return!o||o==='EW'||o==='MÙA EW'});
  const tanks=(C.bon||[]).filter(b=>b.level>0.5&&ewTank(b)).map(b=>{const k=tankBatch(b);return{b,bia:b.bia||b.me?.bia||'',nap:r3(k.nap||b.me?.nap||0),chiet:r3(k.chiet||0),con:r3(b.level)}})
    .sort((a,b)=>String(a.b.ten).localeCompare(String(b.b.ten),'vi',{numeric:true}));
  const kls=(C.kl||[]).filter(k=>k.con>0&&(!k.sku||isEWc(k.sku))).sort((a,b)=>String(a.sku).localeCompare(String(b.sku))||(a.ma||'').localeCompare(b.ma||''));
  const okB=sku=>isBia(sku)&&isEWc(sku)&&(!F.nhom||IT.get(sku)?.nhom===F.nhom),tn=(sku,t)=>IT.get(sku)?.ten||t||'';
  const vin=[...S.nhap.filter(r=>r.ngay===day&&okB(r.sku)).map(r=>({so:r.so,sku:r.sku,ten:tn(r.sku,r.ten),lo:r.lo,ai:r.tu,ld:r.lydo,sl:n0(r.sl),ts:r.ts})),
    ...S.san.filter(p=>p.ngay===day).flatMap(p=>(p.ra||[]).filter(o=>okB(o.sku)).map(o=>({so:p.so,sku:o.sku,ten:tn(o.sku),lo:p.lonhap,ai:'San bia',ld:'Nhập sau san',sl:n0(o.sl),ts:p.ts})))].sort((a,b)=>String(a.so).localeCompare(String(b.so))||(a.ts||0)-(b.ts||0));
  const vout=[...S.xuat.filter(r=>r.ngay===day&&okB(r.sku)).map(r=>({so:r.so,sku:r.sku,ten:tn(r.sku,r.ten),lo:r.lo,ai:r.kh,ld:r.lydo,sl:n0(r.sl),ts:r.ts})),
    ...S.huy.filter(r=>r.ngay===day&&!r.makl&&okB(r.sku)).map(r=>({so:r.bb||'Hủy',sku:r.sku,ten:tn(r.sku,r.ten),lo:r.lo,ai:'Hủy hàng',ld:r.lydo,sl:n0(r.sl),ts:r.ts})),
    ...S.san.filter(p=>p.ngay===day).flatMap(p=>(p.vao||[]).filter(v=>okB(v.sku)).map(v=>({so:p.so,sku:v.sku,ten:tn(v.sku),lo:v.lo,ai:'San bia',ld:'Xuất đi san',sl:n0(v.sl),ts:p.ts})))].sort((a,b)=>String(a.so).localeCompare(String(b.so))||(a.ts||0)-(b.ts||0));
  const hu=[];
  for(const L of C.lots){if(!(L.t>0)||!okB(L.sku))continue;
    if(L.bad>0){const q=L.bad;hu.push({L,st:'Bia hư',note:L.badNote,q});if(L.t-q>0&&L.d!==null&&L.d<=thr)hu.push({L,st:L.d<0?'Đã hết hạn':'Sắp hết hạn',note:'Phần còn lại của lô',q:r3(L.t-q)});continue}
    if(L.d!==null&&L.d<0)hu.push({L,st:'Đã hết hạn',note:`Quá hạn ${-L.d} ngày`,q:L.t});else if(L.d!==null&&L.d<=thr)hu.push({L,st:'Sắp hết hạn',note:`Còn ${L.d} ngày`,q:L.t})}
  const HO={'Bia hư':0,'Đã hết hạn':1,'Sắp hết hạn':2};hu.sort((a,b)=>HO[a.st]-HO[b.st]||(a.L.hsd||'').localeCompare(b.L.hsd||''));
  const mv=(name,arr,who)=>({name,head:['STT','Số phiếu','Mã SKU','Tên hàng','Lô',who,'Lý do','Số lượng'],pw:['32px','88px','76px','','70px','90px','110px','62px'],xw:[6,15,13,40,12,16,22,11],num:7,sum:[],color:null,
    rows:arr.map((r,n)=>[n+1,r.so||'',r.sku,r.ten,r.lo||'',r.ai||'',r.ld||'',r3(r.sl)])});
  return{title:`BÁO CÁO TỒN KHO BIA NGÀY ${dmy(day)}`,sub:`Kho EWB · Tồn đầu = tồn cuối ngày ${dmy(prev)} · Nhập/xuất tính trong ngày ${dmy(day)} · Không gồm bia gia công${F.nhom?' · Nhóm '+F.nhom:''} · Bia cần xử lý, bán thành phẩm và keg lẻ lấy số hiện tại (gần hết hạn = còn ≤ ${thr} ngày)`,file:`TonBia_${day}`,sheet:'TỒN BIA',extra:[{name:'HẠN SỬ DỤNG',head:['STT','Mã SKU','Tên hàng','Lô','NSX','HSD','Còn (ngày)','Số lượng','ĐVT','Loại'],xw:[6,13,46,12,12,12,11,11,9,16],nc:[6,7],color:6,ck:v=>v===''||v===null?null:v<0?'bad':v<=thr?'soon':'ok',
      rows:C.lots.filter(l=>l.t>0&&isEWc(l.sku)&&(!F.nhom||IT.get(l.sku)?.nhom===F.nhom)).sort((a,b)=>(a.hsd||'9').localeCompare(b.hsd||'9')).map((l,n)=>[n+1,l.sku,IT.get(l.sku)?.ten||'',l.lo||'',dmy(l.nsx),dmy(l.hsd),l.d??'',l.t,IT.get(l.sku)?.dvt||'',isBTP(l.sku)?'Bán thành phẩm':'Thành phẩm'])}],sections:ordS([stockB('1. BIA THÀNH PHẨM TRONG KHO',S1,true),
    {name:'3. BIA CẦN XỬ LÝ (BIA HƯ · HẾT HẠN · GẦN HẾT HẠN)',head:['STT','Mã SKU','Tên hàng','Lô','HSD','Tình trạng','Số lượng','Ghi chú'],pw:['32px','76px','','70px','66px','80px','62px','150px'],xw:[6,13,40,12,12,14,11,34],num:7,nc:[6],sum:[],color:5,
      ck:v=>v==='Sắp hết hạn'?'soon':'bad',rows:hu.map((h,n)=>[n+1,h.L.sku,IT.get(h.L.sku)?.ten||'',h.L.lo||'',dmy(h.L.hsd),h.st,h.q,h.note])},
    mv(`6. NHẬP TRONG NGÀY ${dmy(day)}`,vin,'Nhập từ'),mv(`5. XUẤT TRONG NGÀY ${dmy(day)}`,vout,'Khách hàng / Nơi nhận'),
    {name:'2. BÁN THÀNH PHẨM – BIA TRONG TANK',head:['STT','Tank','Tên bia','SL ban đầu (L)','Đã chiết (L)','Còn lại (L)'],pw:['32px','90px','','90px','90px','90px'],xw:[6,14,40,15,15,15],num:3,sum:[3,4,5],color:null,
      rows:tanks.map((t,n)=>[n+1,t.b.ten,t.bia||'(chưa ghi tên bia)',t.nap,t.chiet,t.con])},
    stockB('2. BÁN THÀNH PHẨM – CHAI/LON CHƯA DÁN NHÃN',stockRows(day,true,true),false),
    {name:'4. TỔNG KEG LẺ TRONG KHO',head:['STT','Mã keg lẻ','Mã SKU','Tên bia','Lô','HSD','Còn lại (L)'],pw:['32px','86px','76px','','70px','70px','80px'],xw:[6,14,13,40,12,12,13],num:6,sum:[6],color:null,
      rows:kls.map((k,n)=>[n+1,k.ma,k.sku||'',IT.get(k.sku)?.ten||'',k.lo||'',dmy(k.hsd),r3(k.con)])}])}}
function repHTML(sp){const bd='border:1px solid #D9D0C6',td=`${bd};padding:3px 6px;height:18px`,nr=td+';text-align:right;font-variant-numeric:tabular-nums';let n=0;
  const sec=s=>{n+=s.rows.length;const tot=s.sum.map(i=>[i,r3(s.rows.reduce((a,r)=>a+n0(r[i]),0))]);
    const body=s.rows.map((r,k)=>'<tr>'+r.map((v,i)=>{const z=k%2?'background:#FAF7F3;':'';let st=isN(s,i)?nr+';'+z:td+';'+z+(i===0?'text-align:center':'');
      if(i===s.color&&s.ck){const c=s.ck(v);if(c){const[bg,fg]=TBF[c];st=(isN(s,i)?nr:td+';text-align:center')+`;background:${bg};color:${fg};font-weight:700`}}return`<td style="${st}">${isN(s,i)?num(v):esc(v)}</td>`}).join('')+'</tr>').join('');
    return`<div style="font-weight:700;font-size:12.5px;color:#2B1A12;margin:12px 0 4px">${esc(s.name)} <span style="font-weight:400;color:#6D625A;font-size:10px">· ${s.rows.length} ${s.unit||'dòng'}</span></div>
    <table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup>${s.pw.map(x=>`<col${x?` style="width:${x}"`:''}>`).join('')}</colgroup>
    <thead><tr>${s.head.map(h=>`<th style="${bd};background:#2B1A12;color:#F6EFE4;font-weight:700;padding:5px 4px;text-align:center">${h}</th>`).join('')}</tr></thead>
    <tbody>${body||`<tr><td colspan="${s.head.length}" style="${td};text-align:center;color:#888">Không có</td></tr>`}
    ${s.rows.length&&s.sum.length?`<tr>${s.head.map((_,i)=>{const t=tot.find(x=>x[0]===i);return`<td style="${t?nr:td};background:#EFE7DC;font-weight:700">${i===0?'TỔNG':t?num(t[1]):''}</td>`}).join('')}</tr>`:''}</tbody></table>`};
  const h=sp.sections.map(sec).join('');
  return{n,html:`<div class="pdfdoc" style="color-scheme:light;font-family:Calibri,Carlito,Arial,sans-serif;color:#111;background:#fff;width:724px;padding:4px">
  <div style="font-weight:700;font-size:17px;color:#2B1A12">${esc(sp.title)}</div>
  <div style="font-style:italic;font-size:10px;color:#6D625A;margin:2px 0 2px">${esc(sp.sub)} · In lúc ${new Date().toLocaleString('vi-VN')}</div>${h}
  <table style="width:100%;margin-top:18px;text-align:center;font-size:11px"><tr><td><b>Người lập</b></td><td><b>Thủ kho</b></td><td><b>Kế toán</b></td></tr><tr><td style="height:56px"></td><td></td><td></td></tr></table></div>`}}
async function repXLSX(sp){await loadXLSX();const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet(sp.sheet,{pageSetup:{paperSize:9,orientation:'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0}});
  const thin={style:'thin',color:{argb:'FFD9D0C6'}},border={top:thin,left:thin,bottom:thin,right:thin},fill=c=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+c}});
  const W=Math.max(...sp.sections.map(s=>s.head.length)),wid=[];sp.sections.forEach(s=>s.xw.forEach((w,i)=>wid[i]=Math.max(wid[i]||0,w)));ws.columns=wid.map(width=>({width}));
  ws.mergeCells(1,1,1,W);ws.getCell(1,1).value=sp.title;ws.getCell(1,1).font={bold:true,size:15,color:{argb:'FF2B1A12'}};ws.getRow(1).height=24;
  ws.mergeCells(2,1,2,W);ws.getCell(2,1).value=sp.sub;ws.getCell(2,1).font={italic:true,size:10,color:{argb:'FF6D625A'}};
  let r=4;
  for(const s of sp.sections){if(sp.sections.length>1){ws.getCell(r,1).value=`${s.name} · ${s.rows.length} ${s.unit||'dòng'}`;ws.getCell(r,1).font={bold:true,size:12,color:{argb:'FF2B1A12'}};r++}
    const hr=ws.getRow(r);s.head.forEach((h,i)=>{const c=hr.getCell(i+1);c.value=h;c.font={bold:true,color:{argb:'FFF6EFE4'}};c.fill=fill('2B1A12');c.alignment={horizontal:'center',vertical:'middle',wrapText:true};c.border=border});hr.height=22;
    const r0=r+1;
    if(!s.rows.length){ws.getCell(r0,1).value='Không có';ws.getCell(r0,1).font={italic:true,color:{argb:'FF888888'}};r=r0+3;continue}
    s.rows.forEach((v,k)=>{const row=ws.getRow(r0+k);v.forEach((x,i)=>{const c=row.getCell(i+1);c.value=x;c.border=border;if(k%2)c.fill=fill('FAF7F3');
      if(isN(s,i))c.numFmt='#,##0.###;[Red]-#,##0.###';if(i===0)c.alignment={horizontal:'center'};
      if(i===s.color&&s.ck){const kd=s.ck(x);if(kd){const[bg,fg]=TBF[kd];c.fill=fill(bg.slice(1));c.font={bold:true,color:{argb:'FF'+fg.slice(1)}}}}})});
    const last=r0+s.rows.length-1,fr=ws.getRow(last+1);
    if(s.sum.length)for(let i=1;i<=s.head.length;i++){const c=fr.getCell(i);c.border=border;c.fill=fill('EFE7DC');c.font={bold:true};
      if(i===1)c.value='TỔNG';else if(s.sum.includes(i-1)){const L=ws.getColumn(i).letter;c.value={formula:`SUM(${L}${r0}:${L}${last})`};c.numFmt='#,##0.###'}}
    r=last+4}
  for(const x of sp.extra||[]){const w2=wb.addWorksheet(x.name,{views:[{state:'frozen',ySplit:1}]});w2.columns=x.xw.map(width=>({width}));const h=w2.getRow(1);
    x.head.forEach((t,i)=>{const c=h.getCell(i+1);c.value=t;c.font={bold:true,color:{argb:'FFF6EFE4'}};c.fill=fill('2B1A12');c.alignment={horizontal:'center',vertical:'middle'};c.border=border});h.height=22;
    x.rows.forEach((v,k)=>{const row=w2.getRow(k+2);v.forEach((y,i)=>{const c=row.getCell(i+1);c.value=y;c.border=border;if(k%2)c.fill=fill('FAF7F3');if(x.nc.includes(i))c.numFmt='#,##0.###;[Red]-#,##0.###';
      if(i===x.color&&x.ck){const kd=x.ck(y);if(kd){const[bg,fg]=TBF[kd];c.fill=fill(bg.slice(1));c.font={bold:true,color:{argb:'FF'+fg.slice(1)}}}}})});
    if(x.rows.length)w2.autoFilter={from:{row:1,column:1},to:{row:1+x.rows.length,column:x.head.length}}}
  if(sp.sections.length===1&&sp.sections[0].rows.length){ws.views=[{state:'frozen',ySplit:4}];ws.autoFilter={from:{row:4,column:1},to:{row:4+sp.sections[0].rows.length,column:sp.sections[0].head.length}}}
  const buf=await wb.xlsx.writeBuffer();await S.dl.save({filename:sp.file+'.xlsx',data:new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})})}
const REPBTN={tbpdf:['bia','pdf','Xuất PDF tồn bia'],tbxls:['bia','xls','Xuất Excel tồn bia'],nvpdf:['nvl','pdf','Xuất PDF tồn NVL'],nvxls:['nvl','xls','Xuất Excel tồn NVL']};
document.addEventListener('click',async e=>{const id=e.target.id;if(!REPBTN[id])return;const[kind,typ,lab]=REPBTN[id],b=e.target,day=F.pdfday||todayISO(),sp=repSpec(kind,day);
  if(!sp.sections.some(s=>s.rows.length)){msg(`Không có dữ liệu tính đến ngày ${dmy(day)}.`);return}
  if(typ==='xls'&&!S.dl){msg('Trang chưa được phép tải file.');return}
  b.disabled=true;b.textContent=typ==='pdf'?'Đang tạo PDF…':'Đang tạo Excel…';
  try{if(typ==='pdf')await pdfSave(repHTML(sp).html,sp.file+'.pdf');else await repXLSX(sp)}catch(x){if(x?.code!=='declined')msg('Không tạo được file: '+(x?.message||x))}
  if(b.isConnected){b.disabled=false;b.textContent=lab}});
async function pdfSave(h,fn){const box=document.createElement('div');box.style.cssText='position:absolute;left:0;top:0;width:740px;z-index:-1;pointer-events:none';box.innerHTML=h;document.body.appendChild(box);
  const sx=scrollX,sy=scrollY;try{await loadPDF();scrollTo(0,0);
    const blob=await html2pdf().set({margin:[8,8,10,8],image:{type:'jpeg',quality:.82},html2canvas:{scale:1.6,backgroundColor:'#ffffff',scrollX:0,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'portrait',compress:true},pagebreak:{mode:['css','legacy'],avoid:'tr'}}).from(box.firstElementChild).outputPdf('blob');
    scrollTo(sx,sy);if(S.dl)await S.dl.save({filename:fn,data:blob});else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;a.click()}}
  finally{box.remove()}}
$('#view').addEventListener('input',e=>{if(e.target.id==='pdfday'&&e.target.value)F.pdfday=e.target.value});
