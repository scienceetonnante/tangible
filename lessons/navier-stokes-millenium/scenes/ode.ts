import type { PlainState, Schema } from "@tangible/core";
import type { SceneContext, SceneModule } from "@tangible/player";
import { blowupTime, odeValue, type Equation } from "./ode-model.js";
import { clamp, COLORS, controls, DESIGN_SIZE, dot, layout, line, prepare, radios, scalar, choice, slider } from "./shared.js";

export const schema: Schema = {
  equation: choice("linear", ["linear", "quadratic", "threshold"], "right-hand side of dx/dt"),
  x0: scalar(0.7, 0, 8, "initial value x₀"),
  time: scalar(2, 0, 5, "time through which the solution is drawn"),
  panT: scalar(0, -12, 12, "horizontal graph offset", "viewer"),
  panX: scalar(0, -40, 40, "vertical graph offset", "viewer"),
  zoom: scalar(1, 0.2, 12, "graph magnification", "viewer"),
};

function graph(ctx: SceneContext, state: Readonly<PlainState>) {
  const box = layout(ctx), tMin = Number(state.panT), xMin = Number(state.panX);
  box.left = Math.max(100, box.left + 40);
  box.top = box.height < 420 ? 22 : 32;
  box.bottom = box.height - 200;
  const tSpan = 5 / Number(state.zoom), xSpan = 8 / Number(state.zoom);
  return { ...box, tMin, xMin, tSpan, xSpan,
    x: (t: number) => box.left + (t - tMin) / tSpan * (box.right - box.left),
    y: (x: number) => box.bottom - (x - xMin) / xSpan * (box.bottom - box.top) };
}

function tickStep(span: number) {
  const raw = span / 5, base = 10 ** Math.floor(Math.log10(raw)), n = raw / base;
  return (n > 5 ? 10 : n > 2 ? 5 : n > 1 ? 2 : 1) * base;
}

