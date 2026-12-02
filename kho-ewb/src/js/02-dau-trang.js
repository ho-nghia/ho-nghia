// ---------- header ----------
function header(){
  const live=C.lots.filter(l=>l.t>0);
  const cnt=k=>live.filter(l=>l.st[0]===k);
  const soon=cnt('Sắp hết hạn'),bad=cnt('Đã hết hạn'),ok=cnt('Còn hạn');
  const biaSku=[...C.sk.values()].filter(a=>isBia(a.sku)&&a.t>0).length;
  const nvlSku=[...C.sk.values()].filter(a=>!isBia(a.sku)&&a.t>0).length;
  const sum=a=>num(a.reduce((s,l)=>s+l.t,0));
  $('#kpis').innerHTML=[
    ['ok',ok.length,`lô còn hạn · ${sum(ok)} đv`],['soon',soon.length,`lô sắp hết hạn (≤ ${thr} ngày) · ${sum(soon)} đv`],
    ['bad',bad.length,`lô đã hết hạn · ${sum(bad)} đv`],['',biaSku,'mã bia đang có hàng'],['',nvlSku,'mã NVL đang có hàng']
  ].map(([c,v,l])=>`<div class="kpi ${c}"><b>${num(v)}</b><span>${esc(l)}</span></div>`).join('');
  const last=[...S.nhap,...S.xuat].map(r=>r.ngay).filter(Boolean).sort().pop();
  $('#sub').textContent=`${num(S.nhap.length)} phiếu nhập · ${num(S.xuat.length)} phiếu xuất · ${num(S.huy.length)} phiếu hủy${last?' · cập nhật đến '+dmy(last):''} · hôm nay ${dmy(todayISO())}`;
  mHead(biaSku,soon.length+bad.length);
  $('#runsum').textContent=live.length?`${live.length} lô · chạm vào chấm để xem chi tiết`:'';
  draw();
}
const svg=$('#svg'),fig=$('#fig'),tip=$('#tip');
{const TH=['auto','light','dark'],TL={auto:'Nền: Tự động',light:'Nền: Sáng',dark:'Nền: Tối'};let th='auto';try{th=localStorage.getItem('ewb-theme')||'auto'}catch(e){}
  const ap=()=>{if(th==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=th;$('#theme').textContent=TL[th]};ap();
  $('#theme').addEventListener('click',()=>{th=TH[(TH.indexOf(th)+1)%3];try{localStorage.setItem('ewb-theme',th)}catch(e){}ap()});
  const rb=$('#runbox');try{rb.open=localStorage.getItem('ewb-run')==='1'}catch(e){}
  rb.addEventListener('toggle',()=>{try{localStorage.setItem('ewb-run',rb.open?'1':'0')}catch(e){}if(rb.open)requestAnimationFrame(()=>draw())})}
function draw(){
  if(!C)return;const W=fig.clientWidth,H=fig.clientHeight,live=C.lots.filter(l=>l.t>0&&l.hsd);
  if(W<40||H<40)return;
  if(!live.length){svg.innerHTML=`<text x="0" y="40" style="fill:var(--mute)" font-size="15">Chưa có lô bia nào còn hàng.</text>`;return}
  const t0=Date.parse(todayISO()),ds=live.map(l=>l.d),mn=Math.min(-30,...ds),mx=Math.max(thr+60,...ds);
  const X=d=>16+(d-mn)/(mx-mn)*(W-32),y0=H-30,mt=Math.max(...live.map(l=>l.t));
  let s=`<rect x="${X(mn)}" y="10" width="${X(0)-X(mn)}" height="${y0-10}" fill="#c0321d" opacity=".22"/><rect x="${X(0)}" y="10" width="${X(thr)-X(0)}" height="${y0-10}" fill="#f0b429" opacity=".18"/>`;
  s+=`<line x1="16" x2="${W-16}" y1="${y0}" y2="${y0}" style="stroke:var(--line)"/>`;
  const step=W<520?180:90;
  for(let d=Math.ceil(mn/step)*step;d<=mx;d+=step){const x=X(d),dt=new Date(t0+d*864e5);s+=`<line x1="${x}" x2="${x}" y1="${y0}" y2="${y0+5}" style="stroke:var(--mute)"/><text x="${x}" y="${y0+20}" style="fill:var(--mute)" font-size="13" text-anchor="middle">${d===0?'Hôm nay':String(dt.getUTCMonth()+1).padStart(2,'0')+'/'+String(dt.getUTCFullYear()).slice(2)}</text>`}
  s+=`<line x1="${X(0)}" x2="${X(0)}" y1="10" y2="${y0}" style="stroke:var(--ink)" stroke-dasharray="3 3"/>`;
  const col={'Còn hạn':'#4cae5c','Sắp hết hạn':'#f0b429','Đã hết hạn':'#e5533d'};
  live.forEach((l,i)=>{const r=4+Math.sqrt(l.t/mt)*12,y=18+((i*37)%(y0-40));s+=`<circle data-i="${i}" cx="${X(l.d)}" cy="${y+r/2}" r="${r}" fill="${col[l.st[0]]||'#aaa'}" fill-opacity=".85" style="stroke:var(--bg)"/>`});
  svg.innerHTML=s;svg._live=live;
}
new ResizeObserver(draw).observe(fig);
function showTip(e){const c=e.target.closest('circle');if(!c){tip.style.display='none';return}const l=svg._live[c.dataset.i],it=IT.get(l.sku);
  tip.innerHTML=`<b>${esc(it?.ten||l.sku)}</b><br>Lô ${esc(l.lo)} · tồn ${num(l.t)} ${esc(it?.dvt||'')}<br>HSD ${dmy(l.hsd)} (${l.d<0?'quá '+(-l.d):'còn '+l.d} ngày)`;
  tip.style.display='block';const b=fig.getBoundingClientRect(),x=Math.min(e.clientX-b.left+10,b.width-tip.offsetWidth);tip.style.left=Math.max(0,x)+'px';tip.style.top=Math.max(0,e.clientY-b.top-tip.offsetHeight-8)+'px'}
svg.addEventListener('pointermove',showTip);svg.addEventListener('click',showTip);svg.addEventListener('pointerleave',()=>tip.style.display='none');

