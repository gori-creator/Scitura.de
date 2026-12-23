---
description: "Zeichnungen aus Objekten mit Attributen ändern, Vektor- und Rastergrafik vergrößern, Pixel und Kantenglättung verstehen und Dateigrößen vergleichen."
---

## Zwei Wege, ein Bild zu speichern

Du willst ein Haus zeichnen und speichern. Dafür gibt es zwei Wege.

- **Rastergrafik:** Das Bild wird in viele kleine Kästchen geteilt. Ein Kästchen heißt **Pixel**. Für jeden Pixel wird eine Farbe gespeichert.
- **Vektorgrafik:** Gespeichert wird eine Liste: „ein Kreis, hier, so groß, gelb“. Das Bild wird erst beim Anzeigen gezeichnet.

Jedes Ding in der Liste heißt **Objekt**, zum Beispiel die Sonne. Die Sorte heißt **Klasse**, zum Beispiel KREIS oder RECHTECK. Eine Eigenschaft wie „radius“ heißt **Attribut**. Die Zahl oder das Wort dazu heißt **Attributwert**.

Man schreibt das kurz mit einem Punkt: **kreis1.radius = 4**. Lies: Beim Objekt kreis1 hat das Attribut radius den Wert 4.

Ein **Zeichenprogramm** arbeitet meist mit Vektorgrafik. Ein **Malprogramm** arbeitet meist mit Rastergrafik. Eine typische Dateiart für Vektorgrafik ist **SVG**. **PNG** und **JPEG** sind Dateiarten für Rastergrafik. Wie Pixel und Farben funktionieren, zeigt [Pixel, Auflösung und Farben](../pixel-aufloesung-farben/). Mehr über Klassen steht bei [Objekte und Klassen](../../algorithmen-programmierung/objekte-klassen/).

[Haus ändern](?mode=objekte&ov=haus&os=3) · [Boot vergrößern](?mode=zoom&ov=boot&ob=k1s4201r10hw75l1e2eg6d1f39b0d266781r25fk43&zr=32&zf=1) · [Kreis rastern](?mode=raster&rf=kreis&rn=8&rx=2&ry=2) · [Speicher vergleichen](?mode=groesse&gm=schild&gw=1000) · [Üben](?mode=ueben&qn=1)

## Die fünf Ansichten

- **Objekte und Attribute:** Wähle eine „Vorlage“. Tippe ein Objekt an und ändere seine Werte mit − und +. „Nächstes Objekt“ wählt weiter, „nach vorn“ holt ein Objekt nach vorn. Bei „Klasse für ein neues Objekt“ suchst du eine Klasse aus, dann „Objekt hinzufügen“. „Objekt löschen“ und „Vorlage zurückholen“ machen Änderungen rückgängig oder entfernen etwas.
- **Vergrößern:** Dieselbe Zeichnung steht zweimal da. Wähle die „Vergrößerung“ und die „Pixel der Rastergrafik“. Tippe eine Stelle an, um sie in die Mitte zu holen.
- **Rasterisierung:** Wähle eine „Figur“ und die „Pixel je Reihe“. Schalte die „Kantenglättung“ ein. Tippe einen Pixel an oder stelle „Spalte“ und „Zeile“ ein.
- **Speicherbedarf:** Wähle ein „Motiv“ und die „Bildbreite in Pixeln“.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Objekte und Attribute

Die Zeichenfläche ist 32 Einheiten breit und 24 Einheiten hoch. Der Punkt (0 | 0) liegt **oben links**. x zählt nach rechts. **y zählt nach unten.** So ist es bei Bildschirmen und in SVG üblich. In Mathe zeigt die y-Achse dagegen nach oben.

| Klasse | Attribute | Bedeutung |
|---|---|---|
| KREIS | mitteX, mitteY, radius, farbe | Mittelpunkt und Radius |
| RECHTECK | x, y, breite, höhe, farbe | Ecke oben links und Größe |
| DREIECK | x, y, breite, höhe, farbe | Spitze oben in der Mitte eines Rechtecks mit diesen Werten |
| LINIE | startX, startY, endeX, endeY, farbe | zwei Endpunkte, Dicke 1 |

In der Liste stehen kurze Zeichen: x, y, r, b (Breite), h (Höhe), x₂ und y₂. Höchstens 10 Objekte passen auf das Blatt. Der hellblaue Hintergrund zählt nicht als Objekt.

