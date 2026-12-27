---
description: "Read and write HTML tags, understand the element tree, swap the looks with CSS, follow paths in links and build small pages of your own."
---

## How does the browser know what a heading is?

You write a page about your dog. At the top it says “Luna”, big like a heading. Below come a picture, a sentence and a list.

How does the browser know what is what? You tell it with **HTML**. You put marks around your text: `<h1>Luna</h1>`. It means: this is the most important heading.

Such a mark is called a **tag**. Usually there is a **start tag** such as `<p>` and an **end tag** such as `</p>`. Together with the content between them they form an **element**. A start tag can have **attributes**. In `<a href="index.html">`, `href` is an attribute. It names the target of the link. How everything looks is set by a second language: **CSS**. HTML gives content and structure, CSS gives the design.

[Structure](?mode=struktur&sd=tier&se=2) · [Element tree](?mode=baum&bd=tier&be=7) · [Design](?mode=gestaltung&gd=tier&gs=schlicht) · [Links](?mode=links&lv=index.html&lz=tiere%2Fluna.html) · [Write yourself](?mode=schreiben&wn=1) · [Practice](?mode=ueben&qn=1)

## The six views

- **Structure:** The source is on one side, the page next to it. Tap a line or something on the page. Choose Profile, Recipe or Skeleton under “Page”. Under “Mistake in the source” you build in a mistake on purpose.
- **Element tree:** Tap an element. You see its parent and its children. On a phone the tree appears as an indented list.
- **Design:** Choose a “CSS template”: none, plain, colourful or poster. With “Your own rule for”, “Property” and “Colour”, “Size” or “Alignment” you add a rule. With “Inspect element” you check one element.
- **Links:** Choose “The link is on”. Write a “Path in href” or tap a file.
- **Write yourself:** Six jobs. Write under “Your HTML”. “Insert a start” gets you going, “Next job” moves on.
- **Practice:** Twelve kinds of task on two levels. Tap an answer or enter a number under “Your answer”, then “Check”.

## Structure

The example page Profile consists of these lines:

```html
<h1>Luna</h1>
<img src="hund.jpg" alt="brown dog">
<p>A <strong>young</strong> dog.</p>
<h2>She likes</h2>
<ul>
  <li>balls</li>
  <li class="key">water</li>
</ul>
```

| Tag | Meaning |
|---|---|
| `<h1>`, `<h2>` | heading of the first and second level |
| `<p>` | paragraph |
| `<ul>`, `<ol>` | list without a fixed order, numbered list |
| `<li>` | one item in a list |
| `<strong>`, `<em>` | highlight (mostly bold), stress (mostly italics) |
| `<a href="...">` | link |
| `<img src="..." alt="...">` | picture, has no end tag |

A whole page has `<html>` on the outside. Inside are `<head>` and `<body>`. The `<head>` holds information about the page, such as the `<title>` for the browser tab. Only the content of `<body>` appears in the window. Line breaks and several spaces in the source count like one space. For a new line you need a new element.

**Mistakes are not always easy to see.** The browser shows faulty HTML too. If `</h1>` is missing, the picture and the paragraph end up inside the heading. Only `<h2>` ends it. The browser does not know a made-up tag like `<heading>`: the text appears, but not as a heading. So look at the source, even if the page looks almost right.

[Profile](?mode=struktur&sd=tier&sf=ohne&se=2) · [Skeleton](?mode=struktur&sd=geruest&sf=ohne&se=3) · [`</h1>` missing](?mode=struktur&sd=tier&sf=titel&se=1) · [`</strong>` missing](?mode=struktur&sd=tier&sf=fett&se=1) · [Made-up tag](?mode=struktur&sd=rezept&sf=erfunden&se=1)

## Element tree

Elements sit inside each other. That makes a **tree**, much like with [folders and files](../folders-paths-trees/).

In the profile `body` holds the elements `h1`, `img`, `p`, `h2` and `ul`. `strong` is inside `p`, and two `li` are inside `ul`.

The outermost element is called the **root**. Here it is `<body>`, because there is no `<html>`. The element that directly encloses another one is its **parent**. What lies directly inside are its **children**. Children of the same parent are **siblings**.

The profile has 9 elements including `<body>`. The greatest **depth** is 2: from `body` to `ul` to `li`. If `</h1>` is missing, the depth grows to 3. Rule for nesting: what was opened last is closed first. `<p><em>good</em></p>` is right, `<p><em>good</p></em>` is not.

