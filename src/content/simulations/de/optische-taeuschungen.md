---
description: "Längen, Größen und parallele Linien nachmessen, unmögliche Figuren durchschauen, Tangram und das verschwundene Quadrat untersuchen."
---

## Worum geht es?

Unser Auge und unser Gehirn deuten Bilder sehr schnell. Dabei kommen manchmal Eindrücke heraus, die zu den Maßen nicht passen: gleich lange Strecken sehen verschieden aus, parallele Linien wirken schief. In der Mathematik verlässt man sich darum nicht auf den Eindruck, sondern **misst nach**, **vergleicht durch Aufeinanderlegen** oder **rechnet**.

**Wichtig:** Warum das Auge sich täuscht, ist oft nicht endgültig geklärt. Meist gibt es mehrere Erklärungen. Sicher ist, was man nachmessen kann.

### Längen

Bei der **Müller-Lyer-Figur** haben zwei Strecken Pfeilspitzen an den Enden. Bei **Ponzo** liegen zwei Balken zwischen Linien, die aufeinander zulaufen. Beim umgekehrten T scheint die senkrechte Strecke oft länger zu sein als die gleich lange waagerechte. In allen Fällen entscheidet das Lineal.

### Größen und Kongruenz

Zwei Figuren heißen **deckungsgleich** (kongruent), wenn man sie durch Verschieben, Drehen oder Spiegeln genau aufeinanderlegen kann. In der Ansicht „Größen vergleichen“ schiebst du eine Kopie auf die zweite Figur. So zeigt sich, dass die Ringstücke bei **Jastrow** und die beiden **Tischplatten** gleich sind.

### Parallel oder schief

Zwei Geraden sind **parallel**, wenn ihr Abstand überall gleich ist. Der Abstand wird senkrecht zur Geraden gemessen. Störmuster wie kurze Schrägstriche (**Zöllner**), Strahlen (**Hering**, **Wundt**) oder versetzte Fliesen (**Kaffeehauswand**) ändern am Abstand nichts.

Bei **Poggendorff** verschwindet ein schräger Strich hinter einem Balken. Welche Fortsetzung passt, zeigt erst ein Lineal.

### Unmögliche Figuren und Kippfiguren

Das **Penrose-Dreieck**, der **unmögliche Würfel** und die **Teufelsgabel** sehen an jeder Stelle einzeln richtig aus, als Ganzes kann es sie so nicht geben. Ein Körper aus Würfeln sieht nur aus **einer** Richtung wie das Penrose-Dreieck aus: Dort fallen die beiden Enden im Bild aufeinander, im Raum liegen sie weit auseinander. Liegen die Endwürfel bei $(0|0|0)$ und $(n|n|n)$, so ist ihr Abstand

$$
\sqrt{n^2+n^2+n^2} = n\cdot\sqrt{3} .
$$

**Kippfiguren** wie der Necker-Würfel lassen sich auf zwei Arten lesen. Die Zeichnung enthält keine Information darüber, was vorn und was hinten liegt.

### Legespiele

Beim **Tangram** legt man aus sieben Teilen verschiedene Figuren. Die Fläche bleibt dabei gleich. Beim **verschwundenen Quadrat** scheint aus $8\cdot 8 = 64$ Kästchen ein Rechteck aus $5\cdot 13 = 65$ Kästchen zu werden. Das geht nicht: Die Steigungen $\tfrac{3}{8} = 0{,}375$ und $\tfrac{2}{5} = 0{,}4$ sind verschieden. Die „Diagonale“ ist geknickt, und in der Mitte klafft ein schmaler Spalt mit dem Flächeninhalt 1.

## Ausprobieren

1. [Müller-Lyer](?mode=laengen&lf=mueller&set=100&rv=0): Stelle B so ein, dass beide Strecken gleich lang aussehen. Dann tippe auf „Nachmessen“. Um wie viele Millimeter liegst du daneben?
2. [Ponzo](?mode=laengen&lf=ponzo&set=100&rv=0): Welcher Balken wirkt länger? Miss nach.
3. [Jastrow](?mode=groessen&gf=jastrow&sch=0): Schiebe die Kopie auf das untere Stück. Was beweist die Deckungsprobe?
4. [Zöllner mit Messstrecke](?mode=linien&li=zoellner&hl=1&mx=30): Verschiebe die Messstelle. Was stellst du fest?
5. [Körper aus Würfeln](?mode=unmoeglich&un=raum&dh=0&nk=0): Drehe den Körper. Ab wann sieht man die Lücke?
6. [Necker-Würfel](?mode=kipp&kf=necker&fl=0): Wechsle zwischen den beiden Lesarten.
7. [Tangram](?mode=lege&lg=tangram&tf=dreieck&mo=0): Lege um und tippe einzelne Teile an.
8. [Verschwundenes Quadrat](?mode=lege&lg=quadrat&fb=8&mo=0): Lege die Teile um und vergrößere dann den Spalt.

## Aufgaben

### Aufgabe 1: Selbstversuch mit Lineal

