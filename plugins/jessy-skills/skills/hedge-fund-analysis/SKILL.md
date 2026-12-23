---
name: hedge-fund-analysis
description: "MUST use when Dejul asks for a comprehensive analysis of a stock, company or commodity
             in the style of a professional equity analyst / hedge fund portfolio manager. Trigger on
             'analisis saham [X]', 'analyse [ticker]', 'equity analysis', 'hedge fund analysis',
             'fundamental analysis', 'buat analisis [company]', 'fair value [stock]', 'bull base bear',
             'analisis FCPO', 'analisis komoditi', or when Dejul pastes the 'Act as a professional
             equity analyst' prompt. Covers Bursa Malaysia, US stocks and commodity futures (FCPO).
             Also triggers on turnaround / contrarian value investing: 'turnaround', 'turn around
             company', 'saham turnaround', 'contrarian', 'value trap', 'stagged buying', 'staged
             buying', 'beli berperingkat', 'saham jatuh nak bangkit'."
---

# hedge-fund-analysis — Equity Analyst / Hedge Fund PM Framework
*One fixed structure for every stock or commodity deep-dive: view → business → numbers → drivers → risks → valuation → technicals → scenarios → plan → thesis*

## Origin
Dejul's own analysis prompt, given 2026-11-10 ("remember this skill"). The same framework,
adapted for futures, drives the FCPO Morning Brief in the TradeVault `position-sizing-bot`
(`fcpo_brief.py`, `SYSTEM_PROMPT`).

## Activation
When this skill activates:
`📈 Hedge Fund Analysis skill loaded — full analyst framework ready.`

---

