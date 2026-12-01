/* Векторные иллюстрации флаконов и баннеров */
(function(){
let uid=0;
const CAPS={gold:['#8a6a35','#f6e3b4','#b8935a','#fbeecb','#7d5f2e'],silver:['#7f8489','#f4f6f7','#aeb4b9','#ffffff','#767b80'],
 black:['#0c0b0a','#58524c','#1b1917','#3b3733','#050505'],pearl:['#b9aca2','#fffaf4','#d8ccc1','#fffdf9','#a99b90'],wood:['#4e3524','#b98d64','#7a563a','#a57b55','#3d291b']};
/* силуэт, горлышко (y), зона этикетки */
const SHAPES={
 square:{body:'M52 118Q52 100 70 100H170Q188 100 188 118V292Q188 310 170 310H70Q52 310 52 292Z',cap:[84,38,72,48,5],neck:86},
 round:{body:'M120 104C176 104 206 150 206 208C206 268 170 310 120 310C70 310 34 268 34 208C34 150 64 104 120 104Z',cap:[92,40,56,50,24],neck:90},
 arch:{body:'M58 296V176C58 128 84 100 120 100C156 100 182 128 182 176V296Q182 310 168 310H72Q58 310 58 296Z',cap:[94,34,52,52,6],neck:86},
 tall:{body:'M74 102Q74 88 88 88H152Q166 88 166 102V298Q166 310 154 310H86Q74 310 74 298Z',cap:[89,22,62,52,3],neck:74},
 flask:{body:'M96 100H144L190 276Q199 310 164 310H76Q41 310 50 276Z',cap:[90,36,60,50,30],neck:86}
};
function bottleGroup(p){
  const k='b'+(++uid), s=SHAPES[p.bottle.shape], c=CAPS[p.bottle.cap], [x,y,w,h,r]=s.cap, L=p.bottle.liquid;
  return `<defs>
 <linearGradient id="${k}c" x1="0" x2="1">${[0,.24,.52,.74,1].map((o,i)=>`<stop offset="${o}" stop-color="${c[i]}"/>`).join('')}</linearGradient>
 <linearGradient id="${k}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".12" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity=".08"/><stop offset=".9" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#8d8178" stop-opacity=".35"/></linearGradient>
 <linearGradient id="${k}l" x1="0" x2="1"><stop offset="0" stop-color="${L}" stop-opacity=".98"/><stop offset=".35" stop-color="${L}" stop-opacity=".62"/><stop offset=".72" stop-color="${L}" stop-opacity=".82"/><stop offset="1" stop-color="${L}"/></linearGradient>
 <linearGradient id="${k}d" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
 <clipPath id="${k}p"><path d="${s.body}" transform="translate(120 205) scale(.9 .91) translate(-120 -205)"/></clipPath></defs>
 <ellipse cx="128" cy="313" rx="96" ry="9" fill="#4a3524" opacity=".18"/>
 <path d="${s.body}" fill="#fff" opacity=".45"/>
 <g clip-path="url(#${k}p)"><rect x="20" y="136" width="200" height="190" fill="url(#${k}l)"/><rect x="20" y="136" width="200" height="190" fill="url(#${k}d)"/><rect x="20" y="136" width="200" height="3" fill="#fff" opacity=".55"/></g>
 <path d="${s.body}" fill="url(#${k}g)" stroke="#fff" stroke-width="1.5"/>
 <path d="${s.body}" fill="none" stroke="#8c7864" stroke-opacity=".35" stroke-width=".7"/>
 <rect x="104" y="${s.neck-3}" width="32" height="${s.body.startsWith('M120 104')?24:19}" fill="url(#${k}c)"/>
 <rect x="99" y="${s.neck+7}" width="42" height="7" rx="1.5" fill="url(#${k}c)"/>
 <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${k}c)"/>
 <rect x="${x+4}" y="${y+h-7}" width="${w-8}" height="1.2" fill="#fff" opacity=".45"/>
 <g transform="translate(120 218)"><rect x="-43" y="-31" width="86" height="62" fill="#fbf7f0" opacity=".95"/><rect x="-39" y="-27" width="78" height="54" fill="none" stroke="#b8935a" stroke-width=".7"/>
  <text y="-6" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-size="17" letter-spacing="3.5" fill="#171412">NOIRE</text>
  <line x1="-14" x2="14" y1="2" y2="2" stroke="#b8935a" stroke-width=".7"/>
  <text y="16" text-anchor="middle" font-family="'Cormorant Garamond',Georgia,serif" font-style="italic" font-size="${p.name.length>12?9.5:11}" fill="#4a423a">${p.name}</text></g>
 <path d="M70 140Q66 205 71 280" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5" ${p.bottle.shape==='tall'?'transform="translate(13 0)"':p.bottle.shape==='flask'?'transform="rotate(12 70 210)"':''}/>`;
}
NOIRE.art={
  bottle:(p,cls='')=>`<svg class="bottle ${cls}" viewBox="0 0 240 330" role="img" aria-label="Флакон ${p.name}">${bottleGroup(p)}</svg>`,
  /* натюрморт для баннеров: три флакона на каменных постаментах */
  scene(ids,label){
    const ps=ids.map(i=>NOIRE.repo.product(i)), k='s'+(++uid);
    const place=[[10,150,.82],[188,40,1.08],[418,172,.74]];
    const plinth=(x,y,w)=>`<path d="M${x} ${y}V470H${x+w}V${y}Z" fill="url(#${k}st)"/><ellipse cx="${x+w/2}" cy="${y}" rx="${w/2}" ry="13" fill="#f6eee3"/><ellipse cx="${x+w/2}" cy="470" rx="${w/2}" ry="13" fill="#cdbba5"/>`;
    return `<svg class="scene" viewBox="0 0 620 480" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}">
    <defs><radialGradient id="${k}h"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient>
    <linearGradient id="${k}st" x1="0" x2="1"><stop offset="0" stop-color="#cbb9a3"/><stop offset=".3" stop-color="#eadfd0"/><stop offset="1" stop-color="#bba791"/></linearGradient>
    <linearGradient id="${k}sm" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#b8935a" stop-opacity="0"/><stop offset=".5" stop-color="#b8935a" stop-opacity=".7"/><stop offset="1" stop-color="#b8935a" stop-opacity="0"/></linearGradient></defs>
    <circle cx="318" cy="210" r="205" fill="url(#${k}h)"/>
    <circle cx="318" cy="205" r="176" fill="none" stroke="#c9a96e" stroke-opacity=".45"/>
    <path class="ribbon" d="M20 360C160 250 200 420 340 300S470 80 600 40" fill="none" stroke="url(#${k}sm)" stroke-width="2"/>
    <path class="ribbon" d="M40 400C190 290 230 440 370 318S500 130 615 90" fill="none" stroke="url(#${k}sm)" stroke-width=".9"/>
    ${[[24,405,172],[205,378,226],[426,414,154]].map((a,i)=>ps[i]?plinth(...a):'').join('')}
    ${ps.map((p,i)=>p?`<g transform="translate(${place[i][0]} ${[150,40,183][i]}) scale(${place[i][2]})"><g class="float f${i}">${bottleGroup(p)}</g></g>`:'').join('')}
    </svg>`;
  }
};
})();
