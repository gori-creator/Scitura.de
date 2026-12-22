# ER-Modell und relationales Schema (er-modell) – normal

Klassenstufen: 9–13 · Länder: BY Inf9 2, Inf10 1; BW BF3, LF3; BE/BB 3.7, in-1; HB Q5; HH MVS; HE T4, Q2.1; MV Q1.2; NI 12–13 LF2.4; NW Q1; RP ID.1; SL 9.1.2, 9.1.3; SH DB1; SN 9.1, GK5, LK9; ST K2.1 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `sql-abfragen` auf (Tabelle, Zeile, Schlüssel), geht aber auch ohne.

## Lernziele

1. In einem Text Entitätstypen, Attribute, Beziehungen und bloße Beispielwerte unterscheiden.
2. Ein ER-Diagramm in Chen-Notation lesen (Rechteck, Ellipse, Raute, unterstrichener Schlüssel).
3. Kardinalitäten 1 : 1, 1 : n und n : m aus einer Regel bestimmen und mit Daten vergleichen.
4. Ein ER-Diagramm nach festen Regeln in Tabellen mit Primär- und Fremdschlüsseln überführen.
5. Begründen, warum n : m eine eigene Tabelle braucht.

## Vereinbarungen

- Chen-Notation, senkrecht gezeichnet: Entitätstypen links, Attribute rechts, die Zeichen 1, n, m stehen an der Linie.
- Leserichtung: Eine Klasse hat viele Kinder heißt Klasse : Kind = 1 : n. Das n steht bei Kind.
- `1` heißt „höchstens ein Partner“. Ob ein Partner da sein muss, unterscheidet die Simulation nicht (im Lernmaterial genannt).
- Schlüssel sind eigene Nummern (`kind_id`). Primärschlüssel unterstrichen, Fremdschlüssel mit Pfeil ↑.
- Überführung: Entitätstyp → Tabelle; 1 : n → Fremdschlüssel auf der n-Seite; 1 : 1 → Fremdschlüssel in einer der beiden Tabellen (hier der unteren) ohne doppelte Werte; n : m → eigene Tabelle mit beiden Schlüsseln. Attribute der Beziehung wandern mit.
- Alle Namen und Daten sind erfunden.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Kardinalität liest man an den Daten ab.“ | „Kardinalitäten“: Zwei Klassen mit je einem Kind passen zu 1 : 1, die Regel verlangt trotzdem 1 : n. |
| „Jedes Hauptwort wird ein Entitätstyp.“ | „Vom Text zum Modell“: Raum ist ein Attribut, Ada nur ein Wert. |
| „Der Fremdschlüssel kommt auf die Seite mit der 1.“ | „Tabellen“: Bei 1 : n steht er auf der n-Seite; im Fehlerbeispiel (Üben) steht 7a sonst doppelt. |
| „Jede Beziehung wird eine Tabelle.“ | „Tabellen“: Nur bei n : m kommt eine vierte Tabelle dazu. Antippen der Raute zeigt den Wechsel. |
| „Bei n : m schreibt man mehrere Nummern in ein Feld.“ | „Üben“: Schemafehler finden, richtige Lösung mit eigener Tabelle. |

## Ansichten (`mode`)

- `text` – **Vom Text zum Modell:** vier Texte, je elf markierte Wörter einordnen, das Diagramm wächst mit.
- `karten` – **Kardinalitäten:** sechs Paare mit Regel, Datensätze verbinden, Kardinalität wählen.
- `tabellen` – **Tabellen:** in fünf Schritten zum Schema, wahlweise mit Beispieldaten; Kardinalitäten änderbar.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Schule (1 : n und n : m): 4 Tabellen, 3 Fremdschlüssel; `Belegung(kind_id, kurs_id, note)`, beide Schlüssel zusammen Primärschlüssel.
- Sportverein (1 : 1 und 1 : n): 3 Tabellen, 2 Fremdschlüssel; `Mitglied` bekommt `team_id` und `nummer`.
- Zweimal n : m: 5 Tabellen, 4 Fremdschlüssel.
- Verbindungen 7a–Ada, 7b–Ben: engste Kardinalität 1 : 1, Regel 1 : n.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`. Diagramm und Tabellen zeichnet die Simulation selbst.

## Bilder

15 Fotos: zehn aus anderen Simulationen übernommen (klassenzimmer, fussball, buecherregal, karteikasten, ausweis, schluesselbund, puzzle, lupe, klemmbrett, schubladen), fünf neue und das Titelbild bestellt: Runde 54 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Min-Max-Angaben, schwache Entitätstypen, Beziehungen zwischen mehr als zwei Typen und Vererbung (is-a) stehen nur im Lernmaterial.
- Es gibt andere Schreibweisen (Krähenfuß, UML). Die Aussage bleibt dieselbe.
