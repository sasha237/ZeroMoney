import { EDGES, INITIAL_VISIBLE, NODES, OPERATIVE_IDS, RULES, edgeBetween, nodeById, routeNetwork } from './board.js';
import {
  emptyStateOrders,
  emptyTerroristOrders,
  type Agent,
  type AgentAction,
  type GameState,
  type Side,
  type SpottedLead,
  type StateOrders,
  type StateView,
  type TerroristOrders,
  type Transaction,
  type TurnSummary,
} from './types.js';

const clone = <T>(value: T): T => structuredClone(value);

function random(game: GameState): number {
  game.rngState = (game.rngState + 0x6d2b79f5) >>> 0;
  let value = game.rngState;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

export function currentNodeId(transaction: Transaction): string {
  return transaction.route[transaction.legIndex]!;
}

export function legDuration(transaction: Transaction, legIndex = transaction.legIndex): number {
  const from = transaction.route[legIndex];
  const to = transaction.route[legIndex + 1];
  if (!from || !to) return 0;
  return 1 + (edgeBetween(from, to)?.slow ? 1 : 0) + (transaction.courierLegs.includes(legIndex) ? 1 : 0);
}

export function getInitialState(seed = 1): GameState {
  const game: GameState = {
    turn: 1,
    rngState: seed >>> 0,
    nextTransactionId: 1,
    availableFunds: RULES.openingFunds,
    futureReserve: RULES.totalFinancing - RULES.openingFunds,
    frozenFunds: 0,
    operatives: OPERATIVE_IDS.map((id) => ({
      id,
      name: nodeById(id).name,
      funds: RULES.openingOperativeFunds,
      leader: false,
      revealed: false,
    })),
    revealedNodes: [...INITIAL_VISIBLE],
    agents: INITIAL_VISIBLE.filter((id) => id !== 'financier').flatMap((nodeId, index) => [
      { id: `A${index * 2 + 1}`, nodeId, status: 'available' },
      { id: `A${index * 2 + 2}`, nodeId, status: 'available' },
    ]),
    transactions: [],
    spotted: [],
    status: 'playing',
    winner: null,
    endReason: null,
    terroristEvents: ['Operation started. $5,000 is available.'],
    stateEvents: ['Ten corporate analysts deployed to the visible financial network.'],
  };
  const leaderIndex = Math.floor(random(game) * game.operatives.length);
  game.operatives[leaderIndex]!.leader = true;
  return game;
}

function routeErrors(route: string[], start: string): string[] {
  const errors: string[] = [];
  if (route.length < 2 || route[0] !== start) errors.push(`Route must begin at ${nodeById(start).name}.`);
  if (!OPERATIVE_IDS.includes(route.at(-1) as (typeof OPERATIVE_IDS)[number])) {
    errors.push('Route must end at a hacker.');
  }
  if (new Set(route).size !== route.length) errors.push('Route cannot visit a node twice.');
  for (let index = 0; index < route.length - 1; index += 1) {
    if (!edgeBetween(route[index]!, route[index + 1]!)) {
      errors.push(`No route from ${nodeById(route[index]!).name} to ${nodeById(route[index + 1]!).name}.`);
    }
  }
  const institutions = route.map(nodeById).filter((node) => node.kind === 'institution');
  if (institutions.length === 0) errors.push('Route must cross a financial network.');
  if (institutions.some((node) => node.network !== institutions[0]!.network)) {
    errors.push('Bank and hawala networks cannot be mixed.');
  }
  return errors;
}

export function validateTerroristOrders(game: GameState, orders: TerroristOrders): string[] {
  if (game.status !== 'playing') return ['The game is already finished.'];
  const errors: string[] = [];
  if (orders.create.length > RULES.maxNewTransactions) errors.push('At most five new transactions are allowed per turn.');
  let spending = 0;
  for (const order of orders.create) {
    if (order.amount < RULES.transactionIncrement || order.amount % RULES.transactionIncrement !== 0) {
      errors.push('Transactions must use positive $1,000 increments.');
    }
    spending += order.amount;
    errors.push(...routeErrors(order.route, 'financier'));
    if (order.courier) {
      const hasBankLeg = order.route.slice(0, -1).some((id, index) =>
        nodeById(id).network === 'bank' && nodeById(order.route[index + 1]!).network === 'bank');
      if (!hasBankLeg) errors.push('A courier requires a bank-to-bank leg.');
    }
  }
  if (spending > game.availableFunds) errors.push('Planned transactions exceed available funds.');

  const rerouted = new Set<string>();
  for (const order of orders.reroute) {
    const transaction = game.transactions.find((candidate) => candidate.id === order.transactionId);
    if (!transaction) {
      errors.push(`Unknown transaction ${order.transactionId}.`);
      continue;
    }
    if (rerouted.has(order.transactionId)) errors.push('A transaction can be rerouted only once per turn.');
    rerouted.add(order.transactionId);
    errors.push(...routeErrors(order.route, currentNodeId(transaction)));
  }

  const courierTargets = new Set<string>();
  for (const id of orders.couriers) {
    const transaction = game.transactions.find((candidate) => candidate.id === id);
    if (!transaction) {
      errors.push(`Unknown transaction ${id}.`);
      continue;
    }
    if (courierTargets.has(id)) errors.push('A courier can be hired only once per leg.');
    courierTargets.add(id);
    const from = nodeById(currentNodeId(transaction));
    const to = nodeById(transaction.route[transaction.legIndex + 1]!);
    if (from.network !== 'bank' || to.network !== 'bank') errors.push('Couriers operate only on the current bank-to-bank leg.');
    if (transaction.courierLegs.includes(transaction.legIndex)) errors.push('This leg already has a courier.');
    if (transaction.amount < RULES.transactionIncrement) errors.push('A courier transaction must retain a positive delivery.');
  }
  return [...new Set(errors)];
}

export function validateStateOrders(game: GameState, orders: StateOrders): string[] {
  if (game.status !== 'playing') return ['The game is already finished.'];
  const errors: string[] = [];
  if (orders.accusation) {
    const operative = game.operatives.find((candidate) => candidate.id === orders.accusation);
    if (!operative?.revealed) errors.push('Only a revealed hacker can be exposed as leader.');
    return errors;
  }
  const usedAgents = new Set<string>();
  const targetedLeads = new Set<string>();
  const lockdownNodes = new Set<string>();
  for (const action of orders.actions) {
    const agent = game.agents.find((candidate) => candidate.id === action.agentId);
    if (!agent) {
      errors.push(`Unknown analyst ${action.agentId}.`);
      continue;
    }
    if (usedAgents.has(agent.id)) errors.push(`${agent.id} already has an assignment.`);
    usedAgents.add(agent.id);
    if (agent.status !== 'available' || agent.follow) errors.push(`${agent.id} is not available.`);
    if (!game.revealedNodes.includes(agent.nodeId)) errors.push(`${agent.id} is not at a revealed institution.`);
    if (action.type === 'observe') {
      if (nodeById(agent.nodeId).kind !== 'institution') errors.push('Observation requires a financial institution.');
      continue;
    }
    if (action.type === 'lockdown') {
      if (nodeById(agent.nodeId).network !== 'hawala') errors.push('Lockdown is available only at hawalas.');
      lockdownNodes.add(agent.nodeId);
      continue;
    }
    const lead = game.spotted.find((candidate) => candidate.id === action.leadId);
    if (!lead || lead.nodeId !== agent.nodeId) {
      errors.push(`${agent.id} must select a signal at its current node.`);
      continue;
    }
    if (targetedLeads.has(lead.id)) errors.push('A signal cannot be targeted twice.');
    targetedLeads.add(lead.id);
    if (action.type === 'freeze' && nodeById(agent.nodeId).network !== 'bank') {
      errors.push('Single-transaction freezing is available only at banks.');
    }
  }
  for (const action of orders.actions) {
    if ('leadId' in action && lockdownNodes.has(game.spotted.find((lead) => lead.id === action.leadId)?.nodeId ?? '')) {
      errors.push('Lockdown cannot be combined with other actions on the same hawala signals.');
    }
  }
  return [...new Set(errors)];
}

function finish(game: GameState, winner: Side, reason: GameState['endReason'], message: string): void {
  game.status = 'finished';
  game.winner = winner;
  game.endReason = reason;
  game.terroristEvents.push(message);
  game.stateEvents.push(message);
}

function leaderPotential(game: GameState): number {
  const leader = game.operatives.find((operative) => operative.leader)!;
  return leader.funds + game.availableFunds + game.futureReserve + game.transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
}

function checkInsolvency(game: GameState): boolean {
  if (game.status === 'playing' && leaderPotential(game) < RULES.leaderTarget) {
    finish(game, 'state', 'insolvency', 'Corporation victory — insufficient funds remain to finance the leader.');
    return true;
  }
  return false;
}

function revealNode(game: GameState, nodeId: string, stateEvents: string[]): void {
  if (!game.revealedNodes.includes(nodeId)) {
    game.revealedNodes.push(nodeId);
    stateEvents.push(`${nodeById(nodeId).name} revealed.`);
  }
  const operative = game.operatives.find((candidate) => candidate.id === nodeId);
  if (operative && !operative.revealed) {
    operative.revealed = true;
    stateEvents.push(`${operative.name} identified as a hacker collective member.`);
  }
}

function detachFollowers(game: GameState, transactionId: string): Agent[] {
  const followers = game.agents.filter((agent) => agent.follow?.transactionId === transactionId);
  for (const agent of followers) delete agent.follow;
  return followers;
}

function applyTerroristOrders(game: GameState, orders: TerroristOrders, events: string[]): void {
  for (const reroute of orders.reroute) {
    const transaction = game.transactions.find((candidate) => candidate.id === reroute.transactionId)!;
    const prefix = transaction.route.slice(0, transaction.legIndex);
    transaction.route = [...prefix, ...reroute.route];
    transaction.legIndex = prefix.length;
    transaction.courierLegs = transaction.courierLegs.filter((index) => index < transaction.legIndex);
    transaction.remainingDelay = legDuration(transaction);
    events.push(`${transaction.id} rerouted through ${routeNetwork(transaction.route)} network.`);
  }
  for (const id of orders.couriers) {
    const transaction = game.transactions.find((candidate) => candidate.id === id)!;
    transaction.amount -= RULES.courierFee;
    transaction.courierLegs.push(transaction.legIndex);
    transaction.remainingDelay += 1;
    events.push(`Courier hired for ${transaction.id}; $500 fee paid.`);
  }
  for (const order of orders.create) {
    const transaction: Transaction = {
      id: `T${game.nextTransactionId++}`,
      amount: order.amount,
      route: [...order.route],
      legIndex: 0,
      remainingDelay: 0,
      courierLegs: [],
    };
    if (order.courier) {
      const leg = transaction.route.findIndex((id, index) =>
        nodeById(id).network === 'bank' && nodeById(transaction.route[index + 1]!).network === 'bank');
      transaction.courierLegs.push(leg);
      transaction.amount -= RULES.courierFee;
    }
    transaction.remainingDelay = legDuration(transaction);
    game.availableFunds -= order.amount;
    game.transactions.push(transaction);
    events.push(`${transaction.id} created: $${order.amount.toLocaleString('en-US')} toward ${nodeById(order.route.at(-1)!).name}.`);
  }
}

function occupy(agent: Agent, turn: number): void {
  agent.status = 'occupied';
  agent.occupiedOnTurn = turn;
}

function applyFreezes(game: GameState, orders: StateOrders, events: string[]): void {
  for (const action of orders.actions) {
    const agent = game.agents.find((candidate) => candidate.id === action.agentId)!;
    if (action.type === 'freeze') {
      const lead = game.spotted.find((candidate) => candidate.id === action.leadId)!;
      if (lead.real && lead.transactionId) {
        const transaction = game.transactions.find((candidate) => candidate.id === lead.transactionId);
        if (transaction) {
          game.frozenFunds += transaction.amount;
          game.transactions = game.transactions.filter((candidate) => candidate.id !== transaction.id);
          detachFollowers(game, transaction.id);
          events.push(`$${transaction.amount.toLocaleString('en-US')} seized at ${nodeById(agent.nodeId).name}.`);
        }
      } else {
        events.push(`${agent.id} froze a false lead; no hacker funds were present.`);
      }
      occupy(agent, game.turn);
    }
    if (action.type === 'lockdown') {
      const leads = game.spotted.filter((lead) => lead.nodeId === agent.nodeId);
      let seized = 0;
      for (const lead of leads) {
        if (!lead.real || !lead.transactionId) continue;
        const transaction = game.transactions.find((candidate) => candidate.id === lead.transactionId);
        if (!transaction) continue;
        seized += transaction.amount;
        game.frozenFunds += transaction.amount;
        game.transactions = game.transactions.filter((candidate) => candidate.id !== transaction.id);
        detachFollowers(game, transaction.id);
      }
      events.push(`${nodeById(agent.nodeId).name} locked down: ${leads.length} signals cleared, $${seized.toLocaleString('en-US')} seized.`);
      occupy(agent, game.turn);
    }
  }
}

function attachFollowers(game: GameState, orders: StateOrders): void {
  for (const action of orders.actions) {
    if (action.type !== 'follow') continue;
    const lead = game.spotted.find((candidate) => candidate.id === action.leadId)!;
    if (!lead.real || !lead.transactionId) continue;
    const transaction = game.transactions.find((candidate) => candidate.id === lead.transactionId)!;
    const agent = game.agents.find((candidate) => candidate.id === action.agentId)!;
    agent.follow = { transactionId: transaction.id, kind: routeNetwork(transaction.route)! };
  }
}

function resolveFalseFollows(game: GameState, orders: StateOrders, events: string[]): void {
  for (const action of orders.actions) {
    if (action.type !== 'follow') continue;
    const lead = game.spotted.find((candidate) => candidate.id === action.leadId)!;
    if (lead.real) continue;
    const agent = game.agents.find((candidate) => candidate.id === action.agentId)!;
    if (random(game) < RULES.falseLeadFollowChance) {
      const currentColumn = nodeById(agent.nodeId).column;
      const destinations = NODES.filter((node) => node.kind === 'institution' && node.column > currentColumn);
      if (destinations.length > 0) {
        const destination = destinations[Math.floor(random(game) * destinations.length)]!;
        agent.nodeId = destination.id;
        revealNode(game, destination.id, events);
        events.push(`${agent.id} followed a false signal to ${destination.name}.`);
        continue;
      }
    }
    events.push(`${agent.id} lost a false lead.`);
  }
}

function moveTransactions(game: GameState, stateEvents: string[], terroristEvents: string[]): Map<string, Transaction[]> {
  const arrivals = new Map<string, Transaction[]>();
  for (const transaction of [...game.transactions]) {
    if (game.status !== 'playing') break;
    if (transaction.remainingDelay > 1) {
      transaction.remainingDelay -= 1;
      continue;
    }
    const from = currentNodeId(transaction);
    const destination = transaction.route[transaction.legIndex + 1]!;
    const courierDeparture = transaction.courierLegs.includes(transaction.legIndex);
    if (courierDeparture) {
      const followers = detachFollowers(game, transaction.id);
      if (followers.length > 0) stateEvents.push(`Courier handoff broke ${followers.length} tracking assignment(s) at ${nodeById(from).name}.`);
    }
    transaction.legIndex += 1;
    const followers = game.agents.filter((agent) => agent.follow?.transactionId === transaction.id);
    for (const agent of followers) {
      agent.nodeId = destination;
      revealNode(game, destination, stateEvents);
    }
    const destinationNode = nodeById(destination);
    if (destinationNode.kind === 'operative') {
      const operative = game.operatives.find((candidate) => candidate.id === destination)!;
      operative.funds += transaction.amount;
      terroristEvents.push(`${transaction.id} delivered $${transaction.amount.toLocaleString('en-US')} to ${operative.name}.`);
      game.transactions = game.transactions.filter((candidate) => candidate.id !== transaction.id);
      detachFollowers(game, transaction.id);
      if (operative.leader && operative.funds >= RULES.leaderTarget) {
        finish(game, 'terrorist', 'leader-funded', 'Hackers victory — the collective leader has $25,000.');
      }
      continue;
    }
    transaction.remainingDelay = legDuration(transaction);
    const existing = arrivals.get(destination) ?? [];
    existing.push(transaction);
    arrivals.set(destination, existing);
    for (const agent of followers) {
      if (agent.follow?.kind === 'hawala') {
        delete agent.follow;
        stateEvents.push(`${agent.id} reached ${destinationNode.name} but lost the hawala trail.`);
      }
    }
  }
  return arrivals;
}

function generateDetection(
  game: GameState,
  orders: StateOrders,
  arrivals: Map<string, Transaction[]>,
  events: string[],
): SpottedLead[] {
  const leads: SpottedLead[] = [];
  const observedNodes = new Set(
    orders.actions.filter((action) => action.type === 'observe').map((action) =>
      game.agents.find((agent) => agent.id === action.agentId)!.nodeId),
  );
  for (const nodeId of observedNodes) {
    for (const transaction of arrivals.get(nodeId) ?? []) {
      leads.push({
        id: `S-${game.turn}-${transaction.id}`,
        nodeId,
        amount: transaction.amount,
        real: true,
        transactionId: transaction.id,
      });
    }
    const chance = RULES.falseLeadChances[nodeById(nodeId).column - 1] ?? 0;
    for (let attempt = 0; attempt < RULES.falseLeadAttempts; attempt += 1) {
      if (random(game) >= chance) continue;
      leads.push({
        id: `F-${game.turn}-${nodeId}-${attempt}`,
        nodeId,
        amount: (1 + Math.floor(random(game) * 5)) * 1_000,
        real: false,
      });
    }
    events.push(`${nodeById(nodeId).name}: ${leads.filter((lead) => lead.nodeId === nodeId).length} incoming signal(s) detected.`);
  }
  return leads;
}

export function resolveTurn(source: GameState, terroristOrders: TerroristOrders, stateOrders: StateOrders): TurnSummary {
  const terroristErrors = validateTerroristOrders(source, terroristOrders);
  const stateErrors = validateStateOrders(source, stateOrders);
  if (terroristErrors.length > 0 || stateErrors.length > 0) {
    throw new Error([...terroristErrors, ...stateErrors].join(' '));
  }
  const game = clone(source);
  const terroristEvents: string[] = [];
  const stateEvents: string[] = [];
  const publicEvents = [`Turn ${game.turn} orders resolved.`];
  applyTerroristOrders(game, terroristOrders, terroristEvents);
  if (checkInsolvency(game)) return summaryOf(game, publicEvents, terroristEvents, stateEvents);

  if (stateOrders.accusation) {
    const operative = game.operatives.find((candidate) => candidate.id === stateOrders.accusation)!;
    if (operative.leader) {
      finish(game, 'state', 'leader-apprehended', `Corporation victory — ${operative.name} was the collective leader.`);
    } else {
      finish(game, 'terrorist', 'wrong-accusation', `Hackers victory — ${operative.name} was not the collective leader.`);
    }
    return summaryOf(game, publicEvents, terroristEvents, stateEvents);
  }

  applyFreezes(game, stateOrders, stateEvents);
  if (checkInsolvency(game)) return summaryOf(game, publicEvents, terroristEvents, stateEvents);
  attachFollowers(game, stateOrders);
  const arrivals = moveTransactions(game, stateEvents, terroristEvents);
  if (game.status === 'playing') resolveFalseFollows(game, stateOrders, stateEvents);

  if (game.status === 'playing') {
    for (const operative of game.operatives) {
      operative.funds = Math.max(0, operative.funds - RULES.operativeUpkeep);
    }
    publicEvents.push('Collective operating costs: $3,000.');
    if (game.turn % RULES.fundingCheckpoint === 0) {
      const failed = game.operatives.filter((operative) => operative.funds < RULES.checkpointMinimum);
      if (failed.length > 0) {
        finish(game, 'state', 'funding-check', `Corporation victory — ${failed.map((operative) => operative.name).join(', ')} failed the five-turn funding check.`);
      } else {
        publicEvents.push('All hackers passed the five-turn funding check.');
      }
    }
    checkInsolvency(game);
  }

  if (game.status === 'playing') {
    game.spotted = generateDetection(game, stateOrders, arrivals, stateEvents);
    for (const agent of game.agents) {
      if (agent.status === 'occupied' && (agent.occupiedOnTurn ?? game.turn) < game.turn) {
        agent.status = 'available';
        delete agent.occupiedOnTurn;
      }
    }
    game.turn += 1;
    const income = Math.min(RULES.incomePerTurn, game.futureReserve);
    game.futureReserve -= income;
    game.availableFunds += income;
    terroristEvents.push(`$${income.toLocaleString('en-US')} released for turn ${game.turn}.`);
  } else {
    game.spotted = [];
  }
  return summaryOf(game, publicEvents, terroristEvents, stateEvents);
}

function summaryOf(game: GameState, publicEvents: string[], terroristEvents: string[], stateEvents: string[]): TurnSummary {
  game.terroristEvents.push(...terroristEvents, ...publicEvents);
  game.stateEvents.push(...stateEvents, ...publicEvents);
  game.terroristEvents = game.terroristEvents.slice(-100);
  game.stateEvents = game.stateEvents.slice(-100);
  return {
    state: game,
    publicEvents,
    terroristEvents: [...terroristEvents, ...publicEvents],
    stateEvents: [...stateEvents, ...publicEvents],
  };
}

export function getStateView(game: GameState): StateView {
  return {
    turn: game.turn,
    revealedNodes: [...game.revealedNodes],
    operatives: game.operatives.map((operative) => ({
      id: operative.id,
      name: operative.name,
      revealed: operative.revealed,
      funds: operative.revealed ? operative.funds : null,
    })),
    agents: clone(game.agents),
    leads: game.spotted.map(({ id, nodeId, amount }) => ({ id, nodeId, amount })),
    frozenFunds: game.frozenFunds,
    status: game.status,
    winner: game.winner,
    endReason: game.endReason,
    events: [...game.stateEvents],
  };
}

export function emptyOrders(side: Side): TerroristOrders | StateOrders {
  return side === 'terrorist' ? emptyTerroristOrders() : emptyStateOrders();
}

export function legalNextNodes(route: string[]): string[] {
  const current = route.at(-1)!;
  return EDGES.filter((edge) => edge.from === current).map((edge) => edge.to);
}
