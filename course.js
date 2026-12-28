// Маршруты, прогресс, запуск Python и проверка заданий
{
const $=i=>document.getElementById(i),KEY='ml-course';
let S={done:{},task:{},code:{},quiz:{},ch:{},peek:{},gm:{},ms:{},last:''};
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const right=(l,i)=>S.quiz[l.id+i]===l.quiz[i][2];

// Python в отдельном потоке: страница не зависает, выполнение можно остановить
// Python лежит в папке py/ сайта, запасной вариант — официальный сервер Pyodide
const BASES=[new URL('py/',document.baseURI).href,'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'];
const WORKER=`const BASES=${JSON.stringify(BASES)};
// Считаем скачанное: видно, что загрузка идёт, а если данные не приходят 45 секунд, сообщаем об этом
const net=self.fetch.bind(self);let got=0,shown=0,label='';
self.fetch=async(u,o)=>{const r=await net(u,o);if(!r.ok||!r.body)return r;const rd=r.body.getReader();
 return new Response(new ReadableStream({async pull(c){const t=setTimeout(()=>send('stall'),45000);try{const{done,value}=await rd.read();if(done)return c.close();got+=value.length;if(label&&got-shown>4e5){shown=got;send('s',label+' '+Math.round(got/1e6)+' МБ…')}c.enqueue(value)}finally{clearTimeout(t)}}}),{status:r.status,headers:r.headers})};
const step=m=>{label=m;send('s',m+'…')};
let py;const PICS="import sys,io,base64\\ndef _p():\\n if 'matplotlib.pyplot' not in sys.modules: return []\\n import matplotlib.pyplot as plt\\n r=[]\\n for n in plt.get_fignums():\\n  b=io.BytesIO(); plt.figure(n).savefig(b,format='png',dpi=110,bbox_inches='tight'); r.append(base64.b64encode(b.getvalue()).decode())\\n return r\\n_p()";const send=(t,v)=>postMessage({t,v});
const boot=async()=>{if(py)return;step('Загружаю Python');
 let base='';for(const b of BASES)try{const t=new AbortController,k=setTimeout(()=>t.abort(),20000);await(await net(b+'pyodide-lock.json',{signal:t.signal})).json();clearTimeout(k);importScripts(b+'pyodide.js');base=b;break}catch{}
 if(!base)throw Error('Python недоступен');
 py=await loadPyodide({indexURL:base,env:{HOME:'/home/pyodide',MPLBACKEND:'AGG'}});py.setStdout({batched:x=>send('o',x+'\\n')});py.setStderr({batched:()=>{}})};
const packs=c=>py.loadPackagesFromImports(c,{messageCallback:()=>{},errorCallback:()=>{}});
// Прогрев: пока человек читает, готовим Python и импортируем библиотеки урока
const warm=async(code,mods)=>{try{await boot();step('Загружаю библиотеки');await packs(code);for(const m of mods)try{py.runPython('import '+m)}catch{}send('w',1)}catch{send('w',0)}};
// Задачи идут строго по очереди: запуск дождётся конца прогрева
let q=Promise.resolve();onmessage=({data:d})=>{q=q.then(()=>d.mods?warm(d.code,d.mods):exec(d))};
const exec=async({code,check})=>{try{
 await boot();
 step('Загружаю библиотеки');await packs(code);if(check)await packs(check);label='';
 send('s','Выполняю…');py.runPython("import sys\\nif 'matplotlib.pyplot' in sys.modules: sys.modules['matplotlib.pyplot'].close('all')");const ns=py.globals.get('dict')();ns.set('__name__','__main__');
 try{await py.runPythonAsync(code,{globals:ns})}catch(e){return send('e',e.message)}
 const pics=py.runPython(PICS).toJs();pics.forEach(p=>send('img',p));
 if(!check)return send('d');
 try{await py.runPythonAsync(check,{globals:ns});send('ok')}catch(e){send('no',e.message)}
}catch(e){send('x',String(e&&e.message||e))}}`;
let worker=null,busy=null,cur=null,stage='',need='';
const short=m=>{const a=m.trim().split('\n'),n=[...m.matchAll(/File "<exec>", line (\d+)/g)].pop();return a[a.length-1].replace(/^AssertionError: /,'')+(n&&!/AssertionError/.test(a[a.length-1])?`\n(строка ${n[1]})`:'')};
const kill=()=>{worker&&worker.terminate();worker=null;stage=''};
const ready=t=>{const e=$('pyst');if(e)e.textContent=t};
function start(){
 if(worker)return true;
 try{worker=new Worker(URL.createObjectURL(new Blob([WORKER],{type:'text/javascript'})))}catch{return false}
 const lost=worker.onerror=()=>{if(cur)cur({t:'x'});else kill();ready('Python загрузится при запуске кода.')};
 worker.onmessage=({data:d})=>{
  if(d.t==='w'){stage='';if(d.v)ready('Python готов: код запускается сразу.');else{if(!cur)kill();ready('Python загрузится при запуске кода.')}return}
  if(d.t==='stall')return lost();
  if(d.t==='s'){stage=cur?'':d.v;if(!cur)ready(d.v+' Можно читать дальше.')}
  if(cur)cur(d)};
 return true;
}
// Готовит Python к уроку заранее. При экономии трафика ждём нажатия кнопки
function prepare(){
 if(!need||navigator.connection&&navigator.connection.saveData)return;
 if(!start())return;
 ready('Готовлю Python, можно читать дальше…');
 worker.postMessage({code:need,mods:[...new Set([...need.matchAll(/^\s*(?:from|import)\s+([\w.]+)/gm)].map(m=>m[1]))]});
}
function run(code,check,out,done){
 if(busy)busy('Остановлено: запущен другой код.');
 if(!start())return done('x');
 out.hidden=false;out.className='out';out.innerHTML='<div class="tx"></div><div class="msg"></div>';
 const tx=out.firstChild,msg=out.lastChild;msg.textContent=stage||'Запускаю…';let text='',pics=0;
 const finish=(m,kind)=>{busy=cur=null;if(kind!=='x'&&kind!=='stop')ready('Python готов: код запускается сразу.');tx.textContent=text.trimEnd();msg.textContent=m||(text||pics?'':'Код выполнен, но ничего не напечатал.');if(kind==='ok')out.classList.add('good');done(kind)};
 busy=m=>{kill();finish(m,'stop');prepare()};
 const fail=()=>{kill();finish('Не удалось загрузить Python: нет сети или загрузка запрещена в этом окне. Скопируйте код и запустите его в Google Colab.','x')};
 cur=({t,v})=>{if(t==='s')msg.textContent=v;else if(t==='o'){text+=v;tx.textContent=text}else if(t==='img'){pics++;const im=new Image;im.alt='График, построенный кодом';im.src='data:image/png;base64,'+v;out.append(im)}
  else if(t==='d')finish('','d');else if(t==='e')finish('Ошибка: '+short(v),'e');else if(t==='ok')finish('Верно! Задание решено.','ok');else if(t==='no')finish('Пока не так. '+short(v),'no');else if(t==='x')fail()};
 worker.postMessage({code,check});
}
window.courseRun=run;
const sound=k=>dispatchEvent(new CustomEvent('course:sound',{detail:k}));
// Справочник: строка = [код, пояснение, результат?], исходные данные = ['!', код].
// Если результат — список [код, результат, пояснение], это несколько похожих функций, у каждой свой ответ (tools/build_ref.py)
// Разбор функции (ref-deep.js, собирает tools/build_deep.py): вызов, как работает, где пригодится, осторожно, параметры, что вернулось
for(const[id,A]of Object.entries(REF_DEEP.l))for(const[g,r,k,f,o]of A){const w=REF_FULL[id][g][1][r],t=k<0?w:w[2][k];(t.z=t.z||[]).push([f,o])}
const OWN={ndarray:'массива',DataFrame:'таблицы',Series:'столбца',Tensor:'тензора',str:'строки',list:'списка',dict:'словаря',set:'множества',Axes:'осей графика',DatetimeIndex:'ряда дат',Timestamp:'даты',Generator:'генератора случайных чисел'},shown=new Set();
const ADV=/^(Не используйте|Берите|Начните|Всегда|Пишите|Напрямую|Потом|Старый|Почти|Меняет|Редко|Удобнее|Попробуйте|Хорош|Сделайте|Обычный выбор|Не нужен|То же|Вместе|Внутри|Только|\d)/;const deep=([f,o])=>{if(shown.has('f'+f))return'';shown.add('f'+f);const[n,k,own,d,p]=REF_DEEP.f[f],D=REF_DEEP.d[d],P=(p||[]).filter(Array.isArray),rare=(p||[]).find(x=>!Array.isArray(x)),nm=n.replace(/^…/,'');
 const arg=([a,,v])=>a+(v==null?'':'='+v),must=P.filter(x=>x[2]==null&&x[0][0]!=='*'),opt=P.filter(x=>!must.includes(x)),call=/[psn]/.test(k)?nm:p?`${nm}(${[...must,...opt.slice(0,3)].map(arg).join(', ')}${opt.length>3||rare?', …':''})`:nm+'(…)';
 const note=[k==='p'?'Пишется без скобок.':'',own&&OWN[own]&&k!=='s'?`Вызывается у ${OWN[own]}.`:'',o?`Тип ответа в примере: ${esc(o)}.`:''].filter(Boolean).join(' ');
 return`<div class="rz"><code>${esc(call)}</code>${!D?'':`<ul>${['Как работает','Где пригодится','Осторожно'].map((t,i)=>D[i]?`<li><b>${i===1&&ADV.test(D[1])?'Совет':t}:</b> ${esc(D[i])}</li>`:'').join('')}</ul>`}${note?`<p class="rzo">${note}</p>`:''}${P.length?`<details><summary>Параметры: ${P.length+(rare||0)}</summary><dl>${P.map(([a,t,v])=>`<dt>${esc(a)}${v==null?a[0]==='*'?'':' <i>обязательный</i>':` <i>если не писать: ${esc(v)}</i>`}</dt><dd>${esc(REF_DEEP.p[t])}</dd>`).join('')}</dl>${rare?`<p class="rzo">Редкие настройки, ещё ${rare}: они описаны в справке библиотеки.</p>`:''}</details>`:''}</div>`};
const rowsOf=a=>{shown.clear();return a.map(item).join('')};
const item=r=>Array.isArray(r[2])?`<div class="itm">${r[1]?`<p class="itx">${esc(r[1])}</p>`:''}${r[0]?`<pre class="set">${esc(r[0])}</pre>`:''}${r[2].map(x=>{const[c,o,t]=x;return item1([c,t,o],x.z)}).join('')}</div>`:item1(r,r.z);
const item1=(r,z)=>r[0]==='!'?`<pre class="set">${esc(r[1])}</pre>`:`<div class="it"><code>${esc(r[0])}</code>${r[2]?`<pre>${esc(r[2])}</pre>`:''}${r[1]?`<p>${esc(r[1])}</p>`:''}${(z||[]).map(deep).join('')}</div>`;
const refN=a=>a.reduce((s,r)=>s+(r[0]==='!'?0:Array.isArray(r[2])?r[2].length:1),0);
// Полный список (ref-full.js) разобран по урокам о функциях (lessons-fn*.js). Что не вошло ни в один, остаётся в справочнике своего урока
const FNSRC=l=>Object.entries(l.src).flatMap(([id,a])=>a.map(i=>REF_FULL[id][i])),inFn=new Set(LESSONS.filter(l=>l.fn).flatMap(l=>Object.entries(l.src).flatMap(([id,a])=>a.map(i=>id+i))));
const refAll=id=>{const l=LESSONS.find(x=>x.id===id);return l.fn?FNSRC(l):[...REF[id],...(REF_FULL[id]||[]).filter((_,i)=>!inFn.has(id+i))]};
const fnOf=id=>LESSONS.filter(l=>l.fn&&(l.les===id||l.src[id]));
// Код для редактора из первых примеров группы. Проверяет tools/check_fn.py
const SQLR=/^(SELECT|WITH|VALUES|EXPLAIN|PRAGMA)\b/,SQLH=/^(CREATE|INSERT|UPDATE|DELETE|DROP|ALTER|REPLACE|BEGIN)\b/,NOPY=/\btorch|catboost|optuna|\bshap\b|peft|transformers|gymnasium|fastapi/;
const cutLast=c=>{let d=0,q='',k=0;const one=i=>/^(with|for|if|while|try|def|class|else|except|finally)\b/.test(c.slice(c.lastIndexOf('\n',i-1)+1,i));for(let i=0;i<c.length;i++){const x=c[i];if(q){if(x==='\\')i++;else if(c.startsWith(q,i)){i+=q.length-1;q=''}}else if(x==='"'||x==="'"){q=c.startsWith(x+x+x,i)?x+x+x:x;i+=q.length-1}else if('([{'.includes(x))d++;else if(')]}'.includes(x))d--;else if(!d&&(x===';'?!one(i):x==='\n')&&c.slice(i+1).trim()&&(x===';'?!one(i):!/^(\s|except|else|elif|finally)/.test(c.slice(i+1))))k=i+1}return[c.slice(0,k).trim().replace(/;$/,''),c.slice(k).trim()]};
const tryCode=([n,a])=>{const set=a.filter(r=>r[0]==='!').map(r=>r[1]).join('\n'),T=[];
 for(const r of a){if(T.length>=6)break;if(r[0]==='!')continue;const multi=Array.isArray(r[2]),t=multi?r[1]||(r[2][0]||[])[2]:r[1];
  if(multi){const x=r[2].filter(x=>x[1]);if(x.length)T.push([t,r[0],x.map(x=>x[0]).slice(0,4)])}else if(r[2]){const[h,l]=SQLR.test(r[0])?['',r[0]]:cutLast(r[0]);T.push([t,h,[l]])}}
 if(!T.length||NOPY.test(set+T.map(x=>x[1]+x[2]).join()))return'';
 const note=t=>t?'\n# '+(t.length>90?t.slice(0,87).replace(/\s+\S*$/,'')+'…':t):'';
 if(T.some(x=>SQLH.test(x[1])||SQLR.test(x[2][0]))||/^CREATE /.test(set)){return`import sqlite3, pandas as pd\ndb = sqlite3.connect(":memory:")\n`+(set?`db.executescript("""${set.replace(/; /g,';\n')}""")\n`:'')+T.filter(x=>SQLR.test(x[2][0])).map(x=>`${note(x[0])}\n${x[1]?`db.executescript("""${x[1]}""")\n`:''}print(pd.read_sql("""${x[2][0]}""", db))`).join('\n')}
 return'import numpy as np, pandas as pd, math\n'+(set?set+'\n':'')+T.map(([t,h,L])=>`${note(t)}\n${h?h+'\n':''}${L.map(l=>/^print\(|^(for|if|with|def|class|while|try|import|from|del|assert|match|async|raise)\b|^[\w.\[\], "]+ [-+*/|&]?= /.test(l)?l:`print(${l})`).join('\n')}`).join('\n')};
const tryOf=(l,i,g)=>(FN_TRY[l.id]||{})[i]||tryCode(g);
window.courseTry=()=>LESSONS.filter(l=>l.fn).flatMap(l=>FNSRC(l).map((g,i)=>[l.id+'-'+i,tryOf(l,i,g)]));
const refC=id=>refAll(id).reduce((s,g)=>s+refN(g[1]),0);
const rgrp=([n,a],i)=>`<details class="vmod"${i?'':' open'}><summary><h3>${esc(n)}</h3><small>${refN(a)}</small></summary>${rowsOf(a)}</details>`;
const refs=id=>refAll(id).map(rgrp).join('');
const fnLinks=id=>{const a=fnOf(id);return a.length?`<div class="simple"><b>Уроки по функциям этой темы</b>${a.map(l=>`<a href="#lesson-${l.id}">${l.t}</a>`).join('<br>')}</div>`:''};

const editor=(id,code,btn)=>`<textarea id="${id}" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" rows="${Math.min(code.split('\n').length+1,22)}" aria-label="Код на Python">${esc(code)}</textarea>
<div class="row"><button class="main" id="${id}-run">${btn}</button><button id="${id}-reset">Вернуть исходный код</button></div><pre class="out" id="${id}-out" aria-live="polite" hidden></pre>`;
function wire(id,key,orig,check,label,after,pre){
 const a=$(id),b=$(id+'-run'),out=$(id+'-out');
 a.oninput=()=>{S.code[key]=a.value;save()};
 a.onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();a.setRangeText('    ',a.selectionStart,a.selectionEnd,'end');a.oninput()}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();b.click()}else if(e.key==='Escape')b.focus()};
 $(id+'-reset').onclick=()=>{a.value=orig;delete S.code[key];save()};
 b.onclick=()=>{if(b.dataset.on){busy&&busy('Остановлено.');return}run(pre?`import numpy,pandas;exec(${JSON.stringify(pre)});`+a.value:a.value,check,out,k=>{delete b.dataset.on;b.textContent=label;sound({ok:'ok',d:'done',no:'no',e:'no',x:'no'}[k]);after&&after(k)});if(busy){b.dataset.on=1;b.textContent='Остановить';sound('run')}};
}
// Вкладки: на экране только одна часть урока. root — где лежат панели [data-t], bar — ряд кнопок, nav — низ страницы
function tabs(bar,nav,names,panels,onshow){
 const show=(i,jump)=>{
  names.forEach((_,k)=>{bar.children[k].setAttribute('aria-pressed',k===i);panels().forEach(p=>{if(+p.dataset.t===k)p.hidden=k!==i})});
  document.querySelectorAll('main video').forEach(v=>v.pause());
  const last=i===names.length-1;nav.querySelector('.tb1').innerHTML=(i?`<button data-go="${i-1}">Назад: ${names[i-1]}</button>`:'<span></span>')+(last?'':`<button class="main" data-go="${i+1}">Дальше: ${names[i+1]}</button>`);
  nav.querySelector('.tb1').hidden=last;nav.querySelector('.tb2').hidden=!last;
  if(onshow)onshow(i);if(jump)bar.scrollIntoView({behavior:'instant',block:'start'})};
 bar.innerHTML=names.map((t,i)=>`<button data-go="${i}">${t}</button>`).join('');
 bar.onclick=nav.onclick=e=>{const b=e.target.closest('[data-go]');if(b)show(+b.dataset.go,true)};show(0);
}
// Вкладка «Эксперт»: вывод формул, код с настоящим результатом, вопросы уровня собеседования (expert-*.js)
const expert=(id,x)=>`<div class="text" data-t="4"><p class="flab">Необязательная часть для тех, кто хочет знать тему глубоко. При первом прохождении её можно пропустить.</p>${x.a}</div>
<div class="wide xpc" data-t="4"><h2>Проверяем кодом</h2>${editor('xp',S.code[id+'-xp']||x.code,'Запустить')}<div id="xp-res"><p class="flab">Что получается:</p><pre class="out fres"><div class="tx">${esc(EXPERT_OUT[id])}</div></pre></div></div>
<div class="text" data-t="4"><h2>Разбираем результат</h2>${x.b}<h2>Вопросы экспертного уровня</h2><p>Сначала ответьте вслух сами, потом откройте ответ.</p>${x.iq.map(([q,a])=>`<details class="xq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const quizHtml=(l,n)=>`<div id="quiz">${l.quiz.map((q,i)=>`<fieldset><legend>${q[0]}</legend>${[0,1,2].map(k=>(k+n+i*2)%3).map(j=>[q[1][j],j]).map(([a,j])=>`<label class="check"><input type="radio" name="q${i}" id="q-${l.id}-${i}-${j}"${S.quiz[l.id+i]===j?' checked':''}><span>${a}</span></label>`).join('')}<p class="why" aria-live="polite"></p></fieldset>`).join('')}</div>`;
// Вопросы и кнопка завершения одинаковы у всех уроков
function quizWire(l,next){
 const mark=()=>[...$('quiz').children].forEach((f,i)=>{const c=S.quiz[l.id+i],q=l.quiz[i];f.querySelectorAll('label').forEach(x=>{const j=+x.firstChild.id.slice(-1);x.className='check'+(j===c?(j===q[2]?' right':' wrong'):'')});f.querySelector('.why').textContent=c==null?'':c===q[2]?'Верно. '+q[3]:'Неверно. Подумайте ещё и выберите другой вариант.'});mark();
 $('quiz').onchange=e=>{const[i,j]=e.target.id.split('-').slice(-2).map(Number);S.quiz[l.id+i]=j;save();mark();sound(j===l.quiz[i][2]?'ok':'no')};
 $('fin').onclick=()=>{S.done[l.id]=1;save();sound('level');location.hash=next?'lesson-'+next.id:'program'};
}
// Урок о функциях: главное, затем части по шагам с редактором, задание и вопросы
function fnLesson(n){
 const l=LESSONS[n],next=LESSONS[n+1],prev=LESSONS[n-1],G=FNSRC(l),cnt=G.reduce((s,g)=>s+refN(g[1]),0),par=LESSONS.find(x=>x.id===l.les);S.last=l.id;save();
 $('lh').innerHTML=`<p style="font-size:16px">Урок ${n+1} из ${LESSONS.length} · ${LEVELS[MODULES[l.m].level-1][0]} · ${MODULES[l.m].name}</p><h1>${l.t}</h1><p>${l.goal}</p><div class="tabs" id="ltabs" role="group" aria-label="Части урока"></div>`;
 $('lb').innerHTML=`<div class="text" data-t="0"><div class="simple"><b>Простыми словами</b>${l.s}</div><h2>Что нужно чаще всего</h2><ul>${l.pick.map(x=>`<li>${x}</li>`).join('')}</ul><h2>Типичные ошибки</h2><ul>${l.err.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h2>План урока</h2><p>Частей: ${G.length}, функций и приёмов: ${cnt}. Проходите по одной части за раз.</p><ol>${G.map(g=>`<li>${esc(g[0])}</li>`).join('')}</ol><p>Сначала полезно пройти урок <a href="#lesson-${par.id}">«${par.t}»</a>.</p></div>`;
 $('practice').innerHTML=`<div class="wide refs" data-t="1"><h2>Функции по шагам</h2><p>У каждой функции есть пример, результат и разбор: как работает, где пригодится, чего остерегаться и что значит каждый параметр. Прочитайте и потом измените числа в редакторе внизу части и запустите. <small id="pyst" role="status"></small></p><label class="f" style="max-width:420px">Найти в этом уроке<input id="lrs" type="search" autocomplete="off"></label><p id="lrn" role="status" hidden></p><div id="lrf"></div><div id="fst">${G.map((g,i)=>`<details class="vmod" data-i="${i}"${i?'':' open'}><summary><h3>${i+1}. ${esc(g[0])}</h3><small>${refN(g[1])}</small></summary>${rowsOf(g[1])}<div class="ftry"></div>${i<G.length-1?`<div class="row fnx"><button data-nx="${i+1}">Дальше: ${esc(G[i+1][0])}</button></div>`:''}</details>`).join('')}</div></div>
<div class="wide" data-t="2"><h2>Задание</h2><p>${l.task.q}</p>${editor('task',S.code[l.id+'-task']||l.task.start,'Проверить')}<details><summary style="cursor:pointer;min-height:44px;padding:10px 0">Показать решение</summary><pre>${esc(l.task.sol)}</pre></details></div>
<div class="wide" data-t="3"><h2>Вопросы</h2>${quizHtml(l,n)}</div>
<div class="wide" id="lnav"><div class="nav2 tb1"></div><div class="nav2 tb2"><a class="btn" href="#lesson-${prev.id}">Назад: ${prev.t}</a><button class="main" id="fin">${next?'Завершить урок и дальше':'Завершить курс'}</button></div></div>`;
 tabs($('ltabs'),$('lnav'),['Главное','Функции','Практика','Вопросы'],()=>document.querySelectorAll('#lb [data-t],#practice [data-t]'),i=>{$('lb').hidden=i>0;$('practice').classList.toggle('thin',i<1)});
 // Редактор части появляется, когда её открыли
 const D=[...$('fst').children],fill=d=>{const b=d.querySelector('.ftry'),i=d.dataset.i,c=tryOf(l,i,G[i]);if(!d.open||b.firstChild)return;if(!c){if(NOPY.test(JSON.stringify(G[i])))b.innerHTML='<p class="flab">Этой библиотеки нет в браузере. Скопируйте код в Google Colab и запустите там.</p>';return}b.innerHTML='<h4>Попробуйте сами</h4>'+editor('fn'+i,S.code[l.id+'-'+i]||c,'Запустить');wire('fn'+i,l.id+'-'+i,c,'','Запустить')};
 D.forEach(d=>{fill(d);d.addEventListener('toggle',()=>fill(d))});
 $('fst').onclick=e=>{const b=e.target.closest('[data-nx]');if(!b)return;const d=D[b.dataset.nx];b.closest('details').open=false;d.open=true;d.scrollIntoView({behavior:'instant',block:'start'});d.querySelector('summary').focus({preventScroll:true})};
 $('lrs').oninput=()=>{const q=$('lrs').value.trim(),h=q?hits(q,[l]):[];$('fst').hidden=!!q;$('lrn').hidden=!q;$('lrn').textContent=h.length?`Найдено: ${h.length}`:'В этом уроке такого нет. Попробуйте общий справочник в меню.';$('lrf').innerHTML=rowsOf(h.map(x=>x[2]))};
 need=[l.task.start,l.task.sol,G.map((g,i)=>tryOf(l,i,g)).find(Boolean)||''].join('\n');setTimeout(()=>{if(S.last===l.id&&$('pyst'))prepare()},300);
 wire('task',l.id+'-task',l.task.start,l.task.check,'Проверить',k=>{if(k==='ok'){S.task[l.id]=1;save()}});
 quizWire(l,next);
}
function lesson(n){
 const l=LESSONS[n];if(l.fn)return fnLesson(n);const xp=EXPERT[l.id],next=LESSONS[n+1],prev=LESSONS[n-1];S.last=l.id;save();
 $('lh').innerHTML=`<p style="font-size:16px">Урок ${n+1} из ${LESSONS.length} · ${LEVELS[MODULES[l.m].level-1][0]} · ${MODULES[l.m].name}</p><h1>${l.t}</h1><p>${l.goal}</p><div class="tabs" id="ltabs" role="group" aria-label="Части урока"></div>`;
 $('lb').innerHTML=`<div class="text" data-t="0">${window.lessonVideos?lessonVideos(l.id):''}<div class="simple"><b>Простыми словами</b>${l.s}</div>${l.body}</div><div class="text" data-t="1"><h2>Разбор по шагам</h2>${l.dig}<h2>Типичные ошибки</h2><ul>${l.err.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="sum"><h3>Конспект</h3><ul>${l.sum.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`;
 $('practice').innerHTML=`<div class="wide" data-t="2"><h2>Пример</h2><p>${l.ex.q}</p>${editor('ex',S.code[l.id+'-ex']||l.ex.code,'Запустить')}<small><span id="pyst" role="status"></span> Ctrl + Enter тоже запускает код.</small></div>
<div class="wide" data-t="2"><h2>Задание</h2><p>${l.task.q}</p>${editor('task',S.code[l.id+'-task']||l.task.start,'Проверить')}<details><summary style="cursor:pointer;min-height:44px;padding:10px 0">Показать решение</summary><pre>${esc(l.task.sol)}</pre></details>${(a=>a.length?`<p>Челленджи по этой теме: ${a.map(c=>`<a href="#${c.h}">${c.t}</a>`).join(', ')}</p>`:'')([...MISSIONS.filter(m=>m.les===l.id).map(m=>({t:'миссия «'+m.t+'»',h:'mission-'+m.id})),...GAMES.filter(g=>g.les===l.id).map(g=>({t:'игра «'+g.t+'»',h:'game-'+g.id})),...CHALLENGES.filter(c=>c.les===l.id).map(c=>({t:c.t,h:'challenge-'+c.id}))])}</div>
<div class="wide refs" data-t="3"><h2>Справочник</h2><p>Коротко самое нужное: слева код, рядом пояснение. Подробно, с примерами и заданиями, функции разобраны в отдельных уроках.</p>${fnLinks(l.id)}<label class="f" style="max-width:420px">Найти в этой теме<input type="search" id="lrs" autocomplete="off"></label><p id="lrn" role="status" hidden></p><div id="lrf">${refs(l.id)}</div></div>
${expert(l.id,xp)}
<div class="wide" data-t="5"><h2>Самостоятельно</h2><p>${l.hw}</p></div>
<div class="wide" data-t="5"><h2>Вопросы</h2>${quizHtml(l,n)}</div>
<div class="wide" id="lnav"><div class="nav2 tb1"></div><div class="nav2 tb2">${prev?`<a class="btn" href="#lesson-${prev.id}">Назад: ${prev.t}</a>`:'<a class="btn" href="#program">К программе</a>'}<button class="main" id="fin">${next?'Завершить урок и дальше':'Завершить курс'}</button></div></div>`;
 const dm=[...$('demos').children].filter(x=>(l.demo||[]).includes(x.id));
 tabs($('ltabs'),$('lnav'),['Теория','Разбор','Код','Справочник','Эксперт','Вопросы'],()=>document.querySelectorAll('#lb [data-t],#practice [data-t]'),i=>{$('lb').hidden=i>1;dm.forEach(x=>x.hidden=i>0);$('practice').classList.toggle('thin',i<2)});
 $('lrs').oninput=()=>{const q=$('lrs').value.trim(),h=q?hits(q,[l]):[];$('lrn').hidden=!q;$('lrn').textContent=h.length?`Найдено: ${h.length}`:'В этой теме такого нет. Попробуйте общий справочник в меню.';$('lrf').innerHTML=q?rowsOf(h.map(x=>x[2])):refs(l.id)};
 need=[l.ex.code,l.task.start,l.task.sol,xp.code].join('\n');setTimeout(()=>{if(S.last===l.id&&$('pyst'))prepare()},300);
 wire('ex',l.id+'-ex',l.ex.code,'','Запустить');
 wire('xp',l.id+'-xp',xp.code,'','Запустить');$('xp-run').addEventListener('click',()=>$('xp-res').hidden=true);
 wire('task',l.id+'-task',l.task.start,l.task.check,'Проверить',k=>{if(k==='ok'){S.task[l.id]=1;save()}});
 quizWire(l,next);
}
// Челленджи: полные очки за своё решение, половина — если сначала открыли готовое
const pts=c=>S.ch[c.id]?CH_POINTS[c.lv]*(S.ch[c.id]===2?.5:1):0;
const GP=10,stars=g=>[1,2,3].filter(v=>S.gm[g.id+v]).length;
const score=()=>CHALLENGES.reduce((s,c)=>s+pts(c),0)+GAMES.reduce((s,g)=>s+GP*stars(g),0)+MISSIONS.reduce((s,m)=>s+(S.ms[m.id]||0),0);
const rank=p=>CH_RANKS.filter(x=>p>=x[0]).pop()[1];
// Здоровье машины: каждая решённая задача этого уровня снимает равную долю
const boss=v=>{const a=CHALLENGES.filter(c=>c.lv===v),hit=a.filter(c=>S.ch[c.id]).length,hp=(a.length-hit)*CH_POINTS[v],max=a.length*CH_POINTS[v];return{a,hit,hp,max,html:`<div class="boss b${v}${hp?'':' dead'}"><span class="face">${ROBOTS[v]}</span><div><h3>${CH_NAMES[v]}</h3><div class="hp" role="img" aria-label="Здоровье машины: ${hp} из ${max}"><i style="width:${hp/max*100}%"></i></div><small>${hp?`Здоровье ${hp} из ${max}`:'Машина уничтожена'}</small></div></div>`}};
function board(){
 const p=score(),max=CHALLENGES.reduce((s,c)=>s+CH_POINTS[c.lv],0)+GAMES.length*3*GP+MISSIONS.length*30,all=GAMES.length*3+MISSIONS.length,won=GAMES.reduce((s,g)=>s+stars(g),0)+MISSIONS.filter(m=>S.ms[m.id]).length,n=CHALLENGES.filter(c=>S.ch[c.id]).length,up=CH_RANKS.find(x=>x[0]>p),left=CHALLENGES.filter(c=>!S.ch[c.id]);
 $('ch-list').innerHTML=`<div class="lev chs"><div class="trio"><div><span class="num">${p} из ${max}</span><small>очков</small></div><div><span class="num">${won+n} из ${all+CHALLENGES.length}</span><small>побед</small></div><div><span class="num">${rank(p)}</span><small>${up?`до звания «${up[1]}» ещё ${up[0]-p}`:'высшее звание'}</small></div></div></div>
<h2 class="chh">Миссии из жизни</h2><p>Начните отсюда. Соберите программу для настоящей задачи: выбирайте готовую строку кода и сразу смотрите, что она сделала. До 30 очков за миссию.</p>
<div class="games">${MISSIONS.map(m=>`<a href="#mission-${m.id}"><canvas class="cover" data-g="m-${m.id}" width="480" height="200" aria-hidden="true"></canvas><span><b>${m.t}</b>${m.d}</span><em>${S.ms[m.id]?`Выполнена: ${S.ms[m.id]} из 30`:'Не выполнена'}</em></a>`).join('')}</div>
<h2 class="chh">Быстрые игры</h2><p>На пару минут, без кода. В каждой три уровня по ${GP} очков.</p>
<div class="games">${GAMES.map(g=>`<a href="#game-${g.id}"><canvas class="cover" data-g="${g.id}" width="480" height="200" aria-hidden="true"></canvas><span><b>${g.t}</b>${g.d}</span><em>${stars(g)===3?'Пройдена':`Уровни: ${stars(g)} из 3`}</em></a>`).join('')}</div>
<h2 class="chh">Битва с машинами</h2><p>Самое сложное: здесь код пишете вы сами. Каждая решённая задача наносит машине удар. Победите всех трёх.</p>
${left.length?`<div class="row" style="margin-top:16px"><a class="btn main" href="#challenge-${left[0].id}">${n?'Продолжить бой':'Вступить в бой'}</a><button id="ch-any">Случайный удар</button></div>`:'<p style="margin-top:16px">Все машины уничтожены. Можно вернуться к любой задаче и придумать решение короче.</p>'}
${[1,2,3].map(v=>{const b=boss(v);return`<div class="mod">${b.html}<details class="vmod"><summary><b>Задачи: ${b.a.length}, решено ${b.hit}</b></summary><ol>${b.a.map(c=>`<li><a href="#challenge-${c.id}"><b>${CHALLENGES.indexOf(c)+1}</b><span><b>${c.t}</b>Удар: ${CH_POINTS[v]}. Тема: ${LESSONS.find(l=>l.id===c.les).t}</span><em>${S.ch[c.id]?`+${pts(c)}`:''}</em></a></li>`).join('')}</ol></details></div>`}).join('')}`;
 document.querySelectorAll('.cover').forEach(cover);
 if($('ch-any'))$('ch-any').onclick=()=>{location.hash='challenge-'+left[Math.floor(Math.random()*left.length)].id};
}
// Обложки игр рисуются кодом
function cover(cv){
 const g=cv.getContext('2d'),k=cv.dataset.g,W=480,H=200,R='#ff3b2e',B='#7fcdf5',I='#eef1f4',ball=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 g.fillStyle='#0c0e12';g.fillRect(0,0,W,H);g.lineWidth=3;
 if(k==='descent'){const f=x=>170-150*((x-300)/300)**2*(x<300?1:2.2);g.strokeStyle='#4a525b';g.beginPath();for(let x=0;x<=W;x+=6)g.lineTo(x,f(x));g.stroke();[30,110,180,235,270].forEach((x,i)=>ball(x,f(x),i===4?11:6,i===4?R:'#8a3a34'))}
 else if(k==='edge'){const f=x=>100+45*Math.sin(x/75);for(let i=0;i<70;i++){const x=r()*W,y=r()*H;if(Math.abs(y-f(x))>14)ball(x,y,6,y<f(x)?R:B)}g.strokeStyle=I;g.lineWidth=4;g.beginPath();for(let x=0;x<=W;x+=6)g.lineTo(x,f(x));g.stroke()}
 else if(k==='spam'){[[60,40,R],[170,75,B],[285,35,R]].forEach(([x,y,c])=>{g.fillStyle='#12151a';g.strokeStyle=c;g.fillRect(x,y,130,86);g.strokeRect(x,y,130,86);g.beginPath();g.moveTo(x,y);g.lineTo(x+65,y+48);g.lineTo(x+130,y);g.stroke()})}
 else if(k==='centers'){[[110,70,R],[250,140,B],[380,60,'#ffd34d']].forEach(([x,y,c])=>{for(let i=0;i<22;i++)ball(x+(r()+r()-1)*62,y+(r()+r()-1)*46,5,c);g.strokeStyle=I;g.beginPath();g.arc(x,y,17,0,7);g.stroke()})}
 else if(k==='m-book'){g.fillStyle='#d9cbb2';g.fillRect(0,0,W,140);g.fillStyle='#9a6a3f';g.fillRect(0,140,W,60);g.fillStyle='#2f62c4';g.fillRect(330,106,52,62);g.strokeStyle='#2f62c4';g.lineWidth=8;g.beginPath();g.arc(386,134,14,0,7);g.stroke();g.fillStyle='#c22a26';g.fillRect(170,60,110,104);g.strokeStyle='#ffd34d';g.lineWidth=6;g.strokeRect(156,46,138,132)}
 else if(k==='m-digit'){const D=['01110','10001','00001','00110','00001','10001','01110'];D.forEach((q,y)=>[...q].forEach((v,x)=>{g.fillStyle=v==='1'?I:'#1c2127';g.fillRect(172+x*27,8+y*27,24,24)}))}
 else if(k==='m-fraud'){[[70,B],[190,R]].forEach(([x,c],i)=>{g.fillStyle='#1c2127';g.strokeStyle=c;g.fillRect(x,40+i*28,210,110);g.strokeRect(x,40+i*28,210,110);g.fillStyle=c;g.fillRect(x+18,62+i*28,36,26);g.fillRect(x+18,118+i*28,120,8)})}
 else if(k==='m-mail'){[[90,B],[270,R]].forEach(([x,c])=>{g.fillStyle='#12151a';g.strokeStyle=c;g.fillRect(x,56,130,86);g.strokeRect(x,56,130,86);g.beginPath();g.moveTo(x,56);g.lineTo(x+65,104);g.lineTo(x+130,56);g.stroke()});g.lineWidth=9;g.strokeStyle=R;g.beginPath();g.moveTo(258,44);g.lineTo(412,154);g.stroke()}
 else if(k==='m-home'){[[60,90],[190,130],[330,70]].forEach(([x,h],i)=>{g.fillStyle=i===1?R:'#343b44';g.fillRect(x,180-h,96,h);g.fillStyle='#ffd34d';for(let a=0;a<3;a++)for(let b=0;b<Math.floor(h/32);b++)g.fillRect(x+12+a*28,188-h+b*30,15,16)});g.fillStyle='#4a525b';g.fillRect(0,180,W,20)}
 else if(k==='m-film'){g.fillStyle='#1c2127';g.fillRect(90,30,300,140);g.fillStyle='#0c0e12';for(let x=100;x<385;x+=26){g.fillRect(x,37,14,12);g.fillRect(x,151,14,12)}g.fillStyle=R;g.beginPath();g.moveTo(212,66);g.lineTo(280,100);g.lineTo(212,134);g.fill()}
 else{[['пруда',.9],['магазина',.35],['кармана',.2],['книги',.1]].forEach(([w,v],i)=>{const y=26+i*40;g.fillStyle=i?'#343b44':R;g.fillRect(170,y,280*v,26);g.fillStyle=I;g.font='22px "Golos Text",sans-serif';g.fillText(w,34,y+21)})}
}
let endGame=null;
function game(i,lv){
 const g=GAMES[i],les=LESSONS.find(l=>l.id===g.les);if(endGame)endGame();
 lv=lv||[1,2,3].find(v=>!S.gm[g.id+v])||1;
 $('ch-one').innerHTML=`<div class="wide gm"><p><a href="#challenges">Все игры</a></p><h1>${g.t}</h1><ol class="chq">${g.rule.map(x=>`<li>${x}</li>`).join('')}</ol>
<div class="row" role="group" aria-label="Уровень">${[1,2,3].map(v=>`<button class="lvb" data-v="${v}" aria-pressed="${v===lv}"${v>1&&!S.gm[g.id+(v-1)]&&!S.gm[g.id+v]?' disabled':''}>Уровень ${v}${S.gm[g.id+v]?' ✓':''}</button>`).join('')}</div>
<p id="g-hud"></p><div id="g-box"></div><p id="g-msg" role="status"></p><div class="row" id="g-end" hidden></div></div>
<div class="wide nav2"><a class="btn" href="#challenges">К списку игр</a><a class="btn" href="#lesson-${les.id}">Урок по теме: ${les.t}</a></div>`;
 document.querySelectorAll('.lvb').forEach(b=>b.onclick=()=>game(i,+b.dataset.v));
 const say=t=>{$('g-msg').className='';$('g-msg').textContent=t};
 endGame=g.play($('g-box'),lv,{hud:h=>$('g-hud').innerHTML=h,say,sound,end(ok,text){
  const was=rank(score()),fresh=ok&&!S.gm[g.id+lv];if(ok){S.gm[g.id+lv]=1;save()}
  $('g-msg').className=ok?'won':'lost';$('g-msg').textContent=(ok?`Победа!${fresh?` +${GP} очков.`:''} `:'Машина победила. ')+text;sound(rank(score())!==was||ok&&stars(g)===3&&fresh?'level':ok?'ok':'no');
  $('g-end').hidden=false;$('g-end').innerHTML=`${ok&&lv<3?`<button class="main" id="g-up">Уровень ${lv+1}</button>`:ok?`<a class="btn main" href="#${GAMES[i+1]?'game-'+GAMES[i+1].id:'challenges'}">${GAMES[i+1]?'Следующая игра: '+GAMES[i+1].t:'К битве с машинами'}</a>`:''}<button${ok?'':' class="main"'} id="g-again">Сыграть ещё раз</button>`;
  if($('g-up'))$('g-up').onclick=()=>game(i,lv+1);$('g-again').onclick=()=>game(i,lv);$('g-end').scrollIntoView({block:'nearest'});
  document.querySelectorAll('.lvb').forEach(b=>{const v=+b.dataset.v;b.disabled=v>1&&!S.gm[g.id+(v-1)]&&!S.gm[g.id+v];b.textContent=`Уровень ${v}${S.gm[g.id+v]?' ✓':''}`})}});
}
function challenge(i){
 const c=CHALLENGES[i],next=CHALLENGES[i+1],les=LESSONS.find(l=>l.id===c.les);let shown=0;
 $('ch-one').innerHTML=`<div class="wide"><p><a href="#challenges">Все челленджи</a></p><div id="ch-boss">${boss(c.lv).html}</div><h1>${c.t}</h1><p>Задача ${i+1} из ${CHALLENGES.length} · сила удара ${CH_POINTS[c.lv]}</p><p class="chq">${c.q}</p>
${editor('ch',S.code['ch-'+c.id]||c.start,'Атаковать')}<small><span id="pyst" role="status"></span> Ctrl + Enter тоже проверяет код.</small>
<p id="ch-res" role="status"></p><div id="ch-hints"></div><div class="row"><button id="ch-hint">Подсказка</button><button id="ch-sol">Показать решение</button><a class="btn" href="#lesson-${les.id}">Урок по теме: ${les.t}</a></div><pre id="ch-code" hidden></pre></div>
<div class="wide nav2"><a class="btn" href="#challenges">К списку</a>${next?`<a class="btn" id="ch-next" href="#challenge-${next.id}">Дальше: ${next.t}</a>`:''}</div>`;
 const res=()=>{$('ch-res').textContent=S.ch[c.id]?`Решено: +${pts(c)} очков. Всего ${score()}, звание «${rank(score())}».`:S.peek[c.id]?`Решение открыто, поэтому за этот челлендж дадут ${CH_POINTS[c.lv]/2} очков.`:'';if(next)$('ch-next').className='btn'+(S.ch[c.id]?' main':'')};res();
 $('ch-hint').onclick=()=>{$('ch-hints').insertAdjacentHTML('beforeend',`<p class="simple"><b>Подсказка ${shown+1}</b>${esc(c.hints[shown++])}</p>`);$('ch-hint').hidden=shown>=c.hints.length};
 // Первое нажатие предупреждает о потере очков, второе открывает решение
 const sol=$('ch-sol');sol.onclick=()=>{if(!S.ch[c.id]&&!S.peek[c.id]&&!sol.dataset.sure){sol.dataset.sure=1;sol.textContent=`Открыть: очков станет ${CH_POINTS[c.lv]/2}`;return}if(!S.ch[c.id]){S.peek[c.id]=1;save()}$('ch-code').textContent=c.sol;$('ch-code').hidden=false;sol.hidden=true;res()};
 need=[c.start,c.sol,c.check].join('\n');setTimeout(()=>{if($('ch-hint')&&location.hash==='#challenge-'+c.id)prepare()},300);
 wire('ch','ch-'+c.id,c.start,c.check,'Атаковать',k=>{const was=rank(score()),b=$('ch-boss');if(k!=='ok'){if(k==='no'||k==='e')$('ch-res').textContent='Машина отразила удар. Прочитайте сообщение выше и атакуйте снова.';return}
  const fresh=!S.ch[c.id];if(fresh){S.ch[c.id]=S.peek[c.id]?2:1;save()}res();
  if(fresh){const now=boss(c.lv),bar=b.querySelector('.hp i');b.firstChild.classList.add('struck');bar.style.width=now.hp/now.max*100+'%';b.querySelector('small').textContent=now.hp?`Удар −${CH_POINTS[c.lv]}! Здоровье ${now.hp} из ${now.max}`:'Машина уничтожена';if(!now.hp)b.firstChild.classList.add('dead');if(!now.hp||rank(score())!==was)sound('level')}});
}
// Миссия: шаг за шагом собираем программу из готовых строк
function mission(i,n=0,miss=0,code=[]){
 const M=MISSIONS[i],st=M.steps[n],all=M.steps.length,les=LESSONS.find(l=>l.id===M.les);
 $('ch-one').innerHTML=`<div class="wide gm"><p><a href="#challenges">Все миссии</a></p><h1>${M.t}</h1><p class="chq">${M.goal}</p><p class="stp">Шаг ${n+1} из ${all}</p><h2 class="ask">${st.q}</h2>
<div class="msn"><div id="ms-view"></div><div class="pickline">${st.draw?'<div class="row"><button class="main" id="ms-go">Прочитать мою цифру</button><button id="ms-clear">Стереть</button></div>':st.opts.map((o,k)=>`<button data-k="${k}"><b>${o[0]}</b><code>${esc(o[1].trim())}</code></button>`).join('')}</div></div>
<p id="g-msg" role="status"></p><div class="row" id="g-end" hidden></div><small><span id="pyst" role="status"></span></small></div>
<div class="wide nav2"><a class="btn" href="#challenges">К списку</a><a class="btn" href="#lesson-${les.id}">Урок по теме: ${les.t}</a></div>`;
 const here=()=>location.hash==='#mission-'+M.id&&$('ms-view'),say=(t,c='')=>{$('g-msg').className=c;$('g-msg').textContent=t};
 // Выполняет настоящий код в Python и отдаёт разобранный результат
 const exec=(src,cb)=>{const out=document.createElement('pre'),btn=[...document.querySelectorAll('.pickline button')],off=btn.map(b=>b.disabled);btn.forEach(b=>b.disabled=true);sound('run');
  const tick=setInterval(()=>{const m=out.lastChild&&out.lastChild.textContent;if(m&&here())say(m)},200);say('Выполняю…');
  run(src,'',out,kind=>{clearInterval(tick);if(!here())return;btn.forEach((b,j)=>b.disabled=off[j]);const t=out.textContent.split('@@')[1];let d=null;if(kind==='d')try{d=JSON.parse(t)}catch{}if(!d){sound('no');return say(out.lastChild.textContent||'Код не выполнился. Попробуйте ещё раз.','lost')}cb(d)})};
 const forward=(txt,add)=>{
  const last=n+1===all,win=miss===0?30:miss<3?20:10;$('g-end').hidden=false;
  if(!last){say(txt,'won');sound('ok');$('g-end').innerHTML='<button class="main" id="g-up">Следующий шаг</button>';$('g-up').onclick=()=>{mission(i,n+1,miss,add);scrollTo({top:0,behavior:'instant'})}}
  else{const old=S.ms[M.id]||0;S.ms[M.id]=Math.max(old,win);save();say(`${txt} Миссия выполнена: ${win} очков из 30${miss?`, неудачных попыток: ${miss}`:', без единой ошибки'}.`,'won');sound('level');
   const next=MISSIONS[i+1];$('g-end').innerHTML=`<a class="btn main" href="#${next?'mission-'+next.id:'challenges'}">${next?'Следующая миссия: '+next.t:'К списку игр'}</a><button id="g-again">Пройти заново</button>`;$('g-again').onclick=()=>mission(i);
   $('g-end').insertAdjacentHTML('afterend',`<details><summary style="cursor:pointer;min-height:44px;padding:10px 0">Показать программу, которую вы собрали</summary><pre>${esc(add.join('\n\n'))}</pre></details>`)}
  $('g-end').scrollIntoView({block:'nearest'})};
 need=st.pre()+'\n'+(st.post||'');prepare();
 if(st.draw){sketch(M,st,exec,say,txt=>forward(txt,[...code,'answer = model.predict([picture])[0]']));return}
 st.view($('ms-view'),null);
 document.querySelectorAll('.pickline button').forEach(b=>b.onclick=()=>{const o=st.opts[+b.dataset.k],line=[st.fix,o[1]+(st.tail||'')].filter(Boolean).join('\n'),prev=M.id==='home'||M.id==='mail'?[]:code;
  exec([st.pre(),...prev,line,st.post].join('\n'),d=>{st.view($('ms-view'),d);if(o[2]){document.querySelectorAll('.pickline button').forEach(x=>x.disabled=true);b.className='yes';forward('Верно! '+o[3],[...code,line])}else{miss++;b.disabled=true;b.className='bad';say('Не то. '+o[3]+' Попробуйте другую строку.','lost');sound('no')}})});
}
// Последний шаг миссии с цифрами: рисунок сжимается до 8 на 8 точек, как в обучающих данных
function sketch(M,st,exec,say,done){
 $('ms-view').innerHTML='<canvas class="pad" width="320" height="320" role="img" aria-label="Поле для рисования цифры"></canvas>';
 const c=$('ms-view').firstChild,g=c.getContext('2d',{willReadFrequently:true});let on=false,any=false,p=null;const clear=()=>{g.fillStyle='#000';g.fillRect(0,0,320,320);any=false};clear();
 const at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width*320,(e.clientY-b.top)/b.height*320]};
 g.lineWidth=34;g.lineCap=g.lineJoin='round';g.strokeStyle='#fff';
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);on=any=true;p=at(e);c.onpointermove(e)};c.onpointermove=e=>{if(!on)return;const q=at(e);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();p=q};c.onpointerup=c.onpointercancel=()=>on=false;
 $('ms-clear').onclick=()=>{clear();say('');$('g-end').hidden=true};
 $('ms-go').onclick=()=>{if(!any)return say('Сначала нарисуйте цифру пальцем или мышью.');
  const d=g.getImageData(0,0,320,320).data;let a=320,b=0,t=320,z=0;for(let y=0;y<320;y++)for(let x=0;x<320;x++)if(d[(y*320+x)*4]>80){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);z=Math.max(z,y)}
  const s=document.createElement('canvas');s.width=s.height=64;const k=s.getContext('2d',{willReadFrequently:true}),hh=z-t+1,ww=b-a+1,f=Math.min(64/hh,52/ww);k.fillStyle='#000';k.fillRect(0,0,64,64);k.drawImage(c,a,t,ww,hh,32-ww*f/2,32-hh*f/2,ww*f,hh*f);
  const e=k.getImageData(0,0,64,64).data,P=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++){let v=0;for(let j=0;j<64;j++)v+=e[((y*8+(j>>3))*64+x*8+j%8)*4];P.push(+(v/64/255*16).toFixed(1))}
  exec(st.pre()+`model.fit(X, y)\npicture = ${JSON.stringify(P)}\nanswer = model.predict([picture])[0]\nprint('@@' + json.dumps({'a': int(answer)}))`,r=>{say(`Программа думает, что это ${r.a}. Она права?`,'won');$('g-end').hidden=false;$('g-end').innerHTML='<button class="main" id="ms-yes">Да, верно</button><button id="ms-no">Нет, нарисую ещё раз</button>';
   $('ms-yes').onclick=()=>{$('ms-go').disabled=$('ms-clear').disabled=true;done(`Ваша программа прочитала цифру ${r.a}.`)};$('ms-no').onclick=()=>{$('ms-clear').onclick();say('Пишите крупно, одной толстой линией. Программа видит только 8 на 8 точек, поэтому иногда ошибается.')};$('g-end').scrollIntoView({block:'nearest'})})};
}
// Полные уроки на одном движке. Адрес части: #набор-часть, например #full-metrics или #kpy-if. Список всех: #all.
const SETS={
full:{parts:FULL,code:FULL_CODE,out:FULL_OUT,pic:FULL_PIC,end:FULL_END,name:'Полный урок: модели машинного обучения',h:'Машинное обучение от первой идеи до готовой программы',p:'Весь путь на одном примере: фитнес-клуб хочет знать, кто из клиентов скоро уйдёт. Каждый код можно запустить и поправить прямо здесь. Из Python достаточно знать переменные, списки и функции.'},
pro:{parts:PRO,code:PRO_CODE,out:PRO_OUT,pic:PRO_PIC,end:PRO_END,name:'Для профи',h:'То, что отличает специалиста',p:'Алгоритмы с нуля, математика за ними, доверительные интервалы, причинность и работа моделей под нагрузкой. Нужны уверенный Python с NumPy, линейная алгебра, производные и статистика, а также опыт обучения моделей. Каждый пример самостоятельный: копируйте его к себе целиком.'}};
K_OUT.kx=KX_OUT;
for(const[k,T]of Object.entries(KURS))SETS[k]={...T,code:Object.fromEntries(T.parts.map(p=>[p.id,p.code])),out:K_OUT[k],pic:K_PIC[k]||{}};
const ORDER=['kpy','knp','kpd','ksql','kla','kma','kps','full','knn','kllm','kapp','keng','pro','kx'];
// Какой полный урок относится к разделу программы (по номеру раздела)
const MODSET=['kpy','knp','kpd','ksql','kla','kma','kps','full','full','full','full','full','knn','kllm','kapp','keng','keng'];
const NEED={kpy:'import math',knp:'import numpy',kpd:'import pandas\nimport matplotlib.pyplot',ksql:'import sqlite3, pandas'};
let cur1='full';
// Часть засчитана, когда верны оба вопроса и решено задание (если оно есть)
const fOk=(p,i)=>S.quiz[cur1+'-'+p.id+i]===p.quiz[i][2],fDone=p=>p.quiz.every((_,i)=>fOk(p,i))&&(!(SETS[cur1].code[p.id]||{}).task||!!S.task[cur1+'-'+p.id]);
const doneOf=k=>{const was=cur1;cur1=k;const n=SETS[k].parts.filter(p=>fDone(p)).length;cur1=was;return n};
function fullBar(){
 const T=SETS[cur1],n=T.parts.filter(fDone).length;
 if($('f-n')){$('f-n').textContent=`${n} из ${T.parts.length}`;$('f-bar').style.width=n/T.parts.length*100+'%'}
 T.parts.forEach(p=>{const d=fDone(p),a=$('ft-'+p.id),b=$('fs-'+p.id);if(a)a.textContent=d?'Пройдена':'';if(b)b.textContent=d?'Часть пройдена':''});
}
const fEnd=k=>k==='pro'?'Вопросы с собеседований и что читать':k==='kx'?'Как закрепить и что читать':'Шпаргалка и что дальше';
function allFull(){
 $('fullp').innerHTML=`<header class="band mint fh"><h1>Полные уроки по всем темам</h1><p>По одному большому уроку на каждый раздел курса. В каждой теме теория простыми словами, код с настоящим результатом, типичные ошибки, вопросы и почти везде задание с проверкой. Идите по порядку или начните с нужного.</p></header>
<section class="band"><ol class="allf">${ORDER.map(k=>{const T=SETS[k],n=doneOf(k);return `<li><a href="#${k}"><h2>${T.name.replace(/^Полный урок: (.)/,(_,c)=>c.toUpperCase())}</h2><p>${T.h}</p><small>${T.parts.length} тем, пройдено ${n}</small><div class="hp"><i style="width:${n/T.parts.length*100}%"></i></div></a></li>`}).join('')}</ol></section>`;
}
// Без номера части — обложка с содержанием, с номером — одна часть
function full(set,id){
 cur1=set;const T=SETS[set],P=T.parts,i=P.findIndex(p=>p.id===id),p=P[i],box=$('fullp');
 need=NEED[set]||'import numpy, pandas, sklearn\nimport matplotlib.pyplot';
 if(id==='end'){box.innerHTML=`<header class="band mint fh fs"><p><a href="#${set}">${T.name}</a></p><h1>${fEnd(set)}</h1></header><section class="band"><div class="text">${T.end}</div></section>`;return}
 if(!p){
  const go=P.find(x=>!fDone(x))||P[0],began=P.some(fDone);
  box.innerHTML=`<header class="band mint fh">${['full','pro','kx'].includes(set)?`<div class="lvsw" role="group" aria-label="Уровень"><a href="#full"${set==='full'?' aria-current="page"':''}>С нуля</a><a href="#pro"${set==='pro'?' aria-current="page"':''}>Для профи</a><a href="#kx"${set==='kx'?' aria-current="page"':''}>Эксперт</a></div>`:''}<p><a href="#all">Все полные уроки</a></p><h1>${T.h}</h1><p>${T.p}</p>
<div class="fprog"><span>Пройдено частей: <b id="f-n"></b></span><div class="hp"><i id="f-bar"></i></div></div><div class="row"><a class="btn main" href="#${set}-${go.id}">${began?'Продолжить':'Начать'}: ${go.t}</a></div></header>
<section class="band"><nav class="ftoc" aria-label="Содержание урока"><h2>Содержание</h2><ol>${P.map((x,k)=>`<li><a href="#${set}-${x.id}"><b>${k+1}</b><span>${x.t}</span><em id="ft-${x.id}"></em></a></li>`).join('')}<li><a href="#${set}-end"><b>+</b><span>${fEnd(set)}</span></a></li></ol></nav></section>`;
  fullBar();prepare();return;
 }
 const c=T.code[p.id],k=set+'-'+p.id,pre=c&&!c.own?FULL_PRE:'',pic=T.pic[p.id],nxt=P[i+1],q=c?2:1;
 box.innerHTML=`<header class="band mint fh fs"><p><a href="#${set}">${T.name}</a> · Часть ${i+1} из ${P.length}</p><h1>${p.t}</h1><div class="tabs" id="ftabs" role="group" aria-label="Разделы части"></div></header>
<section class="band fpart"><div class="text" data-t="0">${p.a}${c||!p.b?'':p.b}</div>
${c?`<div data-t="1"><div class="wide">${editor('fc-'+p.id,S.code[k+'-ex']||c.code,'Запустить')}<small><span id="pyst" role="status"></span></small><div id="fr-${p.id}"><p class="flab">Что получается:</p><pre class="out fres"><div class="tx">${esc(T.out[p.id])}</div></pre>${pic?`<img class="fpic" src="img/${set}-${p.id}.webp" width="${pic[0]}" height="${pic[1]}" alt="График, который строит этот код">`:''}</div>${set==='full'&&p.id==='data'?`<details><summary>Хочу запустить это у себя на компьютере</summary><p>Вставьте этот код в начало программы. Он создаёт учебные таблицы клиентов и квартир.</p><pre>${esc(FULL_PRE.trim())}</pre></details>`:''}</div><div class="text"><h2>Разбираем результат</h2>${p.b||''}</div></div>`:''}
<div data-t="${q}"><div class="text"><h2>Типичные ошибки</h2><ul>${p.err.map(x=>`<li>${x}</li>`).join('')}</ul></div>
${c&&c.task?`<div class="wide ftask"><h3>Задание</h3><p>${c.task.q}</p>${editor('fk-'+p.id,S.code[k+'-task']||c.task.start,'Проверить')}<details><summary>Показать решение</summary><pre>${esc(c.task.sol)}</pre></details></div>`:''}
<div class="wide fq"><h3>Проверьте себя</h3><div>${p.quiz.map((z,j)=>`<fieldset data-j="${j}"><legend>${z[0]}</legend>${z[1].map((a,v)=>`<label class="check"><input type="radio" name="fq-${p.id}-${j}" value="${v}"${S.quiz[k+j]===v?' checked':''}><span>${a}</span></label>`).join('')}<p class="why" aria-live="polite"></p></fieldset>`).join('')}</div>
<p class="fend"><b id="fs-${p.id}"></b> Подробнее в курсе: ${p.les.map(x=>`<a href="#lesson-${x}">${LESSONS.find(l=>l.id===x).t}</a>`).join(', ')}</p></div></div>
<div class="wide" id="fnav"><div class="nav2 tb1"></div><div class="nav2 tb2"><a class="btn" href="#${set}">К содержанию</a><a class="btn main" href="#${set}-${nxt?nxt.id:'end'}">Дальше: ${nxt?nxt.t:fEnd(set)}</a></div></div></section>`;
 tabs($('ftabs'),$('fnav'),c?['Теория','Код','Проверка']:['Теория','Проверка'],()=>box.querySelectorAll('[data-t]'));
 if(c){wire('fc-'+p.id,k+'-ex',c.code,'','Запустить',null,pre);$(`fc-${p.id}-run`).addEventListener('click',()=>$('fr-'+p.id).hidden=true);
  if(c.task)wire('fk-'+p.id,k+'-task',c.task.start,c.task.check,'Проверить',x=>{if(x==='ok'){S.task[k]=1;save();fullBar()}},pre)}
 const qb=box.querySelector('.fq'),mark=()=>qb.querySelectorAll('fieldset').forEach((f,j)=>{const v=S.quiz[k+j],z=p.quiz[j];f.querySelectorAll('label').forEach((x,m)=>x.className='check'+(m===v?(m===z[2]?' right':' wrong'):''));f.querySelector('.why').textContent=v==null?'':v===z[2]?'Верно. '+z[3]:'Неверно. Подумайте ещё и выберите другой вариант.'});mark();
 qb.onchange=e=>{const j=+e.target.closest('fieldset').dataset.j,v=+e.target.value;S.quiz[k+j]=v;save();mark();fullBar();sound(v===p.quiz[j][2]?'ok':'no')};
 fullBar();prepare();
}
function progress(){
 const N=LESSONS.length,d=LESSONS.filter(l=>S.done[l.id]).length,first=LESSONS.find(l=>!S.done[l.id]);
 $('nd').textContent=`${d} из ${N}`;$('nt').textContent=`${LESSONS.filter(l=>S.task[l.id]).length} из ${N}`;
 $('nq').textContent=`${LESSONS.reduce((s,l)=>s+l.quiz.filter((_,i)=>right(l,i)).length,0)} из ${LESSONS.reduce((s,l)=>s+l.quiz.length,0)}`;
 const cur=LESSONS.find(l=>l.id===S.last&&!S.done[l.id])||first||LESSONS[0],began=d||S.last;
 $('go').href=$('cont').href='#lesson-'+cur.id;$('go').textContent=!first?'Курс пройден, повторить':began?`Продолжить: урок ${LESSONS.indexOf(cur)+1}`:'Начать первый урок';$('cont').textContent=began?'Продолжить':'Начать';
 $('allfnl').innerHTML=MODULES.map((m,k)=>{const a=LESSONS.filter(l=>l.fn&&l.m===k);return a.length?`<details class="vmod"><summary><h3>${m.name}</h3><small>${a.length}</small></summary><ol>${a.map(l=>`<li><a href="#lesson-${l.id}">${l.t.replace(/^Функции[^:]*: /,'').replace(/^[а-яё]/,x=>x.toUpperCase())}</a>${S.done[l.id]?' — пройден':''}</li>`).join('')}</ol></details>`:''}).join('');
 const was=[...document.querySelectorAll('.lvl')].map(d=>d.open);
 $('mods').innerHTML=LEVELS.map((v,z)=>{const L=LESSONS.filter(l=>MODULES[l.m].level===z+1);return `<details class="lvl" id="level-${z+1}"${was[z]?' open':''}><summary class="lev"><span class="num">${v[0]}</span><small>${L.length} уроков, пройдено ${L.filter(l=>S.done[l.id]).length}</small><p>${v[1]}</p></summary>${MODULES.map((m,k)=>m.level!==z+1?'':`<div class="mod"><h3>${m.name}<small>${(a=>`пройдено ${a.filter(l=>S.done[l.id]).length} из ${a.length}`)(LESSONS.filter(l=>l.m===k))} · <a href="#${MODSET[k]}">полный урок</a></small></h3><ol>${LESSONS.map((l,i)=>l.m!==k?'':`<li><a href="#lesson-${l.id}"><b>${i+1}</b><span><b>${l.t}</b>${l.goal}</span><em>${S.done[l.id]?'Пройден':S.task[l.id]?'Задание решено':''}</em></a></li>`).join('')}</ol></div>`).join('')}</details>`}).join('');
}
let rN=15;
const more=(id,left,f)=>{const b=$(id);b.hidden=left<=0;b.textContent=`Показать ещё (осталось ${left})`;b.onclick=f};
// Поиск по справочнику: сначала точное имя функции, потом совпадения в коде, потом в пояснениях; если пусто — в названиях уроков
const hits=(q,L)=>{const W=q.toLowerCase().split(/\s+/).filter(Boolean),V=W.map(w=>/^[а-яё]{5,}$/.test(w)?w.slice(0,Math.max(4,w.length-3)):w),o=[];
 const ex=W.map(w=>new RegExp('(^|[^a-zа-яё0-9_])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-zа-яё0-9_])'));
 for(const ttl of[0,1])if(!o.length)for(const l of L)for(const[g,a]of refAll(l.id))for(const r of a){if(r[0]==='!')continue;
  const c=(Array.isArray(r[2])?r[0]+' '+r[2].map(x=>x[0]).join(' '):r[0]).toLowerCase(),t=c+' '+(r[1]+(Array.isArray(r[2])?' '+r[2].map(x=>x[2]).join(' '):'')+' '+g+(ttl?' '+l.t:'')).toLowerCase();
  if(V.every(w=>t.includes(w)))o.push([W.length&&ex.every(e=>e.test(c))?0:V.every(w=>c.includes(w))?1:2,l,r])}
 return o.sort((a,b)=>a[0]-b[0])};
