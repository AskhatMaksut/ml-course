// Код «Полного урока». FULL_PRE незаметно выполняется перед каждым примером: это учебные данные
const FULL_PRE=String.raw`import numpy as np, pandas as pd
def load_clients(n=1200, seed=7):
    r = np.random.default_rng(seed)
    months = r.integers(1, 37, n)
    visits = np.clip(r.normal(2.4, 1.3, n), 0, 7).round(1)
    calls = r.poisson(0.9, n)
    tariff = r.choice(["базовый", "стандарт", "премиум"], n, p=[0.5, 0.35, 0.15])
    age = r.integers(18, 66, n).astype(float)
    z = 0.4 - 0.95 * visits - 0.05 * months + 0.65 * calls + 0.6 * (tariff == "базовый") + 1.8 * ((visits < 2) & (months < 8))
    left = (r.random(n) < 1 / (1 + np.exp(-z))).astype(int)
    age[r.random(n) < 0.08] = np.nan
    return pd.DataFrame({"age": age, "months": months, "visits": visits, "calls": calls, "tariff": tariff, "left": left})
def load_flats(n=300, seed=3):
    r = np.random.default_rng(seed)
    area = r.uniform(28, 110, n).round()
    metro = r.integers(2, 31, n)
    floor = r.integers(1, 17, n)
    price = (1.5 + 0.14 * area - 0.07 * metro + 0.03 * floor + r.normal(0, 0.9, n)).round(2)
    return pd.DataFrame({"area": area, "metro": metro, "floor": floor, "price": price})
`;
const FULL_CODE={
rule:{code:String.raw`import numpy as np

# visits: сколько раз в неделю человек ходит в клуб
# left: 1 - ушёл, 0 - остался
visits = np.array([0.2, 0.5, 0.8, 1.0, 1.4, 1.9, 2.3, 2.8, 3.1, 4.0])
left   = np.array([1,   1,   1,   0,   1,   0,   0,   0,   0,   0])

best_limit, best_errors = None, 999
for limit in [0.5, 1.0, 1.5, 2.0, 2.5, 3.0]:
    answer = (visits < limit).astype(int)   # правило: ходит реже порога - уйдёт
    errors = (answer != left).sum()         # сколько раз правило ошиблось
    print("порог", limit, "- ошибок:", errors)
    if errors < best_errors:
        best_limit, best_errors = limit, errors

print("Лучший порог:", best_limit)`},
data:{code:String.raw`import pandas as pd

clients = load_clients()
print("Строк и столбцов:", clients.shape)
print(clients.head())
print()
print("Пропуски:")
print(clients.isna().sum())
print()
print("Доля ушедших:", clients["left"].mean().round(3))
print()
print("Средние у оставшихся (0) и ушедших (1):")
print(clients.groupby("left")[["months", "visits", "calls"]].mean().round(2))`,
task:{q:'Посчитайте долю ушедших на каждом тарифе. Положите результат в переменную <code>by_tariff</code>.',start:String.raw`import pandas as pd

clients = load_clients()
by_tariff = ...   # сгруппируйте по "tariff", возьмите "left", посчитайте среднее
print(by_tariff)`,check:String.raw`assert hasattr(by_tariff, "index") and len(by_tariff) == 3, "Нужна таблица из трёх тарифов: groupby по столбцу tariff"
_w = load_clients().groupby("tariff")["left"].mean()
assert all(abs(float(by_tariff[k]) - _w[k]) < 0.006 for k in _w.index), "Числа другие. Нужно среднее столбца left"`,sol:String.raw`import pandas as pd

clients = load_clients()
by_tariff = clients.groupby("tariff")["left"].mean()
print(by_tariff)`}},
split:{code:String.raw`from sklearn.model_selection import train_test_split
from sklearn.dummy import DummyClassifier

clients = load_clients()
X = clients[["months", "visits", "calls"]]   # признаки
y = clients["left"]                          # ответ

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=1)

print("Учимся на", len(X_train), "клиентах, проверяем на", len(X_test))
print("Доля ушедших:", y_train.mean().round(3), "и", y_test.mean().round(3))

# Точка отсчёта: модель, которая всегда отвечает "останется"
dummy = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
print("Верных ответов у пустышки:", round(dummy.score(X_test, y_test), 3))`},
linear:{code:String.raw`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

flats = load_flats()
X = flats[["area", "metro", "floor"]]   # площадь, минут до метро, этаж
y = flats["price"]                      # цена, млн рублей
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)

model = LinearRegression().fit(X_train, y_train)

for name, w in zip(X.columns, model.coef_):
    print(f"{name}: {w:+.3f} млн за единицу")
print(f"основание: {model.intercept_:.2f} млн")

pred = model.predict(X_test)
print(f"\nСредний промах: {mean_absolute_error(y_test, pred):.2f} млн")
print(f"Промах, если всегда называть среднюю цену: {(y_test - y_train.mean()).abs().mean():.2f} млн")
print(f"R2: {r2_score(y_test, pred):.3f}")`,
task:{q:'Обучите модель только на площади (<code>area</code>) и найдите средний промах на тестовых данных. Положите его в <code>mae</code>. Сравните с моделью из примера: сильно ли помогали метро и этаж?',start:String.raw`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

flats = load_flats()
X = flats[["area"]]
y = flats["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)

model = ...   # создайте и обучите модель
mae = ...     # средний промах на X_test
print(mae)`,check:String.raw`from sklearn.linear_model import LinearRegression as _L
_m = _L().fit(X_train, y_train)
assert not isinstance(mae, type(...)), "Замените многоточия своим кодом"
assert abs(float(mae) - abs(_m.predict(X_test) - y_test).mean()) < 0.006, "Число другое. Обучайте на X_train, y_train, а промах считайте на X_test, y_test"`,sol:String.raw`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

flats = load_flats()
X = flats[["area"]]
y = flats["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)

model = LinearRegression().fit(X_train, y_train)
mae = mean_absolute_error(y_test, model.predict(X_test))
print(mae)`}},
descent:{code:String.raw`import numpy as np
import matplotlib.pyplot as plt

x = np.array([1.0, 2.0, 3.0])   # площадь в десятках метров
y = np.array([2.0, 4.0, 6.0])   # цена. Верный ответ: w = 2

w, step = 0.0, 0.05
history = []
for i in range(1, 21):
    pred = w * x                         # 1. предсказать
    loss = ((pred - y) ** 2).mean()      # 2. измерить ошибку
    grad = (2 * (pred - y) * x).mean()   # 3. узнать уклон
    history.append(loss)
    w = w - step * grad                  # 4. шагнуть вниз
    if i <= 4 or i == 20:
        print(f"шаг {i:2}: ошибка {loss:6.3f}, уклон {grad:7.3f}, новый w = {w:.3f}")

plt.figure(figsize=(6, 3))
plt.plot(range(1, 21), history, marker="o", color="#c8281e")
plt.xlabel("шаг"); plt.ylabel("ошибка"); plt.title("Ошибка падает с каждым шагом")
plt.xticks([1, 5, 10, 15, 20])
plt.show()`,
task:{q:'Проверьте, что бывает при слишком большом шаге. Сделайте 10 шагов с <code>step = 0.25</code> и посмотрите на <code>w</code>. Потом подберите шаг, при котором за 10 шагов <code>w</code> окажется между 1,99 и 2,01.',start:String.raw`import numpy as np
x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 6.0])

step = 0.25   # подберите другое число
w = 0.0
for i in range(10):
    grad = (2 * (w * x - y) * x).mean()
    w = w - step * grad
    print(i + 1, round(w, 3))`,check:String.raw`assert abs(w - 2) < 0.01, "Пока мимо: w = " + str(round(float(w), 3)) + ". Слишком большой шаг перескакивает дно, слишком маленький не успевает дойти"`,sol:String.raw`import numpy as np
x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 6.0])

step = 0.1
w = 0.0
for i in range(10):
    grad = (2 * (w * x - y) * x).mean()
    w = w - step * grad
    print(i + 1, round(w, 3))`}},
logit:{code:String.raw`import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

model = LogisticRegression().fit(X_train, y_train)
print("Веса:", dict(zip(X.columns, model.coef_[0].round(2).tolist())))
print("Верных ответов:", round(model.score(X_test, y_test), 3))

# Три новых клиента
new = pd.DataFrame({"months": [2, 12, 30], "visits": [0.5, 2.0, 4.0], "calls": [3, 1, 0]})
new["шанс ухода"] = model.predict_proba(new)[:, 1].round(3)
print(new)`},
metrics:{code:String.raw`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score, roc_auc_score
from sklearn.model_selection import train_test_split

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)
p = LogisticRegression().fit(X_train, y_train).predict_proba(X_test)[:, 1]   # шансы ухода

print(f"ROC-AUC: {roc_auc_score(y_test, p):.3f}\n")
print("порог  нашли  пропустили  зря  точность  полнота    F1")
for limit in [0.5, 0.3, 0.2, 0.1]:
    ans = (p >= limit).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_test, ans).ravel()
    print(f"{limit:5}  {tp:5}  {fn:10}  {fp:3}  {precision_score(y_test, ans):8.2f}  {recall_score(y_test, ans):7.2f}  {f1_score(y_test, ans):4.2f}")`,
task:{q:'Скидка для удержания стоит 500 рублей, а потерянный клиент — 4000. Найдите порог из списка с наименьшими потерями и положите его в <code>best</code>. Для простоты считаем, что скидка всегда удерживает клиента.',start:String.raw`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)
p = LogisticRegression().fit(X_train, y_train).predict_proba(X_val)[:, 1]

best, best_loss = None, 10**9
for limit in [0.5, 0.4, 0.3, 0.2, 0.15, 0.1, 0.05]:
    ans = p >= limit
    discounts = ans.sum()                  # всем отмеченным даём скидку
    missed = ((ans == 0) & (y_val == 1)).sum()   # ушли, а мы не заметили
    loss = ...   # посчитайте потери в рублях
    print(limit, loss)
    # запомните порог, если потери меньше прежних

print("Лучший порог:", best)`,check:String.raw`def _f(t):
    a = p >= t
    return a.sum() * 500 + ((a == 0) & (y_val == 1)).sum() * 4000
_b = min([0.5, 0.4, 0.3, 0.2, 0.15, 0.1, 0.05], key=_f)
assert best is not None, "best пока пустой: сравните loss с best_loss внутри цикла"
assert best == _b, "Порог другой. Потери: discounts * 500 + missed * 4000"`,sol:String.raw`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)
p = LogisticRegression().fit(X_train, y_train).predict_proba(X_val)[:, 1]

best, best_loss = None, 10**9
for limit in [0.5, 0.4, 0.3, 0.2, 0.15, 0.1, 0.05]:
    ans = p >= limit
    discounts = ans.sum()
    missed = ((ans == 0) & (y_val == 1)).sum()
    loss = discounts * 500 + missed * 4000
    print(limit, loss)
    if loss < best_loss:
        best, best_loss = limit, loss

print("Лучший порог:", best)`}},
prep:{code:String.raw`from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

clients = load_clients()
X, y = clients.drop(columns="left"), clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

numbers = ["age", "months", "visits", "calls"]
prepare = ColumnTransformer([
    ("числа", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numbers),
    ("тариф", OneHotEncoder(handle_unknown="ignore"), ["tariff"]),
])
model = make_pipeline(prepare, LogisticRegression())
model.fit(X_train, y_train)          # подготовка учится только на обучающей части

print("Было:")
print(X_train.head(3))
print("\nСтало (числа, потом три столбца тарифов):")
print(prepare.transform(X_train.head(3)).round(2))
print("Тарифы:", prepare.named_transformers_["тариф"].categories_[0].tolist())
print(f"\nROC-AUC: {roc_auc_score(y_test, model.predict_proba(X_test)[:, 1]):.3f}")`},
trees:{code:String.raw`import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier, export_text

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

small = DecisionTreeClassifier(max_depth=2, random_state=1).fit(X_train, y_train)
print(export_text(small, feature_names=list(X.columns), show_weights=True))

depths, a, b = list(range(1, 16)), [], []
for d in depths:
    t = DecisionTreeClassifier(max_depth=d, random_state=1).fit(X_train, y_train)
    a.append(t.score(X_train, y_train)); b.append(t.score(X_test, y_test))
for d in [1, 3, 5, 10, 15]:
    print(f"глубина {d:2}: на обучении {a[d-1]:.3f}, на новых {b[d-1]:.3f}")

plt.figure(figsize=(6, 3.2))
plt.plot(depths, a, marker="o", color="#8a8f96", label="на обучающих данных")
plt.plot(depths, b, marker="o", color="#c8281e", label="на новых данных")
plt.xlabel("глубина дерева"); plt.ylabel("доля верных ответов"); plt.legend()
plt.show()`},
compare:{code:String.raw`from sklearn.compose import make_column_transformer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier

clients = load_clients()
X, y = clients.drop(columns="left"), clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

prepare = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age", "months", "visits", "calls"]),
    (OneHotEncoder(handle_unknown="ignore"), ["tariff"]))
models = {
    "пустышка": DummyClassifier(),
    "логистическая": LogisticRegression(),
    "одно дерево": DecisionTreeClassifier(max_depth=4, random_state=1),
    "случайный лес": RandomForestClassifier(200, min_samples_leaf=5, random_state=1),
    "бустинг": HistGradientBoostingClassifier(max_iter=80, learning_rate=0.05, max_depth=3, random_state=1),
}
folds = StratifiedKFold(5, shuffle=True, random_state=1)
for name, m in models.items():
    s = cross_val_score(make_pipeline(prepare, m), X_train, y_train, cv=folds, scoring="roc_auc")
    print(f"{name:14} {s.mean():.3f} ± {s.std():.3f}   экзамены: {s.round(2).tolist()}")`,
task:{q:'Подберите силу упрощения логистической регрессии. Переберите <code>C</code> из списка с помощью <code>GridSearchCV</code> и положите лучшее значение в <code>best_c</code>.',start:String.raw`from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

model = make_pipeline(StandardScaler(), LogisticRegression())
grid = {"logisticregression__C": [0.001, 0.01, 0.1, 1, 10]}

search = ...   # GridSearchCV(модель, сетка, cv=5, scoring="roc_auc") и fit на обучающей части
best_c = ...   # возьмите из search.best_params_
print(best_c)`,check:String.raw`from sklearn.model_selection import GridSearchCV as _G
assert isinstance(search, _G), "search должен быть объектом GridSearchCV"
assert hasattr(search, "best_params_"), "Вызовите fit на X_train, y_train"
assert best_c == search.best_params_["logisticregression__C"], "Возьмите значение из search.best_params_ по ключу logisticregression__C"
assert len(search.cv_results_["params"]) == 5 and search.scoring == "roc_auc", "Переберите все пять значений и укажите scoring='roc_auc'"`,sol:String.raw`from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

clients = load_clients()
X, y = clients[["months", "visits", "calls"]], clients["left"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

model = make_pipeline(StandardScaler(), LogisticRegression())
grid = {"logisticregression__C": [0.001, 0.01, 0.1, 1, 10]}

search = GridSearchCV(model, grid, cv=5, scoring="roc_auc").fit(X_train, y_train)
best_c = search.best_params_["logisticregression__C"]
print(best_c)`}},
explain:{code:String.raw`import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split

clients = load_clients()
X, y = clients[["months", "visits", "calls"]].copy(), clients["left"]
X["номер_шкафчика"] = [(i * 37) % 200 for i in range(len(X))]   # заведомо бесполезный признак
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

model = RandomForestClassifier(200, min_samples_leaf=5, random_state=1).fit(X_train, y_train)
r = permutation_importance(model, X_test, y_test, scoring="roc_auc", n_repeats=10, random_state=1)
print("Насколько падает ROC-AUC, если перемешать столбец:")
print(pd.Series(r.importances_mean, X.columns).sort_values(ascending=False).round(3))

# Разбор ошибок: кого модель уверенно считала верным, а он ушёл
t = X_test.drop(columns="номер_шкафчика")
t = t.assign(шанс=model.predict_proba(X_test)[:, 1].round(2), ушёл=y_test)
print("\nСамые обидные промахи:")
print(t[t["ушёл"] == 1].sort_values("шанс").head(4))`},
clusters:{code:String.raw`import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

clients = load_clients()
X = clients[["months", "visits", "calls"]]
Z = StandardScaler().fit_transform(X)      # без этого месяцы задавят остальное

for k in [2, 3, 4, 5, 6]:
    labels = KMeans(k, n_init=10, random_state=1).fit_predict(Z)
    print(f"групп: {k}, чёткость границ: {silhouette_score(Z, labels):.3f}")

clients["группа"] = KMeans(4, n_init=10, random_state=1).fit_predict(Z)
t = clients.groupby("группа")[["months", "visits", "calls", "left"]].mean().round(2)
t["клиентов"] = clients["группа"].value_counts()
print(t)`},
neural:{code:String.raw`import matplotlib.pyplot as plt
import numpy as np
from sklearn.datasets import make_moons
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier

X, y = make_moons(600, noise=0.2, random_state=1)   # два полумесяца
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)

line = LogisticRegression().fit(X_train, y_train)
net = MLPClassifier((16, 16), max_iter=1500, random_state=1).fit(X_train, y_train)
print(f"прямая линия: {line.score(X_test, y_test):.3f}")
print(f"нейросеть:    {net.score(X_test, y_test):.3f}")
print("настраиваемых чисел в сети:", sum(w.size for w in net.coefs_ + net.intercepts_))

gx, gy = np.meshgrid(np.linspace(-1.8, 2.8, 150), np.linspace(-1.3, 1.8, 150))
fig, ax = plt.subplots(1, 2, figsize=(8, 3.2))
for a, m, title in zip(ax, [line, net], ["Прямая линия", "Нейросеть"]):
    a.contourf(gx, gy, m.predict(np.c_[gx.ravel(), gy.ravel()]).reshape(gx.shape), levels=1, colors=["#cfe6f5", "#f8d0cb"])
    a.scatter(*X_test[y_test == 0].T, s=14, color="#1f6f9f", marker="o")
    a.scatter(*X_test[y_test == 1].T, s=18, color="#c8281e", marker="^")
    a.set_title(title)
plt.show()`},
deploy:{code:String.raw`import io, joblib
import pandas as pd
from sklearn.linear_model import LogisticRegression

columns = ["months", "visits", "calls"]
clients = load_clients()
model = LogisticRegression().fit(clients[columns], clients["left"])

# Сохраняем и открываем снова. Обычно вместо box пишут имя файла: "model.joblib"
box = io.BytesIO()
joblib.dump(model, box); box.seek(0)
loaded = joblib.load(box)

def chance(months, visits, calls):
    """Шанс ухода одного клиента. Сначала проверяем, что данные похожи на правду."""
    if not (months >= 0 and 0 <= visits <= 14 and calls >= 0):
        raise ValueError("странные данные: проверьте анкету")
    row = pd.DataFrame([[months, visits, calls]], columns=columns)
    return float(loaded.predict_proba(row)[0, 1])

print("Клиент А:", round(chance(3, 0.5, 2), 2))
print("Клиент Б:", round(chance(24, 3.5, 0), 2))
try:
    chance(3, 50, 0)
except ValueError as e:
    print("Клиент В:", e)

# Слежение: похожи ли клиенты этого месяца на тех, на ком учились?
now = load_clients(300, seed=99)
now["visits"] = (now["visits"] * 0.6).round(1)     # представим, что наступило лето
print("\nПосещений в среднем: было", clients["visits"].mean().round(2), "- стало", now["visits"].mean().round(2))`},
project:{own:1,code:FULL_PRE.replace(/def load_flats[\s\S]*/,'').trimEnd()+String.raw`

from sklearn.compose import make_column_transformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# 1. Данные
clients = load_clients()
X, y = clients.drop(columns="left"), clients["left"]

# 2. Тест откладываем и не трогаем до самого конца
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=1)

# 3. Подготовка
prepare = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["age", "months", "visits", "calls"]),
    (OneHotEncoder(handle_unknown="ignore"), ["tariff"]))

# 4. Сравниваем модели перекрёстной проверкой
folds = StratifiedKFold(5, shuffle=True, random_state=1)
models = {"логистическая": make_pipeline(prepare, LogisticRegression()),
          "лес": make_pipeline(prepare, RandomForestClassifier(200, min_samples_leaf=5, random_state=1))}
scores = {n: cross_val_score(m, X_train, y_train, cv=folds, scoring="roc_auc").mean() for n, m in models.items()}
for n, s in scores.items():
    print(f"{n:14} {s:.3f}")
# Сложную модель берём, только если она заметно лучше простой
name = "лес" if scores["лес"] - scores["логистическая"] > 0.01 else "логистическая"
model = models[name]
print("Берём:", name)

# 5. Порог выбираем по деньгам, тоже без теста
SALE, LOST = 500, 4000
def loss(y, p, t): return ((p >= t).sum() * SALE + ((p < t) & (y == 1)).sum() * LOST)
p = cross_val_predict(model, X_train, y_train, cv=folds, method="predict_proba")[:, 1]
limit = min(np.arange(0.02, 0.9, 0.02), key=lambda t: loss(y_train, p, t))
print("Порог:", round(limit, 2))

# 6. Один честный экзамен
model.fit(X_train, y_train)
p = model.predict_proba(X_test)[:, 1]
tn, fp, fn, tp = confusion_matrix(y_test, p >= limit).ravel()
print(f"\nROC-AUC на тесте: {roc_auc_score(y_test, p):.3f}")
print(f"Ушли бы {tp + fn}: заметили {tp}, пропустили {fn}. Скидок зря: {fp}")
print("Потери без модели:       ", (y_test == 1).sum() * LOST, "руб.")
print("Потери, если скидка всем:", len(y_test) * SALE, "руб.")
print("Потери с моделью:        ", loss(y_test, p, limit), "руб.")`}
};
