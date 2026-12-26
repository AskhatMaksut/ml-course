// Содержание курса. Урок: id, m (номер модуля), t (название), goal, body (HTML), demo (id секций),
// ex (пример), task {q, start, check, sol}, quiz [[вопрос, ответы, номер верного, пояснение]]
const MODULES = [];   // заполняет program.js
const LESSONS = [
{id:'intro',m:0,t:'Что такое машинное обучение',goal:'Поймёте, чем обучение отличается от обычной программы, и найдёте первое правило по данным.',
body:`<p>В обычной программе правила пишет человек: «если температура выше 25, предложи мороженое». В машинном обучении человек даёт <b>примеры с ответами</b>, а программа сама подбирает правило, которое ошибается на них реже всего.</p>
<h3>Из чего состоит обучение</h3>
<ul><li><b>Данные</b> — примеры из прошлого.</li><li><b>Модель</b> — правило с настраиваемыми числами. Эти числа называют параметрами.</li><li><b>Функция ошибки</b> — способ измерить, насколько модель неправа.</li><li><b>Обучение</b> — поиск параметров, при которых ошибка наименьшая.</li></ul>
<h3>Три вида задач</h3>
<ul><li><b>С учителем:</b> для каждого примера известен ответ. Если ответ — число, это регрессия (цена квартиры). Если категория — классификация (спам или нет).</li><li><b>Без учителя:</b> ответов нет, ищем структуру. Например, группы похожих покупателей.</li><li><b>С подкреплением:</b> программа действует и получает награду. Так учат играть и управлять роботами.</li></ul>
<h3>Когда оно не нужно</h3><p>Если правило известно и точно, например расчёт налога, обычный код проще и надёжнее. Обучение полезно, когда примеров много, а правило трудно сформулировать словами.</p>`,
ex:{q:'Модель с одним параметром — порогом температуры. Программа перебирает пороги и оставляет тот, где меньше ошибок.',code:`temps  = [12, 15, 18, 21, 24, 27, 30]
bought = [0, 0, 0, 1, 1, 1, 1]   # 1 — купили мороженое

def errors(threshold):
    wrong = 0
    for t, b in zip(temps, bought):
        guess = 1 if t >= threshold else 0
        if guess != b:
            wrong += 1
    return wrong

best = min(range(10, 32), key=errors)
print("Лучший порог:", best)
print("Ошибок:", errors(best))`},
task:{q:'Студенты готовились разное число часов. Найдите порог от 1 до 8, при котором ошибок меньше всего, и запишите его в <code>best</code>.',
start:`hours  = [1, 2, 3, 4, 5, 6, 7, 8]
passed = [0, 0, 0, 0, 1, 0, 1, 1]

def errors(threshold):
    return sum((h >= threshold) != bool(p)
               for h, p in zip(hours, passed))

best = 1   # замените перебором порогов
print(best, errors(best))`,
check:`assert errors(best) == 1, "Есть порог, при котором ошибка всего одна"`,
sol:`hours  = [1, 2, 3, 4, 5, 6, 7, 8]
passed = [0, 0, 0, 0, 1, 0, 1, 1]

def errors(threshold):
    return sum((h >= threshold) != bool(p)
               for h, p in zip(hours, passed))

best = min(range(1, 9), key=errors)
print(best, errors(best))`},
quiz:[['Что программа находит во время обучения?',['Новые данные','Параметры модели','Правильные ответы'],1,'Данные и ответы даны заранее, подбираются параметры.'],['Предсказать, уйдёт клиент или останется. Что это?',['Регрессия','Классификация','Кластеризация'],1,'Ответ — одна из двух категорий.'],['Где машинное обучение лишнее?',['Распознать лицо на фото','Перевести метры в футы','Найти спам'],1,'Для перевода единиц есть точная формула.']]},

{id:'data',m:0,t:'Данные и признаки',goal:'Научитесь представлять данные таблицей чисел и заполнять пропуски.',
body:`<p>Почти любая модель ждёт на вход таблицу чисел. Строка — это <b>объект</b> (квартира, клиент, письмо). Столбец — <b>признак</b> (площадь, возраст, длина). То, что нужно предсказать, называют <b>целевой переменной</b>.</p>
<p>Таблицу признаков принято обозначать <code>X</code>, столбец ответов — <code>y</code>. Если <code>X.shape</code> равно <code>(500, 8)</code>, у вас 500 объектов и 8 признаков.</p>
<h3>Как превратить данные в числа</h3>
<ul><li><b>Категории без порядка</b> (город) превращают в отдельные столбцы из нулей и единиц. Это one-hot кодирование. Просто пронумеровать города нельзя: линейная модель решит, что город 3 «больше» города 1.</li><li><b>Категории с порядком</b> (размер S, M, L) можно заменить на 1, 2, 3.</li><li><b>Дату</b> раскладывают на месяц, день недели, час.</li></ul>
<h3>Что проверить до обучения</h3>
<ul><li><b>Пропуски.</b> Их заполняют средним или медианой либо удаляют строки, если их мало.</li><li><b>Выбросы.</b> Квартира в 4000 м² — скорее всего опечатка.</li><li><b>Масштаб.</b> Доход в сотнях тысяч заглушит возраст в десятках. Стандартизация вычитает среднее и делит на стандартное отклонение.</li></ul>`,
ex:{q:'Четыре квартиры и три признака: площадь, число комнат, этаж.',code:`import numpy as np

X = np.array([[30, 1, 5],
              [45, 2, 3],
              [60, 2, 9],
              [75, 3, 2]])

print("Объектов и признаков:", X.shape)
print("Площади:", X[:, 0])
print("Вторая квартира:", X[1])

# Стандартизация: среднее 0, разброс 1
Z = (X - X.mean(axis=0)) / X.std(axis=0)
print(Z.round(2))`},
task:{q:'В таблице есть пропуски <code>nan</code>. Замените каждый на среднее своего столбца и сохраните результат в <code>X_filled</code>. Подсказка: <code>np.nanmean</code> считает среднее без пропусков.',
start:`import numpy as np

X = np.array([[25.0, 50.0],
              [np.nan, 70.0],
              [35.0, np.nan]])

X_filled = X.copy()   # заполните пропуски
print(X_filled)`,
check:`assert not np.isnan(X_filled).any(), "Остались пропуски"
assert np.allclose(X_filled, [[25, 50], [30, 70], [35, 60]]), "Среднее нужно брать по столбцу: axis=0"`,
sol:`import numpy as np

X = np.array([[25.0, 50.0],
              [np.nan, 70.0],
              [35.0, np.nan]])

col_mean = np.nanmean(X, axis=0)
X_filled = np.where(np.isnan(X), col_mean, X)
print(X_filled)`},
quiz:[['X.shape равно (200, 12). Сколько признаков?',['200','12','2400'],1,'Сначала идут строки-объекты, затем столбцы-признаки.'],['Как закодировать город для линейной модели?',['Номером по алфавиту','Отдельными столбцами из 0 и 1','Длиной названия'],1,'У городов нет порядка, поэтому подходит one-hot.'],['Что делает стандартизация?',['Приводит признаки к сопоставимому масштабу','Удаляет выбросы','Заполняет пропуски'],0,'После неё среднее каждого признака 0, а стандартное отклонение 1.']]},

{id:'split',m:0,t:'Обучающая и тестовая выборки',goal:'Узнаете, как честно оценить модель на данных, которых она не видела.',
body:`<p>Ученик, который выучил ответы к задачнику, решит его на отлично, но это ничего не говорит о его знаниях. С моделями так же: проверять их нужно на <b>новых</b> примерах.</p>
<p>Поэтому данные делят. На <b>обучающей</b> части подбирают параметры, на <b>тестовой</b> один раз измеряют качество. На тест обычно оставляют 20–30 %.</p>
<h3>Как делить правильно</h3>
<ul><li><b>Перемешайте.</b> Если файл отсортирован по классам, без перемешивания в тест попадёт только один класс.</li><li><b>Сохраните доли классов.</b> За это отвечает параметр <code>stratify=y</code>.</li><li><b>Для временных рядов не перемешивайте.</b> Учитесь на прошлом, проверяйте на будущем.</li><li><b>Зафиксируйте <code>random_state</code></b>, чтобы разбиение повторялось.</li></ul>
<h3>Утечка данных</h3><p>Утечка — это когда сведения, недоступные в момент предсказания, попали в обучение. Самый частый случай: среднее для стандартизации посчитали по всем данным, включая тест. Оценка получится завышенной, а в реальной работе модель окажется хуже.</p>`,
ex:{q:'Метод одного ближайшего соседа запоминает все примеры, поэтому на обучении он безупречен. Сравните с тестом.',code:`from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, stratify=y, random_state=1)

model = KNeighborsClassifier(n_neighbors=1)
model.fit(X_train, y_train)

print("На обучении:", model.score(X_train, y_train))
print("На тесте:   ", round(model.score(X_test, y_test), 3))`},
task:{q:'Разделите данные о вине: 25 % на тест, с сохранением долей классов, <code>random_state=0</code>.',
start:`import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split

X, y = load_wine(return_X_y=True)

# допишите параметры
X_train, X_test, y_train, y_test = train_test_split(X, y)

print(len(X_train), len(X_test), np.bincount(y_test))`,
check:`assert len(X_test) == 45, "В тесте должно быть 45 объектов: test_size=0.25"
_a = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)
assert np.array_equal(np.bincount(y_test), np.bincount(_a[3])), "Сохраните доли классов: stratify=y"
assert np.array_equal(X_test, _a[1]), "Зафиксируйте random_state=0"`,
sol:`import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split

X, y = load_wine(return_X_y=True)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=0)

print(len(X_train), len(X_test), np.bincount(y_test))`},
quiz:[['Зачем нужна тестовая выборка?',['Чтобы ускорить обучение','Чтобы оценить модель на новых данных','Чтобы заполнить пропуски'],1,'Качество на обучающих данных может быть обманчиво высоким.'],['Как делить продажи по дням?',['Случайно','Обучение на прошлом, тест на будущем','По алфавиту товаров'],1,'Иначе модель подглядит в будущее.'],['По каким данным считать среднее для стандартизации?',['По всем','Только по тестовым','Только по обучающим'],2,'Иначе сведения о тесте утекут в обучение.']]},

{id:'regression',m:1,t:'Линейная регрессия',goal:'Предскажете число по признакам и измерите среднюю ошибку.',
body:`<p>Линейная регрессия предполагает, что ответ складывается из признаков с весами:</p><p class="formula">ŷ = w₁x₁ + w₂x₂ + … + b</p>
<p>Вес <code>w</code> показывает, на сколько изменится предсказание, если признак вырастет на единицу, а остальные не изменятся. Свободный член <code>b</code> сдвигает всю линию.</p>
<h3>Как измерить ошибку</h3>
<ul><li><b>MSE</b> — среднее квадратов ошибок. Крупные промахи наказываются сильнее.</li><li><b>RMSE</b> — корень из MSE, в тех же единицах, что и ответ.</li><li><b>MAE</b> — среднее модулей ошибок, менее чувствительно к выбросам.</li><li><b>R²</b> — доля объяснённого разброса. 1 — идеально, 0 — не лучше, чем всегда отвечать средним.</li></ul>
<h3>Осторожно</h3><ul><li>Вес не доказывает причину. Он описывает связь в данных.</li><li>За пределами известных значений прогноз ненадёжен: модель, обученная на квартирах 30–100 м², мало что знает о доме в 500 м².</li></ul>`,
ex:{q:'Цена квартиры в млн ₽ по площади. Данные вымышлены.',code:`import numpy as np
from sklearn.linear_model import LinearRegression

area  = np.array([[30], [42], [55], [63], [78], [90]])
price = np.array([6.1, 8.4, 10.9, 12.2, 15.3, 17.0])

model = LinearRegression().fit(area, price)

print("Цена за м²:", model.coef_[0].round(3))
print("Сдвиг:", model.intercept_.round(3))
print("Квартира 50 м²:", model.predict([[50]])[0].round(2))
print("R²:", round(model.score(area, price), 4))`},
task:{q:'Напишите функцию <code>mse</code>: среднее квадратов разностей между правильными ответами и предсказаниями.',
start:`import numpy as np

def mse(y_true, y_pred):
    return 0   # ваш код

print(mse(np.array([3, 5, 7]), np.array([2, 5, 9])))`,
check:`assert abs(mse(np.array([3, 5, 7]), np.array([2, 5, 9])) - 5/3) < 1e-9, "Ожидалось 1.667: квадраты ошибок 1, 0 и 4"
assert mse(np.array([1., 2.]), np.array([1., 2.])) == 0, "Без промахов ошибка равна нулю"`,
sol:`import numpy as np

def mse(y_true, y_pred):
    return np.mean((y_true - y_pred) ** 2)

print(mse(np.array([3, 5, 7]), np.array([2, 5, 9])))`},
quiz:[['Вес при площади равен 0,18 млн. Что это значит?',['Любая квартира стоит 0,18 млн','Лишний м² добавляет к прогнозу 0,18 млн','Модель ошибается на 0,18 млн'],1,'При прочих равных признаках.'],['Какая метрика сильнее наказывает большие промахи?',['MAE','MSE','Обе одинаково'],1,'Ошибка возводится в квадрат.'],['R² равен 0. Что это значит?',['Модель идеальна','Модель не лучше ответа «среднее»','В коде ошибка'],1,'На тесте R² может быть и отрицательным.']]},

{id:'gradient',m:1,t:'Градиентный спуск',goal:'Своими руками напишете алгоритм, которым обучают модели, включая нейросети.',demo:['regression'],
body:`<p>Представьте, что вы спускаетесь с горы в тумане: дна не видно, но под ногами чувствуется уклон. Вы делаете шаг вниз и проверяете уклон снова. Так работает градиентный спуск.</p>
<p><b>Градиент</b> показывает, куда ошибка растёт быстрее всего. Значит, двигаться нужно в обратную сторону:</p><p class="formula">w ← w − lr · ∂ошибка/∂w</p>
<p>Для линии <code>ŷ = wx + b</code> и ошибки MSE производные такие:</p><p class="formula">∂/∂w = 2 · среднее((ŷ − y) · x)<br>∂/∂b = 2 · среднее(ŷ − y)</p>
<h3>Скорость обучения</h3><p>Число <code>lr</code> задаёт длину шага. Слишком маленькое — обучение ползёт. Слишком большое — шаги перелетают через минимум, и ошибка растёт. Если признаки разного масштаба, спуск идёт зигзагом, поэтому их сначала стандартизируют.</p>
<h3>Пакеты и эпохи</h3><p>На больших данных градиент считают по небольшой порции примеров — пакету (batch). Один проход по всем данным называют эпохой.</p>`,
ex:{q:'Данные построены по формуле y = 3x + 2. Спуск должен найти эти числа сам. Попробуйте заменить lr на 1.2.',code:`import numpy as np

x = np.array([-1.0, -0.5, 0.0, 0.5, 1.0])
y = 3 * x + 2

w, b, lr = 0.0, 0.0, 0.1
for step in range(101):
    error = w * x + b - y
    if step % 20 == 0:
        print(step, "MSE =", round((error**2).mean(), 5),
              " w =", round(w, 3), " b =", round(b, 3))
    w -= lr * 2 * (error * x).mean()
    b -= lr * 2 * error.mean()`},
task:{q:'Напишите один шаг спуска. Функция получает текущие <code>w</code> и <code>b</code> и возвращает новые. Оба градиента считайте по старым значениям.',
start:`import numpy as np

def step(w, b, x, y, lr):
    # 1. ошибка  2. градиенты  3. новые w и b
    return w, b

x = np.array([0.0, 1.0, 2.0])
y = np.array([1.0, 3.0, 5.0])
print(step(0.0, 0.0, x, y, 0.1))`,
check:`_w, _b = step(0.0, 0.0, np.array([0., 1., 2.]), np.array([1., 3., 5.]), 0.1)
assert abs(_b - 0.6) < 1e-9, "Новое b должно быть 0.6"
assert abs(_w - 0.8666667) < 1e-5, "Новое w должно быть около 0.867"
_w = _b = 0.0
for _ in range(2000): _w, _b = step(_w, _b, np.array([0., 1., 2.]), np.array([1., 3., 5.]), 0.1)
assert abs(_w - 2) < 1e-3 and abs(_b - 1) < 1e-3, "После многих шагов должно получиться w=2, b=1"`,
sol:`import numpy as np

def step(w, b, x, y, lr):
    error = w * x + b - y
    dw = 2 * (error * x).mean()
    db = 2 * error.mean()
    return w - lr * dw, b - lr * db

x = np.array([0.0, 1.0, 2.0])
y = np.array([1.0, 3.0, 5.0])
print(step(0.0, 0.0, x, y, 0.1))`},
quiz:[['Почему в формуле стоит минус?',['Чтобы веса были отрицательными','Градиент указывает на рост ошибки, а нам нужно вниз','Так принято'],1,'Идём против градиента.'],['Ошибка с каждым шагом растёт. Что сделать первым?',['Уменьшить lr','Увеличить lr','Добавить эпох'],0,'Скорее всего, шаги слишком длинные.'],['Что такое эпоха?',['Один шаг спуска','Один проход по всем обучающим данным','Один пакет'],1,'За эпоху модель видит каждый пример один раз.']]},

{id:'logistic',m:1,t:'Классификация и вероятность',goal:'Обучите логистическую регрессию и превратите число в вероятность класса.',
body:`<p>Нужно ответить «да» или «нет», а линейная формула выдаёт любое число: 7 или −40. <b>Сигмоида</b> сжимает его в промежуток от 0 до 1, и результат можно читать как вероятность:</p><p class="formula">p = 1 / (1 + e<sup>−z</sup>), где z = wx + b</p>
<ul><li>z = 0 даёт p = 0,5: модель не уверена.</li><li>Большое положительное z даёт p около 1.</li><li>Большое отрицательное — около 0.</li></ul>
<p>Это <b>логистическая регрессия</b>. Несмотря на название, она решает задачу классификации.</p>
<h3>Чему она учится</h3><p>Минимизируется <b>логарифмическая потеря</b> (log loss). Она мягка к неуверенным ошибкам и сурова к уверенным: сказать «99 % спам» про нужное письмо намного хуже, чем «55 %».</p>
<h3>Порог</h3><p>Вероятность превращают в ответ порогом. Обычно берут 0,5, но это решение человека, а не модели. В следующем уроке вы увидите, как его выбирать.</p>
<p>Если классов больше двух, вместо сигмоиды берут <b>softmax</b>: он выдаёт вероятности всех классов, и в сумме они дают 1.</p>`,
ex:{q:'Вероятность сдать экзамен в зависимости от часов подготовки.',code:`import numpy as np
from sklearn.linear_model import LogisticRegression

hours  = np.array([[1], [2], [3], [4], [5], [6], [7], [8]])
passed = np.array([0, 0, 0, 1, 0, 1, 1, 1])

model = LogisticRegression().fit(hours, passed)

for h in [2, 4, 5, 7]:
    p = model.predict_proba([[h]])[0, 1]
    print(h, "ч: вероятность", round(p, 2),
          "->", "сдаст" if p >= 0.5 else "не сдаст")`},
task:{q:'Напишите <code>sigmoid(z)</code> и <code>classify(z, threshold)</code>, которая возвращает 1, если вероятность не меньше порога, иначе 0.',
start:`import math

def sigmoid(z):
    return z   # ваш код

def classify(z, threshold=0.5):
    return 0   # ваш код

print(sigmoid(0), classify(2), classify(2, 0.9))`,
check:`assert abs(sigmoid(0) - 0.5) < 1e-9, "sigmoid(0) должна быть 0.5"
assert abs(sigmoid(2) - 0.880797) < 1e-5, "sigmoid(2) должна быть около 0.881"
assert classify(2) == 1 and classify(-1) == 0, "Проверьте порог 0.5"
assert classify(2, 0.9) == 0, "При пороге 0.9 вероятности 0.88 не хватает"
assert classify(0) == 1, "Вероятность, равная порогу, — это класс 1"`,
sol:`import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

def classify(z, threshold=0.5):
    return 1 if sigmoid(z) >= threshold else 0

print(sigmoid(0), classify(2), classify(2, 0.9))`},
quiz:[['Что решает логистическая регрессия?',['Регрессию','Классификацию','Кластеризацию'],1,'Название историческое, на выходе вероятность класса.'],['Чему равна сигмоида в нуле?',['0','0,5','1'],1,'1 / (1 + 1) = 0,5.'],['Какую ошибку log loss наказывает сильнее?',['Уверенную','Неуверенную','Одинаково'],0,'Чем увереннее неверный ответ, тем больше штраф.']]},

{id:'metrics',m:2,t:'Метрики классификации',goal:'Научитесь выбирать метрику под цену ошибки и настраивать порог.',demo:['metrics'],
body:`<p>Болезнь есть у 1 % людей. Модель, которая всегда отвечает «здоров», права в 99 % случаев и при этом бесполезна. Поэтому ошибки считают по видам:</p>
<ul><li><b>TP</b> — верно найденные (больной признан больным).</li><li><b>FP</b> — ложные тревоги.</li><li><b>FN</b> — пропуски.</li><li><b>TN</b> — верно отклонённые.</li></ul>
<p class="formula">точность (precision) = TP / (TP + FP)<br>полнота (recall) = TP / (TP + FN)<br>F1 = 2 · точность · полнота / (точность + полнота)</p>
<h3>Что выбрать</h3>
<ul><li><b>Дорог пропуск</b> (диагностика, мошенничество) — следите за полнотой.</li><li><b>Дорога ложная тревога</b> (спам-фильтр, блокировка счёта) — следите за точностью.</li><li><b>Важно то и другое</b> — F1.</li><li><b>Сравнить модели без выбора порога</b> — ROC-AUC. Это вероятность того, что случайный положительный объект получит оценку выше случайного отрицательного.</li></ul>
<p>Долю всех верных ответов по-английски называют accuracy. По-русски её тоже иногда зовут точностью, поэтому уточняйте, о чём речь.</p>`,
ex:{q:'100 пациентов, больны 5. Сравним «всегда здоров» с моделью, которая иногда ошибается.',code:`from sklearn.metrics import (accuracy_score,
    precision_score, recall_score, confusion_matrix)

y_true = [1] * 5 + [0] * 95
always = [0] * 100
model  = [1, 1, 1, 1, 0] + [1] * 6 + [0] * 89

for name, pred in [("Всегда здоров", always), ("Модель", model)]:
    print(name)
    print("  верных ответов:", accuracy_score(y_true, pred))
    print("  точность:", round(precision_score(
        y_true, pred, zero_division=0), 2))
    print("  полнота: ", recall_score(y_true, pred))

print(confusion_matrix(y_true, model))`},
task:{q:'Напишите функцию, которая возвращает пару: точность и полноту. Деления на ноль в проверке не будет.',
start:`def precision_recall(y_true, y_pred):
    tp = fp = fn = 0
    # посчитайте tp, fp, fn в цикле
    return 0, 0

print(precision_recall([1, 1, 1, 0, 0], [1, 1, 0, 1, 0]))`,
check:`_p, _r = precision_recall([1, 1, 1, 1, 0, 0], [1, 1, 0, 0, 1, 0])
assert abs(_p - 2/3) < 1e-9, "Точность: TP / (TP + FP), ожидалось 0.667"
assert abs(_r - 0.5) < 1e-9, "Полнота: TP / (TP + FN), ожидалось 0.5"`,
sol:`def precision_recall(y_true, y_pred):
    tp = fp = fn = 0
    for t, p in zip(y_true, y_pred):
        if t == 1 and p == 1:
            tp += 1
        elif t == 0 and p == 1:
            fp += 1
        elif t == 1 and p == 0:
            fn += 1
    return tp / (tp + fp), tp / (tp + fn)

print(precision_recall([1, 1, 1, 0, 0], [1, 1, 0, 1, 0]))`},
quiz:[['Поиск опасной болезни. Что важнее?',['Полнота','Точность','Скорость'],0,'Пропустить больного хуже, чем назначить лишнюю проверку.'],['Вы повысили порог. Что произойдёт с полнотой?',['Вырастет или не изменится','Упадёт или не изменится','Всегда станет 1'],1,'Положительных ответов станет не больше, значит и найденных тоже.'],['TP = 30, FP = 10. Чему равна точность?',['0,25','0,75','0,3'],1,'30 / (30 + 10) = 0,75.']]},

{id:'trees',m:2,t:'Соседи, деревья и переобучение',goal:'Увидите, как сложность модели влияет на ошибку, и научитесь замечать переобучение.',demo:['algorithms'],
body:`<p><b>k ближайших соседей.</b> Чтобы предсказать класс, смотрим на k самых похожих примеров и берём ответ большинства. Признаки обязательно приводят к одному масштабу, иначе расстояние определит самый крупный из них.</p>
<p><b>Дерево решений.</b> Это цепочка вопросов вида «площадь больше 50?». На каждом шаге дерево выбирает вопрос, после которого группы становятся как можно однороднее. Его легко объяснить, а масштаб признаков не важен.</p>
<h3>Две крайности</h3>
<ul><li><b>Недообучение:</b> модель слишком проста. Плохо и на обучении, и на тесте.</li><li><b>Переобучение:</b> модель запомнила шум. На обучении отлично, на новых данных заметно хуже.</li></ul>
<h3>Что делать с переобучением</h3>
<ul><li>Упростить модель: меньше глубина дерева, больше k.</li><li>Добавить данных.</li><li>Включить <b>регуляризацию</b> — штраф за большие веса. L2 (Ridge) уменьшает веса, L1 (Lasso) обнуляет лишние.</li></ul>`,
ex:{q:'Чем глубже дерево, тем лучше оно знает обучающие данные. Следите за вторым столбцом.',code:`from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_moons(n_samples=600, noise=0.35, random_state=3)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.5, random_state=3)

print("глубина  обучение  тест")
for depth in [1, 2, 4, 6, 10, 20]:
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0)
    tree.fit(X_train, y_train)
    print(f"{depth:7}  {tree.score(X_train, y_train):8.2f}"
          f"  {tree.score(X_test, y_test):.2f}")`},
task:{q:'Обучите kNN для каждого k из списка. Сохраните качество на проверочной части в словарь <code>scores</code> (ключ — k), а лучшее k — в <code>best_k</code>.',
start:`from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = make_moons(n_samples=400, noise=0.35, random_state=5)
X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.5, random_state=5)

scores = {}
for k in [1, 5, 15, 45]:
    pass   # обучите модель и запишите scores[k]

best_k = None
print(scores, best_k)`,
check:`assert set(scores) == {1, 5, 15, 45}, "В scores должны быть ключи 1, 5, 15, 45"
for _k in scores:
    _s = KNeighborsClassifier(n_neighbors=_k).fit(X_train, y_train).score(X_val, y_val)
    assert abs(scores[_k] - _s) < 1e-9, f"Неверное качество для k={_k}: обучайте на train, оценивайте на val"
assert best_k in scores and scores[best_k] == max(scores.values()), "best_k — ключ с наибольшим качеством"`,
sol:`from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = make_moons(n_samples=400, noise=0.35, random_state=5)
X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.5, random_state=5)

scores = {}
for k in [1, 5, 15, 45]:
    model = KNeighborsClassifier(n_neighbors=k)
    model.fit(X_train, y_train)
    scores[k] = model.score(X_val, y_val)

best_k = max(scores, key=scores.get)
print(scores, best_k)`},
quiz:[['На обучении 99 %, на новых данных 71 %. Что это?',['Недообучение','Переобучение','Норма'],1,'Большой разрыв — главный признак.'],['Как упростить модель kNN?',['Уменьшить k','Увеличить k','Удалить тест'],1,'Больше соседей — более гладкая граница.'],['Какой модели не важен масштаб признаков?',['kNN','Дереву решений','Обеим важен'],1,'Дерево сравнивает каждый признак с порогом отдельно.']]},

{id:'validation',m:2,t:'Кросс-валидация и ансамбли',goal:'Подберёте настройки без подглядывания в тест и соедините деревья в лес.',
body:`<p>Глубину дерева и число соседей модель не находит сама, их задаёте вы. Это <b>гиперпараметры</b>. Подбирать их по тесту нельзя: он перестанет быть честной проверкой.</p>
<h3>Кросс-валидация</h3><p>Обучающие данные делят на 5 частей. Модель учат на четырёх и проверяют на пятой, и так пять раз, каждый раз с новой проверочной частью. Среднее пяти оценок надёжнее одной, а разброс показывает, насколько ей можно верить.</p>
<p><code>GridSearchCV</code> перебирает сочетания гиперпараметров и для каждого делает кросс-валидацию.</p>
<h3>Ансамбли</h3>
<ul><li><b>Случайный лес</b> обучает сотни деревьев на разных случайных выборках и признаках, затем усредняет ответы. Ошибки отдельных деревьев частично гасят друг друга.</li><li><b>Градиентный бустинг</b> строит деревья по очереди: каждое исправляет ошибки предыдущих. Известные библиотеки: XGBoost, LightGBM, CatBoost.</li></ul>
<p>Для табличных данных ансамбли деревьев — один из самых сильных вариантов.</p>`,
ex:{q:'Одно дерево против леса из 100 деревьев, по пять проверок для каждого.',code:`from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)

models = {
    "Дерево": DecisionTreeClassifier(random_state=0),
    "Лес": RandomForestClassifier(n_estimators=100, random_state=0),
}
for name, model in models.items():
    s = cross_val_score(model, X, y, cv=5)
    print(name, s.round(3))
    print("  среднее", s.mean().round(3), " разброс", s.std().round(3))`},
task:{q:'Подберите <code>max_depth</code> дерева из значений 1, 2, 3, 5, 8 с помощью <code>GridSearchCV</code> на пяти частях. Обученный объект сохраните в <code>search</code>.',
start:`from sklearn.datasets import load_wine
from sklearn.model_selection import GridSearchCV
from sklearn.tree import DecisionTreeClassifier

X, y = load_wine(return_X_y=True)
tree = DecisionTreeClassifier(random_state=0)

search = None   # GridSearchCV(модель, сетка, cv=...) и fit

if search is not None:
    print(search.best_params_, round(search.best_score_, 3))`,
check:`assert isinstance(search, GridSearchCV), "search должен быть объектом GridSearchCV"
assert hasattr(search, "best_params_"), "Вызовите search.fit(X, y)"
assert sorted(p["max_depth"] for p in search.cv_results_["params"]) == [1, 2, 3, 5, 8], "Сетка: max_depth из 1, 2, 3, 5, 8"
assert search.n_splits_ == 5, "Нужно cv=5"`,
sol:`from sklearn.datasets import load_wine
from sklearn.model_selection import GridSearchCV
from sklearn.tree import DecisionTreeClassifier

X, y = load_wine(return_X_y=True)
tree = DecisionTreeClassifier(random_state=0)

search = GridSearchCV(tree, {"max_depth": [1, 2, 3, 5, 8]}, cv=5)
search.fit(X, y)

print(search.best_params_, round(search.best_score_, 3))`},
quiz:[['Что из этого гиперпараметр?',['Вес признака в регрессии','Глубина дерева','Предсказание'],1,'Его задают до обучения.'],['Чем лес отличается от бустинга?',['Деревья леса независимы, в бустинге идут по очереди','Лес только для регрессии','Ничем'],0,'В бустинге каждое дерево исправляет предыдущие.'],['Сколько раз обучается модель при cv=5 и четырёх вариантах настроек, без финального обучения?',['5','9','20'],2,'Пять обучений для каждого из четырёх вариантов.']]},

{id:'clusters',m:3,t:'Кластеризация: k-средних',goal:'Найдёте группы в данных, где нет правильных ответов.',
body:`<p>Есть покупатели и их привычки, но никто не разметил, кто к какой группе относится. Это <b>обучение без учителя</b>. Метод k-средних делит объекты на k групп так, чтобы внутри группы они были близки к её центру.</p>
<h3>Алгоритм</h3><ol><li>Поставить k центров, например в случайные точки.</li><li>Отнести каждый объект к ближайшему центру.</li><li>Передвинуть каждый центр в среднее его объектов.</li><li>Повторять шаги 2 и 3, пока центры не остановятся.</li></ol>
<h3>Как выбрать k</h3><p>Сумма квадратов расстояний до центров (inertia) с ростом k уменьшается. Ищите «локоть»: значение, после которого выигрыш становится небольшим. Ещё помогает силуэт (silhouette): чем ближе к 1, тем лучше разделены группы.</p>
<h3>Ограничения</h3><ul><li>Результат зависит от начальных центров, поэтому запускают несколько раз (<code>n_init</code>).</li><li>Плохо находит вытянутые группы и группы сильно разного размера.</li><li>Признаки нужно масштабировать.</li><li>Смысл группам даёт человек: алгоритм лишь нумерует их.</li></ul>`,
ex:{q:'В данных спрятаны четыре группы. Посмотрите, где перестаёт резко падать inertia.',code:`from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import silhouette_score

X, _ = make_blobs(n_samples=300, cluster_std=0.8, random_state=2,
                  centers=[[0, 0], [6, 0], [0, 6], [6, 6]])

print("k  inertia  силуэт")
for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(X)
    print(k, f"{km.inertia_:8.0f}",
          f"{silhouette_score(X, km.labels_):7.2f}")`},
task:{q:'Напишите второй шаг алгоритма: для каждой точки верните номер ближайшего центра.',
start:`import numpy as np

def assign(points, centers):
    labels = []
    # для каждой точки найдите ближайший центр
    return labels

points  = np.array([[0, 0], [1, 0], [9, 9], [6, 5]])
centers = np.array([[0, 0], [8, 8]])
print(assign(points, centers))`,
check:`_l = [int(v) for v in assign(np.array([[0, 0], [1, 0], [9, 9], [6, 5]]), np.array([[0, 0], [8, 8]]))]
assert len(_l) == 4, "Нужен один номер на каждую точку"
assert _l == [0, 0, 1, 1], "Ожидалось [0, 0, 1, 1]"
_l = [int(v) for v in assign(np.array([[5, 0], [0, 5]]), np.array([[0, 4], [4, 0], [9, 9]]))]
assert _l == [1, 0], "Проверьте расстояние для других центров"`,
sol:`import numpy as np

def assign(points, centers):
    labels = []
    for p in points:
        distances = ((centers - p) ** 2).sum(axis=1)
        labels.append(int(np.argmin(distances)))
    return labels

points  = np.array([[0, 0], [1, 0], [9, 9], [6, 5]])
centers = np.array([[0, 0], [8, 8]])
print(assign(points, centers))`},
quiz:[['Чем кластеризация отличается от классификации?',['Нет правильных ответов для обучения','Работает только с текстом','Всегда две группы'],0,'Классы заранее не известны.'],['Почему нельзя просто взять k с наименьшей inertia?',['Она уменьшается с ростом k','Она всегда равна нулю','Её нельзя вычислить'],0,'При k, равном числу точек, она станет нулевой, но группы потеряют смысл.'],['Куда сдвигается центр группы?',['К самой далёкой точке','В среднее её точек','В начало координат'],1,'Отсюда и название метода.']]},

{id:'neural',m:3,t:'Нейронные сети',goal:'Поймёте, что происходит внутри сети, и напишете вычисление слоя.',demo:['lab','network'],
body:`<p><b>Нейрон</b> умножает входы на веса, складывает и пропускает результат через <b>функцию активации</b>. С сигмоидой это уже знакомая вам логистическая регрессия. Сеть — это много таких нейронов, собранных в слои.</p><p class="formula">выход слоя = f(X · W + b)</p>
<h3>Зачем нужна активация</h3><p>Без неё любое число слоёв сворачивается в одну линейную формулу. Нелинейность позволяет строить изогнутые границы. Чаще всего берут <b>ReLU</b>: max(0, z).</p>
<h3>Как сеть учится</h3><ol><li><b>Прямой проход:</b> считаем предсказание.</li><li>Считаем ошибку.</li><li><b>Обратное распространение:</b> по правилу производной сложной функции узнаём вклад каждого веса.</li><li>Делаем шаг градиентного спуска. На практике часто берут его улучшенный вариант, Adam.</li></ol>
<h3>Какие бывают сети</h3><ul><li><b>Свёрточные</b> — изображения.</li><li><b>Трансформеры</b> — текст, а также звук и картинки. На них построены большие языковые модели.</li></ul>
<h3>Против переобучения</h3><p>Останавливайте обучение, когда ошибка на проверочных данных перестала падать, случайно отключайте нейроны (dropout), добавляйте данные.</p>
<p>В лаборатории ниже начните с одного нейрона в слое на «Спирали», затем добавляйте по одному.</p>`,
ex:{q:'Линейная модель против сети с двумя скрытыми слоями на изогнутых данных.',code:`from sklearn.datasets import make_moons
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier

X, y = make_moons(n_samples=600, noise=0.2, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, random_state=0)

linear = LogisticRegression().fit(X_train, y_train)
net = MLPClassifier(hidden_layer_sizes=(16, 16), max_iter=2000,
                    random_state=0).fit(X_train, y_train)

print("Линейная модель:", round(linear.score(X_test, y_test), 3))
print("Нейросеть:      ", round(net.score(X_test, y_test), 3))
print("Весов в сети:", sum(w.size for w in net.coefs_)
      + sum(b.size for b in net.intercepts_))`},
task:{q:'Напишите прямой проход слоя с активацией ReLU: умножьте <code>X</code> на <code>W</code> (в numpy это <code>@</code>), прибавьте <code>b</code> и замените отрицательные числа нулём.',
start:`import numpy as np

def layer(X, W, b):
    return X   # ваш код

X = np.array([[1.0, 2.0]])
W = np.array([[1.0, -1.0, 0.5],
              [0.5, -1.0, 1.0]])
b = np.array([0.0, 1.0, -0.5])
print(layer(X, W, b))`,
check:`_o = layer(np.array([[1., 2.], [0., 0.]]), np.array([[1., -1., .5], [.5, -1., 1.]]), np.array([0., 1., -.5]))
assert _o.shape == (2, 3), "На выходе должно быть 3 числа для каждого объекта"
assert (_o >= 0).all(), "ReLU не выдаёт отрицательных чисел"
assert np.allclose(_o, [[2, 0, 2], [0, 1, 0]]), "Проверьте формулу X @ W + b"`,
sol:`import numpy as np

def layer(X, W, b):
    return np.maximum(0, X @ W + b)

X = np.array([[1.0, 2.0]])
W = np.array([[1.0, -1.0, 0.5],
              [0.5, -1.0, 1.0]])
b = np.array([0.0, 1.0, -0.5])
print(layer(X, W, b))`},
quiz:[['Что будет без функций активации?',['Сеть останется линейной моделью','Сеть станет точнее','Веса станут нулевыми'],0,'Произведение матриц — снова матрица.'],['Чему равна ReLU(−3)?',['−3','0','3'],1,'max(0, −3) = 0.'],['Что вычисляет обратное распространение?',['Градиент ошибки по каждому весу','Новые данные','Число слоёв'],0,'Эти градиенты затем использует спуск.']]},

{id:'project',m:3,t:'Итоговый проект',goal:'Пройдёте весь путь: от вопроса до проверенной модели.',
body:`<p>Соберём всё вместе. Почти любой проект идёт по этим шагам:</p>
<ol><li><b>Сформулируйте вопрос.</b> Что предсказываем, кто будет пользоваться ответом, какая ошибка дороже.</li><li><b>Изучите данные.</b> Пропуски, выбросы, доли классов.</li><li><b>Отложите тест</b> до любой обработки.</li><li><b>Начните с простого.</b> Ответ «самый частый класс», затем логистическая регрессия. Сложная модель обязана их превзойти.</li><li><b>Сравнивайте на кросс-валидации</b> и подбирайте настройки.</li><li><b>Откройте тест один раз.</b></li><li><b>Следите за моделью в работе.</b> Мир меняется, и качество со временем падает.</li></ol>
<h3>Конвейер</h3><p><code>make_pipeline</code> соединяет подготовку и модель в один объект. При кросс-валидации масштабирование каждый раз считается только по обучающей части, поэтому утечки нет.</p>
<h3>Куда двигаться дальше</h3><ul><li>Возьмите таблицу из своей работы или увлечения и пройдите эти же шаги.</li><li>Поучаствуйте в учебном соревновании на Kaggle, например Titanic.</li><li>Для картинок и текста изучите PyTorch, затем готовые модели Hugging Face.</li></ul>`,
ex:{q:'Модель учится отличать доброкачественную опухоль от злокачественной на встроенном учебном наборе.',code:`from sklearn.datasets import load_breast_cancer
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

data = load_breast_cancer()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.2,
    stratify=data.target, random_state=42)

base = DummyClassifier()
model = make_pipeline(StandardScaler(),
                      LogisticRegression(max_iter=1000))

print("Частый класс:", cross_val_score(
    base, X_train, y_train, cv=5).mean().round(3))
print("Модель:      ", cross_val_score(
    model, X_train, y_train, cv=5).mean().round(3))

model.fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test),
      target_names=["злокач.", "доброкач."]))`},
task:{q:'Определите сорт вина. Соберите конвейер <code>model</code> из масштабирования и любой модели, обучите его и получите на тесте не меньше 95 % верных ответов.',
start:`from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=0)

# сейчас масштабирования нет, поэтому качество низкое
model = KNeighborsClassifier().fit(X_train, y_train)
print(round(model.score(X_test, y_test), 3))`,
check:`assert hasattr(model, "steps"), "Соберите модель через make_pipeline"
assert any(isinstance(s, StandardScaler) for _, s in model.steps), "Добавьте StandardScaler в конвейер"
_s = model.score(X_test, y_test)
assert _s >= 0.95, f"Пока {_s:.3f}, нужно не меньше 0.95. Попробуйте другую модель"`,
sol:`from sklearn.datasets import load_wine
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=0)

model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(X_train, y_train)
print(round(model.score(X_test, y_test), 3))`},
quiz:[['С чего начать выбор модели?',['С самой большой нейросети','С простой модели для сравнения','С теста'],1,'Без точки отсчёта непонятно, хорош ли результат.'],['Зачем масштабирование внутри конвейера?',['Чтобы не было утечки при кросс-валидации','Чтобы код был длиннее','Чтобы убрать пропуски'],0,'Среднее и разброс считаются только по обучающей части.'],['Модель работает год, качество падает. Вероятная причина?',['Данные изменились','Модель устала','Слишком большой тест'],0,'Это называют сдвигом данных. Модель переобучают на свежих примерах.']]}
];
const TERMS = [['Accuracy','Доля верных ответов среди всех.','metrics'],['Batch, пакет','Порция примеров, по которой считают один шаг обучения.','gradient'],['Бустинг','Ансамбль, где каждая следующая модель исправляет ошибки предыдущих.','validation'],['Вес','Параметр модели, который умножается на признак.','regression'],['Гиперпараметр','Настройка, которую задают до обучения: глубина, k, скорость.','validation'],['Градиент','Направление, в котором ошибка растёт быстрее всего.','gradient'],['Дерево решений','Модель из цепочки вопросов о признаках.','trees'],['Inertia','Сумма квадратов расстояний от объектов до центров их кластеров.','clusters'],['Кластер','Группа похожих объектов, найденная без разметки.','clusters'],['Конвейер','Подготовка данных и модель, соединённые в один объект.','project'],['Кросс-валидация','Оценка на нескольких разбиениях с усреднением.','validation'],['Логистическая регрессия','Линейная модель, выдающая вероятность класса.','logistic'],['Недообучение','Модель слишком проста и ошибается даже на обучении.','trees'],['One-hot','Кодирование категории столбцами из нулей и единиц.','data'],['Переобучение','Модель запомнила обучающие данные и плохо работает на новых.','trees'],['Полнота, recall','Доля найденных среди всех положительных.','metrics'],['Признак','Столбец таблицы, одно свойство объекта.','data'],['Регуляризация','Штраф за сложность, который сдерживает переобучение.','trees'],['ReLU','Функция активации max(0, z).','neural'],['ROC-AUC','Качество ранжирования, не зависящее от порога.','metrics'],['Сигмоида','Функция, сжимающая любое число в промежуток от 0 до 1.','logistic'],['Случайный лес','Среднее многих независимо обученных деревьев.','validation'],['Точность, precision','Доля верных среди отмеченных как положительные.','metrics'],['Утечка данных','Попадание в обучение сведений, недоступных при предсказании.','split'],['Эпоха','Один проход по всем обучающим данным.','gradient']];
