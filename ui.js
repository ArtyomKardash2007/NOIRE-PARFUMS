(function(){
const U=NOIRE.util, R=()=>NOIRE.repo, esc=U.esc;
const I={home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',users:'M9 11a4 4 0 100-8 4 4 0 000 8M2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 010 7M18 15c2.500.8 4 2.800 4 6',
 grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',chart:'M4 21V10M10 21V3M16 21v-7M22 21H2',check:'M9 11l3 3 8-9M20 12v8H4V4h11',
 award:'M12 15a6 6 0 100-12 6 6 0 000 12M8.500 14L7 22l5-3 5 3-1.500-8',news:'M4 4h13v16H4zM17 8h3v10a2 2 0 01-3 2M7 8h7M7 12h7M7 16h4',
 flask:'M9 3h6M10 3v5L5 18a2 2 0 002 3h10a2 2 0 002-3L14 8V3M7.500 14h9',spark:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',tag:'M3 3h8l10 10-8 8L3 11zM7.500 7.500h.01',
 star:'M12 3l2.8 5.800 6.200.9-4.500 4.400 1.100 6.200L12 17.400 6.400 20.300l1.100-6.200L3 9.700l6.200-.9z',phone:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2',
 menu:'M3 6h18M3 12h18M3 18h12',close:'M5 5l14 14M19 5L5 19',chev:'M6 9l6 6 6-6',arrow:'M4 12h16M14 6l6 6-6 6',back:'M20 12H4M10 6l-6 6 6 6',search:'M11 18a7 7 0 100-14 7 7 0 000 14M16 16l5 5',
 copy:'M9 9h11v11H9zM5 15H4V4h11v1',crown:'M3 7l4 4 5-7 5 7 4-4-2 12H5z',heart:'M12 20S3 14.500 3 8.500C3 5 8.500 3 12 7c3.500-4 9-2 9 1.500C21 14.500 12 20 12 20',
 bolt:'M13 2L4 14h7l-1 8 10-13h-7z',target:'M12 21a9 9 0 100-18 9 9 0 000 18M12 16a4 4 0 100-8 4 4 0 000 8M12 12h.01',shield:'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5',
 bulb:'M9 18h6M10 21h4M12 3a6 6 0 00-3.500 11c.7.600 1 1.200 1 2h5c0-.8.3-1.400 1-2A6 6 0 0012 3',laurel:'M12 21C6 20 3 15 4 7M12 21c6-1 9-6 8-14M5 11l3 1M5 15l4 0M19 11l-3 1M19 15h-4M12 7v6'};
const UI=NOIRE.ui={};
UI.icon=(n,c='')=>`<svg class="ico ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
UI.stars=n=>`<span class="stars" role="img" aria-label="Оценка ${n} из 5">${[1,2,3,4,5].map(i=>`<i class="${i<=Math.round(n)?'on':''}">★</i>`).join('')}</span>`;
UI.pageHead=(title,text,aside='')=>`<header class="page-head"><div><h1>${title}</h1><p>${text}</p></div>${aside}</header>`;
UI.sectionHead=(title,href,link)=>`<div class="section-head"><h2>${title}</h2>${href?`<a class="more" href="${href}">${link} ${UI.icon('arrow')}</a>`:''}</div>`;
UI.back=(href,label)=>`<a class="back" href="${href}">${UI.icon('back')} ${label}</a>`;
UI.empty=text=>`<div class="empty">${text}</div>`;
UI.chips=(name,items,active)=>`<div class="chips" role="group">${items.map(([v,l])=>`<button type="button" class="chip" data-filter="${name}" data-value="${esc(v)}" aria-pressed="${v===active}">${esc(l)}</button>`).join('')}</div>`;
UI.select=(id,label,items,value)=>`<label class="field inline"><span>${label}</span><select id="${id}">${items.map(([v,l])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
UI.empCard=e=>`<a class="card emp" href="#employee-${e.id}">
 <div class="emp-top"><span class="emp-dept">${R().department(e.departmentId).short}</span><span class="emp-rating">★ ${U.dec(e.rating)}</span></div>
 <h3 class="emp-name">${e.name.split(' ')[0]}<em>${e.name.split(' ').slice(1).join(' ')}</em></h3>
 <p class="emp-pos">${e.position}</p><p class="emp-bio">${e.bio}</p>
 <dl class="emp-stats"><div><dt>Баллы за месяц</dt><dd>${U.num(e.monthPoints)}</dd></div><div><dt>Задачи</dt><dd>${e.completedCount}</dd></div><div><dt>Награды</dt><dd>${e.achievementIds.length}</dd></div></dl>
 <span class="emp-open">Открыть профиль ${UI.icon('arrow')}</span></a>`;
UI.priceHTML=(price,off)=>off?`<s>${U.money(price)}</s> <strong>${U.money(Math.round(price*(1-off/100)))}</strong>`:`<strong>${U.money(price)}</strong>`;
UI.productCard=p=>{const off=R().discountFor(p.id),v=p.variants[1],isNew=p.releaseDate&&U.daysLeft(p.releaseDate)<=0&&U.daysLeft(p.releaseDate)>-60,soon=p.releaseDate&&U.daysLeft(p.releaseDate)>0;
 return `<a class="card product" href="#product-${p.id}"><div class="product-art" style="--tone:${p.bottle.bg}">${NOIRE.art.bottle(p)}<div class="badges">${off?`<span class="badge dark">−${off}%</span>`:''}${isNew?'<span class="badge">Новинка</span>':''}${soon?'<span class="badge">Скоро</span>':''}</div></div>
 <div class="product-body"><span class="product-family">${p.family}</span><h3>${p.name}</h3><p>${p.description}</p>
 <dl class="mini-notes"><div><dt>Верх</dt><dd>${p.notes.top.join(', ')}</dd></div><div><dt>Сердце</dt><dd>${p.notes.heart.join(', ')}</dd></div><div><dt>База</dt><dd>${p.notes.base.join(', ')}</dd></div></dl>
 <div class="product-foot"><span class="price">${UI.priceHTML(v.price,off)}</span><span class="muted">${v.ml} мл</span></div></div></a>`;};
UI.awardCard=(a,extra='')=>`<div class="card award"><span class="award-ico">${UI.icon(a.icon)}</span><div><h4>${a.title}</h4><p>${a.desc}</p>${extra}</div></div>`;
UI.newsCard=n=>`<a class="card news" href="#article-${n.id}"><span class="meta">${n.category} · ${U.date(n.date)}</span><h3>${n.title}</h3><p>${n.lead}</p><span class="emp-open">Читать ${UI.icon('arrow')}</span></a>`;
UI.eventRow=v=>`<li><button type="button" class="event" data-action="event" data-id="${v.id}"><span class="event-date"><b>${U.date(v.date,{day:'numeric'})}</b>${U.date(v.date,{day:'numeric',month:'short'}).replace(/^\d+\s/,'')}</span><span class="event-body"><strong>${v.title}</strong><small>${v.time} · ${v.place}</small></span></button></li>`;
UI.reviewCard=r=>{const p=R().product(r.productId);return `<article class="card review"><div class="review-top">${UI.stars(r.rating)}<time datetime="${r.date}">${U.date(r.date)}</time></div><p>${esc(r.text)}</p><footer><strong>${esc(r.name)}</strong><a href="#product-${p.id}">${p.name}</a></footer></article>`};
UI.wa=text=>R().contacts.whatsapp+'?text='+encodeURIComponent(text);
UI.waButton=(text,label,cls='btn')=>`<a class="${cls}" href="${UI.wa(text)}" target="_blank" rel="noopener">${label}</a>`;

UI.toast=(msg,type='ok')=>{
  const t=document.createElement('div');t.className='toast '+type;t.innerHTML=`<span>${type==='ok'?'✓':'!'}</span><p>${esc(msg)}</p>`;
  document.getElementById('toasts').append(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),350)},4200);
};
UI.modal=(title,html,onMount)=>{
  const d=document.getElementById('modal'), last=document.activeElement;
  d.innerHTML=`<div class="modal-box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><button type="button" class="icon-btn modal-x" data-action="close-modal" aria-label="Закрыть">${UI.icon('close')}</button><h2>${title}</h2>${html}</div>`;
  d.hidden=false;document.body.classList.add('locked');UI._return=last;
  (d.querySelector('input,select,textarea')||d.querySelector('button')).focus();onMount&&onMount(d);
};
UI.closeModal=()=>{const d=document.getElementById('modal');if(d.hidden)return;d.hidden=true;d.innerHTML='';document.body.classList.remove('locked');UI._return&&UI._return.focus&&UI._return.focus()};
UI.copy=async text=>{
  try{await navigator.clipboard.writeText(text);UI.toast('Скопировано: '+text)}
  catch(e){UI.toast('Не удалось скопировать. Выделите текст вручную: '+text,'warn')}
};
/* проверка полей: rules = {имя:[функция, сообщение]} */
UI.validate=(form,rules)=>{
  let first=null;const data={};
  for(const [name,[test,msg]] of Object.entries(rules)){
    const el=form.elements[name], value=String(el.value||'').trim(), ok=test(value);
    const wrap=(el.closest?el:el[0]).closest('.field'), box=wrap.querySelector('.error');
    wrap.classList.toggle('invalid',!ok);box.textContent=ok?'':msg;data[name]=value;
    if(!ok&&!first)first=el.focus?el:el[0];
  }
  first&&first.focus();return first?null:data;
};
})();
