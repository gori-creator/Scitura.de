---
description: "Understand crawler, index and ranking: follow links, look up words, combine hits with AND and OR, calculate points and check results critically."
---

## How does a search engine find something so fast?

You type two words. At once a list appears. Does the computer read the whole web at that moment?

No. That would take far too long. The search engine has done its work beforehand. It needs three parts:

- A **crawler** follows links and collects pages.
- An **index** remembers for every word the pages.
- A **ranking** sorts the hits by points.

Here you practise on two made-up small webs, **Animals** and **Bikes**. Each has eight pages.

[Crawler](?mode=crawler&cn=tiere&cs=1&ck=2) · [Index](?mode=index&in=tiere&ik=2&iw=3) · [Search](?mode=suche&sn=tiere&sv=und&sp=3) · [Ranking](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0) · [Counting links](?mode=links&pn=tiere&pk=1&pw=5) · [Practice](?mode=ueben&qn=1)

## The six views

- **Crawler:** Tap “Next step” or a page to start there. Set “Steps”, “Blocked page (0 = none)” and “Next up”.
- **Index:** With “Read in next page” the list grows. Tap a word. “Keep filler words” also shows words like “and”.
- **Search:** Write “Search words” and choose AND or OR under “Combine with”. Tap a hit and read the page.
- **Ranking:** Set four weights. There is also a trick page and an ad.
- **Counting links:** With “Next round” weight travels along the links. You can build an “Extra link”.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Crawler

A **crawler** is a program that fetches pages. It starts on one page. There it reads all links. It remembers new targets and visits them later.

In the web Animals the links look like this:

| Page | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Links to | 2, 3, 4 | 1, 5 | 1, 5 | 1, 6 | 1, 7 | 4, 5 | 1, 5 | 1 |

The titles are Animal world, My dog, My cat, The hedgehog, Food, Garden, Vet and Photos.

Starting on page 1, it reads 1, 2, 3, 4, 5, 6, 7. **It never finds page 8.** That page links to page 1, but no way leads to it.

The known pages that are not yet read wait in a list. If the **oldest** is read first, the list is a [queue](../../data-structures-algorithms/stack-queue/). If the **newest** is read first, it is a stack. Then the order is 1, 2, 5, 7, 3, 4, 6. The pages found stay the same, only the order changes.

A page can also be **blocked**. Then the crawler does not read it and does not see its links. If you block page 5, pages 7 and 8 are missing as well. Only the link on page 5 leads to page 7.

[Start at page 1](?mode=crawler&cn=tiere&cs=1&ck=2&cb=0&cw=schlange) · [All steps](?mode=crawler&cn=tiere&cs=1&ck=8&cb=0&cw=schlange) · [Page 5 blocked](?mode=crawler&cn=tiere&cs=1&ck=8&cb=5&cw=schlange) · [Newest first](?mode=crawler&cn=tiere&cs=1&ck=8&cb=0&cw=stapel) · [Bikes](?mode=crawler&cn=rad&cs=1&ck=8&cb=0&cw=schlange)

## Index

Think of a thick book. At the back there is a list: “hedgehog, pages 12, 30”. The **index** works like this. It matches every word with its pages.

When reading in, the simulation splits title and text into words. It writes everything in lower case and removes punctuation. Frequent words like “and”, “the” or “for” are called **filler words** here. They are left out.

| Word | Pages |
|---|---|
| dog | 1, 2, 3, 5, 7 |
| cat | 1, 3, 5, 7 |
| food | 2, 5 |
| garden | 4, 6 |
| hedgehog | 1, 4, 5, 6 |

After all seven pages the Animals index has 16 words. With filler words there are 26.

The simulation only compares words spelled exactly the same. “dogs” does not find “dog”. Real search engines can do more (draft).

[After two pages](?mode=index&in=tiere&ik=2&iw=3) · [All pages](?mode=index&in=tiere&ik=7&iw=3) · [With filler words](?mode=index&in=tiere&ik=7&iw=4&is=1)

## Search

While searching, the search engine reads no page again. It only compares lists from the index. That is much faster than [going through one page after another](../../data-structures-algorithms/linear-binary-search/).

- **AND:** A page must be in **all** lists.
- **OR:** One list is enough.

