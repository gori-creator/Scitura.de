# Was steckt im Computer? Das EVA-Prinzip (computer-aufbau) – normal

Klassenstufen: 5–9 · Länder: BY Inf12 4; BE/BB 3.2; HB 1.1, 1.2; HE T1.1; MV 9.1; NI S2.1; NW IF4.1, WP5; RP LT1, GF2; SL 7.2.1, E1.1; SH I1, I2; SN 7.2; ST 9.2.2; TH 2.1.1, W7.3.2 (aus `docs/INFORMATIK-PLAN.md`) · Keine Voraussetzungen; bereitet `von-neumann-rechner` und `mikrocontroller` vor.

## Lernziele

1. Die wichtigsten Bauteile benennen und ihre Aufgabe erklären: Prozessor, Arbeitsspeicher, Massenspeicher, Hauptplatine, Ein- und Ausgabegeräte.
2. Den Weg der Daten bei Alltagsgeräten als Eingabe – Verarbeitung – Ausgabe (mit Speichern) beschreiben.
3. Geräte als Eingabe, Ausgabe, beides, Verarbeitung oder Speicher einordnen.
4. Arbeitsspeicher und Massenspeicher unterscheiden und erklären, was ohne Strom bleibt.
5. Beurteilen, ob der Arbeitsspeicher für offene Programme reicht und wie lange das Laden vom Massenspeicher dauert.

## Vereinbarungen

- Größen in GB (1 GB = 1000 MB), gerundete Beispielwerte. Datenraten: Festplatte 150 MB/s, einfache SSD 500 MB/s, schnelle SSD 3000 MB/s.
- Ladezeit = Datenmenge : Datenrate.
- Bedarf im Arbeitsspeicher: System 3 GB, Browser 3 GB, Textprogramm 1 GB, Musik 1 GB, Videoschnitt 6 GB, Spiel 8 GB (erfunden, aber in üblicher Größe).
- Reicht der Arbeitsspeicher nicht, wird der Rest auf den Massenspeicher ausgelagert.
- EVA mit Speicher: Der Speicher (S) steht unter der Verarbeitung; Daten gehen von dort hin und zurück.
- „Beides“ heißt: Das Gerät nimmt Daten an und gibt Daten aus (Touchscreen, Headset).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Der Bildschirm ist der Computer.“ | „Bauteile“ und „Zuordnen“: Der Bildschirm gibt nur aus, gerechnet wird im Prozessor. |
| „Nur ein PC ist ein Computer.“ | „Bauteile“: Im Handy stecken dieselben Aufgaben; „EVA“: Auch die Waschmaschine verarbeitet Daten. |
| „Was ich getippt habe, ist gespeichert.“ | „Speichern“: Ohne Speichern ist der neue Text nach dem Ausschalten weg. |
| „Arbeitsspeicher ist der Platz für Fotos.“ | „Speichern“ und „Reicht der Platz?“: Dauerhaft liegen Daten auf dem Massenspeicher. |
| „Mehr Speicherplatz macht den Computer schneller.“ | „Reicht der Platz?“: Es zählt, ob der Arbeitsspeicher reicht und wie schnell der Massenspeicher liefert. |
| „Ein Gerät ist immer nur Eingabe oder Ausgabe.“ | „Zuordnen“: Touchscreen und Headset sind beides. |

## Ansichten (`mode`)

- `teile` – **Bauteile:** PC und Handy geöffnet; Bauteil antippen, Aufgabe, Rolle und Vergleich lesen.
- `eva` – **EVA:** 5 Geräte Schritt für Schritt; der Eingabewert lässt sich ändern, die Ausgabe wird berechnet.
- `zuordnen` – **Zuordnen:** 12 Geräte einer Rolle zuordnen.
- `speichern` – **Speichern:** öffnen, tippen, speichern, Strom aus; was bleibt?
- `platz` – **Reicht der Platz?:** Programme öffnen, Arbeitsspeicher und Massenspeicher wählen; Bedarf, Auslagern, Ladezeit.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Taschenrechner: 7 + 5 = 12. Waschmaschine: Ziel 40 °C, Wasser 18 °C → Heizung an; 40 °C → Heizung aus.
- System, Browser und Spiel: 14 GB. Bei 8 GB werden 6 GB ausgelagert, bei 16 GB bleiben 2 GB frei.
- 6 GB laden: Festplatte 40 s, einfache SSD 12 s, schnelle SSD 2 s.
- Öffnen (3 Wörter), 2 Wörter tippen, Strom aus: Auf dem Massenspeicher stehen noch 3 Wörter, 2 sind verloren.

## Verwendete Kern-Bausteine

`fill`, `txt`, `drawCard`, Tippflächen, `seededRandom`.

## Bilder

12 Fotos aus anderen Simulationen übernommen, 14 neue und das Titelbild bestellt: Runde 65 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Die Lage der Bauteile ist vereinfacht; echte Geräte sehen verschieden aus.
- Im Handy sitzen Prozessor, Grafik und mehr meist auf einem Chip. Zwischenspeicher (Cache) und Register kommen nicht vor.
- Echte Ladezeiten hängen auch von vielen kleinen Dateien und vom Entpacken ab.
- Viele Programme speichern heute von selbst; auch dann wird auf den Massenspeicher oder in die Cloud geschrieben.
