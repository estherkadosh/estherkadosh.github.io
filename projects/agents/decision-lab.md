# Decision Lab

Address: https://www.estherkadosh.com/projects/agents/decision-lab
Published: December 2026
Topic: AI agents
Author: Esther Kadosh

A small test world for decisions. It measures what a wrong assumption costs an agent, and what it costs to learn with no map at all.

**In short.** A wrong model of its world costs an agent ten times the risk. On a grid where three steps in ten slide sideways, a planner that assumes no slips steps on a pit in 63% of its walks. A planner that knows the slip rate: 6%. The chances are solved exactly, on small grids with chosen rewards.

*Two routes to the star. The blue agent thinks the floor is dry and walks right beside the pits.*

## What I built

- Small worlds on a grid, with a start, a goal, pits and moves that can fail.
- Two planners with the same map. One knows that the floor is slippery, the other thinks it is dry.
- A learner with no map, which improves only by trial and error.
- Exact calculations of the risk, instead of averages over lucky and unlucky runs.

## Background

Every plan rests on a picture of the world. A navigation app assumes that the road is open. A delivery robot assumes that the floor is dry. When the picture is wrong, the plan still looks perfect, until something falls into a hole.

There are two classic ways to choose a route. Planning is like reading a map before the trip. It is quick, but only as good as the map. Learning is like walking without a map and remembering what hurt. It is slow, but it needs no map.

This project puts a price on both.

## How it works

1. **Build**A grid with a row of pits along the shortest way to the goal.
2. **Plan**One agent knows how often a step slides sideways. The other assumes that it never happens.
3. **Learn**In a second world, an agent without a map tries, fails and improves.
4. **Compare**For every route, the chance of stepping on a pit is calculated exactly.

## What came out

- **63%** Risk of a pit, for the agent that thinks the floor is dry; When 3 steps in 10 slide sideways.
- **6%** For the agent that knows; The same floor, a longer and safer route.
- **3,678** Steps of trial and error; What the learner needs before it matches a planner.

Knowing that the floor is slippery cuts the risk

*Shortcut world, eight pits along the shortest path. Exact chance of stepping on a pit before the goal, by slip rate.*

How to read the chart: the further right, the more slippery the floor. The gap between the lines is the price of the wrong assumption.

## What it means

Before trusting a plan, ask which assumption it rests on. Here a small error cost nothing, and a larger one made the risk ten times higher.

## Words on this page

- **Agent** Here, the program that walks through the grid and chooses each step.
- **Model** Here, a picture of how the world reacts to each step.
- **Planner** An agent that works out its route from the map before it moves.
- **Value iteration** A way to plan. It works out, square by square, how good it is to stand there.
- **Q-learning** A way to learn from trial and error, without a map.
- **Reinforcement learning** Learning from rewards and penalties. Q-learning is one example.
- **Slip rate** How often a step slides to the side.

## The full analysis: method, tests, limits and sources

**The question.** What does a wrong model cost an agent? When three steps in ten slide sideways, an agent that thinks the floor is dry steps on a pit in 63% of its walks. One that knows better: 6%.

### Results in numbers

Two planners cross the same shortcut beside a row of pits. One knows how often a move slides sideways, the other assumes it never does.

- **63% → 6%** Chance of a pit, wrong model → right model; 30% slip rate. Exact from the transition model, not sampled.
- **36 episodes** For the learner to match the planner; Median of 20 seeds, about 3,678 moves of trial and error. γ = 0.9, p = 0.8.
- **22.53 vs 22.50** Sampled steps against the exact answer; 10,000 runs. The exact answer is 18 moves ÷ 0.8.

### What to remember

A model's errors are free until they are not. The wrong plan costs nothing at 5% slips, and 216 points a run at 40%.

### So what

- Before trusting a plan, ask which assumption it rests on and how often that assumption fails.
- Measure the price of an assumption across its whole range, not at one point.
- Learning from experience removes the model risk, but here it costs about 3,678 moves of trial and error.

### Why it matters

Every agent that plans uses a model of what its actions do. When the model is wrong, the plan can look perfect and still fail.

Learning without a model avoids that risk, but pays in experience. This exhibit measures both prices on the same worlds.

### How it works

Two agents plan a route over a grid. One uses the true chance that a step slides sideways, the other assumes it never happens. Both then walk the same slippery floor. A third agent has no model at all and learns by trial and error.

*From a world to a measured policy*

### Abstract

