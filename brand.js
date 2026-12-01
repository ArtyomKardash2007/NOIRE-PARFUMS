/* Новости, каталог, новинки, акции, отзывы, контакты */
(function(){
const P=NOIRE.pages;
let newsCat='all';
P.news=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,cats=['all',...new Set(R.news().map(n=>n.category))];
 return {title:'Новости компании',html:`${UI.pageHead('Новости компании','Что происходит в NOIRE.')}<div id="nw-chips"></div><div class="grid two" id="nw-list"></div>`,
 mount(root){
  const draw=()=>{root.querySelector('#nw-chips').innerHTML=UI.chips('news',cats.map(c=>[c,c==='all'?'Все':c]),newsCat);root.querySelector('#nw-list').innerHTML=R.news().filter(n=>newsCat==='all'||n.category===newsCat).map(UI.newsCard).join('')};
  root.querySelector('#nw-chips').addEventListener('click',e=>{const b=e.target.closest('[data-value]');if(b){newsCat=b.dataset.value;draw()}});draw();
 }};
};
P.article=id=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,n=R.news().find(x=>x.id===id);if(!n)return null;
 return {title:n.title,nav:'news',html:`${UI.back('#news','Все новости')}<article class="article card"><span class="meta">${n.category} · ${U.date(n.date)}</span><h1>${n.title}</h1><p class="lead">${n.lead}</p>${n.body.map(p=>`<p>${p}</p>`).join('')}</article>
 ${UI.sectionHead('Другие новости','#news','Все новости')}<div class="grid two">${R.news().filter(x=>x.id!==id).slice(0,2).map(UI.newsCard).join('')}</div>`};
};

const cs={q:'',family:'all',sort:'default'};
P.products=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,fam=['all',...new Set(R.products().map(p=>p.family))];
 return {title:'Продукция',html:`${UI.pageHead('Парфюмерия NOIRE',`${R.products().length} ароматов нашего Дома. Цены указаны за флакон 50 мл.`)}
 <div class="toolbar"><label class="field grow"><span>Поиск по названию или ноте</span><input id="pr-q" type="search" value="${U.esc(cs.q)}" placeholder="Например, ваниль"></label>${UI.select('pr-sort','Сортировка',[['default','Порядок каталога'],['asc','Сначала дешевле'],['desc','Сначала дороже'],['name','По названию']],cs.sort)}</div>
 <div id="pr-chips"></div><div class="grid cards" id="pr-list"></div>`,
 mount(root){
  const $=s=>root.querySelector(s),price=p=>p.variants[1].price*(1-R.discountFor(p.id)/100);
  const draw=()=>{
   $('#pr-chips').innerHTML=UI.chips('family',fam.map(f=>[f,f==='all'?'Все семейства':f]),cs.family);
   const q=cs.q.toLowerCase().trim();
   const l=R.products().filter(p=>(cs.family==='all'||p.family===cs.family)&&(!q||[p.name,p.family,...p.notes.top,...p.notes.heart,...p.notes.base].join(' ').toLowerCase().includes(q)));
   if(cs.sort==='asc')l.sort((a,b)=>price(a)-price(b));if(cs.sort==='desc')l.sort((a,b)=>price(b)-price(a));if(cs.sort==='name')l.sort((a,b)=>a.name.localeCompare(b.name));
   $('#pr-list').innerHTML=l.length?l.map(UI.productCard).join(''):UI.empty('Таких ароматов нет. Попробуйте другую ноту или семейство.');
  };
  $('#pr-q').addEventListener('input',e=>{cs.q=e.target.value;draw()});
  $('#pr-sort').addEventListener('change',e=>{cs.sort=e.target.value;draw()});
  $('#pr-chips').addEventListener('click',e=>{const b=e.target.closest('[data-value]');if(b){cs.family=b.dataset.value;draw()}});
  draw();
 }};
};

