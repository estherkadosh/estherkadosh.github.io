# Does news sentiment predict tomorrow’s returns?

Address: https://www.estherkadosh.com/projects/markets/news-signals
Published: December 2026
Topic: Markets and signals
Author: Esther Kadosh

On paper, yes. At the first moment you could really trade on the news, the gain is gone.

**In short.** News sentiment predicts tomorrow’s returns only on paper. Qwen3-4B scores 131,148 articles about S&P 500 companies. A long-short portfolio on the daily tone reaches t = 2.16 from close to next close over 154 days. From the next open, the first price surely after the news, it is −0.68. The articles carry a date and no clock time.

## Results

A shift of a few hours turns a significant result into a leak.

- **2.16** t-statistic, close to next close; 154 trading days, before costs.
- **3.47** t-statistic, close to next open; Articles have no clock time, so news after the close leaks in.
- **−0.68** t-statistic, next open to close; The first trade surely after the news. 154 trading days.

The whole gain comes overnight

*154 trading days, 2026-01-02 to 2026-08-13. Each day: long the top fifth by news tone, short the bottom fifth.*

## What to remember

A signal is only as good as the first moment you could trade on it. Moved to that moment, this one is gone.

## So what

- Ask when the information became public, then backtest from that moment.
- Report a break-even cost next to any daily strategy. Here it is about 3.9 bp a trade.
- Treat a t-statistic found after several tries as an idea to test on new days.

## Details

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
