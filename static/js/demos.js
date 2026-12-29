// 1- Small DOM helpers. Text always goes in as text.
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (k === "class") node.className = v;
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
}

function svg(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

let count = 0;
function choice(label, options, value, change) {
  const id = `f${count += 1}`;
  const buttons = options.map(([v, name]) => el("button", {
    type: "button", "aria-pressed": String(v === value),
    onclick: () => {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(options[i][0] === v)));
      change(v);
    },
  }, name));
  return el("div", { class: "field" }, el("span", { class: "label", id }, label), el("div", { class: "seg", role: "group", "aria-labelledby": id }, ...buttons));
}

function pick(label, options, change) {
  const id = `f${count += 1}`;
  return el("div", { class: "field" }, el("label", { class: "label", for: id }, label),
    el("select", { id, onchange: (e) => change(Number(e.target.value)) }, ...options.map((o, i) => el("option", { value: i }, o))));
}

const stat = (value, label) => el("div", {}, el("dt", { class: "label" }, label), el("dd", {}, value));

// 2- llm-rerank-eval
function rerank(stage, data) {
  const state = { q: 4, n: "10" };
  const out = el("div", { class: "stage", "aria-live": "polite" });

  function column(title, docs, relevant, total) {
    const items = docs.map((d) => el("li", { class: relevant.includes(d) ? "rel" : "" }, el("span", {}, `${d} · ${data.tickets[d]}`)));
    if (total > 5) {
      items.slice(5).forEach((li) => li.classList.add("out"));
      items.splice(5, 0, el("li", { class: "cut", "aria-hidden": "true" }));
    }
    return el("div", {}, el("h3", { class: "label" }, title), el("ol", { class: "rank" }, ...items));
  }

  function measure(docs, relevant) {
    const top = docs.slice(0, 5);
    const first = top.findIndex((d) => relevant.includes(d));
    return { found: top.filter((d) => relevant.includes(d)).length, mrr: first < 0 ? 0 : 1 / (first + 1) };
  }

  function draw() {
    const q = data.queries[state.q];
    const passed = q.bm25.slice(0, Number(state.n));
    const after = q.rerank[state.n];
    const a = measure(q.bm25, q.relevant);
    const b = measure(after, q.relevant);
    const reachable = passed.filter((d) => q.relevant.includes(d)).length;
    const missing = q.relevant.length - reachable;
    const note = missing
      ? `${missing} relevant ${missing === 1 ? "ticket is" : "tickets are"} below the cut-off, so the model never saw ${missing === 1 ? "it" : "them"}.`
      : "Every relevant ticket reached the model. What is left is the order.";
    out.replaceChildren(
      el("div", { class: "two" }, column(`BM25, top ${state.n}`, passed, q.relevant, passed.length), column("After reranking, top 5", after, q.relevant, 5)),
      el("dl", { class: "stats" },
        stat(`${a.found} → ${b.found} of ${q.relevant.length}`, "Relevant in the top five"),
        stat(`${a.mrr.toFixed(2)} → ${b.mrr.toFixed(2)}`, "Reciprocal rank")),
      el("p", { class: "verdict" }, note));
  }

  const select = pick("Query", data.queries.map((q) => q.label), (v) => { state.q = v; draw(); });
  select.querySelector("select").value = "4";
  stage.replaceChildren(el("div", { class: "controls" }, select,
    choice("Candidates sent to the model", [["5", "5"], ["10", "10"], ["15", "15"]], state.n, (v) => { state.n = v; draw(); })), out);
  draw();
}

