// Q/X economy: whole points, one time point every seven simulated seconds.
// For Q (allowPending: false), consuming resets charge cleanly to 0% so the next charge never starts halfway.
// For X and legacy callers (allowPending: true default), at most one timed point is held while full.
export const ABILITY_COST = 4;
export const TIME_POINT_SECONDS = 7;
export function createAbilityCharge(initialCost = ABILITY_COST, { allowPending = true } = {}) {
  let cost = initialCost;
  const state = { points: 0, elapsed: 0, pending: false };
  return {
    state,
    get cost() { return cost; },
    setCost(value) {
      if (!Number.isInteger(value) || value < 1) throw new Error('Invalid ability cost');
      cost = value;
      state.points = Math.min(cost, state.points);
    },
    reset() { state.points = 0; state.elapsed = 0; state.pending = false; },
    add(amount) {
      if (!Number.isFinite(amount) || amount <= 0) return;
      state.points = Math.min(cost, state.points + Math.floor(amount));
      if (!allowPending && state.points >= cost) state.elapsed = 0;
    },
    tick(dt) {
      if (!Number.isFinite(dt) || dt <= 0 || state.pending) return;
      if (!allowPending && state.points >= cost) { state.elapsed = 0; return; }
      state.elapsed += dt;
      while (state.elapsed >= TIME_POINT_SECONDS - 1e-9) {
        state.elapsed = Math.max(0, state.elapsed - TIME_POINT_SECONDS);
        if (state.points < cost) state.points++;
        else if (allowPending) { state.pending = true; state.elapsed = 0; break; }
        else { state.elapsed = 0; break; }
      }
      if (!allowPending && state.points >= cost) state.elapsed = 0;
    },
    consume() {
      if (state.points < cost) return false;
      if (allowPending) {
        state.points = state.pending ? 1 : 0;
        state.pending = false;
      } else {
        state.points = 0;
        state.elapsed = 0;
        state.pending = false;
      }
      return true;
    },
    get ready() { return state.points === cost; },
    get fraction() { return Math.min(1, (state.points + state.elapsed / TIME_POINT_SECONDS) / cost); },
    get remaining() { return state.pending || (!allowPending && state.points >= cost) ? 0 : Math.max(0, TIME_POINT_SECONDS - state.elapsed); },
  };
}
