// Код раздела «Для профи». Каждый пример самостоятельный: его можно скопировать к себе целиком
const PRO_CODE={
loss:{own:1,code:String.raw`import numpy as np
from scipy.optimize import minimize_scalar

r = np.random.default_rng(0)
y = r.lognormal(mean=3, sigma=0.8, size=20_000)      # длинный правый хвост, как у чеков

losses = {
    "MSE": lambda e: e ** 2,
    "MAE": lambda e: np.abs(e),
    "квантиль 0.9": lambda e: np.maximum(0.9 * e, -0.1 * e),
    "Хубер, d=10": lambda e: np.where(np.abs(e) < 10, e ** 2 / 2, 10 * (np.abs(e) - 5)),
}
print("Лучшая константа для каждой функции потерь:")
for name, f in losses.items():
    c = minimize_scalar(lambda c: f(y - c).mean(), bounds=(0, 200), method="bounded").x
    print(f"  {name:13} {c:6.2f}")
print(f"среднее {y.mean():.2f}, медиана {np.median(y):.2f}, квантиль 0.9 {np.quantile(y, 0.9):.2f}")

# Какие потери честные: минимум ровно в настоящей вероятности p = 0.2
q = np.linspace(0.001, 0.999, 999); p = 0.2
print("\nГде минимум ожидаемых потерь при p = 0.2:")
print("  log-loss:", q[np.argmin(-(p * np.log(q) + (1 - p) * np.log(1 - q)))].round(3))
print("  Брайер:  ", q[np.argmin(p * (1 - q) ** 2 + (1 - p) * q ** 2)].round(3))
print("  |y - q|: ", q[np.argmin(p * (1 - q) + (1 - p) * q)].round(3))`,
task:{q:'Недостача товара стоит 90 рублей за штуку, излишек — 10. Найдите, сколько штук заказывать, чтобы ожидаемые потери были наименьшими. Положите число в <code>order</code>. Подсказка: нужен квантиль уровня 90 / (90 + 10).',start:String.raw`import numpy as np
r = np.random.default_rng(1)
demand = r.gamma(4, 25, size=50_000)   # спрос за день в прошлом

under, over = 90, 10
order = demand.mean()   # замените на оптимальный заказ
cost = (under * np.maximum(demand - order, 0) + over * np.maximum(order - demand, 0)).mean()
print(round(float(order), 1), "штук, потери в день:", round(float(cost), 1))`,check:String.raw`import numpy as np
_o = np.quantile(demand, 0.9)
assert abs(float(order) - _o) < 1.5, "Пока не минимум. Среднее оптимально только для квадратичных потерь, здесь нужен квантиль"`,sol:String.raw`import numpy as np
r = np.random.default_rng(1)
demand = r.gamma(4, 25, size=50_000)

under, over = 90, 10
order = np.quantile(demand, under / (under + over))
cost = (under * np.maximum(demand - order, 0) + over * np.maximum(order - demand, 0)).mean()
print(round(float(order), 1), "штук, потери в день:", round(float(cost), 1))`}},

bias:{own:1,code:String.raw`import numpy as np
import matplotlib.pyplot as plt

r = np.random.default_rng(0)
f = lambda x: np.sin(2 * x)                 # истина, которую в жизни мы не знаем
noise, n, repeats = 0.3, 30, 400
grid = np.linspace(0.1, 2.9, 60)

degrees = list(range(1, 11)); B, V = [], []
for d in degrees:
    preds = np.empty((repeats, len(grid)))
    for k in range(repeats):                # 400 параллельных миров со своей выборкой
        x = r.uniform(0, 3, n); y = f(x) + r.normal(0, noise, n)
        c = np.polynomial.Chebyshev.fit(x, y, d, domain=[0, 3])
        preds[k] = c(grid)
    B.append(((preds.mean(0) - f(grid)) ** 2).mean())
    V.append(preds.var(0).mean())
B, V = np.array(B), np.array(V); total = B + V + noise ** 2

print("степень  смещение^2  разброс   шум   всего")
for d in [1, 3, 5, 7, 10]:
    print(f"{d:7}  {B[d-1]:10.3f}  {V[d-1]:7.3f}  {noise**2:.2f}  {total[d-1]:6.3f}")
print("Лучшая степень:", degrees[int(total.argmin())])

plt.figure(figsize=(6, 3.4))
plt.plot(degrees, B, marker="o", color="#1f6f9f", label="смещение в квадрате")
plt.plot(degrees, V, marker="s", color="#8a8f96", label="разброс")
plt.plot(degrees, total, marker="^", color="#c8281e", label="ошибка на новых данных")
plt.yscale("log"); plt.xlabel("степень многочлена"); plt.ylabel("ошибка, логарифм. шкала"); plt.legend()
plt.show()`},

optim:{own:1,code:String.raw`import numpy as np

r = np.random.default_rng(0)
n = 2000
X = np.c_[np.ones(n), r.normal(size=(n, 3)) * [1, 10, 0.1]]     # признаки разного масштаба
w_true = np.array([-0.5, 1.0, -0.2, 8.0])
y = (r.random(n) < 1 / (1 + np.exp(-X @ w_true))).astype(float)
lam = 1e-3
sig = lambda z: 1 / (1 + np.exp(-z))
loss = lambda w: np.mean(np.logaddexp(0, X @ w) - y * (X @ w)) + lam / 2 * w @ w
grad = lambda w: X.T @ (sig(X @ w) - y) / n + lam * w
def hess(w):
    p = sig(X @ w)
    return (X.T * (p * (1 - p))) @ X / n + lam * np.eye(4)

def newton(w):
    return w - np.linalg.solve(hess(w), grad(w))

w = np.zeros(4); steps = 0
while np.linalg.norm(grad(w)) > 1e-8: w = newton(w); steps += 1
best = loss(w); ev = np.linalg.eigvalsh(hess(w))
print(f"Ньютон: {steps} шагов, потери {best:.6f}, веса {w.round(2)}")
print(f"Число обусловленности гессиана: {ev[-1] / ev[0]:.0f}")

L = np.linalg.eigvalsh(X.T @ X / n / 4 + lam * np.eye(4))[-1]   # граница кривизны
def run(kind, limit=200_000):
    w = np.zeros(4); m = np.zeros(4); v = np.zeros(4); prev = w.copy()
    for t in range(1, limit + 1):
        if kind == "спуск": w = w - grad(w) / L
        elif kind == "Нестеров":
            z = w + (t - 1) / (t + 2) * (w - prev); prev = w; w = z - grad(z) / L
        else:
            g = grad(w); m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g
            w = w - 0.05 * (m / (1 - 0.9 ** t)) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
        if t % 10 == 0 and loss(w) - best < 1e-6: return t
    return None
for kind in ["спуск", "Нестеров", "Adam"]:
    print(f"{kind}: до точности 1e-6 шагов: {run(kind)}")`,
task:{q:'Главный способ ускорить спуск — исправить масштаб. Стандартизируйте столбцы 1–3 матрицы <code>X</code> (столбец единиц не трогайте) и получите число обусловленности меньше 10. Положите новую матрицу в <code>Z</code>.',start:String.raw`import numpy as np
r = np.random.default_rng(0)
X = np.c_[np.ones(2000), r.normal(size=(2000, 3)) * [1, 10, 0.1]]

Z = X.copy()
# стандартизируйте Z[:, 1:]

e = np.linalg.eigvalsh(Z.T @ Z / len(Z))
cond = e[-1] / e[0]
print(round(float(cond), 1))`,check:String.raw`import numpy as np
assert np.allclose(Z[:, 0], 1), "Столбец единиц должен остаться единицами"
assert np.allclose(Z[:, 1:].mean(0), 0, atol=1e-6) and np.allclose(Z[:, 1:].std(0), 1, atol=1e-2), "У столбцов 1-3 должны быть среднее 0 и разброс 1"
assert cond < 10, "Пересчитайте cond после изменения Z"`,sol:String.raw`import numpy as np
r = np.random.default_rng(0)
X = np.c_[np.ones(2000), r.normal(size=(2000, 3)) * [1, 10, 0.1]]

Z = X.copy()
Z[:, 1:] = (Z[:, 1:] - Z[:, 1:].mean(0)) / Z[:, 1:].std(0)

e = np.linalg.eigvalsh(Z.T @ Z / len(Z))
cond = e[-1] / e[0]
print(round(float(cond), 1))`}},

lasso:{own:1,code:String.raw`import numpy as np
from sklearn.linear_model import Lasso, Ridge

r = np.random.default_rng(0)
n, d = 120, 200                                   # признаков больше, чем примеров
X = r.normal(size=(n, d)); X = (X - X.mean(0)) / X.std(0)
w_true = np.zeros(d); w_true[:5] = [3, -2, 1.5, 1, -1]
y = X @ w_true + r.normal(0, 1, n); y = y - y.mean()

soft = lambda a, t: np.sign(a) * np.maximum(np.abs(a) - t, 0)

def lasso(X, y, lam, tol=1e-9):
    n, d = X.shape; w = np.zeros(d); res = y.copy()
    for it in range(10_000):
        change = 0
        for j in range(d):                        # координата за координатой
            old = w[j]
            w[j] = soft(X[:, j] @ res / n + old, lam)   # столбцы стандартизированы
            if w[j] != old:
                res -= X[:, j] * (w[j] - old); change = max(change, abs(w[j] - old))
        if change < tol: return w, it + 1
    return w, it + 1

lam = 0.25
w, it = lasso(X, y, lam)
sk = Lasso(alpha=lam, tol=1e-10, max_iter=100_000).fit(X, y).coef_
print(f"Проходов: {it}, расхождение со scikit-learn: {np.abs(w - sk).max():.1e}")
print("Ненулевых весов:", (w != 0).sum(), "из", d, "| у Ridge:", (Ridge(1.0).fit(X, y).coef_ != 0).sum())
print("Первые пять:", w[:5].round(2), "при истинных", w_true[:5])

# Условия оптимальности (ККТ)
g = X.T @ (y - X @ w) / n
print(f"Там, где вес 0: max|градиент| = {np.abs(g[w == 0]).max():.4f} <= {lam}")
print(f"Там, где вес не 0: |градиент| = {np.abs(g[w != 0]).min():.4f}")

# Дооценка без штрафа на отобранных признаках убирает смещение
S = np.flatnonzero(w)
ols = np.linalg.lstsq(X[:, S], y, rcond=None)[0]
print("После дооценки:", ols[:5].round(2))`},

boost:{own:1,code:String.raw`import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.model_selection import train_test_split

X, y = make_classification(4000, 12, n_informative=6, flip_y=0.05, random_state=0)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=0)
sig = lambda z: 1 / (1 + np.exp(-z))
LAM, GAMMA, MIN_H = 1.0, 0.0, 5.0

# Гистограммы: каждый признак превращаем в номер корзины от 0 до 31
edges = [np.quantile(c, np.linspace(0, 1, 33)[1:-1]) for c in X_train.T]
binned = lambda X: np.stack([np.searchsorted(e, c) for e, c in zip(edges, X.T)], 1)

def build(B, g, h, depth):
    G, H = g.sum(), h.sum()
    best = (GAMMA, None, None)
    if depth:
        for j in range(B.shape[1]):
            GL = np.cumsum(np.bincount(B[:, j], g, 32))[:-1]
            HL = np.cumsum(np.bincount(B[:, j], h, 32))[:-1]
            GR, HR = G - GL, H - HL
            gain = 0.5 * (GL**2 / (HL + LAM) + GR**2 / (HR + LAM) - G**2 / (H + LAM))
            gain[(HL < MIN_H) | (HR < MIN_H)] = -np.inf
            k = int(gain.argmax())
            if gain[k] > best[0]: best = (gain[k], j, k)
    if best[1] is None: return -G / (H + LAM)          # лист: шаг Ньютона
    _, j, k = best; left = B[:, j] <= k
    return j, k, build(B[left], g[left], h[left], depth - 1), build(B[~left], g[~left], h[~left], depth - 1)

def predict(t, B):
    if not isinstance(t, tuple): return np.full(len(B), t)
    j, k, a, b = t; left = B[:, j] <= k; out = np.empty(len(B))
    out[left], out[~left] = predict(a, B[left]), predict(b, B[~left])
    return out

A, T = binned(X_train), binned(X_test)
base = np.log(y_train.mean() / (1 - y_train.mean()))
F, Ft = np.full(len(A), base), np.full(len(T), base)
for i in range(1, 121):
    p = sig(F)
    tree = build(A, p - y_train, p * (1 - p), depth=4)   # градиент и гессиан log-loss
    F += 0.1 * predict(tree, A); Ft += 0.1 * predict(tree, T)
    if i in (1, 10, 40, 120): print(f"деревьев {i:3}: обучение {log_loss(y_train, sig(F)):.4f}, тест {log_loss(y_test, sig(Ft)):.4f}")

sk = HistGradientBoostingClassifier(max_iter=120, learning_rate=0.1, max_depth=4, l2_regularization=1, max_bins=32, early_stopping=False).fit(X_train, y_train)
q = sk.predict_proba(X_test)[:, 1]
print(f"наш:          ROC-AUC {roc_auc_score(y_test, Ft):.4f}, log-loss {log_loss(y_test, sig(Ft)):.4f}")
print(f"scikit-learn: ROC-AUC {roc_auc_score(y_test, q):.4f}, log-loss {log_loss(y_test, q):.4f}")`,
task:{q:'Посчитайте вес листа и выигрыш разбиения по формулам второго порядка. Градиенты и гессианы даны, <code>lam = 1</code>, штрафа <code>gamma</code> нет. Положите результат в <code>leaf</code> (вес левого листа) и <code>gain</code>.',start:String.raw`import numpy as np
g_left,  h_left  = np.array([-0.5, -0.4, -0.6]), np.array([0.25, 0.24, 0.24])
g_right, h_right = np.array([0.5, 0.3]),         np.array([0.25, 0.21])
lam = 1.0

leaf = ...
gain = ...
print(leaf, gain)`,check:String.raw`assert not isinstance(leaf, type(...)) and not isinstance(gain, type(...)), "Замените многоточия формулами"
_s = lambda g, h: g.sum() ** 2 / (h.sum() + 1)
_G = (g_left.sum() + g_right.sum()) ** 2 / (h_left.sum() + h_right.sum() + 1)
assert abs(leaf + g_left.sum() / (h_left.sum() + 1)) < 1e-6, "Вес листа: -G / (H + lam). Проверьте знак"
assert abs(gain - 0.5 * (_s(g_left, h_left) + _s(g_right, h_right) - _G)) < 1e-6, "Выигрыш: половина от (левая оценка + правая - оценка до разбиения)"`,sol:String.raw`import numpy as np
g_left,  h_left  = np.array([-0.5, -0.4, -0.6]), np.array([0.25, 0.24, 0.24])
g_right, h_right = np.array([0.5, 0.3]),         np.array([0.25, 0.21])
lam = 1.0

score = lambda g, h: g.sum() ** 2 / (h.sum() + lam)
leaf = -g_left.sum() / (h_left.sum() + lam)
gain = 0.5 * (score(g_left, h_left) + score(g_right, h_right)
              - score(np.r_[g_left, g_right], np.r_[h_left, h_right]))
print(leaf, gain)`}},

leak:{own:1,code:String.raw`import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, GroupKFold, KFold, StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.svm import SVC

r = np.random.default_rng(0)

# 1. Чистый шум: ответ не связан с признаками, правильный результат 0.5
X, y = r.normal(size=(100, 3000)), np.tile([0, 1], 50)
cv = StratifiedKFold(5, shuffle=True, random_state=0)
chosen = SelectKBest(f_classif, k=20).fit_transform(X, y)          # отбор по всем данным
bad = cross_val_score(LogisticRegression(), chosen, y, cv=cv).mean()
good = cross_val_score(make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression()), X, y, cv=cv).mean()
print(f"Отбор до проверки: {bad:.2f}, отбор внутри проверки: {good:.2f}")

# 2. Группы: по 10 измерений одного пациента, диагноз случайный
patient = np.repeat(np.arange(60), 10)
centre = r.normal(size=(60, 8))[patient]
Xg = centre + r.normal(0, 0.3, (600, 8)); yg = r.integers(0, 2, 60)[patient]
rf = RandomForestClassifier(40, random_state=0)
print(f"Случайное деление: {cross_val_score(rf, Xg, yg, cv=KFold(5, shuffle=True, random_state=0)).mean():.2f}, "
      f"деление по пациентам: {cross_val_score(rf, Xg, yg, cv=GroupKFold(5), groups=patient).mean():.2f}")

# 3. Подбор настроек завышает оценку: 20 повторов на шуме
grid = {"C": [0.1, 1, 10], "gamma": [0.01, 0.1, 1]}
flat, nested = [], []
for s in range(20):
    q = np.random.default_rng(s); Xs, ys = q.normal(size=(60, 5)), np.tile([0, 1], 30)
    inner = StratifiedKFold(3, shuffle=True, random_state=s); outer = StratifiedKFold(4, shuffle=True, random_state=s + 100)
    search = GridSearchCV(SVC(), grid, cv=inner)
    flat.append(search.fit(Xs, ys).best_score_)
    nested.append(cross_val_score(search, Xs, ys, cv=outer).mean())
print(f"best_score_: {np.mean(flat):.2f}, вложенная проверка: {np.mean(nested):.2f}")`},

boot:{own:1,code:String.raw`import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

X, y = make_classification(3000, 15, n_informative=6, class_sep=0.7, flip_y=0.1, random_state=3)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=600, stratify=y, random_state=0)
a = RandomForestClassifier(200, min_samples_leaf=5, random_state=0).fit(X_train, y_train).predict_proba(X_test)[:, 1]
b = RandomForestClassifier(200, min_samples_leaf=25, random_state=0).fit(X_train, y_train).predict_proba(X_test)[:, 1]

r = np.random.default_rng(0); n = len(y_test); A, B = [], []
for _ in range(1000):
    i = r.integers(0, n, n)                       # одни и те же строки для обеих моделей
    if y_test[i].min() == y_test[i].max(): continue
    A.append(roc_auc_score(y_test[i], a[i])); B.append(roc_auc_score(y_test[i], b[i]))
A, B = np.array(A), np.array(B); D = A - B
ci = lambda v: "[{:.3f}; {:.3f}]".format(*np.quantile(v, [0.025, 0.975]))
print(f"A: {roc_auc_score(y_test, a):.3f} {ci(A)}")
print(f"B: {roc_auc_score(y_test, b):.3f} {ci(B)}")
print(f"A - B: {roc_auc_score(y_test, a) - roc_auc_score(y_test, b):+.3f} {ci(D)}")
print(f"Корреляция оценок: {np.corrcoef(A, B)[0, 1]:.2f}")
print(f"Ширина интервала разности: парная {np.ptp(np.quantile(D, [.025, .975])):.3f}, "
      f"если считать независимыми {np.ptp(np.quantile(A - r.permutation(B), [.025, .975])):.3f}")

# Проклятие победителя: 50 одинаковых моделей с настоящей точностью 0.80, тест на 500 примерах
acc = r.binomial(500, 0.80, size=(5000, 50)) / 500
print(f"\nЛучшая из 50 равных моделей показывает в среднем {acc.max(1).mean():.3f} при истинных 0.800")`,
task:{q:'Сколько примеров нужно в тесте, чтобы 95 % интервал для точности около 0,9 был не шире ±1 процентного пункта? Положите целое число в <code>n</code>. Полуширина интервала: 1,96 · √(p(1 − p) / n).',start:String.raw`import math
p, half = 0.9, 0.01
n = ...
print(n)`,check:String.raw`assert not isinstance(n, type(...)), "Выразите n из формулы полуширины"
assert 3457 <= n <= 3500, "Возведите формулу в квадрат: n = 1.96² · p(1 − p) / half², затем округлите вверх"`,sol:String.raw`import math
p, half = 0.9, 0.01
n = math.ceil(1.96 ** 2 * p * (1 - p) / half ** 2)
print(n)`}},

calib:{own:1,code:String.raw`import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB

X, y = make_classification(30000, 15, n_informative=5, n_redundant=8, weights=[0.95], flip_y=0.01, class_sep=0.8, random_state=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.4, stratify=y, random_state=0)

def ece(y, p, bins=15):                      # корзины с равным числом примеров
    parts = np.array_split(np.argsort(p), bins)
    return sum(len(i) * abs(y[i].mean() - p[i].mean()) for i in parts) / len(y)
def show(name, p):
    use = p > 100 / 2000                     # проверка стоит 100, пропуск 2000
    cost = use.sum() * 100 + ((~use) & (y_test == 1)).sum() * 2000
    print(f"{name:26} AUC {roc_auc_score(y_test, p):.3f}  log-loss {log_loss(y_test, p):.3f}  Брайер {brier_score_loss(y_test, p):.4f}  ECE {ece(y_test, p):.3f}  потери {cost // 1000} тыс.")

print("Доля редкого класса:", y_test.mean().round(3))
nb = GaussianNB().fit(X_train, y_train)
show("наивный Байес", nb.predict_proba(X_test)[:, 1])
for m in ["sigmoid", "isotonic"]:
    show("  + " + m, CalibratedClassifierCV(GaussianNB(), method=m, cv=5).fit(X_train, y_train).predict_proba(X_test)[:, 1])
show("логистическая", LogisticRegression(max_iter=1000).fit(X_train, y_train).predict_proba(X_test)[:, 1])
q = LogisticRegression(max_iter=1000, class_weight="balanced").fit(X_train, y_train).predict_proba(X_test)[:, 1]
show("логистическая, balanced", q)

# Возвращаем настоящую частоту: сдвиг логита на log(pi / (1 - pi))
pi = y_train.mean()
z = np.log(q / (1 - q)) + np.log(pi / (1 - pi))
show("  + поправка на частоту", 1 / (1 + np.exp(-z)))`},

conformal:{own:1,code:String.raw`import numpy as np
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor

r = np.random.default_rng(0)
def sample(n):
    x = r.uniform(0, 10, n)
    return x[:, None], x * np.sin(x) + r.normal(0, 0.2 + 0.25 * x)      # шум растёт вместе с x
X_train, y_train = sample(3000); X_cal, y_cal = sample(1000); X_test, y_test = sample(5000)
alpha = 0.1

def level(scores):                          # квантиль с поправкой на конечную выборку
    n = len(scores); return np.sort(scores)[int(np.ceil((n + 1) * (1 - alpha))) - 1]
def report(name, lo, hi):
    ok = (y_test >= lo) & (y_test <= hi); x = X_test[:, 0]
    print(f"{name:22} покрытие {ok.mean():.3f}  x<3: {ok[x < 3].mean():.2f}  x>7: {ok[x > 7].mean():.2f}  средняя ширина {np.mean(hi - lo):.2f}")

# 1. Обычный расщеплённый конформный интервал
m = RandomForestRegressor(200, min_samples_leaf=10, random_state=0, n_jobs=1).fit(X_train, y_train)
q = level(np.abs(y_cal - m.predict(X_cal)))
p = m.predict(X_test); report("постоянная ширина", p - q, p + q)

# 2. Квантильные модели сами по себе
fit = lambda a: GradientBoostingRegressor(loss="quantile", alpha=a, n_estimators=150, max_depth=3, random_state=0).fit(X_train, y_train)
lo, hi = fit(alpha / 2), fit(1 - alpha / 2)
report("квантильный бустинг", lo.predict(X_test), hi.predict(X_test))

# 3. CQR: квантильные модели плюс конформная поправка
q = level(np.maximum(lo.predict(X_cal) - y_cal, y_cal - hi.predict(X_cal)))
report("CQR", lo.predict(X_test) - q, hi.predict(X_test) + q)
print(f"Поправка CQR: {q:+.3f}")`,
task:{q:'Соберите конформные <b>множества классов</b>. Мера странности примера: 1 − вероятность верного класса. Найдите порог <code>q</code> по калибровочной части и матрицу <code>sets</code> (True, если класс попал в множество). Нужно покрытие не меньше 90 %.',start:String.raw`import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X + np.random.default_rng(0).normal(0, 6, X.shape)      # портим картинки шумом
X_train, X_rest, y_train, y_rest = train_test_split(X, y, test_size=0.6, random_state=0)
X_cal, X_test, y_cal, y_test = train_test_split(X_rest, y_rest, test_size=0.5, random_state=0)
m = LogisticRegression(C=0.01, max_iter=2000).fit(X_train, y_train)
P_cal, P = m.predict_proba(X_cal), m.predict_proba(X_test)

alpha, n = 0.1, len(y_cal)
scores = ...   # 1 - вероятность верного класса на калибровочной части
q = ...        # квантиль с номером ceil((n + 1) * (1 - alpha))
sets = ...     # какие классы проходят порог на тесте

print("точность:", round(m.score(X_test, y_test), 3))
print("покрытие:", sets[np.arange(len(y_test)), y_test].mean().round(3), "средний размер:", sets.sum(1).mean().round(2))`,check:String.raw`_s = np.sort(1 - P_cal[np.arange(n), y_cal]); _q = _s[int(np.ceil((n + 1) * 0.9)) - 1]
assert abs(float(q) - _q) < 0.01, "Порог другой. Отсортируйте scores и возьмите элемент ceil((n + 1) * 0.9) - 1"
assert np.shape(sets) == P.shape and (np.asarray(sets) == (1 - P <= q)).mean() > 0.999, "Класс входит в множество, если 1 - P <= q"`,sol:String.raw`import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X + np.random.default_rng(0).normal(0, 6, X.shape)
X_train, X_rest, y_train, y_rest = train_test_split(X, y, test_size=0.6, random_state=0)
X_cal, X_test, y_cal, y_test = train_test_split(X_rest, y_rest, test_size=0.5, random_state=0)
m = LogisticRegression(C=0.01, max_iter=2000).fit(X_train, y_train)
P_cal, P = m.predict_proba(X_cal), m.predict_proba(X_test)

alpha, n = 0.1, len(y_cal)
scores = 1 - P_cal[np.arange(n), y_cal]
q = np.sort(scores)[int(np.ceil((n + 1) * (1 - alpha))) - 1]
sets = 1 - P <= q

print("точность:", round(m.score(X_test, y_test), 3))
print("покрытие:", sets[np.arange(len(y_test)), y_test].mean().round(3), "средний размер:", sets.sum(1).mean().round(2))`}},

causal:{own:1,code:String.raw`import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold

r = np.random.default_rng(0); n = 8000
X = r.normal(size=(n, 4))
e = 1 / (1 + np.exp(-(X[:, 0] + 0.5 * X[:, 1])))         # активным чаще дают скидку
T = (r.random(n) < e).astype(int)
effect = 1 + X[:, 2]                                     # настоящий эффект у каждого свой
Y = 3 * X[:, 0] + X[:, 1] + effect * T + r.normal(0, 1, n)
print(f"Истинный средний эффект: {effect.mean():.2f}")
print(f"Наивная разность средних: {Y[T == 1].mean() - Y[T == 0].mean():.2f}")

# Перекрёстные оценки вспомогательных моделей: каждую строку предсказывает не видевшая её модель
mu0, mu1, ps = np.empty(n), np.empty(n), np.empty(n)
for tr, te in KFold(5, shuffle=True, random_state=0).split(X):
    ps[te] = LogisticRegression().fit(X[tr], T[tr]).predict_proba(X[te])[:, 1]
    for t, mu in [(0, mu0), (1, mu1)]:
        i = tr[T[tr] == t]
        mu[te] = RandomForestRegressor(60, min_samples_leaf=10, random_state=0).fit(X[i], Y[i]).predict(X[te])
ps = ps.clip(0.02, 0.98)

ipw = T * Y / ps - (1 - T) * Y / (1 - ps)
dr = mu1 - mu0 + T * (Y - mu1) / ps - (1 - T) * (Y - mu0) / (1 - ps)
for name, v in [("Веса IPW", ipw), ("Дважды робастная", dr)]:
    print(f"{name}: {v.mean():.2f} ± {1.96 * v.std() / n ** 0.5:.2f}")

# Кому давать скидку: ранжируем по индивидуальному эффекту
cate = RandomForestRegressor(200, min_samples_leaf=100, random_state=0).fit(X[:4000], dr[:4000]).predict(X[4000:])
true = effect[4000:]; k = np.argsort(-cate); m = len(k)
print(f"\nЭффект у лучших 20 %: {true[k[:m // 5]].mean():.2f}, у худших 20 %: {true[k[-m // 5:]].mean():.2f}")
by_y = np.argsort(-mu1[4000:])
print(f"Если выбирать по прогнозу Y, а не эффекта: {true[by_y[:m // 5]].mean():.2f}")`},

autograd:{own:1,code:String.raw`import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

class Tensor:
    def __init__(self, data, parents=(), back=None):
        self.data = np.asarray(data, float); self.grad = np.zeros_like(self.data)
        self.parents, self.back = parents, back
    def __matmul__(self, o):
        out = Tensor(self.data @ o.data, (self, o))
        def back(): self.grad += out.grad @ o.data.T; o.grad += self.data.T @ out.grad
        out.back = back; return out
    def __add__(self, o):                                   # o может быть вектором сдвига
        out = Tensor(self.data + o.data, (self, o))
        def back():
            self.grad += out.grad
            o.grad += out.grad if o.data.shape == out.grad.shape else out.grad.sum(0)
        out.back = back; return out
    def relu(self):
        out = Tensor(np.maximum(self.data, 0), (self,))
        def back(): self.grad += out.grad * (self.data > 0)
        out.back = back; return out
    def cross_entropy(self, y):
        z = self.data - self.data.max(1, keepdims=True); i = np.arange(len(y))
        logp = z - np.log(np.exp(z).sum(1, keepdims=True))
        out = Tensor(-logp[i, y].mean(), (self,))
        def back(): p = np.exp(logp); p[i, y] -= 1; self.grad += out.grad * p / len(y)
        out.back = back; return out
    def backward(self):
        order, seen = [], set()
        def visit(t):
            if id(t) not in seen: seen.add(id(t)); [visit(p) for p in t.parents]; order.append(t)
        visit(self); self.grad = np.ones_like(self.data)
        for t in reversed(order):
            if t.back: t.back()

r = np.random.default_rng(0)
X, y = load_digits(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X / 16, y, test_size=0.25, random_state=0)
sizes = [64, 64, 32, 10]
P = []
for a, b in zip(sizes, sizes[1:]): P += [Tensor(r.normal(0, np.sqrt(2 / a), (a, b))), Tensor(np.zeros(b))]
def net(X):
    h = Tensor(X)
    for k in range(0, len(P), 2):
        h = h @ P[k] + P[k + 1]
        if k < len(P) - 2: h = h.relu()
    return h

# Проверка градиента: сравниваем с численной производной
net(X_train[:20]).cross_entropy(y_train[:20]).backward()
w = P[0]; idx = (10, 3); eps = 1e-5; old = w.data[idx]; f = lambda: net(X_train[:20]).cross_entropy(y_train[:20]).data
w.data[idx] = old + eps; up = f(); w.data[idx] = old - eps; down = f(); w.data[idx] = old
print(f"градиент: наш {w.grad[idx]:+.8f}, численный {(up - down) / 2 / eps:+.8f}")

M = [np.zeros_like(p.data) for p in P]; V = [np.zeros_like(p.data) for p in P]; t = 0
for epoch in range(1, 31):
    for i in np.array_split(r.permutation(len(X_train)), 21):
        for p in P: p.grad[...] = 0
        loss = net(X_train[i]).cross_entropy(y_train[i]); loss.backward(); t += 1
        for p, m, v in zip(P, M, V):                        # AdamW: затухание весов отдельно от градиента
            m += 0.1 * (p.grad - m); v += 0.001 * (p.grad ** 2 - v)
            p.data -= 0.003 * (m / (1 - 0.9 ** t) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8) + 0.01 * p.data)
    if epoch in (1, 5, 30): print(f"эпоха {epoch:2}: потери {float(loss.data):.4f}, точность на тесте {(net(X_test).data.argmax(1) == y_test).mean():.3f}")`,
task:{q:'Напишите обратный проход для <code>tanh</code>. Производная: 1 − tanh²(x). Проверка сравнит вас с численным градиентом.',start:String.raw`import numpy as np

def tanh_forward(x):
    return np.tanh(x)

def tanh_backward(x, grad_out):
    """grad_out: градиент потерь по выходу. Верните градиент по входу x."""
    return ...

x = np.array([-2.0, 0.0, 0.5, 3.0])
print(tanh_backward(x, np.ones(4)))`,check:String.raw`import numpy as np
_x = np.linspace(-2, 2, 9); _g = np.arange(9.0); _e = 1e-6
_n = _g * (np.tanh(_x + _e) - np.tanh(_x - _e)) / (2 * _e)
_r = tanh_backward(_x, _g)
assert _r is not ..., "Замените многоточие формулой"
assert np.allclose(_r, _n, atol=1e-5), "Не сходится с численным градиентом. Не забыли умножить на grad_out?"`,sol:String.raw`import numpy as np

def tanh_forward(x):
    return np.tanh(x)

def tanh_backward(x, grad_out):
    return grad_out * (1 - np.tanh(x) ** 2)

x = np.array([-2.0, 0.0, 0.5, 3.0])
print(tanh_backward(x, np.ones(4)))`}},

transformer:{own:1,code:String.raw`import numpy as np

r = np.random.default_rng(0)
T, d, heads = 12, 64, 8; dh = d // heads
Wq, Wk, Wv, Wo = (r.normal(0, d ** -0.5, (d, d)) for _ in range(4))
x = r.normal(size=(T, d))

def softmax(a):
    a = np.exp(a - a.max(-1, keepdims=True)); return a / a.sum(-1, keepdims=True)
def rope(v, pos):                                  # вращаем пары координат на угол, зависящий от позиции
    f = 10000.0 ** (-np.arange(0, dh, 2) / dh); a = pos[:, None] * f
    c, s = np.cos(a), np.sin(a); out = np.empty_like(v)
    out[..., 0::2] = v[..., 0::2] * c - v[..., 1::2] * s
    out[..., 1::2] = v[..., 0::2] * s + v[..., 1::2] * c
    return out
split = lambda a: a.reshape(len(a), heads, dh).transpose(1, 0, 2)

def attention(x, pos, cache=None):
    q, k, v = rope(split(x @ Wq), pos), rope(split(x @ Wk), pos), split(x @ Wv)
    if cache is not None:
        if cache: k, v = np.concatenate([cache[0], k], 1), np.concatenate([cache[1], v], 1)
        cache[:] = [k, v]
    s = q @ k.transpose(0, 2, 1) / dh ** 0.5
    now, all_ = len(x), k.shape[1]
    s = np.where(np.arange(all_) > np.arange(all_ - now, all_)[:, None], -np.inf, s)   # будущее закрыто
    return (softmax(s) @ v).transpose(1, 0, 2).reshape(now, d) @ Wo

full = attention(x, np.arange(T))
cache = []; steps = np.vstack([attention(x[t:t + 1], np.array([t]), cache) for t in range(T)])
print(f"Кэш и полный проход расходятся на {np.abs(full - steps).max():.1e}")

y = x.copy(); y[8] += 5
print(f"Меняем токен 8: выходы 0-7 сдвинулись на {np.abs(attention(y, np.arange(T)) - full)[:8].max():.1e}")
print(f"RoPE зависит только от расстояния: {np.abs(attention(x, np.arange(T) + 100) - full).max():.1e}")

# Зачем делить на корень из размерности
for k in [8, 512]:
    s = r.normal(size=(2000, 16, k)) @ r.normal(size=(2000, k, 1))
    p = lambda a: softmax(a[..., 0]).max(-1).mean()
    print(f"размер {k:3}: наибольший вес без деления {p(s):.2f}, с делением {p(s / k ** 0.5):.2f}")

def kv_gb(layers, kv_heads, head_dim, tokens, batch=1, bytes_=2):
    return 2 * layers * kv_heads * head_dim * tokens * batch * bytes_ / 1e9
print(f"\nКэш на 32 000 токенов, 32 слоя, 32 головы по 128: {kv_gb(32, 32, 128, 32000):.1f} ГБ")
print(f"То же с 8 головами ключей и значений (GQA): {kv_gb(32, 8, 128, 32000):.1f} ГБ")`},

search:{own:1,code:String.raw`import numpy as np
from sklearn.cluster import KMeans

r = np.random.default_rng(0)
N, d, k = 20000, 32, 10
centres = r.normal(size=(200, d))
make = lambda n: (lambda v: v / np.linalg.norm(v, axis=1, keepdims=True))(centres[r.integers(0, 200, n)] + r.normal(0, 0.9, (n, d)))
base, queries = make(N).astype("float32"), make(200).astype("float32")

exact = np.argsort(-(queries @ base.T), axis=1)[:, :k]          # честный полный перебор

# IVF: делим базу на ячейки, смотрим только ближайшие nprobe
cells = KMeans(128, n_init=1, max_iter=15, random_state=0).fit(base)
lists = [np.flatnonzero(cells.labels_ == c) for c in range(128)]
order = np.argsort(-(queries @ cells.cluster_centers_.T), axis=1)
print("nprobe  просмотрено  полнота@10")
for probe in [1, 2, 4, 8, 16]:
    hit = seen = 0
    for i, q in enumerate(queries):
        cand = np.concatenate([lists[c] for c in order[i, :probe]]); seen += len(cand)
        top = cand[np.argsort(-(base[cand] @ q))[:k]]
        hit += len(np.intersect1d(top, exact[i]))
    print(f"{probe:6}  {seen / len(queries) / N:10.1%}  {hit / len(queries) / k:10.3f}")

# Качество порядка: NDCG и MRR
def ndcg(rel, k):
    rel = np.asarray(rel, float); w = 1 / np.log2(np.arange(2, k + 2))
    dcg = lambda a: ((2 ** a[:k] - 1) * w[:len(a[:k])]).sum()
    best = dcg(np.sort(rel)[::-1]); return dcg(rel) / best if best else 0.0
print("\nNDCG@5, лучший документ первый:  ", round(ndcg([3, 2, 0, 1, 0], 5), 3))
print("NDCG@5, лучший документ четвёртый:", round(ndcg([0, 2, 1, 3, 0], 5), 3))

# Слияние двух выдач по местам (RRF)
bm25, dense = ["д3", "д1", "д7", "д2"], ["д1", "д9", "д3", "д5"]
s = {}
for lst in (bm25, dense):
    for place, doc in enumerate(lst, 1): s[doc] = s.get(doc, 0) + 1 / (60 + place)
print("RRF:", sorted(s, key=s.get, reverse=True))`,
task:{q:'Напишите функцию <code>mrr(ranks)</code>. На входе места первого верного документа для каждого запроса, <code>None</code> — не найден. Верните среднее от 1 / место, ненайденные считаются нулём.',start:String.raw`def mrr(ranks):
    ...

print(mrr([1, 2, None, 4]))`,check:String.raw`_v = mrr([1, 2, None, 4])
assert _v is not None, "Функция ничего не вернула"
assert abs(_v - 0.4375) < 1e-9, "Для [1, 2, None, 4] должно быть (1 + 0.5 + 0 + 0.25) / 4 = 0.4375"
assert mrr([None, None]) == 0, "Если ничего не найдено, ответ 0"`,sol:String.raw`def mrr(ranks):
    return sum(1 / r if r else 0 for r in ranks) / len(ranks)

print(mrr([1, 2, None, 4]))`}},

drift:{own:1,code:String.raw`import numpy as np
from scipy.stats import ks_2samp
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.model_selection import cross_val_predict

r = np.random.default_rng(0)
truth = lambda X: 1 / (1 + np.exp(-(1.5 * X[:, 0] - X[:, 1] ** 2 + 0.5)))
def sample(n, shift=0.0, corr=0.0):
    z = r.normal(size=(n, 3)); X = z.copy()
    X[:, 1] += shift; X[:, 2] = corr * z[:, 0] + np.sqrt(1 - corr ** 2) * z[:, 2]
    return X, (r.random(n) < truth(X)).astype(int)
def psi(a, b, bins=10):
    e = np.quantile(a, np.linspace(0, 1, bins + 1)[1:-1])
    p, q = (np.bincount(np.searchsorted(e, v), minlength=bins) / len(v) + 1e-6 for v in (a, b))
    return ((p - q) * np.log(p / q)).sum()

X_old, y_old = sample(5000)
for name, kw in [("без изменений", {}), ("сдвиг признака 1", {"shift": 0.8}), ("новая связь 0 и 2", {"corr": 0.9})]:
    X_new, _ = sample(5000, **kw)
    Z, s = np.r_[X_old, X_new], np.r_[np.zeros(5000), np.ones(5000)]
    p = cross_val_predict(HistGradientBoostingClassifier(max_iter=60, random_state=0), Z, s, cv=5, method="predict_proba")[:, 1]
    print(f"{name:18} PSI {[round(float(psi(X_old[:, j], X_new[:, j])), 2) for j in range(3)]}  "
          f"min p KS {min(ks_2samp(X_old[:, j], X_new[:, j]).pvalue for j in range(3)):.2g}  AUC «старые или новые» {roc_auc_score(s, p):.2f}")

# Ковариатный сдвиг: взвешиваем старые примеры отношением плотностей
X_new, y_new = sample(5000, shift=0.8)
Z, s = np.r_[X_old, X_new], np.r_[np.zeros(5000), np.ones(5000)]
c = LogisticRegression().fit(Z, s).predict_proba(X_old)[:, 1]
w = (c / (1 - c)).clip(0, 20)
print(f"\nЭффективный размер выборки: {w.sum() ** 2 / (w ** 2).sum():.0f} из {len(w)}")
for name, sw in [("без весов", None), ("с весами", w)]:      # модель нарочно слишком простая
    m = LogisticRegression().fit(X_old, y_old, sample_weight=sw)
    print(f"{name}: log-loss на новых {log_loss(y_new, m.predict_proba(X_new)[:, 1]):.3f}")`},

ab:{own:1,code:String.raw`import numpy as np
from scipy.stats import norm

r = np.random.default_rng(0)

# 1. Сколько нужно людей, чтобы заметить рост конверсии с 5 % до 5.5 %
p1, p2 = 0.05, 0.055
z = norm.ppf(0.975) + norm.ppf(0.8)
print(f"Нужно на группу: {int(np.ceil(z ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p2 - p1) ** 2)):,}".replace(",", " "))

# 2. Подглядывание: разницы нет, но мы смотрим каждый день и останавливаемся при p < 0.05
sims, days, per_day = 20000, 20, 500
a, b = (r.binomial(per_day, 0.05, (sims, days)).cumsum(1) for _ in range(2))
n = per_day * np.arange(1, days + 1); pool = (a + b) / 2 / n
Z = np.abs(a - b) / n / np.sqrt(2 * pool * (1 - pool) / n)
print(f"Ложных побед: один взгляд в конце {(Z[:, -1] > 1.96).mean():.3f}, взгляд каждый день {(Z > 1.96).any(1).mean():.3f}")
# Граница Покока подобрана так, чтобы ошибка была 5 % при всех 20 взглядах
c = np.quantile(Z.max(1), 0.95)
a2, b2 = (r.binomial(per_day, 0.05, (sims, days)).cumsum(1) for _ in range(2)); pool = (a2 + b2) / 2 / n
Z2 = np.abs(a2 - b2) / n / np.sqrt(2 * pool * (1 - pool) / n)
print(f"С границей {c:.2f} вместо 1.96: {(Z2 > c).any(1).mean():.3f}")

# 3. CUPED: вычитаем то, что предсказуемо по прошлому
n = 20000; before = r.gamma(2, 50, 2 * n); t = np.repeat([0, 1], n)
y = 0.8 * before + r.normal(0, 40, 2 * n) + 3 * t
theta = np.cov(before, y)[0, 1] / before.var(); adj = y - theta * (before - before.mean())
for name, v in [("обычный", y), ("CUPED", adj)]:
    d = v[t == 1].mean() - v[t == 0].mean(); se = np.sqrt(v[t == 1].var() / n + v[t == 0].var() / n)
    print(f"{name:8} эффект {d:.2f} ± {1.96 * se:.2f}")
print(f"Дисперсия упала в {y.var() / adj.var():.1f} раза, как если бы людей было во столько же раз больше")

# 4. Перекос групп (SRM): ждали 50/50
got = np.array([50600, 49400]); chi = ((got - got.sum() / 2) ** 2 / (got.sum() / 2)).sum()
print(f"SRM для 50 600 и 49 400: p = {2 * norm.sf(chi ** 0.5):.5f}")`},

system:{own:1,code:String.raw`import numpy as np, pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.frozen import FrozenEstimator
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, log_loss
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# Поток платежей за 120 дней: у каждой карты своя история, мошенничество редкое
r = np.random.default_rng(5); n = 60000
df = pd.DataFrame({"day": np.sort(r.integers(0, 120, n)), "card": r.integers(0, 3000, n), "hour": r.integers(0, 24, n)})
usual = r.lognormal(3.5, 0.6, 3000)
df["amount"] = usual[df["card"]] * r.lognormal(0, 0.5, n)
z = -5.6 + 1.7 * np.log(df["amount"] / usual[df["card"]]).clip(0) * (1 + (df["hour"] < 6)) + 0.6 * (df["hour"] < 6) + 0.006 * df["day"]
df["fraud"] = (r.random(n) < 1 / (1 + np.exp(-z))).astype(int)

# Признаки только из прошлого этой карты: shift(1) убирает текущий платёж
g = df.groupby("card")["amount"]
df["mean_before"] = g.transform(lambda s: s.shift(1).expanding().mean())
df["ratio"] = df["amount"] / df["mean_before"]
df["n_before"] = df.groupby("card").cumcount()
feats = ["amount", "hour", "mean_before", "ratio", "n_before"]

# Деление по времени с зазором 7 дней: метка о мошенничестве приходит с опозданием
cut = lambda a, b: df[(df["day"] >= a) & (df["day"] < b)]
train, calib, test = cut(0, 70), cut(77, 92), cut(99, 120)
print("Размеры:", len(train), len(calib), len(test), "| доля мошенничества в тесте:", test["fraud"].mean().round(4))

base = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(train[feats].fillna(0), train["fraud"])
raw = HistGradientBoostingClassifier(max_iter=150, learning_rate=0.04, max_leaf_nodes=12, min_samples_leaf=100, l2_regularization=5, random_state=0).fit(train[feats], train["fraud"])
model = CalibratedClassifierCV(FrozenEstimator(raw), method="sigmoid").fit(calib[feats], calib["fraud"])

y, amt = test["fraud"].to_numpy(), test["amount"].to_numpy()
CHECK = 15                                            # цена ручной проверки
def money(p):                                         # проверяем, если ожидаемая потеря больше цены проверки
    use = p * amt > CHECK
    return amt[(~use) & (y == 1)].sum() + use.sum() * CHECK, use.mean()
print(f"Потери без системы: {amt[y == 1].sum():,.0f}".replace(",", " "))
for name, p in [("логистическая", base.predict_proba(test[feats].fillna(0))[:, 1]), ("бустинг", raw.predict_proba(test[feats])[:, 1]), ("бустинг + калибровка", model.predict_proba(test[feats])[:, 1])]:
    c, share = money(p)
    print(f"{name:21} PR-AUC {average_precision_score(y, p):.3f}  log-loss {log_loss(y, p):.4f}  проверяем {share:.1%}  потери {c:,.0f}".replace(",", " "))

# Интервал для экономии: бутстреп по картам, а не по платежам
p = model.predict_proba(test[feats])[:, 1]; use = p * amt > CHECK
gain = pd.Series(np.where(use & (y == 1), amt, 0) - use * CHECK).groupby(test["card"].to_numpy()).sum().to_numpy()
bs = [gain[r.integers(0, len(gain), len(gain))].sum() for _ in range(2000)]
print("Экономия: {:.0f}, 95 % интервал от {:.0f} до {:.0f}".format(gain.sum(), *np.quantile(bs, [0.025, 0.975])))`}
};
