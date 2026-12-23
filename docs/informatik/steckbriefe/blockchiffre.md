# Moderne Blockchiffren (vereinfacht) (blockchiffre) – Standard

Klassenstufen: 8–13 · Länder: BW 8.4; NI 12–13 LF2.1; SN LK8 (aus `docs/INFORMATIK-PLAN.md`, Nr. 76) · Thema: `blockchiffren` · Niveau: Sek I (Grundniveau) und Oberstufe (erhöhtes Niveau)

Abweichung vom Plan: Dort steht Klasse 12–13. Weil die Simulation auch dem Lernbereich 8.4 (Jahrgangsstufe 8) zugeordnet ist, beginnt sie bei Klasse 8.

## Lernziele

1. Die drei Schritte einer Runde (XOR mit dem Rundenschlüssel, Ersetzen, Vertauschen) ausführen und rückwärts entschlüsseln.
2. Den Lawineneffekt untersuchen und erklären, wozu mehrere Runden dienen.
3. Begründen, warum man Ersetzen (Verwirrung) und Vertauschen (Streuung) braucht.
4. Betriebsarten (ECB, CBC, Zählerbetrieb) vergleichen und erkennen, dass Verschlüsseln nicht vor Verändern schützt.
5. Den Einfluss der Schlüssellänge berechnen.

## Modell (Lernmodell, nicht sicher)

Block und Schlüssel 16 Bit, Bit 1 links. Runde i: XOR mit K_i, Ersetzen jeder 4-Bit-Gruppe mit einer eigenen Tabelle, Vertauschen (im 4×4-Feld werden Zeilen zu Spalten). Am Ende XOR mit K_(r+1). K_i = K um 5·(i − 1) Stellen nach links gedreht, XOR (i − 1). Runden 1 bis 6. Kein Nachbau eines echten Standards.

Tabelle (x → S(x), hexadezimal): 0→2, 1→9, 2→E, 3→4, 4→F, 5→0, 6→3, 7→A, 8→5, 9→C, A→8, B→7, C→6, D→B, E→D, F→1.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Das Verfahren muss geheim bleiben.“ | Irrtum 1: dasselbe offene Verfahren, falscher Schlüssel liefert Unsinn (Kerckhoffs). |
| „Mehr Runden machen es beliebig sicherer.“ | Irrtum 2: Lawineneffekt bleibt ab etwa 4 Runden bei 8 von 16 Bit, es bleiben 65 536 Schlüssel. |
| „Doppelt so langer Schlüssel heißt doppelt so sicher.“ | Irrtum 3 und „Schlüssellänge“: 32 statt 16 Bit sind 65 536-mal so viele Schlüssel. |
| „Gleicher Text darf gleich aussehen.“ | Irrtum 4 und „Betriebsart“: ECB lässt das Muster sichtbar. |
| „Eine selbst erdachte Verschlüsselung ist sicher.“ | Irrtum 5: Ohne Ersetzen sieht die Ausgabe wirr aus und ist doch vorhersagbar. |
| „Verschlüsseln schützt auch vor Verändern.“ | Irrtum 6 und „Betriebsart“: gekipptes Bit im Geheimbild, keine Fehlermeldung. |

## Ansichten (mode)

- `runde`: Schritt für Schritt durch alle Runden, vorwärts und rückwärts.
- `lawine`: ein Bit in Klartext oder Schlüssel kippen, geänderte Bits je Runde.
- `wirrung`: ohne Ersetzen oder ohne Vertauschen.
- `betrieb`: Pixelbild mit ECB, CBC oder Zählerbetrieb, ein Geheimblock kann verändert werden.
- `laenge`: Schlüsselzahl und Dauer des Durchprobierens bei angenommener Geschwindigkeit.
- `irrtum`, `ueben`.

## Interaktion

Klartext und Schlüssel als vier Hex-Ziffern oder zwei Zeichen; Rundenzahl, Schritt, gekipptes Bit; Antippen von Bits, Blöcken und Spalten, alles auch per Tastatur.

## Aufgaben

Grundniveau (Arten 1–6): XOR, Ersetzen, Vertauschen, unterschiedliche Bits zählen, Zahl der Schlüssel, Begriffe. Erhöhtes Niveau (7–12): XOR und Ersetzen für eine Gruppe, Ersetzen rückwärts, Rundenschlüssel, Verkettung (CBC), längere Schlüssel, Folgen fehlender Schritte.

## Prüfwerte

- XOR: 4869 ⊕ 3A94 = 72FD.
- Ersetzen: 72FD → S(7) S(2) S(F) S(D) = AE1B.
- Vertauschen: AE1B = 1010 1110 0001 1011 → Spalten: 1101 0100 1110 0101 = D4E5.
- K = 3A94, 4 Runden: „Hi“ (4869) → 24D3.
- Schlüssel bei 16 Bit: 65 536; bei 10⁹ Versuchen je Sekunde im Mittel etwa 33 µs.

## Modellgrenzen

16-Bit-Blöcke und 16-Bit-Schlüssel lassen sich in Sekundenbruchteilen vollständig durchprobieren. Echte Verfahren werden nur beschrieben (AES: 128-Bit-Blöcke, Schlüssel 128, 192 oder 256 Bit, 10, 12 oder 14 Runden). Echtheit (Authentifizierung) wird genannt, nicht gezeigt. Keine Funktion zum Brechen fremder Verschlüsselung.

## Verwendete Kern-Bausteine

`Surface`, `TapTarget`, `seededRandom`, `roundRect`, `drawCard`.

## Datenschutz und Daten

Alle Werte und Pixelbilder sind erfunden und werden in der Simulation erzeugt.

## Bilder

Fotos zu Alltagsbezügen (Kartenmischen, Stempel, Zahlenschloss, Schlüssel, Tresor, Speichergeräte, Puzzle, Mixer, Teig); vorhandene werden wiederverwendet, fehlende stehen in `docs/BILDER-WUNSCHLISTE.md`, Runde 131. Bits, Felder, Diagramme und Pixelbilder sind immer gezeichnet.
