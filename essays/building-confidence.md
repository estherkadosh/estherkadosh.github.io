# How to Build Confidence Without Asking AI for the Answer

Address: https://www.estherkadosh.com/essays/building-confidence
Published: December 2026
Topic: Learning
Author: Esther Kadosh

Use AI for a hint, then give yourself a chance to see what you can do alone.

**In short.** Confidence that lasts comes from what you can do after the help is gone, and you can measure it yourself. Nearly a thousand high-school students practised mathematics with GPT-4. Those who had used a general chat got grades 17% lower once the tool was taken away. A version set up as a tutor largely avoided that loss.

*Three steps on one line: a blank page, a hint, then the same problem again another day; the answer is crossed out.*

Here is a perfect score. In [llm-rerank-eval](https://www.estherkadosh.com/projects/search/llm-rerank-eval), a model gets a list of support tickets and puts the relevant ones at the top. With fifteen candidates to choose from, it finds every relevant ticket for every query. Recall of 1.000. It would be pleasant to stop reading there.

Then look at what it was given. The whole collection has 21 tickets. Fifteen of them is 71%. Before the model did anything, someone had already handed it most of the collection with all the right answers inside. With only five candidates, the score is 0.783, which is precisely what was in the five. The number describes the help as much as it describes the model.

The same thing happens to people. With the chat open, everything makes sense. The next morning, on a blank page, nothing does. The evening was a perfect score with fifteen candidates. The morning was the real test.

So this is my claim. Confidence that lasts comes from what you can do after the help is gone. You can measure that, and it’s kinder to measure it yourself, early, than to find out in an interview.

## Practice with help is not the same as learning

The clearest evidence I know comes from high-school mathematics. Nearly a thousand students practised with one of two tools built on GPT-4, or with neither. One tool was a general chat. The other was set up to protect learning, as a tutor would. During practice both groups did much better than the students without a tool. Then the tools were taken away. The students who had used the general chat got grades 17% lower than those who never had it. For the tutor version, the story was different.

> “These negative learning effects are largely mitigated by the safeguards in GPT Tutor.”

*[Bastani et al. · Generative AI Without Guardrails Can Harm Learning (2025)](https://doi.org/10.1073/pnas.2422633122)*

The study measured school mathematics. It didn’t measure programming, adults, or learning over years. What I take from it is narrow and useful: the same model helped or harmed depending on whether it left the next step to the student.

## Your feeling is a poor instrument

It would be simpler if we could feel the difference. Mostly we can’t. In a physics course at university, students were randomly assigned to a polished lecture or to a class where they worked on the problems themselves, with the same content.

> “Students in active classrooms learned more (as would be expected based on prior research), but their perception of learning, while positive, was lower than that of their peers in passive environments.”

*[Deslauriers et al. · Actual Learning Versus Feeling of Learning (PNAS 2019)](https://doi.org/10.1073/pnas.1821936116)*

The class that felt worse taught more. That study had nothing to do with AI, but I recognise the trap. A clear answer on a screen feels like understanding. Struggling feels like failure.

Older work on memory found the same thing from another side. Students either read a passage again or tried to recall it. After five minutes, the ones who had read it again did better. After two days and after a week, the ones who had tested themselves remembered much more. Reading again had mostly raised their confidence.

> “Testing is a powerful means of improving learning, not just assessing it.”

*[Roediger & Karpicke · Test-Enhanced Learning (Psychological Science, 2006)](https://doi.org/10.1111/j.1467-9280.2006.01693.x)*

These were prose passages, not debugging. I still find it hard to think of a better description of reading a generated solution three times and nodding.

## The strongest objection

At work, nobody takes the tool away. So why practise for a world that isn’t coming back? If I’ll always have the assistant, then what I can do with it is what I can do.

It’s a fair point, and for some things I agree. I don’t want to know by heart how to format a date. I’m happy to look it up forever.

But using the tool includes judging what it gives you, and judging is done alone. When an answer is almost right, there’s no second assistant inside your head. There’s only what you know. The exercise without help isn’t a rehearsal for a power cut. It’s the only honest reading of the part you bring.

## Label the help

Here is a small method, and it comes straight from that table. Every time you solve something, write down how much of the answer was already in the room. Four levels are enough.

- **0. Nothing.** A blank page and the documentation.
- **1. A hint.** Words only, no code. *Look at what happens to the variable on the second pass.*
- **2. An example.** A worked solution to a different problem.
- **3. The answer.** You read it, and you understood it.

Level 3 is allowed. There’s no shame in any of them. The only rule is that the label goes next to the result. The number of candidates goes next to the recall for the same reason: one means very little without the other. “I solved it” is not a result. “I solved it at level 2” is.

Then do the same problem again another day, one level lower. The same loop that you read yesterday, today with a hint. The same query that you wrote with an example, on Thursday from a blank page, with one requirement changed so that memory alone won’t carry you. You’re not trying to reach zero on everything. You’re looking for the level at which you stop being able to do it, because that is exactly where the next hour of practice should go.

It’s useful for a teacher too. “Who finished?” gets you a room full of raised hands. “At which level did you finish?” gets you a map.

Two warnings. Don’t do this with everything, or you’ll come to hate it. Pick one skill that you want to own this month. And don’t read level 2 as a grade. It’s an address. It tells you where you are, and it changes when you move.

## Turn the assistant into a tutor

You don’t need a special product for any of this. Most assistants follow a standing instruction, and a short one does a lot: *Don’t give me code. Ask what I’ve tried. Give one hint at a time, in words, and then wait.* The assistant gets used to being unhelpful on purpose within a few turns. You’ll take longer.

The hard part isn’t the instruction. It’s the moment, ten minutes in, when you’re tired and the answer is one message away. Decide in advance what happens at that moment. A timer is a good rule: fifteen more minutes, then you may ask for an example, still not the answer. Pick any rule you like, but pick it while you’re calm, because the version of you who is stuck will always vote for the answer.

None of this makes the answer forbidden. Sometimes you need working code tonight and the understanding can wait until the weekend. Then take it, and write level 3 next to it. Honest bookkeeping beats heroic suffering, and it leaves you a note about what to come back to.

## Try this today

Find the last thing a model solved for you that you’d like to be able to do yourself. Close the chat. Start from a blank page and give it fifteen minutes.

If you get stuck, write one sentence that says where, for example: *this loop keeps only the last value, and I don’t know why*. Then ask for one hint, in words, about that sentence alone. When you’re done, write the level next to the date.

The number may be higher than you hoped. It’s still the first one in the series that you can trust, and next week you’ll have something to compare it with.

## Sources

1. [Bastani et al. · Generative AI Without Guardrails Can Harm Learning (2025)](https://doi.org/10.1073/pnas.2422633122)
2. [Deslauriers et al. · Actual Learning Versus Feeling of Learning (PNAS 2019)](https://doi.org/10.1073/pnas.1821936116)
3. [Roediger & Karpicke · Test-Enhanced Learning (Psychological Science, 2006)](https://doi.org/10.1111/j.1467-9280.2006.01693.x)

Related project: [Does an LLM reranker put the right ticket in the top five?](https://www.estherkadosh.com/projects/search/llm-rerank-eval)

## Questions

**Where does lasting confidence come from?** From what you can do after the help is gone. You can measure that yourself, early, which is kinder than finding out in an interview.

**Does practising with an AI tool help you learn?** It depends on the tool. In high-school mathematics, students who practised with a general chat got grades 17% lower once it was taken away. A version set up as a tutor largely avoided that harm.

**What are the four levels of help?** Label how much of the answer was already in the room. 0 is nothing, 1 a hint in words only, 2 an example from a different problem, 3 the answer, read and understood. The label goes next to the result.

**How do you turn an assistant into a tutor?** Give it a standing instruction: do not give me code, ask what I have tried, give one hint at a time in words, then wait. Decide in advance what happens when you are stuck, for example fifteen more minutes before you ask for an example.
