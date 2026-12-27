---
description: Interactive Monty Hall problem – play yourself, count all cases, try 100 doors, change the rules and practise.
---

## What is it about?

A game show has three doors. Behind one there is a **car**, behind each of the other two a **goat**.

1. You pick a door. It is marked “Your choice”.
2. The host knows where the car is and opens **another** door with a goat.
3. You may **stay** with your door or **switch** to the “other door”.

Many people think: two doors are left, so it is 50 : 50. That is wrong!

- **Staying** wins only if the first pick was right: probability $\frac{1}{3}$.
- **Switching** wins exactly when the first pick was wrong: probability $\frac{2}{3}$.

If the first pick was wrong, only the door with the car remains, because the host may not show the car. With $n$ doors the host opens all doors except yours and one other. Then staying wins with $\frac{1}{n}$ and switching with $\frac{n-1}{n}$.

The puzzle became famous in 1990 through a column by Marilyn vos Savant. It had been posed by Steve Selvin in 1975.

## Controls

Choose a view under **Mode**:

- **Play yourself:** tap a door, then stay or switch.
- **Simulate many games:** thousands of games with bars and curves.
- **Tree diagram:** the two paths, highlighted by strategy.
- **All cases:** the equally likely cases as rows of doors, step by step (“Next step”).
- **100 doors:** pick one door, 98 open. “Many rounds” plays 1000 times.
- **Change the rules:** five hosts compared, as an area picture with a simulation.
- **Related puzzles:** three boxes and three prisoners.
- **Practice:** tasks on two levels. Fractions, decimals and percent are accepted.

With the keyboard: focus the stage, choose a target with the arrow keys, press Enter.

## The rules matter

The $\frac{2}{3}$ require that the host **always** opens a goat door, **never** yours, **always** offers the switch and chooses at random between two goats. The question matters too: what exactly is asked?

| Rule | asked: switching wins, given … | value |
| --- | --- | --- |
| host knows | … a goat door was opened | $\frac{2}{3}$ |
| opens at random | … a goat happens to be shown | $\frac{1}{2}$ |
| offers a switch only if you have the car | … the switch is offered | $0$ |
| offers a switch only if you have a goat | … the switch is offered | $1$ |
| prefers the right door 3 | … door 3 is open, or door 2 is open | $\frac{1}{2}$ or $1$ |

With the last rule switching still wins $\frac{2}{3}$ over all games. The opened door only tells you more about the single case.

## Frequency and probability

“Switch: won 7 of 10 (70 %)” is a **relative frequency**. It varies from series to series. The **probability** $\frac{2}{3}$ is a fixed value that the frequency approaches over many games.

## Limits of the model

- The host follows the rule strictly. A real show need not.
- The random numbers are computed. The simulation confirms the calculation, it does not prove it.
- “Mean” and “kind” are invented extreme cases.
- “All cases” shows the situation in which you pick door 1. The other picks look the same.

## Try it

1. Play ten times and always **stay**, then ten times and always **switch**.
2. Ten doors: would you switch? [10 doors](?doors=10)
3. Let 1000 games run. [Simulation](?mode=simulate) With four doors: [4 doors](?mode=simulate&doors=4)
4. Count the ticks. [All cases](?mode=cases) · [with 10 doors](?mode=cases&doors=10)
5. Pick one of 100 doors. [100 doors](?mode=hundred)
6. Set the host to “does not know”. [Host guesses](?mode=simulate&host=guess)
7. Draw coins from the three boxes. [Boxes](?mode=cousins) · [Prisoners](?mode=cousins&rz=prisoners)

## Exercises

### Exercise 1: Tree diagram

Use a tree diagram to show that switching wins with $\frac{2}{3}$. [Tree diagram](?mode=tree&_hide=1)

<details>
<summary>Show solution</summary>

The first pick is the car with $\frac{1}{3}$ and a goat with $\frac{2}{3}$. After “car”, switching surely leads to a goat. After “goat”, the host must show the other goat and switching surely leads to the car. So $P = \frac{2}{3} \cdot 1 = \frac{2}{3}$.

</details>

### Exercise 2: Count all cases

In how many of the three cases does staying win, and switching? [All cases](?mode=cases&cs=4&_hide=1)

