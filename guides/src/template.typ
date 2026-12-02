// =====================================================================
// Data Structures & Algorithms: study-guide template
// Every guide imports this file: `#import "template.typ": *`.
// See CONTRIBUTING.md for how to add a new guide.
//
// Built around retrieval practice: read a section, then self-test from
// memory. Answers are collected automatically into a key at the end.
//
// Palette: Sanzo Wada, "A Dictionary of Color Combinations", combination 310
//   Sulpher Yellow #f5ecc2 · Pinkish Cinnamon #eeb480 · Olive #837e31 · Deep Slate Olive #253122
// =====================================================================

#import "diagrams.typ": *

// Fonts: the first one installed on your machine wins. Libertinus Serif and
// DejaVu Sans Mono ship with Typst, so the guides compile everywhere.
// "unknown font family" warnings just mean a fallback was used; they are harmless.
#let mono = ("JetBrainsMono NF", "JetBrains Mono", "Menlo", "DejaVu Sans Mono")
#let sans = ("Avenir Next", "Helvetica Neue", "Helvetica", "Libertinus Sans")
#let serif = ("Charter", "Georgia", "Libertinus Serif")

// ---- palette (re-exported from diagrams.typ) ----
// c-sulphur, c-cinnamon, c-olive, c-slate, plus darker "ink" versions for text.

// unit accents: every guide picks one
#let c-unit-a = c-olive-ink        // midterm units
#let c-unit-b = c-cinnamon-ink     // post-midterm units
#let c-unit-c = c-slate            // extra / theory units

// callouts: four distinct jobs, all tuned to sit next to the palette
#let c-key = rgb("#4d6b3c")        // Key idea      (leaf green, between olive and slate)
#let c-trap = rgb("#b0412b")       // Common trap   (brick, the cinnamon family pushed to red)
#let c-tip = c-olive-ink           // Exam tip      (olive)
#let c-mem = rgb("#8a5a2b")        // Memorize this (deep cinnamon)
#let c-code-bg = rgb("#fbf8ec")    // a whisper of Sulpher Yellow
#let c-muted = rgb("#6b6a5a")

#let lang-info = (
  python: ("PYTHON", c-slate),
  py: ("PYTHON", c-slate),
  pycon: ("PYTHON SHELL", c-slate),
  bash: ("TERMINAL", rgb("#4a4a40")),
  sh: ("TERMINAL", rgb("#4a4a40")),
  txt: ("OUTPUT", c-muted),
  text: ("OUTPUT", c-muted),
  cpp: ("C++", rgb("#5a5a7a")),
)

// ---------------------------------------------------------------------
// Callouts
// ---------------------------------------------------------------------
#let callout(title, color, body) = block(
  width: 100%,
  breakable: true,
  fill: color.lighten(91%),
  stroke: (left: 3pt + color),
  inset: (x: 12pt, y: 9pt),
  radius: (right: 4pt),
  above: 12pt,
  below: 12pt,
)[
  #block(sticky: true, below: 6pt)[#text(font: sans, weight: "bold", size: 8.5pt, fill: color.darken(10%), tracking: 0.5pt, upper(title))]
  #body
]

#let key(body) = callout("Key idea", c-key, body)
#let trap(body) = callout("Common trap", c-trap, body)
#let tip(body) = callout("Exam tip", c-tip, body)
#let remember(body) = callout("Memorize this", c-mem, body)
// "Good to know": material beyond what the course tests
#let extra(body) = callout("Good to know (beyond the course)", c-muted, body)

// summary sheet: always starts on a fresh page
#let summary(body) = {
  pagebreak(weak: true)
  heading(numbering: none)[Summary sheet]
  set text(size: 9.5pt)
  body
}

// ---------------------------------------------------------------------
// Self-test questions + automatic answer key
// ---------------------------------------------------------------------
#let qn = counter("selftest-q")
#let answers = state("selftest-answers", ())

