# Datenspuren und Datenschutz (datenspuren) – Standard

Klassenstufen: 5–13 · Länder: BY NT7 2.2, Inf9 4, Inf10 1; BW 7.4, 8.4, B10.2, BF8, LF8; BE/BB 3.3, in-Z1; HB 4.2, Q1; HH M4, MVS; HE T2.3, Q2.4; MV 6.2; NI S1.3, S1.4, LF2.2 (11 und 12); NW IF5.2, WP6, EF4, Q5; RP LT3, IMG.1, GF1, LF9; SL 9.1.1; SH D1, N3, DB2; SN 8.2, LK9; ST K4; TH W2.2, Q4.4 (aus `docs/INFORMATIK-PLAN.md` Nr. 67). Im Plan steht 6–13; weil zwei zugeordnete Lernbereiche schon in Klasse 5 liegen, ist die Simulation ab 5 eingetragen. · Niveau: Sek I, GK, LK

## Lernziele

1. Erklären, warum Daten ohne Namen nicht automatisch anonym sind (Verknüpfen über Postleitzahl, Geburtsdatum, Geschlecht).
2. k-Anonymität in einfachen Worten beschreiben und den Effekt des Vergröberns an einer Tabelle prüfen, auch die Grenze (gleiche Antwort in einer Gruppe).
3. Verfolgung über Cookies eines eingebetteten Dienstes erklären und einschätzen, was Einstellungen ändern und was nicht.
4. Datensparsamkeit anwenden: Welche Angaben braucht ein Zweck wirklich?
5. Grundsätze der Datenschutz-Grundverordnung an Fällen zuordnen (Einführung, keine Rechtsberatung).

## Fehlvorstellungen (Ansicht „Irrtümer“ und in den Ansichten)

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Ohne Namen heißt anonym.“ | Verknüpfen: drei Merkmale lassen genau eine Zeile übrig. |
| „Ich habe nichts zu verbergen.“ | Aus den Spuren eines Tages folgt, wann niemand zu Hause ist. |
| „Ein privates Fenster macht unsichtbar.“ | Verfolgen: Seiten, Werbedienst und Netzbetreiber sehen die Besuche weiter. |
| „Eine einzelne Angabe verrät nichts, also auch nicht viele.“ | Jedes Merkmal allein passt zu mehreren, zusammen zu einer Person. |
| „Gelöscht ist überall gelöscht.“ | Kopien eines Fotos in Sicherung und Chats bleiben. |
| „Mit Einwilligung ist alles erlaubt.“ | Einwilligung gilt nur für den genannten Zweck, ist freiwillig und widerrufbar. |

## Modelle und Zählweise

- Verknüpfen: 24 erfundene Personen; Treffer = Zeilen, deren (vergröberte) Merkmale mit denen der Zielperson übereinstimmen; k = kleinste Gruppe über alle Zeilen.
- Verfolgen: sechs Besuche, ein eingebetteter Dienst auf fünf Seiten; Einstellungen Cookies, privates Fenster, Löschen, Blocker. Gezählt: gesehene Besuche und verschiedene Kennnummern. Das Wiedererkennen über Adresse und Browsermerkmale steht nur als Vermutung da.
- Datensparsamkeit: Rechenbeispiel mit 10 000 Menschen, Anteile werden multipliziert (Annahme: Merkmale unabhängig), Name, E-Mail, Kontakte und Dauerstandort zählen als direkt erkennbar.

## Ansichten (`mode`)

- `link` – Verknüpfen: Merkmale an- und ausschalten und vergröbern.
- `verfolgen` – Besuche Schritt für Schritt, was der Werbedienst sieht.
- `tag` – Spuren eines Tages als Zeitstrahl, Profil mit richtigen und falschen Schlüssen.
- `sparen` – Datensparsamkeit an vier Apps.
- `rechte` – zwölf Fälle zu Grundsätzen (Entwurf).
- `irrtum` – sechs Irrtümer.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte (von Hand)

- Volle Merkmale (5 Stellen, Datum, Geschlecht): jede Person ist eindeutig, k = 1.
- Zwei Stellen, Geburtsjahrzehnt, Geschlecht: zwölf Gruppen zu zwei, k = 2; eine Gruppe hat zweimal „Arzttermin ja“.
- Jedes Merkmal allein: PLZ passt zu 3, Geburtsdatum zu 2, Geschlecht zu 12 Personen.
- Verfolgen ohne Schutz: 5 Besuche gesehen, 1 Kennnummer.

## Modellgrenzen

Kleine erfundene Datensätze; echte Verknüpfungen nutzen viel größere Tabellen und Wahrscheinlichkeiten. k-Anonymität schützt nicht vor allem. Die Anteile bei der Datensparsamkeit sind erfundene Beispielzahlen. Rechtliche Sätze sind vereinfachte Entwürfe und keine Rechtsberatung.

## Datenschutz und Daten

Alle Personen, Orte, Seiten und Dienste sind erfunden (Domains unter `.example` und `.test`, erfundene Postleitzahlen). Die Simulation fragt keine Daten ab, liest nichts vom Gerät und speichert nichts.

## Bilder

Runde 122 in `docs/BILDER-WUNSCHLISTE.md`. Vorhandene Fotos (Lupe, Karteikasten, Handy, Laptop, Kamera, Kassenbon, Router, Puzzle, Klassenzimmer, Briefkasten) werden übernommen.
