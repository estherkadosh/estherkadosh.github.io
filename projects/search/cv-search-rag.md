# Can a CV search answer only from what the CVs say?

Address: https://www.estherkadosh.com/projects/search/cv-search-rag
Published: December 2026
Topic: Search and retrieval
Author: Esther Kadosh

Yes, if the search finds the right passage. Closest match answers 16 of 16 questions correctly. A search built for variety answers 9.

**In short.** A CV search answers only from the CVs when the search finds the right passage. The test has 24 questions over five invented one-page CVs. Plain similarity search answers 16 of 16 answerable questions correctly; a search built for variety (MMR) answers 9. Code checks every citation; the gold set shows the mechanism, not a general rate.

## Results

- **16 of 16** Correct answers, similarity search; 16 questions whose answer is in the CVs.
- **9 of 16** Correct answers, MMR; Same questions. MMR drops the passages that hold the answer.
- **7 of 8** Correct refusals, similarity search; 8 questions with no answer in the CVs. MMR: 8 of 8.

Similarity search finds the answer more often

*24 questions over 5 invented CVs, gpt-4o-mini.*

## What to remember

Variety is a cost in retrieval when the answer sits in one document. MMR traded the proving passages for other people's CVs.

## So what

- Measure retrieval on its own, before the model, with the proving passages marked in the gold set.
- Choose variety only when answers are spread over many documents.
- Check citations in code, not in a prompt. The model should not grade itself.

## Details

### Why it matters

A search over CVs must not move one person's experience onto another name. That error reads fluently and can cost someone a job.

Retrieval decides what the model can see. If the proving passage is not retrieved, no prompt can save the answer.

### How it works

Five invented CVs are cut into ten passages. For each question the search hands six of them to a language model, which must cite a passage for every sentence. Code checks every citation. An answer that fails twice becomes a refusal.

*Retrieval pipeline*

### Abstract

Can a CV search answer only from what the CVs say? 5 invented CVs become 10 chunks, the 6 closest go to gpt-4o-mini, and code checks every citation. Plain similarity search answers 16 of 16 answerable questions correctly; MMR, built for variety, answers 9. The gold set has 24 questions over five one-page CVs, so it shows the mechanism, not a general rate.

### Method

Chunks and questions become vectors with MiniLM. Similarity search ranks chunks by cosine similarity:

$$ \cos(q, d) = \frac{q \cdot d}{\lVert q \rVert\, \lVert d \rVert} $$

q is the question’s vector and d a chunk’s. The 6 highest go to the model, numbered.

MMR picks chunks one at a time and trades relevance against variety:

$$ \text{next} = \underset{d \in C \setminus S}{\mathrm{arg\,max}} \Big[ \lambda \cos(q, d) - (1 - \lambda) \max_{d' \in S} \cos(d, d') \Big] $$

C holds the 20 best candidates and S the chunks already picked. λ = 1 is plain relevance; the results here use λ = 0.5.

Every sentence must cite a numbered passage that exists and belongs to the person it names. A failing answer goes back once, then is rejected.

Evidence recall asks whether retrieval finds every passage that proves the answer:

$$ \text{evidence recall@}k = \frac{1}{|Q|} \sum_{q \in Q} \mathbf{1}\left[ E_q \subseteq \text{top}_k(q) \right] $$

E_q is the set of proving passages for question q, marked in the gold set. This measure calls no model.

### The numbers as a table

| Measure | Similarity search | MMR |
| --- | --- | --- |
| Passage with the answer retrieved | 16 of 16 | 9 of 16 |
| Correct answers | 16 of 16 | 9 of 16 |
| Refused although the answer is there | 0 of 16 | 5 of 16 |
| Correct refusals | 7 of 8 | 8 of 8 |

With a second model, gpt-6-luna, similarity search answers 16 of 16 and MMR 9 of 16.

### A step further

Variety drops nine passages that hold an answer, and seven questions lose their evidence. That is the whole gap between 16 and 9 correct answers.

This analysis calls no model. For each answerable question it asks whether every proving passage was retrieved, across k and λ.

At k = 6 and λ = 0.5, MMR drops 41 chunks that similarity keeps. 9 hold a proving passage, and 7 questions lose their evidence.

That is the whole gap between 16 and 9 correct answers. The variety MMR adds comes from other people’s CVs.

Raising λ to 0.75 recovers most of it: 88% at k = 6. With 10 chunks in the index, these shares describe this index only.

Similarity finds every proving passage from k = 6; MMR needs the whole index

*16 answerable questions, 10 chunks in the index, MiniLM embeddings. Retrieval only, no model calls.*

[The analysis and its test](https://github.com/estherkadosh/cv-search-rag/blob/main/retrieval_sweep.py)

### Limits

- The checks prove a citation exists, not that it supports the sentence.
- Every PDF is one page long, so the page number is always 1.
- The mode is chosen on the same 24 questions it is reported on.
- 6 of 10 chunks are retrieved, so the model sees 60% of the collection.

### References

1. Carbonell and Goldstein (1998). The use of MMR, diversity-based reranking for reordering documents and producing summaries. SIGIR 1998. [Link](https://doi.org/10.1145/290941.291025)
2. Lewis et al. (2020). Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. NeurIPS 2020. [Link](https://arxiv.org/abs/2005.11401)
3. Reimers and Gurevych (2019). Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks. EMNLP 2019. [Link](https://arxiv.org/abs/1908.10084)
4. Wang et al. (2020). MiniLM: Deep Self-Attention Distillation for Task-Agnostic Compression of Pre-Trained Transformers. NeurIPS 2020. [Link](https://arxiv.org/abs/2002.10957)

## Questions

**How often does each retrieval mode answer correctly?** Plain similarity search answers 16 of 16 answerable questions correctly, and MMR answers 9 of 16. The gold set has 24 questions over five one-page CVs, so it shows the mechanism, not a general rate.

**Why does MMR answer fewer questions?** MMR trades relevance for variety. At k = 6 and λ = 0.5 it drops 41 chunks that similarity keeps. 9 of them hold a proving passage, and 7 questions lose their evidence. The variety it adds comes from other people's CVs.

**What do the citation checks prove?** That every sentence cites a numbered passage that exists and belongs to the person it names. A failing answer goes back once, then is rejected. The checks prove a citation exists, not that it supports the sentence.

**What should a company do differently?** Measure retrieval on its own, before the model, with the proving passages marked in the gold set. Choose variety only when answers are spread over many documents. Check citations in code, so the model does not grade itself.
