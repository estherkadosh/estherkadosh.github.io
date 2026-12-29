# Does an LLM reranker put the right ticket in the top five?

Address: https://www.estherkadosh.com/projects/search/llm-rerank-eval
Published: December 2026
Topic: Search and retrieval
Author: Esther Kadosh

Yes, if the model may read enough. With 15 tickets to read, all the right ones reach the top five. Keyword search alone brings 78%.

**In short.** An LLM reranker puts every right ticket in the top five when it may read 15 candidates. The test uses 21 Hebrew support tickets and 10 queries. Recall@5 rises from 0.783 with keyword search (BM25) alone to 1.000 after reranking, for about $0.067 per 1,000 queries. Ten queries and one annotator leave the size of the gain uncertain.

## Results

- **1.000** Recall@5 after reranking 15 candidates; BM25 alone: 0.783. 10 queries, 21 tickets.
- **1.000** MRR@5 after reranking; BM25 alone: 0.767. The same at N = 5, 10 and 15.
- **3 of 3** Runs with identical scores; Repeats with identical scores, gpt-6-luna at temperature 0.

Recall@5 grows with the candidate pool

*10 queries over 21 tickets, mean of 3 runs, gpt-6-luna. The dashed line is BM25 alone.*

## What to remember

A reranker can only reorder what the first stage hands it. The gain comes from handing it more candidates, at a fraction of a cent per hundred queries.

## So what

- Give the reranker enough candidates to find what the keywords missed.
- Report an interval with every gain measured on a handful of queries.
- Price the model per thousand queries before arguing about it. Here it is under ten cents.

## Details

### Why it matters

Readers look at the first few results. A relevant ticket in sixth place is a missed answer.

Keyword search misses rephrased complaints. A language model reads meaning, but every call costs money and time.

### How it works

A keyword search ranks 21 support tickets. A language model reads the first 5, 10 or 15 and puts them in a new order. The score is the share of the right tickets that reach the top five, over ten test queries.

*Two-stage retrieval*

### Abstract

Does an LLM reranker put the right support ticket in the top five, and at what cost? BM25 ranks 21 Hebrew tickets, the top N go to gpt-6-luna to be reordered, and a paired bootstrap over 10 queries gives intervals. With 15 candidates, Recall@5 rose from 0.783 to 1.000, a gain of +0.217 (95% interval 0.083 to 0.350), for about $0.067 per 1,000 queries. Ten queries and one annotator make the intervals wide: the direction is clear, the size is not.

### Method

BM25 scores each ticket d against a query q from word counts:

$$ \text{BM25}(q, d) = \sum_{w \in q} \text{IDF}(w)\, \frac{f(w, d)\,(k_1 + 1)}{f(w, d) + k_1 \left(1 - b + b\, \frac{|d|}{\text{avgdl}}\right)} $$

f(w, d) counts the word in the ticket, |d| is its length and IDF rewards rare words. Here k1 = 1.5 and b = 0.75.

The model sees the top N and returns their IDs in order. Two measures score the result:

$$ \text{Recall@5} = \frac{|\text{relevant} \cap \text{top 5}|}{|\text{relevant}|}, \qquad \text{MRR@5} = \frac{1}{\text{rank of the first relevant}} $$

MRR@5 is zero when no relevant ticket reaches the top five. Both are averaged over the queries.

Each query has two scores, with and without the reranker. The paired bootstrap keeps them together:

$$ \Delta^{*} = \frac{1}{m} \sum_{i=1}^{m} \left( s^{\text{rerank}}_{q^{*}_i} - s^{\text{BM25}}_{q^{*}_i} \right) $$

Draw m = 10 queries with replacement and take the mean gain. Repeat 10,000 times; the middle 95% of the gains is the interval.

$$ \text{cost} = \frac{T_{\text{in}}\, c_{\text{in}} + T_{\text{out}}\, c_{\text{out}}}{10^{6}} $$

T counts the tokens of the exact prompt and of a five-ID reply. At December 2026 prices, c is 0.10 USD in and 0.50 USD out per million tokens.

### The numbers as a table

| Candidates | Recall@5, BM25 | Recall@5, best possible | Recall@5, reranked | MRR@5, BM25 | MRR@5, reranked |
| --- | --- | --- | --- | --- | --- |
| 5 | 0.783 | 0.783 | 0.783 | 0.767 | 1.000 |
| 10 | 0.783 | 0.900 | 0.900 | 0.767 | 1.000 |
| 15 | 0.783 | 1.000 | 1.000 | 0.767 | 1.000 |

### A step further

With only ten queries, the gain is clear of chance only when the model reads 15 tickets. That costs about 7 cents per 1,000 queries.

Ten queries are few, so every gain gets an interval. The bootstrap resamples queries and keeps each query’s two scores together.

At N = 5 the reranker cannot raise recall: it only reorders what BM25 found. It still lifts MRR@5 by +0.233 (interval 0.050 to 0.417).

At N = 10 the recall interval, 0.000 to 0.233, touches zero. At N = 15 it does not: 0.083 to 0.350.

The money is small. At N = 15 the model reads 593 input tokens a query, about $0.067 per 1,000 queries. Here the limit is the candidate pool, not the bill.

The recall gain clears zero only with 15 candidates

*Paired bootstrap over 10 queries, 10,000 resamples. Right: model cost per 1,000 queries, from tokens of the exact prompts.*

[The analysis and its test](https://github.com/estherkadosh/llm-rerank-eval/blob/main/uncertainty.py)

### Limits

- With 15 candidates, the model reads 71% of the collection.
- Some relevant tickets score zero in BM25 and enter by list order.
- The gold labels come from one annotator.
- 10 queries show the shape of the effect, not its size.
- The reranker cannot add a ticket that BM25 did not hand over.

### References

1. Robertson and Zaragoza (2009). The Probabilistic Relevance Framework: BM25 and Beyond. Foundations and Trends in Information Retrieval 3, 333–389. [Link](https://doi.org/10.1561/1500000019)
2. Nogueira and Cho (2019). Passage Re-ranking with BERT. arXiv:1901.04085. [Link](https://arxiv.org/abs/1901.04085)
3. Sun et al. (2023). Is ChatGPT Good at Search? Investigating Large Language Models as Re-Ranking Agents. EMNLP 2023. [Link](https://aclanthology.org/2023.emnlp-main.923/)
4. Efron and Tibshirani (1993). An Introduction to the Bootstrap. Chapman and Hall.

## Questions

**How much does the reranker improve Recall@5?** With 15 candidates, Recall@5 rises from 0.783 to 1.000, a gain of +0.217 with a 95% interval of 0.083 to 0.350. The interval comes from a paired bootstrap over 10 queries.

**Why does the reranker not raise recall with 5 candidates?** A reranker can only reorder what BM25 hands it. At N = 5 it cannot raise recall, but it still lifts MRR@5 by +0.233, with an interval of 0.050 to 0.417.

**What does the reranker cost?** At N = 15 the model reads 593 input tokens a query, about $0.067 per 1,000 queries. Here the limit is the candidate pool, not the bill.

**What should a company do differently?** Give the reranker enough candidates to find what the keywords missed. Report an interval with every gain measured on a handful of queries. Price the model per thousand queries before arguing about it: here it is under ten cents.
