---
description: "Programming with blocks and text: a robot in a mini world walks, collects coins and paints squares. Sequence, repetition (for and while), branches, variables, own commands with a parameter, testing in several worlds, reading error messages, an unplugged version, practice tasks."
---

## What is it about?

A robot vacuum drives through the flat, a delivery robot finds its way through the warehouse. Both do **exactly what their program says**: no more and no less. A **program** is a sequence of instructions that a computer carries out one after another. Here you steer a robot in a **mini world**: a grid with walls, coins, a goal square and squares that have to be painted. The robot moves square by square and turns by 90°.

You can assemble the program from **blocks** or write it as **text**. Both are **the same program**: change the blocks and the text changes, and the other way round. The text notation is modelled on Python, but it is not complete Python.

The simulation has four views:

- **Build a program:** world, editor, start and single steps; the result is shown for every test world (✓ or ✗).
- **Step by step:** the program as text with the current line highlighted, a variable table (old value → new value), the call stack and a sentence for every step.
- **Build a world:** your own world by tapping squares, up to 10 × 8, shareable by link.
- **Practice:** twelve kinds of tasks on two levels: predict what a program does, have it checked and read the solution.

### The robot's commands

| Command | Effect | When is there an error? |
|---|---|---|
| `move()` | one square ahead in the facing direction | wall or edge in front of the robot |
| `turn_left()` | quarter turn to the left, square stays the same | never |
| `turn_right()` | quarter turn to the right, square stays the same | never |
| `pick()` | pick up a coin (into the bag) | no coin on the square |
| `put()` | put down a coin from the bag | bag empty |
| `paint()` | paint the square | never (a painted square stays painted) |

### The sensors

Sensors **ask** something and return `True` or `False`. They change nothing.

| Sensor | Question |
|---|---|
| `front_is_clear()` | Is the square in front of the robot free (no wall, no edge)? |
| `left_is_clear()`, `right_is_clear()` | The same to the left or right of the robot |
| `on_coin()` | Is there a coin on the square? |
| `on_goal()` | Is the robot standing on the goal square? |
| `is_painted()` | Is the square already painted? |

A level is **solved** when the goal holds in **every** test world (goal reached, all coins collected, exactly the marked squares painted, or the right number printed) and **no error** occurred.

## The building blocks of a program

### Sequence

The simplest form: instructions run **from top to bottom**, each exactly once.

```
move()
move()
turn_left()
move()
```

### Repetition with a fixed count

If the same thing appears several times, you combine it. The block “repeat n” is written `for i in range(n):` in text. Everything **indented** below it (4 spaces) belongs to the body of the loop.

```
for i in range(4):
    move()
    turn_left()
    move()
    turn_right()
```

The counting variable `i` runs from 0 to 3, so the body is executed 4 times. Loops can be nested: in the level “Paint a square” one loop stands for the four sides and, inside it, one for the three squares of a side.

### Conditional repetition

Often you do not know in advance how many times. Then `while` **checks** a condition before every pass and repeats **as long as it is true**:

```
while front_is_clear():
    move()
```

With 3 free squares in front of the robot the condition is checked 4 times (true 3 times, false once), with 5 squares 6 times, with 8 squares 9 times: always one check more than passes.

### Branch

`if` checks **once** and either runs the block or not. With `elif` and `else` you get further cases:

```
if right_is_clear():
    turn_right()
    move()
elif front_is_clear():
    move()
else:
    turn_left()
```

The branches are checked from top to bottom; the first one whose condition holds is executed, the others are skipped.

### Variables as counters

A **variable** is a named storage place. With `=` it is assigned a value:

```
count = 0
count = count + 1
```

`count = count + 1` is **not an equation** (it would be false), but an **assignment**: first the right-hand side is calculated (old value plus 1), then the result is stored in `count`. The variable table in the step view shows it: the old value crossed out, an arrow, the new value. Equality is tested with `==`.

### Own commands

With `def` you **define a new command**. This **does not run anything yet**: the robot moves only when the command is **called**. A parameter in brackets makes the command flexible:

```
def step(h):
    turn_left()
    for i in range(h):
        move()
    turn_right()
    move()

step(1)
step(2)
step(3)
```

With the call `step(2)` the flow jumps into the command, where `h` has the value 2; afterwards it returns to just behind the call. The **call stack** shows where you are, for example “step (called in line 9)” above “main program”. Own commands make a program shorter and easier to read; the robot still executes all the single commands.

## Testing: in which worlds does it work?

