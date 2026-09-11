// Generate a silent, separate scene review using the real multi-scene player.
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { serveFromDir } from "../../packages/cli/dist/static-server.js";

const lesson = dirname(fileURLToPath(import.meta.url)), repo = resolve(lesson, "../..");
const source = join(lesson, "build/review-source"), site = join(lesson, "build/review");
await mkdir(source, { recursive: true }); await mkdir(site, { recursive: true });
const manifest = await readFile(join(lesson, "lesson.yaml"), "utf8");
await writeFile(join(source, "lesson.yaml"), manifest.replaceAll("./scenes/", "../../scenes/"));
await writeFile(join(source, "script.md"), String.raw`
@scene(vortex)
@chapter(Introduction)
@board(vortex-width: $q' = 4\nu - s q$)
@board(vortex-radius: $R = \sqrt q$)
Vortex stretching.
@pause(prompt: "Explore the scene.")

@scene(ode)
@chapter(ODEs)
@clear(board)
@board(ode-law: $\cfrac{dx}{dt} = f(x)$)
@board(ode-initial: $x(0) = x_0$)
Ordinary differential equations.
@pause(prompt: "Explore the scene.")

@scene(gravity)
@chapter(Gravity)
@clear(board)
@board(gravity-law: $F = \cfrac{Gm_1m_2}{r^2}$)
@board(gravity-units: $G=m_1=m_2=1$)
Newtonian gravity.
@pause(prompt: "Explore the scene.")

@scene(heat)
@chapter(Heat)
@clear(board)
@board(heat-law: $\partial_t T = \kappa\Delta T + S$)
@board(heat-domain: $x,y\in\mathbb R/(2\pi\mathbb Z)$)
Periodic heat flow.
@pause(prompt: "Explore the scene.")

@scene(vortex)
@chapter(Vortex)
@clear(board)
@board(vortex-width: $q' = 4\nu - s q$)
@board(vortex-radius: $R = \sqrt q$)
Vortex stretching.
@pause(prompt: "Explore the scene.")
`);
execFileSync(process.execPath, [join(repo, "packages/cli/dist/index.js"), "build", "--silent", "--lesson", source], { cwd: repo, stdio: "inherit" });
const compiled = join(source, "build/lesson"), tracks = JSON.parse(await readFile(join(compiled, "tracks.json"), "utf8"));
for (const file of ["tracks.json", "captions.vtt", ...tracks.audio.src]) await cp(join(compiled, file), join(site, file));
const require = createRequire(join(repo, "packages/cli/package.json")), playerPath = require.resolve("@tangible/player");
const katex = createRequire(playerPath).resolve("katex/dist/katex.min.css");
await cp(katex, join(site, "katex.css")); await cp(join(dirname(katex), "fonts"), join(site, "fonts"), { recursive: true });
await build({
  stdin: { resolveDir: lesson, loader: "ts", contents: `
    import { Player, PLAYER_CSS } from "@tangible/player";
    import { scene as ode } from "./scenes/ode.ts";
    import { scene as gravity } from "./scenes/gravity.ts";
    import { scene as heat } from "./scenes/heat.ts";
    import { scene as vortex } from "./scenes/vortex.ts";
    const tracks = await (await fetch("tracks.json")).json();
    const style = document.createElement("style"); style.textContent = PLAYER_CSS; document.head.append(style);
    const player = new Player({ mount: document.querySelector("#app"), scenes: {ode, gravity, heat, vortex}, initialScene: "vortex", tracks, audioSrc: tracks.audio.src, captionsVtt: await (await fetch("captions.vtt")).text() });
    window.__player = player; player.start();
    for (const chapter of tracks.chapters) {
      const button = document.createElement("button"); button.textContent = chapter.title;
      button.addEventListener("click", () => { player.clock.pause(); player.clock.seek(chapter.t + 0.001); player.driver.tick(); });
      document.querySelector("nav").append(button);
    }
  ` },
  outfile: join(site, "review.js"), bundle: true, format: "esm", platform: "browser",
  alias: { "@tangible/player": playerPath, "@tangible/core": require.resolve("@tangible/core") }, logLevel: "silent",
});
await writeFile(join(site, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Navier–Stokes scene review</title><link rel="stylesheet" href="katex.css"><style>body{margin:0;background:#090d13;color:#dce5ee;font-family:system-ui}nav{display:flex;justify-content:center;gap:8px;min-height:44px}nav button{font:13px system-ui;color:inherit;background:transparent;border:0;min-height:44px;padding:0 12px;cursor:pointer}nav button:hover,nav button:focus-visible{background:#25303d}#app .xv-shell{width:min(100%,calc(177.7778dvh - 79px))}</style><nav aria-label="Scene review"></nav><main id="app"></main><script type="module" src="review.js"></script></html>`);
if (!process.argv.includes("--build-only")) {
  const port = Number(process.env.PORT ?? 4173);
  const server = createServer((req, res) => void serveFromDir(site, req, res));
  server.listen(port, "127.0.0.1", () => console.log(`Scene review: http://127.0.0.1:${port}`));
}