| Search | AND | OR |
|---|---|---|
| dog cat | 1, 3, 5, 7 | 1, 2, 3, 5, 7 |
| dog hedgehog | 1, 5 | 1, 2, 3, 4, 5, 6, 7 |
| garden hedgehog | 4, 6 | 1, 4, 5, 6 |

AND never gives more hits than OR. At most three words count here. Filler words are skipped. A [database with SQL](../../databases/querying-databases-with-sql/) combines its conditions in much the same way.

[dog AND cat](?mode=suche&sn=tiere&sq=dog%20cat&sv=und&sp=3) · [dog OR cat](?mode=suche&sn=tiere&sq=dog%20cat&sv=oder&sp=2) · [dog AND hedgehog](?mode=suche&sn=tiere&sq=dog%20hedgehog&sv=und&sp=5) · [dogs](?mode=suche&sn=tiere&sq=dogs&sv=und&sp=2)

## Ranking

Many hits need an order. Every page gets **points**. You set how strongly each factor counts (weight 0 to 3).

| Factor | How it is counted |
|---|---|
| Words in text | how often the search words occur, times weight |
| Word in title | hits in the title times 3 times weight |
| Links to the page | pages in the index that link here, times weight |
| Freshness | up to 7 days 3, up to 60 days 2, up to 180 days 1, else 0, times weight |

If there is a tie, the smaller page number goes first here.

Example: search “dog”, weights for words, title and links 1 each, no freshness.

Page 1 has 1 word, no title hit and 5 links: total **6**. Page 2 has 2 words, 1 title hit (3 points) and 1 link: total **6**. With this tie page 1 is on top.

Change the weights and another page wins. If you only count words, page 2 is ahead. With the **trick page** (page 8) it looks like this: it writes “dog” four times in the text and says little else. By pure counting it wins with 4 points. With links or title it often loses again. The switches “Trick page (page 8) in the index” and “Ad on top” show two more cases. An **ad** is at the top because someone paid. It has no points.

[Only words](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0) · [Trick page](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0&rs=1) · [Links against the trick](?mode=ranking&rn=tiere&rw=1&rt=1&rl=2&ra=0&rs=1) · [Ad](?mode=ranking&rn=tiere&rw=1&rt=1&rl=1&ra=0&rd=1)

## Counting links

A page with many links looks important. But not every link counts the same. Every page has a **weight**. In each round it shares it equally among its links. 15% go as **random jumps** equally to all pages. At the start every page has 12.5%. All shares together are always 100%.

After one round page 1 (Animal world) has 39.1%, page 5 (Food) 23.1%, page 4 (The hedgehog) 10.7% and page 8 (Photos) 1.9%. After 20 rounds it is 29.4%, 17.8%, 13.4% and 1.9%.

A link from a heavy page with few links brings a lot. If you build a link from page 1 to Photos, Photos rises to 8.6% after 20 rounds. Without random jumps Photos gets nothing at all without a link.

This basic idea is called **PageRank**. The simulation shows it in a very simplified form. Real methods are bigger and use many more features.

[One round](?mode=links&pn=tiere&pk=1&pw=1) · [20 rounds](?mode=links&pn=tiere&pk=20&pw=1) · [Link from page 1 to Photos](?mode=links&pn=tiere&pk=20&pa=1&pb=8&pw=8) · [Without random jumps](?mode=links&pn=tiere&pk=20&pz=0&pw=8)

## Search smartly and check hits

- Use a few fitting words. Instead of “what about the hedgehog in winter”, “hedgehog hibernation” is often enough.
- Recognise **ads**. They are labelled. A paid place says nothing about quality.
- Place 1 only means: by the rules the page has the most points. It does not mean “true”.
- Compare with a **second source** that is independent.
- Ask: Who writes the page? When was it changed? Does it want to sell something?

**Search queries tell something about you.** From questions one can guess interests, worries or places. A search engine can store queries. So do not enter names or addresses that are not needed. Look in the privacy settings to see what is stored.

## Limits and going further

**A small model.** The webs have eight made-up pages each. Word forms, typos, place and earlier searches do not appear. Real search engines use very many features. Which exactly is not fully published (draft). A real crawler also keeps running all the time, because pages change.

