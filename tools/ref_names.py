"""Пояснение каждой функции: раздаёт общий текст строки по функциям, недостающее берёт из tools/names.txt («имя = пояснение»).

    python tools/ref_names.py     показать функции, у которых нет своего пояснения
"""
import ast, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILE = ROOT / "tools/names.txt"


def cut(text, seps):
    """Разделить по знакам, которые стоят вне скобок и кавычек."""
    out, d, last = [], 0, 0
    for i, ch in enumerate(text):
        if ch in "([«": d += 1
        elif ch in ")]»": d -= 1
        elif ch in seps and d <= 0 and text[i + 1:i + 2] == " ": out.append(text[last:i]); last = i + 1
    return [x.strip() for x in out + [text[last:]]]


def split(text, n, semi=True):
    """Текст «одно; другое; третье. Общее замечание» на n функций -> (пояснения, замечание) или (None, текст). semi=False — делить по запятым."""
    if n == 1: return None, text
    head, _, tail = text.partition(". ")
    for t, rest in ((text, ""), (head, tail)):
        p = cut(t, ";" if semi else ",")
        if semi:
            if len(p) == n and all(p): return p, rest
            continue
        if ";" in t: continue
        p = p[:-1] + re.split(r" и ", p[-1]) if len(p) == n - 1 else p
        if len(p) == n and all(p) and t is not text: return p, rest
        if len(p) == n and all(p) and ". " not in text and ": " not in text: return p, rest
    return None, text


WRAP = set("round list len type sorted P r next S bool float int str tuple e I f iter dict ход".split())        # обёртки: смотрим, что внутри
INNER = set("tolist item round shape toarray to_string __name__ sum pvalue statistic correlation mean dtype copy x values get_support sort size head nnz root solution indices".split())
MODEL = set("fit fit_transform transform predict fit_predict score predict_proba".split())              # у моделей важно имя класса


def name(code, D=()):
    """Имя главной функции в выражении: st.iqr(x) -> iqr, x.dt.day.tolist() -> day, list(map(f, x)) -> map."""
    try: v = ast.parse(code.strip(), mode="eval").body
    except SyntaxError: return ""
    out, called = [], False                                   # out — запасные имена обёрток, снаружи внутрь
    while True:
        if isinstance(v, ast.Call):
            f = v.func
            if isinstance(f, ast.Name) and f.id in WRAP and v.args: out.append(f.id); v = v.args[0]
            elif isinstance(f, ast.Attribute) and f.attr == "round" and v.args and isinstance(f.value, ast.Name) and f.value.id == "np": v = v.args[0]; out.append("round")
            else: v, called = f, True; continue
        elif isinstance(v, ast.Attribute):
            if v.attr in MODEL and called and (m := re.search(r"\b([A-Z]\w+)\(", code)): return m[1]
            if v.attr not in INNER:
                deep = isinstance(v.value, ast.Call) and not called and name(ast.unparse(v.value), D)     # from_tuples(…).nlevels -> from_tuples
                return deep if deep and deep in D and deep not in MODEL else v.attr
            out.append(v.attr); v = v.value
        elif isinstance(v, (ast.Subscript, ast.UnaryOp, ast.Starred)): v = getattr(v, "value", None) or v.operand
        elif isinstance(v, ast.Compare): v = v.left
        elif isinstance(v, ast.IfExp): v = v.body
        elif isinstance(v, ast.Lambda): v = v.body
        elif isinstance(v, (ast.ListComp, ast.GeneratorExp)): v = v.elt
        elif isinstance(v, ast.Name): return v.id if called or not out else out[-1]
        else: return out[-1] if out else ""
        called = False


def load():
    if not FILE.exists(): return {}
    D = {}
    for x in FILE.read_text(encoding="utf-8").splitlines():
        if " = " not in x or x.startswith("//"): continue
        m = re.match(r"([\w:,.-]+) = (.*)", x)                       # имя или несколько имён через запятую; иначе слева целое выражение
        K, t = m.groups() if m else x.rsplit(" = ", 1)
        for k in K.split(",") if m else [K]: D[k] = t
    return D


def explain(les, code, D):
    n = name(code, D)
    t = D.get(code) or D.get(f"{les}:{n}") or D.get(f"{les.split('-')[0]}:{n}") or D.get(n, "")
    return t[:1].upper() + t[1:]


if __name__ == "__main__":
    F = json.loads((ROOT / "ref-full.js").read_text(encoding="utf-8").split("REF_FULL=", 1)[1].rstrip().rstrip(";"))
    D, miss, tot = load(), {}, 0
    for les, G in F.items():
        for g, rows in G:
            for r in rows:
                if len(r) == 3 and isinstance(r[2], list):
                    for x in r[2]:
                        tot += 1
                        if not (x[2:] and x[2]): miss.setdefault(les, {}).setdefault(name(x[0], D) or "?" + x[0][:40], x[0][:60])
    for k, v in miss.items(): print(f"{k} ({len(v)}):", " ".join(v))
    print("функций:", tot, "| без своего пояснения:", sum(map(len, miss.values())))
