# News Signals

Address: https://www.estherkadosh.com/projects/markets/news-signals
Published: August 2026
Analysis updated: December 2026
Topic: Financial markets
Author: Esther Kadosh

A live app that ranks 505 large American companies by the tone of their news, from the best to the worst.

**In short.** News sentiment predicts tomorrow’s returns only on paper. Qwen3-4B scores 131,148 articles about S&P 500 companies. A long-short portfolio on the daily tone reaches t = 2.16 from close to next close over 154 days. From the next open, the first price surely after the news, it is −0.68. The articles carry a date and no clock time.

The news in the app ends on 13 August 2026. The app runs on a free server that falls asleep. If it does, press “Yes, get this app back up” and wait a minute.

*The live app. Every company gets a card with its score, its price chart and the news behind it.*

## What I built

- Programs that collect the news from five sources: 131,148 articles, from January 2024 to August 2026.
- An article reader: a language model gives every article a score, from −1 (bad news for the company) to +1 (good news).
- An app where anyone can open the ranking, see a company’s price next to its news, and read the headlines behind the score.
- A test on real prices: could someone have earned money from the ranking?

## Background

Stock prices move when people learn something new. A company reports strong results, the news spreads, and the price rises. So the idea is tempting: let a computer read all the news, and buy the companies with the best of it.

The catch is time. By the time an article is published, other people have read it too. A test on past prices can look wonderful only because it uses news that nobody could have known at that moment. The trap is well known, and still easy to miss.

This project builds the whole chain, from the raw article to a ranking that anyone can open. Then it tries hard to break its own good result.

## How it works

1. **Collect**Five sources, one row per article, duplicates removed.
2. **Read**Qwen3-4B, a small free language model, gives every article a score.
3. **Rank**The scores of one company on one day become one number, and the app sorts the companies by it.
4. **Test**Every trading day, the test buys the fifth of companies with the best news and sells the fifth with the worst. Then it repeats the same trades a few hours later.

## What came out

- **+23.9%** On paper, January to August 2026; Trading at the closing price of the same day, before fees.
- **−5.9%** The same trades from the next morning; The first price that surely comes after the news.
- **505** Companies in the ranking; Each with its score, its price and its headlines.

The whole gain comes overnight

*154 trading days, 2026-01-02 to 2026-08-13. Each day: long the top fifth by news tone, short the bottom fifth.*

How to read the chart: bars to the right are gains, bars to the left are losses. A bar shorter than 2 could be luck. The amber bar is the first trade that surely comes after the news.

## What it means

The ranking shows which companies are in the news, and why. It does not predict prices: the gain is gone at the first moment when a person could surely have used the news.

## Words on this page

- **S&P 500** A list of about 500 of the largest companies on American stock exchanges.
- **Sentiment** The tone of a text, from bad to good. Here it is a number between −1 and +1.
- **Language model** A program that has learned from huge amounts of text to read and write.
- **Long and short** Long means buying a stock and hoping that it rises. Short means selling a borrowed stock and hoping that it falls.
- **Backtest** Trying a trading rule on past prices, to see what it would have earned.
- **Open and close** The first and the last price of a trading day. From close to next open is the night.
- **t-statistic** How far a result stands out from luck. Around 2 or more is usually taken seriously.

## The full analysis: method, tests, limits and sources

**The question.** Does news sentiment predict tomorrow’s returns? On paper, yes. At the first moment you could really trade on the news, the gain is gone.

### Results in numbers

A shift of a few hours turns a significant result into a leak.

- **2.16** t-statistic, close to next close; 154 trading days, before costs.
- **3.47** t-statistic, close to next open; Articles have no clock time, so news after the close leaks in.
- **−0.68** t-statistic, next open to close; The first trade surely after the news. 154 trading days.

### What to remember

A signal is only as good as the first moment you could trade on it. Moved to that moment, this one is gone.

### So what

- Ask when the information became public, then backtest from that moment.
- Report a break-even cost next to any daily strategy. Here it is about 3.9 bp a trade.
- Treat a t-statistic found after several tries as an idea to test on new days.

### Why it matters

A backtest that looks significant is the cheapest way to lose money, first on paper and then for real.

News tone is a popular signal, and the timing of the trade is the easiest thing to get wrong.

### How it works

A language model scores the tone of 131,148 articles about S&P 500 companies. Each day the test buys the 20% of stocks with the best news and sells the 20% with the worst. The same trades are then timed in four ways, from the close of the news day to a day later.

*News to signal*

### Abstract

Does the tone of a day's news predict which S&P 500 stocks rise next? Qwen3-4B scores 131,148 articles, the scores become one signal per company per day, and a long-short portfolio trades on it at four different times. Close to close the result looks strong, t = 2.16 over 154 days; from the next open, the first price surely after the news, it is −0.68. Articles carry a date and no clock time, so the data cannot separate an overnight effect from a leak.

