// Мини-игры: у каждой три уровня. play(box, level, api) рисует игру и возвращает функцию уборки
// api.end(победа, текст) завершает раунд, api.hud(html) обновляет строку состояния, api.sound(имя) подаёт сигнал
const GAMES=(()=>{
const INK='#eef1f4',RED='#ff3b2e',BLUE='#7fcdf5',LINE='#2c3138',MUTE='#a7aeb6';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pct=v=>Math.round(v*100)+' %';
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.28318*r());
const seed=()=>Math.floor(Math.random()*1e9);
const shuffle=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Поле для рисования, которое само подстраивается под ширину экрана
function stage(box,label,draw){
 const cv=document.createElement('canvas');cv.className='field';cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',label);box.append(cv);
 const g=cv.getContext('2d'),o={cv,g,w:0,h:0,draw(){const d=Math.min(2,devicePixelRatio||1);o.w=cv.clientWidth;o.h=cv.clientHeight;if(!o.w)return;cv.width=o.w*d;cv.height=o.h*d;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,o.w,o.h);draw(g,o.w,o.h)},
  at:e=>{const b=cv.getBoundingClientRect();return[clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]}};
 const ro=new ResizeObserver(()=>o.draw());ro.observe(cv);o.stop=()=>ro.disconnect();return o;
}
const dot=(g,x,y,r,c,ring)=>{g.beginPath();g.arc(x,y,r,0,7);if(ring){g.lineWidth=2.5;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}};
const add=(box,html)=>{const d=document.createElement('div');d.className='gctl';d.innerHTML=html;box.append(d);return d};

/* 1. Спуск вслепую */
const bump=(x,c,s)=>Math.exp(-(((x-c)/s)**2));
const LAND=[
 {f:x=>2.5*(x-.68)**2+.05,x0:.06,steps:8,jumps:0,goal:.07,k:[.008,.1,.45]},
 {f:x=>1-.5*bump(x,.24,.13)-.92*bump(x,.76,.13),x0:.08,steps:14,jumps:2,goal:.1,k:[.004,.015,.09]},
 {f:x=>.75-.72*bump(x,.8,.12)+.35*(x-.8)**2,x0:.12,steps:14,jumps:0,goal:.05,k:[.008,.12,.9]}];
