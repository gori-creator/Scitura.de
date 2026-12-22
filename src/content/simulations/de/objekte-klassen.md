---
description: "Objekte, Klassen und Vererbung: Figuren mit Methoden verändern, Objekte aus einem Bauplan erzeugen, Beziehungen knüpfen, Verweise verfolgen und üben."
---

## Ein Bild aus Figuren

Schau dir ein Bild an: eine Sonne, ein Haus, ein Dach, ein Baum und ein Stamm. Jede Figur ist für sich. Du kannst die Sonne verschieben, und das Haus bleibt, wo es ist. Du kannst den Baum umfärben, und der Stamm bleibt, wie er war.

In der Informatik heißt jede solche Figur ein **Objekt**. Jedes Objekt hat eigene Werte, zum Beispiel einen Ort, eine Größe und eine Farbe.

[Bild ausprobieren](?mode=objekte) · [Klassen](?mode=klassen) · [Beziehungen](?mode=beziehungen) · [Verweise](?mode=referenzen) · [Vererbung](?mode=vererbung) · [Üben](?mode=ueben&qn=1)

## Objekt, Attribut, Attributwert, Methode

- Ein **Objekt** ist ein einzelnes Ding im Programm, etwa die Sonne.
- Ein **Attribut** ist eine Eigenschaft, etwa `radius` oder `farbe`.
- Ein **Attributwert** ist das, was bei einem bestimmten Objekt dort steht, etwa `10` oder `"orange"`.
- Eine **Methode** ist etwas, das ein Objekt tun kann, etwa `verschiebe` oder `skaliere`.

### Die Punktnotation

Du schreibst zuerst das Objekt, dann einen Punkt, dann das Attribut oder die Methode. Eine Methode bekommt immer Klammern. In die Klammern kommen die Werte, die sie braucht.

```
sonne.farbe
sonne.verschiebe(-10, 0)
sonne.skaliere(2)
```

`sonne.farbe` liest ein Attribut. Die beiden anderen Zeilen rufen Methoden auf.

### Die Koordinaten

**x zeigt nach rechts, y zeigt nach oben.** Der Nullpunkt liegt unten links. x und y meinen die Mitte der Figur. Deshalb schiebt `verschiebe(0, 10)` eine Figur nach oben. Achtung: Viele Grafikprogramme zählen y nach unten.

Passt eine Figur nach einem Aufruf nicht mehr ins Bild oder würde sie zu groß oder zu klein, ändert sich nichts. Die Simulation sagt dir das.

[Auftrag Umzug](?om=3&ow=1) · [Auftrag Sonnenuntergang](?om=2) · [Frei ausprobieren](?mode=objekte)

### Objektkarte und Klassenkarte

So zeichnet man sie:

- Die **Objektkarte** hat runde Ecken. Oben steht der Name mit der Klasse, **unterstrichen**: <u>haus: Rechteck</u>. Darunter stehen die Attribute mit ihren Werten.
- Die **Klassenkarte** ist eckig und hat drei Felder: oben den Namen der Klasse, in der Mitte die Attribute mit Typ, unten die Methoden.

| Objektkarte <u>haus: Rechteck</u> | Klassenkarte Rechteck |
|---|---|
| x = 60 | x: Zahl |
| y = 30 | y: Zahl |
| breite = 40 | breite: Zahl |
| höhe = 40 | höhe: Zahl |
| farbe = "rot" | farbe: Text |
| (keine Methoden) | verschiebe(dx, dy), setze_farbe(farbe), skaliere(faktor), inhalt() |

Die Objektkarte zeigt keine Methoden. Alle Objekte einer Klasse haben ja dieselben. Manche Bücher zeichnen auch Objektkarten eckig. Dann erkennst du sie am unterstrichenen Namen.

## Klasse: der Bauplan

Eine **Klasse** ist ein Bauplan. Sie legt fest, welche Attribute und Methoden ihre Objekte haben. **Klasse und Objekt sind nicht dasselbe:** Die Klasse hat noch keine Werte. Erst ein Objekt hat Werte. Aus einer Klasse kannst du beliebig viele Objekte erzeugen.

