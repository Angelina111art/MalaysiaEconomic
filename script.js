'use strict';
if (typeof DATA !== 'undefined') {
 const $=id=>document.getElementById(id);
 const fmt=(n,max=2)=>n==null?'—':n.toLocaleString('uk-UA',{maximumFractionDigits:max});
 const prec=d=>[6,8].includes(d.id)?3:2;
 const val=(d,n)=>fmt(n,prec(d));
 const tone=s=>['Оптимальний','Задовільний'].includes(s)?'good':s==='Незадовільний'?'mid':'bad';
 const badge=d=>`<span class="status ${tone(d.status)}">${d.status}</span>`;
 const trend=d=>`<span class="trend ${d.trend==='Позитивна'?'good':'bad'}">${d.trend==='Позитивна'?'✓':'!'} ${d.trend}</span>`;
 const group=$('group-filter'),status=$('status-filter'),tr=$('trend-filter'),sel=$('chart-select');
 const opt=(s,v,t=v)=>{let o=document.createElement('option');o.value=v;o.textContent=t;s.append(o)};
 [...new Set(DATA.map(d=>d.group))].forEach(v=>opt(group,v));
 [...new Set(DATA.map(d=>d.status))].forEach(v=>opt(status,v));
 DATA.forEach(d=>opt(sel,d.id,d.title));
 function filtered(){return DATA.filter(d=>(!group.value||d.group===group.value)&&(!status.value||d.status===status.value)&&(!tr.value||d.trend===tr.value))}
 function render(){const items=filtered();$('filter-count').textContent=`Показано ${items.length} із ${DATA.length} показників. Фільтри діють на таблицю й детальні оцінки.`;
 $('indicator-body').innerHTML=items.map(d=>`<tr><td><button class="table-link" data-chart="${d.id}">${d.title}</button><br><small class="muted">${d.group} · ${d.years[0]}–${d.years.at(-1)}</small></td><td><strong>${val(d,d.avg)}</strong><br><small>${d.unit}</small></td><td>${d.interval}</td><td>${badge(d)}</td><td>${trend(d)}</td></tr>`).join('')||'<tr><td colspan="5">Немає показників за вибраними фільтрами.</td></tr>';
 $('detail-grid').innerHTML=items.map(d=>`<article class="panel detail-card"><div class="detail-top"><span class="detail-num">${String(d.id).padStart(2,'0')} / ${d.group}</span>${badge(d)}</div><h3>${d.title}</h3><div class="detail-value">${val(d,d.avg)} <small>${d.unit}</small></div><p>${trend(d)} · ${d.interval}</p><p>${d.analysis}</p><p class="card-risk"><strong>Інтерпретація:</strong> ${d.risk}</p><button class="button secondary" data-chart="${d.id}">Переглянути графік ↑</button></article>`).join('')||'<p class="empty">Змініть фільтри, щоб побачити детальний аналіз.</p>';
 }
 function chart(){const d=DATA.find(x=>x.id===Number(sel.value))||DATA[0], valid=d.values.filter(v=>v!=null), band=$('show-band').checked, mean=$('show-mean').checked;
 const W=840,H=325,L=65,R=23,T=20,B=48, pw=W-L-R,ph=H-T-B;
 let range=[...valid];if(band){range.push(d.lo);if(d.hi!=null)range.push(d.hi)}if(mean)range.push(d.avg);
 let low=Math.min(...range),high=Math.max(...range),span=high-low||1;low-=span*.10;high+=span*.10;
 const x=i=>L+i*pw/(d.years.length-1),y=v=>T+(high-v)*ph/(high-low);
 const color=tone(d.status)==='good'?'#cceae1':tone(d.status)==='mid'?'#ffebc6':'#f9dce1';
 let svg=`<svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Динаміка: ${d.title}"><title>${d.title}</title><desc>Річні спостереження, без заповнення пропусків.</desc>`;
 if(band){let top=d.hi==null?T:y(d.hi),bottom=y(d.lo);svg+=`<rect x="${L}" y="${top}" width="${pw}" height="${Math.max(0,bottom-top)}" fill="${color}" opacity=".65"/><line x1="${L}" x2="${W-R}" y1="${bottom}" y2="${bottom}" stroke="#8798a4" stroke-dasharray="3 4"/>`;if(d.hi!=null)svg+=`<line x1="${L}" x2="${W-R}" y1="${top}" y2="${top}" stroke="#8798a4" stroke-dasharray="3 4"/>`}
 for(let i=0;i<=5;i++){let v=low+(high-low)*i/5, yy=y(v);svg+=`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="#d9e2e7"/><text x="${L-9}" y="${yy+4}" text-anchor="end">${fmt(v,3)}</text>`}
 d.years.forEach((yr,i)=>{svg+=`<text x="${x(i)}" y="${H-16}" text-anchor="middle">${yr}</text>`});
 if(mean)svg+=`<line x1="${L}" x2="${W-R}" y1="${y(d.avg)}" y2="${y(d.avg)}" stroke="#7b5b9b" stroke-width="2" stroke-dasharray="7 5"/>`;
 let path='',prev=false;d.values.forEach((v,i)=>{if(v==null){prev=false;return}path+=`${prev?'L':'M'}${x(i)},${y(v)} `;prev=true});
 svg+=`<path d="${path}" fill="none" stroke="#087d78" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
 d.values.forEach((v,i)=>{if(v==null)return;let txt=`${d.years[i]}: ${fmt(v,5)} ${d.unit}`;svg+=`<circle class="point" cx="${x(i)}" cy="${y(v)}" r="4.8" fill="#087d78" stroke="white" stroke-width="1.5" tabindex="0" role="button" aria-label="${txt}" data-tip="${txt}"><title>${txt}</title></circle>`});svg+='</svg>';
 let rows=d.years.map((yr,i)=>`<tr><td>${yr}</td><td>${fmt(d.values[i],6)}</td>${d.extra.map(e=>`<td>${fmt(e.values[i],6)}</td>`).join('')}</tr>`).join('');
 $('chart-content').innerHTML=`<h3>${d.title} · ${d.unit}</h3><div class="chart-kpis"><div><span>Середнє</span><strong>${val(d,d.avg)}</strong></div><div><span>Інтервал за Excel</span><strong>${d.interval}</strong></div><div><span>Спостереження</span><strong>${valid.length} / ${d.years.length}</strong></div><div><span>Рівень безпеки</span>${badge(d)}</div></div><div class="chart-frame">${svg}</div><p id="point-tip" class="chart-tip" aria-live="polite">Оберіть точку графіка, щоб переглянути річне значення.</p><p class="chart-band-label">${trend(d)} · ${valid.length<d.years.length?'Пропущені роки не з’єднано лінією.':'Усі роки заповнені.'} Межі інтервалу: ${d.interval} ${d.unit}.</p><p>${d.analysis}</p><p><strong>Інтерпретація:</strong> ${d.risk}</p><details><summary>Річні дані та вихідні значення</summary><div class="table-scroll"><table><thead><tr><th>Рік</th><th>${d.unit}</th>${d.extra.map(e=>`<th>${e.label}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><p class="muted">— відсутнє спостереження. Джерело: аркуш ${d.id} файлу «Осінська_теорія.xlsx».</p></details>`;
 $('chart-content').querySelectorAll('.point').forEach(pt=>{const show=()=>{$('point-tip').textContent=pt.dataset.tip};['pointerenter','focus','click'].forEach(e=>pt.addEventListener(e,show));pt.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}})});
 }
 [group,status,tr].forEach(el=>el.addEventListener('change',render));$('reset').addEventListener('click',()=>{group.value=status.value=tr.value='';render()});[sel,$('show-band'),$('show-mean')].forEach(el=>el.addEventListener('change',chart));document.addEventListener('click',e=>{const button=e.target.closest('[data-chart]');if(button){sel.value=button.dataset.chart;chart();document.getElementById('details').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});sel.focus({preventScroll:true})}});render();chart();
}