Stelle bei der Müller-Lyer-Figur ein, was für dich gleich aussieht. Wie groß ist die Abweichung in Prozent? [Aufgabe laden](?mode=laengen&lf=mueller&set=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Abweichung hängt von dir ab. Richtig ist: Erst bei 100 % sind beide Strecken 80 mm lang (Zeichnungs-Millimeter). Stellst du zum Beispiel 108 % ein, ist B $80\cdot 1{,}08 = 86{,}4$ mm lang, also 6,4 mm zu lang. Das sind $8\,\%$ von 80 mm. [In der Simulation zeigen](?mode=laengen&lf=mueller&set=108&rv=1)

</details>

### Aufgabe 2: Parallel oder nicht?

Wie kannst du begründen, dass die langen Linien bei der Zöllner-Figur parallel sind? [Aufgabe laden](?mode=linien&li=zoellner&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Man misst den Abstand zweier benachbarter Linien an zwei oder mehr Stellen, jeweils senkrecht zur Linie. Er ist überall etwa 21,2 mm (Zeichnungs-Millimeter). Gleicher Abstand bedeutet: parallel. [In der Simulation zeigen](?mode=linien&li=zoellner&hl=1&mx=70)

</details>

### Aufgabe 3: Gleiche Fläche?

Ein Tangram bildet ein Quadrat mit 8 cm Seitenlänge. Alle sieben Teile werden zu einem Parallelogramm umgelegt. Wie groß ist dessen Fläche? [Aufgabe laden](?mode=lege&lg=tangram&tf=parallel&mo=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Umlegen ändert die Fläche nicht: $8\,\text{cm}\cdot 8\,\text{cm} = 64\,\text{cm}^2$. [In der Simulation zeigen](?mode=lege&lg=tangram&tf=parallel&mo=1)

</details>

### Aufgabe 4: Ein Teil des Tangrams

Welcher Anteil des Quadrats ist ein kleines Dreieck, welcher das Parallelogramm? [Aufgabe laden](?mode=lege&lg=tangram&mo=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Ein kleines Dreieck ist $\tfrac{1}{16}$ der Fläche, das Parallelogramm $\tfrac{1}{8}$, also doppelt so groß. [Kleines Dreieck zeigen](?mode=lege&lg=tangram&tn=4)

</details>

### Aufgabe 5: 64 gleich 65?

Ein Quadrat aus $8\times 8$ Kästchen wird als Rechteck aus $5\times 13$ Kästchen gelegt. Warum ist das kein Beweis, dass $64 = 65$ gilt? [Aufgabe laden](?mode=lege&lg=quadrat&fb=8&mo=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die beiden schrägen Seiten haben die Steigungen $\tfrac{3}{8}$ und $\tfrac{2}{5}$. Weil sie verschieden sind, liegen sie nicht auf einer Geraden. Zwischen ihnen bleibt ein schmaler Spalt von genau 1 Kästchen Fläche. [Spalt zeigen](?mode=lege&lg=quadrat&fb=8&mo=1&zl=1)

</details>

### Aufgabe 6: Kann man das bauen?

Zähle bei der Teufelsgabel die Zinken links und rechts. Was folgt daraus? [Aufgabe laden](?mode=unmoeglich&un=gabel&ec=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Links enden drei Zinken, rechts zwei. Jede Seite für sich lässt sich bauen, beides zusammen nicht. [Linke Hälfte zeigen](?mode=unmoeglich&un=gabel&ec=1)

</details>

### Aufgabe 7: Abstand im Raum

Beim Würfelkörper sind die Balken 4 Würfelschritte lang. Wie weit sind die Mitten der Endwürfel im Raum entfernt? [Aufgabe laden](?mode=unmoeglich&un=raum&kn=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$4\cdot\sqrt{3} \approx 6{,}93$ Kantenlängen. Im Bild aus der Sonderrichtung ist der Abstand 0. [Gedreht zeigen](?mode=unmoeglich&un=raum&kn=4&dh=30)

</details>

## Ideen für den Unterricht

- **Einsatz:** Klasse 5 bis 7, Wahlbereich „Unterhaltsame Geometrie“; auch als Einstieg in Messen, Parallelität, Kongruenz und Flächeninhalt.
- **Ablauf:** Erst schätzen und die Schätzung aufschreiben, dann messen. Eine Liste an der Tafel zeigt, dass die Schätzungen in der Klasse verschieden ausfallen.
- **Selber zeichnen:** Die Müller-Lyer-Figur mit Lineal und Geodreieck nachzeichnen, einmal mit und einmal ohne Pfeile.
- **Legespiel:** Ein Tangram aus Pappe schneiden und eigene Figuren legen; Flächen der Teile mit dem Quadratraster vergleichen.
- **Vorsicht bei Mustern:** Die Figuren blinken nicht und bewegen sich nicht schnell. Bei Unwohlsein beim Betrachten starker Muster einfach wegschauen.
- **Modell/Vereinfachungen:** Längen sind Millimeter der Zeichnung. Am Bildschirm sind sie je nach Gerät anders groß.
- **Häufige Stolpersteine:**
  - „Was länger aussieht, ist länger“: Erst das Nachmessen entscheidet.
  - „Die Linien laufen zusammen“: Der Abstand ist an jeder Stelle gleich.
  - „Aus denselben Teilen kann man mehr Fläche legen“: Flächen addieren sich nur ohne Lücke und ohne Überlappung.
  - „Was man zeichnen kann, kann man auch bauen“: Eine Zeichnung zeigt nur eine Blickrichtung.
