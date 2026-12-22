---
description: "Objects, classes and inheritance: change shapes with methods, create objects from a blueprint, link them, follow references and practise."
---

## A picture made of shapes

Look at a picture: a sun, a house, a roof, a tree and a trunk. Each shape stands on its own. You can move the sun, and the house stays where it is. You can recolour the tree, and the trunk stays as it was.

In computer science each such shape is called an **object**. Every object has its own values, for example a position, a size and a colour.

[Try the picture](?mode=objekte) · [Classes](?mode=klassen) · [Relationships](?mode=beziehungen) · [References](?mode=referenzen) · [Inheritance](?mode=vererbung) · [Practise](?mode=ueben&qn=1)

## Object, attribute, attribute value, method

- An **object** is one single thing in a program, such as the sun.
- An **attribute** is a property, such as `radius` or `color`.
- An **attribute value** is what a particular object holds there, such as `10` or `"orange"`.
- A **method** is something an object can do, such as `move` or `scale`.

### Dot notation

You write the object first, then a dot, then the attribute or the method. A method always gets brackets. The values it needs go inside them.

```
sun.color
sun.move(-10, 0)
sun.scale(2)
```

`sun.color` reads an attribute. The other two lines call methods.

### The coordinates

**x points to the right, y points upwards.** The origin is at the bottom left. x and y mean the centre of the shape. So `move(0, 10)` moves a shape up. Careful: many graphics programs count y downwards.

If a shape would leave the picture after a call, or become too big or too small, nothing changes. The simulation tells you.

[Job: moving house](?om=3&ow=1) · [Job: sunset](?om=2) · [Try freely](?mode=objekte)

### Object card and class card

This is how they are drawn:

- The **object card** has rounded corners. At the top is the name with the class, **underlined**: <u>house: Rectangle</u>. Below are the attributes with their values.
- The **class card** has square corners and three fields: the name of the class at the top, the attributes with their type in the middle, the methods at the bottom.

| Object card <u>house: Rectangle</u> | Class card Rectangle |
|---|---|
| x = 60 | x: number |
| y = 30 | y: number |
| width = 40 | width: number |
| height = 40 | height: number |
| color = "red" | color: text |
| (no methods) | move(dx, dy), set_color(color), scale(factor), area() |

The object card shows no methods. All objects of a class have the same ones anyway. Some books draw object cards with square corners, too. Then you recognise them by the underlined name.

## Class: the blueprint

A **class** is a blueprint. It defines which attributes and methods its objects have. **A class and an object are not the same:** the class has no values yet. Only an object has values. You can create as many objects as you like from one class.

In Python the class `Account` looks like this:

```
class Account:
    def __init__(self, owner, balance):
        self.owner = owner
        self.balance = balance
    def deposit(self, amount):
        self.balance = self.balance + amount
    def withdraw(self, amount):
        if amount <= self.balance:
            self.balance = self.balance - amount
    def is_empty(self):
        return self.balance == 0
```

### Constructor and self

- The method `__init__` is the **constructor**. It runs when a new object is created and sets the starting values.
- `self` is the object you are dealing with right now. In `account2.deposit(20)`, `self` is the object `account2`.
- You create an object with the class name and brackets: `account1 = Account("Ada", 50)`. You do not pass a value for `self`.
- All attribute values of an object together are its **state**.

[No object yet](?mode=klassen&ks=) · [Three accounts](?mode=klassen&ks=nnnb0&ki=1) · [Lamps as program text](?mode=klassen&kk=lampe&kl=code&ks=nna0) · [Dogs](?mode=klassen&kk=hund&ks=nn) · [Bicycles](?mode=klassen&kk=fahrrad&ks=nn)

### Queries and commands

- A **query** returns something and changes nothing. `account1.is_empty()` gives `True` or `False`.
- A **command** changes the state and returns nothing. `account1.deposit(20)` raises the balance.

A command may also change nothing. `withdraw(50)` does nothing if there are fewer than 50 euros in the account.

## Relationships between classes

