---
description: "Transposition: the scytale, columnar transposition with a keyword, the rail fence, breaking by trying, comparison with Caesar, letter frequencies, encrypting twice, practice tasks."
---

## What is it about?

You want to send a message that strangers cannot read. One way: keep every letter as it is but **rearrange the letters**. MEET becomes, for example, ETEM. All letters are still there, only in other places. Such a method is called **transposition**.

| Term | Meaning | Example |
|---|---|---|
| **Plaintext** | the readable message | MEET |
| **Ciphertext** | the encrypted message | the rearranged letters |
| **Transposition** | letters change places | scytale, columns, rail fence |
| **Substitution** | letters are replaced by others | Caesar |
| **Key** | the secret setting | the thickness of the stick or a word |

The simulation drops spaces and punctuation and replaces umlauts and ß (Ä becomes AE, ß becomes SS).

## The scytale

With the **scytale** you wind a narrow strip around a stick and write along the stick, row by row. When you unwind the strip, the letters are jumbled. Whoever has a **stick of the same thickness** winds the strip on it again and can read it.

The scytale is known from ancient texts. Whether it was really used for encryption is disputed. It is still a very good model of a transposition.

- The key is the **number of letters around the stick**, that is its thickness.
- Wood, brass or a pencil change nothing. Only the thickness counts.
- A stick that is too thick or too thin gives nonsense.

[Scytale with 4 letters around](?mode=skytale&u=4) · [Bob reads with the same stick](?mode=skytale&di=ent&u=4&b=4) · [Wrong stick](?mode=skytale&di=ent&u=4&b=5)

The table below the stick shows the same once more: every **row** is a row along the stick, every **column** one turn of the strip. You write row by row, the strip reads column by column. If the length does not divide evenly, the upper rows are one letter longer.

## Rows and columns

It also works on paper without a stick. Write the text row by row into a table and read it column by column. A **keyword** decides in which order the columns are read:

1. Write the keyword above the table, one column per letter.
2. Number the letters alphabetically. **Equal letters** get their numbers from left to right.
3. Write the plaintext row by row below it.
4. Read column 1 from top to bottom, then column 2 and so on.

Example: PLANET gives the numbers 5, 3, 1, 4, 2, 6. The column below A is read first, then below E, L, N, P and T.

The last row is often **incomplete**. Then the left columns are one letter longer. Whoever decrypts has to know this. Alternatively you pad with X. Both sides must agree, otherwise nonsense comes out.

[Columns with a keyword](?mode=spalten) · [Decrypt](?mode=spalten&di=ent) · [Equal letters](?mode=spalten&kw=ANANAS) · [Pad with X](?mode=spalten&fu=1)

## The rail fence

With the **Rail Fence** cipher you write in a zigzag up and down, like the slats of a fence. Then you read one row after the other. The key is the number of rows.

[Fence with 3 rows](?mode=zaun&r=3) · [Decrypt the fence](?mode=zaun&di=ent&r=4)

## Breaking it

Whoever does not know the key tries it out. With the scytale and the fence there are only **few keys**: at most as many as letters. That takes minutes.

With n different columns there are **n!** orders (n factorial, that is n · (n − 1) · … · 1):

| columns | 3 | 5 | 7 | 10 |
|---|---|---|---|---|
| orders | 6 | 120 | 5040 | 3,628,800 |

That is a lot by hand and little for a computer. Besides, you can be clever: swap columns until syllables like “TH” or “ER” appear. Padding characters like X also give away something about the number of columns.

[Try stick sizes](?mode=knacken&ka=skytale&rn=1) · [All at once](?mode=knacken&ka=skytale&rn=4&al=1) · [Swap columns](?mode=knacken&ka=spalten&rn=3&cn=5)

## Transposition and substitution

A **substitution** like Caesar replaces letters. A **transposition** only moves them. You can see this in the **frequencies**:

- Transposition: every letter occurs exactly as often as before. The bars stay the same.
- Caesar: the bars are shifted.

So the frequencies give the method away: if the bars look like ordinary English but the text makes no sense, it was probably a transposition.

[Bars with the scytale](?mode=vergleich&cm=trans) · [Bars with Caesar](?mode=vergleich&cm=caesar&k=3)

## Encrypting twice

“Twice is twice as safe” is not always true. For a message of 12 letters, stick 3 followed by stick 4 gives the plaintext again: the first scytale turns 3 rows into 4 columns, the second swaps them back.

[Plaintext again](?mode=doppelt&t=GOLDIMKELLER&u=3&v2=4) · [Another ciphertext](?mode=doppelt&t=GOLDIMKELLER&u=3&v2=5)

Two transpositions in a row are just **one** new rearrangement. A method only becomes stronger if transposition and substitution are combined cleverly.

## Tasks

1. Encrypt FORESTWAY with a scytale with 3 letters around. [Load](?mode=skytale&t=FORESTWAY&u=3&_hide=1)

<details><summary>Show solution</summary>

Along the stick: FOR, EST and WAY. Read column by column: **FEWOSARTY**.

</details>

2. A text of 20 letters, a stick with 6 letters around: how many letters are in the longest row?

<details><summary>Show solution</summary>

20 ÷ 6 = 3 remainder 2. There are 4 turns, the two upper rows have **4** letters.

</details>

3. The keyword is TREE. In which order are the columns read?

<details><summary>Show solution</summary>

Alphabetically: E (column 3), E (column 4), R (column 2), T (column 1).

</details>

4. Encrypt SUNSHINEDAYS with the rail fence with 2 rows. [Load](?mode=zaun&t=SUNSHINEDAYS&r=2&_hide=1)

<details><summary>Show solution</summary>

Upper row S, N, H, N, D, Y, lower row U, S, I, E, A, S. Together: **SNHNDYUSIEAS**.

</details>

5. Why is a brass stick no better than a wooden one?

<details><summary>Show solution</summary>

The key is only the number of letters around. Material and length do not change it.

</details>

6. How many orders are there with 6 columns?

<details><summary>Show solution</summary>

6! = 6 · 5 · 4 · 3 · 2 · 1 = **720**.

</details>

7. Can the ciphertext of LEMON be MELON? And LEMOM?

<details><summary>Show solution</summary>

MELON: yes, the letters are the same. LEMOM: no, the N is missing and there is a second M. That cannot be a transposition.

</details>

## Ideas for lessons

- **Unplugged:** wind a paper strip around a glue stick or a cardboard tube, write on it and unwind it. A partner tries different tubes.
- **Columns on squared paper:** each group chooses a keyword and exchanges messages. What happens if the padding was not agreed?
- **Rows of chairs:** twelve pupils sit in three rows with one letter each and read row by row, then column by column.
- **Frequencies:** guess first, then count: what changes with transposition, what with Caesar?
- **Address misconceptions:** “letters are replaced”, “the frequencies give nothing away”, “twice is always safer”, “the stick itself is the key” and “padding does not matter”. Each can be refuted in the simulation.
- **Privacy:** texts stay in the browser. A shared link, however, contains the entered text in readable form. So do not put real secrets into it.
