---
description: "Write formulas with cell references, copy them with and without $, decide with IF, follow data flows and choose a fitting chart."
---

## Does the table calculate by itself?

At the school kiosk a pretzel costs €1.50. You sell 4 of them. The table should work this out. If the number changes, the result should change too.

A **spreadsheet** is a table that calculates. It consists of **cells**. Every cell has an **address**: first the column as a letter, then the row as a number. `B2` is in column B and row 2.

A cell holds a number, a text or a **formula**. A formula starts with `=`. In the cell you usually see only the **value**, the result of the formula.

`=B2*C2` means: take the value from `B2` times the value from `C2`. Such a pointer to another cell is called a **cell reference**.

[Open the table](?mode=tabelle&ts=kiosk&tz=D2) · [Copy a formula](?mode=kopieren&kf=kiosk&kd=frei&kz=D4) · [Write your own](?mode=schreiben&wn=1) · [IF](?mode=wenn&is=punkte&io=ge&ig=50&iz=3) · [Data flow](?mode=fluss&ff=versand&fs=0) · [Chart](?mode=diagramm&dd=geld&da=kreis&di=1) · [Practice](?mode=ueben&qn=1)

## The seven views

- **Table:** Tap a cell. Choose School kiosk, Long jump or Weather under “Example”. Change the content in the field “Cell content”. “Undo changes” restores everything.
- **Copying:** Tap an empty cell. The formula is copied there. Choose under “Fixed part of the second reference” what stays. “Copy to all cells” fills all cells that need the formula.
- **Write your own:** Eight tasks. Write the formula under “Your formula”. “Fill in a solution” shows one possible formula, “Next task” moves on.
- **IF:** Tap a row. Change “Comparison” and “Limit”.
- **Data flow:** Choose a “Formula”. “Next step” sends the data through the functions.
- **Chart:** Choose “Data” and “Kind of chart”. Tap a value and change it under “Value”.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Table

In the kiosk every row holds one item. The amount is price times number. At the bottom there are two totals.

| Cell | Content | Value |
|---|---|---|
| `D2` | `=B2*C2` | €6.00 |
| `D3` | `=B3*C3` | €8.00 |
| `C6` | `=SUM(C2:C5)` | 29 |
| `D6` | `=SUM(D2:D5)` | €26.00 |

`C2:C5` is a **range**: all cells from `C2` to `C5`. Functions calculate with whole ranges.

`SUM` adds, `AVERAGE` gives the mean. `MAX` and `MIN` find the largest and the smallest number. `COUNT` counts the numbers.

`AVERAGE`, `MAX`, `MIN` and `COUNT` skip empty cells and texts. But if you calculate directly with an empty cell, it counts as 0.

**Multiplication and division come first**: `=2+3*4` gives 14, `=(2+3)*4` gives 20.

Change a number: all formulas that use it recalculate at once. The formulas themselves stay the same.

If something goes wrong, a message appears. `#DIV/0!`: something is divided by 0. `#VALUE!`: something calculates with a text. `#REF!`: a reference points outside the table. `#CYCLE!`: the formula needs its own result.

[Pretzels: 5 instead of 4](?mode=tabelle&ts=kiosk&tz=D2&ta=C2%3D5) · [Text instead of a number](?mode=tabelle&ts=kiosk&tz=D3&ta=C3%3Dthree) · [Long jump: best jump](?mode=tabelle&ts=sport&tz=E2) · [Weather: mean](?mode=tabelle&ts=wetter&tz=E1)

## Copying

You do not want to type `=B2*C2` again for every row. Copy the formula. The **references move along**. Such a reference is called **relative**.

Example: copied from `D2` two rows down to `D4` it becomes `=B4*C4`. One column to the right, in `E2`, it becomes `=C2*D2`.

Sometimes a reference should stay. For the discount, the factor 0.8 is only in `E1`. A `$` fixes the part that comes directly after it. Here the sign has nothing to do with money.

