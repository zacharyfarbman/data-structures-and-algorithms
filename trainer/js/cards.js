// One "sheet" per question: the card builders for every level except the mock test.
//   DSA.cards[level](card, item, ctx)   ctx = { bank, level (with .book), n, render }
(function (root) {
  "use strict";
  const DSA = root.DSA, T = DSA.T, h = T.h, esc = T.esc;
  const cards = (DSA.cards = {});
  const view = (id) => T.VIEW[id] || (T.VIEW[id] = { tries: 0 });

  /* ---------------------------------------------------------------- meta row */
  function metaRow(q, ctx, extra) {
    const s = T.st(q.id);
    const topicName = Object.fromEntries(T.topicList(ctx.bank).map((t) => [t[0], t[1]]));
    const row = h("div", { class: "q-meta" }, h("span", { class: "q-num" }, `Q${ctx.n}`),
      T.topicsOf(q).map((k) => h("span", { class: "chip" }, topicName[k] || k)));
    if (q.__src && q.__src !== ctx.bank) row.append(h("span", { class: "chip from", title: "Review item from an earlier tab" }, "From " + (DSA.banks[q.__src].tab || q.__src)));
    if (q.marks) row.append(h("span", { class: "chip marks" }, `${q.marks} mark${q.marks > 1 ? "s" : ""}`));
    if (q.level && ctx.level.key === "code") row.append(h("span", { class: "chip" }, q.level));
    if (q.ref) {
      const url = T.refUrl(ctx.bank, q.ref);
      if (ctx.level.book === "open" || T.S.peeks[q.id]) row.append(url ? h("a", { class: "chip ref", href: url, target: "_blank", rel: "noopener", title: "Open the guide (PDF)" }, `Guide: ${q.ref}`) : h("span", { class: "chip ref" }, `Guide: ${q.ref}`));
      else row.append(h("button", { class: "chip ref", type: "button", style: "cursor:pointer", onclick: () => { T.S.peeks[q.id] = true; T.save(); ctx.render(); }, title: "Shows which guide section covers this. Counts as help." }, "Peek at guide section"));
    }
    if (s) row.append(h("span", { class: "chip last-" + s }, s === "right" ? "Last time: right" : s === "aided" ? "Last time: right with help" : "Last time: missed"));
    if (extra) row.append(extra);
    return row;
  }
  cards.metaRow = metaRow;
  const lead = (cls, title, body) => h("div", { class: "feedback " + cls }, h("strong", { class: "lead" }, title), body == null ? null : typeof body === "string" ? h("div", { html: body }) : body);

  /* ---------------------------------------------------------------- 1 recognize */
  cards.mcq = function (card, q, ctx) {
    const v = view(q.id);
    card.append(metaRow(q, ctx), h("div", { class: "q-text", html: q.q }));
    if (q.code) card.append(T.codeBlock(q.code));
    if (q.draw) card.append(T.figure(q.draw));
    const order = v.order || (v.order = T.shuffle(q.opts.map((_, i) => i), q.id + ":" + ((T.S.items[q.id] && T.S.items[q.id].n) || 0)));
    const opts = h("div", { class: "opts" });
    order.forEach((oi, pos) => {
      const answered = v.choice != null;
      let cls = "opt";
      if (answered && oi === q.a) cls += " is-right";
      else if (answered && oi === v.choice) cls += " is-wrong";
      opts.append(h("button", { class: cls, type: "button", disabled: answered, onclick: () => { v.choice = oi; T.setStatus(q.id, oi === q.a ? "right" : "wrong"); ctx.render(); } },
        h("span", { class: "letter" }, "ABCDEFG"[pos]), h("span", { html: q.opts[oi] })));
    });
    card.append(opts);
    if (v.choice != null) card.append(lead(v.choice === q.a ? "ok" : "bad", v.choice === q.a ? "Right" : "Not this time", q.why || ""));
  };

  /* ---------------------------------------------------------------- 2 trace */
  cards.trace = function (card, q, ctx) {
    const v = view(q.id);
    card.append(metaRow(q, ctx), h("div", { class: "q-text" }, q.q ? h("div", { html: q.q }) : "What does Python print?"), T.codeBlock(q.code));
    const key = "trace:" + q.id;
    const ta = T.paperArea({ id: "ans-" + q.id, rows: Math.max(3, q.answer.length + 1), "aria-label": "Your answer, one printed line per line", value: T.S.answers[key] || "" }, (val) => { T.S.answers[key] = val; T.save(); });
    card.append(h("div", null, h("div", { class: "paper-label" }, h("label", { for: ta.id }, "Output, one line per print()"), h("span", null, "Not case-sensitive")), ta));
    const doCheck = () => {
      const got = T.cleanLines(ta.value), want = T.cleanLines(q.answer.join("\n"));
      if (!got.length) return;
      v.tries++;
      const ok = got.length === want.length && got.every((x, i) => x === want[i]);
      if (ok) { v.ok = true; T.setStatus(q.id, v.tries === 1 && !v.revealed ? "right" : "aided"); }
      else {
        v.ok = false;
        v.hint = got.length !== want.length ? `You wrote ${got.length} line${got.length === 1 ? "" : "s"}; the code prints ${want.length}.` : `Line ${got.findIndex((x, i) => x !== want[i]) + 1} doesn't match.`;
        if (v.tries === 1) T.setStatus(q.id, "wrong");
      }
      ctx.render();
    };
    card.append(h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: doCheck }, "Check"),
      !v.ok && !v.revealed && v.tries > 0 ? h("button", { class: "btn ghost", type: "button", onclick: () => { v.revealed = true; T.setStatus(q.id, "wrong"); ctx.render(); } }, "Show the answer") : null));
    if (v.ok) card.append(lead("ok", v.tries === 1 ? "Exactly right" : "Right", q.why || ""));
    else if (v.revealed) card.append(lead("info", "Answer", h("div", null, T.codeBlock(q.answer.join("\n"), null, true), h("div", { html: q.why || "" }))));
    else if (v.tries > 0) card.append(lead("bad", "Not quite", v.hint + " Trace it again line by line: write the value of every variable as it changes."));
  };

  /* ---------------------------------------------------------------- 3 complete */
  cards.fill = function (card, q, ctx) {
    const v = view(q.id);
    const key = "fill:" + q.id;
    const vals = (T.S.answers[key] = T.S.answers[key] || q.blanks.map(() => ""));
    card.append(metaRow(q, ctx), h("div", { class: "q-text" }, h("strong", null, q.title || ""), h("div", { html: q.task || "" })));
    const pre = h("pre", { class: "code fill" });
    const parts = q.tpl.split(/⟦(\d+)⟧/);
    const doCheck = () => {
      const marks = q.blanks.map((acc, bi) => acc.map(T.normBlank).includes(T.normBlank(vals[bi] || "")));
      const d = q.distinct || [];
      if (d.length === 2 && marks[d[0]] && marks[d[1]] && T.normBlank(vals[d[0]]) === T.normBlank(vals[d[1]])) marks[d[1]] = false;
      v.tries++; v.marks = marks;
      if (marks.every(Boolean)) { v.ok = true; T.setStatus(q.id, v.tries === 1 && !v.revealed ? "right" : "aided"); }
      else if (v.tries === 1) T.setStatus(q.id, "wrong");
      ctx.render();
    };
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) { pre.append(h("span", { html: T.hlPy(parts[i]) })); continue; }
      const bi = parseInt(parts[i], 10);
      const width = Math.max(3, ...q.blanks[bi].map((x) => x.length)) + 1;
      const inp = h("input", { type: "text", "aria-label": `Blank ${bi + 1}`, spellcheck: "false", autocomplete: "off", autocapitalize: "off", style: `width:${width}ch`, value: vals[bi] || "" });
      if (v.marks) inp.classList.add(v.marks[bi] ? "ok" : "bad");
      inp.addEventListener("input", () => { vals[bi] = inp.value; inp.classList.remove("ok", "bad"); T.save(); });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") doCheck(); });
      pre.append(inp);
    }
    card.append(pre);
    card.append(h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: doCheck }, "Check"),
      v.tries > 0 && !v.ok ? h("button", { class: "btn ghost", type: "button", onclick: () => {
        q.blanks.forEach((acc, bi) => { vals[bi] = acc[0]; }); v.revealed = true; v.marks = q.blanks.map(() => true); T.setStatus(q.id, "wrong"); T.save(); ctx.render();
      } }, "Fill in the answers") : null));
    if (v.ok) card.append(lead("ok", v.tries === 1 ? "All blanks right" : "Got there", "Read the finished code once more, line by line. That's the version to be able to write from memory."));
    else if (v.revealed) card.append(lead("info", "Answers filled in", "Study it, then come back with “Only ones not yet right” ticked and do it from scratch."));
    else if (v.marks) card.append(lead("bad", `${v.marks.filter(Boolean).length} of ${v.marks.length} right`, "Fix the red blanks and check again."));
  };

  /* ---------------------------------------------------------------- 4 simulate */
  function simProblem(q) {
    const eng = DSA.engines[q.engine];
    if (!eng) throw new Error(`The "${q.engine}" engine isn't loaded.`);
    const saved = T.S.answers["simseed:" + q.id];
    const params = saved && eng.random ? eng.random(DSA.rng(saved), q.params || {}) : q.params || {};
    return eng.build(params);
  }
  function partInput(part, pi, store, marks) {
    const box = h("div", { class: "part" });
    box.append(h("div", { class: "pl" }, h("span", null, part.label || `Part ${pi + 1}`), part.format ? h("span", { class: "fmt", html: part.format }) : null));
    const mk = (el, ok) => { if (ok === true) el.classList.add("ok"); else if (ok === false) el.classList.add("bad"); };
    const set = (val) => { store[pi] = val; T.save(); };
    if (part.type === "cells") {
      const vals = Array.isArray(store[pi]) ? store[pi] : (store[pi] = part.expected.map(() => ""));
      const row = h("div", { class: "cells" });
      part.expected.forEach((_, i) => {
        const inp = h("input", { type: "text", value: vals[i] || "", "aria-label": `${part.label || "cell"} index ${i + (part.start || 0)}`, spellcheck: "false", autocomplete: "off" });
        inp.addEventListener("input", () => { vals[i] = inp.value; inp.classList.remove("ok", "bad"); set(vals); });
        if (marks) mk(inp, marks[i]);
        row.append(h("div", { class: "cell" }, inp, h("span", { class: "ix" }, String(i + (part.start || 0)))));
      });
      box.append(row);
    } else if (part.type === "grid") {
      const vals = Array.isArray(store[pi]) ? store[pi] : (store[pi] = part.rows.map((r) => r.map(() => "")));
      const fixed = new Set(part.fixed || []);
      const t = h("table", { class: "gridin" });
      if (part.cols) t.append(h("tr", null, part.cols.map((c) => h("th", null, c))));
      let k = 0;
      part.rows.forEach((row, r) => {
        const tr = h("tr");
        row.forEach((cell, c) => {
          if (fixed.has(c)) { tr.append(h("td", { class: "fixed" }, String(cell))); k++; return; }
          const inp = h("input", { type: "text", value: (vals[r] || [])[c] || "", spellcheck: "false", autocomplete: "off", "aria-label": `${part.cols ? part.cols[c] : "col " + c}, row ${r + 1}` });
          inp.addEventListener("input", () => { vals[r][c] = inp.value; inp.classList.remove("ok", "bad"); set(vals); });
          if (marks) mk(inp, marks[k]);
          k++;
          tr.append(h("td", null, inp));
        });
        t.append(tr);
      });
      box.append(h("div", { style: "overflow-x:auto" }, t));
    } else {
      const inp = h("input", { type: "text", class: "line", value: store[pi] || "", placeholder: part.placeholder || "", spellcheck: "false", autocomplete: "off", "aria-label": part.label || "answer" });
      if (part.type === "value") inp.style.maxWidth = "16em";
      inp.addEventListener("input", () => { inp.classList.remove("ok", "bad"); set(inp.value); });
      if (marks) mk(inp, marks[0]);
      box.append(inp);
    }
    return box;
  }
  function stepper(steps, v, ctx) {
    const i = Math.min(v.step || 0, steps.length - 1);
    const st = steps[i];
    const prog = h("div", { class: "prog" }, steps.map((_, k) => h("i", { class: k <= i ? "on" : "", title: `Step ${k + 1}`, onclick: () => { v.step = k; ctx.render(); } })));
    return h("div", { class: "stepper" },
      h("div", { class: "sh" }, h("b", null, `Worked solution · step ${i + 1} of ${steps.length}`), prog),
      h("div", { class: "stxt", html: st.text || "" }),
      st.draw ? T.figure(st.draw) : null,
      h("div", { class: "actions" },
        h("button", { class: "btn ghost", type: "button", disabled: i === 0, onclick: () => { v.step = i - 1; ctx.render(); } }, "← Step back"),
        i < steps.length - 1 ? h("button", { class: "btn", type: "button", onclick: () => { v.step = i + 1; ctx.render(); } }, "Next step →") : h("span", { class: "muted small" }, "That's the final state.")));
  }
  cards.sim = function (card, q, ctx) {
    const v = view(q.id);
    card.append(metaRow(q, ctx, q.random ? h("span", { class: "chip" }, "↻ endless") : null));
    if (q.title) card.append(h("h2", { style: "font-size:28px;text-transform:uppercase" }, q.title));
    let prob;
    try { prob = v.prob || (v.prob = simProblem(q)); }
    catch (e) { card.append(lead("warn", "Can't build this problem", esc(e.message))); return; }
    if (q.intro) card.append(h("div", { class: "prompt", html: q.intro }));
    card.append(h("div", { class: "prompt", html: prob.prompt || "" }));
    if (prob.draw) card.append(T.figure(prob.draw));
    card.append(h("p", { class: "small muted", style: "margin:0" }, "Work it out on paper first, the way you'd show it on the test. Then type in your result."));
    const key = "sim:" + q.id;
    const store = (T.S.answers[key] = Array.isArray(T.S.answers[key]) && T.S.answers[key].length === prob.parts.length ? T.S.answers[key] : prob.parts.map(() => null));
    prob.parts.forEach((p, pi) => card.append(partInput(p, pi, store, v.marks ? v.marks[pi] : null)));
    if (v.revealed) {
      card.append(h("div", { class: "feedback info" }, h("strong", { class: "lead" }, "Answer"), prob.parts.map((p) => {
        if (p.type === "grid") return h("div", null, h("div", { class: "small muted" }, p.label || ""), DSA.drawInner({ kind: "table", head: p.cols, rows: p.rows }));
        return h("div", null, h("span", { class: "small muted" }, (p.label || "") + ": "), h("span", { class: "expected" }, T.expectedText(p)));
      })));
    }
    const doCheck = () => {
      v.marks = prob.parts.map((p, pi) => T.checkPart(p, store[pi]));
      v.tries++;
      const all = v.marks.every((m) => m.every(Boolean));
      if (all) { v.ok = true; T.setStatus(q.id, v.tries === 1 && !v.revealed && !v.sawSteps ? "right" : "aided"); }
      else { v.ok = false; if (v.tries === 1) T.setStatus(q.id, "wrong"); }
      ctx.render();
    };
    const newProblem = () => {
      T.S.answers["simseed:" + q.id] = String(Date.now());
      delete T.S.answers[key];
      T.VIEW[q.id] = { tries: 0 };
      T.save(); ctx.render();
    };
    card.append(h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: doCheck }, "Check"),
      h("button", { class: "btn", type: "button", onclick: () => { v.showSteps = !v.showSteps; if (!v.ok) v.sawSteps = true; ctx.render(); } }, v.showSteps ? "Hide worked solution" : "Worked solution"),
      v.tries > 0 && !v.ok && !v.revealed ? h("button", { class: "btn ghost", type: "button", onclick: () => { v.revealed = true; if (T.st(q.id) !== "right") T.setStatus(q.id, "wrong"); ctx.render(); } }, "Show the answer") : null,
      h("span", { class: "spacer" }),
      q.random && DSA.engines[q.engine] && DSA.engines[q.engine].random ? h("button", { class: "btn accent", type: "button", onclick: newProblem, title: "Same kind of problem, new numbers" }, "New problem ↻") : null,
      T.S.answers["simseed:" + q.id] ? h("button", { class: "btn ghost", type: "button", onclick: () => { delete T.S.answers["simseed:" + q.id]; delete T.S.answers[key]; T.VIEW[q.id] = { tries: 0 }; T.save(); ctx.render(); } }, "Original problem") : null));
    if (v.marks) {
      const right = v.marks.map((m) => m.filter(Boolean).length).reduce((a, b) => a + b, 0), total = v.marks.map((m) => m.length).reduce((a, b) => a + b, 0);
      if (v.ok) card.append(lead("ok", v.tries === 1 ? "All correct" : "Correct now", (prob.note || "") + (q.random ? "<p>Press <b>New problem ↻</b> for another one like it.</p>" : "")));
      else card.append(lead("bad", `${right} of ${total} right`, "Red boxes are wrong. Step through the worked solution to find the step where your work went a different way."));
    }
    if (v.showSteps && prob.steps && prob.steps.length) card.append(stepper(prob.steps, v, ctx));
  };

  /* ---------------------------------------------------------------- 5 analyze */
  cards.analyze = function (card, q, ctx) {
    const v = view(q.id);
    const key = "an:" + q.id;
    const a = (T.S.answers[key] = T.S.answers[key] || { vars: "", counts: [], tn: "", base: "", rec: "", bigO: null });
    const save = () => T.save();
    const recursive = q.kind === "recursive";
    card.append(metaRow(q, ctx, h("span", { class: "chip" }, recursive ? "Recursive" : "Iterative")));
    if (q.title) card.append(h("h2", { style: "font-size:28px;text-transform:uppercase" }, q.title));
    card.append(h("div", { class: "q-text", html: `Analyze this code with respect to ${q.wrt || "<em>n</em>"}.${q.case ? ` <span class="muted">(${q.case})</span>` : ""}` }));

    const steps = h("div", { class: "steps5" });
    const stepRow = (n, title, ...body) => h("div", { class: "step5" }, h("div", { class: "sn" }, h("b", null, n), "step"), h("div", { class: "body" }, h("div", { class: "lab" }, title), ...body));
    const vars = T.paperArea({ class: "paper prose short", "aria-label": "Step 1", value: a.vars, placeholder: "Let n represent … Let T(n) represent …" }, (x) => { a.vars = x; save(); });
    steps.append(stepRow("1", "Establish variables and functions: what does n represent? what does T(n) represent?", vars));

    // step 2: counts beside each line
    const lines = q.code.split("\n");
    const modelCounts = (q.counted || "").split("\n").map((ln) => { const m = ln.match(/#\s*(.*)$/); return m ? m[1].trim() : ""; });
    const tbl = h("table");
    lines.forEach((ln, i) => {
      const inp = h("input", { type: "text", class: "blank", value: a.counts[i] || "", spellcheck: "false", autocomplete: "off", "aria-label": `Count for line ${i + 1}` });
      inp.addEventListener("input", () => { a.counts[i] = inp.value; save(); });
      tbl.append(h("tr", null, h("td", { class: "ln" }, String(i + 1)), h("td", { class: "src", html: T.hlPy(ln) || " " }),
        h("td", { class: "cnt" }, ln.trim() ? [h("span", null, "# "), inp] : null),
        v.marking && q.counted ? h("td", { class: "model", title: "Model count" }, modelCounts[i] ? "# " + modelCounts[i] : "") : null));
    });
    steps.append(stepRow("2", recursive ? "Count operations on each line. Write a recursive call as T(smaller size), e.g. 1 + T(n-1)." : "Count your operations: write the count beside each line (loops: how many times does the line run?).", h("div", { class: "counts" }, tbl)));

    const tnIn = h("input", { type: "text", class: "line", value: a.tn, placeholder: recursive ? "closed form, e.g. 5n - 2" : "e.g. 1 + (n-1) + 1 + 1 + 2(n-1) + 1  or simplified 3n + 1", spellcheck: "false" });
    tnIn.addEventListener("input", () => { a.tn = tnIn.value; save(); });
    if (recursive) {
      const base = h("input", { type: "text", class: "line", value: a.base, placeholder: "e.g. T(0) = 3, T(1) = 3", spellcheck: "false" });
      base.addEventListener("input", () => { a.base = base.value; save(); });
      const rec = h("input", { type: "text", class: "line", value: a.rec, placeholder: "e.g. T(n) = 5 + T(n-1)", spellcheck: "false" });
      rec.addEventListener("input", () => { a.rec = rec.value; save(); });
      steps.append(stepRow("3", "Base case(s) and the recurrence", base, rec));
      steps.append(stepRow("4", "Expand until a pattern appears, then write the closed form T(n) =", tnIn));
    } else {
      steps.append(stepRow("3–4", "Write T(n) from your counts, then simplify it (either form is checked)", tnIn));
    }
    const pick = h("div", { class: "bigo-pick", role: "group", "aria-label": "Big-O" });
    for (const [k, label] of T.BIGO) {
      const b = h("button", { type: "button", "aria-pressed": a.bigO === k ? "true" : "false", onclick: () => { if (v.marking) return; a.bigO = k; save(); ctx.render(); } }, label);
      if (v.marking && k === q.bigO) b.classList.add("ok");
      else if (v.marking && k === a.bigO) b.classList.add("bad");
      pick.append(b);
    }
    steps.append(stepRow("5", "State your final result: T(n) is …", pick));
    card.append(steps);

    if (!v.marking) {
      card.append(h("div", { class: "actions" }, h("button", { class: "btn primary", type: "button", onclick: () => {
        if (!a.bigO) { pick.scrollIntoView({ block: "center" }); return; }
        v.marking = true;
        v.ticks = T.detectPoints([a.vars, a.counts.join(" "), a.tn, a.base, a.rec, a.bigO].join("\n"), q.points || []);
        ctx.render();
      } }, "Check my analysis"), h("span", { class: "muted small" }, "Pick a Big-O first. The model analysis appears after you commit.")));
      return;
    }
    const okBig = a.bigO === q.bigO;
    const fb = [];
    fb.push(h("p", { html: okBig ? `<b>Big-O: right.</b> T(n) is O(${esc(q.bigO)}).` : `<b>Big-O: not quite.</b> You picked O(${esc(a.bigO)}); the answer is O(${esc(q.bigO)}).` }));
    if (q.tn && a.tn.trim()) {
      const same = T.sameExpr(a.tn, q.tn);
      if (same === true) fb.push(h("p", null, "Your T(n) matches the model exactly."));
      else if (same === false) fb.push(h("p", null, "Your T(n) gives different numbers from the model's. Compare your counts with the green model counts beside the code, line by line. (Small counting differences can be fine if you can justify them, but the course counts the way the model does.)"));
      else fb.push(h("p", { class: "muted" }, "Couldn't read your T(n) as a formula, so it wasn't compared. Write it like 3n + 1, 2n^2 + n, 4 log n + 3."));
    }
    card.append(lead(okBig ? "ok" : "bad", okBig ? "Result" : "Check the model", h("div", null, fb)));
    if (q.points && q.points.length) {
      const scoreEl = h("span", { class: "score" });
      const upd = () => { scoreEl.textContent = `${v.ticks.filter(Boolean).length} / ${q.points.length}`; };
      upd();
      const ul = h("ul", { class: "points" });
      q.points.forEach((p, i) => ul.append(h("li", null, h("label", null, h("input", { type: "checkbox", checked: v.ticks[i], onchange: (e) => { v.ticks[i] = e.target.checked; upd(); } }), h("span", { html: p.t }), h("span", { class: "m" }, "1")))));
      card.append(h("div", { class: "feedback info" }, h("strong", { class: "lead" }, "Mark the rest yourself"), h("div", null, "Tick each step you actually did correctly, comparing with the model below."), ul, h("div", null, "Score: ", scoreEl)));
    }
    card.append(h("div", { class: "model" }, h("div", { class: "model-h" }, "Model analysis"), q.counted ? T.codeBlock(q.counted, "Step 2 · counted") : null, h("div", { html: q.model || "" })));
    card.append(h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: () => {
        const pts = q.points && q.points.length ? v.ticks.filter(Boolean).length / q.points.length : 1;
        T.setStatus(q.id, okBig && pts >= 0.75 ? (T.S.peeks[q.id] ? "aided" : "right") : "wrong");
        v.saved = true; ctx.render();
      } }, v.saved ? "Saved ✓ (save again)" : "Save my mark"),
      h("button", { class: "btn ghost", type: "button", onclick: () => { T.VIEW[q.id] = { tries: 0 }; ctx.render(); } }, "Edit and re-check"),
      T.confirmButton("Clear my answer", "Erase this analysis?", "Erase", () => { delete T.S.answers[key]; T.VIEW[q.id] = { tries: 0 }; T.save(); ctx.render(); }, "ghost")));
  };

  /* ---------------------------------------------------------------- 6 explain */
  cards.pointsList = function (points, ticks, spotted, onTick) {
    const ul = h("ul", { class: "points" });
    points.forEach((p, i) => {
      const cb = h("input", { type: "checkbox", checked: ticks[i], onchange: (e) => onTick(i, e.target.checked) });
      ul.append(h("li", null, h("label", null, cb, h("span", { html: p.t }), spotted && spotted[i] ? h("span", { class: "spotted" }, "spotted") : h("span", { class: "m" }, "1 mark"))));
    });
    return ul;
  };
  cards.explain = function (card, q, ctx) {
    const v = view(q.id);
    const key = "explain:" + q.id;
    card.append(metaRow(q, ctx), h("div", { class: "q-text", html: q.q }));
    if (q.code) card.append(T.codeBlock(q.code));
    if (q.draw) card.append(T.figure(q.draw));
    const ta = T.paperArea({ id: "ans-" + q.id, class: "paper prose tall", "aria-label": "Your answer", value: T.S.answers[key] || "" }, (val) => { T.S.answers[key] = val; T.save(); });
    card.append(h("div", null, h("div", { class: "paper-label" }, h("label", { for: ta.id }, "Your answer"), h("span", null, "Write it as you would on paper: full sentences, code or a sketch where it helps")), ta));
    if (!v.marking) {
      card.append(h("div", { class: "actions" }, h("button", { class: "btn primary", type: "button", onclick: () => {
        if (!ta.value.trim()) { ta.focus(); return; }
        v.marking = true; v.spotted = T.detectPoints(ta.value, q.points); v.ticks = v.spotted.slice(); ctx.render();
      } }, "Mark my answer"), h("span", { class: "muted small" }, `${q.marks} marks · the grader's points appear after you commit`)));
      return;
    }
    const scoreEl = h("span", { class: "score" });
    const upd = () => { scoreEl.textContent = `${v.ticks.filter(Boolean).length} / ${q.points.length}`; };
    upd();
    card.append(h("div", { class: "feedback info" }, h("strong", { class: "lead" }, "Mark yourself"),
      h("div", null, "“Spotted” means that point's keywords appear in your answer. You're the grader: untick anything you didn't really explain, tick anything you did in other words."),
      cards.pointsList(q.points, v.ticks, v.spotted, (i, val) => { v.ticks[i] = val; upd(); })));
    card.append(h("div", { class: "model" }, h("div", { class: "model-h" }, "Model answer"), h("div", { html: q.model })));
    card.append(h("div", { class: "actions" }, h("span", null, "Score: "), scoreEl,
      h("button", { class: "btn primary", type: "button", onclick: () => {
        const ratio = v.ticks.filter(Boolean).length / q.points.length;
        T.setStatus(q.id, ratio >= 0.75 ? (T.S.peeks[q.id] ? "aided" : "right") : "wrong");
        v.saved = true; ctx.render();
      } }, v.saved ? "Saved ✓ (save again)" : "Save my mark"),
      h("button", { class: "btn ghost", type: "button", onclick: () => { T.VIEW[q.id] = { tries: 0 }; ctx.render(); } }, "Rewrite and re-mark")));
  };

  /* ---------------------------------------------------------------- 7 write (Python) */
  function pyStatusLine() {
    const el = h("div", { class: "pystatus" });
    const upd = (s, d) => {
      el.replaceChildren();
      if (s === "loading" || s === "busy") el.append(h("span", { class: "spin" }), d || "Working…");
      else if (s === "failed") el.append(h("span", { style: "color:var(--bad)" }, d || "Python couldn't load."));
      else if (s === "ready") el.append("Python ready");
    };
    upd(DSA.py.status(), DSA.py.detail());
    const off = DSA.py.onStatus((s, d) => { if (!el.isConnected) { off(); return; } upd(s, d); });
    return el;
  }
  cards.pyStatusLine = pyStatusLine;
  function lintCode(code, prob) {
    const out = [];
    for (const [re, msg] of prob.forbid || []) { try { if (new RegExp(re).test(code)) out.push(msg); } catch (e) { /* bad pattern */ } }
    return out;
  }
  cards.lintCode = lintCode;
  // run tests and draw the results into `out`; resolves to true when everything passes
  cards.runTestsInto = async function (out, code, prob) {
    out.replaceChildren(h("div", { class: "pystatus" }, h("span", { class: "spin" }), "Running the tests…"));
    const res = await DSA.py.tests(code, prob.tests, prob.mustRecurse);
    out.replaceChildren();
    const warns = lintCode(code, prob);
    if (prob.mustRecurse && res && res.recurse === false) warns.push(`<code>${esc(prob.mustRecurse)}</code> must be recursive: it should call itself.`);
    if (warns.length) out.append(h("div", { class: "lint" }, h("strong", null, "Course-rule check"), h("ul", null, warns.map((w) => h("li", { html: w })))));
    if (!res || res.fatal) { out.append(h("div", { class: "err" }, "Python couldn't run: ", res && res.fatal)); return false; }
    if (res.timeout) { out.append(h("div", { class: "err", html: "<strong>Time limit.</strong> Your code ran too long, which usually means an infinite loop: a <code>while</code> whose condition never becomes false, a <code>curr</code> that never moves to <code>curr.next</code>, or recursion that never reaches its base case." })); return false; }
    if (res.syntax) { out.append(h("div", { class: "err", html: `<strong>${esc(res.syntax)}</strong>${res.line ? ` on line ${res.line}` : ""}. Check colons at the end of <code>def</code>/<code>if</code>/<code>for</code>/<code>while</code> lines, brackets, and indentation.` })); return false; }
    const passed = res.results.filter((r) => r.pass).length;
    out.append(lead(passed === res.results.length ? "ok" : "bad", passed === res.results.length ? `All ${passed} tests pass` : `${passed} of ${res.results.length} tests pass`));
    for (const r of res.results) {
      const t = h("div", { class: "test " + (r.pass ? "pass" : "fail") }, h("div", { class: "th" }, h("span", { class: "mark" }, r.pass ? "✓" : "✗"), h("span", null, r.name)));
      if (!r.pass) {
        t.append(h("div", { class: "raw" }, r.kind === "assert" ? r.msg : `${r.msg}${r.line ? ` (your line ${r.line})` : ""}${r.stage === "your code" ? " — while running your code itself" : ""}`));
        t.append(h("details", null, h("summary", { class: "small muted" }, "What the test does"), T.codeBlock(r.test || "")));
      }
      if (r.out) t.append(h("details", null, h("summary", { class: "small muted" }, "Printed output"), h("div", { class: "consolebox" }, r.out)));
      out.append(t);
    }
    return passed === res.results.length && !(prob.mustRecurse && res.recurse === false) && !warns.length;
  };
  cards.code = function (card, prob, ctx) {
    const v = view(prob.id);
    v.hints = v.hints || 0;
    const key = "code:" + prob.id;
    card.append(metaRow(prob, ctx));
    const grid = h("div", { class: "code-grid" });
    const left = h("div"), right = h("div");
    left.append(h("h2", { style: "font-size:30px;text-transform:uppercase" }, prob.title), h("div", { class: "task", html: prob.task }));
    if (prob.draw) left.append(T.figure(prob.draw));
    for (let i = 0; i < v.hints; i++) left.append(h("div", { class: "hint", html: `<strong>Hint ${i + 1}.</strong> ` + prob.hints[i] }));
    if (T.S.drafts[key] == null && prob.starter) T.S.drafts[key] = prob.starter;
    const ta = T.paperArea({ id: "code-" + prob.id, class: "paper tall", "data-code": "1", "aria-label": "Your code", value: T.S.drafts[key] || "" }, (val) => { T.S.drafts[key] = val; T.save(); });
    right.append(h("div", null, h("div", { class: "paper-label" }, h("label", { for: ta.id }, "Your Python"), h("span", null, "Tab = 4 spaces")), ta));
    const out = h("div", { class: "results" });
    const markHelp = () => { const it = T.S.items[prob.id] || {}; T.S.items[prob.id] = Object.assign(it, { help: true }); T.save(); };
    const doTests = async () => {
      if (!ta.value.trim()) { out.replaceChildren(lead("info", "Write some code first")); return; }
      const all = await cards.runTestsInto(out, ta.value, prob);
      if (all) {
        const help = v.hints > 0 || (T.S.items[prob.id] && T.S.items[prob.id].help) || T.S.peeks[prob.id];
        T.setStatus(prob.id, help ? "aided" : "right", { help: !!help });
        out.append(rubricBox());
      } else if (T.st(prob.id) !== "right") T.setStatus(prob.id, "wrong", { help: !!(T.S.items[prob.id] && T.S.items[prob.id].help) });
      if (ctx.renderNav) ctx.renderNav();
    };
    const doRun = async () => {
      out.replaceChildren(h("div", { class: "pystatus" }, h("span", { class: "spin" }), "Running…"));
      const r = await DSA.py.run(ta.value);
      out.replaceChildren();
      if (r.timeout) out.append(h("div", { class: "err" }, "Time limit: probably an infinite loop."));
      out.append(h("div", null, h("div", { class: "code-label" }, h("span", null, "Output")), h("div", { class: "consolebox" }, r.out || h("span", { class: "empty" }, "Nothing printed. (Call your function and print the result to see it here.)"))));
      if (r.err) out.append(h("div", { class: "err" }, h("strong", null, r.err), r.line ? ` (line ${r.line})` : ""));
      if (r.fatal) out.append(h("div", { class: "err" }, r.fatal));
    };
    const rubricBox = () => h("div", { class: "model" }, h("div", { class: "model-h" }, "What a grader looks for"),
      h("ul", { class: "rubric" }, (prob.rubric || []).map((r) => h("li", null, h("label", null, h("input", { type: "checkbox" }), h("span", { html: typeof r === "string" ? r : r.t }), h("span"))))));
    const modelBox = h("div");
    const showModel = () => {
      markHelp();
      modelBox.replaceChildren(h("div", { class: "model" }, h("div", { class: "model-h" }, "Model answer"), T.codeBlock(prob.model), prob.note ? h("p", { class: "small", html: prob.note, style: "margin:8px 0 0" }) : null), rubricBox());
    };
    right.append(h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: doTests }, "Run the tests"),
      h("button", { class: "btn", type: "button", onclick: doRun }, "Run my code"),
      v.hints < (prob.hints || []).length ? h("button", { class: "btn ghost", type: "button", onclick: () => { v.hints++; markHelp(); ctx.render(); } }, `Hint ${v.hints + 1} of ${prob.hints.length}`) : null,
      T.confirmButton("Model answer", "Seeing it counts as help.", "Show it", showModel, "ghost"),
      prob.starter ? T.confirmButton("Reset", "Replace your code with the starter?", "Reset", () => { T.S.drafts[key] = prob.starter; T.save(); ctx.render(); }, "ghost") : null));
    right.append(pyStatusLine(), out, modelBox);
    if (T.S.items[prob.id] && T.S.items[prob.id].help && !v.hints) right.append(h("p", { class: "small muted", style: "margin:0" }, "You used a hint or the model answer on this one before, so passing it now counts as “with help”. Come back tomorrow and it can turn green."));
    grid.append(left, right);
    card.append(grid);
    DSA.py.warm();
  };
})(typeof window !== "undefined" ? window : globalThis);
