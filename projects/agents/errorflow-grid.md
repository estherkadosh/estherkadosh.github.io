# ErrorFlow Grid

Address: https://www.estherkadosh.com/projects/agents/errorflow-grid
Published: December 2026
Topic: AI agents
Author: Esther Kadosh

A simulation of 10,000 agents that copy each other. It finds the point where mistakes take over the whole group.

**In short.** Copying turns a few failures into a takeover once 83.4% of the agents are failing (95% interval 82.3% to 84.2%, 20 seeds per level). Below that level, copying heals the group. The simulation has 10,000 grid agents that copy their neighbours, fail at random and get repaired by probes. They are not language models.

*The same rule, two endings. Dark squares are healthy, and each colour is one kind of fault.*

## What I built

- A world of 10,000 simple agents on a board. Each one is healthy or has one of five faults.
- A repair crew with a budget that grows when there are too many faults and shrinks when there are few.
- 720 runs from 36 starting points, set up so that anyone can repeat them and get the same numbers.
- An experiment in the browser: choose how many agents start with a fault, and watch.

## Background

AI systems are often built from several agents that pass work to one another. When one of them makes a mistake, the next one may believe it and pass it on. Rumours in an office work the same way.

This project asks the question in the simplest possible world. Picture a board with 10,000 squares. In every round, each square looks at its neighbours and copies what most of them do. Some squares are faulty from the start. Who wins?

The squares follow fixed rules and use no language model. That is on purpose: when every rule is known, the answer can be checked with simple arithmetic.

## How it works

1. **Start**A chosen share of the agents gets one of five faults.
2. **Copy**In every round, each agent takes the most common state among itself and its four neighbours.
3. **Repeat**Twenty rounds, twenty runs, from each of 36 starting points.
4. **Repair**In a second series, the crew repairs groups of faulty agents while new faults keep appearing.

## What came out

- **83%** The tipping point; Below it, copying heals the group. Above it, the mistakes take over.
- **5 of 6** The same point, from simple arithmetic; With five kinds of fault, healthy stops being the largest group at 83.3%.
- **13 in 100** The limit of repair; Above this rate of new faults in every round, no budget holds the faults near 10%.

Above five sixths, copying makes things worse

*100 × 100 grid, 20 copying steps, no new failures and no repairs. Mean of 20 seeds per starting level, with the lowest and highest seed.*

How to read the chart: under the dashed line the group got better, above it the group got worse. The lines cross at 83%.

## What it means

Copying makes the largest group larger, whatever it is. For a chain of AI agents this is only an analogy, but a useful one. Protect the quality of the first inputs, because repair has a limit.

## Words on this page

- **Agent** Here, one square on the board that follows fixed rules. In AI, a program that acts on its own toward a goal.
- **Simulation** A small world inside the computer, where one experiment can be repeated hundreds of times.
- **Tipping point** The level at which the result flips.
- **Run and step** A run is one play of the simulation from start to end. A step is one round of copying inside it.
- **Seed** The number that starts the chance in a program. The same seed gives the same run.
- **95% interval** The range in which the true value most likely lies.

## The full analysis: method, tests, limits and sources

**The question.** When does copying turn a few failures into a takeover? 10,000 agents copy their neighbours. Up to 83% failing, copying heals the group. Beyond that point, the failures take over.

### Results in numbers

With 20 seeds at each of 36 starting levels, the turn is sharp.

- **83.4%** Where copying turns into a takeover; Five error types; 5/6 is 83.3%.
- **k ÷ (k + 1)** Where the turn sits for k error types; 74.8% with three, 80.1% with four, 83.4% with five.
- **p_error ≤ 0.13** Where the controller can hold 10%; Held: the last 200 steps average 12% failing or less. With a budget ten times smaller, up to 0.12.

### What to remember

Copying does not create a tipping point. It amplifies the largest state, so failures take over where healthy stops being the largest: five sixths.

### So what

- In a chain of agents that copy each other, the share of bad inputs at the start matters more than any later fix.
- Measure a controller where it acts. Failures born in one step set a floor that no repair budget can lower.
- Test a heavy tail against other shapes before calling it criticality.