| Notation | What stays fixed? |
|---|---|
| `E1` | nothing (relative) |
| `$E1` | the column |
| `E$1` | the row |
| `$E$1` | column and row (absolute) |

Without `$`, `=B2*E1` turns into `=B3*E2` in row 3. `E2` is empty, so the result is 0. With `$E$1` the factor stays where it is.

The times table needs two half-fixed references: `=$A2*B$1`. The number on the left always comes from column A, the number on top always from row 1.

[Price times number](?mode=kopieren&kf=kiosk&kd=frei&kz=D4) · [Discount: a `$` is missing](?mode=kopieren&kf=rabatt&kd=frei&kz=C3&kv=1) · [Discount: cell fixed](?mode=kopieren&kf=rabatt&kd=beide&kz=C3&kv=1) · [Times table](?mode=kopieren&kf=reihe&kd=zeile&kz=D4&kv=1)

## Write your own

Now you write the formulas yourself. You may type function names in English or German. In English a comma separates the entries.

A number is not enough. The formula is also tested with **other data**. If you only type `=38`, you get a message: the value is right for now, but not when the numbers change. So use cell references.

[Task 1](?mode=schreiben&wn=1) · [Only the number](?mode=schreiben&wn=5&wt=%3D38) · [With references](?mode=schreiben&wn=5&wt=%3DE1-B2*C2) · [Task 8: rounding](?mode=schreiben&wn=8)

## IF

With `IF` a cell makes a decision.

`=IF(B2>=50,"yes","no")`

First comes the **condition**, then the **then-value**, then the **else-value**. Texts are put in quotation marks.

| Points | condition `>=50` | result |
|---|---|---|
| 72 | true | yes |
| 50 | true | yes |
| 49 | false | no |

The comparisons are `=`, `<>` (not equal), `<`, `<=`, `>` and `>=`. Watch the limit: with `>=` the 50 counts, with `>` it does not. Each cell only checks its **own row**.

[Exactly on the limit](?mode=wenn&is=punkte&io=ge&ig=50&iz=3) · [Take an umbrella?](?mode=wenn&is=regen&io=ge&ig=2&iz=4) · [Postage](?mode=wenn&is=versand&io=ge&ig=30&iz=5)

## Data flow

Functions can be **chained**. The result of the inner function is the input of the outer one. A **data flow diagram** shows this with boxes and arrows.

In `=IF(SUM(B2:B4)>=30,0,4)` this happens in order:

1. `SUM` adds 12, 5 and 8. Result: 25.
2. The comparison checks 25 ≥ 30. Result: false.
3. `IF` picks the else-value. Result: 4.

With “own” you write your own formula. The picture holds at most five inputs.

[Postage](?mode=fluss&ff=versand&fs=0) · [Discount](?mode=fluss&ff=rabatt&fs=0) · [Purchase](?mode=fluss&ff=einkauf&fs=0) · [Own formula](?mode=fluss&ff=eigen&fe=%3D%28B2%2BB3%29*C4&fs=0)

## Chart

You can draw the same numbers in different ways. Which kind fits depends on the question.

**Columns** are good for comparisons, such as borrowed books per class. A **line** shows a development over time, such as the temperature during a week. A **pie** shows shares of a whole, such as spending in a month.

There are no values between class 7a and class 7b. So a line does not fit there.

With columns you should watch the axis. If it does **not start at 0**, small differences look huge. Try the switch “Axis starts at 0”.

[Spending as a pie](?mode=diagramm&dd=geld&da=kreis&di=1) · [Weather as a line](?mode=diagramm&dd=wetter&da=linie&di=1) · [Cut-off axis](?mode=diagramm&dd=buecher&da=saeulen&dn=0&di=1)

You find more about shares in percent with the [percentage bar](../../../mathematics/numbers-and-operations/percentage-bar/).

## Limits and going deeper

**Small table.** There are only a few functions here, real programs have hundreds. Names for cells, several sheets, filters and summary tables are missing. Computers do not always store decimal numbers exactly. The simulation shows at most two places. **Other programs** sometimes write functions and errors a little differently. Some warn about a circular reference instead of showing an error (draft).