**Die Reihenfolge zählt.** Die Liste geht von hinten nach vorn. Jedes neue Objekt wird über die anderen gemalt. Ein Objekt kann ganz verdeckt sein. Es ist trotzdem gespeichert. [Wo ist die Sonne?](?mode=objekte&ov=haus&ob=k185301r141995d1i6a94&os=1)

Zum ausgewählten Objekt siehst du auch die Zeile der SVG-Datei, zum Beispiel: `<circle cx="28" cy="4" r="2" fill="yellow"/>`.

[Schneemann untersuchen](?mode=objekte&ov=mann&ob=r10kw47l1cf6a6l2kfqa6k1gh500k2ga300r2e2458r3c6818k3gf103k4gj103) · [Leeres Blatt](?mode=objekte&ov=haus&ob=&os=0)

## Vergrößern

Links steht die Vektorgrafik, rechts die Rastergrafik (auf dem Handy untereinander). Am Anfang sehen beide fast gleich aus. Vergrößere beide.

- Die **Vektorgrafik** wird für jede Größe neu berechnet. Die Ränder bleiben glatt.
- Die **Rastergrafik** hat nur die gespeicherten Pixel. Jeder wird zu einem größeren Kästchen. Neue Einzelheiten kommen nicht dazu.

Jeder Pixel bekommt hier die Farbe, die an seiner Mitte liegt. Bei 16 × 12 Pixeln sehen Kreise eckig aus. [Ampel mit 16 × 12 Pixeln](?mode=zoom&ov=ampel&ob=r1fg287r2b1ag8k1g4203k2g9201k3ge204&zr=16&zf=1)

Darunter stehen die Dateigrößen. Die Vektorgrafik braucht so viele Byte, wie ihr SVG-Text Zeichen hat. Die Rastergrafik braucht 3 Byte je Pixel. Beim Boot sind das 343 Byte gegen 2,3 kB (bei 32 × 24 Pixeln). 1 kB sind hier 1000 Byte.

## Rasterisierung

Ein Bildschirm kann nur Pixel zeigen. Darum muss auch eine Vektorgrafik in Pixel umgerechnet werden. Das heißt **Rasterisierung**.

**Ohne Kantenglättung** gilt eine einfache Regel: Ein Pixel wird gefärbt, wenn sein **Mittelpunkt** in der Figur oder auf dem Rand liegt. Sonst bleibt er weiß. Am Rand entstehen Stufen wie bei einer Treppe. [Kreis in 8 × 8 Pixeln](?mode=raster&rf=kreis&rn=8&rx=2&ry=2)

Beim Kreis in 8 × 8 Pixeln werden 32 Pixel gefärbt. Die Kreisfläche ist etwa 35,5 Kästchen groß.

**Mit Kantenglättung** prüft der Computer jeden Pixel an 16 Messpunkten. Liegen 8 davon in der Figur, bekommt der Pixel 50 % Farbe. Es entsteht eine **Mischfarbe** aus Blau und Weiß. Die Stufen fallen dann weniger auf. Schärfer wird das Bild dadurch nicht. [Kreis mit Kantenglättung](?mode=raster&rf=kreis&rn=8&ra=1&rx=2&ry=2)

Beim schrägen Balken sieht man die Stufen besonders gut. [Balken ohne Glättung](?mode=raster&rf=balken&rn=16&rx=8&ry=10) · [Balken mit Glättung](?mode=raster&rf=balken&rn=16&ra=1&rx=8&ry=10)

Je mehr Pixel je Reihe, desto feiner sind die Stufen. [Kreis mit 32 Pixeln je Reihe](?mode=raster&rf=kreis&rn=32&rx=16&ry=3)

## Speicherbedarf

Hier vergleichst du drei Motive. Die Bildhöhe ist immer drei Viertel der Breite.

- **Rastergrafik:** Breite mal Höhe mal 3 Byte. Bei 1000 × 750 Pixeln sind das 2 250 000 Byte, also 2,25 MB. Das Motiv spielt dabei keine Rolle.
- **Vektorgrafik:** Zahl der Objekte mal rund 50 Byte. Die Bildbreite spielt keine Rolle. Die Objektzahlen sind grobe Schätzwerte.

| Motiv | Objekte (geschätzt) | Vektorgrafik |
|---|---|---|
| Schild oder Logo | 10 | 500 Byte |
| Stadtplan | 2000 | 100 kB |
| Foto | 1 000 000 | 50 MB |

