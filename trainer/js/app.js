// The trainer app: routing, the tab bar (Quiz 1 … Final), the home pages, level pages and mock tests.
// Routes:  #/  home · #quiz4  a tab's home · #quiz4/sim  a level in that tab
(function (root) {
  "use strict";
  const DSA = root.DSA, T = DSA.T, h = T.h, esc = T.esc;
  let main, timerInt = null;

  /* ---------------------------------------------------------------- routing */
  function route() {
    const raw = (location.hash || "#/").replace(/^#\/?/, "");
    const [tab, level] = raw.split("/");
    if (!tab || !DSA.banks[tab] || !DSA.banks[tab].tab) return { tab: null };
    const levels = T.levelsOf(tab);
    const lv = levels.find((l) => l.key === level);
    return { tab, level: lv ? lv.key : null };
  }
  const href = (tab, level) => (tab ? `#${tab}${level ? "/" + level : ""}` : "#/");
  function go(tab, level) { const want = href(tab, level); if (location.hash !== want) location.hash = want; else render(); }

  /* ---------------------------------------------------------------- nav */
  function renderTopbar() {
    const r = route();
    const tabs = document.getElementById("app-tabs");
    tabs.replaceChildren();
    tabs.append(h("a", { class: "tab", href: "#/", "aria-current": !r.tab ? "page" : null }, h("span", { class: "tl" }, "Home"), h("span", { class: "ts" }, "All tests"), h("span", { class: "tm" })));
    for (const id of T.tabs()) {
      const b = DSA.banks[id];
      const s = T.tabStats(id);
      const pct = s.n ? (s.r + s.a * 0.5) / s.n : 0;
      const big = id === "midterm" || id === "final";
      tabs.append(h("a", { class: "tab" + (big ? " big" : ""), href: href(id), "aria-current": r.tab === id ? "page" : null, title: b.title },
        h("span", { class: "tl" }, b.tab), h("span", { class: "ts" }, b.short || b.title), h("span", { class: "tm" }, h("i", { style: `width:${Math.round(pct * 100)}%` }))));
    }
    const cur = tabs.querySelector('[aria-current="page"]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function renderRail() {
    const r = route();
    const app = document.getElementById("app-frame");
    const rail = document.getElementById("app-rail"), lb = document.getElementById("app-levelbar");
    rail.replaceChildren(); lb.replaceChildren();
    if (!r.tab) { app.classList.add("no-rail"); lb.style.display = "none"; return; }
    app.classList.remove("no-rail"); lb.style.display = "";
    const b = DSA.banks[r.tab];
    const toc = h("nav", { class: "toc", "aria-label": "Levels" });
    toc.append(h("a", { href: href(r.tab), "aria-current": !r.level ? "page" : null }, h("span", { class: "num" }, "0"), h("span", { class: "t" }, "Start here"), h("span", { class: "meter" })));
    lb.append(h("a", { href: href(r.tab), "aria-current": !r.level ? "page" : null }, "Start"));
    for (const l of T.levelsOf(r.tab)) {
      let pct;
      if (l.key === "mock") pct = T.mockBest(r.tab) || 0;
      else { const s = T.levelStats(r.tab, l.key); pct = s.n ? (s.r + s.a + s.w) / s.n : 0; }
      toc.append(h("a", { href: href(r.tab, l.key), "aria-current": r.level === l.key ? "page" : null },
        h("span", { class: "num" }, l.n), h("span", { class: "t" }, l.name), h("span", { class: "meter" }, h("i", { style: `width:${Math.round(pct * 100)}%` }))));
      lb.append(h("a", { href: href(r.tab, l.key), "aria-current": r.level === l.key ? "page" : null }, `${l.n} ${l.name}`));
    }
    const facts = h("div", { class: "facts" });
    for (const [file, label] of b.guides || []) facts.append(h("a", { href: T.guideUrl(file), target: "_blank", rel: "noopener" }, "📄 " + label));
    for (const [k, v] of (b.format || []).slice(0, 2)) facts.append(h("span", null, h("b", null, k), " · " + v));
    rail.append(h("div", { class: "rail-h" }, h("span", { class: "k" }, "Trainer"), h("span", { class: "t" }, b.tab)), toc, facts);
  }

  function render() {
    clearInterval(timerInt);
    const r = route();
    renderTopbar(); renderRail();
    main.replaceChildren();
    const wrap = h("div", { class: "wrap" });
    if (!r.tab) renderHome(wrap);
    else if (!r.level) renderTabHome(wrap, r.tab);
    else if (r.level === "mock") renderMock(wrap, r.tab);
    else renderLevel(wrap, r.tab, T.levelsOf(r.tab).find((l) => l.key === r.level));
    main.append(wrap);
    if (T.VIEW.scrollTop) { window.scrollTo(0, 0); T.VIEW.scrollTop = false; }
    document.title = (r.tab ? DSA.banks[r.tab].tab + " · " : "") + "DSA Trainer";
  }
  DSA.render = render;

  /* ---------------------------------------------------------------- 3D stage */
  function stage(kind, cls) {
    const el = h("div", { class: "stage " + (cls || ""), "data-scene": kind, role: "img", "aria-label": "Animated 3D illustration" });
    if (DSA.hero3d) requestAnimationFrame(() => DSA.hero3d.mount(el, kind));
    else (DSA.pending3d = DSA.pending3d || []).push([el, kind]);
    return el;
  }
  const SCENES = { quiz1: "python", quiz2: "growth", quiz3: "recursion", quiz4: "list", midterm: "hash", quiz5: "graph", quiz6: "rb", final: "heap" };

  /* ---------------------------------------------------------------- home */
  function renderHome(wrap) {
    const tabs = T.tabs();
    let total = 0, done = 0;
    for (const id of tabs) { if (DSA.banks[id].includes && DSA.banks[id].includes.length) continue; for (const l of T.LEVELS) if (l.key !== "mock") { const s = T.levelStats(id, l.key); total += s.n; done += s.r + s.a + s.w; } }
    for (const id of tabs) { const b = DSA.banks[id]; if (b.includes && b.includes.length) for (const l of T.LEVELS) if (l.key !== "mock") { const own = b[l.key] || []; total += own.length; done += own.filter((q) => T.st(q.id)).length; } }
    wrap.append(h("section", { class: "hero" },
      h("div", null,
        h("div", { class: "kicker" }, "DSA301 · Data Structures & Algorithms · Python"),
        h("h1", { html: "Practise until you can do it <mark>on paper</mark>" }),
        h("p", { class: "lede" }, "One tab per quiz and test. Every tab climbs the same ladder: recognize it, trace it, complete it, simulate it by hand, analyze it, explain it, write it, then sit a timed mock. Your progress saves in this browser.")),
      stage("tree")));
    wrap.append(h("div", { class: "section-h" }, h("h2", null, "Pick your test"), h("p", null, `${done} of ${total} practice items attempted. The midterm and final tabs also pull in every earlier quiz they cover.`)));
    const grid = h("div", { class: "exams" });
    for (const id of tabs) {
      const b = DSA.banks[id];
      const s = T.tabStats(id);
      const big = id === "midterm" || id === "final";
      grid.append(h("a", { class: "examtile" + (big ? " big" : ""), href: href(id) },
        big ? h("span", { class: "stamp" }, "30%") : null,
        h("span", { class: "et" }, b.tab), h("span", { class: "es" }, b.title), h("span", { class: "ed" }, b.blurb || ""),
        h("div", { class: "bar" }, h("i", { class: "r", style: `width:${s.n ? (s.r / s.n) * 100 : 0}%` }), h("i", { class: "a", style: `width:${s.n ? (s.a / s.n) * 100 : 0}%` }), h("i", { class: "w", style: `width:${s.n ? (s.w / s.n) * 100 : 0}%` })),
        h("span", { class: "cnt" }, `${s.r + s.a + s.w}/${s.n} done · ${s.r} unaided`)));
    }
    if (!tabs.length) grid.append(h("div", { class: "feedback warn" }, h("strong", { class: "lead" }, "No question banks loaded"), "The files in trainer/banks/ didn't load. Keep the trainer folder together."));
    wrap.append(grid);
    wrap.append(h("div", { class: "howto" },
      h("div", null, h("h3", null, "Open book first"), h("p", null, "Recognize, Trace and Complete: keep the guide open. Every answer names the guide section (e.g. LL §3.2) and links to the PDF.")),
      h("div", null, h("h3", null, "Then do it by hand"), h("p", null, "Simulate and Analyze are the paper-test skills: draw the table, the tree, the five steps. Endless problems with New problem ↻.")),
      h("div", null, h("h3", null, "Green, yellow, red"), h("p", null, "Green = right without help. Yellow = right after a hint, a peek or a second try. Red = missed. Tick “Only ones not yet right” to drill the gaps."))));
    wrap.append(h("div", { class: "foot" },
      h("span", null, "Unofficial and student-made. Always check against your own course materials. Guides adapt the Seneca DSA course notes (CC BY 2.5 Canada)."),
      h("span", null, h("a", { href: "../" }, "← Study guides (PDF)"), " · ", T.confirmButton("Reset all progress", "Erase every answer and score in every tab?", "Yes, reset", () => { T.reset(); render(); }, "ghost"))));
  }

  /* ---------------------------------------------------------------- tab home */
  function renderTabHome(wrap, tab) {
    const b = DSA.banks[tab];
    const levels = T.levelsOf(tab);
    const card = h("dl", { class: "exam-card" }, h("div", { class: "h" }, h("span", null, b.tab), h("span", { class: "muted small" }, b.title)));
    for (const [k, v] of b.format || []) card.append(h("dt", null, k), h("dd", null, v));
    const guides = h("div", { class: "guides-row" });
    (b.guides || []).forEach(([file, label]) => guides.append(h("a", { class: "guide-link", href: T.guideUrl(file), target: "_blank", rel: "noopener" }, h("span", { class: "gn" }, file.slice(0, 2)), label)));
    wrap.append(h("section", { class: "hero" },
      h("div", null,
        h("div", { class: "kicker" }, b.tab + " trainer"),
        h("h1", null, b.title),
        h("p", { class: "lede" }, b.blurb || ""),
        h("div", { style: "margin-top:16px;display:flex;flex-direction:column;gap:12px" }, guides, card)),
      stage(SCENES[tab] || "tree")));

    const path = h("div", { class: "path" });
    for (const l of levels) {
      let bar, cnt;
      if (l.key === "mock") {
        const best = T.mockBest(tab);
        bar = h("div", { class: "bar" }, h("i", { class: "r", style: `width:${best ? Math.round(best * 100) : 0}%` }));
        cnt = best == null ? `${T.itemsOf(tab, "mock").length} mock${T.itemsOf(tab, "mock").length === 1 ? "" : "s"} · not taken yet` : `Best: ${Math.round(best * 100)}%`;
      } else {
        const s = T.levelStats(tab, l.key);
        bar = h("div", { class: "bar" }, h("i", { class: "r", style: `width:${(s.r / s.n) * 100}%` }), h("i", { class: "a", style: `width:${(s.a / s.n) * 100}%` }), h("i", { class: "w", style: `width:${(s.w / s.n) * 100}%` }));
        cnt = `${s.r + s.a + s.w}/${s.n} done · ${s.r} unaided`;
      }
      path.append(h("a", { class: "step" + (l.book === "closed" ? " closed-zone" : ""), href: href(tab, l.key) },
        h("span", { class: "n" }, l.n), h("span", { class: "nm" }, l.name),
        h("span", { class: "book" + (l.book === "closed" ? " closed" : "") }, l.label),
        h("span", { class: "sub" }, l.sub), bar, h("span", { class: "cnt" }, cnt)));
    }
    const s = T.tabStats(tab);
    wrap.append(h("div", { class: "section-h" }, h("h2", null, "The path"), h("p", null, `${s.r + s.a + s.w} of ${s.n} practice items attempted. Green = right without help, yellow = with help, red = missed.`)), path);

    const ts = topicStats(tab);
    const weakest = ts.filter((t) => t.tried >= 2).sort((a, c) => a.pct - c.pct).slice(0, 3).filter((t) => t.pct < 0.8).map((t) => t.k);
    const grid = h("div", { class: "topics" });
    for (const t of ts) {
      grid.append(h("button", { class: "topic", type: "button", onclick: () => jumpToTopic(tab, t.k), title: `Practise ${t.name}` },
        h("span", { class: "tn" }, h("span", null, t.name), weakest.includes(t.k) ? h("span", { class: "focus" }, "Focus") : null),
        h("span", { class: "tb" }, h("i", { style: `width:${Math.round(t.pct * 100)}%` })),
        h("span", { class: "tp" }, t.tried ? `${Math.round(t.pct * 100)}% · ${t.tried}/${t.total}` : `0/${t.total}`)));
    }
    if (ts.length) wrap.append(h("div", { class: "section-h" }, h("h2", null, "Readiness by topic"), h("p", null, "Click a topic to practise it at the lowest level you haven't finished.")), grid);
    const own = [].concat(...T.LEVELS.map((l) => (b[l.key] || []).map((q) => q.id)));
    wrap.append(h("div", { class: "actions" }, h("span", { class: "spacer" }),
      T.confirmButton(`Reset ${b.tab} progress`, `Erase your answers for ${b.tab}'s own items?`, "Yes, reset", () => { T.reset(own); render(); }, "ghost")));
  }
  function topicStats(tab) {
    const all = [].concat(...T.LEVELS.filter((l) => l.key !== "mock").map((l) => T.itemsOf(tab, l.key)));
    return T.topicList(tab).map(([k, name]) => {
      const its = all.filter((q) => T.topicsOf(q).includes(k));
      let tried = 0, score = 0;
      for (const q of its) { const s = T.st(q.id); if (!s) continue; tried++; score += s === "right" ? 1 : s === "aided" ? 0.5 : 0; }
      return { k, name, total: its.length, tried, pct: tried ? score / tried : 0 };
    }).filter((t) => t.total > 0);
  }
  function jumpToTopic(tab, k) {
    for (const l of T.levelsOf(tab)) {
      if (l.key === "mock") continue;
      const its = T.itemsOf(tab, l.key).filter((q) => T.topicsOf(q).includes(k));
      if (its.some((q) => T.st(q.id) !== "right")) {
        const u = T.ui(tab + "/" + l.key); u.topic = k; u.todo = true; u.i = 0; T.save(); T.VIEW.scrollTop = true; go(tab, l.key); return;
      }
    }
    const first = T.levelsOf(tab)[0];
    if (first) { const u = T.ui(tab + "/" + first.key); u.topic = k; u.todo = false; u.i = 0; T.save(); go(tab, first.key); }
  }

  /* ---------------------------------------------------------------- level */
  function renderLevel(wrap, tab, l) {
    const u = T.ui(tab + "/" + l.key);
    const items = T.itemsOf(tab, l.key);
    wrap.append(h("header", { class: "lvl-head" },
      h("div", { class: "lvl-num", "aria-hidden": "true" }, l.n),
      h("h1", null, l.name, h("span", { class: "book" + (l.book === "closed" ? " closed" : "") }, l.label)),
      h("p", null, l.desc)));
    const topicName = Object.fromEntries(T.topicList(tab).map((t) => [t[0], t[1]]));
    const topicsHere = Object.keys(topicName).filter((k) => items.some((q) => T.topicsOf(q).includes(k)));
    const sel = h("select", { id: `topic-${l.key}`, onchange: (e) => { u.topic = e.target.value; u.i = 0; T.save(); render(); } },
      h("option", { value: "all" }, "All topics"), topicsHere.map((k) => h("option", { value: k }, topicName[k])));
    sel.value = topicsHere.includes(u.topic) ? u.topic : "all";
    if (sel.value === "all") u.topic = "all";
    const b = DSA.banks[tab];
    let srcSel = null;
    if ((b.includes || []).length) {
      srcSel = h("select", { id: `src-${l.key}`, onchange: (e) => { u.src = e.target.value; u.i = 0; T.save(); render(); } },
        h("option", { value: "all" }, "Everything this test covers"), h("option", { value: tab }, `New in ${b.tab} only`),
        b.includes.map((id) => h("option", { value: id }, `From ${DSA.banks[id] ? DSA.banks[id].tab : id}`)));
      srcSel.value = u.src || "all";
    }
    const todo = h("input", { type: "checkbox", id: `todo-${l.key}`, checked: u.todo, onchange: (e) => { u.todo = e.target.checked; u.i = 0; T.save(); render(); } });
    const stats = T.levelStats(tab, l.key);
    wrap.append(h("div", { class: "toolbar" },
      h("div", { class: "filters" }, srcSel ? h("label", { for: srcSel.id }, "Items", srcSel) : null, h("label", { for: sel.id }, "Topic", sel), h("label", { for: todo.id }, todo, "Only ones not yet right")),
      h("div", { class: "tally", html: `<b>${stats.r}</b> right unaided · <b>${stats.a}</b> with help · <b>${stats.w}</b> missed · ${stats.n - stats.r - stats.a - stats.w} to go` })));
    const list = items.filter((q) => (u.topic === "all" || T.topicsOf(q).includes(u.topic)) && (!u.todo || T.st(q.id) !== "right") && (!u.src || u.src === "all" || q.__src === u.src));
    if (!list.length) {
      wrap.append(h("div", { class: "sheet" }, h("p", null, u.todo ? "Everything in this filter is right. Nice. Clear the filter, or move on to the next level." : "Nothing matches this filter."),
        h("div", { class: "actions" }, h("button", { class: "btn", type: "button", onclick: () => { u.todo = false; u.topic = "all"; u.src = "all"; T.save(); render(); } }, "Clear filters"))));
      return;
    }
    if (u.i >= list.length) u.i = list.length - 1;
    if (u.i < 0) u.i = 0;
    const q = list[u.i];
    const dots = h("nav", { class: "dots", "aria-label": "Questions in this level" });
    list.forEach((it, idx) => dots.append(h("button", { type: "button", class: it.__src !== tab ? "from" : null, "data-s": T.st(it.id) || "", "aria-current": idx === u.i ? "true" : "false", "aria-label": `Question ${idx + 1}${T.st(it.id) ? ", " + T.st(it.id) : ""}`, onclick: () => { u.i = idx; T.save(); render(); } }, idx + 1)));
    wrap.append(dots);
    const card = h("article", { class: "sheet" });
    try { DSA.cards[l.key](card, q, { bank: tab, level: l, n: u.i + 1, render, renderNav: () => { renderTopbar(); renderRail(); } }); }
    catch (e) { card.append(h("div", { class: "feedback bad" }, h("strong", { class: "lead" }, "This question couldn't be shown"), h("code", null, e.message))); console.error(e); }
    wrap.append(card);
    const levels = T.levelsOf(tab);
    const next = levels[levels.findIndex((x) => x.key === l.key) + 1];
    wrap.append(h("div", { class: "nav-row" },
      h("button", { class: "btn ghost", type: "button", disabled: u.i === 0, onclick: () => { u.i--; T.save(); T.VIEW.scrollTop = true; render(); } }, "← Previous"),
      h("span", { class: "pos" }, `${u.i + 1} / ${list.length}`),
      u.i < list.length - 1
        ? h("button", { class: "btn primary", type: "button", onclick: () => { u.i++; T.save(); T.VIEW.scrollTop = true; render(); } }, "Next →")
        : next ? h("button", { class: "btn accent", type: "button", onclick: () => { T.VIEW.scrollTop = true; go(tab, next.key); } }, `On to level ${next.n}: ${next.name} →`) : h("span")));
  }

  /* ---------------------------------------------------------------- mock tests */
  const mockItems = (m) => [].concat(...(m.parts || []).map((p) => p.items || []));
  const mockMax = (m) => mockItems(m).reduce((a, q) => a + (q.marks || 0), 0);
  const mockMinutes = (tab, m) => m.minutes || DSA.banks[tab].mockMinutes || 20;
  const qKey = (pi, k) => `${pi}.${k}`;
  function fmtClock(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); const hh = Math.floor(s / 3600); const mm = Math.floor((s % 3600) / 60); return (hh ? hh + ":" : "") + `${String(mm).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
  const isCodeQ = (q) => q.starter != null || q.modelCode != null;

  function renderMock(wrap, tab) {
    const mocks = T.itemsOf(tab, "mock");
    const l = T.levelsOf(tab).find((x) => x.key === "mock");
    const active = mocks.find((m) => T.S.mock[m.id] && !T.S.mock[m.id].submitted);
    if (active) return mockSitting(wrap, tab, active);
    const grading = mocks.find((m) => m.id === T.VIEW.mockGrade);
    if (grading) return mockGrading(wrap, tab, grading);
    wrap.append(h("header", { class: "lvl-head" }, h("div", { class: "lvl-num", "aria-hidden": "true" }, l.n), h("h1", null, l.name, h("span", { class: "book closed" }, l.label)), h("p", null, l.desc)));
    const pick = h("div", { class: "mock-pick" });
    for (const m of mocks) {
      const hist = T.S.history.filter((x) => x.id === m.id);
      const done = T.S.mock[m.id] && T.S.mock[m.id].submitted;
      const rows = h("dl", { class: "rows" }, h("dt", null, "Time"), h("dd", null, `${mockMinutes(tab, m)} minutes, starts when you press Start`));
      (m.parts || []).forEach((p) => rows.append(h("dt", null, p.name.split("·")[0].trim()), h("dd", null, `${(p.name.split("·")[1] || "").trim() || p.items.length + " questions"}: ${p.items.reduce((a, q) => a + q.marks, 0)} marks`)));
      rows.append(h("dt", null, "Total"), h("dd", null, `${mockMax(m)} marks`));
      pick.append(h("section", { class: "cover" }, h("h2", null, m.title), rows,
        hist.length ? h("ol", { class: "history" }, hist.slice(-4).map((x) => h("li", null, `${new Date(x.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${x.score} / ${x.max} (${Math.round((x.score / x.max) * 100)}%)`))) : h("p", { class: "small muted", style: "margin:0" }, "Not taken yet."),
        h("div", { class: "actions" },
          h("button", { class: "btn primary", type: "button", onclick: () => { T.S.mock[m.id] = { start: Date.now(), answers: {} }; T.save(); render(); window.scrollTo(0, 0); } }, done ? "Retake" : `Start`),
          done ? h("button", { class: "btn ghost", type: "button", onclick: () => { T.VIEW.mockGrade = m.id; render(); } }, "Review last attempt") : null)));
    }
    wrap.append(pick);
    wrap.append(h("div", { class: "feedback info" }, h("strong", { class: "lead" }, "Test conditions"),
      h("ul", null, h("li", null, "Close the guides and other tabs. Have paper and a pencil ready: draw tables, trees and graphs on paper, then type a short summary (or just “on paper”) into the box."),
        h("li", null, "Nothing runs during the test."), h("li", null, "When you hand in, you mark yourself against the grader's points and the model answers. Coding answers can be run against tests."))));
  }
  function mockQuestionHead(label, q) {
    return [h("div", { class: "q-meta" }, h("span", { class: "q-num" }, label), h("span", { class: "chip marks" }, `${q.marks} mark${q.marks === 1 ? "" : "s"}`)),
      h("div", { class: "q-text", html: q.q || "" }), q.code ? T.codeBlock(q.code) : null, q.draw ? T.figure(q.draw) : null];
  }
  function mockSitting(wrap, tab, m) {
    const sit = T.S.mock[m.id];
    const MS = mockMinutes(tab, m) * 60000;
    const clock = h("span", { class: "clock" });
    const submit = (timeUp) => { sit.submitted = Date.now(); sit.timeUp = !!timeUp; T.save(); clearInterval(timerInt); T.VIEW.mockGrade = m.id; render(); window.scrollTo(0, 0); };
    const tick = () => {
      const left = MS - (Date.now() - sit.start);
      clock.textContent = fmtClock(left); clock.classList.toggle("low", left < 5 * 60000);
      if (left <= 0) { clearInterval(timerInt); submit(true); }
    };
    wrap.append(h("div", { class: "timer" }, h("div", null, h("strong", null, m.title), h("span", { class: "small", style: "opacity:.75;margin-left:8px" }, "Closed book")), clock,
      T.confirmButton("Hand it in", "Hand in now?", "Yes, hand in", () => submit(false), "accent")));
    tick(); timerInt = setInterval(tick, 1000);
    (m.parts || []).forEach((p, pi) => {
      wrap.append(h("div", { class: "part-h" }, p.name, h("small", null, `${p.items.reduce((a, q) => a + q.marks, 0)} marks`)));
      p.items.forEach((q, k) => {
        const key = qKey(pi, k);
        if (sit.answers[key] == null && q.starter) sit.answers[key] = q.starter;
        const code = isCodeQ(q);
        const ta = T.paperArea({ class: "paper " + (code ? "tall" : "prose"), "data-code": code ? "1" : null, "aria-label": `Answer ${pi + 1}.${k + 1}`, value: sit.answers[key] || "" }, (val) => { sit.answers[key] = val; T.save(); });
        wrap.append(h("article", { class: "sheet" }, ...mockQuestionHead(`${String.fromCharCode(65 + pi)}${k + 1}`, q), ta));
      });
    });
    wrap.append(h("div", { class: "actions" }, h("span", { class: "spacer" }), T.confirmButton("Hand it in", "Hand in now?", "Yes, hand in", () => submit(false), "primary")));
  }
  function mockGrading(wrap, tab, m) {
    const sit = T.S.mock[m.id];
    sit.grade = sit.grade || {};
    const g = sit.grade;
    const max = mockMax(m);
    const big = h("span", { class: "big" }), partsEl = h("span", { class: "lbl" });
    const scoreOf = (q, key) => {
      const t = g[key] || [];
      if (q.rubric) return q.rubric.reduce((a, r, i) => a + (t[i] ? r.m : 0), 0);
      const n = (q.points || []).length || 1;
      return Math.round((t.filter(Boolean).length / n) * q.marks * 2) / 2;
    };
    const upd = () => {
      let all = 0; const per = [];
      (m.parts || []).forEach((p, pi) => { let s = 0; p.items.forEach((q, k) => { s += scoreOf(q, qKey(pi, k)); }); per.push(`${p.name.split("·")[0].trim()} ${s}/${p.items.reduce((a, q) => a + q.marks, 0)}`); all += s; });
      big.textContent = `${all} / ${max}`; partsEl.textContent = per.join(" · "); T.save();
      return all;
    };
    const used = Math.min(mockMinutes(tab, m) * 60000, (sit.submitted || Date.now()) - sit.start);
    wrap.append(h("header", { class: "lvl-head" }, h("div", { class: "lvl-num", "aria-hidden": "true" }, "✓"), h("h1", null, `${m.title}: marking`),
      h("p", null, `${sit.timeUp ? "Time ran out. " : ""}You used ${fmtClock(used)} of ${mockMinutes(tab, m)}:00. Mark each answer like a grader would: tick what you earned.`)));
    wrap.append(h("div", { class: "totals" }, h("div", null, big, h("div", { class: "lbl" }, "Your mark")), partsEl));
    (m.parts || []).forEach((p, pi) => {
      wrap.append(h("div", { class: "part-h" }, p.name));
      p.items.forEach((q, k) => {
        const key = qKey(pi, k);
        const ans = sit.answers[key] || "";
        const sheet = h("article", { class: "sheet" }, ...mockQuestionHead(`${String.fromCharCode(65 + pi)}${k + 1}`, q));
        sheet.append(h("div", null, h("div", { class: "paper-label" }, h("span", null, "Your answer")), isCodeQ(q) && ans.trim() ? T.codeBlock(ans) : h("div", { class: "consolebox", style: "font-family:var(--body);font-size:15px;max-height:none" }, ans.trim() || "(blank)")));
        if (q.rubric) {
          g[key] = g[key] || q.rubric.map(() => false);
          const ul = h("ul", { class: "rubric" });
          q.rubric.forEach((r, i) => ul.append(h("li", null, h("label", null, h("input", { type: "checkbox", checked: g[key][i], onchange: (e) => { g[key][i] = e.target.checked; upd(); } }), h("span", { html: r.t }), h("span", { class: "m", style: "font:600 12px/1.6 var(--mono);color:var(--muted)" }, String(r.m))))));
          sheet.append(h("div", { class: "model" }, h("div", { class: "model-h" }, "Marking scheme"), ul));
        } else {
          const spotted = T.detectPoints(ans, q.points || []);
          g[key] = g[key] || spotted.slice();
          sheet.append(DSA.cards.pointsList(q.points || [], g[key], spotted, (i, val) => { g[key][i] = val; upd(); }));
        }
        if (q.modelCode) sheet.append(h("div", { class: "model" }, h("div", { class: "model-h" }, "Model answer"), T.codeBlock(q.modelCode), q.model ? h("div", { html: q.model }) : null));
        else if (q.model) sheet.append(h("div", { class: "model" }, h("div", { class: "model-h" }, "Model answer"), h("div", { html: q.model })));
        if (q.tests && ans.trim()) {
          const out = h("div", { class: "results" });
          sheet.append(h("div", { class: "actions" }, h("button", { class: "btn", type: "button", onclick: () => DSA.cards.runTestsInto(out, ans, q) }, "Run my answer against the tests"), DSA.cards.pyStatusLine()), out);
        }
        wrap.append(sheet);
      });
    });
    upd();
    wrap.append(h("div", { class: "actions" },
      h("button", { class: "btn primary", type: "button", onclick: (e) => {
        const score = upd();
        const last = T.S.history.find((x) => x.id === m.id && x.start === sit.start);
        if (last) last.score = score; else T.S.history.push({ id: m.id, score, max, date: Date.now(), start: sit.start });
        T.save(); e.target.textContent = "Saved ✓"; renderTopbar(); renderRail();
      } }, "Save this mark"),
      h("button", { class: "btn ghost", type: "button", onclick: () => { T.VIEW.mockGrade = null; render(); window.scrollTo(0, 0); } }, "Back to mock tests")));
  }

  /* ---------------------------------------------------------------- self-test (verifies answer keys in the browser) */
  window.__selfTest = async function () {
    const report = { trace: [], code: [], sim: [] };
    const seen = new Set();
    for (const id of Object.keys(DSA.banks)) {
      const b = DSA.banks[id];
      for (const q of b.trace || []) {
        if (seen.has(q.id)) continue; seen.add(q.id);
        const r = await DSA.py.run(q.code);
        if (JSON.stringify(T.cleanLines(r.out || "")) !== JSON.stringify(T.cleanLines(q.answer.join("\n"))) || r.err) report.trace.push({ id: q.id, got: r.out, want: q.answer, err: r.err });
      }
      const probs = [...(b.code || []).map((p) => [p, p.model]), ...(b.mock || []).flatMap((m) => mockItems(m).filter((x) => x.tests).map((x) => [x, x.modelCode]))];
      for (const [p, model] of probs) {
        const r = await DSA.py.tests(model, p.tests, p.mustRecurse);
        const bad = (r.results || []).filter((x) => !x.pass);
        if (bad.length || r.syntax || r.timeout || (p.mustRecurse && !r.recurse)) report.code.push({ id: p.id || m.title, bad, syntax: r.syntax, timeout: r.timeout });
      }
      for (const q of b.sim || []) {
        try { const e = DSA.engines[q.engine]; e.build(q.params || {}); if (q.random) e.build(e.random(DSA.rng("x"), q.params || {})); }
        catch (e) { report.sim.push({ id: q.id, err: e.message }); }
      }
    }
    return report;
  };

  /* ---------------------------------------------------------------- boot */
  function applyTheme() {
    const t = T.S.theme || (window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    document.documentElement.dataset.theme = t;
    const btn = document.getElementById("app-theme");
    if (btn) { btn.textContent = t === "light" ? "☾" : "☀"; btn.title = t === "light" ? "Dark mode" : "Light mode"; }
  }
  function start() {
    T.load();
    main = document.getElementById("app-main");
    applyTheme();
    document.getElementById("app-theme").addEventListener("click", () => {
      T.S.theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      T.save(); applyTheme(); if (DSA.hero3d) DSA.hero3d.retheme();
    });
    window.addEventListener("hashchange", () => { T.VIEW.mockGrade = null; T.VIEW.scrollTop = true; render(); });
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})(typeof window !== "undefined" ? window : globalThis);
