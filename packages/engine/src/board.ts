import type { BoardEdge, BoardNode, Network } from './types.js';

export const RULES = {
  totalFinancing: 100_000,
  openingFunds: 5_000,
  incomePerTurn: 6_000,
  openingOperativeFunds: 10_000,
  operativeUpkeep: 1_000,
  fundingCheckpoint: 5,
  checkpointMinimum: 5_000,
  leaderTarget: 25_000,
  maxNewTransactions: 5,
  transactionIncrement: 1_000,
  courierFee: 500,
  falseLeadAttempts: 3,
  falseLeadFollowChance: 0.35,
  falseLeadChances: [0.7, 0.35, 0.17],
} as const;

export const NODES: BoardNode[] = [
  { id: 'financier', name: 'Sponsor', kind: 'financier', column: 0, x: 70, y: 350 },
  { id: 'h-noor', name: 'Hawala Noor', kind: 'institution', network: 'hawala', column: 1, x: 290, y: 80 },
  { id: 'h-saha', name: 'Hawala Saha', kind: 'institution', network: 'hawala', column: 1, x: 290, y: 205 },
  { id: 'b-united', name: 'New United', kind: 'institution', network: 'bank', column: 1, x: 290, y: 330 },
  { id: 'b-south', name: 'South Citizens', kind: 'institution', network: 'bank', column: 1, x: 290, y: 455 },
  { id: 'b-third', name: 'Third United', kind: 'institution', network: 'bank', column: 1, x: 290, y: 580 },
  { id: 'h-rahman', name: 'Hawala Rahman', kind: 'institution', network: 'hawala', column: 2, x: 650, y: 100 },
  { id: 'b-community', name: 'U.S. Community', kind: 'institution', network: 'bank', column: 2, x: 650, y: 235 },
  { id: 'b-state', name: 'First State', kind: 'institution', network: 'bank', column: 2, x: 650, y: 370 },
  { id: 'b-fourth', name: 'Fourth Associated', kind: 'institution', network: 'bank', column: 2, x: 650, y: 505 },
  { id: 'h-mashaari', name: 'Hawala Mashaari', kind: 'institution', network: 'hawala', column: 3, x: 1000, y: 100 },
  { id: 'b-citizens', name: 'U.S. Citizens', kind: 'institution', network: 'bank', column: 3, x: 1000, y: 235 },
  { id: 'b-associated', name: 'New Associated', kind: 'institution', network: 'bank', column: 3, x: 1000, y: 370 },
  { id: 'b-harbor', name: 'Harbor Community', kind: 'institution', network: 'bank', column: 3, x: 1000, y: 505 },
  { id: 'op-diaz', name: 'Diaz', kind: 'operative', column: 4, x: 1310, y: 180 },
  { id: 'op-andrew', name: 'Andrew', kind: 'operative', column: 4, x: 1310, y: 350 },
  { id: 'op-bosit', name: 'Bosit', kind: 'operative', column: 4, x: 1310, y: 520 },
];

export const EDGES: BoardEdge[] = [
  { from: 'financier', to: 'h-noor' },
  { from: 'financier', to: 'h-saha' },
  { from: 'financier', to: 'b-united' },
  { from: 'financier', to: 'b-south' },
  { from: 'financier', to: 'b-third' },
  { from: 'h-noor', to: 'h-rahman' },
  { from: 'h-saha', to: 'h-rahman', slow: true },
  { from: 'h-rahman', to: 'h-mashaari' },
  { from: 'h-mashaari', to: 'op-diaz' },
  { from: 'h-mashaari', to: 'op-andrew' },
  { from: 'h-mashaari', to: 'op-bosit' },
  { from: 'b-united', to: 'b-community' },
  { from: 'b-united', to: 'b-state' },
  { from: 'b-south', to: 'b-community', slow: true },
  { from: 'b-south', to: 'b-state' },
  { from: 'b-south', to: 'b-fourth' },
  { from: 'b-third', to: 'b-state' },
  { from: 'b-third', to: 'b-fourth' },
  { from: 'b-community', to: 'b-citizens' },
  { from: 'b-community', to: 'b-associated' },
  { from: 'b-state', to: 'b-citizens' },
  { from: 'b-state', to: 'b-associated', slow: true },
  { from: 'b-state', to: 'b-harbor' },
  { from: 'b-fourth', to: 'b-associated' },
  { from: 'b-fourth', to: 'b-harbor' },
  { from: 'b-citizens', to: 'op-diaz' },
  { from: 'b-citizens', to: 'op-andrew' },
  { from: 'b-citizens', to: 'op-bosit' },
  { from: 'b-associated', to: 'op-diaz' },
  { from: 'b-associated', to: 'op-andrew' },
  { from: 'b-associated', to: 'op-bosit', slow: true },
  { from: 'b-harbor', to: 'op-diaz' },
  { from: 'b-harbor', to: 'op-andrew' },
  { from: 'b-harbor', to: 'op-bosit' },
];

export const OPERATIVE_IDS = ['op-diaz', 'op-andrew', 'op-bosit'] as const;
export const INITIAL_VISIBLE = ['financier', 'h-noor', 'h-saha', 'b-united', 'b-south', 'b-third'];

export const nodeById = (id: string): BoardNode => {
  const node = NODES.find((candidate) => candidate.id === id);
  if (!node) throw new Error(`Unknown node: ${id}`);
  return node;
};

export const edgeBetween = (from: string, to: string): BoardEdge | undefined =>
  EDGES.find((edge) => edge.from === from && edge.to === to);

export function routeNetwork(route: string[]): Network | null {
  const institution = route.slice(1, -1).map(nodeById).find((node) => node.kind === 'institution');
  return institution?.network ?? null;
}

export function findRoute(network: Network, start: string, destination: string): string[] {
  const distances = new Map<string, number>([[start, 0]]);
  const previous = new Map<string, string>();
  const queue = [start];
  while (queue.length > 0) {
    queue.sort((a, b) => (distances.get(a) ?? Infinity) - (distances.get(b) ?? Infinity));
    const current = queue.shift()!;
    if (current === destination) break;
    for (const edge of EDGES.filter((candidate) => candidate.from === current)) {
      const target = nodeById(edge.to);
      if (target.kind === 'operative' && edge.to !== destination) continue;
      if (target.kind === 'institution' && target.network !== network) continue;
      if (target.kind === 'financier') continue;
      const cost = (distances.get(current) ?? 0) + (edge.slow ? 2 : 1);
      if (cost < (distances.get(edge.to) ?? Infinity)) {
        distances.set(edge.to, cost);
        previous.set(edge.to, current);
        queue.push(edge.to);
      }
    }
  }
  if (!distances.has(destination)) return [];
  const path = [destination];
  while (path[0] !== start) path.unshift(previous.get(path[0])!);
  return path;
}
