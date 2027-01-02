---
description: "Modelle aus Quader, Zylinder und Kugel bauen, als Netz aus Dreiecken ansehen und in Schichten für den 3D-Druck zerlegen. Mit Aufgaben auf zwei Niveaus."
---

## Wie kommt ein Becher aus dem Computer auf den Tisch?

Du hast eine Idee: ein Halter für dein Handy oder ein Anhänger mit Loch. Ein 3D-Drucker kann so etwas herstellen. Aber er versteht keine Zeichnung auf Papier. Er braucht ein **Modell** im Computer.

Schwierige Formen baust du aus einfachen. Du hast drei **Grundkörper**: Quader, Zylinder und Kugel. Du kannst sie zusammenkleben, einen aus einem anderen herausnehmen oder nur das behalten, was beide gemeinsam haben. So entstehen sehr viele Formen.

[Bauen](?mode=bauen&bm=wuerfel&bs=2) · [Dreiecksnetz](?mode=netz&nk=kugel&nn=12) · [Schichten](?mode=schichten&bm=bruecke&sh=0.2&sn=40&sf=20) · [Üben](?mode=ueben&qn=1)

## Die vier Ansichten

- **Bauen:** Wähle bei „Vorlage“ ein Modell. Tippe einen Schritt an und ändere Form, Verknüpfung, Lage und Maße. „Körper hinzufügen“ setzt einen neuen dazu. Zieh am Modell, um es zu drehen.
- **Dreiecksnetz:** Wähle „Körper“ und „Teile rundherum“. Du siehst Dreiecke, Ecken, Rauminhalt und Dateigröße.
- **Schichten:** Wähle die „Schichthöhe“ und schiebe „Gedruckt“ von 0 bis 100 %. Du siehst den Schnitt von oben und von vorn.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Bauen

Alle Maße sind in **Millimetern**. Jeder Körper bekommt eine **Lage** und drei **Maße**:

- **x** zeigt nach rechts, **y** nach hinten, **z** nach oben.
- x und y nennen die **Mitte** des Körpers, z nennt seine **Unterkante**.
- Breite, Tiefe und Höhe sind die Maße. Ungleiche Breite und Tiefe machen aus einem Kreis eine Ellipse.
- Das **Druckbett** liegt bei z = 0. Ein Körper mit z unter 0 würde darunter liegen.

Die Körper werden **nacheinander** verknüpft. Es gibt drei Verknüpfungen:

| Zeichen | Name | Was passiert |
|---|---|---|
| + | Vereinigen | Das neue Material kommt dazu. |
| − | Abziehen | Alles, was im neuen Körper liegt, wird entfernt. |
| ∩ | Schneiden | Es bleibt nur, was schon da war und auch im neuen Körper liegt. |

Der erste Körper wird immer hinzugefügt. Der Würfel mit Loch zeigt das: Ein Quader von 40 × 40 × 40 mm hat 64 cm³. Du ziehst einen Quader von 20 × 20 × 44 mm ab. Er ragt oben und unten je 2 mm heraus, damit das Loch sicher ganz durchgeht. Es bleiben **48 cm³**.

### Die Reihenfolge zählt: die Tasse

| Schritt | Was passiert | Rauminhalt danach |
|---|---|---|
| 1: + Zylinder (44 mm breit, 50 mm hoch) | der Becher, noch massiv | 76,0 cm³ |
| 2: + Quader | der Henkel wird angebaut | 79,9 cm³ |
| 3: − Quader | das Loch im Henkel | 78,6 cm³ |
| 4: − Zylinder (36 mm breit, ab z = 4) | der Becher wird ausgehöhlt | 31,8 cm³ |

Der Henkel reicht ein Stück in den Becher hinein. Weil das Aushöhlen **zuletzt** kommt, wird dieses Stück mit weggenommen. Kommt der Henkel erst danach, ragt er in die Tasse. Die Simulation zeigt das mit einem längeren Henkel: In der falschen Reihenfolge bleiben 35,6 cm³, in der richtigen 31,8 cm³.

[Tasse Schritt für Schritt](?mode=bauen&bm=tasse&bs=1&bh=1) · [Falsche Reihenfolge](?mode=bauen&bm=tasse&bd=z%2B0,0,0,44,44,50;z-0,0,4,36,36,48;q%2B20,0,10,36,8,30;q-27,0,17,10,12,16&bs=3&va=20&vh=55) · [Spielwürfel abrunden](?mode=bauen&bm=spielwuerfel&bs=2&bh=1)

