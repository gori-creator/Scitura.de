---
description: "Querying databases with SQL: choosing rows and columns, sorting, joining tables, grouping, relational algebra and tasks."
---

## What is it about?

A **database** stores data in tables. With a **query** you fetch exactly what you want to know. The language for this is called **SQL**. [A table to tap](?mode=klick&tb=buch)

SQL says **what** you want to see. How the database finds it is its own business. `SELECT title FROM book WHERE genre = 'Crime'` means: show the titles of all crime books. There are three. [Run it](?mode=tippen&sq=SELECT%20title%20FROM%20book%20WHERE%20genre%3D%27Crime%27&st=4)

Two made-up databases are ready. The **school library** has the tables `book`, `reader` and `loan`. The **zoo** has `animal` and `enclosure`.

| Term | Meaning |
|---|---|
| **table** | data in rows and columns, for example `book` |
| **record** | one row, for example one book |
| **attribute** | one column, for example `title` |
| **primary key** | an attribute that makes each row unique, for example `id` |
| **foreign key** | an attribute that points to the key of another table |
| **query** | a request to the database, here with `SELECT` |
| **NULL** | “no value”: nothing is entered here, or nobody knows it |
| **result** | a new table with the answer |

**Important:** `SELECT` only reads. The stored tables stay as they are.

## Keys: how tables belong together

In `loan` there is no name, only the number `reader_id`. It points to the column `id` in `reader`. So each name has to be stored only once. In the same way `book_id` points to `book.id` and `enclosure_id` (for animals) points to `enclosure.id`. A foreign key may hold the same value several times: in `loan` the `reader_id` 1 appears twice.

## Choosing rows and columns

A simple query has three parts:

`SELECT columns FROM table WHERE condition`

- `SELECT` chooses the **columns**. The star `*` means “all columns”.
- `FROM` names the **table**.
- `WHERE` chooses the **rows**. Only rows for which the condition is true remain.

[Only title and year](?mode=klick&tb=buch&sp=134): all 8 rows remain. [More than 240 pages](?mode=klick&tb=buch&bd=14&v1=g): only 3 rows remain.

For comparisons there are `=`, `<>` (not equal), `<`, `<=`, `>` and `>=`. Text goes in **single** quotation marks: `'Crime'`. Numbers are written without them.

Capital and small letters matter in text. `genre = 'crime'` finds nothing here.

With `LIKE` you search for a pattern. `%` stands for any number of characters, `_` for exactly one. `title LIKE 'T%'` finds all titles that start with “T”. There are three. [Titles containing “an”](?mode=tippen&bs=s4&st=3)

## AND, OR and NOT

You use these words to combine conditions.

| Word | A row stays if | Example and result |
|---|---|---|
| `AND` | **both** conditions are true | crime and after 2008: 2 rows |
| `OR` | **at least one** is true | crime or fantasy: 5 rows |
| `NOT` | the condition is **false** | not crime: 5 rows |

Be careful with everyday language. You say: “all crime books **and** all fantasy books”. In SQL you need `OR` for this. No book has two genres at once. `AND` gives nothing here. [Compare AND and OR](?mode=klick&tb=buch&bd=1323&vk=oder)

**Brackets.** `AND` is evaluated before `OR`. These conditions give different results:

- `genre = 'Crime' OR genre = 'Fantasy' AND year > 2015`
- `(genre = 'Crime' OR genre = 'Fantasy') AND year > 2015`

The first gives 4 books, the second only 2. So use brackets when you mix `AND` and `OR`.

## Sorting, DISTINCT and LIMIT

`ORDER BY` sorts the result. Without anything added it is ascending (`ASC`), with `DESC` descending. [The three thickest books](?mode=tippen&bs=s2&st=5)

Example: `SELECT title, pages FROM book ORDER BY pages DESC LIMIT 3`. `LIMIT 3` keeps only the first three rows. First the rows are sorted, then cut off.