**Read on:** Large amounts of data are often kept in a database: [Querying databases with SQL](../querying-databases-with-sql/). Tables can be put in order: [Comparing sorting algorithms](../../data-structures-algorithms/sorting/). `IF` is like a branch: [Programming step by step](../../algorithms-programming/programming-step-by-step/) and [Structure diagram](../../algorithms-programming/structure-diagram/).

### For older students: Rebuild it in Python

The program moves references the way copying does. A `$` fixes the part after it. Then it decides like `IF` over a list. It only knows the columns A to Z.

```python
import re

def copy(formula, columns, rows):
    def new(m):
        fix_c, col, fix_r, row = m.groups()
        if not fix_c:
            col = chr(ord(col) + columns)
        if not fix_r:
            row = str(int(row) + rows)
        return fix_c + col + fix_r + row
    return re.sub(r"(\$?)([A-Z])(\$?)(\d+)", new, formula)

print(copy("=B2*C2", 0, 2))
print(copy("=B2*$E$1", 0, 2))
print(copy("=$A2*B$1", 2, 2))

# Like IF: every row decides on its own
points = [72, 50, 49, 31, 88]
for row, value in enumerate(points, start=2):
    result = "yes" if value >= 50 else "no"
    print(f"C{row}: {value} -> {result}")
```

