---
description: "Wie viel Speicher brauchen Texte, Bilder, Töne und Videos? Bit und Byte, kB und KiB, Größen ordnen, Übertragungsdauer berechnen und Aufgaben zum Selbstrechnen."
---

## Alles besteht aus Bits

Ein Foto, ein Lied, eine Nachricht: Im Computer ist das alles eine lange Folge aus Nullen und Einsen. Eine einzelne Null oder Eins heißt **Bit**. Acht Bit zusammen heißen **Byte**. Mit 8 Bit lassen sich 2⁸ = 256 verschiedene Werte darstellen.

Eine **Datenmenge** sagt nur, **wie viele** Byte etwas braucht. Sie sagt nicht, was diese Byte bedeuten. Wie man Zahlen mit Nullen und Einsen schreibt, übst du bei den [Binärzahlen](../binaerzahlen/). Du brauchst hier vor allem Malnehmen und Teilen.

[Speicherbedarf](?mode=bedarf&me=bild) · [Einheiten](?mode=einheiten) · [Ordnen](?mode=ordnen&on=1) · [Übertragung](?mode=dauer) · [Speicher füllen](?mode=voll&vs=stick&vc=0.0.0.0) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Speicherbedarf:** Wähle bei „Was wird gespeichert?“ Text, Bild, Ton oder Video. Stelle die Werte ein und lies den „Rechenweg“. Tippst du einen Faktor an, verdoppelt er sich. „Verdoppeln zurücknehmen“ macht das rückgängig. „Komprimiert vergleichen“ zeigt, wie klein die Datei etwa werden kann.
- **Einheiten:** Stelle „Zahl“ und „Einheit“ ein. Du siehst dieselbe Menge in allen Einheiten, links in Schritten von 1000, rechts in Schritten von 1024. Tippst du eine Einheit an, bleibt die Zahl und die Einheit wechselt. Willst du umrechnen, lies einfach die anderen Felder ab. Der Knopf „Andere Leiter“ wechselt zur Partner-Einheit auf der anderen Seite, etwa von GB zu GiB.
- **Ordnen:** Tippe sechs Dateien an, die kleinste zuerst. Eine Achse zeigt, wie weit sie auseinander liegen. Mit „Neue Dateien“ kommt die nächste „Runde“, mit „Von vorn“ beginnst du neu.
- **Übertragung:** Wähle „Datei“ und „Verbindung“. Schätze zuerst, wie lange es dauert. Dann drückst du „Abspielen“ und siehst den Wettlauf im Zeitraffer. „Zum Ende“ springt ans Ziel, „Von vorn“ beginnt neu.
- **Speicher füllen:** Wähle unter „Speicher“ ein Gerät. Mit den Knöpfen + und − lädst du Bücher, Lieder, Fotos und Filme. „Alles löschen“ leert das Gerät.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage bei „Deine Antwort“ eine Zahl ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Bit, Byte und die großen Einheiten

Kurz schreibt man **B** für Byte und **b** für Bit. Deshalb steht in „MB“ ein großes B und in „Mbit/s“ das Wort Bit. Für große Mengen gibt es Vorsätze: **k** (Kilo), **M** (Mega), **G** (Giga) und **T** (Tera). Jeder Schritt ist 1000-mal so groß. Daneben gibt es Einheiten mit einem kleinen i: KiB (Kibibyte), MiB (Mebibyte), GiB (Gibibyte) und TiB (Tebibyte). Sie rechnen mit **1024**, denn 1024 ist 2¹⁰ und passt gut zu Bits.

| Schritte von 1000 | So viele Byte | Schritte von 1024 | So viele Byte | 1024er-Einheit größer um |
|---|---|---|---|---|
| 1 kB | 1000 | 1 KiB | 1024 | 2,4 % |
| 1 MB | 1 000 000 | 1 MiB | 1 048 576 | 4,9 % |
| 1 GB | 1 000 000 000 | 1 GiB | 1 073 741 824 | 7,4 % |
| 1 TB | 1 000 000 000 000 | 1 TiB | 1 099 511 627 776 | 10,0 % |

