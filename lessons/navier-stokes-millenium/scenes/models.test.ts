import { describe, expect, it } from "vitest";
import { blowupTime, odeValue, type Equation } from "./ode-model.js";
import { collisionTime, gravityAt, MU, type InitialVelocities } from "./gravity-model.js";
import { schema as gravitySchema } from "./gravity.js";
import { DIFFUSIVITY, DOMAIN_WIDTH, DOMAIN_HEIGHT, GRID_COLUMNS, GRID_ROWS, HEAT_DURATION, SOURCES, heatGrid, sourceAt, temperatureAt, type Source } from "./heat-model.js";
import { particleAt, tracerAt, vortexVelocity, widthSquared, VORTEX_DURATION, type Vec3 } from "./vortex-model.js";

describe("ODE solutions and their maximal intervals", () => {
  it.each<Equation>(["linear", "quadratic", "threshold"])("satisfies the %s equation and initial condition", equation => {
    for (const x0 of [0, 0.2, 1, 1.8]) {
      expect(odeValue(equation, x0, 0)).toBe(x0);
      const t = 0.2, h = 1e-5, x = odeValue(equation, x0, t)!;
      const derivative = (odeValue(equation, x0, t + h)! - odeValue(equation, x0, t - h)!) / (2 * h);
      expect(derivative).toBeCloseTo(equation === "linear" ? x : equation === "quadratic" ? x * x : x * (x - 1), 7);
    }
  });
  it("ends at blowup and preserves the threshold equilibria", () => {
    expect(blowupTime("quadratic", 2)).toBe(0.5);
    expect(blowupTime("threshold", 2)).toBeCloseTo(Math.log(2), 12);
    expect(odeValue("quadratic", 2, 0.5)).toBeNull();
    expect(odeValue("threshold", 2, 1)).toBeNull();
    expect(odeValue("threshold", 1, 12)).toBe(1);
    expect(odeValue("threshold", 0.8, 12)).toBeLessThan(0.001);
    expect(blowupTime("linear", 2)).toBe(Infinity);
  });
});

const circular: InitialVelocities = { speed1: 0.5, angle1: 270, speed2: 0.5, angle2: 90 };
describe("Newtonian two-body motion", () => {
  it("starts with a noncircular orbit about a stationary center of mass", () => {
    const p = Object.fromEntries(["speed1", "angle1", "speed2", "angle2"].map(key => [key, gravitySchema[key]!.default])) as unknown as InitialVelocities;
    const radii: number[] = [];
    for (const t of [0, 1, 2, 3, 6, 12]) {
      const s = gravityAt(t, p);
      expect(s.p1[0] + s.p2[0]).toBeCloseTo(0, 12);
      expect(s.p1[1] + s.p2[1]).toBeCloseTo(0, 12);
      expect(s.stopped).toBe(false);
      radii.push(Math.hypot(...s.relative));
    }
    expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(0.5);
  });
  it("matches a circular orbit, including a complete period", () => {
    for (const t of [0, 0.5, 3, 4 * Math.PI]) {
      const solution = gravityAt(t, circular);
      expect(solution.relative[0]).toBeCloseTo(2 * Math.cos(t / 2), 11);
      expect(solution.relative[1]).toBeCloseTo(2 * Math.sin(t / 2), 11);
      expect(solution.force).toBeCloseTo(0.25, 11);
    }
  });
  it("reaches the analytic radial free-fall collision without crossing it", () => {
    const rest = { ...circular, speed1: 0, speed2: 0 }, collision = Math.PI / Math.sqrt(2);
    expect(collisionTime(rest)).toBeCloseTo(collision, 12);
    expect(gravityAt(collision - 1e-5, rest).force).toBeGreaterThan(1e5);
    expect(gravityAt(collision, rest).stopped).toBe(true);
    expect(gravityAt(8, rest).force).toBe(Infinity);
    expect(gravityAt(8, rest).velocity).toBeNull();
  });
  it("conserves energy and angular momentum in eccentric, escaping and parabolic cases", () => {
    for (const speed of [0.04, 0.3, Math.SQRT1_2, 1.2]) {
      const p = { ...circular, speed1: speed, speed2: speed }, initial = gravityAt(0, p);
      const energy = (s: ReturnType<typeof gravityAt>) => Math.hypot(...s.velocity!) ** 2 / 2 - MU / Math.hypot(...s.relative);
      for (const t of [0.4, 1.6, 2.3, 6, 12]) {
        const s = gravityAt(t, p), h = s.relative[0] * s.velocity![1] - s.relative[1] * s.velocity![0];
        expect(energy(s)).toBeCloseTo(energy(initial), 8);
        expect(h).toBeCloseTo(4 * speed, 9);
      }
    }
  });
  it("preserves center-of-mass translation and radial outgoing trajectories", () => {
    const p = { speed1: 0.2, angle1: 0, speed2: 0.6, angle2: 90 }, t = 2.1, result = gravityAt(t, p);
    expect((result.p1[0] + result.p2[0]) / 2).toBeCloseTo(0.1 * t, 12);
    expect((result.p1[1] + result.p2[1]) / 2).toBeCloseTo(0.3 * t, 12);
    expect(collisionTime({ speed1: 1, angle1: 180, speed2: 1, angle2: 0 })).toBe(Infinity);
    expect(collisionTime({ speed1: 0.2, angle1: 180, speed2: 0.2, angle2: 0 })).toBeGreaterThan(Math.PI / Math.sqrt(2));
  });
});