### Why it matters

Systems of language-model agents pass work along. One agent's mistake becomes the next agent's input, and recent studies measure such cascades.

A grid of copying agents is the smallest version of that question. It has no language and no model, so every rule can be checked.

Five questions follow: where the tipping point sits, how large repairs get, what repair buys over time, whether short runs mislead, and what a controller can hold.

### How it works

Each of 10,000 agents on a grid is healthy or has one of five errors. In every step it copies the most common state around it, may fail at random, and may be repaired. The turning point comes from 36 starting levels, with 20 random starts at each.

*One step of the grid*

### Abstract

When agents copy their neighbours, when does a minority of failures become a takeover? In this simulation, 10,000 agents copy the most common state around them, fail at random and get repaired by probes. Over 20 seeds per level, copying turns into a takeover at 83.4% failing (95% interval 82.3% to 84.2%), where healthy stops being the largest of six states. The agents are grid cells with fixed rules, not language models, so the lesson for AI systems is an analogy.

### Method

Each of the 10,000 agents is healthy or in one of five error states. A step has three parts: copy, fail, repair.

$$ s_i(t+1) = \underset{s}{\mathrm{arg\,max}} \sum_{j \in \{i\} \cup N(i)} \mathbf{1}[s_j(t) = s] $$

Each agent takes the most common state among itself and its four neighbours. A tie goes to a random one of the tied states.

$$ P(\text{healthy} \to \text{error}) = p_{\text{error}} $$

After copying, a healthy agent fails with probability p_error, into a random error type.

$$ \text{probes per step} = \max\left(1, \lfloor 1000\, p_{\text{fix}} \rfloor\right) $$

A probe that lands on a failing agent resets its connected cluster of the same error. Each reset cell is refilled at random, so five in six fail again.

Why should the takeover start near 83%? At the start each agent fails with probability e, into one of k error types.

$$ 1 - e > \frac{e}{k} \iff e < \frac{k}{k+1} $$

Healthy is the largest single state while this holds. Copying amplifies the largest state, so for k = 5 the turn should sit at 5/6.

The controller watches the failing share E and moves the repair budget toward a target T, with a cap c.

$$ p_{\text{fix}} \leftarrow \begin{cases} \min(c,\ p_{\text{fix}} + 0.001) & E_t > T \\ \max(10^{-5},\ 0.99\, p_{\text{fix}}) & E_t \le T \end{cases} $$

Above the target it adds budget slowly. At or below it, it saves 1% a step.

The regression uses a second, asynchronous model: one random agent updates at a time and looks at eight neighbours. It fits the failing share against both rates and time.

$$ E = \beta_0 + \beta_1 p_{\text{fix}} + \beta_2 p_{\text{error}} + \beta_3 \ln(1+n) + \beta_4\, p_{\text{fix}} \ln(1+n) $$

n counts single-agent updates. The effect of more repair at time n is β1 + β4 ln(1 + n). Rows from one run move together, so standard errors are clustered by run.

For the avalanches, the size x of each repair is fitted with the discrete power-law estimator of Clauset, Shalizi and Newman.

$$ \hat{\alpha} = 1 + n \left[ \sum_{i=1}^{n} \ln \frac{x_i}{x_{\min} - 1/2} \right]^{-1} $$

x_min is chosen to make the fitted tail closest to the data. Vuong’s test then compares the power law with an exponential and a log-normal.

### The numbers as a table

| Question | Finding |
| --- | --- |
| Tipping point | 83.4% failing, interval 82.3% to 84.2%: the 5/6 bound |
| Avalanches | α = 4.45 ± 0.23, not told apart from an exponential (p = 0.17) or a log-normal (p = 0.72) |
| Repair over time | More repair helps more as time passes; clustering by run makes standard errors up to 27× wider |
| Horizon | Repair explains 94% of the variance at step 100 and 68% at step 1,000 |
| Controller | Holds 10% up to p_error 0.13; beyond that, no budget helps |

### A step further

Automatic repair can hold failures near 10% only while at most 13 in 100 healthy agents fail in each step. Beyond that, no repair budget helps.