**Without `ORDER BY` the order is not fixed.** The simulation then leaves the rows as they are in the table. A real database may order them differently. So always sort yourself when the order matters to you.

`DISTINCT` removes duplicate rows. In `reader` some classes appear several times. [Which classes are there?](?mode=tippen&bs=s3&st=4) The 6 rows become 4.

## NULL: no value

Lotte, the hedgehog, has no enclosure entered. There it says `NULL`. This is **not** the number 0 and not an empty text either. It means: there is no value here.

A comparison with `NULL` is neither true nor false. So `enclosure_id = NULL` finds nothing. The correct way is `IS NULL`. [Animals without an enclosure](?mode=tippen&bs=s7&st=3)

## Join and cross product

Often the details are in two tables. You want to see the enclosure for each animal. This is called a **join**.

`SELECT * FROM animal JOIN enclosure ON enclosure_id = enclosure.id`

After `ON` comes the condition: which rows belong together? The database compares every row on the left with every row on the right and keeps the matching pairs. [Compare step by step](?mode=verbund&vb=zoo&kp=on&st=2)

- For `animal` and `enclosure` that makes 9 · 5 = **45 pairs**. **8 pairs** match.
- Lotte is missing because she has `NULL`. The pond is missing because no animal lives there. [The result](?mode=verbund&vb=zoo&kp=on&st=11)

**Without a condition** every row is combined with every row. This is the **cross product**. Most of the rows make no sense: an elephant then also lives in the pond. [Look at the cross product](?mode=verbund&vb=zoo&kp=cross&st=11)

The same happens with `loan`: with `reader` 48 rows instead of 8, with `book` 64 instead of 8.

You can write several joins one after another. This shows who had which book for how long: [Three tables](?mode=tippen&bs=s5&st=5) If a name occurs in both tables, you put the table in front: `enclosure.id` or `animal.name`.

## Grouping and evaluating

Sometimes you do not want single rows but summaries: how many books are there of each genre? `GROUP BY` forms **groups**. An **aggregate function** turns each group into one number.

`SELECT genre, COUNT(*) FROM book GROUP BY genre`

| Function | gives |
|---|---|
| `COUNT(*)` | the number of rows |
| `COUNT(column)` | the number of rows with a value (without `NULL`) |
| `SUM(column)` | the total |
| `AVG(column)` | the average |
| `MIN(column)`, `MAX(column)` | the smallest and the largest value |

For the books ([take a look](?mode=gruppe&gp=art&fn=count&hv=0&gw=1)): crime 3 books with 738 pages in total (246 on average), fantasy 2 with 930 (465), factual 3 with 374 (about 124.7).

Across all animals `COUNT(*)` is 9 and `COUNT(enclosure_id)` is 8. [Count both](?mode=tippen&sq=SELECT%20COUNT%28*%29%2C%20COUNT%28enclosure_id%29%20FROM%20animal&st=4)

Besides the functions, `SELECT` may only contain columns you group by. `title` would not be unique within a group. [See the error message](?mode=tippen&sq=SELECT%20genre%2C%20title%20FROM%20book%20GROUP%20BY%20genre)

## WHERE or HAVING? (upper level and advanced course)

Both check conditions, but at different times.

- `WHERE` checks **single rows**, **before** grouping.
- `HAVING` checks **finished groups**, **after** grouping.

```sql
SELECT genre, COUNT(*) FROM book
WHERE year > 2015
GROUP BY genre
HAVING COUNT(*) >= 2
```

First the old books drop out (`WHERE`), 5 rows remain. These form 3 groups. Only the factual group has at least 2 rows (`HAVING`). [Step by step](?mode=tippen&sq=SELECT%20genre%2C%20COUNT%28*%29%20FROM%20book%20WHERE%20year%3E2015%20GROUP%20BY%20genre%20HAVING%20COUNT%28*%29%3E%3D2&st=3)