Beim Spielwürfel schneidest du einen Würfel mit einer etwas größeren Kugel. Die Ecken ragen aus der Kugel heraus und fallen weg: aus 64,0 cm³ werden 61,4 cm³.

## Dreiecksnetz

Der Computer speichert Rundes oft als **Netz** aus vielen kleinen, ebenen **Dreiecken**. Jedes Dreieck hat drei Ecken. Eine Kugel wird also nie wirklich rund.

Alle drei Körper in dieser Ansicht sind 40 mm breit und hoch.

- **Würfel:** 12 Dreiecke, 8 Ecken. Er passt genau.
- **Zylinder mit n Seiten:** 4n − 4 Dreiecke. Bei 12 Seiten sind das 44 Dreiecke und 24 Ecken.
- **Kugel mit n Teilen:** n/2 Ringe von unten nach oben. Bei 12 Teilen sind das 120 Dreiecke und 62 Ecken.

Die Ecken liegen auf der Kugel, die ebenen Dreiecke dazwischen etwas innen. Deshalb ist das Netz immer **kleiner** als die echte Kugel:

| Kugel aus | Dreiecke | fehlender Rauminhalt | Datei |
|---|---|---|---|
| 6 Teilen | 24 | 38,0 % | 1,3 kB |
| 12 Teilen | 120 | 10,9 % | 6,1 kB |
| 24 Teilen | 528 | 2,8 % | 26,5 kB |
| 48 Teilen | 2208 | 0,7 % | 110,5 kB |

**Mehr Dreiecke** heißt: genauer, aber größere Datei. Als Beispiel dient das binäre **STL-Format**. Es hat 84 Byte Kopf und 50 Byte je Dreieck: 84 + 50 · 120 = **6084 Byte**. Mehr zu Dateigrößen bei [Bit, Byte und Datenmengen](../../daten-und-codierung/datenmengen/).

Ein Netz muss **geschlossen** sein, man sagt auch **wasserdicht**. Dann gehört jede Kante zu genau zwei Dreiecken. Fehlt ein Dreieck, sind 3 Kanten offen. Dann ist nicht mehr klar, was innen und was außen ist.

[Grobe Kugel](?mode=netz&nk=kugel&nn=6) · [Feine Kugel](?mode=netz&nk=kugel&nn=32) · [Zylinder mit 12 Seiten](?mode=netz&nk=zylinder&nn=12) · [Netz mit Loch](?mode=netz&nk=zylinder&nn=12&nl=1)

Ein Netz aus Dreiecken beschreibt nur die Oberfläche. Anders arbeiten Bilder aus Punkten oder aus Linien: [Pixel, Auflösung und Farben](../../daten-und-codierung/pixel-aufloesung-farben/) und [Vektor- und Rastergrafik](../../daten-und-codierung/vektorgrafik-und-rastergrafik/).

## Schichten

Ein 3D-Drucker mit Kunststofffaden baut **von unten nach oben**. Ein Programm, oft „Slicer“ genannt, zerlegt das Modell dafür in flache **Schichten**.

**Zahl der Schichten = Höhe : Schichthöhe**, aufgerundet. Ein Würfel von 40 mm Höhe hat bei 0,2 mm Schichthöhe **200 Schichten**.

Üblich sind 0,1 bis 0,3 mm. Die groben Werte ab 1 mm gibt es hier nur, damit du die **Treppenstufen** siehst. Schräge und runde Flächen werden zu Stufen. Dünnere Schichten glätten sie, aber der Druck dauert länger.

Ein Drucker kann nicht frei in die Luft drucken. Was überhängt, braucht **Stützen**, die man später abbricht. Hier gilt vereinfacht: Unterseiten, die flacher als 45° liegen, brauchen Stützen.

Gefüllt wird das Innere nur teilweise (**Füllung**, zum Beispiel 20 %). Die Simulation schätzt Material und Zeit so:

- Kunststoff = Rauminhalt · Füllung. Stützen sind locker, mit 20 % gerechnet.
- Zeit = Kunststoff : (0,4 mm Bahnbreite · Schichthöhe · 50 mm je Sekunde).

Das sind **angenommene Werte** ohne Leerfahrten, ohne getrennt gerechnete Außenwände und ohne Aufheizen. Wirkliche Zeiten können deutlich abweichen.