describe("periodic heat flow", () => {
  it("starts with two +20 °C hot patches and a weaker −10 °C cold patch", () => {
    expect(20 * temperatureAt(0.08 * DOMAIN_WIDTH, 0.38 * DOMAIN_HEIGHT, 0, "none")).toBeCloseTo(20, 2);
    expect(20 * temperatureAt(0.56 * DOMAIN_WIDTH, 0.2 * DOMAIN_HEIGHT, 0, "none")).toBeCloseTo(20, 2);
    expect(20 * temperatureAt(0.62 * DOMAIN_WIDTH, 0.7 * DOMAIN_HEIGHT, 0, "none")).toBeCloseTo(-10, 2);
    const initial = heatGrid(0, "none", 72, 48);
    expect(initial.reduce((a, b) => a + b, 0) / initial.length).toBeCloseTo(1.5 * (70 / 256) * (6 / 16), 12);
  });
  it("keeps the initial patches beyond half their peak magnitude 0.9 units from the center", () => {
    for (const [dx, dy] of [[0.9, 0], [0, 0.9]]) {
      expect(20 * temperatureAt(0.08 * DOMAIN_WIDTH + dx!, 0.38 * DOMAIN_HEIGHT + dy!, 0, "none")).toBeGreaterThan(10);
      expect(20 * temperatureAt(0.56 * DOMAIN_WIDTH + dx!, 0.2 * DOMAIN_HEIGHT + dy!, 0, "none")).toBeGreaterThan(10);
      expect(20 * temperatureAt(0.62 * DOMAIN_WIDTH + dx!, 0.7 * DOMAIN_HEIGHT + dy!, 0, "none")).toBeLessThan(-5);
    }
  });
  it.each<Source>(["none", "static", "pulsing"])("satisfies the forced PDE for %s", source => {
    const x = 0.43, y = 1.21, t = 1.3, h = 1e-3;
    const u = (a: number, b: number, time: number) => temperatureAt(a, b, time, source);
    const temporal = (u(x, y, t + h) - u(x, y, t - h)) / (2 * h);
    const laplacian = (u(x + h, y, t) + u(x - h, y, t) + u(x, y + h, t) + u(x, y - h, t) - 4 * u(x, y, t)) / h ** 2;
    expect(temporal).toBeCloseTo(DIFFUSIVITY * laplacian + sourceAt(x, y, t, source), 6);
    expect(u(x + DOMAIN_WIDTH, y, t)).toBeCloseTo(u(x, y, t), 12);
    expect(u(x, y + DOMAIN_HEIGHT, t)).toBeCloseTo(u(x, y, t), 12);
    expect(sourceAt(x + DOMAIN_WIDTH, y, t, source)).toBeCloseTo(sourceAt(x, y, t, source), 12);
    expect(sourceAt(x, y + DOMAIN_HEIGHT, t, source)).toBeCloseTo(sourceAt(x, y, t, source), 12);
    expect(u(x, y, 0)).toBeCloseTo(temperatureAt(x, y, 0, "none"), 12);
  });
  it("obeys the unforced maximum principle and conserves the spatial mean", () => {
    const initial = heatGrid(0, "none", 72, 48), min = Math.min(...initial), max = Math.max(...initial);
    const initialMean = initial.reduce((a, b) => a + b, 0) / initial.length;
    for (const time of [0.1, 1, 4, 12]) {
      const grid = heatGrid(time, "none", 72, 48);
      expect(Math.min(...grid)).toBeGreaterThanOrEqual(min - 1e-12);
      expect(Math.max(...grid)).toBeLessThanOrEqual(max + 1e-12);
      expect(grid.reduce((a, b) => a + b, 0) / grid.length).toBeCloseTo(initialMean, 12);
    }
  });
  it("includes the accumulating zero mode under positive heating", () => {
    const initial = heatGrid(0, "none", 72, 48), initialMean = initial.reduce((a, b) => a + b, 0) / initial.length;
    const meanSource = 0.7 * (48620 / 262144) * (70 / 256), grid = heatGrid(10, "static", 72, 48);
    expect(grid.reduce((a, b) => a + b, 0) / grid.length).toBeCloseTo(initialMean + 10 * meanSource, 12);
  });
  it("alternates heating and cooling while preserving the initial spatial mean", () => {
    const initial = heatGrid(0, "none", 72, 48), initialMean = initial.reduce((a, b) => a + b, 0) / initial.length;
    const [x, y] = SOURCES[0]!;
    expect(sourceAt(x!, y!, 1, "pulsing")).toBeCloseTo(0.7, 12);
    expect(sourceAt(x!, y!, 3, "pulsing")).toBeCloseTo(-0.7, 12);
    for (const time of [0.5, 1, 3, 12, HEAT_DURATION]) {
      const grid = heatGrid(time, "pulsing", 72, 48);
      expect(grid.reduce((a, b) => a + b, 0) / grid.length).toBeCloseTo(initialMean, 12);
    }
    for (const t of [3.3, HEAT_DURATION - 0.3]) {
      const h = 1e-3, u = (a: number, b: number, time: number) => temperatureAt(a, b, time, "pulsing");
      const dt = (u(x!, y!, t + h) - u(x!, y!, t - h)) / (2 * h);
      const laplacian = (u(x! + h, y!, t) + u(x! - h, y!, t) + u(x!, y! + h, t) + u(x!, y! - h, t) - 4 * u(x!, y!, t)) / h ** 2;
      expect(dt).toBeCloseTo(DIFFUSIVITY * laplacian + sourceAt(x!, y!, t, "pulsing"), 6);
    }
  });
  it("agrees between point evaluation and the grid, regardless of evaluation order", () => {
    const expected = temperatureAt(DOMAIN_WIDTH * 7 / 48, DOMAIN_HEIGHT * 13 / 32, 8, "pulsing");
    heatGrid(12, "static"); heatGrid(1, "none");
    expect(heatGrid(8, "pulsing", 48, 32)[13 * 48 + 7]).toBeCloseTo(expected, 12);
  });
  it("adds horizontal samples at equal spacing and keeps source peaks equally wide in both directions", () => {
    expect(GRID_COLUMNS).toBeGreaterThan(GRID_ROWS);
    expect(DOMAIN_WIDTH / GRID_COLUMNS).toBeCloseTo(DOMAIN_HEIGHT / GRID_ROWS, 12);
    expect(heatGrid(0, "none").length).toBe(GRID_COLUMNS * GRID_ROWS);
    const [x, y] = SOURCES[0]!, h = 1e-3;
    const source = (a: number, b: number) => sourceAt(a, b, 0, "static");
    const xx = (source(x! + h, y!) - 2 * source(x!, y!) + source(x! - h, y!)) / h ** 2;
    const yy = (source(x!, y! + h) - 2 * source(x!, y!) + source(x!, y! - h)) / h ** 2;
    expect(xx).toBeCloseTo(yy, 6);
  });
});

