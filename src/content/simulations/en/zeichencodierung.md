---
description: "How text becomes bits: the ASCII table, the bit stream, Unicode and UTF-8, garbled text caused by the wrong table, and tasks to work out yourself."
---

## Every letter is a number

You type “Hallo” and you see letters. What is stored, though, is only numbers, and those in turn as **bits**, that is, as zeros and ones. For this to work there has to be an agreement: a table that gives every character a number. The oldest one you should know is called **ASCII**.

The route is always the same: **character → number → bits**. A becomes 65, and 65 becomes `0100 0001`. A packet of 8 bits is called a **byte**. You can practise writing numbers with zeros and ones under [binary numbers](../binary-numbers/). Here you need the place values up to 128.

[ASCII](?mode=ascii) · [Bit stream](?mode=strom) · [Unicode](?mode=unicode) · [Misread](?mode=falsch) · [Encode it yourself](?mode=selbst) · [Practice](?mode=ueben&qn=1)

## The six views

- **ASCII:** Type something under “Text”. Tap a character to see its number and its 8 bits. You can toggle single bits or choose another character in the table. There are the buttons “Previous character”, “Next character” and “Capital ↔ small”.
- **Bit stream:** The bits arrive without gaps. Use “First cut after … bits” and “Bits per character” to set where to cut, or use “← cut” and “cut →”.
- **Unicode:** Add characters and tap them. You see the number, the bytes in UTF-8 and the space needed in several encodings.
- **Misread:** Choose a table under “Write with” and “Read with”. Carry on with “Swap tables”, “Read with the right table” and “Restore missing byte”. If you tap a byte, it gets lost.
- **Encode it yourself:** Pick your task under “Direction” and “Word”. You set the bits for a letter or read them. “Start again” begins afresh. Try it out: [HALLO in bits](?mode=selbst&dr=hin&wo=0) · [R2D2 in bits](?mode=selbst&dr=hin&wo=3) · [Read bits](?mode=selbst&dr=zurueck&wo=1)
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”. “Next task” moves on.

## The ASCII table

ASCII has **128 characters** with the numbers 0 to 127. 7 bits are enough for that, because 2⁷ = 128. Every character is stored in one byte, and the leading bit is 0.

| Numbers | What is there? |
|---|---|
| 0 to 31 and 127 | control characters, for example line feed (10) and tab (9) |
| 32 | space |
| 48 to 57 | digits 0 to 9 |
| 65 to 90 | capital letters A to Z |
| 97 to 122 | small letters a to z |
| in between | punctuation and symbols such as `!`, `?`, `@` or `_` |

The letters follow **one another**. You only need to remember three starting values: **A = 65**, **a = 97**, **0 = 48**. To find the number of E, count four steps on from A: 65 + 4 = 69.

### Capital and small: a single bit

A is `0100 0001`, a is `0110 0001`. The two bytes differ only in the bit with the value 32. That is why a = 65 + 32 = 97. Toggle this bit and every capital letter becomes the small one and the other way round. [Toggle A](?mode=ascii&ta=A&ai=0)

### Digit characters are not numbers

The **character** 7 has the number 55, not 7. The byte `0011 0111` stands for the character you see on the screen. The **number** 7 would be `0000 0111`, and in ASCII that is a control character. To get the value from the code, subtract 48. [The character 7](?mode=ascii&ta=7%20Tage&ai=0)

The space is a character too. It has the number 32. Without that number the words would stick together. [Look at the space](?mode=ascii&ta=Hi%20Bo&ai=2)

The first 32 numbers print nothing. They give commands: LF (10) starts a new line, TAB (9) jumps forward. The simulation shows them as abbreviations. [Table from the start](?mode=ascii&ta=Ab&pg=1)

## Bits without gaps

In a file or on a cable the bits are packed tightly. There is no gap between two characters. For “HALLO” that is 40 bits:

`0100100001000001010011000100110001001111`

You can only read this if you know **where to start** and **how many bits belong to one character**. Without this agreement they are just zeros and ones. If you cut correctly, that is, from the first bit into pieces of 8, you get HALLO. If you only start after 3 bits, you get `B`, a control character (LF), `b`, `b` and a left-over piece. [Wrong start](?mode=strom&tb=HALLO&bs=3&bl=8) · [Right start](?mode=strom&tb=HALLO&bs=0&bl=8)

The length has to be right too. Read the same bits in pieces of 7 and you get `$`, a control character, `)`, `D`, `b` and a left-over piece. [Read with 7 bits](?mode=strom&tb=HALLO&bs=0&bl=7)

## More than 128 characters: Latin-1 and Unicode