P.product=id=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,p=R.product(id);if(!p)return null;
 const off=R.discountFor(id),soon=p.releaseDate&&U.daysLeft(p.releaseDate)>0,rev=R.reviews().filter(r=>r.productId===id);
 const note=(title,sub,list)=>`<li><h3>${title}</h3><small>${sub}</small><p>${list.join(' · ')}</p></li>`;
 const meter=(l,v)=>`<li><span>${l}</span><span>${v}%</span><span class="bar"><i style="width:${v}%"></i></span></li>`;
 return {title:p.name,nav:'products',html:`${UI.back('#products','Весь каталог')}
 <section class="pdp"><div class="pdp-art" style="--tone:${p.bottle.bg}">${NOIRE.art.bottle(p,'float')}</div>
 <div class="pdp-info"><span class="product-family">${p.family} · ${p.gender} · ${p.concentration}</span><h1>${p.name}</h1><p class="tagline">${p.tagline}</p><p>${p.description}</p>
  ${rev.length?`<p>${UI.stars(rev.reduce((s,r)=>s+r.rating,0)/rev.length)} <a class="text-link" href="#reviews">отзывов: ${rev.length}</a></p>`:''}
  <fieldset class="volumes"><legend>Объём</legend>${p.variants.map((v,i)=>`<label><input type="radio" name="vol" value="${i}" ${i===1?'checked':''}><span>${v.ml} мл</span></label>`).join('')}</fieldset>
  <p class="price big" id="pd-price" aria-live="polite"></p>
  ${soon?`<p class="status">Выход ${U.date(p.releaseDate)}. Можно оформить предзаказ.</p>`:''}
  <div class="actions"><a class="btn" id="pd-order" target="_blank" rel="noopener">${soon?'Предзаказ':'Заказать'} в WhatsApp</a><button type="button" class="btn ghost" data-action="review-for" data-id="${p.id}">Оставить отзыв</button></div></div></section>
 <section class="card pad"><h2>Пирамида аромата</h2><ol class="pyramid">${note('Верхние ноты','Первое впечатление',p.notes.top)}${note('Ноты сердца','Характер аромата',p.notes.heart)}${note('Базовые ноты','Шлейф',p.notes.base)}</ol></section>
 <div class="grid two"><section class="card pad"><h2>История аромата</h2><p>${p.story}</p></section><section class="card pad"><h2>Звучание</h2><ul class="skills">${meter('Стойкость',p.longevity||80)}${meter('Шлейф',p.sillage||70)}</ul><p class="muted">Оценка тестовой панели. На разной коже аромат звучит по-разному.</p></section></div>
 <section><h2>Отзывы об аромате</h2>${rev.length?`<div class="grid two">${rev.map(UI.reviewCard).join('')}</div>`:UI.empty('Отзывов пока нет. Ваш может стать первым.')}</section>
 ${UI.sectionHead('Вам может понравиться','#products','Весь каталог')}<div class="grid cards">${R.products().filter(x=>x.id!==id).sort((a,b)=>(b.family===p.family)-(a.family===p.family)).slice(0,3).map(UI.productCard).join('')}</div>`,
 mount(root){
  const draw=()=>{const v=p.variants[+root.querySelector('[name=vol]:checked').value],cost=Math.round(v.price*(1-off/100));
   root.querySelector('#pd-price').innerHTML=UI.priceHTML(v.price,off);
   root.querySelector('#pd-order').href=UI.wa(`Здравствуйте! Хочу ${soon?'оформить предзаказ на':'заказать'} ${p.name}, ${v.ml} мл (${U.money(cost)}).`)};
  root.querySelectorAll('[name=vol]').forEach(i=>i.addEventListener('change',draw));draw();
 }};
};

P.new=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util;
 const fresh=R.products().filter(p=>p.releaseDate).sort((a,b)=>b.releaseDate.localeCompare(a.releaseDate));
 return {title:'Новинки',html:`${UI.pageHead('Новинки','Новые ароматы и последние коллекции NOIRE.')}
 <section class="banner winter"><div><span class="meta">Коллекция · Зима 2026</span><h2>Hiver Blanc</h2><p>${R.collections()[0].text}</p><a class="btn" href="#product-neige-blanche">Открыть Neige Blanche</a></div>${NOIRE.art.scene(['neige-blanche','prune-royale'],'Флаконы коллекции Hiver Blanc')}</section>
 <h2>Новые ароматы</h2><div class="stack">${fresh.map(p=>`<article class="card novelty"><div class="product-art" style="--tone:${p.bottle.bg}">${NOIRE.art.bottle(p)}</div><div><span class="meta">${U.daysLeft(p.releaseDate)>0?'Выйдет':'Дата выхода'}: ${U.date(p.releaseDate)}</span><h3>${p.name}</h3><p>${p.story}</p><p class="muted">Коллекция ${p.collection} · ${p.family}</p><a class="btn ghost" href="#product-${p.id}">Подробнее об аромате</a></div></article>`).join('')}</div>
 <h2>Последние коллекции</h2><div class="grid two">${R.collections().map(c=>`<article class="card pad"><span class="meta">${c.season} · старт ${U.date(c.date)}</span><h3 class="serif-xl">${c.name}</h3><p>${c.text}</p><ul class="pill-links">${c.products.map(i=>`<li><a href="#product-${i}">${R.product(i).name}</a></li>`).join('')}</ul></article>`).join('')}</div>`};
};

