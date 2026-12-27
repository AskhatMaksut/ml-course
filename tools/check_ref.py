"""Полнота справочника: сверяет ref.js + ref-full.js с публичными функциями самих библиотек.

Запуск: python tools/check_ref.py. Код возврата 1, если какая-то функция не разобрана и не названа в SKIP.
"""
import builtins, collections, functools, importlib, inspect, itertools, json, math, pathlib, random, re, statistics, subprocess, sys, warnings
import numpy as np, pandas as pd
warnings.simplefilter("ignore")
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = "const fs=require('fs');console.log(JSON.stringify([...Object.values(eval(fs.readFileSync('ref.js','utf8').replace('const REF=','globalThis.R=')+';R')),...Object.values(eval(fs.readFileSync('ref-full.js','utf8').replace('const REF_FULL=','globalThis.F=')+';F'))].flat().flatMap(g=>g[1]).map(r=>r[0]==='!'?r[1]:r[0]+' '+r[1]+' '+(Array.isArray(r[2])?r[2].map(x=>x[0]+' '+x[2]).join(' '):''))))"
TEXT = "\n".join(json.loads(subprocess.run(["node", "-e", JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout))
WORDS = set(re.findall(r"[A-Za-z_][A-Za-z_0-9]*", TEXT))
LOWER = {w.lower() for w in WORDS}
pub = lambda o: [n for n in dir(o) if not n.startswith("_")]
fun = lambda m, names=None: [n for n in (names or getattr(m, "__all__", None) or pub(m)) if not n.startswith("_") and callable(getattr(m, n, None)) and not (isinstance(getattr(m, n), type) and issubclass(getattr(m, n), (BaseException, np.generic)))]
# Не разбираем намеренно: внутреннее, удалённое в новых версиях или не функции
SKIP = {
    "numpy": "nested_iters show_config show_runtime dtype ndarray ufunc busdaycalendar finfo iinfo matrix recarray record poly1d memmap broadcast flatiter nditer ndenumerate ndindex DataSource errstate vectorize",
    "pandas": "Flags", "Series.dt": "weekofyear", "Rolling": "exclusions", "Expanding": "exclusions", "Ewm": "exclusions",
    "Index": "asof_locs get_indexer_for get_indexer_non_unique holds_integer is_ is_boolean is_categorical is_floating is_integer is_interval is_numeric is_object", "MultiIndex": "asof_locs get_indexer_for get_indexer_non_unique holds_integer is_ is_boolean is_categorical is_floating is_integer is_interval is_numeric is_object",
    "Timestamp": "ctime fold fromisocalendar fromordinal resolution strptime timetuple utcfromtimestamp utcnow utctimetuple weekofyear",
    "builtins": "copyright credits license", "SQLite": "fts3_tokenizer fts5 fts5_source_id load_extension rtreecheck rtreedepth rtreenode sqlite_compileoption_get sqlite_compileoption_used sqlite_log sqlite_source_id subtype json_error_position offsets matchinfo",
    "re": "template", "pyplot": "new_figure_manager install_repl_displayhook uninstall_repl_displayhook draw_if_interactive get_current_fig_manager subplot_tool get_plot_commands figimage plot_date set_loglevel switch_backend",
    
    "sklearn.calibration": "HalfBinomialLoss HasMethods Hidden Integral MetadataRouter MethodMapping Real StrOptions expit process_routing signature validate_params",
    "np.linalg": "", "np.random": "BitGenerator", "np.fft": "", "Generator": "", "np.ufunc": "resolve_dtypes nargs nin nout ntypes types identity signature",
    "ndarray": "ctypes itemset newbyteorder ptp getfield setfield to_device tostring dump",
}


def need(title, names):
    skip = set(SKIP.get(title, "").split())
    names = sorted(set(names) - skip)
    miss = [n for n in names if n not in (LOWER if title == "SQLite" else WORDS)]
    print(f"{title:22}{len(names) - len(miss):4} из {len(names)}" + (f"   НЕТ: {' '.join(miss)}" if miss else ""))
    return len(miss)


def main():
    S, D = pd.Series, pd.DataFrame
    from pandas.core.groupby import DataFrameGroupBy
    from pandas.core.window import ExponentialMovingWindow, Expanding, Rolling
    L = [("numpy", fun(np)), ("np.linalg", fun(np.linalg)), ("np.random", fun(np.random)), ("np.fft", fun(np.fft)), ("Generator", pub(np.random.Generator)), ("ndarray", pub(np.ndarray)), ("np.ufunc", pub(np.ufunc)),
         ("pandas", fun(pd)), ("DataFrame", pub(D)), ("Series", pub(S)), ("Series.str", pub(S.str)), ("Series.dt", pub(S.dt)), ("Series.cat", pub(S.cat)), ("GroupBy", pub(DataFrameGroupBy)), ("Rolling", pub(Rolling)), ("Expanding", pub(Expanding)), ("Ewm", pub(ExponentialMovingWindow)), ("Index", pub(pd.Index)), ("MultiIndex", pub(pd.MultiIndex)), ("Timestamp", pub(pd.Timestamp)),
         ("builtins", [n for n in pub(builtins)]), ("str", pub(str)), ("list", pub(list)), ("dict", pub(dict)), ("set", pub(set)), ("tuple", pub(tuple)), ("bytes", pub(bytes)), ("int", pub(int)), ("float", pub(float)),
         ("math", fun(math)), ("itertools", fun(itertools)), ("functools", fun(functools)), ("collections", fun(collections)), ("statistics", fun(statistics)), ("random", fun(random)), ("re", fun(importlib.import_module("re"))), ("json", fun(json)), ("pathlib.Path", pub(pathlib.Path)), ("datetime", pub(importlib.import_module("datetime").datetime)), ("timedelta", pub(importlib.import_module("datetime").timedelta))]
    import scipy.linalg, scipy.optimize, scipy.stats
    st = scipy.stats
    L += [("scipy.stats: распредел.", [n for n in dir(st) if isinstance(getattr(st, n), (st.rv_continuous, st.rv_discrete))]), ("scipy.stats: функции", [n for n in st.__all__ if inspect.isfunction(getattr(st, n))]), ("методы распределений", [n for n in pub(st.norm(0, 1)) if callable(getattr(st.norm(0, 1), n))]),
          ("scipy.linalg", fun(scipy.linalg)), ("scipy.optimize", fun(scipy.optimize))]
    from sklearn.utils import all_estimators
    L.append(("sklearn: модели", [n for n, _ in all_estimators()]))
    for m in "metrics model_selection preprocessing datasets inspection feature_selection feature_extraction.text pipeline compose utils calibration cluster decomposition manifold covariance".split():
        L.append(("sklearn." + m, fun(importlib.import_module("sklearn." + m))))
    import matplotlib.pyplot as plt, matplotlib.axes
    L.append(("pyplot", [n for n in fun(plt, pub(plt)) if getattr(getattr(plt, n), "__module__", "") == "matplotlib.pyplot"]))
    try:
        import sqlite3
        L.append(("SQLite", {r[0] for r in sqlite3.connect(":memory:").execute("select name from pragma_function_list where name glob '[a-z]*'")}))
    except Exception: pass
    try: names = json.loads((ROOT / "tools/ref/torch_names.json").read_text())
    except FileNotFoundError: names = {}
    L += list(names.items())
    bad = sum(need(t, n) for t, n in L if not sys.argv[1:] or any(a in t for a in sys.argv[1:]))
    print("\nне разобрано:", bad)
    return bool(bad)


if __name__ == "__main__":
    sys.exit(main())
