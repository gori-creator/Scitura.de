---
description: "Language model: count next words, compute probabilities, generate text, temperature, memory, invented facts and limits. With tasks."
---

## What is this about?

A **language model** guesses which word comes next. The smallest model of this kind only counts: it reads a text and remembers **which words follow a word** and how often. That gives probabilities. If you keep drawing a next word and appending it, you generate new text. All texts here are **written for this simulation**.

| Term | Meaning |
|---|---|
| **Corpus** | the text the model learns from |
| **Context** | the last words the model looks at (1, 2 or 3) |
| **n-gram** | a sequence of n words; a two-word context plus the next word is a 3-gram |
| **Next word** | the word that directly follows the context in the text |
| **Probability** | count of the next word divided by all matches |
| **Markov chain** | the next step depends only on the current state, here the context |

The **start** (▸) and **end** (■) of a sentence count as signs of their own. That way the model also counts how sentences begin and what they end after. Capital letters matter: “The” and “the” are two different words for the model.

```
def next_words(text, context):
    count = {}
    for sentence in text:
        for i in range(len(sentence) - 1):
            if sentence[i] == context:
                word = sentence[i + 1]
                count[word] = count.get(word, 0) + 1
    return count
```

## Try it

**Counting.** Tap a word in the text or step through the matches with “Next step”. In the weather report “is” occurs twelve times. It is followed by “shining” three times, by “cold” and “warm” twice each and by five other words once each, so “shining” is most likely with $3 \div 12 = 25\%$. The table: [counting the weather report](?mode=zaehlen&tx=wetter&n=1&w=0&st=99) and [step by step](?mode=zaehlen&tx=wetter&n=1&w=0&st=0).

**Generating text.** The wheel of fortune has one field per next word; larger fields stand for more frequent words. A random number $r$ between 0 and 1 picks the field. The same **seed** always gives the same sentence. [A sentence from the weather report](?mode=erzeugen&tx=wetter&n=1&sd=2&st=2)

**Choosing strategy.** Four ways to pick the next word:

- **Always the most likely word:** always the same and may run in circles. [See the circle](?mode=strategie&tx=nachbarn&n=1&w=0&str=max&tp=1&k=2&sd=1)
- **Weighted random:** each word is chosen as often as it occurred in the text. [Five sentences](?mode=strategie&tx=wetter&n=1&w=0&str=zufall&tp=1&k=2&sd=1)
- **Temperature** $T$: the distribution becomes sharper ($T < 1$) or flatter ($T > 1$):

$$p'_i = \frac{p_i^{1/T}}{\sum_j p_j^{1/T}}$$

With $T = 1$ nothing changes. [T = 0.3](?mode=strategie&tx=wetter&n=1&w=0&str=temp&tp=0.3&k=2&sd=1) and [T = 2](?mode=strategie&tx=wetter&n=1&w=0&str=temp&tp=2&k=2&sd=1)
- **Only the best k:** rare words are dropped and the rest scaled up to 100%. [Best 2](?mode=strategie&tx=wetter&n=1&w=0&str=top&tp=1&k=2&sd=1)

**Memory.** With one word of context much that is new appears, often muddled. With three words it sounds better, but with so little text it mostly just **copies**. [1 word](?mode=gedaechtnis&tx=wetter&n=1&bs=1&an=&sd=29) against [3 words](?mode=gedaechtnis&tx=wetter&n=3&bs=1&an=&sd=29). If the start does not occur, the model uses fewer words. [Unknown start](?mode=gedaechtnis&tx=wetter&n=3&bs=4&an=&sd=3)

## What the model does not do

- It does **not understand** the sentences. It only sees the last one to three words and counts.
- It does **not look anything up**. There is no list of finished answers, only the count table.
- It does **not know what is true**. True and false are not in the table.
- It does **not always answer the same**: with weighted random the random number decides.

## Limits

**Fluent but false.** The animal text contains only true sentences (simplified zoology: true means the habitat is right). Still the model with one word of memory produces sentences like “Carp live in forests”. It joins pieces that each occurred often enough. Over all possible sentences about three out of four are false. [Animal world](?mode=grenzen&gf=tiere&n=1&mx=0&sd=1) A false sentence often has a similar probability to a true one: **sounding sure does not mean being right.**

More true sentences hardly help: [add more sentences](?mode=grenzen&gf=tiere&n=1&mx=1&sd=1). With three words of memory the false sentences disappear, but then the model can almost only copy. [3 words](?mode=grenzen&gf=tiere&n=3&mx=0&sd=1)

**One-sided text.** If the text says almost only “football”, the model writes almost only about football. It does not invent sports that never occurred. [One-sided text](?mode=grenzen&gf=sport&n=1&mx=0&sd=1)

**Large language models** (described only): they do not work with whole words but with **tokens** (words or pieces of words), learn a **neural network** with very many numbers from a great deal of text instead of a count table, and look at much longer passages. The basic principle stays: a probability for the next piece. Whether something is true is not checked by itself. So check important statements in sources. [Comparison](?mode=grenzen&gf=gross&n=1&mx=0&sd=1)

## Tasks

**1.** In a text “the” is followed by “friend” four times, by “baker” once and by “postman” once. How likely is “friend”?

<details><summary>Show solution</summary>

$4 \div 6 = 66.7\%$, rounded 67%.

</details>

**2.** A context is followed three times by “soup” and once by “tin”. How likely is “soup” at $T = 0.5$?

<details><summary>Show solution</summary>

At $T = 0.5$ we have $1/T = 2$, so the counts are squared: $9 \div (9 + 1) = 90\%$.

</details>

**3.** A context is followed nine times by “rain” and once by “snow”. How likely is “rain” at $T = 2$?

<details><summary>Show solution</summary>

$1/T = 0.5$, so square roots: $3 \div (3 + 1) = 75\%$. The distribution is flatter than before (90%).

</details>

**4.** Why can a model produce a sentence that is in no text?

<details><summary>Show solution</summary>

It only remembers which word follows which context. Pieces from different sentences can be put together in new ways.

</details>

**5.** Load the animal world and check yourself which of the six sentences are true. [Load the task](?mode=grenzen&gf=tiere&n=1&mx=0&sd=1&_hide=1)

<details><summary>Show solution</summary>

The simulation shows the solution after “Reveal”: a sentence is true only if the habitat fits the animal, for example “Sharks live in oceans”.

</details>

**6.** A model with three words of memory learns from ten sentences. Why does it almost only copy?

<details><summary>Show solution</summary>

Three words in a row usually occur only once in little text. Then there is only one possible next word and the model follows the sentence exactly.

</details>

**7.** A model with two words of memory has to continue “Zebra is”. “Zebra is” does not occur, “is” does. What happens?

<details><summary>Show solution</summary>

It uses a shorter context, here only “is”, and draws from its next words. It does not report that the start is unknown.

</details>

## Ideas for lessons

- **Unplugged:** each group writes five sentences on cards, counts the next words for one word and produces new sentences with a die, giving each next word as many numbers as it occurred.
- **Predicting:** first guess which word follows most often, then count.
- **Discussion:** when is a fluent text dangerous? How do you check a statement?
- **Own texts:** write about a school festival from one group's point of view and ask what is missing in the generated text.
- **For teachers:** typical misconceptions are “the model knows what is true”, “it looks answers up in a database”, “it understands the sentence like a human”, “the same question always gets the same answer”, “it sounds sure, so it is right” and “more text makes it error-free”. Each can be refuted in one view. The models are very small; statements about large models are deliberately general.
