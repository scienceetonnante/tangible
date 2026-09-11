[[INTRO]]

[[Move time continuously with max stretching and min viscosity, no equation display, camera is orbiting around the vortex. No equation on the board]]

@scene(vortex)
@chapter(What is a singularity?)
@clear(board)
@cue(strain = 1.2, viscosity = 0.01, time = 0, yaw = -2.7, pitch = 0.32)
@cue(time -> 84, yaw -> 6.72, over: 35s, ease: linear)
Recently, a solution to the famous Navier-Stokes millenium prize problem has been proposed by OpenAI.

Let's try to understand what this mathematical problem is, and what it means for fluid dynamics. In this interactive lesson, you can always manipulate the scene as I speak, and ask questions in the chat box below.

First of all, the famous problem we are talking about is not about solving the Navier-Stokes equation, but about investigating whether a solution to this equation could develop a singularity, what is sometimes called "a blow-up".

But to get this concept, let's start with a much simpler situation.

[[SCENE 1]]

@scene(ode)
@chapter(Infinite growth and finite-time blow-up)
@clear(board)
@cue(equation = linear, x0 = 0.5, time = 0, panT = 0, panX = 0, zoom = 1)
@cue(time -> 0.75, over: 8s, ease: linear)
@board(linear-law: $\cfrac{dx}{dt}=x$)
Consider one of the most simple differential equation, d x over d t equals x of t.
[[display the equation on the board]]

This equation describes a lot of self-amplificating phenomena like...

@cue(time -> 2.5, over: 12s, ease: linear)
We know its exact solution, this is an exponential.
But to precisely state the solution, we need to specify what the initial condition is.
@board(linear-solution: $x(t)=x_0e^t$)
If x at time zero is x zero, then the solution over time is x of t equals x zero times e to the power t.
[[display the equation]]

@cue(x0 -> 4, over: 4s)
@cue(x0 -> 0.5, at: +4s, over: 4s)
As long as x zero is strictly positive, the solution goes to infinity [[move x0 back and forth between 0.5 and 4]]. This is the famous exponential growth we find in many phenomena. @clear(linear-law) @clear(linear-solution) @board(linear-finite: $\begin{gathered}x(t)=x_0e^t\\x(t)<\infty\quad(t<\infty)\end{gathered}$) @cue(time -> 5, over: 7s, ease: linear) But despite this infinite growth, it is *not* a singularity. To get a singularity, you need the solution to go to infinity in finite time.

@clear(board)
@cue(equation = quadratic, x0 = 0.5, time = 0, zoom = 1)
@cue(time -> 0.5, over: 4s, ease: linear)
@board(quadratic-law: $\cfrac{dx}{dt}=x^2$)
@board(quadratic-solution: $x(t)=\cfrac{x_0}{1-x_0t}$)
For that, consider another equation that looks very similar: d x over d t equals x squared.
[[clear the board, display the equation, and its solution]]
@cue(time -> 2, over: 4.5s, ease: linear)
This time if we draw the solution, we can see it diverges to infinity in finite time. @cue(x0 -> 1, over: 3s) The blow-up time depends on the initial condition.
@clear(quadratic-solution) @clear(quadratic-law) @board(quadratic-blowup: $\begin{gathered}x(t)=\cfrac{x_0}{1-x_0t}\\T=\cfrac{1}{x_0}\quad(x_0>0)\end{gathered}$)
For initial value x zero, the singularity is reached at time one over x zero. @cue(x0 = 0, time = 2) Unless you start from zero, @cue(x0 = 1) you get a blow-up in the solution.

