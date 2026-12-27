---
description: "Recognise attributes, records and data types, search with AND and OR, sort, choose a primary key and avoid storing data twice."
---

## How do you find something in lots of data?

A library has thousands of books. You want all books that appeared after 2010 and are in the library right now. A pile of loose notes does not help. You need order.

A **database** stores data in an orderly way, mostly in **tables**. Every row is a **record**, everything about one entry. A record is like an index card.

Every column is an **attribute**, a property such as “Title” or “Year”. A single field holds an **attribute value**, for example 2019.

Every attribute has a **data type**. It sets what fits into the column: **number**, **text** or **yes/no**.

[Card and table](?mode=karte&kt=buecher&kw=wert&kr=3&kc=4) · [Searching](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=aus&fh=0&fr=1) · [Sorting](?mode=sortieren&sd=buecher&sa=4&sr=auf&sb=0&st=0&sz=8) · [Keys](?mode=schluessel&yk=23&yn=0) · [Double data](?mode=redundanz&rb=ausleihe&rt=eine) · [Practice](?mode=ueben&qn=1)

## The six views

- **Card and table:** Tap a field. Under “Highlight” choose field, row, column or everything. Under “Table” there are Books, Animals and Bikes.
- **Searching:** Tap a column head. Set “Comparison” and “Search value”. Under “Second condition” choose AND or OR. “Show matches only (filter)” hides the rest.
- **Sorting:** Tap a column head. Tapping it twice reverses the direction. “For ties use column” decides for equal values. “Store numbers as text” changes the data type.
- **Keys:** Tap column heads. Can the records be told apart then? “Add a person” brings in new people.
- **Double data:** A fact changes. Tap the rows you have to change. Compare “one table” and “two tables”.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Card and table

The table “Books” has five attributes and eight records.

| Term | Where you see it | Example |
|---|---|---|
| Table | all rows and columns | Books |
| Record | one row | everything about the book “Night Train” |
| Attribute | one column | Year |
| Attribute value | one field | 2019 |
| Data type | holds for a whole column | number |

Do not mix up **attribute** and **attribute value**. “Colour” is an attribute. “red” is a value of this attribute.

[One field](?mode=karte&kt=buecher&kw=wert&kr=3&kc=4) · [One row](?mode=karte&kt=tiere&kw=datensatz&kr=5&kc=2) · [One column](?mode=karte&kt=raeder&kw=attribut&kr=1&kc=2) · [The whole table](?mode=karte&kt=buecher&kw=tabelle&kr=1&kc=1)

## Searching and filtering

When you search, you set a **condition**, for example “Year > 2010”. Every record is checked **on its own**. If it fits, it is a **match**.

There are five comparisons: equal (=), not equal (≠), smaller (<), greater (>) and “contains”. Capital and small letters do not matter. For texts, “smaller” means earlier in the alphabet.

You join two conditions with **AND** or with **OR**.

| Join | When does a record match? | Matches for “Year > 2010” and “here = yes” |
|---|---|---|
| only “Year > 2010” | the one condition holds | 5 |
| AND | both conditions hold | 4 |
| OR | at least one holds, also both | 6 |

OR does not mean “either one but not both”. A book for which both hold is also a match.

**Filtering** means: only the matches are shown. The others are hidden, not deleted.

[Newer than 2010](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=aus&fh=0&fr=1) · [With AND](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=und&fb=5&fp=eq&fx=yes&fh=0&fr=5) · [With OR](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=oder&fb=5&fp=eq&fx=yes&fh=0&fr=4) · [Bikes with lights, filtered](?mode=suche&fd=raeder&fa=5&fo=eq&fw=yes&fv=aus&fh=1&fr=1)

## Sorting

Sorting only changes the **order**. Every record moves as a whole. On the far left you see its old row number.

You can sort **ascending** (small to large) or **descending**. If two records have the same value, their old order stays. A **second attribute** can decide instead.

