---
description: "Hide messages in pixel images and read them out again. With tasks on two levels."
---

## How do you send something without anyone noticing?

An encrypted note stands out: everyone can see that you want to hide something. There is another way. You hide the message so that nobody notices it. This is called **steganography**. The word comes from Greek and means roughly “covered writing”.

You need these four terms:

- **Pixel:** a dot of a picture. Every pixel has three colour values: red, green and blue, each from 0 to 255.
- **Bit:** a 0 or a 1. A colour value consists of 8 bits.
- **Last bit:** the bit on the far right. It is worth only 1. The first bit on the far left is worth 128.
- **Encrypting:** making a message unreadable. Hiding is something else.

An example: the number 173 is 10101101 in binary. If you set the last bit to 0, you get 10101100, which is 172. The colour hardly changes.

[In a text](?mode=text&ta=mia&tp=1) · [Hide](?mode=verstecken&tx=Hello%20Mia&im=strand&kb=1&px=1) · [Read out](?mode=auslesen&fb=a&rs=0) · [Bit planes](?mode=ebenen&im=wiese&pl=8&pm=ohne) · [Comparison](?mode=vergleich&vw=steg&vs=blick) · [Practice](?mode=ueben&qn=1)

## The six views

- **In a text:** find a word in a harmless letter. Choose which letter of each line counts.
- **Hide:** write a message into a picture. Tap a pixel and look at its bits.
- **Read out:** collect the last bits. Eight bits make one character.
- **Bit planes:** look at one bit of every pixel as a black-and-white picture.
- **Comparison:** open, encrypted, hidden or both. What do others learn?
- **Practice:** twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## A message in a letter

It also works without a computer. There is a word in every letter of the simulation. You get it if you take the same letter from each line. For example always the first or always the last one. Only letters count, not spaces or digits.

Take letter 2. The lines begin with “The”, “You”, “At”, “We” and “All”. The first letters give TYAWA, which is not a word. Try another position.

The letter looks completely normal. Nobody suspects anything as long as nobody looks for the rule. But anyone who knows the rule reads the message at once.

The idea is old. Herodotus reports that Demaratus scratched a warning into the wood of a wax tablet and then poured new wax over it. Invisible ink made from lemon juice turns brown when it is warmed. In the 20th century **microdots** were used too: photos shrunk to the size of a punctuation mark.

[Letter 1](?mode=text&ta=rad&tp=3) · [Letter 2](?mode=text&ta=mia&tp=3) · [Letter 3](?mode=text&ta=oma&tp=3)

## Hiding in a picture

The simulation shows three computed pixel pictures with 48 × 32 pixels: beach, meadow and sky. That makes 1536 pixels and 4608 colour values.

**How to hide a message:**

1. Every character becomes 8 bits. The “H” has the code 72, which is 01001000.
2. The bits go into the colour values in order: first red, then green, then blue, pixel by pixel, row by row.
3. Every colour value gets one bit in the last place.
4. At the end there is an **end mark** of eight zeros.

The first two pixels of the beach picture with the text “Hello Mia”:

| Pixel and colour | before | bit of the message | after |
|---|---|---|---|
| 1 red | 250 (11111010) | 0 | 250 |
| 1 green | 153 (10011001) | 1 | 153 |
| 1 blue | 93 (01011101) | 0 | 92 |
| 2 red | 249 (11111001) | 0 | 248 |
| 2 green | 146 (10010010) | 1 | 147 |
| 2 blue | 97 (01100001) | 0 | 96 |

If a value changes, it changes by only 1. Often the last bit already fits. Of the 80 colour values that “Hello Mia” needs, only 40 change here. These are 27 used pixels. The eye does not see the difference.

**More bits, more room.** You can replace the last 2, 3 or more bits (up to 6). Then you need fewer pixels. But a colour value can change more:

| Bits per colour value | largest possible change | pixels for “Hello Mia” |
|---|---|---|
| 1 | 1 | 27 |
| 2 | 3 | 14 |
| 4 | 15 | 7 |
| 6 | 63 | 5 |

From 5 bits on, the simulation says: that is visible. In the smooth sky you notice it soonest.

[1 bit](?mode=verstecken&tx=Hello%20Mia&im=strand&kb=1&px=1) · [4 bits](?mode=verstecken&tx=Hello%20Mia&im=wiese&kb=4&px=3) · [6 bits in the sky](?mode=verstecken&tx=Hello%20Mia&im=himmel&kb=6&px=2)

## Reading out

Anyone who knows the rule can read the message again. You only need the last bits, in the same order. At eight zeros it ends.

In **picture A** the first eight colour values are 250, 153, 92, 248, 147, 96, 250 and 150. Odd numbers end in 1, even numbers in 0. So the last bits are 0, 1, 0, 0, 1, 0, 0, 0. That is 01001000, the code 72 for “H”.

With “Next bit” you go one at a time. “Whole character” jumps eight bits on. “Read all” shows the whole message. **Picture D** is also encrypted: first you get letters that say nothing.

