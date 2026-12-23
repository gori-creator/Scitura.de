---
description: "Work out check digits for EAN, ISBN-13 and ISBN-10, spot typing errors and understand barcodes and QR codes: which errors are noticed and which are repaired?"
---

## One digit that watches over the others

Under every barcode there is a long number. The last digit is special. It is calculated from the other digits and is called the **check digit**. If someone copies the number wrongly, it often no longer matches. Then the till notices that something is wrong.

A check digit can only **detect** an error. A **QR code** can do more: it can also **correct** some errors. Here you need multiplying, adding and division with remainder. You can read more about characters and bytes under [character encoding](../character-encoding/) and [amounts of data](../amounts-of-data/).

[Check digit](?mode=ziffer&nr=401234567890) · [Typing errors](?mode=fehler&nr=401234567890) · [Barcode](?mode=strich&nr=401234567890&si=3) · [QR code](?mode=qr&qt=Schule&ql=M) · [Practice](?mode=ueben&qn=1)

## The five views

- **Check digit:** Choose the “Kind of number” and enter the digits without the check digit. You can also tap digits to change them. Under “Which check digit is missing?” you tap your answer. “Another number” gives you a new example.
- **Typing errors:** Under “Error” choose “Change a digit” or “Swap neighbours”. Then tap digits. The bars show how many errors are noticed for this number. “An error nobody notices” builds a counterexample. “Reset” brings back the correct number.
- **Barcode:** Tap a digit. You see its seven strips enlarged. You can switch single strips. Below is the table of all patterns.
- **QR code:** Enter at most 7 characters under “Text” and choose the “Error correction”. Tap the code to add stains. “Add a stain” adds one, “Remove stains” takes all away. “Colour data and correction” shows what is where.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

## The check digit in a barcode (EAN-13)

**EAN-13** is a number with 13 digits found on many products. This is how you work out the last digit:

1. Take the first 12 digits.
2. From the left, multiply them in turn by 1, 3, 1, 3 and so on. These numbers are called **weights**.
3. Add up all the products.
4. The check digit takes the sum up to the next **multiple of 10**.

Example: 401234567890

| Digit | 4 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 0 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Weight | 1 | 3 | 1 | 3 | 1 | 3 | 1 | 3 | 1 | 3 | 1 | 3 |
| Product | 4 | 0 | 1 | 6 | 3 | 12 | 5 | 18 | 7 | 24 | 9 | 0 |

The sum is 89. It is **1** short of 90. The whole number is 4012345678901. [Look at this example](?mode=ziffer&nr=401234567890)

New books have such a number too. The **ISBN-13** is an EAN-13 that starts with 978 or 979. For 978316148410 the sum is 100. It is already a multiple of 10, so the check digit is 0. [Look at a book number](?mode=ziffer&nr=978316148410)

If exactly one digit is smudged, you can work it out again. The sum with the check digit has to be a multiple of 10. But you need to know which place is missing. Very small packets often carry only 8 digits. Then the weights start with 3.

## The old book number (ISBN-10)

Older books have an **ISBN-10** with 10 digits. The weights are 10, 9, 8 and so on down to 2. The check digit gets the weight 1. The whole sum has to be a **multiple of 11**. If 10 is missing, you write an **X**, because there is only room for one character.

316148410: 3 · 10 + 1 · 9 + 6 · 8 + 1 · 7 + 4 · 6 + 8 · 5 + 4 · 4 + 1 · 3 + 0 · 2 = 177. It is 10 short of 187 = 17 · 11. The number is 316148410X. [Look at a book with X](?mode=ziffer&nk=isbn&ni=316148410)

The **IBAN** of bank accounts has check digits too. There you work with the remainder after dividing by 97.

## Which errors are noticed?

**One digit wrong.** If a digit changes by d (1 to 9), the sum changes by d or by 3 · d. Neither is ever a multiple of 10. For 3 · d is 3, 6, 9, 12, 15, 18, 21, 24 or 27. So **every** single wrong digit is noticed. [One digit typed wrong](?mode=fehler&nr=401234567890&fd=4012845678901)

