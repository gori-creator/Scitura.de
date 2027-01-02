---
description: Artbildung zum Ausprobieren. Was eine Art ist, wie eine Schlucht Käfer trennt, welche Schranken Arten trennen, Gendrift, Darwinfinken, Weizen, Krähen und Aufgaben.
---

## Worum geht es?

Aus einer Art können zwei neue Arten werden. Das geschieht meist sehr langsam, über viele Generationen. Es gibt dabei kein Ziel. Zufällige Unterschiede sind zuerst da. Die **Selektion** wählt aus, der **Zufall** wirkt mit.

### Was ist eine Art?

Der **biologische Artbegriff** sagt: Lebewesen, die sich untereinander fortpflanzen und **fruchtbare** Nachkommen haben, gehören zu einer Art.

| Paar | Nachkommen | Urteil |
|---|---|---|
| Dogge und Dackel | fruchtbar | eine Art (Haushund) |
| Pferd und Esel | Maultier, fast immer unfruchtbar | zwei Arten |
| Amsel und Singdrossel | praktisch keine | zwei Arten |
| Raben- und Nebelkrähe | fruchtbare Mischlinge | Streitfall: Arten oder Unterarten |

Das Pferd hat $2n = 64$ Chromosomen, der Esel $2n = 62$. Das Maultier (Vater Esel, Mutter Pferd) hat $32 + 31 = 63$.

**Grenzen:** Der Begriff passt nicht auf Fossilien und nicht auf Lebewesen ohne sexuelle Fortpflanzung. Manche Grenzen sind unscharf.

### Trennung im Raum

Trennt ein Gebirge, ein Meer oder eine Schlucht eine Art, verändert sich jede Gruppe für sich. Mutationen, Selektion und Gendrift sammeln Unterschiede an. Irgendwann passen die Gruppen vielleicht nicht mehr zusammen. Das heißt **allopatrische Artbildung**.

In der Simulation gilt als Modell für den genetischen Abstand $D = 100 \cdot (1 - e^{-t/2000})$ mit $t$ in Generationen. Unter 25 vermischen sich die Gruppen wieder, zwischen 25 und 60 entstehen Mischlinge mit geringerer Fruchtbarkeit, über 60 bleiben sie getrennt. Mit Genfluss bleibt $D$ unter 5. Diese Zahlen sind **Modellwerte**.

### Schranken zwischen Arten

| Schranke | Beispiel |
|---|---|
| zeitlich | Grasfrosch laicht ab Februar oder März, Kleiner Wasserfrosch erst im Mai oder Juni |
| ökologisch | Bergpieper im Gebirge, Wiesenpieper auf Wiesen und Mooren |
| Verhalten | Zilpzalp und Fitis singen verschieden |
| mechanisch | Begattungsorgane passen nicht (Käfer) |
| Geschlechtszellen | Die Eihülle eines Seeigels erkennt nur eigene Spermien |
| nach der Befruchtung | Maultier: lebensfähig, aber fast immer unfruchtbar |

Die ersten fünf wirken **vor** der Befruchtung, die letzte **danach**.

### Gründer und Zufall

Gelangen wenige Tiere auf eine Insel, tragen sie nur eine zufällige Auswahl der Gene (**Gründereffekt**). In kleinen Gruppen schwanken die Allelhäufigkeiten durch Zufall stark (**Gendrift**). Das Modell (Wright-Fisher) startet mit $p = 0{,}5$ und $2N$ Allelen. Nach einer Generation ist die mittlere Abweichung $\sqrt{p \cdot q / (2N)}$, also 0,11 bei $N = 10$ und 0,016 bei $N = 500$.

### Darwinfinken

Auf den Galápagos-Inseln leben rund 15 bis 18 Finkenarten, je nach Einteilung. Sie stammen von einer gemeinsamen Stammform vom Festland ab, die vor etwa 1 bis 2 Millionen Jahren ankam. Die Stammform fächerte sich in Arten mit verschiedenen Schnäbeln auf (**adaptive Radiation**).

### Neue Arten ohne Trennung: Weizen

Arten können auch am selben Ort entstehen (**sympatrisch**). Beim Weizen geschah das durch vervielfachte Chromosomen (**Polyploidie**).

| Schritt | Chromosomen |
|---|---|
| Einkorn-Verwandter (AA) und Wildgras (BB) | je $2n = 14$ |
| Mischling AB | 14, unfruchtbar |
| nach Verdopplung: Emmer (AABB) | $2n = 28$ |
| Emmer mit Ziegengras (DD): Mischling ABD | 21, unfruchtbar |
| nach Verdopplung: Saatweizen (AABBDD) | $2n = 42$ |

## Bedienung

