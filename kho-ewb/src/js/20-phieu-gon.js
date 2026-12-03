// ---------- phiếu gọn trên điện thoại ----------
const isPhone=()=>matchMedia('(max-width:760px)').matches;
// nút − / + cho ô số lượng (trên máy tính bị ẩn bằng CSS)
function stepify(root){for(const i of root.querySelectorAll('.ln input[name=sl]'))if(!i.parentNode.classList.contains('step')){const s=document.createElement('span');s.className='step';i.before(s);
  s.innerHTML='<button type="button" class="sdn" tabindex="-1" aria-label="Bớt 1">−</button>';s.append(i);s.insertAdjacentHTML('beforeend','<button type="button" class="sup" tabindex="-1" aria-label="Thêm 1">+</button>');i.setAttribute('inputmode','decimal')}}
new MutationObserver(()=>{if(dlg.open)stepify(frm)}).observe(frm,{childList:true,subtree:true});
frm.addEventListener('click',e=>{const b=e.target.closest('.sdn,.sup');if(!b)return;const i=b.parentNode.querySelector('input');i.value=Math.max(0,(+i.value||0)+(b.classList.contains('sup')?1:-1))||'';i.dispatchEvent(new Event('input',{bubbles:true}))});
// đếm số dòng trên nút lưu
frm.addEventListener('input',()=>{if(!isPhone()||!['nhap','xuat'].includes(mode))return;const n=[...frm.querySelectorAll('.lines .ln')].filter(r=>val(r,'sku')).length,s=$('#save');if(s&&!s.disabled)s.textContent=n?`Lưu phiếu · ${n} dòng`:'Lưu phiếu'});
// gom ngày, số phiếu, PO, ghi chú… vào 1 dòng "Thông tin phiếu" thu gọn
function mCompact(){if(!isPhone()||!['nhap','xuat'].includes(mode))return;const f=frm.querySelector('.f');if(!f||frm.querySelector('.minfo'))return;
  const keep=new Set(['kh','tu','chuhang']),labs=[...f.children].filter(el=>el.tagName==='LABEL'&&!keep.has(el.querySelector('input,select')?.name));
  const d=document.createElement('details');d.className='minfo';d.innerHTML='<summary></summary><div class="f"></div>';f.before(d);d.querySelector('.f').append(...labs);
  const sum=()=>{const e=frm.elements,p=[dmy(e.ngay?.value),e.so?.value];if(e.chuhang&&e.chuhang.value!=='EW')p.push(e.chuhang.value);if(e.loainhap&&e.loainhap.value!=='tp'&&e.loainhap.closest('label').style.display!=='none')p.push(e.loainhap.selectedOptions[0].text.split('(')[0].trim());
    d.querySelector('summary').innerHTML=`<span>${esc(p.filter(Boolean).join(' · '))}</span><em>Sửa ▾</em>`};sum();d.addEventListener('input',sum);d.addEventListener('change',sum);
  // chỉ giữ 1 dòng trống
  for(const box of frm.querySelectorAll('.lines')){const em=[...box.children].filter(r=>!val(r,'sku'));em.slice(em.length===box.children.length?1:0).forEach(r=>r.remove())}
  const add=frm.querySelector('.sec [data-add]');if(add){add.textContent='+ Thêm mặt hàng';const box=frm.querySelector('.lines');box.after(add);add.classList.add('madd')}
  stepify(frm)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-new]');if(b&&!b.closest('dialog')&&dlg.open){mCompact();setTimeout(()=>{if(PK)pickShow(PK.i)},0)}});