**Two neighbours swapped.** a · 1 + b · 3 turns into b · 1 + a · 3. The sum changes by twice the difference between a and b. This is a multiple of 10 only if the difference is **5**. Then the swap goes unnoticed, for example with 1 and 6. [Swapped and not noticed](?mode=fehler&nr=400161234567&fa=tauschen&fd=4006112345677)

**Old book number.** With 11 instead of 10, every swap of neighbours stands out. The weights are 1 apart, so the sum changes by the difference itself. That is at most 10 and never 11. [Swap in an ISBN-10](?mode=fehler&nk=isbn&ni=316148410&fa=tauschen)

**Two errors** can cancel each other out. Then the check digit matches again, although the number is wrong. [Two errors cancel out](?mode=fehler&nr=401234567890&fd=5015345678901)

There are three things a check digit does **not** do:

- It does not say **which** place is wrong.
- It does not give the correct digit.
- It does not protect against forgery. Anyone can work it out.

## The barcode

An EAN-13 barcode is made of **95 strips of equal width**. Each one is light or dark. Wide bars are several dark strips next to each other.

| Part | Guard | 6 digits left | Middle | 6 digits right | Guard |
|---|---|---|---|---|---|
| Strips | 3 | 6 · 7 = 42 | 5 | 6 · 7 = 42 | 3 |

3 + 42 + 5 + 42 + 3 = 95. Each digit has **7 strips**. There are three pattern sets: **A** and **B** on the left, **C** on the right. Set C is set A with light and dark swapped. Set B is set C read backwards. The 0 is 0001101 in A, 0100111 in B and 1110010 in C (1 = dark).

13 digits, but only 12 patterns: the **first digit** has no bars of its own. It is hidden in the **order** in which the left digits use sets A and B. For the 4 the order is ABAABB. [The hidden first digit](?mode=strich&nr=401234567890&si=0) · [One digit in bars](?mode=strich&nr=401234567890&si=3)

A barcode contains **no price**, only a number. The till looks up the price for this number in its list.

## The QR code

The QR code in this view is the smallest one: **version 1** with 21 × 21 squares. The three large squares in the corners are the **finder patterns**. The phone uses them to find the code and to see how it is turned.

The data is in **26 codewords** of 8 squares each. Some carry the text. The rest is extra for correcting. The **level** sets how much:

| Level | Codewords for data | Codewords for correction | correctable at most |
|---|---|---|---|
| L | 19 | 7 | 2 |
| M | 16 | 10 | 4 |
| Q | 13 | 13 | 6 |
| H | 9 | 17 | 8 |

If just one square of a codeword is wrong, the whole codeword counts as wrong. So one stain can hit several codewords. [Two stains](?mode=qr&qt=Schule&ql=M&qp=Zb) · [Too many stains](?mode=qr&qt=Schule&ql=L&qp=Zbu) · [More correction](?mode=qr&qt=Schule&ql=H&qp=Zbu) · [Where is the text?](?mode=qr&qt=Schule&ql=H&qc=1)

There is a **trade-off** here. Level H can take more, but leaves only little room for text. Level L has a lot of room, but can take little.

**Detect or correct?** The check digit only reports that something is wrong. Then you have to scan again. The QR code has so much extra data that it restores the correct data itself.

## Limits and going further

Real scanners measure brightness and sometimes guess. Here every square is clearly light or dark. Stains on the timing lines and on the format information do not count. Real codes store the format information twice and protect it separately. If the finder patterns are covered, many apps do not find the code at all. The QR code here is a small version with a short text. With weighed goods, a shop sometimes builds the price or weight into its own number.

### In mod notation

**a mod m** is the remainder when a is divided by m. So 89 mod 10 = 9. For the sum S of the first twelve products in EAN-13:

p = (10 − (S mod 10)) mod 10

The outer mod 10 makes sure that with remainder 0 the check digit is 0 too. A number z₁ to z₁₃ is valid if (z₁ + 3z₂ + z₃ + 3z₄ + … + z₁₃) mod 10 = 0. For the ISBN-10 we have (10z₁ + 9z₂ + … + 2z₉ + z₁₀) mod 11 = 0, with z₁₀ = 10 for X.

Why 3 and not 2? With weight 2, 0 and 5 would give the same last digit, because 2 · 5 = 10. The numbers 3 and 10 have no common divisor except 1. And 11 is a prime number. That is why the ISBN-10 detects every single wrong digit and every swap of two places.

