// Runs Python in the browser with Pyodide (CPython compiled to WebAssembly).
// Pyodide (~10 MB) is downloaded the first time a student runs code, then cached by the browser.
// It lives in a Web Worker so an infinite loop can be stopped: if a job takes too long, the
// worker is terminated and a fresh one is started.
//
//   DSA.py.run(code)                         -> {out, err, line, timeout}
//   DSA.py.tests(code, tests, mustRecurse)   -> {results:[{name, pass, msg, line, out}], recurse, syntax, timeout}
//   DSA.py.onStatus(fn)                      fn("idle" | "loading" | "ready" | "busy" | "failed", detail)
(function (root) {
  const DSA = (root.DSA = root.DSA || {});
  const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/";

  // The Python side. Student code is compiled as "<your code>" so tracebacks can point at their lines.
  const HELPERS = String.raw`
import json, io, ast, traceback, contextlib, sys
sys.setrecursionlimit(2000)

def _where(e):
    line = None
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == "<your code>":
            line = fr.lineno
    return line

def _recurses(code, name):
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == name:
            for sub in ast.walk(node):
                if isinstance(sub, ast.Call):
                    f = sub.func
                    if (isinstance(f, ast.Name) and f.id == name) or (isinstance(f, ast.Attribute) and f.attr == name):
                        return True
    return False

def run_job(job_json):
    job = json.loads(job_json)
    code = job["code"]
    if job["kind"] == "run":
        buf = io.StringIO()
        err = None
        line = None
        try:
            compiled = compile(code, "<your code>", "exec")
            with contextlib.redirect_stdout(buf):
                exec(compiled, {"__name__": "__main__"})
        except SyntaxError as e:
            err = "SyntaxError: " + str(e.msg)
            line = e.lineno
        except RecursionError as e:
            err = "RecursionError: maximum recursion depth exceeded (is your base case ever reached?)"
            line = _where(e)
        except Exception as e:
            err = type(e).__name__ + ": " + str(e)
            line = _where(e)
        return json.dumps({"out": buf.getvalue()[:20000], "err": err, "line": line})

    try:
        compiled = compile(code, "<your code>", "exec")
    except SyntaxError as e:
        return json.dumps({"syntax": "SyntaxError: " + str(e.msg), "line": e.lineno})
    results = []
    for t in job["tests"]:
        buf = io.StringIO()
        ns = {"__name__": "__main__"}
        stage = "your code"
        try:
            with contextlib.redirect_stdout(buf):
                exec(compiled, ns)
                stage = "test"
                exec(compile(t["code"], "<test>", "exec"), ns)
            results.append({"name": t["name"], "pass": True, "out": buf.getvalue()[:4000]})
        except AssertionError as e:
            results.append({"name": t["name"], "pass": False, "kind": "assert", "msg": str(e) or "the result wasn't what the test expected", "out": buf.getvalue()[:4000], "test": t["code"]})
        except RecursionError as e:
            results.append({"name": t["name"], "pass": False, "kind": "error", "msg": "RecursionError: maximum recursion depth exceeded (is your base case ever reached?)", "line": _where(e), "out": buf.getvalue()[:4000], "test": t["code"]})
        except Exception as e:
            results.append({"name": t["name"], "pass": False, "kind": "error", "stage": stage, "msg": type(e).__name__ + ": " + str(e), "line": _where(e), "out": buf.getvalue()[:4000], "test": t["code"]})
    rec = _recurses(code, job["mustRecurse"]) if job.get("mustRecurse") else None
    return json.dumps({"results": results, "recurse": rec})
`;

  const WORKER_SRC = `
importScripts(${JSON.stringify(PYODIDE + "pyodide.js")});
const ready = loadPyodide({ indexURL: ${JSON.stringify(PYODIDE)} }).then((py) => {
  py.runPython(${JSON.stringify(HELPERS)});
  postMessage({ type: "ready" });
  return py;
}).catch((e) => { postMessage({ type: "failed", error: String(e) }); throw e; });
onmessage = async (e) => {
  const { id, job } = e.data;
  let py;
  try { py = await ready; } catch (err) { postMessage({ type: "result", id, result: { fatal: "Python failed to load: " + err } }); return; }
  try {
    py.globals.set("JOB_JSON", JSON.stringify(job));
    const out = py.runPython("run_job(JOB_JSON)");
    postMessage({ type: "result", id, result: JSON.parse(out) });
  } catch (err) {
    postMessage({ type: "result", id, result: { fatal: String(err) } });
  }
};`;

  let worker = null, ready = false, status = "idle", statusDetail = "";
  let nextId = 1;
  const pending = new Map();      // id -> {resolve, job, timer}
  const queue = [];               // jobs waiting for the worker to be ready
  const listeners = new Set();
  const setStatus = (s, d) => { status = s; statusDetail = d || ""; listeners.forEach((fn) => { try { fn(s, statusDetail); } catch (e) { /* ignore */ } }); };

  function start() {
    if (worker) return;
    ready = false;
    setStatus("loading", "Loading Python (about 10 MB, first time only)…");
    let url;
    try {
      url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
      worker = new Worker(url);
    } catch (e) {
      setStatus("failed", "This browser can't start a Web Worker here: " + e.message);
      return;
    }
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "ready") { ready = true; setStatus("ready"); while (queue.length) send(queue.shift()); }
      else if (m.type === "failed") { setStatus("failed", "Couldn't load Python. Check your internet connection (Pyodide comes from cdn.jsdelivr.net). " + m.error); for (const p of [...queue]) finish(p.id, { fatal: "Python failed to load." }); queue.length = 0; }
      else if (m.type === "result") finish(m.id, m.result);
    };
    worker.onerror = (e) => { setStatus("failed", "Python worker error: " + (e.message || "unknown")); };
  }
  function finish(id, result) {
    const p = pending.get(id);
    if (!p) return;
    clearTimeout(p.timer);
    pending.delete(id);
    if (!pending.size && ready) setStatus("ready");
    p.resolve(result);
  }
  function send(p) {
    setStatus("busy", "Running…");
    p.timer = setTimeout(() => {
      // too long: probably an infinite loop. Kill the worker; everything in flight times out.
      const all = [...pending.keys()];
      worker.terminate(); worker = null; ready = false;
      for (const id of all) finish(id, { timeout: true });
      start();
    }, p.limit);
    worker.postMessage({ id: p.id, job: p.job });
  }
  function submit(job, limit) {
    start();
    return new Promise((resolve) => {
      const p = { id: nextId++, job, resolve, limit };
      pending.set(p.id, p);
      if (ready) send(p); else queue.push(p);
    });
  }

  DSA.py = {
    run: (code) => submit({ kind: "run", code }, 6000),
    tests: (code, tests, mustRecurse) => submit({ kind: "tests", code, tests, mustRecurse: mustRecurse || "" }, 4000 + 1500 * tests.length),
    warm: () => start(),
    status: () => status,
    detail: () => statusDetail,
    onStatus: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
})(typeof window !== "undefined" ? window : globalThis);
