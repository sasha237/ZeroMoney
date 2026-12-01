export type Side = 'terrorist' | 'state';
export type Network = 'bank' | 'hawala';
export type NodeKind = 'financier' | 'institution' | 'operative';

export interface BoardNode {
  id: string;
  name: string;
  kind: NodeKind;
  network?: Network;
  column: number;
  x: number;
  y: number;
}

export interface BoardEdge {
  from: string;
  to: string;
  slow?: boolean;
}

export interface Operative {
  id: string;
  name: string;
  funds: number;
  leader: boolean;
  revealed: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  route: string[];
  legIndex: number;
  remainingDelay: number;
  courierLegs: number[];
}

export interface SpottedLead {
  id: string;
  nodeId: string;
  amount: number;
  real: boolean;
  transactionId?: string;
}

export interface PublicLead {
  id: string;
  nodeId: string;
  amount: number;
}

export interface Agent {
  id: string;
  nodeId: string;
  status: 'available' | 'occupied';
  occupiedOnTurn?: number;
  follow?: {
    transactionId: string;
    kind: Network;
  };
}

export type EndReason =
  | 'leader-funded'
  | 'leader-apprehended'
  | 'wrong-accusation'
  | 'funding-check'
  | 'insolvency';

export interface GameState {
  turn: number;
  rngState: number;
  nextTransactionId: number;
  availableFunds: number;
  futureReserve: number;
  frozenFunds: number;
  operatives: Operative[];
  revealedNodes: string[];
  agents: Agent[];
  transactions: Transaction[];
  spotted: SpottedLead[];
  status: 'playing' | 'finished';
  winner: Side | null;
  endReason: EndReason | null;
  terroristEvents: string[];
  stateEvents: string[];
}

export interface CreateTransactionOrder {
  amount: number;
  route: string[];
  courier?: boolean;
}

export interface RerouteOrder {
  transactionId: string;
  route: string[];
}

export interface TerroristOrders {
  create: CreateTransactionOrder[];
  reroute: RerouteOrder[];
  couriers: string[];
}

export type AgentAction =
  | { type: 'observe'; agentId: string }
  | { type: 'follow'; agentId: string; leadId: string }
  | { type: 'freeze'; agentId: string; leadId: string }
  | { type: 'lockdown'; agentId: string };

export interface StateOrders {
  actions: AgentAction[];
  accusation?: string;
}

export interface TurnSummary {
  state: GameState;
  publicEvents: string[];
  terroristEvents: string[];
  stateEvents: string[];
}

export interface StateView {
  turn: number;
  revealedNodes: string[];
  operatives: Array<Omit<Operative, 'funds' | 'leader'> & { funds: number | null }>;
  agents: Agent[];
  leads: PublicLead[];
  frozenFunds: number;
  status: GameState['status'];
  winner: Side | null;
  endReason: EndReason | null;
  events: string[];
}

export const emptyTerroristOrders = (): TerroristOrders => ({ create: [], reroute: [], couriers: [] });
export const emptyStateOrders = (): StateOrders => ({ actions: [] });
