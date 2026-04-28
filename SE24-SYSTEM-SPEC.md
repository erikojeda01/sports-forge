# KOBE SYSTEM + KB24
## Operational Framework, Scoring Rules, Filters, and Output Spec

**Version:** 4.0  
**Built For:** Kobe / KB24  
**Updated:** April 16, 2026  
**Primary Sports:** MLB first, extensible to NHL / NBA  
**Time Standard:** Pacific Time (PT)

---

# 1) PURPOSE

This document defines the **working logic** for two related systems:

- **Kobe** = the broad prediction engine that scans the slate, evaluates every matchup, and ranks sides by alignment.
- **KB24** = the strict filtration engine that removes weak, conflicted, trap-prone, or low-edge games and leaves only the strongest qualified plays.

The goal is not to force picks. The goal is to **reduce error**, avoid coin flips, and only act when multiple layers agree.

**Core principle:**
> A game is playable only when the real-world edge is present, the market does not contradict it, the situational structure supports it, and no major trap signal is active.

Numerology and gematria remain part of the identity of the system, but they are used as **confirmation and tie-break enhancement**, not as a replacement for real matchup strength.

---

# 2) SYSTEM PHILOSOPHY

Most betting systems start by asking:
> “Who will win?”

KB24 starts by asking:
> “Which games should be removed immediately?”

That difference matters.

The system is built around five rules:

1. **Base reality comes first.** If the stats and matchup do not support a side, remove it.
2. **The market must be respected.** If the line behavior strongly disagrees with the surface read, investigate the trap.
3. **Context matters.** Travel, rest, bullpen wear, lineup changes, weather, and venue can change the real edge.
4. **Conflict reduces trust.** A side with mixed signals is not elite.
5. **Numerology and gematria can strengthen a play, but they never create one from nothing.**

---

# 3) DEFINITIONS

## 3.1 Kobe
Kobe is the full prediction layer. It can rank most of the slate and assign confidence tiers. It is allowed to show medium-confidence plays that KB24 would reject.

## 3.2 KB24
KB24 is the selective layer. It is not designed to predict every game. It is designed to:

- remove traps
- remove coin flips
- remove weak favorites
- remove conflicted edges
- isolate only the strongest qualified sides

## 3.3 Alignment
Alignment means that the majority of meaningful signals point to the same team **without major contradiction**.

High alignment requires agreement between:
- matchup strength
- market behavior
- situational context
- trap screening
- optional numerology/gematria confirmation

## 3.4 Trap
A trap is a game where the obvious side looks attractive on the surface, but deeper layers warn against it.

A trap does **not** mean the obvious side will always lose. It means the game is too unstable, overpriced, too public, structurally misleading, or too conflicted to qualify for KB24.

## 3.5 Coin Flip
A coin flip is a matchup where the edge is too small, too fragile, or too balanced to justify exposure.

---

# 4) REQUIRED DATA INPUTS

For every game, collect the following before scoring:

## 4.1 Game Metadata
- game date
- scheduled first pitch / puck drop / tipoff in PT
- home team / away team
- venue
- roof or outdoor status
- weather for outdoor venues

## 4.2 Starting Personnel
### MLB
- confirmed starting pitchers
- pitcher handedness
- bullpen availability / last 3 days usage
- expected lineups if available
- key absences

### NHL / NBA extensions
- confirmed goalie / starting lineup
- injuries / rest / back-to-back

## 4.3 Team Performance Inputs
### MLB
- team OPS
- team runs per game
- wRC+ or equivalent offensive strength measure if available
- OPS vs LHP / OPS vs RHP
- home split / road split
- last 7 and last 14 trend snapshot
- bullpen ERA / xFIP or late-game reliability proxy

## 4.4 Pitcher Inputs
- ERA
- WHIP
- strikeout rate
- walk rate
- innings pitched
- last 2 starts
- handedness split vulnerability
- team opponent split vs that handedness

## 4.5 Market Inputs
- opening moneyline / spread
- current moneyline / spread
- total movement if relevant
- public betting percentage if available
- reverse line movement / sharp divergence indicators

## 4.6 Context Inputs
- travel spot
- rest disadvantage
- back-to-back status
- time-zone travel
- weather severity
- venue run environment / ballpark factor
- same-season head-to-head context where relevant

