
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:3});
const num=v=>(v===null||v===undefined||v==='')?'':nf.format(v);
const BIA=new Set(['Bia Keg','Bia lon','Bia Chai','Bia','Bán Thành Phẩm']);
const CHU=['EW','TOUCAN','WARNING ZONE','MÙA','RV'];
const NGUON=['CBB','ABA','KH','VL','San bia','Nhà cung cấp'];
const KH=['Q1','NH-BB Đà Nẵng','CBB','TOUCAN','WARNING ZONE','MÙA','RV'];
const todayISO=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const dmy=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';
const days=s=>s?Math.round((Date.parse(s)-Date.parse(todayISO()))/864e5):null;
const addMonths=(s,m)=>{const d=new Date(s+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+Number(m));return d.toISOString().slice(0,10)};
let thr=100;try{thr=Number(localStorage.getItem('ewb-thr'))||100}catch(e){}
$('#thr').value=thr;

const BASE=JSON.parse($('#items').textContent);
const COLS=['nhap','xuat','huy','san','mahang','bon','bonlog','congthuc','thaythe','kegle','bonluutru','luhu','vokeg'];
const S={nhap:[],xuat:[],huy:[],san:[],mahang:[],bon:[],bonlog:[],congthuc:[],thaythe:[],kegle:[],bonluutru:[],luhu:[],vokeg:[],got:{},db:null,write:true,dl:null};
let IT=new Map(),C=null;

function catalog(){IT=new Map();for(const i of BASE)if(!IT.has(i.sku)&&i.ten&&i.nhom)IT.set(i.sku,i);for(const i of S.mahang)IT.set(i.sku,i)}
const isBia=sku=>BIA.has(IT.get(sku)?.nhom);
const chu=sku=>{const i=IT.get(sku);return i?.giacong||(/^MUA/i.test(i?.sku||'')?'MÙA EW':'EW')};
function lotStatus(t,hsd){if(t<=0)return['Đã xuất hết','t-mute'];const d=days(hsd);if(d===null)return['Không có HSD','t-mute'];if(d<0)return['Đã hết hạn','t-bad'];if(d<=thr)return['Sắp hết hạn','t-soon'];return['Còn hạn','t-ok']}

// dung tích (lít) của 1 đơn vị: "20L", "330ml x 24", hoặc "keg30" trong tên
function litre(sku){const i=IT.get(sku)||{},q=String(i.quycach||''),t=String(i.ten||'');let m;
  if(m=q.match(/(\d+(?:[.,]\d+)?)\s*ml\s*x\s*(\d+)/i))return parseFloat(m[1].replace(',','.'))*+m[2]/1000;
  if(m=q.match(/(\d+(?:[.,]\d+)?)\s*ml\b/i))return parseFloat(m[1].replace(',','.'))/1000;
  if(m=q.match(/(\d+(?:[.,]\d+)?)\s*l\b/i))return parseFloat(m[1].replace(',','.'));
  if(m=t.match(/keg\s*(\d+)/i))return +m[1];
  if(m=t.match(/(\d+)\s*ml\s*x\s*(\d+)/i))return +m[1]*+m[2]/1000;return 0}