A program that works in **one** world is not yet correct. Many levels from level 5 on have several **test worlds** (corridors of different length, coins in other places). The program `for i in range(5): move()` passes the corridor with 5 free squares and fails in the others: in the shorter corridor the robot hits the wall, in the longer one it stops before the goal. Only `while front_is_clear():` fits every length. Good testing means trying **different and special cases** (short corridor, long corridor, no coin, many coins).

## Reading error messages

Errors are **hints, not punishments**. The message names the **line** and the **reason**:

| Message | Meaning |
|---|---|
| “Line 6: There is a wall in front of the robot (facing east). It stops.” | The sixth `move()` went into a wall or the edge. The block is marked red. |
| “Line 3: There is no coin on this square.” | `pick()` without a coin; protect it with `if on_coin():`. |
| “In line 1 the colon at the end of the line with `while` is missing.” | Spelling error: reported **before** the robot starts. |
| “In line 1 the name “mvoe” is unknown … Did you mean “move”?” | Typo in the command. |
| “Stopped after 2000 steps (step limit).” | A loop does not end, for example `while True:`. Check whether the condition ever changes. |

The step limit is a **safety limit**: it does not prove that a program runs forever, it only stops after 2000 steps. Further limits: at most 50 nested calls and a program text in the link of up to 4000 characters.

## Blocks and text: the same program

- The block “repeat n” is `for i in range(n):` in text. Nested loops use `i`, `j`, `k`.
- `range(n)` counts **from 0**: `range(5)` gives 0, 1, 2, 3, 4. Five passes, but the last value is 4. That is why `count = count + i` over `range(5)` gives the sum 0 + 1 + 2 + 3 + 4 = 10 and not 15.
- In Python **indentation** determines the body: **4 spaces** per level, and `if …:`, `while …:`, `for …:` and `def …:` end with a colon. Too little or too much indentation changes the meaning or causes an error message.
- Other languages and structure diagrams look different (brackets, `end`, boxes); the idea stays the same.

## Typical misconceptions

| Misconception | Counterexample in the simulation |
|---|---|
| “The robot knows where it should go.” | If a turn is missing it walks into the wall: it stops, the block turns red, the message names line and reason. |
| “If it works in one world, it is correct.” | Level 5 with `range(5)`: world 2 ✓, worlds 1 and 3 ✗. |
| “`if` repeats as long as the condition holds.” | Three coins on one square: `if on_coin(): pick()` picks up **one**, `while on_coin(): pick()` all three. |
| “`count = count + 1` is a false equation.” | The variable table shows old value → new value. |
| “An own command runs at `def`.” | At `def` it says “defined (not yet executed)”, the robot stays where it is. |
| “A loop makes the program faster.” | Stairs: 5 instead of 16 blocks, but both programs execute 16 commands. |

## Try it out

- [Level 1: straight ahead](?mode=bauen&lv=gerade&_hide=1): the starter program has 2 blocks. Complete it.
- [Stairs with repeat](?mode=bauen&lv=treppe&prg=for%20i%20in%20range%284%29%3A%7C%3Emove%28%29%7C%3Eturn_left%28%29%7C%3Emove%28%29%7C%3Eturn_right%28%29&ed=blocks&_hide=1): 5 blocks, 16 commands. Switch [to text](?mode=bauen&lv=treppe&prg=for%20i%20in%20range%284%29%3A%7C%3Emove%28%29%7C%3Eturn_left%28%29%7C%3Emove%28%29%7C%3Eturn_right%28%29&ed=text&_hide=1).
- [Fixed count, only one world works](?mode=bauen&lv=bis-wand&prg=for%20i%20in%20range%285%29%3A%7C%3Emove%28%29&wv=2&_hide=1): look at the results of the three test worlds.
- [Loop up to the wall](?mode=bauen&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=3&_hide=1): passes all three worlds.
- [if does not repeat](?mode=ablauf&lv=frei&w=.3../....@1,0,E&prg=if%20on_coin%28%29%3A%7C%3Epick%28%29&_hide=1): three coins, one `pick()`.
- [Counter step by step](?mode=ablauf&lv=zaehlen&prg=count%20%3D%200%7Cwhile%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Eif%20on_coin%28%29%3A%7C%3E%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%29&wv=1&_hide=1): watch the variable table.
- [Own command in the call stack](?mode=ablauf&lv=stufen&prg=def%20step%28h%29%3A%7C%3Eturn_left%28%29%7C%3Efor%20i%20in%20range%28h%29%3A%7C%3E%3Emove%28%29%7C%3Eturn_right%28%29%7C%3Emove%28%29%7C%7Cstep%281%29%7Cstep%282%29%7Cstep%283%29&_hide=1): `step(1)`, `step(2)`, `step(3)`.
- [Maze, right-hand rule](?mode=bauen&lv=labyrinth&prg=while%20not%20on_goal%28%29%3A%7C%3Eif%20right_is_clear%28%29%3A%7C%3E%3Eturn_right%28%29%7C%3E%3Emove%28%29%7C%3Eelif%20front_is_clear%28%29%3A%7C%3E%3Emove%28%29%7C%3Eelse%3A%7C%3E%3Eturn_left%28%29&_hide=1): the same program in two mazes.
- [Endless loop](?mode=bauen&lv=frei&prg=while%20True%3A%7C%3Eturn_left%28%29&ed=text&_hide=1): read the message about the step limit.
- [Build a world](?mode=welt&ww=8&wh=5&_hide=1): your own world, then “Program with this world”.
- [Practice](?mode=ueben&qn=1&_hide=1): twelve kinds of tasks on basic and advanced level.

