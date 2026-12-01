# Follow the Money — Restored Rules

## Reconstruction status

This is a playable restoration of Global ECCO's two-player digital game, based on the archived game page, handout, study guide, official tutorial, and screenshots in this folder.

Rules directly supported by those sources are stated normally. Rules marked **[Restored]** are designer rulings needed to fill omissions or reconcile ambiguous wording; they are not claims about undocumented original code. The existing digital board supplies the node names, connections, slow routes, and initially visible institutions.

## 1. Design analysis

**Follow the Money is an information game built around a follow-versus-freeze dilemma.** Following can reveal institutions and ultimately the cell leader, but allows money to advance. Freezing denies funds and can make victory mathematically impossible for the Terrorist, but consumes agents, sacrifices intelligence, and may seize only a false lead.

The three transfer methods create distinct decisions:

- **Banks:** fast and capable of moving large sums, but an agent can remain on a real transaction through multiple transfers.
- **Hawalas:** an agent following a transaction reaches the next node but loses the trail. In return, the State can lock down a hawala and freeze every spotted transaction there.
- **Couriers:** hired on bank transactions to break all current tracking. They cost $500 and add one turn of delay.

The economy supplies the time pressure. The Terrorist has $100,000 in financing, receives it gradually, can start at most five new transactions per turn, and must pay $3,000 per turn in combined cell operating costs. The State has only ten agents and must commit observers before it can see arrivals. False leads are most common near the financier, so early interdiction is noisy while deeper tracing is more reliable but gives money more time to arrive.

## 2. Players and objective

One player is the **Terrorist** and the other is the **State**.

The Terrorist moves money from a financier through separate bank and hawala networks to a three-person operational cell. One operative is secretly the **cell leader**.

The Terrorist wins by raising the cell leader's available balance to **$25,000** while keeping the cell adequately funded. The State wins by:

1. correctly accusing the revealed cell leader;
2. making any operative fail a five-turn funding check; or
3. leaving too little money in play for the leader ever to reach $25,000.

An accusation ends the game immediately. If the accused operative is the leader, the State wins; otherwise, the Terrorist wins.

## 3. Components and information

- One financial network consisting of a financier, bank nodes, hawala nodes, directed routes, and three operative destinations.
- **Ten State agents.**
- Real Terrorist transactions and false-lead transactions.
- Tracking for available funds, future reserve, transactions in transit, operative balances, seized funds, and the turn number.

Bank nodes never connect directly to hawala nodes. The financier can send into either network, and operatives can receive from either network. A transaction cannot change from one network to the other in mid-route.

A normal route takes one turn to traverse. A **slow route**, shown by a dashed line, takes one additional turn. Delays on the same route are cumulative.

The Terrorist sees the complete networks, all real transactions, the operatives, and the leader's identity. The State initially sees only a small number of institutions and none of the operatives. Following transactions reveals additional institutions and operatives.

## 4. Setup

1. Set the turn to 1.
2. Give the Terrorist **$100,000 in financing**: $5,000 in available funds and $95,000 in future reserve.
3. **[Restored]** Start each of the three operatives with **$10,000**. This is inferred from the study guide's $1,000 per-turn expense and a turn-2 screenshot showing each operative at $9,000.
4. Secretly designate one operative as the leader. The Terrorist knows this identity; the State does not.
5. Give the State ten available agents and distribute them among the initially revealed institutions. The original initial distribution is not documented; use the digital game's default distribution.
6. The Terrorist may inspect the complete board before taking the first turn.

## 5. Money

### Financing

At the beginning of every turn after the first, move **$6,000**, or the entire remaining reserve if less than $6,000, from future reserve to available funds. Unspent available funds accumulate without limit.

Only available funds can create new transactions. Money already in transit or delivered to an operative cannot be returned to available funds.

### Transaction amounts

**[Restored]** Create transactions in **$1,000 increments**, using the denominations shown throughout the source materials. A transaction cannot exceed the available funds used to create it. A courier transfer must be at least $1,000; its $500 fee is deducted from that transaction before delivery.

There is no maximum transaction size other than the available funds. At most five **new** transactions can be created per turn. Rerouting an existing transaction does not count as creating a new one.

### Operating costs

At the end of every turn, each operative loses **$1,000**, to a minimum balance of $0. These costs are paid separately from the Terrorist's $100,000 financing pool.

At the end of turns **5, 10, 15, and so on**, after operating costs are paid, every operative must have at least **$5,000**. If any operative has less, the State wins immediately.

An unfunded operative therefore passes the turn-5 check at exactly $5,000 but fails the turn-10 check. Money may fall below $5,000 between checks without causing an immediate loss.

