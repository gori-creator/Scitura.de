---
description: "Redundancy, anomalies and normal forms: experience the errors in one big table, find functional dependencies, decompose up to third normal form and check with the join."
---

## One list for everything

A school keeps a single list about its courses. Every row says which pupil takes which course, who leads it, where the leader has an office and which mark was given.

| pupil_id | course_id | name | title | leader | office | mark |
|---|---|---|---|---|---|---|
| 1 | 1 | Ada | Robotics | Kra | B12 | 2 |
| 1 | 2 | Ada | Choir | Nov | B7 | 1 |
| 2 | 1 | Ben | Robotics | Kra | B12 | 3 |
| 2 | 3 | Ben | Chess | Kra | B12 | 2 |
| 3 | 2 | Cem | Choir | Nov | B7 | 2 |
| 4 | 4 | Dana | Theatre | Sol | B7 | 1 |

Look closely. “Kra, B12” appears three times, “Ada” and “Robotics” twice each. If Kra moves, you have to change several rows. If Dana drops the course, nobody knows any more who leads Theatre. Problems like these arise because one table mixes facts about different things. **Normalising** spreads them over suitable tables. Later you work with the tables in [SQL](../querying-databases-with-sql/). How to plan tables from the start is shown by the [ER model](../er-model/).

[Anomalies](?mode=anomalien&e=kurse) · [Dependencies](?mode=abhaengig&e=kurse) · [Decompose](?mode=zerlegen&e=kurse) · [Join](?mode=verbund&e=kurse) · [Practise](?mode=ueben&qn=1)

## The five views

- **Anomalies:** Under “Job” choose between “Change”, “Insert” and “Delete”, and under “Tables” between “One table” and “Decomposed”. For a change, tap every row concerned. Start inserting and deleting with “Carry out”.
- **Dependencies:** For the marked column, tap what it depends on directly. Switch with “Next column” and “Previous column”.
- **Decompose:** “Next step” leads from the starting list through first and second to third normal form. There are also “Back” and “To the end”.
- **Join:** The tables are put together again row by row. Under “Decomposition” choose “Good” or “Bad”.
- **Practice:** Twelve kinds of task on two levels. You tap an answer or enter a number, then “Check”. “Next task” moves on.

Under “Example” there are three data sets: **Courses**, **School shop** and **Sports day**. “Start again” resets the view.

## Redundancy and anomalies

**Redundancy** means that the same fact is stored several times. That costs space. What is worse is that the copies can contradict each other. This gives rise to three kinds of error, the **anomalies**.

### Update anomaly

Kra moves to office B20. In the course list Kra’s office appears in rows 1, 3 and 4. You have to change **3 rows**. If you forget one, the list says two different things about Kra. After decomposing, the office is stored only once, in the table `Leader`. Then **1 row** is enough.

[One table: all rows changed](?mode=anomalien&e=kurse&op=aendern&fm=eine&ur=0.2.3) · [Decomposed: one row](?mode=anomalien&e=kurse&op=aendern&fm=zerlegt&ur=0)

### Insertion anomaly

There is a new course Dance with Nov. Nobody has taken it yet. In the course list the `pupil_id` is then missing. It is part of the primary key, and part of a key must never be empty. **The course cannot be stored.** Decomposed, one new row in `Course` is enough.

[One table: not possible](?mode=anomalien&e=kurse&op=einfuegen&fm=eine&dn=1) · [Decomposed: new row](?mode=anomalien&e=kurse&op=einfuegen&fm=zerlegt&dn=1)

### Deletion anomaly

Dana drops the course Theatre. You delete her row. It was the only row with Dana, Theatre and Sol. So **Dana, Theatre, Sol and the fact that Sol sits in B7** disappear as well. B7 still occurs, but only with Nov. Decomposed, only the row in `Enrolment` disappears. Everything else stays.

[One table: too much gone](?mode=anomalien&e=kurse&op=loeschen&fm=eine&dn=1) · [Decomposed: only the enrolment](?mode=anomalien&e=kurse&op=loeschen&fm=zerlegt&dn=1)

## Functional dependencies

We write **X → Y** and say that Y depends on X. It means that for every value of X there is exactly one value of Y. In the course list, for example, `course_id → title` holds.

The **direction** matters. `course_id → title` says that every course has exactly one title. It does not say that every title belongs to only one course. Two courses could both be called “Choir”.

The key of the course list is (`pupil_id`, `course_id`). Only the two together identify a row. Now you look at each other column and ask what it depends on directly.

