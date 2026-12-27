"""Собирает полный справочник функций: tools/ref/*.txt -> ref-full.js. Каждый пример выполняется, результат настоящий.

Запуск из корня: python tools/build_ref.py            (ошибка в любом примере — код возврата 1)
Полноту по библиотекам проверяет tools/check_ref.py.

Формат файла:
@ id-урока      дальше группы этого урока
# Группа
! код           исходные данные группы, показываются в рамке. Несколько строк подряд складываются
код :: пояснение        выполняется. ⏎ в коде — перевод строки
- код :: пояснение      не выполняется: команда, термин или библиотека, которой нет в браузере
Каждый пример выполняется отдельно: только данные группы и сам пример, порядок строк не важен.
"""
import ast, contextlib, io, json, pathlib, re, sys, warnings, os
from concurrent.futures import ProcessPoolExecutor
from ref_names import explain, load, split

for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"): os.environ.setdefault(_v, "1")
os.environ["MPLBACKEND"] = "AGG"
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "ref"
SQL = re.compile(r"^(SELECT|WITH|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|EXPLAIN|PRAGMA|VALUES|BEGIN|REPLACE|ANALYZE)\b")


def fmt(v, inner=False):
    import numpy as np, pandas as pd
    if isinstance(v, tuple) and not inner and type(v) is tuple:
        parts = [fmt(x, True) for x in v]
        return ("\n\n" if any("\n" in p for p in parts) else ",  ").join(parts)
    if isinstance(v, (bool, np.bool_)): return str(bool(v))
    if isinstance(v, (float, np.floating)):
        return str(float(f"{v:.4g}")) if abs(v) < 1000 else str(round(float(v), 2))
    if isinstance(v, np.integer): return str(int(v))
    if isinstance(v, complex): return str(complex(round(v.real, 4), round(v.imag, 4)))
    if isinstance(v, np.ndarray):
        if v.dtype.names or v.ndim == 0: return str(v)
        return np.array2string(v, separator=", ", precision=4, suppress_small=True, threshold=60)
    if isinstance(v, (pd.DataFrame, pd.Series)):
        s = v.to_string() if len(v) else repr(v)
        return s
    if type(v) is list and any(isinstance(x, (np.ndarray, float, np.generic)) for x in v): return "[" + ", ".join(fmt(x, True) for x in v) + "]"
    if type(v) is tuple: return "(" + ", ".join(fmt(x, True) for x in v) + ")"
    if type(v) is dict and any(isinstance(x, (np.ndarray, float, np.generic)) for x in v.values()): return "{" + ", ".join(f"{k!r}: {fmt(x, True)}" for k, x in v.items()) + "}"
    if isinstance(v, str): return repr(v) if inner or v != v.strip() else v
    if type(v).__module__ == "torch" and type(v).__name__ in ("Tensor", "Parameter"):
        import torch
        torch.set_printoptions(precision=4, sci_mode=False); return re.sub(r"\n       ", "\n", str(v.detach()))[7:-1] if str(v.detach()).startswith("tensor(") else str(v)
    return str(v) if not inner else repr(v)


PRE = "import numpy as np, pandas as pd, math\n"


def run(job):
    setup, code = job
    import tempfile
    out, ns = io.StringIO(), {"__name__": "ref"}
    with tempfile.TemporaryDirectory() as d, warnings.catch_warnings(), contextlib.redirect_stdout(out):
        warnings.simplefilter("ignore"); os.chdir(d)
        try:
            exec(PRE, ns)
            if SQL.match(code):
                import sqlite3, pandas as pd
                ns["db"] = sqlite3.connect(":memory:"); ns["sqlite3"] = sqlite3
            for s in setup:
                ns["db"].executescript(s) if SQL.match(s) else exec(s, ns)
            out.truncate(0); out.seek(0)
            if SQL.match(code):
                parts = [p.strip() for p in re.split(r";(?=\s+[A-Z])", code) if p.strip()]
                for p in parts[:-1]: ns["db"].execute(p)
                cur = ns["db"].execute(parts[-1])
                if cur.description:
                    f = pd.DataFrame(cur.fetchall(), columns=[c[0] for c in cur.description])
                    return f.to_string(index=False) if len(f) else "(пусто)", None
                return "", None
            tree = ast.parse(code)
            last = tree.body.pop() if isinstance(tree.body[-1], ast.Expr) else None
            exec(compile(tree, "<ref>", "exec"), ns)
            els = last.value.elts if last and isinstance(last.value, ast.Tuple) else []
            if len(els) > 1 and not any(isinstance(x, ast.Starred) for x in els) and not out.getvalue():   # «f(x), g(x)» — у каждой функции свой результат
                res = [[ast.get_source_segment(code, x), fmt(eval(compile(ast.Expression(x), "<ref>", "eval"), ns), True)] for x in els]
                if not out.getvalue():
                    head = code[:len(code) - len(ast.get_source_segment(code, last.value))].rstrip().rstrip(";(").rstrip()
                    return {"head": head, "rows": [names(c, o.replace(d, "…")) for c, o in res]}, None
                out.truncate(0); out.seek(0)
            v = eval(compile(ast.Expression(last.value), "<ref>", "eval"), ns) if last else None
            txt = out.getvalue().rstrip()
            res = (txt + "\n" if txt and v is not None else txt) + ("" if v is None else fmt(v))
            if "matplotlib.pyplot" in sys.modules: sys.modules["matplotlib.pyplot"].close("all")
            return res.replace(d, "…"), None
        except Exception as e:
            return "", f"{type(e).__name__}: {e}"
        finally:
            os.chdir(ROOT)