const n0=v=>+v||0;
// chỉ ghi lại danh sách gợi ý khi nội dung đổi (ghi lại lúc đang gõ sẽ làm mất danh sách thả xuống)
const setDL=(d,html)=>{if(d&&d._h!==html){d.innerHTML=html;d._h=html}};
// khóa "loại bia": bỏ phần bao bì (keg30, chai 330ml x 24, lon…) và thương hiệu East West
const bkey=t=>{let s=String(t||'').toLowerCase().normalize('NFC').replace(/\(.*?\)/g,' ');
  s=s.replace(/^.*?\b(keg\s*\d*\s*l?|chai|lon)\b(\s*\d+(?:[.,]\d+)?\s*ml)?(\s*x\s*\d+)?\s*(-\s*)?/,'');
  return s.replace(/^(bia|rượu)\s+/,'').replace(/\beast west\b/g,'').replace(/chưa dán/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()};
const isKeg=sku=>{const i=IT.get(sku);return!!i&&BIA.has(i.nhom)&&(/keg/i.test(i.ten||'')||/keg/i.test(i.dvt||''))};
// diễn giải phiếu san dễ đọc: "East West IPA: 4 keg30 san thành 6 keg20, dư 9 L keg lẻ"
const beerName=sku=>{const t=String(IT.get(sku)?.ten||sku||'');const k=t.indexOf(' - ');return(k>=0?t.slice(k+3):t).trim()};
const packName=sku=>isKeg(sku)&&litre(sku)?'keg'+Math.round(litre(sku)):(IT.get(sku)?.dvt||'');
function sanText(p){const v=(p.vao||[]).filter(x=>x.sku),src=v[0]?.sku||(p.ra||[])[0]?.sku||p.klsku;
  const vin=[...v.filter(x=>n0(x.sl)>0).map(x=>`${num(x.sl)} ${packName(x.sku)}`),...(n0(p.kl?.lit)>0?[`${num(p.kl.lit)} L keg lẻ`]:[])];
  const out=(p.ra||[]).filter(o=>o.sku).map(o=>`${num(o.sl)} ${packName(o.sku)}`);
  return`${beerName(src)}: ${vin.join(' + ')||'—'} san thành ${out.join(' + ')||'—'}${n0(p.litle)>0?`, dư ${num(p.litle)} L keg lẻ`:''}`}
const NHK={'Bia Keg':'k0','Bia lon':'k1','Bia Chai':'k2','Bia':'k3','Bán Thành Phẩm':'k3','Malt':'k4','HOP':'k5','Men':'k6','Hương':'k7','Phụ gia':'k8','Nước ép':'k8','Muối':'k10','Hóa chất':'k11','Bao Bì':'k9'};
const nhomTag=n=>n?`<span class="tag ${NHK[n]||'k9'}">${esc(n)}</span>`:'';
const CAT=['Malt','Hop','Men','Hương','Phụ gia','Muối'],CATK=['k4','k5','k6','k7','k8','k10'];
const catOf=sku=>{const n=String(IT.get(sku)?.nhom||'').toLowerCase();return n==='malt'?'Malt':n==='hop'?'Hop':n==='men'?'Men':n==='hương'?'Hương':n==='muối'?'Muối':'Phụ gia'};
const pct=t=>num(Math.round(n0(t||1)*1e4)/100)+'%';
function compute(){
  catalog();
  const sk=new Map(),lots=new Map();
  const g=s=>{if(!sk.has(s))sk.set(s,{sku:s,n:0,x:0,h:0,sr:0,sv:0,ld:new Set()});return sk.get(s)};
  const addLot=(sku,lo,nsx,hsd,ngay,tu,q,f)=>{if(!isBia(sku))return;const k=sku+'|'+(lo||'');if(!lots.has(k))lots.set(k,{sku,lo:lo||'',nsx,hsd,n:0,x:0,h:0,sr:0,sv:0,ngay,tu:new Set(),ld:new Set()});const L=lots.get(k);L[f]+=q;L.hsd=L.hsd||hsd;L.nsx=L.nsx||nsx;if(tu)L.tu.add(tu);if(ngay&&ngay<L.ngay)L.ngay=ngay};
  for(const r of S.nhap){g(r.sku).n+=n0(r.sl);addLot(r.sku,r.lo,r.nsx,r.hsd,r.ngay,r.tu,n0(r.sl),'n');const ld=String(r.lydo||'').trim();if(ld){g(r.sku).ld.add(ld);lots.get(r.sku+'|'+(r.lo||''))?.ld.add(ld)}}
  for(const p of S.san)for(const o of p.ra||[]){g(o.sku).sr+=n0(o.sl);addLot(o.sku,p.lonhap,p.nsx,p.hsd,p.ngay,'San bia',n0(o.sl),'sr')}
  const sub=(sku,lo,q,f)=>{g(sku)[f]+=q;const L=lots.get(sku+'|'+(lo||''));if(L)L[f]+=q};
  for(const r of S.xuat)sub(r.sku,r.lo,n0(r.sl),'x');
  for(const r of S.huy)if(!r.makl)sub(r.sku,r.lo,n0(r.sl),'h');
  for(const p of S.san)for(const v of p.vao||[])sub(v.sku,v.lo,n0(v.sl),'sv');
  for(const a of sk.values())a.t=a.n+a.sr-a.x-a.sv-a.h;
  for(const L of lots.values()){L.t=L.n+L.sr-L.x-L.sv-L.h;L.d=days(L.hsd);L.st=lotStatus(L.t,L.hsd)}
  // keg lẻ: sinh ra từ phiếu san có lít lẻ còn lại > 0
  const kl=new Map();
  for(const p of S.san)if(p.makl&&n0(p.litle)>0){const v=(p.vao||[])[0]||{};kl.set(p.makl,{ma:p.makl,ngay:p.ngay,sku:v.sku,lo:v.lo,hsd:p.hsd,goc:n0(p.litle),dung:0,huy:0,phieu:p.so})}
  for(const k of S.kegle)if(k.ma&&n0(k.lit)>0)kl.set(k.ma,{ma:k.ma,ngay:k.ngay,sku:k.sku,lo:k.lo,hsd:k.hsd,goc:n0(k.lit),dung:0,huy:0,phieu:k.so,nguon:k.nguon,id:k.id});
  for(const p of S.san)if(p.kl?.ma&&kl.has(p.kl.ma))kl.get(p.kl.ma).dung+=n0(p.kl.lit);
  for(const r of S.huy)if(r.makl&&kl.has(r.makl))kl.get(r.makl).huy+=n0(r.sl);
  for(const k of kl.values()){k.con=+(k.goc-k.dung-k.huy).toFixed(3);const d=days(k.hsd);k.st=k.con<0?['Dùng vượt – kiểm tra','t-bad']:k.con===0?['Đã dùng hết','t-mute']:d!==null&&d<0?['Đã hết hạn','t-bad']:['Còn dùng được','t-ok']}
  C={sk,lots:[...lots.values()],kl:[...kl.values()]};
  markBad();
  C.bon=computeBon();
  C.todo=computeTodo();
}

