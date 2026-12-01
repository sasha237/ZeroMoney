import { describe, expect, it } from 'vitest';
import { findRoute } from '@ftm/engine';
import { initStore, reducer, selectDraftFunds, type StoreState } from '../src/game/store';

function throughHandoff(store: StoreState): StoreState {
  return reducer(store, { type: 'confirmHandoff' });
}

describe('hot-seat store', () => {
  it('locks Terrorist orders behind a State handoff', () => {
    let store = initStore(4);
    store = reducer(store, { type: 'addTransaction', order: { amount: 1000, route: findRoute('bank', 'financier', 'op-diaz') } });
    expect(selectDraftFunds(store)).toBe(4000);
    store = reducer(store, { type: 'submitTerrorist' });
    expect(store.phase).toEqual({ kind: 'handoff', nextSide: 'state' });
    expect(store.terroristDraft.create).toHaveLength(0);
    expect(store.pendingTerroristOrders?.create).toHaveLength(1);
    expect(store.game.transactions).toHaveLength(0);
    store = throughHandoff(store);
    expect(store.phase).toEqual({ kind: 'planning', side: 'state' });
  });

  it('resolves only after State submission and enters a protected Terrorist handoff', () => {
    let store = initStore(4);
    store = reducer(store, { type: 'submitTerrorist' });
    store = throughHandoff(store);
    store = reducer(store, { type: 'setAgentAction', action: { type: 'observe', agentId: 'A1' } });
    store = reducer(store, { type: 'submitState' });
    expect(store.phase.kind).toBe('reveal');
    expect(store.game.turn).toBe(2);
    expect(store.history).toHaveLength(1);
    store = reducer(store, { type: 'finishReveal' });
    expect(store.phase).toEqual({ kind: 'handoff', nextSide: 'terrorist' });
  });

  it('replaces an agent assignment without exceeding one order per agent', () => {
    let store = initStore(4);
    store = reducer(store, { type: 'submitTerrorist' });
    store = throughHandoff(store);
    store = reducer(store, { type: 'setAgentAction', action: { type: 'observe', agentId: 'A1' } });
    store = reducer(store, { type: 'setAgentAction', action: { type: 'lockdown', agentId: 'A1' } });
    expect(store.stateDraft.actions).toHaveLength(1);
    expect(store.stateDraft.actions[0]?.type).toBe('lockdown');
  });
});