[The list](?mode=baum&bd=tier&be=7) · [One item](?mode=baum&bd=tier&be=8) · [Tree with a mistake](?mode=baum&bd=tier&bf=titel&be=2) · [Recipe](?mode=baum&bd=rezept&be=6)

## Design

A **CSS rule** says: who, what, which value.

```css
h1 { color: blue; }
.key { color: crimson; }
```

In front of the brackets is the **selector**. `h1` hits all `<h1>`. `.key` with a dot hits all elements with `class="key"`. Inside the brackets are property and value.

You can change four properties: `color` (font colour, such as `crimson`), `background` (such as `lightblue`), `font-size` (such as `20px`) and `text-align` (alignment, such as `center`).

If several rules hit the same element:

1. A class is stronger than a tag name.
2. With equal strength the **later** rule holds.
3. If no rule hits, the value of the parent often holds. This is called **inheritance**. The background is not inherited.
4. Otherwise the browser default holds. Links are blue, `<h1>` is twice as big as the text around it, `<h2>` one and a half times.
   An example: with `body { font-size: 20px; }` normal text becomes 20 px, `<h1>` 40 px and `<h2>` 30 px.

The same words look different with every template. The HTML source stays the same. That is why one change in one CSS file is often enough to change the look of many pages. Here the colours are drawn to suit light or dark mode.

[Without CSS](?mode=gestaltung&gd=tier&gs=ohne&gn=2) · [Poster](?mode=gestaltung&gd=tier&gs=plakat&gn=2) · [Inheritance from body](?mode=gestaltung&gd=tier&gs=ohne&gw=body&ge=color&gf=green&gn=5) · [Class against tag name](?mode=gestaltung&gd=tier&gs=schlicht&gw=li&ge=color&gf=green&gn=9)

## Links

A link connects pages. This turns text into **hypertext**. You write `<a href="tiere/luna.html">Luna</a>`. What is in `href` is the **path** to the target. File and folder names in this view stay German. `tiere` means animals, `bilder` means pictures, `hund.jpg` is the dog, `katze.jpg` the cat and `stil.css` the style sheet. Luna and Momo are the dog and the cat.

The small website has `index.html` and `stil.css` in the main folder. The folder `tiere/` holds `luna.html` and `momo.html`, the folder `bilder/` holds `hund.jpg` and `katze.jpg`.

A **relative path** starts in the folder of the page the link is on.

| Link is on | Path | Result |
|---|---|---|
| `index.html` | `tiere/luna.html` | opens Luna |
| `tiere/luna.html` | `momo.html` | opens Momo, same folder |
| `tiere/luna.html` | `../bilder/hund.jpg` | `..` goes up one folder |
| `tiere/luna.html` | `bilder/hund.jpg` | dead link, `tiere/` has no folder `bilder` |
| `index.html` | `bilder/Hund.jpg` | dead link, capital letters matter on many servers |

A `/` at the start begins in the main folder. You cannot go higher than that. If the target starts with `https:`, it is an **absolute address**. It usually leads to another website. What happens then: [How a web page reaches you](../../networks-and-internet/how-a-web-page-reaches-you/).

[Into the subfolder](?mode=links&lv=index.html&lz=tiere%2Fluna.html) · [With `..`](?mode=links&lv=tiere%2Fluna.html&lz=..%2Fbilder%2Fhund.jpg) · [Dead link](?mode=links&lv=tiere%2Fluna.html&lz=bilder%2Fhund.jpg) · [Capital letter](?mode=links&lv=index.html&lz=bilder%2FHund.jpg) · [Absolute address](?mode=links&lv=index.html&lz=https%3A%2F%2Fexample.org)

## Write yourself

Now you write HTML. The page appears at once. Below it is a checklist with ticks and crosses. At the end “no mistakes in the tags” must be met too.

Jobs 1 to 3 practise heading, highlighting and list. 4 and 5 practise the link with `href` and the picture with `alt`. Job 6 is a small page made of several elements.

If something is missing or wrong, the message says what. For example: an end tag is missing or nested wrongly. With `<li>` and `<p>` the end tag may even be left out. Write it anyway, then everything stays clear.

[Job 1](?mode=schreiben&wn=1) · [With a typo](?mode=schreiben&wn=1&wt=%3Ch1%3EMy%20cat%3Ch1%3E) · [Link with a capital letter](?mode=schreiben&wn=4&wt=%3Ca%20href%3D%22Index.html%22%3EHome%3C%2Fa%3E) · [Job 6](?mode=schreiben&wn=6)

