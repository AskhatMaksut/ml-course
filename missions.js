// Миссии: реальная задача по шагам. Игрок выбирает строку кода, она по-настоящему выполняется в Python, результат виден на экране
// opts: [что делает строка, код, верно?, пояснение]. fix — строки, которые добавляются сами. post печатает результат после @@
const MISSIONS=(()=>{
const box=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},disk=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const PW=192,PH=120;
// Фотография стола: книга красная, рядом кружка и цветок, на втором снимке ещё и красное яблоко
function desk(two){
 const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d',{willReadFrequently:true});
 box(g,'#d9cbb2',0,0,PW,PH);box(g,'#f2ead8',18,8,46,34);box(g,'#a9c6d8',21,11,40,28);box(g,'#f2ead8',40,11,2,28);box(g,'#9a6a3f',0,78,PW,42);box(g,'#80552f',0,78,PW,3);
 const pot=(x)=>{box(g,'#3f8f4a',x+7,34,3,22);disk(g,'#3f8f4a',x+3,38,8);disk(g,'#4fa35a',x+14,34,8);disk(g,'#3f8f4a',x+9,25,8);box(g,'#c9c4ba',x,55,18,25)};
 const cup=(x)=>{g.strokeStyle='#2f62c4';g.lineWidth=4;g.beginPath();g.arc(x+24,72,7,0,7);g.stroke();box(g,'#2f62c4',x,60,24,28)};
 const book=(x,y,w,h)=>{box(g,'#f5f0e2',x+3,y+h,w-3,4);box(g,'#c22a26',x,y,w,h)};
 if(two){pot(162);cup(12);book(112,48,34,44);disk(g,'#c22a26',74,84,15);box(g,'#5b3a1e',73,64,2,7)}else{pot(14);cup(150);book(74,44,52,46)}
 return c}
const b64=c=>{const d=c.getContext('2d').getImageData(0,0,PW,PH).data;let s='';for(let i=0;i<d.length;i+=4)s+=String.fromCharCode(d[i],d[i+1],d[i+2]);return btoa(s)};
const photo=two=>`import numpy as np, base64, json
from scipy.ndimage import label
img = np.frombuffer(base64.b64decode("${b64(desk(two))}"), dtype=np.uint8).reshape(${PH}, ${PW}, 3).astype(int)
r, g, b = img[:, :, 0], img[:, :, 1], img[:, :, 2]
`;
const MASK='mask = (r > 150) & (g < 90) & (b < 90)';
function look(el,d,two){
 const src=desk(two),K=4,c=document.createElement('canvas');c.className='photo';c.width=PW*K;c.height=PH*K;c.setAttribute('role','img');c.setAttribute('aria-label',d?(d.boxes?`На фото рамок: ${d.boxes.length}`:'Найденные пиксели подсвечены'):'Фото стола: книга, кружка, цветок');
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 if(d&&d.mask){const x=src.getContext('2d'),p=x.getImageData(0,0,PW,PH);for(let i=0;i<d.mask.length;i++)if(d.mask[i]==='0')for(let j=0;j<3;j++)p.data[i*4+j]*=.18;x.putImageData(p,0,0)}
 g.drawImage(src,0,0,PW*K,PH*K);
 if(d&&d.boxes)for(const[x1,x2,y1,y2]of d.boxes){g.strokeStyle='#08090b';g.lineWidth=9;g.strokeRect(x1*K-4,y1*K-4,(x2-x1+1)*K+8,(y2-y1+1)*K+8);g.strokeStyle='#ffd34d';g.lineWidth=5;g.strokeRect(x1*K-4,y1*K-4,(x2-x1+1)*K+8,(y2-y1+1)*K+8)}
 el.replaceChildren(c)}
const BITS="print('@@' + json.dumps({'mask': ''.join('1' if v else '0' for v in mask.ravel())}))";
// Карточки: [заголовок, подпись, метка, вид: ok | bad | hot | '']
const cards=(el,a)=>{el.innerHTML=`<div class="tiles">${a.map(([t,s,m,k])=>`<div class="tile ${k||''}"><b>${t}</b>${s?`<span>${s}</span>`:''}${m?`<em>${m}</em>`:''}</div>`).join('')}</div>`};

const HOMES=[['Квартира А','54 м², до метро 5 мин',12.9],['Квартира Б','40 м², до метро 20 мин',8.1],['Квартира В','75 м², до метро 10 мин',16.2]];
const homes=(el,d)=>cards(el,HOMES.map(([n,s,v],i)=>{if(!d)return[n,s,'Цена?'];const e=Math.abs(d[i]-v);return[n,`${s}<br>На самом деле: ${String(v).replace('.',',')} млн`,`Программа: ${d[i].toFixed(1).replace('.',',')} млн`,e<1?'ok':'bad']}));
const FLAT=`import pandas as pd, json
from sklearn.linear_model import LinearRegression
df = pd.DataFrame({"площадь": [30, 35, 42, 48, 55, 60, 68, 72, 80, 90],
                   "метро":   [5, 18, 10, 3, 15, 22, 8, 12, 4, 20],
                   "квартира":[112, 7, 45, 230, 18, 91, 154, 33, 208, 66]})
df["цена"] = 0.2 * df["площадь"] - 0.15 * df["метро"] + 2.9
new = pd.DataFrame({"площадь": [54, 40, 75], "метро": [5, 20, 10], "квартира": [201, 15, 88]})
`;
const PAY=[['Кофе',250,'Казань'],['Продукты',1800,'Казань'],['Такси',400,'Казань'],['Ювелирный магазин',94000,'Казань'],['Аптека',620,'Казань'],['Кино',900,'Казань'],['Перевод незнакомцу',700,'Лагос'],['Обед',450,'Казань']],THEFT=[3,6];
const pays=(mode)=>(el,d)=>cards(el,PAY.map(([n,s,c],i)=>{const h=d&&d.flag&&d.flag[i],t=THEFT.includes(i);return[n,`${s.toLocaleString('ru-RU')} ₽, ${c}`,d&&d.flag?(h?'Заблокировано':'Пропущено'):'',d&&d.flag?(h?(t?'ok':'bad'):t&&mode===2?'bad':''):'']}).concat(d&&d.usual?[['Обычная трата',`${Math.round(d.usual).toLocaleString('ru-RU')} ₽`,'','hot']]:[]));
const PAYPY=`import numpy as np, json
sums = np.array([${PAY.map(p=>p[1])}])
city = np.array([${PAY.map(p=>`"${p[2]}"`)}])
`;
const MAILS=[['Вы выиграли приз, заберите деньги по ссылке',1],['Мама: купи хлеб и молоко',0],['Срочно переведите деньги и получите приз',1],['Встреча завтра в десять',0],['Бабушка: выиграли в лото приз и деньги, приезжай',0]];
const mails=(el,d)=>cards(el,MAILS.map(([t,y],i)=>d?[t,`Похоже на спам: ${Math.round(d.p[i]*100)} %`,d.spam[i]?'В спам':'Во входящие',!!d.spam[i]===!!y?'ok':'bad']:[t,'','']));
const MAILPY=`import json
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
texts = ["выиграли приз деньги", "деньги по ссылке срочно", "получите приз по ссылке", "срочно переведите деньги", "заберите приз деньги",
         "купи хлеб", "мама приедет завтра", "встреча завтра в десять", "купи молоко мама", "бабушка приезжай завтра"]
is_spam = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0]
inbox = [${MAILS.map(m=>JSON.stringify(m[0]))}]
`;
const FILMS=['Космос','Робот','Любовь','Свадьба','Галактика','Комедия'];
const FILMPY=`import pandas as pd, json
films = ${JSON.stringify(FILMS)}
# 5 — в восторге, 1 — не понравился, 0 — не смотрел
marks = pd.DataFrame({"Аня": [5, 4, 1, 1, 5, 2], "Боря": [1, 1, 5, 5, 0, 4], "Вера": [2, 1, 4, 5, 1, 5]}, index=films)
you = pd.Series([5, 5, 1, 0, 0, 0], index=films)
`;
const people=(el,d)=>cards(el,[['Вы','Космос 5, Робот 5, Любовь 1','','hot'],...[['Аня','Космос 5, Робот 4, Любовь 1'],['Боря','Космос 1, Робот 1, Любовь 5'],['Вера','Космос 2, Робот 1, Любовь 4']].map(([n,s])=>[n,s,d&&d.who===n?'Выбор программы':'',d&&d.who===n?(n==='Аня'?'ok':'bad'):''])]);
const films=(good,seen)=>(el,d)=>cards(el,FILMS.map((f,i)=>[f,seen&&i<3?'Вы уже смотрели':seen?'Вы не смотрели':'',d&&d.film===f?'Советуем':'',d&&d.film===f?(f===good?'ok':'bad'):'']));
const digits=(el,d)=>{if(!d){el.innerHTML='<p>Перед вами будет ряд рукописных цифр, которых программа ещё не видела.</p>';return}
 el.innerHTML='<div class="tiles dig"></div>';d.img.forEach((im,k)=>{const t=document.createElement('div'),c=document.createElement('canvas');t.className='tile '+(d.ans[k]===d.true[k]?'ok':'bad');c.width=c.height=8;const g=c.getContext('2d');im.forEach((v,i)=>{const q=Math.round(v/16*255);g.fillStyle=`rgb(${q},${q},${q})`;g.fillRect(i%8,i>>3,1,1)});t.append(c);t.insertAdjacentHTML('beforeend',`<em>Ответ: ${d.ans[k]}</em>`);el.firstChild.append(t)})};
const DIGPY=`import numpy as np, json
from sklearn.datasets import load_digits
from sklearn.neighbors import KNeighborsClassifier
X, y = load_digits(return_X_y=True)
X_train, y_train, X_test, y_test = X[:1400], y[:1400], X[1400:], y[1400:]
model = KNeighborsClassifier(n_neighbors=3)
`;
const DIGOUT="k = list(range(20, 30))\nprint('@@' + json.dumps({'img': X_test[k].tolist(), 'ans': model.predict(X_test[k]).tolist(), 'true': y_test[k].tolist()}))";

return[
{id:'book',t:'Найди книгу',les:'cnn',d:'Научите камеру находить книгу на столе.',goal:'Робот-библиотекарь видит стол, но не знает, где книга. Помогите ему написать код.',steps:[
 {q:'Книга красная. Какие точки фото взять?',pre:()=>photo(0),view:(e,d)=>look(e,d,0),post:BITS,opts:[
  ['Где много красного, но мало зелёного и синего',MASK,1,'Осталась только книга. Чистый красный цвет — это когда двух других почти нет.'],
  ['Где просто много красного','mask = r > 150',0,'Светлая стена тоже содержит много красного: белый и бежевый состоят из всех цветов сразу.'],
  ['Где много синего','mask = (b > 150) & (r < 90)',0,'Так нашлась синяя кружка, а не книга.']]},
 {q:'Красные точки найдены. Как обвести книгу рамкой?',pre:()=>photo(0),fix:'ys, xs = np.where(mask)',view:(e,d)=>look(e,d,0),post:"print('@@' + json.dumps({'boxes': [[int(x1), int(x2), int(y1), int(y2)]]}))",opts:[
  ['От середины до самого края','x1, x2, y1, y2 = xs.mean(), xs.max(), ys.mean(), ys.max()',0,'Рамка накрыла только четверть книги: середина — это не край.'],
  ['От самой левой и верхней точки до самой правой и нижней','x1, x2, y1, y2 = xs.min(), xs.max(), ys.min(), ys.max()',1,'Книга в рамке. Именно так компьютерное зрение показывает найденное.'],
  ['От угла фото до самой правой и нижней точки','x1, x2, y1, y2 = 0, xs.max(), 0, ys.max()',0,'В рамку попало полкомнаты.']]},
 {q:'Новое фото: рядом лежит красное яблоко. Как оставить только книгу?',pre:()=>photo(1),fix:`parts, n = label(mask)     # отдельные красные пятна
boxes = []
for i in range(1, n + 1):
    ys, xs = np.where(parts == i)
    w, h = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
    fill = len(xs) / (w * h)   # какую часть рамки занимает пятно`,view:(e,d)=>look(e,d,1),post:"print('@@' + json.dumps({'boxes': boxes}))",tail:'\n        boxes.append([int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())])',opts:[
  ['Взять любое красное пятно','    if n > 0:',0,'Нашлись оба предмета: одного цвета мало.'],
  ['Взять пятно, которое почти не заполняет рамку','    if fill < 0.9:',0,'Это яблоко: у круга углы рамки остаются пустыми.'],
  ['Взять пятно, которое заполняет всю рамку','    if fill > 0.9:',1,'Книга прямоугольная и заполняет рамку целиком, а яблоко круглое. Вы научили робота различать форму.']]}]},
{id:'digit',t:'Прочитай цифру',les:'neural',d:'Обучите программу и нарисуйте ей свою цифру.',goal:'Почта сортирует письма по индексу. Научите программу читать рукописные цифры.',steps:[
 {q:'На чём учить программу?',pre:()=>DIGPY,view:digits,post:DIGOUT,opts:[
  ['Всего на 10 картинках','model.fit(X_train[:10], y_train[:10])',0,'Примеров слишком мало, поэтому много красных ошибок.'],
  ['На 1400 картинках с правильными ответами','model.fit(X_train, y_train)',1,'Чем больше разных примеров, тем лучше программа узнаёт новые.'],
  ['На картинках с перепутанными ответами','model.fit(X_train, y_train[::-1])',0,'Программа честно выучила неправильные ответы. Ошибки в разметке портят любую модель.']]},
 {q:'Начальник спрашивает: «Насколько ей можно верить?» Как проверить честно?',pre:()=>DIGPY,view:(e,d)=>cards(e,d?[['Верных ответов',`${(d.s*100).toFixed(1).replace('.',',')} %`,d.fair?'Честная проверка':'Нечестная проверка',d.fair?'ok':'bad']]:[['Верных ответов','? %','']]),post:"print('@@' + json.dumps({'s': float(score), 'fair': int(checked != 'train')}))",opts:[
  ['На тех же картинках, по которым училась','score = model.score(X_train, y_train)\nchecked = "train"',0,'Это как экзамен по вопросам, ответы на которые уже выданы. Оценка завышена.'],
  ['На новых картинках, которых она не видела','score = model.score(X_test, y_test)\nchecked = "test"',1,'Это честная оценка: так программа будет работать на настоящих письмах.'],
  ['На одной картинке','score = model.score(X_test[:1], y_test[:1])\nchecked = "train"  # одной картинки мало',0,'По одной картинке выйдет или 0, или 100 %. Это ничего не говорит о модели.']]},
 {q:'Ваша очередь! Нарисуйте цифру от 0 до 9 во всё поле.',draw:1,pre:()=>DIGPY}]},
{id:'fraud',t:'Поймай мошенника',les:'anomaly',d:'Найдите кражу среди обычных покупок.',goal:'С карты клиента кто-то крадёт деньги. Напишите код, который заблокирует чужие платежи и не тронет обычные.',steps:[
 {q:'Сначала узнаем, сколько клиент тратит обычно. Что посчитать?',pre:()=>PAYPY,view:pays(1),post:"print('@@' + json.dumps({'usual': float(usual)}))",opts:[
  ['Самую большую трату','usual = sums.max()',0,'94 000 ₽ — это как раз подозрительная покупка, а не обычная.'],
  ['Среднее всех трат','usual = sums.mean()',0,'Одна огромная покупка подняла среднее выше 12 000 ₽, хотя обычно клиент тратит меньше 1000 ₽.'],
  ['Середину: половина трат меньше, половина больше','usual = np.median(sums)',1,'Около 660 ₽. Это медиана: одна странная покупка её не сбивает.']]},
 {q:'Какой платёж считать подозрительным?',pre:()=>PAYPY,view:pays(1),post:"print('@@' + json.dumps({'flag': flag.astype(int).tolist()}))",opts:[
  ['Любой больше обычного','flag = sums > usual',0,'Заблокированы продукты и кино. Клиент будет недоволен.'],
  ['Больше обычного в 10 раз','flag = sums > usual * 10',1,'Поймали покупку в ювелирном, а обычные траты прошли.'],
  ['Меньше обычного','flag = sums < usual',0,'Заблокирован кофе, а вор спокойно купил украшения.']]},
 {q:'Вор схитрил: перевёл всего 700 ₽, но из другой страны. Клиент живёт в Казани. Как поймать оба платежа?',pre:()=>PAYPY,view:pays(2),post:"print('@@' + json.dumps({'flag': flag.astype(int).tolist()}))",opts:[
  ['Огромная сумма И другой город','flag = (sums > usual * 10) & (city != "Казань")',0,'Знак & требует обоих условий сразу, а такого платежа нет. Оба вора ушли.'],
  ['Огромная сумма ИЛИ другой город','flag = (sums > usual * 10) | (city != "Казань")',1,'Оба платежа пойманы. Знак | означает «или»: хватает одного признака.'],
  ['Только другой город','flag = city != "Казань"',0,'Перевод пойман, но покупка в ювелирном снова прошла.']]}]},
{id:'mail',t:'Почта без спама',les:'text',d:'Научите ящик отличать спам от письма бабушки.',goal:'В ящик сыплется спам. Обучите фильтр, но не потеряйте важные письма.',steps:[
 {q:'Программа не понимает слов, ей нужны числа. Как превратить письмо в числа?',pre:()=>MAILPY,view:mails,post:`model = MultinomialNB().fit(prepare(texts), is_spam)
p = model.predict_proba(prepare(inbox))[:, 1]
print('@@' + json.dumps({'p': p.tolist(), 'spam': (p > 0.5).astype(int).tolist()}))`,opts:[
  ['Посчитать длину письма','def prepare(a): return [[len(t)] for t in a]',0,'Спам и обычные письма бывают одной длины. Это бесполезный признак.'],
  ['Посчитать, какие слова в нём есть','words = CountVectorizer().fit(texts)\ndef prepare(a): return words.transform(a)',1,'Слова «приз» и «деньги» выдают спам. Но письмо бабушки тоже попало в спам, сейчас исправим.'],
  ['Посчитать, сколько в нём букв «а»','def prepare(a): return [[t.count("а")] for t in a]',0,'Буква «а» есть в любых письмах.']]},
 {q:'Письмо бабушки попало в спам. Как научить фильтр?',pre:()=>MAILPY,view:mails,post:`words = CountVectorizer().fit(texts)
model = MultinomialNB().fit(words.transform(texts), is_spam)
p = model.predict_proba(words.transform(inbox))[:, 1]
print('@@' + json.dumps({'p': p.tolist(), 'spam': (p > 0.5).astype(int).tolist()}))`,opts:[
  ['Показать похожие письма с пометкой «не спам»','texts += ["бабушка выиграли в лото приз", "бабушка лото деньги приезжай", "приезжай в лото завтра"]\nis_spam += [0, 0, 0]',1,'Фильтр увидел новые примеры и больше не обижает бабушку. Обучение на ошибках — обычная работа с моделью.'],
  ['Показать похожие письма с пометкой «спам»','texts += ["бабушка выиграли в лото приз", "бабушка лото деньги приезжай", "приезжай в лото завтра"]\nis_spam += [1, 1, 1]',0,'Теперь фильтр уверен, что бабушка — мошенница.'],
  ['Удалить половину примеров','texts, is_spam = texts[:6], is_spam[:6]',0,'Обычных писем почти не осталось, и фильтр почти всё считает спамом.']]}]},
{id:'home',t:'Сколько стоит квартира',les:'regression',d:'Предскажите цену так, чтобы не обмануть покупателя.',goal:'Агентству нужна программа, которая называет честную цену квартиры. Ошибка должна быть меньше 1 млн.',steps:[
 {q:'В таблицу попала опечатка: цена 950 млн вместо 9,5. Что с ней сделать?',pre:()=>FLAT+'df.loc[len(df)] = [38, 8, 77, 950]\n',view:homes,post:"model = LinearRegression().fit(df[['площадь', 'метро']], df['цена'])\nprint('@@' + json.dumps(model.predict(new[['площадь', 'метро']]).tolist()))",opts:[
  ['Ничего, программа разберётся','df = df',0,'Одна опечатка сломала все предсказания. Плохие данные — плохая модель.'],
  ['Убрать строки с невозможной ценой','df = df[df["цена"] < 100]',1,'Цены стали честными. Чистка данных — половина работы.'],
  ['Оставить только эту строку','df = df[df["цена"] > 100]',0,'Программа выучила единственный пример и всем называет одну цену.']]},
 {q:'Что сильнее всего влияет на цену?',pre:()=>FLAT,view:homes,post:"model = LinearRegression().fit(df[columns], df['цена'])\nprint('@@' + json.dumps(model.predict(new[columns]).tolist()))",opts:[
  ['Номер квартиры','columns = ["квартира"]',0,'Номер на двери ничего не говорит о цене.'],
  ['Только площадь','columns = ["площадь"]',0,'Уже близко, но квартира Б стоит далеко от метро, и её цену завысили.'],
  ['Площадь и дорога до метро','columns = ["площадь", "метро"]',1,'Все три цены верны. Хорошие признаки важнее сложной модели.']]}]},
{id:'film',t:'Что посмотреть вечером',les:'recsys',d:'Соберите советчика, как в онлайн-кинотеатре.',goal:'Вы посмотрели три фильма. Напишите код, который посоветует четвёртый.',steps:[
 {q:'Чьё мнение учесть?',pre:()=>FILMPY,fix:'similar = marks.mul(you, axis=0).sum()   # чем больше, тем ближе вкусы',view:people,post:"print('@@' + json.dumps({'who': friend}, ensure_ascii=False))",opts:[
  ['Того, у кого вкус похож на ваш','friend = similar.idxmax()',1,'Это Аня: ей тоже нравятся «Космос» и «Робот».'],
  ['Того, у кого вкус отличается','friend = similar.idxmin()',0,'Боря любит то, что вам не понравилось.'],
  ['Последнего в списке','friend = marks.columns[-1]',0,'Вера просто оказалась последней, вкус у неё другой.']]},
 {q:'Какой фильм Ани посоветовать?',pre:()=>FILMPY,view:films('Галактика',1),post:"print('@@' + json.dumps({'film': film}, ensure_ascii=False))",opts:[
  ['Её самый любимый','film = marks[friend].idxmax()',0,'«Космос» вы уже видели. Такой совет бесполезен.'],
  ['Самый любимый из тех, что вы не видели','film = marks[friend][you == 0].idxmax()',1,'«Галактика»! Так и работают рекомендации: похожие люди плюс то, чего вы ещё не видели.'],
  ['Самый нелюбимый из тех, что вы не видели','film = marks[friend][you == 0].idxmin()',0,'Ане эта «Свадьба» не понравилась, и вам вряд ли понравится.']]}]}];
})();