## Tasks

**Basic level**

**1. Straight ahead.** The robot stands on the left, the goal is 5 squares away. The starter program has `move()` twice. Complete it and check. [Level 1](?mode=bauen&lv=gerade&_hide=1)

<details>
<summary>Solution</summary>

You need `move()` 5 times: 3 more. With 4 commands the robot stops one square before the goal; the level is solved only when it stands **on** the goal square.

</details>

**2. Where is the robot?** The robot is in column 1, row 2 (counted from 0, top left) and faces east. What is its position after `move()`, `move()`, `turn_left()`, `move()`? [To check](?mode=ablauf&lv=frei&w=....../....../.>..../....../......&prg=move%28%29%7Cmove%28%29%7Cturn_left%28%29%7Cmove%28%29&_hide=1)

<details>
<summary>Solution</summary>

Two squares east: column 3, row 2. Left turn: facing north. One square north: row 1. Result: **column 3, row 1, facing north**. Turning changes only the direction, not the square.

</details>

**3. Three times left.** The robot faces east and executes `turn_left()` three times. Which way does it face? Which single command would have had the same effect? [Try it](?mode=ablauf&lv=frei&w=....../....../.>..../....../......&prg=turn_left%28%29%7Cturn_left%28%29%7Cturn_left%28%29&_hide=1)

<details>
<summary>Solution</summary>

East → north → west → **south**. A single `turn_right()` does the same.

</details>

**4. Which line?** In level 1 six `move()` stand one below the other. What does the simulation report, and what must you change? [Look at the program](?mode=bauen&lv=gerade&prg=move%28%29%7Cmove%28%29%7Cmove%28%29%7Cmove%28%29%7Cmove%28%29%7Cmove%28%29&_hide=1)

<details>
<summary>Solution</summary>

“Line 6: There is a wall in front of the robot (facing east). It stops.” After 5 steps the robot is on the goal, the sixth `move()` goes over the edge. Because an error occurred, the level does not count as solved. Fix: delete the sixth `move()`.

</details>

**5. Stairs: blocks and commands.** Compare the stairs with `for i in range(4):` and as a plain sequence of 16 instructions. How many blocks does each program have, and how many robot commands are executed? [With loop](?mode=bauen&lv=treppe&prg=for%20i%20in%20range%284%29%3A%7C%3Emove%28%29%7C%3Eturn_left%28%29%7C%3Emove%28%29%7C%3Eturn_right%28%29&_hide=1)

<details>
<summary>Solution</summary>

With loop: 5 blocks (the loop and 4 commands inside), 16 commands executed (4 · 4). As a sequence: 16 blocks, 16 commands. The loop makes the **program shorter**, not the run faster.

</details>

**6. How often `move()`?** `for i in range(3):` with two `move()` in the body. How often is `move()` executed, and where does the robot end up if it starts at the left edge of a world 8 squares wide, facing east? [To check](?mode=ablauf&lv=frei&w=%3E......./......../........&prg=for%20i%20in%20range%283%29%3A%7C%3Emove%28%29%7C%3Emove%28%29&_hide=1)

<details>
<summary>Solution</summary>

3 · 2 = 6 times. The robot is in column 6 (counted from 0), facing east.

</details>

**7. One coin is left behind.** The row of coins has 6 coins. What happens with `for i in range(5):`, `move()`, `pick()`? [Try it](?mode=bauen&lv=muenzreihe&prg=for%20i%20in%20range%285%29%3A%7C%3Emove%28%29%7C%3Epick%28%29&_hide=1)

<details>
<summary>Solution</summary>

