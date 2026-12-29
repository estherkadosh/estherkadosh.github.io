# When should two AI agents stop arguing?

Address: https://www.estherkadosh.com/projects/agents/news-desk-agents
Published: December 2026
Topic: Agents and decisions
Author: Esther Kadosh

Every rejection makes the next approval less likely. The best moment to stop is the price of a person, counted in rounds, minus two.

**In short.** Two AI agents should stop arguing at the price of a person, counted in rounds, minus two. Every rejection is evidence. After R rejections, the chance that the next round passes is 1 in R + 2. After two rejections, a third round passes 1 time in 4. The rule assumes the chance stays the same in every round.

## Results

Each rejection lowers the chance of a pass, so a longer limit stops paying after a few rounds.

- **1 in 4** Chance that a third round passes after two rejections; Before the first round it is 1 in 2.
- **2 rounds** The best limit when a person costs four rounds; A round costs 1. At ten rounds for a person, the best limit is 8.
- **No ceiling** Expected rounds without a limit; The harmonic sum 1 + 1/2 + 1/3 + … keeps growing.

The best limit is the price of a person, minus two rounds

*Expected cost in rounds, a round costing 1, with nothing known in advance about the pass chance. Limits 2 and 3 tie when a person costs four rounds.*

## What to remember

Every rejection makes the next approval less likely. Stop when a person is cheaper than another round.

## So what

- Give every review loop a limit and a label for each exit.
- Price the handoff to a person in rounds, and set the limit from that price.
- Keep a log of how often drafts pass: it tells you how much patience the loop deserves.

## Details

### Why it matters

Agent systems often add a reviewer, a second model that checks the first. The reviewer needs a rule for when to stop.

A loop with no limit can run up the bill. A loop that ends without a label hides how it ended.

### How it works

An AI writer sends a draft to an AI editor, who approves it or sends it back with notes. Nothing is known in advance about how often drafts pass, so every rejection is a sign that the next round may fail too. The rule compares the price of one more round with the price of a person.

*Editor loop*

### Abstract

When should an editor agent stop sending a draft back? Every rejection is also evidence that the next round will fail. If nothing is known about the pair in advance, the chance that the next round passes is 1 in R + 2 after R rejections. So the best limit is the price of a person, counted in rounds, minus two. The rule assumes that the chance stays the same from round to round.

### Method

The routing rule is one function, tested without a model:

$$ \text{next}(a, r) = \begin{cases} \text{publish} & a \\ \text{revise} & \neg a,\ r < L \\ \text{publish, marked “round limit”} & \neg a,\ r \ge L \end{cases} $$

a is the editor’s verdict, r the round and L = 2 the limit. An unreadable verdict counts as a no.

Nothing is known in advance, so every pass chance p from 0 to 1 is equally likely. Each rejection shifts the odds:

$$ P(\text{next passes} \mid R \text{ rejections}) = \frac{\int_0^1 p\,(1-p)^R\,dp}{\int_0^1 (1-p)^R\,dp} = \frac{1}{R+2} $$

R counts the rejections so far. Before the first round the chance is 1 in 2; after two rejections it is 1 in 4.

A round costs c and handing the draft to a person costs h. A limit of L rounds then costs, on average:

$$ C(L) = c\left(1 + \frac{1}{2} + \dots + \frac{1}{L}\right) + \frac{h}{L+1} $$

Round k happens with chance 1/k, and all L rounds fail with chance 1/(L + 1).

One more round pays while its expected saving is larger than its price:

$$ \frac{h}{L+2} > c \quad\Longrightarrow\quad L^{*} = \left\lceil \frac{h}{c} \right\rceil - 2,\ \text{never below } 0 $$

At L*, the next round would save exactly its price or less. Ties go to the shorter limit.

### The numbers as a table

| Limit | Expected rounds | Reach the limit | Cost, person = 4 rounds | Cost, person = 10 rounds |
| --- | --- | --- | --- | --- |
| 1 | 1.00 | 50% | 3.00 | 6.00 |
| 2 | 1.50 | 33% | 2.83 | 4.83 |
| 3 | 1.83 | 25% | 2.83 | 4.33 |
| 5 | 2.28 | 17% | 2.95 | 3.95 |
| 8 | 2.72 | 11% | 3.16 | 3.83 |
| 10 | 2.93 | 9% | 3.29 | 3.84 |

### A step further

If the pair has a record, use it. After three passes and one failure, the best limit rises from 2 rounds to 10.

A log of earlier loops replaces the guess. With s passes and f failures seen before, the chance that the next round passes after R rejections is P = (s + 1) ÷ (s + f + 2 + R).

The best limit becomes L* = ⌈(s + 1)·h/c⌉ − s − f − 2.

With a person at four rounds, no history gives a limit of 2. Three passes and one failure give 10. One pass and three failures give 2.

A log of past rounds sets the limit better than a guess.

[The analysis and its test](https://github.com/estherkadosh/news-desk-agents/blob/main/stopping_rule.py)

### Limits

- Editor approval is a model's opinion, not a fact check.
- A wrong claim that is also in the research notes will pass.
- The rule assumes that the chance does not change between rounds. A writer that learns from the notes would deserve more rounds.

### References

1. Madaan et al. (2023). Self-Refine: Iterative Refinement with Self-Feedback. NeurIPS 2023. [Link](https://arxiv.org/abs/2303.17651)
2. Anthropic (2024). Building effective agents. [Link](https://www.anthropic.com/research/building-effective-agents)
3. Zabell (1989). The rule of succession. Erkenntnis 31, 283–321. [Link](https://doi.org/10.1007/BF01236567)
4. CrewAI documentation. [Link](https://docs.crewai.com/)

## Questions

**When should the editor stop sending a draft back?** When a person costs less than another round. With nothing known in advance, the best limit is the price of a person, counted in rounds, minus two. That is 2 rounds when a person costs four, and 8 when a person costs ten.

**Why does each rejection lower the chance of a pass?** Every rejection is evidence that the next round will fail. With every pass chance equally likely at the start, the chance after R rejections is 1 in R + 2. That is 1 in 2 before the first round and 1 in 4 after two rejections.

**What happens when the loop has no limit?** The expected number of rounds has no ceiling, because the harmonic sum 1 + 1/2 + 1/3 + … keeps growing. A loop with no limit can run up the bill.

**What should a company do differently?** Give every review loop a limit and a label for each exit. Price the handoff to a person in rounds, and set the limit from that price. Keep a log of how often drafts pass: it tells you how much patience the loop deserves.
