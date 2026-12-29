# Eighty-Six Billion Neurons and a Graphics Card

Address: https://www.estherkadosh.com/essays/eighty-six-billion-neurons
Published: December 2026
Topic: Brains and machines
Author: Esther Kadosh

The brain gave us the neural network. Where the two differ shows what is still missing, and what remains our job.

**In short.** Artificial networks copied a few physical ideas from the brain, units, weights and layers, and borrowed several of its ways of learning. The parts they didn’t copy, spikes, chemistry, energy and a body, explain most of what they still can’t do. The brain has about 86 billion neurons and runs on about 20 watts; one graphics card draws several hundred.

*The brain runs on about 20 watts and a graphics card on several hundred; networks copied units, weights and layers, not spikes, a body or a childhood.*

A child turns a page in a picture book and meets a giraffe. One drawing, one word from a parent. A week later, at the zoo, the child points at a real one, seen from the side and half hidden by a tree, and says the word. Nobody showed the child a thousand labelled giraffes. Nobody measured the error and sent it back through the layers.

The machine that learns the same word sits in a rack. It needs a large pile of labelled images, a graphics card drawing several hundred watts, and a training loop that nudges millions of numbers a little at a time. Afterwards it recognises giraffes very well, often better than the child at odd angles. It still doesn’t know that a giraffe can’t walk through a door.

Both are called neural networks. The name is fair and misleading at once, and the useful lesson sits between the two. Here is the claim. Artificial networks copied a few physical ideas from the brain and borrowed several of its ways of learning. The parts they didn’t copy explain most of what they still can’t do, and those same parts tell us what to practise.

## What was copied

