# Datenbanken abfragen mit SQL (sql-abfragen) – Standard

Klassenstufen: 8–13 · Länder: BY Inf9 2, Inf10 1; BW BF3, LF3; BE/BB 3.7, in-Z1, in-1, in-2; HB Q5; HH M4, MVS; HE T4, Q2.2, Q2.5; MV Q1.1; NI S1.4, 12–13 LF2.4; NW Q3; RP ID.1; SL 9.1.4; SH DB1; SN 9.1, GK5, LK9; ST K2.2; TH W2.2 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `sql`, `datenbank-grundlagen`

## Lernziele

1. Tabellen lesen: Datensatz, Attribut, Primär- und Fremdschlüssel.
2. Mit SELECT, FROM und WHERE Spalten und Zeilen auswählen; Bedingungen mit AND, OR und NOT verknüpfen.
3. Ergebnisse mit ORDER BY sortieren und mit DISTINCT Doppelte entfernen.
4. Zwei Tabellen über Schlüssel verbinden und erklären, warum ohne Bedingung jede Zeile mit jeder kombiniert wird.
5. Mit GROUP BY und COUNT, SUM, AVG, MIN, MAX auswerten; WHERE und HAVING unterscheiden.
6. (Leistungskurs) Abfragen als Selektion, Projektion und Verbund der Relationenalgebra schreiben und zwei Reihenfolgen vergleichen.

## Vereinbarungen

- Eigene kleine SQL-Teilmenge, nur lesend: SELECT [DISTINCT], FROM, [INNER] JOIN … ON, Komma-Verbund, WHERE, GROUP BY, HAVING, ORDER BY [ASC|DESC], LIMIT; Vergleiche, AND, OR, NOT, LIKE, IS [NOT] NULL.
- Zwei feste, erfundene Datenbanken: Schulbibliothek (`buch`, `leser`, `leihe`) und Zoo (`tier`, `gehege`). In der englischen Fassung englische Namen; beide Schreibweisen werden verstanden.
- Text in einfachen Anführungszeichen, Vergleiche unterscheiden Groß- und Kleinschreibung. Schlüsselwörter und Namen dürfen groß oder klein sein.
- Auswertung in der Reihenfolge FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.
- NULL heißt „kein Wert“: Ein Vergleich mit NULL ist weder wahr noch falsch, die Zeile fällt heraus.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „SELECT wählt die Zeilen aus.“ | „Filtern per Klick“: SELECT ändert Spalten, WHERE ändert Zeilen. |
| „Eine Abfrage verändert die Tabelle.“ | Die Ausgangstabelle bleibt stehen, das Ergebnis ist eine neue Tabelle. |
| „Krimi AND Fantasy liefert beide Arten.“ | Ergebnis leer; erst OR liefert beide. |
| „JOIN hängt zwei Tabellen einfach aneinander.“ | „Verbund“: Jede Zeile wird mit jeder verglichen, nur passende Paare bleiben. |
| „COUNT zählt immer alle Zeilen.“ | COUNT(spalte) lässt NULL aus, mit GROUP BY gibt es eine Zahl je Gruppe. |
| „SQL läuft von oben nach unten ab.“ | „SQL tippen“ in Schritten: SELECT kommt fast zum Schluss. |

## Ansichten (`mode`)

- `klick` – **Filtern per Klick:** Zelle antippen = Bedingung, Spaltenkopf antippen = Spalte an oder aus; der SQL-Text entsteht mit.
- `tippen` – **SQL tippen:** eigene Abfrage oder Beispiel, Ablauf in Schritten, Fehlermeldung mit Stelle.
- `verbund` – **Verbund:** zwei Tabellen, Paare vergleichen, Kreuzprodukt gegen Verbund.
- `gruppe` – **Gruppieren:** Zeilen nach Gruppen gefärbt, Aggregat je Gruppe, HAVING.
- `algebra` – **Relationenalgebra:** Operatorbaum mit Zwischenergebnissen, zwei Reihenfolgen im Vergleich.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus, davon drei mit selbst geschriebenem SQL.

## Prüfwerte

- `SELECT titel FROM buch WHERE fach = 'Krimi'` → 3 Zeilen. Mit `AND jahr > 2010` → 2 Zeilen.
- `buch` × `leihe`: 8 · 8 = 64 Paare, Verbund über `id = buch_id`: 8 Zeilen.
- `SELECT fach, COUNT(*) FROM buch GROUP BY fach` → Krimi 3, Fantasy 2, Sachbuch 3.
- `tier` ⋈ `gehege`: 8 von 9 Tieren (ein Tier hat kein Gehege), Gehege „Teich“ kommt nicht vor.
- `COUNT(*)` über `tier` = 9, `COUNT(gehege_id)` = 8.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/sql/` (Zerteiler, Auswertung mit Zwischenschritten, Relationenalgebra), gedacht auch für `er-modell`, `normalisierung` und `datenbank-tabellen`.

## Modellgrenzen, die genannt werden

- Echte Datenbanksysteme können viel mehr (Unterabfragen, LEFT JOIN, INSERT, UPDATE, DELETE) und unterscheiden sich in Einzelheiten.
- Echte Systeme dürfen die Schritte umordnen, wenn das Ergebnis gleich bleibt.
- Ohne ORDER BY ist die Reihenfolge des Ergebnisses nicht festgelegt; hier bleibt sie wie in der Tabelle.
- In der Relationenalgebra gibt es keine doppelten Zeilen, SQL behält sie ohne DISTINCT.

## Bilder

Runde 33 in `docs/BILDER-WUNSCHLISTE.md`: `buecherregal`, `karteikasten`, `sieb`, `lupe`, `reissverschluss`, `muenzen`, `kuehe`, `trichter`, `zoo`, `rechenschieber`. Tabellen, Paare und Operatorbaum bleiben gezeichnet.
