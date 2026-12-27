---
description: "Analog und digital unterscheiden, Kurven abtasten und quantisieren, falsche Töne bei zu kleiner Abtastrate erkennen und die Größe einer Aufnahme berechnen."
---

## Vom Schall zur Zahl

Du sprichst in dein Handy. Es speichert keine Kurve, sondern Zahlen. Wie geht das?

**Analog** heißt stufenlos: Jeder Zwischenwert ist möglich. Die Säule in einem Flüssigkeitsthermometer kann jede Höhe haben. **Digital** heißt: Es gibt nur einzelne Werte, die man abzählen kann. Ein Digitalwecker zeigt 07:15 oder 07:16, dazwischen nichts.

Aus einer analogen Kurve wird in zwei Schritten eine digitale:

1. **Abtasten:** Der Wert wird nur zu einzelnen Zeitpunkten gemessen. Die **Abtastrate** sagt, wie oft je Sekunde. Ihre Einheit ist **Hertz** (Hz): 1000 Hz heißt 1000 Messwerte je Sekunde. Hertz misst auch die **Frequenz** eines Tons, also die Schwingungen je Sekunde.
2. **Quantisieren:** Jeder Messwert wird auf eine **Stufe** gerundet. Die Nummer der Stufe wird mit **Bits** gespeichert, das sind Nullen und Einsen. Wie viele Bits ein Messwert bekommt, heißt **Bittiefe**.

Wird zu selten gemessen, entsteht beim Abspielen ein falscher, tieferer Ton. Das heißt **Aliasing**.

[Karten zuordnen](?mode=zuordnen&di=1) · [Ton abtasten](?mode=abtasten&sc=ton&sn=16&sk=3) · [Mit 2 Bit runden](?mode=quant&sc=ton&sn=16&sk=3&sb=2) · [Falscher Ton](?mode=alias&af=700&ar=1000) · [Eine Minute CD](?mode=groesse&gr=44100&gb=16&gc=2&gs=60) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Analog oder digital?** Zehn Karten aus dem Alltag. Tippe „analog“ oder „digital“ an. „Nächste Karte“ geht weiter, „Antworten löschen“ beginnt neu.
- **Abtasten:** Wähle die „Kurve“ und die „Zahl der Messwerte“. Tippe einen Messpunkt an oder nimm „Nächster Messpunkt“. Bei „Lücken füllen“ wählst du „Treppe“ oder „gerade verbinden“.
- **Quantisieren:** Wähle zusätzlich die „Bittiefe“ von 1 bis 8.
- **Zu selten gemessen:** Wähle die „Frequenz des Tons“ und die „Messwerte je Sekunde“.
- **Dateigröße:** Wähle „Abtastrate“, „Bittiefe“, „Kanäle“ und „Dauer“.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Tippe eine Antwort an oder trage sie bei „Deine Antwort“ ein, dann „Prüfen“. „Nächste Aufgabe“ geht weiter.

## Analog oder digital?

Frage dich bei jeder Karte: Gibt es Zwischenwerte? Eine Treppe hat nur ganze Stufen. Man steht auf Stufe 3 oder 4, nie auf 3,5. Sie ist also digital, obwohl sie keinen Strom braucht.

Analog heißt nicht alt oder ungenau. Digital heißt nicht elektrisch und nicht automatisch genauer. Es kommt nur darauf an, ob die Werte stufenlos sind. [Die Treppe](?mode=zuordnen&di=6) · [Die Schallplatte](?mode=zuordnen&di=3)

## Abtasten

Es gibt vier Kurven: „Reiner Ton“ (200 Hz), „Klang aus zwei Tönen“ (200 Hz und 500 Hz), „Temperatur an einem Tag“ und „Herzschlag“. Alle Kurven sind erfunden. Der Herzschlag ist stark vereinfacht und nicht für medizinische Aussagen geeignet.

Die blaue Linie ist die analoge Kurve. Die Punkte sind die Messwerte. Nur sie werden gespeichert. Die Lücken füllt die Simulation mit einer **Treppe**: Der alte Wert gilt weiter, bis ein neuer kommt. Oder sie verbindet die Punkte mit geraden Strecken. Beides ist nur eine Vermutung. [Treppe](?mode=abtasten&sc=ton&sn=16&sk=3) · [Gerade verbunden](?mode=abtasten&sc=ton&sn=16&sk=3&sf=linie)