let promoType='all';
P.promos=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,today=U.todayISO(),types=['all',...new Set(R.promos().map(p=>p.type))];
 const card=s=>{const ended=s.end<today,soon=s.start>today,left=U.daysLeft(s.end);
  return `<article class="card promo ${ended?'ended':''}"><div class="promo-top"><span class="meta">${s.type}</span><span class="badge ${!ended&&left<=7?'dark':''}">${ended?'Завершена':soon?'Скоро':left===0?'Последний день':`Осталось ${left} ${U.plural(left,'день','дня','дней')}`}</span></div><h3>${s.title}</h3><p>${s.text}</p><p class="muted">${U.date(s.start,{day:'numeric',month:'long'})} – ${U.date(s.end)}</p>
  ${s.products.length?`<ul class="pill-links">${s.products.map(i=>`<li><a href="#product-${i}">${R.product(i).name}</a></li>`).join('')}</ul>`:''}
  ${ended?'<a class="btn ghost" href="#products">Перейти в каталог</a>':`<div class="actions">${UI.waButton(`Здравствуйте! Интересует акция «${s.title}».`,'Узнать в WhatsApp')}</div>`}</article>`};
 const end=Date.parse('2027-01-15T23:59:59+05:00');
 return {title:'Акции',html:`${UI.pageHead('Акции','Скидки, специальные предложения и сезонные коллекции. Сроки указаны по времени Алматы.')}
 <section class="banner sale"><div><span class="meta">Сезонное предложение</span><h2>Тёплый сезон зимы <em>−10%</em></h2><p>Velvet Oud, Ambre Doré и Vanille Soie.</p><div class="countdown" id="countdown" data-end="${end}"></div><a class="btn gold" href="#product-velvet-oud">Выбрать аромат</a></div>${NOIRE.art.scene(['vanille-soie','ambre-dore','velvet-oud'],'Флаконы сезонного предложения')}</section>
 <div id="pm-chips"></div><div class="grid two" id="pm-list"></div>`,
 mount(root){
  const draw=()=>{root.querySelector('#pm-chips').innerHTML=UI.chips('promo',types.map(t=>[t,t==='all'?'Все предложения':t]),promoType);
   root.querySelector('#pm-list').innerHTML=R.promos().filter(p=>promoType==='all'||p.type===promoType).sort((a,b)=>(a.end<today)-(b.end<today)||a.end.localeCompare(b.end)).map(card).join('')};
  root.querySelector('#pm-chips').addEventListener('click',e=>{const b=e.target.closest('[data-value]');if(b){promoType=b.dataset.value;draw()}});draw();
  const box=root.querySelector('#countdown'),tick=()=>{const s=Math.max(0,Math.floor((end-Date.now())/1000));
   box.innerHTML=s?[[Math.floor(s/86400),'дней'],[Math.floor(s/3600)%24,'часов'],[Math.floor(s/60)%60,'минут'],[s%60,'секунд']].map(([v,l])=>`<span><b>${String(v).padStart(2,'0')}</b>${l}</span>`).join(''):'<p>Предложение завершено</p>'};
  tick();const t=setInterval(tick,1000);return ()=>clearInterval(t);
 }};
};

