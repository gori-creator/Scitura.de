# Feld und verkettete Liste (listen) – Normal

Klassenstufen: 8–13 · Länder: BY Inf10 2, Inf11 1s, Inf12 2; BW 8.2, 9.2, BF2, LF2; HB Q2, Q8; HH M3, S3.1; HE Q1.4; MV 9.1, Q2.1, Q3.3; NI 12–13 LF1.3; NW Q1, Q2; RP LF4; SL 10.1.2, E3, H4; SH A3, AD3; SN LK2; ST K1.2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `listen-felder`

## Lernziele

1. Werte eines Felds über den Index lesen und schreiben; wissen, dass der erste Index 0 und der letzte n − 1 ist.
2. Ein Feld mit einer Schleife durchlaufen: Summe, Minimum, Linear Search; den Programmablauf mit Belegungstabelle verfolgen.
3. Erklären, warum Einfügen und Löschen im Feld andere Werte verschiebt, und die Zahl der Verschiebungen angeben.
4. Aufbau einer verketteten Liste beschreiben: Knoten mit Wert und Zeiger, Anfang (`start`), Ende (`None`).
5. Knoten durch Umhängen von Zeigern einfügen und löschen; begründen, warum die Reihenfolge wichtig ist.
6. Erklären, wie der Rechner das i-te Element findet: Adresse berechnen (Feld) oder Zeigern folgen (Liste).
7. Feld und Liste nach Aufwand vergleichen und für einen Zweck auswählen.

## Vereinbarungen

- Der Index beginnt bei **0**.
- Das Feld hat 10 feste Plätze, davon sind n belegt. Gezählt wird jedes Kopieren eines Werts auf einen Nachbarplatz als **eine Verschiebung**.
- Die Liste ist einfach verkettet und kennt nur den Zeiger auf den ersten Knoten. Gezählt werden **gefolgte Zeiger** und **geänderte Zeiger** getrennt.
- Jedes Feldelement belegt im Speicherbild 4 Byte, jeder Knoten 8 Byte (Wert 4, Zeiger 4). Das ist eine sichtbare Annahme; Adressen sind erfunden.
- Die Listen der Lehrsprache Python (und `ArrayList` in Java) sind im Inneren Felder, keine verketteten Listen. Das wird genannt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Das erste Element hat den Index 1.“ | „Feld“: Die Plätze sind ab 0 beschriftet; `f[n]` führt zu einer Fehlermeldung. |
| „Beim Einfügen rückt das Feld von selbst zusammen.“ | „Einfügen im Feld“: Jeder Wert dahinter wird einzeln verschoben und gezählt. |
| „Man schiebt beim Einfügen von vorn nach hinten.“ | „Einfügen im Feld“: In falscher Richtung wird derselbe Wert überall überschrieben. |
| „Die Reihenfolge beim Umhängen ist egal.“ | „Zeiger umhängen“: Wer zuerst den alten Zeiger ändert, verliert den Rest der Liste. |
| „Knoten liegen im Speicher hintereinander.“ | „Im Speicher“: Die Knoten liegen verstreut, nur die Zeiger geben die Reihenfolge an. |
| „Verkettete Listen sind immer schneller.“ | „Vergleich“: Für das i-te Element folgt man i Zeigern, im Feld genügt eine Rechnung. |

## Ansichten (`mode`)

- `feld` – **Feld durchlaufen:** fünf kleine Programme (lesen, schreiben, Summe, Minimum, Linear Search) Schritt für Schritt mit Feld, Zeiger i und Belegungstabelle.
- `schieben` – **Einfügen im Feld:** einfügen oder löschen; selbst den nächsten Wert zum Verschieben antippen.
- `zeiger` – **Zeiger umhängen:** Knoten einfügen oder löschen; die Schritte selbst in die richtige Reihenfolge bringen, falsche Reihenfolge verliert den Rest.
- `speicher` – **Im Speicher:** Feld am Stück, Knoten verstreut; das i-te Element finden.
- `vergleich` – **Vergleich:** Aufwand von sieben Aufgaben für Feld und Liste, n bis 1000; erst vorhersagen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Einfügen an Stelle p in n Werte: n − p Verschiebungen (n = 6, p = 2: 4). Löschen an Stelle p: n − 1 − p (n = 6, p = 2: 3).
- Feld ab Adresse 1000 mit 4 Byte je Wert: `f[5]` liegt bei 1000 + 5 · 4 = 1020.
- Element an Stelle i der Liste: `start` lesen, dann i Zeigern folgen (i = 5: 5).
- Einfügen in die Liste nach bekanntem Knoten: 2 geänderte Zeiger. Löschen nach bekanntem Knoten: 1.
- Minimum von n Werten: n − 1 Vergleiche. Linear Search: höchstens n.

## Verwendete Kern-Bausteine

Lehrsprache (Programme laufen im Interpreter, jeder Schritt stammt daraus), Code-Feld.

## Modellgrenzen, die genannt werden

- Echte Speicheradressen sind größer; Zeiger sind meist 8 Byte groß.
- Doppelt verkettete Listen und ein Zeiger auf das Ende werden nur erwähnt.
- Der schnelle Zwischenspeicher, der Felder zusätzlich bevorzugt, wird nur erwähnt.

## Bilder

7 Fotos aus anderen Simulationen übernommen, 3 kommen als Kopie, sobald sie für andere Simulationen geliefert sind, 8 neue und das Titelbild bestellt: Runde 46 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
