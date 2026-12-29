# The Org Chart Has Agents in It Now

Address: https://www.estherkadosh.com/essays/org-chart-has-agents
Published: December 2026
Topic: Agents
Author: Esther Kadosh

A system of AI agents is an organisation. It needs owners, contracts, checkers and a person at the gate, in that order.

**In short.** A system of AI agents is an organisation, and it fails the way organisations fail. The repairs are old ones: one owner per outcome and written contracts between roles. Checking stays apart from building, with a person at the gate and a budget someone watches. Five agents that read each other’s output have ten channels for an error to travel.

*The order the essay argues for: an owner, a written contract, a builder and a checker kept apart, and a person at the gate.*

Give four AI agents a newsroom. One reads the day’s headlines, one writes the story, one edits it and one builds the page. Then ask the question that is missing from most diagrams: what happens when the editor keeps saying no?

Without a limit, the writer and the editor argue until someone notices the bill. With a limit and no label, the loop ends quietly and the page goes out looking finished. In both cases every agent did its job, and the result is still wrong.

That is not a failure of intelligence. It is a failure of organisation, and organisations are something we have studied for a long time. Here is the claim. A system of AI agents is an organisation, and it fails the way organisations fail. The repairs are old ones: one owner per outcome, written contracts between roles, checking kept apart from building, a person at the gate, and a budget someone watches. Put them in that order, and measure before you trust.

## Why firms exist, and why agent systems resemble them