ASCII was made for English text. There is no `ä`, `ß` or `€`. A byte, however, has 256 possibilities, so the 128 free values were put to use. Because every region needed different characters, there were many different tables. In western Europe **Latin-1** (ISO 8859-1) was widespread. The numbers 0 to 127 are as in ASCII, and from 160 on there are further characters, for example `ä` = 228. In Latin-1 the numbers 128 to 159 are control characters; the simulation shows them as `□`.

**Unicode** is one big table for the writing systems of the world, for symbols such as π and for emojis. Every character gets a number, the **code point**. It is written in hexadecimal with `U+` in front: `ä` is U+00E4 (= 228), `€` is U+20AC (= 8364), 😀 is U+1F600. The first 128 code points are ASCII, the first 256 correspond to Latin-1.

Important: Unicode only says **which number** a character has. How this number is stored in bytes is defined by an **encoding**. [Compare A, ä, €, 😀](?mode=unicode&tu=A%C3%A4%E2%82%AC%F0%9F%98%80&ui=3)

## UTF-8: one to four bytes

**UTF-8** is the most common encoding today. Frequent characters get few bytes, rare ones more. The leading bits of the first byte tell how many bytes the character has. Every further byte starts with `10`.

| Code points | Bytes | Structure | Payload bits |
|---|---|---|---|
| U+0000 to U+007F | 1 | `0xxxxxxx` | 7 |
| U+0080 to U+07FF | 2 | `110xxxxx 10xxxxxx` | 11 |
| U+0800 to U+FFFF | 3 | `1110xxxx 10xxxxxx 10xxxxxx` | 16 |
| U+10000 to U+10FFFF | 4 | `11110xxx 10xxxxxx 10xxxxxx 10xxxxxx` | 21 |

The fixed beginnings are called **markers**. The positions marked x take the code point in binary, from left to right, padded with zeros at the front. (The range U+D800 to U+DFFF is reserved and is not encoded as a character.)

### Example ä (U+00E4)

1. 228 lies between 128 and 2047, so 2 bytes with 11 payload bits in all.
2. 228 in binary with 11 places: `000 1110 0100`.
3. Split into 5 and 6 bits: `00011` and `100100`.
4. Markers in front: `110`+`00011` = `1100 0011` = **C3**, `10`+`100100` = `1010 0100` = **A4**.

So `ä` is `C3 A4` in UTF-8, but only `E4` in Latin-1. [ä in detail](?mode=unicode&tu=%C3%A4&ui=0)

### Example € (U+20AC)

1. 8364 lies between 2048 and 65535, so 3 bytes with 16 payload bits in all.
2. 8364 in binary with 16 places: `0010 0000 1010 1100`.
3. Split into 4, 6 and 6 bits: `0010`, `000010`, `101100`.
4. Markers in front: `1110 0010`, `1000 0010`, `1010 1100`, giving **E2 82 AC**. [The € in detail](?mode=unicode&tu=%E2%82%AC&ui=0)

Characters from ASCII need only one byte in UTF-8, and it is the same one as in ASCII. An old ASCII text is therefore also valid UTF-8.

## Garbled text

A text is a sequence of bytes. The bytes themselves do not say which table to read them with. If writing and reading do not match, you get **garbled text**. The file is not broken.

**Written in UTF-8, read as Latin-1:** Latin-1 turns every byte into one character. `ä` (`C3 A4`) becomes `Ã` and `¤`, and “Käse süß” (German for “sweet cheese”) becomes “KÃ¤se sÃ¼Ã□”. [See the garbled text](?mode=falsch&tf=K%C3%A4se%20s%C3%BC%C3%9F&wr=utf8&rd=latin1) · [Read correctly](?mode=falsch&tf=K%C3%A4se%20s%C3%BC%C3%9F&wr=utf8&rd=utf8)

**Written in Latin-1, read as UTF-8:** “Grüße” (German for “greetings”) has the bytes `47 72 FC DF 65`. `FC` is never allowed in UTF-8. `DF` announces a second byte with the marker `10`, but `65` follows. Both give the **replacement character** `�`: “Gr��e”. [Where � comes from](?mode=falsch&tf=Gr%C3%BC%C3%9Fe&wr=latin1&rd=utf8)

**A character is missing from the table:** Latin-1 has no `€`. If you write “5 €” with it, a `?` is stored. The character is then really lost, even if you read correctly later. [€ in Latin-1](?mode=falsch&tf=5%20%E2%82%AC&wr=latin1&rd=latin1)

### A byte gets lost

If you leave out one byte in UTF-8, only one character is affected. Start bytes and continuation bytes have different markers, so the reading program finds its way back at the next start byte. Depending on the byte, one or more `�` may appear there. In Latin-1 that one character is simply missing. [Lose a byte](?mode=falsch&tf=K%C3%A4se%20s%C3%BC%C3%9F&wr=utf8&rd=utf8&fx=2)

