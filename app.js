/* Запуск приложения и общие действия кнопок (data-action) */
(function(){
const $=s=>document.querySelector(s);
const mobile=window.matchMedia('(max-width:1024px)');
const app=NOIRE.app={
 setSub(open){const li=$('.has-sub');if(!li)return;li.classList.toggle('open',open);const b=li.querySelector('.sub-toggle');b.setAttribute('aria-expanded',open);b.setAttribute('aria-label',open?'Скрыть подразделения':'Показать подразделения')},
 openMenu(){document.body.classList.add('menu-open','locked');$('#sidebar').inert=false;$('#shell').inert=true;$('.side-close').focus()},
 closeMenu(){const was=document.body.classList.contains('menu-open');document.body.classList.remove('menu-open');if($('#modal').hidden)document.body.classList.remove('locked');$('#shell').inert=false;$('#sidebar').inert=mobile.matches;if(was&&$('.burger'))$('.burger').focus({preventScroll:true})}
};
const field=(label,control)=>`<label class="field"><span>${label}</span>${control}<small class="error" aria-live="polite"></small></label>`;

function contactModal(){
 const UI=NOIRE.ui,c=NOIRE.repo.contacts;
 UI.modal('Связаться с магазином',`<p>Напишите вопрос, и мы подготовим сообщение для WhatsApp.</p><form id="contact-form" novalidate>${field('Ваше имя','<input name="name" maxlength="40" autocomplete="name">')}${field('Сообщение','<textarea name="msg" rows="4" maxlength="500"></textarea>')}<button type="submit" class="btn">Подготовить сообщение</button></form><div id="contact-ready"></div><p class="muted">Номер: <span class="selectable">${c.phone}</span> <button type="button" class="link" data-action="copy" data-text="${c.phone}">Скопировать</button></p>`,d=>{
  const f=d.querySelector('form');
  f.addEventListener('submit',e=>{e.preventDefault();const v=UI.validate(f,{name:[x=>x.length>=2,'Введите имя, минимум 2 символа.'],msg:[x=>x.length>=5,'Напишите сообщение, минимум 5 символов.']});if(!v)return;
   d.querySelector('#contact-ready').innerHTML=`<p class="status open">Сообщение готово. Откройте WhatsApp и нажмите «Отправить».</p>${UI.waButton(`Здравствуйте! Меня зовут ${v.name}. ${v.msg}`,'Открыть WhatsApp','btn gold')}`;
   UI.toast('Сообщение подготовлено');});
  f.addEventListener('input',()=>d.querySelector('#contact-ready').innerHTML='');
 });
}
function taskModal(){
 const UI=NOIRE.ui,R=NOIRE.repo,min=NOIRE.util.todayISO();
 UI.modal('Новая задача',`<form novalidate>${field('Что нужно сделать','<input name="title" maxlength="120">')}${field('Исполнитель',`<select name="employeeId"><option value="">Выберите сотрудника</option>${R.departments().map(d=>`<optgroup label="${d.short}">${R.ranking(d.id).map(e=>`<option value="${e.id}">${e.name}</option>`).join('')}</optgroup>`).join('')}</select>`)}${field('Срок',`<input type="date" name="due" min="${min}">`)}${field('Приоритет','<select name="priority"><option value="medium">Средний · 20 баллов</option><option value="high">Высокий · 30 баллов</option><option value="low">Низкий · 10 баллов</option></select>')}<button type="submit" class="btn">Создать задачу</button></form>`,d=>{
  const f=d.querySelector('form');let busy=false;
  f.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;
   const v=UI.validate(f,{title:[x=>x.length>=5,'Опишите задачу, минимум 5 символов.'],employeeId:[x=>!!x,'Выберите исполнителя.'],due:[x=>x>=min,'Укажите дату не раньше сегодняшней.'],priority:[x=>!!x,'Выберите приоритет.']});if(!v)return;
   busy=true;await R.addTask(v);Object.assign(NOIRE.pages.taskState,{status:'open',dept:'all',who:v.employeeId});UI.closeModal();NOIRE.router.render(true);UI.toast('Задача создана');});
 });
}

