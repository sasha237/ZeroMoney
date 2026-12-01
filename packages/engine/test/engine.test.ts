import { describe, expect, it } from 'vitest';
import {
  RULES,
  currentNodeId,
  emptyStateOrders,
  emptyTerroristOrders,
  findRoute,
  getInitialState,
  getStateView,
  resolveTurn,
  validateTerroristOrders,
  type GameState,
  type StateOrders,
  type TerroristOrders,
} from '@ftm/engine';

const bankRoute = (destination = 'op-andrew') => findRoute('bank', 'financier', destination);
const hawalaRoute = (destination = 'op-andrew') => findRoute('hawala', 'financier', destination);
const createBank = (amount = 1000, destination = 'op-andrew'): TerroristOrders => ({ ...emptyTerroristOrders(), create: [{ amount, route: bankRoute(destination) }] });
const createHawala = (amount = 1000): TerroristOrders => ({ ...emptyTerroristOrders(), create: [{ amount, route: hawalaRoute() }] });
const observe = (agentId: string): StateOrders => ({ actions: [{ type: 'observe', agentId }] });
const realLead = (game: GameState) => game.spotted.find((lead) => lead.real)!;

function advance(game: GameState, terrorist: TerroristOrders = emptyTerroristOrders(), state: StateOrders = emptyStateOrders()): GameState {
  return resolveTurn(game, terrorist, state).state;
}

describe('economy and turn resolution', () => {
  it('initializes the documented economy and ten agents', () => {
    const game = getInitialState(42);
    expect(game.availableFunds).toBe(5000);
    expect(game.futureReserve).toBe(95000);
    expect(game.operatives.map((operative) => operative.funds)).toEqual([10000, 10000, 10000]);
    expect(game.operatives.filter((operative) => operative.leader)).toHaveLength(1);
    expect(game.agents).toHaveLength(10);
    expect(game.revealedNodes).toHaveLength(6);
  });

  it('releases income and charges all three operatives after a turn', () => {
    const game = advance(getInitialState(42));
    expect(game.turn).toBe(2);
    expect(game.availableFunds).toBe(11000);
    expect(game.futureReserve).toBe(89000);
    expect(game.operatives.map((operative) => operative.funds)).toEqual([9000, 9000, 9000]);
  });

  it('enforces the transaction cap, increments, funds, and network separation', () => {
    const game = getInitialState();
    expect(validateTerroristOrders(game, { ...emptyTerroristOrders(), create: Array.from({ length: 6 }, () => ({ amount: 1000, route: bankRoute() })) })).toContain('At most five new transactions are allowed per turn.');
    expect(validateTerroristOrders(game, createBank(6000)).join(' ')).toContain('exceed available funds');
    expect(validateTerroristOrders(game, createBank(500))).toContain('Transactions must use positive $1,000 increments.');
    expect(validateTerroristOrders(game, { ...emptyTerroristOrders(), create: [{ amount: 1000, route: ['financier', 'h-noor', 'b-community', 'b-citizens', 'op-diaz'] }] }).join(' ')).toContain('No route');
  });

  it('enforces the five-turn minimum after upkeep', () => {
    const game = getInitialState();
    game.turn = 5;
    game.operatives[0]!.funds = 5999;
    const result = advance(game);
    expect(result.status).toBe('finished');
    expect(result.winner).toBe('state');
    expect(result.endReason).toBe('funding-check');
  });

  it('resolves leader delivery before same-turn upkeep', () => {
    const game = getInitialState();
    const leader = game.operatives.find((operative) => operative.leader)!;
    leader.funds = 24000;
    game.transactions.push({ id: 'T-test', amount: 1000, route: ['b-citizens', leader.id], legIndex: 0, remainingDelay: 1, courierLegs: [] });
    const result = advance(game);
    expect(result.winner).toBe('terrorist');
    expect(result.endReason).toBe('leader-funded');
    expect(leader.funds).toBe(24000);
    expect(result.operatives.find((operative) => operative.leader)!.funds).toBe(25000);
  });

  it('wins for the State when the leader target becomes unreachable', () => {
    const game = getInitialState();
    game.availableFunds = 0;
    game.futureReserve = 0;
    game.operatives.find((operative) => operative.leader)!.funds = 24000;
    const result = advance(game);
    expect(result.winner).toBe('state');
    expect(result.endReason).toBe('insolvency');
  });
});

