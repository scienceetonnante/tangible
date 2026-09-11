@scene(vortex)
@chapter(What is a singularity?)
@clear(board)
@cue(strain = 0.1, viscosity = 0.01, time = 0, yaw = -2.7, pitch = 0.32)
@cue(time -> 45, over: 40s, ease: linear)

In September 2026, a solution to the famous Navier-Stokes millennium prize problem was proposed by OpenAI. Let's try to understand what this mathematical problem is, and what it means for fluid dynamics. 

In this interactive lesson, you can manipulate the scene as I speak, tweak parameters, and ask questions in the chat box below.

First of all, the famous problem does not ask us to solve the Navier-Stokes equations. It asks whether a solution can develop a singularity, what is called "a blow up". To understand this idea, let's start with a much simpler situation.

[[SCENE 1]]

@scene(ode)
@chapter(Infinite growth and finite-time blow-up)
@clear(board)
@cue(equation = linear, x0 = 0.5, time = 0, panT = 0, panX = 0, zoom = 1)
@cue(time -> 0.75, over: 8s, ease: linear)
@board(linear-law: $\cfrac{dx}{dt}=x(t)$)

Consider one of the simplest differential equations, d x over d t equals x of t. This equation describes a lot of self-amplifying phenomena like nuclear chain reaction, bacteria growth, etc.

@cue(time -> 2.5, over: 12s, ease: linear)

Its exact solution is an exponential. But to precisely state the solution, we need to specify what the initial condition is.
@board(linear-solution: $x(t)=x_0e^t$)
If x at time zero is x zero, then the solution over time is x of t equals x zero times e to the power of t.

@cue(x0 -> 4, over: 4s)
@cue(x0 -> 0.5, at: +4s, over: 4s)
For any strictly positive initial condition, this solution goes to infinity. This is the famous exponential growth. @cue(time -> 5, over: 7s, ease: linear) But despite this infinite growth, it is not a blow up singularity. To get one, you want the solution to go to infinity in finite time.

@clear(board)
@cue(equation = quadratic, x0 = 0.5, time = 0, zoom = 1)
@cue(time -> 0.5, over: 4s, ease: linear)
@board(quadratic-law: $\cfrac{dx}{dt}=x^2$)
@board(quadratic-solution: $x(t)=\cfrac{x_0}{1-x_0t}$)

For that, consider another equation that looks very similar: d x over d t equals x squared.

@cue(time -> 2, over: 4.5s, ease: linear)

This time if we draw the solution, we can see it diverges to infinity in finite time. @cue(x0 -> 1, over: 3s) But the exact blow-up time depends on the initial condition.
@board(quadratic-blowup: $T=\cfrac{1}{x_0}$)
For initial value x zero, the singularity is reached at time one over x zero. @cue(x0 = 0, time = 1) And unless you start from zero, @cue(x0 -> 1, over: 2s) you always reach a blow up.

@clear(board)
@board(threshold-law: $\cfrac{dx}{dt}=x(x-1)$)

If now we consider a slightly different equation, d x over d t equals x times the quantity x minus one, it gets more interesting. @cue(equation = threshold, x0 = 0.5, time = 0) @cue(time -> 5, over: 3s, ease: linear) @board(threshold-decay: $0<x_0<1:\quad x(t)\to0$) For x zero between zero and one, the solution decreases towards zero, no singularity.

@cue(x0 -> 1.5, over: 4s)
@board(threshold-blowup: $\begin{gathered}x_0>1:\quad x(t)\to\infty\\T=\log\cfrac{x_0}{x_0-1}\end{gathered}$)
But if x zero is above one, we get a blow-up at time t equals logarithm of x zero over x zero minus one. For this differential equation, whether we get a blow-up or not depends on the initial condition. @cue(x0 -> 1.8, over: 1s) Some solutions blow up, @cue(x0 -> 0.5, over: 1s) others don't.

OK now let's move to something more physical.

[[SCENE 2]]

@scene(gravity)
@chapter(Escape is different from collision)
@clear(board)
@cue(speed1 = 0.4, angle1 = 250, speed2 = 0.4, angle2 = 70, time = 0)
@board(gravity-law: $F=\cfrac{Gm_1m_2}{r^2}$)
@cue(time -> 10, over: 15s, ease: linear)

Now consider motion under Newtonian gravity. Here we see two masses that attract each other based on Newton's law. 

You can change their initial velocities and observe the resulting motion. The chart at the bottom right shows the magnitude of the force between them.

Try changing the values. You will recover familiar orbits, @cue(speed1 = 0.5, angle1 = 270, speed2 = 0.5, angle2 = 90, time = 0) @cue(time -> 5, over: 3s, ease: linear) either bounded when masses stay close to each other, @cue(speed1 = 1, speed2 = 1, time = 0) @cue(time -> 12, over: 6.5s, ease: linear) or unbounded when they escape to infinity.

