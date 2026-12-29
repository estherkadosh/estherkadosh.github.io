# Why Learn to Code When AI Can Write It?

Address: https://www.estherkadosh.com/essays/why-learn-to-code
Published: December 2026
Topic: Programming
Author: Esther Kadosh

A model can write the function. Someone still has to decide what it should do.

**In short.** Learning to code is still worth it, so that you can say what a right answer looks like before the code exists. Coding also lets you notice when you didn’t get one. In one controlled study, developers with Copilot finished one new task 55.8% faster. In another, experienced developers on 246 real tasks took 19% longer with AI tools.

*Before the code, the question of what has to come out; after the model writes it, the question of whether this is the right total.*

In [news-signals](https://www.estherkadosh.com/projects/markets/news-signals), two tables about the same news articles had to become one. Each row had a company, a date, a source and a title, so the code joined them on those four columns. It ran without an error. The output looked exactly like the input, only wider. It also had 378 rows too many.

The reason was dull. Company filings in that data have no title. When one company made two filings on the same day, both rows had the same four values, and the join matched each of them with both. Two filings became four rows. Nothing turned red.

A model would probably write the same join, because it’s the obvious one. The syntax was never the hard part. The hard part was knowing that an article is a thing in the world, that it should be counted once, and that some articles have no name.

That’s my answer to the question in the title. I think it’s worth learning to code so that you can say what a right answer looks like before the code exists, and notice when you didn’t get it.

## Faster at what?

The best-known number in this debate comes from a controlled experiment. Developers were asked to build an HTTP server in JavaScript, and one group had GitHub Copilot.

> “The treatment group, with access to the AI pair programmer, completed the task 55.8% faster than the control group.”

*[Peng et al. · The Impact of AI on Developer Productivity (2023)](https://arxiv.org/abs/2302.06590)*

That’s a large effect. It’s also one task, new to everyone, with a clear finish line. The study measured time. It didn’t measure how good the code was or what it would be like to change it a year later.

A later study went to the other end. Sixteen experienced developers worked on 246 real tasks in projects they had known for five years on average. Each task was randomly assigned to allow AI tools or not.

> “Surprisingly, we find that allowing AI actually increases completion time by 19%--AI tooling slowed developers down.”

*[Becker et al. · Early-2025 AI and Experienced Open-Source Developers (2025)](https://arxiv.org/abs/2507.09089)*

The same developers had guessed, after finishing, that the tools made them about 20% faster. This was one small group with the tools of early 2025, and it says nothing about beginners or about today’s models. I don’t read the two studies as a contradiction. I read them as two answers to two questions. The part I keep is the guess. People who write code for a living couldn’t tell from the inside whether they had sped up or slowed down.

## Feeling sure is the expensive part

Security is a good place to look at this, because insecure code usually works. In a study of programming tasks with security traps, people with an AI assistant wrote less secure code than people without one. Then they were asked how it went.

> “Additionally, participants with access to an AI assistant were more likely to believe they wrote secure code than those without access to the AI assistant.”

*[Perry et al. · Do Users Write More Insecure Code with AI Assistants? (CCS 2023)](https://doi.org/10.1145/3576915.3623157)*

The assistant in that study was a 2022 model, and current ones are better. But the finding isn’t only about the model. It’s about the distance between the code and what its author believes about it. A better model makes fewer mistakes, and it also gives us fewer reasons to look.

The 378 extra rows sat in that distance. The table looked finished. Finding them took a question that no error message was going to ask: is this the right total?

## The strongest objection

Here is the argument I take most seriously. Every time somebody names a thing that only people can check, the next version checks it. Models already write tests. They will learn to count rows before and after a join. Why spend a year on a skill that is being automated while you study it?

I accept half of this. I’d spend less time on syntax than an older course would. Nobody needs to remember the argument order of a function that a model can look up.

The other half doesn’t hold. A model can test any case I describe, and it will often think of cases I didn’t. It can’t know which of them matter to me. Should two filings on the same day count as one piece of news or two? The data doesn’t say. It depends on what the number is for. Someone has to decide that, and to decide it you need to see the question, hiding in one line of code that runs perfectly well. Reading code at that level is a skill, and I don’t know a way to get it without writing some.

## What a first course can drop

If I were planning a first course today, I’d drop a fair amount. Memorising the standard library goes. So does the week of clever one-liners, which were mostly a way of punishing the next person who had to read them. A model is very good at the parts of programming that were always lookup.

I’d keep three things and give them more time than before. Reading code you didn’t write, slowly, until you can say what each line assumes. Tracing values by hand: what is in this variable after the second pass? And counting: rows in, rows out, and why the two numbers differ. None of these is glamorous. Each one asks whether the program does what the question meant, which is the one thing a model can’t ask on your behalf.

There’s a cheap test of whether a course got this right. Give a student a working program with one wrong assumption in it, the kind that doesn’t crash. If they find it in twenty minutes, the course worked, whatever language it used.

## Write a receipt before the prompt

This is the method I’d give a student on the first day. Before you ask for code, write three lines. I call them a receipt, because you check a receipt before you leave the shop and not a month later.

1. **What goes in.** Not “a table of articles” but a count: 131,148 rows, one per article.
2. **What has to come out.** A number you can work out without running anything. Here it’s easy: a join that adds columns must return 131,148 rows.
3. **The ugly case.** One input that is legal, rare and annoying. Two filings, one company, one day, no title.

Then ask for the code and check it against the receipt. If a line fails, read the code once before you paste the error back. Say out loud which line you suspect. You’ll often be wrong at first, and that’s the exercise.

The second line carries most of the weight. If you can’t say what has to come out, you don’t have a coding problem yet. You have a question that isn’t finished, and no model can finish it for you by writing faster.

It also works in a classroom. One student writes the receipt, another one prompts, and a third quietly adds a single row to the data that breaks the result without raising an error. The first two have to find it using only the receipt. If they can’t, the receipt was too vague, and they write a better one. Nobody in that room has to be good at syntax. All of them are learning to program.

Line two also makes a good automatic test. If the total is ever anything other than 131,148, it fails before anyone looks at a chart.

## Try this today

Take one piece of code that a model wrote for you this week and that you’re already using. Write its receipt now, after the fact: what goes in, what must come out, and one ugly case. Then run the ugly case.

If it passes, you’ve earned some of the confidence you already had. If you can’t write the second line, you’ve found the next thing to learn, and it’s a much shorter list than “programming”.

## Sources

1. [Peng et al. · The Impact of AI on Developer Productivity (2023)](https://arxiv.org/abs/2302.06590)
2. [Becker et al. · Early-2025 AI and Experienced Open-Source Developers (2025)](https://arxiv.org/abs/2507.09089)
3. [Perry et al. · Do Users Write More Insecure Code with AI Assistants? (CCS 2023)](https://doi.org/10.1145/3576915.3623157)

Related project: [Does news sentiment predict tomorrow’s returns?](https://www.estherkadosh.com/projects/markets/news-signals)

## Questions

**If a model writes the code, what is left to learn?** Deciding what a right answer looks like before the code exists, and noticing when you did not get it. The syntax was never the hard part; knowing that an article should be counted once was.

**Do AI tools make developers faster?** It depends on the task. In one experiment, developers with Copilot finished a new task 55.8% faster. In another, experienced developers on their own projects took 19% longer, while guessing they had been about 20% faster.

**What goes in a receipt?** Three lines, written before you ask for code. What goes in, as a count. What has to come out: a number you can work out without running anything. And one ugly case that is legal, rare and annoying.

**What should a first course keep?** Reading code you did not write, slowly, until you can say what each line assumes. Tracing values by hand. And counting: rows in, rows out, and why the two numbers differ.
