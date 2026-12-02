// ---------- bộ lọc Nhóm hàng / Loại bia trong phiếu nhập, xuất, san ----------
const FL_MODES=new Set(['nhap','xuat','san']),FLF={nhom:'',loai:''};
const flN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
const FL_STOP=new Set('bia beer keg kegs lon chai can cans bottle bottles thùng hộp x ml l lít east west ew đà lạt da lat dalat the và loại bán thành phẩm tp gia công toucan mùa warning zone wz rv chưa dán nhãn'.split(' '));
const flOwn=i=>{const g=String(i.giacong||'').trim().toUpperCase();if(g)return g==='MUA'?'MÙA':g==='WZ'?'WARNING ZONE':g;const s=String(i.sku).toUpperCase();
  return s.startsWith('MUA')?'MÙA EW':s.startsWith('TOU')?'TOUCAN':s.startsWith('WZ')?'WARNING ZONE':s.startsWith('RV')?'RV':'EW'};
function flFam(i){if(!i||!BIA.has(i.nhom))return'';
  const w=String(i.ten||'').split(/[^\p{L}\p{N}]+/u).filter(x=>{const n=flN(x);return n&&!FL_STOP.has(x.toLowerCase())&&!/^\d/.test(n)&&!/^x\d+$/.test(n)&&!/^(keg|lon|chai|f)\d+/.test(n)&&!/^\d+(ml|l)$/.test(n)});
  const lab=w.map(x=>x===x.toUpperCase()?x:x[0].toUpperCase()+x.slice(1).toLowerCase()).join(' ')||'Khác',o=flOwn(i);return(o!=='EW'?o+' · ':'')+lab}
const flLists=()=>[...frm.querySelectorAll('datalist')].filter(d=>!['nguon','khs','bias','nhoms','dvts'].includes(d.id));
const flAll=d=>{if(d._mine!==d.innerHTML)d._all=[...d.options].map(o=>[o.value,o.textContent||o.label||'']);return d._all};
const flItems=()=>[...new Set(flLists().flatMap(d=>flAll(d).map(x=>x[0])))].map(s=>IT.get(s)).filter(Boolean);
const flOk=it=>(!FLF.nhom||it.nhom===FLF.nhom)&&(!FLF.loai||flFam(it)===FLF.loai);
function flApply(){const bar=frm.querySelector('#flbar');if(!bar)return;const its=flItems();
  for(const d of flLists()){const keep=flAll(d).filter(([v])=>{const it=IT.get(v);return!it||flOk(it)});
    setDL(d,keep.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join(''));d._mine=d.innerHTML}
  const n=its.filter(flOk).length;bar.querySelector('#flcnt').textContent=FLF.nhom||FLF.loai?`${n}/${its.length} mã phù hợp`:`${its.length} mã`}
function flLoaiOpts(){const s=frm.querySelector('#flLoai');if(!s)return;const fam=[...new Set(flItems().filter(i=>!FLF.nhom||i.nhom===FLF.nhom).map(flFam).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
  if(FLF.loai&&!fam.includes(FLF.loai))FLF.loai='';s.innerHTML=`<option value="">Tất cả loại bia</option>`+fam.map(f=>`<option ${f===FLF.loai?'selected':''}>${esc(f)}</option>`).join('');s.disabled=!fam.length}
function flBuild(){if(!FL_MODES.has(mode)||!dlg.open||frm.querySelector('#flbar'))return;const h=frm.querySelector('h2'),its=flItems();if(!h||!its.length)return;
  FLF.nhom='';FLF.loai='';const nh=[...new Set(its.map(i=>i.nhom).filter(Boolean))].sort((a,b)=>(BIA.has(b)-BIA.has(a))||a.localeCompare(b,'vi'));
  h.insertAdjacentHTML('afterend',`<div id="flbar" class="flbar"><b>Lọc mã:</b><select id="flNhom" aria-label="Lọc nhóm hàng"><option value="">Tất cả nhóm</option>${nh.map(x=>`<option>${esc(x)}</option>`).join('')}</select><select id="flLoai" aria-label="Lọc loại bia"></select><small id="flcnt"></small></div>`);
  flLoaiOpts();flApply()}
new MutationObserver(()=>flBuild()).observe(frm,{childList:true});
frm.addEventListener('input',e=>{const t=e.target;if(t.id==='flNhom'){FLF.nhom=t.value;flLoaiOpts()}else if(t.id==='flLoai')FLF.loai=t.value;else return;if(frm.querySelector('#flbar'))flApply()});


