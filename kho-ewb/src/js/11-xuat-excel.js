// ---------- Excel export ----------
function loadXLSX(){return window.ExcelJS?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
// NXT của 1 tháng cho mọi mã (dùng cho file Excel)
function nxtRows(month){const m0=month+'-01',m1=addMonths(m0,1),acc=new Map(),g=s=>{if(!acc.has(s))acc.set(s,{dau:0,n:0,x:0});return acc.get(s)};
  for(const r of S.nhap){if(!r.ngay)continue;if(r.ngay<m0)g(r.sku).dau+=n0(r.sl);else if(r.ngay<m1)g(r.sku).n+=n0(r.sl)}
  for(const r of [...S.xuat,...S.huy.filter(h=>!h.makl)]){if(!r.ngay)continue;if(r.ngay<m0)g(r.sku).dau-=n0(r.sl);else if(r.ngay<m1)g(r.sku).x+=n0(r.sl)}
  for(const p of S.san){if(!p.ngay)continue;for(const [arr,s] of [[p.ra||[],1],[p.vao||[],-1]])for(const o of arr){const q=n0(o.sl);if(p.ngay<m0)g(o.sku).dau+=s*q;else if(p.ngay<m1){if(s>0)g(o.sku).n+=q;else g(o.sku).x+=q}}}
  return[...IT.values()].map(i=>{const a=acc.get(i.sku)||{dau:0,n:0,x:0};return{i,...a,cuoi:r3(a.dau+a.n-a.x)}}).filter(r=>r.dau||r.n||r.x)
    .sort((a,b)=>(BIA.has(b.i.nhom)-BIA.has(a.i.nhom))||String(a.i.nhom).localeCompare(String(b.i.nhom))||a.i.sku.localeCompare(b.i.sku))
    .map(r=>({'Mã SKU':r.i.sku,'Tên hàng':r.i.ten,'ĐVT':r.i.dvt,'Nhóm':r.i.nhom,'Chủ hàng':chu(r.i.sku),'Tồn đầu kỳ':r3(r.dau),'Nhập trong kỳ':r3(r.n),'Xuất trong kỳ':r3(r.x),'Tồn cuối kỳ':r.cuoi}))}
$('#exp').addEventListener('click',async()=>{const b=$('#exp');b.disabled=true;b.textContent='Đang tạo file…';
  try{await loadXLSX();const wb=new ExcelJS.Workbook();wb.creator='Kho EWB';wb.created=new Date();
    const BROWN='FF2B1A12',FOAM='FFF6EFE4',LINE='FFD9D0C6',ZEBRA='FFFAF7F3';
    const FILL={bad:'FFFDE2DD',soon:'FFFFF1CC',ok:'FFE6F2DC',mute:'FFEFEFEF'},FONT={bad:'FFB3261E',soon:'FF8A5A00',ok:'FF2F6B12',mute:'FF777777'};
    const stKind=v=>{v=String(v||'');return/hết hạn|vượt|thiếu|kiểm tra/i.test(v)&&!/sắp/i.test(v)?'bad':/sắp/i.test(v)?'soon':/còn hạn|còn hàng|bình thường|còn dùng|^đủ/i.test(v)?'ok':/hết hàng|đã xuất hết|dùng hết|chưa phát sinh|không có/i.test(v)?'mute':''};
    const isoRe=/^\d{4}-\d{2}-\d{2}$/,toDate=s=>new Date(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)));
    const thin={style:'thin',color:{argb:LINE}},border={top:thin,left:thin,bottom:thin,right:thin};
    const SUMCOL=/^(số lượng|tổng nhập|nhập sau san|tổng xuất|xuất đi san|hủy|nhập|xuất|còn lại|tồn đầu kỳ|nhập trong kỳ|xuất trong kỳ|tồn cuối kỳ|tồn hiện tại|lít|đang có \(l\)|đã nạp \(l\)|đã chiết \(l\)|hao hụt \(l\)|số lượng xuất|số lượng nhập|lít thành phẩm|tổng lít đầu vào)$/i;
    const add=(name,rows,{title,sum=true}={})=>{const ws=wb.addWorksheet(name.slice(0,31),{views:[{state:'frozen',ySplit:3}],pageSetup:{orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,paperSize:9}});
      const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
      ws.mergeCells(1,1,1,Math.max(keys.length,4));const t=ws.getCell(1,1);t.value=title||name;t.font={bold:true,size:15,color:{argb:BROWN}};ws.getRow(1).height=24;
      ws.mergeCells(2,1,2,Math.max(keys.length,4));const st=ws.getCell(2,1);st.value=`Kho EWB · xuất ngày ${dmy(todayISO())} · ${rows.length} dòng`;st.font={italic:true,size:10,color:{argb:'FF6D625A'}};
      if(!rows.length){ws.getCell(3,1).value='Không có dữ liệu';return ws}
      const hr=ws.getRow(3);keys.forEach((k,i)=>{const c=hr.getCell(i+1);c.value=k;c.font={bold:true,color:{argb:FOAM}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:BROWN}};c.alignment={vertical:'middle',horizontal:'center',wrapText:true};c.border=border});hr.height=30;
      const width=keys.map(k=>Math.min(14,k.length+2)),numCol=keys.map(()=>true),stCol=keys.map(k=>/trạng thái|tình trạng/i.test(k)),cuoiCol=keys.indexOf('Tồn cuối kỳ');
      rows.forEach((r,ri)=>{const row=ws.getRow(ri+4);keys.forEach((k,i)=>{let v=r[k];const c=row.getCell(i+1);
        if(v===undefined||v===null||v==='')v=null;else if(typeof v==='string'&&isoRe.test(v)){v=toDate(v);c.numFmt='dd/mm/yyyy';c.alignment={horizontal:'center'}}
        else if(typeof v==='number'||(typeof v==='string'&&v.trim()!==''&&!isNaN(v)&&/^-?\d+(\.\d+)?$/.test(v.trim()))){v=Number(v);c.numFmt=Number.isInteger(v)?'#,##0;[Red]-#,##0':'#,##0.###;[Red]-#,##0.###'}
        else numCol[i]=v===null?numCol[i]:false;
        c.value=v;c.border=border;if(ri%2)c.fill={type:'pattern',pattern:'solid',fgColor:{argb:ZEBRA}};
        const len=v instanceof Date?10:String(v??'').length;width[i]=Math.max(width[i],Math.min(48,len+2));
        if(stCol[i]&&v){const kd=stKind(v);if(kd){c.fill={type:'pattern',pattern:'solid',fgColor:{argb:FILL[kd]}};c.font={bold:true,color:{argb:FONT[kd]}}}}
        if(i===cuoiCol&&typeof v==='number'){const kd=v<10?'bad':v<40?'soon':'ok';c.fill={type:'pattern',pattern:'solid',fgColor:{argb:FILL[kd]}};c.font={bold:true,color:{argb:FONT[kd]}}}})});
      ws.columns.forEach((col,i)=>{col.width=width[i]||10});
      ws.autoFilter={from:{row:3,column:1},to:{row:3+rows.length,column:keys.length}};
      if(sum){const sc=keys.map((k,i)=>SUMCOL.test(k)&&numCol[i]);if(sc.some(Boolean)){const fr=ws.getRow(rows.length+4);
        keys.forEach((k,i)=>{const c=fr.getCell(i+1);c.border=border;c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEFE7DC'}};c.font={bold:true};
          if(i===0)c.value='TỔNG';else if(sc[i]){const L=ws.getColumn(i+1).letter;c.value={formula:`SUBTOTAL(109,${L}4:${L}${rows.length+3})`};c.numFmt='#,##0.###'}})}}
      return ws};
    const srt=a=>[...a].sort((x,y)=>(x.ngay||'').localeCompare(y.ngay||''));
    add('NHẬP',srt(S.nhap).map(r=>({'Ngày nhập kho':r.ngay,'Số phiếu':r.so,'SKU':r.sku,'Lô':r.lo,'Tên':IT.get(r.sku)?.ten||r.ten,'Nhập từ':r.tu,'Lý do nhập':r.lydo||'','NSX':r.nsx,'HSD':r.hsd,'Số lượng':+r.sl,'Đơn vị':r.dvt||IT.get(r.sku)?.dvt,'Loại':IT.get(r.sku)?.nhom||r.loai})),{title:'SỔ NHẬP KHO'});
    add('XUẤT',srt(S.xuat).map(r=>({'Ngày xuất':r.ngay,'Số phiếu':r.so,'PO':r.po,'Khách hàng':r.kh,'Mã SKU':r.sku,'Tên sản phẩm':IT.get(r.sku)?.ten||r.ten,'Lô':r.lo,'Số lượng':+r.sl,'NSX':r.nsx,'HSD':r.hsd,'Loại':IT.get(r.sku)?.nhom||r.loai,'Lý do':r.lydo})),{title:'SỔ XUẤT KHO'});
    add('HỦY HÀNG',srt(S.huy).map(r=>({'Ngày hủy':r.ngay,'Số biên bản':r.bb,'Mã SKU':r.sku,'Tên hàng':IT.get(r.sku)?.ten||r.ten,'Lô':r.lo,'Mã keg lẻ':r.makl,'Số lượng':+r.sl,'Lý do':r.lydo,'Người duyệt':r.duyet})),{title:'BIÊN BẢN HỦY HÀNG'});
    const tk=bia=>[...IT.values()].filter(i=>BIA.has(i.nhom)===bia).map(i=>{const a=C.sk.get(i.sku)||{n:0,x:0,h:0,sr:0,sv:0,t:0};return{i,a}}).filter(({a})=>a.n||a.sr||a.x).map(({i,a})=>{const o={'Mã SKU':i.sku,'Tên hàng':i.ten,'ĐVT':i.dvt,'Nhóm':i.nhom,'Chủ hàng':chu(i.sku),'Tổng nhập':a.n};if(bia)o['Nhập sau san']=a.sr;o['Tổng xuất']=a.x;if(bia)o['Xuất đi san']=a.sv;Object.assign(o,{'Hủy':a.h,'Tồn hiện tại':r3(a.t),'Tình trạng':a.t<=0?'Hết hàng':'Còn hàng'});return o});
    add('TỒN KHO BIA',tk(true),{title:'TỒN KHO BIA'});
    add('TỒN THEO LÔ',[...C.lots].sort((a,b)=>a.sku.localeCompare(b.sku)||(a.hsd||'').localeCompare(b.hsd||'')).map(l=>({'Mã SKU':l.sku,'Tên hàng':IT.get(l.sku)?.ten,'Lô':l.lo,'NSX':l.nsx,'HSD':l.hsd,'Số ngày đến hạn':l.d,'Nhập':l.n+l.sr,'Xuất':l.x+l.sv,'Hủy':l.h,'Còn lại':r3(l.t),'Trạng thái':l.st[0]})),{title:'TỒN BIA THEO LÔ'});
    add('TỒN KHO NVL',tk(false),{title:'TỒN KHO NGUYÊN VẬT LIỆU'});
    add('NXT '+F.month.slice(5,7)+'-'+F.month.slice(0,4),nxtRows(F.month),{title:`NHẬP – XUẤT – TỒN THÁNG ${F.month.slice(5,7)}/${F.month.slice(0,4)}`});
    add('SAN BIA',[...S.san].sort((x,y)=>(x.ngay||'').localeCompare(y.ngay||'')).flatMap(p=>{const n=Math.max((p.vao||[]).length,(p.ra||[]).length,1);return Array.from({length:n},(_,i)=>{const v=(p.vao||[])[i]||{},o=(p.ra||[])[i]||{};return{'Ngày san':i?'':p.ngay,'Số phiếu':p.so,'Nội dung':i?'':sanText(p),'SKU xuất':v.sku,'Tên bia xuất':IT.get(v.sku)?.ten,'Lô':v.lo,'Dung tích':v.dt,'Số lượng xuất':v.sl,'Keg lẻ dùng':i?'':p.kl?.ma,'Lít lẻ dùng':i?'':p.kl?.lit,'Tổng lít đầu vào':i?'':p.litvao,'San SKU':o.sku,'San tên bia':IT.get(o.sku)?.ten,'Lô nhập':o.sku?p.lonhap:'','DT (L)':o.dt,'Số lượng nhập':o.sl,'Lít thành phẩm':i?'':p.littp,'Lít lẻ còn lại':i?'':p.litle,'Hao hụt (L)':i?'':p.hao,'% hao hụt':i?'':(p.litvao?+(p.hao/p.litvao*100).toFixed(2):''),'Mã keg lẻ':i?'':p.makl}})}),{title:'PHIẾU SAN BIA'});
    add('KEG LẺ',C.kl.map(k=>({'Mã keg lẻ':k.ma,'Ngày tạo':k.ngay,'SKU':k.sku,'Tên bia':IT.get(k.sku)?.ten,'Lô':k.lo,'HSD':k.hsd,'Lít ban đầu':k.goc,'Đã dùng san (L)':k.dung,'Đã hủy (L)':k.huy,'Còn lại (L)':k.con,'Trạng thái':k.st[0]})),{title:'KEG LẺ'});
    add('MÃ HÀNG',[...IT.values()].map(i=>({'Mã SKU':i.sku,'Tên sản phẩm':i.ten,'Nhóm':i.nhom,'Quy cách':i.quycach,'Đơn vị':i.dvt,'Hạn dùng (tháng)':i.shelf,'Chủ hàng':chu(i.sku)})),{title:'DANH MỤC MÃ HÀNG',sum:false});
    exportExtra(add);
    const buf=await wb.xlsx.writeBuffer();
    await S.dl.save({filename:`TonKho_EWB_${todayISO()}.xlsx`,data:new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})});
  }catch(x){if(x?.code!=='declined')msg('Không tạo được file Excel: '+(x?.message||x))}
  b.disabled=false;b.textContent='Tải Excel'});

