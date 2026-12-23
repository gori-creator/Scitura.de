# Tabellen, Datensätze und Schlüssel (datenbank-tabellen) – normal

Klassenstufen: 7–10 (im Lehrplan-Eintrag 7–13, weil mehrere Länder das Thema erst in der Oberstufe nennen) · Länder: BY Inf9 2; BW BF3, LF3; BE/BB 3.7; HB 4.2, Q5; HH M4; HE T4, Q2.1; NI S1.4, 12–13 LF2.4; NW Q1; RP ID.1, GF1; SL 9.1.1; SH DB1; SN 9.1; TH W7.3.1, W2.2 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Tabellen lesen (`tabellenkalkulation`); bereitet `sql-abfragen`, `er-modell` und `normalisierung` vor.

## Lernziele

1. Tabelle, Attribut, Datensatz, Attributwert und Datentyp benennen und an einer Karteikarte wiederfinden.
2. Datensätze mit Bedingungen suchen und filtern, auch mit UND und ODER.
3. Datensätze sortieren und erklären, warum der Datentyp dabei wichtig ist.
4. Einen Primärschlüssel wählen und begründen, warum „hier eindeutig“ nicht reicht.
5. Zeigen, wie doppelte Daten zu Widersprüchen führen, und zwei Tabellen mit einem Fremdschlüssel lesen.

## Vereinbarungen

- Begriffe: Attribut (Spalte), Datensatz (Zeile), Attributwert (Feld), Datentyp (Zahl, Text, Ja/Nein).
- Bedingungen: gleich, ungleich, kleiner, größer, enthält. Groß- und Kleinschreibung spielt keine Rolle. Bei Texten heißt „kleiner“: im Alphabet weiter vorn.
- UND: beide Bedingungen müssen gelten. ODER: mindestens eine, auch beide zugleich.
- Sortieren ändert nur die Reihenfolge der Datensätze; jeder Datensatz bleibt zusammen. Bei Gleichstand bleibt die alte Reihenfolge, wenn kein zweites Attribut gewählt ist.
- Ein Primärschlüssel kennzeichnet jeden Datensatz eindeutig, auch jeden späteren.
- Alle Namen, Titel und Adressen sind erfunden.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Attribut und Attributwert sind dasselbe.“ | „Karte und Tabelle“: Die Spalte und das einzelne Feld werden getrennt markiert. |
| „ODER heißt: entweder das eine oder das andere.“ | „Suchen“: Auch Datensätze, für die beides gilt, sind Treffer. |
| „Beim Sortieren wird nur eine Spalte umgestellt.“ | „Sortieren“: Der ganze Datensatz wandert, die alte Zeile steht daneben. |
| „1020 kommt immer nach 96.“ | „Sortieren“: Als Text gespeichert steht 1020 vor 96. |
| „Der Name ist ein guter Schlüssel.“ | „Schlüssel“: Zwei Personen heißen gleich; neue Personen machen auch andere Kombinationen mehrdeutig. |
| „Doppelt gespeichert ist sicherer.“ | „Doppelte Daten“: Wird eine Stelle vergessen, widersprechen sich die Daten. |

## Ansichten (`mode`)

- `karte` – **Karte und Tabelle:** Feld antippen; Attributwert, Datensatz, Attribut oder Tabelle markieren.
- `suche` – **Suchen:** ein oder zwei Bedingungen, je Datensatz nachlesbar; nur Treffer zeigen (Filtern).
- `sortieren` – **Sortieren:** Attribut und Richtung, zweites Attribut bei Gleichstand, Zahlen als Text.
- `schluessel` – **Schlüssel:** Attribute auswählen, Doppelte sehen, neue Personen aufnehmen.
- `redundanz` – **Doppelte Daten:** eine Adresse ändern, in einer oder in zwei Tabellen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Bücher mit Jahr = 2021: 2 Treffer; Jahr > 2010 UND da = ja: 4 Treffer; Jahr > 2010 ODER da = ja: 6 Treffer.
- Bücher nach Seiten: 64, 96, 152, 188, 212, 212, 340, 1020; als Text: 1020, 152, 188, 212, 212, 340, 64, 96.
- Schlüssel: Nr eindeutig; Vorname + Nachname nicht (zweimal Mia Koch); Vorname + Nachname + Klasse nur, bis eine neue Person kommt.
- Adresse von Mia Koch: in einer Tabelle an 3 Stellen, mit zwei Tabellen an 1 Stelle.

## Verwendete Kern-Bausteine

`fill`, `txt`, `drawCard`, Tippflächen, `seededRandom`.

## Bilder

13 Fotos aus anderen Simulationen übernommen, 10 neue und das Titelbild bestellt: Runde 67 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Kleine Tabellen mit acht Datensätzen; echte Datenbanken haben Millionen und suchen mit einem Index.
- Nur drei Datentypen; echte Datenbanken kennen viele mehr, zum Beispiel Datum und Kommazahlen mit fester Stellenzahl.
- Leere Felder kommen nicht vor.
- Die Abfragesprache SQL kommt in einer eigenen Simulation vor.
- Datenschutz wird nur im Lernmaterial angesprochen.
