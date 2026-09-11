# Review the narrated choreography

The author's current script now has scene switches, parameter movements, board
equations, and two silent exploration pauses. The board contains equations only.
The ODE narration spells out mathematical expressions for TTS, while its board
retains the mathematical notation. The heat narration uses the −20 to +20 °C
example for diffusion alone, distinguishes heating beyond the initial range
from blow-up, and states the bounded-source condition. Other spoken passages
are preserved.
Double-bracket hints remain beside the cues for review. The
vortex radius hint now uses the model's actual diffusion coefficient, `4ν`.

Build and review the complete lesson from the repository root:

```bash
pnpm lesson check --lesson lessons/navier-stokes-millenium
pnpm lesson preview --silent --lesson lessons/navier-stokes-millenium
```

The current ODE review uses silent audio. Use `--offline` in place of `--silent`
for a later review of the revised pronunciation with the local voice.

The local Supertonic narration uses `offlineTts.speed: 1.2`, requesting speech
20 percent faster than the default. Cue durations follow this draft voice and
will need another timing pass if the voice or speed changes. Use `--silent` for
a structural check without a voice download. No production voice or assistant
is configured yet.

The five chapters make the following comparisons:

- The introduction advances vortex time at maximum stretching and minimum
  viscosity while the camera rotates. Simulation time advances at about 2.4
  units per second of narration, so the vortex spins throughout the passage.
  The board stays empty.
- The ODE chapter draws exponential growth, varies `x₀` from 0.5 to 4 and back,
  then compares quadratic blow-up with the threshold at 1. A faint curve shows
  the full solution in the visible range; the bright curve reaches only as far
  as the selected time. A silent pause invites
  the learner to compare initial values below, at, and above that threshold.
- Gravity compares an elliptical orbit, a circular orbit, escape, and collision
  from rest. A silent pause allows exploration before the collision example.
  The later discussion replays the approach to collision, then returns to an
  orbit during the transition to PDEs.
- Heat advances slowly while periodic boundaries are explained, then restarts
  the diffusion example. It repeats diffusion alongside the maximum principle,
  and compares a static heater with four sources that alternate between heating
  and cooling. Each source comparison
  starts again from the same initial temperature field.
- The final vortex chapter introduces the force terms, shows diffusion without
  stretching, and then adds stretching. The radius and vorticity charts show the
  approach to equilibrium. Viscosity is lowered before stretching is increased.
  Time and camera movement continue through the longer explanations and ending.
  These sliders compare separate constant-parameter solutions. They do not
  impose a time-dependent forcing history on one evolving fluid.

The final feedback equations remain a hypothetical scalar model, as recorded
in the script's unspoken author notes. For the displayed model's
normalization, `ωmax = 2/R²` gives `ωmax′ = sωmax − 2νωmax²`. Substituting
`s = cωmax` gives the quadratic ODE `ωmax′ = (c − 2ν)ωmax²`, which blows up
for `c > 2ν` and positive initial vorticity. The scene stays on the finite,
constant-strain comparison while these equations are shown. A separate
interactive feedback model has not been implemented.

## Questions about the argument for a later narration pass

