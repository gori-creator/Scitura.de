---
description: "Chromatografie: Papierchromatografie von Filzstift- und Lebensmittelfarben, Rf-Wert bestimmen, Stoffe mit Vergleichsproben erkennen, Teilchenmodell (Haften an der stationären, Wandern mit der mobilen Phase), Dünnschichtchromatografie der Blattfarbstoffe mit Fließmittelwahl, Gaschromatografie mit Retentionszeit und Peakfläche, Übungsaufgaben."
---

## Worum geht es?

Ein schwarzer Filzstift malt schwarz – aber ist seine Farbe **ein** Stoff? Mit der **Chromatografie** (griechisch *chroma* = Farbe, *graphein* = schreiben) lässt sich das prüfen. Man setzt einen kleinen Punkt der Farbe auf eine **Startlinie** (mit Bleistift gezogen) auf einen Streifen Filterpapier und stellt das Papier in ein Gefäß mit wenig **Fließmittel**, z. B. Wasser. Das Fließmittel steigt im Papier nach oben und nimmt die Farbstoffe mit – aber **verschieden weit**. Aus einem Punkt werden mehrere Flecke: Die schwarze Farbe ist ein **Gemisch**.

Jede Chromatografie hat zwei Teile:

| | Papierchromatografie | Dünnschicht (DC) | Gaschromatografie (GC) |
|---|---|---|---|
| **stationäre Phase** (bleibt liegen) | Cellulosefasern des Papiers (mit gebundenem Wasser) | Kieselgel auf einer Glas- oder Alufolie | dünner Film in einer langen Säule |
| **mobile Phase** (bewegt sich) | Fließmittel, z. B. Wasser | Fließmittel, z. B. Petrolether und Aceton | Trägergas, z. B. Helium |

### Warum wandern Stoffe verschieden weit?

Jedes Farbstoffteilchen **haftet** eine Zeit lang an der stationären Phase und **löst sich** dann wieder im Fließmittel. Nur solange es gelöst ist, wandert es mit. Ein Stoff, der lange haftet, bleibt weit unten; ein Stoff, der sich gut im Fließmittel löst, wandert fast bis zur Front. Mit Masse oder Größe der Teilchen hat das nichts Direktes zu tun – ein anderes Fließmittel kann die Reihenfolge sogar umdrehen.

Haftet ein Teilchen $k$-mal so lange, wie es wandert ($k$ heißt **Retentionsfaktor**), ist es nur den Zeitanteil $\frac{1}{1+k}$ unterwegs:

$$ R_f = \frac{\text{Laufstrecke des Stoffs}}{\text{Laufstrecke des Fließmittels}} = \frac{z_S}{z_F} = \frac{1}{1+k} $$

Beide Strecken misst man **ab der Startlinie**, beim Fleck bis zur **Fleckmitte**. Der $R_f$-Wert liegt immer zwischen 0 und 1 und hat keine Einheit. Er hängt vom Stoff, vom Papier bzw. der Platte und vom Fließmittel ab – **nicht** davon, wie lange man wartet.

### Stoffe erkennen

Neben die Probe setzt man **Vergleichsstoffe** (Reinstoffe). Liegt ein Fleck der Probe auf derselben Höhe wie ein Vergleichsstoff, ist es wahrscheinlich derselbe Stoff. Ganz sicher ist das erst, wenn es auch mit einem zweiten Fließmittel passt.

### Regeln für den Versuch

- Startlinie mit **Bleistift**: Graphit löst sich nicht und wandert nicht mit (Kugelschreiber- oder Filzstiftfarbe würde mitlaufen).
- Startlinie **über** dem Fließmittelspiegel, sonst löst sich die Probe ins Fließmittel.
- Gefäß abdecken, damit die Luft darin mit Fließmitteldampf gesättigt ist.
- Kurz vor dem oberen Rand das Papier herausnehmen und die **Front sofort markieren** – sie ist nach dem Trocknen nicht mehr zu sehen.
- Kleine Punkte auftragen; große Punkte geben breite, ineinander laufende Flecke.

## Ausprobieren

