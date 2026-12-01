/* Рейтинг, задачи, достижения */
(function(){
const P=NOIRE.pages;
const rs=P.ratingState={dept:'all',key:'monthPoints',dir:-1};
P.rating=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,top=R.ranking().slice(0,3);
 const cols=[['name','Сотрудник'],['monthPoints','Баллы за месяц'],['totalPoints','Всего баллов'],['completedCount','Задачи'],['awards','Достижения'],['rating','Рейтинг']];
 const val=(e,k)=>k==='awards'?e.achievementIds.length:e[k];
 const depts=R.departments().map(d=>{const es=R.ranking(d.id);return {d,avg:Math.round(es.reduce((s,e)=>s+e.monthPoints,0)/es.length)}}).sort((a,b)=>b.avg-a.avg);
 return {title:'Рейтинг сотрудников',html:`${UI.pageHead('Рейтинг сотрудников',`Итоги за ${U.date(U.todayISO(),{month:'long',year:'numeric'})}. Баллы начисляются за выполненные задачи.`)}
 <h2>Топ-3 сотрудников месяца</h2><ol class="podium">${top.map((e,i)=>`<li class="place p${i+1}"><a class="card" href="#employee-${e.id}"><span class="roman">${['I','II','III'][i]}</span><h3>${e.name}</h3><p>${e.position}</p><b>${U.num(e.monthPoints)}</b><small>баллов · ${e.completedCount} ${U.plural(e.completedCount,'задача','задачи','задач')} · ${e.achievementIds.length} ${U.plural(e.achievementIds.length,'награда','награды','наград')}</small></a></li>`).join('')}</ol>
 <div class="toolbar">${UI.select('rt-dept','Отдел',[['all','Общий рейтинг'],...R.departments().map(d=>[d.id,d.name])],rs.dept)}
 ${UI.select('rt-sort','Сортировать',cols.map(([k,l])=>[k,l]),rs.key)}<button type="button" class="btn ghost" id="rt-dir"></button></div>
 <div class="table-wrap card"><table class="rating"><thead><tr><th scope="col">Место</th>${cols.map(([k,l])=>`<th scope="col" data-col="${k}"><button type="button" data-key="${k}">${l}</button></th>`).join('')}</tr></thead><tbody></tbody></table></div>
 <p class="muted">«Место» считается по баллам за месяц внутри выбранного списка и не меняется при сортировке.</p>
 <h2>Рейтинг отделов</h2><div class="card pad"><ol class="dept-rank">${depts.map((x,i)=>`<li><button type="button" data-dept="${x.d.id}"><span>${i+1}. ${x.d.name}</span><b>${x.avg}</b><span class="bar"><i style="width:${x.avg/depts[0].avg*100}%"></i></span></button></li>`).join('')}</ol><p class="muted">Средний балл на сотрудника за месяц. Нажмите на отдел, чтобы увидеть его таблицу.</p></div>`,
 mount(root){
  const $=s=>root.querySelector(s);
  const draw=()=>{
   const base=R.ranking(rs.dept==='all'?null:rs.dept),places=new Map(base.map((e,i)=>[e.id,i+1]));
   const list=[...base].sort((a,b)=>rs.key==='name'?a.name.localeCompare(b.name,'ru')*rs.dir:(val(a,rs.key)-val(b,rs.key))*rs.dir||b.monthPoints-a.monthPoints);
   const max=base[0].monthPoints;
   $('tbody').innerHTML=list.map(e=>{const n=places.get(e.id);return `<tr data-href="#employee-${e.id}"><td><span class="rank r${n}">${n}</span></td><td class="who"><a href="#employee-${e.id}">${e.name}</a><small>${e.position} · ${R.department(e.departmentId).short}</small></td><td><b>${U.num(e.monthPoints)}</b><span class="bar"><i style="width:${e.monthPoints/max*100}%"></i></span></td><td>${U.num(e.totalPoints)}</td><td>${e.completedCount}</td><td><span class="award-mini" title="${e.achievementIds.map(a=>R.achievements()[a].title).join(', ')}">${e.achievementIds.map(a=>NOIRE.ui.icon(R.achievements()[a].icon)).join('')}</span> ${e.achievementIds.length}</td><td class="nowrap">★ ${U.dec(e.rating)}</td></tr>`}).join('');
   root.querySelectorAll('th[data-col]').forEach(th=>th.setAttribute('aria-sort',th.dataset.col===rs.key?(rs.dir<0?'descending':'ascending'):'none'));
   $('#rt-sort').value=rs.key;$('#rt-dept').value=rs.dept;$('#rt-dir').textContent=rs.dir<0?'↓ По убыванию':'↑ По возрастанию';
  };
  const setKey=k=>{rs.dir=rs.key===k?-rs.dir:(k==='name'?1:-1);rs.key=k;draw()};
  $('#rt-dept').addEventListener('change',e=>{rs.dept=e.target.value;draw()});
  $('#rt-sort').addEventListener('change',e=>{rs.key=e.target.value;rs.dir=rs.key==='name'?1:-1;draw()});
  $('#rt-dir').addEventListener('click',()=>{rs.dir*=-1;draw()});
  root.addEventListener('click',ev=>{
   const k=ev.target.closest('[data-key]');if(k)return setKey(k.dataset.key);
   const d=ev.target.closest('[data-dept]');if(d){rs.dept=d.dataset.dept;draw();$('.toolbar').scrollIntoView({behavior:'smooth'});return}
   const tr=ev.target.closest('tr[data-href]');if(tr&&!ev.target.closest('a'))location.hash=tr.dataset.href;
  });
  draw();
 }};
};

const PRIO={high:'Высокий',medium:'Средний',low:'Низкий'};
P.taskRow=(t,showWho=true)=>{
 const R=NOIRE.repo,U=NOIRE.util,e=R.employee(t.employeeId),late=!t.completedAt&&t.due<U.todayISO();
 return `<li class="task ${t.completedAt?'done':''}"><div><strong>${U.esc(t.title)}</strong><small>${showWho?`<a href="#employee-${e.id}">${e.name}</a> · `:''}${t.completedAt?`Выполнено ${U.date(t.completedAt,{day:'numeric',month:'long'})}`:`<span class="${late?'late':''}">${late?'Просрочено: ':'Срок: '}${U.date(t.due,{day:'numeric',month:'long'})}</span> · <span class="prio ${t.priority}">${PRIO[t.priority]} приоритет</span>`}</small></div>${t.completedAt?'<span class="tick" aria-hidden="true">✓</span>':`<button type="button" class="btn small ghost" data-action="complete" data-id="${t.id}">Выполнено · +${R.POINTS[t.priority]}</button>`}</li>`;
};

const ts=P.taskState={status:'open',dept:'all',who:'all',limit:15};
P.tasks=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui;
 const people=()=>[['all','Все сотрудники'],...R.employees().filter(e=>ts.dept==='all'||e.departmentId===ts.dept).map(e=>[e.id,e.name])];
 return {title:'Задачи',html:`${UI.pageHead('Задачи','Рабочий список команды. Закрытая задача добавляет баллы исполнителю в рейтинге.','<button type="button" class="btn" data-action="new-task">+ Новая задача</button>')}
 <div class="toolbar"><div id="tk-status"></div>${UI.select('tk-dept','Отдел',[['all','Все отделы'],...R.departments().map(d=>[d.id,d.short])],ts.dept)}${UI.select('tk-who','Исполнитель',people(),ts.who)}</div>
 <div class="card pad"><p class="muted" id="tk-count"></p><ul class="tasks" id="tk-list"></ul><button type="button" class="btn ghost" id="tk-more">Показать ещё</button></div>`,
 mount(root){
  const $=s=>root.querySelector(s);
  const draw=()=>{
   const mine=R.tasks().filter(t=>(ts.dept==='all'||R.employee(t.employeeId).departmentId===ts.dept)&&(ts.who==='all'||t.employeeId===ts.who));
   const n=[mine.filter(t=>!t.completedAt).length,mine.filter(t=>t.completedAt).length];
   $('#tk-status').innerHTML=UI.chips('task',[['open',`Текущие · ${n[0]}`],['done',`Выполненные · ${n[1]}`]],ts.status);
   const list=mine.filter(t=>ts.status==='open'?!t.completedAt:t.completedAt).sort((a,b)=>ts.status==='open'?a.due.localeCompare(b.due):b.completedAt.localeCompare(a.completedAt));
   $('#tk-count').textContent=`Показано ${Math.min(ts.limit,list.length)} из ${list.length}`;
   $('#tk-list').innerHTML=list.length?list.slice(0,ts.limit).map(t=>P.taskRow(t)).join(''):'<li class="empty">В этом списке задач нет. Выберите другой фильтр или создайте новую.</li>';
   $('#tk-more').hidden=list.length<=ts.limit;
  };
  $('#tk-status').addEventListener('click',e=>{const b=e.target.closest('[data-value]');if(b){ts.status=b.dataset.value;ts.limit=15;draw()}});
  $('#tk-dept').addEventListener('change',e=>{ts.dept=e.target.value;ts.who='all';$('#tk-who').innerHTML=people().map(([v,l])=>`<option value="${v}">${l}</option>`).join('');draw()});
  $('#tk-who').addEventListener('change',e=>{ts.who=e.target.value;draw()});
  $('#tk-more').addEventListener('click',()=>{ts.limit+=15;draw()});
  draw();
 }};
};

