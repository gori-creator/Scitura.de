---
description: "Bilder und Texte mit Lauflängen packen: Läufe zählen, Bits vergleichen, günstige und ungünstige Motive finden und Farben verringern."
---

## Kürzer aufschreiben

Stell dir eine Zeile aus Kästchen vor: erst 6 weiße, dann 1 schwarzes. Du kannst jedes Kästchen einzeln nennen: weiß, weiß, weiß, weiß, weiß, weiß, schwarz. Oder du sagst: **6 weiß, 1 schwarz**. Das ist viel kürzer, und trotzdem fehlt nichts.

Gleiche Werte direkt hintereinander heißen **Lauf**. Zu jedem Lauf schreibt man die Anzahl und den Wert auf. Aus WWWWWWS wird so 6W1S. Das Verfahren heißt Run-Length Encoding, auf Deutsch Lauflängencodierung. Daten kürzer aufschreiben nennt man **packen** oder **komprimieren**.

Du brauchst hier nur Zählen und Malnehmen. Ein **Bit** ist eine 0 oder eine 1. Wie Bilder aus Pixeln bestehen, zeigt [Pixel, Auflösung und Farben](../pixel-aufloesung-farben/). Mehr über Bits und Speicher steht bei [Bit, Byte und Datenmengen](../datenmengen/).

[Bild packen](?mode=bild&pm=flagge&ps=0) · [Text packen](?mode=text&td=packen&tx=AAAABBBCCD) · [Bilder vergleichen](?mode=motive&mm=quer&md=zeilen&mk=4) · [Farben verringern](?mode=verlust&vm=foto&vn=16) · [Üben](?mode=ueben&qn=1)

## Die fünf Ansichten

- **Bild packen:** Wähle eine „Vorlage“. Mit „Antippen malt“ suchst du eine Farbe aus und tippst Pixel an. „Am Zeilenende“ legt fest, ob ein neuer Lauf beginnt. „Nächster Lauf“ packt einen Lauf, „Alles packen“ packt das ganze Bild, „Von vorn“ beginnt neu.
- **Text packen:** Wähle bei „Richtung“ **packen** oder **entpacken**. Trage deinen „Text (A bis Z)“ oder den „Gepackten Text“ ein. Mit „Die Zahl 1 weglassen“ sparst du Zeichen. „Ergebnis entpacken“ macht aus dem gepackten Text wieder den alten.
- **Bilder vergleichen:** Wähle ein „Motiv“. Bei „Gelesen wird“ stellst du Zeile für Zeile oder Spalte für Spalte ein. Mit „Bits für die Länge“ änderst du, wie lang ein Lauf sein darf.
- **Farben verringern:** Wähle ein „Bild“ und die „Farbstufen“. Links siehst du das Original, rechts das Ergebnis.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Ein Bild packen

Das Bild hat 7 × 7 = 49 Pixel. Es wird wie ein Text gelesen: Zeile für Zeile, von links oben. Die Farben heißen W (weiß), S (schwarz), L (lila) und G (gelb).

**Ungepackt** braucht jedes Pixel gleich viele Bits:

- bei höchstens zwei Farben **1 Bit**,
- bei drei oder vier Farben **2 Bits**.

**Gepackt** braucht jeder Lauf 3 Bits für die Länge und dazu die Bits für die Farbe. Mit 3 Bits gibt es 2 · 2 · 2 = 8 Möglichkeiten. Ein Lauf kann also 1 bis 8 Pixel lang sein. Gespeichert wird dafür die Länge weniger 1. Ist eine Fläche länger als 8 Pixel, wird sie geteilt.

Beispiel Flagge: Sie hat drei Farben, also 2 Bits je Pixel. Ungepackt sind das 49 · 2 = **98 Bits**. Gepackt sind es 7 Läufe: 7S 7S 7L 7L 7L 7G 7G. Jeder braucht 3 + 2 = 5 Bits, zusammen **35 Bits**. [Die gepackte Flagge](?mode=bild&pm=flagge&ps=49)