function descent(box,lv,api){
 const L=LAND[lv-1],df=x=>(L.f(x+1e-5)-L.f(x-1e-5))/2e-5;let x=L.x0,steps=L.steps,jumps=L.jumps,path=[x],over=false,jump=false;
 const s=stage(box,'Гора ошибки, шарик и голубая зона внизу',(g,w,h)=>{
  const X=v=>16+v*(w-32),Y=v=>h-18-clamp(v,0,1.25)/1.25*(h-40),zone=[...Array(201).keys()].map(i=>i/200).filter(v=>L.f(v)<=L.goal);
  g.beginPath();g.moveTo(0,h);for(let i=0;i<=200;i++)g.lineTo(X(i/200),Y(L.f(i/200)));g.lineTo(w,h);g.closePath();g.fillStyle='#1c2127';g.fill();
  g.fillStyle='#7fcdf540';g.fillRect(X(zone[0]),0,X(zone.at(-1))-X(zone[0]),h);
  g.lineWidth=3;for(let i=0;i<200;i++){const v=i/200;g.strokeStyle=L.f(v)<=L.goal?BLUE:'#8b939c';g.beginPath();g.moveTo(X(v),Y(L.f(v)));g.lineTo(X(v+.005),Y(L.f(v+.005)));g.stroke()}
  path.forEach((p,i)=>i<path.length-1&&dot(g,X(p),Y(L.f(p))-6,4,'#8a3a34'));dot(g,X(x),Y(L.f(x))-12,12,RED);dot(g,X(x)-4,Y(L.f(x))-16,3,'#ffd0ca');
 });
 const c=add(box,`<div class="row"><button data-k="0">Маленький шаг</button><button class="main" data-k="1">Средний шаг</button><button data-k="2">Большой шаг</button>${L.jumps?'<button id="g-jump"></button>':''}</div>`),q=i=>c.querySelector('#'+i);
 const show=()=>{api.hud(`Шагов осталось: <b>${steps}</b>`);if(q('g-jump'))q('g-jump').textContent=jump?'Теперь нажмите на гору':`Перенести шарик (${jumps})`;s.draw()};
 const check=()=>{if(L.f(x)<=L.goal){over=true;show();api.end(true,`Шарик в голубой зоне. Так учится нейросеть: шаг за шагом катится туда, где ошибок меньше.`)}else if(!steps){over=true;show();api.end(false,lv===2?'Шаги закончились. Если шарик застрял в маленькой ямке, перенесите его в другое место.':'Шаги закончились. На крутом склоне берите маленький шаг, на пологом — большой.')}else show()};
 const go=k=>{if(over)return;const was=L.f(x);x=clamp(x-L.k[k]*df(x));path.push(x);steps--;api.sound('done');api.say(L.f(x)>was+.01?'Перелетели! Шаг был слишком большим.':was-L.f(x)<.012?'Почти не сдвинулись. Нужен шаг побольше или другое место.':'Хорошо, катимся вниз.');check()};
 c.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>go(+b.dataset.k));
 if(q('g-jump'))q('g-jump').onclick=()=>{if(jumps&&!over){jump=!jump;show()}};
 const leap=v=>{if(!jump||over)return;jump=false;jumps--;x=v;path.push(x);q('g-jump').disabled=!jumps;check()};
 s.cv.onclick=e=>leap(s.at(e)[0]);
 // С клавиатуры новое место выбирают цифрами: 0 — левый край, 9 — правый
 s.cv.onkeydown=e=>{if(/^\d$/.test(e.key))leap(+e.key/9)};
 box.dev={state:()=>({x,steps,over,d:df(x)}),L,go};show();return s.stop;
}