In Python sieht die Klasse `Konto` so aus:

```
class Konto:
    def __init__(self, inhaber, stand):
        self.inhaber = inhaber
        self.stand = stand
    def einzahlen(self, betrag):
        self.stand = self.stand + betrag
    def abheben(self, betrag):
        if betrag <= self.stand:
            self.stand = self.stand - betrag
    def ist_leer(self):
        return self.stand == 0
```

### Konstruktor und self

- Die Methode `__init__` ist der **Konstruktor**. Er läuft, wenn ein neues Objekt entsteht, und setzt die Startwerte.
- `self` ist das Objekt, um das es gerade geht. Bei `konto2.einzahlen(20)` ist `self` das Objekt `konto2`.
- Du erzeugst ein Objekt mit dem Klassennamen und Klammern: `konto1 = Konto("Ada", 50)`. Den Wert für `self` gibst du nicht an.
- Alle Attributwerte eines Objekts zusammen sind sein **Zustand**.

[Noch kein Objekt](?mode=klassen&ks=) · [Drei Konten](?mode=klassen&ks=nnnb0&ki=1) · [Lampen als Programmtext](?mode=klassen&kk=lampe&kl=code&ks=nna0) · [Hunde](?mode=klassen&kk=hund&ks=nn) · [Fahrräder](?mode=klassen&kk=fahrrad&ks=nn)

### Anfragen und Aufträge

- Eine **Anfrage** gibt etwas zurück und ändert nichts. `konto1.ist_leer()` liefert `True` oder `False`.
- Ein **Auftrag** ändert den Zustand und gibt nichts zurück. `konto1.einzahlen(20)` erhöht den Stand.

Ein Auftrag kann auch einmal nichts ändern. `abheben(50)` tut nichts, wenn weniger als 50 Euro auf dem Konto sind.

## Beziehungen zwischen Klassen

Objekte kennen einander. Eine Leserin leiht Bücher aus, ein Haus hat Räume. Im **Klassendiagramm** verbindet eine Linie die beiden Klassen.

| Beziehung | Zeichen an der Linie | Bedeutung | Beispiel |
|---|---|---|---|
| **Assoziation** | nur die Linie | Die Objekte kennen sich. | Leser und Buch |
| **Aggregation** | leere Raute beim Ganzen | „hat“, die Teile gibt es auch allein. | Mannschaft und Spieler |
| **Komposition** | gefüllte Raute beim Ganzen | Die Teile gehören fest dazu und enden mit dem Ganzen. | Haus und Raum |

### Multiplizitäten

Eine **Multiplizität** ist die Zahl an einem Linienende. **Die Zahl am Ende bei B sagt, wie viele B zu einem A gehören.**

| Schreibweise | Bedeutung |
|---|---|
| `1` | genau einer |
| `2` | genau zwei |
| `0..1` | höchstens einer |
| `0..3` | höchstens drei |
| `2..4` | zwei bis vier |
| `*` | beliebig viele, auch keiner |
| `1..*` | mindestens einer |

Beispiel Bücherei: Am Ende bei `Buch` steht `0..3`: Eine Person hat höchstens 3 Bücher. Am Ende bei `Leser` steht `0..1`: Ein Buch ist höchstens bei einer Person.

[Bücherei](?mode=beziehungen&bl=a1a2b3) · [Haus und Räume](?mode=beziehungen&bk=haus) · [Mannschaft](?mode=beziehungen&bk=mannschaft) · [Kurse: viele zu viele](?mode=beziehungen&bk=kurs) · [Fahrrad und Räder](?mode=beziehungen&bk=rad)

### Umsetzung im Programm

Eine Beziehung wird zu einem **Attribut**. Bei höchstens einem Partner speichert es **einen Verweis** oder `None`. Bei mehreren speichert es eine **Liste** von Verweisen.

```
class Haus:
    def __init__(self):
        self.räume = [Raum(), Raum()]

class Mannschaft:
    def __init__(self):
        self.mitglieder = []
    def nimm_auf(self, spieler):
        self.mitglieder.append(spieler)
```