### Method

Each article gets a tone score s from −1 to +1. Per company and day, the scores are averaged with weights:

$$ S_{c,t} = \frac{\sum_{a} w_a\, s_a}{\sum_{a} w_a}, \qquad w_a = q_{\text{src}(a)} \left( |s_a| + 0.1 \right) $$

q is the source’s quality weight, from 1 to 3. Neutral articles count for little.

Each day the test buys the top fifth by signal and sells the bottom fifth:

$$ r^{\text{LS}}_t = \bar{r}_{\text{top fifth}} - \bar{r}_{\text{bottom fifth}} $$

Each leg’s mean is weighted by coverage. The return runs over one of four windows: close to next close, close to next open, next open to next close, or one day later.

$$ t = \frac{\bar{r}}{s_r / \sqrt{T}} $$

T = 154 trading days. It assumes the days are independent.

Neighbouring days can move together. The moving-block bootstrap resamples runs of b = 5 days:

$$ \bar{r}^{*} = \frac{1}{T} \sum_{j=1}^{\lceil T/b \rceil} \sum_{u=0}^{b-1} r_{\tau_j + u} $$

τ_j are random block starts, and the series is cut back to T days. Repeating it 10,000 times gives the interval.

$$ c^{*} = \frac{\bar{r}}{4} $$

Both legs open and close every day, so there are four trades. Any cost per trade above c* turns the mean negative.

### The numbers as a table

- **1.05** t-statistic with a 2 bp cost; Close to next close, 2 bp per trade. At 5 bp: −0.62.

| Position held | Mean per day | t-statistic | Days with a gain |
| --- | --- | --- | --- |
| Close of the news day to next close | +15.5 bp | 2.16 | 56.5% |
| Close of the news day to next open | +19.0 bp | 3.47 | 61.7% |
| Next open to next close | −3.8 bp | −0.68 | 48.7% |
| One day later, close to close | −13.8 bp | −2.28 | 39.0% |

### A step further

Traded at the next open, the result cannot be told apart from zero. And a cost of 0.04% a trade is enough to erase the gain at the close.

The t-statistic treats days as independent. Resampling whole weeks keeps short-run dependence and widens the intervals.

Close to close, the interval runs from −0.1 to +31.0 bp a day: it touches zero. A cost of 3.9 bp per trade erases its mean.

Only the overnight window stays above zero, +6.5 to +32.1 bp. It is also the window that news after the close can leak into.

From the next open, the interval is −13.4 to +5.3 bp. Nothing tradable is left to pay the costs.

Traded at the next open, the interval straddles zero

*154 trading days. Moving-block bootstrap, blocks of 5 days, 10,000 resamples. Right: cost per trade that brings the mean to zero.*

[The analysis and its test](https://github.com/estherkadosh/news-signals-Esther/blob/main/src/intervals.py)

### Limits

- 154 days in one market period is a small sample.
- Articles have a date but no clock time.
- Weights, prompt and model are chosen on these same days.
- The company list is one snapshot, so past members are missing.
- 9 of 505 companies have no prices today.
- A backtest is not a forecast or investment advice.

### References

1. Tetlock (2007). Giving Content to Investor Sentiment: The Role of Media in the Stock Market. Journal of Finance 62, 1139–1168. [Link](https://doi.org/10.1111/j.1540-6261.2007.01232.x)
2. Künsch (1989). The Jackknife and the Bootstrap for General Stationary Observations. Annals of Statistics 17, 1217–1241. [Link](https://doi.org/10.1214/aos/1176347265)
3. Harvey, Liu and Zhu (2016). … and the Cross-Section of Expected Returns. Review of Financial Studies 29, 5–68. [Link](https://doi.org/10.1093/rfs/hhv059)
4. Qwen Team (2025). Qwen3 Technical Report. arXiv:2505.09388. [Link](https://arxiv.org/abs/2505.09388)

## Questions

**Does news sentiment predict tomorrow's returns?** Close to close the result looks strong, t = 2.16 over 154 days. Traded from the next open, the first price surely after the news, it is −0.68. Articles have no clock time, so news after the close leaks into the strong result.

**Why does the overnight window look best?** Close to next open has a t-statistic of 3.47, but articles carry a date and no clock time. News published after the close leaks into that window.

**What trading cost erases the signal?** Close to close, a cost of 3.9 bp per trade erases the mean, since both legs open and close every day. At 2 bp per trade the t-statistic falls to 1.05, and at 5 bp it is −0.62.

**What should a company do differently?** Ask when the information became public, then backtest from that moment. Report a break-even cost next to any daily strategy; here it is about 3.9 bp a trade. Treat a t-statistic found after several tries as an idea to test on new days.
