// Shared pieces for the trainer UI: saved state, DOM helpers, Python highlighting, the "paper"
// textarea, bank composition (a tab = its own items + the banks it includes), and the answer
// checkers used by the Simulate and Analyze levels.
// Everything is hung on DSA.T so cards.js and app.js can use it.
(function (root) {
  "use strict";
  const DSA = root.DSA;
  const T = (DSA.T = {});

  /* ------------------------------------------------------------------ levels */
  T.LEVELS = [
    { key: "mcq", name: "Recognize", sub: "Multiple choice with explanations", book: "open", label: "Open book",
      desc: "Quick checks across every topic. Keep the guide open: each answer explains itself and names the guide section." },
    { key: "trace", name: "Trace", sub: "Predict exactly what Python prints", book: "open", label: "Open book",
      desc: "Read code the way the test asks you to. Write exactly what Python prints, one line per print()." },
    { key: "fill", name: "Complete", sub: "Fill in the missing code", book: "open", label: "Try closed first",
      desc: "Real code from the course with pieces missing. Try each one without the guide first; open it only if you're stuck." },
    { key: "sim", name: "Simulate", sub: "Run the algorithm by hand", book: "closed", label: "Paper first",
      desc: "Do it on paper the way the test asks (draw the table, the tree, the array), then type in your result. The worked solution shows every step." },
    { key: "analyze", name: "Analyze", sub: "The 5-step analysis, by hand", book: "closed", label: "Closed book",
      desc: "Count the operations line by line, build T(n), simplify, and state the Big-O, in the course's five steps. Then compare with the model analysis." },
    { key: "explain", name: "Explain", sub: "Long-answer theory", book: "closed", label: "Closed book",
      desc: "Close the guide. Write the answer the way you would on the test, then mark it against the key points a grader looks for." },
    { key: "code", name: "Write", sub: "Python with real tests", book: "closed", label: "Closed book",
      desc: "Write it on paper first if you can, then type it in exactly as written. The tests run what you'd hand in." },
    { key: "mock", name: "Mock test", sub: "Timed, nothing runs until you hand in", book: "closed", label: "Closed book",
      desc: "Test conditions: a running clock, paper-style questions, and no answers until you hand it in." },
  ];
  T.LV = Object.fromEntries(T.LEVELS.map((l) => [l.key, l]));

  /* ------------------------------------------------------------------ state */
  const KEY = "dsa301-trainer:v1"; // localStorage key: progress stays in this browser only
  const fresh = () => ({ items: {}, peeks: {}, drafts: {}, answers: {}, mock: {}, history: [], ui: {}, theme: null });
  T.S = fresh();
  T.VIEW = {}; // per-visit, not saved
  let saveTimer = null;
  T.save = function () {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(T.S)); } catch (e) { /* storage unavailable */ } }, 200);
  };
  T.load = function () {
    let saved = null;
    try { const raw = localStorage.getItem(KEY); saved = raw ? JSON.parse(raw) : null; } catch (e) { saved = null; }
    T.S = Object.assign(fresh(), saved || {});
  };
  T.reset = function (ids) {
    if (!ids) { const theme = T.S.theme; T.S = fresh(); T.S.theme = theme; }
    else {
      const set = new Set(ids);
      for (const id of set) { delete T.S.items[id]; delete T.S.peeks[id]; }
      for (const k of Object.keys(T.S.answers)) if (set.has(k.split(":").slice(1).join(":"))) delete T.S.answers[k];
      for (const k of Object.keys(T.S.drafts)) if (set.has(k.split(":").slice(1).join(":"))) delete T.S.drafts[k];
    }
    T.VIEW = {};
    T.save();
  };
  T.st = (id) => (T.S.items[id] ? T.S.items[id].s : undefined);
  T.setStatus = function (id, s, extra) {
    const prev = T.S.items[id] || { n: 0 };
    T.S.items[id] = Object.assign({ s, n: (prev.n || 0) + 1, t: Date.now() }, extra || {});
    T.save();
  };
  T.ui = (key) => (T.S.ui[key] = T.S.ui[key] || { i: 0, topic: "all", todo: false });

  /* ------------------------------------------------------------------ banks */
  // A tab's items for one level: its own, then the items of every bank it includes (not their mocks).
  T.tabs = () => DSA.order.filter((id) => DSA.banks[id] && DSA.banks[id].tab);
  T.itemsOf = function (bankId, level) {
    const b = DSA.banks[bankId];
    if (!b) return [];
    const own = (b[level] || []).map((q) => (q.__src ? q : Object.assign(q, { __src: bankId })));
    if (level === "mock") return own;
    const out = [];
    for (const inc of b.includes || []) for (const q of T.itemsOf(inc, level)) out.push(q);
    // own items last for the big tests? No: the new material first, then the review of earlier quizzes.
    return own.concat(out);
  };
  T.topicsOf = (q) => (Array.isArray(q.topic) ? q.topic : [q.topic]);
  T.topicList = function (bankId) {
    const b = DSA.banks[bankId];
    if (!b) return [];
    const seen = new Set(), out = [];
    const add = (id) => { for (const t of (DSA.banks[id] || {}).topics || []) if (!seen.has(t[0])) { seen.add(t[0]); out.push([t[0], t[1], id]); } };
    add(bankId);
    for (const inc of b.includes || []) for (const t of T.topicList(inc)) if (!seen.has(t[0])) { seen.add(t[0]); out.push(t); }
    return out;
  };
  T.levelsOf = function (bankId) {
    return T.LEVELS.filter((l) => T.itemsOf(bankId, l.key).length > 0).map((l, i) => Object.assign({}, l, { n: i + 1 }));
  };
  T.refCodes = function (bankId) {
    const b = DSA.banks[bankId] || {};
    const out = Object.assign({}, b.refCodes || {});
    for (const inc of b.includes || []) Object.assign(out, T.refCodes(inc));
    return out;
  };
  T.guideUrl = (file) => `../guides/${file}.pdf`;
  T.refUrl = function (bankId, ref) {
    const pre = String(ref || "").split(/\s/)[0];
    const file = T.refCodes(bankId)[pre];
    if (file) return T.guideUrl(file);
    // fall back: search every bank
    for (const id of Object.keys(DSA.banks)) { const f = (DSA.banks[id].refCodes || {})[pre]; if (f) return T.guideUrl(f); }
    return null;
  };
  T.levelStats = function (bankId, level) {
    const items = T.itemsOf(bankId, level);
    let r = 0, a = 0, w = 0;
    for (const q of items) { const s = T.st(q.id); if (s === "right") r++; else if (s === "aided") a++; else if (s === "wrong") w++; }
    return { r, a, w, n: items.length };
  };
  T.tabStats = function (bankId) {
    let r = 0, a = 0, w = 0, n = 0;
    for (const l of T.LEVELS) { if (l.key === "mock") continue; const s = T.levelStats(bankId, l.key); r += s.r; a += s.a; w += s.w; n += s.n; }
    return { r, a, w, n };
  };
  T.mockBest = function (bankId) {
    const ids = new Set(T.itemsOf(bankId, "mock").map((m) => m.id));
    const hist = T.S.history.filter((x) => ids.has(x.id));
    return hist.length ? Math.max(...hist.map((x) => x.score / x.max)) : null;
  };

  /* ------------------------------------------------------------------ dom helpers */
  T.h = function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (k === "value") el.value = v;
      else if (k === "checked") el.checked = !!v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  const h = T.h;
  T.esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const esc = T.esc;

  /* Python syntax highlighting for display-only code */
  const PY_KW = "def|class|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|import|from|as|with|pass|break|continue|lambda|try|except|finally|raise|yield|global|nonlocal|del|assert";
  const PY_RE = new RegExp(
    "(#[^\\n]*)" +
    "|((?:[fFrRbB]{0,2})(?:\"\"\"[\\s\\S]*?\"\"\"|'''[\\s\\S]*?'''|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'))" +
    "|\\b(" + PY_KW + ")\\b" +
    "|\\b(self|print|len|range|int|float|str|bool|list|dict|tuple|set|isinstance|super|max|min|abs|sum|enumerate)\\b" +
    "|(\\b\\d+(?:\\.\\d+)?\\b)" +
    "|(\\b[A-Za-z_]\\w*(?=\\())", "g");
  T.hlPy = function (src) {
    let out = "", last = 0, m;
    PY_RE.lastIndex = 0;
    while ((m = PY_RE.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="k">${m[3]}</span>`;
      else if (m[4]) out += `<span class="t">${m[4]}</span>`;
      else if (m[5]) out += `<span class="n">${m[5]}</span>`;
      else if (m[6]) out += `<span class="f">${esc(m[6])}</span>`;
      last = PY_RE.lastIndex;
    }
    return out + esc(src.slice(last));
  };
  T.codeBlock = function (src, label, plain) {
    const pre = h("pre", { class: "code", html: plain ? esc(src) : T.hlPy(src) });
    return label ? h("div", null, h("div", { class: "code-label" }, h("span", null, label)), pre) : pre;
  };
  T.figure = (spec, caption) => (spec && DSA.draw ? DSA.draw(spec, caption) : null);

  /* stable shuffle */
  T.shuffle = function (arr, seed) {
    const r = DSA.rng(seed); const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* paper textarea: Tab indents 4, Enter keeps indentation (and indents after a colon), Backspace un-indents */
  T.paperArea = function (props, onChange) {
    const ta = h("textarea", Object.assign({ class: "paper", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off" }, props));
    const isCode = props && props["data-code"] === "1";
    if (isCode) ta.setAttribute("wrap", "off");
    ta.addEventListener("keydown", (e) => {
      if (!isCode || e.ctrlKey || e.metaKey || e.altKey) return;
      const before = ta.value.slice(0, ta.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input"));
      } else if (e.key === "Enter" && !e.shiftKey) {
        let ind = (line.match(/^\s*/) || [""])[0];
        if (/:\s*(#.*)?$/.test(line)) ind += "    ";
        e.preventDefault(); ta.setRangeText("\n" + ind, ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input"));
      } else if (e.key === "Backspace" && ta.selectionStart === ta.selectionEnd && line.length > 0 && /^ +$/.test(line) && line.length % 4 === 0) {
        e.preventDefault(); ta.setRangeText("", ta.selectionStart - 4, ta.selectionStart, "end"); ta.dispatchEvent(new Event("input"));
      }
    });
    if (onChange) ta.addEventListener("input", () => onChange(ta.value));
    return ta;
  };

  /* inline confirm (works even where window.confirm() is blocked) */
  T.confirmButton = function (label, question, yesLabel, onYes, cls) {
    const wrap = h("span", { class: "confirm" });
    const btn = h("button", { class: "btn " + (cls || ""), type: "button" }, label);
    btn.addEventListener("click", () => {
      wrap.replaceChildren(h("span", null, question),
        h("button", { class: "btn primary", type: "button", onclick: () => { wrap.replaceChildren(btn); onYes(); } }, yesLabel),
        h("button", { class: "btn ghost", type: "button", onclick: () => wrap.replaceChildren(btn) }, "Cancel"));
    });
    wrap.append(btn);
    return wrap;
  };

  /* ------------------------------------------------------------------ answer checking */
  T.cleanLines = (s) => String(s).split("\n").map((x) => x.trim().replace(/\s+/g, " ").toLowerCase()).filter((x) => x !== "");
  T.normBlank = (s) => String(s).replace(/\s+/g, "").replace(/'/g, '"').replace(/;$/, "");
  T.detectPoints = function (text, points) {
    const t = String(text || "");
    return points.map((p) => (p.kw || []).filter((k) => { try { return new RegExp(k, "i").test(t); } catch (e) { return false; } }).length >= (p.min || 1));
  };

  // --- simulate level: cells, sequences, grids, values
  const NOTHING = new Set(["", "-", "–", "—", "none", "null", "empty", "_", "/", "nil"]);
  const isNum = (s) => s !== "" && !isNaN(Number(s));
  T.normCell = function (s) {
    let t = String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ").replace(/^["'](.*)["']$/, "$1");
    if (t === "∞" || t === "infinity" || t === "infty") t = "inf";
    if (t === "tomb" || t === "tombstone") t = "t";
    if (NOTHING.has(t)) t = "";
    return t;
  };
  T.cellEq = function (got, exp) {
    const g = T.normCell(got), e = T.normCell(exp);
    if (g === e) return true;
    if (e === "inf" && g === "") return true;
    if (isNum(g) && isNum(e)) return Math.abs(Number(g) - Number(e)) < 1e-9;
    return false;
  };
  T.normSeq = function (s) {
    return String(Array.isArray(s) ? s.join(" ") : s == null ? "" : s).toLowerCase()
      .replace(/→|->|=>|,|;|\||\//g, " ")
      .replace(/\(\s*/g, "(").replace(/\s*\)/g, ")")
      .replace(/\[\s+/g, "[").replace(/\s+\]/g, "]")
      .replace(/\s+/g, " ").trim();
  };
  // edges: "AB", "A-B", "(A, B)", "B-A" all mean the same undirected edge
  T.normEdges = function (s) {
    const raw = Array.isArray(s) ? s.map((e) => (Array.isArray(e) ? e.join(" ") : String(e))).join(" , ") : String(s == null ? "" : s);
    const toks = [];
    for (const t of raw.toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim().split(" ")) {
      if (!t) continue;
      if (/^[A-Z]{2}$/.test(t)) toks.push(t[0], t[1]); else toks.push(t);
    }
    const out = [];
    for (let i = 0; i + 1 < toks.length; i += 2) out.push([toks[i], toks[i + 1]].sort().join("-"));
    return out;
  };
  T.setTokens = (s) => String(s == null ? "" : s).toLowerCase().split(/[\s,;]+/).map((x) => T.normCell(x)).filter((x) => x !== "").sort().join(" ");
  // returns an array of booleans (cells / grid cells flattened) or a single boolean in an array
  T.checkPart = function (part, val) {
    if (part.type === "cells") return part.expected.map((e, i) => T.cellEq((val || [])[i], e));
    if (part.type === "grid") {
      const out = [];
      const fixed = new Set(part.fixed || []), sets = new Set(part.setCols || []);
      part.rows.forEach((row, r) => row.forEach((e, c) => {
        if (fixed.has(c)) { out.push(true); return; }
        const g = ((val || [])[r] || [])[c];
        out.push(sets.has(c) ? T.setTokens(g) === T.setTokens(e) : T.cellEq(g, e));
      }));
      return out;
    }
    if (part.type === "seq") {
      if (part.match === "edge") return [JSON.stringify(T.normEdges(val)) === JSON.stringify(T.normEdges(part.expected))];
      if (part.match === "set") return [T.setTokens(val) === T.setTokens(Array.isArray(part.expected) ? part.expected.join(" ") : part.expected)];
      return [T.normSeq(val) === T.normSeq(part.expected)];
    }
    // value
    const cands = [part.expected].concat(part.accept || []);
    return [cands.some((e) => T.cellEq(val, e))];
  };
  T.expectedText = function (part) {
    if (part.type === "cells") return part.expected.map((x) => (x === "" || x == null ? "·" : x)).join("  ");
    if (part.type === "seq") return Array.isArray(part.expected) ? part.expected.map((e) => (Array.isArray(e) ? e.join("-") : e)).join(part.match === "edge" ? ", " : " ") : String(part.expected);
    if (part.type === "value") return String(part.expected);
    return "";
  };

  // --- analyze level: evaluate a T(n) the student typed, e.g. "3n + 1", "2n^2+n", "4 log n + 3", "n log2(n)"
  T.evalExpr = function (src, nVal) {
    let s = String(src).toLowerCase().replace(/t\s*\(\s*n\s*\)\s*=/g, "").replace(/\s+/g, "")
      .replace(/·|×/g, "*").replace(/²/g, "^2").replace(/³/g, "^3").replace(/ⁿ/g, "^n").replace(/\*\*/g, "^").replace(/_/g, "").replace(/−/g, "-");
    if (!s) throw new Error("empty");
    let i = 0;
    const FUNCS = ["log2", "log", "lg", "ln", "sqrt"];
    const peek = () => s[i];
    function primary() {
      if (peek() === "(") { i++; const v = expr(); if (peek() !== ")") throw new Error("missing )"); i++; return v; }
      const num = /^\d+(\.\d+)?/.exec(s.slice(i));
      if (num) { i += num[0].length; return parseFloat(num[0]); }
      for (const f of FUNCS) if (s.startsWith(f, i)) {
        i += f.length;
        const arg = unary();
        if (f === "sqrt") return Math.sqrt(arg);
        if (f === "ln") return Math.log(arg);
        return Math.log2(arg);
      }
      if (peek() === "n") { i++; if (peek() === "!") { i++; let f = 1; for (let k = 2; k <= nVal; k++) f *= k; return f; } return nVal; }
      throw new Error("unexpected " + (peek() || "end"));
    }
    function unary() { if (peek() === "-") { i++; return -unary(); } if (peek() === "+") { i++; return unary(); } return power(); }
    function power() { const base = primary(); if (peek() === "^") { i++; return Math.pow(base, unary()); } return base; }
    function term() {
      let v = unary();
      for (;;) {
        if (peek() === "*") { i++; v *= unary(); }
        else if (peek() === "/") { i++; v /= unary(); }
        else if (i < s.length && /[\dn(ls]/.test(peek())) v *= power(); // implicit multiplication: 3n, n log n, 2(n-1)
        else return v;
      }
    }
    function expr() {
      let v = term();
      for (;;) {
        if (peek() === "+") { i++; v += term(); }
        else if (peek() === "-") { i++; v -= term(); }
        else return v;
      }
    }
    const v = expr();
    if (i < s.length) throw new Error("unexpected " + s[i]);
    return v;
  };
  // true / false / null (couldn't parse one side)
  T.sameExpr = function (a, b) {
    try {
      for (const n of [4, 16, 64, 256]) {
        const x = T.evalExpr(a, n), y = T.evalExpr(b, n);
        if (!isFinite(x) || !isFinite(y)) return null;
        if (Math.abs(x - y) > 1e-6 * Math.max(1, Math.abs(y))) return false;
      }
      return true;
    } catch (e) { return null; }
  };
  T.BIGO = [["1", "O(1)"], ["log n", "O(log n)"], ["n", "O(n)"], ["n log n", "O(n log n)"], ["n^2", "O(n²)"], ["n^3", "O(n³)"], ["2^n", "O(2ⁿ)"], ["n!", "O(n!)"]];
})(typeof window !== "undefined" ? window : globalThis);
