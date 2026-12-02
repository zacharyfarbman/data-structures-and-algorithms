#!/usr/bin/env node
// Checks every question bank in trainer/banks/.
//
//   node scripts/check-banks.mjs            all banks
//   node scripts/check-banks.mjs quiz4      one bank (and nothing it includes)
//
// - ids unique across all banks; topics valid; required fields present
// - trace: runs the code with python3 and compares the printed lines with `answer`
// - code (and mock items that have tests): runs the model answer against its own tests,
//   checks mustRecurse and forbid against the model
// - sim: builds every item with its engine (trainer/js/engines-*.js)
// Needs Node 18+ and python3 on your PATH.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv[2] || null;
const problems = [];
const warn = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);

// ---- load core, engines, banks into one sandbox ----
const sandbox = { console, Math, JSON, Object, Array, Set, Map, String, Number, Boolean, RegExp, Error };
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
vm.createContext(sandbox);
const load = (f) => vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
load(path.join(root, "trainer/js/core.js"));
const jsDir = path.join(root, "trainer/js");
const engineFiles = fs.readdirSync(jsDir).filter((f) => /^engines.*\.js$/.test(f)).sort();
const enginesFile = engineFiles.length ? path.join(jsDir, engineFiles[0]) : path.join(jsDir, "engines.js");
for (const f of engineFiles) {
  try { load(path.join(jsDir, f)); } catch (e) { bad(f, "failed to load: " + e.message); }
}
if (!engineFiles.length) warn.push("no trainer/js/engines*.js found: sim items not checked");
const bankDir = path.join(root, "trainer/banks");
for (const f of fs.readdirSync(bankDir).filter((f) => f.endsWith(".js")).sort()) {
  try { load(path.join(bankDir, f)); } catch (e) { bad(f, "failed to load: " + e.message); }
}
const DSA = sandbox.DSA;

// ---- python helpers ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-check-"));
function py(src, timeout = 10000) {
  const f = path.join(tmp, "t.py");
  fs.writeFileSync(f, src);
  const r = spawnSync("python3", ["-I", f], { encoding: "utf8", timeout, cwd: tmp });
  return { out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error) : ""), code: r.status };
}
const RUNNER = String.raw`
import json, sys, ast, io, os, contextlib
spec = json.loads(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), "spec.json")).read())
code = spec["code"]
res = {"tests": [], "recurse": None, "forbid": []}
for t in spec["tests"]:
    ns = {"__name__": "__main__"}
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(code, "solution.py", "exec"), ns)
            exec(compile(t["code"], "test.py", "exec"), ns)
        res["tests"].append([t["name"], True, ""])
    except AssertionError as e:
        res["tests"].append([t["name"], False, "AssertionError: " + str(e)])
    except Exception as e:
        res["tests"].append([t["name"], False, type(e).__name__ + ": " + str(e)])
name = spec.get("mustRecurse")
if name:
    tree = ast.parse(code)
    ok = False
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == name:
            for sub in ast.walk(node):
                if isinstance(sub, ast.Call):
                    f = sub.func
                    if (isinstance(f, ast.Name) and f.id == name) or (isinstance(f, ast.Attribute) and f.attr == name):
                        ok = True
    res["recurse"] = ok
print("@@RESULT@@" + json.dumps(res))
`;
function runTests(code, tests, mustRecurse) {
  fs.writeFileSync(path.join(tmp, "spec.json"), JSON.stringify({ code, tests, mustRecurse }));
  const r = py(RUNNER, 30000);
  const m = r.out.match(/@@RESULT@@(.*)/);
  if (!m) return { error: r.err || "runner crashed" };
  return JSON.parse(m[1]);
}
const cleanLines = (s) => String(s).split("\n").map((x) => x.trim().replace(/\s+/g, " ").toLowerCase()).filter((x) => x !== "");

// ---- checks ----
const ids = new Map();
const LEVELS = ["mcq", "trace", "fill", "sim", "analyze", "explain", "code", "mock"];
const BIGO = ["1", "log n", "n", "n log n", "n^2", "n^3", "2^n", "n!"];
let counts = {};

