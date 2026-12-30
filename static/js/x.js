// Lab experiments (V5 3.3 to 3.10), one page each. The tested logic stays in lab.js, errorflow.js and demos.js (cut);
// the new logic is `core`, tested in tests/test_x_js.py.
(() => {
"use strict";

// 1- Core: pure functions, no page
const core = {
  rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  // a share in whole percent, but 99.5% is not "100%" and 0.4% is not "0%": those get one decimal, rounded inward
  pctEnd(v) {
    const p = Math.round(100 * v);
    if (p === 100 && v < 1) return Math.floor(1000 * v) / 10;
    if (p === 0 && v > 0) return Math.ceil(1000 * v) / 10;
    return p;
  },
  // one-more-round: after R rejections the next round passes with 1 / (R + 2); stop after h - 2 rejections
  limit: (h) => Math.max(0, h - 2),
  planCost(h) {
    const L = core.limit(h);
    let s = 0;
    for (let k = 1; k <= L; k++) s += 1 / k;
    return s + h / (L + 1);
  },
  draft(h, r) {
    const p = r(), L = core.limit(h);
    for (let n = 1; n <= L; n++) if (r() < p) return n;
    return L + h;
  },
  // unseen-tickets: what the model reads, what it returns, what keyword search alone gives
  tickets(q, n) {
    const read = q.bm25.slice(0, n), five = q.rerank[String(n)], rel = q.relevant;
    const rr = (docs) => { const i = docs.slice(0, 5).findIndex((d) => rel.includes(d)); return i < 0 ? 0 : 1 / (i + 1); };
    return { r: rel.length, b: five.filter((d) => rel.includes(d)).length, a: q.bm25.slice(0, 5).filter((d) => rel.includes(d)).length,
      missing: rel.filter((d) => !read.includes(d)).length, before: rr(q.bm25), after: rr(five) };
  },
  // check-the-source: the brief's sentences; the two remaining cases keep the V4 ones
  verdict(q, r, mode) {
    const proof = r.sources.some((s) => s.proof);
    if (!q.answerable) {
      return r.status === "answered" ? "The CVs do not say, so this should have been a refusal. The reply admits it only in its second sentence, after answering something else."
        : "The CVs do not say, and the model admits it. That is the right reply.";
    }
    if (r.correct) return "The right passage was found. The answer is right, and its source names the right person.";
    if (r.status !== "answered") {
      return proof ? "It refused although the proof was retrieved."
        : `The right passage was never found, so the model refused. The mistake happened in the search, not in the model.${mode === "mmr" ? " Try Closest match." : ""}`;
    }
    return "Half an answer. One of the passages it needed was never found.";
  },
  // too-late-to-trade: daily results in basis points, four trades a day at `cost` percent each
  total(series, cost) { let s = 0; return series.map((v) => (s += v - 400 * cost) / 100); },
  tstat(values) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1));
    return { mean, t: (mean / sd) * Math.sqrt(values.length) };
  },
  // market-map: where a sector's median sits on the axis
  side: (x) => (x < -0.15 ? "mostly on the left" : x > 0.15 ? "mostly on the right" : "around the middle"),
  signed: (v, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}`,
  plural: (n, one, many) => `${n} ${n === 1 ? one : many}`,
  // V6 4.2: the page's own result decides which choice is right
  nearest: (values, v) => values.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(values[best] - v) ? i : best), 0),
  trend: (a, b) => (b < a - 2 ? 0 : b > a + 2 ? 2 : 1),  // fewer, about the same, almost all (percent at the start and the end)
  firstFull(q, ns = [5, 10, 15]) {  // the first number read at which every right ticket reaches the model's five
    const i = ns.findIndex((n) => { const c = core.tickets(q, n); return c.b === Math.min(c.r, 5); });
    return i < 0 ? ns.length - 1 : i;
  },
  allFull(qs, ns = [5, 10, 15]) {  // V6 fixes 1.1: the same, for every test message at once
    const i = ns.findIndex((n) => qs.every((q) => { const c = core.tickets(q, n); return c.b === Math.min(c.r, 5); }));
    return i < 0 ? null : ns[i];
  },
  // V6 fixes 1.3: a right guess is called right; a wrong one names both
  guessLine: (guess, answer) => (guess === answer
    ? `Right: ${/^[A-Z][a-z]/.test(answer) ? answer[0].toLowerCase() + answer.slice(1) : answer}.`
    : `You guessed “${guess}”. It was “${answer}”.`),
  nextPass: (R) => 1 / (R + 2),
  compare: (a, b) => (a > b + 1e-12 ? 0 : a < b - 1e-12 ? 2 : 1),  // more, the same, less
  kept: (before, after) => { const r = after / before; return r >= 0.75 ? 0 : r >= 0.25 ? 1 : 2; },  // stays, halves, is gone
  bestLine(y, p, keep) {  // the line that skips the most small talk and keeps `keep` of the real sentences
    const real = y.filter((v) => v === 0).length;
    let best = null;
    for (let k = 1; k < 100; k++) {
      let tp = 0, fp = 0;
      y.forEach((v, i) => { if (p[i] >= k / 100) { if (v) tp++; else fp++; } });
      if (fp <= (1 - keep) * real + 1e-9 && (!best || tp > best.tp)) best = { thr: k / 100, tp, fp };
    }
    return best;
  },
  ends(sectors) {  // the sectors at the two ends of the axis, and whether they sit on opposite sides
    const e = Object.entries(sectors).sort((a, b) => a[1].x - b[1].x), [left, lo] = e[0], [right, hi] = e.at(-1);
    return { left, right, gather: core.side(lo.x) === "mostly on the left" && core.side(hi.x) === "mostly on the right" };
  },
  fill: (text, v) => text.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m)),
};
if (typeof module !== "undefined") { module.exports = core; return; }

// 2- Page helpers
const NS = "http://www.w3.org/2000/svg";
const S = (t, a = {}, x) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (x !== undefined) e.textContent = x; return e; };
const H = (t, a = {}, ...kids) => {
  const e = document.createElement(t);
  for (const k in a) k.startsWith("on") ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]);
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false));
  return e;
};
const C = { a: "#EBAE68", b: "#8EB9E6", t: "#5FC4B4", v: "#9C8CF2", p: "#F2555A", d: "#2E2B4D", g: "#8E89A8", w: "#EEEAF7", m: "#B4AFC9", line: "#2E2B4D" };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const page = document.querySelector("[data-x]");
if (!page) return;
const $ = (s) => page.querySelector(s), $$ = (s) => [...page.querySelectorAll(s)];
let live = false;  // nothing is said before the guess
const say = (...lines) => {
  if (!live) return;
  const box = $(".x-res"), first = $("[data-say]");
  box.querySelectorAll(".x-say.more").forEach((p) => p.remove());
  first.textContent = lines[0];
  first.hidden = false;
  let at = first;
  for (const l of lines.slice(1)) if (l) { const p = H("p", { class: "x-say more" }, l); at.after(p); at = p; }
};
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const fmt = (v, d = 0) => v.toFixed(d);
// a row of buttons that act as one choice; returns a setter
function choice(box, onPick) {
  const set = (v) => box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v))));
  box.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { set(b.dataset.v); onPick(b.dataset.v); }));
  return set;
}
const tries = (fn) => $$("[data-try]").forEach((b) => b.addEventListener("click", () => {
  fn(b.dataset.try);
  $(".x-pic").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
}));
const width = (el) => Math.max(300, Math.min(760, el.clientWidth || 620));
// a chart with titles on both axes: y title above the plot, x title under it
function axes(svgEl, { W, Ht, L, R, T, B, ytitle, xtitle, yticks, y, xticks }) {
  svgEl.append(S("text", { x: 0, y: 14, class: "ytitle" }, ytitle));
  for (const [v, s] of yticks) {
    svgEl.append(S("path", { d: `M${L} ${y(v)}H${W - R}`, stroke: v === 0 ? C.g : C.line, "stroke-dasharray": v === 0 ? "none" : "none" }));
    svgEl.append(S("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, s));
  }
  for (const [px, s, anchor] of xticks) svgEl.append(S("text", { x: px, y: Ht - B + 20, "text-anchor": anchor || "middle" }, s));
  svgEl.append(S("text", { x: (L + W - R) / 2, y: Ht - 6, "text-anchor": "middle", class: "xtitle" }, xtitle));
}
async function data() {
  try {
    const r = await fetch(page.dataset.src);
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch {
    live = true;
    $(".x-res").hidden = false;
    say(page.dataset.failed);
    return null;
  }
}
// 2b- The guess (V6 4.1): a tap answers and starts the run (at most 4 s); the catch names the guess and the answer
const nums = () => $$("[data-guess]").map((b) => parseFloat(b.textContent.replace(/[^\d.]/g, "")));
function guess(watch) {
  const buttons = $$("[data-guess]"), labels = buttons.map((b) => b.textContent.trim());
  let done = false;
  buttons.forEach((b, i) => b.addEventListener("click", async () => {
    if (done) return;
    done = true;
    live = true;
    $(".x-res").hidden = false;
    buttons.forEach((x) => x.setAttribute("aria-disabled", "true"));
    b.setAttribute("aria-pressed", "true");
    const out = await watch();
    if (!out) return;
    const right = buttons[out.right], line = $("[data-catch-line]");
    right.classList.add("right");
    right.append(H("span", { "aria-hidden": "true" }, " ✓"), H("span", { class: "sr" }, " (the answer)"));
    $("[data-verdict]").textContent = core.guessLine(labels[i], labels[out.right]);
    const own = page.dataset.first || $("[data-say]").textContent;  // no catch in the file: the page's own result sentence
    line.textContent = page.dataset.catch ? core.fill(page.dataset.catch, out.values || {}) : own;
    if (!page.dataset.catch && !page.dataset.first) $("[data-say]").hidden = true;  // said once, in the catch
    $("[data-after]").hidden = false;
    line.focus();
  }));
  const another = $("[data-another]"), main = $("#x-main");
  another.addEventListener("click", () => {
    main.hidden = !main.hidden;
    another.setAttribute("aria-expanded", String(!main.hidden));
    if (!main.hidden) main.querySelector("button, input, select").focus();
  });
}

// 3- Two agents cross a slippery floor (lab.js plans: makeWorld, valueIteration, bestPolicy, pitChance)
async function floor() {
  const d = await data();
  if (!d) return;
  const world = (f) => makeWorld({ ...d.cliff, noise: { success: 1 - f, slip_right: f / 2, slip_left: f / 2, stay: 0 } });
  const plan = (w) => bestPolicy(w, valueIteration(w).U);
  const blue = plan(world(0));
  const cache = new Map();
  const get = (f) => { if (!cache.has(f)) { const w = world(f); cache.set(f, { w, amber: plan(w) }); } return cache.get(f); };
  const pits = new Set(d.cliff.pits.map(([x, y]) => `${x},${y}`));
  const start = d.cliff.start.join(","), goal = d.cliff.goal.join(",");
  const walk = (w, P, r) => {
    let s = start, n = 0;
    const out = [s];
    while (s !== goal && n++ < 300) {
      let u = r(), next = null;
      const moves = w.T.get(s)[P.get(s)];
      for (const [p, k] of moves) { if (u < p) { next = k; break; } u -= p; }
      s = next ?? moves[moves.length - 1][1];
      out.push(s);
    }
    return out;
  };
  const walks = $("[data-walks]"), bars = $("[data-bars]"), go = $("[data-go]");
  let slip = 0.2, busy = 0, seed = 11;
  const cx = (s) => +s.split(",")[0] * 100 + 50, cy = (s) => (5 - +s.split(",")[1]) * 100 + 52;
  const times = (n) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
  const reset = () => { walks.replaceChildren(); bars.hidden = true; go.textContent = "Send both"; };
  async function both() {
    const id = ++busy;
    go.disabled = true;
    bars.hidden = true;
    walks.replaceChildren();
    const { w, amber } = get(slip), r = core.rng(seed++ * 7919);
    const wa = walk(w, amber, r), wb = walk(w, blue, r);
    const mk = (c, dx, dy) => {
      const tr = S("polyline", { fill: "none", stroke: c, "stroke-width": 7, "stroke-linejoin": "round", "stroke-linecap": "round", opacity: 0.75, points: "" });
      const dot = S("circle", { r: 20, fill: c, stroke: "#0B0A14", "stroke-width": 5 });
      walks.append(tr, dot);
      return { tr, dot, dx, dy, pts: [] };
    };
    const ma = mk(C.a, -14, -14), mb = mk(C.b, 14, 14);
    say("Walking…");
    const ms = Math.min(120, 2400 / Math.max(wa.length, wb.length));  // a walk takes at most 2.4 s
    const put = (m, s) => {
      const x = cx(s) + m.dx, y = cy(s) + m.dy - (s === goal ? 46 : 0);
      m.pts.push(`${x},${y}`);
      m.tr.setAttribute("points", m.pts.join(" "));
      m.dot.setAttribute("cx", x);
      m.dot.setAttribute("cy", y);
      if (pits.has(s)) walks.append(S("text", { x, y: y + 13, "text-anchor": "middle", "font-size": 40, "font-weight": 700, fill: "#fff" }, "✕"));
    };
    for (let i = 0; i < Math.max(wa.length, wb.length); i++) {
      if (id !== busy) return;
      if (i < wa.length) put(ma, wa[i]);
      if (i < wb.length) put(mb, wb[i]);
      walks.append(ma.dot, mb.dot);
      if (!calm) await wait(ms);
    }
    const pa = wa.filter((s) => pits.has(s)).length, pb = wb.filter((s) => pits.has(s)).length;
    say(!pa && !pb ? `Both arrived and nobody touched a pit. Amber took ${wa.length - 1} steps, blue ${wb.length - 1}.`
      : pb && !pa ? `Blue touched a pit ${times(pb)}. It walks right beside them, because it thinks no step ever slides. Amber took the longer way and touched none.`
        : pa && !pb ? `This time amber was unlucky and touched a pit ${times(pa)}. Send 100 pairs to see who is safer.`
          : "Both touched a pit. Send 100 pairs to see who is safer.");
    go.disabled = false;
    go.textContent = "Send them again";
  }
  function hundred(fixed, keep = false) {  // keep: the walk just shown stays on the floor
    busy++;
    go.disabled = false;
    if (!keep) walks.replaceChildren();
    const { w, amber } = get(slip), r = core.rng(fixed || seed++ * 104729);
    let a = 0, b = 0;
    for (let i = 0; i < 100; i++) { a += walk(w, amber, r).some((s) => pits.has(s)); b += walk(w, blue, r).some((s) => pits.has(s)); }
    const ea = Math.round(100 * pitChance(w, amber)), eb = Math.round(100 * pitChance(w, blue));
    say(slip === 0 ? "On a dry floor nobody slides. Both take the same shortcut, and the wrong idea costs nothing."
      : `Thinks the floor is dry: ${eb} in 100. Knows the floor: ${ea} in 100. Same floor, same goal: only the idea of the floor is different.`);
    page.querySelector("[data-sample-a]").textContent = String(a);  // the walks watched: one sample, in the closed section
    page.querySelector("[data-sample-b]").textContent = String(b);
    page.querySelector("[data-sample]").hidden = false;
    bars.replaceChildren();
    for (const [n, v, c] of [["Knows the floor", ea, C.a], ["Thinks it is dry", eb, C.b]]) {  // the exact chances, as in the catch
      const fill = H("i");
      fill.style.width = `${v}%`; // CSSOM, allowed by the page's policy
      fill.style.background = c;
      bars.append(H("span", {}, n), H("span", { class: "bar", role: "img", "aria-label": `${v} in 100` }, fill), H("b", {}, String(v)));
    }
    bars.hidden = slip === 0;
  }
  const setSlip = choice($("[data-slips]"), (v) => { slip = +v; busy++; go.disabled = false; reset(); hundred(); });
  go.addEventListener("click", () => both());
  $("[data-many]").addEventListener("click", () => hundred());
  tries((v) => { slip = +v; setSlip(v); reset(); hundred(); });
  guess(async () => {  // 2 in 10 slips: one pair walks, then 100 pairs; the exact chances decide
    slip = 0.2;
    setSlip("0.2");
    await both();
    hundred(4242, true);
    const { w, amber } = get(slip), eb = Math.round(100 * pitChance(w, blue));
    $("[data-say]").hidden = true;  // the catch says the two chances; the line returns with the next setting
    return { right: core.nearest(nums(), eb), values: { amber: Math.round(100 * pitChance(w, amber)), blue: eb } };
  });
}

// 4- When mistakes spread (errorflow.js: newGrid, step, share)
function spread() {
  const ef = window.errorflowCore;
  const N = 100, STEPS = 20, SEED = 5;
  const COLORS = ["#E0705A", "#EBAE68", "#E8CF6E", "#B58FD9", "#8EB9E6", "#1F1C3D"];
  const rgb = COLORS.map((c) => [1, 3, 5].map((o) => parseInt(c.slice(o, o + 2), 16)));
  const canvas = $("[data-grid]"), ctx = canvas.getContext("2d"), image = ctx.createImageData(N, N);
  const slider = $("[data-start]"), label = $("[data-start-label]"), go = $("[data-go]"), box = $("[data-line]");
  let busy = 0, turn = false;
  const startShare = () => +slider.value / 100;
  const paint = (g) => {
    for (let k = 0; k < g.length; k++) { const [r, gg, b] = rgb[g[k]]; image.data.set([r, gg, b, 255], 4 * k); }
    ctx.putImageData(image, 0, 0);
  };
  function line(hist) {
    const W = width(box), wide = W >= 480, Ht = wide ? 260 : 200, L = 44, R = wide ? 120 : 16, T = 34, B = 46;
    const x = (i) => L + (i / STEPS) * (W - L - R), y = (v) => T + (1 - v) * (Ht - T - B);
    const svgEl = S("svg", { viewBox: `0 0 ${W} ${Ht}`, role: "img", "aria-label": `Share of agents that have failed, by step. Start ${slider.value}%${hist.length > 1 ? `, after ${hist.length - 1} steps ${core.pctEnd(hist.at(-1))}%` : ""}.` });
    axes(svgEl, { W, Ht, L, R, T, B, ytitle: "Share of agents that have failed", xtitle: "Step", y,
      yticks: [[0, "0%"], [0.25, "25%"], [0.5, "50%"], [0.75, "75%"], [1, "100%"]], xticks: [0, 5, 10, 15, 20].map((i) => [x(i), String(i)]) });
    if (turn) {
      svgEl.append(S("path", { d: `M${L} ${y(5 / 6)}H${W - R}`, stroke: C.m, "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
      svgEl.append(S("text", { x: L + 6, y: y(5 / 6) - 8, fill: C.w }, "Turning point: 83%"));
    }
    svgEl.append(S("polyline", { fill: "none", stroke: C.a, "stroke-width": 2.6, "stroke-linejoin": "round", points: hist.map((v, i) => `${x(i)},${y(v)}`).join(" ") }));
    const e = hist.at(-1);
    svgEl.append(S("circle", { cx: x(hist.length - 1), cy: y(e), r: 4.5, fill: C.a }));
    const end = wide ? { x: x(hist.length - 1) + 8, a: "start" } : { x: x(hist.length - 1) - 8, a: "end" }; // phones: inside the plot
    svgEl.append(S("text", { x: end.x, y: y(e) + (e > 0.9 ? 18 : -9), "text-anchor": end.a, fill: C.w, "font-weight": 600 }, `${wide ? "Failed agents " : ""}${core.pctEnd(e)}%`));
    box.replaceChildren(svgEl);
  }
  function setStart() {
    busy++;
    label.textContent = `Failed at the start: ${slider.value}%`;
    const g = ef.newGrid(N, startShare(), ef.rng32(SEED));
    paint(g);
    line([ef.share(g)]);
    go.disabled = false;
  }
  async function run() {
    const id = ++busy;
    go.disabled = true;
    const rnd = ef.rng32(SEED);
    let g = ef.newGrid(N, startShare(), rnd);
    const hist = [ef.share(g)];
    paint(g);
    line(hist);
    say("Copying…");
    for (let t = 0; t < STEPS; t++) {
      g = ef.step(g, N, 0, false, rnd);
      hist.push(ef.share(g));
      if (!calm) { paint(g); line(hist); await wait(150); if (id !== busy) return null; }  // 20 steps in 3 s
    }
    paint(g);
    line(hist);
    const a = +slider.value, b = core.pctEnd(hist.at(-1));  // the share the reader chose; the end never rounds to 0 or 100 unless it is
    const first = b < a - 2 ? `From ${a}% down to ${b}%. The healthy agents were still the largest single group, so copying helped them.`
      : b > a + 2 ? `From ${a}% up to ${b}%. Too few healthy agents were left to be copied, so the mistakes spread.`
        : `From ${a}% to ${b}%. This is close to the turning point: copying neither heals nor spreads.`;
    say(first, turn ? "It sits at five sixths, about 83%. There, each of the five mistakes is as common as health." : "");
    go.disabled = false;
    return hist;
  }
  slider.addEventListener("input", () => { turn = false; setStart(); });
  slider.addEventListener("change", () => run());
  go.addEventListener("click", run);
  tries((v) => { turn = v === "0.83"; slider.value = String(Math.round(100 * +v)); label.textContent = `Failed at the start: ${slider.value}%`; run(); });
  slider.value = "60";  // the guess starts at six in ten
  setStart();
  more(ef, paintTo, startShare);
  guess(async () => {
    const hist = await run();
    return { right: core.trend(+slider.value, core.pctEnd(hist.at(-1))) };
  });
}
function paintTo(canvas) {
  const COLORS = ["#E0705A", "#EBAE68", "#E8CF6E", "#B58FD9", "#8EB9E6", "#1F1C3D"];
  const rgb = COLORS.map((c) => [1, 3, 5].map((o) => parseInt(c.slice(o, o + 2), 16)));
  const ctx = canvas.getContext("2d"), image = ctx.createImageData(canvas.width, canvas.height);
  return (g) => { for (let k = 0; k < g.length; k++) { const [r, gg, b] = rgb[g[k]]; image.data.set([r, gg, b, 255], 4 * k); } ctx.putImageData(image, 0, 0); };
}

// 4b- The closed part: new failures and repair probes from step 20, 400 steps, the controller of the article
function more(ef, paintTo, startShare) {
  const N = 100, END = 400, CAP = 0.6;
  const box = $("[data-more]").closest("details"), err = $("[data-err]"), fix = $("[data-fix]"), ctl = $("[data-ctl]"), target = $("[data-target]");
  const run = $("[data-run]"), one = $("[data-one]"), restart = $("[data-restart]"), line = $("[data-line2]"), out = $("[data-say2]");
  const paint = paintTo($("[data-grid2]"));
  let rnd, g, t, hist, pFix, running = false, seed = 1;
  const show = () => {
    $("[data-err-label]").textContent = `New failures in each step (p_error): ${err.value}%`;
    $("[data-fix-label]").textContent = `Repair probes in each step (p_fix): ${ef.probes(pFix, N)}`;
    $("[data-target-label]").textContent = `Target: ${target.value}% failed`;
    $("[data-target-row]").hidden = !ctl.checked;
  };
  function reset() {
    rnd = ef.rng32(seed++);
    g = ef.newGrid(N, startShare(), rnd);
    t = 0;
    hist = [ef.share(g)];
    pFix = +fix.value / 1000;
    show();
    draw();
    run.disabled = one.disabled = false;
    out.textContent = "Press Run to simulate 400 steps.";
  }
  function advance() {
    g = ef.step(g, N, +err.value / 100, t >= ef.ORGANIZE, rnd);
    t++;
    const now = ef.share(g);
    hist.push(now);
    if (t >= ef.ORGANIZE) {
      if (ctl.checked) { pFix = ef.adjust(pFix, now, +target.value / 100, CAP); fix.value = String(Math.min(300, Math.round(1000 * pFix))); }
      ef.watchdog(g, N, pFix, rnd);
    }
  }
  function draw() {
    paint(g);
    const W = width(line), wide = W >= 480, Ht = 250, L = 44, R = wide ? 130 : 16, T = 34, B = 46;
    const x = (i) => L + (i / END) * (W - L - R), y = (v) => T + (1 - v) * (Ht - T - B);
    const e = hist.at(-1);
    const svgEl = S("svg", { viewBox: `0 0 ${W} ${Ht}`, role: "img", "aria-label": `Share of agents that have failed, by step, over ${t} of ${END} steps. Now ${core.pctEnd(e)}%.` });
    axes(svgEl, { W, Ht, L, R, T, B, ytitle: "Share of agents that have failed", xtitle: "Step", y,
      yticks: [[0, "0%"], [0.5, "50%"], [1, "100%"]], xticks: [0, 100, 200, 300, 400].map((i) => [x(i), String(i)]) });
    svgEl.append(S("path", { d: `M${x(ef.ORGANIZE)} ${T}V${Ht - B}`, stroke: C.m, "stroke-width": 1 }), S("text", { x: x(ef.ORGANIZE) + 5, y: T + 10, fill: C.m }, "Repairs start"));
    if (ctl.checked) {
      const ty = y(+target.value / 100);
      svgEl.append(S("path", { d: `M${L} ${ty}H${W - R}`, stroke: C.w, "stroke-width": 1.4, "stroke-dasharray": "6 4" }), S("text", { x: W - R - 4, y: ty - 6, "text-anchor": "end", fill: C.w }, `Target ${target.value}%`));
    }
    if (hist.length > 1) svgEl.append(S("polyline", { fill: "none", stroke: C.a, "stroke-width": 2.2, "stroke-linejoin": "round", points: hist.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ") }));
    svgEl.append(S("circle", { cx: x(t), cy: y(e), r: 4, fill: C.a }));
    svgEl.append(S("text", wide ? { x: x(t) + 8, y: y(e) + 4, fill: C.w, "font-weight": 600 } : { x: x(t) - 6, y: y(e) - 9, "text-anchor": "end", fill: C.w, "font-weight": 600 },
      `${wide ? "Failed agents " : ""}${core.pctEnd(e)}%`));
    line.replaceChildren(svgEl);
  }
  function finish() {
    running = false;
    run.textContent = "Run";
    run.disabled = one.disabled = true;
    draw();
    out.textContent = `After 400 steps, ${core.pctEnd(hist.at(-1))}% have failed.`;
  }
  function loop() {
    if (!running) return;
    for (let k = 0; k < 2 && t < END; k++) advance();
    show();
    draw();
    if (t >= END) finish(); else requestAnimationFrame(loop);
  }
  run.addEventListener("click", () => {
    if (running) { running = false; run.textContent = "Run"; out.textContent = `Paused at step ${t}: ${core.pctEnd(hist.at(-1))}% have failed.`; return; }
    if (calm) { while (t < END) advance(); show(); finish(); return; }
    running = true;
    run.textContent = "Pause";
    out.textContent = "Running…";
    loop();
  });
  one.addEventListener("click", () => {
    running = false;
    run.textContent = "Run";
    advance();
    show();
    if (t >= END) { finish(); return; }
    draw();
    out.textContent = `Step ${t}: ${core.pctEnd(hist.at(-1))}% have failed.`;
  });
  restart.addEventListener("click", () => { running = false; run.textContent = "Run"; reset(); });
  for (const input of [err, fix, target, ctl]) input.addEventListener("input", () => { if (input === fix) pFix = +fix.value / 1000; show(); draw(); });
  $("[data-start]").addEventListener("change", () => { if (!running) reset(); });
  box.addEventListener("toggle", () => { if (box.open && (!g || (t === 0 && !running))) reset(); });
  if (box.open) reset();
}

// 5- What the model never saw
async function unseen() {
  const d = await data();
  if (!d) return;
  const sel = $("[data-query]"), box = $("[data-tickets]"), wrote = $("[data-wrote]");
  let q = d.queries.findIndex((x) => x.label === "My order is late"), n = 5;
  sel.replaceChildren(...d.queries.map((x, i) => H("option", { value: String(i) }, x.label)));
  sel.value = String(q);
  function draw() {
    const qq = d.queries[q], c = core.tickets(qq, n), five = qq.rerank[String(n)];
    const item = (id, extra = {}) => H("li", { class: `${qq.relevant.includes(id) ? "rel" : ""} ${extra.cls || ""}`.trim() },
      H("span", {}, d.tickets[id]), qq.relevant.includes(id) ? H("span", { class: "sr" }, " (a right ticket)") : null, extra.tail || null);
    const keyword = [], rest = qq.bm25.slice(n, 15).filter((id) => !qq.relevant.includes(id)).length;  // below the line: only the right ones
    qq.bm25.slice(0, 15).forEach((id, i) => {
      if (i < n) keyword.push(item(id));
      else if (qq.relevant.includes(id)) keyword.push(item(id, { cls: "unread", tail: H("em", {}, `place ${i + 1}, not read`) }));
      if (i === n - 1) keyword.push(H("li", { class: "x-cut", "aria-hidden": "true" }, H("span", {}, `The model reads ${n}`)));
    });
    if (rest) keyword.push(H("li", { class: "x-rest" }, `${rest} more, not read`));
    box.replaceChildren(
      H("div", {}, H("h2", {}, "The model's five"), H("ol", { class: "x-list" }, ...five.map((id) => item(id)))),
      H("div", {}, H("h2", {}, "Keyword search"), H("ol", { class: "x-list" }, ...keyword)));
    const below = c.missing === 0 ? "Every right ticket was above the line. The model only had to sort."
      : c.missing === 1 ? "1 right ticket is below the line, so the model never saw it. Let it read more."
        : `${c.missing} right tickets are below the line, so the model never saw them. Let it read more.`;
    wrote.textContent = `The customer wrote: “${qq.label}”.`;
    say(`${c.b} of ${c.r} right tickets made it. Keyword search alone: ${c.a} of ${c.r}.`, below);
    page.querySelector("[data-rr-before]").textContent = c.before.toFixed(2);
    page.querySelector("[data-rr-after]").textContent = c.after.toFixed(2);
  }
  sel.addEventListener("change", () => { q = +sel.value; draw(); });
  const setN = choice($("[data-read]"), (v) => { n = +v; draw(); });
  tries((v) => { const [label, k] = v.split("|"); q = d.queries.findIndex((x) => x.label === label); sel.value = String(q); n = +k; setN(k); draw(); });
  draw();
  guess(async () => {  // the model reads 5, then more, until every right ticket is in its five
    const ns = nums(), right = core.firstFull(d.queries[q], ns);
    for (let k = 0; k <= right; k++) { n = ns[k]; setN(String(n)); draw(); if (k < right) await wait(1300); }
    return { right, values: { all: core.allFull(d.queries, ns) } };
  });
}

// 6- Check the source
async function source() {
  const d = await data();
  if (!d) return;
  const sel = $("[data-question]"), box = $("[data-answer]");
  let q = d.questions.findIndex((x) => x.q === "Who speaks German?"), mode = "mmr";
  sel.replaceChildren(...d.questions.map((x, i) => H("option", { value: String(i) }, x.q)));
  sel.value = String(q);
  const flat = (i) => d.chunks[i].text.replace(/\s+/g, " ");
  function proofPassage(s) {
    const c = d.chunks[s.chunk], text = flat(s.chunk), at = text.indexOf(s.proof);
    const from = Math.max(0, at - 90), to = Math.min(text.length, at + s.proof.length + 70);
    return H("div", { class: "x-proof" }, H("p", { class: "x-who" }, c.candidate),
      H("p", {}, from ? "… " : "", text.slice(from, at), H("mark", {}, s.proof), text.slice(at + s.proof.length, to), to < text.length ? " …" : ""));
  }
  function draw() {
    const qq = d.questions[q], r = qq.modes[mode];
    const proofs = r.sources.filter((s) => s.proof && flat(s.chunk).includes(s.proof));
    const others = new Map();
    for (const s of r.sources) if (!proofs.includes(s)) others.set(d.chunks[s.chunk].candidate, (others.get(d.chunks[s.chunk].candidate) || 0) + 1);
    const also = [...others].map(([name, k]) => (k > 1 ? `${name} (${k})` : name)).join(", ");
    box.replaceChildren(...[
      H("p", { class: "x-big" }, r.answer),
      proofs.length ? H("div", {}, H("h2", {}, proofs.length === 1 ? "The passage that proves it" : "The passages that prove it"), ...proofs.map(proofPassage)) : null,
      also ? H("p", { class: "x-also" }, `Also picked: ${also}.`) : null,
      H("details", {}, H("summary", {}, "The six passages, as the search picked them"),
        H("div", {}, ...r.sources.map((s, i) => H("p", {}, H("b", {}, `${i + 1}. ${d.chunks[s.chunk].candidate}: `), flat(s.chunk)))))].filter(Boolean));
    say(core.verdict(qq, r, mode));
  }
  sel.addEventListener("change", () => { q = +sel.value; draw(); });
  const setMode = choice($("[data-mode]"), (v) => { mode = v; draw(); });
  tries((v) => { q = d.questions.findIndex((x) => x.q === v); sel.value = String(q); mode = "mmr"; setMode("mmr"); draw(); });
  draw();
  guess(async () => {  // the stored counts of the whole run: every question that has an answer, for both ways of picking
    const n = d.numbers, tally = H("div", { class: "x-tally" });
    box.before(tally);
    for (const [name, k] of [["Mix for variety", n.mmr_right], ["Closest match", n.sim_right]]) {
      const marks = H("span", { class: "marks", "aria-hidden": "true" }), count = H("span", {});
      tally.append(H("p", {}, H("b", {}, name), marks, count));
      for (let i = 0; i < n.yes; i++) { marks.append(H("i", { class: i < k ? "ok" : "no" }, i < k ? "✓" : "✕")); await wait(75); }
      count.textContent = `${k} of ${n.yes} right`;
    }
    draw();
    return { right: core.nearest(nums(), n.mmr_right), values: { sim: n.sim_right } };
  });
}

// 7- One more round, or call a person?
function rounds() {
  const box = $("[data-rounds]"), go = $("[data-go]"), again = $("[data-again]"), person = $("[data-person]");
  let h = 4, p = 0, marks = [], done = true, r = core.rng(Date.now() % 1e9);
  const plan = () => `With a person at ${h} coins, the best plan is to stop after ${core.plural(core.limit(h), "rejection", "rejections")}. It costs ${core.planCost(h).toFixed(1)} coins on average.`;
  function draw(extra) {
    const coins = marks.filter((m) => m !== "person").length + (marks.at(-1) === "person" ? h : 0);
    box.replaceChildren(
      H("ol", { class: "x-circles", "aria-label": "Rounds" }, ...marks.map((m, i) => H("li", { class: m },
        H("span", { "aria-hidden": "true" }, m === "yes" ? "✓" : m === "no" ? "✕" : "P"), H("span", { class: "sr" }, m === "person" ? "a person" : `round ${i + 1}: ${m}`))),
        !marks.length || !done ? H("li", { class: "next" }, H("span", { "aria-hidden": "true" }, "?"), H("span", { class: "sr" }, "the next round")) : null),
      H("p", { class: "x-coins" }, "Coins paid: ", H("b", {}, String(coins))), ...(extra ? [extra] : []));
  }
  function reset() { marks = []; done = true; again.disabled = person.disabled = true; go.disabled = false; go.textContent = "Send the draft"; draw(); }
  function round() {
    if (done) { marks = []; p = r(); done = false; }
    const yes = r() < p;
    marks.push(yes ? "yes" : "no");
    const n = marks.length;
    if (yes) {
      done = true;
      say(`The editor said yes in round ${n}. You paid ${core.plural(n, "coin", "coins")}.`, plan());
      again.disabled = person.disabled = true;
      go.disabled = false;
      go.textContent = "Send a new draft";
    } else {
      say(`The editor said no. ${core.plural(n, "rejection", "rejections")} so far, ${core.plural(n, "coin", "coins")} paid. The next round passes with a chance of 1 in ${n + 2}.`);
      again.disabled = person.disabled = false;
      go.disabled = true;
    }
    draw();
  }
  function callPerson() {
    const n = marks.length;
    marks.push("person");
    done = true;
    say(`A person finished it. You paid ${n} + ${h} = ${n + h} coins.`, plan());
    again.disabled = person.disabled = true;
    go.disabled = false;
    go.textContent = "Send a new draft";
    draw();
  }
  function hundred() {
    let sum = 0;
    const rr = core.rng(4242 + h);
    for (let i = 0; i < 100; i++) sum += core.draft(h, rr);
    reset();
    say(`100 drafts with the best plan: ${(sum / 100).toFixed(1)} coins each on average. Calling a person at once: ${h}.`, plan());
  }
  const setH = choice($("[data-cost]"), (v) => { h = +v; $("[data-h]").textContent = v; hundred(); });
  go.addEventListener("click", round);
  again.addEventListener("click", round);
  person.addEventListener("click", callPerson);
  tries((v) => { if (v === "play") hundred(); else { h = +v; setH(v); $("[data-h]").textContent = v; reset(); hundred(); } });
  reset();
  guess(async () => {  // two rejections in a row; what they say about the draft's hidden chance
    reset();
    p = 1 - Math.pow(r(), 1 / 3);  // a pass chance that fits two rejections: Beta(1, 3), mean 1 in 4
    done = false;
    for (const k of [1, 2]) {
      marks.push("no");
      draw();
      say(`The editor said no. ${core.plural(k, "rejection", "rejections")} so far, ${core.plural(k, "coin", "coins")} paid. The next round passes with a chance of 1 in ${k + 2}.`);
      await wait(900);
    }
    say("The editor said no. 2 rejections so far, 2 coins paid. The next round passes with a chance of 1 in 4.", "The first round passed with a chance of 1 in 2.");
    again.disabled = person.disabled = false;
    go.disabled = true;
    return { right: core.compare(core.nextPass(2), core.nextPass(0)) };
  });
}

// 8- Too late to trade
const TIMES = { close_to_close: "At the close that day", overnight: "Only overnight", next_day_open: "At the next open", lag_one_day: "A day later" };
async function late() {
  const d = await data();
  if (!d) return;
  const keys = Object.keys(TIMES), days = d.dates.length, chart = $("[data-chart]"), slider = $("[data-cost]"), label = $("[data-cost-label]");
  let key = "close_to_close", cost = 0;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function draw(drawing = false) {
    const W = width(chart), wide = W >= 560, Ht = 320, L = 50, R = wide ? 170 : 14, T = 34, B = 46;
    const lines = Object.fromEntries(keys.map((k) => [k, core.total(d.series[k], cost)]));
    const all = Object.values(lines).flat(), lo = Math.floor(Math.min(0, ...all) / 10) * 10, hi = Math.ceil(Math.max(0, ...all) / 10) * 10;
    const x = (i) => L + (i / (days - 1)) * (W - L - R), y = (v) => T + ((hi - v) / (hi - lo)) * (Ht - T - B);
    const s = core.signed(lines[key].at(-1));
    const svgEl = S("svg", { viewBox: `0 0 ${W} ${Ht}`, role: "img", "aria-label": `Total result since January 2026, in percent, over ${days} trading days. ${TIMES[key]}: ${s}%. ${keys.filter((k) => k !== key).map((k) => `${TIMES[k]}: ${core.signed(lines[k].at(-1))}%`).join(". ")}.` });
    const step = hi - lo > 80 ? 20 : 10, yt = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) yt.push([v, `${core.signed(v, 0)}%`]);
    const xt = [], firsts = [];
    d.dates.forEach((day, i) => { if (!i || day.slice(0, 7) !== d.dates[i - 1].slice(0, 7)) firsts.push(i); });
    firsts.forEach((i, k) => {  // month names only: the axis title names the year
      const m = +d.dates[i].slice(5, 7);
      if (!wide && m % 2 === 0) return;
      xt.push([x(i), MONTHS[m - 1], k === 0 ? "start" : "middle"]);
    });
    axes(svgEl, { W, Ht, L, R, T, B, ytitle: "Total result since January 2026 (%)", xtitle: "Trading days, January to August 2026", y, yticks: yt, xticks: xt });
    const ends = keys.map((k) => ({ k, y: y(lines[k].at(-1)) })).sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => { if (i && e.y - ends[i - 1].y < 16) e.y = ends[i - 1].y + 16; });
    for (const k of [...keys.filter((q) => q !== key), key]) {
      const on = k === key;
      svgEl.append(S("polyline", { fill: "none", stroke: on ? C.a : C.g, "stroke-width": on ? 2.8 : 1.4, opacity: on ? 1 : 0.7,
        ...(on && drawing ? { class: "draw", pathLength: 1 } : {}), points: lines[k].map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ") }));
      if (wide) svgEl.append(S("text", { x: W - R + 8, y: ends.find((e) => e.k === k).y + 4, fill: on ? C.w : C.m, "font-weight": on ? 600 : 400 }, `${TIMES[k]} ${core.signed(lines[k].at(-1))}%`));
    }
    chart.replaceChildren(svgEl);
    $("[data-chart-key]").replaceChildren(H("span", {}, H("b", { class: "a" }, "━"), ` ${TIMES[key]}`), H("span", {}, H("b", {}, "━"), " the other three times"));
    const tail = cost ? `At ${cost.toFixed(2)}% a trade and four trades a day, costs take ${(4 * cost * days).toFixed(1)} points.` : "";
    say({ close_to_close: `${s}% after ${days} days. It looks like a signal. But part of that day's news may have come out after the close.`,
      overnight: `${s}%. The whole gain is made at night. News from after the close may be part of it.`,
      next_day_open: `${s}%. The next open is the first moment surely after the news. The gain is gone.`,
      lag_one_day: `${s}%. One day later the same trades lose.` }[key], tail);
    const rows = keys.map((k) => { const v = core.tstat(d.series[k].map((b) => b - 400 * cost)); return [TIMES[k], `${core.signed(v.mean)} bp`, core.signed(v.t, 2), `${core.signed(lines[k].at(-1))}%`]; });
    const head = ["When you trade", "Mean per day", "t-statistic", `Sum of ${days} days`];
    $("[data-table]").replaceChildren(H("div", { class: "scroll results-table", tabindex: "0", role: "region", "aria-label": "The four times as a table" },
      H("table", { class: "stack" }, H("thead", {}, H("tr", {}, ...head.map((t) => H("th", { scope: "col" }, t)))),
        H("tbody", {}, ...rows.map((r) => H("tr", r[0] === TIMES[key] ? { class: "hot" } : {}, H("th", { scope: "row", "data-label": head[0] }, r[0]),
          ...r.slice(1).map((c, i) => H("td", { "data-label": head[i + 1] }, c))))))),
      H("p", { class: "table-note" }, cost ? `After ${cost.toFixed(2)}% a trade, four trades a day.` : "Before costs."));
  }
  const setKey = choice($("[data-timing]"), (v) => { key = v; draw(); });
  const setCost = (c) => { cost = c; slider.value = String(Math.round(100 * c)); label.textContent = `Cost of one trade: ${c.toFixed(2)}%`; };
  slider.addEventListener("input", () => { setCost(+slider.value / 100); draw(); });
  tries((v) => { const [k, c] = v.split("|"); key = k; setKey(k); setCost(+c); draw(); });
  draw();
  guess(async () => {  // the line draws at the close that day, then at the next open, the first moment surely after the news
    setCost(0);
    for (const k of ["close_to_close", "next_day_open"]) { key = k; setKey(k); draw(true); await wait(1600); }
    const end = (k) => core.total(d.series[k], 0).at(-1);
    return { right: core.kept(end("close_to_close"), end("next_day_open")) };
  });
  let w = chart.clientWidth;
  new ResizeObserver(() => { if (Math.abs(chart.clientWidth - w) > 8) { w = chart.clientWidth; draw(); } }).observe(chart);
}

