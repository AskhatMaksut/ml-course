"""Достаёт из самих библиотек настоящий вызов каждой функции справочника: параметры, значения по умолчанию, что вернулось.

python tools/sig_ref.py            обычное окружение: всё, кроме PyTorch
python tools/sig_ref.py torch      окружение с PyTorch
Итог складывается в tools/ref/sigs.json, его читает tools/build_ref.py.
"""
import ast, builtins, contextlib, importlib, inspect, io, json, os, re, signal, sys, tempfile, warnings
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"): os.environ.setdefault(_v, "1")
os.environ["MPLBACKEND"] = "AGG"
from concurrent.futures import ProcessPoolExecutor
from build_ref import PRE, ROOT, SQL
from ref_names import load, name

MODS = "transformers peft stable_baselines3 imblearn.over_sampling imblearn.under_sampling imblearn.combine imblearn.ensemble catboost torchvision.models torchvision.datasets torchvision.models.detection torchvision.models.segmentation torchvision.models.video torchvision.models.optical_flow torch.nn torch xgboost lightgbm matplotlib.pyplot numpy pandas".split()


class NS(dict):
    """Имена без импорта в справочных строках ищем в библиотеках."""
    def __missing__(self, k):
        if hasattr(builtins, k): raise KeyError(k)
        for m in MODS:
            if m.split(".")[0] in ("torch", "torchvision", "xgboost", "lightgbm", "transformers", "peft", "stable_baselines3") and "torch" not in sys.argv: continue
            try: return getattr(importlib.import_module(m), k)
            except Exception: pass
        raise KeyError(k)


def late(*a): raise TimeoutError("долго")


OUT = ROOT / "tools/ref/sigs.json"
D = load()


def node(code):
    """Узел главной функции выражения и вызвана ли она."""
    n = name(code, D)
    try: t = ast.parse(code.strip())
    except SyntaxError: return None, False
    if not n: return None, False
    called = {id(x.func) for x in ast.walk(t) if isinstance(x, ast.Call)}
    c = [x for x in ast.walk(t) if isinstance(x, ast.Attribute) and x.attr == n or isinstance(x, ast.Name) and x.id == n and isinstance(x.ctx, ast.Load)]
    c.sort(key=lambda x: id(x) not in called)
    return (c[0], id(c[0]) in called) if c else (None, False)


def smart(s):
    """Разрезать список параметров по запятым вне скобок."""
    out, d, last, q = [], 0, 0, ""
    for i, ch in enumerate(s):
        if q: q = "" if ch == q else q
        elif ch in "'\"": q = ch
        elif ch in "([{<": d += 1
        elif ch in ")]}>" and s[i-1:i+1] != "->": d -= 1
        elif ch == "," and d <= 0: out.append(s[last:i]); last = i + 1
    return [x.strip() for x in out + [s[last:]] if x.strip()]


def params(o, short):
    """[[имя, значение по умолчанию или null]] или None, если библиотека не сообщает."""
    if isinstance(o, type(os)): return None
    try:
        r = []
        for p in inspect.signature(o).parameters.values():
            if p.name in ("self", "cls") or p.name.startswith("_") and p.default is not p.empty: continue
            nm = {p.VAR_POSITIONAL: "*", p.VAR_KEYWORD: "**"}.get(p.kind, "") + p.name
            d = None if p.default is p.empty else re.sub(r"<([\w.]+)[^>]*>", r"\1", repr(p.default)) if not inspect.isclass(p.default) else p.default.__name__
            r.append([nm, "…" if d and ("no_default" in d or "no value" in d.lower() or "deprecated" in d or len(d) > 40) else d])
        if not (len(r) == 2 and r[0][0] == "*args" and r[1][0] == "**kwargs") and not (r and r[0][0] in ("*args",) and len(r) == 1 and inspect.getdoc(o)): return r
    except (ValueError, TypeError): pass
    doc = inspect.getdoc(o) or ""
    m = re.search(r"(?:^|\n)\s*(?:[\w.]+\.)?" + re.escape(short) + r"\(((?:[^()]|\([^()]*\))*)\)", doc[:3000])
    if not m: return None
    r = []
    for x in smart(m[1].replace("[", "").replace("]", "") if "[," in m[1] or ", [" in m[1] or "[" in m[1] and "=" not in m[1] else m[1]):
        if x in ("/", "*", "...", "self") or x.startswith("\\*"): continue
        x = re.sub(r"^(?:Tensor|int|float|bool)\s+(?=\w)", "", x)
        a, _, d = x.partition("="); a = a.split(":")[0].strip()
        if re.fullmatch(r"\*{0,2}\w+", a): r.append([a, d.strip()[:40] or None])
    return r


