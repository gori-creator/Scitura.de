# Codes knacken: Häufigkeitsanalyse (haeufigkeitsanalyse) – Standard

Klassenstufen: 7–13 · Länder: BY Inf11 2; BW 7.4; HH W2, S2.2; HE E.5; NI S1.3, 11 LF2.1; NW WP1; RP LT3; SL 8.1.3, E5; SN LK8; TH W7.1, W2.1, E3.1 (aus `docs/INFORMATIK-PLAN.md` Nr. 59) · Niveau: ab Klasse 7 („Zählen“, „Caesar knacken“), Sek I und Oberstufe („Substitution“, „Grenzen“, „Gegenmittel“)

## Lernziele

1. Buchstaben, Paare und Wörter auszählen und mit den üblichen Häufigkeiten einer Sprache vergleichen.
2. Einen Caesar-Geheimtext durch Verschieben der Verteilung knacken und den Abstand (Chi-Quadrat) erklären.
3. Eine monoalphabetische Substitution schrittweise aus Häufigkeiten, Paaren und kurzen Wörtern erschließen.
4. Begründen, wann die Analyse versagt (kurzer oder ungewöhnlicher Text, falsche Sprache).
5. Gegenmittel nennen (Homophone, Leerzeichen weglassen) und ihre Grenzen kennen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Der häufigste Buchstabe ist immer E.“ | „Grenzen“: Trefferquote bei kurzen Texten, Text ohne E, Text mit vielen Z. |
| „26! Schlüssel, also sicher.“ | „Substitution“: Man knackt Buchstabe für Buchstabe, ohne Schlüssel durchzuprobieren. |
| „Man muss alle Schlüssel durchprobieren.“ | „Caesar“: Die Verteilung zeigt den Schlüssel; „Substitution“: 26! muss niemand probieren. |
| „Die Analyse klappt bei jedem Text.“ | „Grenzen“: Länge 20 gegen Länge 640. |
| „Häufigkeiten sind in jeder Sprache gleich.“ | „Zählen“: Vergleichssprache umschalten, Abstand wird größer. |

## Ansichten (`mode`)

- `zaehlen` – Buchstaben, Paare oder häufige Wörter eines Textes auszählen (Beispieltexte oder eigener), Balken gegen die Sprache.
- `caesar` – Verteilung schieben, bis sie passt; Abstand für alle 26 Verschiebungen.
- `tausch` – Substitution knacken: Geheimbuchstabe antippen, Klarbuchstabe antippen; Tausch, Zurück, Tipp.
- `grenzen` – Textlänge und Textart ändern: Wie oft ist der häufigste Buchstabe wirklich E?
- `gegen` – Gegenmittel: Homophone und fehlende Leerzeichen flachen die Verteilung ab; Verweis auf Vigenère.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Modell und Zählweise

- Gezählt werden die Buchstaben A bis Z nach dem Ersetzen (Ä → AE, ß → SS). Paare zählen nur innerhalb eines Wortes.
- Abstand: Chi-Quadrat, Summe über (gezählt − erwartet)² / erwartet. 0 = genau wie erwartet.
- Häufigkeiten sind Richtwerte (Kern `LETTER_FREQUENCY`: Beutelspacher für Deutsch, Lewand für Englisch), auf 100 % normiert.
- „Trefferquote“: 200 zusammenhängende Ausschnitte mit festem Startwert.

## Prüfwerte

- „ANNA BADET“: A 3, N 2, B 1, D 1, E 1, T 1; Paare AN, NN, NA, BA, AD, DE, ET je 1.
- Chi-Quadrat: erwartet 4 und 5, gezählt 8 und 10: 16/4 + 25/5 = 9.
- Alle langen Beispieltexte: für jeden Schlüssel 1 bis 25 liefert der Caesar-Vorschlag genau diesen Schlüssel.

## Aufgaben

Grundniveau: Zählen; häufigster Buchstabe; Prozentsatz; Sprachwissen; Schlüssel aus der Annahme E; Wort mit diesem Schlüssel entschlüsseln. Erhöht: häufigstes Paar; kurzes Wort erraten; Chi-Quadrat rechnen; kleinsten Abstand wählen; Homophone verteilen; Grenzen beurteilen.

## Modellgrenzen

Häufigkeiten schwanken je Textsorte; ein Tipp ist eine Vermutung. Homophone verstecken Paare nicht vollständig. Moderne Verfahren lassen sich so nicht angreifen.

## Datenschutz

Alle Texte selbst geschrieben. Eingaben bleiben im Browser, stehen aber im geteilten Link.

## Bilder

Runde 114 in `docs/BILDER-WUNSCHLISTE.md`. Vorhandene Fotos (Lupe, Buch, Brief, Buchstabensteine, Umschlag, Zettel, Notizblock) werden wiederverwendet; neu: Zeitung, Strichliste, Tastatur, Detektiv-Notizbuch, Setzkasten mit Lettern.
