// Страницы «Шпаргалки» и «Энциклопедия»: #cheats, #cheat-<id>, #wiki, #wiki-<имя>. Данные в cheats.js и wiki.js.
{
const E=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const slug=w=>'wiki-'+w.en.toLowerCase().replace(/²/g,'2').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const byT=Object.fromEntries(WIKI.map(w=>[w.t,w])),lesson=id=>LESSONS.find(l=>l.id===id);
const names=()=>Object.fromEntries(CHEATS.map(t=>[t.id,t.name]));
const pdf=(f,name,text)=>`<div class="row"><a class="btn main" data-pdf href="pdf/${f}" download="${name}">${text}</a></div><p class="pdfs" role="status"></p>`;
const P1=()=>pdf('ml-shpargalki.pdf','Шпаргалки по машинному обучению.pdf','Скачать все шпаргалки в PDF'),P2=()=>pdf('ml-enciklopediya.pdf','Энциклопедия машинного обучения.pdf','Скачать энциклопедию в PDF');
const NS=innerWidth>700?18:8;let q='',cat='',let1='',N=NS;
function cheats(box){
 box.innerHTML=`<header class="band mint fh"><h1>Шпаргалки</h1><p>Короткие листы по ${CHEATS.length} темам: команда или формула и что она делает. Откройте нужный лист или скачайте всё одним файлом, чтобы распечатать.</p>${P1()}</header>
<section class="band"><ol class="allf">${CHEATS.map(t=>`<li><a href="#cheat-${t.id}"><h2>${t.name}</h2><p>${t.h}</p><small>Строк: ${t.g.reduce((s,g)=>s+g.r.length,0)}</small></a></li>`).join('')}</ol></section>`;
}
function cheat(box,id){
 const i=CHEATS.findIndex(t=>t.id===id),t=CHEATS[i];if(!t)return cheats(box);const nx=CHEATS[i+1],wide=innerWidth>700;
 box.innerHTML=`<header class="band mint fh fs"><p><a href="#cheats">Все шпаргалки</a></p><h1>${t.name}</h1><p>${t.h}</p></header>
<section class="band"><div class="sheet">${t.g.map((g,k)=>`<details${wide||!k?' open':''}><summary><h2>${g.n}</h2></summary><dl class="${g.k==='t'?'st':'sc'}">${g.r.map(r=>`<div><dt>${g.k==='t'?E(r[0]):`<code>${E(r[0])}</code>`}</dt><dd>${E(r[1])}</dd></div>`).join('')}</dl>${g.tip?`<p class="stip">${E(g.tip)}</p>`:''}</details>`).join('')}</div>
<div class="nav2"><a class="btn" href="#${t.set}">Полный урок по теме</a><a class="btn main" href="#${nx?'cheat-'+nx.id:'cheats'}">${nx?'Дальше: '+nx.name:'Все шпаргалки'}</a></div></section>`;
}
function wiki(box){
 const L=[...new Set(WIKI.map(w=>w.t[0].toUpperCase()))];
 box.innerHTML=`<header class="band mint fh"><h1>Энциклопедия</h1><p>${WIKI.length} понятий машинного обучения простыми словами: что это, пример и на чём ошибаются.</p>${P2()}</header>
<section class="band"><div class="wf"><label class="f">Найти<input type="search" id="wq" autocomplete="off" value="${E(q)}"></label><label class="f">Раздел<select id="wc"><option value="">Все разделы</option>${Object.entries(WIKI_CATS).map(([k,v])=>`<option value="${k}"${k===cat?' selected':''}>${v}</option>`).join('')}</select></label></div>
<div class="abc" role="group" aria-label="Первая буква">${L.map(x=>`<button type="button" data-l="${x}">${x}</button>`).join('')}</div><p id="wn" role="status"></p><ul class="wl" id="wl"></ul><button class="more" id="wm" hidden></button></section>`;
 const $=x=>box.querySelector(x),draw=()=>{
  const s=q.trim().toLowerCase(),hit=w=>(w.t+' '+w.en).toLowerCase().includes(s);
  let A=WIKI.filter(w=>(!cat||w.c===cat)&&(!let1||w.t[0].toUpperCase()===let1)&&(!s||hit(w)||(w.d+w.ex).toLowerCase().includes(s)));
  if(s)A=[...A.filter(hit),...A.filter(w=>!hit(w))];
  $('#wn').textContent=A.length?`Найдено: ${A.length}`:'Ничего не нашлось. Попробуйте другое слово или уберите букву и раздел.';
  $('#wl').innerHTML=A.slice(0,N).map(w=>`<li><a href="#${slug(w)}"><b>${w.t}</b> <i>${w.en}</i></a><p>${w.d.split(/(?<=[.!?]) /)[0]}</p></li>`).join('');
  $('#wm').hidden=A.length<=N;$('#wm').textContent=`Показать ещё (осталось ${A.length-N})`;
  for(const b of box.querySelectorAll('.abc button'))b.setAttribute('aria-pressed',b.dataset.l===let1)};
 $('#wq').oninput=e=>{q=e.target.value;N=NS;draw()};$('#wc').onchange=e=>{cat=e.target.value;N=NS;draw()};$('#wm').onclick=()=>{N+=NS;draw()};
 $('.abc').onclick=e=>{const b=e.target.closest('button');if(b){let1=let1===b.dataset.l?'':b.dataset.l;N=NS;draw()}};draw();
}
function article(box,h){
 const i=WIKI.findIndex(w=>slug(w)===h),w=WIKI[i];if(!w)return wiki(box);const a=WIKI[i-1],b=WIKI[i+1],l=lesson(w.les);
 box.innerHTML=`<header class="band mint fh fs"><p><a href="#wiki">Энциклопедия</a> · ${WIKI_CATS[w.c]}</p><h1>${w.t}</h1><p><i>${w.en}</i></p></header>
<section class="band"><div class="text"><p class="wd">${w.d}</p><h2>Пример</h2><p>${E(w.ex)}</p><h2>Важно</h2><p>${E(w.w)}</p><h2>Смотрите также</h2><p>${w.see.map(s=>`<a href="#${slug(byT[s])}">${s}</a>`).join(', ')}</p><p>Подробнее в уроке: <a href="#lesson-${l.id}">${l.t}</a></p></div>
<div class="nav2">${a?`<a class="btn" href="#${slug(a)}">Назад: ${a.t}</a>`:'<span></span>'}${b?`<a class="btn main" href="#${slug(b)}">Дальше: ${b.t}</a>`:''}</div></section>`;
}
window.bookIs=h=>/^(cheats|cheat-.+|wiki|wiki-.+|glossary)$/.test(h);
window.bookPage=(h,box)=>h==='cheats'?cheats(box):h.startsWith('cheat-')?cheat(box,h.slice(6)):h==='wiki'||h==='glossary'?wiki(box):article(box,h);
// На claude.ai обычная ссылка на скачивание не работает: файл отдаёт сама площадка. На других сайтах срабатывает ссылка.
const save=window.claude&&claude.use?claude.use('downloads'):null;
addEventListener('click',async e=>{
 const a=e.target.closest&&e.target.closest('[data-pdf]');if(!a||!save)return;e.preventDefault();
 const m=a.closest('.row').nextElementSibling,say=t=>m.textContent=t;say('Готовлю файл…');
 try{const d=await save;if(!d)return say('В этом окне скачать нельзя. Откройте сайт в обычном браузере под своим аккаунтом.');
  const r=await fetch(a.getAttribute('href'));if(!r.ok)throw 0;
  await d.save({filename:a.download,data:await r.blob()});say('Файл сохранён.')}
 catch(x){say(x&&x.code==='declined'?'Скачивание отменено.':x&&x.code==='rate_limited'?'Окно сохранения уже открыто. Подождите немного и нажмите ещё раз.':'Не получилось скачать. Обновите страницу и попробуйте ещё раз.')}
});
}