`COUNT(*)` must not appear in `WHERE`, because there are no groups yet at that point. [Error with WHERE](?mode=tippen&sq=SELECT%20genre%20FROM%20book%20WHERE%20COUNT%28*%29%3E1%20GROUP%20BY%20genre)

[Only years with at least two books](?mode=gruppe&gp=jahr&fn=count&hv=2&gw=1) Of 6 years, 2 remain: 2019 and 2021.

## The order of evaluation (upper level and advanced course)

A query is **not** run from top to bottom. The database works like this:

`FROM` and `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`

This is why a new name from `SELECT` (with `AS`) can only be used from `ORDER BY` on. [Weight per enclosure, all steps](?mode=tippen&bs=s8&st=6)

The order is a **mental model**. Real systems may rearrange steps as long as the result stays the same.

## Relational algebra (upper level and advanced course)

**Relational algebra** describes queries with symbols. A table is called a **relation** there.

| Symbol | Name | What it does | in SQL |
|---|---|---|---|
| σ | selection | chooses rows | `WHERE` |
| π | projection | chooses columns | `SELECT` |
| ⋈ | join | combines with a condition | `JOIN … ON` |
| × | cross product | combines everything | comma in `FROM` |

The titles of all crime books: `π[title](σ[genre = 'Crime'](book))`. Read it from the inside out. [As a tree](?mode=algebra&al=a1&kn=w0)

In relational algebra there are **no duplicate rows**. SQL keeps them unless you write `DISTINCT`.

**Two ways, one result.** You can join first and then filter. Or you filter first. The second way needs fewer pairs to be compared.

For the penguins it is 45 comparisons or only 15. For Ada's loans it is 48 or only 8.

[Join first](?mode=algebra&al=a2&rf=spaet&kn=w00) and [filter first](?mode=algebra&al=a2&rf=frueh&kn=w0) compared.

## Data protection: linked data reveals more

The table `loan` alone says little: number 1 has book 2 for 14 days. Link it with `reader` and `book` and it says: Ada borrowed The Star Map. From many such rows you can read off interests. So a library should store as little as possible, and only those who need the data may see it. All people here are made up.

## Common mistakes

| Mistake | What is right | Disproved in |
|---|---|---|
| “SELECT chooses the rows.” | `SELECT` chooses columns, `WHERE` chooses rows. | [Columns only](?mode=klick&tb=buch&sp=134) |
| “A query changes the table.” | The table stays, the result is a new table. | [Set a condition](?mode=klick&tb=buch&bd=14&v1=g) |
| “Crime AND fantasy gives both genres.” | The result is empty. You need `OR`. | [Empty result](?mode=klick&tb=buch&bd=1323) |
| “JOIN just sticks two tables together.” | Every row is compared with every row, only matching pairs remain. | [Join](?mode=verbund&vb=leser&kp=on&st=2) |
| “COUNT always counts all rows.” | `COUNT(column)` leaves out `NULL`. | [9 or 8](?mode=tippen&sq=SELECT%20COUNT%28enclosure_id%29%20FROM%20animal&st=4) |
| “SQL runs from top to bottom.” | `FROM` comes first, `SELECT` almost last. | [Steps](?mode=tippen&bs=s6&st=2) |
| “NULL is the same as 0.” | `NULL` means “no value” and is searched for with `IS NULL`. | [No enclosure](?mode=tippen&bs=s7&st=3) |

## How to use the simulation

Choose a topic at the top under **View**. You move through processes with “Next step” and “Back” or play them.

- **Filter by tapping:** tap a cell = condition, tap a column header = leave the column out.
- **Type SQL:** choose an example or write your own. With errors the spot is marked.
- **Join and Group:** compare row by row or tap a group.
- **Relational algebra:** tap a box in the tree to see the intermediate table.
- **Practice:** 12 kinds of task at two levels, in three of them you write SQL yourself.

## Try it out