Objects know each other. A reader borrows books, a house has rooms. In a **class diagram** a line connects the two classes.

| Relationship | Sign on the line | Meaning | Example |
|---|---|---|---|
| **Association** | just the line | The objects know each other. | reader and book |
| **Aggregation** | empty diamond at the whole | “has”; the parts also exist alone. | team and player |
| **Composition** | filled diamond at the whole | The parts belong firmly to it and end with the whole. | house and room |

### Multiplicities

A **multiplicity** is the number at one end of a line. **The number at the end next to B says how many B belong to one A.**

| Notation | Meaning |
|---|---|
| `1` | exactly one |
| `2` | exactly two |
| `0..1` | at most one |
| `0..3` | at most three |
| `2..4` | two to four |
| `*` | any number, including none |
| `1..*` | at least one |

Example library: the end next to `Book` says `0..3`: one person has at most 3 books. The end next to `Reader` says `0..1`: a book is with at most one person.

[Library](?mode=beziehungen&bl=a1a2b3) · [House and rooms](?mode=beziehungen&bk=haus) · [Team](?mode=beziehungen&bk=mannschaft) · [Courses: many to many](?mode=beziehungen&bk=kurs) · [Bicycle and wheels](?mode=beziehungen&bk=rad)

### Implementation in a program

A relationship becomes an **attribute**. With at most one partner it stores **one reference** or `None`. With several it stores a **list** of references.

```
class House:
    def __init__(self):
        self.rooms = [Room(), Room()]

class Team:
    def __init__(self):
        self.members = []
    def add(self, player):
        self.members.append(player)
```

The house creates its rooms itself: this is how a composition is often built. The players are created outside and only added: this is what an aggregation looks like. Python does not enforce this difference. You decide it when you design the program. And Python does not check a multiplicity like `2..4` by itself either.

A **list** grows and shrinks. An **array** has a fixed length in many languages. Python lists are flexible.

## References: what does a variable store?

A variable does **not store the object itself**, but a **reference** to it. It shows where the object is.

```
a = Lamp("red")
b = a
b.set_color("blue")
print(a.color)
```

`b = a` only copies the reference. Both names point to **the same** lamp. So the program prints `blue`. If you want two lamps, you need two constructor calls.

[Two names, one object](?mode=referenzen&rs=3) · [Numbers for comparison](?mode=referenzen&rk=wert) · [Equal values, two objects](?mode=referenzen&rk=zwei) · [Object without a reference](?mode=referenzen&rk=verloren)

### Numbers for comparison

```
x = 5
y = x
y = y + 1
print(x)
```

The output is `5`. `y = y + 1` calculates a new value and gives it to `y`. `x` notices nothing. Strictly speaking, numbers are objects in Python too. Because you cannot change them, you may picture them as values inside the variable.

### is or equal values

`a is b` asks: do both names point to **the same** object? Two circles with radius 20 have equal values but are two objects. `a is b` gives `False`, although `a.radius == b.radius` gives `True`. With your own classes `a == b` is also `False` at first. Only when you define what “equal” should mean does that change.

### None

`None` means: no reference. If a person has no friend yet, `p.friend` holds `None`. If you then ask for `p.friend.name`, the program stops with an error. `None` has no attributes. So check first:

```
if p.friend is not None:
    print(p.friend.name)
```

[Error with None](?mode=referenzen&rk=none&rs=3) · [One object knows another](?mode=referenzen&rk=freund) · [Swapping references](?mode=referenzen&rk=tausch)

### Objects without a reference

If no path leads from a variable to an object any more, you can never use it again. Python removes such objects automatically. Java does this too (**garbage collection**). A path can also go through other objects: if `p` knows Ben and Ben knows Cem, both stay reachable.

[Chain of objects](?mode=referenzen&rk=kette)

## Inheritance: “is a”

Some classes are special cases of others. A rectangle **is a** shape. A square **is a** rectangle. The **subclass inherits** all attributes and methods of the **superclass** and can add its own. In the diagram an arrow with an empty triangle points to the superclass.