## 4.7 Numerology / Gematria Inputs
- reduced date number
- reduced start-time number
- team name number
- city name number
- pitcher or key player name number
- optional jersey / historical number note

---

# 5) MASTER ARCHITECTURE

The decision flow must always run in this order:

1. **Data Validation**  
   Confirm starters, schedule, venue, and enough inputs to grade the matchup.

2. **Base Edge Scoring**  
   Determine whether one side has a real statistical / matchup advantage.

3. **Market Integrity Check**  
   Decide whether the market agrees, is neutral, or is flashing a trap signal.

4. **Situational + Pattern Check**  
   Test whether context supports or weakens the base edge.

5. **Trap Detection Layer**  
   Apply hard removal rules.

6. **Numerology + Gematria Bonus Layer**  
   Add confirmation points only if real-world edge already exists.

7. **Score Aggregation**  
   Convert layer grades into a 100-point alignment score.

8. **Eligibility Filter**  
   Route the game into one of four buckets:
   - KB24 Elite
   - Kobe Strong
   - Kobe Medium
   - Avoid / Coin Flip / Trap

---

# 6) SCORING MODEL (100-POINT SYSTEM)

This is the core fix that turns the framework into an actual machine.

## 6.1 Category Weights

### A. Base Edge Score: **0 to 40 points**
This is mandatory. No game can qualify without a meaningful base edge.

Breakdown:
- starting pitcher / primary personnel advantage: **0 to 14**
- offense vs opponent handedness / matchup fit: **0 to 8**
- bullpen / late-game support: **0 to 6**
- home-road split / venue fit: **0 to 5**
- recent form that supports, not overrides, season truth: **0 to 4**
- injury / lineup edge: **0 to 3**

### B. Market Alignment Score: **-15 to +20 points**
The market can strengthen confidence or damage it.

Breakdown:
- line movement supports edge: **0 to +8**
- current price still reasonable relative to edge: **0 to +5**
- public / sharp behavior not flashing danger: **0 to +4**
- reverse line movement / suspicious move against read: **0 to -10**
- obvious overpricing / bait favorite: **0 to -5**

### C. Situational / Pattern Score: **-10 to +20 points**
Context can add trust or weaken the side.

Breakdown:
- rest / fatigue edge: **0 to +5**
- travel edge: **0 to +4**
- weather or venue fit: **-3 to +4**
- bounce-back / scheduling support: **0 to +3**
- matchup history / pattern support: **0 to +2**
- contradictory context: **0 to -10**

### D. Numerology / Gematria Bonus: **0 to 10 points**
Only used after a real edge is established.

Breakdown:
- date number alignment: **0 to +3**
- start-time energy alignment: **0 to +2**
- team / city / pitcher number match: **0 to +3**
- gematria narrative / historical number support: **0 to +2**

**Important:**
- no numerology match = **0**, not negative
- no gematria match = **0**, not negative
- this layer cannot rescue a weak game into KB24 by itself

### E. Trap Penalty: **0 or auto-removal**
Trap logic is not just a score reduction. In serious cases, it kills the play.

- minor caution: note only
- medium trap: subtract up to **10 points** and likely downgrade
- major trap: **automatic removal**

---

# 7) HARD FILTERS AND AUTO-REMOVALS

These are the non-negotiable rules the older draft was missing.

A game is **automatically removed from KB24** if any of the following are true:

## 7.1 No Real Base Edge
- Base Edge Score is **below 24/40**
- no clear advantage in the most important matchup category

## 7.2 Strong Market Contradiction
- public is heavily concentrated on one side and the line moves meaningfully the other way
- price inflation makes the favorite clearly more expensive than the matchup justifies
- severe reverse line movement against the original read

## 7.3 Severe Context Conflict
- lineup news damages original edge
- bullpen exhaustion cancels starting pitcher advantage
- weather or venue sharply undermines the side’s main strength
- scheduling disadvantage is large enough to weaken trust materially

## 7.4 Trap Triggered
Any **major trap signal** removes the game outright.

## 7.5 Incomplete Critical Data
- unconfirmed starter / goalie when it materially matters
- major injury uncertainty with no reliable replacement context

