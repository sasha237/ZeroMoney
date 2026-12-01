import {
  emptyStateOrders,
  emptyTerroristOrders,
  getInitialState,
  getStateView,
  resolveTurn,
  validateStateOrders,
  validateTerroristOrders,
  type AgentAction,
  type CreateTransactionOrder,
  type GameState,
  type RerouteOrder,
  type Side,
  type StateOrders,
  type TerroristOrders,
  type TurnSummary,
} from '@ftm/engine';

export type Phase =
  | { kind: 'planning'; side: Side }
  | { kind: 'handoff'; nextSide: Side }
  | { kind: 'reveal'; summary: TurnSummary; turn: number }
  | { kind: 'gameover' };

export interface StoreState {
  phase: Phase;
  game: GameState;
  terroristDraft: TerroristOrders;
  stateDraft: StateOrders;
  pendingTerroristOrders: TerroristOrders | null;
  history: Array<{ turn: number; publicEvents: string[]; terroristEvents: string[]; stateEvents: string[] }>;
}

export function initStore(seed = 1): StoreState {
  return {
    phase: { kind: 'planning', side: 'terrorist' },
    game: getInitialState(seed),
    terroristDraft: emptyTerroristOrders(),
    stateDraft: emptyStateOrders(),
    pendingTerroristOrders: null,
    history: [],
  };
}

export type Action =
  | { type: 'reset'; seed?: number }
  | { type: 'addTransaction'; order: CreateTransactionOrder }
  | { type: 'removeTransaction'; index: number }
  | { type: 'addReroute'; order: RerouteOrder }
  | { type: 'removeReroute'; transactionId: string }
  | { type: 'toggleCourier'; transactionId: string }
  | { type: 'submitTerrorist' }
  | { type: 'setAgentAction'; action: AgentAction }
  | { type: 'clearAgentAction'; agentId: string }
  | { type: 'submitState'; accusation?: string }
  | { type: 'confirmHandoff' }
  | { type: 'finishReveal' };

export function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'reset':
      return initStore(action.seed ?? Date.now());
    case 'addTransaction':
      if (state.phase.kind !== 'planning' || state.phase.side !== 'terrorist') return state;
      return { ...state, terroristDraft: { ...state.terroristDraft, create: [...state.terroristDraft.create, action.order] } };
    case 'removeTransaction':
      if (state.phase.kind !== 'planning' || state.phase.side !== 'terrorist') return state;
      return {
        ...state,
        terroristDraft: {
          ...state.terroristDraft,
          create: state.terroristDraft.create.filter((_, index) => index !== action.index),
        },
      };
    case 'addReroute':
      if (state.phase.kind !== 'planning' || state.phase.side !== 'terrorist') return state;
      return {
        ...state,
        terroristDraft: {
          ...state.terroristDraft,
          reroute: [...state.terroristDraft.reroute.filter((order) => order.transactionId !== action.order.transactionId), action.order],
        },
      };
    case 'removeReroute':
      return {
        ...state,
        terroristDraft: {
          ...state.terroristDraft,
          reroute: state.terroristDraft.reroute.filter((order) => order.transactionId !== action.transactionId),
        },
      };
    case 'toggleCourier': {
      if (state.phase.kind !== 'planning' || state.phase.side !== 'terrorist') return state;
      const exists = state.terroristDraft.couriers.includes(action.transactionId);
      return {
        ...state,
        terroristDraft: {
          ...state.terroristDraft,
          couriers: exists
            ? state.terroristDraft.couriers.filter((id) => id !== action.transactionId)
            : [...state.terroristDraft.couriers, action.transactionId],
        },
      };
    }
    case 'submitTerrorist': {
      if (state.phase.kind !== 'planning' || state.phase.side !== 'terrorist') return state;
      if (validateTerroristOrders(state.game, state.terroristDraft).length > 0) return state;
      return {
        ...state,
        pendingTerroristOrders: structuredClone(state.terroristDraft),
        terroristDraft: emptyTerroristOrders(),
        phase: { kind: 'handoff', nextSide: 'state' },
      };
    }
    case 'setAgentAction':
      if (state.phase.kind !== 'planning' || state.phase.side !== 'state') return state;
      return {
        ...state,
        stateDraft: {
          actions: [...state.stateDraft.actions.filter((candidate) => candidate.agentId !== action.action.agentId), action.action],
        },
      };
    case 'clearAgentAction':
      return { ...state, stateDraft: { actions: state.stateDraft.actions.filter((candidate) => candidate.agentId !== action.agentId) } };
    case 'submitState': {
      if (state.phase.kind !== 'planning' || state.phase.side !== 'state') return state;
      const orders: StateOrders = action.accusation ? { actions: [], accusation: action.accusation } : state.stateDraft;
      if (validateStateOrders(state.game, orders).length > 0) return state;
      const terroristOrders = state.pendingTerroristOrders ?? emptyTerroristOrders();
      const summary = resolveTurn(state.game, terroristOrders, orders);
      const turn = state.game.turn;
      return {
        ...state,
        game: summary.state,
        phase: { kind: 'reveal', summary, turn },
        history: [...state.history, {
          turn,
          publicEvents: summary.publicEvents,
          terroristEvents: summary.terroristEvents,
          stateEvents: summary.stateEvents,
        }],
        pendingTerroristOrders: null,
        stateDraft: emptyStateOrders(),
      };
    }
    case 'confirmHandoff':
      if (state.phase.kind !== 'handoff') return state;
      return {
        ...state,
        phase: { kind: 'planning', side: state.phase.nextSide },
        stateDraft: state.phase.nextSide === 'state' ? emptyStateOrders() : state.stateDraft,
      };
    case 'finishReveal':
      if (state.phase.kind !== 'reveal') return state;
      return {
        ...state,
        phase: state.game.status === 'finished' ? { kind: 'gameover' } : { kind: 'handoff', nextSide: 'terrorist' },
      };
    default:
      return state;
  }
}

export function selectTerroristErrors(state: StoreState): string[] {
  return validateTerroristOrders(state.game, state.terroristDraft);
}

export function selectStateErrors(state: StoreState): string[] {
  return validateStateOrders(state.game, state.stateDraft);
}

export function selectDraftFunds(state: StoreState): number {
  return state.game.availableFunds - state.terroristDraft.create.reduce((sum, order) => sum + order.amount, 0);
}

export function selectStateData(state: StoreState) {
  return getStateView(state.game);
}
