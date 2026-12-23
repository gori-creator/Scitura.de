# Tabellenkalkulation: Formeln und Zellbezüge (tabellenkalkulation) – normal

Klassenstufen: 7–9 · Länder: BY Inf9 1; BW 9.P2; BE/BB 3.1; MV 7.3, 8.2; NI S1.4; SL 8.3.1; SH D3; TH W7.3.1 (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Grundrechenarten; bereitet `datenbank-tabellen` und Funktionen in Programmen vor.

## Lernziele

1. Zellen mit ihrer Adresse benennen und Wert und Formel einer Zelle unterscheiden.
2. Formeln mit Zellbezügen lesen und selbst schreiben, auch mit SUMME, MITTELWERT, MAX und MIN.
3. Vorhersagen, wie sich relative und absolute Bezüge beim Kopieren ändern, und den passenden Bezug wählen.
4. Mit WENN eine Entscheidung in einer Zelle treffen.
5. Verkettete Funktionen als Datenflussdiagramm lesen und eine passende Diagrammart zu Daten wählen.

## Vereinbarungen

- Schreibweise je Sprache: Deutsch `=WENN(B2>=50;"ja";"nein")` mit Semikolon und Dezimalkomma, Englisch `=IF(B2>=50,"yes","no")` mit Komma und Dezimalpunkt. Das Eingabefeld versteht die Funktionsnamen beider Sprachen und immer auch das Semikolon.
- Funktionen: SUMME/SUM, MITTELWERT/AVERAGE, MAX, MIN, ANZAHL/COUNT, WENN/IF, RUNDEN/ROUND.
- Punkt vor Strich, Klammern, Vergleiche `=`, `<>`, `<`, `<=`, `>`, `>=`.
- Leere Zellen zählen beim Rechnen als 0; MITTELWERT, MAX, MIN und ANZAHL übergehen leere Zellen und Texte.
- `$` hält beim Kopieren den Teil dahinter fest: `$B$2` beides, `$B2` die Spalte, `B$2` die Zeile.
- Fehler: `#DIV/0!` (Teilen durch null), `#WERT!` (mit Text gerechnet), `#BEZUG!` (Bezug außerhalb der Tabelle), `#ZIRKEL!` (Formel braucht sich selbst).
- Alle Tabellen sind erfunden.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „In der Zelle steht das Ergebnis.“ | „Tabelle“: Die Zelle enthält eine Formel; ändert man einen Wert, ändert sich das Ergebnis mit. |
| „Beim Kopieren bleibt die Formel gleich.“ | „Kopieren“: Relative Bezüge wandern mit. |
| „`$` hat etwas mit Geld zu tun.“ | „Kopieren“: `$` hält Spalte oder Zeile fest. |
| „Ich kann das Ergebnis auch einfach eintippen.“ | „Selbst schreiben“: Die Formel wird mit anderen Werten noch einmal geprüft. |
| „WENN prüft alle Zeilen auf einmal.“ | „WENN“: Jede Zelle entscheidet nur für ihre eigene Zeile. |
| „Jede Diagrammart passt zu allen Daten.“ | „Diagramm“: Ein Kreis zeigt Anteile, eine Linie einen Verlauf. |

## Ansichten (`mode`)

- `tabelle` – **Tabelle:** Zelle antippen, Adresse, Wert und Formel lesen, Werte ändern.
- `kopieren` – **Kopieren:** Formel mit vier Arten von Bezügen in andere Zellen kopieren.
- `schreiben` – **Selbst schreiben:** 8 Aufträge, die Formel wird mit zwei Datensätzen geprüft.
- `wenn` – **WENN:** Bedingung einstellen und je Zeile verfolgen.
- `fluss` – **Datenfluss:** Formel als Diagramm verketteter Funktionen, Schritt für Schritt.
- `diagramm` – **Diagramm:** Säulen, Linie oder Kreis zu drei Datensätzen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Kiosk: 1,50 € · 4 = 6 €, 0,80 € · 10 = 8 €, 2,00 € · 3 = 6 €, 0,50 € · 12 = 6 €; Summe 26 €.
- `=B2*C2` aus D2 nach D4 kopiert: `=B4*C4`; nach E2 kopiert: `=C2*D2`.
- `=B2*$F$1` aus D2 nach D5 kopiert: `=B5*$F$1`; `=B$2+$A3` um eine Zeile und eine Spalte verschoben: `=C$2+$A4`.
- `=WENN(B2>=50;"ja";"nein")`: 50 → ja, 49 → nein.
- `=2+3*4` = 14, `=(2+3)*4` = 20, `=1/0` → `#DIV/0!`.

## Verwendete Kern-Bausteine

`fill`, `txt`, `drawCard`, Tippflächen, `seededRandom`.

## Bilder

9 Fotos aus anderen Simulationen übernommen, 11 neue und das Titelbild bestellt: Runde 66 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Kleine Tabelle mit wenigen Funktionen; echte Programme haben Hunderte.
- Namen für Zellen, mehrere Tabellenblätter, Filter und Pivot-Tabellen kommen nicht vor.
- Manche Programme schreiben Fehler und Funktionen etwas anders.
- Dezimalzahlen werden im Computer gerundet gespeichert; angezeigt werden höchstens zwei Stellen.