Das Haus erzeugt seine Räume selbst: So wird oft eine Komposition gebaut. Die Spieler entstehen außerhalb und werden nur aufgenommen: So sieht eine Aggregation aus. Python erzwingt diesen Unterschied nicht. Du entscheidest ihn beim Entwurf. Und eine Multiplizität wie `2..4` prüft Python auch nicht von allein.

Eine **Liste** wächst und schrumpft. Ein **Feld** (auch Reihung oder Array) hat in vielen Sprachen eine feste Länge. Python-Listen sind flexibel.

## Verweise: Was speichert eine Variable?

Eine Variable speichert **nicht das Objekt selbst**, sondern einen **Verweis** darauf. Er zeigt, wo das Objekt liegt.

```
a = Lampe("rot")
b = a
b.setze_farbe("blau")
print(a.farbe)
```

`b = a` kopiert nur den Verweis. Beide Namen zeigen auf **dieselbe** Lampe. Deshalb gibt das Programm `blau` aus. Willst du zwei Lampen, brauchst du zweimal den Konstruktor.

[Zwei Namen, ein Objekt](?mode=referenzen&rs=3) · [Zahlen zum Vergleich](?mode=referenzen&rk=wert) · [Gleiche Werte, zwei Objekte](?mode=referenzen&rk=zwei) · [Objekt ohne Verweis](?mode=referenzen&rk=verloren)

### Zahlen zum Vergleich

```
x = 5
y = x
y = y + 1
print(x)
```

Die Ausgabe ist `5`. `y = y + 1` rechnet einen neuen Wert aus und gibt ihn an `y`. `x` merkt davon nichts. Zahlen sind in Python genau genommen auch Objekte. Weil man sie nicht ändern kann, darfst du sie dir als Werte in der Variablen vorstellen.

### is oder gleiche Werte

`a is b` fragt: Zeigen beide Namen auf **dasselbe** Objekt? Zwei Kreise mit Radius 20 haben gleiche Werte, sind aber zwei Objekte. `a is b` ergibt `False`, obwohl `a.radius == b.radius` `True` ergibt. Auch `a == b` ist bei eigenen Klassen zunächst `False`. Erst wenn du festlegst, was „gleich“ heißen soll, ändert sich das.

### None

`None` bedeutet: kein Verweis. Hat eine Person noch keinen Freund, steht bei `p.freund` der Wert `None`. Fragst du dann `p.freund.name` ab, bricht das Programm mit einem Fehler ab. `None` hat keine Attribute. Prüfe deshalb vorher:

```
if p.freund is not None:
    print(p.freund.name)
```

[Fehler bei None](?mode=referenzen&rk=none&rs=3) · [Ein Objekt kennt ein anderes](?mode=referenzen&rk=freund) · [Verweise tauschen](?mode=referenzen&rk=tausch)

### Objekte ohne Verweis

Führt kein Weg von einer Variablen mehr zu einem Objekt, kannst du es nie wieder benutzen. Python räumt solche Objekte automatisch weg. Java macht das auch so (**Garbage Collection**). Ein Weg kann auch über andere Objekte führen: Kennt `p` Ben und Ben kennt Cem, bleiben beide erreichbar.

[Kette aus Objekten](?mode=referenzen&rk=kette)

## Vererbung: „ist ein“

Manche Klassen sind Sonderfälle anderer. Ein Rechteck **ist eine** Figur. Ein Quadrat **ist ein** Rechteck. Die **Unterklasse erbt** alle Attribute und Methoden der **Oberklasse** und kann eigene dazunehmen. Im Diagramm zeigt ein Pfeil mit leerer Dreiecksspitze zur Oberklasse.

```
class Figur:
    def setze_farbe(self, farbe):
        self.farbe = farbe
    def inhalt(self):
        return 0

class Rechteck(Figur):
    def inhalt(self):
        return self.breite * self.höhe

class Quadrat(Rechteck):
    pass
```

