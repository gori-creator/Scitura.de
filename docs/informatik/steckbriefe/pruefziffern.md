# Strichcode, QR-Code und Prüfziffern (pruefziffern) – normal

Klassenstufen: 5–11 · Länder: BY Inf11 2; BW 7.1, 8.1, 9.M1; BE/BB 3.4; HB 2.2; HH W2; RP LT3; SL 7.1.1, 8.1.4 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `zeichencodierung` auf, bereitet `paritaet-hamming` vor.

## Lernziele

1. Prüfziffern von EAN-13 (auch ISBN-13) und ISBN-10 berechnen und prüfen.
2. Begründen, welche Fehler eine Prüfziffer erkennt und welche nicht (vertauschte Nachbarn mit Unterschied 5).
3. Den Aufbau eines EAN-Strichcodes erklären: Randzeichen, Mitte, sieben Streifen je Ziffer, drei Zeichensätze.
4. Erklären, warum ein QR-Code trotz Fleck lesbar bleibt: Zusätzliche Daten erlauben, Fehler zu korrigieren.

## Vereinbarungen

- EAN-13: Gewichte 1, 3, 1, 3 … von links; mit Prüfziffer ist die Summe ein Vielfaches von 10.
- ISBN-10: Gewichte 10 bis 2, Prüfziffer mit Gewicht 1; die Summe ist ein Vielfaches von 11; für 10 steht X.
- QR-Code: Version 1 (21 × 21 Felder), 26 Codewörter zu je 8 Bit, ein Block, Maske 0, Text höchstens 7 Zeichen aus ASCII.
- Ein Fleck färbt 3 × 3 Felder dunkel. Nur Felder, die vorher hell waren, werden falsch.
- Korrigiert werden höchstens 2 (L), 4 (M), 6 (Q) oder 8 (H) der 26 Codewörter. So steht es in der Norm für Version 1; ein kleiner Rest dient nur der Fehlererkennung.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Prüfziffer findet jeden Fehler.“ | „Fehler“: Nachbarn mit Unterschied 5 vertauschen, die Summe bleibt ein Vielfaches von 10. |
| „Die Prüfziffer zeigt, welche Ziffer falsch ist.“ | „Fehler“: Gemeldet wird nur, dass etwas nicht stimmt; viele Änderungen führen zur selben Summe. |
| „Im Strichcode steht der Preis.“ | „Strichcode“: Er enthält nur die 13 Ziffern; den Preis kennt die Kasse. |
| „Die erste Ziffer hat eigene Striche.“ | „Strichcode“: Sie steckt im Muster der Zeichensätze links. |
| „Ein Fleck macht den QR-Code unlesbar.“ | „QR-Code“: Flecken setzen; bis zur Grenze der Stufe bleibt er lesbar. |

## Ansichten (`mode`)

- `ziffer` – **Prüfziffer:** Nummer einstellen, Prüfziffer selbst ausrechnen und antippen, dann der Rechenweg.
- `fehler` – **Tippfehler:** Ziffern ändern oder Nachbarn vertauschen; Meldung und Zählung aller Möglichkeiten.
- `strich` – **Strichcode:** Ziffer wählen, ihre sieben Streifen ansehen und umschalten.
- `qr` – **QR-Code:** Text und Stufe wählen, Flecken setzen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 401234567890 → Summe 89, Prüfziffer 1. 978316148410 → Prüfziffer 0.
- ISBN-10 316148410 → X.
- Ziffer 0: A 0001101, B 0100111, C 1110010. Anfangsziffer 4: ABAABB.
- Der QR-Code stimmt Feld für Feld mit der Bibliothek `qrcode-generator` überein (Test).

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`.

## Bilder

9 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 58 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Echte Lesegeräte messen Helligkeiten und raten manchmal; hier ist jedes Feld eindeutig hell oder dunkel.
- Flecken auf den Taktlinien und der Formatangabe zählen hier nicht. Die Formatangabe steht in echten Codes doppelt und ist eigens geschützt.
- Sind die drei großen Suchmuster verdeckt, finden viele Apps den Code gar nicht. Die Simulation meldet ihn dann als nicht lesbar.