describe("Gaussian vortex", () => {
  it("diffuses without strain, reaches finite balance, and satisfies the width ODE", () => {
    expect(widthSquared(3, { strain: 0, viscosity: 0.04 })).toBeCloseTo(1.48, 12);
    const p = { strain: 0.6, viscosity: 0.04 }, h = 1e-5;
    expect(widthSquared(60, p)).toBeCloseTo(4 * p.viscosity / p.strain, 12);
    expect((widthSquared(2 + h, p) - widthSquared(2 - h, p)) / (2 * h)).toBeCloseTo(4 * p.viscosity - p.strain * widthSquared(2, p), 10);
    for (const strain of [0, 1e-10, 0.6, 1.2]) expect(widthSquared(12, { strain, viscosity: 0.01 })).toBeGreaterThan(0);
  });
  it("is divergence-free, including at the axis", () => {
    const p = { strain: 0.6, viscosity: 0.04 }, h = 1e-5;
    for (const point of [[0, 0, 0], [0.6, 0.3, 0.5]] as Vec3[]) {
      let divergence = 0;
      for (let k = 0; k < 3; k++) {
        const plus = [...point] as Vec3, minus = [...point] as Vec3; plus[k]! += h; minus[k]! -= h;
        divergence += (vortexVelocity(plus, 2, p)[k]! - vortexVelocity(minus, 2, p)[k]!) / (2 * h);
      }
      expect(divergence).toBeCloseTo(0, 8);
    }
  });
  it("advects particles with the velocity field and reconstructs them after seeking", () => {
    const p = { strain: 1.2, viscosity: 0.01 }, initial: Vec3 = [1, 0.5, 0.05], t = 2, h = 1e-4;
    const point = particleAt(initial, 0, t, p), plus = particleAt(initial, 0, t + h, p), minus = particleAt(initial, 0, t - h, p);
    const velocity = vortexVelocity(point, t, p);
    for (let k = 0; k < 3; k++) expect((plus[k]! - minus[k]!) / (2 * h)).toBeCloseTo(velocity[k]!, 4);
    const late = tracerAt(21, 10, p); tracerAt(21, 2, p);
    expect(tracerAt(21, 10, p)).toEqual(late);
    for (let i = 0; i < 72; i++) expect(Math.abs(tracerAt(i, 12, p)[2])).toBeLessThanOrEqual(2.5 + 1e-12);
  });
  it("keeps the longer vortex evolution finite and independent of seeking", () => {
    for (const strain of [0, 1e-10, 0.6, 1.2]) {
      const p = { strain, viscosity: 0.01 };
      for (const i of [0, 21, 71]) {
        const late = tracerAt(i, VORTEX_DURATION, p);
        expect(late.every(Number.isFinite)).toBe(true);
        expect(Math.abs(late[2])).toBeLessThanOrEqual(2.5 + 1e-12);
        tracerAt(i, 2, p);
        expect(tracerAt(i, VORTEX_DURATION, p)).toEqual(late);
      }
      expect(widthSquared(VORTEX_DURATION, p)).toBeGreaterThan(0);
    }
  });
});