Je größer die Einheit ist, desto größer wird der Unterschied. [1 KiB ansehen](?mode=einheiten&ev=1&eu=KiB) · [1 TB ansehen](?mode=einheiten&ev=1&eu=TB)

**Fehlen auf dem Stick Gigabyte?** Auf der Packung steht 64 GB. Manche Programme zeigen nur etwa 59,6 an. Das sind dieselben Byte, nur in GiB gemessen: 64 000 000 000 : 1 073 741 824 ≈ 59,6. [64 GB ansehen](?mode=einheiten&ev=64&eu=GB)

## Wie viel Speicher braucht etwas?

Die Rechnung ist immer eine Malaufgabe. Zuerst rechnet man **unkomprimiert**: Jeder Wert wird einzeln gespeichert. Der Dateikopf, also Zusatzangaben am Anfang der Datei, bleibt dabei weg.

**Text.** Die Simulation rechnet 1 Byte je Zeichen, wie bei einfachem ASCII. Leerzeichen zählen mit. Ein Buch mit 300 Seiten zu je 2000 Zeichen braucht:

300 · 2000 = 600 000 Byte = **600 kB**

[Ein Buch berechnen](?mode=bedarf&me=text&pa=300&ch=2000) · Zeichen wie ä brauchen oft mehr als 1 Byte. Das zeigt [Zeichencodierung](../zeichencodierung/).

**Bild.** Ein Bild besteht aus Pixeln. Jedes Pixel braucht so viele Bit, wie die **Farbtiefe** angibt: 1 Bit für Schwarz und Weiß, 8 Bit für 256 Farben, 24 Bit für rund 16,8 Millionen Farben.

1920 · 1080 · 24 = 49 766 400 Bit, und 49 766 400 : 8 = 6 220 800 Byte ≈ **6,22 MB**\
[Ein Bild berechnen](?mode=bedarf&me=bild&re=1920x1080&bd=24) · Mehr zu Pixeln und Farben: [Pixel, Auflösung und Farben](../pixel-aufloesung-farben/).

**Ton.** Ein Mikrofon misst den Schall viele tausend Mal in jeder Sekunde. Dabei zählen die **Messwerte je Sekunde**, die **Bit je Messwert**, die **Kanäle** (mono: 1, stereo: 2) und die Sekunden. Für eine Minute in stereo:

44 100 · 16 · 2 · 60 = 84 672 000 Bit = 10 584 000 Byte ≈ **10,6 MB**\
[Eine Minute Ton berechnen](?mode=bedarf&me=ton&sr=44100&sb=16&st=2&se=60)

**Video.** Ein Video sind viele Bilder nacheinander. Zur Bildgröße kommen die **Bilder je Sekunde** und die Sekunden dazu. Eine Sekunde braucht schon:

1920 · 1080 · 24 · 25 = 1 244 160 000 Bit = 155 520 000 Byte ≈ **156 MB**\
[Eine Sekunde Video berechnen](?mode=bedarf&me=video&re=1920x1080&bd=24&fr=25&se=1) Den Ton zum Video rechnet die Simulation nicht mit.

## Verdoppeln: Was passiert dann?

Verdoppelst du **einen** Faktor, brauchst du doppelt so viel Speicher. Verdoppelst du **zwei** Faktoren, sind es 2 · 2 = **4-mal** so viel. Bei drei Faktoren sind es 8-mal so viel.

Viele denken: „Doppelt so breit und doppelt so hoch, also doppelt so groß.“ Das stimmt nicht. Es passen vier Bilder der alten Größe hinein. [Breite und Höhe verdoppelt](?mode=bedarf&me=bild&re=1920x1080&bd=24&dx=110) · [Nur die Breite verdoppelt](?mode=bedarf&me=bild&re=1920x1080&bd=24&dx=100)

