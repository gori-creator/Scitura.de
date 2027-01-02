---
description: Bakterien und Viren verstehen – Bau und Größe, Wachstum, Vermehrung eines Virus, Antibiotika und Resistenz, Ausbreitung und nützliche Bakterien. Mit Aufgaben.
---

## Worum geht es?
**Bakterien** sind Lebewesen aus einer einzigen Zelle. Sie haben keinen Zellkern, ihr Erbgut liegt frei im Zellplasma. Sie haben einen eigenen Stoffwechsel und vermehren sich durch Teilung.

**Viren** sind keine Zellen. Ein Virus besteht aus Erbgut in einem Gehäuse aus Proteinen (Kapsid), manchmal mit einer Hülle. Es hat keine Ribosomen und keinen Stoffwechsel. Zum Vermehren braucht es eine **Wirtszelle**.

| | Bakterium | Virus |
|---|---|---|
| Zelle? | ja | nein |
| Größe (etwa) | 2 µm | 0,1 µm |
| Vermehrung | Teilung | nur in einer Wirtszelle |
| Antibiotikum | kann wirken | wirkt nicht |

Eine menschliche Zelle ist etwa 20 µm breit. Die Größen sind gerundete Werte; es gibt größere und kleinere Bakterien und Viren.

## Wachstum
Unter guten Bedingungen teilt sich ein Darmbakterium etwa alle 20 Minuten. Aus einem Bakterium werden in n Teilungen

$$N = 2^n$$

Die Wachstumskurve hat vier Abschnitte: **Anlauf**, **Vermehrung**, **Stillstand** und **Absterben**. Kälte bremst die Teilung, sie tötet die Bakterien aber nicht unbedingt.

## Virus in der Zelle
Andocken, Eindringen, Umsteuern, Bauteile herstellen, Zusammenbau, Freisetzen. Ein Virus dockt nur an passende Rezeptoren an. Deshalb befällt es nur bestimmte Zellen.

## Antibiotika und Resistenz
Antibiotika greifen Bauteile oder Vorgänge an, die Bakterien haben, etwa den Bau der Zellwand. Viren haben diese nicht. Manche Bakterien sind schon vor der Behandlung **resistent**. Das Antibiotikum tötet die empfindlichen, die resistenten bleiben und vermehren sich. Ihr Anteil steigt. Nicht der Mensch wird resistent, sondern die Bakterien. Jeder Einsatz von Antibiotika fördert diese Auslese, unnötiger Einsatz besonders. Antibiotika nimmt man so, wie es die Ärztin oder der Arzt verordnet.

## Ausbreitung
Die **Ansteckungszahl R₀** sagt, wie viele Menschen eine angesteckte Person im Mittel ansteckt, wenn noch niemand immun ist. Sind Menschen immun, gilt

$$R = R_0 \cdot (1 - \text{Anteil immun})$$

Bei R unter 1 läuft die Welle aus. Dafür muss der Anteil Immuner größer als $1 - \dfrac{1}{R_0}$ sein. Wie der Körper abwehrt und wie Impfungen wirken, zeigt die Simulation **Immunsystem und Impfung**.

## Nützliche Bakterien
Im Darm, im Joghurt, im Boden, in Wurzelknöllchen und in der Kläranlage leisten Bakterien Wichtiges. Manche, etwa die Karieserreger oder Salmonellen, können schaden.

## Bedienung
- **Bau, Wachstum, Virus:** Teile antippen, im Maßstab und in der Kurve ziehen, Temperatur ändern, die sechs Schritte antippen.
- **Antibiotikum, Ausbreitung:** Tage ziehen, Dauer der Einnahme wählen, „gegen Viren“ vergleichen; R₀, Anteil Immuner und Rundenzahl wählen.
- **Nützlich oder nicht?, Üben:** acht Beispiele; 14 Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen
- Die Formen sind **Modelle**. Die Größenzahlen sind gerundete Lehrbuchwerte.
- Die Kurve für das Wachstum ist ein **Modell**: feste Anlaufzeit, Obergrenze, Absterben nach 16 Stunden bei 37 °C. Bei anderen Temperaturen wird alles entsprechend langsamer.
- Beim Antibiotikum sind die Zahlen ausgedacht: Wachstum je Tag, 90 % der empfindlichen sterben je Tag, die Abwehr des Körpers entfernt einen festen Anteil. In der Wirklichkeit gibt es auch Zwischenstufen der Resistenz. Die Kurve der Viren ist eine Modellkurve und zeigt nur: Das Antibiotikum ändert nichts.
- R₀ ist eine Mittelwert-Größe und hängt von den Umständen ab. Die Runden sind Rechenwerte, keine Vorhersage.

