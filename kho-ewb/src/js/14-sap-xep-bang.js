// ---------- sắp xếp bảng: bấm tiêu đề cột ----------
const SORT={};
const cellVal=c=>{const i=c.querySelector('input,select');let t=(i?i.value:c.textContent).trim();if(!t)return null;let m;
  if(m=t.match(/^(\d{2})\/(\d{2})\/(\d{4})/))return[0,+(m[3]+m[2]+m[1])];
  if(m=t.match(/^[-−+]?[\d.]+(,\d+)?\s*%?/)){const v=Number(m[0].replace(/[\s%+]/g,'').replace('−','-').replace(/\./g,'').replace(',','.'));if(!isNaN(v)&&/^[-−+]?[\d.,]+\s*(%|L|KG|Keg|thùng)?$/i.test(t.split(/\s·\s|\n/)[0].trim()))return[0,v]}
  if(i&&i.type==='date'&&t)return[0,+t.replace(/-/g,'')];
  return[1,t.toLocaleLowerCase('vi')]};
function sortBody(t,i,dir){const b=t.tBodies[0];if(!b)return;const rows=[...b.rows];if(rows.some(r=>r.cells.length!==t.tHead.rows[0].cells.length))return;
  const k=rows.map((r,n)=>({r,n,v:cellVal(r.cells[i])}));
  k.sort((a,c)=>{if(!dir)return a.n-c.n;if(a.v===null||c.v===null)return a.v===null?(c.v===null?a.n-c.n:1):-1;
    if(a.v[0]!==c.v[0])return(a.v[0]-c.v[0])*dir;const d=a.v[0]?String(a.v[1]).localeCompare(c.v[1],'vi',{numeric:true}):a.v[1]-c.v[1];return(d||a.n-c.n)*(d?dir:1)});
  for(const x of k)b.appendChild(x.r)}
function applySort(){document.querySelectorAll('#view table').forEach((t,ti)=>{const h=t.tHead?.rows[0];if(!h||!t.tBodies[0]||t.tBodies[0].rows.length<2)return;const key=view+':'+ti;
  [...h.cells].forEach((c,i)=>{if(!c.textContent.trim())return;c.classList.add('srt');c.dataset.si=i;c.dataset.sk=key;c.title='Bấm để sắp xếp';c.removeAttribute('aria-sort')});
  t._orig=t._orig||[...t.tBodies[0].rows];const s=SORT[key];if(s&&s.dir){sortBody(t,s.i,s.dir);h.cells[s.i]?.setAttribute('aria-sort',s.dir>0?'ascending':'descending')}})}
$('#view').addEventListener('click',e=>{const th=e.target.closest('th.srt');if(!th)return;const key=th.dataset.sk,i=+th.dataset.si,t=th.closest('table'),s=SORT[key];
  const dir=!s||s.i!==i?1:s.dir===1?-1:s.dir===-1?0:1;SORT[key]={i,dir};
  if(!dir){const b=t.tBodies[0];for(const r of t._orig||[])if(r.isConnected||true)b.appendChild(r)}else sortBody(t,i,dir);
  [...th.parentElement.cells].forEach(c=>c.removeAttribute('aria-sort'));if(dir)th.setAttribute('aria-sort',dir>0?'ascending':'descending')});
