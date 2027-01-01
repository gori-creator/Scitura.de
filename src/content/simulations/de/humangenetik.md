---
description: Stammbäume beim Menschen auswerten – Erbgang durch Ausschluss finden, Genotypen bestimmen, X-chromosomale Vererbung, Karyogramm, Hardy-Weinberg und genetische Beratung. Mit Aufgaben.
---

## Worum geht es?

Ein **Stammbaum** zeigt, wer in einer Familie ein Merkmal hat. Daraus lässt sich oft ableiten, wie das Merkmal vererbt wird. Menschen kann man nicht kreuzen wie Erbsen. Deshalb sind Stammbäume in der Humangenetik so wichtig.

| Zeichen | Bedeutung |
|---|---|
| Quadrat | Mann |
| Kreis | Frau |
| gefüllt | Person mit Merkmal |
| waagrechte Linie | Paar |
| senkrechte Linie | führt zu den Kindern |

### Vier Erbgänge

| Erbgang | Ort des Gens | Wann zeigt sich das Merkmal? | Beispiele |
|---|---|---|---|
| **autosomal-dominant** | Chromosom 1 bis 22 | ein Merkmalsallel genügt | Huntington-Krankheit, Marfan-Syndrom |
| **autosomal-rezessiv** | Chromosom 1 bis 22 | nur bei zwei Merkmalsallelen | Mukoviszidose, Phenylketonurie |
| **X-chromosomal-dominant** | X-Chromosom | ein Merkmalsallel genügt | eine erbliche Form der Rachitis |
| **X-chromosomal-rezessiv** | X-Chromosom | bei Männern immer, bei Frauen nur bei zwei Merkmalsallelen | Rot-Grün-Sehschwäche, Bluterkrankheit |

**Dominant** heißt nicht häufig, und **rezessiv** heißt nicht harmlos. Die Wörter sagen nur, welches Allel sich durchsetzt, wenn beide da sind.

### Erbgang durch Ausschluss

Suche Eltern und ein Kind, die nicht zum Erbgang passen. Eine einzige solche Familie genügt zum Ausschließen.

| Beobachtung | Folgerung |
|---|---|
| Eltern ohne Merkmal, Kind mit Merkmal | nicht dominant |
| Eltern mit Merkmal, Kind ohne Merkmal | nicht rezessiv |
| Mutter mit Merkmal, Sohn ohne | nicht X-chromosomal-rezessiv |
| Vater mit Merkmal, Tochter ohne | nicht X-chromosomal-dominant |

Was übrig bleibt, ist möglich, aber nicht immer eindeutig.

### Karyogramm

Im **Karyogramm** sind die Chromosomen einer Zelle nach Größe geordnet. Menschen haben meist 46: 22 Paare und zwei Geschlechtschromosomen. Bei einer **Trisomie** ist ein Chromosom dreimal da. Ursache ist meist eine Fehlverteilung bei der Bildung der Keimzellen. Ein Karyogramm sagt nichts über Persönlichkeit, Begabung oder Wert eines Menschen.

### Häufigkeit in der Bevölkerung

Hat das Merkmalsallel den Anteil $q$ und das andere $p = 1 - q$, gilt unter idealen Bedingungen die **Hardy-Weinberg-Regel**:

$$p^2 + 2pq + q^2 = 1$$

Seltene rezessive Allele sitzen fast alle bei Überträgern. Bei $q = 2\,\%$ kommt auf 2500 Menschen einer mit Merkmal, aber etwa 1 von 25 ist Überträger.

### Genetische Beratung

Beratung nennt Wahrscheinlichkeiten und erklärt Tests. Sie schreibt nichts vor. Jeder Mensch darf auch entscheiden, einen Befund **nicht** wissen zu wollen.

## Was zeigt die Simulation?

- **Stammbaum lesen:** Tippe Personen an und verfolge ihre Verwandten.
- **Erbgang finden:** Entscheide für vier Erbgänge, ob sie möglich sind.
- **Genotypen:** Sieh, wer sicher welche Allele trägt und warum.
- **Söhne und Töchter:** Verfolge die Chromosomen und lose 100 Kinder aus.
- **Rot-Grün-Sehschwäche:** Betrachte eine Farbtafel und eine Walderdbeere mit anderen Augen.
- **Karyogramm:** Zähle Chromosomen und wähle den Befund.
- **Wie häufig?** Ändere den Anteil des Allels in der Bevölkerung.
- **Genetische Beratung:** Ändere Vorgeschichte und Tests eines Paares.
- **Üben:** Aufgaben auf zwei Niveaus.