**Read on:** Pages and links form a [graph](../../data-structures-algorithms/graphs/). How a page gets to you at all is explained in [How a web page reaches you](../how-a-web-page-reaches-you/). How links are written is shown in [HTML and CSS](../../data-and-encoding/web-pages-html-css/). The crawler’s list is explained in [Stack and queue](../../data-structures-algorithms/stack-queue/).

### For older students: build it in Python

The program builds an index from three short texts. Then it searches with AND. It only needs the standard library.

```python
texts = {
    1: "The dog plays in the garden.",
    2: "The cat sleeps in the garden.",
    3: "Dog and cat are friends.",
}
STOP_WORDS = {"the", "in", "and", "are"}
def words(text):
    for mark in ".,:!?":
        text = text.replace(mark, " ")
    return [w for w in text.lower().split() if w not in STOP_WORDS]
index = {}
for number, text in texts.items():
    for word in words(text):
        index.setdefault(word, set()).add(number)
def search(query):
    wanted = words(query)
    if not wanted:
        return []
    hits = set(texts)
    for word in wanted:
        hits &= index.get(word, set())
    return sorted(hits)
for word in sorted(index):
    print(word, sorted(index[word]))
print("dog garden:", search("dog garden"))
```

```text
cat [2, 3]
dog [1, 3]
friends [3]
garden [1, 2]
plays [1]
sleeps [2]
dog garden: [1]
```

## Typical mistakes

| Mistake | What is right |
|---|---|
| “The search engine reads the whole web for every query.” | It compares lists from the index, which was built beforehand. |
| “Search engines know all pages.” | Without a link to it a crawler often does not find a page. It does not read blocked pages. |
| “The first hit is always true.” | It only has the most points by the rules. |
| “The more often the word, the better the page.” | A page can repeat a word without saying anything. |
| “All links count the same.” | A link from a heavy page with few links counts more. |
| “The top is always the best hit.” | A paid ad can be at the very top. |

## Exercises

Think first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** The crawler starts on page 1 in the web Animals. Which page does it never find? [To the task](?mode=crawler&cn=tiere&cs=1&ck=0&cb=0&cw=schlange&_hide=1)

<details><summary>Solution</summary>

**Page 8 (Photos).** No page it finds links to it.

</details>

**2. Look it up.** Read in all 7 pages and watch only for “hedgehog”. On which pages is “hedgehog”? [To the task](?mode=index&in=tiere&ik=1&iw=4&_hide=1)

<details><summary>Solution</summary>

On **1, 4, 5 and 6**. Page 4 also has “hedgehog” in the title.

</details>

**3. AND.** “dog” is on 1, 2, 3, 5, 7. “hedgehog” is on 1, 4, 5, 6. Which pages does “dog AND hedgehog” find? [To the task](?mode=suche&sn=tiere&sq=dog%20hedgehog&sv=und&sp=1&_hide=1)

<details><summary>Solution</summary>

**1 and 5.** Only these numbers are in both lists.

</details>

**4. Predict first.** You search “dogs”. How many hits are there? [To the task](?mode=suche&sn=tiere&sq=dogs&sv=und&sp=2&_hide=1)

<details><summary>Solution</summary>

**None.** The index only knows words spelled exactly the same. It holds “dog”, not “dogs”.

</details>

**5. Predict first.** Only the words in the text count. Search “dog”. Page 2 says: “A dog needs exercise. A dog likes food.” Pages 1, 3, 5 and 7 have the word once. Which page is on top? [To the task](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0&_hide=1)

<details><summary>Solution</summary>

**Page 2** with 2 points. The others have 1 point.

</details>

**6. The trick.** The trick page says: “Dog, dog, dog: photos of the dog.” Only words count. Which page is on top, with how many points? [To the task](?mode=ranking&rn=tiere&rw=1&rt=0&rl=0&ra=0&rs=1&_hide=1)

<details><summary>Solution</summary>

**Page 8** with **4 points**. But it says hardly anything about dogs.

</details>

**Advanced level**

**7. Predict first.** Page 5 is blocked, start at page 1. Which pages does the crawler never find? [To the task](?mode=crawler&cn=tiere&cs=1&ck=0&cb=5&cw=schlange&_hide=1)

<details><summary>Solution</summary>

