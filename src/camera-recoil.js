// Additive aim offset: never stores/restores a stale absolute camera angle.
// Up to 5 consecutive shots accumulate full return; longer sprays cap return to at most the last 5 shots.
const MAX_RETURN_SHOTS = 5;

export function createCameraRecoil() {
  let offset = 0, age = 1;
  const kicks = [];
  return {
    get offset() { return offset; },
    reset() { offset = 0; age = 1; kicks.length = 0; },
    kick(angle, amount) {
      const next = Math.max(-1.45, Math.min(1.45, angle + amount));
      const delta = next - angle;
      kicks.push(delta);
      if (kicks.length > MAX_RETURN_SHOTS) kicks.shift();
      const cap = kicks.reduce((s, d) => s + d, 0);
      offset = Math.min(offset + delta, cap);
      age = 0;
      return next;
    },
    update(angle, dt, sustained = false) {
      age += dt;
      if (sustained || age < 0.09 || offset <= 0) {
        if (!sustained && age >= 0.28 && offset <= 0) kicks.length = 0;
        return angle;
      }
      let release = offset * (1 - Math.exp(-12 * dt));
      if (offset - release < 1e-6) release = offset;
      offset -= release;
      if (offset <= 0) kicks.length = 0;
      return Math.max(-1.45, Math.min(1.45, angle - release));
    },
  };
}