But note that going to infinity like this is not a blow-up, because it takes an infinite amount of time.


@cue(time = 0)

Now consider the very particular initial condition @cue(speed1 -> 0, speed2 -> 0, over: 2s) where the initial velocities of both masses are zero. @clear(gravity-law) @board(gravity-collapse-time: $T=\cfrac{\pi}{2}\sqrt{\cfrac{r_0^3}{2G(m_1+m_2)}}$) @cue(time -> 2.22144147, over: 4.2s, ease: linear) Then the two will race straight to each other and collide in finite time. @cue(time = 2.222)  When they collide, the force between them becomes infinite.
This is a collision singularity.

@cue(time = 0)
@cue(time -> 2.222, over: 14s, ease: linear)
But note that the existence of singularities in Newtonian gravity does not prove Newton's equations are wrong or useless. It just corresponds to situations where the physical assumptions break down. @cue(time = 1.9) @cue(time -> 2.222, over: 9s, ease: linear) For instance, here, we know that real masses are not point particles that can get infinitely close to each other.

@clear(board)
@cue(speed1 = 0.4, angle1 = 250, speed2 = 0.4, angle2 = 70, time = 0)
@cue(time -> 6, over: 7s, ease: linear)

These equations were ordinary differential equations. To work our way toward Navier-Stokes, let's move to partial differential equations.


[[SCENE 3]]

@scene(heat)
@chapter(Diffusion prevents concentration)
@clear(board)
@cue(source = none, time = 0)
@cue(time -> 6.0, over: 11s, ease: linear)

@board(heat-law: $\cfrac{\partial T}{\partial t}=\kappa\Delta T$)

One of the simplest and most useful PDEs in physics is the heat equation. It governs how the temperature at each point in space changes over time.

@cue(time -> 0, over: 3s)
When we consider partial differential equations, we have to specify not only the initial condition, the temperature at every point at time zero, but also the boundary conditions: what happens at the spatial boundary of the domain.

One way to treat this question is to consider an infinite space, with no boundaries. Another way is to apply the so-called periodic boundary conditions. We identify the opposite sides of the domain. In 2D, it geometrically corresponds to solving the equation on a torus. This is what we do here, see how the red spot on the left also appears on the right.

@cue(time = 0)
Here I set up a certain initial condition, and @cue(time -> 12, over: 17s, ease: linear) if we advance time, we can see how the temperature evolves. One thing you might observe is that temperature spreads, but it does not seem like it can explode anywhere. We don't see a singularity. You might think: maybe we should try with different initial conditions? Well, it won't work either.

@clear(board)
@board(heat-bounds: $\min T_0\leq T(x,y,t)\leq\max T_0$)
@cue(time = 0)
@cue(time -> 12, over: 17s, ease: linear)
Indeed, for the heat equation without sources, the maximum principle tells us that the temperature stays between its initial minimum and maximum. For example, temperatures that start between minus twenty and plus twenty degrees Celsius stay within that range. Starting from any bounded temperature field, diffusion alone cannot produce a blow-up.

@clear(board)
@board(heat-forced-law: $\cfrac{\partial T}{\partial t}=\kappa\Delta T+\htmlClass{source}{S(x,y,t)}$)
@highlight(heat-forced-law.source)
@cue(source = static, time = 0)
@cue(time -> 12, over: 11.5s, ease: linear)
To make things more interesting, we could add heat sources. [[Add S(x,t) to the equation]]
The extra term represents sources that can vary in space and time. 

Here the static heater can push temperatures much higher. But exceeding the initial range is not a singularity: the temperature is still finite. @cue(source = pulsing, time = 0) @cue(time -> 36, over: 18s, ease: linear) @board(heat-pulses: $S_i(t)=A\sin(\cfrac{\pi t}{2}+\phi_i)$) 

Now the question becomes: can we imagine a way of distributing the sources that causes a blow-up? @clear(board) @board(heat-forcing: $\begin{gathered}\|T(t)\|_\infty\leq\|T_0\|_\infty\\+\int_0^t\|S(\tau)\|_\infty\,d\tau\end{gathered}$) If the sources remain uniformly bounded across the domain over every finite time interval, the temperature cannot blow up in finite time. This holds even for very strong sources.

Now let's turn to the famous Navier-Stokes equation. 


[[SCENE 4 : vortex stretching in a 3D fluid]]

@scene(vortex)
@chapter(Stretching competes with viscosity)
@clear(board)
@cue(strain = 0.6, viscosity = 0.04, time = 0, yaw = 0.55, pitch = 0.32)
@cue(time -> 90, yaw -> 6.8, pitch -> 0.5, over: 45.8s, ease: linear)
@board(ns-law: $\begin{gathered}\partial_t\mathbf u+(\mathbf u\cdot\nabla)\mathbf u\\=-\htmlClass{pressure}{\nabla p}+\htmlClass{viscosity}{\nu\Delta\mathbf u}+\htmlClass{force}{\mathbf f}\\\nabla\cdot\mathbf u=0\end{gathered}$)