Die Konstruktoren sind hier weggelassen. `Quadrat` schreibt nichts neu und kann trotzdem alles, was ein Rechteck kann.

### Die Suche nach der Methode

Du rufst eine Methode auf. Python sucht sie **von unten nach oben**: zuerst in der Klasse des Objekts, dann in der Oberklasse, dann weiter. Die **erste gefundene** Methode läuft. Findet sich keine, gibt es einen Fehler.

[quadrat.inhalt()](?mode=vererbung&vs=2) · [quadrat.setze_farbe](?mode=vererbung&vm=1) · [kreis.ist_quadrat()](?mode=vererbung&vk=2&vm=2) · [Tiere](?mode=vererbung&vf=tiere) · [Fahrzeuge](?mode=vererbung&vf=fahrzeuge)

### Überschreiben und Polymorphie

Hat die Unterklasse eine Methode mit demselben Namen, **überschreibt** sie die geerbte. `Welpe` hat ein eigenes `laut()` und erbt trotzdem `schlafe()` und `hole_ball()`.

Derselbe Aufruf kann darum bei verschiedenen Klassen Verschiedenes tun. Das heißt **Polymorphie** („viele Gestalten“). Du kannst alle Fahrzeuge in eine Liste legen und bei jedem `antrieb()` aufrufen. Jedes antwortet auf seine Art. Du musst vorher nicht fragen, welche Klasse es ist.

[Vier Antworten auf antrieb()](?mode=vererbung&vf=fahrzeuge&vs=1) · [Welpe überschreibt laut()](?mode=vererbung&vf=tiere&vs=1)

### Ausblick: nicht in der Simulation

- **Kapselung:** Attribute sollen nur über Methoden geändert werden. So kann `abheben` prüfen, ob genug Geld da ist. Im Klassendiagramm heißt `−` privat und `+` öffentlich. In Python ist ein Unterstrich wie `_stand` nur eine Absprache. Andere Sprachen wie Java verbieten den Zugriff wirklich.
- **Abstrakte Klassen:** Von manchen Oberklassen will man keine Objekte, etwa von `Figur`. Sie geben nur vor, welche Methoden es geben muss.
- **Mehrfachvererbung:** Python erlaubt mehrere Oberklassen. Java erlaubt für Klassen nur eine. Die Suchreihenfolge wird dann komplizierter.

## So benutzt du die Simulation

- **Objekte:** Figur antippen, dann eine Methode. Fünf Aufträge mit Zielwerten. [Ausprobieren](?om=1&ow=3)
- **Klassen:** Klasse wählen, „Neues Objekt“, ein Objekt antippen, Methode aufrufen. Ansicht als Diagramm oder Programmtext. [Ausprobieren](?mode=klassen)
- **Beziehungen:** links und rechts je ein Objekt antippen. Die Simulation prüft jede Zahl. [Ausprobieren](?mode=beziehungen)
- **Referenzen:** „Nächster Schritt“, „Zurück“ oder „Abspielen“. Achte auf die Pfeile. [Ausprobieren](?mode=referenzen&rk=verloren)
- **Vererbung:** Klasse antippen, Aufruf wählen, Suche verfolgen. [Ausprobieren](?mode=vererbung&vf=tiere)
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus. [Ausprobieren](?mode=ueben&qn=7)

Verwandt: [Struktogramm](../struktogramm/), [Programmieren Schritt für Schritt](../programmieren-schritt-fuer-schritt/) und [Rekursion](../rekursion/).

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Klasse und Objekt sind dasselbe.“ | Die Klasse ist nur der Bauplan und hat keine Werte. | [Noch kein Objekt](?mode=klassen&ks=) |
| „Eine Methode ändert alle Objekte der Klasse.“ | Sie ändert nur das Objekt vor dem Punkt. | [Nur ein Konto ändert sich](?mode=klassen&ks=nnnb0&ki=1) |
| „`b = a` macht eine Kopie.“ | Kopiert wird nur der Verweis. | [Zwei Namen](?mode=referenzen&rs=3) |
| „Gleiche Werte heißt dasselbe Objekt.“ | Zwei Objekte können gleiche Werte haben. | [Zwei Kreise](?mode=referenzen&rk=zwei&rs=3) |
| „Eine Unterklasse muss alles neu schreiben.“ | Sie erbt und schreibt nur, was anders ist. | [Quadrat erbt](?mode=vererbung&vs=2) |
| „Haus und Dach gehören zusammen, also bewegen sie sich zusammen.“ | Jedes Objekt ist für sich. Du musst jedes einzeln verschieben. | [Umzug](?om=3&ow=1&oc=brbrbr) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“. Erst dann laufen die Programme Schritt für Schritt weiter.

