---
description: "Processes and scheduling: timeline and states, First Come First Served, Shortest Job First, Round Robin and priorities, waiting times, time slice and starvation, with tasks."
---

## What is it about?

On your computer music, browser and word processor seem to run at the same time. A **processor core** can only execute **one** instruction stream at a time, though. So the operating system keeps deciding who may run next. This decision is called **scheduling**.

A **process** is a program that is being executed. In the simulation every process has

- an **arrival time** (from when it wants to run),
- a **CPU time** (how many time units it needs the core),
- a **priority** (only for priority scheduling; 1 is the highest).

It is like a checkout: everybody queues, and a rule says who is next.

[Four processes by arrival](?mode=ablauf&alg=fcfs&st=0) · [The same with Round Robin](?mode=ablauf&alg=rr&q=2&st=6)

## The states

| State | Meaning |
| --- | --- |
| ready | wants to run, stands in the queue |
| running | currently has the core |
| blocked | waits for input or output and cannot run |
| finished | all done |

A process moves from **ready** to **running** when it is chosen. It goes back to **ready** when it is interrupted. If it has to wait for data it becomes **blocked** and from there **ready** again.

[One process does input/output](?mode=ablauf&alg=fcfs&io=1&st=3) · [Idle: nobody is ready](?mode=ablauf&a1=2&b1=3&a2=3&b2=2&a3=9&b3=4&n=3&st=7)

## The strategies

- **First Come First Served (FCFS):** whoever comes first runs first, until finished.
- **Shortest Job First (SJF):** when the core is free, the ready process with the shortest CPU time is next. Nobody is interrupted.
- **Shortest Remaining Time First (SRTF):** like SJF, but a newly arrived process interrupts if its remaining time is smaller.
- **Round Robin (RR):** everyone gets a **time slice** in turn. Whoever is not finished queues again.
- **Priority Scheduling:** the most important priority goes first. Here nobody is interrupted.

### Tie rules

- Equal CPU time, remaining time or priority: first the **earlier arrival** counts, then the **name** (A before B).
- SRTF only interrupts if the other remaining time is **strictly smaller**.
- Round Robin: when a slice ends, a **newly arrived process enters the queue before the interrupted one**. So does a process returning from input/output.

[Five strategies side by side](?mode=vergleich) · [A long process first](?mode=vergleich&a1=0&b1=10&a2=1&b2=1&a3=2&b3=2&a4=3&b4=1) · [All arrive together](?mode=vergleich&a1=0&b1=6&p1=2&a2=0&b2=3&p2=3&a3=0&b3=8&p3=1&a4=0&b4=2&p4=4)

## Key figures

- **Turnaround time** = finish − arrival
- **Waiting time** = turnaround − CPU time (minus the input/output time, if any)
- **Response time** = first start − arrival

**Waiting time** counts the time in the queue. The **state “blocked”** is something else: waiting for input or output.

### Worked example

A (arrival 0, CPU time 5), B (1, 3), C (2, 8), D (3, 2):

| Strategy | Timeline | mean waiting time |
| --- | --- | --- |
| FCFS | A 0–5, B 5–8, C 8–16, D 16–18 | 5.75 |
| SJF | A 0–5, D 5–7, B 7–10, C 10–18 | 4 |
| SRTF | A 0–1, B 1–4, D 4–6, A 6–10, C 10–18 | 3.5 |
| RR (slice 2) | A 0–2, B 2–4, C 4–6, A 6–8, D 8–10, B 10–11, C 11–13, A 13–14, C 14–18 | 7.25 |

Without switching cost SRTF never has a larger mean waiting time than the other strategies. But for that you must know the CPU times in advance. Real systems can only **estimate** them.

[Key figures of the example](?mode=zahlen&alg=srtf&sel=1) · [Response time with Round Robin](?mode=zahlen&alg=rr&q=2&mt=r&sel=3)

## Time slice and switching

When changing to another process the operating system has to save the old state and load the new one. This is a **context switch**; it costs time in which nobody makes progress.

- **Very small slice:** quick first response, but much time is lost switching.
- **Very large slice:** nobody is interrupted; Round Robin turns into First Come First Served.

In the simulation switching costs whole time units so that you can see it. In real computers it is far shorter than a time slice. Only changing to **another** process counts, not the first start and not a start after idle time.

[Slice 1 with switching cost](?mode=scheibe&q=1&cs=1) · [Slice 4](?mode=scheibe&q=4&cs=1) · [Large slice](?mode=scheibe&q=12)

## Fairness and starvation

If more important or shorter processes keep arriving, a process may wait very long or forever. This is called **starvation**.