## 7.6 Coin Flip Threshold
- total score below **60**
- or too many layers grade neutral at once

---

# 8) TRAP DETECTION ENGINE

Trap detection must be explicit, not vague.

## 8.1 Major Trap Triggers (auto-remove)
A game is removed immediately if **one major trigger** is present or **two moderate triggers** stack together.

### Major Trigger A — Sharp Divergence
- public betting is **65%+ on Team A**
- market moves toward Team B or becomes less favorable for Team A despite that support

### Major Trigger B — Surface Favorite / Hidden Matchup Weakness
- stronger-looking team is facing a hidden split problem
- example: favorite starter throws into opponent’s best handedness split
- example: favorite’s bullpen edge is fake because bullpen is overworked

### Major Trigger C — Ballpark or Environment Distortion
- favorite’s edge depends heavily on pitching / suppression
- venue is extreme offense-enhancing and reduces trust in that edge
- example MLB rule: if ballpark factor is **above 1.15**, reduce pure pitching edge materially

### Major Trigger D — Price Bloat
- favorite is being priced as if edge is dominant, but internal matchup score says only moderate

### Major Trigger E — Missing Stability
- uncertain lineup, late scratch risk, unconfirmed personnel, or unstable conditions that make modeling unreliable

## 8.2 Moderate Trap Triggers
- media hype mismatch
- revenge / narrative overpricing
- poor recent form masked by big-name brand value
- team on fatigue spot still drawing heavy public action
- statistically narrow edge being treated like a lock by the market

## 8.3 Trap Rule Summary
- **1 major trap = remove**
- **2 moderate traps = remove**
- **1 moderate trap = downgrade confidence and review carefully**

---

# 9) COIN FLIP DETECTION RULES

A game is labeled **coin flip** when:
- both sides score closely in Base Edge
- market layer is neutral or mixed
- situational layer does not create separation
- expected win probability feels close to 50/50 to 56/44 range
- no strong disqualifier exists, but no strong trust exists either

Coin flips are allowed in broad Kobe notes if needed, but they are **never KB24 plays**.

---

# 10) NUMEROLOGY + GEMATRIA RULESET

This layer stays in the system, but with discipline.

## 10.1 Function of the Layer
Numerology and gematria are used for:
- confirmation
- tie-breaking
- confidence enhancement
- storytelling / narrative support when it does not conflict with reality

They are **not** used to override obvious statistical weakness.

## 10.2 Reduction Rules
### Date Core
Example: April 16, 2026  
4 + 1 + 6 + 2 + 0 + 2 + 6 = 21  
2 + 1 = **3**

### Game Time Energy
Example: 7:10 PM  
7 + 1 + 0 = 8  
Game energy number = **8**

### Name Number
Use A=1 through Z=26 for:
- team name
- city name
- starting pitcher / key player name
Then reduce to a single digit unless a master number rule is intentionally being tracked.

## 10.3 Bonus Logic
Award bonus only when real layers already support the same side.

Examples:
- team number matches date core = +1 to +2
- pitcher number matches time energy = +1
- multiple aligned number matches = +2 to +4 total depending on strength
- strong gematria / historical repeat pattern = +1 to +2

## 10.4 Neutrality Rule
No match = no bonus.  
No match never creates a penalty.

---

# 11) DECISION THRESHOLDS

## 11.1 Final Score Buckets
After all scoring and filters:

- **85 to 100 = KB24 Elite**
- **75 to 84 = Kobe Strong / KB24 borderline review**
- **60 to 74 = Kobe Medium only**
- **below 60 = Avoid / Coin Flip / Remove**

## 11.2 KB24 Entry Conditions
A game qualifies for KB24 only if **all** are true:

1. Base Edge Score is **24+ out of 40**
2. No major trap trigger is active
3. Final total score is **85+** for elite qualification, or **80+** for small slates with clean conditions and no contradictions
4. Market layer is not materially against the side
5. Situational layer is not materially against the side

## 11.3 Downgrade Rules
A game should be downgraded from KB24 to Kobe-only if:
- bonus numerology is good but real edge is only moderate
- market is neutral instead of supportive
- one moderate trap trigger exists
- data is mostly complete but not fully stable

