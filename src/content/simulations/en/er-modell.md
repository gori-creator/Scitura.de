---
description: "ER model and relational schema: build a diagram from a text, determine cardinalities, turn it into tables with keys and practise."
---

## From everyday life to a database

A school wants to store which pupils are in which class and which courses they take. Before you create a database, you plan it. For this there is the **entity-relationship model**, **ER model** for short. It is a diagram that shows which things exist, which properties they have and how they are connected.

The diagram is then turned into tables using fixed rules. This list of tables is called the **relational schema**. Later you work with the tables in [SQL](../querying-databases-with-sql/).

[From text to model](?mode=text&m=schule) · [Cardinalities](?mode=karten&ck=klasse) · [Tables](?mode=tabellen&m=schule) · [Practise](?mode=ueben&qn=1)

## The four views

- **From text to model:** Eleven words are marked in a short text. For the framed word you tap: entity type, attribute, relationship or single value. The diagram grows with every correct word. “Next word” moves on.
- **Cardinalities:** You read a rule, link records and choose a cardinality. To link, tap on the left first, then on the right. Doing it again removes the link.
- **Tables:** “Next step” builds the tables. Tapping a diamond changes its cardinality. You can switch between schema and sample data.
- **Practice:** Twelve kinds of task on two levels. You tap an answer or enter a number, then “Check”.

## Basic terms

### Entity and entity type

An **entity** is one single thing, such as the pupil Ada. An **entity type** covers all things of the same kind, such as all pupils. Only the type appears in the diagram, as a **rectangle**. Ada does not appear there. Later she becomes a row in a table.

### Attribute and key

An **attribute** is a property, such as `name` or `room`. It is drawn as an **ellipse**. Every entity has its own value for it.

A **key** is an attribute (or several together) that identifies every entity uniquely. Its name is **underlined** in the diagram. Names are a poor choice, because two pupils can have the same name. So every entity here gets its own number, for example `pupil_id`.

### Relationship

A **relationship** connects entity types. It is drawn as a **diamond**, usually with a verb: a class **has** pupils. Pupils **take** courses. A relationship can have attributes too. The mark belongs neither to the pupil alone nor to the course alone. It exists only for the pair of pupil and course.

### A relation is not a relationship

Do not mix up the words. In database theory a **table** is also called a **relation**. The connection between two entity types is called a **relationship**. So a “relational schema” is a schema made of tables.

## From text to model

Usually everything starts with a description in sentences. Proceed like this.

1. **Check the nouns.** Are there many of them, each with its own properties? Then it is an entity type, such as class, pupil or course.
2. **Look for properties.** What does an entity type have? These are attributes, such as room, age or title.
3. **Check the verbs.** If the verb connects two entity types, it is a relationship.
4. **Sort out sample values.** Ada and Robotics will be in rows later. They do not appear in the diagram.
5. **Ask what only exists because of the link.** That is an attribute of the relationship.

The advice about nouns and verbs is only a rule of thumb. Room is a noun and still an attribute. If you also wanted to store the number of seats and the equipment of every room, room would be an entity type. It depends on what you want to store.

[Text about the school](?mode=text&m=schule) · [Library](?mode=text&m=bibliothek) · [Sports club](?mode=text&m=verein) · [Zoo](?mode=text&m=zoo)

## Cardinalities

The **cardinality** says how many partners an entity may have at most in a relationship.

| Cardinality | Meaning for A : B | Example |
|---|---|---|
| 1 : 1 | Every A has at most one B, every B at most one A. | person and passport |
| 1 : n | One A may have many B, every B at most one A. | class and pupil |
| n : 1 | Every A has at most one B, one B may have many A. | animal and enclosure |
| n : m | Many partners are allowed on both sides. | pupil and course |

In the diagram the symbols 1, n and m are written on the lines. n : 1 is nothing new. It is 1 : n, read from the other side.

### Always read in both directions

Ask two questions. For class and pupil:

1. **Seen from one class:** how many pupils may it have? Many. So there is an n **at Pupil**.
2. **Seen from one pupil:** in how many classes may the pupil be? In one. So there is a 1 **at Class**.

Together this gives Class : Pupil = 1 : n. So the symbol is on the side whose partners you have counted.

### The rule decides, not the data