def result(v):
    """Что вернулось: вид и размер."""
    t = type(v); n = t.__name__; mod = t.__module__.split(".")[0]
    try:
        if v is None: return "None"
        if hasattr(v, "shape") and hasattr(v, "dtype") and not isinstance(v, type):
            sh = tuple(v.shape)
            if n == "Tensor" or n == "Parameter": return f"тензор {sh}, {str(v.dtype)[6:]}" if sh else f"тензор с одним числом, {str(v.dtype)[6:]}"
            if n == "ndarray": return f"массив {sh}, {v.dtype}"
            if n == "Series": return f"столбец Series, строк: {sh[0]}, {v.dtype}"
            if mod == "numpy": return f"одно число, {n}"
            return f"{n} {sh}"
        if n == "DataFrame": return f"таблица {v.shape[0]} × {v.shape[1]}"
        if isinstance(v, bool): return "True или False"
        if isinstance(v, int): return "целое число"
        if isinstance(v, float): return "дробное число"
        if isinstance(v, str): return "строка"
        if n in ("list", "tuple", "dict", "set"): return {"list": "список", "tuple": "кортеж", "dict": "словарь", "set": "множество"}[n] + f", элементов: {len(v)}"
        return "объект " + n
    except Exception: return "объект " + n


LIB = set("numpy scipy pandas sklearn torch torchvision statsmodels sympy lightgbm xgboost matplotlib seaborn imblearn shap optuna umap faiss catboost gymnasium polars transformers peft stable_baselines3 joblib sentence_transformers".split()) | set(sys.stdlib_module_names)
HELP = set("round float int str list tuple print len range tolist item sorted zip enumerate type dict set bool repr __name__ __class__ shape dtype fit transform predict fit_transform fit_predict fromkeys append array asarray DataFrame Series manual_seed default_rng RandomState tensor randn rand to_string info keys values items path".split())


def spare(ns):
    """Предметы, на которых держатся строки-образцы без данных: оси, таблица, столбец."""
    import matplotlib.pyplot as plt, pandas as pd
    fig = plt.figure(); d = pd.DataFrame({"a": [1, 2, 3], "b": [4., 5, 6], "x": [1, 2, 3], "g": list("аба")})
    r = {"plt": plt, "ax": fig.add_subplot(), "fig": fig, "df": d, "s": d["a"]}
    for n, m in (("sns", "seaborn"), ("shap", "shap"), ("optuna", "optuna"), ("umap", "umap"), ("faiss", "faiss"), ("gymnasium", "gymnasium"), ("scipy", "scipy"), ("sklearn", "sklearn"), ("joblib", "joblib"), ("polars", "polars"), ("mtri", "matplotlib.tri"), ("D", "sklearn.datasets"), ("T", "torchvision.transforms.v2"), ("spaces", "gymnasium.spaces")):
        if "torch" in sys.argv and n not in ("gymnasium", "joblib", "T", "spaces") or n == "T" and "torch" not in sys.argv: continue
        try: r[n] = importlib.import_module(m)
        except Exception: pass
    return r


def lib(o, own):
    """Из библиотеки ли это имя: своё, написанное в примере, не разбираем."""
    if isinstance(o, type(os)): return False
    m = getattr(o, "__module__", None) or getattr(getattr(o, "__objclass__", None), "__module__", None) or getattr(type(getattr(o, "__self__", None)), "__module__", None) or ""
    return m.split(".")[0] in LIB or m.startswith("_") and callable(o) or isinstance(own, type(os)) or own is not None and type(own).__module__.split(".")[0] in LIB


def record(nd, ns, called):
    """Запись о функции: имя, параметры, класс это или свойство, у чего метод."""
    src = ast.unparse(nd); short = src.split(".")[-1]; o = eval(src, ns)
    own = eval(ast.unparse(nd.value), ns) if isinstance(nd, ast.Attribute) else None
    if not lib(o, own): return None
    r = {"f": src if re.fullmatch(r"[\w.]+", src) else "…." + short}
    if callable(o) and not (isinstance(nd, ast.Attribute) and type(o).__module__.startswith("pandas") and not inspect.isclass(o) and not inspect.isroutine(o) and not called): r.update(p=params(o, short), c=inspect.isclass(o))
    else: r["prop"] = 1
    if own is not None and not isinstance(own, (type(os), type)): r["m"] = type(own).__name__
    r["q"] = f"{getattr(o, '__module__', None) or ''}.{getattr(o, '__qualname__', short)}" if callable(o) else r["f"]
    return r


