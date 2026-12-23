# Hashwerte und digitale Signatur (hashwert-signatur) – Standard

Klassenstufen: 9–13 · Länder: BY Inf11 2; BW 10.3, BF8, LF1, LF8; HB Q1; HH S2.2; HE T5, E.5; MV Q5.2; NI S1.3, 12–13 LF2.1; RP ID.2, GF3, LF3; SL H6; SH N2; SN GK4 (aus `docs/INFORMATIK-PLAN.md` Nr. 64) · Niveau: ab Klasse 9 (Hashwert, Integrität), Oberstufe (Kollisionen, Signatur, Zertifikat)

## Lernziele

1. Eigenschaften einer Hashfunktion nennen: feste Länge, kleine Änderung ändert viel, Einbahnstraße.
2. Erklären, warum es Kollisionen geben muss und warum mehr Bit mehr Versuche verlangen.
3. Die Integrität einer Datei mit einem Hashwert prüfen und die Grenze gegen Fälscher erklären.
4. Signieren und Prüfen mit privatem und öffentlichem Schlüssel beschreiben und Fehlerursachen unterscheiden.
5. Eine Zertifikatskette von der Webseite bis zur Wurzel prüfen.
6. Passwörter als Hash mit Salt speichern und begründen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Ein Hashwert ist eine Verschlüsselung und lässt sich zurückrechnen.“ | „Hashwert“, Teil „Rückwärts?“: nur Probieren hilft, und der gefundene Text ist ein anderer. |
| „Kleine Änderung, kleiner Unterschied.“ | „Hashwert“: ein Zeichen geändert, etwa die Hälfte der Bit kippt. |
| „Gleicher Hashwert heißt immer gleiche Datei.“ | „Kollisionen“: bei wenigen Bit findet man schnell zwei Texte mit demselben Wert. |
| „Ein Hashwert allein schützt gegen Fälscher.“ | „Integrität“: Fälscher tauscht Datei und Hashwert, Bob merkt nichts. |
| „Signieren heißt verschlüsseln.“ | „Signatur“: Die Nachricht steht lesbar auf dem Weg. |
| „Mit dem öffentlichen Schlüssel kann man unterschreiben.“ | „Signatur“, Fall „mit öffentlichem Schlüssel“: die Prüfung schlägt fehl. |
| „Das Schloss im Browser heißt, die Seite ist ehrlich.“ | „Zertifikat“, Fall „ähnlicher Name“: alle Prüfungen bestehen. |

## Algorithmen und Modelle

- **Lern-Hashfunktion (nicht sicher):** FNV-1a 32 Bit über die UTF-8-Bytes, dann der Abschluss `fmix32` von MurmurHash3, davon die oberen k Bit (k = 8, 12, 16, 20, 24, 32). Referenzwerte im Test.
- **Kollisionssuche:** Texte „Zettel s-i“ (s = Startwert, i = 1, 2, …) der Reihe nach; gezählt werden berechnete Hashwerte.
- **Signatur (Lernmodell):** s = h^d mod n, Prüfen s^e mod n = h mit kleinen RSA-Zahlen (n etwas größer als 2¹⁶). Kein Padding.
- **Zertifikat (Modell):** Name, Aussteller, Gültigkeit, öffentlicher Schlüssel, Signatur des Ausstellers. Geprüft wird von unten nach oben; fester Vergleichstag 01.03.2027.
- **Passwörter:** gespeichert als Klartext, Hash oder Salt und Hash; gezählt werden Hashberechnungen eines Angreifers mit Wortliste.

## Ansichten (`mode`)

`hash` (vergleichen, Rechenweg, rückwärts), `kollision`, `integritaet`, `signatur`, `zertifikat`, `passwort`, `ueben`.

## Interaktion

Texte eintippen, Regler für Bit und Startwert, Schritte vor und zurück, Fälle wählen, Antworten antippen (auch mit Tastatur).

## Aufgaben

Grundniveau: Länge des Hashwerts, gekippte Bit zählen, Einbahnstraße, Integrität, Schlüssel für Signatur, Lesbarkeit der signierten Nachricht. Erhöht: Zahl der möglichen Werte, Kollision in einer Mini-Hashfunktion, Versuche bei k Bit, Zertifikatsfehler, Signatur nachrechnen und Ursache, Salt und Aufwand.

## Prüfwerte

FNV-1a: "" → 811c9dc5, "a" → e40c292c, "foobar" → bf9cf968. fmix32(1) = 514e28b7. Geburtstagsabschätzung √(π/2 · 2^k): k = 16 → etwa 321.

## Modellgrenzen

Die Hashfunktion ist nicht sicher und nur 8 bis 32 Bit lang (üblich sind 256 Bit). Signaturen ohne Padding mit winzigen Zahlen. Zertifikate ohne Sperrlisten und weitere Felder. Passwortspeicherung mit schnellem Hash; in der Praxis nimmt man langsame Verfahren.

## Datenschutz und Daten

Alle Namen und Adressen sind erfunden (`.example`), nichts wird gespeichert oder gesendet.

## Bilder

Neun vorhandene Fotos wiederverwendet (Ausweiskarte, Briefsiegel, Karteikasten, Lupe, Paket, Siegelstempel, Stempel, Torte, Zahlenschloss); neu auf der Wunschliste (Runde 119): Mixer, Fleischwolf, Fingerabdruck, Füller, Urkunde, Salzstreuer. Jedes hat eine gezeichnete Ersatzgrafik.
