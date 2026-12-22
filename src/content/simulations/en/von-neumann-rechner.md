---
description: "Von Neumann computer and assembly language: structure, instruction cycle, a small instruction set, loops, instruction or number, bottleneck and tasks."
---

## What is it about?

A **von Neumann computer** is a plan for building computers. It runs a program one instruction after another. The program lies in memory, together with the data. This basic idea comes from a draft of 1945, linked to the name John von Neumann. [Tap the plan](?mode=aufbau&tl=sw)

| Part | Task |
|---|---|
| **control unit** | fetches instructions, decodes them and controls the other parts |
| **program counter** (PC) | holds the address of the next instruction |
| **instruction register** (IR) | holds the instruction being executed |
| **arithmetic unit** | adds, subtracts and checks results |
| **accumulator** (AC) | remembers exactly one number, the latest result |
| **memory** | 32 cells (0 to 31) of 12 bits each, for program and data |
| **input/output** | brings numbers in (`IN`) and out (`OUT`) |
| **bus** | connects everything: the **address bus** names the cell, the **data bus** carries the content |

The program counter and the instruction register belong to the control unit, the accumulator to the arithmetic unit. [The bus](?mode=aufbau&tl=bus)

## The instruction cycle: fetch, decode, execute

Every instruction runs in three phases. The example is `LOAD 5`. Cell 5 holds the number 23. [Step by step](?mode=zyklus&bs=p1&st=1)

1. **Fetch:** the program counter (0) sends the address along the address bus.
2. **Fetch:** cell 0 sends `LOAD 5` along the data bus into the instruction register.
3. **Fetch:** the program counter counts on by 1, to 1.
4. **Decode:** the control unit splits the instruction into `LOAD` and `5`.
5. **Execute:** the address 5 goes along the address bus.
6. **Execute:** cell 5 sends a copy of 23 to the accumulator.

So the program counter grows already **while fetching**. A jump later writes a new number into it. [A jump](?mode=zyklus&bs=p2&st=26)

## The instruction set

**This instruction set is made up for the simulation.** Real processors have other instructions.

| Instruction | Example | Effect |
|---|---|---|
| `LOAD` | `LOAD 5` | copy the content of cell 5 to the accumulator |
| `LOAD #` | `LOAD #5` | put the number 5 itself into the accumulator |
| `STORE` | `STORE 7` | write the accumulator into cell 7 |
| `ADD` | `ADD 6`, `ADD #1` | add the value of the cell or the number |
| `SUB` | `SUB 6`, `SUB #1` | subtract the value of the cell or the number |
| `JMP` | `JMP 0` | always jump to cell 0 |
| `JZ` | `JZ 8` | jump if the accumulator is 0 |
| `JN` | `JN 8` | jump if the accumulator is negative |
| `IN` | `IN` | put the next input into the accumulator |
| `OUT` | `OUT` | output the accumulator |
| `HALT` | `HALT` | stop |

- `LOAD 5` means the **address** 5. `LOAD #5` means the **number** 5.
- `DAT 23` is not an instruction. It stores the number 23 in a cell.
- A **label** is a name for a cell: `a: DAT 23`. Then you can write `LOAD a`.
- In the field “Your own program” `/` separates the instructions. A comment may follow `;`.
- Numbers with `#` go from 0 to 255, cells from 0 to 31.

```text
LOAD a / ADD b / STORE c / OUT / HALT
a: DAT 23 / b: DAT 17 / c: DAT 0
```

[Add two numbers](?mode=programm&bs=p1): at the end 40 is in the output and in cell 7.

## Branch and loop

Without a jump it always goes on with the next cell. With `JZ` and `JN` the program decides. With `JMP` it jumps back.

**Branch:** of two inputs the larger one is output. `SUB a` calculates “second minus first”. If that is negative, the first was larger. [With 23 and 17](?mode=programm&bs=p3): output 23.

**Loop with a counter:** the cell `n` counts down. At 0, `JZ` jumps out, otherwise `JMP` jumps up.

```text
loop: LOAD sum
      ADD n
      STORE sum
      LOAD n
      SUB #1
      STORE n
      JZ end
      JMP loop
end:  LOAD sum
      OUT
      HALT
n:    DAT 5
sum:  DAT 0
```

[Sum of 1 to 5](?mode=programm&bs=p4): output 15.

| Pass | `n` at the start | `sum` afterwards | `n` afterwards | goes on with |
|---|---|---|---|---|
| 1 | 5 | 5 | 4 | `JMP` |
| 2 | 4 | 9 | 3 | `JMP` |
| 3 | 3 | 12 | 2 | `JMP` |
| 4 | 2 | 14 | 1 | `JMP` |
| 5 | 1 | 15 | 0 | `JZ` jumps out |

Altogether 42 instructions are executed.

**Multiply by adding:** the computer cannot multiply. It adds 6 as often as `b` says, so 7 times. [6 · 7](?mode=programm&bs=p5): output 42.

## Instruction or number?

Each cell holds just 12 bits. The first 4 bits are the instruction, the next 8 bits the operand. You cannot tell from a bit pattern whether it is an instruction or a number.

