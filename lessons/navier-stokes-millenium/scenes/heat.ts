import type { Schema } from "@tangible/core";
import type { SceneModule } from "@tangible/player";
import { heatGrid, sourcePulse, DOMAIN_WIDTH, DOMAIN_HEIGHT, GRID_COLUMNS, GRID_ROWS, HEAT_DURATION, SOURCES, type Source } from "./heat-model.js";
import { clamp, COLORS, controls, DESIGN_SIZE, dot, line, prepare, radios, scalar, choice } from "./shared.js";

const CELSIUS_PER_UNIT = 20;

function temperatureLabel(value: number): string {
  const degrees = Math.round(value * CELSIUS_PER_UNIT * 10) / 10;
  return `${degrees.toFixed(1)} °C`;
}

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
  designSize: DESIGN_SIZE,
  create(ctx) {
    const g = ctx.canvas.getContext("2d")!;
    const heatmap = document.createElement("canvas"); heatmap.width = GRID_COLUMNS; heatmap.height = GRID_ROWS;
    const imageContext = heatmap.getContext("2d")!, pixels = imageContext.createImageData(GRID_COLUMNS, GRID_ROWS);
    const ui = controls(ctx, "Temperature on a rectangle with opposite edges identified. Blue is cold and red is hot. Source markers alternate between red plus signs for heating and blue minus signs for cooling. Choose no source, a static heater, or four pulsing sources. Displayed temperatures are in degrees Celsius. The color scale is fixed between −20 and +20 degrees; the minimum and maximum report temperatures beyond it. Time can be moved in either direction.",
      radios("source", "Heat sources", [["none", "No source"], ["static", "Static source"], ["pulsing", "4 pulsing sources"]]), "", HEAT_DURATION);
    ui.root.classList.add("ns-heat");
    const reading = ui.root.querySelector<HTMLOutputElement>(".ns-reading")!;
    let key = "", min = 0, max = 0;
    return {
      render(state) {
        const b = prepare(ctx, g), time = Number(state.time), source = state.source as Source, nextKey = `${time}:${source}`;
        if (key !== nextKey) {
          const values = heatGrid(time, source); min = Infinity; max = -Infinity;
          values.forEach((value, i) => {
            min = Math.min(min, value); max = Math.max(max, value);
            pixels.data.set([...heatColor(value), 255], i * 4);
          });
          imageContext.putImageData(pixels, 0, 0); key = nextKey;
        }
        const columns = 24, rows = 16;
        const cell = Math.min((b.right - b.left - 84) / columns, (b.height - 164 - b.top) / rows);
        const x = b.left, y = b.top, width = columns * cell, height = rows * cell;
        g.imageSmoothingEnabled = true; g.drawImage(heatmap, x, y, width, height);
        g.strokeStyle = COLORS.grid; g.lineWidth = 0.5;
        for (let i = 0; i <= columns; i++) line(g, x + i * cell, y, x + i * cell, y + height);
        for (let i = 0; i <= rows; i++) line(g, x, y + i * cell, x + width, y + i * cell);
        if (source !== "none") SOURCES.slice(0, source === "static" ? 1 : 4).forEach(([sx, sy], i) => {
          const pulse = source === "static" ? 1 : sourcePulse(time, i), intensity = Math.abs(pulse);
          const px = x + sx! / DOMAIN_WIDTH * width, py = y + sy! / DOMAIN_HEIGHT * height;
          g.fillStyle = pulse >= 0 ? "#ff493d" : "#3988f5"; g.globalAlpha = 0.08 + 0.2 * intensity; dot(g, px, py, 11);
          g.globalAlpha = 0.2 + 0.8 * intensity; dot(g, px, py, 7);
          g.strokeStyle = pulse >= 0 ? "#ffd0c4" : "#c4dfff"; g.lineWidth = 1.5; g.stroke();
          g.strokeStyle = "#ffffff"; line(g, px - 3, py, px + 3, py);
          if (pulse >= 0) line(g, px, py - 3, px, py + 3);
          g.globalAlpha = 1;
        });
        const barX = x + width + 18;
        for (let i = 0; i < 100; i++) { g.fillStyle = `rgb(${heatColor(1 - 2 * i / 99).join(",")})`; g.fillRect(barX, y + i / 100 * height, 6, height / 100 + 1); }
        g.fillStyle = COLORS.muted; g.font = "12px system-ui";
        g.fillText(max > 1 ? "≥20 °C" : "+20 °C", barX + 11, y + 10);
        g.fillText("0 °C", barX + 11, y + height / 2 + 4);
        g.fillText(min < -1 ? "≤−20 °C" : "−20 °C", barX + 11, y + height);
        reading.style.left = `${x + 7}px`; reading.style.top = `${y + 7}px`; reading.style.maxWidth = `${width - 28}px`;
        ui.render(state, `min = ${temperatureLabel(min)} · max = ${temperatureLabel(max)}`);
        reading.title = max > 1 || min < -1 ? "Colors saturate outside [−20, 20] °C." : "";
      },
      handles: () => [],
      dispose: () => ui.dispose(),
    };
  },
};
