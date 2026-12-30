// Market School (V6 3): five rounds on real, cached prices, one decision each, coins. Logic first (tests/test_game_js.py), then the page.
(() => {
"use strict";

// 1- Logic, no page access
const START = 1000, STEP = 50, STAKE = 500;
const core = {
  START, STEP, STAKE,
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
  // round 1: higher or lower tomorrow, 50 coins either way
  up(r) { return r.next > r.past[r.past.length - 1]; },
  upCoins(call, r) { return (call === "up") === core.up(r) ? STEP : -STEP; },
  // round 2: the swing of a half-and-half pair, sigma_p^2 = w' S w with w = (1/2, 1/2)
  pairVol(cov, a, b) { return Math.sqrt(0.25 * (cov[a][a] + cov[b][b] + 2 * cov[a][b])); },
  pairs(cov, idx) {
    const out = [];
    for (let i = 0; i < idx.length; i++) for (let j = i + 1; j < idx.length; j++) out.push({ pair: [idx[i], idx[j]], vol: core.pairVol(cov, idx[i], idx[j]) });
    return out.sort((x, y) => x.vol - y.vol);
  },
  pairCoins(cov, idx, pair) {
    const [a, b] = [...pair].sort((x, y) => x - y);
    const rank = core.pairs(cov, idx).findIndex((p) => p.pair[0] === a && p.pair[1] === b);
    return [100, 50][rank] || 0;
  },
  swing(cov, k) { return Math.sqrt(cov[k][k]); },
  // round 3: own the stock above its 20-day average, checked every `every` sessions, cost c per trade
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
  speeds(close, warm, c) { return [core.rule(close, warm, 1, c).net, core.rule(close, warm, 21, c).net, core.hold(close, warm, c).net]; },
  costCoins(nets, k) { return nets[k] === Math.max(...nets) ? 100 : -50; },
  // round 4: buy at the open after good news; ln(C/C_prev) = ln(O/C_prev) + ln(C/O), only the second part is tradable
  gapCoins(r, buy) { return buy ? Math.round(STAKE * (Math.exp(r.day) - 1)) : 0; },
  // round 5: all coins on one stock, or on all of them (the equal-weight index), for the played year
  yearRatio(win, k) {
    const line = k < win.lines.length ? win.lines[k] : win.index, end = line.length - 1;
    return line[end] / line[win.start];
  },
  yearCoins(coins, ratio) { return Math.round(coins * (ratio - 1)); },
  // V6 fixes 1.4: the result of round 5; the average is named once when it was the pick
  yearSay(pick, all, mine, avg, d) {
    const p = (x) => `${x >= 0 ? "+" : "−"}${Math.abs(100 * x).toFixed(1)}%`, c = `${d >= 0 ? "+" : "−"}${Math.abs(d).toLocaleString("en-US")} coins.`;
    return pick ? `Your pick, ${pick}: ${p(mine)}. All ${all}: ${p(avg)}. ${c}` : `All ${all}: ${p(mine)} in the year. ${c}`;
  },
};
if (typeof module !== "undefined") module.exports = core;
if (typeof document === "undefined") return;

// 2- Page helpers
const root = document.querySelector("[data-game]");
if (!root) return;
const $ = (sel, el = root) => el.querySelector(sel);
const play = $("[data-play]"), home = $("[data-start]");
const ROUNDS = [...$("[data-rounds]").content.querySelectorAll("[data-round]")].map((x) => ({ ...x.dataset }));
const SVG = "http://www.w3.org/2000/svg", LETTERS = "ABCDE";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REVEAL = calm ? 0 : 1600, FLASH = 700;
const day = (s) => { const [y, m, d] = s.split("-"); return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`; };
const pct = (x, d = 1) => `${x >= 0 ? "+" : "−"}${Math.abs(100 * x).toFixed(d)}%`;
const signed = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toLocaleString("en-US")}`;
const name = (t) => `${data.names[t] || t} (${t})`;
const wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== ""));
  return e;
}
function sv(tag, attrs, text) {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

// 3- Price charts: 100 dashed, highest and lowest as ticks, end labels at their markers; `draw` lines draw on
function plot({ w, h, n, series, xl, label, fs = w > 560 ? 14 : 13 }) {
  w = Math.max(160, Math.round(w || 340));
  const wide = Math.max(0, ...series.map((x) => (x.end ? String(x.end).length : 0)));
  const L = fs * 2.4 + 8, R = fs * 0.62 * wide + 14, T = fs * 0.8, B = xl.length ? fs * 2.1 : fs * 0.8;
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
  for (const [i, text, anchor] of xl) svg.append(sv("text", { x: X(i).toFixed(1), y: h - fs * 0.4, "text-anchor": anchor }, text));
  const ends = [];
  for (const x of series) {
    const from = x.from || 0, pts = x.v.map((v, k) => `${X(from + k).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
    svg.append(sv("polyline", { points: pts, class: `${x.cls}${x.draw ? " draw" : ""}`, ...(x.draw ? { pathLength: 1 } : {}) }));
    if (!x.end) continue;
    const i = from + x.v.length - 1, v = x.v.at(-1);
    svg.append(sv("circle", { cx: X(i).toFixed(1), cy: Y(v).toFixed(1), r: x.dot || 4.5, class: `${x.cls}${x.draw ? " late" : ""}` }));
    ends.push({ x: X(i) + 8, y: Y(v) + fs * 0.35, text: x.end, cls: `${x.endCls || "end"}${x.draw ? " late" : ""}` });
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
const tall = () => (innerWidth > 640 ? 260 : 196);

// 4- State and the frame of every round: Round n of 5, the coins, the question, the picture, the choices
let data = null, rand, coins = START, gains = [], shown = START, coinOut = null, lastYear = null, now = 0;
function count(to) {  // the coins count up or down to their new value
  const from = shown, t0 = performance.now(), out = coinOut;
  shown = to;
  if (calm || !out) { if (out) out.textContent = `${to.toLocaleString("en-US")} coins`; return; }
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 900), v = Math.round(from + (to - from) * k);
    out.textContent = `${v.toLocaleString("en-US")} coins`;
    if (k < 1 && out.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function earn(n) { coins += n; gains[now] = (gains[now] || 0) + n; count(coins); }  // one gain per round
function frame(i, pic, choices, extra = null) {
  now = i;
  coinOut = el("p", { class: "g-coins-now" }, `${coins.toLocaleString("en-US")} coins`);
  const h = el("h1", { class: "g-ask", id: "g-ask", tabindex: "-1" }, ROUNDS[i].ask.replace("{jump}", extra ?? ""));
  const group = el("div", { class: "g-choices", role: "group", "aria-labelledby": "g-ask" }, ...choices);
  const fb = el("div", { class: "g-fb", "aria-live": "polite" });
  play.replaceChildren(...[el("div", { class: "g-top" }, el("p", { class: "g-where" }, `Round ${i + 1} of 5`), coinOut), h, pic, group, fb].filter(Boolean));
  arrows(group);
  if (play.getBoundingClientRect().top < 0) play.scrollIntoView({ block: "start" });
  (group.querySelector("button:not(:disabled)") || h).focus({ preventScroll: true });
  return { group, fb };
}
function choice(text, onPick, attrs = {}) {
  const b = el("button", { type: "button", class: "btn secondary g-choice", ...attrs }, text);
  b.addEventListener("click", () => onPick(b));
  return b;
}
function arrows(group) {  // arrow keys move between the choices, Enter or Space chooses
  group.addEventListener("keydown", (ev) => {
    const all = [...group.querySelectorAll("button:not(:disabled)")], at = all.indexOf(document.activeElement);
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!k || at < 0) return;
    ev.preventDefault();
    all[(at + k + all.length) % all.length].focus();
  });
}
const lock = (group) => group.querySelectorAll("button").forEach((b) => { b.disabled = true; });
function say(fb, ...kids) { fb.replaceChildren(el("p", { class: "g-say" }, ...kids)); }
function facts(lines) { return el("ul", { class: "g-facts late" }, ...lines.map((x) => el("li", {}, x))); }
// the catch: one sentence in the large serif type, then Next round (or the end after round 5)
async function catchLine(i, fb) {
  await wait(REVEAL);
  const line = el("p", { class: "g-catch", tabindex: "-1" }, ROUNDS[i].catch);
  const last = i === ROUNDS.length - 1;
  fb.append(line);
  if (!last) {
    const next = el("button", { type: "button", class: "btn" }, "Next round");
    next.addEventListener("click", () => PLAY[i + 1](i + 1));
    fb.append(el("p", { class: "g-go" }, next));
  }
  line.focus({ preventScroll: true });
  if (last) { await wait(calm ? 2600 : 2200); final(); }
}

// 5- Round 1: up or down? Three charts, one after the other
function noise(i) {
  const pool = data.noise.pool, picks = core.pick(rand, pool.length, 3).map((k) => pool[k]), marks = [];
  let n = 0, gain = 0;
  const pic = el("div", { class: "g-pic" }), dots = el("div", { class: "g-marks", role: "img" });
  const draw = (r, ok) => {
    const v = r.past, s = [{ v, cls: "a", end: ok === undefined ? v[40].toFixed(1) : null }];
    if (ok !== undefined) s.push({ v: [v[40], r.next], from: 40, cls: ok ? "ok" : "no", end: r.next.toFixed(1), dot: 5.5, draw: true });
    pic.replaceChildren(plot({ w: width(pic), h: tall(), n: 42, series: s, xl: [[0, "40 days ago", "start"], [40, "today", "end"]],
      label: `Price over 40 trading days, from 100 to ${v[40].toFixed(1)}. ${range(v)}${ok === undefined ? "" : ` Tomorrow: ${r.next.toFixed(1)}.`}` }));
  };
  const mark = () => {
    dots.replaceChildren(...[0, 1, 2].map((k) => el("i", { class: k < marks.length ? (marks[k] ? "ok" : "no") : k === marks.length ? "now" : "" }, k < marks.length ? (marks[k] ? "✓" : "✕") : "")));
    dots.setAttribute("aria-label", `Chart ${Math.min(n + 1, 3)} of 3`);
  };
  const call = async (c) => {
    lock(group);
    const r = picks[n], d = core.upCoins(c, r), ok = d > 0, move = r.next / r.past[40] - 1;
    gain += d;
    marks.push(ok);
    earn(d);
    draw(r, ok);
    say(fb, el("span", { class: ok ? "ok" : "no" }, ok ? "✓ Right. " : "✕ Wrong. "), `It closed ${Math.abs(100 * move).toFixed(1)}% ${move >= 0 ? "higher" : "lower"}. ${signed(d)} coins.`);
    n++;
    mark();
    await wait(FLASH);
    if (n < 3) {
      draw(picks[n]);
      fb.replaceChildren();
      group.querySelectorAll("button").forEach((b) => { b.disabled = false; });
      group.querySelector("button").focus({ preventScroll: true });
      return;
    }
    say(fb, `${marks.filter(Boolean).length} of 3 right: ${signed(gain)} coins.`);
    fb.append(facts(picks.map((x) => `${name(x.t)}, ${day(x.d)}: the next day ${pct(x.next / x.past[40] - 1)}.`)));
    catchLine(i, fb);
  };
  const { group, fb } = frame(i, pic, [choice("Higher", () => call("up")), choice("Lower", () => call("down"))]);
  group.classList.add("two");
  play.querySelector(".g-top").insertBefore(dots, coinOut);
  mark();
  draw(picks[0]);
}

// 6- Round 2: the calm pair. Four lines of one basket; the second tap answers
function mix(i) {
  const win = data.mix.pool[Math.floor(rand() * data.mix.pool.length)], idx = core.pick(rand, win.t.length, 4).sort((a, b) => a - b);
  const n = win.lines[0].length, chosen = [];
  const cards = idx.map((k, j) => {
    const b = choice(el("span", { class: "g-name" }, `Stock ${LETTERS[j]}`), () => tap(j), { class: "g-card", "aria-pressed": "false" });
    b.append(el("span", { class: "g-mini" }));
    return b;
  });
  const tap = (j) => {
    const at = chosen.indexOf(j);
    if (at >= 0) chosen.splice(at, 1); else chosen.push(j);
    cards.forEach((c, m) => c.setAttribute("aria-pressed", String(chosen.includes(m))));
    if (chosen.length === 2) answer();
  };
  const { group, fb } = frame(i, null, cards);
  group.classList.add("cards");
  cards.forEach((c, j) => {
    const box = $(".g-mini", c), v = win.lines[idx[j]];
    box.append(plot({ w: width(box), h: innerWidth > 640 ? 92 : 74, n, fs: 12, series: [{ v, cls: "a" }], xl: [],
      label: `Stock ${LETTERS[j]}, one year: from 100 to ${Math.round(v.at(-1))}. ${range(v)}` }));
  });
  const answer = () => {
    lock(group);
    const pair = chosen.map((j) => idx[j]), all = core.pairs(win.cov, idx), d = core.pairCoins(win.cov, idx, pair);
    const mine = core.pairVol(win.cov, pair[0], pair[1]), best = all[0], letter = (k) => LETTERS[idx.indexOf(k)];
    earn(d);
    cards.forEach((c, j) => {
      const k = idx[j], calmest = best.pair.includes(k);
      c.classList.toggle("best", calmest);
      $(".g-name", c).textContent = `${LETTERS[j]}: ${win.t[k]}`;
      c.append(el("span", { class: "g-swing late" }, `Swing ${Math.round(100 * core.swing(win.cov, k))}%${calmest ? " · calmest pair" : ""}`));
    });
    say(fb, `Your pair swung ${Math.round(100 * mine)}% over the year. The calmest pair, ${letter(best.pair[0])} and ${letter(best.pair[1])}, swung ${Math.round(100 * best.vol)}%. ${signed(d)} coins.`);
    fb.append(facts([...idx.map((k, j) => `${LETTERS[j]}: ${name(win.t[k])}, ${win.s[k]}.`), `One year, ${day(win.from)} to ${day(win.to)}.`]));
    catchLine(i, fb);
  };
}

// 7- Round 3: every trade costs. One rule at three speeds; three bars grow side by side
function costs(i) {
  const win = data.costs.pool[Math.floor(rand() * data.costs.pool.length)], c = data.costs.cost_bp / 1e4, warm = data.costs.warm;
  const close = win.close, price = close.slice(warm).map((v) => (100 * v) / close[warm]), n = price.length;
  const names = ["Every day", "Once a month", "Buy once"];
  const pic = el("div", { class: "g-pic" });
  const pickSpeed = (k) => {
    lock(group);
    const nets = core.speeds(close, warm, c), d = core.costCoins(nets, k), best = nets.indexOf(Math.max(...nets));
    earn(d);
    pic.replaceChildren(bars(nets, k, best));
    say(fb, `You kept ${pct(nets[k])}. ${k === best ? "The best of the three." : `${names[best]} kept ${pct(nets[best])}.`} ${signed(d)} coins.`);
    fb.append(facts([`${name(win.t)}, ${day(win.from)} to ${day(win.to)}. The rule owns the stock while it is above its ${warm}-day average; every trade costs ${(100 * c).toFixed(1)}%.`]));
    catchLine(i, fb);
  };
  const bars = (nets, k, best) => {
    const w = Math.max(280, width(pic)), h = 3 * 46 + 8, lo = Math.min(0, ...nets), hi = Math.max(0, ...nets), L = innerWidth > 640 ? 150 : 112, R = 104;
    const X = (v) => L + ((v - lo) / ((hi - lo) || 1)) * (w - L - R);
    const svg = sv("svg", { viewBox: `0 0 ${w} ${h}`, role: "img", class: "g-plot g-bars",
      "aria-label": nets.map((v, j) => `${names[j]}: ${pct(v)}${j === k ? ", yours" : ""}`).join("; ") });
    svg.style.fontSize = `${innerWidth > 640 ? 14 : 13}px`;
    svg.append(sv("path", { d: `M${X(0).toFixed(1)} 0V${h}`, class: "base" }));
    nets.forEach((v, j) => {
      const y = 8 + j * 46, x0 = X(Math.min(0, v)), x1 = X(Math.max(0, v));
      svg.append(sv("text", { x: L - 10, y: y + 20, "text-anchor": "end", class: j === k ? "end" : "" }, `${names[j]}${j === k ? " (yours)" : ""}`));
      svg.append(sv("rect", { x: x0.toFixed(1), y, width: Math.max(1, x1 - x0).toFixed(1), height: 28, rx: 4, class: `bar grow ${v < 0 ? "neg" : ""} ${j === best ? "best" : ""}` }));
      svg.append(sv("text", { x: (x1 + 8).toFixed(1), y: y + 20, class: "end late" }, `${pct(v)}${j === best ? " best" : ""}`));
    });
    return svg;
  };
  const { group, fb } = frame(i, pic, names.map((x, k) => choice(x, () => pickSpeed(k))));
  group.classList.add("three");
  pic.replaceChildren(plot({ w: width(pic), h: tall(), n, series: [{ v: price, cls: "a", end: price.at(-1).toFixed(1) }],
    xl: [[0, "a year ago", "start"], [n - 1, "today", "end"]], label: `The stock over one year, from 100 to ${price.at(-1).toFixed(1)}. ${range(price)}` }));
}

// 8- Round 4: news at night. Buy at the open, or stay out; the stake is 500 coins
function gap(i) {
  const pool = data.gap.pool.filter((x) => x.gap > 0), r = pool[Math.floor(rand() * pool.length)], open = 100 * Math.exp(r.gap);
  const pic = el("div", { class: "g-pic" });
  const draw = (buy) => {
    const s = [{ v: [100, open], cls: "jump", end: open.toFixed(1) }];
    let label = `Yesterday's close 100, this morning's open ${open.toFixed(1)}.`;
    if (buy !== undefined) {
      const close = open * Math.exp(r.day);
      s.push({ v: [open, close], from: 1, cls: buy ? (close >= open ? "ok" : "no") : "a", end: close.toFixed(1), dot: 5.5, draw: true });
      label += ` Tonight's close ${close.toFixed(1)}.`;
    }
    pic.replaceChildren(plot({ w: width(pic), h: tall(), n: 3, series: s, label,
      xl: [[0, "yesterday, close", "start"], [1, "today, open", "middle"], [2, "today, close", "end"]] }));
  };
  const decide = (buy) => {
    lock(group);
    const d = core.gapCoins(r, buy), x = Math.exp(r.day) - 1;
    earn(d);
    draw(buy);
    say(fb, `After the open it ${x >= 0 ? "rose" : "fell"} ${Math.abs(100 * x).toFixed(1)}%. `, buy ? `On 500 coins: ${signed(d)} coins.` : "You stayed out: no change.");
    fb.append(facts([`${name(r.t)}, ${day(r.d)}: it opened ${pct(Math.exp(r.gap) - 1)}, then moved ${pct(x)} to the close.`]));
    catchLine(i, fb);
  };
  const { group, fb } = frame(i, pic, [choice("Buy at the open", () => decide(true)), choice("Stay out", () => decide(false))], String(Math.round(100 * (Math.exp(r.gap) - 1))));
  group.classList.add("two");
  draw();
}

// 9- Round 5: beat the average. One stock or all of them, for one year, with all your coins
function year(i) {
  const win = data.year.pool[Math.floor(rand() * data.year.pool.length)], n = win.lines[0].length, s0 = win.start, all = data.meta.members;
  const lines = win.lines.map((l) => l.map((v) => (100 * v) / l[s0])), index = win.index.map((v) => (100 * v) / win.index[s0]);
  const pic = el("div", { class: "g-pic" });
  lastYear = win;
  const draw = (k) => {
    const s = lines.map((v, j) => ({ v: v.slice(0, s0 + 1), cls: "c", end: LETTERS[j], endCls: "end faint", dot: 3 }));
    let label = `Five stocks over the year before, each 100 on the starting day. ${range(lines.flatMap((v) => v.slice(0, s0 + 1)))}`;
    if (k !== undefined) {
      lines.forEach((v, j) => {
        s[j] = { v: v.slice(0, s0 + 1), cls: "c", dot: 0 };
        s.push({ v: v.slice(s0), from: s0, cls: j === k ? "you" : "c", end: `${win.t[j]} ${Math.round(v.at(-1))}`, endCls: j === k ? "end" : "end faint", draw: true, dot: 3 });
      });
      s.push({ v: index.slice(s0), from: s0, cls: k === lines.length ? "you" : "a", end: `All ${all} ${Math.round(index.at(-1))}`, draw: true });
      label = `The played year, 100 at the start: ${win.t.map((t, j) => `${t} ${Math.round(lines[j].at(-1))}`).join(", ")}, all ${all} ${Math.round(index.at(-1))}.`;
    }
    pic.replaceChildren(plot({ w: width(pic), h: tall(), n, series: s, label,
      xl: [[0, "a year before", "start"], [s0, "start", k === undefined ? "end" : "middle"], ...(k === undefined ? [] : [[n - 1, "a year later", "end"]])] }));
  };
  const pickOne = (k) => {
    lock(group);
    const ratio = core.yearRatio(win, k), d = core.yearCoins(coins, ratio), avg = core.yearRatio(win, lines.length) - 1;
    earn(d);
    draw(k);
    say(fb, core.yearSay(k < lines.length ? win.t[k] : null, all, ratio - 1, avg, d));
    fb.append(facts([`${win.t.map((t, j) => `${LETTERS[j]}: ${name(t)}`).join(" · ")}. The year ran from ${day(win.from)} to ${day(win.to)}.`]));
    catchLine(i, fb);
  };
  const { group, fb } = frame(i, pic, [...LETTERS.split("").map((x, k) => choice(`Stock ${x}`, () => pickOne(k))), choice(`All ${all}`, () => pickOne(lines.length))]);
  group.classList.add("six");
  draw();
}

// 10- Start, the end, again
const PLAY = [noise, mix, costs, gap, year];
function final() {
  const held = Math.round(START * core.yearRatio(lastYear, lastYear.lines.length)), h = el("h1", { class: "g-result", tabindex: "-1" }, `You end with ${coins.toLocaleString("en-US")} coins`);
  const link = $("[data-end]").content.firstElementChild.cloneNode(true), again = el("button", { type: "button", class: "btn" }, "Play again");
  again.addEventListener("click", go);
  play.replaceChildren(h,
    el("p", { class: "g-lede" }, `A player who bought all ${data.meta.members} stocks and waited out the last round's year: ${held.toLocaleString("en-US")} coins.`),
    el("ol", { class: "g-rows" }, ...ROUNDS.map((r, k) => el("li", {}, el("b", {}, `${signed(gains[k])}`), el("span", {}, r.catch)))),
    el("p", { class: "g-go" }, again, link));
  if (play.getBoundingClientRect().top < 0) play.scrollIntoView({ block: "start" });
  h.focus({ preventScroll: true });
}
function go() {
  rand = core.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  coins = START;
  shown = START;
  gains = [];
  PLAY[0](0);
}
function begin() {
  home.hidden = true;
  play.hidden = false;
  if (data) { go(); return; }
  const note = el("p", { class: "g-wait", tabindex: "-1" }, "Loading the prices…");
  play.replaceChildren(note);
  note.focus({ preventScroll: true });
  fetch(root.dataset.src).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => { data = d; go(); })
    .catch(() => { note.textContent = "The data did not load. Reload the page to try again."; });
}
$("[data-begin]").addEventListener("click", begin);
})();