// 9- Skip the small talk (demos.js: cut)
async function talk() {
  const d = await data();
  if (!d) return;
  const box = $("[data-strip]"), slider = $("[data-line]"), label = $("[data-line-label]");
  const real = d.y.filter((v) => v === 0).length, small = d.y.length - real;
  const r = core.rng(17), jitter = d.y.map(() => r());
  let thr = 0.1, flatter = false;
  function draw() {
    const W = width(box), Ht = 300, L = 14, R = 14, T = 34, B = 46, bandH = 78;
    const x = (v) => L + v * (W - L - R);
    const band = (y) => (y === 0 ? T + 22 : T + 22 + bandH + 32);
    const svgEl = S("svg", { viewBox: `0 0 ${W} ${Ht}`, role: "img", "aria-label": `Each of ${d.y.length} sentences as a dot, placed by its score. The line is at ${thr.toFixed(2)}.` });
    for (const [y, name] of [[0, `Real sentences (${real})`], [1, `Small talk (${small})`]]) {
      svgEl.append(S("text", { x: L, y: band(y) - 8, fill: C.w, "font-weight": 600 }, name));
      svgEl.append(S("rect", { x: L, y: band(y), width: W - L - R, height: bandH, rx: 6, fill: "rgb(255 255 255 / .03)" }));
    }
    const lost = [], dots = [];
    d.p.forEach((p, i) => {
      const cxv = x(p), cyv = band(d.y[i]) + 6 + jitter[i] * (bandH - 12);
      if (d.y[i] === 0 && p >= thr) lost.push([cxv, cyv]);
      else dots.push(S("circle", { cx: cxv.toFixed(1), cy: cyv.toFixed(1), r: 2.8, fill: d.y[i] ? C.a : C.t, opacity: 0.9 }));
    });
    svgEl.append(...dots);
    for (const [a, b] of lost) svgEl.append(S("path", { d: `M${a - 4} ${b - 4}l8 8m0 -8l-8 8`, stroke: C.p, "stroke-width": 2.2 }));
    svgEl.append(S("path", { d: `M${x(thr)} ${T - 12}V${Ht - B + 4}`, stroke: C.w, "stroke-width": 2 }));  // its name above the band names
    svgEl.append(S("text", { x: x(thr) + (thr > 0.8 ? -6 : 6), y: 16, "text-anchor": thr > 0.8 ? "end" : "start", fill: C.w, "font-weight": 600 }, `Line ${thr.toFixed(2)}`));
    for (const v of [0, 0.25, 0.5, 0.75, 1]) svgEl.append(S("text", { x: x(v), y: Ht - B + 20, "text-anchor": v === 0 ? "start" : v === 1 ? "end" : "middle" }, v.toFixed(2)));
    svgEl.append(S("text", { x: W / 2, y: Ht - 6, "text-anchor": "middle", class: "xtitle" }, W < 520 ? "Score: how sure the filter is it is small talk" : "Score: how sure the filter is that a sentence is small talk"));
    box.replaceChildren(svgEl);
    const c = cut(d.y, d.p, thr), share = (100 * c.fp) / real;
    say(`You skip ${c.tp} of ${small} small-talk sentences and lose ${c.fp} of ${real} real ones (${share.toFixed(1)}%).`,
      (c.fp <= 0.04 * real ? "That is within the limit." : "Too strict: more than 4 in 100 real sentences are gone.")
      + (flatter ? " The article uses 0.51, chosen on other sentences. Choosing it here, on the test itself, would flatter the filter." : ""));
  }
  const set = (v) => { thr = Math.round(100 * v) / 100; slider.value = String(Math.round(100 * v)); label.textContent = `Line at ${thr.toFixed(2)}`; };
  slider.addEventListener("input", () => { flatter = false; set(+slider.value / 100); draw(); });
  tries((v) => { flatter = v === "0.23"; set(+v); draw(); });
  draw();
  guess(async () => {  // the line slides to the setting that skips the most small talk and keeps 99 of 100 real sentences
    const best = core.bestLine(d.y, d.p, 0.99), from = thr, SHARES = [1 / 5, 1 / 2, 4 / 5];  // A fifth, Half, Four fifths
    for (let k = 1; k <= 16 && !calm; k++) { set(from + ((best.thr - from) * k) / 16); draw(); await wait(130); }
    set(best.thr);
    draw();
    return { right: core.nearest(SHARES, best.tp / small) };
  });
  let w = box.clientWidth;
  new ResizeObserver(() => { if (Math.abs(box.clientWidth - w) > 8) { w = box.clientWidth; draw(); } }).observe(box);
}

