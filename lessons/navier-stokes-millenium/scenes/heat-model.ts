export type Source = "none" | "static" | "pulsing";
export const TAU = 2 * Math.PI;
export const DIFFUSIVITY = 0.18;
export const HEAT_DURATION = 36;
export const DOMAIN_WIDTH = 3 * Math.PI, DOMAIN_HEIGHT = TAU;
export const GRID_COLUMNS = 144, GRID_ROWS = 96;
const X_FREQUENCY = TAU / DOMAIN_WIDTH;
// Equal peak curvature keeps the source profiles' local width equal in x and y.
const X_ORDER = 9, Y_ORDER = 4, X_MODES = 2 * X_ORDER + 1, Y_MODES = 2 * Y_ORDER + 1;
function bumpCoefficients(order: number): number[] {
  const values = [2 ** (-2 * order)];
  for (let i = 1; i <= 2 * order; i++) values.push(values[i - 1]! * (2 * order - i + 1) / i);
  return values;
}
const X_BUMP = bumpCoefficients(X_ORDER), Y_BUMP = bumpCoefficients(Y_ORDER);
const INITIAL_X_ORDER = 4, INITIAL_Y_ORDER = 2;
const INITIAL_X_BUMP = bumpCoefficients(INITIAL_X_ORDER), INITIAL_Y_BUMP = bumpCoefficients(INITIAL_Y_ORDER);
const INITIAL = [
  [0.08 * DOMAIN_WIDTH, 0.38 * DOMAIN_HEIGHT, 1],
  [0.56 * DOMAIN_WIDTH, 0.2 * DOMAIN_HEIGHT, 1],
  [0.62 * DOMAIN_WIDTH, 0.7 * DOMAIN_HEIGHT, -0.5],
];
export const SOURCES = [[0.1 * DOMAIN_WIDTH, 0.3 * DOMAIN_HEIGHT], [0.6 * DOMAIN_WIDTH, 0.3 * DOMAIN_HEIGHT], [0.1 * DOMAIN_WIDTH, 0.8 * DOMAIN_HEIGHT], [0.6 * DOMAIN_WIDTH, 0.8 * DOMAIN_HEIGHT]];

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
  const coefficients = new Float64Array(X_MODES * Y_MODES * 2);
  for (let k = -X_ORDER; k <= X_ORDER; k++) for (let l = -Y_ORDER; l <= Y_ORDER; l++) {
    const index = ((k + X_ORDER) * Y_MODES + l + Y_ORDER) * 2;
    const kx = k * X_FREQUENCY;
    const lambda = DIFFUSIVITY * (kx * kx + l * l), sourceWeight = X_BUMP[k + X_ORDER]! * Y_BUMP[l + Y_ORDER]!;
    // The broader initial patches have fewer Fourier modes than the sources.
    const initialWeight = (INITIAL_X_BUMP[k + INITIAL_X_ORDER] ?? 0) * (INITIAL_Y_BUMP[l + INITIAL_Y_ORDER] ?? 0);
    const add = (x: number, y: number, amplitude: number, weight: number) => {
      const angle = kx * x + l * y;
      coefficients[index]! += weight * amplitude * Math.cos(angle);
      coefficients[index + 1]! -= weight * amplitude * Math.sin(angle);
    };
    for (const [x, y, amplitude] of INITIAL) add(x!, y!, amplitude! * Math.exp(-lambda * time), initialWeight);
    if (source === "static") add(SOURCES[0]![0]!, SOURCES[0]![1]!, strength * sourceIntegral(lambda, time), sourceWeight);
    if (source === "pulsing") SOURCES.forEach(([x, y], i) => add(x!, y!, strength * sourceIntegral(lambda, time, i * Math.PI / 2), sourceWeight));
  }
  return coefficients;
}

export function temperatureAt(x: number, y: number, time: number, source: Source, strength = 0.7): number {
  const modes = heatModes(time, source, strength);
  let value = 0;
  for (let k = -X_ORDER; k <= X_ORDER; k++) for (let l = -Y_ORDER; l <= Y_ORDER; l++) {
    const index = ((k + X_ORDER) * Y_MODES + l + Y_ORDER) * 2, phase = k * X_FREQUENCY * x + l * y;
    value += modes[index]! * Math.cos(phase) - modes[index + 1]! * Math.sin(phase);
  }
  return value;
}

export function sourceAt(x: number, y: number, time: number, source: Source, strength = 0.7): number {
  const bump = (a: number, b: number) => ((1 + Math.cos(X_FREQUENCY * (x - a))) / 2) ** X_ORDER * ((1 + Math.cos(y - b)) / 2) ** Y_ORDER;
  if (source === "none") return 0;
  if (source === "static") return strength * bump(SOURCES[0]![0]!, SOURCES[0]![1]!);
  return SOURCES.reduce((sum, [a, b], i) => sum + strength * sourcePulse(time, i) * bump(a!, b!), 0);
}

/** Separable inverse Fourier evaluation on a display grid, without time stepping. */
export function heatGrid(time: number, source: Source, columns = GRID_COLUMNS, rows = GRID_ROWS): Float64Array {
  const modes = heatModes(time, source), grid = new Float64Array(columns * rows);
  const cosX = new Float64Array(columns * X_MODES), sinX = new Float64Array(columns * X_MODES);
  const cosY = new Float64Array(rows * Y_MODES), sinY = new Float64Array(rows * Y_MODES);
  for (let i = 0; i < columns; i++) for (let k = -X_ORDER; k <= X_ORDER; k++) {
    const angle = k * TAU * i / columns;
    cosX[i * X_MODES + k + X_ORDER] = Math.cos(angle); sinX[i * X_MODES + k + X_ORDER] = Math.sin(angle);
  }
  for (let i = 0; i < rows; i++) for (let l = -Y_ORDER; l <= Y_ORDER; l++) {
    const angle = l * TAU * i / rows;
    cosY[i * Y_MODES + l + Y_ORDER] = Math.cos(angle); sinY[i * Y_MODES + l + Y_ORDER] = Math.sin(angle);
  }
  for (let x = 0; x < columns; x++) {
    const row = new Float64Array(Y_MODES * 2);
    for (let k = 0; k < X_MODES; k++) for (let l = 0; l < Y_MODES; l++) {
      const index = (k * Y_MODES + l) * 2, c = cosX[x * X_MODES + k]!, s = sinX[x * X_MODES + k]!;
      row[l * 2]! += modes[index]! * c - modes[index + 1]! * s;
      row[l * 2 + 1]! += modes[index]! * s + modes[index + 1]! * c;
    }
    for (let y = 0; y < rows; y++) for (let l = 0; l < Y_MODES; l++) {
      grid[y * columns + x]! += row[l * 2]! * cosY[y * Y_MODES + l]! - row[l * 2 + 1]! * sinY[y * Y_MODES + l]!;
    }
  }
  return grid;
}