[[clear the board, new equation]]
@clear(board)
@cue(equation = threshold, x0 = 0.5, time = 0)
@board(threshold-law: $\cfrac{dx}{dt}=x(x-1)$)
If now we consider d x over d t equals x times the quantity x minus one, it gets more interesting. @cue(time -> 5, over: 3s, ease: linear) @board(threshold-decay: $0<x_0<1:\quad x(t)\to0$) If x zero is below one, the solution decreases towards zero.
[[increase x0 from below 1 to above 1]]
@cue(x0 -> 1.5, over: 4s)
@clear(threshold-decay) @clear(threshold-law) @board(threshold-blowup: $\begin{gathered}x_0>1:\quad x(t)\to\infty\\T=\log\cfrac{x_0}{x_0-1}\end{gathered}$)
But if x zero is above one, we get a blow up at time capital T: the natural logarithm of the ratio of x zero to the quantity x zero minus one. For this equation, whether we get a blow-up or not depends on the initial condition. @cue(x0 -> 1.8, over: 1s) Some solutions blow up, @cue(x0 -> 0.5, over: 1s) some other don't.

@pause(prompt: "Compare initial values below, at, and above 1. Move time to draw each solution.", speak: false)
Ok now let's move to something more physical

[[SCENE 2]]

@scene(gravity)
@chapter(Escape is different from collision)
@clear(board)
@cue(speed1 = 0.4, angle1 = 250, speed2 = 0.4, angle2 = 70, time = 0)
@board(gravity-law: $F=\cfrac{Gm_1m_2}{r^2}$)
@cue(time -> 10, over: 15s, ease: linear)
Consider a familiar set of equations Newtonian gravity. Here we see two masses that attracts each other based on Newton's law. And you can manipulate their initial velocities and observe the resulting motion, and visualize on the chart the strength of the force between them.

Try changing the values, you will recover familiar orbits, @cue(speed1 = 0.5, angle1 = 270, speed2 = 0.5, angle2 = 90, time = 0) @cue(time -> 5, over: 3s, ease: linear) either bounded when masses stay close to each other, @cue(speed1 = 1, speed2 = 1, time = 0) @cue(time -> 12, over: 6.5s, ease: linear) or unbounded if they escape to infinity. @board(gravity-escape: $r(t)\to\infty\quad(t\to\infty)$) But going to infinity like this is not a blow up, because it takes an infinite amount of time.

@pause(prompt: "Compare an orbit with escape. Change the initial velocities and move time.", speak: false)
@clear(gravity-escape)
@cue(time = 0)
But now consider the very particular setting @cue(speed1 -> 0, speed2 -> 0, over: 2s) where their initial velocity to zero. @clear(gravity-law) @board(gravity-collapse-time: $T=\cfrac{\pi}{2}\sqrt{\cfrac{r_0^3}{2G(m_1+m_2)}}$) @cue(time -> 2.22144147, over: 4.2s, ease: linear) Then the two masses will race straight to each other and collide in finite time. @cue(time = 2.222) @clear(gravity-collapse-time) @board(gravity-collapse-value: $T=\cfrac{\pi}{\sqrt{2}}\approx2.221$) @board(gravity-collision: $r\to0\quad\Longrightarrow\quad F\to\infty$) When they collide, the force between them becomes infinite.
This is a collision singularity.

@clear(gravity-collision)
@cue(time = 0)
@cue(time -> 2.222, over: 14s, ease: linear)
But note that the existence of singularities in Newtonian gravity does not prove Newton's equation are wrong or useless. It just illustrates they have certain mathematical singularities, and these singularities corresponds to situations where physical assumptions gets invalid. @cue(time = 1.9) @cue(time -> 2.222, over: 9s, ease: linear) For instance, here, we know that real masses are not point particles, so in real life we don't reach collision singularity. We just reach a regime where Newtonian gravity by itself is not enought.

@clear(gravity-collapse-value)
@cue(speed1 = 0.4, angle1 = 250, speed2 = 0.4, angle2 = 70, time = 0)
@cue(time -> 6, over: 7s, ease: linear)
These equations were ordinary differential equations. To build our way toward Navier-Stokes, let's move to partial differential equations.


[[SCENE 3]]

@scene(heat)
@chapter(Diffusion prevents concentration)
@clear(board)
@cue(source = none, time = 0)
@cue(time -> 1, over: 11s, ease: linear)
@board(heat-law: $\partial_t T=\kappa\Delta T$)
One of the simplest and most useful PDEs in physics is the heat equation. [[show the equation]]. It governs the evolution of temperature for every point in space, and the temperature evolves over time following this equation.

