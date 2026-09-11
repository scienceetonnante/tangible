# Review the four scenes

This lesson is at the scene-review stage. The four modules are registered in
`lesson.yaml`, with the vortex selected for the introduction. The author's
narration has not been choreographed. Its only edits repair the brackets around
the third and fourth scene hints.

Run the separate, silent review from the repository root:

```bash
pnpm exec node lessons/navier-stokes-millenium/review.mjs
```

Open <http://127.0.0.1:4173>. The buttons above the player visit the introduction,
ODEs, gravity, heat, and vortex, using the framework's actual scene switches.
The equations are sample board items for reviewing the layout. They are not
final narration cues. The simulation's Play button advances physical time;
the player's lower playback controls advance the short review sequence.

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
  value through 1 for `x(x−1)`. Move time backwards after a blow-up. Drag the
  graph to pan and use the mouse wheel to zoom. A focused graph also accepts
  arrow keys, plus, minus, and Home.
- In gravity, play the default circular orbit, then choose **At rest** and play
  through collision. Drag either initial-velocity arrow, or change its speed
  and angle with the sliders. The camera fits the trajectory already drawn;
  the small scale bar gives the current distance scale.
- In heat, compare diffusion alone, a static source, and four pulsing sources.
  The hot region near the left edge continues on the right edge. The color
  scale stays fixed; the numerical extrema reveal temperatures above its red
  saturation limit.
- In the vortex, compare zero stretching with positive stretching. Change
  viscosity and move time both ways. Drag the view to rotate it, or focus the
  canvas and use the arrow keys. Home resets the camera.

The scenes share one dark palette, a 16:9 player, the same control locations,
and a fixed equation board on the right. No scene draws its own title or board.
On short screens, the main controls move below the board to give the drawing
more height. This adaptation is shared by all four scenes.
The physical controls have shared ownership. Camera controls have viewer
ownership. Local simulation playback pauses narration and writes the `time`
parameter; rendering itself uses only current parameter values. Leaving a
scene disposes its listeners and animation request.

The canvases have accessible descriptions. Every scientific control also has
a native HTML control, and camera interactions have keyboard equivalents. The
geometric plots themselves do not yet provide a complete screen-reader data
table. The player asks phone visitors to use landscape orientation.

## Mathematical scope

The ODE solutions are evaluated analytically, with nonnegative initial values
between 0 and 2. The positive branches stop at their first singularity. The
solution for `x(x−1)` is `x₀/[x₀+(1−x₀)eᵗ]`; the equilibria at 0 and 1 remain
exact. The draft's reference to “above alpha” appears to mean “above 1” and is
left for the author to edit.

Gravity uses equal point masses, `G = m₁ = m₂ = 1`, and initial separation 2.
The universal Kepler equation handles elliptical, parabolic, and hyperbolic
motion. The center of mass translates with its initial velocity. Radial
trajectories end at their first collision; relative transverse speeds below
`10⁻¹²` are treated as zero to accommodate trigonometric roundoff. No force
softening or continuation through collision is used. The force chart has a
fixed vertical range of 0 to 2, with an upward arrow for larger values and a
numeric force readout. The colored disks are markers for point masses.

Heat evolves on `[0,2π)²` with diffusivity 0.18. Each hot or cold bump is a
product of `[(1+cos(x−a))/2]⁴` and `[(1+cos(y−b))/2]⁴`. These functions have
finite Fourier series. Each Fourier coefficient is evolved by its exact
exponential decay and the analytic convolution with its source. The static
source has strength 0.7; each pulsing source has strength
`0.35[1+sin(πt/2+φ)]`, with four equally spaced phases. The spatial mean grows
under positive heating because the periodic domain has no heat sink. The
model is directly evaluable at any space-time point, without a saved frame
history. The 96×96 grid is only a display sampling of the solution. See
[MIT's periodic Fourier PDE examples](https://math.mit.edu/classes/18.336/index.html).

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

The script's introductory claim about a proposed solution still needs its
source and a separate factual review before final narration.

## Validation

```bash
pnpm exec vitest run lessons/navier-stokes-millenium/scenes/models.test.ts
pnpm exec tsc -p lessons/navier-stokes-millenium/tsconfig.json
pnpm exec eslint lessons/navier-stokes-millenium
pnpm lesson check --lesson lessons/navier-stokes-millenium
```

The model tests cover the ODE residuals and singularities, Kepler conservation
laws and collision time, the heat PDE and periodicity, preservation of unforced
temperature bounds, accumulation of the forced spatial mean, incompressibility,
and vortex particle advection. Reversing evaluation order checks that heat and
vortex states do not depend on previously displayed frames.

Chromium and WebKit checks cover scene selection, repeated switches, keyboard
camera controls, simulation play/pause, and backwards time changes. Both
browsers were checked at 1280×800, 1024×768, 667×375, 844×390, and 896×414.
Mouse dragging and wheel zoom passed in both browsers. A touch-enabled
844×390 browser at device scale 2 also passed radio-button, time-slider, and
standalone simulation playback checks. The full draft builds as a silent bundle.
The board keeps identical bounds between scenes at each size. The sampled
equations fit, and controls have 44-pixel touch targets without overlapping the
board. Review screenshots are generated in `build/` and are not committed.
Final captions and equations must be reviewed again when the narration is
choreographed.