The robot collects 5 coins (10 commands), the program ends without an error, but the message says that the program is finished but not yet solved because 1 coin is still in the world. You need `range(6)`. Count the passes, not the last value of `i`.

</details>

**Advanced level**

**8. How often is it checked?** The program `while front_is_clear(): move()` runs in corridors with 3, 5 and 8 free squares. How often is `move()` executed, how often is the condition checked? [Level 5, world 1](?mode=ablauf&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=1&_hide=1), [world 2](?mode=ablauf&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=2&_hide=1), [world 3](?mode=ablauf&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=3&_hide=1)

<details>
<summary>Solution</summary>

`move()`: 3, 5 and 8 times. Condition: **4, 6 and 9 times**, because after the last step it is checked once more and is then false. The number of checks is always 1 more than the number of passes.

</details>

**9. Fixed count or sensor?** Test `for i in range(5): move()` in all three worlds of level 5. In which world does it work, and what goes wrong in the others? [Program](?mode=bauen&lv=bis-wand&prg=for%20i%20in%20range%285%29%3A%7C%3Emove%28%29&wv=1&_hide=1)

<details>
<summary>Solution</summary>

World 1 (3 free squares): ✗, in line 2 the robot is in front of the wall after 3 steps. World 2 (5 free squares): ✓. World 3 (8 free squares): ✗, after 5 steps the program is over and the robot is not on the goal. The program fits one length **only by chance**; with `while front_is_clear():` all three work.

</details>

**10. if or while?** There are 3 coins on the robot's square. How many does `if on_coin(): pick()` collect, how many `while on_coin(): pick()`? How often is the condition checked in each case? [if](?mode=ablauf&lv=frei&w=.3../....@1,0,E&prg=if%20on_coin%28%29%3A%7C%3Epick%28%29&_hide=1), [while](?mode=ablauf&lv=frei&w=.3../....@1,0,E&prg=while%20on_coin%28%29%3A%7C%3Epick%28%29&_hide=1)

<details>
<summary>Solution</summary>

`if`: 1 coin, 1 check; 2 coins stay. `while`: 3 coins, 4 checks (true three times, then false). `if` checks **once**, `while` checks **again and again**.

</details>

**11. Coins here and there.** In level 6 the coins lie somewhere else in every world. Why does `while front_is_clear(): move()` followed by `pick()` stop with an error, and how do you fix it? [Faulty program](?mode=bauen&lv=luecken&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Epick%28%29&wv=1&_hide=1), [Sample solution](?mode=bauen&lv=luecken&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Eif%20on_coin%28%29%3A%7C%3E%3Epick%28%29&wv=1&_hide=1)

<details>
<summary>Solution</summary>

The first square after the start has no coin: “Line 3: There is no coin on this square.” `pick()` may only be called when there is a coin. Fix: `if on_coin():` in front of `pick()`. Then it works in all three worlds.

</details>

**12. Counter.** In level 8 the program `count = 0`, `while front_is_clear():`, `move()`, `if on_coin(): count = count + 1`, and finally `print(count)` prints the number of coins. What does it print in world 1? What happens if `count = count + 1` is not inside the `if` branch? [Correct](?mode=ablauf&lv=zaehlen&prg=count%20%3D%200%7Cwhile%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Eif%20on_coin%28%29%3A%7C%3E%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%29&wv=1&_hide=1), [without if](?mode=bauen&lv=zaehlen&prg=count%20%3D%200%7Cwhile%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%29&wv=1&_hide=1)

<details>
<summary>Solution</summary>

World 1 has 4 coins: output **4**. Without `if` it counts at every step, that is the number of steps: output **8**, expected 4. The program runs without an error and still gives the wrong result: a program can “run” and be wrong.

</details>

**13. Sum.** What does `count = 0`, `for i in range(5): count = count + i`, `print(count)` print? Explain with the variable table. [Step view](?mode=ablauf&lv=frei&w=%3E.&prg=count%20%3D%200%7Cfor%20i%20in%20range%285%29%3A%7C%3Ecount%20%3D%20count%20%2B%20i%7Cprint%28count%29&_hide=1)

<details>
<summary>Solution</summary>

`i` runs from 0 to 4, so 0 + 1 + 2 + 3 + 4 is added up: output **10**. The table shows `count` going from 0 to 0, 1, 3, 6 and finally 10. Anyone expecting 1 to 5 (result 15) forgets that `range` starts at 0.

</details>

