# Analog und digital: Abtasten und Quantisieren (abtasten) – normal

Klassenstufen: 7–10 · Länder: BW 9.1; HB 2.1; HE T1.2; MV 8.1; SH D1, I2; SN 9.W, 10.W; TH W7.1, W2.1, E3.1, Q4.2 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `datenmengen` und `binaerzahlen` auf, bereitet `mikrocontroller` vor.

## Lernziele

1. Analoge und digitale Größen unterscheiden: beliebige Zwischenwerte gegen einzelne, gestufte Werte.
2. Erklären, dass beim Abtasten nur einzelne Zeitpunkte gemessen werden und dazwischen nichts gespeichert ist.
3. Erklären, wie beim Quantisieren jeder Messwert auf eine Stufe gerundet und als Bitfolge gespeichert wird.
4. An Beispielen zeigen, dass die Abtastrate mehr als doppelt so groß sein muss wie die höchste Frequenz.
5. Die Dateigröße einer Aufnahme aus Abtastrate, Bittiefe, Kanälen und Dauer berechnen.

## Vereinbarungen

- Vier Kurven: reiner Ton (200 Hz, 10 ms), Klang aus zwei Tönen (200 Hz und 500 Hz, 10 ms), Temperatur an einem Tag (24 h), Herzschlag (EKG, vereinfacht, 2 s). Alle Werte sind erfunden.
- N Messwerte im gezeigten Zeitraum, gleichmäßig verteilt, der erste am Anfang. Die Lücken füllt entweder eine Treppe (der alte Wert gilt weiter) oder eine gerade Strecke zum nächsten Messwert.
- Bittiefe b: 2^b Stufen, gleichmäßig vom kleinsten zum größten Wert der Skala, die erste Stufe ganz unten, die letzte ganz oben. Gerundet wird zur nächsten Stufe; genau in der Mitte zur oberen.
- Stufe k wird als Binärzahl mit b Bits gespeichert.
- „Zu selten gemessen“: Sinuston, der bei 0 beginnt. Hörbar wird der tiefste Ton, der zu den Messpunkten passt: |f − k · Abtastrate| mit der nächsten ganzen Zahl k.
- Dateigröße: Abtastrate · Bittiefe · Kanäle · Dauer, ohne Kompression; 1 kB = 1000 Byte.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Datei enthält die ganze Kurve.“ | „Abtasten“: Mit wenigen Messwerten fehlt die Spitze des Herzschlags ganz. |
| „Digital ist immer genauer als analog.“ | „Quantisieren“: Bei 2 Bit gibt es nur 4 Stufen; der Fehler ist deutlich zu sehen. |
| „Digital heißt elektrisch, analog heißt alt.“ | „Analog oder digital?“: Eine Treppe hat nur einzelne Höhen, ein Mikrofon liefert eine stufenlose Spannung. |
| „Abtastrate und Bittiefe sind dasselbe.“ | Eine Größe teilt die Zeitachse, die andere die Werteachse; beide sind einzeln einstellbar. |
| „Bei zu wenigen Messwerten fehlt nur etwas Klang.“ | „Zu selten gemessen“: Es entsteht ein falscher, tieferer Ton. |
| „Ein Bit mehr macht die Datei doppelt so groß.“ | „Dateigröße“: Von 8 auf 16 Bit verdoppelt sie sich, die Zahl der Stufen wächst dabei von 256 auf 65 536. |

## Ansichten (`mode`)

- `zuordnen` – **Analog oder digital?** Zehn Karten aus dem Alltag zuordnen, jede Antwort wird erklärt.
- `abtasten` – **Abtasten:** Kurve und Zahl der Messwerte wählen, Messpunkt antippen.
- `quant` – **Quantisieren:** Bittiefe 1 bis 8 wählen, Treppenkurve, Rundungsfehler und gespeicherte Bits sehen.
- `alias` – **Zu selten gemessen:** Tonhöhe und Abtastrate wählen, echten und falschen Ton vergleichen.
- `groesse` – **Dateigröße:** Abtastrate, Bittiefe, Kanäle und Dauer einstellen und mit Telefon, CD und Studio vergleichen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 3 Bit: 8 Stufen. Skala 0 bis 7: 5,3 wird zu 5 = 101; der Fehler ist 0,3.
- Größter Rundungsfehler: eine halbe Stufe. 0 bis 30 °C mit 4 Bit: 16 Stufen im Abstand 2 °C, Fehler höchstens 1 °C.
- 700 Hz mit 1000 Messwerten je Sekunde: |700 − 1000| = 300 Hz. 400 Hz bleibt 400 Hz.
- CD: 44 100 · 16 · 2 = 1 411 200 bit/s, das sind 176 400 Byte je Sekunde und 10,584 MB je Minute.
- Telefon: 8000 · 8 · 1 = 64 000 bit/s, also 480 kB je Minute.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

9 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: 9 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 63 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Echte Abspielgeräte geben keine Treppe aus, sondern glätten sie mit einem Filter. Unter der halben Abtastrate geht dabei durch das Abtasten nichts verloren; das Runden bleibt als leises Rauschen.
- Echte Aufnahmegeräte filtern zu hohe Töne vor dem Abtasten heraus, damit keine falschen Töne entstehen.
- MP3 und AAC speichern verlustbehaftet und brauchen viel weniger Platz.
- Der Herzschlag ist stark vereinfacht und nicht für medizinische Aussagen gedacht.