**Wie viel bleibt übrig?** Teile gepackt durch ungepackt: 35 : 98 ist etwa 0,36. Es bleiben **36 %** übrig. Manche Bücher geben die „Kompressionsrate“ anders herum an. Hier steht immer, wie viel Prozent übrig bleiben. Unter 100 % ist das Bild kleiner geworden, über 100 % ist es gewachsen.

Packen lohnt sich nicht immer. Beim Schachbrett hat jedes Pixel eine andere Farbe als sein Nachbar. Aus 49 Bits werden 49 Läufe zu je 4 Bits, also **196 Bits**. Das sind 400 %. [Das Schachbrett wächst](?mode=bild&pm=schach&ps=49)

Mit „weiterzählen“ darf ein Lauf über das Zeilenende hinaus gehen. Das spart manchmal Läufe. Probiere es beim Haus aus: [Haus Lauf für Lauf](?mode=bild&pm=haus&ps=0)

## Text packen

Bei Texten zählst du gleiche Buchstaben, die direkt nebeneinander stehen. Die Anzahl kommt vor den Buchstaben.

- **AAAABBBCCD** wird zu **4A3B2C1D**. Aus 10 Zeichen werden 8. [AAAABBBCCD packen](?mode=text&td=packen&tx=AAAABBBCCD)
- **KAFFEE** wird zu **1K1A2F2E**. Aus 6 Zeichen werden 8. Der Text ist länger geworden. [KAFFEE packen](?mode=text&td=packen&tx=KAFFEE)

Normale Wörter haben wenige gleiche Nachbarn. Darum bringt das Verfahren bei ihnen wenig. Lässt man die Zahl 1 weg, wird KAFFEE zu KA2F2E. Das sind wieder 6 Zeichen. [Ohne die Einsen](?mode=text&td=packen&tx=KAFFEE&ts=1)

**Entpacken** geht den Weg zurück: Schreibe jeden Buchstaben so oft hin, wie die Zahl davor sagt. Es entsteht genau der alte Text. Darum heißt das Verfahren **verlustfrei**. [12W3S9W entpacken](?mode=text&td=entpacken&tp=12W3S9W)

Ziffern sind im Text nicht erlaubt. Sonst wüsste man nicht, was Anzahl ist und was zum Text gehört.

## Bilder vergleichen

Hier haben alle Bilder 16 × 16 Pixel in zwei Farben. Ungepackt sind das immer 256 Bits. Ein Lauf braucht die Bits für die Länge und 1 Bit für die Farbe.

**Die Richtung zählt.** Waagerechte und senkrechte Streifen haben gleich viel Schwarz. Zeile für Zeile gelesen, mit 4 Bits für die Länge, ergibt sich:

- Waagerechte Streifen: 16 Läufe, 80 Bits, **31 %**. [Waagerechte Streifen](?mode=motive&mm=quer&md=zeilen&mk=4)
- Senkrechte Streifen: 128 Läufe, 640 Bits, **250 %**. [Senkrechte Streifen](?mode=motive&mm=laengs&md=zeilen&mk=4)

Nicht die Menge an Schwarz zählt. Es zählt, wie oft die Farbe in Leserichtung wechselt. Stelle bei den senkrechten Streifen auch einmal „Spalte für Spalte“ ein.

**Wie viele Bits für die Länge?** Mit wenigen Bits müssen lange Flächen oft geteilt werden. Mit vielen Bits kostet jeder kurze Lauf unnötig viel. Die acht Säulen zeigen alle Möglichkeiten. Der Stern markiert die beste. Beim leeren Blatt sind 8 Bits am besten: ein einziger Lauf zu 9 Bits. [Leeres Blatt](?mode=motive&mm=leer&md=zeilen&mk=8)

## Farben verringern

Jetzt hat jedes Pixel eine von **16 Stufen**, also 4 Bits. Das ganze Bild braucht ungepackt 16 · 16 · 4 = 1024 Bits. Für die Länge gibt es hier 4 Bits.

Fotos haben selten lange Flächen mit genau gleicher Stufe. Beim Foto der Landschaft mit 16 Stufen wird das Bild durch das Packen größer: **122 %**. [Foto mit 16 Stufen](?mode=verlust&vm=foto&vn=16)