describe('transactions, observation, and following', () => {
  it('moves a new transaction one leg without revealing it automatically', () => {
    const game = advance(getInitialState(), createBank(4000));
    expect(game.transactions).toHaveLength(1);
    expect(currentNodeId(game.transactions[0]!)).toBe('b-united');
    expect(game.revealedNodes).not.toContain('b-community');
    expect(game.spotted).toHaveLength(0);
  });

  it('uses previous-turn observation and caps false leads at three', () => {
    const first = advance(getInitialState(7), createBank(), observe('A5'));
    expect(currentNodeId(first.transactions[0]!)).toBe('b-united');
    expect(first.spotted.filter((lead) => lead.nodeId === 'b-united').length).toBeGreaterThanOrEqual(1);
    expect(first.spotted.filter((lead) => !lead.real)).toHaveLength(first.spotted.length - 1);
    expect(first.spotted.filter((lead) => !lead.real).length).toBeLessThanOrEqual(3);
    expect(first.spotted.filter((lead) => !lead.real).length).toBe(first.spotted.length - 1);
    const view = getStateView(first);
    expect(view.leads).not.toEqual([]);
    expect(view.leads[0]).toEqual({ id: expect.any(String), nodeId: 'b-united', amount: expect.any(Number) });
    expect(view.leads[0]).not.toHaveProperty('real');
  });

  it('is deterministic for identical seeds and orders', () => {
    const a = advance(getInitialState(99), createBank(), observe('A5'));
    const b = advance(getInitialState(99), createBank(), observe('A5'));
    expect(a).toEqual(b);
  });

  it('keeps a bank agent on a transaction through multiple hops to an operative', () => {
    let game = advance(getInitialState(), createBank(), observe('A5'));
    const lead = realLead(game);
    game = advance(game, emptyTerroristOrders(), { actions: [{ type: 'follow', agentId: 'A5', leadId: lead.id }] });
    expect(game.agents.find((agent) => agent.id === 'A5')!.nodeId).toBe('b-community');
    expect(game.agents.find((agent) => agent.id === 'A5')!.follow?.kind).toBe('bank');
    game = advance(game);
    expect(game.agents.find((agent) => agent.id === 'A5')!.nodeId).toBe('b-citizens');
    game = advance(game);
    const destination = game.operatives.find((operative) => operative.id === 'op-andrew')!;
    expect(destination.revealed).toBe(true);
    expect(game.agents.find((agent) => agent.id === 'A5')!.follow).toBeUndefined();
    expect(game.transactions).toHaveLength(0);
  });

  it('reveals one hawala hop and then loses the trail', () => {
    let game = advance(getInitialState(), createHawala(), observe('A1'));
    const lead = realLead(game);
    game = advance(game, emptyTerroristOrders(), { actions: [{ type: 'follow', agentId: 'A1', leadId: lead.id }] });
    const agent = game.agents.find((candidate) => candidate.id === 'A1')!;
    expect(agent.nodeId).toBe('h-rahman');
    expect(agent.follow).toBeUndefined();
    expect(game.revealedNodes).toContain('h-rahman');
    expect(game.transactions).toHaveLength(1);
  });

  it('holds transactions and followers for an extra turn on slow routes', () => {
    let game = getInitialState();
    const route = ['financier', 'b-south', 'b-community', 'b-citizens', 'op-diaz'];
    game = advance(game, { ...emptyTerroristOrders(), create: [{ amount: 1000, route }] });
    game = advance(game);
    expect(currentNodeId(game.transactions[0]!)).toBe('b-south');
    expect(game.transactions[0]!.remainingDelay).toBe(1);
    game = advance(game);
    expect(currentNodeId(game.transactions[0]!)).toBe('b-community');
  });

  it('reroutes an existing transaction from its current institution', () => {
    let game = advance(getInitialState(), createBank());
    const route = findRoute('bank', 'b-united', 'op-bosit');
    game = advance(game, { ...emptyTerroristOrders(), reroute: [{ transactionId: 'T1', route }] });
    expect(game.transactions[0]!.route.at(-1)).toBe('op-bosit');
    expect(game.transactions[0]!.route[0]).toBe('financier');
    expect(currentNodeId(game.transactions[0]!)).not.toBe('financier');
  });

  it('delays a courier departure, deducts the fee, and breaks an existing bank track', () => {
    let game = advance(getInitialState(), createBank(2000), observe('A5'));
    game = advance(game, emptyTerroristOrders(), { actions: [{ type: 'follow', agentId: 'A5', leadId: realLead(game).id }] });
    expect(currentNodeId(game.transactions[0]!)).toBe('b-community');
    game = advance(game, { ...emptyTerroristOrders(), couriers: ['T1'] });
    expect(currentNodeId(game.transactions[0]!)).toBe('b-community');
    expect(game.transactions[0]!.amount).toBe(1500);
    expect(game.agents.find((agent) => agent.id === 'A5')!.follow).toBeDefined();
    game = advance(game);
    expect(currentNodeId(game.transactions[0]!)).toBe('b-citizens');
    expect(game.agents.find((agent) => agent.id === 'A5')!.follow).toBeUndefined();
  });
});

