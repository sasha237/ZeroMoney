import { describe, expect, it } from 'vitest';
import { emptyStateOrders, emptyTerroristOrders, getInitialState, resolveTurn } from '@ftm/engine';

function observedFalseLeads(seed: number, nodeId: string): number {
  const game = getInitialState(seed);
  if (!game.revealedNodes.includes(nodeId)) game.revealedNodes.push(nodeId);
  game.agents[0]!.nodeId = nodeId;
  const result = resolveTurn(game, emptyTerroristOrders(), { actions: [{ type: 'observe', agentId: 'A1' }] }).state;
  return result.spotted.filter((lead) => !lead.real).length;
}

describe('seeded probability behavior', () => {
  it('approximates the three false-lead distributions over 600 seeds', () => {
    for (const [nodeId, expected] of [['h-noor', 2.1], ['b-community', 1.05], ['b-citizens', 0.51]] as const) {
      let total = 0;
      for (let seed = 1; seed <= 600; seed += 1) total += observedFalseLeads(seed, nodeId);
      expect(total / 600).toBeGreaterThan(expected - 0.12);
      expect(total / 600).toBeLessThan(expected + 0.12);
    }
  });

  it('moves roughly 35% of followed false leads deeper into the network', () => {
    let moved = 0;
    const samples = 600;
    for (let seed = 1; seed <= samples; seed += 1) {
      const game = getInitialState(seed);
      game.spotted.push({ id: 'false', nodeId: 'b-united', amount: 1000, real: false });
      const result = resolveTurn(game, emptyTerroristOrders(), { actions: [{ type: 'follow', agentId: 'A5', leadId: 'false' }] }).state;
      if (result.agents.find((agent) => agent.id === 'A5')!.nodeId !== 'b-united') moved += 1;
    }
    expect(moved / samples).toBeGreaterThan(0.29);
    expect(moved / samples).toBeLessThan(0.41);
  });

  it('passes the first checkpoint at exactly $5,000 per operative', () => {
    const game = getInitialState();
    game.turn = 5;
    for (const operative of game.operatives) operative.funds = 6000;
    const result = resolveTurn(game, emptyTerroristOrders(), emptyStateOrders()).state;
    expect(result.status).toBe('playing');
    expect(result.operatives.map((operative) => operative.funds)).toEqual([5000, 5000, 5000]);
  });
});
