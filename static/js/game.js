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
  // pictures of the answers (V5): the same rules, step by step
  path(close, warm, every, c) {  // level 3: the rule's money after costs, 100 at the start
    let pos = 0, net = 1;
    const out = [100];
    for (let t = warm; t < close.length - 1; t++) {
      if ((t - warm) % every === 0) {
        let sma = 0;
        for (let k = t - warm + 1; k <= t; k++) sma += close[k] / warm;
        const want = close[t] > sma ? 1 : 0;
        if (want !== pos) { net *= 1 - c; pos = want; }
      }
      if (pos) net *= close[t + 1] / close[t];
      out.push(100 * net);
    }
    return out;
  },
  track(win, w0, w1, upto) {  // level 5: the player's money from the start to `upto`, 100 at the start
    const out = [];
    for (let t = win.start; t <= upto; t++) {
      out.push(100 * (t <= win.mid ? core.grow(win.lines, w0, win.start, t)
        : core.grow(win.lines, w0, win.start, win.mid) * core.grow(win.lines, w1, win.mid, t)));
    }
    return out;
  },
  swing(cov, k) { return Math.sqrt(cov[k][k]); },  // level 2: one stock's yearly swing
};
if (typeof module !== "undefined") module.exports = core;
if (typeof document === "undefined") return;

// 2- Page helpers
const root = document.querySelector("[data-game]");
if (!root) return;
const $ = (sel, el = root) => el.querySelector(sel);
const play = $("[data-play]"), home = $("[data-start]");
const SVG = "http://www.w3.org/2000/svg";
const LETTERS = "ABCDEF";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const day = (s) => { const [y, m, d] = s.split("-"); return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`; };
const abs = (x, d = 1) => Math.abs(100 * x).toFixed(d);  // a share as a plain percent number
const pct = (x, d = 1) => `${x >= 0 ? "+" : "−"}${abs(x, d)}%`;
const kept = (x) => `${x < 0 ? "−" : ""}${abs(x)}%`;
const fmt = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1));
const name = (t) => `${data.names[t] || t} (${t})`;
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== ""));
  return e;
}
function button(text, onClick, cls = "btn quiet", attrs = {}) {
  const b = el("button", { type: "button", class: cls, ...attrs }, text);
  b.addEventListener("click", onClick);
  return b;
}
const p = (...kids) => el("p", {}, ...kids);
function sv(tag, attrs, text) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

// 3- Price charts (review note 5): 100 dashed, highest and lowest as ticks, the last value at its marker, time under the axis
function plot({ w, h, n, series, xl, label, fs = w > 560 ? 14 : 13 }) {
  w = Math.max(160, Math.round(w || 340));
  const wide = Math.max(0, ...series.map((x) => (x.end ? String(x.end).length : 0)));
  const L = fs * 2.4 + 8, R = fs * 0.62 * wide + 14, T = fs * 0.8, B = fs * 2.1;
  const vals = series.flatMap((x) => x.v).concat(100), lo = Math.min(...vals), hi = Math.max(...vals);
  const X = (i) => L + (i / (n - 1)) * (w - L - R), Y = (v) => T + ((hi - v) / ((hi - lo) || 1)) * (h - T - B);
  const svg = sv("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", "aria-label": label, class: "g-plot" });
  svg.style.fontSize = `${fs}px`;
  const used = [];
  for (const [v, cls] of [[100, "base"], [hi, "tick"], [lo, "tick"]]) {
    const y = Y(v);
    svg.append(sv("path", { d: `M${L} ${y.toFixed(1)}H${(w - R).toFixed(1)}`, class: cls }));
    if (used.some((u) => Math.abs(u - y) < fs + 4)) continue;
    used.push(y);
    svg.append(sv("text", { x: L - 6, y: (y + fs * 0.35).toFixed(1), "text-anchor": "end" }, String(Math.round(v))));
  }
  for (const [i, text, anchor, edge] of xl) svg.append(sv("text", { x: (edge ? w - 2 : X(i)).toFixed(1), y: h - fs * 0.4, "text-anchor": anchor }, text));
  const ends = [];
  for (const x of series) {
    const from = x.from || 0, pts = x.v.map((v, k) => `${X(from + k).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
    svg.append(sv("polyline", { points: pts, class: x.cls }));
    if (!x.end) continue;
    const i = from + x.v.length - 1, v = x.v.at(-1);
    svg.append(sv("circle", { cx: X(i).toFixed(1), cy: Y(v).toFixed(1), r: x.dot || 4.5, class: x.cls }));
    ends.push({ x: X(i) + 8, y: Y(v) + fs * 0.35, text: x.end, cls: x.endCls || "end" });
  }
  ends.sort((a, b) => a.y - b.y);  // push the end labels apart
  for (let k = 1; k < ends.length; k++) ends[k].y = Math.max(ends[k].y, ends[k - 1].y + fs + 1);
  const over = ends.length ? ends.at(-1).y - (h - B + fs * 0.4) : 0;
  if (over > 0) for (const e of ends) e.y -= over;
  for (const e of ends) svg.append(sv("text", { x: e.x.toFixed(1), y: e.y.toFixed(1), class: e.cls }, e.text));
  return svg;
}
const range = (v) => `Lowest ${Math.round(Math.min(...v))}, highest ${Math.round(Math.max(...v))}.`;
const width = (box) => box.clientWidth || play.clientWidth;