This equation is the application of Newton's second law to fluids, saying that velocity evolves because of forces. 

For a piece of fluid, several forces might be considered. @highlight(ns-law.pressure) Pressure, which puts the fluid in motion. @highlight(ns-law.viscosity) Viscosity, which is microscopic friction that tends to smooth out differences in velocity. @highlight(ns-law.force) But we can also add any other force that is relevant to the physical situation we describe, this last term is called a forcing, and it plays a role analogous to the sources we introduced in the heat equation.

@clear(board)
And we now can ask the same questions: can you find initial conditions that naturally lead to a blow-up even without forcing? Could a well-chosen forcing lead to such a blow-up? Or alternatively, can you prove that no matter what, there will never be any singularity? Answering this question for the three-dimensional Navier-Stokes equation is the millennium prize problem.

@clear(board)
@cue(strain = 0, time = 0)
@cue(time -> 40, yaw -> 9, pitch -> 0.2, over: 30s, ease: linear)

What you see here is a vortex : the kind of pattern that could possibly lead to a blow-up. The lines represent the fluid trajectories, and we added some particles to better visualize the resulting flow. Let's start with this simple vortex. As time passes, we can follow its size, represented by the white circles. @board(vorticity-definition: $\boldsymbol\omega=\nabla\times\mathbf u$) How fast a vortex spins is quantified by its vorticity, which evolves over time. For such a simple vortex, viscosity tends to slow it down, so its size increases while its vorticity decreases. We are far from a singularity.

@cue(time = 0, strain = 0.5)
@cue(time -> 40, yaw -> 9, pitch -> 0.2, over: 30s, ease: linear)
Now let's consider a more complex initial flow, with a new ingredient called vortex stretching. This time the flow lines spiral up and down and pump the fluid towards the vortex. In this simulation, you can vary the amount of stretching with the corresponding slider.

@cue(time = 0)
@cue(time -> 40, yaw -> 9, pitch -> 0.2, over: 30s, ease: linear)
@board(vorticity-core: $\omega_{\max}=\cfrac{\Gamma}{\pi R^2}$)
Here, we see the vortex tube stretch and become thinner. And since it is thinner, it will spin faster, like an ice skater bringing their arms close to their body. So as you can see on the charts, this time, the vorticity increases over time.

@clear(board)
@cue(time -> 48, over: 20s, ease: linear)
@board(vortex-width: $\cfrac{dR^2}{dt}=\htmlClass{stretch}{-sR^2}+\htmlClass{diffusion}{4\nu}$)

We can show that there is a simple ordinary differential equation governing the evolution of R, the radius of the vortex.

@highlight(vortex-width.stretch) 

It decreases because of stretching @highlight(vortex-width.diffusion) but this is counterbalanced by the viscosity of the fluid which tends to increase it as we have seen before. @board(vortex-balance: $R_{\mathrm{eq}}^2=\cfrac{4\nu}{s}>0$) And the whole thing saturates at an equilibrium value. Once again, no singularity. @cue(viscosity -> 0.01, over: 2s) We could always lower viscosity @cue(strain -> 1.2, over: 2s) @cue(time = 0)
@cue(time -> 40, yaw -> 9, pitch -> 0.2, over: 10s, ease: linear) and increase stretching, but no matter what we do, this vortex won't blow up. Even at zero viscosity it would need infinite time to reach infinite vorticity.

@clear(board)
@cue(time = 0)
@cue(time -> 84, yaw -> 14.9, pitch -> 0.2, over: 16s, ease: linear)
@board(feedback-law: $\begin{gathered}s=c\omega_{\max},\quad c>2\nu\\\dot\omega_{\max}=(c-2\nu)\omega_{\max}^2\end{gathered}$)
What OpenAI has shown is that you can get an actual blow up by engineering a very specific forcing that will somehow pump energy into the vortex so that the stretching increases over time, leading to a singularity of the vorticity. 
@board(feedback-solution: $\begin{gathered}a=c-2\nu>0\\\omega_{\max}(t)=\cfrac{\omega_0}{1-a\omega_0t}\end{gathered}$)

@cue(time -> 0, over:1s)
As in the case of Newtonian gravity, don't worry, @cue(time -> 120, yaw -> 18, pitch -> 0.5, over: 40s, ease: linear) the existence of a blow up configuration does not mean you risk creating a black hole in your batub. It means that this configuration will push the Navier-Stokes equations into a regime for which we know they lose their physical relevance. Because they assume that fluids are continuous and non-relativistic, the Navier-Stokes equations represent the physical nature of fluids only to a certain point. So this mathematical result will likely be of limited impact on the physics of fluids.
