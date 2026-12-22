# Caesar-Verschlüsselung (caesar) – Standard

Klassenstufen: 5–13 (Plan: 5–11; erweitert, weil die Zuordnung auch Jahrgang 12 und 13 nennt) · Länder: BY Inf11 2; BW 7.4, 10.M1; BE/BB in-3.3; HB 2.2, Q1; HH W2, S2.2; HE T5, E.5; MV 7.2; NI S1.3, 11 LF2.1; NW IF1.2, WP1; RP LT3, ID.2; SL 8.1.2, 8.1.3, E4, H7; SN 8.W; ST 10.1.2; TH W7.1, W2.1, E3.1, Q4.4 (aus `docs/INFORMATIK-PLAN.md` Nr. 9) · Niveau: ab Klasse 5 („Chiffrierscheibe“, „Ver- und Entschlüsseln“), Sek I („Knacken“, „Beliebige Substitution“), Oberstufe („Wie sicher?“, erhöhte Aufgaben)

## Lernziele

1. Klartext, Geheimtext, Schlüssel und Verfahren unterscheiden.
2. Mit der Chiffrierscheibe und mit Nummern ver- und entschlüsseln.
3. Einen Caesar-Text mit Brute Force knacken und den Schlüsselraum angeben.
4. Erklären, warum 26! Schlüssel eine Substitution trotzdem nicht sicher machen.
5. Das Prinzip von Kerckhoffs erklären und anwenden.

## Vereinbarungen

- A = 0 bis Z = 25; Verschlüsseln: (x + k) mod 26, Entschlüsseln: (x − k) mod 26.
- Klartext außen und blau, Geheimtext innen und orange; immer auch beschriftet.
- Umlaute und ß werden vorher sichtbar ersetzt (Ä → AE, ß → SS), Akzente entfallen. Leer- und Satzzeichen sowie Ziffern bleiben stehen; auf Wunsch nur Buchstaben in Fünfergruppen.
- 26 Verschiebungen, davon 25 brauchbare Schlüssel (0 ändert nichts).
- Der Geheimtext beim Knacken stammt aus festen, selbst geschriebenen Sätzen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Zweimal verschlüsseln ist doppelt sicher.“ | „Zweimal verschlüsseln?“: Zwei Schlüssel wirken wie einer; bei zusammen 26 steht der Klartext wieder da. |
| „Ein geheimes Verfahren ist sicher.“ | „Was weiß Eve?“: Entscheidend ist der Schlüssel, nicht das Verfahren. |
| „Viele Schlüssel bedeuten automatisch Sicherheit.“ | Beliebige Substitution: 26! Schlüssel, aber der häufigste Buchstabe bleibt sichtbar. |
| „Nach Z geht es nicht weiter.“ | Scheibe mit Schlüssel 5 und Y: Die Scheibe ist rund, die Rechnung zieht 26 ab. |
| „Der Geheimtext verrät gar nichts.“ | Wortlängen, Ziffern und doppelte Buchstaben bleiben sichtbar (Aufgabe 6, Fünfergruppen). |

## Ansichten (`mode`)

- `scheibe` – **Chiffrierscheibe:** innere Scheibe ziehen, Buchstaben antippen, Rechnung mit Nummern.
- `text` – **Ver- und Entschlüsseln:** eigener Text, Klartext und Geheimtext gleichzeitig, Einzelschritt und Abspielen.
- `knacken` – **Knacken:** Brute Force über 25 Schlüssel, 99 Rätsel oder eigener Geheimtext, Tipp mit Buchstabenhäufigkeit.
- `tausch` – **Beliebige Substitution:** Tauschtabelle durch Antippen, Mischen oder Schlüsselwort ändern.
- `sicher` – **Wie sicher?:** Schlüsselräume und Zeit, zweimal verschlüsseln, Prinzip von Kerckhoffs.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Aufgaben

Grundniveau: Buchstabe an der Scheibe; Wort verschlüsseln; Wort entschlüsseln; Schlüssel aus einem Paar; Schlüssel ablesen; Buchstabenmuster. Erhöht: Wort knacken; zwei Schlüssel zusammenfassen; Entschlüsseln durch Verschlüsseln; Schlüsselwort-Alphabet; Zahl der Tauschtabellen; Kerckhoffs.

## Prüfwerte

- Schlüssel 3: VENI VIDI VICI → YHQL YLGL YLFL; Schlüssel 13 zweimal ergibt den Klartext.
- Y mit Schlüssel 5: 24 + 5 = 29, 29 − 26 = 3, also D.
- 26! = 403 291 461 126 605 635 584 000 000; bei 10⁹ Versuchen pro Sekunde rund 1,3 · 10¹⁰ Jahre.
- 26⁸ = 208 827 064 576; bei 10⁹ Versuchen pro Sekunde rund 3,5 Minuten.
- Alle Werte prüfen `tests/caesar.test.ts` und `tests/krypto-kern.test.ts`.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/crypto` (`prepareText`, `caesar`, `substitute`, `keywordAlphabet`, `bruteForce`, `LETTER_FREQUENCY`, `drawDisc`), gedacht auch für Nr. 58 bis 61 (Vigenère, Häufigkeitsanalyse). Dazu `monoFont` aus `src/sim-core/info`.

## Modellgrenzen, die genannt werden

- Caesar und jede einfache Substitution schützen keine echten Geheimnisse.
- „Sicher“ heißt: kein praktikabler Angriff bekannt, Schlüssel zufällig und lang genug.
- Versuche pro Sekunde sind eine einstellbare Annahme.

## Datenschutz und Daten

Texte bleiben im Browser. Der eingegebene Text steht aber lesbar im geteilten Link; das Lernmaterial weist darauf hin. Häufigkeitstabellen mit Quelle in `src/sim-core/info/crypto/frequency.ts`.

## Bilder

Runde 29 in `docs/BILDER-WUNSCHLISTE.md`: `scheibe`, `brief`, `tafel`, `zettel`, `schloss`, `bund`, `lupe`, `buchstaben`, `rechner`, `plan`. Scheibe, Alphabete, Texte und Balken bleiben gezeichnet.
