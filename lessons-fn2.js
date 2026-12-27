// Уроки по функциям, часть 2: математика, SciPy, scikit-learn, PyTorch, прикладные темы. Формат описан в lessons-fn.js
// ---------- Математика и SciPy
FN('la','la-matrix','Действия с векторами и матрицами: полный список','Узнаете каждое действие, на котором держатся модели.',
'Вектор — список чисел одного объекта. Матрица — много таких списков или правило, как один вектор превратить в другой.',
['<code>a @ b</code> — насколько векторы похожи по направлению','<code>np.linalg.norm(a)</code> — длина','косинусная близость — похожесть без учёта длины','<code>A @ x</code> — слой нейросети и линейная модель'],
['Сравнивать тексты по длине вектора вместо угла','Путать a * b (поэлементно) и a @ b (одно число)'],
['Найдите косинусную близость векторов <code>a</code> и <code>b</code>. Ответ в <code>c</code>.','import numpy as np\na = np.array([1.0, 2.0, 2.0])\nb = np.array([2.0, 4.0, 4.0])\n\nc = 0\n\nprint(c)','assert abs(c - 1) < 1e-9, "a @ b, делённое на произведение длин"','import numpy as np\na = np.array([1.0, 2.0, 2.0])\nb = np.array([2.0, 4.0, 4.0])\n\nc = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\n\nprint(c)'],
[['Чему равно скалярное произведение перпендикулярных векторов?','0','1','−1','Угол 90°, косинус равен нулю.'],['Что такое норма L1?','Сумма модулей','Корень из суммы квадратов','Наибольший модуль','Корень из квадратов — это L2.'],['Когда у матрицы нет обратной?','Когда определитель равен 0','Когда она квадратная','Когда есть нули','Она теряет измерение, вернуть нечем.']],{'la-vectors':[0],'la-dot':[0],'la-matrix':[0,1]});
FN('sp-linalg','la-systems','Функции SciPy: линейная алгебра и разреженные матрицы','Решите большие системы и сэкономите память в сотни раз.',
'Разреженная матрица хранит только ненулевые клетки. Для таблицы «слова в текстах» это почти вся память.',
['<code>scipy.linalg.solve</code>, <code>cho_solve</code> — системы','<code>lu</code>, <code>qr</code>, <code>svd</code>, <code>eigh</code> — разложения','<code>sparse.csr_matrix(A)</code> — сжать','<code>sparse.linalg.svds</code> — первые компоненты большой матрицы'],
['Перевести большую разреженную матрицу в обычную через toarray: память кончится','Собирать csr по одной клетке: собирайте в lil или coo'],
['Сожмите матрицу в формат CSR (<code>S</code>) и найдите долю ненулевых клеток <code>d</code>.','import numpy as np\nfrom scipy import sparse\nA = np.zeros((100, 100))\nA[0, :50] = 1\n\nS = A\nd = 1\n\nprint(d)','from scipy import sparse\nassert sparse.issparse(S), "S = sparse.csr_matrix(A)"\nassert abs(d - 0.005) < 1e-12, "S.nnz делите на число всех клеток"','import numpy as np\nfrom scipy import sparse\nA = np.zeros((100, 100))\nA[0, :50] = 1\n\nS = sparse.csr_matrix(A)\nd = S.nnz / (S.shape[0] * S.shape[1])\n\nprint(d)'],
[['Для какой матрицы годится разложение Холецкого?','Симметричной положительной','Любой','Прямоугольной','Такова матрица ковариаций.'],['Что хранит CSR?','Ненулевые значения и их места','Все клетки','Только диагональ','Быстро берёт строки.'],['Чем хорош SVD?','Есть у любой матрицы','Только у квадратной','Не требует чисел','На нём держатся PCA и рекомендации.']],{'la-systems':[0,1,2,3]});
FN('sympy','ma-chain','Производные и интегралы: полные таблицы и SymPy','Возьмёте любую производную руками и проверите её программой.',
'SymPy решает как школьник на листке: не числом, а формулой.',
['<code>sp.symbols("x")</code> — буква','<code>sp.diff(f, x)</code> — производная','<code>sp.integrate</code>, <code>sp.solve</code>, <code>sp.simplify</code>','<code>sp.lambdify(x, f)</code> — формула в быструю функцию NumPy'],
['Писать 1/2 в формуле: получится дробь 0.5, берите sp.Rational(1, 2)','Забыть умножить на производную внутренней функции'],
['Найдите производную сигмоиды <code>f</code> и её значение в нуле: <code>v</code>.','import sympy as sp\nx = sp.symbols("x")\nf = 1 / (1 + sp.exp(-x))\n\nv = 0\n\nprint(v)','assert abs(float(v) - 0.25) < 1e-12, "sp.diff(f, x).subs(x, 0)"','import sympy as sp\nx = sp.symbols("x")\nf = 1 / (1 + sp.exp(-x))\n\nv = sp.diff(f, x).subs(x, 0)\n\nprint(v)'],
[['Производная ln x?','1/x','x','e^x','Поэтому у логарифма потери простой градиент.'],['Производная f(g(x))?','f′(g(x)) · g′(x)','f′(x) · g′(x)','f′(g(x))','Это цепное правило.'],['Какая производная у ReLU при x > 0?','1','0','x','При x < 0 она равна нулю.']],{'ma-derivative':[0,1,2],'ma-chain':[0]});
FN('sp-opt','ma-gradient','Функции SciPy: минимум, корни, интегралы','Найдёте лучшее значение любой функции.',
'Оптимизатор спускается с горы в тумане: щупает склон и идёт вниз. Куда придёт, зависит от старта.',
['<code>minimize(f, x0)</code> — минимум от старта x0','<code>differential_evolution</code> — глобальный минимум','<code>brentq</code> — корень на отрезке','<code>curve_fit</code> — подогнать кривую, <code>quad</code> — интеграл'],
['Искать максимум через minimize без минуса','Брать res вместо res.x','Верить результату, не посмотрев res.success'],
['Найдите x, при котором прибыль <code>profit</code> наибольшая. Ответ числом в <code>best</code>.','from scipy.optimize import minimize_scalar\nprofit = lambda x: -(x - 30) ** 2 + 500\n\nbest = 0\n\nprint(best)','assert abs(best - 30) < 1e-3, "minimize_scalar(lambda x: -profit(x)).x"','from scipy.optimize import minimize_scalar\nprofit = lambda x: -(x - 30) ** 2 + 500\n\nbest = minimize_scalar(lambda x: -profit(x)).x\n\nprint(best)'],
[['Как найти максимум через minimize?','Искать минимум −f','Поменять x0','Взять метод max','Гора вверх ногами станет ямой.'],['Что нужно brentq?','Разные знаки на концах отрезка','Производная','Матрица','Тогда корень точно внутри.'],['Чем опасен локальный минимум?','Рядом может быть яма глубже','Он не существует','Он медленный','Пробуйте несколько стартов.']],{'ma-derivative':[3],'ma-extremum':[0,1,2,3],'ma-gradient':[0]});
FN('sp-dist','ps-dist','Функции SciPy: вероятность и все распределения','Посчитаете шанс любого события.',
'Все распределения устроены одинаково: у каждого те же методы. Выучите один раз — умеете все.',
['<code>norm.cdf(x)</code> — шанс получить не больше x','<code>norm.sf(x)</code> — шанс больше x','<code>norm.ppf(0.95)</code> — граница, ниже которой 95 %','<code>rvs</code> — случайные числа, <code>fit</code> — подогнать'],
['scale у экспоненциального — это среднее, а не частота','pdf — это не вероятность, она бывает больше 1'],
['Рост: среднее 175, отклонение 7. Какая доля людей выше 189? Ответ в <code>p</code>.','from scipy.stats import norm\n\np = 0\n\nprint(p)','assert abs(p - 0.02275) < 1e-4, "norm.sf(189, loc=175, scale=7)"','from scipy.stats import norm\n\np = norm.sf(189, loc=175, scale=7)\n\nprint(p)'],
[['Что даёт ppf(0.5) у нормального?','Середину','Вершину','Разброс','Половина значений ниже.'],['Каким распределением описать число успехов из n?','Биномиальным','Экспоненциальным','Равномерным','Каждая попытка — успех или нет.'],['Чему равно sf(x)?','1 − cdf(x)','cdf(x)','pdf(x)','На хвостах sf точнее вычитания.']],{'ps-prob':[0],'ps-dist':[0,1,2]});
FN('sp-desc','ps-stats','Функции SciPy: описание данных и связь величин','Опишете выборку и измерите любую связь.',
'Среднее — это где, разброс — насколько по-разному, корреляция — ходят ли вместе.',
['<code>stats.describe</code>, <code>skew</code>, <code>kurtosis</code>, <code>iqr</code>','<code>pearsonr</code> — прямая связь','<code>spearmanr</code> — связь по порядку, не боится выбросов','<code>linregress</code> — прямая с проверкой'],
['Корреляция не доказывает причину','Пирсон около нуля не значит «связи нет»: она может быть кривой'],
['Связь растёт, но не по прямой. Найдите коэффициент, который это увидит полностью: <code>r</code>.','import numpy as np\nfrom scipy import stats\nx = np.arange(1, 11)\ny = x ** 5\n\nr = stats.pearsonr(x, y)[0]\n\nprint(r)','assert abs(r - 1) < 1e-9, "stats.spearmanr(x, y)[0] сравнивает порядок"','import numpy as np\nfrom scipy import stats\nx = np.arange(1, 11)\ny = x ** 5\n\nr = stats.spearmanr(x, y)[0]\n\nprint(r)'],
[['Что значит skew больше 0?','Длинный хвост справа','Длинный хвост слева','Нет разброса','Так выглядят доходы.'],['Какая связь не боится выбросов?','Спирмена','Пирсона','Никакая','Она смотрит только на места.'],['Что такое IQR?','Расстояние между четвертями','Среднее','Наибольшее','В нём средняя половина данных.']],{'ps-stats':[0,1,2]});
FN('sp-test','ps-test','Функции SciPy: все статистические проверки','Выберете верную проверку для любого вопроса.',
'Проверка отвечает: насколько удивителен такой результат, если на самом деле разницы нет.',
['<code>ttest_ind(a, b, equal_var=False)</code> — средние','<code>mannwhitneyu</code> — без нормальности','<code>chi2_contingency</code> — доли и таблицы','<code>bootstrap</code>, <code>permutation_test</code> — для любой меры'],
['p = 0,03 — это не «шанс, что гипотеза верна»','Двадцать проверок без поправки: одна «сработает» случайно','Парные данные проверять как независимые'],
['Посетили и купили: A — 1000 и 100, B — 1000 и 135. Найдите p-значение <code>p</code> проверкой хи-квадрат.','from scipy.stats import chi2_contingency\n\np = 1\n\nprint(p)','from scipy.stats import chi2_contingency\nassert abs(p - chi2_contingency([[100, 900], [135, 865]])[1]) < 1e-9, "Таблица: купили и не купили для каждой группы"','from scipy.stats import chi2_contingency\n\ntable = [[100, 900], [135, 865]]\np = chi2_contingency(table)[1]\n\nprint(p)'],
[['Одни и те же люди до и после. Какая проверка?','ttest_rel','ttest_ind','chi2_contingency','Данные парные.'],['Что делать при 20 проверках?','Поправку на множественность','Взять наименьшее p','Удвоить выборку','false_discovery_control или Холм.'],['Что даёт бутстреп?','Доверительный интервал для любой меры','Больше данных','Нормальность','Выборку много раз берут из неё же.']],{'ps-test':[0,1,2,3,4,5]});
// ---------- scikit-learn
FN('sk-data','data','Функции scikit-learn: данные, признаки, разбиения','Подготовите числа, категории и пропуски к обучению.',
'У всех преобразований одна схема: fit запоминает, transform применяет. Запоминать можно только на обучении.',
['<code>StandardScaler</code>, <code>MinMaxScaler</code>, <code>RobustScaler</code>','<code>OneHotEncoder(handle_unknown="ignore")</code>','<code>SimpleImputer</code>','<code>train_test_split(..., stratify=y)</code>, <code>GroupKFold</code>, <code>TimeSeriesSplit</code>'],
['fit на всех данных: утечка из теста','fit_transform на тесте вместо transform','Один человек и в обучении, и в тесте: нужен GroupKFold'],
['Приведите числа к среднему 0 и отклонению 1. Запоминайте только обучение: <code>A</code> и <code>B</code>.','import numpy as np\nfrom sklearn.preprocessing import StandardScaler\ntrain = np.array([[1.0], [2.0], [3.0]])\ntest = np.array([[4.0]])\n\nA, B = train, test\n\nprint(A, B)','import numpy as np\nassert abs(A.mean()) < 1e-9 and abs(A.std() - 1) < 1e-9, "sc.fit_transform(train)"\nassert abs(B[0, 0] - 2.449489743) < 1e-6, "Для теста только sc.transform(test)"','import numpy as np\nfrom sklearn.preprocessing import StandardScaler\ntrain = np.array([[1.0], [2.0], [3.0]])\ntest = np.array([[4.0]])\n\nsc = StandardScaler()\nA = sc.fit_transform(train)\nB = sc.transform(test)\n\nprint(A, B)'],
[['На чём вызывать fit?','Только на обучении','На всех данных','На тесте','Тест должен быть незнакомым.'],['Что делает stratify=y?','Сохраняет доли классов','Перемешивает','Сортирует','Важно для редкого класса.'],['Чем делить данные по времени?','TimeSeriesSplit','KFold с shuffle','ShuffleSplit','Проверять нужно на будущем.']],{'data':[0,1,2,3,4],'split':[0]});
FN('sk-reg','regular','Функции scikit-learn: все модели и меры для чисел','Предскажете число и выберете верную меру ошибки.',
'Начните с Ridge. Остальные модели — ответы на вопросы: а если выбросы, а если признаков тысячи, а если связь кривая.',
['<code>Ridge</code>, <code>Lasso</code>, <code>ElasticNet</code>','<code>HuberRegressor</code> — выбросы, <code>PoissonRegressor</code> — счётчики','<code>mean_absolute_error</code>, <code>root_mean_squared_error</code>, <code>r2_score</code>','<code>SGDRegressor</code> — данные не влезают в память'],
['Штрафовать признаки без масштабирования','MAPE при ответах около нуля: ошибка взлетает'],
['Обучите <code>Lasso</code> с alpha=0.1 и посчитайте, сколько весов не равно нулю: <code>k</code>.','import numpy as np\nfrom sklearn.linear_model import Lasso\nrng = np.random.default_rng(0)\nX = rng.normal(size=(100, 5))\ny = 3 * X[:, 0] - 2 * X[:, 1]\n\nk = 5\n\nprint(k)','assert k == 2, "m = Lasso(alpha=0.1).fit(X, y), затем (m.coef_ != 0).sum()"','import numpy as np\nfrom sklearn.linear_model import Lasso\nrng = np.random.default_rng(0)\nX = rng.normal(size=(100, 5))\ny = 3 * X[:, 0] - 2 * X[:, 1]\n\nm = Lasso(alpha=0.1).fit(X, y)\nk = (m.coef_ != 0).sum()\n\nprint(k)'],
[['Кто обнуляет веса?','Lasso','Ridge','Обычная регрессия','L1 отбирает признаки.'],['Что при R² = 0?','Модель не лучше среднего','Идеальный прогноз','Ошибка в коде','Бывает и меньше нуля.'],['Какая мера спокойнее к выбросам?','MAE','MSE','RMSE','Квадрат раздувает большую ошибку.']],{'regression':[0,1,2],'gradient':[0,1,2],'regular':[0,1]});
FN('sk-clf','svm','Функции scikit-learn: все модели для классов','Выберете классификатор и поймёте каждую его настройку.',
'Логистическая регрессия — прямая граница, дерево — вопросы «да или нет», соседи — спроси похожих, SVM — самая широкая полоса между классами.',
['<code>LogisticRegression(C=1.0)</code> — основа для сравнения','<code>DecisionTreeClassifier(max_depth=5)</code>','<code>KNeighborsClassifier</code>, <code>SVC(kernel="rbf")</code>','<code>predict_proba</code> и <code>decision_function</code> — уверенность'],
['Соседи и SVM без масштабирования','Дерево без max_depth выучит всё наизусть'],
['Обучите дерево глубины 2 и найдите его точность на тесте: <code>acc</code>.','from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.tree import DecisionTreeClassifier\nX, y = load_iris(return_X_y=True)\nA, B, a, b = train_test_split(X, y, random_state=0, stratify=y)\n\nacc = 0\n\nprint(acc)','assert 0.85 < acc <= 1, "DecisionTreeClassifier(max_depth=2, random_state=0).fit(A, a).score(B, b)"','from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.tree import DecisionTreeClassifier\nX, y = load_iris(return_X_y=True)\nA, B, a, b = train_test_split(X, y, random_state=0, stratify=y)\n\nacc = DecisionTreeClassifier(max_depth=2, random_state=0).fit(A, a).score(B, b)\n\nprint(acc)'],
[['Что значит маленький C в LogisticRegression?','Сильную регуляризацию','Слабую регуляризацию','Мало классов','C — обратная сила штрафа.'],['Кому не нужно масштабирование?','Дереву','Соседям','SVM','Дерево сравнивает каждый признак отдельно.'],['Что изменит большое gamma в RBF?','Граница станет извилистой','Граница станет прямой','Ничего','Растёт риск переобучения.']],{'logistic':[0,1],'svm':[0,1],'trees':[0,1]});
FN('sk-metric','calibration','Функции scikit-learn: все меры качества и калибровка','Подберёте меру под цену ошибки.',
'Точность — сколько из найденных верны. Полнота — сколько верных нашли. Одна растёт — другая обычно падает.',
['<code>precision_score</code>, <code>recall_score</code>, <code>f1_score</code>','<code>roc_auc_score</code>, <code>average_precision_score</code> — по вероятностям','<code>confusion_matrix</code>, <code>classification_report</code>','<code>CalibratedClassifierCV</code>, <code>brier_score_loss</code>'],
['Доля верных при редком классе: 99 % ничего не значат','Передать в roc_auc классы вместо вероятностей','Порог 0,5 не священен: подберите его'],
['Найдите полноту <code>r</code> при пороге 0,3.','import numpy as np\nfrom sklearn.metrics import recall_score\ny = np.array([1, 1, 1, 0, 0, 0])\np = np.array([0.9, 0.4, 0.2, 0.35, 0.1, 0.05])\n\nr = recall_score(y, p >= 0.5)\n\nprint(r)','assert abs(r - 2 / 3) < 1e-9, "Замените порог: p >= 0.3"','import numpy as np\nfrom sklearn.metrics import recall_score\ny = np.array([1, 1, 1, 0, 0, 0])\np = np.array([0.9, 0.4, 0.2, 0.35, 0.1, 0.05])\n\nr = recall_score(y, p >= 0.3)\n\nprint(r)'],
[['Пропустить болезнь опаснее ложной тревоги. Что важнее?','Полнота','Точность','Доля верных','Нужно найти всех больных.'],['Что лучше для очень редкого класса?','Average precision','Accuracy','R²','Она не замечает море верных нулей.'],['Модель говорит 80 %. Когда она откалибрована?','Если из таких случаев сбывается 80 %','Если точность 80 %','Всегда','Проверяют calibration_curve.']],{'metrics':[0,1],'calibration':[0,1]});
FN('sk-pipe','prep','Функции scikit-learn: проверка, подбор, конвейер, ансамбли','Соберёте всё в одну модель без утечек.',
'Конвейер — сборочная линия: данные входят с одного конца, прогноз выходит с другого, и порядок не перепутать.',
['<code>make_pipeline(StandardScaler(), Ridge())</code>','<code>ColumnTransformer</code> — числам своё, категориям своё','<code>cross_val_score</code>, <code>cross_validate</code>','<code>RandomizedSearchCV</code>, <code>HalvingGridSearchCV</code>; <code>RandomForest</code>, <code>Stacking</code>'],
['Масштабировать до кросс-валидации: утечка, нужен конвейер','Забыть имя шага в сетке: ridge__alpha'],
['Соберите конвейер: масштаб и Ridge. Подберите alpha из 0.1, 1, 10. Лучшую alpha запишите в <code>a</code>.','from sklearn.datasets import load_diabetes\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import Ridge\nfrom sklearn.model_selection import GridSearchCV\nX, y = load_diabetes(return_X_y=True)\n\na = None\n\nprint(a)','from sklearn.model_selection import GridSearchCV as G\nfrom sklearn.pipeline import make_pipeline as M\nfrom sklearn.preprocessing import StandardScaler as S\nfrom sklearn.linear_model import Ridge as R\nassert a == G(M(S(), R()), {"ridge__alpha": [0.1, 1, 10]}).fit(X, y).best_params_["ridge__alpha"], "GridSearchCV(конвейер, {\'ridge__alpha\': [0.1, 1, 10]}).fit(X, y).best_params_"','from sklearn.datasets import load_diabetes\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import Ridge\nfrom sklearn.model_selection import GridSearchCV\nX, y = load_diabetes(return_X_y=True)\n\nm = make_pipeline(StandardScaler(), Ridge())\ng = GridSearchCV(m, {"ridge__alpha": [0.1, 1, 10]}).fit(X, y)\na = g.best_params_["ridge__alpha"]\n\nprint(a)'],
[['Зачем конвейер в кросс-валидации?','Подготовка учится только на обучающей части','Он ускоряет расчёт','Без него нет графиков','Так нет утечки.'],['Чем случайный поиск лучше сетки?','Больше разных значений за то же время','Находит точный лучший ответ','Не требует данных','Большая часть настроек мало влияет.'],['Что делает стекинг?','Учит модель на прогнозах других','Усредняет данные','Удаляет признаки','Прогнозы берут из кросс-валидации.']],{'validation':[0,1],'prep':[0,1]});
FN('boost','interpret','Бустинг, Optuna, SHAP: все настройки','Настроите сильнейшую модель для таблиц и объясните её.',
'Бустинг — ученик, который каждый раз исправляет ошибки прошлой попытки. SHAP делит заслугу между признаками, как премию между игроками.',
['<code>learning_rate</code> меньше, деревьев больше, ранняя остановка','<code>num_leaves</code>, <code>max_depth</code>, <code>min_child_samples</code> — сложность','<code>subsample</code>, <code>colsample_bytree</code> — случайность','<code>permutation_importance</code>, SHAP — объяснения'],
['Ранняя остановка по тесту: нужна отдельная проверочная часть','Важность признака — не причина'],
['В браузере работает бустинг scikit-learn. Обучите его с шагом 0.1 и ранней остановкой, число деревьев запишите в <code>n</code>.','from sklearn.datasets import load_breast_cancer\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nX, y = load_breast_cancer(return_X_y=True)\n\nn = 0\n\nprint(n)','assert 5 < n < 300, "HistGradientBoostingClassifier(learning_rate=0.1, max_iter=300, early_stopping=True, random_state=0), после fit смотрите n_iter_"','from sklearn.datasets import load_breast_cancer\nfrom sklearn.ensemble import HistGradientBoostingClassifier\nX, y = load_breast_cancer(return_X_y=True)\n\nm = HistGradientBoostingClassifier(learning_rate=0.1, max_iter=300, early_stopping=True, random_state=0).fit(X, y)\nn = m.n_iter_\n\nprint(n)'],
[['Уменьшили learning_rate. Что с деревьями?','Нужно больше','Нужно меньше','Без разницы','Шаг меньше — шагов больше.'],['Кто сам работает с категориями?','CatBoost','Только нейросеть','Никто','LightGBM тоже умеет, если указать.'],['Сумма SHAP-значений и среднего равна…','Прогнозу модели','Единице','Точности','Поэтому вклад видно точно.']],{'boosting':[0,1,2,3],'interpret':[0,1,2]});
FN('sk-unsup','anomaly','Функции scikit-learn: группы, сжатие, аномалии','Найдёте структуру там, где нет ответов.',
'Без ответов спрашивают три вещи: кто на кого похож, что здесь главное и кто выбивается.',
['<code>KMeans</code>, <code>DBSCAN</code>, <code>HDBSCAN</code>, <code>GaussianMixture</code>','<code>silhouette_score</code> — чёткость групп','<code>PCA(0.95)</code>, <code>TSNE</code>, <code>NMF</code>','<code>IsolationForest</code>, <code>LocalOutlierFactor</code>'],
['Кластеризовать без масштабирования','Читать расстояния между островами t-SNE: они ничего не значат'],
['Сколько групп в данных? Переберите k от 2 до 6 и выберите лучшее по силуэту: <code>best</code>.','from sklearn.datasets import make_blobs\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\nX, _ = make_blobs(300, centers=[[0, 0], [8, 0], [0, 8], [8, 8]], random_state=0)\n\nbest = 2\n\nprint(best)','assert best == 4, "max(range(2, 7), key=...) с silhouette_score"','from sklearn.datasets import make_blobs\nfrom sklearn.cluster import KMeans\nfrom sklearn.metrics import silhouette_score\nX, _ = make_blobs(300, centers=[[0, 0], [8, 0], [0, 8], [8, 8]], random_state=0)\n\nq = {k: silhouette_score(X, KMeans(k, n_init=10, random_state=0).fit_predict(X)) for k in range(2, 7)}\nbest = max(q, key=q.get)\n\nprint(q, best)'],
[['Кто сам находит число групп?','DBSCAN','KMeans','GaussianMixture','Он ищет плотные места.'],['Что значит PCA(0.95)?','Оставить 95 % разброса','Взять 95 компонент','Взять 95 % строк','Число компонент выберется само.'],['Как IsolationForest находит странное?','Его легко отделить случайными разрезами','Оно далеко от среднего','По ответам','Обычную точку отделять долго.']],{'clusters':[0,1],'pca':[0,1,2],'anomaly':[0]});
// ---------- PyTorch
FN('t-tensor','backprop','Функции PyTorch: создать тензор и изменить форму','Соберёте данные для сети и не запутаетесь в размерах.',
'Тензор — массив NumPy, который умеет считать на видеокарте и помнить, как его получили.',
['<code>torch.tensor</code>, <code>zeros</code>, <code>randn</code>, <code>arange</code>','<code>.to("cuda")</code>, <code>.float()</code>, <code>.item()</code>','<code>view</code>, <code>reshape</code>, <code>permute</code>, <code>unsqueeze</code>, <code>squeeze</code>','<code>cat</code>, <code>stack</code>, <code>split</code>, <code>chunk</code>'],
['Модель на видеокарте, данные на процессоре: ошибка','view после permute: сначала contiguous или берите reshape','torch.from_numpy делит память с массивом'],
['PyTorch в браузере не запускается, а размеры те же, что в NumPy. Сделайте из 4 картинок 28×28 вход сети (4, 1, 28, 28): <code>y</code>.','import numpy as np\nx = np.zeros((4, 28, 28))\n\ny = x\n\nprint(y.shape)','assert y.shape == (4, 1, 28, 28), "x[:, None]; в PyTorch это x.unsqueeze(1)"','import numpy as np\nx = np.zeros((4, 28, 28))\n\ny = x[:, None]          # в PyTorch: x.unsqueeze(1)\n\nprint(y.shape)'],
[['Что делает x.unsqueeze(0)?','Добавляет ось спереди','Удаляет ось','Обнуляет','Так одна картинка становится пачкой.'],['Как получить обычное число из тензора?','x.item()','x.number()','float[x]','Только для тензора из одного элемента.'],['Чем permute отличается от reshape?','Переставляет оси вместе с данными','Ничем','Работает только с двумя осями','reshape просто режет ряд иначе.']],{'backprop':[0,1,2,3]});
FN('t-math','backprop','Функции PyTorch: выбор, математика, итоги','Посчитаете всё, что нужно внутри модели.',
'Почти всё зовётся как в NumPy, только axis называется dim.',
['<code>gather</code> — взять ответ нужного класса','<code>masked_fill</code> — закрыть будущее во внимании','<code>topk</code>, <code>argmax(dim=1)</code> — лучшие варианты','<code>logsumexp</code> — без переполнения; <code>clamp</code> — границы'],
['max(dim=1) возвращает пару: значения и номера','Методы с подчёркиванием (add_) меняют тензор на месте'],
['Повторите <code>gather</code> в NumPy: средняя потеря — минус логарифм вероятности верного класса. Ответ в <code>loss</code>.','import numpy as np\nP = np.array([[0.7, 0.2, 0.1], [0.1, 0.8, 0.1]])\ny = np.array([0, 1])\n\nloss = 0\n\nprint(loss)','import numpy as np\nassert abs(loss + np.log([.7, .8]).mean()) < 1e-9, "np.take_along_axis(P, y[:, None], 1), затем -log и среднее"','import numpy as np\nP = np.array([[0.7, 0.2, 0.1], [0.1, 0.8, 0.1]])\ny = np.array([0, 1])\n\np = np.take_along_axis(P, y[:, None], axis=1)   # в PyTorch: P.gather(1, y[:, None])\nloss = -np.log(p).mean()\n\nprint(loss)'],
[['Что вернёт x.max(dim=1)?','Значения и их номера','Одно число','Только номера','Только номера даёт argmax.'],['Зачем logsumexp?','Чтобы экспонента не ушла в бесконечность','Для скорости','Чтобы убрать пропуски','Сначала вычитается максимум.'],['Что значит add_?','Меняет тензор на месте','Складывает строки','Личный метод','С градиентами осторожно.']],{'backprop':[4,5,6]});
FN('t-grad','backprop','Функции PyTorch: матрицы и градиенты','Поймёте, как сеть сама считает производные.',
'PyTorch записывает каждое действие на плёнку. backward проматывает плёнку назад и считает производные.',
['<code>requires_grad=True</code>, <code>loss.backward()</code>, <code>w.grad</code>','<code>with torch.no_grad():</code> — без записи','<code>x.detach()</code> — отрезать от плёнки','<code>torch.func.grad</code>, <code>vmap</code>, <code>jacrev</code>'],
['Забыть zero_grad: градиенты складываются','loss вместо loss.item() в списке: память растёт'],
['Сделайте шаг спуска руками. Потеря (w·x − y)², шаг 0.1. Новый вес запишите в <code>w</code>.','x, y = 2.0, 6.0\nw = 1.0\n\n# градиент и шаг\n\nprint(w)','assert abs(w - 2.6) < 1e-9, "Градиент 2 * (w * x - y) * x = -16, шаг w -= 0.1 * градиент"','x, y = 2.0, 6.0\nw = 1.0\n\ng = 2 * (w * x - y) * x   # это посчитал бы loss.backward()\nw = w - 0.1 * g\n\nprint(w)'],
[['Что будет без zero_grad?','Градиенты сложатся с прошлыми','Ничего','Ошибка','Иногда этим пользуются намеренно.'],['Когда нужен no_grad?','При проверке и прогнозе','При обучении','Всегда','Экономит память и время.'],['Что хранит w.grad?','Производную потери по w','Новый вес','Ошибку','Оптимизатор вычтет её, умножив на шаг.']],{'backprop':[7,8,9]});
FN('t-module','neural','Функции PyTorch: модель, слои и данные','Соберёте свою сеть и загрузчик данных.',
'nn.Module — коробка: внутри слои, снаружи одна кнопка forward.',
['<code>class Net(nn.Module)</code> с <code>__init__</code> и <code>forward</code>','<code>model.train()</code> и <code>model.eval()</code>','<code>state_dict()</code> — сохранить веса','<code>Dataset</code> и <code>DataLoader(batch_size=32, shuffle=True)</code>'],
['Слои в обычном списке не видны модели: нужен nn.ModuleList','Забыть eval(): dropout продолжит выключать нейроны'],
['Сколько весов в сети Linear(784, 128) → Linear(128, 10)? Ответ числом в <code>n</code>.','n = 0\n\nprint(n)','assert n == 784 * 128 + 128 + 128 * 10 + 10, "Вход × выход плюс сдвиг на каждый выход"','n = (784 * 128 + 128) + (128 * 10 + 10)\n\nprint(n)'],
[['Что меняет model.eval()?','Поведение dropout и batchnorm','Отключает градиенты','Удаляет слои','Градиенты отключает no_grad.'],['Что вернёт DataLoader?','Пачки по очереди','Всю таблицу','Одну строку','Перемешивание — shuffle=True.'],['Что лучше сохранять?','state_dict','Саму модель целиком','Только потерю','Веса не зависят от кода файла.']],{'backprop':[10,11],'neural':[0,3]});
FN('t-loss','neural','Функции PyTorch: все активации и потери','Поставите верный выход и верную потерю.',
'Потеря — судья: говорит сети, насколько она ошиблась. Для каждой задачи свой судья.',
['<code>CrossEntropyLoss</code> — один класс из многих','<code>BCEWithLogitsLoss</code> — да или нет, много меток','<code>MSELoss</code>, <code>L1Loss</code>, <code>HuberLoss</code> — число','<code>ReLU</code>, <code>GELU</code>, <code>SiLU</code> — внутри сети'],
['Softmax перед CrossEntropyLoss: он уже внутри','Сигмоида перед BCEWithLogitsLoss'],
['Напишите softmax для выходов <code>z</code> так, чтобы он не переполнялся. Ответ в <code>p</code>.','import numpy as np\nz = np.array([1000.0, 1001.0, 1002.0])\n\np = np.exp(z) / np.exp(z).sum()\n\nprint(p)','import numpy as np\nassert np.isfinite(p).all(), "Сначала вычтите максимум: z - z.max()"\nassert abs(p.sum() - 1) < 1e-9 and abs(p[2] - 0.66524096) < 1e-6, "Проверьте формулу"','import numpy as np\nz = np.array([1000.0, 1001.0, 1002.0])\n\ne = np.exp(z - z.max())\np = e / e.sum()\n\nprint(p)'],
[['Что подавать в CrossEntropyLoss?','Сырые выходы сети','Вероятности после softmax','Номера классов дважды','softmax внутри неё.'],['Потеря для выбросов в числах?','HuberLoss','MSELoss','CrossEntropyLoss','Вдали она растёт по прямой.'],['Чем GELU отличается от ReLU?','Плавная около нуля','Всегда положительна','Не имеет производной','Её используют трансформеры.']],{'neural':[1,2]});
FN('t-train','training','Функции PyTorch: оптимизаторы, расписания, нормировка','Обучите глубокую сеть быстро и устойчиво.',
'Оптимизатор решает, куда шагнуть, расписание — как широко, нормировка держит числа в разумных пределах.',
['<code>AdamW(lr=1e-3, weight_decay=0.01)</code> — начните с него','<code>OneCycleLR</code>, <code>CosineAnnealingLR</code>','<code>BatchNorm2d</code>, <code>LayerNorm</code>, <code>Dropout</code>','<code>autocast</code>, <code>clip_grad_norm_</code>, <code>torch.compile</code>'],
['scheduler.step() до optimizer.step()','Слишком большой шаг: потеря nan'],
['Постройте косинусное расписание: шаг падает от 1 до 0 за 5 эпох (номера 0…5). Массив <code>lr</code>.','import numpy as np\ne = np.arange(6)\n\nlr = np.ones(6)\n\nprint(lr)','import numpy as np\nassert np.allclose(lr, (1 + np.cos(np.pi * np.arange(6) / 5)) / 2), "(1 + cos(π · e / 5)) / 2"','import numpy as np\ne = np.arange(6)\n\nlr = (1 + np.cos(np.pi * e / 5)) / 2\n\nprint(lr.round(3))'],
[['Чем AdamW отличается от Adam?','Веса уменьшаются отдельно от градиента','Он без шага','Он медленнее','Поэтому штраф работает честно.'],['Зачем clip_grad_norm_?','Не дать градиенту взорваться','Ускорить','Обнулить веса','Длинный градиент укорачивают.'],['Что нормирует LayerNorm?','Каждый пример отдельно','Всю пачку','Веса','Поэтому не зависит от размера пачки.']],{'training':[0,1,2,3,4]});
FN('t-conv','cnn','Функции PyTorch и torchvision: изображения','Соберёте сеть для картинок и расширите данные.',
'Свёртка — лупа, которая едет по картинке и везде ищет один и тот же узор.',
['<code>Conv2d(3, 16, 3, padding=1)</code>, <code>MaxPool2d(2)</code>, <code>AdaptiveAvgPool2d(1)</code>','<code>v2.RandomHorizontalFlip</code>, <code>v2.Normalize</code>','<code>models.resnet18(weights="DEFAULT")</code>','<code>ops.nms</code>, <code>ops.box_iou</code> — рамки'],
['Расширять проверочные картинки случайными преобразованиями','Отражать картинки, где сторона важна: цифры, буквы'],
['Картинка 32×32, свёртка с ядром 5, краем 2, шагом 2. Какая сторона выйдет? Ответ в <code>out</code>.','n, k, p, s = 32, 5, 2, 2\n\nout = n\n\nprint(out)','assert out == 16, "(n + 2p - k) // s + 1"','n, k, p, s = 32, 5, 2, 2\n\nout = (n + 2 * p - k) // s + 1\n\nprint(out)'],
[['Как сохранить размер при ядре 3?','padding=1','padding=0','stride=2','По одной клетке с каждого края.'],['Что делает nms?','Убирает лишние рамки одного предмета','Нормирует картинку','Находит края','Остаётся самая уверенная.'],['Зачем AdaptiveAvgPool2d(1)?','Любой размер свести к одному числу на канал','Увеличить картинку','Добавить каналы','Сеть примет картинки разных размеров.']],{'cnn':[0,1,2,3,4,5]});
FN('t-text','attention','Функции для текста, внимания и Hugging Face','Соберёте трансформер по частям.',
'Внимание — вопрос всем словам сразу: «кто из вас мне сейчас важен?» Ответ — взвешенное среднее.',
['<code>nn.Embedding</code> — слово в вектор','<code>F.scaled_dot_product_attention</code>','<code>nn.TransformerEncoderLayer</code>','<code>TfidfVectorizer</code>; <code>pipeline("sentiment-analysis")</code>'],
['Забыть маску: модель подсмотрит следующие слова','Не закрыть заполнение (padding): внимание уйдёт на пустоту'],
['Посчитайте веса внимания: softmax по строкам от Q·Kᵀ/√d. Ответ в <code>W</code>.','import numpy as np\nQ = np.array([[1.0, 0.0], [0.0, 1.0]])\nK = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])\n\nW = Q @ K.T\n\nprint(W)','import numpy as np\ns = Q @ K.T / np.sqrt(2)\nr = np.exp(s) / np.exp(s).sum(axis=1, keepdims=True)\nassert np.allclose(W, r), "Разделите на np.sqrt(2) и примените softmax с axis=1"','import numpy as np\nQ = np.array([[1.0, 0.0], [0.0, 1.0]])\nK = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])\n\ns = Q @ K.T / np.sqrt(K.shape[1])\nW = np.exp(s) / np.exp(s).sum(axis=1, keepdims=True)\n\nprint(W.round(3))'],
[['Зачем делить на √d?','Иначе softmax станет почти 0 и 1','Для скорости','Чтобы сумма была 1','И градиент исчезнет.'],['Зачем каузальная маска?','Не видеть будущие слова','Убрать стоп-слова','Сжать модель','Нужна при генерации.'],['Чем TF-IDF отличается от счётчика слов?','Частым везде словам даёт меньше веса','Учитывает порядок','Требует нейросеть','Редкое слово говорит больше.']],{'text':[0,1,2,3],'attention':[0,1,2]});
// ---------- Прикладные темы
FN('llm','lora','RAG и LoRA: все способы и настройки','Подключите свои документы и дообучите модель дёшево.',
'RAG — экзамен с открытым учебником. LoRA — тонкая закладка с поправками вместо переписывания всей книги.',
['поиск: по словам (BM25), по смыслу, вместе, переранжирование','меры: полнота@k, MRR, верность источнику','<code>LoraConfig(r=8, lora_alpha=16)</code>','<code>SFTTrainer</code>, <code>DPOTrainer</code>, QLoRA'],
['Дообучать ради новых фактов: чаще нужен RAG','Оценивать только ответ: проверьте и поиск'],
['Найдите MRR: среднее от 1 / место первого верного документа. Ответ в <code>mrr</code>.','places = [1, 3, 2, None]   # None — верного не нашли\n\nmrr = 0\n\nprint(mrr)','assert abs(mrr - (1 + 1/3 + 1/2) / 4) < 1e-9, "Для None берите 0, делите на все 4 вопроса"','places = [1, 3, 2, None]\n\nmrr = sum(1 / p if p else 0 for p in places) / len(places)\n\nprint(mrr)'],
[['Что меняет r в LoRA?','Размер добавочных матриц','Скорость обучения','Число слов','Больше r — больше весов учится.'],['Зачем смешивать поиск по словам и по смыслу?','Они ошибаются по-разному','Так дешевле','Иначе нельзя','Коды и имена лучше ищутся по словам.'],['Что такое QLoRA?','LoRA поверх сжатой до 4 бит модели','Быстрый поиск','Новый оптимизатор','Влезает в одну видеокарту.']],{'rag':[0,1],'lora':[0,1]});
FN('ts','timeseries','Временные ряды: все модели statsmodels и проверки','Разложите ряд, проверите его и сделаете прогноз.',
'Ряд — это тренд, сезон и шум. Модель должна забрать первые два, а в остатке оставить только шум.',
['<code>seasonal_decompose</code>, <code>STL</code>','<code>adfuller</code>, <code>kpss</code> — устойчив ли ряд','<code>SARIMAX</code>, <code>ExponentialSmoothing</code>','сравнение с простым прогнозом «как неделю назад»'],
['Перемешать даты при проверке','Не сравнить с простым прогнозом'],
['Сделайте простой прогноз «как 7 дней назад» и найдите его среднюю ошибку MAE: <code>mae</code>.','import numpy as np\ny = np.array([10, 12, 14, 13, 20, 30, 28, 11, 12, 15, 13, 22, 31, 27.0])\n\nmae = 0\n\nprint(mae)','import numpy as np\nassert abs(mae - np.abs(y[7:] - y[:-7]).mean()) < 1e-9, "Среднее модулей y[7:] - y[:-7]"','import numpy as np\ny = np.array([10, 12, 14, 13, 20, 30, 28, 11, 12, 15, 13, 22, 31, 27.0])\n\nmae = np.abs(y[7:] - y[:-7]).mean()\n\nprint(mae)'],
[['Что проверяет adfuller?','Меняются ли свойства ряда со временем','Есть ли сезон','Точность прогноза','Малое p — ряд устойчив.'],['Что значит d в ARIMA?','Сколько раз взять разность','Длину сезона','Число прошлых значений','Разность убирает тренд.'],['Что должно остаться в остатках?','Шум без связи','Тренд','Сезон','Иначе модель что-то не забрала.']],{'timeseries':[0,1]});
FN('recrl','rl','Рекомендации и обучение с подкреплением: все методы','Предложите нужный товар и научите агента действовать.',
'Рекомендации отвечают «что понравится сейчас», подкрепление — «что выгодно в итоге».',
['соседи, разложение матриц, две башни, переранжирование','меры списка: точность@k, полнота@k, NDCG','Q-обучение, DQN, PPO, SAC','<code>gym.make</code>, <code>env.step</code>, <code>model.learn</code>'],
['Проверять рекомендации на случайных днях, а не на будущих','Награда, которую можно обмануть: агент обманет'],
['Найдите точность@3: доля нужных среди первых трёх. Ответ в <code>p3</code>.','rec = ["a", "b", "c", "d"]\nliked = {"a", "c", "x"}\n\np3 = 0\n\nprint(p3)','assert abs(p3 - 2 / 3) < 1e-9, "Нужные среди rec[:3], делить на 3"','rec = ["a", "b", "c", "d"]\nliked = {"a", "c", "x"}\n\np3 = sum(x in liked for x in rec[:3]) / 3\n\nprint(p3)'],
[['Что учитывает NDCG?','Место в списке','Только попадание','Цену товара','Верный ответ вверху ценнее.'],['Что такое холодный старт?','Нет истории у нового человека или товара','Медленный сервер','Пустая база','Помогают признаки и популярное.'],['Зачем агенту случайные действия?','Найти то, чего он не пробовал','Ускорить','Уменьшить награду','Это исследование.']],{'recsys':[0,1],'rl':[0,1]});
FN('git','tools','Git, терминал, тесты: все нужные команды','Сохраните историю, вернётесь назад и найдёте ошибку.',
'Git — это сохранения в игре: можно вернуться к любому и пробовать разные пути в отдельных ветках.',
['<code>git add</code>, <code>commit</code>, <code>push</code>, <code>pull</code>','<code>git switch -c имя</code>, <code>git merge</code>','<code>git restore</code>, <code>git revert</code>, <code>git reflog</code>','<code>pytest</code>, <code>ruff</code>, <code>pdb</code>'],
['Сохранить пароль в Git: удаление файла не уберёт его из истории','git reset --hard без проверки: правки пропадут'],
['Тесты пишут через assert. Исправьте <code>mean</code>, чтобы для пустого списка она давала 0.','def mean(a):\n    return sum(a) / len(a)\n\nprint(mean([1, 2, 3]))','assert mean([1, 2, 3]) == 2, "Обычный случай сломался"\ntry:\n    r = mean([])\nexcept ZeroDivisionError:\n    raise AssertionError("На пустом списке деление на ноль")\nassert r == 0, "Для пустого списка верните 0"','def mean(a):\n    return sum(a) / len(a) if a else 0\n\nprint(mean([1, 2, 3]), mean([]))'],
[['Как безопасно отменить уже отправленный коммит?','git revert','git reset --hard','Удалить папку','revert добавляет обратный коммит.'],['Где найти «потерянный» коммит?','git reflog','git status','git diff','Он помнит все перемещения.'],['Зачем .gitignore?','Не сохранять лишние файлы','Удалять файлы','Прятать ветки','Данные, ключи, кеш.']],{'tools':[0,1,2]});
FN('ops','monitoring','FastAPI, Docker, наблюдение: полный набор','Выпустите модель и вовремя заметите поломку.',
'Обученная модель — двигатель на столе. API, контейнер и наблюдение — это остальная машина и приборы.',
['<code>@app.post("/predict")</code> и проверка входа через Pydantic','<code>docker build</code>, <code>docker run -p 8000:8000</code>','MLflow, ONNX, теневой и частичный выпуск','PSI, проверка KS, сдвиг данных и сдвиг связи'],
['Загружать модель при каждом запросе','Следить только за ошибками сервера, а не за данными'],
['Посчитайте PSI — меру сдвига: сумма (q − p)·ln(q / p). Ответ в <code>psi</code>.','import numpy as np\np = np.array([0.25, 0.25, 0.25, 0.25])   # было\nq = np.array([0.40, 0.30, 0.20, 0.10])   # стало\n\npsi = 0\n\nprint(psi)','import numpy as np\nassert abs(psi - ((q - p) * np.log(q / p)).sum()) < 1e-9, "((q - p) * np.log(q / p)).sum()"','import numpy as np\np = np.array([0.25, 0.25, 0.25, 0.25])\nq = np.array([0.40, 0.30, 0.20, 0.10])\n\npsi = ((q - p) * np.log(q / p)).sum()\n\nprint(psi)'],
[['Что обычно значит PSI больше 0,25?','Сильный сдвиг','Всё в порядке','Ошибку кода','От 0,1 до 0,25 — присмотреться.'],['Что такое теневой выпуск?','Новая модель считает, но её ответ не показывают','Выпуск ночью','Выпуск без тестов','Сравнивают без риска.'],['Признаки те же, а связь с ответом другая. Что это?','Сдвиг связи','Сдвиг данных','Утечка','Нужны свежие ответы и переобучение.']],{'mlops':[0,1,2],'monitoring':[0,1]});
// Свой код редактора там, где примеры справочника ничего не печатают: урок → номер части → код
const FN_TRY={'fn-plot':[
`import matplotlib.pyplot as plt

fig, ax = plt.subplots(1, 2, figsize=(8, 3), layout="constrained")
ax[0].plot([1, 2, 3], [1, 4, 9])
ax[1].bar(["а", "б"], [3, 5])
ax[0].set_title("Первая ось")
ax[1].set_title("Вторая ось")
fig.suptitle("Два графика на одном листе")
plt.show()

fig, d = plt.subplot_mosaic("AB;CC", figsize=(8, 4), layout="constrained")
for k in d:
    d[k].set_title(k)
plt.show()`,
`import numpy as np, matplotlib.pyplot as plt

x = np.linspace(0, 10, 50)
fig, ax = plt.subplots(1, 3, figsize=(11, 3), layout="constrained")
ax[0].plot(x, np.sin(x), "--", lw=2, label="sin")
ax[0].fill_between(x, np.sin(x) - 0.3, np.sin(x) + 0.3, alpha=0.3)
ax[0].legend()
ax[1].scatter(x, np.cos(x), c=x, s=20)
ax[2].errorbar([1, 2, 3], [5, 7, 6], yerr=[0.5, 1, 0.7], fmt="o", capsize=4)
plt.show()`,
`import numpy as np, matplotlib.pyplot as plt

rng = np.random.default_rng(0)
a, b = rng.normal(0, 1, 500), rng.normal(1, 2, 500)
fig, ax = plt.subplots(2, 2, figsize=(9, 6), layout="constrained")
ax[0, 0].hist([a, b], bins=30, label=["a", "b"])
ax[0, 0].legend()
ax[0, 1].boxplot([a, b])
ax[1, 0].violinplot([a, b], showmedians=True)
ax[1, 1].ecdf(a)
ax[1, 1].ecdf(b)
plt.show()`,
`import numpy as np, matplotlib.pyplot as plt

x = np.linspace(-3, 3, 60)
X, Y = np.meshgrid(x, x)
Z = X ** 2 + 2 * Y ** 2
fig, ax = plt.subplots(1, 2, figsize=(9, 4), layout="constrained")
im = ax[0].imshow(Z, extent=(-3, 3, -3, 3), origin="lower", cmap="viridis")
fig.colorbar(im, ax=ax[0])
ax[1].contour(X, Y, Z, levels=12)
ax[1].quiver(X[::8, ::8], Y[::8, ::8], -X[::8, ::8], -2 * Y[::8, ::8])
ax[1].set_title("Стрелки: куда спускаться")
plt.show()`,
`import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(7, 4), layout="constrained")
ax.plot([1, 2, 3, 4], [10, 100, 1000, 800], marker="o", label="продажи")
ax.set(title="Рост с марта", xlabel="Месяц", ylabel="Рубли", yscale="log")
ax.set_xticks([1, 2, 3, 4], ["янв", "фев", "мар", "апр"])
ax.axhline(500, color="gray", ls="--")
ax.annotate("пик", xy=(3, 1000), xytext=(1.5, 700), arrowprops={"arrowstyle": "->"})
ax.grid(alpha=0.3)
ax.legend()
plt.show()`,
`import matplotlib.pyplot as plt

print(plt.style.available[:5])
with plt.style.context("ggplot"):
    fig, ax = plt.subplots(figsize=(6, 3))
    for i in range(4):
        ax.plot([0, 1], [i, i + 1], color=plt.get_cmap("viridis")(i / 3), lw=3)
    ax.set_title("Стиль ggplot, цвета viridis")
    plt.show()`,
`import numpy as np, matplotlib.pyplot as plt

t = np.arange(0, 2, 1 / 500)
x = np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 120 * t)
fig, ax = plt.subplots(1, 2, figsize=(9, 3), layout="constrained")
ax[0].psd(x, Fs=500)
ax[1].specgram(x, Fs=500)
plt.show()`,
`# seaborn в браузере нет, поэтому тепловую карту строим на Matplotlib
import numpy as np, pandas as pd, matplotlib.pyplot as plt

rng = np.random.default_rng(0)
df = pd.DataFrame(rng.normal(size=(100, 3)), columns=["a", "b", "c"])
df["d"] = df["a"] + 0.5 * df["b"]
c = df.corr()
fig, ax = plt.subplots(figsize=(4, 4))
ax.imshow(c, cmap="coolwarm", vmin=-1, vmax=1)
ax.set_xticks(range(4), c.columns)
ax.set_yticks(range(4), c.columns)
for i in range(4):
    for j in range(4):
        ax.text(j, i, f"{c.iloc[i, j]:.2f}", ha="center", va="center")
plt.show()   # с seaborn это одна строка: sns.heatmap(df.corr(), annot=True)`],
'fn-pd-win':{1:`import pandas as pd, matplotlib.pyplot as plt

s = pd.Series([3, 5, 4, 8, 7, 9, 12, 10], index=pd.date_range("2026-01-01", periods=8))
ax = s.plot(marker="o", label="факт", figsize=(7, 3))
s.rolling(3, min_periods=1).mean().plot(ax=ax, label="среднее за 3 дня")
ax.legend()
plt.show()`}};
