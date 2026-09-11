import type { ParamSpec, PlainState } from "@tangible/core";
import type { SceneContext } from "@tangible/player";

export const COLORS = { background: "#090d13", ink: "#dce5ee", muted: "#8e9eaf", grid: "#25303d", blue: "#76b8f5", orange: "#f2ae7c" };
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
export function scalar(value: number, min: number, max: number, label: string, ownership: ParamSpec["ownership"] = "shared"): ParamSpec {
  return { type: { kind: "scalar", range: [min, max] }, default: value, interpolate: "lerp", ownership, label };
}
export function choice(value: string, values: string[], label: string): ParamSpec {
  return { type: { kind: "enum", values }, default: value, interpolate: "snap", ownership: "shared", label };
}
export function slider(param: string, label: string, min: number, max: number, step = 0.01): string {
  return `<label class="ns-slider"><span>${label} <output data-value="${param}"></output></span><input data-param="${param}" type="range" min="${min}" max="${max}" step="${step}" aria-label="${label}"></label>`;
}
export function radios(param: string, label: string, options: [string, string][]): string {
  return `<fieldset aria-label="${label}">${options.map(([value, text]) => `<label><input data-param="${param}" type="radio" name="${param}" value="${value}"><span>${text}</span></label>`).join("")}</fieldset>`;
}

/** Each scene uses the same visual rectangle, board space and controls. */
export function layout(ctx: SceneContext) {
  const { width, height } = ctx.viewport();
  const scale = width / (ctx.canvas.getBoundingClientRect().width || width);
  const w = width / scale, h = height / scale;
  return { width: w, height: h, left: w * 0.065, right: w * 0.665, top: h < 420 ? 22 : 84, bottom: h - 220, scale };
}
export type Layout = ReturnType<typeof layout>;
export function prepare(ctx: SceneContext, g: CanvasRenderingContext2D): Layout {
  const box = layout(ctx);
  g.setTransform(box.scale, 0, 0, box.scale, 0, 0);
  g.clearRect(0, 0, box.width, box.height);
  g.fillStyle = COLORS.background; g.fillRect(0, 0, box.width, box.height);
  g.font = "13px system-ui"; g.lineWidth = 1; g.textAlign = "left";
  return box;
}
export function line(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
export function dot(g: CanvasRenderingContext2D, x: number, y: number, radius = 5) {
  g.beginPath(); g.arc(x, y, radius, 0, 2 * Math.PI); g.fill();
}
export function arrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, head = 6) {
  if (Math.hypot(x2 - x1, y2 - y1) < 0.001) return;
  line(g, x1, y1, x2, y2);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  line(g, x2, y2, x2 - head * Math.cos(angle - 0.45), y2 - head * Math.sin(angle - 0.45));
  line(g, x2, y2, x2 - head * Math.cos(angle + 0.45), y2 - head * Math.sin(angle + 0.45));
}

export function controls(ctx: SceneContext, description: string, fields: string, actions = "", timeMax = 12) {
  const root = document.createElement("section"), style = document.createElement("style");
  root.className = "ns-scene";
  root.innerHTML = `<div class="ns-fields">${fields}</div><div class="ns-time">${slider("time", "t", 0, timeMax, 0.001)}${actions}</div><output class="ns-reading" aria-live="off"></output>`;
  style.textContent = STYLE;
  const player = ctx.overlay.parentElement!, abort = new AbortController();
  player.classList.add("ns-player");
  ctx.overlay.append(style, root);
  ctx.canvas.setAttribute("role", "img"); ctx.canvas.setAttribute("aria-label", description);
  const inputs = [...root.querySelectorAll<HTMLInputElement>("input[data-param]")];
  const outputs = [...root.querySelectorAll<HTMLOutputElement>("output[data-value]")];
  root.addEventListener("input", event => {
    const input = event.target as HTMLInputElement, param = input.dataset.param;
    if (!param) return;
    ctx.write(param, input.type === "radio" ? input.value : Number(input.value));
  }, { signal: abort.signal });
  return {
    root, signal: abort.signal,
    render(next: Readonly<PlainState>, reading = "") {
      for (const input of inputs) {
        const value = next[input.dataset.param!]!;
        if (input.type === "radio") input.checked = input.value === value;
        else input.value = String(value);
      }
      for (const output of outputs) output.textContent = Number(next[output.dataset.value!]).toFixed(output.dataset.value!.startsWith("angle") ? 0 : 2);
      root.querySelector<HTMLOutputElement>(".ns-reading")!.textContent = reading;
    },
    dispose() { abort.abort(); root.remove(); style.remove(); player.classList.remove("ns-player"); },
  };
}