```
class Shape:
    def set_color(self, color):
        self.color = color
    def area(self):
        return 0

class Rectangle(Shape):
    def area(self):
        return self.width * self.height

class Square(Rectangle):
    pass
```

The constructors are left out here. `Square` writes nothing new and can still do everything a rectangle can.

### The search for the method

You call a method. Python looks for it **from the bottom up**: first in the class of the object, then in the superclass, then further. The **first method found** runs. If there is none, you get an error.

[square.area()](?mode=vererbung&vs=2) · [square.set_color](?mode=vererbung&vm=1) · [circle.is_square()](?mode=vererbung&vk=2&vm=2) · [Animals](?mode=vererbung&vf=tiere) · [Vehicles](?mode=vererbung&vf=fahrzeuge)

### Overriding and polymorphism

If the subclass has a method with the same name, it **overrides** the inherited one. `Puppy` has its own `sound()` and still inherits `sleep()` and `fetch_ball()`.

So the same call can do different things for different classes. This is called **polymorphism** (“many forms”). You can put all vehicles into a list and call `power()` on each of them. Each one answers in its own way. You do not have to ask first which class it is.

[Four answers to power()](?mode=vererbung&vf=fahrzeuge&vs=1) · [Puppy overrides sound()](?mode=vererbung&vf=tiere&vs=1)

### Outlook: not in the simulation

- **Encapsulation:** attributes should only be changed through methods. Then `withdraw` can check whether there is enough money. In a class diagram `−` means private and `+` public. In Python an underscore, as in `_balance`, is only an agreement. Other languages such as Java really forbid the access.
- **Abstract classes:** of some superclasses you do not want any objects, such as `Shape`. They only say which methods there must be.
- **Multiple inheritance:** Python allows several superclasses. Java allows only one for classes. The search order then gets more complicated.

## How to use the simulation

- **Objects:** tap a shape, then a method. Five jobs with target values. [Try it](?om=1&ow=3)
- **Classes:** choose a class, “New object”, tap an object, call a method. Show it as a diagram or as program text. [Try it](?mode=klassen)
- **Relationships:** tap one object on the left and one on the right. The simulation checks every number. [Try it](?mode=beziehungen)
- **References:** “Next step”, “Back” or “Play”. Watch the arrows. [Try it](?mode=referenzen&rk=verloren)
- **Inheritance:** tap a class, choose a call, follow the search. [Try it](?mode=vererbung&vf=tiere)
- **Practice:** twelve kinds of task on two levels. [Try it](?mode=ueben&qn=7)

Related: [Structure diagram](../structure-diagram/), [Programming step by step](../programming-step-by-step/) and [Recursion](../recursion/).

## Typical misconceptions

| Idea | What is right | Disproved in |
|---|---|---|
| “A class and an object are the same.” | The class is only the blueprint and has no values. | [No object yet](?mode=klassen&ks=) |
| “A method changes all objects of the class.” | It only changes the object before the dot. | [Only one account changes](?mode=klassen&ks=nnnb0&ki=1) |
| “`b = a` makes a copy.” | Only the reference is copied. | [Two names](?mode=referenzen&rs=3) |
| “Equal values means the same object.” | Two objects can have equal values. | [Two circles](?mode=referenzen&rk=zwei&rs=3) |
| “A subclass has to write everything again.” | It inherits and only writes what is different. | [Square inherits](?mode=vererbung&vs=2) |
| “House and roof belong together, so they move together.” | Every object is on its own. You have to move each one. | [Moving house](?om=3&ow=1&oc=brbrbr) |

## Exercises

Think first. Then open the link and check. If the results are covered, tap “Reveal” under “Results”. Only then do the programs run on step by step.

**Basic level**

**1. Predict first.** The sun has x = 170, y = 100 and radius 10. One after the other, `sun.move(-10, 0)`, again `sun.move(-10, 0)`, then `sun.move(0, -10)` and `sun.scale(2)` run. Which values do x, y, `radius` and `color` have afterwards? [To the sun](?oc=alaladap&_hide=1)