One remedy is **ageing**: the longer a process waits, the higher its priority becomes. Sooner or later it gets its turn.

[Starvation with priorities](?mode=fair&fa=hunger&hn=6&al=0) · [With ageing](?mode=fair&fa=hunger&hn=6&al=2) · [Starvation with Shortest Job First](?mode=fair&fa=hunger&hs=sjf&hn=8)

## At once or one after another?

With short time slices the core changes so quickly that all programs seem to run at once. Still, in every time unit only one is running. **Really at once** needs **several cores**. A single process does not get faster that way.

[From a distance and up close](?mode=fair&fa=illusion&st=7) · [Outlook: two cores](?mode=fair&fa=kerne&km=2)

## How to use the simulation

- **Set the processes:** “Number of processes”, then “Set process” (1 = A, 2 = B, …) and arrival and CPU time. You can also tap a row of the table.
- **Timeline:** one time unit after another with the buttons or “Play”.
- **Practice:** twelve kinds of task on two levels.

## Tasks

**1.** Load [the example](?mode=ablauf&alg=fcfs&st=99&_hide=1). Draw the FCFS timeline yourself, then reveal.

<details><summary>Show solution</summary>

A 0–5, B 5–8, C 8–16, D 16–18.

</details>

**2.** For [the same processes](?mode=zahlen&alg=sjf&_hide=1) calculate the waiting times with Shortest Job First.

<details><summary>Show solution</summary>

A 0, B 6, C 8, D 2. Mean: 16 ÷ 4 = 4.

</details>

**3.** A process arrives at 4, needs 3 time units and finishes at 12. State turnaround and waiting time.

<details><summary>Show solution</summary>

Turnaround 12 − 4 = 8, waiting 8 − 3 = 5.

</details>

**4.** A (0, 4), B (0, 3), C (0, 2) with Round Robin, slice 2. Who finishes when?

<details><summary>Show solution</summary>

A 0–2, B 2–4, C 4–6 (C finishes at 6), A 6–8 (A at 8), B 8–9 (B at 9).

</details>

**5.** Why is it a bad idea to work with [slice 1 and switching cost](?mode=scheibe&q=1&cs=1&_hide=1)?

<details><summary>Show solution</summary>

There is a switch after almost every time unit. In the example 13 of 31 units are lost.

</details>

**6.** Name a situation in which Shortest Job First is unfair.

<details><summary>Show solution</summary>

A long process waits while short ones keep arriving. It starves.

</details>

**7.** (advanced) A core has five processes and is busy all the time. Does that mean everybody gets an answer quickly? Explain.

<details><summary>Show solution</summary>

No. Utilisation only says there is never idle time. With FCFS a long process may be first and short ones wait long for their first start.

</details>

**8.** (advanced) Explain why ageing prevents starvation.

<details><summary>Show solution</summary>

The priority of a waiting process keeps improving until it is at least as important as every newcomer. Among equals the earlier arrival counts, so it goes before everyone who came later.

</details>

**9.** (advanced) Which information does Shortest Job First need that a real operating system does not have?

<details><summary>Show solution</summary>

The CPU time a process still needs. It can only be estimated from past behaviour.

</details>

## Unplugged: a checkout in the classroom

Write processes on cards (name, arrival, CPU time). One person is “the core” and at each knock puts a chip on the card that is running. Play FCFS, SJF and Round Robin and compare who lay waiting and for how long.

## Limits of the model

- Times are **whole units** and CPU times are known in advance.
- Real operating systems mix several methods and queues and consider much more.
- Switching is far shorter there than a time slice.
- The several cores are only an outlook (First Come First Served).

## Ideas for the classroom

- Ask for a prediction before every step.
- Invent processes for which one strategy is especially bad.
- Discuss: what is fair at a checkout, in a waiting room, when printing? Which rule suits which?

## For teachers

**Misconceptions** addressed in “Misconceptions”: one core runs several programs at once; shortest first is always best; smaller time slices are always better; waiting and turnaround time are the same; priority makes programs faster; 100% utilisation means everyone is served quickly.

[Misconception: at once](?mode=irrtum&ir=1) · [shortest first](?mode=irrtum&ir=2) · [small slice](?mode=irrtum&ir=3) · [waiting time](?mode=irrtum&ir=4) · [priority](?mode=irrtum&ir=5) · [utilisation](?mode=irrtum&ir=6)

The basic level manages with the timeline, the states and FCFS, SJF and Round Robin. For upper secondary classes SRTF, response time, switching cost, ageing and the question of estimating CPU times are suitable.