```text
=B4*C4
=B4*$E$1
=$A4*D$1
C2: 72 -> yes
C3: 50 -> yes
C4: 49 -> no
C5: 31 -> no
C6: 88 -> yes
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “The cell holds the result.” | The cell holds the formula. What you see is its value. |
| “I can just type the result in.” | Then the table does not follow changes. |
| “The formula stays the same when copied.” | Relative references move along. |
| “`$` has something to do with money.” | It fixes the column or the row. |
| “An empty cell counts as 0 in a mean.” | `AVERAGE` skips empty cells. |
| “`IF` checks all rows at once.” | Each cell decides for its own row. |
| “Every chart fits all data.” | A pie shows shares, a line shows a development. |

## Tasks

Think first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Which value is in `D3`? Look at the formula and the cells. [Go to task](?mode=tabelle&ts=kiosk&tz=D3&_hide=1)

<details><summary>Solution</summary>

`=B3*C3` is €0.80 times 10, so **€8.00**.

</details>

**2. One jump is missing.** Lea’s second jump is empty. Which mean is in `F4`? [Go to task](?mode=tabelle&ts=sport&tz=F4&_hide=1)

<details><summary>Solution</summary>

(3.6 + 3.4) ÷ 2 = **3.5**. `AVERAGE` skips the empty cell.

</details>

**3. Range of temperatures.** `E5` holds the difference between the highest and lowest temperature. Work it out. [Go to task](?mode=tabelle&ts=wetter&tz=E5&_hide=1)

<details><summary>Solution</summary>

Highest value 21, lowest 12. 21 − 12 = **9**.

</details>

**4. Predict first.** `D2` contains `=B2*C2`. The formula is copied to `D5`. What is it there? [Go to task](?mode=kopieren&kf=kiosk&kd=frei&kz=D5&_hide=1)

<details><summary>Solution</summary>

`=B5*C5`. Both references are relative and move three rows.

</details>

**5. Greater than 50.** The condition is now `>50`. In how many rows does it say “yes”? [Go to task](?mode=wenn&is=punkte&io=gt&ig=50&iz=3&_hide=1)

<details><summary>Solution</summary>

In **2 rows** (72 and 88). With `>` the 50 does not count.

</details>

**6. Change.** Someone pays the amount in `E1` and buys only the notebooks. Write the formula for the change in `E4`. [Go to task](?mode=schreiben&wn=5&_hide=1)

<details><summary>Solution</summary>

`=E1-B2*C2`. That is 50 − 3 · 4 = **38**.

</details>

**Advanced level**

**7. Predict first.** `C2` contains `=B2*E1`. The formula is copied down to `C5`. What is in `C3` then, and why? [Go to task](?mode=kopieren&kf=rabatt&kd=frei&kz=C3&kv=1&_hide=1)

<details><summary>Solution</summary>

`C3` contains `=B3*E2`, the value is **0**. The reference to the factor has moved down. `E2` is empty.

</details>

**8. Which dollar sign?** What must the second reference in `C2` look like so that it is right when copied down? Check your choice with “Copy to all cells”. [Go to task](?mode=kopieren&kf=rabatt&kd=frei&kz=C4&_hide=1)

<details><summary>Solution</summary>

`E$1` or `$E$1`. Row 1 must be fixed. `$E1` is not enough, because then the row moves.

</details>

**9. Times table.** `B2` contains `=$A2*B1`. Fix the right part of the second reference. Which value is then in `D4`? [Go to task](?mode=kopieren&kf=reihe&kd=frei&kz=D4&_hide=1)

<details><summary>Solution</summary>

The row must be fixed: `=$A2*B$1`. `D4` then contains `=$A4*D$1`, so 6 · 4 = **24**.

</details>

**10. Postage.** Work through the formula step by step. What comes out at the end? [Go to task](?mode=fluss&ff=versand&fs=0&_hide=1)

<details><summary>Solution</summary>

`SUM` gives 25. 25 ≥ 30 is false. `IF` gives **4**.

</details>

**11. Rounded.** What does the formula with `AVERAGE` and `ROUND` give? Which function calculates first? [Go to task](?mode=fluss&ff=mittel&fs=0&_hide=1)

<details><summary>Solution</summary>

First `AVERAGE`: (12 + 5 + 8) ÷ 3 = 8.33… Then `ROUND` to one place: **8.3**.

</details>

**12. Predict first.** The axis does not start at 0. How many times as high as the lowest column does the highest one look? And how many times as big is the value really? [Go to task](?mode=diagramm&dd=buecher&da=saeulen&dn=0&di=1&_hide=1)

<details><summary>Solution</summary>

The axis starts at 19. You see 8 and 2, so it looks **4 times** as high. Really it is 27 ÷ 21, about **1.3 times** as big.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

With tables you can plan pocket money, a class trip or a kiosk. You can quickly evaluate measurements from lessons. If one number changes, everything recalculates. And you notice when a chart with a cut-off axis misleads you.

## Unplugged

**Living table:** Lay out a grid with slips of paper on the floor. Label the columns and rows. Each person is a cell. Some hold numbers, others formulas. Change one number. Who has to calculate again?

**A travelling formula:** Write `=B2*C2` on a card. Put it in row 3, 4 and 5 and write down the new formula each time. Then mark one reference with `$` and repeat.

## For teachers

**Use (draft):** Meant for grades 7 to 9. The basic arithmetic operations are the only prior knowledge. The simulation prepares database tables and functions in programs.

**Learning goals:** Name cells by their address and tell value and formula apart. Read and write formulas with cell references, also with `SUM`, `AVERAGE`, `MAX` and `MIN`. Predict how relative and absolute references change when copied. Make a decision in a cell with `IF`. Read chained functions as a data flow and choose a fitting kind of chart.

**Lesson plan (draft, 90 minutes):** (1) Start (15 min): living table, then tasks 1 to 3. (2) Copying (25 min): tasks 4 and 7 to 9. (3) Own formulas and IF (20 min): tasks 5 and 6, then tasks in “Write your own”. (4) Data flow and chart (20 min): tasks 10 to 12. (5) Wrap-up (10 min): practice.

**Differentiation:** Students with little prior knowledge stay with tasks 1 to 6. Fast groups extend the Python program. **Typical difficulties:** Value and formula are confused. The `$` is put in the wrong place. The limit with `>` and `>=` is overlooked.

**Note on the model (draft):** All tables are invented. The range of functions and the error messages are simplified. Real programs may name and behave a little differently.