### Check it in Python

`i % 2` is 1 at every second place. There the weight is 3. The last loop looks for neighbours whose swap goes unnoticed.

```python
def total(digits):
    return sum(int(z) * (3 if i % 2 else 1) for i, z in enumerate(digits))

def check_digit(number):               # 12 digits without check digit
    return (10 - total(number) % 10) % 10

def isbn10(number):                    # 9 digits without check digit
    s = sum(int(z) * (10 - i) for i, z in enumerate(number))
    p = (11 - s % 11) % 11
    return "X" if p == 10 else str(p)

print(check_digit("401234567890"))
print(check_digit("978316148410"))
print(isbn10("316148410"))

correct = "4006382751949"
for i in range(12):
    a, b = correct[i], correct[i + 1]
    wrong = correct[:i] + b + a + correct[i + 2:]
    if a != b and total(wrong) % 10 == 0:
        print("not noticed:", a, b)
```

```text
1
0
X
not noticed: 3 8
not noticed: 2 7
not noticed: 9 4
not noticed: 4 9
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “The check digit finds every error.” | Some swaps and two errors together go unnoticed. |
| “The check digit shows which digit is wrong.” | It only reports that something is wrong. |
| Counting the weights from the right instead of the left | In EAN-13 weight 1 starts on the left. |
| Including the check digit in the sum of the 12 digits | First the 12 products, then fill up. |
| “The price is in the barcode.” | It contains a number. |
| “The first digit has bars of its own.” | It is hidden in the order of the sets. |
| “A stain makes a QR code unreadable.” | Up to the limit of the level it stays readable. |
| “Detecting errors means correcting them.” | Correcting needs more extra data. |

## Tasks

Think or calculate first. Then open the link. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Work out the check digit.** Which check digit belongs to 400512873621? Tap your digit and then reveal. [Go to the task](?mode=ziffer&nr=400512873621&_hide=1)

<details><summary>Solution</summary>

Weights 1 and 3: 4 + 0 + 0 + 15 + 1 + 6 + 8 + 21 + 3 + 18 + 2 + 3 = 81. It is **9** short of 90.

</details>

**2. Predict first.** The book number 978347291065 gets a check digit. Is it rather small (0 to 4) or large (5 to 9)? Then calculate. [Go to the task](?mode=ziffer&nr=978347291065&_hide=1)

<details><summary>Solution</summary>

The sum is 9 + 21 + 8 + 9 + 4 + 21 + 2 + 27 + 1 + 0 + 6 + 15 = 123. It is **7** short of 130, so large.

</details>

**3. Predict first.** In a number one digit has been typed wrong. The wrong place is marked. Will the till notice? Work out the change of the sum. [Go to the task](?mode=fehler&nr=428193650247&fd=4281931502479&_hide=1)

<details><summary>Solution</summary>

**Yes.** At the place with weight 1 there is a 1 instead of a 6. The sum changes by −5: from 100 to 95. That is not a multiple of 10.

</details>

**4. Read the bars.** Which digit is in the last place? Compare the seven strips with set C in the table. [Go to the task](?mode=strich&nr=403927461852&si=12&_hide=1)

<details><summary>Solution</summary>

The pattern 1001110 is the **5** in set C. You can also check by calculating: the sum of the first twelve products is 115.

</details>

**5. Predict first.** There are two stains on a QR code of level M. Does it stay readable? Guess how many codewords are wrong. [Go to the task](?mode=qr&qt=Hallo&ql=M&qp=Yb&_hide=1)

<details><summary>Solution</summary>

**Yes.** 4 codewords are wrong. Level M corrects at most 4. One more error would be too many.

</details>

**6. Predict first.** Two neighbours have been swapped. Does the check digit notice? [Go to the task](?mode=fehler&nr=400638275194&fa=tauschen&fd=4006328751949&_hide=1)

<details><summary>Solution</summary>

**Yes.** 8 and 2 were swapped, with difference 6. The sum changes by 12, from 110 to 98.

</details>

**Advanced level**

**7. Old book number.** Which check digit is missing in 412703856 (ISBN-10)? [Go to the task](?mode=ziffer&nk=isbn&ni=412703856&_hide=1)

<details><summary>Solution</summary>

40 + 9 + 16 + 49 + 0 + 15 + 32 + 15 + 12 = 188. It is 10 short of 198 = 18 · 11, so **X**.

</details>

**8. Predict first.** Again two neighbours have been swapped. Is it noticed this time? [Go to the task](?mode=fehler&nr=400638275194&fa=tauschen&fd=4006832751949&_hide=1)

<details><summary>Solution</summary>

**No.** 3 and 8 were swapped, with difference 5. The sum changes by 10, from 110 to 100. That is a multiple of 10 again.

</details>

**9. Two errors.** In this number two digits are wrong. Work out the change of the sum. Is the error noticed? [Go to the task](?mode=fehler&nr=426017350842&fd=4460573508420&_hide=1)

<details><summary>Solution</summary>

(4 − 2) · 3 = 6 and (5 − 1) · 1 = 4, together 10. 90 becomes 100. **Not noticed**, the two errors cancel out in the check.

</details>

**10. Predict first.** A QR code of level L and one of level H carry the same stains. Which one stays readable? [Level L](?mode=qr&qt=Schule&ql=L&qp=Zbu&_hide=1) · [Level H](?mode=qr&qt=Schule&ql=H&qp=Zbu&_hide=1)

<details><summary>Solution</summary>

With L, 6 codewords are wrong and 2 are allowed: **not readable**. With H, 6 are wrong too and 8 are allowed: **readable**. But H has only 9 codewords for data, L has 19.

</details>

**11. A swap in an ISBN-10.** 316148410X becomes 361148410X. Show with mod 11 that the error stands out. [Go to the task](?mode=fehler&nk=isbn&ni=316148410&fa=tauschen&fd=361148410X&_hide=1)

<details><summary>Solution</summary>

The sum was 187 = 17 · 11. 1 · 9 + 6 · 8 = 57 becomes 6 · 9 + 1 · 8 = 62, so 5 more. 192 mod 11 = 5, not 0.

</details>

**12. Predict first.** For 4719382605173 there are 12 ways to swap neighbours. How many of them does the check digit notice? [Go to the task](?mode=fehler&nr=471938260517&fa=tauschen&_hide=1)

<details><summary>Solution</summary>

**10 of 12.** The pairs with difference 5 go unnoticed: 3 and 8, then 0 and 5.

</details>

More tasks with changing numbers: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

At the till a number is sometimes typed in by hand. Libraries record book numbers. When you transfer money, the check digits of the IBAN protect against typing errors. QR codes on posters get scratched or wet and should still be readable. The idea of using extra data to detect or correct errors is found in many devices.

## Unplugged

**Spot the swap:** One person writes down an EAN with a correct check digit. The other secretly swaps or changes something. The first one checks with the rule. Who finds an error the calculation does not notice? With squared paper you can also make a 5 × 5 picture with an extra row: each column gets a square that makes the number of dark squares even. If one person flips a square, you can find the column.

## For teachers

**Use:** Intended for years 5 to 11. Check digits, typing errors and a first look at the barcode suit year 5 upwards. Mod notation, the reasons and the QR code are better for older groups.

**Learning goals:**

1. Work out and verify check digits of EAN-13 (including ISBN-13) and ISBN-10.
2. Explain which errors are detected and which are not.
3. Explain the structure of an EAN barcode.
4. Distinguish detecting errors from correcting them and explain the QR code as an example.

**Lesson plan (draft, 90 minutes):**

1. Start (10 min): compare numbers on packets brought from home.
2. Check digit (20 min): view “Check digit”, then tasks 1 and 2.
3. Typing errors (25 min): guess first, then test with “An error nobody notices”.
4. Barcode (15 min): recalculate the 95 strips, task 4.
5. QR code and wrap-up (20 min): task 10, then compare detecting with correcting.

**Differentiation:** Those with little prior knowledge work with tasks 1 to 6. Fast groups explain the difference of 5 and why 3 is used instead of 2, and calculate in mod notation.

**Typical difficulties:** Weights get mixed up or are counted from the right. The amount needed to reach the multiple is confused with the remainder. Many expect the check digit to name the wrong place.
