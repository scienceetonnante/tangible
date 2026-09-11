export type Source = "none" | "static" | "pulsing";
export const TAU = 2 * Math.PI;
export const DIFFUSIVITY = 0.18;
export const HEAT_DURATION = 36;
const ORDER = 4, WIDTH = 2 * ORDER + 1;
const BUMP = [1, 8, 28, 56, 70, 56, 28, 8, 1].map(n => n / 256);
const INITIAL = [[0.08 * TAU, 0.38 * TAU, 1], [0.62 * TAU, 0.7 * TAU, -1]];
export const SOURCES = [[0.1 * TAU, 0.3 * TAU], [0.6 * TAU, 0.3 * TAU], [0.1 * TAU, 0.8 * TAU], [0.6 * TAU, 0.8 * TAU]];

/** Exact convolution of exp(−λt) with a constant or sinusoidal source. */
export function sourceIntegral(lambda: number, time: number, phase?: number): number {
  const decay = Math.exp(-lambda * time);
  const constant = lambda === 0 ? time : -Math.expm1(-lambda * time) / lambda;
  if (phase === undefined) return constant;
  const frequency = Math.PI / 2, angle = frequency * time + phase;
  const real = Math.cos(angle) - decay * Math.cos(phase);
  const imaginary = Math.sin(angle) - decay * Math.sin(phase);
  return (lambda * imaginary - frequency * real) / (lambda ** 2 + frequency ** 2);
}

export function sourcePulse(time: number, index: number): number {
  return Math.sin(Math.PI * time / 2 + index * Math.PI / 2);
}

/** The smooth periodic bumps have finite Fourier series, so no spectral truncation is needed. */
export function heatModes(time: number, source: Source, strength = 0.7): Float64Array {
  const coefficients = new Float64Array(WIDTH * WIDTH * 2);
  for (let k = -ORDER; k <= ORDER; k++) for (let l = -ORDER; l <= ORDER; l++) {
    const index = ((k + ORDER) * WIDTH + l + ORDER) * 2;
    const lambda = DIFFUSIVITY * (k * k + l * l), weight = BUMP[k + ORDER]! * BUMP[l + ORDER]!;
    const add = (x: number, y: number, amplitude: number) => {
      const angle = k * x + l * y;
      coefficients[index]! += weight * amplitude * Math.cos(angle);
      coefficients[index + 1]! -= weight * amplitude * Math.sin(angle);
    };
    for (const [x, y, amplitude] of INITIAL) add(x!, y!, amplitude! * Math.exp(-lambda * time));
    if (source === "static") add(SOURCES[0]![0]!, SOURCES[0]![1]!, strength * sourceIntegral(lambda, time));
    if (source === "pulsing") SOURCES.forEach(([x, y], i) => add(x!, y!, strength * sourceIntegral(lambda, time, i * Math.PI / 2)));
  }
  return coefficients;
}

export function temperatureAt(x: number, y: number, time: number, source: Source, strength = 0.7): number {
  const modes = heatModes(time, source, strength);
  let value = 0;
  for (let k = -ORDER; k <= ORDER; k++) for (let l = -ORDER; l <= ORDER; l++) {
    const index = ((k + ORDER) * WIDTH + l + ORDER) * 2, phase = k * x + l * y;
    value += modes[index]! * Math.cos(phase) - modes[index + 1]! * Math.sin(phase);
  }
  return value;
}

export function sourceAt(x: number, y: number, time: number, source: Source, strength = 0.7): number {
  const bump = (a: number, b: number) => ((1 + Math.cos(x - a)) / 2) ** 4 * ((1 + Math.cos(y - b)) / 2) ** 4;
  if (source === "none") return 0;
  if (source === "static") return strength * bump(SOURCES[0]![0]!, SOURCES[0]![1]!);
  return SOURCES.reduce((sum, [a, b], i) => sum + strength * sourcePulse(time, i) * bump(a!, b!), 0);
}

/** Separable inverse Fourier evaluation on a display grid, without time stepping. */
export function heatGrid(time: number, source: Source, size = 96): Float64Array {
  const modes = heatModes(time, source), grid = new Float64Array(size * size);
  const cos = new Float64Array(size * WIDTH), sin = new Float64Array(size * WIDTH);
  for (let i = 0; i < size; i++) for (let k = -ORDER; k <= ORDER; k++) {
    const angle = k * TAU * i / size;
    cos[i * WIDTH + k + ORDER] = Math.cos(angle); sin[i * WIDTH + k + ORDER] = Math.sin(angle);
  }
  for (let x = 0; x < size; x++) {
    const row = new Float64Array(WIDTH * 2);
    for (let k = 0; k < WIDTH; k++) for (let l = 0; l < WIDTH; l++) {
      const index = (k * WIDTH + l) * 2, c = cos[x * WIDTH + k]!, s = sin[x * WIDTH + k]!;
      row[l * 2]! += modes[index]! * c - modes[index + 1]! * s;
      row[l * 2 + 1]! += modes[index]! * s + modes[index + 1]! * c;
    }
    for (let y = 0; y < size; y++) for (let l = 0; l < WIDTH; l++) {
      grid[y * size + x]! += row[l * 2]! * cos[y * WIDTH + l]! - row[l * 2 + 1]! * sin[y * WIDTH + l]!;
    }
  }
  return grid;
}