[Read picture A](?mode=auslesen&fb=a&rs=0) · [Read picture B](?mode=auslesen&fb=b&rs=0) · [Read picture D](?mode=auslesen&fb=d&rs=8)

## Bit planes

Take only one bit of every pixel, here the one of the green value. A 1 is drawn light, a 0 dark. This gives a black-and-white picture. It is called a **bit plane**.

- The bit with the value 128 shows rough shapes: mountain, tree, sun.
- The last bit often looks like noise. That is why people hide things there.

The smooth sky is different. Without a message the last bit shows regular stripes. A long message turns them into noise. It **gives itself away**.

The simulation measures how many neighbouring bits in the upper half of the picture are equal. That is where the long message is.

| Picture | without a message | long message |
|---|---|---|
| Sky | 80 % | 60 % |
| Meadow | 50 % | 60 % |

In the sky the value drops clearly. In the meadow it changes less and still looks like noise. Even there the message is not completely invisible: text is not pure chance.

[Sky without](?mode=ebenen&im=himmel&pl=1&pm=ohne) · [Sky long](?mode=ebenen&im=himmel&pl=1&pm=lang) · [Meadow long](?mode=ebenen&im=wiese&pl=1&pm=lang)

## Hide or encrypt?

Encrypting protects the **content**. Hiding conceals **that** there is something. The simulation encrypts with Caesar, shifting by 3 places. “HELLO” becomes “KHOOR”.

| Sent | Someone looks at it | Someone knows the trick |
|---|---|---|
| open | reads it | reads it |
| encrypted | sees a secret but cannot read it | the same |
| hidden | notices nothing | reads it |
| both | notices nothing | sees a secret but cannot read it |

The best is to combine both: first encrypt securely, then hide. Caesar is **not secure** for this, it has only 25 keys. It is here only as an example.

**Lossy compression** destroys a hidden message. The simulation imitates this by rounding all colour values to multiples of 4. Then all values end in 00, and reading finds the end mark at once. Real methods such as JPEG work differently but change the values too. Lossless compression as in PNG keeps all bits.

[Open](?mode=vergleich&vw=offen&vs=blick) · [Encrypted](?mode=vergleich&vw=krypt&vs=blick) · [Hidden and found](?mode=vergleich&vw=steg&vs=sucht) · [Compressed](?mode=vergleich&vw=steg&vs=komprimiert)

## Limits and going further

**The simulation is simplified.** It always reads from the first pixel in a fixed order. It stops at eight zeros. Every character has 8 bits, other characters become “?”. You cannot load your own pictures. The message has at most 40 characters.

Real methods often spread the bits according to a secret key or encrypt first. Even then a statistical examination can find traces. So hidden does not mean secure.

A useful application is **watermarks** in files: they can show where a picture comes from. Such marks should survive compression too. That is why they work differently from our simple method.

The historical details are short and kept general. Please check them before using them in class.

### For older students: build it in Python

The program hides text in a list of colour values and reads it out again.

```python
def hide(values, text):
    bits = ""
    for char in text:
        bits = bits + format(ord(char), "08b")
    bits = bits + "00000000"
    new = list(values)
    for i in range(len(bits)):
        new[i] = new[i] - new[i] % 2 + int(bits[i])
    return new

def read_out(values):
    text = ""
    for start in range(0, len(values) - 7, 8):
        code = 0
        for value in values[start:start + 8]:
            code = 2 * code + value % 2
        if code == 0:
            break
        text = text + chr(code)
    return text

picture = [250, 153, 93, 249, 146, 97, 250, 150] * 3
new = hide(picture, "Hi")
print(new[:8])
print(read_out(new))
```