#let q(question, answer) = {
  qn.step()
  context {
    let n = qn.get().first()
    answers.update(a => a + ((n, question, answer),))
    set par(justify: false)
    block(breakable: true, below: 11pt, grid(
      columns: (24pt, 1fr),
      column-gutter: 4pt,
      text(font: sans, weight: "bold", fill: c-mem)[Q#n],
      question,
    ))
  }
}

#let selftest(body) = block(
  width: 100%,
  breakable: true,
  stroke: 1pt + c-cinnamon,
  radius: 6pt,
  inset: (x: 13pt, y: 11pt),
  fill: c-sulphur.lighten(55%),
  above: 16pt,
  below: 16pt,
)[
  #block(sticky: true, below: 8pt)[#text(font: sans, weight: "bold", size: 9.5pt, fill: c-mem)[✎ SELF-TEST]
  #h(6pt)
  #text(font: sans, size: 8pt, fill: c-muted)[Cover the section above. Answer on paper, from memory, then check the answer key.]]
  #body
]

#let answer-key() = {
  pagebreak()
  heading(numbering: none)[Answer key]
  text(size: 9pt, fill: c-muted)[Mark each one ✓ or ✗. Re-read only the sections behind the ✗s, then redo those questions tomorrow.]
  v(6pt)
  set par(justify: false)
  context {
    for (n, question, answer) in answers.final() {
      block(breakable: true, below: 13pt, grid(
        columns: (26pt, 1fr),
        column-gutter: 4pt,
        text(font: sans, weight: "bold", fill: c-mem)[Q#n],
        [
          #block(below: 5pt, text(size: 8.5pt, fill: c-muted, question))
          #answer
        ],
      ))
    }
  }
}

// ---------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------
// two-column "wrong vs right" comparison
#let compare(wrong, right, wrong-label: "✗ Wrong", right-label: "✓ Right") = grid(
  columns: (1fr, 1fr),
  column-gutter: 10pt,
  [#text(font: sans, weight: "bold", size: 8.5pt, fill: c-trap)[#wrong-label] #wrong],
  [#text(font: sans, weight: "bold", size: 8.5pt, fill: c-key)[#right-label] #right],
)

// a horizontal chain of steps:  A → B → C
#let flow(..steps, color: c-olive-ink) = {
  let s = steps.pos().map(st => box(
    fill: color.lighten(88%),
    stroke: 0.8pt + color.lighten(30%),
    radius: 4pt,
    inset: (x: 6pt, y: 5pt),
    text(font: sans, size: 8pt, st),
  ))
  block(width: 100%, above: 10pt, below: 10pt, align(center, s.join(text(fill: color, weight: "bold")[ → ])))
}

// a captioned figure for diagrams (keeps diagrams centred and labelled)
#let fig(body, caption: none) = block(width: 100%, above: 10pt, below: 12pt, breakable: false)[
  #align(center, body)
  #if caption != none {
    v(-2pt)
    align(center, text(font: sans, size: 8pt, fill: c-muted, caption))
  }
]

// side-by-side figures: #side(fig-a, fig-b)
#let side(..items, gutter: 14pt) = grid(
  columns: items.pos().len() * (1fr,),
  column-gutter: gutter,
  align: center + horizon,
  ..items.pos(),
)

// a small label/tag in the margin of a line, e.g. #tag[O(n)]
#let tag(body, color: c-olive-ink) = box(
  fill: color.lighten(85%),
  inset: (x: 4pt, y: 1.5pt),
  outset: (y: 1.5pt),
  radius: 3pt,
  text(font: sans, size: 7.5pt, weight: "bold", fill: color.darken(15%), body),
)

// Big-O badge
#let bigo(body) = tag(color: c-slate)[$O(#body)$]

// ---------------------------------------------------------------------
// The course's 5-step analysis, laid out the same way every time
//   #analysis(
//     vars: [Let $n$ represent ... Let $T(n)$ represent ...],
//     code: ```python ... # counts in comments ... ```,
//     expr: $T(n) = 1 + ...$,
//     simplify: $ T(n) &= ... \ &= 3n + 1 $,
//     result: [$T(n)$ is $O(n)$],
//   )
// ---------------------------------------------------------------------
#let step-label(n, title) = text(font: sans, weight: "bold", size: 8.5pt, fill: c-slate)[STEP #n #h(3pt) #text(fill: c-olive-ink, upper(title))]

