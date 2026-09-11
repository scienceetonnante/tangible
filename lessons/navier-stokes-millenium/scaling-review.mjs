// Review the built, narrated lesson at matching times in Chromium and WebKit.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium, webkit } from "@playwright/test";

const url = process.argv.find(arg => arg.startsWith("http")) ?? "http://127.0.0.1:4185";
const tracks = JSON.parse(await readFile(new URL("./build/lesson/tracks.json", import.meta.url), "utf8"));
const output = new URL("./build/scaling-review/", import.meta.url);
await mkdir(output, { recursive: true });
const scenes = tracks.tracks.scene.slice(1).map(entry => ({ id: entry.v, time: entry.t + 6.5 }));
const windows = [[1280, 800], [2560, 1440], [3840, 2160], [1024, 768], [667, 375], [844, 390], [896, 414]];
const results = [], errors = [];

for (const [name, engine] of [["chromium", chromium], ["webkit", webkit]]) {
  const browser = await engine.launch({ headless: false });
  try {
    const page = await browser.newPage();
    page.on("pageerror", error => errors.push(`${name}: ${error.message}`));
    await page.addInitScript(() => {
      for (const method of ["clearRect", "strokeRect", "arc", "fillText"]) {
        const original = CanvasRenderingContext2D.prototype[method];
        CanvasRenderingContext2D.prototype[method] = function (...args) {
          if (this.canvas.matches(".xv-player > canvas")) {
            if (method === "clearRect") window.__sceneDrawing = [];
            else (window.__sceneDrawing ??= []).push({ method, args, scale: this.getTransform().a, font: this.font });
          }
          return original.apply(this, args);
        };
      }
    });
    await page.goto(url);
    await page.getByRole("button", { name: "Start lesson", exact: true }).click();
    await page.waitForFunction(() => window.__player.clock.playing);
    await page.evaluate(() => window.__player.clock.pause());
    await page.getByRole("button", { name: "Show captions", exact: true }).click();
    const seek = async time => {
      await page.evaluate(time => {
        window.__player.clock.pause();
        window.__player.clock.seek(time);
        window.__player.driver.tick();
      }, time);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    };

    const reference = new Map();
    for (const [width, height] of windows) {
      await page.setViewportSize({ width, height });
      for (const scene of scenes) {
        await seek(scene.time);
        const measured = await page.evaluate(() => {
          const player = document.querySelector(".xv-player"), canvas = player.querySelector("canvas");
          const board = document.querySelector(".xv-board"), captions = document.querySelector(".xv-captions");
          const bounds = element => element.getBoundingClientRect().toJSON();
          return {
            player: bounds(player), canvas: { width: canvas.width, displayWidth: bounds(canvas).width },
            scale: Number(player.style.zoom), density: devicePixelRatio,
            fields: bounds(document.querySelector(".ns-fields")), time: bounds(document.querySelector(".ns-time")),
            board: bounds(board), captions: bounds(captions), chrome: bounds(document.querySelector(".xv-chrome")),
            boardOverflow: Math.max(board.scrollWidth - board.clientWidth, board.scrollHeight - board.clientHeight),
            controls: [...document.querySelectorAll(".ns-scene input[type=range], .ns-scene fieldset label")].map(bounds),
            equations: document.querySelectorAll(".katex-error").length,
            drawing: window.__sceneDrawing,
          };
        });
        const overlaps = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        const label = `${name} ${scene.id} ${width}×${height}`;
        assert.equal(measured.equations, 0, `${label}: invalid equation`);
        assert.ok(measured.boardOverflow <= 2, `${label}: board overflow`);
        assert.ok(!overlaps(measured.time, measured.captions), `${label}: captions overlap the time control`);
        assert.ok(!overlaps(measured.fields, measured.board), `${label}: controls overlap the board`);
        assert.ok(measured.captions.bottom <= measured.chrome.top + 1, `${label}: captions overlap playback controls`);
        for (const control of measured.controls) assert.ok(control.height >= 43.9 && control.width >= 43.9, `${label}: small touch target`);
        assert.ok(Math.abs(measured.canvas.width / measured.canvas.displayWidth - measured.density) < 0.01, `${label}: canvas density`);
        if (width >= 1280) {
          assert.ok(Math.abs(measured.scale - width / 1280) < 0.01, `${label}: proportional scale`);
          const plots = measured.drawing.filter(item => item.method === "strokeRect");
          if (width === 1280) reference.set(scene.id, plots);
          else assert.deepEqual(plots.map(item => item.args.map(value => Math.round(value))), reference.get(scene.id).map(item => item.args.map(value => Math.round(value))), `${label}: inset proportions changed`);
          assert.ok(measured.drawing.every(item => Math.abs(item.scale - measured.scale * measured.density) < 0.01), `${label}: canvas and HTML scales differ`);
        } else assert.equal(measured.scale, 1, `${label}: small-screen controls were shrunk`);
        const image = new URL(`${name}-${scene.id}-${width}.png`, output);
        await page.screenshot({ path: image.pathname });
        results.push({ browser: name, scene: scene.id, width, height, scale: measured.scale, boardOverflow: measured.boardOverflow });
      }
    }

    // Exercise authored canvas interactions and native controls at twice the reference size.
    await page.setViewportSize({ width: 2560, height: 1440 });
    await seek(scenes.find(scene => scene.id === "vortex").time);
    const player = await page.locator(".xv-player").boundingBox();
    const yaw = await page.evaluate(() => window.__player.store.plain["vortex.yaw"]);
    await page.mouse.move(player.x + player.width * 0.35, player.y + player.height * 0.4);
    await page.mouse.down();
    await page.mouse.move(player.x + player.width * 0.4, player.y + player.height * 0.43, { steps: 5 });
    await page.mouse.up();
    await page.waitForFunction(yaw => window.__player.store.plain["vortex.yaw"] !== yaw, yaw);
    const viscosity = page.locator('input[data-param="viscosity"]');
    const before = Number(await viscosity.inputValue());
    await viscosity.focus(); await page.keyboard.press("ArrowRight");
    assert.ok(Number(await viscosity.inputValue()) > before, `${name}: keyboard slider`);

    await seek(scenes.find(scene => scene.id === "ode").time);
    const zoom = await page.evaluate(() => window.__player.store.plain["ode.zoom"]);
    await page.mouse.move(player.x + player.width * 0.4, player.y + player.height * 0.35);
    await page.mouse.wheel(0, -150);
    await page.waitForFunction(zoom => window.__player.store.plain["ode.zoom"] > zoom, zoom);
    const pan = await page.evaluate(() => window.__player.store.plain["ode.panT"]);
    await page.mouse.down(); await page.mouse.move(player.width * 0.45, player.height * 0.4, { steps: 5 }); await page.mouse.up();
    await page.waitForFunction(pan => window.__player.store.plain["ode.panT"] !== pan, pan);

    await seek(scenes.find(scene => scene.id === "heat").time);
    await page.getByRole("radio", { name: "4 pulsing sources" }).check();
    await page.waitForFunction(() => window.__player.store.plain["heat.source"] === "pulsing");
    await page.locator(".xv-play").click();
    await page.waitForFunction(() => window.__player.clock.playing);
    await page.locator(".xv-play").click();
    await page.waitForFunction(() => !window.__player.clock.playing);
    console.log(`${name}: ${scenes.length * windows.length} scene/size comparisons and scaled interactions passed.`);
  } finally {
    await browser.close();
  }
}

await writeFile(new URL("results.json", output), JSON.stringify({ results, errors }, null, 2));
assert.deepEqual(errors, []);
console.log(`Screenshots and measurements: ${output.pathname}`);