1. **Ansicht Papierchromatografie:** [Schwarzer Filzstift mit Wasser](?mode=papier&l1=schwarz&l2=blau&l3=rot&l4=gelb&fm=wasser). Tippe auf „Neu starten“. Wie viele Flecke entstehen in Bahn 1? Welche liegen auf gleicher Höhe wie die Vergleichsstoffe? Ein Fleck hat keinen Partner – welcher Vergleichsstoff fehlt?
2. [Grüner Filzstift](?mode=papier&l1=gruen&l2=gelb&l3=blau&l4=leer): Grün ist hier ein Gemisch aus Gelb und Blau.
3. [Lebensmittelfarben in Kochsalzlösung](?mode=papier&l1=lebensmittel&l2=gelb&l3=orange&l4=rot&fm=salz): der Überzug bunter Schokolinsen. Vergleiche mit Wasser als Fließmittel.
4. [Ethanol als Fließmittel](?mode=papier&l1=schwarz&l2=rot&l3=gelb&l4=blau&fm=ethanol): Rot wandert nun weiter als Gelb – die Reihenfolge hat sich umgedreht.
5. [Waschbenzin](?mode=papier&l1=schwarz&l2=gruen&l3=braun&l4=lebensmittel&fm=benzin): Das unpolare Fließmittel nimmt die (polaren) Farbstoffe kaum mit.
6. [Startlinie zu tief](?mode=papier&sunk=1): Die Farbe löst sich ins Fließmittel.
7. **Ansicht Rf-Wert auswerten:** [Schwarzer Filzstift mit Vergleichsstoffen](?mode=auswerten&l1=schwarz&l2=violett&l3=rot&l4=gelb&fm=wasser). Tippe auf die Flecke, lies am Lineal ab und rechne $R_f$ aus.
8. **Ansicht Teilchenmodell:** [Blau haftet kaum, Rot haftet stark](?mode=teilchen&kA=0.5&kB=3). Vergleiche den gemessenen Zeitanteil mit $\frac{1}{1+k}$. Was passiert bei [gleicher Haftung](?mode=teilchen&kA=2&kB=2)?
9. **Ansicht Fließmittel wählen (DC):** Blattfarbstoffe aus Spinat auf Kieselgel. Bei [5 % Aceton](?mode=dc&ac=5) bleibt fast alles am Start, bei [90 % Aceton](?mode=dc&ac=90) liegt alles dicht unter der Front. [30 % Aceton](?mode=dc&ac=30) trennt alle fünf Farbstoffe.
10. **Ansicht Gaschromatografie:** [Alkane bei 100 °C](?mode=gc&gs=alkane&T=100) – jede weitere CH₂-Gruppe macht den Retentionsfaktor $k$ etwa doppelt so groß. [Bei 160 °C](?mode=gc&gs=alkane&T=160) geht es schneller, die Peaks rücken zusammen.

### Was ist bei der Dünnschicht- und Gaschromatografie anders?

**Dünnschichtchromatografie:** Kieselgel ist sehr polar. Ein unpolares Fließmittel (Petrolether) verdrängt die Farbstoffe kaum vom Kieselgel, ein polares (Aceton) stark. Wie stark ein Fließmittel „schiebt“, beschreibt die **Elutionsstärke** $\varepsilon$. Mischt man beide, liegt $\varepsilon$ dazwischen. Das unpolare β-Carotin wandert fast mit der Front, die polareren Xanthophylle bleiben weiter unten. Ob zwei Flecke getrennt sind, sagt die **Auflösung**

$$ R_s = \frac{\Delta z}{2\,(\sigma_1 + \sigma_2)} $$

mit dem Abstand $\Delta z$ der Fleckmitten und den Fleckbreiten $\sigma$. Ab $R_s \approx 1$ gelten Flecke als getrennt, ab $1{,}5$ als vollständig getrennt.

**Gaschromatografie:** Die Probe wird verdampft und vom Trägergas durch eine lange, beheizte Säule geblasen. Ein Detektor am Ende zeichnet ein **Chromatogramm** (Signal über der Zeit). Ein Stoff erscheint nach seiner **Retentionszeit**

$$ t_R = t_M \cdot (1 + k), $$

dabei ist $t_M$ die **Totzeit** (so lange braucht Luft, die gar nicht haftet). Die **Fläche** eines Peaks ist proportional zur Stoffmenge. Je heißer die Säule, desto kleiner $k$ und desto früher kommen die Stoffe.

## Aufgaben

1. Ein Fleck ist 3,2 cm gewandert, die Front 8,0 cm. Berechne $R_f$.
<details><summary>Lösung anzeigen</summary>

$R_f = 3{,}2 \text{ cm} : 8{,}0 \text{ cm} = 0{,}40$.

</details>

2. Ein Farbstoff hat $R_f = 0{,}62$. Die Front steht 6,0 cm über der Startlinie. Wie weit ist der Fleck gewandert?
<details><summary>Lösung anzeigen</summary>

$z_S = R_f \cdot z_F = 0{,}62 \cdot 6{,}0 \text{ cm} \approx 3{,}7 \text{ cm}$.

</details>

3. [Lade den braunen Filzstift](?mode=auswerten&l1=braun&l2=rot&l3=orange&l4=blau&fm=wasser&_hide=1). Aus welchen Farbstoffen besteht er? Begründe mit den $R_f$-Werten.
<details><summary>Lösung anzeigen</summary>

Drei Flecke mit $R_f \approx 0{,}45$, $0{,}55$ und $0{,}80$. Sie liegen auf gleicher Höhe wie Allurarot (Bahn 2), Gelborange S (Bahn 3) und Brillantblau (Bahn 4). Brauner Filzstift ist also ein Gemisch dieser drei Farbstoffe (im Modell).

</details>

4. Warum misst man nicht einfach die Laufstrecke des Flecks, sondern rechnet den $R_f$-Wert aus?
<details><summary>Lösung anzeigen</summary>

