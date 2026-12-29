// ErrorFlow-Grid in the browser: the same rules as errorflow/model.py (random ties, borders ignored)
(() => {  // own scope: the Lab page loads other demo scripts
"use strict";

// 1- Random numbers: mulberry32, so a test can replay a run exactly
function rng32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HEALTHY = 5;
const ORGANIZE = 20;

// 2- Grid: each agent fails with probability initial, with one of five error types
function newGrid(n, initial, rnd) {
  const g = new Int8Array(n * n);
  for (let k = 0; k < g.length; k++) {
    const t = Math.floor(rnd() * 5);
    g[k] = rnd() > initial ? HEALTHY : t;
  }
  return g;
}

// 3- One synchronous step: copy the plurality of self and four neighbours; healthy agents relapse with p_error
function step(g, n, pError, relapse, rnd) {
  const out = new Int8Array(g.length);
  const counts = new Int8Array(6);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const k = i * n + j;
      counts.fill(0);
      counts[g[k]]++;
      if (i > 0) counts[g[k - n]]++;
      if (i < n - 1) counts[g[k + n]]++;
      if (j > 0) counts[g[k - 1]]++;
      if (j < n - 1) counts[g[k + 1]]++;
      let top = 0, ties = 0, pick = 0;
      for (let s = 0; s < 6; s++) {
        if (counts[s] > top) { top = counts[s]; ties = 1; pick = s; }
        else if (counts[s] === top && top > 0) { ties++; if (rnd() * ties < 1) pick = s; }  // uniform among ties
      }
      out[k] = pick;
      if (relapse && g[k] === HEALTHY && rnd() < pError) out[k] = Math.floor(rnd() * 5);
    }
  }
  return out;
}

// 4- Watchdogs: p_fix sets the number of probes; a probe on a failing agent resets its whole 4-connected cluster
const probes = (pFix, n) => Math.max(1, Math.floor(pFix * n * 10 + 1e-9));

function repair(g, n, k, rnd) {
  const type = g[k];
  const stack = [k];
  const cluster = [];
  g[k] = -1;
  while (stack.length) {
    const x = stack.pop();
    cluster.push(x);
    const i = (x / n) | 0, j = x % n;
    for (const y of [i > 0 ? x - n : -1, i < n - 1 ? x + n : -1, j > 0 ? x - 1 : -1, j < n - 1 ? x + 1 : -1]) {
      if (y >= 0 && g[y] === type) { g[y] = -1; stack.push(y); }
    }
  }
  for (const x of cluster) g[x] = Math.floor(rnd() * 6);
  return cluster.length;
}

function watchdog(g, n, pFix, rnd) {
  let fixed = 0;
  for (let p = probes(pFix, n); p > 0; p--) {
    const k = Math.floor(rnd() * n) * n + Math.floor(rnd() * n);
    if (g[k] !== HEALTHY) fixed += repair(g, n, k, rnd);
  }
  return fixed;
}

function share(g) {
  let bad = 0;
  for (let k = 0; k < g.length; k++) bad += g[k] !== HEALTHY;
  return bad / g.length;
}

// 5- The controller of the notebook: +0.001 while above target, x0.99 while at or below, within [1e-5, cap]
function adjust(pFix, current, target, cap) {
  return current > target ? Math.min(cap, pFix + 0.001) : Math.max(1e-5, pFix * 0.99);
}

function organize(n, initial, steps, seed) {
  const rnd = rng32(seed);
  let g = newGrid(n, initial, rnd);
  for (let t = 0; t < steps; t++) g = step(g, n, 0, false, rnd);
  return share(g);
}

const core = { rng32, newGrid, step, probes, repair, watchdog, share, adjust, organize, HEALTHY, ORGANIZE };
if (typeof module !== "undefined") module.exports = core;
else window.errorflowCore = core; // /lab/spreading-mistakes

// 6- The page
if (typeof document !== "undefined") {
  const box = document.querySelector('[data-demo="errorflow"]');
  if (box && "IntersectionObserver" in window) {
    const near = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { near.disconnect(); mount(box); } }, { rootMargin: "600px 0px" });
    near.observe(box);
  } else if (box) mount(box);
}