The resemblance began on paper. In 1943, [McCulloch and Pitts](https://doi.org/10.1007/BF02478259) described a neuron as a unit that fires or stays silent depending on the sum of its inputs, and showed that networks of such units can compute logic. Fifteen years later, [Rosenblatt’s perceptron](https://doi.org/10.1037/h0042519) added the decisive part: the weights on the inputs could be learned from examples instead of written by hand.

The map is simple. A unit stands for a neuron. A weight stands for a synapse, the strength of one connection. A layer stands for a stage of processing. When a network learns, it changes its weights. When a brain learns, it changes its synapses. That much is a real likeness and not just a figure of speech.

The visual cortex supplied the most famous loan. In 1962, [Hubel and Wiesel](https://doi.org/10.1113/jphysiol.1962.sp006837) recorded single cells in the cat’s visual cortex. Some responded to an edge at one angle in one small patch of the visual field. Others responded to the same edge anywhere in a larger patch. Small detectors, repeated across the image and then pooled: that is the idea behind convolution. A line of work from Fukushima’s neocognitron in 1980 to today’s image models was built on it.

The numbers deserve some respect too. A careful count in adult male brains found about 86 billion neurons and roughly as many other cells ([Azevedo et al. · Equal Numbers of Neuronal and Nonneuronal Cells (J. Comp. Neurol., 2009)](https://doi.org/10.1002/cne.21974)). That is not the hundred billion neurons, with ten times as many glial cells, that is still widely quoted. Even here, the brain had to correct a round number that everyone repeated without checking.

## What was not copied

The differences start with the signal. A real neuron talks in brief electrical spikes, and when a spike arrives can matter as much as whether it arrives. An artificial unit passes a continuous number at every step. Time doesn’t exist for it unless we build it in.

Then chemistry. A synapse is not one number. It works through dozens of chemical messengers and changes on several time scales at once, and the brain has many kinds of cells with different jobs. A layer in a network has one kind of unit, copied a few thousand times.

Then energy. The figure usually given for the whole human brain is about 20 watts. An energy audit of the cortex puts the cost of signalling at 35 times the cost of computing ([Levy & Calvert · Communication Consumes 35 Times More Energy Than Computation (PNAS, 2021)](https://doi.org/10.1073/pnas.2008173118)). A single graphics card is rated at several hundred watts, and large models are trained on thousands of them for weeks. The brain isn’t efficient by accident. It is organised around the cost of talking.

Then learning itself. Networks learn by backpropagation, described for neurone-like units by [Rumelhart, Hinton and Williams](https://doi.org/10.1038/323533a0) in 1986. Compute the error at the output, then send exact error signals backwards through every layer. Nobody has found that machinery in the brain. Whether the cortex does something close to it is an open question. One review argues that feedback connections might approximate it ([Lillicrap et al. · Backpropagation and the Brain (Nat. Rev. Neurosci., 2020)](https://doi.org/10.1038/s41583-020-0277-3)).

Finally, a body and a lifetime. A child learns while moving, touching, failing and being comforted, for years, with wants of its own. A model learns from a fixed collection of text and images that somebody else chose. Anthony Zador puts one consequence sharply:

> “Here we argue that most animal behavior is not the result of clever learning algorithms—supervised or unsupervised—but is encoded in the genome.”

*[Zador · A Critique of Pure Learning (Nature Communications, 2019)](https://doi.org/10.1038/s41467-019-11786-6)*

If he is right, part of the child’s quick learning was done in advance, by evolution, and compressed into the wiring the child was born with. The training set started long before the picture book.

## What thinking has in common

Some likenesses run deeper than wiring. Both systems learn from examples rather than rules, and both run on prediction. Dopamine neurons in the monkey brain fire in a way that tracks the gap between the reward expected and the reward received ([Schultz, Dayan and Montague](https://doi.org/10.1126/science.275.5306.1593), 1997). That gap is the same quantity that drives temporal-difference learning in machines. The learner in the [decision-lab](https://www.estherkadosh.com/projects/agents/decision-lab) exhibit improves from exactly that kind of error.

Hassabis and colleagues traced more ideas that moved from one field to the other, among them attention, episodic memory and replay ([Hassabis et al. · Neuroscience-Inspired Artificial Intelligence (Neuron, 2017)](https://doi.org/10.1016/j.neuron.2017.06.011)). A rat that has run a maze replays the route in its hippocampus while it rests. A game-playing network that stores its past experience and samples it again during training learns more steadily. The words travel faster than the mechanisms, though. Attention in a transformer is a weighted average over the words in its context. Attention in a person involves a whole body that is tired, curious or afraid.

Turing saw the learning part coming in 1950, in the same paper that asked whether machines can think:

> “Instead of trying to produce a programme to simulate the adult mind, why not rather try to produce one which simulates the child's?”

*[Turing · Computing Machinery and Intelligence (Mind, 1950)](https://doi.org/10.1093/mind/LIX.236.433)*

Three quarters of a century later, that is roughly how we build them. We still don’t know how to give them the childhood.

## Why general intelligence isn’t here yet

Lake and colleagues listed what separates current systems from human learners ([Lake et al. · Building Machines That Learn and Think Like People (BBS, 2017)](https://arxiv.org/abs/1604.00289)). People build causal models of the world. They start with intuitive physics and psychology. They combine what they already know into new ideas quickly. Each item matches a known weakness.

Models need many examples where a person needs a few. They predict well inside their training data and less well when the situation changes in a way that requires knowing why things happen. They forget: train a network on a new task and it tends to overwrite the old one. The problem is common enough to have a name, catastrophic forgetting ([Kirkpatrick et al. · Overcoming Catastrophic Forgetting in Neural Networks (PNAS, 2017)](https://arxiv.org/abs/1612.00796)). They have no goals of their own, only objectives that somebody set. And their words aren’t anchored in a world they can push against and get pushed back by.

## The strongest objection

The other side of this debate has a serious argument, and it has won before. Richard Sutton looked back over seventy years of the field:

> “The biggest lesson that can be read from 70 years of AI research is that general methods that leverage computation are ultimately the most effective, and by a large margin.”

*[Sutton · The Bitter Lesson (2019)](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)*

Each time researchers built human knowledge into a system, a more general method with more computation eventually beat it. It happened in chess, in Go, in speech recognition and in vision. On this view, the gaps above are not walls. They are what the current scale looks like, and more data and compute will close them as they closed the others.

I take this seriously, and I can’t rule it out. So far the record is on Sutton’s side. But two of the gaps don’t look like problems of size. A system that learns once from a fixed collection and is then frozen has no lifetime in which to learn without forgetting. And a system with no stakes of its own has nothing it can be held to. Scale may well produce a model that answers like a person. It doesn’t, by itself, produce someone who is responsible for the answer.

## What stays human

So here is where I land. The human brain is slow. It is biased in ways that fill textbooks, and it gets tired after lunch. It is also, for now, the only part of the system that can choose the question, decide what matters, judge whether a result is good, and be held to account when it isn’t. That isn’t a compliment. It’s a job description.

Four habits follow from it, and none of them needs a lab.

1. **Write the question before you open the tool.** One sentence, in your own words. If you can’t write it, the tool will happily answer a different one.
2. **Decide what would change your mind.** Before you see the result, write down the result that would make you act differently.
3. **Check one claim at its source.** Not all of them. The one you’re going to act on.
4. **Sign it.** When you pass the work on, say what you checked and what you didn’t. A model can’t do that part for you, and people who do it reliably are rare enough to be valuable.

Once a month, try one thing the old way. Learn a small skill from a single example, by hand, and count the attempts. It’s a cheap reminder of what 20 watts can do, and of how much of it was never in any training set.

## Sources

1. [Zador · A Critique of Pure Learning (Nature Communications, 2019)](https://doi.org/10.1038/s41467-019-11786-6)
2. [Turing · Computing Machinery and Intelligence (Mind, 1950)](https://doi.org/10.1093/mind/LIX.236.433)
3. [Sutton · The Bitter Lesson (2019)](http://www.incompleteideas.net/IncIdeas/BitterLesson.html)
4. [Azevedo et al. · Equal Numbers of Neuronal and Nonneuronal Cells (J. Comp. Neurol., 2009)](https://doi.org/10.1002/cne.21974)
5. [Levy & Calvert · Communication Consumes 35 Times More Energy Than Computation (PNAS, 2021)](https://doi.org/10.1073/pnas.2008173118)
6. [Lillicrap et al. · Backpropagation and the Brain (Nat. Rev. Neurosci., 2020)](https://doi.org/10.1038/s41583-020-0277-3)
7. [Hassabis et al. · Neuroscience-Inspired Artificial Intelligence (Neuron, 2017)](https://doi.org/10.1016/j.neuron.2017.06.011)
8. [Lake et al. · Building Machines That Learn and Think Like People (BBS, 2017)](https://arxiv.org/abs/1604.00289)
9. [Kirkpatrick et al. · Overcoming Catastrophic Forgetting in Neural Networks (PNAS, 2017)](https://arxiv.org/abs/1612.00796)
10. [McCulloch & Pitts · A Logical Calculus of the Ideas Immanent in Nervous Activity (Bull. Math. Biophys., 1943)](https://doi.org/10.1007/BF02478259)
11. [Rosenblatt · The Perceptron (Psychological Review, 1958)](https://doi.org/10.1037/h0042519)
12. [Hubel & Wiesel · Receptive Fields, Binocular Interaction and Functional Architecture in the Cat's Visual Cortex (J. Physiol., 1962)](https://doi.org/10.1113/jphysiol.1962.sp006837)
13. [Rumelhart, Hinton & Williams · Learning Representations by Back-Propagating Errors (Nature, 1986)](https://doi.org/10.1038/323533a0)
14. [Schultz, Dayan & Montague · A Neural Substrate of Prediction and Reward (Science, 1997)](https://doi.org/10.1126/science.275.5306.1593)

Related project: [What does a wrong model cost an agent?](https://www.estherkadosh.com/projects/agents/decision-lab)

## Questions

**What did artificial networks copy from the brain?** A unit that fires depending on the sum of its inputs, weights learned from examples, and layers as stages of processing. From the visual cortex came small detectors repeated across an image and then pooled: the idea behind convolution.

**How many neurons does the brain have?** A careful count in adult male brains found about 86 billion neurons and roughly as many other cells. That is not the hundred billion neurons, with ten times as many glial cells, that is still widely quoted.

**How does the brain's energy use compare?** The usual figure for the whole brain is about 20 watts, and signalling costs 35 times as much as computing. A single graphics card is rated at several hundred watts, and large models train on thousands of them for weeks.

**What stays the human's job?** Choosing the question, deciding what matters, judging whether a result is good, and being held to account when it is not. Four habits follow: write the question first, decide what would change your mind, check one claim at its source, and sign it.