export const scene: SceneModule = {
  schema,
  designSize: DESIGN_SIZE,
  create(ctx) {
    const g = ctx.canvas.getContext("2d")!;
    const ui = controls(ctx, "Solutions of dx/dt = x, x², or x(x−1). A faint curve shows the full solution in the visible range; the bright curve follows it up to time t. Both stop at a singularity. The vertical x₀ slider beside the axis sets the initial value. Changing x₀ or the equation resets time to zero. Drag to pan and scroll to zoom. With the graph focused, use arrow keys to pan, plus or minus to zoom, and Home to reset the view.",
      radios("equation", "Right-hand side of dx/dt", [["linear", "x"], ["quadratic", "x²"], ["threshold", "x(x−1)"]]) + slider("x0", "x₀", 0, 8), "", 5);
    ui.root.classList.add("ns-ode");
    const equations = ui.root.querySelector<HTMLElement>(".ns-fields")!;
    const timeControl = ui.root.querySelector<HTMLElement>(".ns-time")!;
    const blowupLabel = ui.root.querySelector<HTMLOutputElement>(".ns-reading")!;
    const initial = ui.root.querySelector<HTMLInputElement>('[data-param="x0"]')!;
    const initialControl = initial.closest<HTMLLabelElement>("label")!;
    initialControl.classList.add("ns-initial");
    initial.setAttribute("aria-orientation", "vertical");
    ui.root.append(initialControl);
    ui.root.addEventListener("input", event => {
      const param = (event.target as HTMLInputElement).dataset.param;
      if (param !== "x0" && param !== "equation") return;
      ctx.pause(); ctx.write("time", 0);
    }, { signal: ui.signal });
    let current: Readonly<PlainState> = {}, anchor = { x: 0, y: 0, t: 0, value: 0 };
    const reset = () => { ctx.write("panT", 0); ctx.write("panX", 0); ctx.write("zoom", 1); };
    ctx.canvas.tabIndex = 0;
    ctx.canvas.addEventListener("keydown", event => {
      const b = graph(ctx, current);
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "Home"].includes(event.key)) { event.preventDefault(); event.stopPropagation(); }
      if (event.key === "Home") reset();
      if (event.key === "+" || event.key === "=") ctx.write("zoom", clamp(Number(current.zoom) * 1.2, 0.2, 12));
      if (event.key === "-") ctx.write("zoom", clamp(Number(current.zoom) / 1.2, 0.2, 12));
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") ctx.write("panT", clamp(b.tMin + (event.key === "ArrowLeft" ? -1 : 1) * b.tSpan / 10, -12, 12));
      if (event.key === "ArrowDown" || event.key === "ArrowUp") ctx.write("panX", clamp(b.xMin + (event.key === "ArrowDown" ? -1 : 1) * b.xSpan / 10, -40, 40));
    }, { signal: ui.signal });
    return {
      render(state) {
        current = state; prepare(ctx, g);
        const b = graph(ctx, state), equation = state.equation as Equation, x0 = Number(state.x0), time = Number(state.time);
        // A 14px thumb has its center at the axis endpoint at each range limit.
        initialControl.style.left = `${b.left - 78}px`;
        initialControl.style.top = `${b.top - 7}px`;
        initial.style.height = `${b.bottom - b.top + 14}px`;
        timeControl.style.left = `${b.left - 7}px`;
        timeControl.style.width = `${b.right - b.left + 14}px`;
        equations.style.left = `${b.right - 94}px`;
        equations.style.top = `${b.top + 6}px`;
        g.strokeStyle = COLORS.grid; g.fillStyle = COLORS.muted;
        for (let t = Math.ceil(b.tMin / tickStep(b.tSpan)) * tickStep(b.tSpan); t <= b.tMin + b.tSpan; t += tickStep(b.tSpan)) {
          if (t < 0) continue;
          line(g, b.x(t), b.top, b.x(t), b.bottom); g.textAlign = "center"; g.fillText(String(Number(t.toFixed(2))), b.x(t), b.bottom + 18);
        }
        for (let x = Math.ceil(b.xMin / tickStep(b.xSpan)) * tickStep(b.xSpan); x <= b.xMin + b.xSpan; x += tickStep(b.xSpan)) {
          line(g, b.left, b.y(x), b.right, b.y(x)); g.textAlign = "right"; g.fillText(String(Number(x.toFixed(2))), b.left - 10, b.y(x) + 4);
        }
        g.fillStyle = COLORS.ink; g.textAlign = "left"; g.fillText("x(t)", b.left, b.top - 12); g.fillText("t", b.right + 12, b.bottom + 4);
        const singular = blowupTime(equation, x0);
        g.save(); g.beginPath(); g.rect(b.left, b.top, b.right - b.left, b.bottom - b.top); g.clip();
        g.strokeStyle = COLORS.muted; line(g, b.x(0), b.top, b.x(0), b.bottom); line(g, b.left, b.y(0), b.right, b.y(0));
        if (Number.isFinite(singular)) {
          g.strokeStyle = "#f59b9b"; g.setLineDash([4, 5]); line(g, b.x(singular), b.top, b.x(singular), b.bottom); g.setLineDash([]);
        }
        g.strokeStyle = COLORS.blue; g.lineWidth = 2.5;
        const fullEnd = Math.min(singular * (1 - 1e-8), b.tMin + b.tSpan), start = Math.max(0, b.tMin);
        for (const [end, opacity] of [[fullEnd, 0.22], [Math.min(time, fullEnd), 1]] as const) {
          g.globalAlpha = opacity; g.beginPath();
          for (let i = 0; i <= 800 && end >= start; i++) {
            const t = start + (end - start) * i / 800, value = odeValue(equation, x0, t)!;
            const y = clamp(b.y(value), b.top - 1e4, b.bottom + 1e4);
            if (i === 0) g.moveTo(b.x(t), y); else g.lineTo(b.x(t), y);
          }
          g.stroke();
        }
        g.globalAlpha = 1; g.fillStyle = COLORS.orange; dot(g, b.x(0), b.y(x0));
        const value = odeValue(equation, x0, time);
        if (value !== null && time > 0) { g.fillStyle = COLORS.blue; dot(g, b.x(time), b.y(value)); }
        g.restore();
        const showBlowup = Number.isFinite(singular) && singular >= b.tMin && singular <= b.tMin + b.tSpan;
        ui.render(state, showBlowup ? `T = ${singular.toFixed(3)}` : "");
        if (showBlowup) {
          const labelX = b.x(singular) + 8;
          blowupLabel.style.left = `${labelX}px`;
          // Lift the label above the plot if it would overlap the equation choices.
          blowupLabel.style.top = `${labelX + g.measureText(blowupLabel.textContent!).width > b.right - 100 ? b.top - 20 : b.top + 8}px`;
        }
      },
      handles: () => [{
        id: "graph", params: ["panT", "panX", "zoom"],
        hitTest(x, y, state) { const b = graph(ctx, state); return x / b.scale >= b.left && x / b.scale <= b.right && y / b.scale >= b.top && y / b.scale <= b.bottom; },
        onDown(x, y, state) { anchor = { x, y, t: Number(state.panT), value: Number(state.panX) }; },
        onDrag(x, y, state) {
          const b = graph(ctx, state);
          return { panT: clamp(anchor.t - (x - anchor.x) / b.scale * b.tSpan / (b.right - b.left), -12, 12), panX: clamp(anchor.value + (y - anchor.y) / b.scale * b.xSpan / (b.bottom - b.top), -40, 40) };
        },
        onWheel(x, y, delta, state) {
          const b = graph(ctx, state), zoom = clamp(Number(state.zoom) * Math.exp(-delta * 0.001), 0.2, 12), ratio = Number(state.zoom) / zoom;
          return { zoom, panT: clamp(b.tMin + (x / b.scale - b.left) / (b.right - b.left) * b.tSpan * (1 - ratio), -12, 12), panX: clamp(b.xMin + (b.bottom - y / b.scale) / (b.bottom - b.top) * b.xSpan * (1 - ratio), -40, 40) };
        },
      }],
      dispose: () => ui.dispose(),
    };
  },
};