function el(tag, attrs = {}, text = "") {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

function slider(id, label, min, max, stepSize, value, format) {
  const field = el("div", { class: "field" });
  const lab = el("label", { class: "label", for: id });
  const input = el("input", { type: "range", id, min: String(min), max: String(max), step: String(stepSize), value: String(value) });
  const show = () => { lab.textContent = `${label}: ${format(+input.value)}`; };
  input.addEventListener("input", show);
  show();
  field.append(lab, input);
  return { field, input, show };
}

function mount(box) {
  const N = 100, CAP = 0.6, KEEP = 400;
  const COLORS = ["#E0705A", "#EBAE68", "#E8CF6E", "#B58FD9", "#8EB9E6", "#1F1C3D"];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = box.querySelector(".stage");
  stage.textContent = "";
  const pct = (x) => `${(x * 100).toFixed(0)}%`;
  const err = slider("ef-error", "Relapse, p_error", 0, 0.6, 0.005, 0.05, (x) => x.toFixed(3));
  const fix = slider("ef-fix", "Watchdogs, p_fix", 0, 0.3, 0.001, 0.005, (x) => `${x.toFixed(3)} (${probes(x, N)} probes a step)`);
  const init = slider("ef-init", "Failing at the start", 0.5, 0.95, 0.01, 0.8, pct);
  const target = slider("ef-target", "Target error share", 0.05, 0.3, 0.01, 0.1, pct);
  const holdField = el("div", { class: "field" });
  const hold = el("input", { type: "checkbox", id: "ef-hold" });
  const holdLabel = el("label", { for: "ef-hold", class: "check" });
  holdLabel.append(hold, document.createTextNode(` Let the controller move p_fix (cap ${CAP})`));
  holdField.append(holdLabel);
  const controls = el("div", { class: "controls" });
  controls.append(err.field, fix.field, init.field, target.field, holdField);
  const actions = el("p", { class: "actions" });
  const runBtn = el("button", { type: "button", class: "btn" }, "Run");
  const stepBtn = el("button", { type: "button", class: "btn secondary" }, "One step");
  const resetBtn = el("button", { type: "button", class: "btn secondary" }, "Reset");
  actions.append(runBtn, stepBtn, resetBtn);

  const view = el("div", { class: "ef-view" });
  const canvas = el("canvas", { width: String(N), height: String(N), class: "ef-grid", role: "img", "aria-label": "The grid of 10,000 agents. Dark cells are healthy, coloured cells fail, one colour per error type." });
  const plot = el("div", { class: "ef-plot" });
  const legend = el("p", { class: "legend ef-legend" });
  ["Hallucination", "Context loss", "Format violation", "Reasoning loop", "Instruction drift", "Healthy"].forEach((name, s) => {
    const sw = el("span");
    const dot = el("i", { class: `ef-dot ef-s${s}` });
    sw.append(dot, document.createTextNode(name));
    legend.append(sw);
  });
  const readout = el("p", { class: "verdict", "aria-live": "polite" });
  view.append(canvas, plot);
  stage.append(controls, actions, view, legend, readout);

  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const rgb = COLORS.map((c) => [1, 3, 5].map((o) => parseInt(c.slice(o, o + 2), 16)));
  let rnd, g, t, history, running = false, timer = 0, seed = 1;

  function reset() {
    rnd = rng32(seed++);
    g = newGrid(N, +init.input.value, rnd);
    t = 0;
    history = [share(g)];
    draw(true);
  }

  function advance() {
    g = step(g, N, +err.input.value, t >= ORGANIZE, rnd);
    t++;
    const now = share(g);
    history.push(now);
    if (history.length > KEEP) history.shift();
    if (t >= ORGANIZE) {
      if (hold.checked) { fix.input.value = adjust(+fix.input.value, now, +target.input.value, CAP).toFixed(5); fix.show(); }
      watchdog(g, N, +fix.input.value, rnd);
    }
  }

  function draw(say) {
    for (let k = 0; k < g.length; k++) {
      const [r, gg, b] = rgb[g[k]];
      image.data[4 * k] = r; image.data[4 * k + 1] = gg; image.data[4 * k + 2] = b; image.data[4 * k + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    const W = 360, H = 200, L = 34, B = 22, T = 8, R = 8;
    const x = (i) => L + (i / (KEEP - 1)) * (W - L - R);
    const y = (v) => T + (1 - v) * (H - T - B);
    const line = history.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const ty = y(+target.input.value).toFixed(1);
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Error share over the last ${KEEP} steps, with the target as a dashed line">`
      + [0, 0.5, 1].map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join("")
      + `<line class="ef-target" x1="${L}" x2="${W - R}" y1="${ty}" y2="${ty}"/><path class="ef-line" d="${line}"/>`
      + `<text class="tick" x="${W - R}" y="${H - 6}" text-anchor="end">step ${t}</text></svg>`;
    if (say || t % 10 === 0) {
      const now = history[history.length - 1];
      const phase = t < ORGANIZE ? `copying only, watchdogs start at step ${ORGANIZE}` : `p_fix ${(+fix.input.value).toFixed(4)}`;
      readout.textContent = `Step ${t}: ${pct(now)} of agents fail (${phase}).`;
    }
  }

  function loop() {
    if (!running) return;
    advance();
    draw(false);
    timer = calm ? setTimeout(loop, 250) : requestAnimationFrame(loop);
  }

  function setRunning(on) {
    running = on;
    runBtn.textContent = on ? "Pause" : "Run";
    if (on) loop(); else { cancelAnimationFrame(timer); clearTimeout(timer); draw(true); }
  }

  runBtn.addEventListener("click", () => setRunning(!running));
  stepBtn.addEventListener("click", () => { setRunning(false); advance(); draw(true); });
  resetBtn.addEventListener("click", () => { setRunning(false); reset(); });
  init.input.addEventListener("change", () => { setRunning(false); reset(); });
  target.input.addEventListener("input", () => draw(true));
  reset();
}
})();
