# Earnings Call Filter

Address: https://www.estherkadosh.com/projects/markets/earnings-call-filter
Published: December 2026
Topic: Financial markets
Author: Esther Kadosh

A filter that reads a company’s call with its investors, cuts the empty phrases and keeps the sentences that matter.

**In short.** A reader can skip about one sentence in ten of an earnings call: the stock phrases, such as welcomes, safe-harbour warnings, operator cues and thanks. On 171 public transcripts, a small filter catches 82.1% of that boilerplate and keeps 98.9% of the real sentences, macro-F1 0.921. The labels come from language models, not from people.

*The idea in one picture: greetings and legal warnings go, news stays. The sentences are invented.*

## What I built

- A program that reads a call sentence by sentence and marks what a reader can skip.
- A set of 2,500 labelled sentences, the examples that the filter learned from.
- A comparison of five learning methods, to find the best balance between cutting and keeping.
- A test on companies that the filter had never seen.

## Background

Four times a year, the heads of a public company present their results to investors in a phone call, and then answer questions. The written version of one call has about 370 sentences.

Many of them say nothing new: good afternoon, thank you for joining, next question please, and a long legal warning. A person skips these lines without thinking. A computer that measures the mood of the call does not, and counts every thank you as good news.

The two possible mistakes are not equal. Keeping one thank you too many costs nothing. Losing the sentence that says sales will fall can cost a lot. So the filter obeys one strict rule: at least 96 of every 100 real sentences must stay.

## How it works

1. **Collect**171 public calls of ten large technology companies, cut into sentences.
2. **Label**Language models mark 2,500 of the sentences as real content or as an empty phrase.
3. **Learn**Each sentence becomes a list of numbers that stands for its meaning. A simple model learns to separate the two kinds.
4. **Check**The filter is graded on 500 sentences it has never seen, and then on whole companies it has never seen.

## What came out

- **98.9%** Real sentences that stay; 439 of 444 in the test.
- **82.1%** Empty phrases that go; 46 of 56 in the test.
- **9 of 10** New companies where the rule still holds; The tenth came close, with 95.6%.

Understanding the meaning does most of the work

*Each feature set gets the same model and its own threshold, chosen on validation to keep 96% of real sentences. Test set: 500 sentences.*

How to read the chart: each bar is one version of the filter. A longer bar means more empty phrases cut, under the same rule about real sentences.

## What it means

About one sentence in ten can be skipped, and a small, cheap model is enough to find it. Clean the text first, and measure its mood after that.

## Words on this page

- **Earnings call** A phone call, usually four times a year, in which a company presents its results to investors.
- **Transcript** The written version of the call.
- **Boilerplate** Empty phrases that appear in almost every call, such as greetings and legal warnings.
- **Model** Here, a program that learns a rule from examples, then applies it to new sentences.
- **Regex** A pattern of letters that a program looks for, such as “thank you”.
- **Embedding** A list of numbers that stands for the meaning of a sentence. Similar sentences get similar numbers.
- **Threshold** The score above which a sentence is cut.
- **Macro-F1** One grade between 0 and 1 for the whole filter. The rare kind of sentence counts as much as the common kind.

## The full analysis: method, tests, limits and sources

**The question.** Which sentences of an earnings call can a reader skip? About one in ten. A small filter skips 82% of the stock phrases and keeps 98.9% of the real sentences.

### Results in numbers

The filter is held to one rule. It may drop a stock phrase, but it must keep at least 96% of the real sentences.

- **98.9%** Real sentences kept; 439 of the 444 real sentences in the test set. The floor is 96%.
- **82.1%** Boilerplate caught; 46 of the 56 stock phrases in the test set.
- **0.921** Macro-F1 on the test set; 95% bootstrap interval 0.878 to 0.957.

### What to remember

About one sentence in ten of an earnings call is a stock phrase. A simple linear model can drop most of them and keep almost every real sentence.

### So what

- Filter before you score tone or feed a model. Prepared remarks are 21.1% boilerplate, against 8.0% in the questions and answers.
- Set the error you cannot afford as a floor, then tune for the rest. Here, losing real content is that error.
- Test on a company the model never saw before you trust it on a new one.

### Why it matters

Analysts, search tools and language models all read these calls. Every stock phrase costs reading time and model tokens.

A tone score that counts “thank you” as positive measures politeness, not the business.

The cost is lopsided. Dropping one real sentence about guidance is worse than keeping ten welcomes.

### How it works

Two model judges, and a third when they disagree, label 2,500 sentences from 171 calls as real content or stock phrase. A small linear model learns from these labels and scores every sentence. The cut-off is chosen so that at least 96% of the real sentences stay.

*From transcript to filter*

### Abstract

Earnings calls mix numbers, guidance and answers with stock phrases: welcomes, safe-harbour warnings, operator cues and thanks. This filter drops the stock phrases but must keep at least 96% of the real sentences. On 171 public transcripts it keeps 98.9% of real sentences and catches 82.1% of boilerplate, macro-F1 0.921. Of five models, the two linear ones come first.

### Method

Three model judges label each sampled sentence. Judges 1 and 2 are gpt-4o-mini at temperature 0 and 0.3; gpt-4o votes only when they disagree:

$$ \hat{y} = \text{boilerplate} \iff \sum_{j=1}^{3} \mathbb{1}\left[ v_j = \text{boilerplate} \right] \ge 2 $$