const STYLE = `
.ns-player { background: #090d13; color: #dce5ee; container: ns / size; }
.ns-scene { font: 13px/1.3 system-ui, sans-serif; font-variant-numeric: tabular-nums; }
.ns-fields { position: absolute; top: 12px; left: 4%; width: 64%; min-height: 60px; display: flex; align-items: center; gap: 20px; pointer-events: auto; }
.ns-fields > * { flex: 1; min-width: 0; }
.ns-slider { display: block; min-width: 0; }
.ns-slider span { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.ns-slider output { color: #8e9eaf; }
.ns-slider input { display: block; width: 100%; height: 44px; margin: 0; accent-color: #76b8f5; box-sizing: border-box; }
.ns-scene fieldset { display: flex; align-items: center; border: 0; padding: 0; margin: 0; gap: 12px; }
.ns-scene fieldset label { display: flex; align-items: center; min-height: 44px; min-width: 44px; gap: 5px; cursor: pointer; white-space: nowrap; }
.ns-scene fieldset input { accent-color: #76b8f5; margin: 0; }
.ns-time { position: absolute; left: 4%; width: 64%; bottom: 126px; display: flex; gap: 14px; align-items: center; pointer-events: auto; }
.ns-time .ns-slider { flex: 1; display: flex; align-items: center; gap: 12px; }
.ns-time .ns-slider span { min-width: 60px; }
.ns-time .ns-slider input { flex: 1; min-width: 0; }
.ns-scene button { min-height: 44px; min-width: 44px; padding: 0 10px; background: transparent; border: 1px solid #354250; border-radius: 4px; color: #dce5ee; font: inherit; cursor: pointer; }
.ns-scene button:hover { background: #182330; }
.ns-scene :focus-visible { outline: 2px solid #f2ae7c; outline-offset: 3px; }
.ns-reading { position: absolute; left: 4%; width: 64%; bottom: 174px; color: #8e9eaf; font-size: 12px; }
.ns-player .xv-board { top: 84px; right: 3%; width: 26%; height: calc(100% - 200px); padding: 0 4px; color: #dce5ee; font-size: clamp(14px, 1.65vw, 21px); }
.ns-player .xv-board-inner { gap: 22px; }
.ns-player .xv-board .katex { font-size: 1em; }
.ns-player .xv-hl { background: #4c3b26; }
.ns-player .xv-captions { color: #dce5ee; text-shadow: none; font-size: 14px; right: 3%; bottom: 54px; }
.ns-player .xv-chrome { color: #dce5ee; background: #121923; }
.ns-player .xv-chrome button { color: #dce5ee; }
.ns-player .xv-elapsed { color: #a9b8c8; }
.ns-player .xv-credit { color: #c9d7e6; background: #1c2733; }
.ns-player .xv-credit:hover { background: #253445; }
@media (max-width: 900px) {
  .ns-fields { gap: 12px; }
  .ns-scene fieldset { gap: 8px; }
  .ns-time { gap: 8px; }
}
@container ns (height < 420px) {
  .ns-player .xv-board { top: 22px; height: 86px; }
  .ns-player .xv-board-inner { gap: 10px; }
  .ns-fields { left: 71%; width: 26%; top: 120px; min-height: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 10px; }
  .ns-fields > * { grid-column: 1 / -1; }
  .ns-gravity .ns-fields > * { grid-column: auto; }
  .ns-scene fieldset { flex-wrap: wrap; gap: 0 8px; }
}
.ns-ode .ns-fields { width: 88px; min-height: 0; display: block; background: #090d13e8; border-radius: 4px; }
.ns-ode fieldset { display: flex; flex-direction: column; align-items: stretch; gap: 0; padding: 0 8px; }
.ns-ode .ns-initial { position: absolute; width: 44px; pointer-events: auto; }
.ns-ode .ns-initial span { position: absolute; top: calc(100% + 2px); left: 0; right: 0; justify-content: center; color: #f2ae7c; }
.ns-ode .ns-initial input { width: 44px; writing-mode: vertical-lr; direction: rtl; }
.ns-ode .ns-reading { width: auto; bottom: auto; color: #f59b9b; white-space: nowrap; }
.ns-ode .ns-time .ns-slider { display: block; }
.ns-ode .ns-time .ns-slider span { position: absolute; left: -22px; top: 13px; min-width: 0; }
.ns-ode .ns-slider output { display: none; }
.ns-time input, .ns-ode .ns-initial input { appearance: none; background: transparent; border: 0; padding: 0; color: #76b8f5; cursor: pointer; }
.ns-ode .ns-initial input { color: #f2ae7c; }
.ns-time input::-webkit-slider-runnable-track, .ns-ode .ns-initial input::-webkit-slider-runnable-track { width: 100%; height: 2px; background: #566472; border-radius: 1px; }
.ns-time input::-webkit-slider-thumb, .ns-ode .ns-initial input::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; margin-top: -6px; border: 0; border-radius: 50%; background: currentColor; }
.ns-ode .ns-initial input::-webkit-slider-runnable-track { width: 2px; height: 100%; }
.ns-ode .ns-initial input::-webkit-slider-thumb { margin: 0 0 0 -6px; }
.ns-time input::-moz-range-track, .ns-ode .ns-initial input::-moz-range-track { width: 100%; height: 2px; background: #566472; border-radius: 1px; }
.ns-time input::-moz-range-thumb, .ns-ode .ns-initial input::-moz-range-thumb { width: 14px; height: 14px; border: 0; border-radius: 50%; background: currentColor; }
.ns-ode .ns-initial input::-moz-range-track { width: 2px; height: 100%; }
.ns-time input::-moz-range-progress, .ns-ode .ns-initial input::-moz-range-progress { background: transparent; }
.ns-heat .ns-reading { width: max-content; bottom: auto; padding: 3px 6px; border-radius: 3px; background: #090d13d9; color: #dce5ee; }
.ns-heat .ns-time, .ns-vortex .ns-time { bottom: 112px; }
`;
