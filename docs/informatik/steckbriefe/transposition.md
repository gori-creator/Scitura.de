# Transposition: die Skytale (transposition) – Standard

Klassenstufen: 5–11 · Länder: BW 8.4, B10.2; HE E.5; NI S1.3, 11 LF2.1; NW IF1.2; RP LT3; SL 8.1.2, E4 (aus `docs/INFORMATIK-PLAN.md` Nr. 58; SL H7 liegt außerhalb 5–11) · Niveau: ab Klasse 5 (Skytale), Sek I (Spalten, Gartenzaun, Knacken, Vergleich), Oberstufe (Schlüsselraum, zweimal verschlüsseln, erhöhte Aufgaben)

## Lernziele

1. Transposition (Plätze tauschen) von Substitution (Buchstaben ersetzen) unterscheiden.
2. Mit Skytale, Spalten und Gartenzaun von Hand ver- und entschlüsseln.
3. Den Schlüssel benennen: Buchstaben je Umfang, Spaltenreihenfolge, Zahl der Zeilen.
4. Schlüsselräume vergleichen (wenige Stabdicken gegen n! Spaltenreihenfolgen) und angreifen.
5. Begründen, warum Häufigkeiten eine Transposition verraten und warum zweimal verschlüsseln nicht immer sicherer ist.

## Vereinbarungen

- Klartext: nur Buchstaben A–Z und Ziffern; Umlaute und ß werden ersetzt (Ä → AE, ß → SS), Leer- und Satzzeichen fallen weg. Höchstens 36 Zeichen.
- **Skytale:** Stabdicke u = Buchstaben je Umfang = Zeilen längs des Stabs. Geschrieben wird zeilenweise längs, das Band liest spaltenweise. Geht die Länge nicht auf, sind die oberen Zeilen um ein Zeichen länger (das Band endet in der letzten Windung). So ergibt das Wickeln des Geheimtexts auf den gleichen Stab wieder den Klartext.
- **Spalten:** Text zeilenweise unter das Schlüsselwort, Spalten in alphabetischer Reihenfolge der Schlüsselbuchstaben lesen, gleiche Buchstaben von links. Unvollständige letzte Zeile: die linken Spalten sind länger. Auf Wunsch mit X auffüllen.
- **Gartenzaun (Rail Fence):** Zickzack über r Zeilen, dann zeilenweise lesen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Bei der Transposition werden Buchstaben ersetzt.“ | Vergleich: gleiche Säulen vor und nach der Transposition; in jeder Ansicht wandert derselbe Buchstabe auf einen anderen Platz. |
| „Die Häufigkeiten verraten hier das Verfahren nicht.“ | Vergleich: Säulen wie in der Sprache, Text trotzdem unlesbar: also Transposition. |
| „Zweimal verschlüsseln ist immer sicherer.“ | Zweimal: Tafel aller Stabpaare; bei u · v = Länge steht wieder der Klartext da. |
| „Der Stab selbst ist der Schlüssel.“ | Skytale: Holz, Messing oder Stift ändern nichts; nur die Dicke zählt, ein anderer Stab gleicher Dicke liest richtig. |
| „Leerstellen auffüllen ist egal.“ | Spalten: Wer falsch annimmt, alle Spalten seien gleich lang, liest Unsinn; Auffüllen verrät beim Knacken die Spaltenzahl. |

## Modelle (in `model.ts`)

Jedes Verfahren ist eine reine Umordnung: `order[j]` ist die Klartextstelle des j-ten Geheimzeichens. Verschlüsseln `c[j] = p[order[j]]`, Entschlüsseln `p[order[j]] = c[j]`. Gezählt wird nichts außer den Schritten (ein Zeichen schreiben bzw. ablesen).

## Ansichten (`mode`)

- `skytale` – Band um den Stab wickeln, längs beschreiben, abwickeln; Bob liest mit eigenem Stab; Tabelle daneben.
- `spalten` – Zeilen und Spalten mit Schlüsselwort, Schritt für Schritt in beide Richtungen.
- `zaun` – Gartenzaun mit 2 bis 6 Zeilen.
- `knacken` – alle Stabdicken bzw. Zaunhöhen durchprobieren; Spaltenreihenfolgen tauschen oder durchgehen.
- `vergleich` – Buchstabenhäufigkeit: Klartext, Transposition, Caesar nacheinander.
- `doppelt` – zweimal Skytale.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Regler und Aktionsknöpfe (vor, zurück, Abspielen, Stab drehen); Zellen, Stabdicken-Zeilen, Spalten, Stabpaare und Antworten antippbar, alles auch per Tastatur.

## Beispiele

Skytale dick und dünn, falscher Stab, anderes Material, Spalten mit ZAUBER, doppelte Buchstaben im Schlüsselwort, unvollständige Zeile, Gartenzaun, Knacken (Stab, Zaun, Spalten), Vergleich, Zweimal, Üben.

## Aufgaben

Grundniveau: Skytale verschlüsseln; entschlüsseln; Länge einer Zeile; Transposition erkennen; Spaltenreihenfolge; Gartenzaun. Erhöht: Spalten verschlüsseln; Spalten entschlüsseln; Zahl der Reihenfolgen; Stabdicke finden; Spaltenlänge; zweimal Skytale.

## Prüfwerte

- TREFFEN AM TURM, Stab 4: Zeilen TREF / FENA / MTUR / M → 13 Zeichen: TREF, FEN, AMT, URM. (nachgerechnet in den Tests)
- WIRSINDENTDECKT, ZAUBER: Reihenfolge der Spalten A, B, E, R, U, Z.
- Zaun mit 3 Zeilen: WIRSINDENTDECKT → WINCISNETETRDDK.
- n Spalten: n! Reihenfolgen, 5! = 120, 10! = 3 628 800.
- 12 Zeichen: Stab 3 und dann Stab 4 ergeben wieder den Klartext.

## Verwendete Kern-Bausteine

`src/sim-core` (Surface, TapTarget, roundRect, seededRandom) und `src/sim-core/info` (`prepareText`, `caesar`, `LETTER_FREQUENCY`, `factorial`, `monoFont`, `fill`). Kein neuer Kern.

## Modellgrenzen

- Keines der Verfahren schützt echte Geheimnisse.
- Die Skytale ist aus antiken Texten bekannt; ob sie wirklich zum Verschlüsseln diente, ist umstritten.
- Der gezeichnete Stab ist vereinfacht: vorne sichtbar, hinten nur angedeutet.

## Datenschutz und Daten

Eigene, selbst geschriebene Sätze. Texte bleiben im Browser, stehen aber lesbar im geteilten Link.

## Bilder

Runde 113 in `docs/BILDER-WUNSCHLISTE.md` (neue Fotos); vorhandene Fotos kopiert. Stab, Band, Tabellen und Säulen sind immer gezeichnet.