// 3- cv-search-rag
function rag(stage, data) {
  const state = { q: 0, mode: "mmr" };
  const out = el("div", { class: "stage", "aria-live": "polite" });

  function passage(source, n) {
    const c = data.chunks[source.chunk];
    const body = el("p", { class: "text" });
    const flat = c.text.replace(/\s+/g, " ");
    const at = source.proof ? flat.indexOf(source.proof) : -1;
    if (at >= 0) {
      const from = Math.max(0, at - 90);
      const to = Math.min(flat.length, at + source.proof.length + 70);
      body.append(from ? "… " : "", flat.slice(from, at), el("mark", {}, source.proof), flat.slice(at + source.proof.length, to), to < flat.length ? " …" : "");
    } else {
      body.append(`${flat.slice(0, 130)} …`);
    }
    return el("div", { class: `passage${at >= 0 ? " proof" : ""}` },
      el("p", { class: "meta" }, `[${n}] ${c.candidate} · ${c.file} · page ${c.page}${at >= 0 ? " · holds the proof" : ""}`), body);
  }

  function verdict(q, r) {
    const proof = r.sources.some((s) => s.proof);
    if (!q.answerable) {
      return r.status === "answered" ? "The CVs do not say, so this should have been a refusal. The reply admits it only in its second sentence, after answering something else." : "The CVs do not say, and the reply is the fixed refusal. Correct.";
    }
    if (r.correct) return "Correct, with a citation that points at the right person.";
    if (r.status !== "answered") return proof ? "It refused although the proof was retrieved." : "It refused, because the passage with the answer was never retrieved. The mistake happened before the model.";
    return "Half an answer. One of the passages it needed was never retrieved.";
  }

  function draw() {
    const q = data.questions[state.q];
    const r = q.modes[state.mode];
    out.replaceChildren(
      el("div", {}, el("p", { class: "label" }, "Reply"), el("p", { class: "lead" }, r.answer)),
      el("p", { class: "verdict" }, verdict(q, r)),
      el("div", {}, el("p", { class: "label" }, "Retrieved passages"), el("div", { class: "passages" }, ...r.sources.map((s, i) => passage(s, i + 1)))));
  }

  stage.replaceChildren(el("div", { class: "controls" }, pick("Question", data.questions.map((q) => q.q), (v) => { state.q = v; draw(); }),
    choice("Retrieval", [["mmr", "MMR (first version)"], ["similarity", "Similarity (now)"]], state.mode, (v) => { state.mode = v; draw(); })), out);
  draw();
}

// 4- news-desk-agents: the same rule as next_step() in main.py
function loop(stage, data) {
  const limit = data.numbers.max_rounds;
  const state = { 1: "no", 2: "no" };
  const out = el("div", { class: "stage", "aria-live": "polite" });
  const words = { yes: "approved", no: "not approved, with notes", bad: "verdict could not be read, so it counts as not approved" };
  const nextStep = (approved, round) => (approved ? "approved" : round >= limit ? "round_limit" : "revise");

  function draw() {
    const steps = [el("li", {}, "Researcher: facts and links from the RSS tools.")];
    let round = 0;
    let exit = "revise";
    while (exit === "revise") {
      round += 1;
      exit = nextStep(state[round] === "yes", round);
      steps.push(el("li", {}, round === 1 ? "Writer, round 1: drafts from the notes." : `Writer, round ${round}: fixes the points in the editor's notes.`));
      steps.push(el("li", {}, `Editor, round ${round}: ${words[state[round]]}. Next step: ${exit}.`));
    }
    steps.push(el("li", {}, exit === "approved" ? `Page footer: approved by the editor in round ${round}.` : `Page footer: published at the round limit (${limit}) WITHOUT editor approval.`));
    second.hidden = round < 2;
    out.replaceChildren(el("ol", { class: "steps" }, ...steps));
  }

  const options = [["yes", "Approve"], ["no", "Send back"], ["bad", "Unreadable"]];
  const first = choice("Editor, round 1", options, "no", (v) => { state[1] = v; draw(); });
  const second = choice("Editor, round 2", options, "no", (v) => { state[2] = v; draw(); });
  stage.replaceChildren(el("div", { class: "controls" }, first, second), out);
  draw();
}

// 5- news-signals: cumulative lines, one highlighted
const TIMINGS = { close_to_close: "Close to next close", overnight: "Close to next open", next_day_open: "Next open to close", lag_one_day: "One day later" };
const SHORT = { close_to_close: "close to close", overnight: "overnight", next_day_open: "from the open", lag_one_day: "day later" };