<details><summary>Solution</summary>

**x = 150, y = 90, radius = 20**, the colour stays `"orange"`. Moving changes x or y, scaling changes the radius.

</details>

**2. Predict first.** `account1 = Account("Ada", 50)` and `account2 = Account("Ben", 20)`. Then `account2.deposit(20)` and `account2.withdraw(50)` follow. What balance do both accounts have? [To the accounts](?mode=klassen&ks=nnb0b1&ki=1&_hide=1)

<details><summary>Solution</summary>

After the deposit `account2` has 40. Withdrawing 50 is not possible, because 50 is more than 40: **account2 = 40**. **account1 = 50**, because it was never called.

</details>

**3. Match the terms.** Which is which: `Rectangle`, `house`, `width`, `40`, `move`? Choose from class, object, attribute, attribute value, method.

<details><summary>Solution</summary>

`Rectangle` is the class, `house` the object, `width` the attribute, `40` the attribute value (the width of the house), `move` the method.

</details>

**4. Moving house.** House and roof should both end up at x = 90. They are at x = 60. Write down the calls. [To the job](?om=3&ow=1&_hide=1)

<details><summary>Solution</summary>

Three times `house.move(10, 0)` and three times `roof.move(10, 0)`. Moving only the house is not enough: the roof stays behind.

</details>

**5. Design a class card.** Draw a class card for `Book` with two attributes and two methods. Then draw an object card for one particular book.

<details><summary>Solution</summary>

For example: a class card with square corners with `Book`, `title: text`, `lent: boolean`, `lend()`, `give_back()`. The object card has rounded corners, the underlined name `book1: Book` and below it `title = "Momo"`, `lent = False`. It shows no methods.

</details>

**6. Predict first.** `a` is a red lamp and `b` a blue one. Then `h = a`, `a = b`, `b = h` run. What does `print(a.color)` print? [To the program](?mode=referenzen&rk=tausch&_hide=1)

<details><summary>Solution</summary>

The output is **blue**. The lamps stay as they are. Only the references are swapped: `a` now points to the blue lamp, `b` to the red one.

</details>

**7. Predict first.** `a = Circle(20)`, `b = Circle(20)`. What do `print(a is b)` and, after `b.scale(2)`, `print(a.radius)` print? [To the program](?mode=referenzen&rk=zwei&_hide=1)

<details><summary>Solution</summary>

**False** and **20**. These are two objects with equal values. Scaling `b` leaves `a` unchanged.

</details>

**8. Library.** `reader1` and `reader2` both have `book1`. Is this allowed? The end next to `Book` says `0..3`, the end next to `Reader` says `0..1`. [To the library](?mode=beziehungen&_hide=1)

<details><summary>Solution</summary>

No. A book may be with at most **one** person (`0..1` next to `Reader`). Separate one of the two links. It is fine that each person has only one book.

</details>

**Advanced level**

**9. Square.** Which class does the method come from that runs for `square.area()`, and what is the result for side length 5? [To the shape family](?mode=vererbung&_hide=1)

<details><summary>Solution</summary>

`Square` has no method of its own. The search goes up and finds it in **Rectangle**: 5 · 5 = **25**.

</details>

**10. Puppy.** `puppy = Puppy("Leo", 0)`. Where is `fetch_ball()` found, and what does the call return? [To the animals](?mode=vererbung&vf=tiere&vm=2&_hide=1)

<details><summary>Solution</summary>

`Puppy` has no method `fetch_ball` of its own. It is in **Dog** and returns **"Leo runs"**. The name comes from the object itself.

</details>

**11. Polymorphism.** What does `power()` return for `Vehicle`, `Car`, `Bicycle` and `ElectricCar`? [To the vehicles](?mode=vererbung&vf=fahrzeuge&_hide=1)

<details><summary>Solution</summary>

**"?"**, **"petrol"**, **"muscles"** and **"electricity"**. Each class has its own method. The same call, four answers.

