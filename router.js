/* Хэш-маршруты вида #products, #product-velvet-oud, #employee-e10 */
(function(){
const DETAIL=['employee','department','product','article'];
let cleanup=null,current=null;
const router=NOIRE.router={
 parse(){
  const h=location.hash.slice(1)||'home';
  for(const d of DETAIL)if(h.startsWith(d+'-'))return {name:d,param:h.slice(d.length+1),key:h};
  return {name:h,key:h};
 },
 render(keepScroll){
  const r=this.parse(),main=document.getElementById('view');
  const fn=Object.prototype.hasOwnProperty.call(NOIRE.pages,r.name)&&typeof NOIRE.pages[r.name]==='function'?NOIRE.pages[r.name]:null;
  const page=(fn&&fn(r.param))||{title:'Страница не найдена',html:'<div class="empty"><h1>Страница не найдена</h1><p>Возможно, ссылка устарела.</p><a class="btn" href="#home">На главную</a></div>'};
  const y=window.scrollY;
  if(cleanup){cleanup();cleanup=null}
  /* новый контейнер на каждый рендер, чтобы обработчики не накапливались */
  const view=document.createElement('div');view.className='view'+(keepScroll?' still':'');view.innerHTML=page.html;main.replaceChildren(view);
  if(page.mount)cleanup=page.mount(view)||null;
  document.title=page.title+' — NOIRE';
  const active=page.nav||r.key;
  document.querySelectorAll('[data-nav]').forEach(a=>a.toggleAttribute('data-active',a.dataset.nav===active));
  document.querySelectorAll('[data-nav][data-active]').forEach(a=>a.setAttribute('aria-current','page'));
  document.querySelectorAll('[data-nav]:not([data-active])').forEach(a=>a.removeAttribute('aria-current'));
  if(active.startsWith('department'))NOIRE.app.setSub(true);
  document.getElementById('footer').classList.toggle('compact',r.name==='contacts');
  window.scrollTo({top:keepScroll?y:0,behavior:'instant'});
  if(!keepScroll&&current!==null)main.focus({preventScroll:true});
  current=r.key;
 },
 start(){window.addEventListener('hashchange',()=>{NOIRE.ui.closeModal();NOIRE.app.closeMenu();this.render()});this.render()}
};
})();
