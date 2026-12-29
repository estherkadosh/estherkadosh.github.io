// Market School: five short levels on real, cached price windows. Logic first (tests/test_game_js.py), then the page.
(() => {
"use strict";

// 1- Logic, no page access
const core = {
  rng(seed) {  // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  pick(rand, n, k) {  // k distinct indices of n
    const left = [...Array(n).keys()], out = [];
    for (let i = 0; i < k; i++) out.push(left.splice(Math.floor(rand() * left.length), 1)[0]);
    return out;
  },
  // level 1: direction calls against the base rate
  hits(calls, rounds) {
    return calls.reduce((s, c, i) => s + ((rounds[i].next > rounds[i].past[rounds[i].past.length - 1]) === (c === "up") ? 1 : 0), 0);
  },
  se(p, n) { return Math.sqrt(p * (1 - p) / n); },
  noisePoints(hits) { return 2.5 * hits; },
  // level 2: swings of an equal-weight basket, sigma_p^2 = w' S w
  basketVol(cov, idx) {
    const w = 1 / idx.length;
    let v = 0;
    for (const i of idx) for (const j of idx) v += w * w * cov[i][j];
    return Math.sqrt(v);
  },
  baskets(cov, k) {
    const out = [], n = cov.length;
    const walk = (start, chosen) => {
      if (chosen.length === k) { out.push({ idx: chosen, vol: core.basketVol(cov, chosen) }); return; }
      for (let i = start; i < n; i++) walk(i + 1, [...chosen, i]);
    };
    walk(0, []);
    return out.sort((a, b) => a.vol - b.vol);
  },
  mixPoints(cov, idx) {
    const all = core.baskets(cov, idx.length), best = all[0].vol, worst = all[all.length - 1].vol;
    return worst === best ? 20 : 20 * (worst - core.basketVol(cov, idx)) / (worst - best);
  },
  // level 3: own the stock above its 20-day average, checked every `every` sessions, cost c per trade
  rule(close, warm, every, c) {
    let pos = 0, gross = 1, net = 1, trades = 0;
    for (let t = warm; t < close.length - 1; t++) {
      if ((t - warm) % every === 0) {
        let sma = 0;
        for (let k = t - warm + 1; k <= t; k++) sma += close[k] / warm;
        const want = close[t] > sma ? 1 : 0;
        if (want !== pos) { trades++; net *= 1 - c; pos = want; }
      }
      if (pos) { gross *= close[t + 1] / close[t]; net *= close[t + 1] / close[t]; }
    }
    return { gross: gross - 1, net: net - 1, trades };
  },
  hold(close, warm, c) { return { gross: close[close.length - 1] / close[warm] - 1, net: (1 - c) * close[close.length - 1] / close[warm] - 1, trades: 1 }; },
  costPoints(nets, chosen) {  // 20 for the best net of the three, 10 for the middle, 0 for the worst
    const rank = [...nets].sort((a, b) => b - a).indexOf(nets[chosen]);
    return [20, 10, 0][rank];
  },
  // level 4: after a gap, trade from the open; ln(C/C_prev) = ln(O/C_prev) + ln(C/O)
  gapPnl(positions, rounds) { return positions.reduce((s, p, i) => s + p * (Math.exp(rounds[i].day) - 1), 0); },
  gapPoints(pnl) { return Math.min(20, Math.max(0, 10 + 200 * pnl)); },
  // level 5: weights at the start, new weights at mid-year; the last weight is cash
  norm(w) {
    const s = w.reduce((a, b) => a + b, 0);
    return s > 0 ? w.map((x) => x / s) : w.map((_, i) => (i === w.length - 1 ? 1 : 0));
  },
  grow(lines, w, a, b) {
    const n = core.norm(w);
    return lines.reduce((s, l, i) => s + n[i] * l[b] / l[a], 0) + n[n.length - 1];
  },
  year(win, w0, w1) {
    const half = core.grow(win.lines, w0, win.start, win.mid);
    const end = win.lines[0].length - 1;
    return { half: half - 1, total: half * core.grow(win.lines, w1, win.mid, end) - 1,
      index: win.index[end] / win.index[win.start] - 1, indexHalf: win.index[win.mid] / win.index[win.start] - 1 };
  },
  yearPoints(r) { return Math.min(20, Math.max(0, 10 + 50 * (r.total - r.index))); },
};
if (typeof module !== "undefined") module.exports = core;
if (typeof document === "undefined") return;

// 2- Page helpers
const root = document.querySelector("[data-game]");
if (!root) return;
const $ = (sel, el = root) => el.querySelector(sel);
const pct = (x, d = 1) => `${x >= 0 ? "+" : "−"}${Math.abs(100 * x).toFixed(d)}%`;
const LETTERS = "ABCDEF";
const SVG = "http://www.w3.org/2000/svg";
function el(tag, attrs = {}, text = "") {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text) e.textContent = text;
  return e;
}
function button(text, onClick, cls = "btn") {
  const b = el("button", { type: "button", class: cls }, text);
  b.addEventListener("click", onClick);
  return b;
}
function line(series, label, upto) {  // series: [{v: [...], cls}], drawn on a shared scale
  const all = series.flatMap((x) => x.v.slice(0, upto ?? x.v.length));
  const svg = document.createElementNS(SVG, "svg");
  const lo = Math.min(...all), hi = Math.max(...all), n = Math.max(...series.map((x) => x.v.length));
  svg.setAttribute("viewBox", "0 0 300 100");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  svg.setAttribute("class", "g-line");
  for (const x of series) {
    const v = x.v.slice(0, upto ?? x.v.length);
    const p = document.createElementNS(SVG, "polyline");
    p.setAttribute("points", v.map((y, i) => `${(300 * i / (n - 1)).toFixed(1)},${(96 - 92 * (y - lo) / ((hi - lo) || 1)).toFixed(1)}`).join(" "));
    p.setAttribute("class", x.cls || "");
    p.setAttribute("vector-effect", "non-scaling-stroke");
    svg.append(p);
  }
  return svg;
}
function say(text) { $("[data-status]").textContent = text; }

// 3- State and flow
let data, rand, state;
const LEVELS = ["noise", "mix", "costs", "gap", "year"];
function start() {
  rand = core.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  state = { level: 0, points: [], yearResult: null };
  for (const id of LEVELS) { const s = $(`#lv-${id}`); s.hidden = id !== "noise"; $(".g-reveal", s).hidden = true; $(".stage", s).replaceChildren(); }
  $("#final").hidden = true;
  open(0);
}
function open(i) {
  state.level = i;
  const sec = $(`#lv-${LEVELS[i]}`);
  sec.hidden = false;
  $("[data-progress]").textContent = `Level ${i + 1} of 5 · ${Math.round(state.points.reduce((a, b) => a + b, 0))} points so far`;
  ({ noise, mix, costs, gap, year })[LEVELS[i]]($(".stage", sec));
  if (i > 0 || state.points.length) sec.querySelector("h2").focus();
}
function finish(points, html) {
  state.points.push(points);
  const sec = $(`#lv-${LEVELS[state.level]}`), rev = $(".g-reveal", sec);
  $(".what", rev).replaceChildren(...html);
  $(".pts", rev).textContent = `${Math.round(points)} of 20 points.`;
  rev.hidden = false;
  const next = state.level < 4 ? button("Next level", () => { next.remove(); open(state.level + 1); }) : button("See your score", () => { next.remove(); final(); });
  rev.append(next);
  say(`Level ${state.level + 1} done: ${Math.round(points)} of 20 points.`);
  rev.querySelector("h3").focus();
}
function p(text) { return el("p", {}, text); }

// 4- Level 1: noise or signal
function noise(stage) {
  const pool = data.noise.pool, rounds = core.pick(rand, pool.length, 8).map((i) => pool[i]), calls = [];
  const box = el("div", { class: "g-round" }), info = el("p", { class: "g-q" }), chart = el("div", { class: "g-chart" });
  const row = el("p", { class: "g-actions" });
  const ask = () => {
    const r = rounds[calls.length];
    info.textContent = `Round ${calls.length + 1} of 8. Forty sessions of one stock. Will the next session close higher or lower?`;
    chart.replaceChildren(line([{ v: r.past, cls: "a" }], `Price over 41 sessions, from 100 to ${r.past[40].toFixed(1)}`));
  };
  const call = (c) => {
    const r = rounds[calls.length];
    calls.push(c);
    const up = r.next > r.past[40], move = r.next / r.past[40] - 1;
    say(`${(c === "up") === up ? "Right" : "Wrong"}: it closed ${pct(move)}.`);
    if (calls.length < 8) { ask(); return; }
    row.replaceChildren();
    info.textContent = "All eight calls are in.";
    const hits = core.hits(calls, rounds), ups = rounds.filter((x) => x.next > x.past[40]).length, se = core.se(0.5, 8);
    finish(core.noisePoints(hits), [
      p(`You called ${hits} of 8. Saying “higher” every time would have called ${ups} of 8.`),
      p(`Across ${data.noise.n_days.toLocaleString("en-US")} stock-days since ${data.meta.first.slice(0, 4)}, ${(100 * data.noise.up_share).toFixed(1)}% closed higher. With 8 calls, luck alone moves a hit rate by about ±${Math.round(100 * se)} points.`),
      p(`The stocks: ${rounds.map((x) => `${x.t} on ${x.d}`).join(", ")}.`),
    ]);
  };
  row.append(button("Higher", () => call("up")), button("Lower", () => call("down"), "btn secondary"));
  box.append(info, chart, row);
  stage.append(box);
  ask();
}

// 5- Level 2: diversification
function mix(stage) {
  const win = data.mix.pool[Math.floor(rand() * data.mix.pool.length)], chosen = new Set();
  const grid = el("div", { class: "g-cards", role: "group", "aria-label": "Six stocks: choose three" });
  const go = button("Build this basket", () => done());
  go.disabled = true;
  win.s.forEach((sec, i) => {
    const card = el("label", { class: "g-card" }), box = el("input", { type: "checkbox", value: i });
    box.addEventListener("change", () => {
      if (box.checked) chosen.add(i); else chosen.delete(i);
      for (const b of grid.querySelectorAll("input")) b.disabled = !b.checked && chosen.size >= 3;
      go.disabled = chosen.size !== 3;
    });
    card.append(box, el("span", { class: "g-name" }, `Stock ${LETTERS[i]} · ${sec}`),
      line([{ v: win.lines[i], cls: "a" }], `Stock ${LETTERS[i]}, one year: from 100 to ${win.lines[i].at(-1).toFixed(0)}`));
    grid.append(card);
  });
  const done = () => {
    go.disabled = true;
    for (const b of grid.querySelectorAll("input")) b.disabled = true;
    const idx = [...chosen].sort(), mine = core.basketVol(win.cov, idx), all = core.baskets(win.cov, 3);
    const single = idx.reduce((s, i) => s + Math.sqrt(win.cov[i][i]), 0) / 3;
    finish(core.mixPoints(win.cov, idx), [
      p(`Your basket swung ${(100 * mine).toFixed(1)}% a year (standard deviation). Its three stocks alone swung ${(100 * single).toFixed(1)}% on average.`),
      p(`Of the ${all.length} possible baskets, the calmest swung ${(100 * all[0].vol).toFixed(1)}% and the wildest ${(100 * all.at(-1).vol).toFixed(1)}%.`),
      p(`The stocks: ${win.t.map((t, i) => `${LETTERS[i]} = ${t}`).join(", ")}, from ${win.from} to ${win.to}.`),
    ]);
  };
  stage.append(p("Here is one real year of six stocks from six sectors. Pick the three you would hold together for the calmest ride."), grid, el("p", { class: "g-actions" }));
  stage.lastChild.append(go);
}

// 6- Level 3: costs
function costs(stage) {
  const win = data.costs.pool[Math.floor(rand() * data.costs.pool.length)], c = data.costs.cost_bp / 1e4, warm = data.costs.warm;
  const opts = [["Every day", 1], ["Every week", 5], ["Every month", 21]];
  stage.append(p(`The rule: own the stock while its price is above its ${warm}-day average, else hold cash. Each trade costs ${(100 * c).toFixed(2)}%. How often do you check the rule?`),
    el("div", { class: "g-chart" }));
  stage.lastChild.append(line([{ v: win.close.slice(warm), cls: "a" }], `The stock over one year: from 100 to ${(100 * win.close.at(-1) / win.close[warm]).toFixed(0)}`));
  const row = el("p", { class: "g-actions" });
  opts.forEach(([name], k) => row.append(button(name, () => done(k), k ? "btn secondary" : "btn")));
  stage.append(row);
  const done = (k) => {
    row.replaceChildren();
    const res = opts.map(([, every]) => core.rule(win.close, warm, every, c)), h = core.hold(win.close, warm, c);
    const tbl = el("table");
    tbl.innerHTML = "<thead><tr><th scope='col'>Check</th><th scope='col'>Trades</th><th scope='col'>Before costs</th><th scope='col'>After costs</th></tr></thead>";
    const body = el("tbody");
    res.forEach((r, i) => {
      const tr = el("tr", i === k ? { class: "hot" } : {});
      tr.append(el("th", { scope: "row" }, opts[i][0]), el("td", {}, String(r.trades)), el("td", {}, pct(r.gross)), el("td", {}, pct(r.net)));
      body.append(tr);
    });
    const tr = el("tr");
    tr.append(el("th", { scope: "row" }, "Buy and hold"), el("td", {}, "1"), el("td", {}, pct(h.gross)), el("td", {}, pct(h.net)));
    body.append(tr);
    tbl.append(body);
    const wrap = el("div", { class: "scroll results-table", tabindex: "0", role: "region", "aria-label": "The rule at three speeds" });
    wrap.append(tbl);
    finish(core.costPoints(res.map((r) => r.net), k), [wrap,
      p(`Each trade cost ${(100 * c).toFixed(2)}%. The fast rule made ${res[0].trades} trades, so costs alone took about ${(100 * (1 - (1 - c) ** res[0].trades)).toFixed(1)}%.`),
      p(`The stock: ${win.t}, from ${win.from} to ${win.to}.`)]);
  };
}

// 7- Level 4: the overnight gap
function gap(stage) {
  const pool = data.gap.pool, rounds = core.pick(rand, pool.length, 6).map((i) => pool[i]), pos = [];
  const q = el("p", { class: "g-q" }), row = el("p", { class: "g-actions" });
  const ask = () => {
    const r = rounds[pos.length], g = Math.exp(r.gap) - 1;
    q.textContent = `Round ${pos.length + 1} of 6. News came out after the close. The stock opens ${pct(g)}. You can trade only from the open to the close. Your move?`;
  };
  const move = (k) => {
    const r = rounds[pos.length];
    pos.push(k);
    say(`From the open it went ${pct(Math.exp(r.day) - 1)}; the gap itself was ${pct(Math.exp(r.gap) - 1)}.`);
    if (pos.length < 6) { ask(); return; }
    row.replaceChildren();
    const pnl = core.gapPnl(pos, rounds), d = data.gap;
    finish(core.gapPoints(pnl), [
      p(`Your six trades made ${pct(pnl)} in all. The gaps themselves, which nobody could trade, averaged ${(100 * rounds.reduce((s, r) => s + Math.abs(Math.exp(r.gap) - 1), 0) / 6).toFixed(1)}%.`),
      p(`Since ${data.meta.first.slice(0, 4)}, ${d.n.toLocaleString("en-US")} opens moved ${(100 * data.meta.gap_min).toFixed(0)}% or more. The rest of the day followed the gap ${(100 * d.cont_share).toFixed(1)}% of the time, ${pct(d.cont_mean, 2)} on average.`),
      p(`The stocks: ${rounds.map((x) => `${x.t} on ${x.d}`).join(", ")}.`),
    ]);
  };
  row.append(button("Buy", () => move(1)), button("Sell short", () => move(-1), "btn secondary"), button("Stay out", () => move(0), "btn secondary"));
  stage.append(q, row);
  ask();
}

// 8- Level 5: beat the index
function year(stage) {
  const win = data.year.pool[Math.floor(rand() * data.year.pool.length)], names = [...win.s.map((s, i) => `${LETTERS[i]} · ${s}`), "Cash"];
  const w = names.map((_, i) => (i < 5 ? 20 : 0));
  let w0 = null;
  const chart = el("div", { class: "g-chart" }), sliders = el("div", { class: "g-sliders" }), info = el("p", { class: "g-q" });
  const draw = (upto) => chart.replaceChildren(line([...win.lines.map((v) => ({ v, cls: "c" })), { v: win.index, cls: "a" }],
    `Five stocks and the index, ${upto ? "up to the current week" : "the year before"}`, upto));
  names.forEach((name, i) => {
    const id = `g-w${i}`, lab = el("label", { for: id }, ""), out = el("output", { for: id });
    const r = el("input", { type: "range", id, min: "0", max: "100", step: "10", value: String(w[i]) });
    const show = () => { const n = core.norm(w); out.textContent = `${Math.round(100 * n[i])}%`; };
    r.addEventListener("input", () => { w[i] = Number(r.value); sliders.querySelectorAll("output").forEach((o, j) => { o.textContent = `${Math.round(100 * core.norm(w)[j])}%`; }); });
    lab.append(el("span", {}, name), out);
    sliders.append(lab, r);
    show();
  });
  const act = button("Invest for the year", () => {
    if (!w0) {
      w0 = [...w];
      const r = core.year(win, w0, w0);
      draw(win.mid + 1);
      info.textContent = `Half a year later: you are at ${pct(r.half)}, the index at ${pct(r.indexHalf)}. Change your mix, or keep it.`;
      act.textContent = "Finish the year";
      return;
    }
    act.remove();
    sliders.querySelectorAll("input").forEach((x) => { x.disabled = true; });
    const r = core.year(win, w0, [...w]);
    state.yearResult = r;
    draw();
    finish(core.yearPoints(r), [
      p(`Your year: ${pct(r.total)}. The index: ${pct(r.index)}.`),
      p(`The index here is an equal-weight basket of today's S&P 500 members. Your stocks: ${win.t.map((t, i) => `${LETTERS[i]} = ${t}`).join(", ")}, from ${win.from} to ${win.to}.`),
    ]);
  });
  info.textContent = "The chart shows the year before: five stocks in grey, the index in colour. Split your money, then invest for a year.";
  draw(win.start + 1);
  stage.append(info, chart, sliders, el("p", { class: "g-actions" }));
  stage.lastChild.append(act);
}

// 9- Final score
function final() {
  const sec = $("#final"), total = Math.round(state.points.reduce((a, b) => a + b, 0)), r = state.yearResult;
  $("[data-total]", sec).textContent = `${total} of 100 points.`;
  $("[data-vs]", sec).textContent = r ? `Your year against the index: ${pct(r.total)} against ${pct(r.index)}.` : "";
  sec.hidden = false;
  $("[data-progress]").textContent = `Done · ${total} points`;
  sec.querySelector("h2").focus();
}

// 10- Start
$("[data-again]").addEventListener("click", () => { start(); $("#h-noise").focus(); });
fetch(root.dataset.src).then((r) => r.json()).then((d) => { data = d; start(); })
  .catch(() => { $("[data-loading]").textContent = "The price data did not load. Reload the page to try again."; });
})();