for (const [bid, b] of Object.entries(DSA.banks)) {
  for (const lv of LEVELS) for (const it of b[lv] || []) {
    const where = `${bid}/${lv}/${it.id}`;
    if (!it.id) { bad(`${bid}/${lv}`, "item without id"); continue; }
    if (ids.has(it.id)) bad(where, `duplicate id (also in ${ids.get(it.id)})`);
    ids.set(it.id, `${bid}/${lv}`);
  }
}

for (const [bid, b] of Object.entries(DSA.banks)) {
  if (only && bid !== only) continue;
  const topicKeys = new Set((b.topics || []).map((t) => t[0]));
  for (const inc of b.includes || []) {
    if (!DSA.banks[inc]) warn.push(`${bid}: includes unknown bank "${inc}"`);
    else for (const t of DSA.banks[inc].topics || []) topicKeys.add(t[0]);
  }
  for (const f of ["tab", "title"]) if (!b[f]) bad(bid, `missing ${f}`);
  for (const [, file] of Object.entries(b.refCodes || {})) {
    if (!fs.existsSync(path.join(root, "guides/src", file + ".typ"))) warn.push(`${bid}: refCodes points at missing guide ${file}.typ`);
  }
  counts[bid] = {};
  for (const lv of LEVELS) {
    const items = b[lv] || [];
    counts[bid][lv] = items.length;
    for (const it of items) {
      const where = `${bid}/${lv}/${it.id}`;
      if (lv !== "mock") {
        for (const t of [].concat(it.topic || [])) if (!topicKeys.has(t)) bad(where, `unknown topic "${t}"`);
        if (!it.topic) bad(where, "missing topic");
        if (!it.ref) warn.push(`${where}: no ref`);
        else {
          const pre = String(it.ref).split(/\s/)[0];
          const codes = Object.assign({}, b.refCodes || {}, ...(b.includes || []).map((i) => (DSA.banks[i] || {}).refCodes || {}));
          if (!codes[pre]) warn.push(`${where}: ref prefix "${pre}" not in refCodes`);
        }
      }
      if (lv === "mcq") {
        if (!it.q || !Array.isArray(it.opts) || it.opts.length < 2) bad(where, "needs q and opts");
        if (!(Number.isInteger(it.a) && it.a >= 0 && it.a < (it.opts || []).length)) bad(where, "a is not a valid option index");
        if (!it.why) warn.push(`${where}: no why`);
        if (new Set(it.opts).size !== (it.opts || []).length) bad(where, "duplicate options");
      }
      if (lv === "trace") {
        if (!it.code || !Array.isArray(it.answer)) { bad(where, "needs code and answer[]"); continue; }
        const r = py(it.code);
        if (r.code !== 0) { bad(where, "python error: " + r.err.trim().split("\n").pop()); continue; }
        const got = cleanLines(r.out), exp = cleanLines(it.answer.join("\n"));
        if (JSON.stringify(got) !== JSON.stringify(exp)) bad(where, `answer mismatch\n    expected: ${JSON.stringify(it.answer)}\n    python:   ${JSON.stringify(r.out.split("\n").filter((x) => x.trim()))}`);
      }
      if (lv === "fill") {
        const n = (it.tpl.match(/⟦\d+⟧/g) || []).length;
        if (n !== (it.blanks || []).length) bad(where, `${n} blanks in tpl but ${(it.blanks || []).length} in blanks`);
        // the model (first accepted answers) should at least compile
        let filled = it.tpl;
        (it.blanks || []).forEach((acc, i) => { filled = filled.split(`⟦${i}⟧`).join(acc[0]); });
        const r = py(`import ast\nast.parse(${JSON.stringify(filled)})`);
        if (r.code !== 0) warn.push(`${where}: filled template doesn't parse as Python: ${r.err.trim().split("\n").pop()}`);
      }
      if (lv === "analyze") {
        for (const f of ["code", "bigO", "model", "points"]) if (!it[f]) bad(where, `missing ${f}`);
        if (it.bigO && !BIGO.includes(it.bigO)) bad(where, `bigO "${it.bigO}" not one of ${BIGO.join(", ")}`);
        if (it.tn) {
          try {
            const f = new Function("n", "log2", "log", `return (${it.tn.replace(/\^/g, "**")})`);
            const v = f(16, Math.log2, Math.log2);
            if (!Number.isFinite(v)) bad(where, `tn "${it.tn}" doesn't evaluate`);
          } catch (e) { bad(where, `tn "${it.tn}" doesn't evaluate: ${e.message}`); }
        }
      }
      if (lv === "explain") {
        if (!it.q || !it.points || !it.model || !it.marks) bad(where, "needs q, marks, points, model");
        for (const p of it.points || []) for (const k of p.kw || []) { try { new RegExp(k, "i"); } catch (e) { bad(where, `bad regex ${k}`); } }
      }
      if (lv === "code") checkCode(where, it, it.model);
      if (lv === "sim") {
        const eng = DSA.engines && DSA.engines[it.engine];
        if (!eng) { if (fs.existsSync(enginesFile)) bad(where, `unknown engine "${it.engine}"`); continue; }
        try {
          const out = eng.build(it.params || {});
          if (!out || !Array.isArray(out.parts) || !out.parts.length) bad(where, "engine returned no parts");
          if (it.random) {
            for (let s = 0; s < 5; s++) {
              const p = eng.random(DSA.rng(it.id + s), it.params || {});
              const o2 = eng.build(p);
              if (!o2.parts.length) bad(where, "random params gave no parts");
            }
          }
        } catch (e) { bad(where, `engine threw: ${e.message}`); }
      }
      if (lv === "mock") {
        let total = 0;
        for (const part of it.parts || []) for (const [k, q] of (part.items || []).entries()) {
          total += q.marks || 0;
          if (!q.marks) bad(`${where}/${part.name}#${k}`, "missing marks");
          if (!q.points && !q.rubric) bad(`${where}/${part.name}#${k}`, "needs points or rubric");
          if (q.rubric) { const s = q.rubric.reduce((a, r) => a + (r.m || 0), 0); if (s !== q.marks) bad(`${where}/${part.name}#${k}`, `rubric marks add to ${s}, item says ${q.marks}`); }
          if (q.points && q.points.length !== q.marks) warn.push(`${where}/${part.name}#${k}: ${q.points.length} points for ${q.marks} marks`);
          if (q.tests) checkCode(`${where}/${part.name}#${k}`, q, q.modelCode);
        }
        if (!total) bad(where, "mock has no marks");
      }
    }
  }
}