| Reading of the same cell | Content |
|---|---|
| as an instruction | `LOAD 14` |
| as a number | 270 |
| hexadecimal | 10E |
| bits | `0001 0000 1110` |

[Look at this cell](?mode=speicher&pr=LOAD%2014%20%2F%20HALT&ze=0)

An empty cell holds 0. As an instruction this is `HALT`.

**HALT forgotten:** then the program counter runs into the data. In the [example](?mode=speicher&bs=p6&ze=3&nl=1) cell 3 holds the number 1281. This is also `ADD #1`, and the computer executes it.

**Number range:** numbers go from −2048 to 2047. 2047 + 1 gives −2048. This is an **overflow**. [Take a look](?mode=programm&bs=p8)

A program can also change cells that hold instructions. [A program changes itself](?mode=speicher&bs=p7&ze=0&nl=1)

## The bottleneck (advanced level)

In a von Neumann computer instructions and data use the **same** bus. Only one can go at a time. This is called the **von Neumann bottleneck**. The **Harvard architecture** has separate memories and paths for instructions and data.

The simulation counts **model ticks** of equal length. In both designs the next instruction may already be fetched while the previous one is executed, if the path is free. Example sum of 1 to 5:

| Ticks per access, for calculating | von Neumann | Harvard |
|---|---|---|
| 4 and 1 | 282 | 204 (saves 28 %) |
| 1 and 2 | 120 | 120 |
| 3 and 2 | 224 | 198 |
| 3 and 1 | 214 | 162 |

[Slow memory](?mode=flaschenhals&bs=p4&zm=4&zr=1): Harvard wins. [Fast memory](?mode=flaschenhals&bs=p4&zm=1&zr=2): no difference.

If the arithmetic unit calculates twice as fast (2 ticks become 1), the von Neumann computer needs 214 instead of 224 ticks. So the program does not become twice as fast. It waits for memory.

## Common mistakes

| Mistake | What is right | Disproved in |
|---|---|---|
| “Program and data lie apart.” | Both lie in the same memory. | [Data as instruction](?mode=speicher&bs=p6&ze=3&nl=1) |
| “`LOAD 5` loads the number 5.” | It loads the content of cell 5. Only `LOAD #5` loads the 5. | [Cycle](?mode=zyklus&bs=p1&st=6) |
| “`LOAD` takes the value out of the cell.” | The value is copied and stays there. | [Copy](?mode=zyklus&bs=p1&st=6) |
| “The processor sees the whole program at once.” | It fetches exactly one instruction cell per cycle. | [Fetch](?mode=zyklus&bs=p1&st=2) |
| “A jump only skips lines.” | `JMP` writes a new number into the program counter. | [Jump](?mode=zyklus&bs=p2&st=26) |
| “An arithmetic unit twice as fast makes everything twice as fast.” | The waiting time for memory stays. | [Bottleneck](?mode=flaschenhals&bs=p4&zm=3&zr=2) |

## How to use the simulation

Choose a topic at the top under **View**.

- **Structure:** tap a part and read what it does.
- **Instruction cycle:** with “Next step” a value travels along the bus.
- **Assembly:** choose an example or type your own program. With errors the message names the line.
- **Instruction or number?:** tap a memory cell.
- **Bottleneck:** set the ticks and compare.
- **Practice:** 12 kinds of task at two levels, in three of them you write a program.

## Tasks

Think first. Then open the link and check. If results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Bus.** While fetching, an address and an instruction travel. Which line takes what? [To the plan](?mode=aufbau&tl=bus&_hide=1)

<details>
<summary>Solution</summary>

The address goes along the **address bus**, the instruction along the **data bus**.
</details>

**2. Guess first, then check.** Which number is in the accumulator at the end? `LOAD #7 / ADD #5 / SUB #2 / HALT` [To check](?mode=programm&pr=LOAD%20%237%20%2F%20ADD%20%235%20%2F%20SUB%20%232%20%2F%20HALT&_hide=1)

<details>
<summary>Solution</summary>

7 + 5 − 2 = **10**.
</details>

**3. Guess first, then check.** What does `LOAD 3 / OUT / HALT / DAT 40` output? What about `LOAD #3`? [To check](?mode=programm&pr=LOAD%203%20%2F%20OUT%20%2F%20HALT%20%2F%20DAT%2040&_hide=1)

<details>
<summary>Solution</summary>

`LOAD 3` fetches the content of cell 3: **40**. `LOAD #3` loads the number **3**.
</details>

**4. One cycle.** In the adding program the first instruction is `LOAD 5`, cell 5 holds 23. What is in PC, IR, AC and cell 5 after this instruction? [To check](?mode=zyklus&bs=p1&st=1&_hide=1)

<details>
<summary>Solution</summary>

PC **1**, IR **LOAD 5**, AC **23**, cell 5 still **23**.
</details>

**5. Jump.** `LOAD #5 / SUB #4 / JZ 5 / OUT / HALT / HALT`: does it jump, and what is output? What changes with `SUB #5`? [To check](?mode=programm&pr=LOAD%20%235%20%2F%20SUB%20%234%20%2F%20JZ%205%20%2F%20OUT%20%2F%20HALT%20%2F%20HALT&_hide=1)