</details>

**12. Make the courses valid.** Every pupil attends `1..2` courses, every course has `1..*` pupils. At the start `course1` is linked to `pupil1` and `pupil2`, `course2` to `pupil2` and `course3` to `pupil2`. What is wrong, and how do you fix it? [To the courses](?mode=beziehungen&bk=kurs&_hide=1)

<details><summary>Solution</summary>

`pupil2` attends three courses, `pupil3` and `pupil4` none. One valid solution: `course1` with `pupil1` and `pupil2`, `course2` with `pupil2` and `pupil3`, `course3` with `pupil4`. Other solutions are possible, too.

</details>

**13. Chain.** `p` is Ada, `q` is Ben. `q.friend` becomes Cem, `p.friend = q`, then `q = None`. What does `print(p.friend.friend.name)` print? How many objects are reachable? [To the chain](?mode=referenzen&rk=kette&_hide=1)

<details><summary>Solution</summary>

The output is **Cem**. All **3** objects stay reachable: Ada via `p`, Ben via `p.friend`, Cem via `p.friend.friend`. `q = None` only removes one reference, not the object.

</details>

**14. Find the error.** The colour of the lamp does not change. Why?

```
class Lamp:
    def __init__(self, color):
        self.color = color
    def set_color(self, value):
        color = value
```

<details><summary>Solution</summary>

`color = value` only creates a variable inside the method. `self.` is missing: `self.color = value`.

</details>

**15. Write a class.** Write a class `Rectangle` with a constructor and the queries `perimeter()` and `is_square()`. Test it with the sides 6 and 4.

<details><summary>Solution</summary>

```
class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height
    def perimeter(self):
        return 2 * (self.width + self.height)
    def is_square(self):
        return self.width == self.height

r = Rectangle(6, 4)
print(r.perimeter())
print(r.is_square())
```

The output is **20** and **False**.

</details>

**16. Transfer: everyday life.** Which relationship fits: book and page, playlist and song, teacher and class? Give reasons.

<details><summary>Solution</summary>

Book and page: **composition**, the pages belong firmly to the book. Playlist and song: **aggregation**, the songs also exist without the list. Teacher and class: **association**, neither is part of the other. In borderline cases ask what happens to the parts when the whole disappears.

</details>

## What is it good for?

Many programs are built from objects. In a game every character is an object, in a drawing program every shape, in shop software every order. People who develop software often draw a class diagram first and discuss it in the team before any code is written.

## Unplugged

**Blueprint and cards:** draw a class card `Pet` on the board. Everyone fills in their own object card. Then call “methods”, such as `birthday()`, and change only the card that is affected.

**References with string:** a box is an object, a note with a name is a variable. A string from the note to the box is the reference. With `b = a` a second string is tied to the same box. A box without a string goes to the “rubbish collection”.

## Limits of the model

The programs are written in a small subset of Python. They are only shown, and the simulation reproduces them. Private and public, class attributes, abstract classes and multiple inheritance do not appear. The types in the class diagram are an agreement. Python does not check them as strictly. The shapes stay within the picture: calls that do not fit change nothing. This is a rule of the simulation.

## For teachers

**Use:** intended for school years 6 to 13. In lower years the view “Objects” and the start of “Classes” are enough. Middle years continue with relationships and references, upper years with inheritance and polymorphism.

**Sequence:** start with the picture and one job. Then let the class predict exercises 1 and 2, then move on to “Classes”. Before every step in “References” have them sketch the arrows. Finish with inheritance and the question “Where is the method found?”.

**Differentiation:** learners with little prior knowledge work with the cards. Fast groups design their own classes and relationships with multiplicities.

**Misconceptions:** the table above names the most common ones. Watch especially for “class = object” and for `b = a` as a supposed copy.

**Notes:** textbooks draw things differently. Object cards are sometimes drawn with square corners, and aggregation is often left out. Agree on your notation.

**Remember:** the class is the blueprint, the object has the values, the variable has the reference.
