---
description: "Find files in the folder tree, read and walk absolute and relative paths, move folders, check links and recognise file types by their ending."
---

## Where is my file?

You saved a photo and cannot find it. The computer knows exactly where it is. You can learn that too.

A **file** is stored content with a name, for example a photo or a text. A **folder** holds files and other folders together. This makes a **tree**: from the top it branches further and further. At the very top is the **root**. It contains everything else and is written `/`. Every other entry lies in exactly one folder.

A **path** is a set of directions. It names the folders in order, separated by `/`.

- An **absolute** path starts at the root, so with `/`. Example: `/school/biology/pictures/dog.jpg`.
- A **relative** path starts in the folder you are in right now. Example: `pictures/dog.jpg`. Two dots `..` mean: up one folder.

[Open a folder](?mode=baum&bt=schule&bs=b&bg=liste) · [Compare two paths](?mode=pfad&bt=schule&ps=n&pz=h) · [Walk yourself](?mode=gehen&gq=1) · [Move a folder](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=rel) · [File types](?mode=typen&yi=1) · [Practice](?mode=ueben&qn=1)

## The six views

- **Folder tree:** Choose the “Example” School or Game and the “Display” List or Tree. Tap a folder to open it. Path and content are shown next to or below the tree.
- **Paths:** Tap a goal in the tree. With “Tapping sets” you choose the starting folder instead. “Start in the goal folder” moves the start.
- **Walk yourself:** Eight missions. Build the path with the buttons or type it under “Your path”. “Back” removes a part, “Clear path” starts again, “Next mission” moves on.
- **Moving:** Choose what moves under “What?” and “Where to?”. Under “Action” you choose move or copy, under “Link in the document” relative or absolute.
- **File types:** Twelve file names. Tap the matching kind. “Next card” moves on, “Clear answers” starts again.
- **Practice:** Twelve kinds of tasks on two levels. Tap an answer or enter it under “Your answer”, then “Check”. “Next task” moves on.

## Folder tree

In the example “School” the root holds the three folders `school`, `music` and `photos`. In `school` there are `maths` and `biology`. Altogether there are 8 folders and 10 files.

The **depth** of an entry is the number of steps from the root. The root has depth 0. `/school/biology/pictures/dog.jpg` has depth 4, because the path has four names.

Two files may have the same name if they lie in different folders. Their paths are then different. In the same folder this is not possible.

[Folder biology](?mode=baum&bt=schule&bs=b&bg=liste) · [Everything as a tree](?mode=baum&bt=schule&bs=h&bg=baum) · [Folders of a game](?mode=baum&bt=spiel&bs=g&bg=baum)

## Paths

A relative path depends on where you start. The absolute path stays the same.

| Starting folder | relative path to `dog.jpg` |
|---|---|
| `/school/biology` | `pictures/dog.jpg` |
| `/school/biology/pictures` | `dog.jpg` |
| `/music/band` | `../../school/biology/pictures/dog.jpg` |

How to find a relative path: go up with `..` until you reach the folder that contains both the start and the goal. Then go down to the goal. If the goal lies below the start, you need no `..`.

A single dot `.` means “here”. There is nothing above the root: there `..` leads to the root again.

[Only downwards](?mode=pfad&bt=schule&ps=b&pz=h) · [Across the tree](?mode=pfad&bt=schule&ps=n&pz=h) · [Only upwards](?mode=pfad&bt=schule&ps=i&pz=s)

## Walk yourself

Every part of the path is one step in the tree. You see at once where you are. If a name does not exist, the simulation says so. You cannot go on inside a file.

Watch whether the mission asks for a relative or an absolute path. There are also detours that arrive. Then you are told that there is a shorter way.

[Try mission 2](?mode=gehen&gq=2&gt=pictures/dog.jpg) · [A mistake to look at](?mode=gehen&gq=2&gt=cat.jpg) · [Mission 7 in the game](?mode=gehen&gq=7)

## Moving

When you **move** an entry, it goes to a new place. Its path changes, its content does not. When you **copy**, the original stays and a second file is created.

In the example there is the document `talk.html`. It contains a **link** to the picture `dog.jpg`. A link names the path to another file. A relative link is read from the folder in which the document lies.

| What moves? | relative link | absolute link |
|---|---|---|
| the whole folder `biology` | works | broken |
| only `talk.html` | broken | works |
| only `dog.jpg` | broken | broken |
| the folder `pictures` | broken | broken |

[Folder biology](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=rel) · [Only the document](?mode=verschieben&vm=v&vt=m&va=verschieben&vl=rel) · [Absolute link](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=abs) · [Copy the picture](?mode=verschieben&vm=h&vt=o&va=kopieren&vl=rel)

