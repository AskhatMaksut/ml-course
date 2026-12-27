"""Выполняет код вкладки «Эксперт» и полного урока «Экспертные темы», пишет настоящие результаты в expert-out.js.

Запуск из корня: python tools/run_expert.py [id ...]
Версии как в Pyodide 0.27.7: Python 3.12, numpy 2.0.2, scipy 1.14.1, pandas 2.2.3, scikit-learn 1.6.1, matplotlib 3.8.4.
Для каждой части с заданием проверяет ещё, что решение проходит проверку, а заготовка — нет.
"""
import contextlib, io, json, os, pathlib, subprocess, sys, time, warnings
from concurrent.futures import ProcessPoolExecutor

for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"):
    os.environ[_v] = "1"          # как в браузере: один поток
os.environ["MPLBACKEND"] = "AGG"
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""
const fs=require('fs'),vm=require('vm'),c={console};c.window=c;vm.createContext(c);
const has=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8')+'\n':'';
vm.runInContext(has('k-code.js')+['expert-tools.js','expert-math.js','expert-ml.js','expert-nn.js','k-expert.js'].map(has).join('')+
`;console.log(JSON.stringify([Object.entries(EXPERT).map(([k,v])=>[k,v.code]),KURS.kx?KURS.kx.parts.map(p=>[p.id,p.code]):[]]))`,c);
"""
def run(code, check=""):
    out = io.StringIO()
    ns = {"__name__": "__main__"}
    with contextlib.redirect_stdout(out), warnings.catch_warnings():
        warnings.simplefilter("ignore")
        exec(compile(code, "<exec>", "exec"), ns)
        if check:
            exec(compile(check, "<check>", "exec"), ns)
    return out.getvalue().rstrip()


def job(item):
    """Возвращает (часть, id, вывод или None, список ошибок)."""
    part, key, c = item
    code, task, errs, out = (c, None, [], None) if part == 0 else (c["code"], c.get("task"), [], None)
    t0 = time.time()
    try:
        out = run(code)
        if time.time() - t0 > 6:      # в браузере будет в несколько раз медленнее
            print(f"--- {key}: долго, {time.time() - t0:.0f} с", file=sys.stderr)
    except Exception as e:
        errs.append(f"{type(e).__name__}: {e}")
    if task:
        try:
            run(task["sol"], task["check"])
        except Exception as e:
            errs.append(f"решение: {type(e).__name__}: {e}")
        try:
            run(task["start"], task["check"])
            errs.append("заготовка проходит проверку")
        except Exception:
            pass
    return part, key, out, errs


def main():
    data = json.loads(subprocess.run(["node", "-e", JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    only, bad = set(sys.argv[1:]), 0
    path = ROOT / "expert-out.js"
    old = path.read_text(encoding="utf-8").split("\n")[1:3] if path.exists() else []
    res = [json.loads(s.split("=", 1)[1].rstrip(";")) for s in old] if old else [{}, {}]
    todo = [(part, key, c) for part, items in enumerate(data) for key, c in items if not only or key in only]
    with ProcessPoolExecutor() as pool:
        for part, key, out, errs in pool.map(job, todo):
            if out is not None:
                res[part][key] = out
            print(f"=== {key}\n{out or ''}", *(f"!!! {e}" for e in errs), sep="\n")
            bad += len(errs)
    path.write_text("// Настоящие результаты кода экспертных разделов. Пишет tools/run_expert.py, не правьте вручную\n"
                    + f"const EXPERT_OUT={json.dumps(res[0], ensure_ascii=False)};\nconst KX_OUT={json.dumps(res[1], ensure_ascii=False)};\n", encoding="utf-8")
    print("\nОшибок:", bad)
    return bool(bad)


if __name__ == "__main__":
    sys.exit(main())