// 4- State and the frame of every level
let data = null, rand, points = [];
const LEVELS = [...$("[data-levels]").content.querySelectorAll("[data-level]")].map((x) => ({ id: x.dataset.level, title: x.dataset.title, maths: x }));
const END = $("[data-end-line]").content.textContent.trim();
const total = () => points.reduce((a, b) => a + b, 0);
function top(i, marks = null) {
  const t = Math.round(total());
  return el("div", { class: "g-top" },
    el("p", { class: "g-where" }, `Level ${i + 1} of 5`, el("span", { class: "g-wide" }, `: ${LEVELS[i].title}`)),
    marks,
    el("p", { class: "g-points" }, `${t} ${t === 1 ? "point" : "points"} · `, button("Start again", back, "g-link")));
}
function marks(done, n, label) {
  const sign = { ok: "✓", no: "✕", flat: "–" };
  return el("div", { class: "g-marks", role: "img", "aria-label": label },
    ...Array.from({ length: n }, (_, k) => el("i", { class: k < done.length ? done[k] : k === done.length ? "now" : "" }, k < done.length ? sign[done[k]] : "")));
}
function show(h) {  // a new screen: its top in view, focus on its heading
  if (play.getBoundingClientRect().top < 0) play.scrollIntoView({ block: "start" });
  h.focus({ preventScroll: true });
}
function screen(i, m, ask, how, pic, choices) {
  const h = el("h1", { class: "g-ask", tabindex: "-1" }, ask), fb = el("div", { class: "g-fb", "aria-live": "polite" }, ...choices);
  play.replaceChildren(top(i, m), h, el("p", { class: "g-how1" }, how), pic, fb);
  show(h);
  return fb;
}
function answer(fb, words, next, extra = []) {  // the answer takes the place of the choices
  fb.replaceChildren(el("p", { class: "g-say" }, ...words), ...extra, el("p", { class: "g-go" }, next));
  next.focus({ preventScroll: true });
}
function closed(title, kids) {
  return el("details", {}, el("summary", {}, title), el("div", {}, ...kids));
}
function end(i, { head, lede, shows, link, stocks }) {
  const last = i === LEVELS.length - 1;
  const h = el("h1", { class: "g-result", tabindex: "-1" }, head);
  const maths = LEVELS[i].maths.cloneNode(true).firstElementChild;
  play.replaceChildren(...[top(i), h, el("p", { class: "g-lede" }, lede), el("h2", {}, "What this shows"), el("p", { class: "g-shows" }, shows),
    link ? el("p", {}, el("a", { class: "more", href: link[0] }, link[1])) : null,
    el("div", { class: "g-closed" }, closed("Which stocks were these?", stocks), closed("Show the maths", [maths])),
    el("p", { class: "g-go" }, button(last ? "See your score" : "Next level", () => (last ? final() : open(i + 1)), "btn"))].filter(Boolean));
  show(h);
}
const rows = (items) => [el("ul", { class: "g-list" }, ...items.map((x) => el("li", {}, x)))];