| Kind | Example | What it means |
|---|---|---|
| on the whole key | `pupil_id, course_id → mark` | The mark only exists for the pair. |
| on part of the key | `pupil_id → name` | The name does not depend on the course. |
| on part of the key | `course_id → title`, `course_id → leader` | Title and leader do not depend on the pupil. |
| via another column | `leader → office` | The office depends on the course only via the leader. |

### The rule decides, not the data

Data can **disprove** a dependency but never prove it. In row 1 and in row 4 the leader is Kra, but the title is once Robotics and once Chess. So `leader → title` does not hold. In the same way rows 2 and 6 disprove `office → leader`: Nov and Sol both sit in B7.

It does not work the other way round. In the data every name belongs to only one `pupil_id`. Still, `name → pupil_id` does not hold, because the rule only says that every pupil has a name. Two pupils may have the same name.

[What does the office depend on?](?mode=abhaengig&e=kurse&fa=abb&fi=3) · [All five columns solved](?mode=abhaengig&e=kurse&fa=abbvg&fi=4) · [School shop](?mode=abhaengig&e=laden) · [Sports day](?mode=abhaengig&e=sport)

## The normal forms

A **normal form** is a level with fixed rules. Every level requires the one before. Non-key columns are all columns that are not part of the key. Second and third normal form are only about them.

### First normal form: one value per cell

**Rule:** Every cell contains exactly one value.

At the beginning there is often a list with one row per pupil. Some cells then contain several values.

| pupil_id | course_id | name | title | leader | office | mark |
|---|---|---|---|---|---|---|
| 1 | 1, 2 | Ada | Robotics, Choir | Kra, Nov | B12, B7 | 2, 1 |
| 2 | 1, 3 | Ben | Robotics, Chess | Kra, Kra | B12, B12 | 3, 2 |
| 3 | 2 | Cem | Choir | Nov | B7 | 2 |
| 4 | 4 | Dana | Theatre | Sol | B7 | 1 |

Lists like these are hard to search. **Step:** every value gets its own row. This gives the course list with 6 rows from above. The key is now (`pupil_id`, `course_id`). In return **9 facts are now repeated**: 2 in `name`, 2 in `title`, 2 in `leader` and 3 in `office`. What is counted is everything that already follows from an earlier row.

[Starting list](?mode=zerlegen&e=kurse&zs=0) · [First normal form](?mode=zerlegen&e=kurse&zs=1)

### Second normal form: on the whole key

**Rule:** The table is in first normal form, and no non-key column depends on only part of the key.

`name` depends only on `pupil_id`, `title`, `leader` and `office` depend only on `course_id`. **Step:** every part of the key gets its own table with its columns. What needs both parts stays with the pair.

`Pupil` (key `pupil_id`) contains 1 Ada, 2 Ben, 3 Cem and 4 Dana.

`Course` (key `course_id`):

| course_id | title | leader | office |
|---|---|---|---|
| 1 | Robotics | Kra | B12 |
| 2 | Choir | Nov | B7 |
| 3 | Chess | Kra | B12 |
| 4 | Theatre | Sol | B7 |

`Enrolment` (key (`pupil_id`, `course_id`), both are foreign keys ↑) keeps the `mark` for each of the 6 pairs.

Now only **1 fact is repeated**: Kra’s office B12 appears twice in `Course`. A **special case** is easy to remember: if every possible key consists of only one column, there are no parts. Then a table in first normal form is automatically in second normal form.

[Second normal form](?mode=zerlegen&e=kurse&zs=2)

### Third normal form: on nothing but the key

**Rule:** The table is in second normal form, and no non-key column depends on the key via another non-key column.

In `Course`, `course_id → leader → office` holds. The office belongs to the leader, not to the course. **Step:** `leader` and `office` go into their own table. In `Course`, `leader` stays as a foreign key.

`Course` (key `course_id`):

| course_id | title | ↑leader |
|---|---|---|
| 1 | Robotics | Kra |
| 2 | Choir | Nov |
| 3 | Chess | Kra |
| 4 | Theatre | Sol |

`Leader` (key `leader`):

| leader | office |
|---|---|
| Kra | B12 |
| Nov | B7 |
| Sol | B7 |

`Pupil` and `Enrolment` stay. Altogether there are **4 tables**, and **0 facts** are repeated. B7 appears twice, but these are two different facts: Nov sits there and Sol sits there. Repeated foreign keys are not redundancy either. They are only references.

[Third normal form](?mode=zerlegen&e=kurse&zs=3)

**Rule to remember:** Every non-key column depends on **the key, the whole key and nothing but the key**.

