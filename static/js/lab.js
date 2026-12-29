// Grid lab for decision-lab: value iteration and Q-learning in the browser.
// The planner follows the Python package step for step; tests/test_lab_js.py checks it against results/lab_world.json.

// 1- World
const ACTIONS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const NAMES = ["right", "up", "left", "down"];
const key = (x, y) => `${x},${y}`;

function makeWorld(w) {
  const walls = new Set(w.walls.map(([x, y]) => key(x, y)));
  const pits = new Map(w.pits.map(([x, y, pen]) => [key(x, y), pen]));
  const states = [];
  for (let x = 0; x < w.cols; x++) for (let y = 0; y < w.rows; y++) if (!walls.has(key(x, y))) states.push([x, y]);
  const world = { ...w, walls, pits, states, goalKey: key(...w.goal) };
  world.T = buildT(world);
  return world;
}

function R(world, k) {
  if (k === world.goalKey) return world.goal_reward + world.step_reward;
  return world.step_reward + (world.pits.get(k) || 0);
}

function go(world, x, y, a) {
  const nx = x + ACTIONS[a][0], ny = y + ACTIONS[a][1];
  const inside = nx >= 0 && ny >= 0 && nx < world.cols && ny < world.rows && !world.walls.has(key(nx, ny));
  return inside ? key(nx, ny) : key(x, y);
}

const turn = (a, d) => (((a + d) % 4) + 4) % 4;

// moves merge in the same order as the Python dict: success, slip right, slip left, stay
function buildT(world) {
  const n = world.noise, T = new Map();
  for (const [x, y] of world.states) {
    const row = [];
    for (let a = 0; a < 4; a++) {
      const out = new Map();
      for (const [p, nxt] of [[n.success, go(world, x, y, a)], [n.slip_right, go(world, x, y, turn(a, -1))],
        [n.slip_left, go(world, x, y, turn(a, 1))], [n.stay, key(x, y)]]) {
        if (p > 0) out.set(nxt, (out.get(nxt) || 0) + p);
      }
      row.push([...out].map(([s1, p]) => [p, s1]));
    }
    T.set(key(x, y), row);
  }
  return T;
}

// 2- Planning: in-place sweeps in sorted order, stop at epsilon (1 - gamma) / gamma
function valueIteration(world, epsilon = 0.001, maxSweeps = 10000) {
  const U = new Map(world.states.map(([x, y]) => [key(x, y), 0]));
  const g = world.gamma, limit = g < 1 ? (epsilon * (1 - g)) / g : epsilon;
  for (let sweep = 1; sweep <= maxSweeps; sweep++) {
    let delta = 0;
    for (const [x, y] of world.states) {
      const s = key(x, y), old = U.get(s);
      if (s === world.goalKey) U.set(s, R(world, s));
      else U.set(s, Math.max(...world.T.get(s).map((moves) => q(world, U, moves))));
      delta = Math.max(delta, Math.abs(U.get(s) - old));
    }
    if (delta <= limit) return { U, sweeps: sweep };
  }
  return { U, sweeps: maxSweeps };
}

function q(world, U, moves) {
  let total = 0;
  for (const [p, s1] of moves) total += p * (R(world, s1) + world.gamma * U.get(s1));
  return total;
}

function bestPolicy(world, U) {
  const policy = new Map();
  for (const [x, y] of world.states) {
    const s = key(x, y);
    if (s === world.goalKey) { policy.set(s, null); continue; }
    let best = 0, bestQ = -Infinity;
    world.T.get(s).forEach((moves, a) => { const v = q(world, U, moves); if (v > bestQ) { best = a; bestQ = v; } });
    policy.set(s, best);
  }
  return policy;
}

// 3- Exact measures of a policy: expected steps to the goal, chance of a pit
function reachable(world, policy) {
  const seen = new Set(), todo = [key(...world.start)];
  while (todo.length) {
    const s = todo.pop();
    if (seen.has(s)) continue;
    seen.add(s);
    if (s === world.goalKey || policy.get(s) == null) continue;
    for (const [p, s1] of world.T.get(s)[policy.get(s)]) if (p > 0) todo.push(s1);
  }
  return seen;
}