1. [Two conditions](?mode=klick&tb=buch&bd=1345&v2=g): switch from `AND` to `OR`. How many rows remain?
2. [A query with a mistake](?mode=tippen&sq=SELECT%20title%20FORM%20book): read the message and fix the typo.
3. [Group the zoo](?mode=gruppe&gp=tierart&fn=avg&hv=0&gw=3): set `MIN`, `MAX` and `SUM`.
4. Under **Practice**: solve three tasks in a row.

## Tasks

Think first. Then open the link and check. If results are hidden, tap “Reveal” under “Results”. In the writing tasks you see the result of your own query right away.

**Basic level**

**1. Keys.** Which columns in `loan` are foreign keys, and what do they point to? Use the section about keys.

<details>
<summary>Solution</summary>

`book_id` points to `book.id`, `reader_id` points to `reader.id`. The column `days` is not a key.
</details>

**2. Guess first, then check.** How many rows does the search for crime books published after 2008 give? Does “The Silent Train” from 2008 count? [To check](?mode=klick&tb=buch&bd=1345&v2=g&_hide=1)

<details>
<summary>Solution</summary>

**2 rows:** “Harbour Fog” (2015) and “The Red Boat” (2021). “The Silent Train” is missing, because 2008 is not greater than 2008.
</details>

**3. Guess first, then check.** You ask for `genre = 'Crime' AND genre = 'Fantasy'`. How many rows come out? And with `OR`? [To check](?mode=klick&tb=buch&bd=1323&_hide=1)

<details>
<summary>Solution</summary>

With `AND`: **0 rows**, because no book has two genres. With `OR`: **5 rows** (3 crime books and 2 fantasy books).
</details>

**4. Write it yourself.** Show `title` and `year` of all fantasy books. [To the simulation](?mode=tippen&sq=SELECT%20*%20FROM%20book)

<details>
<summary>Solution</summary>

`SELECT title, year FROM book WHERE genre = 'Fantasy'`

Result: “The Star Map” (2019) and “Dragon Winter” (2012).
</details>

**5. Write it yourself.** Show `name` and `weight` of all animals heavier than 100 kg (`weight` is in kg), the heaviest first. [To the simulation](?mode=tippen&sq=SELECT%20*%20FROM%20animal)

<details>
<summary>Solution</summary>

`SELECT name, weight FROM animal WHERE weight > 100 ORDER BY weight DESC`

Result: Kito 4200, Suri 3800, Rani 185, Nala 130.
</details>

**6. NULL.** Why does `WHERE enclosure_id = NULL` find no animal? How do you write it correctly? [To check](?mode=tippen&sq=SELECT%20name%20FROM%20animal%20WHERE%20enclosure_id%3DNULL&_hide=1)

<details>
<summary>Solution</summary>

A comparison with `NULL` is never true, not even `NULL = NULL`. The correct way is `WHERE enclosure_id IS NULL`. It finds Lotte.
</details>

**7. Who is missing?** You join `animal` with `enclosure` using `enclosure_id = enclosure.id`. Which animal and which enclosure are missing in the result? [The tables](?mode=verbund&vb=zoo&_hide=1)

<details>
<summary>Solution</summary>

**Lotte** is missing, she has no entry (`NULL`). The **pond** is missing, no animal lives there. The result has 8 rows.
</details>

**Advanced level**

**8. Guess first, then check.** How many rows does the cross product of `loan` and `reader` have? How many does the join have? [To check](?mode=verbund&vb=leser&kp=cross&_hide=1)

<details>
<summary>Solution</summary>

Cross product: 8 · 6 = **48 rows**. Join: **8 rows**, one per loan.
</details>

**9. Write it yourself.** Show `name` and `title` for all loans that last longer than 10 days. [To the simulation](?mode=tippen&sq=SELECT%20*%20FROM%20loan)

<details>
<summary>Solution</summary>