In 1937 Ronald Coase asked a question that sounds naive: if markets set prices so well, [why do firms exist at all](https://doi.org/10.1111/j.1468-0335.1937.tb00002.x)? His answer was that using the market has costs. You must find a price, negotiate and write a contract for every task. A firm saves those costs by directing work inside, until directing becomes more expensive than buying.

Every handoff between two agents is a small transaction with the same kind of cost. It spends tokens and time, and it adds one more chance that the second agent misreads the first. So the sum is the same as Coase’s. Add an agent when the specialisation it brings is worth more than the handoff it creates. Many agent diagrams never do that sum.

Thirty years later, Melvin Conway noticed what designers do without deciding to.

> “organizations which design systems (in the broad sense used here) are constrained to produce designs which are copies of the communication structures of these organizations.”

*[Conway · How Do Committees Invent? (Datamation, 1968)](http://www.melconway.com/Home/Committees_Paper.html)*

A team that thinks in departments builds a pipeline with departments. That can be the right design, but it should be a choice rather than a reflex. Fred Brooks added the arithmetic in The Mythical Man-Month: adding people to a late software project makes it later, partly because every new person adds paths for communication. Five people who all talk to each other have ten pairs. Five agents that all read each other’s output have ten channels for an error to travel.

## How errors travel

How errors travel can be measured. In [ErrorFlow-Grid](https://www.estherkadosh.com/projects/agents/errorflow-grid), ten thousand agents sit on a grid. Each step, every agent copies the most common state around it, healthy agents fail at random, and probes repair whole clusters of one error. With a minority failing at the start, copying cleans the grid. With a majority failing, copying spreads the failure until almost nothing is healthy.

The turn is sharp: 83.4% failing at the start, with an interval of 82.3% to 84.2% over twenty seeds. That is exactly where healthy stops being the largest of the six states. Copying does not create a tipping point. It amplifies whatever is already largest.

The same model held another lesson. A controller that raised the repair budget whenever failures passed 10% could hold that target only while a healthy agent’s chance of failing in one step stayed at or below 0.13. Beyond that, no budget helped, because the failures born in one step were counted before any repair could reach them.

These are measurements of cells with fixed rules, not of language models. What carries over is the shape. When agents consume each other’s output, the quality of what enters at the start matters more than any fix applied later.

## The structure, in order

Here is the order to build in. Each layer depends on the ones above it.

1. **One owner per outcome.** Every result has exactly one agent or person responsible for it. In a newsroom of agents, only the publisher writes the page. When two agents may both edit the same artefact, nobody can say which edit was meant.
2. **Contracts.** Each handoff has a schema: which fields, which types, what counts as valid. An editor agent, for example, returns a verdict with three fields, and an answer that does not parse counts as a no. A contract turns “the model said something” into data a test can check.
3. **Builders.** Only now come the agents that make things, the researcher and the writer. Keep each one narrow. The writer may use the research notes and nothing else.
4. **Checkers, with a bounded review loop.** The checker is never the builder. It gets a fixed number of rounds and two labelled exits: passed, or stopped at the limit. The label matters more than the limit. How many rounds? The [news-desk exhibit](https://www.estherkadosh.com/projects/agents/news-desk-agents) gives a rule: the price of a person, counted in rounds, minus two. And where code can do the checking, as with citations, let it, so that no model grades its own answer.
5. **A human gate.** Before anything leaves the system, a person decides. An agent may draft, but each draft waits in a queue until someone lets it out.
6. **Logs, budgets and stop rules.** Every run records its exit, rounds, tokens and cost, and work stops when the day’s budget is spent. A stop rule is cheaper than an audit.
7. **Evaluation before trust.** Count the exits over many runs before you believe a demonstration. One good run tells you that success is possible. Only the counts tell you how often.

## Where the person enters

People usually picture the human at the end, reading the output. In this structure the person enters four times. They write the contracts, set the budget, hold the gate and read the evaluation. They are also the owner of last resort for any outcome no agent owns.

What the person should not do is approve every intermediate step. That rebuilds Brooks’s problem with a human in every channel, and the person becomes the slowest agent in the system.

The evidence on people working beside these tools points the same way. In a study of more than five thousand customer support agents, an AI assistant raised issues resolved per hour by 14% on average and by 34% for novice workers. The most experienced workers barely changed ([Brynjolfsson, Li & Raymond · Generative AI at Work (NBER, 2023)](https://www.nber.org/papers/w31161)). The tool helped most where people knew least, which is also where a careful gate matters most.

## The strongest objection

The objection deserves its full force. This is bureaucracy. The promise of agents is work without managers, and models improve every few months. Scaffolding built for this year’s weaknesses will be dead weight next year. The people who build these systems for a living even advise against complexity.

> “When building applications with LLMs, we recommend finding the simplest solution possible, and only increasing complexity when needed.”

*[Anthropic · Building effective agents (2024)](https://www.anthropic.com/research/building-effective-agents)*

## The answer

The advice is right, and the structure is a way to follow it. Nothing in the list says “use seven agents”. It says that when you add a role, give it an owner, a contract and a check, and add it only when an evaluation shows it pays. Many useful systems are one call and a test set, and they should stay that way.

Better models move the line. They do not remove it. Each step becomes more reliable, but handoffs still multiply. If five steps each succeed 95% of the time and their errors are independent, the chain finishes cleanly only 77% of the time. And a checker that misjudges is usually not a weak model. It is a prompt that nobody evaluated.

## How to grow one, step by step

Start with one model call and a set of test cases. Add a checker written in code before you add a checker that is a model. Add a second agent only when the first has a contract and a measured failure the second one can fix. Put a limit and a label on every loop. Keep the person at the gate, and move the gate later only when the logs say it is safe.

## Something to try

Take one agent workflow you run today. For each handoff, write three things: who owns the output, what the contract says, and what happens when the check fails. Then run the workflow ten times and count how each run ended. If you cannot fill in the three columns, or you do not know the counts, you have an org chart without an organisation.

## Sources

1. [Conway · How Do Committees Invent? (Datamation, 1968)](http://www.melconway.com/Home/Committees_Paper.html)
2. [Anthropic · Building effective agents (2024)](https://www.anthropic.com/research/building-effective-agents)
3. [Brynjolfsson, Li & Raymond · Generative AI at Work (NBER, 2023)](https://www.nber.org/papers/w31161)
4. [Coase · The Nature of the Firm (Economica, 1937)](https://doi.org/10.1111/j.1468-0335.1937.tb00002.x)

Related project: [When does copying turn a few failures into a takeover?](https://www.estherkadosh.com/projects/agents/errorflow-grid)

## Questions

**Why treat an agent system as an organisation?** Because it fails the way organisations fail: every agent can do its job and the result is still wrong. The repairs are old ones: one owner per outcome, written contracts, checking kept apart from building, a person at the gate, and a watched budget.

**When is another agent worth adding?** When the specialisation it brings is worth more than the handoff it creates. Every handoff spends tokens and time, and adds a chance that the second agent misreads the first.

**Why do handoffs matter even with better models?** Each step becomes more reliable, but handoffs still multiply. If five steps each succeed 95% of the time and their errors are independent, the chain finishes cleanly only 77% of the time.

**Where does the person enter?** Four times: they write the contracts, set the budget, hold the gate and read the evaluation, and they own any outcome no agent owns. They should not approve every intermediate step, or they become the slowest agent in the system.
