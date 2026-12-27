---
description: "Play Nim and tic-tac-toe against the computer, find winning positions, open game trees, understand minimax and alpha-beta and put the Turing test into context."
---

## What is it about?

In **two-player games** such as Nim or tic-tac-toe the players move in turn, both see everything and there is no chance involved. That is why a die has no place here. Such games can be drawn as a **game tree**:

- The **root** is the starting position.
- Every **node** is a position, every **edge** a move.
- The **leaves** are the positions in which the game is over.

Rating the tree from the bottom up gives the best move in every position. That is what a program does: it calculates, it does not guess and it does not think like a human.

## Playing Nim

There are matches on the table. Each side takes 1, 2 or 3 matches in turn. Whoever takes the **last** one wins. You can change the maximum and switch so that the last match **loses**.

The computer has three levels:

| Level | How it moves |
| --- | --- |
| random | any allowed number |
| limited lookahead | wins at once if it can and avoids giving you an immediate win if possible |
| perfect | always into a losing position for you, if there is one |

[Play with 15 matches](?mode=nim&n=15) · [against the perfect computer with hint](?mode=nim&n=12&st=p&hi=1) · [the last match loses](?mode=nim&n=13&rv=l) · [the computer starts](?mode=nim&n=10&fs=c)

## Winning positions

Think backwards, starting with 0 matches:

1. **0 matches:** the opponent took the last one. The player to move has lost: a **losing position** (L).
2. **1, 2, 3 matches:** take them all and win: **winning positions** (W).
3. **4 matches:** every move leads to 3, 2 or 1, a winning position for the opponent: L.
4. And so on.

The rule: a position is **L** if you can only reach W positions from it. It is **W** if you can reach at least one L position. With at most 3 matches the losing positions are exactly the **multiples of 4**. Reason: if the opponent takes k matches, you take 4 − k. A multiple of 4 remains again, finally 0.

[Sort the numbers](?mode=gewinn&gs=0) · [see the rule](?mode=gewinn&gs=99&gx=8) · [at most 4: multiples of 5](?mode=gewinn&m=4&gs=99) · [the last one loses](?mode=gewinn&rv=l&gs=99)

**The starting player does not always win:** with 12 matches the starter loses if the opponent answers correctly.

## Game tree

For small heaps the whole tree can be shown. Tap nodes to open or close them, then rate it stage by stage from the bottom.

| Matches (1 or 2 each) | nodes | leaves | different positions |
| --- | --- | --- | --- |
| 2 | 4 | 2 | 3 |
| 4 | 12 | 5 | 5 |
| 6 | 33 | 13 | 7 |

The tree grows much faster than the number of positions because the same position is reached in different ways. If equal positions are **merged**, each one has to be rated only once.

[Tree for 4 matches](?mode=baum&tn=4) · [fully rated](?mode=baum&tn=5&tl=6&bw=7) · [merged](?mode=baum&tn=6&tm=3&bw=7&zu=1)

## Tic-tac-toe

Every free square shows how the game ends after that move if both sides play perfectly afterwards: **wins**, **draw** or **loses**. The empty position has the value draw. **So a draw does not mean that someone played badly.**

[From the start](?mode=ttt) · [O to move: which moves lose?](?mode=ttt&tb=x...o...x&ts=o) · [against random moves](?mode=ttt&lv=z)

## Minimax (advanced)

The leaves carry numbers; the larger, the better for the first side (**MAX**). The other side (**MIN**) wants small numbers. From the bottom up you take minimum and maximum in turn.

Example with the leaves 3, 5, 2, 9: MIN picks 3 on the left and 2 on the right, MAX above picks 3.

**Outlook alpha-beta:** you do not have to work through every tree completely. In the example, after the 2 on the right it is already clear that MAX gets at most 2 there, less than the 3 on the left. The leaf 9 is no longer needed. The value of the root stays the same.

[Four leaves](?mode=minimax&md=2&lb=3%2C5%2C2%2C9) · [the same with alpha-beta](?mode=minimax&md=2&lb=3%2C5%2C2%2C9&ab=1) · [tree with 16 leaves](?mode=minimax&md=4&ms=7&ab=1)

## Human or machine

**Counting:** nine squares with three options give 3⁹ = 19,683 fillings. 5,478 positions are reachable in a game, 765 ignoring rotations and reflections. There are 255,168 different games.

**Big games:** draughts and chess have huge numbers of positions. Draughts was solved in 2007 with very great effort. Chess is not solved; the number of positions is estimated at about 10⁴⁴. Programs still play very strongly because they search only part of the tree and estimate positions. That is not **perfect** play.

**Turing test:** in 1950 Alan Turing suggested judging a program by whether it can be told apart from a human in a written conversation. Playing well alone does not answer this question.

[Counting](?mode=mensch) · [Big games](?mode=mensch&th=gross) · [Turing test](?mode=mensch&th=turing)

## Try it

- Play Nim five times against the level “perfect”. With which number of matches can you win?
- Set the maximum to 5. Where are the losing positions now?
- Try to beat “perfect” at tic-tac-toe. Can you?
- With alpha-beta, predict which leaves will be cut off.

## Tasks

The mode “Practice” has twelve kinds of tasks, six basic and six higher level. [Start the tasks](?mode=ueben&qn=1)

1. There are 22 matches, at most 3 per turn, the last one wins. How many do you take?

<details><summary>Show solution</summary>

22 divided by 4 leaves remainder 2. Take 2 and leave 20.

</details>

2. Same rules, but the last match loses. There are 11 matches. [Load task](?mode=nim&n=11&rv=l&_hide=1)

<details><summary>Show solution</summary>

The losing positions are 1, 5, 9, 13. From 11 take 2 and leave 9.

</details>

3. Draw the game tree for 3 matches (1 or 2 each) and rate it. Then open the nodes to compare. [Load task](?mode=baum&tn=3&tl=0&_hide=1)

<details><summary>Show solution</summary>

The tree has 7 nodes and 3 leaves. The root 3 is a losing position: both children (2 and 1) are winning positions.

</details>

4. A tree with two moves per position has the leaves 4, 7, 1, 8. MAX starts. What is the value of the root? [Load task](?mode=minimax&md=2&lb=4%2C7%2C1%2C8&_hide=1)

<details><summary>Show solution</summary>

MIN picks 4 and 1, MAX picks 4. With alpha-beta the leaf 8 is not needed.

</details>

## Ideas for teaching

- **Without a computer:** play Nim in pairs with matches, coins or game pieces. Play first, then make a table “win or lose?”.
- The class against the computer: who finds the rule first?
- Draw the game tree for 4 matches on paper and colour equal positions.
- Act out the Turing test: questions on slips of paper, answers passed over a screen.

### Common misconceptions

| Claim | Correction in the simulation |
| --- | --- |
| “The starting player always wins.” | Winning positions: with multiples of 4 the starter loses. |
| “The computer thinks like a human.” | Tic-tac-toe shows the number of positions checked. |
| “The computer guesses the move.” | It checks all replies; it does not need to guess. |
| “Every tree has to be worked through completely.” | Merging and alpha-beta save work. |
| “A computer can play every game perfectly.” | Big games: chess is not solved. |
| “A draw means someone played badly.” | The empty tic-tac-toe position has the value draw. |