<details>
<summary>Show solution</summary>

Staying wins only if the car is behind door 1: 1 of 3. Switching wins in the other 2 of 3 cases.

</details>

### Exercise 3: Ten doors

What are the chances with ten doors when eight goat doors are opened? [10 doors](?doors=10&_hide=1)

<details>
<summary>Show solution</summary>

Stay $\frac{1}{10}$, switch $\frac{9}{10}$. The first pick almost never hits, and the host leaves exactly one door closed, almost always the one with the car.

</details>

### Exercise 4: The host does not know (challenge)

The host opens one of the two other doors at random. By chance there is a goat. Should you switch? [Random host](?mode=rules&rule=random&_hide=1)

<details>
<summary>Show solution</summary>

No, now it is $\frac{1}{2}$ to $\frac{1}{2}$. Of six equally likely cases two drop out because the car would be shown. Of the remaining four, switching wins in two. The host’s knowledge makes the difference. [Simulation with “guesses”](?mode=simulate&host=guess)

</details>

### Exercise 5: The lazy host

Whenever she has a choice, the host takes the right door 3. You pick door 1 and she opens door 2. How likely is switching to win? And if she opens door 3? [Lazy host](?mode=rules&rule=lazy&_hide=1)

<details>
<summary>Show solution</summary>

She opens door 2 only if she must, so the car is behind door 3: switching surely wins ($1$). She opens door 3 if the car is behind door 1 or 2 ($\frac{1}{3}$ each): switching wins with $\frac{1}{2}$. Overall $\frac{1}{3} \cdot 1 + \frac{2}{3} \cdot \frac{1}{2} = \frac{2}{3}$.

</details>

### Exercise 6: Four doors, only one is opened

There are four doors. The host opens only **one** goat door. You may stay or switch to one particular door of the two other closed ones. Calculate both chances.

<details>
<summary>Show solution</summary>

Stay: $\frac{1}{4} = 25\,\%$. Switch: with $\frac{3}{4}$ the first pick was wrong, then the car is behind one of the two other doors. $P = \frac{3}{4} \cdot \frac{1}{2} = \frac{3}{8} = 37.5\,\%$. Switching still pays off, but less than with two doors opened ($\frac{3}{4}$).

</details>

### Exercise 7: Frequency or probability?

Lea always switches in 10 games and wins 5 times. She says: “So switching only gives 50 %.” What do you think? [Simulation](?mode=simulate&_hide=1)

<details>
<summary>Show solution</summary>

$\frac{5}{10}$ is a relative frequency from only 10 games. At most 5 wins in 10 games happen with about 21 % when switching. With 1000 games the share is usually between $63.7\,\%$ and $69.6\,\%$.

</details>

### Exercise 8: Three boxes

Three boxes hold gold-gold, gold-silver and silver-silver. You draw a coin from a random box without looking: it is gold. How likely is the other one gold too? [Boxes](?mode=cousins&_hide=1)

<details>
<summary>Show solution</summary>

$\frac{2}{3}$. Count the three gold coins, not the boxes: two of them have a gold neighbour.

</details>

## Related topics

- [Tree diagrams and path rules](../tree-diagram-path-rules/)
- [Conditional probability with medical tests](../conditional-probability-medical-tests/)
- [Two-way table and Venn diagram](../two-way-table-venn-diagram/)
- [Birthday problem](../birthday-problem/)

## Ideas for the classroom

- **Use:** multi-stage random experiments and simulations, around grade 9 and up; please check your curriculum.
- **Starter:** let the class vote whether they would switch. Then each group stays ten times and switches ten times, and you collect all results.
- **Aha moment:** with 100 doors the result becomes obvious for many.
- **Consolidation:** tree diagram and “All cases” show the same calculation in two ways.
- **Rules:** have students say aloud what is asked for each host.
- **Common misconceptions:**
  - “Two doors left, so 50 : 50.” The host does not choose at random.
  - “The host gives me no information.” The door she does not open tells a lot.
  - “It does not matter whether she knows.” See exercise 4.
  - “Switching always wins.” You lose with $\frac{1}{3}$ when switching.
  - “Ten losses, so the calculation is wrong.” See exercise 7.
