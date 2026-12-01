/* Боковое меню, верхняя панель, футер */
(function(){
const UI=NOIRE.ui, U=NOIRE.util;
const NAV=[['home','Главная','home'],['employees','Сотрудники','users'],['departments','Отделы компании','grid'],['rating','Рейтинг сотрудников','chart'],['tasks','Задачи','check'],['achievements','Достижения','award'],['news','Новости компании','news'],['products','Продукция','flask'],['new','Новинки','spark'],['promos','Акции','tag'],['reviews','Отзывы','star'],['contacts','Контакты','phone']];
const L=NOIRE.layout={};
L.NAV=NAV;
L.sidebar=()=>{
  const me=NOIRE.repo.currentUser();
  return `<a class="brand" href="#home" aria-label="NOIRE Parfums — на главную"><img src="${NOIRE.asset('logo-mark')}" alt="NOIRE" width="660" height="434"><span>PARFUMS</span></a>
  <button type="button" class="icon-btn side-close" data-action="close-menu" aria-label="Закрыть меню">${UI.icon('close')}</button>
  <nav aria-label="Разделы"><ul>${NAV.map(([r,label,ic])=>r==='departments'?`<li class="has-sub"><div class="nav-row"><a href="#departments" data-nav="departments">${UI.icon(ic)}<span>${label}</span></a><button type="button" class="sub-toggle" data-action="toggle-sub" aria-expanded="false" aria-controls="subnav" aria-label="Показать подразделения">${UI.icon('chev')}</button></div>
   <div class="sub" id="subnav"><ul>${NOIRE.repo.departments().map(d=>`<li><a href="#department-${d.id}" data-nav="department-${d.id}">${d.short}</a></li>`).join('')}</ul></div></li>`
   :`<li><a href="#${r}" data-nav="${r}">${UI.icon(ic)}<span>${label}</span></a></li>`).join('')}</ul></nav>
  <a class="me" href="#employee-${me.id}"><strong>${me.name}</strong><small>${me.position} · мой профиль</small></a>`;
};
L.topbar=()=>`<button type="button" class="icon-btn burger" data-action="open-menu" aria-label="Открыть меню" aria-controls="sidebar">${UI.icon('menu')}</button>
 <a class="top-brand" href="#home">NOIRE</a>
 <form id="global-search" class="search" role="search" novalidate>${UI.icon('search')}<input id="global-q" type="search" placeholder="Найти сотрудника" aria-label="Найти сотрудника" autocomplete="off"><button type="submit">Найти</button></form>
 <span class="today">${U.date(U.todayISO(),{weekday:'long',day:'numeric',month:'long'})}</span>
 <button type="button" class="btn small" data-action="contact">Связаться с магазином</button>`;
L.openState=()=>{
  const n=U.now(), h=n.getUTCHours()+n.getUTCMinutes()/60, [a,b]=NOIRE.repo.contacts.hours[n.getUTCDay()];
  return h>=a&&h<b?{open:true,text:`Сейчас открыто, до ${b}:00`}:{open:false,text:'Сейчас закрыто'};
};
L.contactBlock=()=>{
  const c=NOIRE.repo.contacts, s=L.openState();
  const row=(label,value,href,copy)=>`<div class="contact-row"><span class="contact-label">${label}</span><a href="${href}" target="_blank" rel="noopener">${value}</a><button type="button" class="icon-btn" data-action="copy" data-text="${copy}" aria-label="Скопировать ${label}">${UI.icon('copy')}</button></div>`;
  return `<div class="contact-grid">
  <div><h3>Связь с нами</h3>${row('WhatsApp',c.phone,c.whatsapp,c.phone)}${row('Instagram',c.instagram,c.instagramUrl,c.instagram)}
   <div class="actions"><button type="button" class="btn gold" data-action="contact">Связаться с магазином</button></div></div>
  <div><h3>Магазин</h3><p><strong>${c.store}</strong><br>${c.city}<br>${c.note}</p></div>
  <div><h3>График работы</h3><dl class="hours">${c.hoursText.map(([d,t])=>`<div><dt>${d}</dt><dd>${t}</dd></div>`).join('')}</dl><p class="status ${s.open?'open':''}">${s.text} <small>(время Алматы)</small></p></div></div>`;
};
L.footer=()=>`<div class="footer-top"><a href="#home" class="footer-logo"><img src="${NOIRE.asset('logo-full')}" alt="NOIRE Parfums" width="900" height="683" loading="lazy"></a><div class="footer-contacts">${L.contactBlock()}</div></div>
 <nav class="footer-nav" aria-label="Карта сайта">${NAV.map(([r,l])=>`<a href="#${r}">${l}</a>`).join('')}</nav>
 <div class="footer-bottom"><span>© ${U.now().getUTCFullYear()} NOIRE PARFUMS. Вымышленный бренд: сотрудники, товары и отзывы — демонстрационные.</span><button type="button" class="link" data-action="to-top">Наверх ↑</button></div>`;
})();