## Komprimieren: kleiner speichern

**Komprimieren** heißt, Daten so umzuschreiben, dass sie weniger Speicher brauchen. Fotos, Lieder und Videos werden fast immer komprimiert gespeichert. Die Simulation nimmt feste, gerundete Richtwerte:

| Medium | komprimiert etwa | Beispiel |
|---|---|---|
| Text | 1/3 | 600 kB werden 200 kB |
| Bild | 1/10 | 6,22 MB werden 622 kB |
| Ton | 1/10 | 10,6 MB werden 1,06 MB |
| Video | 1/200 | 1,56 GB (10 Sekunden) werden 7,78 MB |

Wie stark Daten wirklich schrumpfen, **hängt vom Inhalt ab**. Eine einfarbige Fläche wird winzig, ein Bild voller feiner Muster schrumpft viel weniger. [Foto mit 12 Megapixeln](?mode=bedarf&me=bild&re=4000x3000&bd=24&zi=1) · [3 Minuten Musik](?mode=bedarf&me=ton&sr=44100&sb=16&st=2&se=180&zi=1) · [10 Sekunden Video](?mode=bedarf&me=video&re=1920x1080&bd=24&fr=25&se=10&zi=1)

## Größenordnungen

Schätzen hilft, Fehler zu bemerken. Die folgenden Größen sind gerundete Beispiele. Echte Dateien sind mal größer, mal kleiner.

| Beispiel | etwa | Beispiel | etwa |
|---|---|---|---|
| ein Buchstabe | 1 Byte | Foto vom Handy | 4 MB |
| eine Seite Text | 2 kB | Film, 90 Minuten | 4 GB |
| Text eines Buches | 600 kB | volle Festplatte | 2 TB |

Achte beim Vergleichen **zuerst auf die Einheit**, dann auf die Zahl. 900 kB sind weniger als 2 MB. Ein einziges Foto braucht mehr Speicher als der Text eines ganzen Buches. [Dateien ordnen](?mode=ordnen&on=1)

## Übertragen: Wie lange dauert das?

Eine **Bitrate** sagt, wie viele Bit in jeder Sekunde übertragen werden. Man schreibt sie meist in **Mbit/s** (Megabit je Sekunde). Dateien misst man dagegen in **Byte**. Deshalb teilst du zuerst durch 8:

16 Mbit/s : 8 = 2 MB/s. Für einen Film mit 4 GB, also 4000 MB, heißt das:

4000 MB : 2 MB/s = 2000 s = **33 min 20 s**

| Verbindung | Bitrate | in MB/s | Film mit 4 GB |
|---|---|---|---|
| schwacher Empfang | 2 Mbit/s | 0,25 | etwa 4 h 27 min |
| einfaches DSL | 16 Mbit/s | 2 | 33 min 20 s |
| gutes WLAN | 100 Mbit/s | 12,5 | 5 min 20 s |
| Glasfaser | 1000 Mbit/s | 125 | 32 s |

[Film mit einfachem DSL](?mode=dauer&df=film&dl=b) · [Foto bei schwachem Empfang](?mode=dauer&df=foto&dl=a) · [Fotoalbum mit gutem WLAN](?mode=dauer&df=album&dl=c)

## Speicher füllen

Passt das noch drauf? Du zählst alle Größen zusammen und vergleichst mit dem Speicher. Beispiel für einen Stick mit 16 GB:

2000 Fotos · 4 MB = 8 GB, dazu 1 Film mit 4 GB, zusammen 12 GB. Es bleiben 4 GB frei. [Diesen Stick ansehen](?mode=voll&vs=stick&vc=0.0.2000.1) Die Simulation rechnet mit 600 kB je Buch, 5 MB je Lied, 4 MB je Foto und 4 GB je Film. [Zu viel für den Stick](?mode=voll&vs=stick&vc=1000.200.1500.3) Dort fehlen 3,6 GB. Was würdest du löschen?

