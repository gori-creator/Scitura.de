# Redundanz, Anomalien und Normalformen (normalisierung) – normal

Klassenstufen: 9–13 · Länder: BY Inf10 1; BW BF3, LF3; BE/BB in-1; HB Q5; HH MVS; HE T4, Q2.1; MV Q1.2; NI 12–13 LF2.4; NW Q1; SL 9.1.3; SH D2, DB1; ST K2.1 (aus `docs/INFORMATIK-PLAN.md`) · Baut auf `er-modell` (Nr. 29) und `sql-abfragen` auf (Tabelle, Primär- und Fremdschlüssel).

## Lernziele

1. Redundanz in einer Tabelle finden und Änderungs-, Einfüge- und Löschanomalie an Daten zeigen.
2. Funktionale Abhängigkeiten bestimmen: vom ganzen Schlüssel, von einem Teil des Schlüssels, von einer Nicht-Schlüssel-Spalte.
3. Eine Tabelle schrittweise in die 1., 2. und 3. Normalform bringen und jeden Schritt begründen.
4. Zeigen, dass der Verbund die Ausgangstabelle zurückliefert, und eine schlechte Zerlegung daran erkennen.

## Vereinbarungen

- Funktionale Abhängigkeit `X → Y`: Zu jedem Wert von X gehört genau ein Wert von Y. Sie folgt aus einer Regel, nicht aus den Daten.
- 1. NF: In jedem Feld steht genau ein Wert. 2. NF: dazu hängt keine Nicht-Schlüssel-Spalte nur von einem Teil des Schlüssels ab. 3. NF: dazu hängt keine Nicht-Schlüssel-Spalte über eine andere Nicht-Schlüssel-Spalte vom Schlüssel ab.
- Primärschlüssel unterstrichen, Fremdschlüssel mit Pfeil ↑ (wie im ER-Modell).
- Gefragt ist immer die direkte Abhängigkeit: `büro` hängt über `leitung` vom Kurs ab, also direkt von `leitung`.
- Alle Daten sind erfunden. Jede Beispieltabelle hat genau einen zusammengesetzten Schlüssel aus zwei Spalten.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Eine große Tabelle ist am übersichtlichsten.“ | „Anomalien“: Für ein neues Büro muss man mehrere Felder ändern, nach dem Zerlegen nur eins. |
| „Löschen entfernt nur, was ich meine.“ | „Anomalien“: Mit der letzten Zeile verschwindet auch der Kurs mit Leitung und Büro. |
| „Mehr Tabellen heißt mehr doppelte Daten.“ | „Zerlegen“: Fremdschlüssel wiederholen sich, die übrigen Angaben stehen nur noch einmal da. |
| „Beim Zerlegen gehen Daten verloren.“ | „Verbund“: Zeile für Zeile entsteht wieder die Ausgangstabelle. |
| „Man kann beliebig zerschneiden.“ | „Verbund“, schlechte Zerlegung: Es entstehen Zeilen, die nie eingetragen wurden. |
| „Abhängigkeiten liest man aus den Daten ab.“ | „Abhängigkeiten“: Daten können nur widerlegen; die Regel steht dabei. |

## Ansichten (`mode`)

- `anomalien` – **Anomalien:** ändern, einfügen, löschen, einmal in einer Tabelle, einmal zerlegt.
- `abhaengig` – **Abhängigkeiten:** Für jede Spalte bestimmen, wovon sie direkt abhängt. Gegenbeispiele stehen in den Daten.
- `zerlegen` – **Zerlegen:** von der Liste über 1. und 2. zur 3. Normalform.
- `verbund` – **Verbund:** Tabellen Zeile für Zeile wieder verbinden, gut und schlecht zerlegt.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Kurse: Schlüssel (`kind_id`, `kurs_id`); 2. NF mit 3 Tabellen, 3. NF mit 4 Tabellen.
- Der Verbund der vier Tabellen ergibt bei jedem Beispiel genau die Ausgangszeilen.
- Der Test berechnet Schlüssel und Normalform jeder Tabelle allgemein aus den Abhängigkeiten und vergleicht.

## Verwendete Kern-Bausteine

`fill`, `txt`, Tippflächen, `seededRandom`. Tabellen zeichnet die Simulation selbst.

## Bilder

10 Fotos aus anderen Simulationen übernommen, 7 neue und das Titelbild bestellt: Runde 55 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Mehrere Schlüsselkandidaten, Boyce-Codd- und 4. Normalform stehen nur im Lernmaterial.
- Manchmal bleibt man mit Absicht unter der 3. Normalform, etwa für schnelle Auswertungen. Auch das steht im Lernmaterial.
