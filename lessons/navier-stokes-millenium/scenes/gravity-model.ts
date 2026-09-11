export type Vec2 = [number, number];
export const MU = 2; // G = m₁ = m₂ = 1; initial separation = 2.
export const GRAVITY_DURATION = 12;

export interface InitialVelocities { speed1: number; angle1: number; speed2: number; angle2: number }

export function velocities(p: InitialVelocities): [Vec2, Vec2] {
  return [
    [p.speed1 * Math.cos(p.angle1 * Math.PI / 180), p.speed1 * Math.sin(p.angle1 * Math.PI / 180)],
    [p.speed2 * Math.cos(p.angle2 * Math.PI / 180), p.speed2 * Math.sin(p.angle2 * Math.PI / 180)],
  ];
}

/** Radial Kepler orbits end at collision; nonzero angular momentum prevents it. */
export function collisionTime(p: InitialVelocities): number {
  const [a, b] = velocities(p), vr = b[0] - a[0], vt = b[1] - a[1];
  if (Math.abs(vt) > 1e-12) return Infinity;
  const energy = vr * vr / 2 - MU / 2;
  if (energy < -1e-12) {
    const axis = -MU / (2 * energy);
    const eta0 = Math.acos(Math.max(-1, Math.min(1, 1 - 2 / axis)));
    const eta = vr > 0 ? eta0 : 2 * Math.PI - eta0;
    return (2 * Math.PI - eta + Math.sin(eta)) * Math.sqrt(axis ** 3 / MU);
  }
  if (vr >= 0) return Infinity;
  if (Math.abs(energy) <= 1e-12) return Math.sqrt(2 / MU) * 2 ** 1.5 / 3;
  const axis = MU / (2 * energy), eta = Math.acosh(1 + 2 / axis);
  return Math.sqrt(axis ** 3 / MU) * (Math.sinh(eta) - eta);
}

/** Stumpff functions also cover parabolic orbits without dividing by energy. */
function stumpff(z: number): [number, number] {
  if (Math.abs(z) < 1e-4) return [0.5 - z / 24 + z * z / 720 - z ** 3 / 40320, 1 / 6 - z / 120 + z * z / 5040 - z ** 3 / 362880];
  if (z > 0) { const u = Math.sqrt(z); return [(1 - Math.cos(u)) / z, (u - Math.sin(u)) / u ** 3]; }
  const u = Math.sqrt(-z);
  return [(Math.cosh(u) - 1) / -z, (Math.sinh(u) - u) / u ** 3];
}

/** Solve the universal Kepler equation afresh, so evaluation order is irrelevant. */
export function gravityAt(t: number, p: InitialVelocities) {
  const [v1, v2] = velocities(p);
  const v: Vec2 = [v2[0] - v1[0], v2[1] - v1[1]];
  const collision = collisionTime(p), stopped = t >= collision;
  const time = Math.min(t, collision);
  const center: Vec2 = [(v1[0] + v2[0]) * time / 2, (v1[1] + v2[1]) * time / 2];
  if (stopped) return { p1: center, p2: center, relative: [0, 0] as Vec2, velocity: null, force: Infinity, collision, stopped };
  const alpha = 1 - (v[0] ** 2 + v[1] ** 2) / MU;
  const equation = (chi: number) => {
    const [c, s] = stumpff(alpha * chi * chi);
    return 2 * v[0] / Math.sqrt(MU) * chi * chi * c + (1 - 2 * alpha) * chi ** 3 * s + 2 * chi - Math.sqrt(MU) * t;
  };
  let low = 0, high = Math.max(1, Math.sqrt(MU) * Math.abs(alpha) * t);
  while (equation(high) < 0) high *= 2;
  for (let i = 0; i < 72; i++) {
    const mid = (low + high) / 2;
    if (equation(mid) < 0) low = mid; else high = mid;
  }
  const chi = (low + high) / 2, [c, s] = stumpff(alpha * chi * chi);
  const f = 1 - chi * chi * c / 2, g = t - chi ** 3 * s / Math.sqrt(MU);
  const r: Vec2 = [2 * f + g * v[0], g * v[1]], radius = Math.hypot(...r);
  const fdot = Math.sqrt(MU) / (radius * 2) * (alpha * chi ** 3 * s - chi);
  const gdot = 1 - chi * chi * c / radius;
  return {
    p1: [center[0] - r[0] / 2, center[1] - r[1] / 2] as Vec2,
    p2: [center[0] + r[0] / 2, center[1] + r[1] / 2] as Vec2,
    relative: r, velocity: [2 * fdot + gdot * v[0], gdot * v[1]] as Vec2,
    force: 1 / radius ** 2, collision, stopped,
  };
}
