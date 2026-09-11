import { arrow, COLORS, dot, line, type Layout } from "./shared.js";

export interface InsetBounds { left: number; right: number; top: number; bottom: number }

export function insetBounds(box: Layout, side: "left" | "right"): InsetBounds {
  const width = Math.max(134, Math.min(224, (box.right - box.left) * 0.29));
  const height = Math.max(90, Math.min(152, (box.bottom - box.top) * 0.31));
  const left = side === "left" ? box.left : box.right - width;
  return { left, right: left + width, top: box.bottom - height, bottom: box.bottom };
}

/** Small time-series plot with fixed axes and an optional equilibrium or singularity. */
export function drawInset(g: CanvasRenderingContext2D, box: InsetBounds, options: {
  label: string; color: string; time: number; value: number; maximum: number;
  duration?: number;
  showMaximumLabel?: boolean;
  samples: readonly (readonly [number, number])[]; equilibrium?: number; singularity?: number;
}) {
  const { label, color, time, value, maximum, samples, equilibrium, singularity, duration = 12, showMaximumLabel = true } = options;
  const left = box.left + 29, right = box.right - 10, top = box.top + 27, bottom = box.bottom - 20;
  const x = (t: number) => left + t / duration * (right - left), y = (v: number) => bottom - v / maximum * (bottom - top);
  g.save();
  g.fillStyle = COLORS.background; g.fillRect(box.left, box.top, box.right - box.left, box.bottom - box.top);
  g.strokeStyle = COLORS.grid; g.lineWidth = 1; g.strokeRect(box.left + 0.5, box.top + 0.5, box.right - box.left - 1, box.bottom - box.top - 1);
  g.font = "12px system-ui"; g.textAlign = "left"; g.fillStyle = COLORS.ink; g.fillText(label, box.left + 9, box.top + 16);
  g.fillStyle = COLORS.muted;
  for (const v of [0, maximum]) {
    line(g, left, y(v), right, y(v)); g.textAlign = "right";
    if (v === 0 || showMaximumLabel) g.fillText(String(Number(v.toFixed(2))), left - 6, y(v) + 4);
  }
  g.textAlign = "left"; g.fillText("0", left, bottom + 14);
  g.textAlign = "center"; g.fillText("t", (left + right) / 2, bottom + 14);
  g.textAlign = "right"; g.fillText(String(duration), right, bottom + 14);
  g.save(); g.beginPath(); g.rect(left, top, right - left, bottom - top); g.clip();
  if (equilibrium !== undefined && equilibrium <= maximum) {
    g.strokeStyle = COLORS.muted; g.setLineDash([3, 4]); line(g, left, y(equilibrium), right, y(equilibrium)); g.setLineDash([]);
  }
  g.strokeStyle = color; g.lineWidth = 2; g.beginPath();
  let started = false;
  for (const [t, v] of samples) {
    if (t > time) break;
    const py = Math.max(top - 1e4, y(v));
    if (!started) { g.moveTo(x(t), py); started = true; } else g.lineTo(x(t), py);
  }
  if (Number.isFinite(value)) g.lineTo(x(time), Math.max(top - 1e4, y(value)));
  g.stroke();
  if (Number.isFinite(value)) { g.fillStyle = color; dot(g, x(time), y(value), 3); }
  if (singularity !== undefined && singularity <= duration) {
    g.strokeStyle = color; g.lineWidth = 1; g.setLineDash([4, 5]); line(g, x(singularity), top, x(singularity), bottom); g.setLineDash([]);
  }
  g.restore();
  if (value > maximum) { g.strokeStyle = color; arrow(g, x(Math.min(time, singularity ?? time)), top + 12, x(Math.min(time, singularity ?? time)), top, 4); }
  if (singularity !== undefined && singularity <= duration) { g.fillStyle = color; g.textAlign = "center"; g.fillText("T", x(singularity), top - 6); }
  g.restore();
}