## Grenzen und Vertiefung

Bild, Ton und Video werden ohne Dateikopf gerechnet. Beim Komprimieren gelten feste Richtwerte. Echte Dateien schwanken stark. Echte Übertragungen haben Zusatzdaten und schwankende Bitraten. Sie dauern oft länger als berechnet. Die Beispielgrößen sind gerundet und erfunden.

### GB oder GiB?

Die Regel lautet: kB, MB, GB rechnen mit 1000, KiB, MiB, GiB mit 1024. Trotzdem zeigen manche Programme „GB“ an und rechnen dabei mit 1024. Das hat auch mit Gewohnheit zu tun, denn früher nannte man 1024 Byte oft „KB“. In manchen Schulbüchern steht deshalb noch 1 KB = 1024 Byte. Schau immer nach, was gemeint ist. Welche Rechnung ein bestimmtes Programm nutzt, kann sich mit der Version ändern.

### In Python nachprüfen

`//` ist die ganzzahlige Division. `divmod` liefert Ergebnis und Rest auf einmal, hier also Minuten und Sekunden.

```python
breite, hoehe, farbtiefe = 1920, 1080, 24
bits = breite * hoehe * farbtiefe
byte = bits // 8
print(bits, "Bit")
print(byte, "Byte")
print(round(byte / 1000**2, 2), "MB")
print(round(byte / 1024**2, 2), "MiB")

film = 4 * 1000**3                      # Byte
dauer = film * 8 / (16 * 1000**2)       # Sekunden bei 16 Mbit/s
minuten, sekunden = divmod(int(dauer), 60)
print(dauer, "s =", minuten, "min", sekunden, "s")
```