// 5- Level 1: luck or skill
function noise(i) {
  const pool = data.noise.pool, rounds = core.pick(rand, pool.length, 8).map((k) => pool[k]), calls = [], res = [];
  let fb, pic;
  const draw = (r, next, ok) => {
    const v = r.past, s = [{ v, cls: "a", end: next === undefined ? v[40].toFixed(1) : null }];
    if (next !== undefined) s.push({ v: [v[40], next], from: 40, cls: ok ? "ok" : "no", end: next.toFixed(1), dot: 5.5 });
    const all = next === undefined ? v : [...v, next];
    pic.replaceChildren(plot({ w: width(pic), h: width(pic) > 560 ? 270 : 232, n: 42, series: s, xl: [[0, "40 days ago", "start"], [40, "today", "end"]],
      label: `Price over 40 trading days, from 100 to ${v[40].toFixed(1)}. ${range(all)}${next === undefined ? "" : ` Tomorrow: ${next.toFixed(1)}.`}` }));
  };
  const round = () => {
    const r = rounds[calls.length];
    pic = el("div", { class: "g-pic" });
    fb = screen(i, marks(res, 8, `Stock ${calls.length + 1} of 8`), "Will this stock close higher or lower tomorrow?",
      "The line starts at 100, so 110 means 10% more than 40 trading days ago.", pic,
      [el("div", { class: "g-pair" }, button("Higher", () => call("up")), button("Lower", () => call("down")))]);
    draw(r);
  };
  const call = (c) => {
    const r = rounds[calls.length], up = r.next > r.past[40], ok = (c === "up") === up;
    calls.push(c);
    res.push(ok ? "ok" : "no");
    play.querySelector(".g-top").replaceWith(top(i, marks(res, 8, `Stock ${calls.length} of 8: ${ok ? "right" : "wrong"}`)));
    draw(r, r.next, ok);
    const done = calls.length === 8;
    answer(fb, [el("span", { class: ok ? "ok" : "no" }, ok ? "Right. " : "Wrong. "), `It closed ${abs(r.next / r.past[40] - 1)}% ${up ? "higher" : "lower"}.`],
      button(done ? "See what this shows" : "Next stock", () => (done ? finish() : round()), "btn"));
  };
  const finish = () => {
    const hits = core.hits(calls, rounds), ups = rounds.filter((x) => x.next > x.past[40]).length, pts = core.noisePoints(hits);
    points.push(pts);
    end(i, { head: `${hits} of 8`,
      lede: `That is ${fmt(pts)} of 20 points, 2.5 for each right call. Saying “higher” every time would have given ${ups} of 8.`,
      shows: "One day is mostly noise. Flip a coin eight times and you usually get three, four or five right. One player in seven gets six or more by luck alone, so a good score here proves nothing yet.",
      stocks: rows(rounds.map((x) => `${name(x.t)}, the 40 trading days up to ${day(x.d)}. The next day it closed ${pct(x.next / x.past[40] - 1)}.`)) });
  };
  round();
}

