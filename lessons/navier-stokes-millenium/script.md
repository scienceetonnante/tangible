[[INTRO : this intro is narrated on what will be the SCENE 4 below]]

Recently, a solution to the famous Navier-Stokes millenium prize problem has been proposed by OpenAI.

Let's try to understand what this mathematical problem is, and what it means for fluid dynamics. In this interactive lesson, you can always manipulate the scene as I speak, and ask questions in the chat box below.

First of all, the famous problem we are talking about is not about solving the Navier-Stokes equation, but about investigating whether a solution to this equation could develop a singularity, what is sometimes called "a blow-up". 

But to get this concept, let's start with a much simpler situation.

[[SCENE 1 : ordinary differential equations. A graph from t=0, a radio button to switch from x to x^2 to x(x-1), a slider to modify x0, a slider to draw the curve over time. Panning and zooming on the graph. A board to display equations]]

Consider one of the most simple differential equation, dx/dt=x(t).
This equation describes a lot of self-amplificating phenomena.
We know the solution to this one, this is an exponential. 
More precisely, to precisely state the solution we need to specify what the initial condition is.
If x at t=0 is x0, then the solution over time is x(t) = x0 exp(t)

Of course, this is solution goes to infinity, this is the famous exponential growth we find in many phenomena. But it is not a singularity, because it does not blow up in finite time.

Now consider the similar equation dx/dt=x^2
This time if we draw the solution, we can see it diverges to infinity in finite time. If x0 is the initial condition, the singularity is reached at t=1/x0. We have a blow-up in the solution.

If now we consider dx/dt = x(x-1), it gets more interesting. If x0 is below 1, the solution decreases towards 0. But if x0 is above alpha, we get a blow up at T = log(x0/(x0-1)). For this equation, whether we get a blow-up or not depends on the initial condition.

[[SCENE 2 : two masses with newtonian gravity on black background, a chart showing the force between them over time. We can manipulate their initial velocity (strength and direction for bow) and simulate their trajectory]]

Now consider a familiar physics situation : Newtonian gravity. Here we see two masses that attracts each other based on Newton's law. You can manipulate their initial velocities and observe the resulting motion, you will recover familiar orbits.
But now consider setting their initial velocity to zero. Then the two masses will race straight to each other and collide in finite time. This is a collision singularity. 

The existence of singularities in Newtonian gravity does not prove Newton's equation are useless. It just illustrates they have a mathematical instabilities, and these instability corresponds to situation where physical assumptions gets invalid. Here, we know real masses are not point particles, so in real life we don't reach collision singularity.


[[SCENE 3 : 2D heat equation with periodic boundary conditions. Blue and red on a 2D grid. Diffusion. A radio button to switch between different kind of sources (no source, a static hot source, a set of 4 pulsing sources)]]

Let's now consider something more complicated : a partial differential equation. One of the simplest one is the heat equation. We have a temperature for every point in space, and the temperature evolves over time following this equation.
When we consider PDEs, we not only have to specify the initial condition, at t=0, but the boundary conditions : what happens on the spatial boundary of the domain.
One way to circumvent this is to consider an infinite space, no boundaries. Another way is to apply the so-called periodic boundary conditions. We identify the opposite sides of the domain. In 2D, it geometrically corresponds to solving the equation on a torus.

Here I set up a certain initial condition, and we can see how the temperature evolves. One thing you might observe from here is that temperature spreads, but it does not seem like it can explode somewhere. Indeed for the heat equation, there is a mathematical proof that the temperature anywhere can never go above the highest temperature present in the initial conditions. And similarly for the lowest temperature. No matter the initial condition, the result will stay bounded. There is no blow-up.

To make things more interesting, we could add heat sources. In practice, it means that the equation gets a second term on the right hand side, S(x,t), which represents sources that can act wherever and whenever. Now the question becomes : can we imagine a certain way of distributing the sources so that we get a blow-up. Once again, we can prove the answer is no. If you keep regular sources, meaning they themselves don't reach infinity in finite time, the temperature will never blow-up. No matter how strong the sources are.


[[SCENE 4 : vortex stretching in a 3D fluid]]

Now let's turn to the famous Navier-Stokes equation. This equation is the translation to fluids of the famous Newton principle, saying that velocity evolves because of forces. In the case of a piece of fluid, several forces can be considered. Pressure, which puts the fluid in motion. Viscosity, which is microscopic friction that tends to even the fluid velocity. Gravity. Or any other force you might think of.

And we can ask the same questions as for the heat equation : can you find initial conditions that naturally lead to a blow-up ? alternatively, can you cook up a certain pattern of forces that would lead to one ? Or can you prove that no matter what, there is no blow-up ? Answering this question for the 3-dimensional navier-stokes equation is the millenium prize problem.

What you see here is an illustration of the kind of pattern that can lead to a blow-up. This is called vortex stretching. When the fluid swirls around an axis while at the same time escaping along this axis. What is represented here is not the exact situation that leads to a blow-up. As you can see here, we reach a stabilisation. To develop a singularity, you need to apply a certain pattern of forces that will keep redistributing the energy in the fluid to concentrate the vortex, in such a way that it blows up in finite time.

As for the case of Newtonian gravity, it does not mean you will create a black hole in your bath tub. It means that this configuration will push the Navier-Stokes equations in a regime for which we know they loose their physical relevance. By assuming fluids are continuous, and non-relativistic, they represent the physical nature of fluids only to a certain point.