def names(code, out):
    """[c.__name__ for c in (A, B)] и A.__name__ только проверяют, что имя существует: показываем сами имена без результата."""
    m = re.fullmatch(r"\[(\w+)\.__name__ for \1 in \((.*)\)\]", code, re.S) or re.fullmatch(r"()([\w.]+)\.__name__", code)
    return [m[2]] if m else [code, out]


def parse(path):
    res, les, grp = [], None, None
    for n, line in enumerate(path.read_text(encoding="utf-8").split("\n"), 1):
        line = line.rstrip()
        if not line or line.startswith("//"): continue
        if line.startswith("@ "): les = line[2:]; continue
        if line.startswith("# "): grp = [les, line[2:], [], [], path.name]; res.append(grp); continue
        if line.startswith("! "): grp[2].append(line[2:].replace("⏎", "\n")); continue
        if " :: " not in line: sys.exit(f"{path.name}:{n}: нет разделителя «::»: {line[:80]}")
        code, text = line.rsplit(" :: ", 1)
        live = not code.startswith("- ")
        grp[3].append([(code if live else code[2:]).replace("⏎", "\n").strip(), text.strip(), live, n])
    return res


def main():
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    groups = [g for p in sorted(SRC.glob("*.txt")) for g in parse(p)]
    cache = ROOT / "tools" / "ref" / "outputs.json"          # чтобы не считать заново и хранить вывод PyTorch, которого нет в обычном окружении
    old = json.loads(cache.read_text(encoding="utf-8")) if cache.exists() else {}
    jobs, keys = [], []
    for les, name, setup, rows, f in groups:
        for code, text, live, n in rows:
            k = "\x00".join([*setup, code])
            if live and (k not in old or f.split(".")[0] in only): jobs.append((setup, code)); keys.append((k, f, n))
    bad = 0
    with ProcessPoolExecutor() as ex:
        for (k, f, n), (setup, code), (o, err) in zip(keys, jobs, ex.map(run, jobs, chunksize=8)):
            if err: bad += 1; print(f"!!! {f}:{n}: {code[:110]}\n      {err[:200]}")
            else:
                old[k] = o
                if "-v" in sys.argv: print(f"{f}:{n}: {code[:150]}\n{o}\n")
    D = load()
    out, live = {}, {}
    for les, name, setup, rows, f in groups:
        a = [["!", "\n".join(setup)]] if setup else []
        for code, text, lv, n in rows:
            k = "\x00".join([*setup, code]); o = old.get(k, "") if lv else ""
            if lv: live[k] = o
            if isinstance(o, dict):                     # несколько функций в строке: пояснение каждой (ref_names.py)
                E = [explain(les, x[0], D) for x in o["rows"]]
                own, rest = split(text, len(E))                        # своё через «;», потом словарь, потом перечисление через запятую
                if not own and not all(E): own, rest = split(text, len(E), False)
                if own: E = [t[0].upper() + t[1:] for t in own]
                R = [[*(x + [""])[:2], t] for x, t in zip(o["rows"], E)]
                a.append([o["head"], rest, R]); continue
            if o and names(code, o) != [code, o]: a.append([names(code, o)[0], text]); continue
            if len(o) > 900: print(f"длинный вывод {len(o)}: {f}:{n}")
            a.append([code, text, o] if o else [code, text])
        out.setdefault(les, []).append([name, a])
    cache.write_text(json.dumps(live, ensure_ascii=False, indent=0), encoding="utf-8")
    (ROOT / "ref-full.js").write_text("// Собрано tools/build_ref.py из tools/ref/*.txt, не правьте вручную\nconst REF_FULL=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print("примеров:", sum(len(g[3]) for g in groups), "| выполнено сейчас:", len(jobs), "| ошибок:", bad)
    return bool(bad)


if __name__ == "__main__":
    sys.exit(main())
