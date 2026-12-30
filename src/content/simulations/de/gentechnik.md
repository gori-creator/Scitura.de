---
description: PCR und Gelelektrophorese zum Ausprobieren. DNA Zyklus für Zyklus vervielfältigen, mit Restriktionsenzymen schneiden, im Gel trennen, Banden auswerten und genetische Fingerabdrücke vergleichen.
---

## Worum geht es?

Von manchen DNA-Proben hat man nur sehr wenig. Mit der **PCR** (Polymerase-Kettenreaktion) vervielfältigt man einen ausgewählten Abschnitt. Mit der **Gelelektrophorese** trennt man DNA-Stücke nach ihrer Länge. Zusammen sind das zwei Grundwerkzeuge der Gentechnik und der DNA-Analyse.

### Ein PCR-Zyklus

| Schritt | Temperatur | Dauer (Beispiel) | Was passiert |
|---|---|---|---|
| Trennen | 95 °C | 30 s | Die Hitze trennt die beiden Stränge. |
| Anlagern | 55 °C (50 bis 65 °C) | 30 s | Die Primer binden an ihre passende Stelle. |
| Verlängern | 72 °C | 60 s | Die Polymerase baut Nukleotide an das 3′-Ende. |

Im Gefäß sind außer der Vorlage-DNA: zwei **Primer**, eine hitzestabile **DNA-Polymerase**, **Nukleotide** (Bausteine) und ein **Puffer**. Die Primer legen fest, welcher Abschnitt kopiert wird. Die Polymerase trennt die Stränge nicht. Das macht die Hitze.

### Verdopplung

Aus einem Doppelstrang werden nach $n$ Zyklen im Idealfall $2^n$ Doppelstränge.

| $n$ | Doppelstränge ($2^n$) |
|---|---|
| 10 | 1024 |
| 20 | 1 048 576 |
| 30 | 1 073 741 824 |

Die ersten neuen Stränge haben ein unbestimmtes Ende, weil die Polymerase weiterbaut, solange die Vorlage reicht. Ab dem dritten Zyklus gibt es Doppelstränge, bei denen beide Stränge genau so lang wie der Zielabschnitt sind. Ihre Zahl ist $2^n - 2n$. Nach vielen Zyklen sind fast alle Stücke Zielstücke. Ab etwa Zyklus 25 bis 30 wächst die Menge kaum noch: Primer und Nukleotide werden knapp und das Enzym lässt nach.

### DNA schneiden

**Restriktionsenzyme** schneiden DNA an einer bestimmten Erkennungssequenz. Diese liest sich auf beiden Strängen gleich (Palindrom).

| Enzym | Schnitt | Enden |
|---|---|---|
| EcoRI | G^AATTC | klebrig, Überhang AATT |
| HindIII | A^AGCTT | klebrig, Überhang AGCT |
| SmaI | CCC^GGG | glatt |

Die Längen aller Stücke zusammen sind so groß wie die Ausgangslänge.

### Gelelektrophorese

DNA ist wegen der Phosphatgruppen **negativ geladen**. Im elektrischen Feld wandert sie durch das Agarosegel zum **Pluspol**. Die Ladung je Länge ist bei allen Stücken gleich. Kleine Stücke kommen aber leichter durch die Maschen und laufen weiter. Die Strecke sinkt im Modell linear mit $\lg(L)$:

$$s = a - b \cdot \lg L$$

Ein **Größenmarker** mit bekannten Längen (10 000, 5000, 3000, 2000, 1000, 500 und 250 bp) liefert die Vergleichsgerade. Mehr Agarose trennt kleine Stücke besser.

### Genetischer Fingerabdruck

An bestimmten Stellen der DNA wiederholen sich kurze Abschnitte (**STR**). Die Zahl der Wiederholungen ist von Mensch zu Mensch verschieden. Jeder Mensch hat an jedem Ort zwei Längen, eine von der Mutter und eine vom Vater. Sind beide gleich, sieht man nur eine Bande. Auch bei Tieren kann man so Verwandtschaft prüfen. Verglichen werden nur Längen. Über Aussehen oder Eigenschaften sagt das Muster nichts.

Passt ein Ort zufällig bei einem Anteil $p$ aller Menschen, so passen $k$ unabhängige Orte zufällig beim Anteil $p^k$. Bei $p = 0{,}1$ und $k = 6$ ist das eins zu einer Million.

## Bedienung

- **Ein PCR-Zyklus:** einen der drei Schritte antippen oder abspielen.
- **Zyklus für Zyklus:** die Zahl der Zyklen ändern, linear oder logarithmisch ansehen.
- **Was fehlt im Gefäß?** eine Zutat antippen und weglassen.
- **DNA schneiden:** ein Enzym wählen.
- **Gel laufen lassen:** Spannung und Agarose ändern, dann auf den Leuchttisch.
- **Banden auswerten:** die Linie mit Maus oder Finger auf die Bande ziehen.
- **Genetischer Fingerabdruck:** zum Vergleichen eine Person oder einen Rüden antippen.
- **Üben:** Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Primer und Abschnitt sind stark **verkürzt**. Echte Primer haben etwa 18 bis 25 Basen.
- Das Modell rechnet ohne Fehler der Polymerase.
- Farben der Basen, Enzyme und Banden sind **Modellfarben**. DNA sieht man nur mit Farbstoff.
- Die Gel-Strecken sind vereinfacht. In echten Gelen werden große Stücke schlechter getrennt.
- Die Anzahl mit Sättigung ist ein einfaches Rechenmodell.
- Der Fingerabdruck ist ein **ausgedachtes Beispiel**. Echte Gutachten nutzen mehr Orte und Statistik. Ein Treffer zeigt nur, dass die Spur passen kann, nicht, was geschehen ist.
- Die Simulation ist **keine Anleitung** für ein Labor zu Hause.