Data only show what happens to be there now. If Ada is in 7a and Ben is in 7b, it looks like 1 : 1. Still, a class may have many pupils. The cardinality follows from the rule. Data can only disprove a cardinality: if 7a has two pupils, 1 : 1 is certainly wrong.

[Data fit, rule does not](?mode=karten&ck=klasse&cl=a1b2&cc=11) · [Courses: n : m](?mode=karten&ck=kurs&cl=a1a2b2c3&cc=nm) · [Person and passport](?mode=karten&ck=ausweis) · [House and flat](?mode=karten&ck=wohnung) · [Book and reader](?mode=karten&ck=buch)

## From the diagram to tables

### The rules

1. **Every entity type** becomes a table. Attributes become columns. The key becomes the **primary key**.
2. **1 : n:** the table on the **n side** gets the primary key of the other side as a **foreign key**.
3. **1 : 1:** the foreign key goes into **one of the two** tables. No value may occur twice there (`UNIQUE`).
4. **n : m:** a **table of its own** is created, with both keys as foreign keys. Together they form the **composite primary key**.
5. **Attributes of the relationship** move along, to wherever the foreign key or the new table is.

A **foreign key** stores the key value of a row in another table. In the simulation you recognise it by the arrow ↑, the primary key by the underline.

### Why the foreign key belongs on the n side

Every pupil has at most one class. So one column `class_id` in the table `Pupil` is enough. The other way round, a class would have to write many pupil numbers into one cell, or the row of the class would appear several times. Both are wrong: a cell holds exactly one value, and a primary key occurs only once.

### Worked example: the school

The rules are: a class has many pupils, every pupil is in exactly one class (1 : n). Pupils take several courses, a course has several pupils, and every enrolment has a mark (n : m).

- Three entity types give three tables: `Class`, `Pupil`, `Course`.
- 1 : n: `Pupil` gets the foreign key `class_id`.
- n : m: the new table `Enrolment` gets `pupil_id`, `course_id` and `mark`.

| Table | Columns | Primary key | Foreign keys |
|---|---|---|---|
| Class | class_id, name, room | class_id | – |
| Pupil | pupil_id, name, age, class_id | pupil_id | class_id |
| Course | course_id, title, day | course_id | – |
| Enrolment | pupil_id, course_id, mark | (pupil_id, course_id) | pupil_id, course_id |

Altogether there are **4 tables and 3 foreign keys**. [Step by step](?mode=tabellen&m=schule&sl=schema&ss=0) · [Finished, with sample data](?mode=tabellen&m=schule&sl=daten&ss=5)

In SQL this can look as follows.

```sql
CREATE TABLE class (
  class_id INTEGER PRIMARY KEY,
  name TEXT,
  room TEXT
);
CREATE TABLE pupil (
  pupil_id INTEGER PRIMARY KEY,
  name TEXT,
  age INTEGER,
  class_id INTEGER NOT NULL REFERENCES class(class_id)
);
CREATE TABLE course (
  course_id INTEGER PRIMARY KEY,
  title TEXT,
  day TEXT
);
CREATE TABLE enrolment (
  pupil_id INTEGER REFERENCES pupil(pupil_id),
  course_id INTEGER REFERENCES course(course_id),
  mark INTEGER,
  PRIMARY KEY (pupil_id, course_id)
);
```

### The other examples

- **Library:** 1 : n and n : m, so again 4 tables and 3 foreign keys. [Look](?mode=tabellen&m=bibliothek&sl=daten&ss=5)
- **Sports club:** 1 : 1 and 1 : n. Only 3 tables with 2 foreign keys result. [Look](?mode=tabellen&m=verein&ss=5)
- **Zoo:** 1 : n and n : m. [Look](?mode=tabellen&m=zoo&ss=5)

## Typical mistakes

| Mistake | What is right |
|---|---|
| Reading the cardinality off the data | The rule decides. |
| Every noun becomes an entity type | Some are attributes or just values. |
| Foreign key on the side with the 1 | It belongs on the n side. |
| Every relationship becomes a table | A table is needed for n : m. |
| Several numbers in one cell, such as “1, 2” | A separate table with one row per pair. |
| Spare columns `course1`, `course2`, `course3` | The fourth course has no place. Use a separate table. |
| With n : m only `pupil_id` is the primary key | Only `pupil_id` and `course_id` together are unique. |
| An attribute of the relationship is placed at an entity type | With n : m it belongs in the table of the relationship. |