/* 2. Проведи границу */
const EDGE=[{f:x=>.1+.8*x,k:2,s:.05,n:40,gap:.04},{f:x=>.5+.27*Math.sin(6.283*x),k:6,s:.05,n:70,gap:.05},{f:x=>.47+.3*Math.sin(4.2*x),k:10,s:.13,n:50,gap:.045}];
function edge(box,lv,api){
 const L=EDGE[lv-1],r=rng(seed()),mk=n=>Array.from({length:n},()=>{const x=r(),y=.04+.92*r();return[x,y,y>L.f(x)+L.s*gauss(r)?1:0]});
 const train=mk(L.n),test=mk(400),H=Array.from({length:L.k},()=>.5);let tries=3,over=false,seen=false,sel=0,drag=-1;
 const line=x=>{const t=x*(L.k-1),i=Math.min(L.k-2,Math.floor(t));return H[i]+(H[i+1]-H[i])*(t-i)},acc=(a,f)=>a.filter(p=>(p[1]>f(p[0])?1:0)===p[2]).length/a.length,goal=Math.floor((acc(test,L.f)-L.gap)*100)/100;
 const s=stage(box,'Поле с красными и синими точками и линией границы',(g,w,h)=>{
  const X=v=>16+v*(w-32),Y=v=>h-v*h;
  g.beginPath();g.moveTo(0,h);g.lineTo(0,Y(H[0]));H.forEach((v,i)=>g.lineTo(X(i/(L.k-1)),Y(v)));g.lineTo(w,Y(H[L.k-1]));g.lineTo(w,h);g.fillStyle='#7fcdf516';g.fill();g.beginPath();g.moveTo(0,0);g.lineTo(0,Y(H[0]));H.forEach((v,i)=>g.lineTo(X(i/(L.k-1)),Y(v)));g.lineTo(w,Y(H[L.k-1]));g.lineTo(w,0);g.fillStyle='#ff3b2e16';g.fill();
  if(seen)for(const p of test)dot(g,X(p[0]),Y(p[1]),2,p[2]?'#ff3b2e99':'#7fcdf599');
  for(const p of train)dot(g,X(p[0]),Y(p[1]),6,p[2]?RED:BLUE,!p[2]);
  g.strokeStyle=INK;g.lineWidth=3;g.beginPath();H.forEach((v,i)=>g[i?'lineTo':'moveTo'](X(i/(L.k-1)),Y(v)));g.stroke();
  H.forEach((v,i)=>{dot(g,X(i/(L.k-1)),Y(v),11,'#08090b');dot(g,X(i/(L.k-1)),Y(v),11,i===sel?'#ffd34d':INK,1)})});
 const c=add(box,'<div class="row"><button class="main" id="g-go">Готово, проверить</button></div>');
 const show=()=>{api.hud(`Сейчас на своей стороне: <b>${pct(acc(train,line))}</b> точек · Попыток: <b>${tries}</b>`);s.draw()};
 s.cv.style.touchAction='none';
 s.cv.onpointerdown=e=>{if(over)return;const[x]=s.at(e);sel=drag=Math.round(clamp((x*s.w-16)/(s.w-32))*(L.k-1));s.cv.setPointerCapture(e.pointerId);s.cv.onpointermove(e)};
 s.cv.onpointermove=e=>{if(drag<0||over)return;H[drag]=1-s.at(e)[1];show()};s.cv.onpointerup=s.cv.onpointercancel=()=>drag=-1;
 s.cv.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,.02],ArrowDown:[0,-.02]}[e.key];if(!d||over)return;e.preventDefault();sel=clamp(sel+d[0],0,L.k-1);H[sel]=clamp(H[sel]+d[1]);show()};
 c.querySelector('#g-go').onclick=()=>{if(over)return;const a=acc(test,line),b=acc(train,line);tries--;
  if(a>=goal){over=seen=true;show();api.end(true,`На новых точках ${pct(a)}, на старых ${pct(b)}. ${lv===3?'Плавная линия победила: вы не стали гнаться за каждой точкой.':'Граница работает и там, где вы точек не видели.'}`)}
  else if(!tries){over=seen=true;show();api.end(false,`На новых точках только ${pct(a)}. Мелкими точками показано, где они были.`)}
  else{show();api.say(`На новых точках ${pct(a)}, на старых ${pct(b)}.${b-a>.06?' Разница большая: похоже на переобучение, сгладьте линию.':' Подвиньте границу и попробуйте ещё.'}`);api.sound('no')}};
 box.dev={H,L,redraw:show};show();return s.stop;
}

