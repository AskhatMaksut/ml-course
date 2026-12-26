// Челленджи: [адрес, название, сложность 1–3, урок, условие, заготовка, проверка, подсказки, решение]
const CH_POINTS=[0,10,20,30],CH_NAMES=['','Разведчик','Штурмовик','Ядро машины'];
const CH_RANKS=[[0,'Новобранец'],[60,'Аналитик'],[200,'Инженер'],[420,'Исследователь'],[720,'Мастер машин']];
const CH_HELP=`import numpy as np
def _r(f, *a):
    v = f(*a)
    assert v is not None, "Функция ничего не вернула: допишите return"
    return v
def _near(a, b, tol=1e-6):
    a, b = np.asarray(a, float), np.asarray(b, float)
    return a.shape == b.shape and bool(np.allclose(a, b, atol=tol, equal_nan=True))
`;
const CHALLENGES=[
['top-word','Самое частое слово',1,'py-collections',`Напишите функцию <code>top_word(text)</code>. Она возвращает слово, которое встречается в тексте чаще всего. Большие и маленькие буквы считайте одинаковыми, ответ верните маленькими буквами. Если таких слов несколько, верните то, что встретилось раньше.`,
`def top_word(text):
    # ваш код
    pass

print(top_word("Кот увидел кота и кот убежал"))  # кот
`,
`assert _r(top_word, "Кот увидел кота и кот убежал") == "кот", "Для примера из условия ожидалось слово «кот»"
assert _r(top_word, "ДА нет Да нет да") == "да", "Большие и маленькие буквы нужно считать одинаковыми"
assert _r(top_word, "б а б а") == "б", "При равенстве верните слово, которое встретилось раньше"
assert _r(top_word, "один") == "один", "Проверьте текст из одного слова"`,
['Сначала приведите текст к нижнему регистру методом lower(), затем разбейте на слова методом split().','Посчитайте слова в словаре. Функция max(словарь, key=словарь.get) при равенстве берёт первый ключ.'],
`def top_word(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return max(counts, key=counts.get)

print(top_word("Кот увидел кота и кот убежал"))
`],
['below-mean','Холоднее среднего',1,'np-arrays',`Есть массив температур. Напишите <code>below_mean(t)</code>: она возвращает только те значения, которые <b>строго меньше</b> среднего, в исходном порядке. Цикл не нужен.`,
`import numpy as np

def below_mean(t):
    # ваш код
    pass

print(below_mean(np.array([10, 20, 30, 0])))  # [10  0]
`,
`assert _near(_r(below_mean, np.array([10, 20, 30, 0])), [10, 0]), "Для [10, 20, 30, 0] среднее 15, ожидалось [10, 0]"
assert _near(_r(below_mean, np.array([-5.0, 5.0, 0.0])), [-5]), "Значение, равное среднему, брать не нужно"
assert len(_r(below_mean, np.array([7, 7, 7]))) == 0, "Если все числа равны, ответ должен быть пустым массивом"`,
['Среднее массива: t.mean().','Условие в квадратных скобках оставляет только подходящие элементы: t[условие].'],
`import numpy as np

def below_mean(t):
    return t[t < t.mean()]

print(below_mean(np.array([10, 20, 30, 0])))
`],
['accuracy','Точность своими руками',1,'metrics',`Напишите <code>accuracy(y, p)</code>: долю предсказаний <code>p</code>, которые совпали с правильными ответами <code>y</code>. Верните число от 0 до 1. Готовую функцию из библиотеки не используйте.`,
`import numpy as np

def accuracy(y, p):
    # ваш код
    pass

print(accuracy([1, 0, 1, 1], [1, 0, 0, 1]))  # 0.75
`,
`assert _near(_r(accuracy, [1, 0, 1, 1], [1, 0, 0, 1]), 0.75), "Совпали 3 ответа из 4, ожидалось 0.75"
assert _near(_r(accuracy, ["кот", "пёс"], ["пёс", "кот"]), 0), "Если ничего не совпало, ожидается 0"
assert _near(_r(accuracy, np.array([2, 2, 2]), np.array([2, 2, 2])), 1), "Если совпало всё, ожидается 1"`,
['На входе могут быть списки: превратите их в массивы через np.array().','Среднее массива из True и False — это доля True.'],
`import numpy as np

def accuracy(y, p):
    return float((np.array(y) == np.array(p)).mean())

print(accuracy([1, 0, 1, 1], [1, 0, 0, 1]))
`],
['fill-median','Заполнить пропуски',1,'pd-tables',`Напишите <code>fill_median(df, col)</code>. Она возвращает <b>копию</b> таблицы, где пропуски в столбце <code>col</code> заменены медианой этого столбца. Исходную таблицу менять нельзя.`,
`import pandas as pd

def fill_median(df, col):
    # ваш код
    pass

df = pd.DataFrame({"имя": ["Аня", "Боря", "Вера", "Гоша"], "возраст": [20, None, 30, 70]})
print(fill_median(df, "возраст"))  # у Бори станет 30
`,
`import pandas as pd
_d = pd.DataFrame({"a": [1.0, None, 3.0, 100.0], "b": [None, 1.0, 2.0, 3.0]})
_o = _r(fill_median, _d, "a")
assert _o["a"].tolist() == [1, 3, 3, 100], "Ожидалась медиана 3. Среднее здесь не подходит: его сдвигает число 100"
assert _d["a"].isna().sum() == 1, "Исходная таблица изменилась: начните с df.copy()"
assert _o["b"].isna().sum() == 1, "Другие столбцы трогать не нужно"`,
['Копия таблицы: df.copy().','Медиана столбца: df[col].median(). Замена пропусков: метод fillna().'],
`import pandas as pd

def fill_median(df, col):
    out = df.copy()
    out[col] = out[col].fillna(out[col].median())
    return out

df = pd.DataFrame({"имя": ["Аня", "Боря", "Вера", "Гоша"], "возраст": [20, None, 30, 70]})
print(fill_median(df, "возраст"))
`],
['top-cities','Лучшие города',1,'pd-group',`В таблице продаж есть столбцы <code>city</code> и <code>sum</code>. Напишите <code>top_cities(df, n)</code>: список названий <code>n</code> городов с самой большой общей суммой, от большей к меньшей.`,
`import pandas as pd

def top_cities(df, n):
    # ваш код
    pass

df = pd.DataFrame({"city": ["Казань", "Омск", "Казань", "Тула"], "sum": [100, 150, 90, 20]})
print(top_cities(df, 2))  # ['Казань', 'Омск']
`,
`import pandas as pd
_d = pd.DataFrame({"city": ["Казань", "Омск", "Казань", "Тула"], "sum": [100, 150, 90, 20]})
_o = _r(top_cities, _d, 2)
assert isinstance(_o, list), "Нужен обычный список: добавьте .tolist() или list()"
assert _o == ["Казань", "Омск"], "Сложите продажи каждого города: у Казани 190, у Омска 150"
assert top_cities(_d, 1) == ["Казань"], "Число n задаёт длину списка"
assert top_cities(_d, 3) == ["Казань", "Омск", "Тула"], "Проверьте порядок: от большей суммы к меньшей"`,
['Сгруппируйте по городу и сложите: df.groupby("city")["sum"].sum().','Метод nlargest(n) берёт n самых больших, а названия городов лежат в index.'],
`import pandas as pd

def top_cities(df, n):
    return df.groupby("city")["sum"].sum().nlargest(n).index.tolist()

df = pd.DataFrame({"city": ["Казань", "Омск", "Казань", "Тула"], "sum": [100, 150, 90, 20]})
print(top_cities(df, 2))
`],
['one-hot','Категории в нули и единицы',1,'prep',`Модели нужны числа, а не названия классов. Напишите <code>one_hot(y, k)</code>: по массиву номеров классов от 0 до k−1 она строит таблицу, где в каждой строке одна единица, в столбце нужного класса.`,
`import numpy as np

def one_hot(y, k):
    # ваш код
    pass

print(one_hot(np.array([0, 2, 1]), 3))
# [[1. 0. 0.]
#  [0. 0. 1.]
#  [0. 1. 0.]]
`,
`assert _near(_r(one_hot, np.array([0, 2, 1]), 3), [[1,0,0],[0,0,1],[0,1,0]]), "Для [0, 2, 1] и трёх классов ответ не сошёлся с примером"
assert np.shape(one_hot(np.array([1, 1]), 4)) == (2, 4), "Столбцов должно быть k, даже если какого-то класса нет в данных"
assert _near(np.sum(one_hot(np.array([3, 0, 2]), 5), axis=1), [1, 1, 1]), "В каждой строке должна быть ровно одна единица"`,
['np.eye(k) — таблица с единицами по диагонали. Её строка номер c и есть код класса c.','Массивом номеров можно выбирать строки: таблица[y].'],
`import numpy as np

def one_hot(y, k):
    return np.eye(k)[y]

print(one_hot(np.array([0, 2, 1]), 3))
`],
['moving-average','Скользящее среднее',1,'timeseries',`Чтобы сгладить скачки, считают среднее по окну. Напишите <code>moving_average(a, k)</code>: средние всех окон из <code>k</code> соседних чисел. Для массива длины n получится n−k+1 чисел.`,
`import numpy as np

def moving_average(a, k):
    # ваш код
    pass

print(moving_average(np.array([1, 2, 3, 4, 5]), 3))  # [2. 3. 4.]
`,
`assert _near(_r(moving_average, np.array([1, 2, 3, 4, 5]), 3), [2, 3, 4]), "Для [1, 2, 3, 4, 5] и окна 3 ожидалось [2, 3, 4]"
assert _near(moving_average(np.array([4.0, 8.0]), 1), [4, 8]), "Окно 1 не меняет массив"
assert _near(moving_average(np.array([2.0, 4.0, 9.0]), 3), [5]), "Если окно равно длине массива, ответ — одно число"`,
['Окно номер i — это a[i:i+k]. Сколько всего таких окон?','Короткий путь: np.convolve(a, np.ones(k)/k, mode="valid").'],
`import numpy as np

def moving_average(a, k):
    return np.array([a[i:i + k].mean() for i in range(len(a) - k + 1)])

print(moving_average(np.array([1, 2, 3, 4, 5]), 3))
`],

['no-leak','Масштаб без утечки',2,'split',`Напишите <code>scale(train, test)</code>. Она вычитает среднее и делит на стандартное отклонение каждого столбца, причём оба числа берёт <b>только из train</b>. Верните пару: преобразованные train и test. Если столбец в train постоянный, делите его на 1.`,
`import numpy as np

def scale(train, test):
    # ваш код
    pass

a, b = scale(np.array([[1.0], [3.0]]), np.array([[5.0]])) or (None, None)
print(a, b)  # [[-1.] [1.]] и [[3.]]
`,
`_a, _b = _r(scale, np.array([[1.0, 7.0], [3.0, 7.0]]), np.array([[5.0, 9.0]]))
assert _near(_a, [[-1, 0], [1, 0]]), "Train посчитан неверно: ожидалось [[-1, 0], [1, 0]]. Постоянный столбец делите на 1"
assert _near(_b, [[3, 2]]), "Test нужно преобразовать средним и отклонением из train: ожидалось [[3, 2]]"
_x = np.random.default_rng(1).normal(5, 3, (50, 4)); _k = _x.copy()
_c, _ = scale(_x, _x)
assert _near(_x, _k), "Исходные данные изменились: создавайте новый массив"
assert _near(_c.mean(axis=0), np.zeros(4)) and _near(_c.std(axis=0), np.ones(4)), "После преобразования у train среднее 0 и отклонение 1 в каждом столбце"`,
['Среднее по столбцам: train.mean(axis=0). Отклонение: train.std(axis=0).','Замена нулей: np.where(s == 0, 1, s).'],
`import numpy as np

def scale(train, test):
    m = train.mean(axis=0)
    s = train.std(axis=0)
    s = np.where(s == 0, 1, s)
    return (train - m) / s, (test - m) / s

a, b = scale(np.array([[1.0], [3.0]]), np.array([[5.0]]))
print(a, b)
`],
['f1','Точность, полнота, F1',2,'metrics',`Напишите <code>prf(y, p)</code> для ответов 0 и 1. Верните три числа: точность, полноту и F1 для класса 1. Если знаменатель равен нулю, метрика равна 0.`,
`import numpy as np

def prf(y, p):
    # ваш код
    pass

print(prf([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]))  # 0.667, 0.667, 0.667
`,
`assert _near(_r(prf, [1, 1, 0, 0, 1], [1, 0, 1, 0, 1]), [2/3, 2/3, 2/3]), "Для примера все три метрики равны 0.667"
assert _near(prf([1, 1, 1, 1, 0], [1, 0, 0, 0, 0]), [1, 0.25, 0.4]), "Модель нашла 1 из 4 и не ошиблась: ожидалось 1, 0.25 и 0.4"
assert _near(prf([1, 0], [0, 0]), [0, 0, 0]), "Если модель ни разу не ответила 1, все метрики равны 0"
assert _near(prf([0, 0], [1, 0]), [0, 0, 0]), "Если единиц в правильных ответах нет, полнота равна 0"`,
['Посчитайте три числа: tp (обе единицы), fp (модель сказала 1, а правда 0), fn (модель сказала 0, а правда 1).','Точность tp/(tp+fp), полнота tp/(tp+fn), F1 = 2·точность·полнота/(точность+полнота).'],
`import numpy as np

def prf(y, p):
    y, p = np.array(y), np.array(p)
    tp = ((y == 1) & (p == 1)).sum()
    fp = ((y == 0) & (p == 1)).sum()
    fn = ((y == 1) & (p == 0)).sum()
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0
    return precision, recall, f1

print(prf([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]))
`],
['confusion','Матрица ошибок',2,'metrics',`Напишите <code>confusion(y, p, k)</code> для <code>k</code> классов. В строке i и столбце j стоит число объектов, у которых правильный класс i, а модель ответила j.`,
`import numpy as np

def confusion(y, p, k):
    # ваш код
    pass

print(confusion([0, 1, 2, 2], [0, 2, 2, 2], 3))
# [[1 0 0]
#  [0 0 1]
#  [0 0 2]]
`,
`assert _near(_r(confusion, [0, 1, 2, 2], [0, 2, 2, 2], 3), [[1,0,0],[0,0,1],[0,0,2]]), "Ответ не сошёлся с примером. Строки — правильные классы, столбцы — ответы модели"
assert np.shape(confusion([0], [0], 4)) == (4, 4), "Размер таблицы всегда k на k"
_g = np.random.default_rng(3); _y = _g.integers(0, 5, 200).astype(int); _p = _g.integers(0, 5, 200).astype(int)
_m = np.asarray(confusion(_y, _p, 5))
assert _m.sum() == 200, "Сумма таблицы должна равняться числу объектов. Учтены ли повторы одинаковых пар?"
assert _near(_m.sum(axis=1), np.bincount(_y, minlength=5)), "Суммы строк должны совпасть с числом объектов каждого класса"`,
['Начните с таблицы нулей np.zeros((k, k), dtype=int).','Пройдите по парам через zip(y, p) и прибавляйте 1 в нужную клетку.'],
`import numpy as np

def confusion(y, p, k):
    m = np.zeros((k, k), dtype=int)
    for true, pred in zip(y, p):
        m[true, pred] += 1
    return m

print(confusion([0, 1, 2, 2], [0, 2, 2, 2], 3))
`],
['softmax','Softmax, который не ломается',2,'neural',`Softmax превращает числа в вероятности: e<sup>x</sup> делится на сумму по строке. Напишите <code>softmax(z)</code> для таблицы, где каждая строка — отдельный объект. Функция должна работать и для чисел вроде 1000.`,
`import numpy as np

def softmax(z):
    # ваш код
    pass

print(softmax(np.array([[1.0, 1.0], [0.0, 2.0]])))
# [[0.5   0.5  ]
#  [0.119 0.881]]
`,
`_o = _r(softmax, np.array([[1.0, 1.0], [0.0, 2.0]]))
assert _near(_o, [[0.5, 0.5], [0.11920292, 0.88079708]]), "Ответ не сошёлся с примером. Сумма считается по строке, а не по всей таблице"
_b = softmax(np.array([[1000.0, 1000.0], [-1000.0, 0.0]]))
assert np.isfinite(_b).all(), "На больших числах получился nan. Вычтите из строки её максимум"
assert _near(_b, [[0.5, 0.5], [0, 1]]), "На больших числах ответ неверный"
assert _near(softmax(np.random.default_rng(0).normal(size=(6, 4))).sum(axis=1), np.ones(6)), "Сумма каждой строки должна быть равна 1"`,
['Чтобы сумма строк сохранила форму столбца, пишите keepdims=True.','Если вычесть из всей строки одно число, softmax не изменится. Вычтите максимум строки, тогда экспонента не переполнится.'],
`import numpy as np

def softmax(z):
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

print(softmax(np.array([[1.0, 1.0], [0.0, 2.0]])).round(3))
`],
['knn','Ближайшие соседи',2,'trees',`Напишите <code>knn(X, y, q, k)</code>: найдите в таблице <code>X</code> k строк, ближайших к точке <code>q</code> по обычному расстоянию, и верните самый частый среди них класс. При равенстве голосов верните меньший номер класса.`,
`import numpy as np

def knn(X, y, q, k):
    # ваш код
    pass

X = np.array([[0, 0], [1, 0], [5, 5], [6, 5]])
y = np.array([0, 0, 1, 1])
print(knn(X, y, np.array([5, 4]), 3))  # 1
`,
`_X = np.array([[0, 0], [1, 0], [5, 5], [6, 5]]); _y = np.array([0, 0, 1, 1])
assert _r(knn, _X, _y, np.array([5, 4]), 3) == 1, "Для точки (5, 4) ожидался класс 1"
assert knn(_X, _y, np.array([0.4, 0]), 1) == 0, "Для точки (0.4, 0) ожидался класс 0"
assert knn(_X, _y, np.array([3, 2.5]), 4) == 0, "Голоса разделились 2 на 2: верните меньший класс, 0"
assert knn(np.array([[3.0, 3.0], [0.0, 5.0]]), np.array([0, 1]), np.array([0.0, 0.0]), 1) == 0, "Проверьте формулу расстояния: у точки (3, 3) оно 4.24, у (0, 5) ровно 5"`,
['Расстояния до всех строк сразу: ((X - q) ** 2).sum(axis=1). Корень не меняет порядок.','np.argsort даёт номера от ближнего к дальнему, а np.bincount(...).argmax() — самый частый класс.'],
`import numpy as np

def knn(X, y, q, k):
    d = ((X - q) ** 2).sum(axis=1)
    near = y[np.argsort(d)[:k]]
    return int(np.bincount(near).argmax())

X = np.array([[0, 0], [1, 0], [5, 5], [6, 5]])
y = np.array([0, 0, 1, 1])
print(knn(X, y, np.array([5, 4]), 3))
`],
['fit-line','Прямая градиентным спуском',2,'gradient',`Напишите <code>fit_line(x, y)</code>: подберите <code>w</code> и <code>b</code> прямой y = w·x + b <b>градиентным спуском</b> и верните их. Ошибка — среднее квадратов разностей. Отличие от лучшей прямой должно быть меньше 0.01. Числа в <code>x</code> лежат от −3 до 3.`,
`import numpy as np

def fit_line(x, y):
    w, b = 0.0, 0.0
    # ваш код: много раз сдвигайте w и b против градиента
    return w, b

x = np.array([-1.0, 0.0, 1.0, 2.0])
print(fit_line(x, 3 * x + 1))  # около 3 и 1
`,
`_x = np.array([-1.0, 0.0, 1.0, 2.0])
assert _near(_r(fit_line, _x, 3 * _x + 1), [3, 1], 0.01), "Для прямой 3x + 1 ожидалось w ≈ 3 и b ≈ 1. Хватает ли шагов?"
_x = np.random.default_rng(2).uniform(-3, 3, 80); _t = -2 * _x + 0.5 + np.random.default_rng(3).normal(0, 0.5, 80)
_o = fit_line(_x, _t)
assert np.isfinite(_o).all(), "Спуск разошёлся: уменьшите шаг"
assert _near(_o, np.polyfit(_x, _t, 1), 0.01), "На данных с шумом ответ далёк от лучшей прямой: добавьте шагов"`,
['Ошибка e = w·x + b − y. Градиент по w равен 2·среднее(e·x), по b — 2·среднее(e).','Подойдут шаг 0.05 и 2000 повторов.'],
`import numpy as np

def fit_line(x, y):
    w, b = 0.0, 0.0
    for _ in range(2000):
        e = w * x + b - y
        w -= 0.05 * 2 * (e * x).mean()
        b -= 0.05 * 2 * e.mean()
    return w, b

x = np.array([-1.0, 0.0, 1.0, 2.0])
print(fit_line(x, 3 * x + 1))
`],
['tfidf','Важные слова',2,'text',`Напишите <code>key_word(docs, i)</code>: самое важное слово текста номер <code>i</code>. Важность слова = (сколько раз оно в этом тексте) × ln(число текстов / в скольких текстах оно есть). Слова в текстах разделены пробелами. Самое важное слово в проверках всегда одно.`,
`import math

def key_word(docs, i):
    # ваш код
    pass

docs = ["кот ест рыбу и кот спит", "пёс ест мясо и спит", "рыбак ловит рыбу и спит"]
print(key_word(docs, 0))  # кот
`,
`_d = ["кот ест рыбу и кот спит", "пёс ест мясо и спит", "рыбак ловит рыбу и спит"]
assert _r(key_word, _d, 0) == "кот", "В первом тексте самое важное слово «кот»"
_d = ["и и и и сеть", "и лес", "и поле"]
assert key_word(_d, 0) == "сеть", "Слово «и» есть во всех текстах, поэтому его важность 0. Ожидалось «сеть»"
_d = ["а а б", "а в", "г г г а в"]
assert key_word(_d, 2) == "г", "Для третьего текста ожидалось «г»"`,
['В скольких текстах есть слово: sum(w in d.split() for d in docs).','Логарифм: math.log(len(docs) / df). Слово с наибольшей важностью найдёт max(слова, key=функция).'],
`import math

def key_word(docs, i):
    words = [d.split() for d in docs]
    def score(w):
        df = sum(w in d for d in words)
        return words[i].count(w) * math.log(len(docs) / df)
    return max(words[i], key=score)

docs = ["кот ест рыбу и кот спит", "пёс ест мясо и спит", "рыбак ловит рыбу и спит"]
print(key_word(docs, 0))
`],

['roc-auc','ROC AUC без библиотек',3,'metrics',`ROC AUC — доля пар «единица и ноль», в которых единица получила оценку выше. Равные оценки дают половину. Напишите <code>auc(y, s)</code>, где <code>y</code> — правильные ответы, <code>s</code> — оценки модели.`,
`import numpy as np

def auc(y, s):
    # ваш код
    pass

print(auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]))  # 0.75
`,
`assert _near(_r(auc, [0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]), 0.75), "Верно упорядочены 3 пары из 4, ожидалось 0.75"
assert _near(auc([1, 0], [0.5, 0.5]), 0.5), "Равные оценки дают половину"
assert _near(auc([1, 1, 0], [0.1, 0.2, 0.9]), 0), "Если все пары перепутаны, ответ 0"
from sklearn.metrics import roc_auc_score as _q
_g = np.random.default_rng(5); _y = _g.integers(0, 2, 300).astype(int); _s = _g.integers(0, 20, 300) / 20 + _y * 0.1
assert _near(auc(_y, _s), _q(_y, _s), 1e-9), "На большом наборе ответ не совпал с эталоном. Проверьте равные оценки"`,
['Разделите оценки на две группы: s[y == 1] и s[y == 0].','Таблица всех разностей: pos[:, None] - neg. Осталось посчитать доли положительных и нулевых.'],
`import numpy as np

def auc(y, s):
    y, s = np.array(y), np.array(s)
    d = s[y == 1][:, None] - s[y == 0]
    return float((d > 0).mean() + 0.5 * (d == 0).mean())

print(auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8]))
`],
['kmeans','K-средних с нуля',3,'clusters',`Напишите <code>kmeans(X, C, steps)</code>. На каждом шаге: 1) отнесите каждую точку к ближайшему центру, 2) переставьте каждый центр в среднее его точек. Центр без точек остаётся на месте. Верните центры после <code>steps</code> шагов.`,
`import numpy as np

def kmeans(X, C, steps):
    # ваш код
    pass

X = np.array([[0.0, 0], [0, 2], [10, 0], [10, 2]])
print(kmeans(X, np.array([[1.0, 1], [8, 1]]), 5))  # [[0. 1.] [10. 1.]]
`,
`_X = np.array([[0.0, 0], [0, 2], [10, 0], [10, 2]]); _C = np.array([[1.0, 1], [8, 1]]); _k = _C.copy()
assert _near(_r(kmeans, _X, _C, 5), [[0, 1], [10, 1]]), "Для примера ожидались центры (0, 1) и (10, 1)"
assert _near(_C, _k), "Вы изменили исходные центры: начните с копии C.copy()"
assert _near(kmeans(_X, np.array([[1.0, 1], [99, 99]]), 1), [[5, 1], [99, 99]]), "Центр без точек должен остаться на месте"
_g = np.random.default_rng(4); _X = np.r_[_g.normal(0, 1, (40, 2)), _g.normal(6, 1, (40, 2)), _g.normal((0, 6), 1, (40, 2))]; _C = _X[[0, 1, 60]]
def _s(X, C, n):
    C = C.copy()
    for _ in range(n):
        a = ((X[:, None] - C) ** 2).sum(-1).argmin(1)
        for j in range(len(C)):
            if (a == j).any(): C[j] = X[a == j].mean(0)
    return C
for _n in (1, 2, 10): assert _near(kmeans(_X, _C, _n), _s(_X, _C, _n)), f"На трёх группах точек после {_n} шагов центры не совпали с эталоном"`,
['Все расстояния разом: ((X[:, None] - C) ** 2).sum(axis=2). Номер ближайшего центра даст argmin(axis=1).','Сначала распределите все точки и только потом двигайте центры. Проверка на пустой кластер: if mask.any().'],
`import numpy as np

def kmeans(X, C, steps):
    C = C.astype(float).copy()
    for _ in range(steps):
        near = ((X[:, None] - C) ** 2).sum(axis=2).argmin(axis=1)
        for j in range(len(C)):
            mask = near == j
            if mask.any():
                C[j] = X[mask].mean(axis=0)
    return C

X = np.array([[0.0, 0], [0, 2], [10, 0], [10, 2]])
print(kmeans(X, np.array([[1.0, 1], [8, 1]]), 5))
`],
['best-split','Лучший вопрос дерева',3,'trees',`Дерево решений ищет порог, который лучше всего делит классы. Напишите <code>best_split(x, y)</code> для классов 0 и 1. Кандидаты — середины между соседними <b>разными</b> значениями <code>x</code>. Группы: x ≤ порог и x > порог. Верните порог с наименьшей средней нечистотой Джини, где вес группы — её доля объектов. Джини группы: 1 − p² − (1−p)², где p — доля единиц. Лучший порог в проверках всегда один.`,
`import numpy as np

def best_split(x, y):
    # ваш код
    pass

print(best_split(np.array([1, 2, 8, 9]), np.array([0, 0, 1, 1])))  # 5.0
`,
`assert _near(_r(best_split, np.array([1, 2, 8, 9]), np.array([0, 0, 1, 1])), 5), "Для примера ожидался порог 5.0"
assert _near(best_split(np.array([9, 1, 8, 2]), np.array([1, 0, 1, 0])), 5), "Данные могут идти не по порядку"
assert _near(best_split(np.array([1, 1, 2, 4, 4, 4]), np.array([0, 0, 0, 1, 1, 1])), 3), "Повторяющиеся значения: ожидался порог 3"
assert _near(best_split(np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), np.array([1, 0, 0, 0, 0, 0, 0, 0, 0, 0])), 1.5), "Ожидался порог 1.5. Учтён ли размер групп как вес?"
assert _near(best_split(np.array([1, 2, 3, 4, 5, 6]), np.array([0, 0, 1, 0, 1, 1])), 2.5) or _near(best_split(np.array([1, 2, 3, 4, 5, 6]), np.array([0, 0, 1, 0, 1, 1])), 4.5), "Ожидался порог 2.5 или 4.5"`,
['Разные значения по порядку: v = np.unique(x). Середины: (v[1:] + v[:-1]) / 2.','Для каждого порога посчитайте len(группа)/n · Джини(группа) по двум группам и выберите наименьшую сумму.'],
`import numpy as np

def best_split(x, y):
    def gini(g):
        p = g.mean()
        return 1 - p ** 2 - (1 - p) ** 2
    def cost(t):
        left, right = y[x <= t], y[x > t]
        return (len(left) * gini(left) + len(right) * gini(right)) / len(y)
    v = np.unique(x)
    return float(min((v[1:] + v[:-1]) / 2, key=cost))

print(best_split(np.array([1, 2, 8, 9]), np.array([0, 0, 1, 1])))
`],
['logreg-grad','Градиент классификатора',3,'backprop',`Логистическая регрессия даёт вероятность p = 1 / (1 + e<sup>−Xw</sup>). Ошибка — средняя логистическая: −среднее(y·ln p + (1−y)·ln(1−p)). Напишите <code>grad(X, y, w)</code>: вектор производных ошибки по весам. Проверка сравнит его с численной производной.`,
`import numpy as np

def grad(X, y, w):
    # ваш код
    pass

X = np.array([[1.0, 2.0], [1.0, -1.0]])
print(grad(X, np.array([1, 0]), np.array([0.0, 0.0])))  # [ 0.   -0.75]
`,
`assert _near(_r(grad, np.array([[1.0, 2.0], [1.0, -1.0]]), np.array([1, 0]), np.zeros(2)), [0, -0.75]), "Для примера ожидалось [0, -0.75]"
_g = np.random.default_rng(7); _X = _g.normal(size=(30, 4)); _y = _g.integers(0, 2, 30).astype(int); _w = _g.normal(size=4)
def _L(w):
    p = 1 / (1 + np.exp(-_X @ w)); return -np.mean(_y * np.log(p) + (1 - _y) * np.log(1 - p))
_n = np.array([(_L(_w + 1e-5 * e) - _L(_w - 1e-5 * e)) / 2e-5 for e in np.eye(4)])
_o = np.asarray(_r(grad, _X, _y, _w))
assert _o.shape == (4,), f"Нужно одно число на каждый вес: форма (4,), а получилась {_o.shape}"
assert not _near(_o, -_n, 1e-6), "Знак перепутан: проверьте порядок p − y"
assert not _near(_o, _n * 30, 1e-4), "Забыли разделить на число объектов"
assert _near(_o, _n, 1e-6), "Градиент не совпал с численной производной"`,
['После упрощения производная получается короткой: для одного объекта это (p − y)·x.','В матричном виде: X.T @ (p − y) / n.'],
`import numpy as np

def grad(X, y, w):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (p - y) / len(y)

X = np.array([[1.0, 2.0], [1.0, -1.0]])
print(grad(X, np.array([1, 0]), np.array([0.0, 0.0])))
`],
['conv2d','Свёртка вручную',3,'cnn',`Так свёрточная сеть видит края и узоры. Напишите <code>conv2d(img, k)</code>: положите окно <code>k</code> на каждое место картинки, где оно помещается целиком, перемножьте числа по клеткам и сложите. Окно не переворачивайте, поля не добавляйте.`,
`import numpy as np

def conv2d(img, k):
    # ваш код
    pass

img = np.array([[0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9]])
print(conv2d(img, np.array([[-1, 1]])))  # край виден там, где 9
`,
`_i = np.array([[0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9]])
assert _near(_r(conv2d, _i, np.array([[-1, 1]])), [[0, 9, 0]] * 3), "Для примера в каждой строке ожидалось [0, 9, 0]. Окно переворачивать не нужно"
assert _near(conv2d(_i, np.ones((3, 4))), [[54]]), "Окно размером с картинку даёт одно число, сумму 54"
_g = np.random.default_rng(8); _i = _g.normal(size=(7, 6)); _k = _g.normal(size=(3, 2))
_e = [[(_i[r:r+3, c:c+2] * _k).sum() for c in range(5)] for r in range(5)]
assert np.shape(conv2d(_i, _k)) == (5, 5), "Картинка 7×6 и окно 3×2 дают таблицу 5×5"
assert _near(conv2d(_i, _k), _e), "На случайной картинке ответ неверный"`,
['Размер ответа: (H − h + 1) на (W − w + 1).','Для клетки (r, c): (img[r:r+h, c:c+w] * k).sum().'],
`import numpy as np

def conv2d(img, k):
    h, w = k.shape
    H, W = img.shape
    out = np.zeros((H - h + 1, W - w + 1))
    for r in range(H - h + 1):
        for c in range(W - w + 1):
            out[r, c] = (img[r:r + h, c:c + w] * k).sum()
    return out

img = np.array([[0, 0, 9, 9], [0, 0, 9, 9], [0, 0, 9, 9]])
print(conv2d(img, np.array([[-1, 1]])))
`],
['attention','Внимание, как в языковых моделях',3,'attention',`Главная формула трансформера: softmax(Q·Kᵀ / √d)·V, где d — число столбцов K, а softmax берётся по строкам. Напишите <code>attention(Q, K, V, causal)</code>. Если <code>causal</code> равно True, слово не видит следующие: до softmax поставьте −∞ везде, где столбец правее строки.`,
`import numpy as np

def attention(Q, K, V, causal=False):
    # ваш код
    pass

Q = K = np.zeros((2, 4))
V = np.array([[0.0], [10.0]])
print(attention(Q, K, V))        # [[5.] [5.]]
print(attention(Q, K, V, True))  # [[0.] [5.]]
`,
`_Z = np.zeros((2, 4)); _V = np.array([[0.0], [10.0]])
assert _near(_r(attention, _Z, _Z, _V), [[5], [5]]), "Без маски ожидалось [[5], [5]]"
assert _near(attention(_Z, _Z, _V, True), [[0], [5]]), "С маской первое слово видит только себя: ожидалось [[0], [5]]"
_g = np.random.default_rng(9); _Q, _K, _V = _g.normal(size=(5, 8)), _g.normal(size=(5, 8)), _g.normal(size=(5, 3))
def _s(m):
    s = _Q @ _K.T / 8 ** 0.5
    if m: s = np.where(np.arange(5)[None] > np.arange(5)[:, None], -np.inf, s)
    e = np.exp(s - s.max(1, keepdims=True)); return e / e.sum(1, keepdims=True) @ _V
assert _near(attention(_Q, _K, _V, False), _s(0)), "На случайных числах ответ неверный. Разделили на √d? Softmax взят по строкам?"
assert _near(attention(_Q, _K, _V, True), _s(1)), "С маской на случайных числах ответ неверный"`,
['Начните с таблицы оценок: s = Q @ K.T / np.sqrt(K.shape[1]).','Маска: np.triu(np.ones(s.shape), 1) == 1 отмечает клетки правее диагонали. Туда запишите -np.inf.'],
`import numpy as np

def attention(Q, K, V, causal=False):
    s = Q @ K.T / np.sqrt(K.shape[1])
    if causal:
        s = np.where(np.triu(np.ones(s.shape), 1) == 1, -np.inf, s)
    e = np.exp(s - s.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True) @ V

Q = K = np.zeros((2, 4))
V = np.array([[0.0], [10.0]])
print(attention(Q, K, V))
print(attention(Q, K, V, True))
`],
['beat-baseline','Победите базовую модель',3,'validation',`Точки двух классов лежат двумя полумесяцами, и прямая линия делит их с точностью около 0.87. Напишите <code>build()</code>: верните <b>необученную</b> модель scikit-learn. Проверка обучит её на 300 точках и потребует точность не ниже 0.94 на 1000 новых.`,
`from sklearn.linear_model import LogisticRegression

def build():
    # эта модель проводит прямую: выберите другую
    return LogisticRegression()

print(build())
`,
`from sklearn.datasets import make_moons as _mm
_m = _r(build)
assert hasattr(_m, "fit") and hasattr(_m, "predict"), "Функция build должна вернуть модель scikit-learn"
_X, _y = _mm(1300, noise=0.2, random_state=11)
_m.fit(_X[:300], _y[:300]); _a = float((_m.predict(_X[300:]) == _y[300:]).mean())
print("Точность на новых данных:", round(_a, 3))
assert _a >= 0.94, f"Точность {_a:.3f}, а нужно 0.94. Попробуйте модель, которая умеет кривые границы"`,
['Граница здесь кривая. Её умеют строить ближайшие соседи, SVM с ядром rbf и случайный лес.','Попробуйте KNeighborsClassifier(n_neighbors=15).'],
`from sklearn.neighbors import KNeighborsClassifier

def build():
    return KNeighborsClassifier(n_neighbors=15)

print(build())
`]
].map(([id,t,lv,les,q,start,check,hints,sol])=>({id,t,lv,les,q,start,check:CH_HELP+check,hints,sol}));
