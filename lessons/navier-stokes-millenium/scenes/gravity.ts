import type { PlainState, Schema } from "@tangible/core";
import type { SceneModule } from "@tangible/player";
import { collisionTime, gravityAt, velocities, type InitialVelocities } from "./gravity-model.js";
import { arrow, clamp, COLORS, controls, dot, layout, line, prepare, scalar, slider } from "./shared.js";
import { drawInset, insetBounds } from "./inset.js";

export const schema: Schema = {
  speed1: scalar(0.4, 0, 1.2, "initial speed of the blue mass"),
  angle1: scalar(250, 0, 360, "initial direction of the blue mass, in degrees"),
  speed2: scalar(0.4, 0, 1.2, "initial speed of the orange mass"),
  angle2: scalar(70, 0, 360, "initial direction of the orange mass, in degrees"),
  time: scalar(0, 0, 12, "elapsed time"),
};
export const presets = {
  elliptical: { speed1: 0.4, angle1: 250, speed2: 0.4, angle2: 70, time: 0 },
  circular: { speed1: 0.5, angle1: 270, speed2: 0.5, angle2: 90, time: 0 },
  collision: { speed1: 0, speed2: 0, time: 0 },
};
function parameters(state: Readonly<PlainState>): InitialVelocities {
  return { speed1: Number(state.speed1), angle1: Number(state.angle1), speed2: Number(state.speed2), angle2: Number(state.angle2) };
}

export const scene: SceneModule = {
  schema, presets,
  create(ctx) {
    const g = ctx.canvas.getContext("2d")!;
    const ui = controls(ctx, "Two equal Newtonian point masses, initially on elliptical orbits about their stationary center of mass. A lower-right inset shows the force over time. Drag the arrows to change initial velocities, or use the four speed and direction sliders. At rest sets both velocities to zero. The trajectories stop at collision; disk sizes do not represent physical radii.",
      slider("speed1", "|v₁|", 0, 1.2) + slider("angle1", "θ₁ (°)", 0, 360, 1) + slider("speed2", "|v₂|", 0, 1.2) + slider("angle2", "θ₂ (°)", 0, 360, 1), '<button data-action="rest">At rest</button>');
    ui.root.classList.add("ns-gravity");
    ui.root.querySelector('[data-action="rest"]')!.addEventListener("click", () => {
      ctx.write("speed1", 0); ctx.write("speed2", 0); ctx.write("time", 0);
    }, { signal: ui.signal });
    let cachedKey = "", samples: ReturnType<typeof gravityAt>[] = [];
    let forceSamples: (readonly [number, number])[] = [];
    let view = { cx: 0, cy: 0, scale: 1, midX: 0, midY: 0 };
    const project = (point: number[]) => [view.cx + (point[0]! - view.midX) * view.scale, view.cy - (point[1]! - view.midY) * view.scale];
    const arrowTip = (state: Readonly<PlainState>, i: number) => {
      const velocity = velocities(parameters(state))[i]!;
      return project([(i ? 1 : -1) + velocity[0] * 1.1, velocity[1] * 1.1]);
    };
    return {
      render(state) {
        const b = prepare(ctx, g), p = parameters(state), time = Number(state.time), key = JSON.stringify(p);
        const collision = collisionTime(p), duration = Math.min(12, collision * (1 - 1e-7));
        if (key !== cachedKey) {
          samples = Array.from({ length: 601 }, (_, i) => gravityAt(duration * i / 600, p));
          forceSamples = samples.map((sample, i) => [duration * i / 600, sample.force] as const); cachedKey = key;
        }
        const now = gravityAt(time, p), count = Math.min(601, Math.floor(Math.min(time, duration) / duration * 600) + 1);
        const points = samples.slice(0, count).flatMap(sample => [sample.p1, sample.p2]);
        points.push(now.p1, now.p2, [-1.8, -1.8], [1.8, 1.8]);
        const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
        const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
        view = { cx: (b.left + b.right) / 2, cy: (b.top + b.bottom) / 2, midX: (minX + maxX) / 2, midY: (minY + maxY) / 2,
          scale: Math.min((b.right - b.left - 24) / (maxX - minX), (b.bottom - b.top - 18) / (maxY - minY)) };
        g.save(); g.beginPath(); g.rect(b.left - 22, b.top - 10, b.right - b.left + 28, b.bottom - b.top + 18); g.clip();
        for (const i of [0, 1]) {
          const color = i ? COLORS.orange : COLORS.blue;
          g.strokeStyle = color; g.lineWidth = 1.5; g.globalAlpha = 0.48; g.beginPath();
          for (let j = 0; j < count; j++) {
            const point = i ? samples[j]!.p2 : samples[j]!.p1, [x, y] = project(point);
            if (j === 0) g.moveTo(x!, y!); else g.lineTo(x!, y!);
          }
          const [x, y] = project(i ? now.p2 : now.p1); g.lineTo(x!, y!); g.stroke(); g.globalAlpha = 1;
          g.fillStyle = color; dot(g, x!, y!, now.stopped ? 3 : 6);
          const [sx, sy] = project([i ? 1 : -1, 0]), [tx, ty] = arrowTip(state, i);
          g.lineWidth = 1.5; arrow(g, sx!, sy!, tx!, ty!); g.fillStyle = color; dot(g, tx!, ty!, 3);
          g.fillText(`v${i ? "₂" : "₁"}(0)`, sx! - 14, sy! - 14);
        }
        g.restore();
        g.strokeStyle = COLORS.muted; g.fillStyle = COLORS.muted; g.lineWidth = 1;
        const target = 45 / view.scale, base = 10 ** Math.floor(Math.log10(target));
        const unit = [1, 2, 5, 10].map(n => n * base).reduce((a, b) => Math.abs(a - target) < Math.abs(b - target) ? a : b);
        line(g, b.left, b.bottom + 14, b.left + unit * view.scale, b.bottom + 14); g.fillText(String(unit), b.left + unit * view.scale + 7, b.bottom + 18);
        drawInset(g, insetBounds(b, "right"), { label: "Force", color: COLORS.orange, samples: forceSamples,
          time, value: now.force, maximum: 2, singularity: collision });
        ui.render(state, now.stopped ? `Collision at T = ${collision.toFixed(3)} · Force → ∞` : `Force = ${now.force.toFixed(3)}`);
      },
      handles: () => [0, 1].map(i => ({
        id: `velocity${i + 1}`, params: [`speed${i + 1}`, `angle${i + 1}`],
        hitTest(x: number, y: number, state: Readonly<PlainState>) {
          const [tx, ty] = arrowTip(state, i), scale = layout(ctx).scale;
          return Math.hypot(x / scale - tx!, y / scale - ty!) <= 22;
        },
        onDrag(x: number, y: number) {
          const b = layout(ctx), [sx, sy] = project([i ? 1 : -1, 0]);
          const vx = (x / b.scale - sx!) / (view.scale * 1.1), vy = (sy! - y / b.scale) / (view.scale * 1.1);
          return { [`speed${i + 1}`]: clamp(Math.hypot(vx, vy), 0, 1.2), [`angle${i + 1}`]: (Math.atan2(vy, vx) * 180 / Math.PI + 360) % 360 };
        },
      })),
      dispose: () => ui.dispose(),
    };
  },
};