**14. How far does `go(n)` run?** With `def go(n):` (a loop with `move()`) and the calls `go(1)`, `go(2)`, `go(3)`, `turn_right()`, `go(4)` the robot starts at the top left facing east. How many squares does it run, and where does it end up? [Step view](?mode=ablauf&lv=frei&w=%3E....../......./......./......./.......&prg=def%20go%28n%29%3A%7C%3Efor%20i%20in%20range%28n%29%3A%7C%3E%3Emove%28%29%7C%7Cgo%281%29%7Cgo%282%29%7Cgo%283%29%7Cturn_right%28%29%7Cgo%284%29&_hide=1)

<details>
<summary>Solution</summary>

1 + 2 + 3 + 4 = **10 squares**. First 6 east (column 6), then 4 south (row 4): it stands in column 6, row 4, facing south. At `def` itself nothing moves; only each call runs the loop.

</details>

**15. Square.** The square in level 7 consists of four sides of three squares each. How many squares are painted, how many robot commands are executed, and how many blocks does the solution with nested loops have? [Level 7](?mode=bauen&lv=quadrat&prg=for%20i%20in%20range%284%29%3A%7C%3Efor%20j%20in%20range%283%29%3A%7C%3E%3Epaint%28%29%7C%3E%3Emove%28%29%7C%3Eturn_right%28%29&ed=text&_hide=1)

<details>
<summary>Solution</summary>

Painted: 4 · 3 = **12 squares** (the border of a 4 × 4 square; each corner counts for one side only). Commands: 4 · (3 · `paint()` + 3 · `move()` + `turn_right()`) = 4 · 7 = **28**. Blocks: 5 (two loops, `paint`, `move`, `turn_right`).

</details>

**16. Forever?** What does the simulation report for `while True: turn_left()`, and why is the message not “The program never ends”? [Try it](?mode=bauen&lv=frei&prg=while%20True%3A%7C%3Eturn_left%28%29&ed=text&_hide=1)

<details>
<summary>Solution</summary>

“Stopped after 2000 steps (step limit).” The condition `True` never changes. The simulation stops as a precaution; it does not prove that the loop would be endless, it can only stop after a fixed number of steps. Remedy: a condition that the program changes, for example `front_is_clear()`.

</details>

## Unplugged: without a computer

The robot can be acted out without any technology.

1. Mark a grid on the floor with masking tape or chalk (about 6 × 5 squares). Walls made of chairs or books, coins made of paper, a card for the goal square.
2. Prepare **arrow cards**: “ahead” (`move()`), “left” (`turn_left()`), “right” (`turn_right()`), plus “pick up” and “put down”. A card “repeat 4 times” with a bracket made of card strips.
3. A group lays out a program as a sequence of cards. **One person plays the robot**, hears the cards read out in order and does **exactly** that, nothing else. If the person walks into a wall they stop, and the group names the “line” (card number).
4. Swap: whoever played the robot writes the next program. Finally solve the same task with fewer cards (using “repeat”).
5. For advanced groups: sensor cards (“wall in front of you?”) and branch cards. The robot person answers only “yes” or “no”.

What matters is that the “robot” **does not think along**: this makes visible that every gap in the program leads to an error.

## For teachers

**Use:** The simulation suits lower secondary school (blocks, levels 1 to 6) and the transition to text programming (text view, variables, own commands, step view with variable table). Programs are stored in the link and are **only read, not executed** when it is opened; this way finished or faulty programs can be handed out.

**Order of the levels:**

| Level | Idea |
|---|---|
| 1 Straight ahead, 2 Round the corner | sequence, a turn changes only the direction |
| 3 Stairs, 4 Row of coins | repetition with a fixed count |
| 5 Up to the wall | conditional repetition, several test worlds |
| 6 Coins here and there | branch with a sensor |
| 7 Paint a square | nested loops |
| 8 Count the coins | variable as a counter |
| 9 About turn, 10 Steps | own command, parameter |
| 11 Maze | `while` with `if`, `elif`, `else` (right-hand rule) |
| 12 Free world | own tasks in self-built worlds |

**Differentiation:** The basic level (tasks 1 to 7) works with blocks and small predictions. Faster learners switch to the text view and solve tasks 8 to 16. High achievers can invent their own tasks with test worlds in “Build a world” that a `for` passes and a `while` does not (or the other way round). Support: sample solution and starter program by button, single steps in the step view, the unplugged version beforehand.

**Always predict first:** Estimate on paper first (end position, number of commands, output), then run it. This sharpens the picture of a program as an exact instruction.

**Limits:** The teaching language is a small Python-like subset without classes and libraries. The mini world is a grid; real robots have measurement errors, inertia and sensor noise.