### The other examples

In School shop and Sports day too, first normal form has 9 repeated facts, second has 1 left and third has none. School shop ends with `Order`, `Item`, `Customer` and `OrderItem` ([look](?mode=zerlegen&e=laden&zs=3)). Sports day ends with `Pupil`, `Sport`, `Class` and `Result` ([look](?mode=zerlegen&e=sport&zs=3)).

## The join: is anything lost?

Decomposing is only good if you get the old table back. The **join** puts rows with equal values in the shared columns together again. With the good decomposition it gives exactly the 6 rows of the course list. [Well decomposed, row by row](?mode=verbund&e=kurse&vc=gut&vs=0)

The bad decomposition makes two parts that only share `leader`: (`pupil_id`, `name`, `leader`, `mark`) and (`course_id`, `title`, `leader`, `office`). The join gives **9 rows instead of 6, 3 of them false**. Ada with Kra, for example, matches Robotics and Chess, although she never took Chess. [Look at the bad decomposition](?mode=verbund&e=kurse&vc=schlecht&vs=6)

The reason: with two parts, the shared columns have to be **a key in one part**. Kra appears in three rows of the first part and in two rows of the second. In neither part does `leader` identify a row.

### In SQL

The four tables and the join look like this.

```sql
CREATE TABLE pupil (pupil_id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE leader (leader TEXT PRIMARY KEY, office TEXT);
CREATE TABLE course (course_id INTEGER PRIMARY KEY, title TEXT, leader TEXT REFERENCES leader(leader));
CREATE TABLE enrolment (
  pupil_id INTEGER REFERENCES pupil(pupil_id), course_id INTEGER REFERENCES course(course_id),
  mark INTEGER, PRIMARY KEY (pupil_id, course_id)
);

INSERT INTO pupil VALUES (1, 'Ada'), (2, 'Ben'), (3, 'Cem'), (4, 'Dana');
INSERT INTO leader VALUES ('Kra', 'B12'), ('Nov', 'B7'), ('Sol', 'B7');
INSERT INTO course VALUES (1, 'Robotics', 'Kra'), (2, 'Choir', 'Nov'),
  (3, 'Chess', 'Kra'), (4, 'Theatre', 'Sol');
INSERT INTO enrolment VALUES (1, 1, 2), (1, 2, 1), (2, 1, 3),
  (2, 3, 2), (3, 2, 2), (4, 4, 1);

SELECT e.pupil_id, e.course_id, p.name, c.title, c.leader, l.office, e.mark
FROM enrolment e
JOIN pupil p ON p.pupil_id = e.pupil_id
JOIN course c ON c.course_id = e.course_id
JOIN leader l ON l.leader = c.leader
ORDER BY e.pupil_id, e.course_id;
```

The query gives exactly the 6 rows of the course list.

## Limits and going further

- **Several candidate keys:** Sometimes several columns or groups of columns identify a row uniquely. You then choose one as the primary key. The rules of the normal forms apply to all candidates.
- **Boyce-Codd normal form (BCNF):** A look ahead. It requires a whole key on the left of every dependency that is not trivial. It is stricter than third normal form.
- **Fourth normal form:** A look ahead. It separates independent lists, such as a pupil’s hobbies and instruments, which have nothing to do with each other.
- **Deliberate redundancy:** For fast reports data are sometimes stored twice. A program then has to keep all copies up to date.
- **Price at the time of the order:** If an order item contains the price, this is often not a mistake. The price back then is a fact of its own and depends on order and item. The current price of the item may change.

The simulation works with three small examples. Every starting table has exactly one key made of two columns. Several candidate keys, BCNF and fourth normal form are only covered in this text. The decomposition always takes the same route. All names and data are invented.

## Typical mistakes

| Mistake | What is right |
|---|---|
| Reading dependencies off the data | The rule decides. Data can only disprove. |
| Confusing `X → Y` and `Y → X` | The direction matters. |
| One big table is clearer | It leads to anomalies. |
| Writing several values into one cell | One row per value (first normal form). |
| Thinking of only one column of a two-column key | Only both together identify the row. |
| Leaving out the foreign key when decomposing | Without it the join cannot be formed. |
| Cutting into two parts any old way | The shared column has to be a key in one part. |
| Taking repeated foreign keys for redundancy | They are only references. |

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Count.** Kra moves. In how many rows of the course list do you have to change the office? [To the job](?mode=anomalien&e=kurse&op=aendern&_hide=1)

<details><summary>Solution</summary>

In **3 rows**: rows 1, 3 and 4.

</details>

