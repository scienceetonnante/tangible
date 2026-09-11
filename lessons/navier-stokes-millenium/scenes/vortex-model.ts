export type Vec3 = [number, number, number];
export interface VortexParameters { strain: number; viscosity: number }
export const VORTEX_DURATION = 120;

/** Gaussian vortex with R₀ = 1, Γ = 2π and constant axial strain. */
export function widthSquared(time: number, p: VortexParameters): number {
  if (p.strain === 0) return 1 + 4 * p.viscosity * time;
  return Math.exp(-p.strain * time) + 4 * p.viscosity / p.strain * -Math.expm1(-p.strain * time);
}

export function angularRate(r2: number, q: number): number {
  return r2 === 0 ? 1 / q : -Math.expm1(-r2 / q) / r2;
}

export function vortexVelocity([x, y, z]: Vec3, time: number, p: VortexParameters): Vec3 {
  const omega = angularRate(x * x + y * y, widthSquared(time, p));
  return [-p.strain * x / 2 - omega * y, -p.strain * y / 2 + omega * x, p.strain * z];
}

/** Exact radial/axial advection and composite Simpson quadrature for the angle. */
export function particleAt(initial: Vec3, birth: number, time: number, p: VortexParameters): Vec3 {
  const age = time - birth, r2 = initial[0] ** 2 + initial[1] ** 2;
  const steps = Math.max(2, 2 * Math.ceil(age / 0.08)), dt = age / steps;
  let angle = Math.atan2(initial[1], initial[0]);
  for (let j = 0; j <= steps; j++) {
    const a = dt * j, weight = j === 0 || j === steps ? 1 : j % 2 === 0 ? 2 : 4;
    angle += weight * dt / 3 * angularRate(r2 * Math.exp(-p.strain * a), widthSquared(birth + a, p));
  }
  const radius = Math.sqrt(r2) * Math.exp(-p.strain * age / 2);
  return [radius * Math.cos(angle), radius * Math.sin(angle), initial[2] * Math.exp(p.strain * age)];
}

/** Replacement times are determined by the axial crop, independently of rendering history. */
export function tracerAt(index: number, time: number, p: VortexParameters): Vec3 {
  const fraction = (n: number) => n - Math.floor(n);
  const angle = index * 2.399963229728653, radius = 0.35 + 2.1 * fraction(index * 0.61803398875);
  const z = (index % 2 ? 1 : -1) * (0.08 + 2.2 * fraction(index * 0.41421356237));
  const exit = p.strain === 0 ? Infinity : Math.log(2.5 / Math.abs(z)) / p.strain;
  if (time <= exit) return particleAt([radius * Math.cos(angle), radius * Math.sin(angle), z], 0, time, p);
  const lifetime = Math.log(25) / p.strain, birth = exit + Math.floor((time - exit) / lifetime) * lifetime;
  return particleAt([2.4 * Math.cos(angle), 2.4 * Math.sin(angle), Math.sign(z) * 0.1], birth, time, p);
}

/** Instantaneous streamlines are geometry, not particle trajectories. */
export function streamlines(time: number, p: VortexParameters): Vec3[][] {
  const lines: Vec3[][] = [];
  const normalized = (point: Vec3) => {
    const velocity = vortexVelocity(point, time, p), norm = Math.hypot(...velocity);
    return velocity.map(v => v / norm) as Vec3;
  };
  for (let i = 0; i < 28; i++) {
    const radius = [0.5, 0.85, 1.3, 1.9][i % 4]!, angle = i * 2.399963229728653;
    let point: Vec3 = [radius * Math.cos(angle), radius * Math.sin(angle), (i % 2 ? 1 : -1) * (0.12 + 0.18 * Math.floor(i / 4))];
    const points = [point];
    for (let j = 0; j < 100; j++) {
      const step = Math.min(0.09, 0.16 * Math.hypot(point[0], point[1]));
      const a = normalized(point);
      const b = normalized(point.map((v, k) => v + a[k]! * step / 2) as Vec3);
      const c = normalized(point.map((v, k) => v + b[k]! * step / 2) as Vec3);
      const d = normalized(point.map((v, k) => v + c[k]! * step) as Vec3);
      point = point.map((v, k) => v + step / 6 * (a[k]! + 2 * b[k]! + 2 * c[k]! + d[k]!)) as Vec3;
      if (Math.abs(point[2]) > 2.5) break;
      points.push(point);
    }
    lines.push(points);
  }
  return lines;
}