## Ausprobieren

1. Verfolge die drei Schritte eines Zyklus. An welchem Ende wächst der neue Strang? [Beispiel laden](?mode=pcr&t=80)
2. Zähle die Zielstücke nach drei Zyklen. [Beispiel laden](?mode=zyklen&n=3)
3. Sieh dir die Sättigung in der logarithmischen Darstellung an. [Beispiel laden](?mode=zyklen&n=30&log=1)
4. Lass einen Primer weg. Warum entsteht keine Bande? [Beispiel laden](?mode=mix&prim=1&z=100)
5. Vergleiche die Enden bei EcoRI und SmaI. [Beispiel laden](?mode=schnitt&enzym=smai&z=100)
6. Lass das Gel mit viel Agarose laufen. [Beispiel laden](?mode=gel&agarose=20&z=100&licht=1)

## Aufgaben

### Aufgabe 1: Welche Temperatur?

Bei welcher Temperatur trennen sich die Stränge, bei welcher lagern sich die Primer an? [Aufgabe laden](?mode=pcr&t=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Trennen bei etwa 95 °C, Anlagern bei etwa 55 °C. Verlängert wird bei 72 °C.

</details>

### Aufgabe 2: Verdoppeln

Wie viele Doppelstränge entstehen im Idealfall aus einem Doppelstrang nach 20 Zyklen? [Aufgabe laden](?mode=zyklen&n=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$2^{20} = 1\,048\,576$.

</details>

### Aufgabe 3: Zielstücke

Wie viele Doppelstränge aus zwei Zielstücken gibt es nach 5 Zyklen? [Aufgabe laden](?mode=zyklen&n=5&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$2^5 - 2 \cdot 5 = 32 - 10 = 22$.

</details>

### Aufgabe 4: Nur ein Primer

Was passiert, wenn nur einer der beiden Primer im Gefäß ist? [Aufgabe laden](?mode=mix&prim=1&z=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nur ein Strang wird in jedem Zyklus kopiert. Die Menge wächst linear, nach 30 Zyklen sind es je Vorlage nur etwa 30 neue Stränge. Im Gel sieht man keine Bande.

</details>

### Aufgabe 5: Stücke nach dem Schnitt

Ein lineares Stück von 5000 bp wird mit EcoRI an zwei Stellen geschnitten. Zwei Stücke sind 1200 bp und 2500 bp lang. Wie lang ist das dritte? [Aufgabe laden](?mode=schnitt&enzym=ecori&z=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$5000 - 1200 - 2500 = 1300$ bp.

</details>

### Aufgabe 6: Ablesen

Wie lang ist die DNA in Probe A? Ziehe die Linie auf die Bande. [Aufgabe laden](?mode=banden&probe=a&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Etwa 1500 bp. Die Bande liegt zwischen 1000 bp und 2000 bp.

</details>

### Aufgabe 7: Spur vergleichen

Welche Person passt an allen drei Orten zur Spur? [Aufgabe laden](?mode=finger&fall=spur&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Person B. Ihre Längen stimmen an Ort 1 (9 und 12), Ort 2 (14) und Ort 3 (7 und 11). Damit kann die Spur von ihr sein. Ein Beweis für das, was passiert ist, ist das nicht.

</details>

### Aufgabe 8: Wer ist der Vater?

Welcher Rüde kann der Vater des Welpen sein? [Aufgabe laden](?mode=finger&fall=eltern&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Rüde 2. Der Welpe hat an jedem Ort eine Länge von der Mutter und eine vom Vater. Die väterlichen Längen sind 9, 14 und 7. Nur Rüde 2 hat alle drei.

</details>

### Aufgabe 9: Wie lange?

Ein Zyklus dauert 2 Minuten ohne Heizzeiten. Wie lange dauern 30 Zyklen?

<details>
<summary>Lösung anzeigen</summary>

$30 \cdot 2\ \text{min} = 60\ \text{min}$.

</details>

## Ideen für den Unterricht

- **Verdoppeln mit Papier:** Stränge aus Papierstreifen basteln und drei Zyklen nachlegen. Dabei Originale, offene Stränge und Zielstücke farbig markieren.
- **Reis auf dem Schachbrett:** Die Geschichte zeigt, wie schnell $2^n$ wächst. Danach die Sättigung besprechen.
- **Gel-Modell:** Murmeln verschiedener Größe durch ein grobes Sieb oder ein Netz schütteln. Die Grenzen des Vergleichs benennen: Im Gel zieht das elektrische Feld.
- **Typische Fehlvorstellungen:**
  - „Die PCR vervielfältigt die ganze DNA.“ Kopiert wird nur der Abschnitt zwischen den Primern.
  - „Die Polymerase trennt die Stränge.“ Das macht die Hitze.
  - „Große Stücke laufen weiter, weil sie mehr Ladung haben.“ Die Ladung je Länge ist gleich.
  - „Eine Bande ist ein einzelnes Molekül.“ Sie enthält sehr viele gleich lange Stücke.
  - „Der Fingerabdruck zeigt, wie jemand aussieht.“ Verglichen werden nur Längen.