| Vorlage bei 0,2 mm und 20 % | Schichten | Kunststoff | Stützen | Zeit etwa |
|---|---|---|---|---|
| Schlüsselanhänger | 20 | 0,9 cm³ | keine | 4 min |
| Spielfigur | 260 | 3,8 cm³ | 0,1 cm³ | 16 min |
| Brücke | 160 | 7,5 cm³ | 4,5 cm³ | 50 min |

[Anhänger drucken](?mode=schichten&bm=anhaenger&sh=0.2&sn=100&sf=20) · [Brücke mit Stützen](?mode=schichten&bm=bruecke&sh=0.2&sn=40&sf=20) · [Spielfigur mit groben Schichten](?mode=schichten&bm=figur&sh=2&sn=70&sf=20&va=20&vh=12) · [Brücke voll gefüllt](?mode=schichten&bm=bruecke&sh=0.2&sn=100&sf=100)

## Vergrößern

Was passiert, wenn du **alle** Maße verdoppelst? Der Würfel mit Loch wird 80 mm groß. Sein Rauminhalt wächst von 48 cm³ auf **384 cm³**. Das ist das **8-Fache**, denn 2 · 2 · 2 = 8. Bei gleicher Füllung braucht er also 8-mal so viel Material.

Streckst du nur eine Richtung auf das Doppelte, verdoppelt sich der Rauminhalt nur. Verwechsle das nicht mit der Oberfläche: Sie wächst bei doppelten Maßen auf das 4-Fache. Mehr zum Rauminhalt bei [Volumen von Quadern](../../../mathematik/flaechen-und-koerper/quader-volumen/) und [Prisma und Zylinder](../../../mathematik/flaechen-und-koerper/prisma-und-zylinder/).

[Würfel mit Loch, doppelt so groß](?mode=bauen&bm=wuerfel&bd=q%2B0,0,0,80,80,80;q-0,0,0,40,40,80&bs=1)

## Vom Modell zum Ding

1. **Idee:** Was soll das Teil können?
2. **Messen:** Wie groß muss es sein? Ein Messschieber hilft. Loch und Stift brauchen ein wenig Spiel.
3. **Modellieren:** Aus Grundkörpern bauen, Reihenfolge prüfen.
4. **Netz exportieren:** zum Beispiel als STL-Datei.
5. **In Schichten zerlegen:** Schichthöhe und Füllung wählen, Stützen prüfen.
6. **Drucken:** erst danach entsteht das Ding.

**Fremde Modelle** aus dem Netz sind oft durch Urheberrecht geschützt. Lies die Lizenz, bevor du sie nutzt, änderst oder weitergibst, und nenne die Urheber.

**Sicherheit:** Die Düse eines Druckers ist sehr heiß, nicht anfassen. Auch das Druckbett kann heiß sein. Lüfte den Raum, halte dich nicht lange direkt am laufenden Drucker auf und drucke nur unter Aufsicht einer Lehrkraft.

## Grenzen und Vertiefung

**Kein Ersatz für ein CAD-Programm.** Hier gibt es keine gedrehten Körper (nur stehende Zylinder), keine Abrundungen an Kanten und keine Skizzen. Höchstens acht Körper sind möglich. Rauminhalte entstehen aus einem feinen Raster und sind leicht gerundet. **Zeit ist nur eine Schätzung.** Auch Haftung am Druckbett, Verzug beim Abkühlen und die Wahl des Materials fehlen. **Andere Verfahren:** Es gibt auch Drucker, die flüssiges Harz mit Licht härten, und solche, die Pulver verschmelzen. Sie brauchen teils andere Stützen oder gar keine. Andere Maschinen nehmen Material weg, etwa Fräsen.

### Für Ältere: In Python nachbauen

Das Programm rechnet Dreiecke und Dateigröße eines Prismas, also eines „Zylinders“ mit n Seiten. Dann prüft es, ob ein Punkt im Würfel mit Loch liegt. So testet auch die Simulation, ob ein Punkt im Modell liegt: Sie geht die Schritte der Reihe nach durch.

```python
def prisma(n):
    dreiecke = 4 * n - 4
    byte = 84 + 50 * dreiecke
    return dreiecke, byte

for n in [6, 12, 48]:
    d, b = prisma(n)
    print(n, "Seiten:", d, "Dreiecke,", b, "Byte")

def im_wuerfel_mit_loch(x, y, z):
    block = abs(x) <= 20 and abs(y) <= 20 and 0 <= z <= 40
    loch = abs(x) <= 10 and abs(y) <= 10 and -2 <= z <= 42
    return block and not loch

print(im_wuerfel_mit_loch(0, 0, 20))
print(im_wuerfel_mit_loch(15, 0, 20))
```