const as={sel:'all'};
P.achievements=()=>{
 const R=NOIRE.repo,UI=NOIRE.ui,U=NOIRE.util,A=R.achievements(),emps=R.employees();
 return {title:'Достижения',html:`${UI.pageHead('Достижения','Награды команды NOIRE и их обладатели.')}
 <h2>Последние вручения</h2><div class="grid two">${R.awardsFeed().map(f=>{const e=R.employee(f.employeeId);return UI.awardCard(A[f.achievementId],`<p class="award-who"><a href="#employee-${e.id}">${e.name}</a> · ${U.date(f.date)}</p>`)}).join('')}</div>
 <h2>Все награды</h2><p class="muted">Выберите награду, чтобы увидеть, у кого она есть.</p>
 <div class="grid cards">${Object.entries(A).map(([k,a])=>{const n=emps.filter(e=>e.achievementIds.includes(k)).length;return `<button type="button" class="card award pick" data-award="${k}" aria-pressed="false"><span class="award-ico">${UI.icon(a.icon)}</span><span><strong>${a.title}</strong><span>${a.desc}</span><small>Обладателей: ${n}</small></span></button>`}).join('')}</div>
 <div id="holders" aria-live="polite"></div>`,
 mount(root){
  const draw=()=>{
   root.querySelectorAll('[data-award]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.award===as.sel));
   root.querySelector('#holders').innerHTML=as.sel==='all'?'':`<h2>«${A[as.sel].title}»: обладатели</h2><ul class="holders card">${emps.filter(e=>e.achievementIds.includes(as.sel)).map(e=>`<li><a href="#employee-${e.id}"><strong>${e.name}</strong><span>${e.position}</span></a></li>`).join('')}</ul>`;
  };
  root.addEventListener('click',e=>{const b=e.target.closest('[data-award]');if(!b)return;as.sel=as.sel===b.dataset.award?'all':b.dataset.award;draw();if(as.sel!=='all')root.querySelector('#holders').scrollIntoView({behavior:'smooth',block:'nearest'})});
  draw();
 }};
};
})();