**7 and 8.** Only the link on page 5 leads to page 7. Page 5 is known but not read. Page 8 cannot be reached anyway.

</details>

**8. Stack.** In the web Bikes there are these links: 1 to 2 and 3, 2 to 1, 6 and 7, 3 to 1 and 4. Pages 4, 6 and 7 only lead to pages that are already known. Start at page 1, “newest links first”. In which order are pages read? [To the task](?mode=crawler&cn=rad&cs=1&ck=0&cb=0&cw=stapel&_hide=1)

<details><summary>Solution</summary>

**1, 2, 6, 7, 3, 4.** Page 2 comes first. Its new links 6 and 7 jump to the front. Only then 3 follows. Pages 5 and 8 are never found.

</details>

**9. Calculate points.** Weights: words 1, title 1, links 1, freshness 0. Page 1 has 1 word in the text and 5 links. Page 2 has 2 words, 1 title hit and 1 link. Calculate both totals. Which page is on top? [To the task](?mode=ranking&rn=tiere&rw=1&rt=1&rl=1&ra=0&_hide=1)

<details><summary>Solution</summary>

Page 1: 1 + 0 + 5 = **6**. Page 2: 2 + 3 + 1 = **6**. A tie, so the smaller number goes first: **page 1**.

</details>

**10. Predict first.** Weights: words 3, links 1, others 0, with the trick page. Does the trick page (4 words, no links to it) reach first place? Page 1 has 1 word and 6 links. [To the task](?mode=ranking&rn=tiere&rw=3&rt=0&rl=1&ra=0&rs=1&_hide=1)

<details><summary>Solution</summary>

**Yes.** Page 8 has 3 · 4 = 12 points. Page 1 has 3 + 6 = 9. A high weight on words makes the trick pay off.

</details>

**11. Share the weight.** Without random jumps. At the start every page has 12.5%. Pages 2, 3, 6 and 7 link to page 5 and have 2 links each. What weight does page 5 have after one round? [To the task](?mode=links&pn=tiere&pk=0&pz=0&pw=8&_hide=1)

<details><summary>Solution</summary>

Each gives half: 4 · 6.25% = **25%**. Check with “Next round” and “Reveal”.

</details>

**12. Predict first.** Photos should get more weight. Which brings more: a link from page 1 (Animal world) or from page 4 (The hedgehog)? [To the task](?mode=links&pn=tiere&pk=20&pa=4&pb=8&pw=8&_hide=1)

<details><summary>Solution</summary>

**From page 1.** After 20 rounds Photos then has 8.6%, with the link from page 4 only 5.5%. Page 1 is much heavier. Even though it then shares its weight among four links, its share is bigger.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is this good for?

You search for talks, hobbies and everyday things. If you know how the list is made, you search more precisely. You recognise ads and do not believe everything at the top. And if you build your own page, you know: without links to it, perhaps nobody finds it.

## Unplugged

**Card-box index:** Each group gets five numbered slips with short sentences. For every word there is a card with the slip numbers. Then one group searches with AND, the other with OR.

**Human crawler:** Each person is a page and only knows their links. One walks around as the crawler and keeps a queue. Whom do they never find?

## For teachers

**Use (draft):** Meant for grades 7 to 10. Prior knowledge: web pages link to each other, see [HTML and CSS](../../data-and-encoding/web-pages-html-css/). **Learning goals:** Tell crawler, index and ranking apart. Trace which pages a crawler finds. Combine lists with AND and OR. Calculate points from several factors. Read result lists critically.

**Lesson plan (draft, 90 minutes):** (1) Opening (10 min): How can something be found so fast? (2) Crawler and index (25 min): human crawler, tasks 1, 2, 7. (3) Search (15 min): tasks 3, 4. (4) Ranking and links (25 min): tasks 5, 6, 9 to 12. (5) Discussion (15 min): ads, sources, privacy.

**Differentiation:** With little prior knowledge tasks 1 to 6 are enough. Fast groups extend the Python program with OR. **Typical difficulties:** AND and OR get mixed up. Place 1 is taken to mean “true”. **Note on the model (draft):** The numbers only belong to these two made-up webs. Ranking and weight sharing are strongly simplified. Statements about real search engines are kept general.
