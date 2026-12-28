"""Проверяет уроки по функциям (lessons-fn*.js): группы, редакторы, задания. Запуск из корня: python tools/check_fn.py

Нужны node с playwright, а в Python — numpy, pandas, scipy, scikit-learn, matplotlib, sympy, statsmodels.
"""
import contextlib, io, json, os, pathlib, subprocess, sys, tempfile, time, warnings
from concurrent.futures import ProcessPoolExecutor
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS"): os.environ[_v] = "1"
os.environ["MPLBACKEND"] = "AGG"
ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = """const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();
p.on('pageerror',e=>{console.error('ошибка на странице: '+e.message);process.exit(1)});await p.goto('file://'+process.argv[1]+'/index.html');
console.log(JSON.stringify(await p.evaluate(()=>({tries:courseTry(),tasks:LESSONS.filter(l=>l.fn).map(l=>[l.id,l.task,l.quiz]),
 dup:(a=>a.filter((x,i)=>a.indexOf(x)!==i))(LESSONS.filter(l=>l.fn).flatMap(l=>Object.entries(l.src).flatMap(([k,v])=>v.map(i=>k+':'+i)))),
 bad:LESSONS.filter(l=>l.fn).flatMap(l=>Object.entries(l.src).flatMap(([k,v])=>v.filter(i=>!REF_FULL[k]||!REF_FULL[k][i]).map(i=>k+':'+i))),
 deep:Object.entries(REF_DEEP.l).flatMap(([l,A])=>A.map(([g,r,k,f])=>{const w=((REF_FULL[l][g]||[,[]])[1][r])||[],c=k<0?w[0]:w[2][k][0],[n,,,d]=REF_DEEP.f[f];return d>=0&&REF_DEEP.d[d][0]&&String(c).toLowerCase().includes(n.split('.').pop().replace('…','').toLowerCase())?0:l+' '+n+' | '+c})),
 left:(s=>Object.entries(REF_FULL).flatMap(([k,g])=>g.map((x,i)=>[k+':'+i,x[0]]).filter(x=>!s.has(x[0]))))(new Set(LESSONS.filter(l=>l.fn).flatMap(l=>Object.entries(l.src).flatMap(([k,v])=>v.map(i=>k+':'+i))))) }))));await b.close()})()"""


def run(job):
    name, code, check = job
    ns, out, t = {"__name__": "__main__"}, io.StringIO(), time.time()
    with tempfile.TemporaryDirectory() as d, warnings.catch_warnings(), contextlib.redirect_stdout(out):
        warnings.simplefilter("ignore"); os.chdir(d)
        try:
            exec(compile(code, "<exec>", "exec"), ns)
            if check: exec(compile(check, "<check>", "exec"), ns)
            pics = "matplotlib.pyplot" in sys.modules and sys.modules["matplotlib.pyplot"].get_fignums()
            err = "" if out.getvalue().strip() or check or pics else "ничего не напечатано"
        except AssertionError as e: err = "assert: " + str(e)
        except BaseException as e: err = f"{type(e).__name__}: {e}"
        finally: os.chdir(ROOT)
        if "matplotlib.pyplot" in sys.modules: sys.modules["matplotlib.pyplot"].close("all")
    return name, err, time.time() - t


def main():
    r = subprocess.run(["node", "-e", JS, str(ROOT)], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)
    d = json.loads(r.stdout)
    J = [("редактор " + k, c, "") for k, c in d["tries"] if c]
    for i, t, q in d["tasks"]: J += [("решение " + i, t["sol"], t["check"]), ("заготовка " + i, t["start"], t["check"])]
    bad = 0
    with ProcessPoolExecutor() as ex:
        for (name, code, _), (_, err, sec) in zip(J, ex.map(run, J)):
            start = name.startswith("заготовка")
            if start and not err.startswith("assert") or not start and err:
                bad += 1; print("!!!", name, "|", err or "проходит проверку"); "-v" in sys.argv and print(code)
            if sec > 8: print("долго", name, round(sec))
    print("не вошли в уроки:", d["left"]); print("повторы:", d["dup"], "нет такой группы:", d["bad"])
    lost = [x for x in d["deep"] if x]; bad += len(lost)       # разбор стоит не у своей строки: пересоберите ref-deep.js
    print("разборов функций:", len(d["deep"]), "| не у своей строки:", lost[:9])
    print("уроков:", len(d["tasks"]), "| редакторов:", sum(bool(c) for _, c in d["tries"]), "из", len(d["tries"]), "| ошибок:", bad + len(d["dup"]) + len(d["bad"]))
    return bool(bad or d["dup"] or d["bad"])


if __name__ == "__main__": sys.exit(main())