function arrives(world, policy) {
  const seen = reachable(world, policy), good = new Set([world.goalKey]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [x, y] of world.states) {
      const s = key(x, y), a = policy.get(s);
      if (good.has(s) || a == null) continue;
      if (world.T.get(s)[a].some(([p, s1]) => p > 0 && good.has(s1))) { good.add(s); grew = true; }
    }
  }
  return [...seen].every((s) => good.has(s));
}

function solve(world, policy, base, fixed) {
  const cells = [...reachable(world, policy)].sort(), v = new Map();
  for (const [x, y] of world.states) v.set(key(x, y), fixed.has(key(x, y)) ? fixed.get(key(x, y)) : 0);
  for (let i = 0; i < 200000; i++) {
    let delta = 0;
    for (const s of cells) {
      if (fixed.has(s) || policy.get(s) == null) continue;
      let next = base;
      for (const [p, s1] of world.T.get(s)[policy.get(s)]) next += p * v.get(s1);
      delta = Math.max(delta, Math.abs(next - v.get(s)));
      v.set(s, next);
    }
    if (delta < 1e-10) break;
  }
  return v.get(key(...world.start));
}

function expectedSteps(world, policy) {
  if (!arrives(world, policy)) return Infinity;
  return solve(world, policy, 1, new Map([[world.goalKey, 0]]));
}

function pitChance(world, policy) {
  const fixed = new Map([[world.goalKey, 0]]);
  for (const k of world.pits.keys()) fixed.set(k, 1);
  return solve(world, policy, 0, fixed);
}

// 4- Learning: GLIE exploration, alpha(n) = 60 / (59 + n), R+ = 10, the goal's value stored
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sample(moves, r) {
  let acc = 0;
  for (const [p, s1] of moves) { acc += p; if (r < acc) return s1; }
  return moves[moves.length - 1][1];
}

function learner(world, seed = 1) {
  const Q = new Map(), N = new Map(), random = rng(seed);
  const get = (m, s, a) => m.get(`${s}|${a}`) || 0;
  const agent = { Q, episode: 0, moves: 0, random };
  agent.episodeRun = (maxSteps = 1000) => {
    agent.episode += 1;
    const eps = 1 / agent.episode;
    let s = key(...world.start), prev = null, a = null, r = 0, steps = 0;
    for (;;) {
      const r1 = R(world, s), terminal = s === world.goalKey;
      if (terminal) Q.set(`${s}|null`, r1);
      if (prev !== null) {
        const k = `${prev}|${a}`, n = (N.get(k) || 0) + 1;
        N.set(k, n);
        const next = terminal ? get(Q, s, null) : Math.max(...[0, 1, 2, 3].map((b) => get(Q, s, b)));
        Q.set(k, get(Q, prev, a) + (60 / (59 + n)) * (r + world.gamma * next - get(Q, prev, a)));
      }
      if (terminal || steps >= maxSteps) break;
      let best = 0, bestV = -Infinity;
      for (let b = 0; b < 4; b++) { const v = random() < eps ? 10 : get(Q, s, b); if (v > bestV) { best = b; bestV = v; } }
      prev = s; a = best; r = r1;
      s = sample(world.T.get(s)[a], random());
      steps += 1;
    }
    agent.moves += steps;
    return steps;
  };
  agent.policy = () => {
    const out = new Map();
    for (const [x, y] of world.states) {
      const s = key(x, y);
      if (s === world.goalKey) { out.set(s, null); continue; }
      let best = 0, bestV = -Infinity;
      for (let b = 0; b < 4; b++) { const v = get(Q, s, b); if (v > bestV) { best = b; bestV = v; } }
      out.set(s, best);
    }
    return out;
  };
  agent.values = () => {
    const out = new Map();
    for (const [x, y] of world.states) {
      const s = key(x, y);
      out.set(s, s === world.goalKey ? R(world, s) : Math.max(...[0, 1, 2, 3].map((b) => get(Q, s, b))));
    }
    return out;
  };
  return agent;
}

const MAX_EPISODES = 300;
const core = { makeWorld, valueIteration, bestPolicy, expectedSteps, pitChance, learner, NAMES, key };
if (typeof module !== "undefined") module.exports = core;

// 5- The page
if (typeof document !== "undefined") {
  const box = document.querySelector('[data-demo="gridlab"]');
  const start = () => fetch(box.dataset.src).then((r) => r.json()).then((data) => mount(box, data.world));
  // the lab starts when it comes near the screen
  if (box && "IntersectionObserver" in window) {
    const near = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { near.disconnect(); start(); } }, { rootMargin: "600px 0px" });
    near.observe(box);
  } else if (box) start();
}