```text
[250, 153, 92, 248, 147, 96, 250, 150]
Hi
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “Hiding is the same as encrypting.” | Encrypting makes unreadable. Hiding conceals that the message exists. |
| “A changed bit changes the colour visibly.” | The last bit is worth only 1 of 255 steps. |
| “Every colour value is changed.” | Often the bit already fits. About half stay the same. |
| “Hidden means safe.” | Anyone who knows the method can read it. So encrypt first. |
| “Nobody can find a hidden message.” | In smooth pictures it shows in the last bit plane. |
| “Every copy of the picture keeps the message.” | An exact copy does. Lossy saving or forwarding destroys it. |

## Tasks

Guess first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Letter.** Which word is hidden in letter 1? Think of a rule and check it on the text. Then reveal and try the buttons. [Go to the task](?mode=text&ta=rad&_hide=1)

<details><summary>Solution</summary>

The first letter of each line counts: **GARDEN**.

</details>

**2. Guess first, then reveal.** In the meadow, pixel 1 has the values 106, 166 and 236. The first three bits of the “H” are 0, 1, 0. Which values result? [Go to the task](?mode=verstecken&tx=Hello%20Mia&im=wiese&kb=1&px=1&_hide=1)

<details><summary>Solution</summary>

**106, 167, 236.** Only green changes, by 1. Red and blue already fitted.

</details>

**3. How many change?** Pixel 3 has the values 250, 150 and 100. It gets the bits 0, 0, 0. How many colour values change? [Go to the task](?mode=verstecken&tx=Hello%20Mia&im=strand&kb=1&px=3&_hide=1)

<details><summary>Solution</summary>

**None.** All three numbers are even and already end in 0.

</details>

**4. First character.** The first eight values of picture C have been read. Which character is it? A has the code 65. [Go to the task](?mode=auslesen&fb=c&rs=8&_hide=1)

<details><summary>Solution</summary>

The last bits are 01000100 = 68. That is **D**.

</details>

**5. Is there something inside?** Look at the last bit in the sky. Is a message hidden? Guess, then reveal. [Go to the task](?mode=ebenen&im=himmel&pl=1&pm=lang&_hide=1)

<details><summary>Solution</summary>

**Yes.** It looks like noise at the top, and you see regular stripes below. The upper half has only 60 % equal neighbours left, without a message it would be 80 %.

</details>

**6. On the way.** A picture with a message is compressed with loss. What does the stranger learn? What arrives? [Go to the task](?mode=vergleich&vw=steg&vs=komprimiert&_hide=1)

<details><summary>Solution</summary>

The stranger notices nothing. But the friend also gets only the picture without a message. The last bits were changed.

</details>

**Advanced level**

**7. Two bits.** You use the last two bits. Pixel 1 is 250, 153, 93 and gets 01, 00, 10. Which values result? [Go to the task](?mode=verstecken&tx=Hello%20Mia&im=strand&kb=2&px=1&_hide=1)

<details><summary>Solution</summary>

250 ends in 10 and becomes **249** (01). 153 becomes **152** (00). 93 becomes **94** (10).

</details>

**8. Protected twice.** Read picture D. The letters do not make a word yet. All of them are shifted by 3. What is the message? [Go to the task](?mode=auslesen&fb=d&rs=56&_hide=1)

<details><summary>Solution</summary>

Read out: **FLQHPD**. Each letter 3 places back gives **CINEMA**.

</details>

**9. Room.** How many characters of 8 bits fit into a picture of the simulation if you use 1 bit per colour value? And with 2 bits? Calculate first. Then look at the picture to see how little room “Hello Mia” needs. [Try it out](?mode=verstecken&tx=Hello%20Mia&im=strand&kb=1&px=1)

<details><summary>Solution</summary>

48 · 32 · 3 = 4608 colour values. With 1 bit: 4608 ÷ 8 = **576 characters**. With 2 bits: **1152 characters**. The end mark counts in each case. “Hello Mia” needs only 27 of the 1536 pixels.

</details>

**10. Found.** The message was encrypted and hidden. Someone knows the trick. What does this person see, and what does the friend get? [Go to the task](?mode=vergleich&vw=beides&vs=sucht&_hide=1)

<details><summary>Solution</summary>

The person finds **PHHW PH DW 5** but cannot read it right away. The friend reads **MEET ME AT 5**. With Caesar, though, cracking would be easy.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

Steganography shows how data is built: a picture consists of numbers, and every bit has a weight. Watermarks use the idea to mark files. And you see that a harmless-looking picture can contain more than you can tell.

More on this: [Caesar cipher](../caesar-cipher/) · [Vigenère cipher](../vigenere-cipher/) · [Pixels, resolution and colours](../../data-and-encoding/pixels-resolution-colours/) · [Text as bits](../../data-and-encoding/character-encoding/)

## Unplugged

**Secret letter:** In pairs, write a harmless letter in which the first letters of the lines make a word. Swap letters. Who finds the word?

**Bits on squared paper:** Write down eight numbers between 0 and 255. Hide a character in them by making every number even (0) or odd (1). The other group reads it out.

**Hide or encrypt:** Collect examples from everyday life. Sort each of them into one of the two ideas.

## For teachers

**Use (draft):** Intended for grades 7 to 10. Prior knowledge: pixels and colour values, binary numbers up to 255. **Learning goals:** Explain steganography. Hide a message in the last bit and read it out. Give reasons why the eye notices little. Tell hiding and encrypting apart. Name limits.

**Lesson plan (draft, 45 minutes):** (1) Start (5 min): letter 1 and guesses. (2) Hide (15 min): tasks 2 and 3, then try 4 bits. (3) Read out (10 min): task 4, then read one picture completely. (4) Comparison (10 min): tasks 6 and 10. (5) Talk (5 min): discuss the misconceptions. The bit planes fit into another lesson.

**Differentiation:** With little prior knowledge, the letter, hiding with 1 bit and the comparison are enough. Fast groups work on tasks 7 to 10 or the Python program. **Typical misconceptions:** Hiding is encrypting. A hidden message is secure. Every copy keeps the message. One bit changes the colour clearly.