Die Laufstrecke hängt davon ab, wie lange das Chromatogramm läuft. Das Verhältnis zur Front bleibt gleich. So kann man Chromatogramme vergleichen, die verschieden lange gelaufen sind.

</details>

5. (Vertiefung) Ein Farbstoffteilchen haftet im Mittel viermal so lange am Papier, wie es im Fließmittel mitschwimmt. Welchen $R_f$-Wert hat der Stoff? Prüfe mit der [Teilchenansicht](?mode=teilchen&kA=4&kB=1&_hide=1).
<details><summary>Lösung anzeigen</summary>

$k = 4$, also $R_f = \frac{1}{1+4} = 0{,}20$. Der rote Farbstoff mit $k = 1$ hat $R_f = 0{,}50$.

</details>

6. (Vertiefung) Zwei Flecke liegen 0,6 cm auseinander und haben beide die Breite $\sigma = 0{,}15$ cm. Sind sie getrennt?
<details><summary>Lösung anzeigen</summary>

$R_s = \frac{0{,}6}{2 \cdot (0{,}15 + 0{,}15)} = 1{,}0$. Gerade getrennt, aber nicht vollständig (dafür bräuchte man $R_s \geq 1{,}5$).

</details>

7. (Vertiefung) Totzeit $t_M = 1{,}0$ min, Heptan hat bei 100 °C $k = 1{,}8$. Wann erscheint der Heptan-Peak? Prüfe in der [GC-Ansicht](?mode=gc&gs=alkane&T=100).
<details><summary>Lösung anzeigen</summary>

$t_R = 1{,}0 \text{ min} \cdot (1 + 1{,}8) = 2{,}8$ min.

</details>

8. (Vertiefung) [Lade die unbekannte Probe](?mode=gc&gs=unbekannt&T=100&_hide=1). Welche Stoffe enthält sie, und in welchem Mengenverhältnis? Vergleiche mit den [Alkanen bei gleicher Temperatur](?mode=gc&gs=alkane&T=100).
<details><summary>Lösung anzeigen</summary>

Die Peaks bei 2,8 min und 9,8 min passen zu Heptan und Nonan. Der Nonan-Peak hat die doppelte Fläche (er ist breiter, aber nicht doppelt so hoch): doppelt so viel Nonan wie Heptan.

</details>

Weitere Aufgaben mit Prüfen und Punktestand stehen in der Ansicht [Üben](?mode=ueben&qn=1).

## Modell und Grenzen

- Die $R_f$-Werte der Farbstoffe sind **Modellwerte** in der richtigen Reihenfolge und Größenordnung. Im echten Versuch hängen sie von Papiersorte, Kammersättigung, Temperatur und Luftfeuchte ab. Deshalb trägt man Vergleichsstoffe immer auf **dasselbe** Papier.
- Die Front steigt nach dem Gesetz von Lucas-Washburn ($h^2 \sim t$): erst schnell, dann immer langsamer. Verdunstung ist nicht berücksichtigt.
- Blattfarbstoffe: lineares Modell der Elutionsstärke (Snyder), $\lg k = a - A \cdot \varepsilon$, und Snyders Mischungsregel für zwei Fließmittel.
- Gaschromatografie: Temperaturabhängigkeit nach van ’t Hoff mit Modellwerten; echte Geräte fahren oft ein Temperaturprogramm.

## Ideen für den Unterricht

- **Realversuch zuerst:** Filzstifte auf Kaffeefilterpapier mit Wasser, Schokolinsen-Überzug mit 1-prozentiger Kochsalzlösung. Die Simulation hilft beim Auswerten und beim Erklären auf der Teilchenebene. Schutzbrille tragen; Blattfarbstoffe mit Petrolether und Aceton nur im Abzug (leicht entzündlich).
- **Vermuten vor Zeigen:** Vor dem Wechsel zu Ethanol oder Waschbenzin vorhersagen lassen, wie sich die Flecke verändern.
- **Typische Fehlvorstellungen:** „Schwarz ist ein Stoff“ (Aufgabe 3), „schwere Teilchen bleiben unten“ (Ethanol dreht die Reihenfolge, Teilchenansicht: allein die Haftzeit zählt), „der Rf-Wert hängt von der Laufzeit ab“ (beim Abspielen bleibt jeder Fleck bei gleichem Anteil der Front), „gleiche Höhe beweist gleichen Stoff“ (zweites Fließmittel).
- **Kriminalfall:** Welcher von drei Filzstiften hat den Erpresserbrief geschrieben? Probe und drei Stifte nebeneinander auftragen.
- **Lehrplanbezug:** Papierchromatografie steht in fast allen Ländern im Anfangsunterricht (Klasse 5–8), der $R_f$-Wert in mehreren Ländern ausdrücklich; Dünnschicht- und Gaschromatografie kommen in einigen Ländern in der Oberstufe (Leistungskurs) vor. Bitte am eigenen Lehrplan prüfen.
