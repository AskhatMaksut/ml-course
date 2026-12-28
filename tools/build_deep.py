"""Собирает разбор каждой функции для уроков: настоящий вызов и параметры (tools/ref/sigs.json), пояснения параметров
(tools/params.txt), как работает, когда нужна и частая ошибка (tools/deep1-4.txt) -> ref-deep.js.

    python tools/build_deep.py      собрать; код возврата 1, если у функции нет разбора или у параметра нет пояснения
Порядок сборки: build_ref.py, sig_ref.py, sig_ref.py torch, build_deep.py
"""
import collections, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
T = ROOT / "tools"
SQL = re.compile(r"^\s*(--|SELECT|WITH|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER|EXPLAIN|PRAGMA|VALUES|BEGIN|REPLACE|ANALYZE)\b")


def deep():
    D = {}
    for f in sorted(T.glob("deep*.txt")):
        for i, l in enumerate(f.read_text(encoding="utf-8").split("\n"), 1):
            if l.startswith("//") or not l.strip(): continue
            a, _, t = l.partition(" = "); p = [x.strip() for x in re.split(r"\s\|(?=\s|$)", " " + t)]
            while p and not p[-1]: p.pop()
            if len(p) > 3 or not p: sys.exit(f"{f.name}:{i}: частей {len(p)}, нужно 1–3: {l[:90]}")
            for n in map(str.strip, a.split(",")):
                if n in D: sys.exit(f"{f.name}:{i}: повтор «{n}»")
                D[n] = p
    for i, l in enumerate((T / "own.txt").read_text(encoding="utf-8").split("\n"), 1):     # своё «как работает» вместо общего на группу
        if l.startswith("//") or not l.strip(): continue
        ref = ""
        for x in l.split(" ;; "):
            n, _, t = x.strip().partition(" = "); nm = n.split(":")[-1]
            if t.startswith("То же") and not t.startswith("То же, что") and ref: t = f"То же, что {ref}, {t[5:].lstrip(' ,')}".rstrip(", ")     # функция может стоять отдельно от соседа
            elif not t.startswith("То же"): ref = nm
            if n not in D or not t: print(f"own.txt:{i}: нет в deep*.txt: {x[:60]}"); continue
            D[n] = [t, *D[n][1:]]
    return D


def pars():
    P = {}
    for l in (T / "params.txt").read_text(encoding="utf-8").split("\n"):
        if l.startswith("//") or " = " not in l: continue
        for x in l.split(" ;; "):
            a, t = x.split(" = ", 1)
            for n in a.split(","):                           # «ф1|ф2:имя» — смысл параметра именно у этих функций
                f, _, q = n.strip().rpartition(":")
                for z in f.split("|"): P[f"{z}:{q}" if z else q] = t.strip()
    return P


def rows():
    """Строки справочника в том же порядке, в каком их обходит сайт: (урок, группа, номер строки, ключ для sigs.json, код)."""
    s = (ROOT / "ref-full.js").read_text(encoding="utf-8"); F = json.loads(s[s.index("REF_FULL=") + 9:].rstrip().rstrip(";"))
    from sig_ref import pieces
    for les, G in F.items():
        for gi, (g, a) in enumerate(G):
            for ri, r in enumerate(a):
                if r[0] == "!": continue
                if len(r) > 2 and isinstance(r[2], list):
                    for si, x in enumerate(r[2]): yield les, gi, ri, si, [r[0]], x[0]
                else:
                    L = [r[0]] if SQL.match(r[0]) or len(r) > 2 else pieces(r[0])
                    for c in L: yield les, gi, ri, None, [r[0]], c