**Grundniveau**

**1. Erst vorhersagen.** Die Sonne hat x = 170, y = 100 und Radius 10. Nacheinander laufen `sonne.verschiebe(-10, 0)`, noch einmal `sonne.verschiebe(-10, 0)`, dann `sonne.verschiebe(0, -10)` und `sonne.skaliere(2)`. Welche Werte haben x, y, radius und farbe danach? [Zur Sonne](?oc=alaladap&_hide=1)

<details><summary>Lösung</summary>

**x = 150, y = 90, radius = 20**, die Farbe bleibt `"orange"`. Verschieben ändert x oder y, Skalieren ändert den Radius.

</details>

**2. Erst vorhersagen.** `konto1 = Konto("Ada", 50)` und `konto2 = Konto("Ben", 20)`. Dann folgen `konto2.einzahlen(20)` und `konto2.abheben(50)`. Welchen Stand haben beide Konten? [Zu den Konten](?mode=klassen&ks=nnb0b1&ki=1&_hide=1)

<details><summary>Lösung</summary>

`konto2` hat nach dem Einzahlen 40. Abheben von 50 geht nicht, weil 50 mehr als 40 ist: **konto2 = 40**. **konto1 = 50**, denn es wurde nie aufgerufen.

</details>

**3. Begriffe zuordnen.** Was ist was: `Rechteck`, `haus`, `breite`, `40`, `verschiebe`? Wähle aus Klasse, Objekt, Attribut, Attributwert, Methode.

<details><summary>Lösung</summary>

`Rechteck` ist die Klasse, `haus` das Objekt, `breite` das Attribut, `40` der Attributwert (die Breite des Hauses), `verschiebe` die Methode.

</details>

**4. Umzug.** Haus und Dach sollen beide nach x = 90. Sie stehen bei x = 60. Schreibe die Aufrufe auf. [Zum Auftrag](?om=3&ow=1&_hide=1)

<details><summary>Lösung</summary>

Dreimal `haus.verschiebe(10, 0)` und dreimal `dach.verschiebe(10, 0)`. Das Haus allein zu verschieben reicht nicht: Das Dach bleibt sonst stehen.

</details>

**5. Klassenkarte entwerfen.** Zeichne eine Klassenkarte für `Buch` mit zwei Attributen und zwei Methoden. Zeichne dann eine Objektkarte für ein bestimmtes Buch.

<details><summary>Lösung</summary>

Zum Beispiel: Klassenkarte eckig mit `Buch`, `titel: Text`, `ausgeliehen: Wahrheitswert`, `ausleihen()`, `zurückgeben()`. Die Objektkarte hat runde Ecken, den unterstrichenen Namen `buch1: Buch` und darunter `titel = "Momo"`, `ausgeliehen = False`. Sie zeigt keine Methoden.

</details>

**6. Erst vorhersagen.** `a` ist eine rote und `b` eine blaue Lampe. Dann laufen `h = a`, `a = b`, `b = h`. Was gibt `print(a.farbe)` aus? [Zum Programm](?mode=referenzen&rk=tausch&_hide=1)

<details><summary>Lösung</summary>

Es kommt **blau** heraus. Die Lampen bleiben, wie sie sind. Nur die Verweise tauschen: `a` zeigt jetzt auf die blaue, `b` auf die rote Lampe.

</details>

