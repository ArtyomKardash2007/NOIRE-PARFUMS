/* Сотрудники, профиль, отделы */
(function(){
const P=NOIRE.pages;
/* состояние фильтров сохраняется при переходах */
const state=P.empState={q:'',dept:'all',sort:'name'};
const SORT={name:(a,b)=>a.name.localeCompare(b.name,'ru'),rating:(a,b)=>b.rating-a.rating,points:(a,b)=>b.monthPoints-a.monthPoints,tasks:(a,b)=>b.completedCount-a.completedCount};

P.employees=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util;
 return {title:'Сотрудники',html:`${UI.pageHead('Сотрудники','Команда NOIRE: найдите коллегу по имени, должности или навыку.')}
 <div class="toolbar"><label class="field grow"><span>Поиск</span><input id="emp-q" type="search" value="${U.esc(state.q)}" placeholder="Например, парфюмер или Алия"></label>
 ${UI.select('emp-dept','Отдел',[['all','Все отделы'],...R.departments().map(d=>[d.id,d.short])],state.dept)}
 ${UI.select('emp-sort','Сортировка',[['name','По имени'],['rating','По рейтингу'],['points','По баллам за месяц'],['tasks','По числу задач']],state.sort)}
 <button type="button" class="btn ghost" id="emp-reset">Сбросить</button></div>
 <p class="muted" id="emp-count" aria-live="polite"></p><div class="grid cards" id="emp-list"></div>`,
 mount(root){
  const $=s=>root.querySelector(s);
  const draw=()=>{
   const q=state.q.toLowerCase().replace(/ё/g,'е').trim();
   const list=R.employees().filter(e=>(state.dept==='all'||e.departmentId===state.dept)&&(!q||[e.name,e.position,R.department(e.departmentId).name,...e.skills.map(s=>s.name)].join(' ').toLowerCase().replace(/ё/g,'е').includes(q))).sort(SORT[state.sort]);
   $('#emp-count').textContent=`Найдено: ${list.length}`;
   $('#emp-list').innerHTML=list.length?list.map(UI.empCard).join(''):UI.empty('Никого не нашли. Измените запрос или нажмите «Сбросить».');
  };
  $('#emp-q').addEventListener('input',e=>{state.q=e.target.value;draw()});
  $('#emp-dept').addEventListener('change',e=>{state.dept=e.target.value;draw()});
  $('#emp-sort').addEventListener('change',e=>{state.sort=e.target.value;draw()});
  $('#emp-reset').addEventListener('click',()=>{Object.assign(state,{q:'',dept:'all',sort:'name'});$('#emp-q').value='';$('#emp-dept').value='all';$('#emp-sort').value='name';draw()});
  draw();
 }};
};

P.employee=id=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,e=R.employee(id);
 if(!e)return null;
 const d=R.department(e.departmentId),all=R.tasks().filter(t=>t.employeeId===id),cur=all.filter(t=>!t.completedAt),done=all.filter(t=>t.completedAt).sort((a,b)=>b.completedAt.localeCompare(a.completedAt));
 const place=R.ranking().findIndex(x=>x.id===id)+1,dplace=R.ranking(d.id).findIndex(x=>x.id===id)+1;
 const stat=(n,l)=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`;
 return {title:e.name,nav:'employees',html:`${UI.back('#employees','Все сотрудники')}
 <section class="profile-hero"><div><a class="emp-dept" href="#department-${d.id}">${d.name}</a><h1>${e.name}</h1><p class="profile-pos">${e.position}</p><p>${e.bio}</p></div>
  <div class="score"><b>${U.dec(e.rating)}</b>${UI.stars(e.rating)}<span>персональный рейтинг</span></div></section>
 <section class="stats">${stat(U.num(e.monthPoints),'баллов за месяц')}${stat(U.num(e.totalPoints),'баллов за всё время')}${stat(e.completedCount,'выполненных задач')}${stat(e.achievementIds.length,'достижений')}${stat('№ '+place,'место в общем рейтинге')}${stat('№ '+dplace,'место в отделе')}</section>
 <div class="profile-grid"><div class="stack">
  <section class="card pad"><h2>О работе</h2><p>${e.about}</p></section>
  <section class="card pad"><h2>Должностные обязанности</h2><ul class="duties">${e.duties.map(x=>`<li>${x}</li>`).join('')}</ul></section>
  <section class="card pad"><h2>Текущие задачи <small>${cur.length}</small></h2><ul class="tasks">${cur.length?cur.map(t=>P.taskRow(t,false)).join(''):'<li class="empty">Открытых задач нет.</li>'}</ul></section>
  <section class="card pad"><h2>Выполненные задачи</h2><p class="muted">Последние записи. Всего выполнено: ${e.completedCount}.</p><ul class="tasks">${done.map(t=>P.taskRow(t,false)).join('')}</ul></section></div>
 <div class="stack">
  <section class="card pad"><h2>Опыт в компании</h2><p class="big">${U.experience(e.startDate)}</p><p class="muted">В команде с ${U.date(e.startDate)}</p></section>
  <section class="card pad"><h2>Навыки и компетенции</h2><ul class="skills">${e.skills.map(s=>`<li><span>${s.name}</span><span>${s.level}%</span><span class="bar"><i style="width:${s.level}%"></i></span></li>`).join('')}</ul></section>
  <section><h2>Достижения</h2><div class="stack">${e.achievementIds.map(a=>UI.awardCard(R.achievements()[a])).join('')}</div></section></div></div>`};
};

P.departments=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util;
 return {title:'Отделы компании',html:`${UI.pageHead('Отделы компании','Девять команд, через которые проходит путь каждого аромата.')}
 <div class="grid three">${R.departments().map(d=>{const es=R.ranking(d.id),lead=R.employee(d.lead),n=es.length;return `<a class="card dept" href="#department-${d.id}"><h3>${d.name}</h3><p>${d.about}</p><p class="muted">Руководитель: ${lead.name}</p><div class="dept-foot"><span>${n} ${U.plural(n,'сотрудник','сотрудника','сотрудников')}</span><span class="emp-open">Открыть ${UI.icon('arrow')}</span></div></a>`}).join('')}</div>`};
};

P.department=id=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,d=R.department(id);
 if(!d)return null;
 const es=R.ranking(id),lead=R.employee(d.lead),stat=(n,l)=>`<div class="stat"><b>${n}</b><span>${l}</span></div>`;
 return {title:d.name,nav:'department-'+id,html:`${UI.back('#departments','Все отделы')}${UI.pageHead(d.name,d.about)}
 <section class="stats">${stat(es.length,'человек в отделе')}${stat(U.dec(es.reduce((s,e)=>s+e.rating,0)/es.length),'средний рейтинг')}${stat(U.num(es.reduce((s,e)=>s+e.monthPoints,0)),'баллов за месяц')}${stat(es.reduce((s,e)=>s+e.completedCount,0),'выполненных задач')}</section>
 <p>Руководитель отдела: <a class="text-link" href="#employee-${lead.id}">${lead.name}</a>, ${lead.position.toLowerCase()}</p>
 <div class="grid cards">${[lead,...es.filter(e=>e.id!==lead.id)].map(UI.empCard).join('')}</div>`};
};
})();