def main():
    D, P = deep(), pars(); G = json.loads((T / "ref/sigs.json").read_text(encoding="utf-8"))
    R = [(*r[:4], r[5], [dict(x) for x in G.get("\x00".join([r[0], *r[4], r[5]]), []) if x.get("f")]) for r in rows()]
    short = lambda x: x["f"].split(".")[-1]
    fam = collections.defaultdict(dict)                                    # разбор, написанный для другого урока, но той же библиотеки
    HOME = {"np": "numpy", "pd": "pandas", "py": "py", "plots": "matplotlib", "backprop": "torch", "training": "torch", "cnn": "torch", "neural": "torch", "attention": "torch"}
    for k, v in D.items():
        l, _, n = k.partition(":"); h = HOME.get(l) or HOME.get(l.split("-")[0])
        if n and h: fam[h].setdefault(n, v)
    def lib(x):
        m = (x.get("q") or "").split(".")[0]; o = x.get("m", "")
        if m in ("numpy", "pandas", "torch", "matplotlib", "scipy", "sklearn"): return m
        return {"ndarray": "numpy", "DataFrame": "pandas", "Series": "pandas", "Tensor": "torch", "DatetimeIndex": "pandas", "Index": "pandas", "MultiIndex": "pandas"}.get(o) or ("py" if m in sys.stdlib_module_names or m == "builtins" else m)
    def find(les, n, x={}): return D.get(f"{les}:{n}") or D.get(f"row:{les}:{n}") or fam[lib(x)].get(n) or D.get(n)
    MAN = collections.defaultdict(list)
    for k in D:
        if k.startswith("row:"): MAN[k.split(":")[1]].append(k.split(":")[2])
    main_q = {x["q"] for r in R for x in r[5] if not x.get("x") and not x.get("h")}
    seen, used, miss, nop = set(), set(), collections.OrderedDict(), collections.Counter()
    pt, pi, dt, di, st, si = [], {}, [], {}, [], {}           # таблицы без повторов: пояснения параметров, разборы, функции
    def put(t, ix, v):
        k = json.dumps(v, ensure_ascii=False)
        if k not in ix: ix[k] = len(t); t.append(v)
        return ix[k]
    out, n, full = {}, 0, 0
    for les, g, r, s, code, X in R:
        E = []
        if X and all(x.get("x") for x in X): X[0].pop("x")   # fig, ax = plt.subplots(…): функция здесь главная
        for x in X:
            if x.get("x"):
                if x["q"] in main_q or x["q"] in seen: continue
                seen.add(x["q"])
            E.append(x)
        if len(E) > 1: E = [x for x in E if x.get("x") or not (x.get("h") or x.get("prop") and not find(les, short(x), x))] or E[:1]
        if les.startswith("sql"):
            w = [k[4:] for k in D if k.startswith("sql:") and re.search(r"(?<![\w'])" + re.escape(k[4:]) + r"(?!\w)", code, re.I)]
            E = [{"f": k, "sql": 1} for k in w if ("sql", k) not in seen]; seen |= {("sql", k) for k in w}
        elif not E:
            m = re.findall(r"[A-Za-z_][\w.]*", code)
            E = [{"f": k, "p": None} for k in dict.fromkeys(m) if "ext:" + k.split(".")[-1] in D and ("ext", k) not in seen]; seen |= {("ext", x["f"]) for x in E}
        for k in MAN.get(les, ()):                            # строки-перечни, которые нельзя выполнить: разбор написан вручную
            if ("row", les, k) not in seen and re.search(r"(?<!\w)" + re.escape(k) + r"(?!\w)", code) and k not in {short(x) for x in E}:
                seen.add(("row", les, k)); E.append({"f": k, "p": None, "row": 1})
        for x in E:
            nm = short(x); d = D[f"row:{les}:{x['f']}"] if x.get("row") else D.get("sql:" + nm) if x.get("sql") else D.get("ext:" + nm) if x.get("p", 0) is None and "q" not in x else find(les, nm, x)
            if not d and (x.get("prop") or len(nm) < 4 or not nm.isascii() or nm in ("__class__", "name", "base", "test")): continue       # переменная примера, а не функция
            n += 1
            used.add(nm)
            if d: full += 1
            else: miss.setdefault(les, []).append((x["f"], code))
            p = None
            if nm == "Interval": x["p"] = [["left", None], ["right", None], ["closed", "'right'"]]
            if x.get("p") is not None:
                p = []; rare = 0
                for a, v in x["p"]:
                    b = a.strip("*"); t = P.get(f"{nm}:{b}") or P.get(b)
                    if t == "-" or not t and len(x["p"]) > 27: rare += 1; continue         # «= -» в params.txt и у больших объектов: редкие настройки только считаем
                    if not t: nop[f"{nm}:{b}"] += 1
                    p.append([a, put(pt, pi, t or ""), *([v] if v is not None else [])])
                if rare: p.append(rare)
            flag = "p" if x.get("prop") else "c" if x.get("c") else "m" if x.get("m") else "s" if x.get("sql") else "f"
            if p is None and "q" not in x and not x.get("sql") and not re.search(re.escape(x["f"]) + r"\(", code): flag = "n"       # название, а не вызов
            if x.get("r") == "объект type": x["r"] = ""
            i = put(st, si, [x["f"], flag, x.get("m", "") if x.get("m") not in ("Series", "Axes", "Figure") or 1 else "", put(dt, di, d) if d else -1, p])
            out.setdefault(les, []).append([g, r, -1 if s is None else s, i, *([x["r"]] if x.get("r") else [])])
    js = "// Собрано tools/build_deep.py, не правьте вручную\nconst REF_DEEP=" + json.dumps({"p": pt, "d": dt, "f": st, "l": out}, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (ROOT / "ref-deep.js").write_text(js, encoding="utf-8")
    print(f"функций в уроках: {n}, с полным разбором: {full}, разных: {len(st)}; параметров без пояснения: {len(nop)}; размер {len(js.encode()) // 1024} КБ")
    if "-libs" in sys.argv:                 # один разбор для разных библиотек: проверить глазами, тот ли смысл
        L = collections.defaultdict(set)
        for r in R:
            for x in r[5]:
                n = short(x)
                if n in D and f"{r[0]}:{n}" not in D and n not in fam[lib(x)]: L[n].add(lib(x) + "/" + r[0])
        for n, a in sorted(L.items()):
            if len({y.split("/")[0] for y in a}) > 1: print(n, "|", " ".join(sorted(a)), "|", D[n][0][:90])
    if "-v" in sys.argv:
        for l, a in miss.items(): print(l, ":", " ; ".join(f"{f} ‹{c[:int(sys.argv[-1])]}›".replace("\n", "⏎") if f.split(".")[-1] in ("x", "s", "t", "d", "g") or "…" in f else f for f, c in a))
        print("параметры:", " ".join(nop))
    return bool(miss or nop)


if __name__ == "__main__": sys.exit(main())