---

# 12) STAR RATING MODEL

Stars are presentation shorthand. The score decides first; the stars summarize it.

- **5-Star** = 90 to 100 and fully clean
- **4-Star** = 80 to 89 and strong with only minor caution if any
- **3-Star** = 70 to 79 and playable in broad Kobe discussion, not elite
- **2-Star** = 60 to 69 and weak / secondary / informational only
- **1-Star** = below 60 or coin flip

**KB24 normally uses only 4-star and 5-star candidates, with preference to 5-star.**

---

# 13) OUTPUT BUCKETS

Every graded game must end in one of these buckets:

## Bucket A — KB24 Elite
- clean real-world edge
- no trap
- score 85+
- candidate for official strongest play list

## Bucket B — Kobe Strong
- strong edge
- some caution or lower total score
- useful for broad slate ranking

## Bucket C — Kobe Medium
- visible edge but not enough trust
- not official KB24

## Bucket D — Avoid
- trap, coin flip, insufficient edge, or missing critical data

---

# 14) REQUIRED OUTPUT FORMAT

Every final game output should be structured like this:

## Full Pick Card
**Pick:** [Team Name]  
**Date / Time:** [Day, Month Date, Year — HH:MM PT]  
**Matchup:** [Away Team] @ [Home Team]  
**Venue:** [Stadium / Arena]  
**Personnel:** [Away starter / goalie] vs [Home starter / goalie]  
**Base Edge Score:** [X/40]  
**Market Score:** [X]  
**Situational Score:** [X]  
**Numerology / Gematria Bonus:** [X/10]  
**Final Alignment Score:** [X/100]  
**Trap Status:** [None / Moderate / Removed]  
**Public / Sharp Note:** [brief note]  
**Confidence:** [Stars + Tier]  
**Bucket:** [KB24 Elite / Kobe Strong / Kobe Medium / Avoid]  
**Why:** [2-5 sentence plain-English reason]

## Short Ledger Format
| Game | Pick | Score | Stars | Bucket | Trap | Result |
|---|---|---:|---|---|---|---|
| Dodgers @ Padres | Dodgers | 88 | 4-Star | KB24 Elite | None | Pending |

---

# 15) DAILY LEDGER RULES

Track Kobe and KB24 separately every day.

## Minimum Ledger Columns
- date
- sport
- game
- official side
- score
- star level
- bucket
- result
- win / loss
- notes

## Daily Summary Example
| System | Wins | Losses | Accuracy |
|---|---:|---:|---:|
| Kobe | 8 | 5 | 61.5% |
| KB24 | 3 | 1 | 75.0% |

## Review Rules
At the end of each slate, log:
- which wins were high-alignment wins
- which losses were trap misses
- whether KB24 filtered enough
- whether any official play should have been downgraded

---

# 16) BACKTEST AND CALIBRATION RULES

To improve accuracy, the system must be audited regularly.

## 16.1 Review Every Loss
For each loss, ask:
- was the Base Edge overstated?
- was the market warning ignored?
- did context flip the true edge?
- was a trap trigger present but missed?
- did numerology receive too much influence?

## 16.2 Review Every KB24 Win
For each win, ask:
- what clean signals repeated?
- what score range performs best?
- are 80-84 games truly elite or should KB24 stay 85+ only?

## 16.3 Calibration Goal
Use historical audits to refine:
- scoring weights
- trap thresholds
- downgrade rules
- which moderate warnings matter most

---

# 17) MLB-SPECIFIC IMPLEMENTATION NOTES

Because MLB is the main use case, apply these rules by default:

## 17.1 Handedness Rule
If the favorite’s starting pitcher throws into the opponent’s strongest split, reduce trust in the edge immediately.

## 17.2 Ballpark Rule
If ballpark factor is **greater than 1.15**, reduce pure pitching-derived confidence significantly.

Suggested handling:
- reduce pitcher advantage portion by **25% to 50%** depending on severity
- mark environment volatility note

## 17.3 Bullpen Rule
Do not overrate a strong starter if the bullpen is exhausted or significantly weaker.

## 17.4 Lineup Rule
If key hitters are out or order quality changes materially, recalculate edge before finalizing.