#let analysis(vars: none, code: none, expr: none, simplify: none, result: none, title: "5-step analysis") = block(
  width: 100%,
  breakable: true,
  stroke: 0.8pt + c-olive.lighten(40%),
  radius: 6pt,
  inset: (x: 12pt, y: 10pt),
  above: 12pt,
  below: 14pt,
)[
  #text(font: sans, weight: "bold", size: 9pt, fill: c-olive-ink, tracking: 0.5pt, upper(title))
  #set par(justify: false)
  #if vars != none [ #v(2pt) #step-label(1, "Establish variables and functions") \ #vars ]
  #if code != none [ #v(2pt) #step-label(2, "Count your operations") #code ]
  #if expr != none [ #step-label(3, "Mathematical expression for T(n)") \ #expr ]
  #if simplify != none [ #v(2pt) #step-label(4, "Simplify") #simplify ]
  #if result != none [ #v(2pt) #step-label(5, "State the final result") \ #result ]
]

// Recursive analysis: base case(s), recurrence, expansion, closed form, Big-O
#let recanalysis(vars: none, code: none, base: none, recurrence: none, expand: none, closed: none, result: none, title: "Recursive analysis") = block(
  width: 100%,
  breakable: true,
  stroke: 0.8pt + c-cinnamon,
  radius: 6pt,
  inset: (x: 12pt, y: 10pt),
  above: 12pt,
  below: 14pt,
)[
  #let lab(t) = text(font: sans, weight: "bold", size: 8.5pt, fill: c-cinnamon-ink, upper(t))
  #text(font: sans, weight: "bold", size: 9pt, fill: c-cinnamon-ink, tracking: 0.5pt, upper(title))
  #set par(justify: false)
  #if vars != none [ #v(2pt) #lab("Variables") \ #vars ]
  #if code != none [ #v(2pt) #lab("Count operations (recursive call = T(smaller))") #code ]
  #if base != none [ #lab("Base case(s)") \ #base ]
  #if recurrence != none [ #v(2pt) #lab("Recurrence") \ #recurrence ]
  #if expand != none [ #v(2pt) #lab("Expand until a pattern appears") #expand ]
  #if closed != none [ #v(2pt) #lab("Closed form") \ #closed ]
  #if result != none [ #v(2pt) #lab("Big-O") \ #result ]
]