### Grenzen des Modells

- Alle Familien sind **erfunden**. Ein Gen bestimmt hier das Merkmal ganz. In Wirklichkeit wirken oft viele Gene und die Umwelt mit.
- Neue Mutationen und Allele, die sich nicht immer zeigen, fehlen.
- Die Farben zur Sehschwäche sind berechnet. Sie ersetzen keinen Sehtest.
- Die Bänder der Chromosomen sind schematisch, Länge und Centromer entsprechen den echten Werten.
- Der Anteil von 90 % gefundenen Überträgern ist ein Modellwert. Echte Tests unterscheiden sich.

## Beispiele zum Ausprobieren

1. Finde die Geschwister von Person 6. [Beispiel laden](?mode=lesen&fam=1&person=6)
2. Schließe drei der vier Erbgänge aus. [Beispiel laden](?mode=erbgang&fam=1&erb=ad)
3. Hier bleiben zwei Erbgänge übrig. [Beispiel laden](?mode=erbgang&fam=4&erb=ad)
4. Vergleiche Söhne und Töchter einer Überträgerin. [Beispiel laden](?mode=kreuz&erb=xr&mutter=1&vater=0)
5. Lies die Zahl, dann wechsle das Auge. [Beispiel laden](?mode=sehen&tafel=7&sicht=normal)
6. Welches Chromosom ist dreimal da? [Beispiel laden](?mode=karyo&kn=2)

## Aufgaben

### Aufgabe 1: Zeichen lesen

Beschreibe Person 8: Geschlecht, Merkmal, Eltern, Geschwister. [Aufgabe laden](?mode=lesen&fam=1&person=8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Person 8 ist eine Frau mit Merkmal. Ihre Eltern sind 4 und 5, ihre Schwester ist Person 9.

</details>

### Aufgabe 2: Erbgang

Welche Erbgänge sind in Familie 1 ausgeschlossen? Begründe mit Eltern und Kind. [Aufgabe laden](?mode=erbgang&fam=1&erb=ad&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Eltern 4 und 5 zeigen das Merkmal nicht, ihre Tochter 8 schon. Damit scheiden beide dominanten Erbgänge aus. X-chromosomal-rezessiv scheidet ebenfalls aus: Der Vater 4 hätte seiner Tochter 8 sein X mit dem anderen Allel gegeben. Es bleibt autosomal-rezessiv.

</details>

### Aufgabe 3: Überträgerin

Eine Frau trägt ein Allel für die Bluterkrankheit, der Vater der Kinder nicht. Wie groß ist der Anteil bei Söhnen und bei Töchtern? [Aufgabe laden](?mode=kreuz&erb=xr&mutter=1&vater=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Im Mittel zeigt die Hälfte der Söhne das Merkmal. Töchter zeigen es nicht, denn sie bekommen vom Vater ein X mit dem anderen Allel. Die Hälfte der Töchter ist Überträgerin.

</details>

### Aufgabe 4: Farben auf dem X

Etwa 8 % der Männer haben eine Rot-Grün-Sehschwäche. Welcher Anteil ist nach der Hardy-Weinberg-Regel bei Frauen zu erwarten? [Aufgabe laden](?mode=haeufig&ort=x&q=8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bei Männern ist der Anteil gleich $q = 0{,}08$. Frauen brauchen zwei Merkmalsallele: $q^2 = 0{,}0064$, also 0,64 %. Gemessen werden etwa 0,5 %, weil mehrere Gene beteiligt sind.

</details>

### Aufgabe 5: Test negativ

Der Bruder eines Mannes hat ein autosomal-rezessives Merkmal, er selbst nicht. Sein Test findet 90 % der Überträger und ist negativ. Wie wahrscheinlich ist er trotzdem Überträger? [Aufgabe laden](?mode=beratung&va=geschwister&ta=neg&vb=allgemein&tb=offen&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Vor dem Test sind es 2/3. Nach dem Satz von Bayes:

$$\frac{\frac{2}{3}\cdot 0{,}1}{\frac{2}{3}\cdot 0{,}1 + \frac{1}{3}} = \frac{1}{6}$$

Mit einer Partnerin ohne Vorgeschichte (1/25) beträgt das Risiko für ein Kind $\frac{1}{6}\cdot\frac{1}{25}\cdot\frac{1}{4} = \frac{1}{600}$.

</details>