## Ausprobieren
1. Tippe die Teile des Bakteriums an und vergleiche mit dem Virus. [Beispiel laden](?mode=bau&teil=dna&zoom=35)
2. Zoome von der menschlichen Zelle bis zum Virus. [Beispiel laden](?mode=bau&zoom=0)
3. Stelle die Temperatur auf 4 °C und dann auf 37 °C. [Beispiel laden](?mode=kurve&t=12&T=4)
4. Brich die Einnahme nach einem Tag ab und vergleiche mit der vollen Einnahme. [Beispiel laden](?mode=anti&tag=8&abbruch=1)
5. Stelle den Anteil der Immunen so ein, dass die Welle ausläuft. [Beispiel laden](?mode=r&r0=4&immun=50)

## Aufgaben
### Aufgabe 1: Bauteile
Benenne die nummerierten Teile von Bakterium und Virus. [Aufgabe laden](?mode=bau&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bakterium: 1 Geißel, 2 Zellwand, 3 Zellmembran, 4 Zellplasma, 5 Erbgut (DNA), 6 Plasmid, 7 Ribosomen. Virus: 8 Stacheln, 9 Hülle, 10 Kapsid, 11 Erbgut.

</details>

### Aufgabe 2: Wie viele nach vier Stunden?
Ein Bakterium teilt sich alle 20 Minuten. Wie viele sind es nach 4 Stunden, wenn keines stirbt?

<details>
<summary>Lösung anzeigen</summary>

4 Stunden sind 240 Minuten, das sind 12 Teilungen: 2¹² = 4096.

</details>

### Aufgabe 3: Vermehrung eines Virus
Bringe die Schritte in die richtige Reihenfolge und erkläre, wozu die Wirtszelle gebraucht wird. [Aufgabe laden](?mode=virus&schritt=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Andocken, Eindringen, Umsteuern, Bauteile, Zusammenbau, Freisetzen. Die Wirtszelle liefert Ribosomen, Bausteine und Energie. Ein Virus hat diese nicht.

</details>

### Aufgabe 4: Anteile ändern sich
Sage voraus, wie sich empfindliche und resistente Bakterien beim Antibiotikum entwickeln. [Aufgabe laden](?mode=anti&tag=5&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die empfindlichen werden schnell weniger. Die wenigen resistenten überleben und vermehren sich. Ihr Anteil an allen Bakterien steigt. Das ist Auslese.

</details>

### Aufgabe 5: Gegen Viren?
Begründe, warum ein Antibiotikum gegen Viren nicht hilft. [Aufgabe laden](?mode=anti&mittel=1&tag=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Viren haben keine Zellwand, keine eigenen Ribosomen und keinen Stoffwechsel. Es gibt nichts, was das Antibiotikum angreifen kann.

</details>

### Aufgabe 6: Schwelle
R₀ = 5. Wie groß muss der Anteil Immuner mindestens sein, damit die Welle nicht mehr wächst? [Aufgabe laden](?mode=r&r0=5&immun=40&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

1 − 1/5 = 0,8. Bei 80 % ist R = 1, darüber wird jede Runde kleiner.

</details>

## Ideen für den Unterricht
- **Joghurt herstellen:** Milch mit etwas Joghurt warm stellen. Saubere Gefäße verwenden; das Ergebnis nur in der Lehrküche und nach den Regeln der Schule probieren.
- **Hygiene sichtbar machen:** Hände mit Leuchtcreme einreiben, waschen und unter UV-Licht prüfen. Nicht ins UV-Licht schauen.
- **Keine Kulturen ohne Schutz:** Bakterienkulturen nur nach den Sicherheitsvorschriften der Schule, mit geschlossenen Schalen, die nicht mehr geöffnet werden. Keine Proben von Personen und keine Erreger züchten.
- **Rechnen mit Verdopplung:** Schachbrett-Geschichte oder Papier falten und Zehnerpotenzen besprechen.
- **Typische Fehlvorstellungen:**
  - „Bakterien machen immer krank.“ – Viele sind nützlich oder harmlos.
  - „Antibiotika helfen gegen Erkältung und Grippe.“ – Das sind Viruserkrankungen.
  - „Der Mensch wird resistent.“ – Resistent sind die Bakterien.
  - „Viren sind kleine Bakterien.“ – Viren sind keine Zellen.