**7. Erst vorhersagen.** `a = Kreis(20)`, `b = Kreis(20)`. Was geben `print(a is b)` und nach `b.skaliere(2)` dann `print(a.radius)` aus? [Zum Programm](?mode=referenzen&rk=zwei&_hide=1)

<details><summary>Lösung</summary>

**False** und **20**. Es sind zwei Objekte mit gleichen Werten. Das Skalieren von `b` lässt `a` unverändert.

</details>

**8. Bücherei.** `leser1` und `leser2` haben beide `buch1`. Ist das erlaubt? Am Ende bei `Buch` steht `0..3`, am Ende bei `Leser` `0..1`. [Zur Bücherei](?mode=beziehungen&_hide=1)

<details><summary>Lösung</summary>

Nein. Ein Buch darf höchstens bei **einer** Person sein (`0..1` am Ende bei `Leser`). Trenne eine der beiden Verbindungen. Dass jede Person nur ein Buch hat, ist erlaubt.

</details>

**Erhöhtes Niveau**

**9. Quadrat.** Aus welcher Klasse stammt die Methode, die bei `quadrat.inhalt()` läuft, und was kommt bei der Seitenlänge 5 heraus? [Zur Figurenfamilie](?mode=vererbung&_hide=1)

<details><summary>Lösung</summary>

`Quadrat` hat keine eigene Methode. Gesucht wird nach oben, in **Rechteck** wird sie gefunden: 5 · 5 = **25**.

</details>

**10. Welpe.** `welpe = Welpe("Leo", 0)`. Wo wird `hole_ball()` gefunden, und was liefert der Aufruf? [Zu den Tieren](?mode=vererbung&vf=tiere&vm=2&_hide=1)

<details><summary>Lösung</summary>

`Welpe` hat keine eigene Methode `hole_ball`. Sie steht in **Hund** und liefert **"Leo rennt"**. Der Name kommt aus dem Objekt selbst.

</details>

**11. Polymorphie.** Was liefert `antrieb()` bei `Fahrzeug`, `Auto`, `Fahrrad` und `Elektroauto`? [Zu den Fahrzeugen](?mode=vererbung&vf=fahrzeuge&_hide=1)

<details><summary>Lösung</summary>

**"?"**, **"Benzin"**, **"Muskeln"** und **"Strom"**. Jede Klasse hat eine eigene Methode. Derselbe Aufruf, vier Antworten.

</details>

**12. Kurse gültig machen.** Jedes Kind besucht `1..2` Kurse, jeder Kurs hat `1..*` Kinder. Am Anfang sind `kurs1` mit `kind1` und `kind2`, `kurs2` mit `kind2` und `kurs3` mit `kind2` verbunden. Was ist falsch, und wie reparierst du es? [Zu den Kursen](?mode=beziehungen&bk=kurs&_hide=1)

<details><summary>Lösung</summary>

`kind2` besucht drei Kurse, `kind3` und `kind4` keinen. Eine gültige Lösung: `kurs1` mit `kind1` und `kind2`, `kurs2` mit `kind2` und `kind3`, `kurs3` mit `kind4`. Andere Lösungen sind auch möglich.

</details>

**13. Kette.** `p` ist Ada, `q` ist Ben. `q.freund` wird Cem, `p.freund = q`, dann `q = None`. Was gibt `print(p.freund.freund.name)` aus? Wie viele Objekte sind erreichbar? [Zur Kette](?mode=referenzen&rk=kette&_hide=1)

<details><summary>Lösung</summary>

Es kommt **Cem** heraus. Alle **3** Objekte bleiben erreichbar: Ada über `p`, Ben über `p.freund`, Cem über `p.freund.freund`. `q = None` löscht nur einen Verweis, nicht das Objekt.

</details>

**14. Fehler finden.** Die Farbe der Lampe ändert sich nicht. Warum?

```
class Lampe:
    def __init__(self, farbe):
        self.farbe = farbe
    def setze_farbe(self, wert):
        farbe = wert
```

<details><summary>Lösung</summary>

`farbe = wert` legt nur eine Variable innerhalb der Methode an. Es fehlt `self.`: `self.farbe = wert`.

