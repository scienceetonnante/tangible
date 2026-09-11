import type { PlainState, Schema } from "@tangible/core";
import type { SceneModule } from "@tangible/player";
import { streamlines, tracerAt, widthSquared, VORTEX_DURATION, type Vec3 } from "./vortex-model.js";
import { arrow, clamp, COLORS, controls, DESIGN_SIZE, dot, layout, line, prepare, scalar, slider } from "./shared.js";
import { drawInset, insetBounds } from "./inset.js";

// Leave 8 pixels above the time slider's 44-pixel touch area.
const BOTTOM_MARGIN = 164;

export const schema: Schema = {
  strain: scalar(0.6, 0, 1.2, "axial stretching rate s"),
  viscosity: scalar(0.04, 0.01, 0.12, "kinematic viscosity ν"),
  time: scalar(0, 0, VORTEX_DURATION, "elapsed vortex time"),
  yaw: scalar(0.55, -8 * Math.PI, 8 * Math.PI, "camera azimuth", "viewer"),
  pitch: scalar(0.32, -1.2, 1.2, "camera elevation", "viewer"),
};

export const scene: SceneModule = {
  schema,
  designSize: DESIGN_SIZE,
  create(ctx) {
    const g = ctx.canvas.getContext("2d")!;
    const ui = controls(ctx, "A three-dimensional Gaussian vortex in an imposed strain. Blue curves show instantaneous flow direction. Orange particles follow the fluid. Pale rings mark the vortex core, not a material tube. Lower insets show core radius and peak vorticity over time; dashed lines mark their limits when visible. Drag the view or focus it and use arrow keys to rotate. The stretching, viscosity, and time sliders provide keyboard controls.",
      slider("strain", "Stretching s", 0, 1.2) + slider("viscosity", "Viscosity ν", 0.01, 0.12, 0.001), "", VORTEX_DURATION);
    ui.root.classList.add("ns-vortex");
    const reset = () => { ctx.write("yaw", 0.55); ctx.write("pitch", 0.32); };
    let state: Readonly<PlainState> = {}, anchor = { x: 0, y: 0, yaw: 0, pitch: 0 }, key = "";
    let curves: Vec3[][] = [], particles: Vec3[] = [];
    ctx.canvas.tabIndex = 0;
    ctx.canvas.addEventListener("keydown", event => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) { event.preventDefault(); event.stopPropagation(); }
      if (event.key === "Home") reset();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") ctx.write("yaw", wrap(Number(state.yaw) + (event.key === "ArrowLeft" ? -0.12 : 0.12)));
      if (event.key === "ArrowDown" || event.key === "ArrowUp") ctx.write("pitch", clamp(Number(state.pitch) + (event.key === "ArrowDown" ? -0.1 : 0.1), -1.2, 1.2));
    }, { signal: ui.signal });
    return {
      render(next) {
        state = next;
        const b = prepare(ctx, g), time = Number(state.time), p = { strain: Number(state.strain), viscosity: Number(state.viscosity) };
        b.bottom = b.height - BOTTOM_MARGIN;
        const nextKey = `${time}:${p.strain}:${p.viscosity}`;
        if (key !== nextKey) { curves = streamlines(time, p); particles = Array.from({ length: 72 }, (_, i) => tracerAt(i, time, p)); key = nextKey; }
        const radius = Math.sqrt(widthSquared(time, p));
        const yaw = Number(state.yaw), pitch = Number(state.pitch), scale = Math.min((b.right - b.left) / Math.max(6.3, 2.2 * radius), (b.bottom - b.top) / Math.max(6.2, 2.2 * radius));
        const project = ([x, y, z]: Vec3) => {
          const horizontal = x * Math.cos(yaw) - y * Math.sin(yaw), depth = x * Math.sin(yaw) + y * Math.cos(yaw);
          return { x: (b.left + b.right) / 2 + horizontal * scale, y: (b.top + b.bottom) / 2 - (z * Math.cos(pitch) - depth * Math.sin(pitch)) * scale,
            depth: z * Math.sin(pitch) + depth * Math.cos(pitch) };
        };
        const segments: { a: ReturnType<typeof project>; b: ReturnType<typeof project>; color: string; alpha: number }[] = [];
        for (const curve of curves) for (let i = 1; i < curve.length; i++) segments.push({ a: project(curve[i - 1]!), b: project(curve[i]!), color: COLORS.blue, alpha: 0.4 });
        for (const z of [-2, -1, 0, 1, 2]) for (let i = 0; i < 80; i++) {
          const point = (angle: number): Vec3 => [radius * Math.cos(angle), radius * Math.sin(angle), z];
          segments.push({ a: project(point(i * Math.PI / 40)), b: project(point((i + 1) * Math.PI / 40)), color: COLORS.ink, alpha: z === 0 ? 0.7 : 0.25 });
        }
        segments.sort((a, b) => (a.a.depth + a.b.depth) - (b.a.depth + b.b.depth));
        g.lineWidth = 1;
        for (const segment of segments) { g.strokeStyle = segment.color; g.globalAlpha = segment.alpha; line(g, segment.a.x, segment.a.y, segment.b.x, segment.b.y); }
        g.globalAlpha = 0.65; g.strokeStyle = COLORS.blue;
        for (const curve of curves.filter((_, i) => i % 3 === 0)) {
          if (curve.length < 24) continue;
          const a = project(curve[20]!), b = project(curve[23]!); arrow(g, a.x, a.y, b.x, b.y, 4);
        }
        for (const point of particles.map(project).sort((a, b) => a.depth - b.depth)) {
          g.globalAlpha = clamp(0.75 + point.depth / 12, 0.4, 1); g.fillStyle = COLORS.orange; dot(g, point.x, point.y, 2.2);
        }
        g.globalAlpha = 1;
        const duration = Math.max(12, Math.ceil(time / 12) * 12);
        const radii = Array.from({ length: duration * 10 + 1 }, (_, i) => [i / 10, Math.sqrt(widthSquared(i / 10, p))] as const);
        const vorticities = radii.map(([t, r]) => [t, 2 / (r * r)] as const);
        const radiusBox = insetBounds(b, "left"), vorticityBox = insetBounds(b, "right");
        for (const box of [radiusBox, vorticityBox]) box.top = box.bottom - (box.right - box.left);
        drawInset(g, radiusBox, { label: "Core radius R", color: COLORS.blue, time, duration, value: radius,
          samples: radii, maximum: insetMaximum(Math.max(1, radii[radii.length - 1]![1]), [2, 5, 10]),
          equilibrium: p.strain > 0 ? Math.sqrt(4 * p.viscosity / p.strain) : undefined });
        drawInset(g, vorticityBox, { label: "Vorticity ω(0)", color: COLORS.orange, time, duration, value: 2 / (radius * radius),
          samples: vorticities, maximum: insetMaximum(Math.max(2, vorticities[vorticities.length - 1]![1]), [10, 20, 40, 80]),
          equilibrium: p.strain > 0 ? p.strain / (2 * p.viscosity) : undefined });
        ui.render(state);
      },
      handles: () => [{
        id: "camera", params: ["yaw", "pitch"],
        hitTest(x, y) { const b = layout(ctx); return x / b.scale >= b.left && x / b.scale <= b.right && y / b.scale >= b.top && y / b.scale <= b.height - BOTTOM_MARGIN; },
        onDown(x, y, state) { anchor = { x, y, yaw: Number(state.yaw), pitch: Number(state.pitch) }; },
        onDrag(x, y) { const b = layout(ctx); return { yaw: wrap(anchor.yaw + (x - anchor.x) / b.scale * 0.01), pitch: clamp(anchor.pitch + (y - anchor.y) / b.scale * 0.01, -1.2, 1.2) }; },
      }],
      dispose: () => ui.dispose(),
    };
  },
};

/** Snap to a preset range with 10% headroom, independently of rendering history. */
function insetMaximum(peak: number, ranges: readonly number[]): number {
  const maximum = ranges.find(limit => limit >= peak * 1.1);
  if (maximum === undefined) throw new Error(`Vortex inset ranges do not cover peak ${peak}`);
  return maximum;
}

function wrap(angle: number) { const turn = 2 * Math.PI; return ((angle + Math.PI) % turn + turn) % turn - Math.PI; }