## Going further

### Optional or mandatory

In the simulation the 1 means “at most one partner”. It does not say whether there **must** be a partner. One distinguishes:

- **Mandatory participation:** every pupil must be in a class. The foreign key gets `NOT NULL`.
- **Optional participation:** an animal may still be without an enclosure. The foreign key may contain `NULL`, that is, “no value”.

With 1 : 1 it is best to put the foreign key on the side that must have a partner. Then no cells stay empty. A foreign key alone cannot ensure that every class has **at least** one pupil.

### Min-max notation

Min-max notation gives a pair of numbers for each side: how often an entity takes part in the relationship at least and at most. A star means “any number”. Example:

`Class (1, *) – has – (1, 1) Pupil`

A class has at least one pupil and any number of them. A pupil has exactly one class. **Careful:** the pair is written next to the type whose participation it describes. That is why the sides look swapped compared with Class : Pupil = 1 : n.

### Weak entity types

Some entities are only unique together with another one. Room number 12 can exist in every house. Such a room is a **weak entity type**, usually drawn with a double rectangle. Its key consists of the key of the house and the room number.

### Other notations

The simulation uses **Chen notation**. There are also **crow’s foot notation** (three strokes like a foot mean “many”) and class diagrams in **UML** with entries such as `0..*`. The statement stays the same, only the symbols differ.

### Referential integrity

A foreign key must point to an existing row or be `NULL`. This is called **referential integrity**. A database can watch over it. It then rejects a pupil in class 9 if there is no class 9. If someone deletes a class, it must be decided what happens to its pupils: forbid the deletion, empty the reference or delete them as well.

## Try it out

1. [Zoo, half finished](?mode=text&m=zoo&ta=earea&ti=5): classify the remaining words.
2. [Courses](?mode=karten&ck=kurs): choose 1 : n and read the message. Then choose n : m.
3. [School](?mode=tabellen&m=schule&ss=5): tap a diamond several times and watch where the foreign key goes.
4. Under **Practice**: solve six tasks one after another.

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Classify.** In the school model, what are `class`, `room`, `has`, `Ada` and `mark`? [To the text](?mode=text&m=schule&_hide=1)

<details><summary>Solution</summary>

`class` is an entity type, `room` an attribute, `has` a relationship, `Ada` a single value. `mark` is an attribute of the relationship `take`.

</details>

**2. Predict first.** Ada is linked to 7a, Ben to 7b. Which cardinalities fit these data? And which one does the rule require? [To the data](?mode=karten&ck=klasse&cl=a1b2&_hide=1)

<details><summary>Solution</summary>

The data fit **all four**, because nobody has more than one partner. The rule requires **Class : Pupil = 1 : n**.

</details>

**3. Determine the cardinality.** Every animal lives in one enclosure. Several animals may live in one enclosure. State Animal : Enclosure. [Check](?mode=karten&ck=gehege&_hide=1)

<details><summary>Solution</summary>

**n : 1.** An animal has one enclosure, an enclosure many animals.

</details>

**4. Where does the key go?** A publisher publishes many books, every book is published by one publisher. Which table gets which foreign key? [To the library](?mode=tabellen&m=bibliothek&ss=4&_hide=1)

<details><summary>Solution</summary>

`Book` gets `publisher_id`. The book is on the n side.

</details>

**5. Predict first.** How many tables and foreign keys result from the school model? [To the school](?mode=tabellen&m=schule&ss=5&_hide=1)

<details><summary>Solution</summary>

**4 tables and 3 foreign keys:** `class_id` in `Pupil` as well as `pupil_id` and `course_id` in `Enrolment`.

</details>

**6. Find the mistake.** A table `Pupil` has a column `courses` with entries such as “1, 2”. What is bad about this, and how do you do it better? [To the task](?mode=ueben&qn=9&_hide=1)

<details><summary>Solution</summary>

One cell contains several values. Pupil and course are related n : m. A separate table `Enrolment(pupil_id, course_id)` with one row per pair is needed.

</details>

**Advanced level**

**7. Sports club.** A coach coaches exactly one team, every team has at most one coach. Members play in one team and wear a number there. Write down the relational schema. [Check](?mode=tabellen&m=verein&ss=5&_hide=1)

<details><summary>Solution</summary>