```text
49766400 Bit
6220800 Byte
6.22 MB
5.93 MiB
2000.0 s = 33 min 20 s
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| Bit und Byte verwechseln | 1 Byte sind 8 Bit. |
| „1 MB ist eine Million Bit.“ | 1 MB ist eine Million **Byte**, also 8 Millionen Bit. |
| „1 kB sind immer 1024 Byte.“ | 1 kB = 1000 Byte, 1 KiB = 1024 Byte. |
| „Mit 100 Mbit/s lade ich 100 MB in 1 Sekunde.“ | 100 Mbit/s sind 12,5 MB/s, es dauert 8 Sekunden. |
| „Doppelt so breit und hoch heißt doppelt so viel Speicher.“ | Es wird viermal so viel. |
| Nur die Zahl vergleichen, nicht die Einheit | 2 GB sind viel mehr als 900 MB. |
| „Auf dem Stick fehlen Gigabyte.“ | GB und GiB sind verschiedene Einheiten. |
| „Komprimieren schrumpft immer gleich stark.“ | Das hängt vom Inhalt ab. |

## Aufgaben

Überlege oder rechne zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Text messen.** Ein Heft hat 40 Seiten mit je 1500 Zeichen. Wie viele kB braucht der Text bei 1 Byte je Zeichen? [Zur Aufgabe](?mode=bedarf&me=text&pa=40&ch=1500&_hide=1)

<details><summary>Lösung</summary>

40 · 1500 = 60 000 Byte = **60 kB**.

</details>

**2. Erst vorhersagen.** Ein Bild mit 640 × 480 Pixeln und 8 Bit Farbtiefe wird doppelt so breit und doppelt so hoch. Wievielmal so viel Speicher braucht es? Verdopple dann in der Ansicht beide Faktoren und decke auf. [Zur Aufgabe](?mode=bedarf&me=bild&re=640x480&bd=8&_hide=1)

<details><summary>Lösung</summary>

**4-mal** so viel. Vorher: 640 · 480 · 8 : 8 = 307 200 Byte ≈ 307 kB. Nachher: 1280 · 960 · 1 Byte = 1 228 800 Byte ≈ 1,23 MB.

</details>

**3. Ordnen.** Ordne die sechs Dateien im Kopf oder auf Papier, die kleinste zuerst. Schau dabei nicht in die Tabelle oben. Decke dann die Ergebnisse auf und tippe die Dateien an. [Zur Aufgabe](?mode=ordnen&on=3&_hide=1)

<details><summary>Lösung</summary>

Kurze Nachricht (150 Byte) < kleines Symbolbild (20 kB) < Text eines Buches (600 kB) < Film (4 GB) < großes Computerspiel (80 GB) < volle Festplatte (2 TB).

</details>

**4. Erst vorhersagen.** Ein USB-Stick hat 16 GB. Wie viele Fotos zu je 4 MB passen darauf? Und wie viele Filme zu je 4 GB? [Zur Aufgabe](?mode=voll&vs=stick&vc=0.0.0.0&_hide=1)

<details><summary>Lösung</summary>

16 GB sind 16 000 MB. 16 000 : 4 = **4000 Fotos**. Bei Filmen: 16 : 4 = **4 Filme**.

</details>

**5. Einheiten.** Wie viele GB sind 250 MB? Und wie viele Byte sind das? [Zur Aufgabe](?mode=einheiten&ev=250&eu=MB&_hide=1)

<details><summary>Lösung</summary>

250 : 1000 = **0,25 GB**. Das sind 250 · 1 000 000 = **250 000 000 Byte**.

</details>

**6. Erst vorhersagen.** Ein Fotoalbum hat 100 MB, die Verbindung schafft 16 Mbit/s. Dauert das Laden eher 6, 50 oder 400 Sekunden? Rechne dann genau. [Zur Aufgabe](?mode=dauer&df=album&dl=b&_hide=1)

<details><summary>Lösung</summary>

16 : 8 = 2 MB/s. 100 : 2 = **50 s**. Wer rund 6 s schätzt, hat vergessen, durch 8 zu teilen.

</details>

**Erhöhtes Niveau**

**7. Tonaufnahme.** 30 Sekunden mono mit 22 050 Messwerten je Sekunde und 16 Bit je Messwert. Wie viele MB sind das unkomprimiert? [Zur Aufgabe](?mode=bedarf&me=ton&sr=22050&sb=16&st=1&se=30&_hide=1)

<details><summary>Lösung</summary>

22 050 · 16 · 1 · 30 = 10 584 000 Bit. Geteilt durch 8: 1 323 000 Byte ≈ **1,32 MB**.

</details>

**8. Video.** Ein Clip dauert 5 Sekunden: 640 × 480 Pixel, 24 Bit, 30 Bilder je Sekunde. Wie groß ist er unkomprimiert? Und wie groß etwa bei 1/200? [Zur Aufgabe](?mode=bedarf&me=video&re=640x480&bd=24&fr=30&se=5&_hide=1)

<details><summary>Lösung</summary>

640 · 480 · 24 · 30 · 5 = 1 105 920 000 Bit = 138 240 000 Byte ≈ **138 MB**. Geteilt durch 200 sind das etwa **691 kB**.

</details>

**9. Terabyte in GiB.** Eine Festplatte hat 2 TB. Wie viele GiB sind das, gerundet? [Zur Aufgabe](?mode=einheiten&ev=2&eu=TB&_hide=1)

<details><summary>Lösung</summary>

2 000 000 000 000 : 1 073 741 824 ≈ **1863 GiB**. Das sind rund 1,82 TiB.

</details>

**10. Erst vorhersagen.** Ein Spiel hat 80 GB. Reicht bei 100 Mbit/s eine Stunde zum Laden? [Zur Aufgabe](?mode=dauer&df=spiel&dl=c&_hide=1)

<details><summary>Lösung</summary>

**Nein.** 100 : 8 = 12,5 MB/s. 80 000 MB : 12,5 MB/s = 6400 s, also rund 1 h 47 min.

</details>

**11. Platz auf dem Handy.** Auf einem leeren Speicher mit 128 GB liegen 10 Filme zu je 4 GB. Wie viele Fotos zu je 4 MB passen noch dazu? [Zur Aufgabe](?mode=voll&vs=handy&vc=0.0.0.10&_hide=1)

<details><summary>Lösung</summary>

Die Filme belegen 40 GB, frei sind 128 − 40 = 88 GB = 88 000 MB. 88 000 : 4 = **22 000 Fotos**.

</details>

**12. Erst vorhersagen.** Eine Minute Ton hat 44 100 Messwerte je Sekunde, 16 Bit und stereo. Man nimmt 22 050 Messwerte, 8 Bit und mono. Welcher Bruchteil bleibt übrig? [Zur Aufgabe](?mode=bedarf&me=ton&sr=44100&sb=16&st=2&se=60&_hide=1)

<details><summary>Lösung</summary>

Drei Faktoren werden halbiert: 1/2 · 1/2 · 1/2 = **1/8**. Aus etwa 10,6 MB werden etwa 1,32 MB.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Du willst wissen, ob ein Film noch auf den Stick passt. Du fragst dich, warum das Hochladen so lange dauert. Du verschickst Fotos und möchtest sie verkleinern. Überall hilft es, Größen abzuschätzen und Bit von Byte zu unterscheiden. Auch beim Vergleichen von Angeboten für Internet oder Speicher zählen Einheiten.

## Unplugged

**Bits zum Anfassen:** Acht Münzen sind ein Byte, Kopf ist 1, Zahl ist 0. Die Klasse baut ein Bild aus 8 × 8 Kästchen in Schwarz und Weiß. Wie viele Byte sind das? Danach bekommt jedes Kästchen 2 Bit für vier Farben. Wie ändert sich der Platz? Zum Schluss beschreibt eine Person lange gleiche Reihen kurz („5-mal schwarz“). Das ist eine einfache Form von Komprimieren.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 5 bis 9, zum Wiederholen auch in Klasse 11. „Ordnen“, „Speicher füllen“ und die ersten Aufgaben sind ohne Formeln nutzbar. KiB und MiB, Ton, Video und Übertragungsdauer passen eher ab Klasse 7.

**Lernziele:**

1. Datenmengen von Text, Bild, Ton und Video berechnen und den Rechenweg erklären.
2. Einheiten umrechnen und dabei 1000 und 1024 sowie Bit und Byte trennen.
3. Größenordnungen schätzen und Dateien nach Größe ordnen.
4. Die Dauer einer Übertragung aus Datenmenge und Bitrate berechnen.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (10 min): „Was braucht mehr Speicher, ein Buch oder ein Foto?“ Vermutungen sammeln.
2. Ordnen und Einheiten (20 min): Ansicht „Ordnen“, dann Aufgaben 3 und 5.
3. Speicherbedarf (25 min): Text und Bild gemeinsam, Verdoppeln mit Aufgabe 2.
4. Übertragung (20 min): erst schätzen, dann Aufgabe 6.
5. Speicher füllen und Abschluss (15 min): Aufgabe 4, dann der Merksatz „Erst auf die Einheit schauen.“

**Differenzierung:** Wer wenig Vorwissen hat, arbeitet mit „Ordnen“, „Speicher füllen“ und den Aufgaben 1 bis 6. Schnelle Gruppen rechnen Ton und Video, vergleichen GB mit GiB und prüfen die Ergebnisse mit dem Python-Beispiel.

**Typische Schwierigkeiten:** Bit und Byte werden verwechselt, vor allem bei der Bitrate. Beim Verdoppeln zweier Faktoren wird nur eine Verdopplung erwartet. Große Zahlen ohne Einheit führen zu falschen Vergleichen. Die 1024er-Einheiten werden oft für einen Fehler des Geräts gehalten.