```text
6 Seiten: 20 Dreiecke, 1084 Byte
12 Seiten: 44 Dreiecke, 2284 Byte
48 Seiten: 188 Dreiecke, 9484 Byte
False
True
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Ein Loch ist ein Teil, das man ausschneidet und wegwirft.“ | Ein Loch entsteht, indem man einen Körper abzieht. |
| „Die Reihenfolge der Schritte ist egal.“ | Jeder Schritt wirkt nur auf das, was vorher da war. |
| „z ist die Mitte des Körpers.“ | z ist die Unterkante, nur x und y sind die Mitte. |
| „Der Computer speichert eine echte Kugel.“ | Das Netz besteht aus ebenen Dreiecken und ist etwas zu klein. |
| „Doppelte Maße, doppeltes Material.“ | Alle Maße mal 2 ergibt den 8-fachen Rauminhalt. |
| „Ein Drucker druckt jede Form frei in die Luft.“ | Überhänge brauchen Stützen oder eine andere Lage. |
| „Dünne Schichten brauchen mehr Kunststoff.“ | Die Menge bleibt, nur der Druck dauert länger. |

## Aufgaben

Vermute zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vermuten.** Aus einem Würfel wird ein Loch herausgenommen. Wie viele cm³ bleiben? Rechne mit den Maßen der beiden Schritte. [Zur Aufgabe](?mode=bauen&bm=wuerfel&bs=2&_hide=1)

<details><summary>Lösung</summary>

4 · 4 · 4 = 64 cm³. Das Loch geht durch 40 mm Höhe: 2 · 2 · 4 = 16 cm³. Es bleiben **48 cm³**. Die 2 mm, die oben und unten überstehen, zählen nicht.

</details>

**2. Höhe.** Wie hoch ist die Spielfigur insgesamt? Sieh dir Lage und Höhe der Körper an. [Zur Aufgabe](?mode=bauen&bm=figur&bs=3&_hide=1)

<details><summary>Lösung</summary>

Die Kugel beginnt bei z = 28 und ist 24 mm hoch: 28 + 24 = **52 mm**. Sie steckt 4 mm im Hals, der bei z = 32 endet.

</details>

**3. Erst vermuten.** Der Becher ist schon ausgehöhlt. Als dritter Schritt kommt ein Henkel dazu, der bis in den Becher reicht. Was passiert? [Zur Aufgabe](?mode=bauen&bm=tasse&bd=z%2B0,0,0,44,44,50;z-0,0,4,36,36,48;q%2B20,0,10,36,8,30;q-27,0,17,10,12,16&bs=2&bh=1&va=20&vh=55&_hide=1)

<details><summary>Lösung</summary>

**Der Henkel ragt in den Becher.** Wähle Schritt 3, um es zu sehen. Das Aushöhlen wirkt nur auf das, was vorher da war.

</details>

**4. Schichten.** Lies Höhe und Schichthöhe in der Meldung ab. Wie viele Schichten sind es? [Zur Aufgabe](?mode=schichten&bm=anhaenger&sh=0.2&sn=100&sf=20&_hide=1)

<details><summary>Lösung</summary>

4 mm : 0,2 mm = **20 Schichten**.

</details>

**5. Erst vermuten.** Wo braucht die Brücke beim Drucken Stützen? [Zur Aufgabe](?mode=schichten&bm=bruecke&sh=0.2&sn=100&sf=20&_hide=1)

<details><summary>Lösung</summary>

**Unter dem Bogen und unter den überstehenden Enden der Fahrbahn.** Dort ist Luft unter dem Material.

</details>

**Erhöhtes Niveau**

**6. Erst vermuten.** Du verdoppelst alle Maße des Würfels mit Loch. Wie viele cm³ hat er dann, und wie oft passt der alte Rauminhalt hinein? [Zur Aufgabe](?mode=bauen&bm=wuerfel&bs=1&_hide=1)

<details><summary>Lösung</summary>

48 · 8 = **384 cm³**, also 8-mal. [Ansehen](?mode=bauen&bm=wuerfel&bd=q%2B0,0,0,80,80,80;q-0,0,0,40,40,80&bs=1)

</details>

**7. Datei.** Eine Kugel besteht aus 16 Teilen und 8 Ringen. Die Zahl der Dreiecke ist 2 · 16 · 7. Wie groß ist die STL-Datei? [Zur Aufgabe](?mode=netz&nk=kugel&nn=16&_hide=1)

<details><summary>Lösung</summary>

2 · 16 · 7 = 224 Dreiecke. 84 + 50 · 224 = **11 284 Byte**, etwa 11,3 kB.

</details>

**8. Aufrunden.** Die Spielfigur ist 52 mm hoch, eine Schicht 0,3 mm. Wie viele Schichten braucht der Drucker? [Zur Aufgabe](?mode=schichten&bm=figur&sh=0.3&sn=100&sf=20&_hide=1)

<details><summary>Lösung</summary>

52 : 0,3 ≈ 173,3. Man rundet auf, sonst fehlt das oberste Stück: **174 Schichten**.

</details>

**9. Punkt im Modell.** Welche Punkte (x | y | z) liegen im Material der Tasse: (0 | 0 | 2), (0 | 0 | 20), (20 | 0 | 20), (30 | 0 | 20)? [Zur Aufgabe](?mode=bauen&bm=tasse&bs=1&_hide=1)

<details><summary>Lösung</summary>

Im Material liegen **(0 | 0 | 2)** (Boden, er ist 4 mm dick) und **(20 | 0 | 20)** (Wand). (0 | 0 | 20) liegt im hohlen Inneren, (30 | 0 | 20) im Loch des Henkels.

</details>

**10. Stützen sparen.** Wie kannst du die Brücke ohne Stützen drucken? Überlege, in welcher Lage jede Schicht die nächste trägt. [Zur Aufgabe](?mode=schichten&bm=bruecke&sh=0.2&sn=100&sf=20&_hide=1)

<details><summary>Lösung</summary>

**Auf die Seite legen.** Dann sieht jede Schicht gleich aus. Stützen: 0 statt 4,5 cm³, Zeit etwa 31 statt 50 Minuten. [Ansehen](?mode=schichten&bm=bruecke&bd=q%2B0,0,0,70,30,24;q-0,-7,-2,40,20,28;q%2B0,14,0,78,6,24&sh=0.2&sn=60&sf=20&va=20&vh=55)

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Mit solchen Modellen entstehen Ersatzteile, Halterungen, Modelle für den Unterricht, Zahnschienen oder Bauteile in der Technik. Auch Spiele und Filme nutzen Netze aus Dreiecken. Wer versteht, wie ein Modell aufgebaut ist, kann eigene Teile planen und sieht, warum ein Druck misslingt.

## Unplugged

**Bauen aus Knete:** Formt Quader, Zylinder und Kugel. Eine Person sagt Schritt für Schritt „dazu“, „weg“ oder „nur das Gemeinsame“. Die andere baut nach. Vertauscht zwei Schritte und vergleicht.

**Schichten stapeln:** Zeichnet Querschnitte eines Gegenstands auf Karton und klebt sie übereinander. Wo entsteht eine Treppe, wo braucht ihr eine Stütze?

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 7 bis 10. Vorwissen: Koordinaten mit positiven und negativen Zahlen. **Lernziele:** Gegenstände in Grundkörper zerlegen. Körper über Lage und Maße platzieren. Erklären, warum die Reihenfolge zählt. Rundes als Dreiecksnetz beschreiben. Schichten, Stützen, Material und Zeit deuten.

**Stundenverlauf (Entwurf, 90 Minuten):** (1) Einstieg (10 min): Wie kommt ein Becher vom Bildschirm auf den Tisch? (2) Bauen (30 min): Würfel, Tasse, Aufgaben 1 bis 3. (3) Netz (15 min): Aufgabe 7. (4) Schichten (25 min): Aufgaben 4, 5, 10. (5) Gespräch (10 min): Vergrößern, Urheberrecht, Sicherheit.

**Differenzierung:** Mit wenig Vorwissen reichen Bauen und die Aufgaben 1 bis 5. Schnelle Gruppen bearbeiten 6 bis 10 oder entwerfen ein eigenes Teil und teilen den Link. **Typische Schwierigkeiten:** z wird als Mitte gedeutet. Ein abgezogener Körper wird zu kurz gewählt und hinterlässt eine dünne Haut. Verdoppeln wird als doppeltes Material gedeutet. **Hinweis zum Modell (Entwurf):** Die Maße sind erfunden. Zeit und Material sind grobe Schätzungen.