### Seizure

A successfully frozen real transaction is removed from play permanently. Its money is not returned to the Terrorist. Freezing a false lead removes no Terrorist money.

## 6. Turn sequence

### A. Beginning of turn

1. After turn 1, release $6,000 from future reserve into available funds.
2. Complete any delayed accounting from the previous turn, including displaying updated frozen-money totals.
3. Return agents whose one-turn occupation has ended to available status. Agents actively continuing to follow a transaction remain committed to it.

### B. Terrorist phase

The Terrorist may perform the following in any order:

- Create up to five new transactions. For each, choose its amount, first network, complete route, and destination operative.
- Reroute any real transaction currently at an institution. The new route must continue through legal connections in that transaction's network and end at an operative.
- Hire a courier for any bank-to-bank leg of a transaction currently at a bank. Deduct $500 from that transaction and add one turn to that leg. All agents following it lose the trail when the courier departs.

The Terrorist may reroute a transaction known to be followed. A following agent responds to the new route according to the normal follow rules.

New transactions begin moving during this turn's resolution. A transaction does not require a State action to move.

### C. State phase

The State may accuse one **revealed** operative. Resolve the accusation immediately; if the game continues, the State assigns its available agents.

Each available agent at a revealed institution receives at most one assignment:

- **Observe** the institution.
- **Follow** one currently spotted transaction there.
- **Freeze** one currently spotted transaction at a bank.
- **Lock down** a hawala, freezing all currently spotted real and false transactions there.

Multiple agents may share an institution. One observing agent is sufficient to reveal all arrivals there; additional observers provide no additional detection. A transaction cannot be both followed and frozen. Occupied agents and agents continuing a bank follow cannot receive another assignment.

An accusation has no separate agent cost because it ends the game immediately. **[Restored]** The State may not accuse an operative it has not revealed.

### D. Resolution

Resolve the following steps in order:

1. **Freezing and lockdowns.** Remove targeted real transactions from play and clear targeted false leads. Mark each agent that froze or locked down as occupied for the entire following turn. Update the displayed frozen-money totals at the beginning of that following turn.
2. **Insolvency check.** If the leader cannot possibly reach $25,000 with all remaining money, the State wins immediately. See section 10.
3. **Movement.** Advance every nonfrozen real transaction whose current leg has no remaining delay. A normal leg takes one turn; a slow leg takes two; a courier adds another turn. Transactions still delayed remain at their current location and reduce their remaining delay by one turn.
4. **Following.** Resolve agents following transactions that moved, as described in sections 8 and 9. Reveal institutions and operatives reached by agents.
5. **Delivery.** Add money reaching an operative to that operative's current balance. If the leader's balance is now at least $25,000, the Terrorist wins immediately.
6. **Operating costs and funding checks.** Deduct $1,000 from each operative. On every fifth turn, check that all three still have at least $5,000; if not, the State wins.
7. **Insolvency check.** Repeat the insolvency calculation after deliveries, courier fees, and operating costs have altered the remaining money. If the leader can no longer reach $25,000, the State wins.
8. **Detection for the next turn.** At each institution with at least one agent assigned to observe, prepare all real transactions that arrived there this turn plus that node's generated false leads. These become visible to the State at the start of the next State phase. Clear unhandled old false leads.

Because observation was committed on the previous turn, the State cannot observe and newly detect the same arrival in one turn. It can, however, reassign an observer to follow or freeze a transaction revealed by that agent's earlier observation.

## 7. Detection and false leads

When observation reveals activity at an institution, the State sees transaction markers but is not told which are real. All real Terrorist transactions that arrived there are included.

The game then makes up to **three independent false-lead attempts**. Each attempt succeeds according to the institution's column, counting from the financier on the left:

| Institution column | Chance per attempt | Expected false leads | Chance of at least one false lead |
| --- | ---: | ---: | ---: |
| First | 70% | 2.10 | 97.3% |
| Second | 35% | 1.05 | 72.5% |
| Third | 17% | 0.51 | 42.8% |

If four transactions appear at one node, at least one must be real, because no more than three false leads can be generated there per turn. Four transactions do not identify which one is real.

False leads have no recoverable funds. They exist to consume attention and create uncertainty.

## 8. Following transactions

An agent following any transaction on a slow route remains at the current institution until that transaction advances.

### Bank transaction

An agent following a real bank transaction moves with it and continues following automatically on later turns. The agent remains occupied while the transaction is in transit, including while waiting on a slow route. The agent reveals each destination reached.

The follow continues until the money is delivered, frozen, or carried by a courier. A courier breaks the follow completely, although normal observation can detect the transaction again at a later institution.