describe('freezing, lockdown, and accusations', () => {
  it('seizes a real bank transaction and occupies the agent for one full turn', () => {
    let game = advance(getInitialState(), createBank(4000), observe('A5'));
    game = advance(game, emptyTerroristOrders(), { actions: [{ type: 'freeze', agentId: 'A5', leadId: realLead(game).id }] });
    expect(game.frozenFunds).toBe(4000);
    expect(game.transactions).toHaveLength(0);
    expect(game.agents.find((agent) => agent.id === 'A5')!.status).toBe('occupied');
    game = advance(game);
    expect(game.agents.find((agent) => agent.id === 'A5')!.status).toBe('available');
  });

  it('wastes a freeze on a false lead without seizing funds', () => {
    const initial = getInitialState();
    initial.spotted.push({ id: 'false', nodeId: 'b-united', amount: 3000, real: false });
    const game = advance(initial, emptyTerroristOrders(), { actions: [{ type: 'freeze', agentId: 'A5', leadId: 'false' }] });
    expect(game.frozenFunds).toBe(0);
    expect(game.agents.find((agent) => agent.id === 'A5')!.status).toBe('occupied');
  });

  it('locks down all real hawala signals with one agent', () => {
    let game = advance(getInitialState(), createHawala(3000), observe('A1'));
    game = advance(game, emptyTerroristOrders(), { actions: [{ type: 'lockdown', agentId: 'A1' }] });
    expect(game.frozenFunds).toBe(3000);
    expect(game.transactions).toHaveLength(0);
    expect(game.spotted).toHaveLength(0);
  });

  it('ends immediately on correct and incorrect accusations', () => {
    const correct = getInitialState();
    const leader = correct.operatives.find((operative) => operative.leader)!;
    leader.revealed = true;
    const won = advance(correct, emptyTerroristOrders(), { actions: [], accusation: leader.id });
    expect(won.winner).toBe('state');
    expect(won.endReason).toBe('leader-apprehended');

    const wrong = getInitialState();
    const leaderWrong = wrong.operatives.find((operative) => operative.leader)!;
    const other = wrong.operatives.find((operative) => !operative.leader)!;
    other.revealed = true;
    const lost = advance(wrong, emptyTerroristOrders(), { actions: [], accusation: other.id });
    expect(lost.winner).toBe('terrorist');
    expect(lost.endReason).toBe('wrong-accusation');
    expect(lost.operatives.find((operative) => operative.id === leaderWrong.id)!.funds).toBe(RULES.openingOperativeFunds);
  });
});

describe('information boundaries', () => {
  it('does not expose the leader, hidden operative funds, or unspotted transactions to State views', () => {
    const game = advance(getInitialState(), createBank(4000), observe('A5'));
    const view = getStateView(game);
    expect(view.operatives.every((operative) => operative.funds === null)).toBe(true);
    expect(view.operatives[0]).not.toHaveProperty('leader');
    expect(view).not.toHaveProperty('transactions');
    expect(view.revealedNodes).not.toContain('b-community');
  });

  it('finds valid routes in both separate networks', () => {
    for (const destination of ['op-diaz', 'op-andrew', 'op-bosit']) {
      expect(bankRoute(destination).at(-1)).toBe(destination);
      expect(hawalaRoute(destination).at(-1)).toBe(destination);
      expect(bankRoute(destination)).toContain('b-united');
      expect(hawalaRoute(destination)).toContain('h-noor');
    }
  });
});