The controller holds 10%, within two points, while p_error stays at or below 0.13. At p_error 0.2 it runs at its cap and still sits at 18.0%.

A budget ten times smaller holds almost as much, up to 0.12. The share is measured after new failures appear and before any repair, so the failures born in one step set a floor.

The regression has a different weak spot. Its form forces the effect of repair to change sign, here at 19,323 updates.

At 50 updates the fitted model says more repair adds +0.08399 failing per +0.0001 of p_fix. By then a run has had at most 0.04 expected repairs.

Measured directly across the 250 runs at 50 updates, the effect is −0.00006 (95% interval −0.00025 to +0.00012): zero. The early harm comes from the formula, not the model.

At 500,000 updates both agree: −0.04602 from the formula, −0.03909 measured directly. The long-run benefit of repair is real.

No repair budget pushes the failing share below p_error

*Controller with the budget capped at p_fix = 1, about 1,000 probes a step. Mean of the last 200 of 800 steps over 3 seeds.*

[The analysis and its test](https://github.com/estherkadosh/errorflow-grid/blob/main/errorflow/analysis.py)

### Limits

- The agents are grid cells with fixed rules. Language-model agents read, write and disagree, so the link is an analogy.
- A repair refills cells at random, so five in six reset cells fail again. This rule shapes every repair result.
- The avalanche tail depends on how ties break. With random ties, the largest avalanche shrinks from 2,782 to 386 cells.
- One grid size, 100 × 100, and 20 seeds per starting level.
- The regression runs on the asynchronous model with eight neighbours. Its numbers do not transfer to the first model.

### References

1. Xie et al. (2026). From Spark to Fire: Modeling and Mitigating Error Cascades in LLM-Based Multi-Agent Collaboration. arXiv:2603.04474. [Link](https://arxiv.org/abs/2603.04474)
2. Shen et al. (2025). Understanding the Information Propagation Effects of Communication Topologies in LLM-based Multi-Agent Systems. EMNLP 2025. [Link](https://aclanthology.org/2025.emnlp-main.623/)
3. Wang et al. (2025). G-Safeguard: A Topology-Guided Security Lens and Treatment on LLM-based Multi-agent Systems. ACL 2025. [Link](https://aclanthology.org/2025.acl-long.359/)
4. Kraidia et al. (2026). When collaboration fails: persuasion driven adversarial influence in multi agent large language model debate. Scientific Reports. [Link](https://doi.org/10.1038/s41598-026-42705-7)
5. Bak, Tang and Wiesenfeld (1987). Self-organized criticality: An explanation of the 1/f noise. Physical Review Letters 59, 381. [Link](https://doi.org/10.1103/PhysRevLett.59.381)
6. Clauset, Shalizi and Newman (2009). Power-law distributions in empirical data. SIAM Review 51, 661. [Link](https://doi.org/10.1137/070710111)
7. Cameron and Miller (2015). A Practitioner's Guide to Cluster-Robust Inference. Journal of Human Resources 50, 317. [Link](https://doi.org/10.3368/jhr.50.2.317)
8. Soft Matter Lab (2020). Simulation of Complex Systems 2020, Class 6: Cellular automata. Video lecture.

## Questions

**Where do failures take over?** At 83.4% failing at the start, with a 95% interval of 82.3% to 84.2% over 20 seeds per level. That is where healthy stops being the largest of the six states, next to the 5/6 bound.

**Does copying create the tipping point?** No. Copying amplifies the largest state, so failures take over where healthy stops being the largest. For k error types that is k ÷ (k + 1): 74.8% with three, 80.1% with four, 83.4% with five.

**How much failure can the controller hold?** It holds the failing share at 10%, within two points, while p_error stays at or below 0.13. At p_error 0.2 it runs at its cap and still sits at 18.0%. Failures born in one step are counted before any repair, so they set a floor.

**What should a company do differently?** In a chain of agents that copy each other, protect the share of good inputs at the start; it matters more than any later fix. Measure a controller where it acts. Test a heavy tail against other shapes before calling it criticality.
