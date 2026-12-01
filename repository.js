/*
 * Слой данных. Страницы обращаются только к NOIRE.repo.
 * Чтобы подключить базу данных, замените adapter: load() должен вернуть
 * объект той же структуры, что NOIRE.seed, а saveReview / saveTask /
 * completeTask — отправить запрос на сервер (см. README.md).
 */
(function(){
const KEY='noire-portal-v1';
const memory={reviews:[],tasks:[],done:{}};

const localAdapter={
  async load(){
    try{ Object.assign(memory, JSON.parse(localStorage.getItem(KEY)||'{}')); }catch(e){}
    return NOIRE.seed;
  },
  persist(){ try{ localStorage.setItem(KEY,JSON.stringify(memory)); return true; }catch(e){ return false; } },
  async saveReview(r){ return this.persist(); },
  async saveTask(t){ return this.persist(); },
  async completeTask(id,info){ return this.persist(); }
};

let db;
const POINTS={high:30,medium:20,low:10};
const repo=NOIRE.repo={
  adapter:localAdapter, POINTS,
  async init(){ db=await this.adapter.load(); },
  get company(){return db.company}, get contacts(){return db.contacts},
  departments:()=>db.departments,
  department:id=>db.departments.find(d=>d.id===id),
  /* показатели сотрудника с учётом задач, закрытых в портале */
  employees(){
    const closed=Object.values(memory.done);
    return db.employees.map(e=>{
      const mine=closed.filter(c=>c.employeeId===e.id), plus=mine.reduce((s,c)=>s+c.points,0);
      return {...e,completedCount:e.completedCount+mine.length,monthPoints:e.monthPoints+plus,totalPoints:e.totalPoints+plus};
    });
  },
  employee(id){return this.employees().find(e=>e.id===id)},
  currentUser(){return this.employee(db.currentUserId)},
  ranking(dept){return this.employees().filter(e=>!dept||e.departmentId===dept).sort((a,b)=>b.monthPoints-a.monthPoints)},
  tasks(){
    const out=[], prio=['high','medium','low'], due=['2026-12-02','2026-12-09','2026-12-16'];
    db.employees.forEach((e,n)=>{
      e.currentTasks.forEach((title,i)=>out.push({id:`${e.id}-c${i}`,employeeId:e.id,title,priority:prio[(n+i)%3],due:due[(n+i)%3]}));
      e.doneTasks.forEach((title,i)=>out.push({id:`${e.id}-d${i}`,employeeId:e.id,title,priority:prio[(n+i+1)%3],completedAt:`2026-11-${String(25-i*6-(n%4)).padStart(2,'0')}`}));
    });
    return out.concat(memory.tasks).map(t=>memory.done[t.id]?{...t,completedAt:memory.done[t.id].date}:t);
  },
  async addTask(data){ const t={...data,id:'u'+Date.now()}; memory.tasks.push(t); await this.adapter.saveTask(t); return t; },
  async completeTask(id){
    const t=this.tasks().find(x=>x.id===id); if(!t||t.completedAt) return null;
    const info={employeeId:t.employeeId,points:POINTS[t.priority],date:NOIRE.util.todayISO()};
    memory.done[id]=info; await this.adapter.completeTask(id,info); return info;
  },
  achievements:()=>db.achievements,
  awardsFeed:()=>db.awardsFeed,
  products:()=>db.products,
  product:id=>db.products.find(p=>p.id===id),
  promos:()=>db.promos,
  /* действующая скидка на аромат */
  discountFor(id){
    const today=NOIRE.util.todayISO();
    return Math.max(0,...db.promos.filter(p=>p.start<=today&&p.end>=today&&p.products.includes(id)).map(p=>p.discount));
  },
  collections:()=>db.collections,
  news:()=>db.news,
  events:()=>db.events,
  projects:()=>db.projects,
  reviews:()=>memory.reviews.concat(db.reviews).sort((a,b)=>b.date.localeCompare(a.date)),
  async addReview(data){ const r={...data,id:'u'+Date.now(),date:NOIRE.util.todayISO()}; memory.reviews.unshift(r); const saved=await this.adapter.saveReview(r); return {review:r,saved}; }
};
})();