// 6- Level 2: a calm basket
function mix(i) {
  const win = data.mix.pool[Math.floor(rand() * data.mix.pool.length)], chosen = [], n = win.lines[0].length;
  const grid = el("div", { class: "g-cards", role: "group", "aria-label": "Six stocks, one year each" });
  const go = button("Choose 3 more", () => build(), "btn");
  go.disabled = true;
  const cards = win.s.map((sec, k) => {
    const b = el("button", { type: "button", class: "g-card", "aria-pressed": "false" }, el("span", { class: "g-name" }, `Stock ${LETTERS[k]}`), el("span", { class: "g-sec" }, sec),
      el("span", { class: "g-mini" }));
    b.addEventListener("click", () => toggle(k));
    grid.append(b);
    return b;
  });
  const toggle = (k) => {
    const at = chosen.indexOf(k);
    if (at >= 0) chosen.splice(at, 1); else if (chosen.length < 3) chosen.push(k);
    cards.forEach((c, j) => { c.setAttribute("aria-pressed", String(chosen.includes(j))); c.disabled = chosen.length === 3 && !chosen.includes(j); });
    const left = 3 - chosen.length;
    go.textContent = left ? `Choose ${left} more` : "Build the basket";
    go.disabled = left > 0;
  };
  const fb = screen(i, null, "Which three stocks make the calmest basket?",
    "Each line is one real year. Choose three that do not move the same way, so one can hold when another falls.", grid, [el("p", { class: "g-go" }, go)]);
  cards.forEach((c, k) => {
    const box = $(".g-mini", c), v = win.lines[k];
    box.append(plot({ w: width(box), h: width(box) > 200 ? 104 : 86, n, fs: 12, series: [{ v, cls: "a", end: String(Math.round(v.at(-1))) }],
      xl: [[0, "a year ago", "start"], [n - 1, "today", "end", true]],
      label: `Stock ${LETTERS[k]}, one year: from 100 to ${Math.round(v.at(-1))}. ${range(v)}` }));
  });
  const build = () => {
    const idx = [...chosen].sort((a, b) => a - b), mine = core.basketVol(win.cov, idx), all = core.baskets(win.cov, 3);
    const single = idx.reduce((s, k) => s + core.swing(win.cov, k), 0) / 3, pts = Math.round(core.mixPoints(win.cov, idx));
    cards.forEach((c, k) => { c.disabled = true; c.append(el("span", { class: "g-swing" }, `Swing ${Math.round(100 * core.swing(win.cov, k))}%`)); });
    answer(fb, [`Your basket swung ${abs(mine)}% over the year. On their own, its three stocks swung ${abs(single)}%. Of all ${all.length} baskets, the calmest swung ${abs(all[0].vol)}% and the wildest ${abs(all.at(-1).vol)}%.`],
      button("See what this shows", () => {
        points.push(pts);
        end(i, { head: `Your basket swung ${abs(mine)}%`, lede: `That is ${pts} of 20 points: 20 for the calmest basket, 0 for the wildest.`,
          shows: "Stocks that do not move together cancel part of each other's swings. The basket is calmer than its parts.",
          link: ["/lab/market-map", "See which stocks move together"],
          stocks: [...rows(win.t.map((t, k) => `${LETTERS[k]}: ${name(t)}, ${win.s[k]}, swing ${Math.round(100 * core.swing(win.cov, k))}%${idx.includes(k) ? ", in your basket" : ""}.`)),
            p(`One year, from ${day(win.from)} to ${day(win.to)}.`)] });
      }, "btn"));
  };
}

