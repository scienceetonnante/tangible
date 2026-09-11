import type { Schema } from "@tangible/core";
import type { SceneModule } from "@tangible/player";
import { heatGrid, sourcePulse, HEAT_DURATION, SOURCES, TAU, type Source } from "./heat-model.js";
import { arrow, clamp, COLORS, controls, dot, line, prepare, radios, scalar, choice } from "./shared.js";

export const schema: Schema = {
  source: choice("none", ["none", "static", "pulsing"], "heat sources on the periodic domain"),
  time: scalar(0, 0, HEAT_DURATION, "elapsed diffusion time"),
};

/** Fixed, symmetric color mapping: saturation is explicitly marked on the legend. */
export function heatColor(value: number): [number, number, number] {
  const low = [62, 132, 218], middle = [22, 29, 41], high = [237, 107, 82];
  const end = value < 0 ? low : high, mix = clamp(Math.abs(value), 0, 1);
  return middle.map((v, i) => Math.round(v + (end[i]! - v) * mix)) as [number, number, number];
}

export const scene: SceneModule = {
  schema,
  create(ctx) {
    const g = ctx.canvas.getContext("2d")!, size = 96;
    const heatmap = document.createElement("canvas"); heatmap.width = size; heatmap.height = size;
    const imageContext = heatmap.getContext("2d")!, pixels = imageContext.createImageData(size, size);
    const ui = controls(ctx, "Temperature on a square with opposite edges identified. Blue is cold and red is hot. Source markers alternate between red plus signs for heating and blue minus signs for cooling. Choose no source, a static heater, or four pulsing sources. The scale is fixed between −1 and +1; the minimum and maximum report temperatures beyond it. Time can be moved in either direction.",
      radios("source", "Heat sources", [["none", "No source"], ["static", "Static source"], ["pulsing", "4 pulsing sources"]]), "", HEAT_DURATION);
    let key = "", min = 0, max = 0;
    return {
      render(state) {
        const b = prepare(ctx, g), time = Number(state.time), source = state.source as Source, nextKey = `${time}:${source}`;
        if (key !== nextKey) {
          const values = heatGrid(time, source, size); min = Infinity; max = -Infinity;
          values.forEach((value, i) => {
            min = Math.min(min, value); max = Math.max(max, value);
            pixels.data.set([...heatColor(value), 255], i * 4);
          });
          imageContext.putImageData(pixels, 0, 0); key = nextKey;
        }
        const side = Math.min(b.right - b.left - 60, b.bottom - b.top - 20), x = (b.left + b.right - side) / 2, y = b.top;
        g.imageSmoothingEnabled = true; g.drawImage(heatmap, x, y, side, side);
        g.strokeStyle = COLORS.grid; g.lineWidth = 0.5;
        for (let i = 0; i <= 16; i++) {
          const offset = i * side / 16;
          g.beginPath(); g.moveTo(x + offset, y); g.lineTo(x + offset, y + side); g.moveTo(x, y + offset); g.lineTo(x + side, y + offset); g.stroke();
        }
        g.strokeStyle = COLORS.muted; g.lineWidth = 1;
        // Matching edge arrows indicate the two periodic identifications.
        for (const edgeY of [y - 7, y + side + 7]) arrow(g, x + side * 0.4, edgeY, x + side * 0.6, edgeY, 4);
        for (const edgeX of [x - 7, x + side + 7]) arrow(g, edgeX, y + side * 0.6, edgeX, y + side * 0.4, 4);
        if (source !== "none") SOURCES.slice(0, source === "static" ? 1 : 4).forEach(([sx, sy], i) => {
          const pulse = source === "static" ? 1 : sourcePulse(time, i), intensity = Math.abs(pulse);
          const px = x + sx! / TAU * side, py = y + sy! / TAU * side;
          g.fillStyle = pulse >= 0 ? "#ff493d" : "#3988f5"; g.globalAlpha = 0.08 + 0.2 * intensity; dot(g, px, py, 11);
          g.globalAlpha = 0.2 + 0.8 * intensity; dot(g, px, py, 7);
          g.strokeStyle = pulse >= 0 ? "#ffd0c4" : "#c4dfff"; g.lineWidth = 1.5; g.stroke();
          g.strokeStyle = "#ffffff"; line(g, px - 3, py, px + 3, py);
          if (pulse >= 0) line(g, px, py - 3, px, py + 3);
          g.globalAlpha = 1;
        });
        const barX = x + side + 27;
        for (let i = 0; i < 100; i++) { g.fillStyle = `rgb(${heatColor(1 - i / 50).join(",")})`; g.fillRect(barX, y + i / 100 * side, 6, side / 100 + 1); }
        g.fillStyle = COLORS.muted; g.font = "12px system-ui";
        g.fillText(max > 1 ? "≥1" : "+1", barX + 11, y + 10); g.fillText("0", barX + 11, y + side / 2 + 4); g.fillText(min < -1 ? "≤−1" : "−1", barX + 11, y + side);
        ui.render(state, `min = ${min.toFixed(2)}   max = ${max.toFixed(2)}${max > 1 || min < -1 ? " · Colors saturate outside [−1, 1]." : ""}`);
      },
      handles: () => [],
      dispose: () => ui.dispose(),
    };
  },
};