## 17.5 Confirmation Rule
No official KB24 MLB play should be posted until starting pitcher status is stable enough to trust.

---

# 18) NHL / NBA EXTENSION RULES

The same architecture can be used in other sports by changing the personnel and matchup layer.

## NHL
Replace pitcher edge with:
- confirmed goalie edge
- special teams matchup
- fatigue / travel
- backup goalie trap checks

## NBA
Replace pitcher edge with:
- starting lineup edge
- injury / availability edge
- rest and travel edge
- pace / matchup fit

The rest of the framework remains the same:
- base edge
- market behavior
- situational support
- trap filtering
- bonus numerology / gematria

---

# 19) AI / AUTOMATION ROLE

AI can assist with:
- pulling schedules
- confirming starters / lineups
- collecting stat inputs
- calculating scores consistently
- generating pick cards and ledgers
- flagging trap patterns
- recording results for backtesting

AI should **not** invent missing data.
If critical data is missing, the game should be marked incomplete and downgraded or removed.

---

# 20) SECURITY + ENGINEERING RULES

- never print or expose API keys
- read secrets from environment variables only
- never hardcode credentials
- rate limit external API calls appropriately
- log data pulls without exposing secrets
- maintain separate modules for:
  - data ingestion
  - scoring
  - trap detection
  - numerology / gematria
  - output generation
  - ledger tracking

---

# 21) SAMPLE WALKTHROUGH

## Example: Padres vs Rockies

**Base Edge**  
Padres have the stronger starter, stronger bullpen support, stronger home profile, and a lineup matchup edge.

**Market Layer**  
If line movement supports Padres without reverse warning, market layer stays positive.

**Situational Layer**  
Rockies on the road, Padres at home, no major fatigue issue against the Padres.

**Trap Layer**  
Check for public overload, split mismatch, and ballpark distortion. If no major contradiction exists, trap stays clear.

**Numerology / Gematria**  
If Padres date / team / pitcher numbers align, bonus points may move the game from strong to elite.

**Outcome Example**  
- Base Edge: 31/40  
- Market: +13  
- Situational: +15  
- Bonus: +4  
- Total: 63 raw before normalization? No.

Use direct additive total to 100-scale model instead:
- Base 31  
- Market 13  
- Situational 15  
- Bonus 4  
- Trap 0  
= **63 out of possible 90 active points**

To keep outputs simple, score on the declared 100-point model by treating missing category max as 100 total weighted scale. Better example:
- Base Edge = 31/40  
- Market = 13/20  
- Situational = 15/20  
- Bonus = 4/10  
- Trap = clean  
Weighted final = **87/100**  
Bucket = **KB24 Elite**  
Confidence = **4-Star Strong to 5-Star borderline**

---

# 22) FINAL RULES SUMMARY

## Kobe shows:
- broader ranked predictions
- medium and strong edges
- more of the slate

## KB24 shows:
- only filtered, high-trust games
- no coin flips
- no major traps
- no weak or conflicted edges

## Non-Negotiables
- no real base edge = no play
- major trap = no play
- severe contradiction = no play
- bonus layers cannot create a play by themselves
- fewer better picks is the goal

---

# 23) CLEAN DECISION TREE

## Step 1
Do we have enough stable data?
- no → remove / incomplete
- yes → continue

## Step 2
Does one side have a real base edge?
- no → remove / coin flip
- yes → continue

## Step 3
Does the market support, tolerate, or contradict the edge?
- contradict strongly → remove
- support / neutral → continue

## Step 4
Does context support the side?
- strongly against → remove or downgrade
- supportive / neutral → continue

## Step 5
Any major trap or two moderate traps?
- yes → remove
- no → continue

## Step 6
Any numerology / gematria confirmation?
- yes → add bonus
- no → neutral

## Step 7
Final bucket:
- 85+ and clean = KB24 Elite
- 75-84 = Kobe Strong
- 60-74 = Kobe Medium
- below 60 = Avoid

---

# 24) VERSION NOTE

This version replaces vague concepts with:
- fixed category weights
- hard filters
- explicit trap triggers
- KB24 qualification rules
- a real 100-point model
- a repeatable output spec

This is now a **working framework**, not just a philosophy document.
