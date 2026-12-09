/* Kho EWB – bản website riêng.
   Thay phần "claude.use(...)" của artifact bằng Firebase:
   - db        -> Cloud Firestore (cùng kiểu collection / doc / onSnapshot)
   - user      -> quyền theo vai trò trong collection "users"
   - downloads -> tải file thẳng về máy
   Có thêm: màn hình đăng nhập, đăng xuất, quản lý người dùng, nhập dữ liệu sao lưu. */
(function(){
const ROLES={admin:'Quản lý (toàn quyền)',thukho:'Thủ kho (lập phiếu)',xem:'Chỉ xem',cho:'Chờ duyệt',khoa:'Đã khóa'};
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!window.EWB_FIREBASE||!window.EWB_FIREBASE.apiKey){document.addEventListener('DOMContentLoaded',()=>{document.body.innerHTML='<div style="padding:40px;font:16px system-ui">Chưa cấu hình Firebase: mở file <b>config.js</b> và dán cấu hình dự án Firebase vào.</div>'});window.claude={use:async()=>{throw new Error('Chưa cấu hình Firebase')}};return}
firebase.initializeApp(window.EWB_FIREBASE);
const auth=firebase.auth(),fs=firebase.firestore();
try{fs.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
const css=`#ewbAuth{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:var(--page,#f7f8fa);padding:16px}
#ewbAuth .box{width:min(380px,100%);background:var(--bg,#fff);border:1px solid var(--line,#e8ebef);border-radius:14px;padding:24px;display:grid;gap:10px}
#ewbAuth h1{font-size:22px!important;margin:0}#ewbAuth p{margin:0;color:var(--mute,#6b7280);font-size:14px}#ewbAuth input{width:100%}#ewbAuth .err{color:var(--bad,#dc2626);min-height:1em;font-size:14px}
#ewbAuth .row{display:flex;gap:8px;flex-wrap:wrap}#ewbAuth a{color:var(--acc,#15803d);cursor:pointer;font-size:14px}
#ewbUserBar{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--mute,#6b7280)}
#ewbPanel{position:fixed;inset:0;z-index:9000;background:#0f172a66;display:grid;place-items:center;padding:16px}
#ewbPanel .box{width:min(760px,100%);max-height:90vh;overflow:auto;background:var(--bg,#fff);border-radius:14px;padding:20px;display:grid;gap:12px}
#ewbPanel table{width:100%}#ewbPanel select{min-height:34px}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
let resolveReady;const ready=new Promise(r=>resolveReady=r);
window.EWB_USER=null;
function authScreen(html){let el=$('#ewbAuth');if(!el){el=document.createElement('div');el.id='ewbAuth';document.body.appendChild(el)}el.innerHTML='<div class="box">'+html+'</div>';return el}
function hideAuth(){$('#ewbAuth')?.remove()}
function loginForm(mode){const reg=mode==='reg';const el=authScreen(`<h1>Kho EWB</h1><p>${reg?'Tạo tài khoản mới. Quản lý cần duyệt trước khi dùng.':'Đăng nhập để vào kho.'}</p>
  ${reg?'<input id="aName" placeholder="Họ tên" autocomplete="name">':''}<input id="aMail" type="email" placeholder="Email" autocomplete="username"><input id="aPass" type="password" placeholder="Mật khẩu${reg?' (từ 6 ký tự)':''}" autocomplete="${reg?'new-password':'current-password'}">
  <div class="err" id="aErr"></div><button class="pri" id="aGo">${reg?'Tạo tài khoản':'Đăng nhập'}</button>
  <div class="row"><a id="aSwitch">${reg?'Đã có tài khoản? Đăng nhập':'Chưa có tài khoản? Đăng ký'}</a>${reg?'':'<a id="aForgot" style="margin-left:auto">Quên mật khẩu</a>'}</div>`);
  const err=t=>el.querySelector('#aErr').textContent=t,msgOf=e=>({'auth/invalid-credential':'Sai email hoặc mật khẩu.','auth/wrong-password':'Sai mật khẩu.','auth/user-not-found':'Không có tài khoản này.','auth/email-already-in-use':'Email đã được đăng ký.','auth/weak-password':'Mật khẩu quá ngắn (ít nhất 6 ký tự).','auth/invalid-email':'Email không hợp lệ.','auth/too-many-requests':'Thử sai nhiều lần, đợi một lát rồi thử lại.','auth/network-request-failed':'Không kết nối được máy chủ đăng nhập của Google. Thử: đổi Wi-Fi ↔ 4G, tắt VPN / ứng dụng chặn quảng cáo / Chuyển tiếp bảo mật iCloud (Private Relay), rồi bấm Đăng nhập lại.','auth/internal-error':'Máy chủ đăng nhập trả lỗi tạm thời, thử lại sau ít phút.'}[e.code]||e.message);
  const go=async()=>{const m=el.querySelector('#aMail').value.trim(),p=el.querySelector('#aPass').value;if(!m||!p)return err('Nhập email và mật khẩu.');
    try{if(reg){const c=await auth.createUserWithEmailAndPassword(m,p);const n=el.querySelector('#aName').value.trim();if(n)await c.user.updateProfile({displayName:n})}else{for(let k=0;;k++){try{await auth.signInWithEmailAndPassword(m,p);break}catch(x){if(x.code!=='auth/network-request-failed'||k>=2)throw x;err(`Mạng chập chờn, đang thử lại (${k+1}/2)…`);await new Promise(r=>setTimeout(r,1500*(k+1)))}}}}catch(e){err(!navigator.onLine?'Điện thoại đang mất mạng. Bật Wi-Fi hoặc 4G rồi thử lại.':msgOf(e))}};
  el.querySelector('#aGo').onclick=go;el.querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')go()});
  el.querySelector('#aSwitch').onclick=()=>loginForm(reg?'login':'reg');
  el.querySelector('#aForgot')?.addEventListener('click',async()=>{const m=el.querySelector('#aMail').value.trim();if(!m)return err('Nhập email trước.');try{await auth.sendPasswordResetEmail(m);err('Đã gửi email đặt lại mật khẩu.')}catch(e){err(msgOf(e))}})}
function userBar(u){const acts=document.querySelector('header .acts');if(!acts||$('#ewbUserBar'))return;
  acts.insertAdjacentHTML('beforeend',`<span id="ewbUserBar">${esc(u.ten||u.email)} · ${esc(ROLES[u.role]||u.role)}${u.role==='admin'?'<button id="ewbUsers">Người dùng</button>':''}<button id="ewbOut">Đăng xuất</button></span>`);
  $('#ewbOut').onclick=()=>auth.signOut().then(()=>location.reload());$('#ewbUsers')&&($('#ewbUsers').onclick=usersPanel)}
auth.onAuthStateChanged(async u=>{
  if(!u){loginForm('login');return}
  authScreen('<h1>Kho EWB</h1><p>Đang kiểm tra tài khoản…</p>');
  try{const ref=fs.collection('users').doc(u.uid);let d=await ref.get();
    if(!d.exists){const ad=String(window.EWB_FIREBASE.adminEmail||'').trim().toLowerCase();await ref.set({email:u.email,ten:u.displayName||'',role:ad&&ad===String(u.email).toLowerCase()?'admin':'cho',ts:Date.now()});d=await ref.get()}
    const me={uid:u.uid,email:u.email,...d.data()};window.EWB_USER=me;
    if(me.role==='cho'||me.role==='khoa'){authScreen(`<h1>Kho EWB</h1><p>Tài khoản <b>${esc(u.email)}</b> ${me.role==='cho'?'đang <b>chờ quản lý duyệt</b>. Nhờ quản lý vào mục "Người dùng" để cấp quyền, rồi tải lại trang.':'đã bị khóa.'}</p><div class="row"><button id="aReload">Tải lại</button><button id="aOut">Đăng xuất</button></div>`);
      $('#aReload').onclick=()=>location.reload();$('#aOut').onclick=()=>auth.signOut();return}
    hideAuth();resolveReady();if(me.role==='admin')setTimeout(bkReminder,3000);else document.head.insertAdjacentHTML('beforeend','<style>.card.reset{display:none!important}</style>');const tryBar=()=>document.querySelector('header .acts')?userBar(me):setTimeout(tryBar,200);tryBar()}
  catch(e){authScreen(`<h1>Kho EWB</h1><p class="err">Không đọc được tài khoản: ${esc(e.message)}</p><button id="aOut">Đăng xuất</button>`);$('#aOut').onclick=()=>auth.signOut()}});
const BK_COLS=['nhap','xuat','huy','san','mahang','bon','bonlog','congthuc','thaythe','kegle','bonluutru','luhu','vokeg'];
let lastBk=null;const lastTxt=()=>lastBk?`Lần sao lưu gần nhất: <b>${new Date(lastBk.ts).toLocaleString('vi-VN')}</b> (${esc(lastBk.by||'')}).`:'<b>Chưa sao lưu lần nào.</b>';
async function backup(){const out={};for(const c of BK_COLS){const s=await fs.collection(c).get();if(s.docs.length)out[c]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]))}
  const n=Object.values(out).reduce((a,o)=>a+Object.keys(o).length,0),d=new Date(),stamp=d.toISOString().slice(0,10);
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));a.download=`kho-ewb-saoluu-${stamp}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  lastBk={ts:Date.now(),by:window.EWB_USER.email,n};await fs.doc('baocao/saoluu').set(lastBk);$('#ewbBkNote')?.remove();return n}
async function bkReminder(){try{const d=await fs.doc('baocao/saoluu').get();lastBk=d.exists?d.data():null}catch(e){}
  if(lastBk&&Date.now()-lastBk.ts<7*864e5)return;
  document.body.insertAdjacentHTML('beforeend',`<div id="ewbBkNote" style="position:fixed;right:16px;bottom:16px;z-index:8000;max-width:340px;background:var(--bg,#fff);border:1px solid var(--line,#e8ebef);border-left:4px solid var(--soon,#b45309);border-radius:10px;padding:12px 14px;font-size:14px;box-shadow:0 8px 24px #0002">
   ${lastBk?'Đã hơn 7 ngày chưa sao lưu dữ liệu kho.':'Chưa có bản sao lưu dữ liệu kho nào.'}<div style="display:flex;gap:8px;margin-top:8px"><button class="pri" id="bkNow">Tải bản sao lưu</button><button id="bkLater">Để sau</button></div></div>`);
  $('#bkNow').onclick=async e=>{e.target.disabled=true;e.target.textContent='Đang tải…';try{await backup()}catch(x){alert('Không sao lưu được: '+x.message)}};$('#bkLater').onclick=()=>$('#ewbBkNote').remove()}
async function usersPanel(){const p=document.createElement('div');p.id='ewbPanel';document.body.appendChild(p);
  const draw=async()=>{const us=(await fs.collection('users').get()).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.role==='cho'?0:1)-(b.role==='cho'?0:1)||String(a.email).localeCompare(b.email));
    p.innerHTML=`<div class="box"><div class="bar"><h2>Người dùng</h2><button id="pClose">Đóng</button></div>
     <p class="note">Người mới tự đăng ký sẽ ở trạng thái <b>Chờ duyệt</b>. Chọn vai trò rồi bấm Lưu.</p>
     <div class="scroll"><table><thead><tr><th>Email</th><th>Tên</th><th>Vai trò</th><th></th></tr></thead><tbody>${us.map(u=>`<tr><td>${esc(u.email)}</td><td>${esc(u.ten||'')}</td><td><select data-u="${esc(u.id)}">${Object.entries(ROLES).map(([k,t])=>`<option value="${k}" ${k===u.role?'selected':''}>${t}</option>`).join('')}</select></td><td><button data-save="${esc(u.id)}">Lưu</button></td></tr>`).join('')}</tbody></table></div>
     <div class="bar" style="margin-top:12px"><h2>Sao lưu dữ liệu</h2><button class="pri" id="pBackup">Tải bản sao lưu</button></div>
     <p class="note">Tải toàn bộ dữ liệu kho về máy thành 1 file .json. Nên tải mỗi tuần và cất ở Google Drive / máy khác. Khi mất dữ liệu, dùng mục "Nhập dữ liệu sao lưu" bên dưới với file này để khôi phục. ${lastTxt()}</p>
     <div class="bar" style="margin-top:12px"><h2>Nhập dữ liệu sao lưu</h2></div>
     <p class="note">Chọn file sao lưu (.json) để chép toàn bộ phiếu, tank, mã hàng… vào website. Dữ liệu cùng mã sẽ bị ghi đè. Chỉ cần làm 1 lần khi chuyển từ bản cũ.</p>
     <div class="row" style="display:flex;gap:8px;align-items:center"><input type="file" id="pFile" accept=".json"><span id="pImp" class="note" style="margin:0"></span></div></div>`;
    p.querySelector('#pClose').onclick=()=>p.remove();
    p.querySelector('#pBackup').onclick=async e=>{const b=e.target;b.disabled=true;b.textContent='Đang tải…';try{await backup();b.textContent='Đã tải xong'}catch(x){alert('Không sao lưu được: '+x.message);b.disabled=false;b.textContent='Tải bản sao lưu'}};
    p.querySelectorAll('[data-save]').forEach(b=>b.onclick=async()=>{const id=b.dataset.save,r=p.querySelector(`select[data-u="${id}"]`).value;
      if(id===window.EWB_USER.uid&&r!=='admin'&&!confirm('Bạn đang hạ quyền chính mình, sẽ mất quyền quản lý. Tiếp tục?'))return;
      b.disabled=true;try{await fs.collection('users').doc(id).update({role:r});b.textContent='Đã lưu'}catch(e){alert('Không lưu được: '+e.message);b.disabled=false}});
    p.querySelector('#pFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const st=p.querySelector('#pImp');
      try{const data=JSON.parse(await f.text());const ops=[];for(const[col,docs]of Object.entries(data)){if(col==='users')continue;for(const[id,d]of Object.entries(docs))ops.push([col,id,d])}
        if(!confirm(`Chép ${ops.length} dòng dữ liệu (${Object.keys(data).join(', ')}) vào website?`))return;
        for(let i=0;i<ops.length;i+=400){const bt=fs.batch();for(const[col,id,d]of ops.slice(i,i+400))bt.set(fs.collection(col).doc(id),d);await bt.commit();st.textContent=`Đã chép ${Math.min(i+400,ops.length)}/${ops.length}…`}
        st.textContent=`Xong: đã chép ${ops.length} dòng. Tải lại trang để xem.`}catch(x){st.textContent='Lỗi: '+(x.message||x)}}};
  draw()}
window.claude={use:async name=>{await ready;const me=window.EWB_USER;
  if(name==='db')return fs;
  if(name==='user')return{id:me.uid,email:me.email,role:me.role,can:async p=>p==='data.write'?['admin','thukho'].includes(me.role):true};
  if(name==='downloads')return{save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}};
  throw new Error('Không hỗ trợ: '+name)}};
})();