/* 3. Охота на спам: [текст, спам?] */
const MAIL=[[
 ['Вы выиграли миллион! Заберите приз по ссылке',1],['Мам, купи хлеб по дороге',0],['СРОЧНО!!! Ваш счёт заблокирован, назовите код из СМС',1],['Напоминаем: завтра приём у врача в 10:30',0],['Заработок от 300 тысяч в день без опыта',1],['Отправил отчёт за ноябрь, посмотри вторую таблицу',0],['Чудо-таблетка: минус 20 кг за ночь',1],['Собрание перенесли на 15:00',0],['Наследство дальнего дядюшки ждёт вас, нужна только комиссия',1],['С днём рождения! Обнимаем, бабушка и дедушка',0],['Поздравляем, вы миллионный посетитель!',1],['Ваш заказ собран, пункт выдачи работает до 21:00',0]],
 [['Служба безопасности банка: переведите деньги на безопасный счёт',1],['Банк: выписка за декабрь доступна в приложении',0],['Скидка 20 % на корм, который вы покупали. Ваш зоомагазин',0],['Посылка не доставлена, оплатите 30 рублей по ссылке post-pay.top',1],['Курьер будет через час, код для двери не нужен',0],['Привет, это я с нового номера. Займи до завтра, скину карту',1],['Срочно! Кто забыл сменку в раздевалке 5Б?',0],['Подтвердите вход: перейдите на vkontakte-login.site',1],['Код для входа 4821. Никому его не сообщайте',0],['Вам одобрен кредит, внесите страховой взнос для получения',1],['Бесплатный вебинар, на который вы записались, начнётся в 19:00',0],['Ваш аккаунт удалят через 24 часа, введите пароль здесь',1]],
 [['Приглашаем на собеседование в среду, адрес во вложении',0],['Приглашаем на работу. Для пропуска оплатите 500 рублей',1],['Результаты анализов готовы, войдите в личный кабинет клиники',0],['Ваши анализы плохие! Лекарство только сегодня со скидкой',1],['Это ты на видео?? смотри video-foto.ru.xyz',1],['Скинул видео с выпускного в общий чат',0],['Сработала сигнализация в вашей квартире. Охрана выехала',0],['Полиция: на вас дело. Чтобы закрыть его, купите подарочные карты',1],['Возврат налога: проверьте статус на сайте налоговой, вход обычный',0],['Возврат налога 14 200 р. Введите номер карты и код с обратной стороны',1],['Директор: я на встрече, срочно оплати счёт, детали потом, никому не говори',1],['Рейс отменён, деньги вернутся на карту оплаты автоматически',0]]];
function spam(box,lv,api){
 const M=shuffle(MAIL[lv-1]),T=[9,7,6][lv-1]*1000,COST=lv===3?2:1;let i=0,lives=3,t0=0,raf=0,over=true,n={tp:0,fp:0,fn:0},calm=false;
 const c=add(box,`<div class="mail"><i id="g-time"></i><p id="g-mail" aria-live="polite"></p></div><div class="row" id="g-pre"><button class="main" id="g-start">Начать</button></div><div class="row" id="g-play" hidden><button class="main" id="g-spam">Спам (←)</button><button id="g-ok">Нужное (→)</button><label class="check"><input type="checkbox" id="g-calm"><span>Без таймера</span></label></div>`),q=x=>c.querySelector('#'+x);
 const hud=()=>api.hud(`Письмо <b>${Math.min(i+1,M.length)}</b> из ${M.length} · Жизни <b>${lives}</b>${COST>1?' · Потерять нужное письмо стоит 2 жизни':''}`);
 const next=()=>{if(i>=M.length||lives<=0)return stop();q('g-mail').textContent=M[i][0];t0=performance.now();hud()};
 const stop=()=>{over=true;cancelAnimationFrame(raf);lives=Math.max(0,lives);hud();const P=n.tp+n.fp?n.tp/(n.tp+n.fp):0,R=n.tp+n.fn?n.tp/(n.tp+n.fn):0,m=`Точность: из помеченного вами спама настоящего ${pct(P)}. Полнота: поймано ${pct(R)} спама.`;q('g-mail').textContent=lives?'Ящик чист.':'Ящик захвачен спамом.';api.end(lives>0,m)};
 const answer=a=>{if(over)return;const[txt,y]=M[i];i++;
  if(a===y){if(y)n.tp++;api.sound('done');api.say(y?'Верно, это спам.':'Верно, письмо нужное.')}
  else{if(y){n.fn++;lives--}else{n.fp++;lives-=COST}api.sound('no');api.say(a<0?`Не успели: это ${y?'спам':'нужное письмо'}.`:y?`Пропустили спам: «${txt}»`:`Выбросили нужное: «${txt}»`)}
  c.firstChild.classList.toggle('hit',a!==y);hud();next()};
 const loop=()=>{if(over)return;const k=calm?1:1-(performance.now()-t0)/T;q('g-time').style.transform=`scaleX(${clamp(k)})`;if(k<=0)answer(-1);raf=requestAnimationFrame(loop)};
 const key=e=>{if(/^(ArrowLeft|ArrowRight)$/.test(e.key)&&!e.target.matches('input,select,textarea')){e.preventDefault();answer(e.key==='ArrowLeft'?1:0)}};
 const pause=()=>{if(!document.hidden)t0=performance.now()};
 q('g-spam').onclick=()=>answer(1);q('g-ok').onclick=()=>answer(0);q('g-calm').onchange=e=>{calm=e.target.checked;t0=performance.now()};addEventListener('keydown',key);document.addEventListener('visibilitychange',pause);
 box.dev={truth:()=>over?null:M[i][1]};hud();q('g-mail').textContent='Письма уже в пути. Готовы?';
 q('g-start').onclick=()=>{q('g-pre').hidden=true;q('g-play').hidden=false;over=false;next();loop()};
 return()=>{over=true;cancelAnimationFrame(raf);removeEventListener('keydown',key);document.removeEventListener('visibilitychange',pause)};
}