What does an agent pay for a wrong model of its world? Value iteration plans with a model and Q-learning learns without one. Each policy's expected steps and pit chance are solved exactly, without sampling. At a 30% slip rate, a planner that ignores slips steps on a pit 63% of the time, against 6% for one that knows. The worlds are small and the rewards are chosen, so the numbers describe these grids only.

### Method

The world is a grid. A move goes where intended with probability p and slides sideways otherwise. Value iteration solves the Bellman equation:

$$ V(s) = \max_{a} \sum_{s'} P(s' \mid s, a) \left[ r(s, a, s') + \gamma V(s') \right] $$

V(s) is the value of a cell, P the transition model, r the reward and γ the discount. The sweeps repeat until no value moves by more than a small tolerance.

The learner gets no model. After each move it updates one entry of its table:

$$ Q(s, a) \leftarrow Q(s, a) + \eta \left[ r + \gamma \max_{a'} Q(s', a') - Q(s, a) \right] $$

It nudges its estimate toward the reward plus the best estimate at the next cell, with step size η.

Policies are compared without sampling. For a fixed policy π, the expected steps to the goal solve a linear system:

$$ T(s) = 1 + \sum_{s'} P_{\pi}(s' \mid s)\, T(s'), \qquad T(\text{goal}) = 0 $$

The pit chance comes from a similar system on the same chain. Two policies then differ by their rules, not by luck.

The price of a wrong model is the reward it gives up when moves really slip at rate σ:

$$ \Delta(\sigma) = \mathbb{E}\left[ R \mid \pi_{\text{right}}, \sigma \right] - \mathbb{E}\left[ R \mid \pi_{\text{wrong}}, \sigma \right] $$

Both policies run in the same world. Only the model behind each plan differs.

### The numbers as a table

| Slip rate | Right model: steps | Right model: pit chance | Wrong model: steps | Wrong model: pit chance |
| --- | --- | --- | --- | --- |
| 0% | 11.0 | 0% | 11.0 | 0% |
| 10% | 15.0 | 7% | 13.0 | 32% |
| 20% | 17.8 | 14% | 15.5 | 51% |
| 30% | 26.8 | 6% | 18.8 | 63% |

### A step further

Up to a 5% slip rate the wrong model costs nothing. At 20% it costs 74 points a run, at 40% 216.

Each run earns +100 at the goal, −1 a move and −100 for each pit visit. The price is the expected reward lost by planning as if moves never slip.

Up to a 5% slip rate the price is zero. With γ = 0.9, the shortcut beside the pits is still the best route for both planners.

From 7.5% it grows: 24 points a run, then 74 at 20% and 216 at 40%. The more slips, the faster it grows.

A wrong model costs nothing at 5% slips, then more and more

*Shortcut world. Expected reward of the right-model planner minus the wrong-model planner, per run, solved exactly at 17 slip rates.*

[The analysis and its test](https://github.com/estherkadosh/decision-lab/blob/main/decision_lab/experiments.py)

### Limits

- Small worlds and tabular methods. Nothing here scales to large state spaces as written.
- Rewards and penalties are chosen, not estimated. A pit costs 100 and the agent goes on.
- 20 seeds per setting. The medians are stable, the tails are not.
- The learner's route can drift after it is found, so the score is measured after every episode.
- The learner in the browser draws its own random numbers, so its counts vary.

### References

1. Bellman (1957). Dynamic Programming. Princeton University Press.
2. Watkins and Dayan (1992). Q-learning. Machine Learning 8, 279–292. [Link](https://doi.org/10.1007/BF00992698)
3. Sutton and Barto (2018). Reinforcement Learning: An Introduction, second edition. MIT Press. [Link](http://incompleteideas.net/book/the-book-2nd.html)

## Questions

**What does a wrong model cost at a 30% slip rate?** A planner that ignores slips steps on a pit 63% of the time; one that knows the slip rate does so 6% of the time. Both chances are solved exactly from the transition model, not sampled.

**Is learning without a model the safer choice?** It removes the risk of a wrong model but pays in experience. The learner needs a median of 36 episodes, about 3,678 moves of trial and error, to match the planner.

**When does a wrong model start to cost something?** Up to a 5% slip rate it costs nothing, because the shortcut beside the pits is still the best route for both planners. From 7.5% the price grows: 74 points a run at 20% and 216 at 40%.

**What should a company do differently?** Before trusting a plan, ask which assumption it rests on and how often that assumption fails. Measure the price of that assumption across its whole range, not at one point. Here a wrong model is free at 5% slips and costs 216 points a run at 40%.