**In practice:** Web pages state their encoding, for example with `<meta charset="utf-8">` in the head of the page. If it is missing or wrong, you see garbled text. Emails and files need the same agreement.

## Limits and going further

### UTF-16, UTF-32 and byte order

UTF-32 uses 4 bytes for every code point. UTF-16 uses 2 bytes for code points up to U+FFFF and 4 bytes (a **surrogate pair**) for everything above. With 2 or 4 bytes it also has to be fixed which byte comes first. In UTF-16, `€` can be stored as `20 AC` (high byte first, “big endian”) or as `AC 20` (“little endian”). For this there is the **BOM** (byte order mark, U+FEFF) at the start of a file: `FE FF` means big endian, `FF FE` means little endian. UTF-8 has no byte order; some programs nevertheless write the mark `EF BB BF` at the start. The simulation calculates UTF-16 and UTF-32 without a BOM, high byte first.

### Windows-1252

The table **Windows-1252** looks almost like Latin-1. It differs, however, in the range 128 to 159: there it has 27 printable characters instead of control characters, for example `€` with the byte `80`. Browsers even read pages labelled as Latin-1 according to Windows-1252. The simulation only offers pure Latin-1.

### Combined characters

What you see as **one** character can be several code points. The family emoji 👩‍👧‍👦 consists of 5 code points: woman, joiner, girl, joiner, boy. In UTF-8 that is 18 bytes. In the same way an `ä` can also consist of `a` and a separate accent mark. [Take the family apart](?mode=unicode&tu=%F0%9F%91%A9%E2%80%8D%F0%9F%91%A7%E2%80%8D%F0%9F%91%A6&ui=0)

Whether your device shows the emoji as one family or as three figures depends on its font. Only the numbers are transmitted.

### Checking it in Python

`ord` gives the number of a character, `chr` the character for a number, `.encode("utf-8")` the bytes.

```python
for char in "Aä€":
    data = char.encode("utf-8")
    print(char, ord(char), len(data), data.hex(" ").upper())
print(chr(8364), chr(ord("A") + 32))
print("Käse".encode("utf-8").decode("latin-1"))
```

```text
A 65 1 41
ä 228 2 C3 A4
€ 8364 3 E2 82 AC
€ a
KÃ¤se
```

## Typical mistakes

| Mistake | What is right |
|---|---|
| “The computer stores letters.” | It stores numbers. The table turns them into characters. |
| Confusing the character 7 with the number 7 | The character has the number 55. |
| “A character is always one byte.” | In UTF-8 it is 1 to 4 bytes. |
| Treating Unicode and UTF-8 as the same | Unicode numbers, UTF-8 stores the number in bytes. |
| Believing a file with garbled text is broken | Usually just the wrong table was chosen. |
| Thinking you can tell the start from the bits | Start and length have to be agreed. |
| Counting the markers in UTF-8 | Only the x positions belong to the code point. |

## Tasks

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Find the codes.** Which numbers do the five characters in “Ada 9” have? [To the task](?mode=ascii&ta=Ada%209&_hide=1)

<details><summary>Solution</summary>

`A` = 65, `d` = 100, `a` = 97, space = 32, `9` = 57. Calculation: d is three steps after a, 97 + 3 = 100. 9 is nine steps after 0, 48 + 9 = 57.

</details>

**2. Predict first.** `K` has the number 75. Which character do you get if you toggle the bit with the value 32? And which if you toggle only the bit with the value 1 instead? [To the task](?mode=ascii&ta=K&_hide=1)

<details><summary>Solution</summary>

`K` = `0100 1011`. With the 32 bit it becomes 107, that is `k`. Without the 1 bit it becomes 74, that is `J`.

</details>

**3. Read bits.** Translate the five-letter word that is given in bits. [To the word](?mode=selbst&dr=zurueck&wo=2&_hide=1)

<details><summary>Solution</summary>

`0100 1011`, `0100 0001`, `0101 0100`, `0101 1010`, `0100 0101` are 75, 65, 84, 90, 69: **KATZE** (German for “cat”).

</details>

**4. Space.** How many bytes does the sentence `Ben ist 11.` need in ASCII?

<details><summary>Solution</summary>

**11 bytes.** Every character counts, including the two spaces and the full stop. The number 11 is stored as two characters (`49 49`).

</details>

**5. Predict first.** The bits of `AB` are cut into pieces of 7 instead of 8, from the first bit. What is read? [To the task](?mode=strom&tb=AB&bs=0&bl=7&_hide=1)

<details><summary>Solution</summary>

`AB` is the bits `01000001 01000010`. In pieces of 7: `0100000` = 32 (space), `1010000` = 80 (`P`). Two bits (`10`) are left over.

</details>

**6. Character or number?** A file contains the text `12` in ASCII. Which two bytes are in it, in decimal?

<details><summary>Solution</summary>