## Good for everyone: alt text and picture rights

Some people have pages **read aloud** to them. A screen reader uses the tags: it recognises headings, lists and links. Big, bold letters alone are not a heading for the program. So use the tag that fits the meaning.

A picture needs an alternative text in `alt`. It describes what can be seen, for example `alt="brown dog"`. It also appears when the picture is missing.

**Pictures from the web** are not free to use. You need permission or a suitable licence. If people can be seen, ask them first.

## Limits and going deeper

**A small selection.** The simulation knows only a few tags and four CSS properties. There are no tables, forms, scripts and no `<div>`. Selectors are only tag names or classes. Pictures always appear the same size. Real browsers have many more rules, also for faulty HTML (draft). Real pages also start with `<!DOCTYPE html>`. There the CSS file is connected with `<link>`.

**Read on:** Practise paths with [Folders, paths and trees](../folders-paths-trees/). Trees made from rules also appear in [Formal languages and grammars](../../theoretical-computer-science/formal-languages-grammars/). Elements with attributes remind you of [Objects and classes](../../algorithms-programming/objects-classes/). Drawings made from text also appear in [Vector and raster graphics](../vector-and-raster-graphics/). Many pages take their content from databases: [Tables, records and keys](../../databases/tables-records-keys/).

### For older students: Rebuild it in Python

The program builds a page from a list. Then it reads the page with `html.parser` from the standard library. It prints only the tags, indented as a tree.

```python
from html.parser import HTMLParser

def build(title, items):
    entries = "".join("<li>" + item + "</li>" for item in items)
    picture = '<img src="katze.jpg" alt="black cat">'
    return "<h1>" + title + "</h1><ul>" + entries + "</ul>" + picture

class Tree(HTMLParser):
    depth = 0

    def handle_starttag(self, tag, attributes):
        print("  " * self.depth + tag)
        if tag != "img":  # img has no end tag
            self.depth += 1

    def handle_endtag(self, tag):
        self.depth -= 1

Tree().feed(build("My animals", ["dog", "cat", "fish"]))
```

```text
h1
ul
  li
  li
  li
img
```

## Common mistakes

| Mistake | What is right |
|---|---|
| “A tag decides what something looks like.” | A tag says what something is. CSS controls the looks. |
| “With a mistake in the HTML the page stays empty.” | The browser still shows a page, often different from what you meant. |
| “I can make up tags.” | Unknown tags have no meaning. |
| “The last CSS rule always wins.” | A class is stronger than a tag name. |
| “A path always starts in the main folder.” | A relative path starts in the folder of the current page. |
| “A line break in the source shows on the page.” | It only counts like a space. |
| “`alt` is not important.” | Screen readers read the text aloud. |

## Tasks

Think first. Then open the link. If the results are hidden, tap “Reveal” under “Results”.

**Basic level**

**1. Predict first.** Read the source of the recipe. How many list items does the page show? Are there numbers in front? [Go to task](?mode=struktur&sd=rezept&sf=ohne&se=1&_hide=1)

<details><summary>Solution</summary>

**3 items** with the numbers 1, 2 and 3. The list is an `<ol>`, the browser does the counting.

</details>

**2. Who encloses whom?** Which element is the parent of the first `<li>` in the profile? How many children does this `<li>` have? [Go to task](?mode=baum&bd=tier&be=8&_hide=1)

<details><summary>Solution</summary>

The parent is `<ul>`. The `<li>` has **no children**, only text. It has one sibling.

</details>

**3. Tab or window?** Where does the text in the `<title>` of the skeleton appear? [Go to task](?mode=struktur&sd=geruest&sf=ohne&se=3&_hide=1)

<details><summary>Solution</summary>

“Bike club” is shown in the **tab** of the browser. It does not appear in the window, because it is in the `<head>`.

</details>

**4. Predict first.** The first paragraph of the skeleton takes two lines in the source. How many lines will it have on a wide page? [Go to task](?mode=struktur&sd=geruest&sf=ohne&se=6&_hide=1)

<details><summary>Solution</summary>

**One** line. The line break counts like a space. Only on narrow pages does the browser wrap the text itself.

</details>

**5. Which colour?** In the colourful template `<body>` gets purple text. Which colour does the list item “balls” have? [Go to task](?mode=gestaltung&gd=tier&gs=bunt&gn=8&ge=color&_hide=1)