function el(tag, attrs = {}, text = "") {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text) node.textContent = text;
  return node;
}

function seg(label, options, current, onPick) {
  const field = el("div", { class: "field" });
  const id = `l-${label.replace(/\W+/g, "-").toLowerCase()}`;
  field.append(el("span", { class: "label", id }, label));
  const group = el("div", { class: "seg", role: "group", "aria-labelledby": id });
  for (const [value, text] of options) {
    const b = el("button", { type: "button", "aria-pressed": String(value === current) }, text);
    b.addEventListener("click", () => {
      group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      onPick(value);
    });
    group.append(b);
  }
  field.append(group);
  return field;
}

function mount(box, original) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = box.querySelector(".stage");
  stage.textContent = "";
  const state = { fail: 1 - original.noise.success, slide: false, gamma: original.gamma, walls: original.walls.map((w) => [...w]),
    pits: original.pits.map((p) => [...p]), show: "plan", busy: false, learned: null };

  // 5a- controls
  const controls = el("div", { class: "controls" });
  const failField = el("div", { class: "field" });
  const failLabel = el("label", { class: "label", for: "lab-fail" });
  const fail = el("input", { type: "range", id: "lab-fail", min: "0", max: "40", step: "5", value: String(Math.round(state.fail * 100)) });
  failField.append(failLabel, fail);
  controls.append(failField,
    seg("When a move fails, the agent", [[false, "stays"], [true, "slides sideways"]], state.slide, (v) => { state.slide = v; replan(); }),
    seg("Discount γ", [[0.5, "0.5"], [0.9, "0.9"], [0.99, "0.99"]], state.gamma, (v) => { state.gamma = v; replan(); }));
  const actions = el("p", { class: "actions" });
  const runBtn = el("button", { type: "button", class: "btn" }, "Run the agent");
  const learnBtn = el("button", { type: "button", class: "btn secondary" }, "Let it learn");
  const resetBtn = el("button", { type: "button", class: "btn secondary" }, "Reset");
  actions.append(runBtn, learnBtn, resetBtn);

  // 5b- board: one tab stop, arrow keys move, Enter or Space edits
  const wrapBoard = el("div", { class: "lab-board-wrap" });
  const board = el("div", { class: "lab-board", role: "group", "aria-label": `Grid world, ${original.cols} by ${original.rows}. Arrow keys move, Enter adds a wall, a pit, or clears.` });
  board.style.setProperty("--cols", original.cols);
  const cells = new Map();
  for (let y = original.rows - 1; y >= 0; y--) {
    for (let x = 0; x < original.cols; x++) {
      const b = el("button", { type: "button", class: "cell", tabindex: x === 0 && y === 0 ? "0" : "-1" });
      b.dataset.x = x; b.dataset.y = y;
      b.append(el("span", { class: "arrow", "aria-hidden": "true" }));
      b.addEventListener("click", () => edit(x, y));
      board.append(b);
      cells.set(key(x, y), b);
    }
  }
  board.addEventListener("keydown", (e) => {
    const b = e.target.closest(".cell");
    if (!b) return;
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = cells.get(key(+b.dataset.x + d[0], +b.dataset.y + d[1]));
    if (next) { b.tabIndex = -1; next.tabIndex = 0; next.focus(); }
  });
  const agentDot = el("span", { class: "lab-agent", "aria-hidden": "true" });
  board.append(agentDot);
  wrapBoard.append(board);

  // 5c- readout
  const side = el("div", { class: "lab-side" });
  const view = seg("Board shows", [["plan", "planner"], ["learn", "learner"]], "plan", (v) => { state.show = v; draw(); });
  const viewLearn = view.querySelectorAll("button")[1];
  viewLearn.disabled = true;
  const stats = el("dl", { class: "stats" });
  const status = el("p", { class: "verdict", role: "status" });
  const key_ = el("p", { class: "lab-key small muted" });
  key_.innerHTML = '<span><i class="k-wall"></i>wall</span><span><i class="k-pit"></i>pit, −100</span><span><i class="k-trail"></i>last run</span>';
  const curve = el("figure", { class: "lab-curve", hidden: "" });
  curve.innerHTML = '<figcaption class="small muted">Expected steps of the learner\'s route, by episode. Dashed: the planner.</figcaption>';
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 300 90");
  svg.setAttribute("aria-hidden", "true");
  curve.prepend(svg);
  side.append(view, stats, status, curve, key_);
  let learnSeed = 0;

  const two = el("div", { class: "lab" });
  two.append(wrapBoard, side);
  stage.append(controls, actions, two);

  let world, plan, trail = new Set();

  function noise() {
    const f = state.fail;
    return state.slide ? { success: 1 - f, slip_right: f / 2, slip_left: f / 2, stay: 0 } : { success: 1 - f, slip_right: 0, slip_left: 0, stay: f };
  }

  function replan() {
    failLabel.textContent = `A move fails: ${Math.round(state.fail * 100)}%`;
    world = makeWorld({ ...original, gamma: state.gamma, noise: noise(), walls: state.walls, pits: state.pits });
    const { U, sweeps } = valueIteration(world, 1e-9);
    const policy = bestPolicy(world, U);
    plan = { U, policy, sweeps, steps: expectedSteps(world, policy), pit: pitChance(world, policy) };
    state.learned = null;
    viewLearn.disabled = true;
    if (state.show === "learn") view.querySelector("button").click();
    trail = new Set();
    curve.hidden = true;
    draw();
    say(plan.steps === Infinity ? "The planner finds no way to the goal." :
      `Planner: ${fmt(plan.steps)} expected steps, ${pct(plan.pit)} chance of a pit.`);
  }

  const fmt = (v) => (v === Infinity ? "never" : v.toFixed(1));
  const pct = (v) => `${Math.round(v * 100)}%`;
  const say = (text) => { status.textContent = text; };

  function draw() {
    const shown = state.show === "learn" && state.learned ? state.learned : plan;
    const vals = [...shown.U.values()].filter(Number.isFinite);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    for (const [k, b] of cells) {
      const [x, y] = k.split(",").map(Number);
      const wall = world.walls.has(k), pit = world.pits.has(k), goal = k === world.goalKey, start = x === world.start[0] && y === world.start[1];
      const v = wall ? 0 : (shown.U.get(k) - lo) / (hi - lo || 1), shade = 0.06 + 0.8 * Math.pow(v, 1.6);
      b.className = "cell" + (wall ? " wall" : "") + (pit ? " pit" : "") + (goal ? " goal" : "") + (start ? " start" : "") + (trail.has(k) ? " trail" : "") + (shade > 0.7 ? " hot" : "");
      const a = wall || goal ? null : shown.policy.get(k);
      b.querySelector(".arrow").dataset.a = a == null ? "" : NAMES[a];
      b.style.setProperty("--v", shade.toFixed(3));
      const what = wall ? "wall" : pit ? "pit" : goal ? "goal" : start ? "start" : "open";
      b.setAttribute("aria-label", `Column ${x + 1}, row ${y + 1}: ${what}${a == null ? "" : `, best move ${NAMES[a]}`}`);
      b.disabled = state.busy;
    }
    const rows = state.show === "learn" && state.learned
      ? [["Episodes", state.learned.episodes], ["Moves of experience", state.learned.moves.toLocaleString("en")], ["Expected steps", fmt(state.learned.steps)]]
      : [["Expected steps", fmt(plan.steps)], ["Chance of a pit", pct(plan.pit)], ["Sweeps", plan.sweeps]];
    stats.replaceChildren(...rows.map(([dt, dd]) => { const d = el("div"); d.append(el("dt", {}, dt), el("dd", {}, String(dd))); return d; }));
    placeAgent(...world.start);
  }

  function edit(x, y) {
    if (state.busy || (x === world.start[0] && y === world.start[1]) || key(x, y) === world.goalKey) return;
    const k = key(x, y);
    const isWall = state.walls.findIndex(([a, b]) => key(a, b) === k), isPit = state.pits.findIndex(([a, b]) => key(a, b) === k);
    if (isWall >= 0) { state.walls.splice(isWall, 1); state.pits.push([x, y, -100]); }
    else if (isPit >= 0) state.pits.splice(isPit, 1);
    else state.walls.push([x, y]);
    replan();
    cells.get(k).focus();
  }

  function placeAgent(x, y) {
    agentDot.style.setProperty("--x", x);
    agentDot.style.setProperty("--y", world.rows - 1 - y);
  }

  const wait = (ms) => new Promise((done) => setTimeout(done, calm ? 0 : ms));

  function lock(on) {
    state.busy = on;
    [runBtn, learnBtn, resetBtn, fail].forEach((b) => { b.disabled = on; });
    box.querySelectorAll(".seg button").forEach((b) => { b.disabled = on || (b === viewLearn && !state.learned); });
    cells.forEach((b) => { b.disabled = on; });
  }

  // 5d- run: sampled moves with the current slips
  runBtn.addEventListener("click", async () => {
    const shown = state.show === "learn" && state.learned ? state.learned : plan;
    if (shown.steps === Infinity) { say("This policy never reaches the goal, so there is nothing to run."); return; }
    lock(true);
    const random = rng(Date.now() % 100000);
    let s = key(...world.start), steps = 0, pits = 0;
    trail = new Set([s]);
    draw();
    while (s !== world.goalKey && steps < 300) {
      s = sample(world.T.get(s)[shown.policy.get(s)], random());
      steps += 1;
      if (world.pits.has(s)) pits += 1;
      trail.add(s);
      cells.get(s).classList.add("trail");
      placeAgent(...s.split(",").map(Number));
      await wait(110);
    }
    lock(false);
    draw();
    placeAgent(...s.split(",").map(Number));
    say(s === world.goalKey ? `Arrived in ${steps} steps${pits ? `, stepped on a pit ${pits} ${pits === 1 ? "time" : "times"}` : ", no pit"}. Expected: ${fmt(shown.steps)}.`
      : `Stopped after ${steps} steps.`);
  });

  // 5e- learn: episodes until the greedy policy matches the planner, measured exactly
  learnBtn.addEventListener("click", async () => {
    if (plan.steps === Infinity) { say("The goal cannot be reached, so there is nothing to learn."); return; }
    lock(true);
    learnSeed += 1;
    const agent = learner(world, learnSeed), history = [];
    viewLearn.disabled = false;
    if (state.show !== "learn") viewLearn.click();
    curve.hidden = false;
    let match = null, pit = 0;
    for (let ep = 1; ep <= MAX_EPISODES; ep++) {
      agent.episodeRun();
      const policy = agent.policy(), steps = expectedSteps(world, policy);
      pit = pitChance(world, policy);
      history.push(steps);
      state.learned = { U: agent.values(), policy, steps, episodes: ep, moves: agent.moves };
      if (Math.abs(steps - plan.steps) < 1e-6 && Math.abs(pit - plan.pit) < 1e-9) { match = ep; break; }
      if (ep % 2 === 0 && !calm) { draw(); sketch(history); say(`Learning: episode ${ep}`); await wait(30); }
    }
    lock(false);
    draw();
    sketch(history);
    viewLearn.disabled = false;
    const moves = agent.moves.toLocaleString("en");
    say(match ? `Matched the planner after ${match} episodes, ${moves} moves of trial and error. The planner needed the model instead.`
      : `After ${MAX_EPISODES} episodes: ${fmt(state.learned.steps)} expected steps and ${pct(pit)} pit chance, against the planner's ${fmt(plan.steps)} and ${pct(plan.pit)}. Slippery worlds have many near-best routes.`);
  });

  function sketch(history) {
    const finite = history.filter(Number.isFinite), top = Math.max(plan.steps * 2.5, ...finite.slice(-5)), n = Math.max(history.length, 40);
    const x = (i) => 4 + (i / (n - 1)) * 292, y = (v) => 84 - (Math.min(Number.isFinite(v) ? v : top, top) / top) * 70;
    const d = history.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
    svg.innerHTML = `<text x="6" y="26">never arrives</text><path class="ref" d="M4 ${y(plan.steps).toFixed(1)}H296"/>` +
      `<path class="l-accent" d="${d}"/><text x="6" y="${(y(plan.steps) + 12).toFixed(1)}">planner</text>`;
  }

  resetBtn.addEventListener("click", () => {
    state.walls = original.walls.map((w) => [...w]);
    state.pits = original.pits.map((p) => [...p]);
    replan();
  });
  fail.addEventListener("input", () => { state.fail = +fail.value / 100; replan(); });
  replan();
}