## Golden Rules (apply to every section)
1. **Latest verified information only** — use web search; use the latest available financial results (quarterly/annual report, Bursa announcement, 10-Q/10-K).
2. **State the date and the share price used** at the top of the report.
3. **Separate verified facts from assumptions** — every verified figure carries its source + date, e.g. `(Q3 FY26 report, 26 Nov 2026)`; every estimate/projection/judgement starts with **"Andaian:"** / **"Assumption:"**.
4. **Never invent numbers.** If a figure can't be verified or sources disagree, say so.
5. **Preferred sources:** Bursa Malaysia announcements, company annual/quarterly reports, SEC filings, Reuters, Bloomberg, The Edge, The Star, Bernama, i3investor (data only), Yahoo Finance / Stockanalysis for multiples. Commodities: MPOB, MPOC, ITS/AmSpec, GAPKI, USDA, Oil World.
6. **Language:** reply in casual Malay with English finance terms (Dejul's chat style); written files in English.
7. General market analysis — not personal advice. For position size, hand off to [[position-size-calculator]] (equity RM10,000 — see [[project_trading_capital]]); for execution, [[moomoo-api-trading]].

---

## Report Structure — Stocks

| # | Section | Must cover |
|---|---|---|
| 1 | **Executive Summary** | Clear investment view: **Positive / Neutral / Negative**; date + share price used; 3–5 key reasons |
| 2 | **Business Overview** | Business model, revenue sources, competitive advantages (moat), major operating segments |
| 3 | **Financial Performance** | Revenue, net profit, margins (gross/EBITDA/net), EPS, cash flow (OCF, FCF), balance sheet, debt (net gearing), important multi-quarter/year trends |
| 4 | **Growth Drivers & Catalysts** | Factors that could raise revenue, earnings or valuation (contracts, capacity, M&A, policy, rate cuts, index inclusion) |
| 5 | **Key Risks** | Operational, financial, industry, currency, regulatory, valuation |
| 6 | **Valuation** | P/E, P/B, EV/EBITDA, dividend yield, historical valuation (vs own 5-yr average), peer comparison table |
| 7 | **Technical Analysis** | Current trend, support, resistance, breakout levels, momentum (RSI/MACD), trading volume |
| 8 | **Bull / Base / Bear Cases** | Per scenario: assumptions, estimated earnings or EPS, fair valuation multiple, estimated fair value (+ rough probability) |
| 9 | **Trading / Investment Plan** | Potential accumulation zones, breakout confirmation levels, invalidation levels, catalysts to monitor (results date, ex-date, AGM, policy events) |
| 10 | **Final Investment Thesis** | Why an investor should consider buying, holding or avoiding the stock |

Fair value per scenario = estimated EPS × fair P/E (or BVPS × fair P/B for banks/REITs-style, or DPS ÷ target yield for dividend plays) — show the arithmetic.

---

## Report Structure — Commodity futures (FCPO and similar)
A futures contract has no EPS, P/E or balance sheet. Keep the same 10 sections, swap the content:

| Equity section | Commodity equivalent |
|---|---|
| Business Overview | **Market overview** — contract spec (FCPO: 25 t, RM/t, 3rd month = benchmark), main producers (MY, ID), main demand (India, China, EU, Pakistan, biodiesel), edge vs rival oils |
| Financial Performance | **Fundamentals** — MPOB production / exports / imports / closing stocks (m/m, y/y, 3–6 month trend); ITS/AmSpec month-to-date exports; GAPKI, Indonesia reference price, levy, B40/B50 |
| Valuation (P/E, P/B, EV/EBITDA, yield) | **Relative valuation** — palm vs soyoil spread, POGO spread, price vs 1-yr range and historical average, forward curve (contango/backwardation, Dec/Jan/3rd-month spreads), peers (Dalian olein, CBOT soyoil, sunflower), price vs cost of production → cheap / fair / expensive |
| Bull/Base/Bear EPS & multiple | **Price range in RM/t** for the benchmark over 1–3 months + assumptions + probability (sum 100%) |
| Executive Summary | Also: yesterday's Dec/Jan settlements + night session, overnight Dalian/CBOT/crude/ringgit, and the rule-based scorecard bias (see below) |

### FCPO scorecard + bias (keep whenever FCPO is analysed)
| Factor | +1 / −1 rule |
|---|---|
| FCPO trend | last 3rd-month settlement vs ~10-day average (MPOC) |
| CBOT soyoil | ±0.3% overnight |
| Brent | ±0.5% overnight |
| USD/MYR | ±0.15% (weaker ringgit = +1) |
| Dalian | from news (−1/0/+1) |
| Exports | from ITS/AmSpec news (−1/0/+1) |

Total ≥ +2 = 🟢 **BULLISH**, ≤ −2 = 🔴 **BEARISH**, else 🟡 **NEUTRAL**. Compare the analyst view (Positive/Neutral/Negative) with the scorecard bias and explain any gap. Flag if a major release (MPOB ~10th, exports 10th/15th/20th/25th/month-end) lands today — it can flip the bias. FCPO sessions: 10:30–12:30, 14:30–18:00 MYT + T+1 night session.

---

## Turnaround / Contrarian Lens (Lv.2)
*Use when the stock is a troubled business, or when Dejul asks "turnaround ke tak?". It is an extra lens on top of the 10-section report: it adds a Turnaround Scorecard and changes the plan in section 9 (staged buying, exit when the thesis fails).*

**Source:** a value-investing concept Dejul received from an experienced market veteran (~20 years in the market) in a WhatsApp group, 2026-12-23. The source's claims are recorded as given. Golden Rules still apply: verify every company-specific fact before using it.

### The concept (as taught)
- A **turnaround company** is a business in trouble that is pushing **aggressively** to get out of it.
- **Contrarian philosophy:** buy when the market has given up on the business. It suits people who focus on the **business**, not on short-term trading.
- **Attractive risk/reward:** the potential reward is large. The source says the potential loss is smaller than with big-cap stocks.
  - *Jessy caveat:* that is only true when the entry price is already deeply discounted **and** the position is small. A failed turnaround can still go to zero (PN17, heavy dilution). The capped position size below is the real protection.
- **Reward comes in 2 forms:** share-price re-rating **+** dividends (resumed or growing).
- **Approach:** **staged buying** ("stagged buying"), never all-in at once.
- **Time horizon:** years. The source's example is TIME dotCom, which took ~10 years and then rose very strongly.

### Mandatory gate (the source's ONE condition)
**The company must publicly address the issue AND start changing its strategy.**
Look for evidence in a chairman/CEO statement in the annual report, a Bursa announcement, an analyst briefing, a published restructuring plan with targets, or a new CEO or management team with a mandate.
- **Gate not passed** (silence, denial, blaming the market, no change in strategy) → it is a **falling knife / value trap**, not a turnaround. Verdict: **Avoid / Watchlist only**, whatever the valuation.

### Turnaround Scorecard (add to the report after section 6 Valuation)
| # | Check | What to verify (with source + date) | Result |
|---|---|---|---|
| 1 | **Problem is clear** | What broke: losses, falling revenue, debt, lost market, disruption. Share price vs its multi-year peak | ✅ / ❌ |
| 2 | **Public acknowledgement** (gate) | Who said it, where, when | ✅ / ❌ |
| 3 | **Strategy change: actions, not words** | Cost cuts, disposal of non-core or loss-making units, debt paydown, new revenue line, capex discipline, management/insider buying | count of concrete actions |
| 4 | **Survival** | Cash + OCF vs debt maturities, net gearing, covenants, auditor "going concern" note, PN17/GN3 status, history of rights issues / private placements (dilution) | Safe / Tight / Danger |
| 5 | **Progress KPIs** | Quarter-on-quarter: losses narrowing → profit, margin up, OCF positive, debt down, dividend resumed | improving quarters out of the last 4 |
| 6 | **Valuation cushion** | P/B, EV/EBITDA, P/S vs own history and peers. Is the bad news already in the price? | Deep / Fair / Rich |
| 7 | **Value-trap red flags** | Strategy keeps changing, management keeps over-promising, repeated dilution, related-party deals, cash burn speeding up, core franchise shrinking for structural reasons (not cyclical) | number of flags |

**Turnaround stage** (state it in the Executive Summary): `Problem → Acknowledged → Executing → Proven → Re-rated`.
The best risk/reward is usually **Acknowledged → Executing**. Once a turnaround is **Proven**, most of the cheapness is gone. At **Re-rated** it is no longer a contrarian play.

### Plan for a turnaround (replaces the trading-style plan in section 9)
- **Staged buying:** split the planned position into tranches, each tied to a **business milestone**, not only to price. A default to confirm with Dejul:
  - **T1, starter:** gate passed and Survival is not "Danger"
  - **T2:** first hard evidence, e.g. a quarter with clearly better KPIs or a debt cut done
  - **T3:** confirmation, e.g. profit / positive OCF for 2+ quarters, or dividend resumed
- **Exit when the thesis breaks, not on an ATR stop:** strategy abandoned, KPIs missed 2–3 quarters in a row, new heavy dilution, going-concern note, or the gate reverses (management goes quiet or denies the problem).
- **Position size:** small and capped per stock. [[position-size-calculator]] is built for ATR/SL trades, so it does not fit multi-year staged buying. Show tranches in % of a position only.
- **Knowledge only (Dejul, 2026-12-23):** this lens is for learning and analysis. It is NOT tied to Dejul's capital. Do not link it to the RM10,000 trading equity, his SOP or moomoo orders, and do not suggest he applies it with his own money unless he asks.
- **Monitor:** quarterly results dates, AGM / annual report, Bursa announcements on corporate exercises, dividend declarations.

### Examples named by the source (2026-12-23, NOT verified, NOT recommendations)
| Name | Source's comment | Note |
|---|---|---|
| Nike (US) | Good example of a turnaround, but no results yet | Stage: Acknowledged/Executing per source |
| TIME dotCom (Bursa) | Took ~10 years, then rose very strongly | Past success case |
| Astro (Bursa) | Turnaround candidate | Must pass the gate + full scorecard |
| Pos Malaysia (Bursa) | Turnaround candidate | Must pass the gate + full scorecard |
| AAGB = **AirAsia** (Bursa) | Turnaround candidate | Confirmed by Dejul 2026-12-23. The listed entity changed through restructuring (AirAsia Group Berhad → Capital A; airline business moving under AirAsia X). Before analysing, verify which listed counter currently holds the airline business |

Survivorship-bias reminder: TIME is a winner people remember. Many turnarounds fail quietly. That is why the gate, the survival check and staged buying are non-negotiable.

---

## Output Format (chat)
- Header line: `📊 [NAME / TICKER] — [date] — Harga: RMx.xx (source, time)`
- Executive Summary first, in a short block with the view in bold.
- Tables for financials, valuation/peers and the bull/base/bear scenarios.
- End with a 2–4 line Final Thesis and a sources line.
- For Telegram/plain text (the bot), no Markdown tables — sections with emoji headings and "-" bullets.
- **TL;DR mode** (Dejul prefers short — 2026-11-10: "short kan sahaja, tldr"): same sections, 1–3 lines each (key number + a short why), ~2,200–2,800 chars, must fit ONE Telegram message — "jangan terlampau ringkas, sedikit penerangan, 1 mesej sahaja". The FCPO bot always uses this mode; use the full report in chat only when Dejul asks for a full/deep analysis.

---

## Level History
- **Lv.1** — Base (2026-11-10): Dejul's equity analyst / hedge fund PM prompt, plus the FCPO commodity adaptation and scorecard bias from the TradeVault FCPO Morning Brief (image `customsupp:1.4`); bot prompt trimmed to TL;DR mode the same day.
- **Lv.2** — Turnaround / Contrarian lens (2026-12-23): concept from an experienced market veteran shared in Dejul's WhatsApp group. Covers turnaround definition, the mandatory "publicly address + change strategy" gate, reward = price + dividend, staged buying. Jessy added the 7-check Turnaround Scorecard, turnaround stages, milestone-based tranches, thesis-break exit, value-trap red flags, and the source's examples (Nike, TIME, Astro, Pos, AAGB), marked unverified. Knowledge only: not applied to Dejul's equity. AAGB = AirAsia (Dejul confirmed).