Rechts stehen „Höchster Wert der Kurve“, „Höchster Messwert“ und „Mittlere Abweichung“. Beim Ton mit 16 Messwerten weicht die Treppe im Mittel um 11,3 % der Skala ab, die geraden Strecken nur um 2,4 %.

### Die schmale Spitze

Der Herzschlag hat eine sehr schmale Spitze. Sie ist 1,25 mV hoch (mV heißt Millivolt).

| Messwerte in 2 Sekunden | höchster Messwert |
|---|---|
| 10 | 0,25 mV |
| 16 | 1,25 mV |
| 24 | 0,19 mV |

16 Messwerte treffen die Spitze zufällig. 24 Messwerte verfehlen sie, obwohl es mehr sind. Entscheidend ist, wo die Messzeitpunkte liegen. Mehr Messwerte helfen erst sicher, wenn der Abstand zwischen zwei Messungen kleiner ist als die Breite der Spitze. Selbst bei 56 Messwerten ist der höchste Messwert hier nur 0,27 mV. [16 Messwerte](?mode=abtasten&sc=herz&sn=16&sk=4) · [24 Messwerte](?mode=abtasten&sc=herz&sn=24&sk=8) · [56 Messwerte](?mode=abtasten&sc=herz&sn=56&sk=11)

## Quantisieren

Mit b Bit gibt es 2 · 2 · … · 2 Stufen (b Faktoren), kurz 2 hoch b. Mit 1 Bit sind es 2, mit 3 Bit 8, mit 8 Bit 256. Die Stufen liegen gleichmäßig vom kleinsten bis zum größten Wert der Skala. Gerundet wird zur nächsten Stufe. Liegt ein Wert genau in der Mitte, gilt die obere.

Die Nummern beginnen bei 0. Gespeichert wird die Nummer als [Binärzahl](../binaerzahlen/) mit b Bits. Stufe 6 heißt bei 3 Bit zum Beispiel 110.

Der **Rundungsfehler** ist der Unterschied zwischen Messwert und Stufe. Er ist höchstens halb so groß wie der „Abstand der Stufen“. Beim Ton mit 3 Bit sind die Stufen 28,57 % auseinander. Der Fehler ist also höchstens 14,29 %. [2 Bit](?mode=quant&sc=ton&sn=16&sk=2&sb=2) · [3 Bit](?mode=quant&sc=ton&sn=16&sk=2&sb=3) · [8 Bit](?mode=quant&sc=klang&sn=32&sk=5&sb=8)

Jedes Bit mehr verdoppelt die Zahl der Stufen. Abtastrate und Bittiefe sind zwei verschiedene Dinge: Die eine teilt die Zeit ein, die andere die Werte.

## Zu selten gemessen

Hier siehst du einen Ausschnitt von 10 ms, also einer Hundertstelsekunde. Die durchgezogene Linie ist der echte Ton. Die Punkte sind die Messwerte. Passen die Punkte auch zu einem langsameren Ton, ist dieser gestrichelt gezeichnet. Ihn würde man beim Abspielen hören.

Die Regel: **Die Abtastrate muss mehr als doppelt so groß sein wie die höchste Frequenz.** Genau doppelt reicht nicht sicher.

| Echter Ton | Messwerte je Sekunde | beim Abspielen |
|---|---|---|
| 400 Hz | 1000 | 400 Hz |
| 500 Hz | 1000 | kein Ton |
| 700 Hz | 1000 | 300 Hz |
| 900 Hz | 1000 | 100 Hz |

[400 Hz](?mode=alias&af=400&ar=1000) · [500 Hz](?mode=alias&af=500&ar=1000) · [700 Hz](?mode=alias&af=700&ar=1000) · [900 Hz](?mode=alias&af=900&ar=1000)

Bei 500 Hz fällt hier jede Messung auf einen Nulldurchgang. Wären die Messungen etwas verschoben, käme ein Ton heraus, aber nicht sicher mit der richtigen Lautstärke. Echte Aufnahmegeräte filtern zu hohe Töne vor dem Abtasten heraus.

## Dateigröße

Ohne Kompression gilt:

**Abtastrate · Bittiefe · Kanäle · Dauer in Sekunden = Zahl der Bits**