// ---------------------------------------------------------------------
// Main document function
// ---------------------------------------------------------------------
#let guide(title: "", subtitle: "", accent: c-unit-a, assessment: none, intro: none, body) = {
  set document(title: "Data Structures & Algorithms: " + title + " Study Guide")
  set page(
    paper: "us-letter",
    margin: (x: 2cm, top: 2.3cm, bottom: 2cm),
    header: context {
      if here().page() > 1 {
        set text(font: sans, size: 8pt, fill: c-muted)
        [#title #h(1fr) Data Structures & Algorithms]
        v(-5pt)
        line(length: 100%, stroke: 0.5pt + accent.lighten(50%))
      }
    },
    footer: context {
      set text(font: sans, size: 8pt, fill: c-muted)
      align(center, counter(page).display())
    },
  )
  set text(font: serif, size: 10.5pt, lang: "en")
  set par(justify: true, leading: 0.64em, spacing: 0.95em)
  set list(marker: text(fill: accent)[•], indent: 4pt)
  set enum(indent: 4pt)
  show math.equation: set text(font: ("New Computer Modern Math",))

  // ---- code ----
  show raw: set text(font: mono, ligatures: false, features: (calt: 0))
  show raw.where(block: false): it => box(
    fill: rgb("#f1eedd"),
    inset: (x: 3pt),
    outset: (y: 2.5pt),
    radius: 2pt,
    text(size: 0.9em, it),
  )
  show raw.where(block: true): it => {
    let lang = if it.lang == none { "" } else { it.lang }
    let (label, color) = lang-info.at(lang, default: ("CODE", c-muted))
    block(
      width: 100%,
      breakable: true,
      fill: c-code-bg,
      stroke: (left: 3pt + color, rest: 0.5pt + rgb("#e6e0c4")),
      radius: (right: 4pt),
      inset: (left: 11pt, right: 10pt, top: 9pt, bottom: 9pt),
      above: 10pt,
      below: 10pt,
    )[
      #place(top + right, dx: 4pt, dy: -6pt, text(font: sans, size: 6.5pt, weight: "bold", fill: color, tracking: 0.6pt, label))
      #set text(size: 8.6pt)
      #set par(justify: false, leading: 0.55em)
      #it
    ]
  }

  // ---- headings ----
  set heading(numbering: "1.1")
  show heading: set text(font: sans)
  show heading.where(level: 1): it => {
    v(16pt, weak: true)
    block(width: 100%, below: 12pt, breakable: false)[
      #if it.numbering != none {
        box(fill: accent, radius: 3pt, inset: (x: 7pt, y: 5pt), text(fill: c-sulphur, weight: "bold", size: 13pt, counter(heading).display("1")))
        h(8pt)
      }
      #text(size: 17pt, weight: "bold", fill: c-slate, it.body)
      #v(-6pt)
      #line(length: 100%, stroke: 1.2pt + accent.lighten(40%))
    ]
  }
  show heading.where(level: 2): it => block(above: 15pt, below: 8pt, breakable: false)[
    #text(size: 12.5pt, weight: "bold", fill: accent.darken(10%))[#counter(heading).display(it.numbering) #h(4pt) #it.body]
  ]
  show heading.where(level: 3): it => block(above: 12pt, below: 6pt, text(size: 10.5pt, weight: "bold", fill: c-slate, it.body))

  // ---- tables ----
  set table(
    stroke: 0.5pt + rgb("#d9d3b8"),
    inset: (x: 7pt, y: 6pt),
    fill: (_, y) => if y == 0 { c-sulphur } else if calc.even(y) { rgb("#fcfaf2") },
  )
  show table.cell.where(y: 0): set text(font: sans, weight: "bold", size: 9pt, fill: c-slate)
  show table: set par(justify: false)

  // ---- title block ----
  block(width: 100%, fill: c-slate, radius: 6pt, inset: (x: 20pt, y: 20pt), clip: true)[
    #place(top + right, dx: 22pt, dy: -22pt, circle(radius: 46pt, fill: accent.transparentize(30%)))
    #place(top + right, dx: -30pt, dy: 30pt, circle(radius: 14pt, fill: c-cinnamon.transparentize(20%)))
    #text(font: sans, size: 9pt, weight: "bold", fill: c-cinnamon, tracking: 1pt)[DATA STRUCTURES & ALGORITHMS · STUDY GUIDE]
    #v(-2pt)
    #text(font: sans, size: 28pt, weight: "bold", fill: c-sulphur, title)
    #v(-10pt)
    #text(font: sans, size: 11pt, fill: c-sulphur.transparentize(15%), subtitle)
    #if assessment != none {
      v(-4pt)
      box(fill: c-cinnamon, radius: 3pt, inset: (x: 6pt, y: 3pt), text(font: sans, size: 8pt, weight: "bold", fill: c-slate, upper(assessment)))
    }
  ]

  callout("How to use this guide", c-tip)[
    + *Read one section*, including every code block and diagram. Say out loud what each line does.
    + *Close the guide and do the ✎ Self-test* on paper. Your tests are on paper, so practise _writing_ code, tables and trees by hand.
    + *Check the answer key* at the back. Re-read only what you got wrong.
    + *Come back tomorrow* and redo the self-tests without reading first. Spacing out your practice beats re-reading.
    + Use the *Summary sheet* as a last look before the quiz or test.
  ]

  if intro != none { intro }

  block(above: 14pt)[
    #show outline.entry.where(level: 1): set text(font: sans, weight: "bold")
    #outline(title: text(font: sans, size: 13pt)[Contents], depth: 2, indent: 1.2em)
  ]
  pagebreak()

  body
  answer-key()
}