</details>

**15. Klasse schreiben.** Schreibe eine Klasse `Rechteck` mit Konstruktor und den Anfragen `umfang()` und `ist_quadrat()`. Prüfe sie mit den Seiten 6 und 4.

<details><summary>Lösung</summary>

```
class Rechteck:
    def __init__(self, breite, höhe):
        self.breite = breite
        self.höhe = höhe
    def umfang(self):
        return 2 * (self.breite + self.höhe)
    def ist_quadrat(self):
        return self.breite == self.höhe

r = Rechteck(6, 4)
print(r.umfang())
print(r.ist_quadrat())
```

Die Ausgabe ist **20** und **False**.

</details>

**16. Transfer: Alltag.** Welche Beziehung passt: Buch und Seite, Wiedergabeliste und Lied, Lehrkraft und Klasse? Begründe.

<details><summary>Lösung</summary>

Buch und Seite: **Komposition**, die Seiten gehören fest zum Buch. Liste und Lied: **Aggregation**, die Lieder gibt es auch ohne die Liste. Lehrkraft und Klasse: **Assoziation**, keine ist Teil der anderen. Bei Grenzfällen zählt die Frage, was mit den Teilen passiert, wenn das Ganze verschwindet.

</details>

## Wozu braucht man das?

Viele Programme sind aus Objekten gebaut. In einem Spiel ist jede Figur ein Objekt, in einem Zeichenprogramm jede Form, in einer Shop-Software jede Bestellung. Wer Software entwickelt, plant oft zuerst ein Klassendiagramm und spricht darüber im Team, bevor Code entsteht.

## Unplugged

**Bauplan und Karten:** Zeichnet eine Klassenkarte `Haustier` an die Tafel. Jede Person füllt eine eigene Objektkarte aus. Ruft dann „Methoden“ auf, etwa `geburtstag()`, und ändert nur die betroffene Karte.

**Verweise mit Fäden:** Ein Karton ist ein Objekt, ein Zettel mit Namen eine Variable. Ein Faden vom Zettel zum Karton ist der Verweis. Bei `b = a` kommt ein zweiter Faden an denselben Karton. Ein Karton ohne Faden wandert in die „Müllabfuhr“.

## Grenzen des Modells

Die Programme stehen in einer kleinen Teilmenge von Python. Sie werden nur gezeigt und von der Simulation nachgestellt. Privat und öffentlich, Klassenattribute, abstrakte Klassen und Mehrfachvererbung kommen nicht vor. Die Typen im Klassendiagramm sind eine Absprache. Python prüft sie nicht so streng. Die Figuren halten sich an das Bild: Aufrufe, die nicht passen, ändern nichts. Das ist eine Regel der Simulation.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 6 bis 13. In den unteren Klassen reichen die Ansicht „Objekte“ und der Einstieg in „Klassen“. In der Mittelstufe folgen Beziehungen und Verweise, in der Oberstufe Vererbung und Polymorphie.

**Verlauf:** Zum Einstieg das Bild und ein Auftrag. Dann das Vorhersagen der Aufgaben 1 und 2, danach „Klassen“. Vor jedem Schritt in „Referenzen“ lassen Sie die Pfeile skizzieren. Zum Schluss Vererbung mit der Frage „Wo wird die Methode gefunden?“.

**Differenzierung:** Lernende mit wenig Vorwissen arbeiten mit den Karten. Schnelle Gruppen entwerfen eigene Klassen und Beziehungen mit Multiplizitäten.

**Fehlvorstellungen:** Die Tabelle oben nennt die häufigsten. Achten Sie besonders auf „Klasse = Objekt“ und auf `b = a` als vermeintliche Kopie.

**Hinweise:** In Lehrwerken unterscheiden sich Zeichnungen. Objektkarten werden manchmal eckig gezeichnet, und Aggregation wird oft weggelassen. Vereinbaren Sie Ihre Schreibweise.

**Merksatz:** Die Klasse ist der Bauplan, das Objekt hat die Werte, die Variable hat den Verweis.