Die Vektorgrafik ist also nicht immer kleiner. Bei einem Foto ändert sich die Farbe fast überall ein wenig. Dafür bräuchte man sehr viele kleine Flächen. [Schild](?mode=groesse&gm=schild&gw=1000) · [Foto](?mode=groesse&gm=foto&gw=1000)

Doppelt so breit und doppelt so hoch heißt: viermal so viele Pixel. Mehr dazu steht bei [Bit, Byte und Datenmengen](../datenmengen/).

## Grenzen und Vertiefung

Die Größen der Rastergrafik gelten **ohne Kompression**. PNG und JPEG speichern Bilder meist viel kleiner. Wie Packen geht, zeigt [Kompression mit Lauflängen](../kompression-mit-lauflaengen/).

Echte SVG-Dateien haben einen längeren Anfang. Sie kennen auch Kurven und Text. Echte Programme glätten oft genauer als mit 4 × 4 Messpunkten. Manche Programme zeigen vergrößerte Pixelbilder unscharf statt als Kästchen. Einzelheiten kommen auch dann nicht dazu.

### Von Pixeln zurück zu Objekten

Aus einer Rastergrafik wieder Objekte zu machen heißt **Vektorisieren**. Das Programm muss raten, welche Pixel zusammen eine Form sind. Das gelingt bei einfachen Zeichnungen besser als bei Fotos.

### Für Ältere: In Python nachprüfen

Das Programm rastert den Kreis im Raster 8 × 8 mit der Mittelpunkt-Regel. Der Mittelpunkt ist (4 | 4), der Radius 3,36. Für jeden Pixel prüft es, ob seine Mitte höchstens so weit entfernt ist. Dazu vergleicht es das Quadrat des Abstands mit dem Quadrat des Radius.

```python
n = 8
mitte_x = 4
mitte_y = 4
radius = 3.36

gefaerbt = 0
for zeile in range(n):
    text = ""
    for spalte in range(n):
        dx = spalte + 0.5 - mitte_x    # Abstand der Pixelmitte
        dy = zeile + 0.5 - mitte_y
        if dx * dx + dy * dy <= radius * radius:
            text = text + "#"
            gefaerbt += 1
        else:
            text = text + "."
    print(text)
print(gefaerbt, "Pixel")
```

```text
........
..####..
.######.
.######.
.######.
.######.
..####..
........
32 Pixel
```

Das sind dieselben 32 Pixel wie in der Simulation. Ändere `n`, `mitte_x`, `mitte_y` und `radius` zusammen, um ein feineres Raster zu testen.

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Jedes Bild am Computer besteht nur aus Pixeln.“ | Eine Vektorgrafik speichert Objekte. |
| „Eine Vektorgrafik hat auf dem Bildschirm keine Pixel.“ | Zum Anzeigen wird sie gerastert. |
| „Beim Vergrößern sieht man im Pixelbild mehr.“ | Die Pixel werden nur größer. |
| „Kantenglättung macht das Bild schärfer.“ | Sie mischt Farben am Rand. |
| „Eine Vektorgrafik ist immer kleiner.“ | Bei Fotos ist sie viel größer. |
| „Ein verdecktes Objekt ist gelöscht.“ | Es ist noch gespeichert. |
| Klasse und Objekt verwechseln | KREIS ist die Klasse, kreis1 ist ein Objekt. |
| „Größeres y liegt weiter oben.“ | In dieser Zeichnung liegt es weiter unten. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“. Für die Zeichenaufgaben brauchst du Karopapier: 32 Kästchen breit, 24 Kästchen hoch, Null oben links.

**Grundniveau**

**1. Erst vorhersagen.** Die Sonne beim Boot wird 8-fach vergrößert. Wie sieht ihr Rand links aus, wie rechts? [Zur Aufgabe](?mode=zoom&ov=boot&ob=k1s4201r10hw75l1e2eg6d1f39b0d266781r25fk43&zr=64&zf=8&zc=q4&_hide=1)

<details><summary>Lösung</summary>

Bei der **Vektorgrafik** bleibt der Rand ein glatter Bogen. Bei der **Rastergrafik** wird er zu einer Treppe aus Kästchen. Auf dem Handy steht die Vektorgrafik oben und die Rastergrafik unten.

</details>

