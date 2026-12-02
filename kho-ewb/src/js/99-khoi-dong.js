// ---------- data ----------
// nhiều thay đổi dữ liệu liền nhau (mở trang, lưu phiếu nhiều dòng) chỉ tính lại + vẽ lại 1 lần
let refreshing=0;
function refresh(){if(refreshing)return;refreshing=setTimeout(()=>{refreshing=0;compute();render();queueTodo()},30)}
catalog();compute();go();
(async()=>{
  const db=await claude.use('db').catch(()=>null);
  if(!db){$('#sub').textContent='Không kết nối được kho dữ liệu. Hãy mở trang khi đã đăng nhập Claude.';return}
  S.db=db;
  db.doc('baocao/vieccanlam').get().then(d=>{if(d.exists&&todoLast===null){const{cap_nhat,trang,...o}=d.data();todoLast=JSON.stringify(o)}}).catch(()=>{});
  const u=await claude.use('user').catch(()=>null);if(u){const w=await u.can('data.write').catch(()=>null);if(w===false)S.write=false}
  if(!S.write)document.querySelectorAll('header [data-new]').forEach(b=>b.hidden=true);
  const tm=setTimeout(()=>msg('Chưa tải được dữ liệu, vui lòng chờ hoặc kiểm tra kết nối.'),10000);
  for(const col of COLS)
    db.collection(col).onSnapshot(s=>{S[col]=s.docs.map(d=>({id:d.id,...d.data()}));S.got[col]=1;if(!s.metadata.fromCache&&Object.keys(S.got).length===COLS.length){clearTimeout(tm);msg('')}refresh()},e=>{clearTimeout(tm);msg('Lỗi tải dữ liệu ('+col+'): '+e.message)});
  const d=await claude.use('downloads').catch(()=>null);if(d){S.dl=d;$('#exp').hidden=false}
})();