Ein Trick hilft: Man fasst benachbarte Stufen zusammen. Dann entstehen längere Läufe, und jede Stufe braucht weniger Bits. Die Kugel im Licht zeigt es:

| Stufen | Bits je Pixel | Läufe | Es bleiben | Fehler bis |
|---|---|---|---|---|
| 16 | 4 | 133 | 104 % | 0 |
| 8 | 3 | 90 | 62 % | 0,5 |
| 4 | 2 | 51 | 30 % | 1,5 |
| 2 | 1 | 27 | 13 % | 3,5 |

„Fehler bis“ ist der größte Abstand zum Original in Stufen. Die Prozente vergleichen immer mit dem ungepackten Original. [Kugel mit 4 Stufen](?mode=verlust&vm=kugel&vn=4)

Das Zusammenfassen lässt sich nicht rückgängig machen. Es heißt **verlustbehaftet**. Das Packen mit Lauflängen danach ist wieder verlustfrei.

## Grenzen und Vertiefung

Gezählt werden nur die Bits für Pixel oder Läufe. Eine echte Datei merkt sich auch Breite, Höhe und die Farben. Das kommt hier nicht dazu.

Echte Dateiformate mischen mehrere Verfahren. **PNG** packt verlustfrei, sucht aber nach wiederholten Stücken und gibt häufigen Werten kurze Codes. **JPEG** ist meist verlustbehaftet und lässt feine Einzelheiten weg. Lauflängen kommen dort höchstens als ein Teilschritt vor.

Ein **Faxgerät** der Gruppe 3 beschreibt jede Zeile als Läufe aus Weiß und Schwarz. Die Farben wechseln immer ab, also muss man sie nicht mitschicken. Außerdem bekommen häufige Längen kurze Codes und seltene Längen lange Codes. Verschieden lange Codes nutzt auch die **Huffman-Codierung**.

### Kann Packen immer helfen?

Nein. Es gibt weniger kurze Bitfolgen als lange. Würde ein verlustfreies Verfahren jede Datei kürzer machen, müssten zwei verschiedene Dateien gepackt gleich aussehen. Dann wüsste man beim Entpacken nicht, welche gemeint war.

### Wann lohnt es sich?

Ein Schwarz-Weiß-Bild mit 7 × 7 Pixeln braucht ungepackt 49 Bits. Ein Lauf braucht hier 3 + 1 = 4 Bits. 12 Läufe sind 48 Bits, das lohnt sich gerade noch. 13 Läufe sind 52 Bits, das ist schon zu viel.

### In Python nachprüfen

Die Funktion `packen` geht den Text Zeichen für Zeichen durch. Passt das Zeichen zum letzten Lauf, wird dessen Anzahl um 1 größer. Sonst beginnt ein neuer Lauf. `entpacken` schreibt jedes Zeichen so oft hin, wie die Anzahl sagt.

```python
def packen(text):
    liste = []
    for zeichen in text:
        if liste and liste[-1][1] == zeichen:
            liste[-1][0] += 1              # Lauf wird länger
        else:
            liste.append([1, zeichen])     # neuer Lauf
    return liste

def entpacken(liste):
    text = ""
    for anzahl, zeichen in liste:
        text += anzahl * zeichen
    return text

gepackt = packen("AAAABBBCCD")
print(gepackt)
print(entpacken(gepackt))

for wort in ["WWWWWWWWBBBWWWWW", "KAFFEE"]:
    kurz = ""
    for anzahl, zeichen in packen(wort):
        kurz += str(anzahl) + zeichen
    print(kurz, len(kurz), "statt", len(wort))
```