function checkCode(where, it, model) {
  if (!model || !Array.isArray(it.tests) || !it.tests.length) { bad(where, "needs model and tests"); return; }
  const r = runTests(model, it.tests, it.mustRecurse);
  if (r.error) { bad(where, "runner: " + r.error.trim().split("\n").slice(-3).join(" | ")); return; }
  for (const [name, ok, msg] of r.tests) if (!ok) bad(where, `model fails test "${name}": ${msg}`);
  if (it.mustRecurse && !r.recurse) bad(where, `model isn't recursive in ${it.mustRecurse}`);
  for (const [re, msg] of it.forbid || []) if (new RegExp(re).test(model)) bad(where, `model breaks its own forbid rule: ${msg}`);
  if (it.starter) {
    const s = py(`import ast\nast.parse(${JSON.stringify(it.starter)})`);
    if (s.code !== 0) bad(where, "starter doesn't parse: " + s.err.trim().split("\n").pop());
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log("Items per bank:");
for (const [bid, c] of Object.entries(counts)) console.log(`  ${bid.padEnd(9)} ` + LEVELS.map((l) => `${l} ${c[l]}`).join(" · "));
if (warn.length) { console.log(`\n${warn.length} warning(s):`); for (const w of warn) console.log("  ! " + w); }
if (problems.length) { console.log(`\n${problems.length} problem(s):`); for (const p of problems) console.log("  ✗ " + p); }
console.log(`\n${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
