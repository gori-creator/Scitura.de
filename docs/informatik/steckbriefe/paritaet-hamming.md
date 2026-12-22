# Fehler erkennen und korrigieren (paritaet-hamming) – normal

Klassenstufen: 7–13 · Länder: BW 8.1; HB 2.2; MV 9.3; NI 12–13 LF2.3; SL 8.1.4 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `zeichencodierung` und `pruefziffern` auf.

## Lernziele

1. Ein Paritätsbit berechnen und begründen, warum es nur eine ungerade Zahl gekippter Bits bemerkt.
2. Mit der Kreuzparität ein einzelnes gekipptes Bit finden und zurückkippen.
3. Den Hamming-Code (7,4) erklären: Drei Prüfgruppen ergeben zusammen die Nummer der falschen Stelle.
4. Abwägen, wie viele zusätzliche Bits sich für welchen Schutz lohnen.

## Vereinbarungen

- Paritätsbit steht rechts vom Datenwort (7 Datenbits + 1 Prüfbit). „Gerade Parität“: Die Zahl der Einsen ist mit Prüfbit gerade.
- Kreuzparität: Quadrat aus 3 × 3 bis 6 × 6 Datenbits, Prüfspalte rechts, Prüfzeile unten, Eckbit unten rechts, immer gerade Parität.
- Hamming-Code (7,4): Stellen 1 bis 7 von links, Prüfbits an 1, 2 und 4, Daten an 3, 5, 6 und 7, gerade Parität. Auf Wunsch ein achtes Bit über alle sieben (erkennt zwei Fehler).
- Störungen kippen Bits. Kein Bit geht verloren und keines kommt dazu.
- Kanalvergleich: Jedes Bit kippt unabhängig mit derselben Wahrscheinlichkeit. Verglichen werden je 4 Datenbits: ungeschützt (4 Bit), Paritätsbit (5), Hamming (7), dreifach gesendet (12).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Das Paritätsbit findet jeden Fehler.“ | „Paritätsbit“: Zwei Bits kippen, die Zahl der Einsen passt wieder. |
| „Das Paritätsbit zeigt, welches Bit falsch ist.“ | „Paritätsbit“: Jede einzelne Stelle führt zur selben Meldung. |
| „Die Kreuzparität kann alles reparieren.“ | „Kreuzparität“: Bei drei Fehlern im Winkel kippt die Reparatur eine vierte, richtige Stelle um. |
| „Prüfbits selbst können nicht kippen.“ | „Hamming-Code“: Auch Stelle 1, 2 und 4 lassen sich kippen und werden gefunden. |
| „Mehr Prüfbits sind immer besser.“ | „Kanal“: Dreifach senden braucht 12 statt 7 Bit und gewinnt gegenüber dem Hamming-Code nur wenig. |

## Ansichten (`mode`)

- `bit` – **Paritätsbit:** Datenwort beim Sender, gekippte Bits beim Empfänger, Tabelle für 1 bis 8 Fehler.
- `feld` – **Kreuzparität:** Pixelbild mit Prüfzeile und Prüfspalte, Bits kippen, Schnittpunkt finden, reparieren.
- `hamming` – **Hamming-Code:** drei sich überschneidende Kreise und sieben Stellen, Fehlerstelle ablesen.
- `kanal` – **Kanal vergleichen:** 100 Blöcke über eine gestörte Leitung, vier Verfahren im Vergleich.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 1000111 (Zeichen G) → 4 Einsen, gerade Parität: Prüfbit 0.
- Hamming: Daten 1011 → 0110011. Stelle 5 gekippt → Gruppen 1 und 4 ungerade, 1 + 4 = 5.
- Zwei Fehler im Hamming-Code (7,4) werden immer falsch „repariert“ (Test über alle 16 Codewörter).
- 5 % Störung je Bit: ungeschützt kommen 81,5 % der Blöcke richtig an, mit Hamming-Code 95,6 %, dreifach gesendet 97,1 %.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

11 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 59 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Echte Störungen treffen oft mehrere Bits hintereinander (ein Kratzer auf der CD). Hier kippt im Kanal jedes Bit unabhängig.
- Echte Geräte nutzen längere Codes, zum Beispiel 8 Prüfbits für 64 Datenbits im Arbeitsspeicher von Servern.
- Ein neu angeforderter Block kommt hier nicht noch einmal; gezählt wird nur die Meldung.