When you copy, the original stays unchanged. If you copy the whole folder `biology`, the relative link of the copy points to the copy of the picture. An absolute link in the copy still points to the old picture.

## File types

The **ending** is the part after the last dot, for example `.jpg`. It says which program should open the file. Only the last ending counts.

| Kind | Examples of endings |
|---|---|
| Document | `.txt`, `.pdf`, `.docx`, `.html` |
| Picture | `.jpg`, `.png`, `.svg` |
| Sound | `.mp3`, `.wav` |
| Video | `.mp4`, `.webm` |
| Program | `.exe`, `.py` |
| Archive | `.zip` |

An **archive** packs many files into one. If you rename a file, only its name changes. Renaming `text.txt` to `text.jpg` does not make a picture.

Be careful with `invoice.pdf.exe`: it is a program. Some systems hide the last ending. Then you only see `invoice.pdf`. Fraudsters use this. Do not open such attachments. [Look at the card](?mode=typen&yi=6) · More in [Spotting dangers: phishing and security goals](../../cryptology-and-security/phishing-and-security-goals/).

## Limits and going further

**Other notations.** The simulation writes paths with `/`, as on Linux, macOS and the web. Windows separates with `\` and starts with a drive such as `C:`, for example `C:\school\biology\dog.jpg`. The idea is the same. On a web page a `/` at the front means the root of the website, not that of the whole computer.

**Upper and lower case.** On some systems `Dog.jpg` and `dog.jpg` are two different files, on others they are not. So always write names the same way.

**Shortcuts and links.** Some systems can show one file in two places. The simulation does not show this.

**Fast moving.** If a file stays on the same drive, usually only its entry in the tree changes. The data stay where they are. When copying, they are normally written again. How much space they need is shown in [Bits, bytes and amounts of data](../amounts-of-data/).

**Phones** often show albums and lists instead of folders. Behind them there is still a folder tree.

**Other trees.** Programs use trees too, for example [binary search trees](../../data-structures-algorithms/binary-search-trees/).

### For older students: check it in Python

The module `posixpath` works with paths without the files having to exist. `join` appends parts, `normpath` tidies up `..`, `relpath` finds the relative path.

```python
import posixpath

def absolute(start, path):
    return posixpath.normpath(posixpath.join(start, path))

def relative(start, goal):
    return posixpath.relpath(goal, start)