**49 and 50.** The digit 1 is 48 + 1, the 2 is 48 + 2. The number 12 itself would be a single byte with the value 12.

</details>

**Advanced level**

**7. UTF-8 by hand.** Work out the bytes of `ö` (U+00F6) in UTF-8. [To the task](?mode=unicode&tu=%C3%B6&_hide=1)

<details><summary>Solution</summary>

246 = `000 1111 0110`, split into `00011` and `110110`. With markers: `1100 0011 1011 0110` = **C3 B6**.

</details>

**8. Predict first.** “Tür” (German for “door”) is stored in UTF-8 and read as Latin-1. What appears? [To the task](?mode=falsch&tf=T%C3%BCr&wr=utf8&rd=latin1&_hide=1)

<details><summary>Solution</summary>

**TÃ¼r.** The bytes are `54 C3 BC 72`. In Latin-1, `C3` is `Ã` and `BC` is `¼`.

</details>

**9. The other way round.** “Maß” (German for “measure”) is stored in Latin-1 and read as UTF-8. What appears, and why? [To the task](?mode=falsch&tf=Ma%C3%9F&wr=latin1&rd=utf8&_hide=1)

<details><summary>Solution</summary>

**Ma�.** The bytes are `4D 61 DF`. `DF` is a start byte for 2 bytes, but no further byte follows. That is why the replacement character appears.

</details>

**10. A byte lost.** The text `5€` is stored in UTF-8. The byte `E2` gets lost. How many `�` appear? [To the task](?mode=falsch&tf=5%E2%82%AC&wr=utf8&rd=utf8&fx=1&_hide=1)

<details><summary>Solution</summary>

**Two.** What remains is `35 82 AC`. `82` and `AC` are continuation bytes without a start byte, and each becomes a replacement character of its own: `5��`.

</details>

**11. Size.** How many bytes does `Öl 5 €` need in UTF-8? [To the task](?mode=unicode&tu=%C3%96l%205%20%E2%82%AC&_hide=1)

<details><summary>Solution</summary>

`Ö` 2, `l` 1, space 1, `5` 1, space 1, `€` 3: **9 bytes**.

</details>

**12. Working backwards.** The UTF-8 bytes are `CE A9`. Which code point is this?

<details><summary>Solution</summary>

`CE` = `1100 1110`, `A9` = `1010 1001`. Without the markers, `01110` and `101001` remain, together `011 1010 1001` = 937 = **U+03A9**, the Greek omega (Ω).

</details>

More tasks with changing numbers: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Every text message, every web page and every file containing names consists of encoded characters. If a list shows “MÃ¼ller” instead of “Müller”, you now know where the fault lies: the tables do not match when the data is passed between two programs. It also matters when programming with text, for password fields with a length limit or for storage space whether you mean characters or bytes. Pictures are turned into numbers as well; [pixels, resolution and colours](../pixels-resolution-colours/) shows how.

## Unplugged

**Secret notes in bits:** Every pupil writes a short word as bytes on a strip of paper, without gaps. The person next to them cuts the strip into pieces of 8 and reads it with the ASCII table. Then someone deliberately cuts after the third bit: what comes out? With two different tables (for example an invented class table with other numbers) you can also act out garbled text.

## For teachers

**Use:** Intended for ages about 10 to 17 (years 5 to 11). The views “ASCII”, “Bit stream” and “Encode it yourself” can be used without prior knowledge if the place values up to 128 are known. UTF-8, garbled text and UTF-16 suit the higher years.

**Learning goals:**

1. Translate a text into numbers and bits with the ASCII table, and back.
2. Use the structure of the table: letters in sequence, one bit for capital and small, digit characters are not their value.
3. Distinguish code point and encoding, and justify the space a character needs in UTF-8.
4. Explain garbled text: the bytes are right, the table used for reading is not.

**Lesson plan (draft, 90 minutes):**

1. Opening (10 min): “What does a computer store when I type A?” Collect guesses.
2. ASCII (20 min): the “ASCII” view, tasks 1 and 2.
3. Bit stream (15 min): unplugged or the “Bit stream” view, task 5.
4. Unicode and UTF-8 (25 min): the examples ä and € together, then task 7.
5. Garbled text (15 min): the “Misread” view, tasks 8 and 9.
6. Wrap-up (5 min): the key sentence “Bytes alone do not tell which table applies.”

**Differentiation:** Learners with little prior knowledge work with “Encode it yourself” and tasks 1 to 4. Fast groups work out UTF-8 with three bytes, solve tasks 10 and 12 and read the sections on UTF-16 and combined characters.

**Typical difficulties:** Characters and their numeric values are confused, the markers in UTF-8 are counted in, and “a character is one byte” persists for a long time. Garbled text is also often read as damage to the file. The “Misread” view shows that the bytes stay the same.