function signals(stage, data) {
  const keys = Object.keys(data.series);
  const state = { key: "close_to_close", cost: 0 };
  let W = 900;
  const H = 360, L = 48, R = 118, T = 14, B = 34;
  const plot = el("div", { class: "plot" });
  const out = el("dl", { class: "stats", "aria-live": "polite" });
  const note = el("p", { class: "verdict" });
  const tip = el("div", { class: "tip", hidden: "" });
  const table = el("details", {});
  const days = data.dates.length;
  const x = (i) => L + (i / (days - 1)) * (W - L - R);
  const signed = (v, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}`;
  const net = (key) => data.series[key].map((v) => v - 4 * state.cost);
  const total = (values) => { let s = 0; return values.map((v) => (s += v) / 100); };

  function tstat(values) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1));
    return { mean, t: (mean / sd) * Math.sqrt(values.length) };
  }

  function draw() {
    W = Math.max(300, Math.min(1000, plot.clientWidth || 900)); // text keeps its size on phones
    const lines = Object.fromEntries(keys.map((k) => [k, total(net(k))]));
    const all = Object.values(lines).flat();
    const lo = Math.floor(Math.min(0, ...all) / 10) * 10;
    const hi = Math.ceil(Math.max(0, ...all) / 10) * 10;
    const y = (v) => T + ((hi - v) / (hi - lo)) * (H - T - B);
    const art = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", tabindex: "0", "aria-label": `Cumulative result over ${days} days in percent. ${TIMINGS[state.key]} ends at ${signed(lines[state.key].at(-1))}.` });
    const step = hi - lo > 80 ? 40 : 20;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
      art.append(svg("path", { class: v === 0 ? "zero" : "axis", d: `M${L} ${y(v)}H${W - R}` }), svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, `${signed(v, 0)}%`));
    }
    let month = "";
    data.dates.forEach((d, i) => {
      if (d.slice(0, 7) === month) return;
      month = d.slice(0, 7);
      if (W < 600 && Number(d.slice(5, 7)) % 2 === 0) return;
      art.append(svg("text", { x: x(i), y: H - 8 }, new Date(`${d}T00:00`).toLocaleString("en", { month: "short" })));
    });
    const ends = keys.map((k) => ({ k, y: y(lines[k].at(-1)) })).sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < 16) e.y = ends[i - 1].y + 16; });
    for (const k of [...keys.filter((q) => q !== state.key), state.key]) {
      const on = k === state.key ? " on" : "";
      art.append(svg("path", { class: `s${on}`, d: `M${lines[k].map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}` }));
      art.append(svg("text", { class: on.trim(), x: W - R + 8, y: ends.find((e) => e.k === k).y + 4 }, SHORT[k]));
    }
    const hair = svg("path", { class: "hair", d: "" });
    const dot = svg("circle", { class: "pt", r: 5, cx: -20, cy: -20 });
    art.append(hair, dot);
    let at = days - 1;

    function point(i) {
      at = Math.max(0, Math.min(days - 1, i));
      hair.setAttribute("d", `M${x(at)} ${T}V${H - B}`);
      dot.setAttribute("cx", x(at));
      dot.setAttribute("cy", y(lines[state.key][at]));
      tip.replaceChildren(el("div", {}, data.dates[at]), ...keys.map((k) => el("div", {}, el("b", {}, `${signed(lines[k][at])}%`), ` ${SHORT[k]}`)));
      tip.hidden = false;
      const scale = plot.clientWidth / W;
      const left = x(at) * scale + 12;
      tip.style.left = `${left + tip.offsetWidth > plot.clientWidth ? left - tip.offsetWidth - 24 : left}px`;
    }
    function leave() {
      tip.hidden = true;
      hair.setAttribute("d", "");
      dot.setAttribute("cx", -20);
    }
    art.addEventListener("pointermove", (e) => {
      const box = art.getBoundingClientRect();
      point(Math.round((((e.clientX - box.left) / box.width) * W - L) / (W - L - R) * (days - 1)));
    });
    art.addEventListener("pointerleave", leave);
    art.addEventListener("blur", leave);
    art.addEventListener("focus", () => { if (art.matches(":focus-visible")) point(at); });
    art.addEventListener("keydown", (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1, Home: -days, End: days }[e.key];
      if (!move) return;
      e.preventDefault();
      point(at + move);
    });
    plot.replaceChildren(art, tip);
    tip.hidden = true;

    const s = tstat(net(state.key));
    out.replaceChildren(stat(`${signed(s.mean)} bp`, "Mean per day"), stat(signed(s.t, 2), "t-statistic"), stat(`${signed(lines[state.key].at(-1))}%`, `Sum of ${days} days`));
    note.textContent = {
      close_to_close: state.cost ? "The original test, after costs. Each day both sides are opened and closed, which makes four trades." : "The original test, before costs. This is the line that looked like a result.",
      overnight: "All of the gain is here. It may include news published after the close, so nobody could have traded it.",
      next_day_open: "The first trade that surely comes after the news. The gain is gone.",
      lag_one_day: "One day later the same portfolio loses.",
    }[state.key];
    const open = table.open;
    table.replaceChildren(el("summary", {}, "Show as a table"), el("table", {}, el("thead", {}, el("tr", {}, ...["Position held", "Mean per day", "t", "Sum"].map((h) => el("th", { scope: "col" }, h)))),
      el("tbody", {}, ...keys.map((k) => { const v = tstat(net(k)); return el("tr", {}, el("th", { scope: "row" }, TIMINGS[k]), el("td", {}, `${signed(v.mean)} bp`), el("td", {}, signed(v.t, 2)), el("td", {}, `${signed(lines[k].at(-1))}%`)); }))));
    table.open = open;
  }

  const label = el("label", { class: "label", for: "cost" }, "Cost per trade: 0 bp");
  const range = el("input", { type: "range", id: "cost", min: "0", max: "10", step: "1", value: "0", oninput: (e) => { state.cost = Number(e.target.value); label.textContent = `Cost per trade: ${state.cost} bp`; draw(); } });
  stage.replaceChildren(el("div", { class: "controls" }, choice("Position held", keys.map((k) => [k, TIMINGS[k]]), state.key, (v) => { state.key = v; draw(); }),
    el("div", { class: "field" }, label, range)), note, plot, out, table);
  draw();
  let width = plot.clientWidth;
  new ResizeObserver(() => {
    if (Math.abs(plot.clientWidth - width) < 8) return;
    width = plot.clientWidth;
    draw();
  }).observe(plot);
}

// 6- earnings-call-filter: move the threshold, count what is kept and what is skipped
function cut(y, p, thr) {
  let tp = 0, fn = 0, fp = 0, tn = 0;
  y.forEach((v, i) => {
    const flag = p[i] >= thr;
    if (v === 1) { if (flag) tp += 1; else fn += 1; } else if (flag) fp += 1; else tn += 1;
  });
  const r = (a, b) => (b ? a / b : 0);
  return { tp, fn, fp, tn, subRecall: r(tn, tn + fp), bpRecall: r(tp, tp + fn), bpPrecision: r(tp, tp + fp), skipped: r(tp + fp, y.length) };
}

function filter(stage, data) {
  const state = { thr: data.thr };
  const grid = [];
  for (let k = 5; k <= 94; k += 1) grid.push(k / 100);
  const curves = grid.map((g) => cut(data.y, data.p, g));
  const LINES = [["subRecall", "real content kept", "f-sub", "k-sub"], ["bpRecall", "boilerplate caught", "f-rec", "k-accent"], ["bpPrecision", "flags that are right", "f-pre", "k-sen"]];
  let W = 900, R = 150;
  const H = 320, L = 48, T = 14, B = 34;
  const keys = el("p", { class: "legend", "aria-hidden": "true" }, ...LINES.map(([, name, , k]) => el("span", {}, el("i", { class: k }), name)),
    el("span", {}, el("i", { class: "k-ref" }), "96% floor"));
  const plot = el("div", { class: "plot" });
  const out = el("dl", { class: "stats", "aria-live": "polite" });
  const note = el("p", { class: "verdict" });
  const table = el("details", {});
  const pct = (v) => `${(100 * v).toFixed(1)}%`;

  function draw() {
    W = Math.max(300, Math.min(1000, plot.clientWidth || 900));
    const wide = W >= 560; // phones: the legend names the lines
    R = wide ? 150 : 14;
    const x = (g) => L + ((g - 0.05) / 0.89) * (W - L - R);
    const y = (v) => T + (1 - v) * (H - T - B);
    const c = cut(data.y, data.p, state.thr);
    const art = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Three rates against the threshold. At ${state.thr.toFixed(2)}, ${pct(c.subRecall)} of real content is kept and ${pct(c.bpRecall)} of boilerplate is caught.` });
    for (const v of [0, 0.25, 0.5, 0.75, 1]) art.append(svg("path", { class: "axis", d: `M${L} ${y(v)}H${W - R}` }), svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, `${v * 100}%`));
    for (const g of wide ? [0.1, 0.3, 0.5, 0.7, 0.9] : [0.1, 0.5, 0.9]) art.append(svg("text", { x: x(g), y: H - 8, "text-anchor": "middle" }, g.toFixed(1)));
    art.append(svg("path", { class: "floor", d: `M${L} ${y(data.floor)}H${W - R}` }));
    const ends = LINES.map(([k, name, cls]) => ({ k, name, cls, y: y(curves.at(-1)[k]) })).sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < 16) e.y = ends[i - 1].y + 16; });
    for (const e of ends) {
      art.append(svg("path", { class: `fl ${e.cls}`, d: `M${curves.map((v, i) => `${x(grid[i]).toFixed(1)} ${y(v[e.k]).toFixed(1)}`).join("L")}` }));
      if (wide) art.append(svg("text", { x: W - R + 8, y: e.y + 4 }, e.name));
    }
    art.append(svg("path", { class: "hair", d: `M${x(state.thr)} ${T}V${H - B}` }));
    plot.replaceChildren(art);
    const real = c.tn + c.fp, bp = c.tp + c.fn;
    out.replaceChildren(stat(`${c.tn} of ${real}`, "Real sentences kept"), stat(`${c.tp} of ${bp}`, "Boilerplate caught"), stat(pct(c.skipped), "Share of the text skipped"));
    note.textContent = c.subRecall >= data.floor
      ? `Above the ${pct(data.floor)} floor. ${c.fp} real ${c.fp === 1 ? "sentence is" : "sentences are"} lost, and ${c.fn} stock ${c.fn === 1 ? "phrase stays" : "phrases stay"} in.`
      : `Below the ${pct(data.floor)} floor: ${c.fp} real sentences would be lost.`;
    const open = table.open;
    table.replaceChildren(el("summary", {}, "Show as a table"), el("table", {},
      el("thead", {}, el("tr", {}, el("td", {}), el("th", { scope: "col" }, "Flagged as boilerplate"), el("th", { scope: "col" }, "Kept"))),
      el("tbody", {}, el("tr", {}, el("th", { scope: "row" }, "Boilerplate (gold label)"), el("td", {}, String(c.tp)), el("td", {}, String(c.fn))),
        el("tr", {}, el("th", { scope: "row" }, "Real content (gold label)"), el("td", {}, String(c.fp)), el("td", {}, String(c.tn))))));
    table.open = open;
  }

  const label = el("label", { class: "label", for: "thr" }, `Threshold: ${state.thr.toFixed(2)}`);
  const range = el("input", { type: "range", id: "thr", min: "5", max: "94", step: "1", value: String(Math.round(100 * state.thr)),
    oninput: (e) => { state.thr = Number(e.target.value) / 100; label.textContent = `Threshold: ${state.thr.toFixed(2)}`; draw(); } });
  const reset = el("button", { type: "button", class: "btn secondary", onclick: () => { state.thr = data.thr; range.value = String(Math.round(100 * data.thr)); label.textContent = `Threshold: ${state.thr.toFixed(2)}`; draw(); } }, "Back to the tuned value");
  stage.replaceChildren(el("div", { class: "controls" }, el("div", { class: "field" }, label, range), reset), note, keys, plot, out, table);
  draw();
  let width = plot.clientWidth;
  new ResizeObserver(() => {
    if (Math.abs(plot.clientWidth - width) < 8) return;
    width = plot.clientWidth;
    draw();
  }).observe(plot);
}

// 7- Start each demo when it comes near the screen
const DEMOS = { rerank, rag, loop, signals, filter };
async function start(section) {
  const stage = section.querySelector(".stage");
  try {
    const response = await fetch(section.dataset.src);
    if (!response.ok) throw new Error(response.status);
    DEMOS[section.dataset.demo](stage, await response.json());
  } catch {
    stage.textContent = "The demo could not load. The results above do not depend on it.";
  }
}
if (typeof module !== "undefined") module.exports = { cut }; // tests
else document.querySelectorAll("[data-demo]").forEach((section) => {
  if (!(section.dataset.demo in DEMOS)) return; // lab.js, errorflow.js own theirs
  const near = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    near.disconnect();
    start(section);
  }, { rootMargin: "600px" });
  near.observe(section);
});