const actions={
 'open-menu':()=>app.openMenu(),
 'close-menu':()=>app.closeMenu(),
 'toggle-sub':()=>app.setSub(!$('.has-sub').classList.contains('open')),
 'close-modal':()=>NOIRE.ui.closeModal(),
 'to-top':()=>window.scrollTo({top:0,behavior:'smooth'}),
 contact:contactModal,
 'new-task':taskModal,
 copy:el=>NOIRE.ui.copy(el.dataset.text),
 async complete(el){el.disabled=true;const r=await NOIRE.repo.completeTask(el.dataset.id);if(!r)return;NOIRE.router.render(true);NOIRE.ui.toast(`Задача выполнена: +${r.points} баллов, ${NOIRE.repo.employee(r.employeeId).name}`)},
 event(el){const R=NOIRE.repo,U=NOIRE.util,v=R.events().find(x=>x.id===el.dataset.id);NOIRE.ui.modal(v.title,`<p class="meta">${U.date(v.date)} · ${v.time} · ${v.place}</p><p>${v.text}</p><button type="button" class="btn" data-action="close-modal">Понятно</button>`)},
 project(el){const R=NOIRE.repo,U=NOIRE.util,p=R.projects().find(x=>x.id===el.dataset.id),o=R.employee(p.owner);NOIRE.ui.modal(p.title,`<p class="meta">${R.department(p.dept).name}</p><p>Ответственный: <a class="text-link" href="#employee-${o.id}">${o.name}</a></p><p>Срок: ${U.date(p.due)}</p><span class="bar"><i style="width:${p.progress}%"></i></span><p>Готово на ${p.progress}%</p><a class="btn ghost" href="#department-${p.dept}">Команда отдела</a>`)},
 'review-for':el=>{Object.assign(NOIRE.pages.reviewState,{product:el.dataset.id,openForm:true});location.hash='reviews'}
};

NOIRE.asset=name=>(NOIRE.assets&&NOIRE.assets[name])||`assets/img/${name}.jpg`;

async function boot(){
 await NOIRE.repo.init();
 const L=NOIRE.layout;
 $('#sidebar').innerHTML=L.sidebar();$('#topbar').innerHTML=L.topbar();$('#footer').innerHTML=L.footer();
 document.addEventListener('click',e=>{
  const a=e.target.closest('[data-action]');if(a&&actions[a.dataset.action])return actions[a.dataset.action](a);
  if(e.target.id==='modal')NOIRE.ui.closeModal();
  if(e.target.id==='scrim')app.closeMenu();
  const link=e.target.closest('a[href^="#"]');
  /* повторный клик по текущему разделу тоже должен что-то делать */
  if(link&&link.getAttribute('href')===(location.hash||'#home')){
   app.closeMenu();NOIRE.ui.closeModal();
   const target=link.classList.contains('stat')&&$('#projects');
   target?target.scrollIntoView({behavior:'smooth'}):window.scrollTo({top:0,behavior:'smooth'});
   e.preventDefault();
  }
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){NOIRE.ui.closeModal();app.closeMenu()}
  const m=$('#modal');
  if(e.key==='Tab'&&!m.hidden){const f=[...m.querySelectorAll('a[href],button,input,select,textarea')].filter(x=>!x.disabled);if(!f.length)return;
   if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}}
 });
 $('#global-search').addEventListener('submit',e=>{e.preventDefault();const q=$('#global-q').value.trim();
  Object.assign(NOIRE.pages.empState,{q,dept:'all'});$('#global-q').value='';
  if(location.hash==='#employees')NOIRE.router.render();else location.hash='employees'});
 mobile.addEventListener('change',()=>app.closeMenu());
 app.closeMenu();
 NOIRE.router.start();
}
boot();
})();