### Hawala transaction

An agent following a real hawala transaction moves to its next destination and reveals that destination, but loses the transaction. The agent becomes available on the following turn. Further progress requires a new observation and follow action.

### False lead

A false lead always disappears after the follow is resolved. Independently, there is a **35% chance** that the agent is led to a random revealed-or-unrevealed node farther into the network; reveal that node when the agent arrives. Otherwise, the agent remains at its current node. The agent becomes available on the following turn.

**[Restored]** If no farther node exists, the agent remains in place and the false lead disappears.

## 9. Freezing and lockdown

### Bank freeze

One agent freezes one spotted transaction at its bank. If it is real, remove its full remaining amount from play. If it is false, no Terrorist funds are affected. The agent is occupied for the entire following turn.

### Hawala lockdown

One agent freezes **all spotted transactions** at its hawala. Real transactions are removed from play; false leads simply disappear. Transactions that were not spotted are unaffected. The agent is occupied for the entire following turn.

Neither action reveals untouched transactions elsewhere, and neither can target money already delivered to an operative.

## 10. Victory and insolvency

### Terrorist victory

The Terrorist wins immediately when the cell leader's **current balance** reaches $25,000 after a delivery. Money already spent on operating costs does not count toward the target. This resolves before that turn's operating costs and five-turn funding check.

### State victory by arrest

The State may accuse one revealed operative during its phase. A correct accusation wins immediately. A wrong accusation immediately wins the game for the Terrorist. No further movement, delivery, or funding check occurs.

### State victory by failed funding check

After operating costs on every fifth turn, if any operative has less than $5,000, the State wins immediately.

### State victory by insolvency

Calculate the leader's maximum possible remaining funding as:

**leader's current balance + Terrorist available funds + future reserve + remaining value of all real transactions still in the network**

If this total is less than **$25,000**, the State wins immediately. Balances belonging to the other two operatives do not count because they cannot be transferred back into the network. Seized money and courier fees already deducted do not count.

Check insolvency after seizures and whenever money leaves play. Do not speculate about future operating costs in this calculation; failed five-turn checks are handled separately.

There is no separate fixed turn limit in the recovered rules.

## 11. Short example

At the start of turn 6, the Terrorist has $8,000 available. The Terrorist creates a $4,000 bank transaction routed through a slow bank connection and hires a courier on that leg. The transaction's remaining value is $3,500, and the leg takes three turns in total: one normal turn, one extra turn for the slow route, and one extra turn for the courier.

An agent was following the transaction. When the courier departs, that agent loses the trail. If an observer watches the destination when the transaction eventually arrives, it can be detected again, mixed with any false leads generated at that node.

At the end of the turn, each operative loses $1,000. Turn 6 is not a five-turn checkpoint, so an operative may temporarily fall below $5,000 without ending the game.

## 12. Designer rulings and unrecovered details

The following choices make the rules playable but should be replaced if original source code or a fuller manual becomes available:

- **Turn order:** Terrorist creation/rerouting, State response, then movement and upkeep. This best explains the rules for previous-turn observation and rerouting followed transactions.
- **Opening operative balances:** $10,000 each, inferred from the turn-2 screenshot and $1,000 upkeep.
- **Leader goal:** current balance rather than cumulative lifetime receipts, matching the screenshot's changing “Leader Funds” display and $25,000 target.
- **Transaction increments:** $1,000, matching all documented examples. The exact original input limits are unknown.
- **Delivery priority:** leader victory resolves before same-turn upkeep and checkpoint losses.
- **Accusations:** limited to revealed operatives, consistent with “discovered and apprehended.”
- **Agent recovery:** one-turn freezes and lockdowns occupy an agent for the following turn; completed follows free the agent on the following turn.
- **False-lead cleanup:** unhandled false leads last for the detection cycle and then disappear.
- **Solvency formula:** includes the leader's current balance so that money already delivered is not treated as lost.
- **Initial board state:** exact initial visibility, agent placement, complete route topology, and original random-generation implementation were not recoverable from the supplied materials. Use the existing digital board and setup rather than inventing replacements.

## 13. Source reconciliation

The website says each operative must have at least $5,000 every fifth turn, while the study guide says each loses $1,000 each turn. These are complementary: the first is the survival check, and the second is the continuing expense.

The handout describes freezing as seizing money and removing it from the game. The website adds that freezing falsely targets legitimate transactions, occupies the agent for one turn, and updates frozen totals on the next turn. The restoration retains all of these effects.

The tutorial confirms that every arrest ends the game, including a wrong accusation. It does not support a free “continue after a wrong arrest” interpretation.
