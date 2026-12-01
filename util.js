(function(){
const U=NOIRE.util={};
U.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* «Сейчас» по времени Алматы (UTC+5) */
U.now=()=>new Date(Date.now()+5*3600e3);
U.todayISO=()=>U.now().toISOString().slice(0,10);
const parse=iso=>new Date(iso+'T00:00:00Z');
U.date=(iso,opt={day:'numeric',month:'long',year:'numeric'})=>parse(iso).toLocaleDateString('ru-RU',{...opt,timeZone:'UTC'}).replace(' г.','');
U.daysLeft=iso=>Math.round((parse(iso)-parse(U.todayISO()))/864e5);
U.plural=(n,a,b,c)=>{const m=n%100,d=n%10;return m>10&&m<20?c:d===1?a:d>1&&d<5?b:c};
U.num=n=>Number(n).toLocaleString('ru-RU');
U.money=n=>U.num(n)+' ₸';
U.dec=n=>n.toFixed(1).replace('.',',');
U.experience=iso=>{
  const a=parse(iso),b=parse(U.todayISO());
  let m=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth()-(b.getUTCDate()<a.getUTCDate()?1:0);
  const y=Math.floor(m/12);m%=12;
  return [y?`${y} ${U.plural(y,'год','года','лет')}`:'',m?`${m} ${U.plural(m,'месяц','месяца','месяцев')}`:''].filter(Boolean).join(' ')||'меньше месяца';
};
})();