<details><summary>Solution</summary>

**Green.** There is a rule of its own, `li { color: green; }`. It comes before the inherited colour.

</details>

**6. Picture with a description.** Write the picture `katze.jpg` with an alternative text. [Go to task](?mode=schreiben&wn=5&_hide=1)

<details><summary>Solution</summary>

`<img src="katze.jpg" alt="black cat">`. Another fitting text is fine too. There is no end tag.

</details>

**Advanced level**

**7. Predict first.** In the profile `</h1>` is missing. What happens to the picture and the paragraph? [Go to task](?mode=struktur&sd=tier&sf=titel&se=1&_hide=1)

<details><summary>Solution</summary>

Both are **inside** `<h1>`. The paragraph appears big and bold like the heading. Only `<h2>` ends it.

</details>

**8. A mistake in the tree.** Again `</h1>` is missing. Which element is now the parent of `<p>`? How deep is the tree? [Go to task](?mode=baum&bd=tier&bf=titel&be=4&_hide=1)

<details><summary>Solution</summary>

The parent is `<h1>`, not `<body>`. `<p>` has one child (`<strong>`). The tree has depth **3** instead of 2.

</details>

**9. Predict first.** The rule `li { color: green; }` is added to the plain template. Which colours do the two list items have? [Go to task](?mode=gestaltung&gd=tier&gs=schlicht&gw=li&ge=color&gf=green&gn=9&_hide=1)

<details><summary>Solution</summary>

“balls” turns **green**. “water” stays **red**, because the class `.key` is stronger than the tag name `li`.

</details>

**10. Inherited size.** You give `body` the font size 20 px. How big do `<h1>` and `<h2>` become? [Go to task](?mode=gestaltung&gd=tier&gs=ohne&gw=body&ge=font-size&gz=20&gn=2&_hide=1)

<details><summary>Solution</summary>

`<h1>` becomes 2 · 20 = **40 px**, `<h2>` 1.5 · 20 = **30 px**.

</details>

**11. Dead link?** On `tiere/luna.html` there is `bilder/hund.jpg`. Does the link work? If not, what is the right path? [Go to task](?mode=links&lv=tiere%2Fluna.html&lz=bilder%2Fhund.jpg&_hide=1)

<details><summary>Solution</summary>

It is **dead**, because the folder `tiere/` has no folder `bilder`. The right path is `../bilder/hund.jpg`.

</details>

**12. Predict first.** In the profile `</strong>` is missing. Which words turn bold? [Go to task](?mode=struktur&sd=tier&sf=fett&se=1&_hide=1)

<details><summary>Solution</summary>

Everything from “young” on: also “dog”, the heading “She likes” (it was bold already), “balls” and “water”. The browser opens the highlighting again after the paragraph.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is it good for?

With HTML and CSS you build pages for a project, a club or your class. You understand why a website has the same design on all its pages. You find mistakes in the source. And you write pages that everyone can read well.

## Unplugged

**Human tree:** Everyone gets a sign with a tag. Whoever encloses an element holds the hands of the children. Who is the parent? Who are the siblings?

**CSS with pens:** Print a text without any design. Write rules on cards, such as `h2 { color: gray; }`. Then colour it in. Two groups with different cards compare their pages.

## For teachers

**Use (draft):** Meant for grades 6 to 10. Prior knowledge: folders and files help with the Links view. The simulation shows content, structure and design separately.

**Learning goals:** Name elements, tags and attributes and read and write simple pages. Describe nesting as a tree with parent, children and siblings. Separate content from design. Predict which elements a CSS rule hits and which value wins. Resolve relative paths and explain dead links.

**Lesson plan (draft, 90 minutes):** (1) Start (10 min): show a page without tags. (2) Structure and tree (25 min): human tree, tasks 1 to 4, then 7, 8 and 12. (3) Design (20 min): tasks 5, 9 and 10. (4) Links (15 min): task 11. (5) Write yourself (20 min): task 6, then jobs.

**Differentiation:** Students with little prior knowledge stay with tasks 1 to 6. Fast groups extend the Python program. **Typical difficulties:** End tags are forgotten. Tag and looks are confused. With `..` people count from the wrong folder.

**Note on the model (draft):** The HTML reader is simplified and knows only a handful of tags. It adds missing end tags only in simple cases. Real browsers sometimes behave differently with mistakes. The colours follow light or dark mode.