<details>
<summary>Solution</summary>

With `SUB #4` the result is 1. No jump, the output is **1**. With `SUB #5` the result is 0. `JZ 5` jumps, the program counter becomes 5, nothing is output.
</details>

**6. Write it yourself.** Read a number, add 8 and output the result. Test with input 4. [To the simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=4)

<details>
<summary>Solution</summary>

`IN / ADD #8 / OUT / HALT`, output **12**.
</details>

**7. Write it yourself.** Read two numbers and output their sum. Test with 20 and 6. [To the simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=20,6)

<details>
<summary>Solution</summary>

`IN / STORE 20 / IN / ADD 20 / OUT / HALT`, output **26**. Without `STORE` the second `IN` would overwrite the first number.
</details>

**Advanced level**

**8. Guess first, then check.** `HALT` is missing here. What is output, and what is in the accumulator at the end? [To check](?mode=programm&bs=p6&_hide=1)

<details>
<summary>Solution</summary>

Output **1282**. Then the number 1281 runs as `ADD #1`: the accumulator becomes **1283**. The next cell is empty, so `HALT`.
</details>

**9. Hexadecimal.** The first hex digit is the instruction code. Code 4 is `ADD`, code 5 is `ADD #`. Which instructions are 405 and 501? [To check](?mode=speicher&pr=DAT%201029%20%2F%20DAT%201281&fm=hex&_hide=1)

<details>
<summary>Solution</summary>

405 is `ADD 5`. 501 is `ADD #1`. As a number, 501 (hexadecimal) is 1281.
</details>

**10. Overflow.** A program loads 2047 and adds 1. What is output? [To check](?mode=programm&bs=p8&_hide=1)

<details>
<summary>Solution</summary>

**−2048**. The numbers wrap around, and the simulation reports the overflow.
</details>

**11. Memory accesses.** How often is memory accessed for `LOAD 6 / ADD 7 / STORE 6 / HALT`? [To check](?mode=zyklus&pr=LOAD%206%20%2F%20ADD%207%20%2F%20STORE%206%20%2F%20HALT&st=1&_hide=1)

<details>
<summary>Solution</summary>

4 instruction fetches and 3 data reads or writes: **7**. `HALT` is fetched too.
</details>

**12. Guess first, then check.** Sum of 1 to 5, 3 ticks per access. Calculating is shortened from 2 ticks to 1. Does the program become twice as fast? [To check](?mode=flaschenhals&bs=p4&zm=3&zr=2&_hide=1)

<details>
<summary>Solution</summary>

**No.** von Neumann: 224 ticks become 214. After revealing, set “Ticks for calculating” to 1.
</details>

**13. Write it yourself.** Read a number and output three times that number. Test with 4. [To the simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=4)

<details>
<summary>Solution</summary>

`IN / STORE 20 / ADD 20 / ADD 20 / OUT / HALT`, output **12**.
</details>

**14. Write it yourself.** Read a number. Output 1 if it is negative, otherwise 0. Test with −4 and 7. [To the simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=-4)

<details>
<summary>Solution</summary>

`IN / JN neg / LOAD #0 / OUT / HALT / neg: LOAD #1 / OUT / HALT`. Output 1 for −4 and 0 for 7. Each branch needs its own `HALT`.
</details>

## Unplugged: people as a computer

One person is the control unit, one the arithmetic unit. 32 envelopes are the memory, each with a slip inside. A finger on the board is the program counter. The messenger between memory and processor may carry only one slip at a time. This makes the bottleneck something you can feel.

## Limits of the model

- Real processors have many registers, caches and work on several instructions at once.
- Real instructions often differ in length and span several memory cells.
- The instruction set is made up. Every processor family has its own.
- The times in the bottleneck view are model ticks of equal length, not measurements.
- Today's computers mix both designs: separate caches, shared main memory.
- A program is stopped after 150 instructions. That does not mean it could never halt.

## For teachers

**Use:** “Structure” and “Instruction cycle” suit pupils from about year 9, “Assembly” afterwards. “Instruction or number?” deepens the idea of memory. The bottleneck belongs rather in the advanced course.

**Link to educational standards (draft, still to be checked):** The simulation supports describing the structure of a computer, reading, writing and testing small programs, explaining processes and judging the limits of a model.

**Sequence:** Start with “Structure” and `LOAD 5` (tasks 1 to 4). Then own programs (5 to 7). Then memory and numbers (8 to 10). Finally the bottleneck and more programs (11 to 14) and “Practice”.

**Misconceptions:** The table “Common mistakes” lists six with a link. Have pupils judge each statement before clicking.

**Differentiation:** Tasks 1 to 7 are basic level, 8 to 14 advanced level. Weaker groups change examples with “Change the program”. Strong groups write their own loops and compare the number of instructions.

**Key sentence:** The computer fetches an instruction, decodes it and executes it. Instructions and data are bit patterns in the same memory.
