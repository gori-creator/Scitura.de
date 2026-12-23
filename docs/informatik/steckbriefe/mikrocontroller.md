# Mikrocontroller mit Sensoren und Aktoren (mikrocontroller) – aufwendig

Klassenstufen: 7–13 · Länder: BY Inf13 5; BW 9.P1; BE/BB 3.2, 3.9; HB 3.1, 3.3; HH W1, W6; MV 8.1, 9.1; NI S4.3; RP LT1, ISN.1; SH I2; SN 10.W, GK8, LK7; TH H9.2.2, W2.5.1 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Schleife und Bedingung (`roboter-programmieren`).

## Lernziele

1. Eingabe, Verarbeitung und Ausgabe an einem Gerät unterscheiden; Sensoren und Aktoren benennen.
2. Einen Mikrocontroller mit Blöcken oder Text programmieren: Endlosschleife, Bedingung, Variable.
3. Mit einem Schwellwert schalten und das Flattern durch zwei Schwellen verhindern.
4. Erklären, wie aus einer Spannung eine Zahl wird und wie ein Digitalausgang eine LED dimmt.
5. Messreihen aufnehmen und beurteilen, ob oft genug gemessen wurde.
6. Steuern und Regeln unterscheiden.
7. Abwägen, was ein vernetztes Gerät sendet, verbraucht und verrät.

## Vereinbarungen

- Das Board ist erfunden: 5 × 5 LEDs, Taster A und B, Lichtsensor (0 bis 255), Temperatursensor (°C), Lüftermotor (0 bis 100 %). Befehle in der Lehrsprache des Kerns, Namen englisch.
- Ein Durchlauf hat 24 Zeitpunkte (0 bis 23). Zeit vergeht nur bei `wait(n)`. LEDs und Motor behalten ihren Zustand, bis ein neuer Befehl kommt. Ein Tasterdruck gilt genau an seinem Zeitpunkt.
- Ein Programm ohne `wait` in der Endlosschleife bricht nach 3000 Schritten mit einer Erklärung ab.
- Aufträge werden an zwei verschiedenen Tagen geprüft. Gelöst ist ein Auftrag erst, wenn beide stimmen.
- Pulse: 3,3 V, Anteil 0 bis 100 %. Unter etwa 50 Pulsen je Sekunde gilt das Licht als flackernd (vereinfacht).
- Wandler: `Zahl = ⌊Anteil · 2ⁿ⌋`, höchstens `2ⁿ − 1`; zurückgerechnet wird die Mitte der Stufe.
- Zimmer: je Minute `+0,5 °C` bei laufender Heizung und `−2 %` des Unterschieds zu draußen (offenes Fenster 5 %).
- Funk: 2000 mAh Batterie, 0,24 mAh am Tag im Schlaf, 0,03 mAh und 100 Byte je Nachricht. Alles erfunden, aber in üblicher Größenordnung.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Ein Programm reagiert von selbst, sobald sich etwas ändert. | Nachtlicht ohne Schleife: Es prüft nur ein einziges Mal. |
| Eine LED geht aus, wenn der Befehl vorbei ist. | Lauflicht ohne `clear()`: Die alten LEDs bleiben an. |
| Dimmen heißt, weniger Spannung anzulegen. | Pulse: Die LED ist immer ganz an oder ganz aus, nur der Anteil ändert sich. |
| Ein Sensor misst beliebig genau. | Messwert als Zahl: Mit wenigen Bits fallen viele Werte auf dieselbe Zahl. |
| Zwischen zwei Messungen ist nichts passiert. | Messreihe: Das kurze Lüften und der Kühlschrank verschwinden bei großem Abstand. |
| Steuern und Regeln sind dasselbe. | Heizung: Nur die Regelung gleicht das offene Fenster aus. |
| Ein Bewegungsmelder verrät nichts Persönliches. | Internet der Dinge: Aus den Meldungen folgt, wann vermutlich niemand da ist. |

## Ansichten

1. **Programmieren** (`lv`, `prg`, `ed`, `pt`, `pd`): acht Aufträge und ein freies Projekt, Zeitleiste mit Eingaben und Ausgaben.
2. **LED dimmen** (`ad`, `af`): Pulse, Anteil und Frequenz.
3. **Messwert als Zahl** (`ss`, `sx`, `sb`): Sensor, Spannung, Stufen.
4. **Messreihe** (`mc`, `me`, `ml`, `mi`, `mw`): Liste und Diagramm, Abstand der Messungen.
5. **Steuern und Regeln** (`rm`, `rt`, `rg`, `ro`, `rw`, `rs`): Heizung mit Uhr oder Temperatur.
6. **Internet der Dinge** (`ie`, `iw`, `il`): Nachrichten, Batterie, Ausfall, was Daten verraten.
7. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Alle Musterlösungen bestehen an beiden Tagen, alle Startprogramme fallen durch.
- 30 % Anteil bei 100 Pulsen je Sekunde: 3 ms an, 7 ms aus, im Mittel 0,99 V, Wert 77 von 255.
- Drehregler 50 % mit 3 Bit: Zahl 4 von 0 bis 7, Stufe 33,75°.
- Kühlschrank stündlich gemessen: immer 5,8 °C, in Wirklichkeit 4 bis 8 °C.
- Regeln auf 20 °C mit Abstand 1 °C: zwischen 19,4 und 20,6 °C, 32 Schaltvorgänge; ohne Abstand 131.
- Senden alle 15 Minuten: 96 Nachrichten am Tag, 9600 Byte, etwa 641 Tage.

## Grenzen

Kein echtes Board und keine echte Bauanleitung: Vorwiderstände, Motortreiber, Entprellen, Messrauschen, Unterbrechungen (Interrupts) und die Trägheit des Heizkörpers fehlen. Der Vergleich ist eine Näherung mit erfundenen Daten.

## Bilder

16 Fotos aus anderen Simulationen übernommen, 12 neue und das Titelbild bestellt: Runde 70 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
