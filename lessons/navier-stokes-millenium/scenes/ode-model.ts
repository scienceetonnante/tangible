export type Equation = "linear" | "quadratic" | "threshold";

export function blowupTime(equation: Equation, x0: number): number {
  if (equation === "quadratic" && x0 > 0) return 1 / x0;
  if (equation === "threshold" && x0 > 1) return Math.log1p(1 / (x0 - 1));
  return Infinity;
}

/** The solution stops at its first singularity; there is no branch beyond it. */
export function odeValue(equation: Equation, x0: number, t: number): number | null {
  if (t >= blowupTime(equation, x0)) return null;
  if (equation === "linear") return x0 * Math.exp(t);
  if (equation === "quadratic") return x0 / (1 - x0 * t);
  if (x0 === 0 || x0 === 1) return x0;
  return x0 / (x0 + (1 - x0) * Math.exp(t));
}
