# Memory Is a Path, Not a Shelf

Address: https://www.estherkadosh.com/essays/memory-is-a-path
Published: December 2026
Topic: Agent memory
Author: Esther Kadosh

HeLa-Mem, a 2026 design for the memory of AI agents, copies three habits of the brain: link, strengthen and sleep.

**In short.** HeLa-Mem (Zhu et al., ACL 2026) stores the memories of an AI agent as a network and not as a list. Memories that are used together get a stronger link, as in Hebb’s rule for nerve cells. A second agent turns the busiest clusters into short, reusable knowledge. On long conversations, HeLa-Mem answered better while reading less text.

*A shelf keeps notes apart and finds one by search; a path links them, so the strong links lead from the cake to the nuts.*

An agent is asked to order a cake for Thursday’s team meeting. It does well. It finds the date, the address and the best cake in town, an almond cake, and it pays. On Thursday Dana looks at the table and asks for a glass of water.

One of the agent’s notes said that Dana cannot eat nuts. Another said that she comes to every team meeting. Every piece was there. Nothing led from the cake to Dana.

A colleague would have stopped at the word “meeting” for half a second and thought: who is coming? Here is the claim. We build memory for machines like a shelf, where every item waits until somebody calls its name. Human memory works more like a path across a field. The path is there because people walked it, and it gets wider each time they do. In 2026 a group of researchers built the memory of an agent that way. They called it HeLa-Mem.

## Two memories, and the way back

In 1890 the psychologist [William James](https://psychclassics.yorku.ca/James/Principles/prin16.htm) separated two kinds of memory. Primary memory holds the last few seconds, which haven’t left the mind yet. Secondary memory holds everything that has left and can come back.

An agent has both. Its primary memory is the context window: your instructions, the conversation, the page it has just opened. Its secondary memory is whatever we let it write down.

People and machines differ in the way back. A machine looks things up. You hand it a question, and it hands back the notes whose meaning comes closest. A note about nuts isn’t close to a question about cake. People do something else. You smell wet paint, and you’re in a stairwell you haven’t thought about for twenty years. You didn’t search for the stairwell.

Vannevar Bush described this in 1945. The mind, he wrote, jumps from one thing to the next along a web of trails. He added a detail that many designs for memory still leave out:

> “trails that are not frequently followed are prone to fade”

*[Bush · As We May Think (The Atlantic, 1945)](https://www.w3.org/History/1945/vbush/vbush6.shtml)*

## How a brain makes a path

In 1949 [Donald Hebb](https://doi.org/10.4324/9781410612403) proposed a mechanism. When one nerve cell keeps helping another to fire, the connection between them grows stronger.

At night the paths are looked after. [Giulio Tononi and Chiara Cirelli](https://pmc.ncbi.nlm.nih.gov/articles/PMC3921176/) argue that a day of learning strengthens so many connections that the brain has to turn them down again. They call sleep “the price the brain pays for plasticity”.

## What HeLa-Mem does

The title of [the paper](https://arxiv.org/abs/2604.16839) explains the name: Hebbian learning and associative memory. Its authors start from a complaint. Today’s agents keep each memory as a separate item and fetch it by similarity. Three things that a brain does are missing, they write: “association, consolidation, and spreading activation”. So they built all three.

**Association.** Each memory of a conversation is a point in a network. When two memories are called up together, the link between them gets stronger. That is Hebb’s rule, with notes in place of nerve cells.

**Spreading activation.** To remember, the agent searches once, as before, and then it walks. The search finds the first memory. The strong links find the rest. This is the step from the cake to Dana.

**Consolidation.** A second agent, which the authors call a Reflective Agent, looks for the busiest clusters in the network. It rewrites each of them as a short piece of general knowledge and keeps it in a separate store. In our example, two notes about Dana would become one fact about team meetings. I think of it as the machine’s night of sleep.

The authors tested HeLa-Mem on LoCoMo, a set of very long conversations with questions about them. It answered better than the systems it was compared with, in all four kinds of question, and it read less text to do so. That test asks about old conversations. It doesn’t measure thinking.

## Do it this week

You don’t need the code of the paper to borrow its idea. In a chat with one file of notes, two messages are enough. Send the first one before the work:

*Before you answer, list the people, places and earlier decisions that this task touches. For each one, look in my notes and follow one link. Tell me which notes you used.*

Send the second one after it:

*Write what we learned today as short notes, each with its date and its source. Link each note to the ones it belongs with. Merge the ones that say the same thing.*

In an agent of your own, the idea is one table with three columns: note, note, strength. Raise the strength when two notes help in the same task. Lower all of them a little every night.

## The strongest objection

Association also lies. In 1995 [Henry Roediger and Kathleen McDermott](https://doi.org/10.1037/0278-7393.21.4.803) read people lists of related words, such as bed, rest and awake. The word that ties them together, sleep, was never on the list. People recalled such missing words anyway, 40% of the time in the first experiment and 55% in the second.

> “People remember events that never happened.”

*[Roediger & McDermott · Creating False Memories (J. Exp. Psychology, 1995)](https://doi.org/10.1037/0278-7393.21.4.803)*

When many paths lead to a thing, you arrive there whether it was real or not. So every note keeps its date and its source, and the agent says which way it came. A link is a reason to look. It isn’t a reason to believe.

## Will it think like a person?

No. It will remember a little more like one, and that is worth having. It will get from the cake to Dana. It won’t feel its face go red when she asks for water.

So choose one task that comes back every week. Write five notes about it and link them. Next week, see what the agent brings you before you ask. And find out who can’t eat nuts.

## Sources

1. [James · The Principles of Psychology, chapter XVI (1890)](https://psychclassics.yorku.ca/James/Principles/prin16.htm)
2. [Hebb · The Organization of Behavior (1949)](https://doi.org/10.4324/9781410612403)
3. [Tononi & Cirelli · Sleep and the Price of Plasticity (Neuron, 2014)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3921176/)
4. [Zhu et al. · HeLa-Mem: Hebbian Learning and Associative Memory for LLM Agents (ACL, 2026)](https://arxiv.org/abs/2604.16839)
5. [Roediger & McDermott · Creating False Memories (J. Exp. Psychology, 1995)](https://doi.org/10.1037/0278-7393.21.4.803)
6. [Bush · As We May Think (The Atlantic, 1945)](https://www.w3.org/History/1945/vbush/vbush6.shtml)

Related project: [Can a CV search answer only from what the CVs say?](https://www.estherkadosh.com/projects/search/cv-search-rag)

## Questions

**What is HeLa-Mem?** A memory design for AI agents from 2026. It keeps memories as a network, strengthens the links between memories that are called up together, and lets a second agent turn the busiest clusters into short general knowledge.

**What are primary and secondary memory?** Primary memory holds the last few seconds. Secondary memory holds everything that has left the mind and can come back. In an agent, the first is the context window and the second is what it writes down.

**How can I use the idea without code?** With one file of notes and two messages. Before the work, ask the chat to follow one link from each person, place and decision. After it, ask for short dated notes that are linked and merged.

**What can go wrong?** Association also invents. People recalled words that were never on the list 40% of the time in one experiment and 55% in the next. So every note keeps its date and its source.