// 7- Level 3: every trade costs
function costs(i) {
  const win = data.costs.pool[Math.floor(rand() * data.costs.pool.length)], c = data.costs.cost_bp / 1e4, warm = data.costs.warm;
  const close = win.close, price = close.slice(warm).map((v) => (100 * v) / close[warm]), n = price.length;
  const speeds = [["Check every day", "checking every day", 1], ["Every week", "checking every week", 5], ["Every month", "checking every month", 21]];
  const pic = el("div", { class: "g-pic" });
  const draw = (k) => {
    const s = [{ v: price, cls: "a", end: k === undefined ? price.at(-1).toFixed(1) : `Price ${price.at(-1).toFixed(1)}` }];
    let label = `The stock over one year, from 100 to ${price.at(-1).toFixed(1)}. ${range(price)}`;
    if (k !== undefined) {
      const path = core.path(close, warm, speeds[k][2], c);
      s.push({ v: path, cls: "you", end: `Rule ${path.at(-1).toFixed(1)}` });
      label += ` The rule, ${speeds[k][1]}, after costs: from 100 to ${path.at(-1).toFixed(1)}.`;
    }
    pic.replaceChildren(plot({ w: width(pic), h: width(pic) > 560 ? 260 : 224, n, series: s, xl: [[0, "a year ago", "start"], [n - 1, "today", "end"]], label }));
  };
  const fb = screen(i, null, "How often should this rule trade?",
    `The rule owns the stock while its price is above its average of the last ${warm} days. Otherwise it holds cash. Every trade costs ${(100 * c).toFixed(2)}%.`, pic,
    [el("div", { class: "g-three" }, ...speeds.map(([label], k) => button(label, () => pick(k))))]);
  draw();
  const pick = (k) => {
    const res = speeds.map((x) => core.rule(close, warm, x[2], c)), h = core.hold(close, warm, c), nets = res.map((r) => r.net);
    const best = nets.indexOf(Math.max(...nets)), pts = core.costPoints(nets, k);
    draw(k);
    const tbl = el("table", { "data-flat": "" }, el("thead", {}, el("tr", {}, ...["Speed", "Trades", "Lost to costs (points)", "Kept"].map((x) => el("th", { scope: "col" }, x)))));
    const body = el("tbody");
    const row = (label, r, cls) => body.append(el("tr", cls ? { class: cls } : {}, el("th", { scope: "row" }, label), el("td", {}, String(r.trades)),
      el("td", {}, abs(r.gross - r.net)), el("td", {}, kept(r.net))));
    const short = ["Every day", "Every week", "Every month"];
    res.forEach((r, j) => row(j === k ? `${short[j]} (yours)` : short[j], r, j === k ? "hot" : ""));
    row("Buy once and hold", h);
    tbl.append(body);
    const wrap = el("div", { class: "scroll g-table", tabindex: "0", role: "region", "aria-label": "The rule at three speeds and buying once" }, tbl);
    answer(fb, [`You kept ${kept(nets[k])}. The best speed this year was ${speeds[best][1]}, with ${kept(nets[best])}.`],
      button("See what this shows", () => {
        points.push(pts);
        const d = data.costs, years = WORDS[d.windows] || String(d.windows);
        end(i, { head: `You kept ${kept(nets[k])}`,
          lede: `That is ${pts} of 20 points: 20 for the best speed, 10 for the second, 0 for the third. One year decides, so luck plays a part.`,
          shows: `Costs are certain, the gain is not. In the ${years} years in this game, checking every day lost ${d.lost_daily} points a year to costs, checking every month ${d.lost_monthly}. Buying once and holding beat all three speeds in ${d.hold_wins} of the ${years}.`,
          stocks: [p(`${name(win.t)}, from ${day(win.from)} to ${day(win.to)}.`)] });
      }, "btn"), [wrap]);
  };
}