The data type matters. Sort the books by pages in ascending order:

| Stored as | Order |
|---|---|
| number | 64, 96, 152, 188, 212, 212, 340, 1020 |
| text | 1020, 152, 188, 212, 212, 340, 64, 96 |

Texts are compared **character by character**. “1020” starts with 1, “64” starts with 6. So 1020 comes first. Store numbers that you compare or calculate with as numbers.

A phone number, however, is a text. As a number it would lose the 0 at the start.

[By pages](?mode=sortieren&sd=buecher&sa=4&sr=auf&sb=0&st=0&sz=8) · [Numbers as text](?mode=sortieren&sd=buecher&sa=4&sr=auf&sb=0&st=1&sz=8) · [Ties: second attribute](?mode=sortieren&sd=tiere&sa=3&sr=auf&sb=2&st=0&sz=7)

## Keys

How do you find exactly **one** record? That is what the **primary key** is for. It is one attribute or a combination of attributes. Its value never occurs twice and must not be missing.

It has to stay unique for **later** records too. “Unique for the data we have now” is not enough.

| Selection | 6 people | 8 people |
|---|---|---|
| First + Last | not unique | not unique |
| First + Last + Class | unique | not unique |
| Last + Birthday | unique | not unique |
| No | unique | unique |

That is why people often give out a number of its own, such as a card number. In most views the heading “No” is underlined. This is a common way to show the primary key.

[A name as a key?](?mode=schluessel&yk=23&yn=0) · [Unique by chance](?mode=schluessel&yk=234&yn=0) · [A number as a key](?mode=schluessel&yk=1&yn=2)

## Double data

Mia Koch has borrowed three books. If everything is in **one** table, her address is there three times. Storing the same fact several times is called **redundancy**.

When Mia moves, you have to change all three places. If you forget one, there is a **contradiction**: nobody knows which address is right.

**Two** tables are better. “People” holds every address only once. “Loans” only holds the number of the person. This number is called a **foreign key**. It points to the primary key of the other table.

| Design | Mia Koch’s address is stored | Changes when she moves |
|---|---|---|
| one table | 3 times | 3 |
| two tables | once | 1 |

[Contradiction after moving](?mode=redundanz&rb=ausleihe&rt=eine&rc=1) · [Two tables](?mode=redundanz&rb=ausleihe&rt=zwei&rr=3) · [A new room for the club](?mode=redundanz&rb=ag&rt=eine)

## Data about people

Names, addresses and birthdays are **personal data**. Store them only if you really need them. This is called **data minimisation**. Ask for every column: what is it for? Who may read it? When is it deleted? All people in this simulation are invented. More about this in [Data traces and data protection](../../computing-and-society/data-traces/).

## Limits and going deeper

**Small tables.** Here there are eight records. Real databases often have millions. They do not check every record then, but use a **directory**, the index. There are only three data types here. Real databases know more, for example dates. Empty fields do not occur. How texts are compared in detail differs from program to program (draft).

**Read on:** You write queries in [Querying databases with SQL](../querying-databases-with-sql/). You plan tables with the [ER model](../er-model/). You remove double data step by step with [normal forms](../normalisation/). Calculating with tables is shown in [spreadsheets](../spreadsheets-formulas-cell-references/). How AND and OR work exactly is explained in [propositional logic](../../computer-engineering/propositional-logic-truth-tables/). Also: [sorting algorithms](../../data-structures-algorithms/sorting/) and [Linear Search and Binary Search](../../data-structures-algorithms/linear-binary-search/).

### For older students: Rebuild it in Python

Every record is a **dictionary**, the table is a list of them. The program filters with `and` and `or`. Then it sorts the pages once as numbers and once as text.