const find=()=>{const q=$('rs').value.trim(),N=rN,H=hits(q,LESSONS),n=H.length;let o='',p=null;
 for(const[,l,r]of H.slice(0,N)){if(l!==p)o+=`<h3><a href="#lesson-${l.id}">${l.t}</a></h3>`;p=l;o+=item(r)}
 $('rl').innerHTML=(q?`<p>Найдено: ${n}${n>N?`, показаны первые ${N}`:''}</p>`:`<p>Всего записей: ${n}. Показаны первые ${N}, остальные найдёт поиск.</p>`)+(o||'<p>Ничего не нашлось. Попробуйте одно короткое слово.</p>');more('rmore',n-N,()=>{rN+=30;find()})};
$('rs').oninput=()=>{rN=15;find()};find();
function route(){
 const h=location.hash.slice(1),fu=h==='all'?h:Object.hasOwn(SETS,h.split('-')[0])?h.split('-')[0]:'';
 if(busy)busy('');
 const n=LESSONS.findIndex(l=>'lesson-'+l.id===h),bk=bookIs(h),rf=h==='ref',cl=h==='challenges',vd=h==='video',ci=CHALLENGES.findIndex(c=>'challenge-'+c.id===h),gi=GAMES.findIndex(g=>'game-'+g.id===h),mi=MISSIONS.findIndex(m=>'mission-'+m.id===h),home=!fu&&n<0&&!bk&&!rf&&!cl&&!vd&&ci<0&&gi<0&&mi<0;
 $('home').hidden=!home;$('fullp').hidden=!fu&&!bk;$('fullp').innerHTML='';$('lesson').hidden=$('practice').hidden=n<0;$('refall').hidden=!rf;$('chall').hidden=!cl;$('ch-one').hidden=ci<0&&gi<0&&mi<0;if(endGame){endGame();endGame=null}
 // Редактор и строка состояния Python должны быть на странице в одном экземпляре
 $('ch-one').innerHTML='';if(n<0)$('practice').innerHTML='';
 const demo=n<0?[]:LESSONS[n].demo||[];for(const s of $('demos').children)s.hidden=!demo.includes(s.id);
 if(n>=0)lesson(n);if(bk)bookPage(h,$('fullp'));if(fu==='all')allFull();else if(fu)full(fu,h.slice(fu.length+1));if(cl)board();if(ci>=0)challenge(ci);if(gi>=0)game(gi);if(mi>=0)mission(mi);progress();
 dispatchEvent(new Event('course:view'));
 if(h==='program')$('program').scrollIntoView();else scrollTo({top:0,behavior:'instant'});
}
// На узком экране вкладки спрятаны под кнопкой «Меню»
const mbt=$('menub'),menu=o=>{mbt.parentNode.classList.toggle('open',o);mbt.setAttribute('aria-expanded',o);mbt.textContent=o?'Закрыть':'Меню'};
mbt.onclick=()=>menu(mbt.getAttribute('aria-expanded')!=='true');
mbt.parentNode.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mbt.getAttribute('aria-expanded')==='true'){menu(false);mbt.focus()}});
addEventListener('hashchange',()=>{menu(false);route()});route();
}