/* 4. Захват центров */
const CL=[{k:3,s:.045,lim:1.3},{k:4,s:.06,lim:1.25},{k:5,s:.07,lim:1.2}],COL=['#ff3b2e','#7fcdf5','#ffd34d','#8fe08a','#d9a2ff'],MARK=['1','2','3','4','5'],AX=1.7;
function centers(box,lv,api){
 const L=CL[lv-1],r=rng(seed()),C0=[];const far=(a,b)=>((a[0]-b[0])*AX)**2+(a[1]-b[1])**2;
 for(let t=0;C0.length<L.k&&t<9000;t++){const c=[.1+.8*r(),.14+.72*r()];if(C0.every(d=>far(c,d)>(t<6000?.09:.05)))C0.push(c)}
 const P=C0.flatMap((c,i)=>Array.from({length:lv===3?[50,18,35,24,40][i]:30},()=>[clamp(c[0]+gauss(r)*L.s/AX,.01,.99),clamp(c[1]+gauss(r)*L.s,.02,.98)]));
 const near=(p,C)=>C.reduce((b,c,i)=>far(p,c)<far(p,C[b])?i:b,0),cost=C=>P.reduce((s,p)=>s+far(p,C[near(p,C)]),0);
 // Соперник: k-средних, лучший из 30 запусков
 let best=Infinity,B=null;for(let t=0;t<30;t++){let C=t?shuffle(P,r).slice(0,L.k):C0.map(c=>[...c]);for(let i=0;i<15;i++){const a=P.map(p=>near(p,C));C=C.map((c,j)=>{const m=P.filter((_,z)=>a[z]===j);return m.length?[m.reduce((s,p)=>s+p[0],0)/m.length,m.reduce((s,p)=>s+p[1],0)/m.length]:c})}const v=cost(C);if(v<best){best=v;B=C}}
 let C=[],over=false,tries=3,cur=[.5,.5],keys=false;
 const s=stage(box,'Поле с точками, на котором ставят центры групп',(g,w,h)=>{const X=v=>v*w,Y=v=>v*h;
  for(const p of P)dot(g,X(p[0]),Y(p[1]),4.5,C.length===L.k||over?COL[near(p,C)]:'#b9c0c8');
  if(over)for(const c of B)dot(g,X(c[0]),Y(c[1]),19,INK,1);
  C.forEach((c,i)=>{dot(g,X(c[0]),Y(c[1]),13,'#08090b');dot(g,X(c[0]),Y(c[1]),13,COL[i],1);g.fillStyle=INK;g.font='600 14px "Golos Text",sans-serif';g.textAlign='center';g.fillText(MARK[i],X(c[0]),Y(c[1])+5)});
  if(keys&&!over){g.strokeStyle='#ffd34d';g.lineWidth=2;g.beginPath();g.moveTo(X(cur[0])-12,Y(cur[1]));g.lineTo(X(cur[0])+12,Y(cur[1]));g.moveTo(X(cur[0]),Y(cur[1])-12);g.lineTo(X(cur[0]),Y(cur[1])+12);g.stroke()}});
 const c=add(box,'<div class="row"><button class="main" id="g-go">Готово, проверить</button><button id="g-undo">Убрать последний</button></div>'),go=c.querySelector('#g-go'),un=c.querySelector('#g-undo');
 const show=()=>{api.hud(`Поставлено: <b>${C.length}</b> из ${L.k} · Попыток: <b>${tries}</b>`);go.disabled=C.length<L.k||over;un.disabled=!C.length||over;s.draw()};
 const put=p=>{if(over||C.length>=L.k)return;C.push(p);api.sound('done');show()};
 s.cv.onclick=e=>put(s.at(e));un.onclick=()=>{C.pop();show()};
 s.cv.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();keys=true;cur=[clamp(cur[0]+d[0]*.02),clamp(cur[1]+d[1]*.03)];s.draw()}else if(e.key==='Enter'){e.preventDefault();put([...cur])}};
 go.onclick=()=>{if(over||C.length<L.k)return;const k=cost(C)/best;tries--;const m=k<1.005?'Точно как компьютер!':k<=L.lim?'Почти так же точно, как компьютер.':'Компьютер поставил точнее.';
  if(k<=L.lim){over=true;show();api.end(true,m+' Большие кольца — его ответ.')}else if(!tries){over=true;show();api.end(false,m+' Большие кольца — его ответ.')}else{show();api.say(m+' Уберите неудачный центр и поставьте точнее.');api.sound('no')}};
 box.dev={B,put,clear:()=>{C=[];show()}};show();return s.stop;
}