**2. Predict first.** Dana drops the course Theatre. What is lost if you delete her row in the course list? [To the job](?mode=anomalien&e=kurse&op=loeschen&_hide=1)

<details><summary>Solution</summary>

The name **Dana**, the title **Theatre**, the leader **Sol** and Sol’s office **B7**. This is a deletion anomaly.

</details>

**3. Insert.** The school shop wants to store the new item Glue. Nobody has ordered it yet. Is this possible in the order list? [To the job](?mode=anomalien&e=laden&op=einfuegen&_hide=1)

<details><summary>Solution</summary>

No. `order_no` is missing, and it is part of the primary key. Decomposed, a new row goes into `Item`.

</details>

**4. Mind the direction.** In the order list `customer_id → customer` holds. Does `customer → customer_id` hold too? [To the dependencies](?mode=abhaengig&e=laden&_hide=1)

<details><summary>Solution</summary>

No. “Ida” has the customer number 5 and also 7. Names can occur twice.

</details>

**5. First normal form.** Which columns of the starting list for the sports day contain several values in one cell? [To the list](?mode=zerlegen&e=sport&zs=0&_hide=1)

<details><summary>Solution</summary>

`sport_id`, `sport` and `place`. Every pupil has only one name, one class and therefore one teacher.

</details>

**6. Which level?** A table `Order(order_no, customer_id, customer)` has the key `order_no`. Which normal form does it violate? [To the task](?mode=ueben&qn=3)

<details><summary>Solution</summary>

**Third normal form**. `customer` depends on `customer_id`, and that is not a key.

</details>

**Advanced level**

**7. Decompose the school shop.** Bring the order list into third normal form. Write down all tables with their keys. [To the list](?mode=zerlegen&e=laden&zs=0&_hide=1)

<details><summary>Solution</summary>

`Order(order_no, ↑customer_id)`, `Item(item_no, item, price)`, `Customer(customer_id, customer)`, `OrderItem(↑order_no, ↑item_no, quantity)`. In each case the first columns are the primary key, in `OrderItem` both numbers together.

</details>

**8. Predict first.** The sports day is decomposed badly: the two parts only share `class`. How many rows does the join give, and how many are false? [To the join](?mode=verbund&e=sport&vc=schlecht&_hide=1)

<details><summary>Solution</summary>

**9 rows, 3 of them false.** Ada and Dana are in 7a. Ada also gets Dana’s result, and Dana gets both of Ada’s.

</details>

**9. Decompose it yourself.** A library stores `Loan(reader_id, book_id, reader_name, title, publisher, publisher_town, date)` with the key (`reader_id`, `book_id`). Every book has one publisher, every publisher one town. Every person borrows the same book at most once. Bring the table into third normal form.

<details><summary>Solution</summary>

`Reader(reader_id, reader_name)`, `Book(book_id, title, ↑publisher)`, `Publisher(publisher, publisher_town)`, `Loan(↑reader_id, ↑book_id, date)`. First `reader_name`, `title`, `publisher` and `publisher_town` drop out because of second normal form. Then third normal form separates the town from the book.

</details>

**10. Automatically fine?** The table `Course(course_id, title, leader, office)` has a key of one column. Is it therefore in third normal form?

<details><summary>Solution</summary>

No. It is in second normal form, because the key has no parts. But `office` depends on the key via `leader`. That violates third normal form.

</details>

## What is it good for?

There are databases behind libraries, sports clubs, online shops and timetables. If the structure is wrong, there will soon be two addresses for one person or two prices for one item. If you normalise, you store every fact in one place and change it only there.

## Unplugged

**Card box:** Write every row of the course list on a card. One group changes Kra’s office without seeing all the cards. The other group looks for contradictions. Then cut the facts apart: one card per pupil, per course, per leader and per enrolment. Change Kra’s office once more.

## For teachers

**Use:** Intended for grades 9 to 13. Table, row, primary key and foreign key should be known beforehand, for example from the ER model or from SQL.

**Lesson flow:** Start with the course list and the three jobs under “Anomalies”. Then the dependencies, the decomposition and finally the join. Have the class predict what happens before every step. Task 9 is suitable as transfer.

**Differentiation:** Learners with little prior knowledge work with “Anomalies” and tasks 1 to 4. Fast groups work through “Limits and going further” and design a sample table of their own.

**Misconceptions:** Common ones are “one big table is the clearest”, “deleting removes only what I mean”, “more tables means more duplicate data”, “data get lost when decomposing”, “you can cut wherever you like” and “dependencies can be read off the data”. The views disprove each of them.