`Coach(coach_id, name, since)`, `Team(team_id, name, league, ↑coach_id)`, `Member(member_id, name, birth_year, ↑team_id, number)`. In each case the first column is the primary key. `coach_id` gets `UNIQUE`. With 1 : 1, `team_id` in `Coach` would be correct too. Here it is even better: every coach has a team, so the cell is never empty.

</details>

**8. Predict first.** In the zoo an animal may now belong to several enclosures. So both relationships are n : m. How many tables and foreign keys result? [To the changed zoo](?mode=tabellen&m=zoo&sc=nmnm&ss=5&_hide=1)

<details><summary>Solution</summary>

**5 tables and 4 foreign keys.** Besides `Enclosure`, `Animal` and `Keeper` there are `Housing(enclosure_id, animal_id)` and `Care(animal_id, keeper_id, since)`. `Animal` no longer has a column `enclosure_id`.

</details>

**9. Data and rule.** Ada is linked to Robotics and Choir, Ben to Chess. What is the tightest cardinality Pupil : Course that fits the data? Which one follows from the rule? [To the courses](?mode=karten&ck=kurs&_hide=1)

<details><summary>Solution</summary>

The tightest one that fits the data is **1 : n**. The rule allows several courses per pupil and several pupils per course, so **n : m**.

</details>

**10. The same book twice.** A person may borrow the same book twice. Are `book_id` and `reader_id` enough as the key of the table `Loan`? [To the task](?mode=ueben&qn=36&_hide=1)

<details><summary>Solution</summary>

No. The same pair would occur twice. The loan date also has to be part of the key, or every loan gets its own number. Even the date is only enough if the same pair never occurs twice on the same day.

</details>

**11. Model it yourself.** A music school stores teachers, pupils and instruments for hire. Every pupil has exactly one teacher, a teacher teaches many pupils. A pupil borrows at most one instrument, an instrument is lent to at most one pupil. The loan date should be stored. Draw the ER diagram and write down the schema.

<details><summary>Solution</summary>

Teacher : Pupil = 1 : n, Pupil : Instrument = 1 : 1, `loan_date` is an attribute of the second relationship.

`Teacher(teacher_id, name)`, `Pupil(pupil_id, name, ↑teacher_id)`, `Instrument(instrument_id, kind, ↑pupil_id, loan_date)`. `pupil_id` gets `UNIQUE` and may be `NULL`, because not every instrument is lent out.

</details>

**12. NULL or not?** The school wants to store a new pupil before the class has been decided. What do you have to change in the schema?

<details><summary>Solution</summary>

`class_id` in `Pupil` may then contain `NULL`, so `NOT NULL` is dropped. The rule now reads: every pupil is in **at most** one class.

</details>

## What is it good for?

Many programs have a database behind them: in a library, a sports club, an online shop or a timetable. A good model prevents data from being stored twice and contradicting each other. People who plan a database often draw an ER diagram first and discuss it with those who will work with it later.

## Unplugged

**Cards and threads:** Everyone writes a card as a pupil or a course, with its own number. Threads show who takes what. Then record the links without threads: make one slip of paper with both numbers for every thread. This creates the table `Enrolment`.

## Limits of the model

The simulation shows chains of three entity types with two relationships. There are no relationships between three types, no relationship of a type with itself and no inheritance (is-a). Mandatory participation, min-max entries and weak entity types are only covered in this text. The conversion rules are the usual basic form. Other solutions are possible, for example a separate table for 1 : n as well. All names and data are invented.

## For teachers

**Use:** Intended for grades 9 to 13. The views “From text to model” and “Cardinalities” need no prior knowledge. For “Tables” it helps to know table, row and key.

**Lesson flow:** Start with the text about the school. Then use “Data fit, rule does not” to start a discussion. In “Tables”, have the class predict before every step where the key goes. Finish with task 11 as their own modelling.

**Differentiation:** Learners with little prior knowledge work with the first two views and tasks 1 to 3. Fast groups work through “Going further” and design a model of their own.

**Misconceptions:** The table “Typical mistakes” lists the most common ones. Watch especially for reading the cardinality off the data and for the foreign key on the wrong side.

**Notes:** Textbooks draw differently, and min-max notation is easily confused with Chen notation. Agree on one notation.

**Rule to remember:** First the rule, then the cardinality. 1 : n means foreign key at the n, n : m means a table of its own.