@cue(time = 0)
@cue(time -> 0.8, over: 11s, ease: linear)
When we consider PDEs, we have to specify not only the initial condition, the temperature at every point at time zero, @clear(heat-law) @board(heat-boundary: $\begin{gathered}T(0,y,t)=T(2\pi,y,t)\\T(x,0,t)=T(x,2\pi,t)\end{gathered}$) but also the boundary conditions: what happens at the spatial boundary of the domain.

@cue(time -> 3, over: 20s, ease: linear)
One way to circumvent this is to consider an infinite space, no boundaries. Another way is to apply the so-called periodic boundary conditions. We identify the opposite sides of the domain. In 2D, it geometrically corresponds to solving the equation on a torus. This is what we do here, see how the red spot on the left also appears on the right.

@clear(heat-boundary)
@board(heat-diffusion-law: $\partial_t T=\kappa\Delta T$)
@cue(time = 0)
Here I set up a certain initial condition, and @cue(time -> 12, over: 17s, ease: linear) if we advance time, we can see how the temperature evolves. One thing you might observe from here is that temperature spreads, but it does not seem like it can explode anywhere. We don't see a singularity. You might think: maybe we should try with different initial conditions? Well it won't work either.

@clear(board)
@board(heat-bounds: $\begin{gathered}\min T_0\leq T(x,y,t)\\\leq\max T_0\end{gathered}$)
@cue(time = 0)
@cue(time -> 12, over: 17s, ease: linear)
Indeed, for the heat equation without sources, the maximum principle tells us that the temperature stays between its initial minimum and maximum. For example, temperatures that start between minus twenty and plus twenty degrees Celsius stay within that range. Starting from any bounded temperature field, diffusion alone cannot produce a blow-up.

@clear(board)
@board(heat-forced-law: $\partial_t T=\kappa\Delta T+\htmlClass{source}{S}$)
@highlight(heat-forced-law.source)
@cue(source = static, time = 0)
@cue(time -> 12, over: 11.5s, ease: linear)
To make things more interesting, we could add heat sources. [[Add S(x,t) to the equation]]
The extra term represents sources that can vary in space and time. The static heater can push temperatures above twenty degrees Celsius. Exceeding the initial range is not a singularity: the temperature is still finite. @cue(source = pulsing, time = 0) @cue(time -> 36, over: 18s, ease: linear) @board(heat-pulses: $S_i(t)=A\sin(\cfrac{\pi t}{2}+\phi_i)$) Now the question becomes: can we imagine a way of distributing the sources that causes a blow-up? @clear(board) @board(heat-forcing: $\begin{gathered}\|T(t)\|_\infty\leq\|T_0\|_\infty\\+\int_0^t\|S(\tau)\|_\infty\,d\tau\end{gathered}$) If the sources remain uniformly bounded across the domain over every finite time interval, the temperature cannot blow up in finite time. This holds even for very strong sources.


[[SCENE 4 : vortex stretching in a 3D fluid]]

@scene(vortex)
@chapter(Stretching competes with viscosity)
@clear(board)
@cue(strain = 0.6, viscosity = 0.04, time = 0, yaw = 0.55, pitch = 0.32)
@cue(time -> 90, yaw -> 6.8, pitch -> 0.5, over: 45.8s, ease: linear)
@board(ns-law: $\begin{gathered}\partial_t\mathbf u+(\mathbf u\cdot\nabla)\mathbf u\\=-\htmlClass{pressure}{\nabla p}+\htmlClass{viscosity}{\nu\Delta\mathbf u}+\htmlClass{force}{\mathbf f}\\\nabla\cdot\mathbf u=0\end{gathered}$)
Now let's turn to the famous Navier-Stokes equation. This equation is the translation to fluids of the famous Newton principle, saying that velocity evolves because of forces. In the case of a piece of fluid, several forces can be considered. @highlight(ns-law.pressure) Pressure, which puts the fluid in motion. @highlight(ns-law.viscosity) Viscosity, which is microscopic friction that tends to even the fluid velocity. @highlight(ns-law.force) Gravity. Or any other force you might think of.