Geteilt durch 8 ergibt das Byte. **Kanäle** sind getrennte Aufnahmen: 1 ist Mono, 2 ist Stereo (links und rechts). 1 kB sind hier 1000 Byte, 1 MB sind 1000 kB.

| Eine Minute | Einstellungen | Größe |
|---|---|---|
| Telefon | 8000 Hz, 8 Bit, 1 Kanal | 480 kB |
| CD | 44 100 Hz, 16 Bit, 2 Kanäle | 10,6 MB |
| Studio | 96 000 Hz, 24 Bit, 2 Kanäle | 34,6 MB |

[Telefon](?mode=groesse&gr=8000&gb=8&gc=1&gs=60) · [CD](?mode=groesse&gr=44100&gb=16&gc=2&gs=60) · [Studio](?mode=groesse&gr=96000&gb=24&gc=2&gs=60)

Mehr zu kB und MB steht bei [Bit, Byte und Datenmengen](../datenmengen/).

## Grenzen und Vertiefung

**Die Treppe ist nicht das Ende.** Echte Abspielgeräte glätten die Treppe mit einem Filter. Liegen alle Töne unter der halben Abtastrate, geht durch das Abtasten selbst nichts verloren. Nur das Runden bleibt als leises Rauschen. Die „Mittlere Abweichung“ der Treppe zeigt also nicht, wie schlecht eine echte Aufnahme klingt.

**MP3 und AAC** sind verlustbehaftet. Sie lassen weg, was man kaum hört, und brauchen viel weniger Platz.

Auch Bilder werden abgetastet und quantisiert: an Orten statt zu Zeiten. Das zeigt [Pixel, Auflösung und Farben](../pixel-aufloesung-farben/). Was Frequenz und Tonhöhe bedeuten, zeigt [Schall](../../../physik/schwingungen-und-wellen/schall-tonhoehe-lautstaerke/).

### Für Ältere: In Python nachprüfen

Ein Ton mit 700 Hz wird 1000-mal je Sekunde gemessen. Daneben steht ein Ton mit 300 Hz, der umgekehrt läuft (Minuszeichen vor dem Sinus).

```python
import math

rate = 1000
for i in range(5):
    t = i / rate
    a = math.sin(2 * math.pi * 700 * t)
    b = -math.sin(2 * math.pi * 300 * t)
    a = round(a, 2) + 0.0    # + 0.0 macht aus -0.0 eine 0.0
    b = round(b, 2) + 0.0
    print(i, f"{a:.2f}", f"{b:.2f}")
```

```text
0 0.00 0.00
1 -0.95 -0.95
2 0.59 0.59
3 0.59 0.59
4 -0.95 -0.95
```

Die beiden Spalten sind gleich. Aus den Messwerten allein kann niemand erkennen, welcher Ton es war. Ändere 700 und 300 zu 900 und 100 und prüfe wieder.

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Digital heißt elektrisch.“ | Es heißt: nur einzelne Werte. |
| „Analog heißt alt oder ungenau.“ | Es heißt: stufenlos. |
| „Die Datei enthält die ganze Kurve.“ | Sie enthält nur die Messwerte. |
| „Digital ist immer genauer.“ | Bei 2 Bit gibt es nur 4 Stufen. |
| „Abtastrate und Bittiefe sind dasselbe.“ | Die eine teilt die Zeit, die andere die Werte. |
| „Genau doppelt so groß wie die Frequenz reicht.“ | Sie muss mehr als doppelt so groß sein. |
| „Bei zu wenigen Messwerten fehlt nur etwas Klang.“ | Es kann ein falscher Ton entstehen. |
| „Ein Bit mehr verdoppelt die Datei.“ | Es verdoppelt die Stufen. Die Datei wächst um 1 Bit je Messwert. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Treppe.** Ist die Höhe der Stufen einer Treppe analog oder digital? Begründe. [Zur Aufgabe](?mode=zuordnen&di=6&_hide=1)

<details><summary>Lösung</summary>

**Digital.** Es gibt nur einzelne Höhen: Stufe 3 oder 4, nichts dazwischen. Strom braucht man dafür nicht.

</details>

**2. Zeiger und Wecker.** Ordne den Zeiger ein, der gleichmäßig läuft. Ordne danach bei Karte 2 die Anzeige eines Digitalweckers ein. [Zur Aufgabe](?mode=zuordnen&di=5&_hide=1)