```python
books = [
    {"title": "Night Train", "year": 2019, "pages": 212, "here": True},
    {"title": "Kingfisher", "year": 2008, "pages": 96, "here": False},
    {"title": "The Red Boat", "year": 2021, "pages": 340, "here": True},
    {"title": "Stormy Days", "year": 2008, "pages": 188, "here": True},
    {"title": "Cake for All", "year": 2015, "pages": 64, "here": False},
    {"title": "Moonlight", "year": 2021, "pages": 212, "here": True},
    {"title": "Puzzle House", "year": 1999, "pages": 152, "here": False},
    {"title": "Island Winter", "year": 2015, "pages": 1020, "here": True},
]

# Filtering: every record is checked on its own
both = [b["title"] for b in books if b["year"] > 2010 and b["here"]]
either = [b["title"] for b in books if b["year"] > 2010 or b["here"]]
print("AND:", len(both), both)
print("OR: ", len(either), either)

# Sorting: once as numbers, once as text
as_number = sorted(books, key=lambda b: b["pages"])
as_text = sorted(books, key=lambda b: str(b["pages"]))
print("number:", [b["pages"] for b in as_number])
print("text:  ", [b["pages"] for b in as_text])
```

```text
AND: 4 ['Night Train', 'The Red Boat', 'Moonlight', 'Island Winter']
OR:  6 ['Night Train', 'The Red Boat', 'Stormy Days', 'Cake for All', 'Moonlight', 'Island Winter']
number: [64, 96, 152, 188, 212, 212, 340, 1020]
text:   [1020, 152, 188, 212, 212, 340, 64, 96]
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “Attribute and attribute value are the same.” | The attribute is the column, the value is in one field. |
| “OR means either one or the other, not both.” | If both hold, it is a match too. |
| “Filtering deletes records.” | Filtering only hides them. |
| “Sorting only rearranges one column.” | The whole record moves. |
| “1020 always comes after 96.” | As text, 1020 comes before 96. |
| “A name is a good key.” | Names occur several times. |
| “Unique now, so it is a good key.” | It has to stay unique later too. |
| “Storing twice is safer.” | If you forget one place, the data contradict each other. |

## Tasks

Think first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** What is the technical term for the highlighted part? Which data type does it have? [Go to task](?mode=karte&kt=tiere&kw=attribut&kr=1&kc=3&_hide=1)

<details><summary>Solution</summary>

The column “Species” is highlighted, so it is an **attribute**. The data type is **text**.

</details>

**2. One field.** Name the technical term for the highlighted field. Which attribute does it belong to? [Go to task](?mode=karte&kt=buecher&kw=wert&kr=3&kc=4&_hide=1)

<details><summary>Solution</summary>

340 is an **attribute value** of the attribute **Pages**. It belongs to the record “The Red Boat”.

</details>

**3. Predict first.** You want all books with more than 200 pages. How many are there, and which? [Go to task](?mode=suche&fd=buecher&fa=4&fo=gt&fw=200&fv=aus&fh=0&fr=1&_hide=1)

<details><summary>Solution</summary>

**4 matches:** Night Train, The Red Boat, Moonlight and Island Winter.

</details>

**4. Light and heavy.** The animals are sorted by kg in ascending order. Which animal is at the top, which at the bottom? [Go to task](?mode=sortieren&sd=tiere&sa=5&sr=auf&sb=0&st=0&sz=1&_hide=1)

<details><summary>Solution</summary>

At the top is **Crumb** (0.1 kg), at the bottom **Rex** (31 kg).

</details>

**5. Same names.** Does “First + Last” identify every person? [Go to task](?mode=schluessel&yk=23&yn=0&_hide=1)

<details><summary>Solution</summary>

**No.** No 101 and No 106 are both called Mia Koch.

</details>

**6. A new room.** The Robotics club moves. Everything is in one table. In how many places do you have to change the room? [Go to task](?mode=redundanz&rb=ag&rt=eine&_hide=1)

<details><summary>Solution</summary>

In **3 places**, rows 1, 3 and 5.

</details>

**Advanced level**

**7. Predict first.** You want bikes with colour “red” OR more than 20 gears. How many match? [Go to task](?mode=suche&fd=raeder&fa=2&fo=eq&fw=red&fv=oder&fb=4&fp=gt&fx=20&fh=0&fr=1&_hide=1)

<details><summary>Solution</summary>

**5 bikes:** No 1, 2, 4, 6 and 8. Bike 4 meets both conditions and counts only once.

</details>

**8. A number as text.** The weight is stored as text. It is sorted in ascending order. Which animal is at the bottom? [Go to task](?mode=sortieren&sd=tiere&sa=5&sr=auf&sb=0&st=1&sz=4&_hide=1)

<details><summary>Solution</summary>

At the bottom is **Paula** (9 kg), because 9 is the largest first character. Rex with 31 kg is further up, because 3 comes before 4, 5, 6 and 9.

</details>

**9. Two attributes.** The bikes are sorted by inch and, for ties, by gears, both ascending. In which order are the numbers? [Go to task](?mode=sortieren&sd=raeder&sa=3&sr=auf&sb=4&st=0&sz=1&_hide=1)

<details><summary>Solution</summary>

**8, 3, 1, 5, 2, 4, 7, 6.** Bikes 1 and 5 (and also 2 and 4) have the same two values. They keep their old order.

</details>

**10. Predict first.** Is “First + Last + Class” unique? Is it a good primary key? Then check with “Add a person”. [Go to task](?mode=schluessel&yk=234&yn=0&_hide=1)

<details><summary>Solution</summary>

For six people the selection is unique. **It is still not good:** the first new person is called Mia Koch again and is in 7a. Then two are the same.

</details>

**11. Two tables.** Which address belongs to loan 4? And how many places do you have to change when Mia Koch moves? [Go to task](?mode=redundanz&rb=ausleihe&rt=zwei&rr=4&_hide=1)

<details><summary>Solution</summary>

Row 4 has person number 3. Person 3 is Lea Yilmaz, address **5 Park Rd**. For Mia’s move you change **1 place**.

</details>

**12. Check twice.** You want animals whose species is not “dog” AND that are younger than 3. Which are they? [Go to task](?mode=suche&fd=tiere&fa=3&fo=ne&fw=dog&fv=und&fb=4&fp=lt&fx=3&fh=0&fr=1&_hide=1)

<details><summary>Solution</summary>

**Momo, Flake and Crumb.** Paula is younger than 3, but she is a dog.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Databases are used in libraries, shops, clubs and school offices. If you understand them, you find data fast. You also see why entries can contradict each other. And you ask which data about you are stored.

## Unplugged

**Living database:** Everyone writes an index card about an invented pet with number, name, species and age. Lay out the cards. Call out conditions, such as “cat AND older than 5”. Then sort the cards by age.

**Key hunt:** Collect invented people with first name and class. Look for combinations that are unique. Then someone brings a new card that breaks everything.

## For teachers

**Use (draft):** Meant for grades 7 to 10. Prior knowledge: reading tables. The simulation prepares queries with SQL, the ER model and normal forms.

**Learning goals:** Name table, attribute, record, attribute value and data type. Search records with conditions, also with AND and OR. Sort and explain the role of the data type. Choose a primary key and give reasons. Show contradictions caused by double data and read two tables with a foreign key.

**Lesson plan (draft, 90 minutes):** (1) Start (15 min): living database, then tasks 1 and 2. (2) Searching (20 min): tasks 3, 7 and 12. (3) Sorting (15 min): tasks 4, 8 and 9. (4) Keys (15 min): tasks 5 and 10. (5) Double data (15 min): tasks 6 and 11. (6) Wrap-up (10 min): practice.

**Differentiation:** Students with little prior knowledge stay with tasks 1 to 6. Fast groups extend the Python program with a second table. **Typical difficulties:** Attribute and attribute value are mixed up. OR is read as “either or”.

**Note on the model (draft):** All names, titles and addresses are invented. Data types, comparisons and sorting rules are simplified. Real database systems differ in detail.