`SELECT name, title FROM loan JOIN book ON book_id = book.id JOIN reader ON reader_id = reader.id WHERE days > 10`

Four rows: Ada (The Star Map), Ada (Volcanoes), Dilara (Dragon Winter), Emil (Planets).
</details>

**10. Write it yourself.** Which readers have borrowed at least twice? Show `name` and the number. [To the simulation](?mode=tippen&sq=SELECT%20*%20FROM%20loan%20JOIN%20reader%20ON%20reader_id%3Dreader.id)

<details>
<summary>Solution</summary>

`SELECT name, COUNT(*) FROM loan JOIN reader ON reader_id = reader.id GROUP BY name HAVING COUNT(*) >= 2`

Ada, Ben and Dilara, 2 each. If you group only by name, the names must be unique. It is safer to use `GROUP BY reader_id, name`.
</details>

**11. WHERE or HAVING?** A query groups the books with more than 140 pages by genre and keeps groups with at least two books. Which genres remain? [To check](?mode=tippen&sq=SELECT%20genre%2C%20COUNT%28*%29%20FROM%20book%20WHERE%20pages%3E140%20GROUP%20BY%20genre%20HAVING%20COUNT%28*%29%3E%3D2&_hide=1)

<details>
<summary>Solution</summary>

`WHERE` leaves 6 books. Crime has 3, fantasy 2, factual only 1. **Crime and fantasy** remain.
</details>

**12. Relational algebra (advanced course).** The simulation shows the expression for the penguins and their enclosure that filters last. Rewrite it so that it filters as early as possible. How many pairs are compared then? Afterwards set “Order” to “filter first”. [To the simulation](?mode=algebra&al=a2&_hide=1)

<details>
<summary>Solution</summary>

`π[animal.name, area](σ[species = 'Penguin'](animal) ⋈[enclosure_id = enclosure.id] enclosure)`. Only the 3 penguins are compared with 5 enclosures: **15 pairs** instead of 45. The result holds Pippa, Frido and Flo, each with 800.
</details>

## Unplugged: index cards

Each card describes a book: title, genre, pages, year. For `WHERE` the matching cards stay on the table. For `SELECT` only some details are read out. For `ORDER BY` you lay them in a row, for `GROUP BY` you stack them by genre and count. For `JOIN` there are loan cards with the book number: each one looks for its book card.

## Limits of the model

- The simulation can only read. Real database systems also change data (`INSERT`, `UPDATE`, `DELETE`).
- Subqueries and `LEFT JOIN`, for example, are missing. Real systems differ in details, such as how they compare capital and small letters or sort `NULL`.
- The order of evaluation is a mental model. Real systems may rearrange steps.
- Without `ORDER BY` the order is not fixed. Here it stays as in the table.
- Relational algebra has no duplicate rows, SQL keeps them without `DISTINCT`.
- The number of comparisons in a join shows the simplest method. Real systems often use helper structures (indexes).
- The tables are small and made up.

## For teachers

**Use:** “Filter by tapping” and “Type SQL” suit pupils from about year 8, “Join” and “Group” afterwards. `HAVING`, the order of evaluation and relational algebra belong in upper secondary, the algebra rather in the advanced course.

**Link to educational standards (draft, still to be checked):** The simulation supports modelling with tables and keys, writing and testing queries, explaining results and judging consequences for data protection.

**Sequence:** Start with “Filter by tapping” (tasks 1 to 3). Then write queries (4 to 6). Then joins and groups (7 to 10). Finally `HAVING` and algebra (11 and 12) and “Practice”.

**Misconceptions:** The table “Common mistakes” lists the most important ones with a link. Have pupils judge each statement before clicking.

**Differentiation:** Tasks 1 to 7 are basic level, 8 to 12 advanced level. Weaker groups first build queries by tapping and read along the SQL text. Strong groups find two different queries for one question and compare them. The links carry the settings and can be handed out directly.