def run(job):
    setup, rows = job
    out = []
    for key, head, code, live in rows:
        with tempfile.TemporaryDirectory() as d, warnings.catch_warnings(), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            warnings.simplefilter("ignore"); os.chdir(d); ns = NS(__name__="ref"); R = []
            signal.signal(signal.SIGALRM, late); signal.alarm(8)
            try:
                if not live: ns.update(spare(ns))
                exec(PRE + "import matplotlib.pyplot as plt\n", ns)
                for s in (setup, head):
                    if s:
                        try: exec(s, ns)
                        except Exception: pass
                try: tree = ast.parse(code)
                except SyntaxError: tree = None
                if tree:
                    if len(tree.body) > 1:
                        pre = tree.body[:-1] if live else [x for x in tree.body[:-1] if isinstance(x, (ast.Import, ast.ImportFrom))]
                        try: exec(compile(ast.Module(pre, []), "x", "exec"), ns)
                        except Exception: pass
                    elif live and not isinstance(tree.body[0], ast.Expr):
                        try: exec(compile(tree, "x", "exec"), ns)
                        except Exception: pass
                    main_nd, called = node(ast.unparse(tree.body[-1]))
                    calls = {id(x.func) for x in ast.walk(tree) if isinstance(x, ast.Call)}
                    cand = ([main_nd] if main_nd is not None else []) + [x for x in ast.walk(tree) if isinstance(x, ast.Attribute) or isinstance(x, ast.Name) and isinstance(x.ctx, ast.Load)]
                    seen = set()
                    for i, x in enumerate(cand):
                        src = ast.unparse(x); first = i == 0 and main_nd is not None
                        if src in seen or len(R) > 24: continue
                        seen.add(src)
                        if not live and not re.fullmatch(r"[\w.]+", src) and not first: continue
                        if not first and src.split(".")[-1] in HELP: continue
                        if not first and isinstance(x, ast.Name) and hasattr(builtins, x.id) and x.id not in ns: continue
                        try: r = record(x, ns, called if first else id(x) in calls)
                        except TimeoutError: raise
                        except Exception: continue
                        if not r: continue
                        if not first:
                            if r.get("prop"): continue
                            r["x"] = 1
                        elif src.split(".")[-1] in HELP: r["h"] = 1
                        R.append(r)
                    try:
                        last = tree.body[-1]
                        if live and R and isinstance(last, ast.Expr): R[0]["r"] = result(eval(compile(ast.Expression(last.value), "x", "eval"), ns))
                    except Exception: pass
            except Exception as e: R = R or [{"e": f"{type(e).__name__}: {e}"[:120]}]
            finally: signal.alarm(0); os.chdir(ROOT)
            if "matplotlib.pyplot" in sys.modules: sys.modules["matplotlib.pyplot"].close("all")
        out.append((key, R))
    return out


def main():
    s = (ROOT / "ref-full.js").read_text(encoding="utf-8"); F = json.loads(s[s.index("REF_FULL=") + 9:].rstrip().rstrip(";"))
    jobs, torch = [], "torch" in sys.argv
    for les, G in F.items():
        for g, a in G:
            setup, rows = "", []
            for r in a:
                if r[0] == "!": setup += r[1] + "\n"; continue
                live = len(r) > 2; L = [(r[0], x[0]) for x in r[2]] if len(r) > 2 and isinstance(r[2], list) else [("", x) for x in ([r[0]] if SQL.match(r[0]) or len(r) > 2 else pieces(r[0]))]
                rows += [("\x00".join([les, r[0], c]), h, c, live) for h, c in L]
            if SQL.match(setup.strip() or "x"): continue
            if bool(re.search(r"\btorch|\bnn\.|lightgbm|xgboost", setup + " ".join(x[2] for x in rows))) != torch: continue
            for i in range(0, len(rows), 8): jobs.append((setup, rows[i:i+8]))
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    new = {}
    with ProcessPoolExecutor() as ex:
        for x in ex.map(run, jobs): new.update(x)
    keep = {k: v for k, v in old.items() if k not in new and k.split("\x00")[0] in F}
    keep.update(new); OUT.write_text(json.dumps(keep, ensure_ascii=False, indent=0), encoding="utf-8")
    A = [r for v in new.values() for r in v]
    print("строк", len(new), "| функций", sum("f" in r for r in A), "| с параметрами", sum(r.get("p") is not None for r in A), "| свойства", sum("prop" in r for r in A), "| строк без функции", sum(not any("f" in r for r in v) for v in new.values()))


def pieces(code):
    """«plt.a(…), plt.b(…)» в строке без результата — отдельные функции."""
    code = code.replace("…", "...")
    try: t = ast.parse(code)
    except SyntaxError:                                      # среди функций есть присваивание или имя команды
        L = [x for y in smart(code.replace("; ", ", ")) for x in [y.strip()] if re.match(r"@?[A-Za-z_][\w.]*\(", x)]
        return L or [code]
    v = t.body[-1].value if t.body and isinstance(t.body[-1], ast.Expr) else None
    if len(t.body) == 1 and isinstance(v, ast.Tuple) and len(v.elts) > 1: return [ast.get_source_segment(code, x) for x in v.elts]
    return [code]


if __name__ == "__main__": main()