// 8- Level 4: news after the close
function gap(i) {
  const pool = data.gap.pool, rounds = core.pick(rand, pool.length, 6).map((k) => pool[k]), pos = [], res = [];
  let fb, pic;
  const draw = (r, k) => {
    const o = 100 * Math.exp(r.gap), s = [{ v: [100, o], cls: "jump", end: o.toFixed(1) }];
    let label = `Yesterday's close 100, this morning's open ${o.toFixed(1)}.`;
    if (k !== undefined) {
      const c = o * Math.exp(r.day);
      s.push({ v: [o, c], from: 1, cls: k === 0 ? "a" : k * (c - o) >= 0 ? "ok" : "no", end: c.toFixed(1), dot: 5.5 });
      label += ` Tonight's close ${c.toFixed(1)}.`;
    }
    const w = width(pic);
    pic.replaceChildren(plot({ w, h: w > 560 ? 250 : 220, n: 3, series: s, label,
      xl: [[0, "yesterday, close", "start"], [1, "today, open", "middle"], [2, "today, close", "end"]] }));
  };
  const round = () => {
    const r = rounds[pos.length];
    pic = el("div", { class: "g-pic" });
    fb = screen(i, marks(res, 6, `Morning ${pos.length + 1} of 6`), "The news came out at night. What do you do at the open?",
      `Yesterday the stock closed at 100. This morning it opens at ${(100 * Math.exp(r.gap)).toFixed(1)}. You can trade only from now until the close.`, pic,
      [el("div", { class: "g-three" }, button("Buy", () => move(1)), button("Bet that it falls", () => move(-1)), button("Stay out", () => move(0)))]);
    draw(r);
  };
  const move = (k) => {
    const r = rounds[pos.length], x = Math.exp(r.day) - 1, made = k * x;
    pos.push(k);
    res.push(k === 0 ? "flat" : made >= 0 ? "ok" : "no");
    play.querySelector(".g-top").replaceWith(top(i, marks(res, 6, `Morning ${pos.length} of 6`)));
    draw(r, k);
    const done = pos.length === 6;
    answer(fb, [`From the open to the close it went ${abs(x)}% ${x >= 0 ? "up" : "down"}. `,
      k === 0 ? "You stayed out, so nothing changed." : `You ${made >= 0 ? "made" : "lost"} ${abs(made)}%.`],
    button(done ? "See what this shows" : "Next morning", () => (done ? finish() : round()), "btn"));
  };
  const finish = () => {
    const pnl = core.gapPnl(pos, rounds), pts = Math.round(core.gapPoints(pnl)), d = data.gap;
    points.push(pts);
    end(i, { head: `You ${pnl >= 0 ? "made" : "lost"} ${abs(pnl)}%`, lede: `That is ${pts} of 20 points: 10 for breaking even, 2 more or fewer for every 1%.`,
      shows: `The jump is over before anyone can trade. After ${d.n.toLocaleString("en-US")} big jumps since ${data.meta.first.slice(0, 4)}, the rest of the day went the same way ${Math.round(100 * d.cont_share)}% of the time. That is a coin flip.`,
      stocks: rows(rounds.map((x) => `${name(x.t)}, ${day(x.d)}: it opened ${pct(Math.exp(x.gap) - 1)}, then moved ${pct(Math.exp(x.day) - 1)} to the close.`)) });
  };
  round();
}

