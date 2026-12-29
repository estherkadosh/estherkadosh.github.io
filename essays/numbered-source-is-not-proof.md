# A Numbered Source Is Not Proof

Address: https://www.estherkadosh.com/essays/numbered-source-is-not-proof
Published: December 2026
Topic: Verification
Author: Esther Kadosh

A citation gives you somewhere to look. Open the page before you pass the claim on.

**In short.** A numbered source tells you where to look, not what you’ll find there, so the sentence you act on needs its source opened. Researchers checked four generative search engines sentence by sentence. Only 51.5% of the sentences were fully supported by their citations. About one citation in four did not support the sentence next to it.

*The long way from a claim with a numbered source: open the source, read, then send; the shortcut from claim to send is crossed out.*

Ada Quillnova doesn’t exist. She is one of five people invented for [cv-search-rag](https://www.estherkadosh.com/projects/search/cv-search-rag), an exhibit that answers questions about CVs and gives a numbered source for every sentence. Ask it for the title of her doctoral dissertation. Her CV doesn’t mention one.

The right reply is a refusal. This is what comes back: she completed a PhD in computer science at Cloudberry University between 2018 and 2023, source 1. Then, in a second sentence, that the title isn’t mentioned, sources 1 and 4.

Every number in that reply is correct. Source 1 exists. It’s her page and not somebody else’s. The dates match. A check in code looks at the numbers and the name, and the reply passes. It’s also an answer to a question nobody asked, and it looks exactly like an answer to the one somebody did.

So here is the claim. A citation tells you where to look. It doesn’t tell you what you’ll find there. “This source supports this sentence” is a claim of its own, and somebody has to check it.

## How often the number is wrong

In 2023, researchers had people check the answers of four generative search engines, sentence by sentence, against the pages they cited.

> “on average, a mere 51.5% of generated sentences are fully supported by citations and only 74.5% of citations support their associated sentence”

*[Liu, Zhang & Liang · Evaluating Verifiability in Generative Search Engines (2023)](https://arxiv.org/abs/2304.09848)*

Read the two numbers separately. The second one says that about one citation in four didn’t support the sentence next to it. The first says that nearly half of the sentences weren’t fully covered by any citation at all. Those products have changed since, and I wouldn’t quote the percentages as a description of today. What I keep is the method. Nobody could have found this by looking at the answers. They had to open the pages.

A later paper goes one step further and asks whether a citation that happens to be correct was really the reason for the answer. A model can write a sentence from what it already knows, then look for a passage that fits and attach it.

> “But citation correctness alone is insufficient.”

*[Wallat et al. · Correctness is not Faithfulness in RAG Attributions (2024)](https://arxiv.org/abs/2412.18004)*

The authors tested this in one experimental setup, so it doesn’t tell us how often it happens elsewhere. But the possibility is enough to change how I read. A number next to a sentence looks like a footnote, and a footnote means *this is where I got it*. Here it may only mean *this is something similar that I found afterwards*.

## The work moves to the reader

In another study, 319 knowledge workers described how they use generative AI in their own jobs, with 936 examples.

> “GenAI shifts the nature of critical thinking toward information verification, response integration, and task stewardship.”

*[Lee et al. · The Impact of Generative AI on Critical Thinking (CHI 2025)](https://www.microsoft.com/en-us/research/publication/the-impact-of-generative-ai-on-critical-thinking-self-reported-reductions-in-cognitive-effort-and-confidence-effects-from-a-survey-of-knowledge-workers/)*

They also reported something less comfortable. The more they trusted the tool, the less critical thinking they reported doing. This is what people said about themselves, not what anyone observed, and it doesn’t tell us whether the output they checked was right. Still, it describes the trap well. Checking becomes the main job at the very moment when the page looks as if it has already been checked.

## What a program can check, and what it can’t

Code can ask three questions before a reader sees an answer. Does every sentence have a source? Does that source number exist? If the sentence names a person, does the source belong to that person? An answer that fails goes back once, and if it fails again, it isn’t shown.

In cv-search-rag, 24 questions produce 17 written answers, and all 17 pass the three checks. One of them is the answer about Ada’s dissertation. So the checks do their job and still let through a reply that should have been a refusal. “17 of 17” is not a grade for the answers. It’s the height of the bar. These checks catch a citation that is broken. They can’t catch one that is beside the point.

A fourth check is tempting: ask a second model whether each passage really supports its sentence. It would catch some cases like Ada’s. It would also be a model checking a model, with an error rate of its own, and a reader who sees the word *verified* would stop reading even sooner. If you add one, show its verdict as a hint next to the sentence, never as a stamp on the answer.

## The strongest objection

If I have to open every source, what did the tool save me? I could have searched on my own.

If you really had to open every one, I’d agree. You don’t. Most sentences in an answer are cheap to get wrong. You read them, they help you think, and nobody is hurt. Usually there’s one sentence you’re going to act on. It’s the one you’ll send to a colleague, put on a slide, or use to decide about a person. That’s the one to open. The tool took you from a thousand pages to one paragraph, which is a real saving. The last metre is still yours.

I’d add a limit. If an answer would hurt someone when it’s wrong, and you don’t have time to open even one source, then you don’t have time to use the answer.

## The cover test

This is an exercise for a class, and it works just as well alone.

1. Take the sentence that matters, and cover it.
2. Open the source and read only the passage.
3. Write, in your own words, the strongest sentence that this passage allows you to say.
4. Uncover the original and compare.

The order is what makes it work. If you read the claim first, you’ll find it in the passage, because you’re looking for it. If you read the passage first, you find out what it says. Suppose the claim is *led the Kubernetes project* and your own sentence is *worked on a project, and lists Kubernetes among the team’s tools*. You’ve just measured the distance between the two. If your sentence is weaker, use yours.

There’s a second step for when you have another minute. Swap the source for a different passage from the same document. Does the claim still look supported? If it does, the sentence is so general that nearly anything would support it, and the citation was decoration from the start.

In a classroom, give a group ten sentences with citations. Plant three that are wrong in different ways. One cites a real page about the wrong person. One names the right person with a stronger verb. One is a true sentence that doesn’t answer the question. The first is usually the easiest to catch. The third is Ada’s dissertation, and it’s worth talking about why it slips through.

## Try this today

Open the last answer that you copied from an AI tool into something you sent. Choose the one sentence that would embarrass you most if it were wrong. Cover it, open the source, and write your own version.

Then note how long it took. That number is the real price of the habit, and it’s almost always lower than the price of one correction sent to a whole team.

If the two match, you’ve lost a few minutes and gained a fact. If they don’t, send the correction today, while it’s still small.

## Sources

1. [Liu, Zhang & Liang · Evaluating Verifiability in Generative Search Engines (2023)](https://arxiv.org/abs/2304.09848)
2. [Wallat et al. · Correctness is not Faithfulness in RAG Attributions (2024)](https://arxiv.org/abs/2412.18004)
3. [Lee et al. · The Impact of Generative AI on Critical Thinking (CHI 2025)](https://www.microsoft.com/en-us/research/publication/the-impact-of-generative-ai-on-critical-thinking-self-reported-reductions-in-cognitive-effort-and-confidence-effects-from-a-survey-of-knowledge-workers/)

Related project: [Can a CV search answer only from what the CVs say?](https://www.estherkadosh.com/projects/search/cv-search-rag)

## Questions

**Does a citation prove a sentence?** No. A citation tells you where to look, not what you will find there. That a source supports a sentence is a claim of its own, and somebody has to check it.

**How often do cited sentences lack support?** In a 2023 check of four generative search engines, 51.5% of generated sentences were fully supported by citations, and 74.5% of citations supported their sentence. The products have changed since; the method of opening the pages has not.

**What can code check in a cited answer?** Whether every sentence has a source, whether that source number exists, and whether a source for a named person belongs to that person. These checks catch a broken citation, not one that is beside the point.

**What is the cover test?** Cover the sentence that matters, open the source and read only the passage, and write the strongest sentence it allows. Then uncover the original and compare. If your sentence is weaker, use yours.