```text
[[4, 'A'], [3, 'B'], [2, 'C'], [1, 'D']]
AAAABBBCCD
8W3B5W 6 statt 16
1K1A2F2E 8 statt 6
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Packen macht jede Datei kleiner.“ | Bei vielen kurzen Läufen wird sie größer. |
| „Beim Packen geht immer etwas verloren.“ | Lauflängen sind verlustfrei. |
| „Weniger Schwarz braucht weniger Speicher.“ | Es zählt, wie oft die Farbe wechselt. |
| „Alle schwarzen Pixel sind ein Lauf.“ | Ein Lauf besteht nur aus direkten Nachbarn. |
| „Mehr Bits für die Länge sind immer besser.“ | Bei kurzen Läufen sind sie verschenkt. |
| „Mit 3 Bits geht die Länge bis 7.“ | Gespeichert wird Länge weniger 1, also geht sie bis 8. |
| Die Bits für die Farbe vergessen | Jeder Lauf braucht Länge und Farbe. |

## Aufgaben

Überlege oder rechne zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Wird das Herz durch das Packen kleiner oder größer? Am Zeilenende beginnt ein neuer Lauf. [Zur Aufgabe](?mode=bild&pm=herz&ps=49&_hide=1)

<details><summary>Lösung</summary>

**Größer.** Das Herz hat 17 Läufe zu je 4 Bits, also 68 Bits. Ungepackt sind es 49 Bits. Es bleiben 139 %.

</details>

**2. Leeres Blatt.** Wie viele Läufe hat das leere Blatt, wenn jede Zeile neu beginnt? Wie viele Bits sind das? [Zur Aufgabe](?mode=bild&pm=leer&ps=49&_hide=1)

<details><summary>Lösung</summary>

**7 Läufe**, einer je Zeile. Jeder braucht 4 Bits, zusammen **28 Bits** statt 49.

</details>

**3. Text packen.** Schreibe den Text mit Lauflängen. Wie viele Zeichen sparst du? [Zur Aufgabe](?mode=text&td=packen&tx=BBBBBBOOOOB&_hide=1)

<details><summary>Lösung</summary>

**6B4O1B.** Aus 11 Zeichen werden 6. Du sparst 5. Das letzte B ist ein eigener Lauf.

</details>

**4. Erst vorhersagen.** Wird das Wort TASSE gepackt kürzer oder länger? [Zur Aufgabe](?mode=text&td=packen&tx=TASSE&_hide=1)

<details><summary>Lösung</summary>

**Länger.** Es wird zu 1T1A2S1E. Aus 5 Zeichen werden 8.

</details>

**5. Entpacken.** Schreibe den Text auf. Welcher Buchstabe steht an der 7. Stelle? [Zur Aufgabe](?mode=text&td=entpacken&tp=5M2I7M1A&_hide=1)

<details><summary>Lösung</summary>

MMMMMIIMMMMMMMA. An der 7. Stelle steht ein **I**.

</details>

**6. Rahmen.** Schätze zuerst: Lohnt sich das Packen beim Rahmen? Gelesen wird Zeile für Zeile, mit 4 Bits für die Länge. [Zur Aufgabe](?mode=motive&mm=rahmen&md=zeilen&mk=4&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Es sind 29 Läufe zu je 5 Bits, also 145 statt 256 Bits. Es bleiben 57 %.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** Beim Pfeil darf ein Lauf über das Zeilenende gehen. Wächst oder schrumpft das Bild? [Zur Aufgabe](?mode=bild&pm=pfeil&pe=weiter&ps=49&_hide=1)

<details><summary>Lösung</summary>

Es **wächst**, von 49 auf 60 Bits (15 Läufe, 122 %). Mit neuem Lauf je Zeile wären es 19 Läufe und 76 Bits.

</details>

**8. Erst vorhersagen.** Das Zufallsmuster wird mit 4 Bits für die Länge gepackt. Bleiben mehr oder weniger als 100 %? [Zur Aufgabe](?mode=motive&mm=rausch&md=zeilen&mk=4&_hide=1)

<details><summary>Lösung</summary>

**Viel mehr.** Es sind 109 Läufe zu je 5 Bits, also 545 statt 256 Bits. Das sind 213 %. Im Zufall gibt es wenige lange Läufe.

</details>

**9. Bits für die Länge.** Was ist beim Haus günstiger, 3 oder 8 Bits für die Länge? Begründe zuerst. [Zur Aufgabe](?mode=motive&mm=haus&md=zeilen&mk=8&_hide=1)

<details><summary>Lösung</summary>

**3 Bits.** Damit sind es 57 Läufe zu je 4 Bits, also 228 Bits (89 %). Mit 8 Bits sind es 45 Läufe zu je 9 Bits, also 405 Bits (158 %). Die meisten Läufe sind kurz.

</details>

**10. Ohne die Einsen.** Die Zahl 1 wird weggelassen. Wie lang ist SCHIFFFAHRT gepackt? [Zur Aufgabe](?mode=text&td=packen&tx=SCHIFFFAHRT&ts=1&_hide=1)

<details><summary>Lösung</summary>

**SCHI3FAHRT**, das sind 10 Zeichen statt 11. Mit allen Einsen wären es 18 Zeichen.

</details>

**11. Erst vorhersagen.** Das Foto hat nur noch 4 Stufen. Bleibt gepackt mehr oder weniger als die Hälfte? [Zur Aufgabe](?mode=verlust&vm=foto&vn=4&_hide=1)

<details><summary>Lösung</summary>

**Weniger.** Es sind 70 Läufe zu je 6 Bits, also 420 statt 1024 Bits. Es bleiben 41 %. Dafür weicht die Farbe um bis zu 1,5 Stufen ab.

</details>

**12. Erst vorhersagen.** Lohnt sich beim Sonnenuntergang das Packen schon mit allen 16 Stufen? [Zur Aufgabe](?mode=verlust&vm=abend&vn=16&_hide=1)

<details><summary>Lösung</summary>

**Ja.** Es sind nur 28 Läufe zu je 8 Bits, also 224 statt 1024 Bits. Es bleiben 22 %. Das Bild hat große einfarbige Flächen.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Kleinere Dateien brauchen weniger Speicher und sind schneller verschickt. Lauflängen sind gut, wenn es große gleichfarbige Flächen gibt. Das ist bei Zeichnungen, Symbolen oder beschriebenen Blättern so. Ein Fax nutzt das aus. Auch in Anleitungen zum Stricken oder Sticken zählt man so: „5 rechts, 3 links“.

## Unplugged

**Bilder diktieren:** Zwei Personen sitzen Rücken an Rücken. Eine malt ein Bild in ein Raster aus 7 × 7 Kästchen. Dann nennt sie nur die Läufe, Zeile für Zeile. Die andere malt mit. Vergleicht am Ende beide Bilder. Probiert danach ein Schachbrett. Was fällt beim Diktieren auf?

**Perlenkette:** Legt eine Kette aus zwei Farben. Schreibt sie als Läufe auf. Eine andere Gruppe legt die Kette nach dem Zettel nach. Welche Kette hat den kürzesten Zettel?

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 5 bis 10. Bild packen und Text packen passen ab Klasse 5. Bit-Rechnungen, Bits für die Länge und das Verringern der Farben eignen sich eher ab Klasse 7. Die Vertiefung passt auch für ältere Gruppen.

**Lernziele:**

1. Ein Bild oder einen Text als Läufe schreiben und wieder entpacken.
2. Ausrechnen, wie viel Prozent der Größe nach dem Packen übrig bleiben.
3. Begründen, bei welchen Bildern Lauflängen nichts nützen oder sogar schaden.
4. Verlustfreie und verlustbehaftete Kompression unterscheiden.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (15 min): Bilder diktieren.
2. Bild packen (20 min): Ansicht „Bild packen“, Aufgaben 1, 2 und 7.
3. Text packen (15 min): Aufgaben 3 bis 5 und 10.
4. Bilder vergleichen (20 min): erst vermuten, dann Aufgaben 6, 8 und 9.
5. Farben verringern und Abschluss (20 min): Aufgaben 11 und 12, Unterschied verlustfrei und verlustbehaftet.

**Differenzierung:** Wer wenig Vorwissen hat, zählt nur Läufe und Zeichen und bleibt beim Grundniveau (Aufgaben 1 bis 6). Schnelle Gruppen rechnen aus, bis zu wie vielen Läufen sich das Packen lohnt. Sie begründen, warum kein verlustfreies Verfahren jede Datei verkleinert.

**Typische Schwierigkeiten:** Gleiche Werte, die nicht nebeneinander stehen, werden zusammengezählt. Die Bits für die Farbe werden vergessen. „Es bleiben 36 %“ wird als „36 % gespart“ gelesen. Viele erwarten, dass Packen immer hilft. Das Verringern der Farben wird mit dem Packen verwechselt.