<details><summary>Lösung</summary>

Der Zeiger ist **analog**: Er kommt an jeder Zwischenstellung vorbei. Der Wecker ist **digital**: Auf 07:15 folgt sofort 07:16.

</details>

**3. Erst vorhersagen.** Ein reiner Ton wird nur 8-mal in 10 ms gemessen. Skizziere die Treppe zu den Messpunkten. Sieht sie wie der Ton aus? [Zur Aufgabe](?mode=abtasten&sc=ton&sn=8&sk=2&_hide=1)

<details><summary>Lösung</summary>

Die Treppe wechselt zwischen 0 %, 90 %, 0 % und −90 %. Sie ist sehr grob: Sie weicht im Mittel um 22,5 % ab. Die Spitzen sind hier aber genau getroffen. Die Abtastrate von 800 Hz ist mehr als 2 · 200 Hz. Ein Gerät mit passendem Filter könnte den Ton wieder erzeugen.

</details>

**4. Erst vorhersagen.** Der Herzschlag wird 10-mal in 2 Sekunden gemessen. Trifft ein Messpunkt die hohe Spitze? Wie hoch ist der höchste Messwert ungefähr? [Zur Aufgabe](?mode=abtasten&sc=herz&sn=10&sk=2&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Der höchste Messwert ist 0,25 mV. Die Spitze ist 1,25 mV hoch. Sie liegt zwischen zwei Messungen.

</details>

**5. Runden.** Messpunkt 2 zeigt 63,6 %. Die 3-Bit-Stufen gehen von −100 % bis 100 % im Abstand von 28,57 %. Welche Nummer hat die nächste Stufe? Wie wird sie gespeichert? [Zur Aufgabe](?mode=quant&sc=ton&sn=16&sk=2&sb=3&_hide=1)

<details><summary>Lösung</summary>

Die nächste Stufe liegt bei 71,43 %. Sie hat die Nummer **6** (gezählt ab 0) und wird als **110** gespeichert. Der Rundungsfehler ist etwa 7,8 %.

</details>

**6. Telefon.** Eine Minute wird mit 8000 Hz, 8 Bit und einem Kanal aufgenommen. Wie viele kB sind das? [Zur Aufgabe](?mode=groesse&gr=8000&gb=8&gc=1&gs=60&_hide=1)

<details><summary>Lösung</summary>

8000 · 8 · 1 · 60 : 8 = 480 000 Byte, also **480 kB**.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** Mit 16 Messwerten ist der höchste Messwert beim Herzschlag 1,25 mV. Was passiert mit 24 Messwerten? [Zur Aufgabe](?mode=abtasten&sc=herz&sn=24&sk=8&_hide=1)

<details><summary>Lösung</summary>

Der höchste Messwert ist nur **0,19 mV**. 16 Messwerte haben die Spitze zufällig getroffen, 24 verfehlen sie. Mehr Messwerte helfen erst sicher, wenn der Abstand kleiner ist als die Breite der Spitze.

</details>

**8. Verschwundener Ton.** Der Klang besteht aus 200 Hz und 500 Hz. Er wird 10-mal in 10 ms gemessen. Was bleibt vom 500-Hz-Ton in den Messwerten? [Zur Aufgabe](?mode=abtasten&sc=klang&sn=10&sk=2&_hide=1)

<details><summary>Lösung</summary>

**Nichts.** 10 Messwerte in 10 ms sind 1000 Hz, also genau das Doppelte von 500 Hz. Jede Messung fällt auf einen Nulldurchgang dieses Tons. Übrig sind nur die Werte des 200-Hz-Tons. Man braucht mehr als 1000 Messwerte je Sekunde.

</details>

**9. Temperatur.** Die Skala reicht von 0 bis 30 °C, die Bittiefe ist 4. Messpunkt 16 zeigt 20,7 °C. Welche Bitfolge wird gespeichert? Wie groß kann der Rundungsfehler höchstens sein? [Zur Aufgabe](?mode=quant&sc=temp&sn=24&sk=16&sb=4&_hide=1)

<details><summary>Lösung</summary>

16 Stufen haben 15 Abstände: 30 : 15 = 2 °C. 20,7 °C wird zu 20 °C, das ist Stufe 10, gespeichert als **1010**. Der Fehler ist höchstens eine halbe Stufe, also **1 °C**.

</details>

**10. Erst vorhersagen.** Ein Ton mit 700 Hz wird 1000-mal je Sekunde gemessen. Was hört man beim Abspielen? [Zur Aufgabe](?mode=alias&af=700&ar=1000&_hide=1)

<details><summary>Lösung</summary>

Einen Ton mit **300 Hz**. Es ist die Differenz 1000 − 700. Nötig wären mehr als 1400 Messwerte je Sekunde.

</details>

**11. Genau die Hälfte.** Ein Ton mit 500 Hz wird 1000-mal je Sekunde gemessen. Er beginnt wie in der Simulation bei null. Was hört man? [Zur Aufgabe](?mode=alias&af=500&ar=1000&_hide=1)

<details><summary>Lösung</summary>

**Nichts.** Jede Messung fällt auf einen Nulldurchgang. Darum muss die Abtastrate mehr als doppelt so groß sein.

</details>

**12. CD.** Ein Lied dauert 3 Minuten. Wie groß ist es in CD-Qualität ohne Kompression? Schätze zuerst, dann rechne. [Zur Aufgabe](?mode=groesse&gr=44100&gb=16&gc=2&gs=180&_hide=1)

<details><summary>Lösung</summary>

44 100 · 16 · 2 · 180 : 8 = 31 752 000 Byte, also rund **31,8 MB**.

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Sprachnachrichten, Musik, Telefongespräche und Videos werden so gespeichert. Sensoren in Wetterstationen, Autos oder Fitnessarmbändern messen in Abständen und runden. Wer weiß, wie das geht, kann wählen: oft genug messen, fein genug runden und nicht mehr speichern als nötig.

## Unplugged

**Kurve diktieren:** Eine Person zeichnet eine Kurve auf Karopapier. Sie liest nur in jeder vierten Spalte die Höhe ab, als ganze Zahl. Die andere bekommt nur diese Zahlen und zeichnet die Kurve nach. Vergleicht. Wo fehlt etwas? Probiert dann jede zweite Spalte.

**Speichenrad:** Manchmal dreht sich im Film ein Rad scheinbar rückwärts. Die Kamera macht nur einzelne Bilder. Das ist auch Aliasing. Zeichne einen Zeiger, der von Bild zu Bild um drei Viertel weiterdreht, und blättere die Bilder durch.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassen 7 bis 10 und die Oberstufe. Zuordnen und Abtasten brauchen kein Vorwissen. Für das Speichern als Bitfolge helfen Binärzahlen, für die Dateigröße das Rechnen mit Byte.

**Lernziele:**

1. Analoge und digitale Größen unterscheiden.
2. Erklären, dass beim Abtasten nur einzelne Zeitpunkte gemessen werden.
3. Erklären, wie beim Quantisieren gerundet und als Bitfolge gespeichert wird.
4. An Beispielen zeigen, dass die Abtastrate mehr als doppelt so groß sein muss wie die höchste Frequenz.
5. Die Dateigröße aus Abtastrate, Bittiefe, Kanälen und Dauer berechnen.

**Stundenverlauf (Entwurf, 90 Minuten):**

1. Einstieg (10 min): Karten zuordnen, Aufgaben 1 und 2.
2. Abtasten (25 min): Kurve diktieren, dann Aufgaben 3, 4, 7 und 8.
3. Quantisieren (20 min): Aufgaben 5 und 9.
4. Zu selten gemessen (20 min): erst vermuten, dann Aufgaben 10 und 11.
5. Dateigröße und Abschluss (15 min): Aufgaben 6 und 12.

**Differenzierung:** Wer wenig Vorwissen hat, bleibt bei Aufgaben 1 bis 6. Schnelle Gruppen rechnen das Python-Programm mit anderen Frequenzen durch und erklären die Regel dazu.

**Typische Schwierigkeiten:** Digital wird mit elektrisch gleichgesetzt. Die Treppe wird für die gespeicherte Kurve gehalten. Abtastrate und Bittiefe werden vertauscht. Die Stufen werden ab 1 statt ab 0 gezählt. Aus 8 Stufen wird geschlossen, ein Bit mehr ergebe 9 oder 10 Stufen.

**Hinweis zum Modell:** Die Kurven sind erfunden. Die Treppe veranschaulicht das Speichern, sie ist nicht das Ausgangssignal eines echten Geräts.