/* 5. Ты — языковая модель: первое слово в списке — продолжение из текста */
const TEXTS=[[
 ['Без труда не вытащишь и рыбку из',['пруда','магазина','кармана','книги']],['Семь раз отмерь, один раз',['отрежь','поешь','позвони','нарисуй']],['Земля вращается вокруг',['Солнца','Луны','Марса','Москвы']],['Утром я почистил зубы и умылся холодной',['водой','кашей','дверью','песней']],['На завтрак я выпил чашку',['чая','кофе','какао','бульона']],['Зимой на улице идёт белый',['снег','трамвай','дождь','кот']]],
 [['Если модель отлично помнит обучающие данные, но ошибается на новых, это',['переобучение','регрессия','разметка','кластеризация']],['Градиентный спуск двигается в сторону, где ошибка',['уменьшается','растёт','равна единице','неизвестна']],['Чтобы честно оценить модель, часть данных откладывают в',['тест','архив','кэш','словарь']],['Алгоритм k-средних делит объекты на',['группы','буквы','слои','ответы']],['Долю найденных больных среди всех больных называют',['полнотой','точностью','смещением','шагом']],['В таблице данных строки — это объекты, а столбцы —',['признаки','ошибки','веса','эпохи']]],
 [['Она открыла зонт, потому что начался',['дождь','снег','концерт','урок']],['Он сел в машину и поехал на',['работу','дачу','вокзал','море']],['Маша потеряла ключи, поэтому не смогла открыть',['дверь','сейф','окно','банку']],['Кошка забралась на дерево и не могла',['слезть','уснуть','мяукать','есть']],['Вечером мы всей семьёй смотрели',['фильм','футбол','новости','салют']],['Врач осмотрел горло и выписал',['рецепт','справку','таблетки','штраф']],['Чемпион поднял над головой золотой',['кубок','пояс','мяч','мешок']]]];