v_j is judge j’s vote. Judges 1 and 2 agree on 99.9% of the 2,500 sentences.

Each sentence becomes one vector. MiniLM gives a vector h_t per token; the sentence vector is their mean, scaled to length 1:

$$ e = \frac{\sum_{t} m_t\, h_t}{\left\lVert \sum_{t} m_t\, h_t \right\rVert} $$

m_t is 1 for a real token and 0 for padding. The 384 numbers join 25 rule features and 6 speaker cues.

The model gives each sentence a boilerplate score s between 0 and 1. A sentence is skipped when s reaches the threshold τ. Two rates measure the result:

$$ R_{\text{real}}(\tau) = \frac{n_{\text{real}}(s < \tau)}{n_{\text{real}}}, \qquad R_{\text{bp}}(\tau) = \frac{n_{\text{bp}}(s \ge \tau)}{n_{\text{bp}}} $$

n counts sentences of one kind by their gold label. R_real is the share of real sentences kept, R_bp the share of boilerplate caught. Raising τ helps the first and hurts the second.

The threshold is chosen on the validation set, never on the test set:

$$ \tau^{*} = \arg\max_{\tau} F_1^{\text{macro}}(\tau) \quad \text{subject to} \quad R_{\text{real}}(\tau) \ge 0.96 $$

τ runs from 0.05 to 0.94 in steps of 0.01. Macro-F1 is the mean of the two classes’ F1 scores, so the rare class counts as much as the common one. Here τ* = 0.51.

### The numbers as a table

- **10.7%** Share of a call that is boilerplate; Mean over 171 calls, 6.5% to 17.1%. Prepared remarks: 21.1%.

| Model at threshold 0.5 | Macro-F1 | Real kept | Boilerplate caught |
| --- | --- | --- | --- |
| Linear SVM, calibrated | 0.921 | 98.9% | 82.1% |
| Logistic regression | 0.916 | 96.9% | 92.9% |
| Random forest | 0.861 | 99.8% | 60.7% |
| Gradient boosting | 0.856 | 99.6% | 60.7% |
| Naive Bayes | 0.830 | 99.8% | 53.6% |

Nine of these ten companies are on the [market map in the Lab](https://www.estherkadosh.com/lab/market-map), among the stocks that move like technology.

### A step further

On a company it never saw, the filter still keeps at least 96% of the real sentences in nine cases out of ten.

A test set from the same ten companies can flatter a model. So each company in turn is left out of training and used as the test.

Real content kept stays at or above the 96% floor for 9 companies. CSCO drops to 95.6%. Boilerplate caught varies more: the median is 78.8%, the lowest 56.0% (INTC).

Resampling the test set 2,000 times gives a macro-F1 interval of 0.878 to 0.957. Without the speaker cues the score is 0.906, inside that interval.

So speaker cues are a lead, not a proven gain. They caught 4 more boilerplate sentences out of 56.

On a company it never saw, the floor holds 9 times in 10

*Each row: trained on the other nine companies, threshold chosen on their validation sentences, tested on the 250 sentences of this one.*

[The analysis and its test](https://github.com/estherkadosh/earnings-call-filter/blob/main/callfilter/models.py)

### Limits

- Ten large technology companies, 2016 to 2020. Banks or retailers may use other stock phrases.
- Language models made the labels with one rubric. Their agreement is not proof that the labels are right.
- The test set holds 56 boilerplate sentences, so one sentence moves boilerplate recall by about two points.
- In the gold set every operator sentence is boilerplate. The speaker cues get that part for free.

### References

1. Roozen and Lelli (2021). Stock Values and Earnings Call Transcripts: a Sentiment Analysis Dataset. DataverseNL, CC0 1.0. [Link](https://doi.org/10.34894/TJE0D0)
2. Reimers and Gurevych (2019). Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks. arXiv:1908.10084. [Link](https://arxiv.org/abs/1908.10084)
3. Wang, Wei, Dong, Bao, Yang and Zhou (2020). MiniLM: Deep Self-Attention Distillation for Task-Agnostic Compression of Pre-Trained Transformers. arXiv:2002.10957. [Link](https://arxiv.org/abs/2002.10957)
4. Gilardi, Alizadeh and Kubli (2023). ChatGPT Outperforms Crowd-Workers for Text-Annotation Tasks. arXiv:2303.15056. [Link](https://arxiv.org/abs/2303.15056)

## Questions

**How well does the filter keep real sentences?** On 171 public transcripts it keeps 98.9% of real sentences, 439 of the 444 in the test set, above the 96% floor. It catches 82.1% of boilerplate, and macro-F1 is 0.921.

**How much of a call is boilerplate?** 10.7% on average over 171 calls, from 6.5% to 17.1%. Prepared remarks are 21.1% boilerplate, against 8.0% in the questions and answers.

**Does the filter work on a company it never saw?** Each company in turn is left out of training and used as the test. Real content kept stays at or above the 96% floor for 9 companies, and CSCO drops to 95.6%. Boilerplate caught varies more, with a median of 78.8%.

**What should a company do differently?** Filter before you score tone or feed a model. Set the error you cannot afford as a floor, then tune for the rest; here, losing real content is that error. Test on a company the model never saw before you trust it on a new one.