print(absolute("/school/biology", "pictures/dog.jpg"))
print(absolute("/music/band", "../../school/maths/formulas.pdf"))
print(absolute("/", ".."))
print(relative("/school/biology", "/school/biology/pictures/dog.jpg"))
print(relative("/music/band", "/school/maths/formulas.pdf"))
```

```text
/school/biology/pictures/dog.jpg
/school/maths/formulas.pdf
/
pictures/dog.jpg
../../school/maths/formulas.pdf
```

## Common mistakes

| Mistake | Correct is |
|---|---|
| “The file is just on the computer.” | It lies in exactly one place in the tree. |
| “The path belongs to the file for good.” | After moving, the same content has a new path. |
| “The relative path is the same everywhere.” | It depends on the starting folder. |
| “`..` goes to the root.” | It goes up exactly one folder. |
| “A folder moves, so all links are broken.” | Relative links within the folder still work. |
| “Renaming a `.txt` makes it a picture.” | The content stays text. |
| “`invoice.pdf.exe` is a document.” | It is a program, because only the last ending counts. |

## Tasks

Think first. Then open the link. If the results are covered, tap “Reveal” under “Results”.

**Basic level**

**1. Cat.** What is the absolute path of `cat.jpg`? How many steps is it from the root? [Go to the task](?mode=baum&bt=schule&bs=k&bg=liste&_hide=1)

<details><summary>Solution</summary>

`/school/biology/pictures/cat.jpg`, so **4 steps**.

</details>

**2. Counting photos.** How many files are there in the folder `photos`, including deeper in the tree? [Go to the task](?mode=baum&bt=schule&bs=o&bg=baum&_hide=1)

<details><summary>Solution</summary>

**3 files:** `beach.jpg` and `hills.jpg` in the subfolder `holiday`, and `class.jpg`. Directly in `photos` there is only one folder and one file.

</details>

**3. Predict first.** You are in `/school/biology`. The goal is `dog.jpg`. Write down the absolute and the relative path. [Go to the task](?mode=pfad&bt=schule&ps=b&pz=h&_hide=1)

<details><summary>Solution</summary>

Absolute: `/school/biology/pictures/dog.jpg`. Relative: `pictures/dog.jpg`. It only goes down, there is no `..`.

</details>

**4. To the talk.** Walk mission 3 yourself. You are in the folder `pictures` and look for `talk.html`. [Go to the task](?mode=gehen&gq=3&_hide=1)

<details><summary>Solution</summary>

`../talk.html`. First up one folder to `biology`, the file lies there.

</details>

**5. Two cards.** What kind is `holiday.png`, what kind is `photos.zip`? The second one is card 5. [Go to the task](?mode=typen&yi=2&_hide=1)

<details><summary>Solution</summary>

`holiday.png` is a **picture**. `photos.zip` is an **archive**: it holds many files packed into one.

</details>

**6. Copy.** The picture `dog.jpg` is copied to `photos`. Does the relative link in `talk.html` still find its picture? [Go to the task](?mode=verschieben&vm=h&vt=o&va=kopieren&vl=rel&_hide=1)

<details><summary>Solution</summary>

**Yes.** When copying, the original stays in `pictures`. The link still points to it.

</details>

**Advanced level**

**7. Predict first.** The start is `/music/band`, the goal `dog.jpg`. How many times does `..` appear in the relative path? [Go to the task](?mode=pfad&bt=schule&ps=n&pz=h&_hide=1)

<details><summary>Solution</summary>

**Twice:** `../../school/biology/pictures/dog.jpg`. The common folder is the root.

</details>

**8. To the hills.** Work on mission 8: from `/music/band` to the picture `hills.jpg`, relative. [Go to the task](?mode=gehen&gq=8&_hide=1)

<details><summary>Solution</summary>

`../../photos/holiday/hills.jpg`. Up twice, then into `photos` and `holiday`.

</details>

**9. Predict first.** The folder `biology` moves to `music`. Does a relative link still work afterwards? And an absolute one? Then switch “Link in the document” and check. [Go to the task](?mode=verschieben&vm=b&vt=l&va=verschieben&vl=rel&_hide=1)

<details><summary>Solution</summary>

The **relative** link works: document and picture move together. The **absolute** link names the old place and is broken. Correct would be `/music/biology/pictures/dog.jpg`.

</details>

**10. Only the document.** `talk.html` alone moves to `maths`. Does the relative link still work? What should it say? [Go to the task](?mode=verschieben&vm=v&vt=m&va=verschieben&vl=rel&_hide=1)

<details><summary>Solution</summary>

**No.** There is no folder `pictures` in `maths`. Correct would be `../biology/pictures/dog.jpg`.

</details>

**11. Two traps.** Sort `invoice.pdf.exe`. Then sort `dog.jpg.txt` on card 7. [Go to the task](?mode=typen&yi=6&_hide=1)

<details><summary>Solution</summary>

`invoice.pdf.exe` is a **program**: do not open it. `dog.jpg.txt` is a **document** (text). Only the last ending counts.

</details>

**12. Far up.** You are in `/school/biology/pictures`. Which relative path takes you to `song.mp3`? [Go to the task](?mode=pfad&bt=schule&ps=i&pz=a&_hide=1)

<details><summary>Solution</summary>

`../../../music/song.mp3`. Up three times to the root, then into `music`.

</details>

More tasks: [Start basic level](?mode=ueben&qn=1) · [Start advanced level](?mode=ueben&qn=7)

## What is this good for?

If you organise your folders, you find your things again. Web pages link to their pictures with paths. If you move a project, these links must still work. Programs in Python also read files by their paths. And if you know your endings, you are less likely to fall for dangerous attachments.

## Unplugged

**Class tree:** Every person stands for a folder or a file and holds a name card. Whoever lies in a folder puts a hand on the shoulder of the person above. Another person walks through the tree and calls out the absolute path.

**Describing ways:** Draw your school bag as a tree. One person names start and goal, the other writes down the relative path with `..`. Check it together by tracing the way with your finger.

## For teachers

**Use:** Intended for grades 5 to 8. No previous knowledge is needed. The simulation prepares for trees and for links in web pages.

**Learning goals:**

1. Explain that folders and files form a tree with one root.
2. State and read the absolute path of a file.
3. Reach a file with a relative path, also using `..`.
4. Predict whether a link still works after moving or copying.
5. Recognise the file type by the ending and explain that renaming does not change the content.

**Lesson plan (draft, 90 minutes):**

1. Start (15 min): class tree, then tasks 1 and 2.
2. Paths (25 min): tasks 3, 4, 7, 8 and 12.
3. Moving (25 min): guess first, then tasks 6, 9 and 10.
4. File types (15 min): tasks 5 and 11.
5. Wrap-up (10 min): practice.

**Differentiation:** Students with little previous knowledge stay with tasks 1 to 6. Fast groups check their own paths with the Python program.

**Common difficulties:** The path is seen as a fixed property of the file. `..` is understood as a jump to the root. A relative link is read from the wrong folder. The ending is mistaken for the content.

**Note on the model:** Both folder trees are invented. All names are written in lower case and without spaces. The notation follows Linux, macOS and the web.