function words(box,lv,api){
 const Q=TEXTS[lv-1],GOAL=[60,60,45][lv-1];let i=0,sum=0,pick=-1,opt=[],over=false,wait=false;
 const c=add(box,`<p class="phrase"></p><div class="opts" role="group" aria-label="Следующее слово"></div><div id="g-ask" hidden><p>Насколько вы уверены?</p><div class="row">${[[.4,'Не очень'],[.65,'Скорее да'],[.93,'Точно']].map(([p,t])=>`<button data-p="${p}">${t}: +${Math.round(10*Math.log2(p*4))} или −${-Math.round(10*Math.log2((1-p)/3*4))}</button>`).join('')}</div></div><div class="row"><button class="main" id="g-next" hidden>Дальше</button></div>`),q=x=>c.querySelector(x);
 // Очки по логарифмической ошибке, как у настоящей языковой модели
 const win=p=>Math.round(10*Math.log2(p*4)),lose=p=>Math.round(10*Math.log2((1-p)/3*4));
 const hud=()=>api.hud(`Фраза <b>${Math.min(i+1,Q.length)}</b> из ${Q.length} · Очки: <b>${sum}</b>, для победы нужно ${GOAL}`);
 const next=()=>{wait=false;q('#g-next').hidden=true;if(i>=Q.length){over=true;hud();return api.end(sum>=GOAL,`Очков: ${sum}. Языковая модель делает то же самое: угадывает следующее слово и платит за самоуверенность.`)}
  pick=-1;opt=shuffle(Q[i][1]);q('#g-ask').hidden=true;q('.phrase').textContent=Q[i][0]+' …';q('.opts').innerHTML=opt.map((o,j)=>`<button aria-pressed="false" data-j="${j}">${o}</button>`).join('');hud()};
 q('.opts').onclick=e=>{const b=e.target.closest('button');if(!b||wait||over)return;pick=+b.dataset.j;[...q('.opts').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===pick));q('#g-ask').hidden=false};
 q('#g-ask').onclick=e=>{const b=e.target.closest('button');if(!b||wait||over||pick<0)return;const p=+b.dataset.p,ok=opt[pick]===Q[i][1][0],d=ok?win(p):lose(p);sum+=d;
  [...q('.opts').children].forEach((x,j)=>x.className=opt[j]===Q[i][1][0]?'yes':j===pick?'bad':'');api.sound(ok?'done':'no');api.say(ok?`Верно, +${d}.`:`Правильное слово: «${Q[i][1][0]}», ${d}.`);i++;wait=true;q('#g-ask').hidden=true;q('#g-next').hidden=false;q('#g-next').textContent=i<Q.length?'Дальше':'Узнать итог';hud()};
 q('#g-next').onclick=next;
 box.dev={truth:()=>opt.indexOf((Q[i]||Q[0])[1][0])};next();return()=>{};
}
return[
{id:'spam',t:'Охота на спам',les:'metrics',d:'Разберите почту: спам или нужное письмо.',rule:['Прочитайте письмо.','Нажмите «Спам» или «Нужное», пока не кончилось время.','Три ошибки — и игра окончена.'],play:spam},
{id:'descent',t:'Закати шарик',les:'gradient',d:'Докатите шарик до голубой зоны.',rule:['Выбирайте размер шага: шарик сам катится вниз.','На крутом склоне большой шаг перелетает мимо, на пологом маленький почти не двигает.','Попадите в голубую зону, пока есть шаги.'],play:descent},
{id:'edge',t:'Раздели точки',les:'trees',d:'Проведите линию между красными и синими.',rule:['Тяните белые кружки вверх и вниз.','Красные точки должны быть над линией, синие — под ней.','Нажмите «Готово»: появятся новые точки, и линия должна разделить и их.'],play:edge},
{id:'centers',t:'Найди середину',les:'clusters',d:'Поставьте метку в центр каждой группы.',rule:['Найдите на поле отдельные кучки точек.','Нажмите в середину каждой кучки.','Нажмите «Готово» и сравните себя с компьютером.'],play:centers},
{id:'words',t:'Угадай слово',les:'attention',d:'Продолжите фразу, как это делает чат-бот.',rule:['Выберите слово, которое продолжает фразу.','Скажите, насколько уверены.','Уверенный верный ответ даёт много очков, уверенная ошибка много отнимает.'],play:words}];
})();
