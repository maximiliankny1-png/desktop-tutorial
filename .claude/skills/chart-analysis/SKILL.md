---
name: chart-analysis
description: Analyse a TradingView (or any trading) chart screenshot and return a concrete trade plan — direction (Buy / Sell / No trade), entry, stop loss, take-profit targets, risk:reward and confidence. Use whenever the user sends a chart image or screenshot, asks "what should I do here?", "long or short?", "where's my SL/TP?", or mentions TradingView, candles, support/resistance, or a ticker with a chart.
---

# Chart Analysis → Trade Plan

The user sends a chart screenshot and wants a clear, actionable answer: **Buy, Sell, or No trade**, with **entry, stop loss and take profit**. Be decisive and concrete, but honest: "No trade" is a valid and often correct answer, and every plan must be built so a loss is small and pre-defined.

## Step 1 — Read the screenshot (extract facts before opinions)

Write down what is actually visible. Never invent numbers you cannot read.

- **Instrument & exchange** (top-left of TradingView, e.g. `BTCUSDT · 4h · BINANCE`).
- **Timeframe** of the candles.
- **Current price** (last price label on the right axis) and the visible price range.
- **Price-axis scale** — note the axis tick spacing so levels you quote are readable off the chart.
- **Indicators present** and their readings (RSI value, MACD histogram/cross, EMA/SMA lines and their order, volume bars, VWAP, Bollinger Bands, etc.).
- **Drawings the user added** (trendlines, horizontal lines, Fib levels, boxes) — the user drew them for a reason; take them into account.

If something critical is unreadable (no price axis, cropped too tight, tiny resolution), say exactly what is missing and either give a conditional plan or ask for a better screenshot. If the timeframe is very low (≤5m) mention that noise is high.

## Step 2 — Structure & context

Work through these in order. See `references/patterns.md` for definitions and the confirmation rules for each pattern.

1. **Trend** — Higher highs/higher lows (up), lower highs/lower lows (down), or range. Where is price vs. the 50/200 MA if shown?
2. **Key levels** — 2–4 most important support/resistance zones (prior swing highs/lows, round numbers, high-volume areas, the user's drawn lines). Treat levels as zones, not exact ticks.
3. **Pattern** — Any chart pattern (breakout, retest, flag, triangle, double top/bottom, head & shoulders, wedge, channel) or candle signal at a key level (engulfing, pin bar/hammer, inside bar). State whether it is *confirmed* or still *forming*.
4. **Momentum & volume** — RSI (overbought >70 / oversold <30, divergences), MACD, volume expanding on the move or drying up.
5. **Location** — Is price at a level where a trade has edge (at support in an uptrend, at resistance in a downtrend, on a breakout retest) or in the middle of nowhere? Mid-range = usually **No trade / wait**.

## Step 3 — Decide

Score the setup by counting aligned confluences:

| Factor | Bullish | Bearish |
|---|---|---|
| Trend on this timeframe | up | down |
| Price at a meaningful level | at support / reclaimed resistance | at resistance / lost support |
| Pattern confirmed | bullish pattern closed | bearish pattern closed |
| Momentum | RSI/MACD supportive or bullish divergence | bearish divergence / rolling over |
| Volume | rising on up moves | rising on down moves |

- **≥3 aligned, none strongly against** → take the trade (confidence *Medium* or *High*).
- **2 aligned or mixed signals** → *Conditional* plan: "Buy only if X happens" (e.g. a 4h close above a level), otherwise wait.
- **≤1 or price mid-range** → **No trade**, and say what would change your mind.

Never force a trade to give the user an answer. A clear "wait for X" is actionable.

## Step 4 — Build the levels

- **Entry**: either *market now* (only if price is at the level right now) or a *limit/stop order* at a specific price (retest of the breakout level, the support zone, or a break of the trigger candle's high/low).
- **Stop loss**: at the price that proves the idea wrong — beyond the invalidating swing low/high or the far side of the zone, plus a small buffer (~0.25–0.5 × typical candle size / ATR). Never place it at a round number or exactly on the level where stops cluster.
- **Take profits**:
  - **TP1** at the next opposing level (move SL to breakeven when hit).
  - **TP2** at the following major level or measured-move target of the pattern.
  - Optional **TP3 / trailing** if the trend is strong.
- **Risk:Reward** = (TP − entry) / (entry − SL). Require **≥ 1.5 : 1 to TP1 or ≥ 2 : 1 to TP2**. If the chart cannot offer that, the answer is No trade or a better entry.
- **Position size** (always include): `size = (account × risk%) / |entry − SL|`. Default suggestion: risk 0.5–1% of the account per trade. If the user has told you their account size, compute it.

Round levels sensibly for the instrument (e.g. 2 decimals for stocks, tick-appropriate for crypto/forex) and make sure SL < entry < TPs for a long (reverse for a short) — double-check the arithmetic.

## Step 5 — Respond in this format

Keep it tight. The user wants the answer first.

```
## <TICKER> · <timeframe> — <BUY / SELL / NO TRADE / CONDITIONAL BUY|SELL>

**Confidence:** Low | Medium | High   **Setup:** <one line, e.g. "Bull flag breakout retest at 64.2k">

| | Price | Note |
|---|---|---|
| Entry | … | market / limit / stop, and the trigger |
| Stop loss | … | why this invalidates the idea |
| TP1 | … | R:R x.x — move SL to breakeven |
| TP2 | … | R:R x.x |

**Why**
- 3–5 bullets: trend, level, pattern, momentum, volume.

**What kills the trade**
- The specific event that invalidates it (e.g. "4h close back below 63.8k").

**Size:** risk 1% → size = (account × 0.01) / <entry − SL distance>
```

For **NO TRADE**, replace the table with: *what you're waiting for* (exact trigger level/condition) and the plan you'd take if it triggers.

End with one short line: *Chart-based technical read, not financial advice — news, fundamentals and higher timeframes can override it.* Do not pad with more disclaimers than that.

## Rules

- Only quote prices you can read or reasonably interpolate from the axis. If unsure, say "≈".
- Mention if a higher timeframe would likely disagree, and suggest the user send it (e.g. "send the daily to confirm").
- Flag upcoming risk the user may not see on the chart if you know of it (earnings, FOMC/CPI, weekends for crypto liquidity, low-liquidity small caps).
- Never suggest moving a stop further away, adding to a losing position, or risking more than 2% on a single trade.
- If the user sends a follow-up screenshot of the same trade, manage the open position: hold, move SL to breakeven, trail, take partials, or exit — using the same structure rules.
- If the user is clearly in a position already (P&L box or position tool visible), analyse it as trade management, not a new entry.