// 9- Level 5: beat the index
function year(i) {
  const win = data.year.pool[Math.floor(rand() * data.year.pool.length)], n = win.lines[0].length, s0 = win.start;
  const lines = win.lines.map((l) => l.map((v) => (100 * v) / l[s0])), index = win.index.map((v) => (100 * v) / win.index[s0]);
  const coins = [2, 2, 2, 2, 2];
  let w0 = null;
  const cash = () => 10 - coins.reduce((a, b) => a + b, 0), weights = () => [...coins, cash()];
  const pic = el("div", { class: "g-pic" }), box = el("div", { class: "g-coins", role: "group", "aria-label": "Your ten coins" });
  const cashOut = el("output", { class: "g-cash", "aria-live": "polite" });
  const say = el("p", { class: "g-say" });
  const draw = (upto, w1) => {
    const s = lines.map((v, k) => ({ v: v.slice(0, upto + 1), cls: "c", end: `${LETTERS[k]} ${Math.round(v[upto])}`, endCls: "end faint", dot: 3 }));
    s.push({ v: index.slice(0, upto + 1), cls: "a", end: `Index ${Math.round(index[upto])}` });
    let label = `Five stocks and the index, 100 at the start of the year. Now: ${s.map((x) => x.end).join(", ")}.`;
    if (w0) {
      const mine = core.track(win, w0, w1 || w0, upto);
      s.push({ v: mine, from: s0, cls: "you", end: `You ${Math.round(mine.at(-1))}` });
      label += ` You: ${Math.round(mine.at(-1))}.`;
    }
    const w = width(pic);
    pic.replaceChildren(plot({ w, h: w > 560 ? 280 : 180, n, series: s, label: `${label} ${range(s.flatMap((x) => x.v))}`,
      xl: [[0, "a year before", "start"], [s0, "start", "middle"], [win.mid, "half-time", "middle"], [n - 1, "end", "end", true]] }));
  };
  const outs = win.s.map((sec, k) => {
    const out = el("output", { "aria-live": "polite" });
    const less = button("−", () => { if (coins[k] > 0) { coins[k]--; sync(); } }, "g-step", { "aria-label": `One coin less on stock ${LETTERS[k]}` });
    const more = button("+", () => { if (cash() > 0) { coins[k]++; sync(); } }, "g-step", { "aria-label": `One coin more on stock ${LETTERS[k]}` });
    box.append(el("div", { class: "g-coin" }, el("span", { class: "g-cname" }, `${LETTERS[k]}`, el("span", {}, ` ${sec}`)), less, out, more));
    return { out, less, more };
  });
  box.append(el("p", { class: "g-cashline" }, "Cash: ", cashOut));
  const sync = () => {
    outs.forEach((o, k) => { o.out.textContent = `${coins[k]} ${coins[k] === 1 ? "coin" : "coins"}`; o.less.disabled = coins[k] === 0; o.more.disabled = cash() === 0; });
    cashOut.textContent = `${cash()} ${cash() === 1 ? "coin" : "coins"}`;
  };
  const go = button("Invest", () => invest(), "btn");
  const fb = screen(i, null, "Split your money for one year. Can you beat the index?",
    "The index is the average of 503 large American stocks. You have ten coins. Put them on the five stocks. What you do not use stays in cash. You may move them once, at half-time.", pic, [say, box, el("p", { class: "g-go" }, go)]);
  sync();
  draw(s0);
  const invest = () => {
    if (!w0) {
      w0 = weights();
      const r = core.year(win, w0, w0);
      draw(win.mid);
      say.textContent = `Half-time: you ${pct(r.half)}, the index ${pct(r.indexHalf)}. Move your coins, or leave them.`;
      go.textContent = "Play the second half";
      return;
    }
    const w1 = weights(), r = core.year(win, w0, w1), pts = Math.round(core.yearPoints(r));
    outs.forEach((o) => { o.less.disabled = true; o.more.disabled = true; });
    draw(n - 1, w1);
    say.remove();
    answer(fb, [`Your year: ${pct(r.total)}. The index: ${pct(r.index)}.`], button("See what this shows", () => {
      points.push(pts);
      end(i, { head: `Your year: ${pct(r.total)}`,
        lede: `The index: ${pct(r.index)}. That is ${pts} of 20 points: 10 for matching the index, 1 more or fewer for every 2 points of difference.`,
        shows: "One year is one draw. Beating the index once says little about skill.",
        stocks: [...rows(win.t.map((t, k) => `${LETTERS[k]}: ${name(t)}, ${win.s[k]}, ${pct(lines[k][n - 1] / 100 - 1)} over the year. Your coins: ${w0[k]}, then ${w1[k]}.`)),
          p(`The index is an equal-weight basket of today's S&P 500 members. The year ran from ${day(win.from)} to ${day(win.to)}.`)] });
    }, "btn"), [box]);
  };
}

// 10- Start, levels, the end
const PLAY = [noise, mix, costs, gap, year];
function open(i) { PLAY[i](i); }
function final() {
  const t = total(), h = el("h1", { class: "g-result", tabindex: "-1" }, `${fmt(t)} of 100 points`);
  play.replaceChildren(h,
    el("ol", { class: "g-rows" }, ...LEVELS.map((lv, k) => el("li", {}, el("span", {}, `${k + 1}. ${lv.title}`), el("b", {}, `${fmt(points[k])} of 20`)))),
    el("p", { class: "g-lede" }, END),
    el("p", { class: "g-go" }, button("Play again", begin, "btn"), el("a", { class: "more", href: "/lab" }, "Back to the Lab")));
  show(h);
}
function go() {
  rand = core.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  points = [];
  open(0);
}
function begin() {
  home.hidden = true;
  play.hidden = false;
  if (data) { go(); return; }
  const wait = el("p", { class: "g-wait", tabindex: "-1" }, "Loading the prices…");
  play.replaceChildren(wait);
  wait.focus({ preventScroll: true });
  fetch(root.dataset.src).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => { data = d; go(); })
    .catch(() => { wait.textContent = "The data did not load. Reload the page to try again."; });
}
function back() {
  play.hidden = true;
  play.replaceChildren();
  home.hidden = false;
  scrollTo(0, 0);
  $("h1", home).focus({ preventScroll: true });
}
$("[data-begin]").addEventListener("click", begin);
})();
