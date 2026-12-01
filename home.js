(function(){
NOIRE.pages=NOIRE.pages||{};
NOIRE.pages.home=()=>{
 const R=NOIRE.repo,U=NOIRE.util,UI=NOIRE.ui,me=R.currentUser();
 const h=U.now().getUTCHours(),hi=h<5?'Доброй ночи':h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер';
 const emps=R.employees(),top=R.ranking().slice(0,3),events=R.events().filter(v=>v.date>=U.todayISO());
 const stat=(n,l,href)=>`<a class="stat" href="${href}"><b>${n}</b><span>${l}</span></a>`;
 return {title:'Главная',html:`
 <section class="hero"><div class="hero-text"><p class="hello">${hi}, ${me.name.split(' ')[0]}</p>
   <h1>NOIRE<em>Parfums</em></h1><p>${R.company.about}</p>
   <div class="actions"><a class="btn" href="#products">Смотреть ароматы</a><a class="btn ghost" href="#tasks">Мои и командные задачи</a></div></div>
  <div class="hero-art">${NOIRE.art.scene(['ambre-dore','velvet-oud','neige-blanche'],'Три флакона NOIRE на каменных постаментах')}</div></section>
 <section class="stats">${stat(emps.length,'сотрудников в команде','#employees')}${stat(R.departments().length,'отделов компании','#departments')}${stat(R.projects().length,'активных проектов','#home')}${stat(U.num(emps.reduce((s,e)=>s+e.completedCount,0)),'выполненных задач','#tasks')}${stat(U.dec(emps.reduce((s,e)=>s+e.rating,0)/emps.length),'средний рейтинг команды','#rating')}</section>
 <section id="projects">${UI.sectionHead('Активные проекты')}<div class="grid three">${R.projects().map(p=>`<button type="button" class="card project" data-action="project" data-id="${p.id}"><span class="meta">${R.department(p.dept).short} · до ${U.date(p.due,{day:'numeric',month:'short'})}</span><h3>${p.title}</h3><span class="bar"><i style="width:${p.progress}%"></i></span><span class="muted">Готово на ${p.progress}%</span></button>`).join('')}</div></section>
 <div class="split">
  <section>${UI.sectionHead('Последние новости','#news','Все новости')}<div class="stack">${R.news().slice(0,3).map(UI.newsCard).join('')}</div></section>
  <section>${UI.sectionHead('Предстоящие события')}<ul class="events card">${events.length?events.map(UI.eventRow).join(''):'<li class="empty">Новые события пока не запланированы.</li>'}</ul></section></div>
 <section>${UI.sectionHead('Топ сотрудников месяца','#rating','Весь рейтинг')}<div class="grid three">${top.map(UI.empCard).join('')}</div></section>
 <section>${UI.sectionHead('Последние достижения','#achievements','Все достижения')}<div class="grid two">${R.awardsFeed().slice(0,4).map(f=>{const e=R.employee(f.employeeId),a=R.achievements()[f.achievementId];return UI.awardCard(a,`<p class="award-who"><a href="#employee-${e.id}">${e.name}</a> · ${U.date(f.date,{day:'numeric',month:'long'})}</p>`)}).join('')}</div></section>`};
};
})();