P.reviewState={product:'',openForm:false};
let rvFilter='all';
P.reviews=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util;
 const field=(label,control)=>`<label class="field"><span>${label}</span>${control}<small class="error" aria-live="polite"></small></label>`;
 return {title:'Отзывы',html:`${UI.pageHead('Отзывы покупателей','Впечатления об ароматах NOIRE.')}
 <div class="reviews-layout"><div><div id="rv-summary"></div>${UI.select('rv-filter','Аромат',[['all','Все ароматы'],...R.products().map(p=>[p.id,p.name])],rvFilter)}<div class="stack" id="rv-list"></div></div>
 <form class="card pad review-form" id="review-form" novalidate><h2>Оставить отзыв</h2>
  ${field('Ваше имя','<input name="name" maxlength="40" autocomplete="name">')}
  ${field('Приобретённый аромат',`<select name="productId"><option value="">Выберите аромат</option>${R.products().map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select>`)}
  <fieldset class="field rate"><legend>Оценка</legend><div class="rate-stars">${[5,4,3,2,1].map(n=>`<input type="radio" name="rating" id="star${n}" value="${n}"><label for="star${n}" title="${n} из 5"><span class="sr">${n} из 5</span>★</label>`).join('')}</div><small class="error" aria-live="polite"></small></fieldset>
  ${field('Текст отзыва','<textarea name="text" rows="5" maxlength="600" placeholder="Как звучит аромат, сколько держится, когда вы его носите?"></textarea>')}
  <p class="muted counter"><span id="rv-len">0</span> / 600</p><button type="submit" class="btn">Опубликовать отзыв</button>
  <p class="muted">В демо-версии новые отзывы сохраняются только в вашем браузере.</p></form></div>`,
 mount(root){
  const $=s=>root.querySelector(s),form=$('#review-form');
  const draw=()=>{const all=R.reviews(),avg=all.reduce((s,r)=>s+r.rating,0)/all.length;
   $('#rv-summary').innerHTML=`<div class="card summary"><b>${U.dec(avg)}</b><div>${UI.stars(avg)}<span>Всего отзывов: ${all.length}</span></div></div>`;
   const l=all.filter(r=>rvFilter==='all'||r.productId===rvFilter);$('#rv-list').innerHTML=l.length?l.map(UI.reviewCard).join(''):UI.empty('Об этом аромате отзывов пока нет. Заполните форму, чтобы добавить первый.')};
  $('#rv-filter').addEventListener('change',e=>{rvFilter=e.target.value;draw()});
  form.elements.text.addEventListener('input',e=>$('#rv-len').textContent=e.target.value.length);
  form.addEventListener('input',e=>{const w=e.target.closest('.field');if(w){w.classList.remove('invalid');w.querySelector('.error').textContent=''}});
  let busy=false;
  form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;
   const data=UI.validate(form,{name:[v=>v.length>=2,'Введите имя, минимум 2 символа.'],productId:[v=>!!v,'Выберите аромат.'],rating:[v=>+v>=1&&+v<=5,'Поставьте оценку от 1 до 5.'],text:[v=>v.length>=20,'Напишите хотя бы 20 символов.']});
   if(!data)return UI.toast('Проверьте поля, отмеченные в форме.','warn');
   busy=true;const {saved}=await R.addReview({...data,rating:+data.rating});busy=false;
   form.reset();$('#rv-len').textContent=0;rvFilter='all';$('#rv-filter').value='all';draw();
   UI.toast(saved?'Отзыв опубликован. Спасибо!':'Отзыв добавлен, но браузер не разрешил сохранить его после перезагрузки.',saved?'ok':'warn');
  });
  const s=P.reviewState;if(s.product){form.elements.productId.value=s.product;s.product=''}
  if(s.openForm){s.openForm=false;setTimeout(()=>{form.scrollIntoView({behavior:'smooth'});form.elements.name.focus({preventScroll:true})},60)}
  draw();
 }};
};

P.contacts=()=>{
 const UI=NOIRE.ui,L=NOIRE.layout;
 return {title:'Контакты',html:`${UI.pageHead('Контакты','Поможем подобрать аромат, оформить заказ и ответим на вопросы.')}
 <section class="card pad contacts-page">${L.contactBlock()}</section>
 <section class="grid three">${[['Подобрать аромат','Расскажите о своих любимых нотах.','Здравствуйте! Помогите подобрать аромат.'],['Узнать о заказе','Наличие, доставка и статус заказа.','Здравствуйте! У меня вопрос о заказе.'],['Корпоративные подарки','Наборы для команды и партнёров.','Здравствуйте! Интересуют корпоративные подарки.']].map(([t,d,m])=>`<article class="card pad"><h3>${t}</h3><p>${d}</p>${UI.waButton(m,'Написать в WhatsApp','btn ghost')}</article>`).join('')}</section>`};
};
})();