// 10- The market on one map: the map is drawn on the server; here a sector is chosen and a dot is read
async function map() {
  const d = await data();
  if (!d) return;
  const sel = $("[data-sector]"), fig = $("[data-stockmap]"), picked = $("[data-picked]"), first = page.dataset.first;
  const show = (...names) => { for (const g of fig.querySelectorAll("g[data-s]")) g.classList.toggle("dim", names.length > 0 && !names.includes(g.dataset.s)); };
  const line = (name) => { const s = d.sectors[name]; return `${name}: ${s.n} companies, ${core.side(s.x)}. The middle one stands at ${Math.round(s.y)} of 100 in its yearly range.`; };
  sel.addEventListener("change", () => {
    if (!sel.value) { show(); say(first); return; }
    show(sel.value);
    say(line(sel.value));
  });
  guess(async () => {  // the two sectors at the ends of the axis light up in turn, then together
    const e = core.ends(d.sectors);
    for (const name of [e.left, e.right]) { show(name); say(line(name)); await wait(1300); }
    show(e.left, e.right);
    say(line(e.left), line(e.right));
    return { right: e.gather ? 0 : 1 };
  });
  fig.addEventListener("click", (e) => {
    const dot = e.target.closest("circle[data-tip]");
    if (!dot) return;
    const [ticker, name, , place] = dot.dataset.tip.split(" · ");
    const sector = dot.closest("g[data-s]").dataset.s;
    picked.hidden = false;
    picked.textContent = `${name} (${ticker}), ${sector}: ${place} in its yearly range.`;
  });
}

// 11- Start the page's experiment
({ "slippery-floor": floor, "spreading-mistakes": spread, "unseen-tickets": unseen, "check-the-source": source, "one-more-round": rounds,
  "too-late-to-trade": late, "small-talk": talk, "market-map": map })[page.dataset.x]();
})();