The transition from the scalar feedback model to the Millennium problem needs
care. A prescribed feedback law does not establish a singularity with the
initial data, forces, and spatial conditions required by the
[official problem statement](https://www.claymath.org/wp-content/uploads/2022/06/navierstokes.pdf).
The present Gaussian vortex has infinite whole-space energy and is not spatially
periodic. It illustrates a mechanism, rather than a solution to that problem.
The spoken claims about an actual construction should be connected to the
specific proposed proof before they are finalized.

With sources, the heat equation need not remain within its initial temperature
range. The board instead shows the estimate
`‖T(t)‖∞ ≤ ‖T₀‖∞ + ∫₀ᵗ ‖S(τ)‖∞ dτ` on the periodic domain. This excludes
finite-time blow-up when the integral is finite, while allowing temperature to
grow without bound as time tends to infinity. There is currently one initial
temperature pattern; the reference to other initial conditions is an argument
from the maximum principle, not an interactive comparison.

The opening claim about an OpenAI proposal still needs its source. The
reference to a chat box also anticipates an assistant that is not yet configured.
Both remain unchanged in the spoken draft.

## Review the four scenes independently

Run the separate, silent review from the repository root:

```bash
pnpm exec node lessons/navier-stokes-millenium/review.mjs
```

Open <http://127.0.0.1:4173>. The buttons above the player visit the introduction,
ODEs, gravity, heat, and vortex, using the framework's actual scene switches.
The equations in this separate review are sample board items for checking the
layout; the complete choreography is in `script.md`. Each scene has a time slider, without a separate Play
button. The player's lower playback controls advance the short review sequence.

The review generator writes only inside the ignored `build/` directory. It
does not synthesize a real voice or modify the author's script. Restart it after
editing a scene. Set `PORT` to use another port, or pass `--build-only` to
generate the review without starting a server.

If pnpm tries to reinstall the existing dependencies before running a command,
use `pnpm --config.verifyDepsBeforeRun=false` in place of `pnpm`. This allows
review with the already installed dependencies without changing the lockfile.

For the usual framework development loop, select one scene:

```bash
pnpm lesson ref --lesson lessons/navier-stokes-millenium
pnpm lesson scene --lesson lessons/navier-stokes-millenium --scene heat
```

Use `ode`, `gravity`, `heat`, or `vortex` as the scene id. This standalone preview
rebuilds scene edits automatically and leaves the equation board area empty.

## What to try

- In the ODE view, compare the three right-hand sides, then move the initial
  value through 1 for `x(x−1)`. The vertical x₀ slider spans 0 to 8 beside the
  y-axis, and the time slider spans 0 to 5 across the chart width. Both use a
  small disk on a thin line, with no numeric value beside the slider. The
  orange x₀ label sits below its slider. A light-red dashed line marks a finite
  blow-up time, with the matching T value beside its top. The label moves just
  above the chart when needed to avoid the equation choices.
  The equation choices form a column inside the chart's upper-right corner.
  The narration keeps the default chart scale, matching the slider ranges.
  Changing either x₀ or the equation resets time to zero. Panning
  and zooming preserve the selected time. Move time backwards after a blow-up.
  Drag the graph to pan and use the mouse wheel to zoom. A focused graph also
  accepts arrow keys, plus, minus, and Home. Home resets the view; there is no
  separate reset-view button.
- In gravity, move time through the default elliptical orbit, then set both
  speed sliders to zero and move time through collision. The default velocities are equal
  and opposite, so the center of mass stays fixed. Drag either initial-velocity
  arrow, or change its speed
  and angle with the sliders. The camera fits the trajectory already drawn.
  A sparse field of gray dots marks fixed positions in the scene. The dots
  move with the same camera projection as the bodies, making zooming and
  recentering visible. Their varied brightness and small screen sizes remain
  fixed; moving time backward restores the same pattern. These visual
  reference points do not participate in the gravitational calculation.
  The velocity arrows have plain arrowheads and retain their draggable tips.
  There is no scale bar or numeric force readout. The square force inset sits
  just above the time slider and omits the upper y-axis number.
- In heat, compare diffusion alone, a static source, and four pulsing sources.
  The rectangular domain has 24 columns and 16 rows of square cells, without
  edge arrows. The hot region near the left edge continues on the right edge.
  The time slider sits lower to allow a taller field. The color scale stays
  fixed from −20 to +20 °C, with very light gray at zero, deep blue for cold,
  and dark red for hot. The initial field has two broad hot patches, near the
  left edge and in the upper right, reaching about +20 °C. A broad cold patch
  below them reaches about −10 °C. There is no minimum/maximum readout. Inequality
  signs on the legend indicate when temperatures exceed the color limits.
  Red plus markers add heat and blue minus markers remove
  it. Their brightness follows the absolute source strength. These sources
  change temperature; they do not hold it at a prescribed value. Time reaches
  36 units, enough to follow nine complete pulse cycles.
- In the vortex, compare zero stretching with positive stretching. Change
  viscosity and move time both ways. Drag the view to rotate it, or focus the
  canvas and use the arrow keys. Home resets the camera; there is no reset-view
  button or separate radius/vorticity readout. Square inset charts at the lower
  left and right show the core radius and peak vorticity over time. They sit
  just above the lowered time slider, and the vortex uses a taller drawing
  area. This layout also applies to the intro, which uses the same scene.
  Time reaches 120 units. The charts begin with a 12-unit time axis and extend
  it in 12-unit steps as the simulation continues. The vertical axes snap
  between preset ranges: 0–2, 0–5, and 0–10 for radius, and 0–10, 0–20, 0–40,
  and 0–80 for vorticity. Each chart uses the smallest range that contains its
  solution over the full time window with 10% headroom. Small parameter
  changes leave the axes fixed until a preset boundary is crossed. The range
  depends only on the current parameters and time window, so seeking or
  returning to the same settings restores the same axes. Dashed lines mark the
  limiting values when those values lie within the plotted range. The camera
  can make several complete turns without reversing at the angle boundary.

The scenes share one dark palette, a 16:9 player, a time slider near the bottom,
and a fixed equation board on the right. No scene draws its own title or board.
Every scene's time slider uses a 2-pixel line and a 14-pixel round blue thumb,
with a 44-pixel-tall input area for touch interaction.
The ODE blow-up time
follows its dashed line in the chart. The drawing reserves space
for both controls and up to three caption lines, which can use the full width.
On short screens, the physical scenes' main controls move below the board to
give the drawing more height. The ODE initial-value slider remains beside its
axis and its equation choices remain inside the chart at all sizes.
The physical controls have shared ownership. Camera controls have viewer
ownership. Rendering uses only current parameter values; there is no independent
simulation clock. Leaving a scene disposes its listeners.

The canvases have accessible descriptions. Every scientific control also has
a native HTML control, and camera interactions have keyboard equivalents. The
geometric plots themselves do not yet provide a complete screen-reader data
table. The player asks phone visitors to use landscape orientation.

## Mathematical scope

The ODE solutions are evaluated analytically, with nonnegative initial values
between 0 and 8. The positive branches stop at their first singularity. The
solution for `x(x−1)` is `x₀/[x₀+(1−x₀)eᵗ]`; the equilibria at 0 and 1 remain
exact. The script demonstrates strictly positive initial values except for
the explicit zero solution of the quadratic equation.

Gravity uses equal point masses, `G = m₁ = m₂ = 1`, and initial separation 2.
The universal Kepler equation handles elliptical, parabolic, and hyperbolic
motion. The default speeds are 0.4, with directions 250° and 70°. Their sum is
zero, so the center of mass stays at the origin while the separation varies.
Editing the velocities independently can give the center of mass a velocity. Radial
trajectories end at their first collision; relative transverse speeds below
`10⁻¹²` are treated as zero to accommodate trigonometric roundoff. No force
softening or continuation through collision is used. The lower-right Force inset
keeps a fixed vertical range of 0 to 2 internally, without displaying the upper
number or a numeric force readout. An upward arrow indicates larger values.
The colored disks are markers for point masses.

For release from rest at separation `r₀`, the board gives
`T = (π/2) √[r₀³ / (2G(m₁ + m₂))]`. The scene's values give
`T = π/√2 ≈ 2.221`. The general expression appears as the masses fall; the
numerical specialization remains through the collision discussion and clears
before the orbit resumes. Displayed fractions use `\cfrac` throughout the lesson.
On short screens, stacked equations use tighter spacing to fit these fractions.

Heat evolves on `[0,3π) × [0,2π)` with diffusivity 0.18 and periodic boundaries
in both directions. Each initial patch is a product of
`[(1+cos(2(x−a)/3))/2]⁴` and `[(1+cos(y−b))/2]²`. These patches are about
40–50% wider than the source profiles, which use powers 9 and 4 respectively.
The source profiles have equal peak curvature in both directions.
All these functions have finite Fourier series. The two hot patches have
amplitude +1 each and the cold patch has amplitude −0.5 model units,
or +20 and −10 °C. Their combined amplitudes give a positive initial spatial mean,
which diffusion preserves. Each Fourier coefficient is evolved by its exact
exponential decay and the analytic convolution with its source. The static
source has strength 0.7; each pulsing source has strength
`0.7 sin(πt/2+φ)`, with four equally spaced phases. Each source ranges from
−0.7 to +0.7. Their combined spatial integral is zero at every time, so these
four sources preserve the mean temperature. The static heater still increases
the mean because the periodic domain has no heat sink. The
model is directly evaluable at any space-time point, without a saved frame
history. The 144×96 sampling grid has equal spatial spacing in both directions.
It contains six samples per displayed cell along each axis. See
[MIT's periodic Fourier PDE examples](https://math.mit.edu/classes/18.336/index.html).

The wider domain is fixed independently of the viewport. The Fourier decay
rates use the physical wave numbers `(2k/3, l)`, so diffusion remains isotropic.
The view fits the domain with equal horizontal and vertical scale; resizing
does not change the solution or stretch the cells.
One model temperature unit corresponds to 20 °C on the legend. The fixed color
mapping spans model values −1 to +1 and uses very light gray (`#f2f2f2`) at zero.
Temperatures outside this interval retain the endpoint colors, with inequality
signs on the legend marking saturation. The scene has no minimum/maximum readout.

The vortex adapts the constant-strain Gaussian model in
`~/code/navier-stokes-blowup/src/models/gaussianVortex.ts`. It uses initial
radius 1, circulation `Γ = 2π`, positive viscosity, and prescribed axial strain
`s`. Its squared width satisfies `q′ = 4ν − sq`. For positive strain, its
equilibrium is `q = 4ν/s`. This comparison flow illustrates stretching and
viscous balance; its infinite whole-space kinetic energy excludes it from the
finite-energy Millennium problem. It is not a blow-up construction. See
[the Burgers vortex in David Tong's fluid mechanics notes](https://www.damtp.cam.ac.uk/user/tong/fluids/fluids.pdf).

The blue curves are instantaneous streamlines. Orange tracers have exact
radial and axial motion, with Simpson quadrature for angular motion. Tracers
leaving the axial crop are replaced at deterministic times. Pale rings mark
the Gaussian core radius within a fixed axial crop; they are not material
loops. The projection is orthographic, with camera rotation performed on the
three-dimensional coordinates before drawing to the canvas.

## Validation

All four scenes use a 1280 × 720 reference composition through the player's
`designSize` option. Larger players enlarge the canvas marks, equations,
controls, captions, and inset graphs together. Below the reference size, the
existing compact layouts retain their text sizes and 44-pixel touch targets.
The shared drawing layout uses `ctx.size()` so HTML positions and canvas
coordinates remain aligned at every display density.

To repeat the scaling review, build and serve the lesson, then run the review
script from another terminal:

```bash
pnpm lesson build --offline --bundle --lesson lessons/navier-stokes-millenium
pnpm lesson serve --lesson lessons/navier-stokes-millenium --port 4185
# In another terminal:
node lessons/navier-stokes-millenium/scaling-review.mjs
```

The script opens Chromium and WebKit and checks matching narrated states at
1280 × 800, 2560 × 1440, 3840 × 2160, 1024 × 768, 667 × 375, 844 × 390,
and 896 × 414. It checks inset proportions, canvas resolution, equation fit,
caption clearance, touch targets, camera dragging, ODE panning and zooming,
native controls, and pause/resume. All 56 scene/size comparisons passed.
Screenshots and measurements go to `build/scaling-review/`.

The local narration build currently reports one overlapping gravity time cue
at line 84 of `script.md`; the scaling change does not alter narration or cues.

```bash
pnpm exec vitest run lessons/navier-stokes-millenium/scenes/models.test.ts
pnpm exec tsc -p lessons/navier-stokes-millenium/tsconfig.json
pnpm exec eslint lessons/navier-stokes-millenium
pnpm lesson check --lesson lessons/navier-stokes-millenium
```

The model tests cover the ODE residuals and singularities, Kepler conservation
laws and collision time, the heat PDE and periodicity, preservation of unforced
temperature bounds, accumulation of the mean under static heating, signed
source phases, conservation of the mean under the four pulses, equal spatial
sample spacing and source-peak curvature on the wider domain, incompressibility,
and vortex particle advection through 120 time units. Reversing evaluation order checks that heat and
vortex states do not depend on previously displayed frames.

Chromium and WebKit checks cover scene selection, repeated switches, keyboard
camera controls, ODE parameter resets, and backwards time changes. Both
browsers were checked at 1280×800, 1024×768, 667×375, 844×390, and 896×414.
Mouse dragging and wheel zoom passed in both browsers. A touch-enabled
844×390 browser at device scale 2 also passed radio-button and time-slider
checks. The full draft builds as a silent bundle.
The board keeps identical bounds between scenes at each size. The sampled
equations fit, and controls have 44-pixel touch targets without overlapping the
board. Review screenshots are generated in `build/` and are not committed.
The choreographed silent bundle was also checked in Chromium at those five
sizes with captions enabled. Its equations fit without board scrolling, and
the longer captions stay clear of the time slider and numerical readouts.
The spoken words and punctuation were compared with the author's input using
the script parser. All 23 model tests, lesson TypeScript and lint checks, and
`lesson check` pass. Production-voice timing and human review of the teaching
argument remain pending.

The current local narration lasts about 7 minutes 21 seconds at speed 1.2.
The updated bundle passed Chromium and WebKit checks at all five sizes with
captions enabled. Pixel checks distinguish the faint full ODE curve from its
bright prefix. The longer time controls, signed source markers, audio playback,
seeking, and pause/resume also passed. The build has no overlapping-cue warnings.
The wider heat scene passed checks in both browsers at all five sizes for
square cells, source positions, the Celsius legend, and
caption clearance around the lower slider.