**2. Zeichne nach den Werten.** Zeichne auf Karopapier, was die Liste beschreibt. Was stellt das Bild dar? [Zur Aufgabe](?mode=objekte&ov=haus&ob=r1acc82d186g63&os=0&_hide=1)

<details><summary>Lösung</summary>

Ein **Haus**. rechteck1 ist orange: Ecke bei (10 | 12), 12 breit, 8 hoch. dreieck1 ist rot: Die Spitze liegt bei (16 | 6), unten reicht es von (8 | 12) bis (24 | 12).

</details>

**3. Zeichne ein Schild.** Zeichne die drei Objekte in der Reihenfolge der Liste. Welches liegt ganz vorn? [Zur Aufgabe](?mode=objekte&ov=haus&ob=r164kg5k1gc600r2cb823&os=0&_hide=1)

<details><summary>Lösung</summary>

Ein blaues Rechteck, darauf ein weißer Kreis mit Mittelpunkt (16 | 12) und Radius 6, darauf ein roter Balken. Ganz vorn liegt **rechteck2**, denn es steht zuletzt in der Liste.

</details>

**4. Erst vorhersagen.** Wie viele Pixel werden beim Kreis in 6 × 6 Pixeln gefärbt? Die Punkte in den Kästchen sind die Pixelmitten. [Zur Aufgabe](?mode=raster&rf=kreis&rn=6&rx=2&ry=2&_hide=1)

<details><summary>Lösung</summary>

**16 Pixel.** Es sind die 16 Kästchen in der Mitte (4 × 4). Die Mitten der äußeren Kästchen liegen außerhalb des Kreises.

</details>

**5. Erst vorhersagen.** Ein Schild soll 1000 Pixel breit sein. Welche Datei ist kleiner? Schätze auch, wie viel kleiner. [Zur Aufgabe](?mode=groesse&gm=schild&gw=1000&_hide=1)

<details><summary>Lösung</summary>

Die **Vektorgrafik** mit 500 Byte. Die Rastergrafik braucht 2,25 MB. Das ist 4500-mal so viel.

</details>

**6. Foto.** Wie ist es bei einem Foto mit 1000 Pixeln Breite? Begründe zuerst. [Zur Aufgabe](?mode=groesse&gm=foto&gw=1000&_hide=1)

<details><summary>Lösung</summary>

Jetzt ist die **Rastergrafik** kleiner: 2,25 MB gegen 50 MB. Für ein Foto bräuchte man rund eine Million kleine Flächen.

</details>

**Erhöhtes Niveau**

**7. Verstecktes Objekt.** Zeichne nach den Werten. Eines der Objekte sieht man am Ende nicht. Welches? [Zur Aufgabe](?mode=objekte&ov=haus&ob=k1gc301r1a6cc4l14ksk8&os=0&_hide=1)

<details><summary>Lösung</summary>

**kreis1.** Er reicht von x = 13 bis 19 und von y = 9 bis 15. Das grüne rechteck1 reicht von 10 bis 22 und von 6 bis 18. Es wird später gezeichnet und deckt den Kreis ganz zu.

</details>