- **Gleiche Art?** Ein Tierpaar wählen, eine Vermutung antippen.
- **Trennung:** abspielen oder im Diagramm ziehen. Die Schlucht antippen, um eine Brücke zu bauen.
- **Isolation:** Jede Karte auf die passende Schranke ziehen, oder erst die Karte, dann das Fach antippen.
- **Gründer und Zufall:** 10, 50 oder 500 Tiere wählen und abspielen.
- **Darwinfinken:** Finken antippen und Schnabel und Nahrung vergleichen.
- **Weizen:** die fünf Schritte antippen.
- **Raben- und Nebelkrähe:** den Ort von West nach Ost ziehen.
- **Üben:** Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Artbildung hat keine feste Grenze. Die Schwellen und Zeiten sind **Modellwerte**.
- Die Käfer und ihre Farben sind erfunden und nicht maßstäblich gezeichnet.
- Beim Gründermodell fehlen Selektion und Mutation.
- Die Mischzone der Krähen ist ein vereinfachtes Profil mit etwa 80 km Breite (Richtwert 50 bis 100 km).
- Die Karte der Inseln ist schematisch. Die Linien der Finken zeigen nur die gemeinsame Herkunft.
- Die Chromosomen sind vereinfacht gezeichnet. Die Verdopplung wird nicht im Einzelnen gezeigt.

## Ausprobieren

1. Baue nach 300 Generationen eine Brücke. Was passiert? [Beispiel laden](?mode=allo&gen=300&kontakt=1)
2. Trenne 4000 Generationen und baue dann die Brücke. [Beispiel laden](?mode=allo&gen=4000&kontakt=1)
3. Schalte den Genfluss ein. Wie groß wird $D$? [Beispiel laden](?mode=allo&gen=4000&fluss=1)
4. Vergleiche 10 und 500 Gründer. [Beispiel laden](?mode=drift&n=10&seed=3&dg=100)
5. Verfolge den Weg zum Saatweizen. [Beispiel laden](?mode=weizen&schritt=1)

## Aufgaben

### Aufgabe 1: Gleiche Art?

Haben Pferd und Esel gemeinsam fruchtbare Nachkommen? Begründe. [Aufgabe laden](?mode=art&paar=pferd-esel&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein. Sie haben Nachkommen, das Maultier, aber es ist fast immer unfruchtbar. Pferd und Esel sind zwei Arten.

</details>

### Aufgabe 2: Chromosomen

Wie viele Chromosomen hat das Maultier?

<details>
<summary>Lösung anzeigen</summary>

$64 : 2 + 62 : 2 = 32 + 31 = 63$.

</details>

### Aufgabe 3: Brücke nach 1200 Generationen

Was passiert, wenn man nach 1200 Generationen eine Brücke baut? Berechne zuerst $D$. [Aufgabe laden](?mode=allo&gen=1200&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$D = 100 \cdot (1 - e^{-0{,}6}) \approx 45$. Das liegt zwischen 25 und 60. Es entstehen Mischlinge mit geringerer Fruchtbarkeit.

</details>

### Aufgabe 4: Schranken ordnen

Ordne alle sechs Beispiele einer Schranke zu. [Aufgabe laden](?mode=iso&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Frösche: zeitlich. Pieper: ökologisch. Zilpzalp und Fitis: Verhalten. Käfer: mechanisch. Seeigel: Geschlechtszellen. Maultier: nach der Befruchtung.

</details>

### Aufgabe 5: Gründergruppe

Wie groß ist die mittlere Abweichung $\sqrt{p \cdot q / (2N)}$ nach einer Generation bei $N = 50$ und $p = 0{,}5$?

<details>
<summary>Lösung anzeigen</summary>

$\sqrt{0{,}25 / 100} = 0{,}05$.

</details>

### Aufgabe 6: Schnabel und Nahrung

Welche Nahrung passt zum Schnabel des Großen Grundfinken? [Aufgabe laden](?mode=finken&art=gross&z=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Große, harte Samen. Der sehr dicke, kräftige Schnabel kann sie knacken.

</details>

### Aufgabe 7: Warum unfruchtbar?

Warum ist der erste Mischling AB unfruchtbar, der Emmer aber fruchtbar? [Aufgabe laden](?mode=weizen&schritt=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bei AB hat kein Chromosom einen Partner. Bei der Meiose können sie sich nicht paaren. Nach der Verdopplung (AABB) hat jedes Chromosom einen Partner.

</details>

### Aufgabe 8: Krähen

In der Mischzone leben Raben- und Nebelkrähen und ihre fruchtbaren Mischlinge. Sind es zwei Arten? [Aufgabe laden](?mode=kraehen&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Darüber sind sich Fachleute nicht einig. Manche sehen zwei Arten, andere zwei Unterarten. Artbildung geht langsam, deshalb gibt es Zwischenstufen.

</details>

## Ideen für den Unterricht

- **Kartensortieren:** Die sechs Schranken auf Karten schreiben und eigene Beispiele suchen.
- **Gendrift mit Perlen:** Aus einem Beutel mit zwei Farben wenige Perlen ziehen, den Beutel nach dem Verhältnis neu füllen und wiederholen.
- **Vogelstimmen:** Zilpzalp und Fitis an ihrem Gesang unterscheiden.
- **Typische Fehlvorstellungen:**
  - „Eine Trennung macht sofort neue Arten.“ Bei früher Wiederbegegnung vermischen sich die Gruppen.
  - „Tiere passen sich an, weil sie es brauchen.“ Unterschiede sind zufällig vorher da.
  - „Eine Art verwandelt sich auf einmal.“ Häufigkeiten verschieben sich über viele Generationen.
  - „Mischlinge gibt es nie.“ Maultier und Krähen zeigen das Gegenteil.
  - „Neue Arten entstehen nur auf Inseln.“ Beim Weizen entstand eine neue Art durch vervielfachte Chromosomen.