@clear(board)
And we can ask the same questions as for the heat equation : can you find initial conditions that naturally lead to a blow-up ? alternatively, can you cook up a certain pattern of forces that would lead to one ? Or can you prove that no matter what, there is no blow-up ? Answering this question for the 3-dimensional navier-stokes equation is the millenium prize problem.

@clear(board)
@cue(strain = 0, time = 0)
@cue(time -> 8, yaw -> 9, pitch -> 0.2, over: 16s, ease: linear)
What you see here is an illustration of the kind of pattern that can lead to a blow-up. This is called vortex stretching. We setup a vortex of fluid along a line and we let it evolve. @board(vorticity-definition: $\boldsymbol\omega=\nabla\times\mathbf u$) How fast a vortex spins is quantified by its vorticity, which can evolve overtime.

@cue(time = 0)
@cue(strain -> 0.6, over: 2s)
@cue(time -> 12, at: +2s, over: 11.5s, ease: linear)
@cue(yaw -> 12.4, pitch -> 0.4, over: 34s, ease: linear)
@clear(vorticity-definition) @board(vorticity-core: $\omega_{\max}=\cfrac{\Gamma}{\pi R^2}$)
If we stretch the vortex up and down, the vortex tube will stretch and become thinner. Since it is thinner, it will spin faster, like an ice skater bringing their arms close to their body. So the vorticity of the vortex will increase.

@clear(board)
@cue(time -> 48, over: 20s, ease: linear)
@board(vortex-width: $\cfrac{dR^2}{dt}=\htmlClass{stretch}{-sR^2}+\htmlClass{diffusion}{4\nu}$)
We can show that there is a simple ordinary differential equation governing the evolution of the radius of the vortex.
[[Show d(R^2)/dt = -s R^2 + 4nu, matching the Gaussian radius defined in this scene.]]
@highlight(vortex-width.stretch) It decreases because of stretching @highlight(vortex-width.diffusion) but this is counterbalanced by the viscosity of the fluid. @board(vortex-balance: $R_{\mathrm{eq}}^2=\cfrac{4\nu}{s}>0$) And the whole thing saturates at an equilibrium value. @cue(viscosity -> 0.01, over: 2s) We could always lower viscosity @cue(strain -> 1.2, over: 2s) and increase stretching, this vortex won't blow up.

[[The following board is a hypothetical scalar feedback model. The displayed vortex remains the constant-strain comparison, not a blow-up construction.]]
@clear(board)
@cue(time -> 84, yaw -> 14.9, pitch -> 0.2, over: 16s, ease: linear)
@board(feedback-law: $\begin{gathered}s=c\omega_{\max},\quad c>2\nu\\\dot\omega_{\max}=(c-2\nu)\omega_{\max}^2\end{gathered}$)
To get an actual blow-up, you need to engineer very specific forces that will somehow pump momentum into the vortex so that the stretching increases overtime as the vorticity increases. @clear(feedback-law) @board(feedback-solution: $\begin{gathered}a=c-2\nu>0\\\omega_{\max}(t)=\cfrac{\omega_0}{1-a\omega_0t}\end{gathered}$) Only in this very specific setup we can get a blow up, meaning the vorticity diverges in finite time.
[[The feedback equation recovers the quadratic ODE, with viscosity retained. This is a hypothetical closure, not a proof that admissible Navier-Stokes forcing realizes it.]]

@clear(board)
@cue(time -> 120, yaw -> 18, pitch -> 0.5, over: 21s, ease: linear)
As for the case of Newtonian gravity, it does not mean you will create a black hole in your bath tub. It means that this configuration will push the Navier-Stokes equations in a regime for which we know they loose their physical relevance. By assuming fluids are continuous, and non-relativistic, they represent the physical nature of fluids only to a certain point.