**8. Erst vorhersagen.** Die Ampel wird mit nur 16 × 12 Pixeln gespeichert. Sehen alle drei Lampen gleich aus? [Zur Aufgabe](?mode=zoom&ov=ampel&ob=r1fg287r2b1ag8k1g4203k2g9201k3ge204&zr=16&zf=1&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Die rote und die grüne Lampe werden Quadrate aus 2 × 2 Pixeln. Die gelbe Lampe wird nur 2 Pixel breit und 1 Pixel hoch. Nur diese beiden Pixelmitten liegen im Kreis.

</details>

**9. Rechne zuerst.** Die Rastergrafik des Hauses hat 64 × 48 Pixel zu je 3 Byte. Wie viele Byte sind das? Ist die Vektorgrafik kleiner? [Zur Aufgabe](?mode=zoom&ov=haus&ob=r10iw64k1r5301r27aea2d154i63r39e466r4gc345&zr=64&zf=1&_hide=1)

<details><summary>Lösung</summary>

64 · 48 · 3 = **9216 Byte**, also 9,22 kB. Die Vektorgrafik braucht nur 348 Byte. Sie ist viel kleiner.

</details>

**10. Erst vorhersagen.** Der Balken wird mit Kantenglättung in 16 × 16 Pixel gerastert. Ohne Glättung wären 46 Pixel gefärbt. Haben mit Glättung mehr oder weniger Pixel Farbe? [Zur Aufgabe](?mode=raster&rf=balken&rn=16&ra=1&rx=8&ry=10&_hide=1)

<details><summary>Lösung</summary>

**Mehr.** 24 Pixel sind ganz gefärbt, 42 haben eine Mischfarbe. Zusammen sind es 66. Auch Pixel, die der Rand nur streift, bekommen etwas Farbe.

</details>

**11. Eckpixel.** Kreis in 8 × 8, Spalte 2, Zeile 2. Wird er ohne Glättung gefärbt? Wie viel Farbe bekommt er mit Glättung? Schätze zuerst. [Zur Aufgabe](?mode=raster&rf=kreis&rn=8&ra=1&rx=2&ry=2&_hide=1)

<details><summary>Lösung</summary>

Ohne Glättung bleibt er **weiß**, denn seine Mitte liegt außerhalb. Mit Glättung liegen 4 von 16 Messpunkten im Kreis. Er bekommt **25 %** Farbe.

</details>

**12. Erst vorhersagen.** Ein Stadtplan ist nur 200 Pixel breit. Welche Datei ist kleiner? [Zur Aufgabe](?mode=groesse&gm=plan&gw=200&_hide=1)

<details><summary>Lösung</summary>

Knapp die **Rastergrafik**: 90 kB gegen 100 kB. Bei großen Bildern dreht sich das um. Bei 1000 Pixeln Breite braucht die Rastergrafik 2,25 MB.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Logos, Schilder, Schriften und Karten werden oft als Vektorgrafik gezeichnet. Dann passt eine Datei zum kleinen Aufkleber und zum großen Plakat. Auch ein Schneideplotter braucht Umrisse, keine Pixel. Fotos kommen aus der Kamera als Rastergrafik. Wer sie bearbeitet, ändert Pixel.

## Unplugged

**Bild diktieren:** Zwei Personen sitzen Rücken an Rücken. Eine zeichnet ein Bild aus Kreisen, Rechtecken, Dreiecken und Linien. Sie nennt nur Klasse und Attributwerte. Die andere zeichnet auf Karopapier mit. Vergleicht am Ende. Tauscht dann die Reihenfolge zweier Objekte. Was ändert sich?

**Raster-Bilder:** Zeichne einen großen Kreis auf Karopapier. Male jedes Kästchen aus, dessen Mitte im Kreis liegt. Vergleiche mit den Nachbarn. Probiert dann kleinere Kästchen.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 5 bis 10. Objekte, Attribute und Vergrößern passen ab Klasse 5. Rasterisierung mit Kantenglättung und Speicherrechnungen eignen sich eher ab Klasse 7. Das Python-Programm passt für ältere Gruppen.

**Lernziele:**

1. Eine Zeichnung als Objekte mit Attributen und Attributwerten beschreiben und Werte gezielt ändern.
2. Erklären, warum die Reihenfolge der Objekte bestimmt, was vorn liegt.
3. Vektor- und Rastergrafik beim Vergrößern vergleichen und den Unterschied begründen.
4. Beschreiben, wie aus einem Objekt Pixel werden und was Kantenglättung tut.
5. Für einen Zweck die passende Grafikart wählen und den Speicherbedarf vergleichen.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (15 min): Bild diktieren.
2. Objekte und Attribute (25 min): am Haus ändern, Aufgaben 2, 3 und 7.
3. Vergrößern (15 min): erst vermuten, dann Aufgaben 1, 8 und 9.
4. Rasterisierung (20 min): Aufgaben 4, 10 und 11.
5. Speicherbedarf und Abschluss (15 min): Aufgaben 5, 6 und 12, Grafikart zum Zweck wählen.

**Differenzierung:** Wer wenig Vorwissen hat, zeichnet nach Werten und vergrößert (Aufgaben 1 bis 3, 5 und 6). Schnelle Gruppen rechnen Dateigrößen selbst nach und suchen ein Motiv, bei dem sich die kleinere Datei mit der Bildbreite ändert.

**Typische Schwierigkeiten:** Klasse und Objekt werden verwechselt. y wird wie in Mathe nach oben gezählt. Ein verdecktes Objekt gilt als gelöscht. Beim Rastern wird jedes berührte Kästchen gefärbt statt nach der Mitte zu entscheiden. Aus einem Beispiel wird geschlossen, Vektorgrafik sei immer kleiner.
