# Binäre Suchbäume (binaerbaum) – Schwerpunkt

Klassenstufen: 11–13 · Länder: BY Inf12 3; BW BF2, LF2, LF5; HB Q8; HH S3.1; HE Q1.4; NI 12–13 LF1.3; NW Q1, Q2; RP LF4; SL H4; SH AD3; SN LK2; TH Q4.3 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `baeume`, `suchen`

## Lernziele

1. Fachwörter sicher verwenden: Knoten, Wurzel, Blatt, Kind, Teilbaum, Ebene, Höhe.
2. Die Suchbaum-Eigenschaft nennen und prüfen: links alles kleiner, rechts alles größer, und zwar im ganzen Teilbaum.
3. In einem Suchbaum suchen und die angesehenen Knoten zählen; begründen, warum ein ganzer Teilbaum wegfällt.
4. Werte einfügen; jeder neue Wert wird ein Blatt.
5. Werte löschen und die drei Fälle unterscheiden (Blatt, ein Kind, zwei Kinder mit Ersatzwert).
6. Preorder, Inorder und Postorder ausführen, das rekursive Programm lesen und den Zweck nennen.
7. Den Einfluss der Reihenfolge auf die Höhe erklären; ausgeglichene und entartete Bäume vergleichen.
8. Suchbaum, verkettete Liste und sortiertes Feld nach dem Aufwand vergleichen.

## Vereinbarungen

- **Höhe = Zahl der Ebenen.** Ein einzelner Knoten hat die Höhe 1, der leere Baum die Höhe 0. Manche Bücher zählen die Kanten (dann immer 1 weniger); das Lernmaterial nennt beides.
- Gezählt werden **angesehene Knoten**. Je Knoten fällt eine Entscheidung: gefunden, links oder rechts.
- Jeder Wert kommt höchstens einmal vor. Ein doppelter Wert wird nicht eingefügt.
- Löschen mit zwei Kindern: Ersatz ist der kleinste Wert im rechten **oder** der größte Wert im linken Teilbaum; beides ist richtig.
- Programmtext in der Lehrsprache mit `k.wert`, `k.links`, `k.rechts` und `None` für „kein Knoten“.
- Vergleich der Strukturen: Gezählt wird, was im schlechtesten Fall angesehen, verschoben oder umgehängt wird.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Es genügt, jeden Knoten mit seinen beiden Kindern zu vergleichen.“ | Aufgabe „Ist das ein Suchbaum?“: Alle Kinder passen, aber ein Enkel steht im falschen Teilbaum. |
| „Ein neuer Wert kommt zwischen zwei Knoten.“ | „Einfügen“: Freie Plätze gibt es nur unter Knoten; jeder neue Wert ist ein Blatt. |
| „Der Suchbaum ist immer schnell.“ | „Höhe“: Werte in sortierter Reihenfolge ergeben eine Kette mit Höhe n. |
| „Die Reihenfolge beim Einfügen ist egal, es sind ja dieselben Werte.“ | „Höhe“: Dieselben sieben Werte geben Höhe 3 oder Höhe 7. |
| „Löscht man die Wurzel, muss man den Baum neu bauen.“ | „Löschen“: Ein einziger Ersatzwert genügt. |
| „Preorder, Inorder und Postorder besuchen die Knoten auf verschiedenen Wegen.“ | „Durchlaufen“: Der Weg ist gleich, nur der Zeitpunkt der Ausgabe wechselt. |

## Ansichten (`mode`)

- `suchen` – **Suchen:** an jedem Knoten selbst entscheiden: links, rechts, gefunden oder nicht da. Zähler im Vergleich mit Linear Search.
- `einfuegen` – **Einfügen:** den freien Platz für den nächsten Wert antippen, auch mit eigenen Zahlen.
- `loeschen` – **Löschen:** Knoten wählen, Fall bestimmen, Ersatzwert antippen.
- `durchlauf` – **Durchlaufen:** Preorder, Inorder, Postorder Knoten für Knoten; auch für den Baum einer Rechnung.
- `hoehe` – **Höhe:** Reihenfolge für sieben Werte wählen, flacher Baum oder Kette.
- `vergleich` – **Vergleich:** vier Strukturen, vier Arbeiten, vier Größen, erst vorhersagen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Einfügen 50, 30, 70, 20, 40, 60, 80, 35: Höhe 4. Suche 35: 50, 30, 40, 35 (4 Knoten). Suche 65: 50, 70, 60, dann nicht da (3 Knoten).
- Preorder 50 30 20 40 35 70 60 80; Inorder 20 30 35 40 50 60 70 80; Postorder 20 35 40 30 60 80 70 50.
- Wurzel 50 löschen: Ersatz 60 oder 40.
- Von den 5040 Reihenfolgen der Werte 1 bis 7 geben 80 die Höhe 3 und 64 die Höhe 7.
- Ausgeglichen mit n = 1023: höchstens 10 Knoten; entartet: bis 1023.
- Baum zu (3 + 4) · 5: Postorder 3 4 + 5 ·, Preorder · + 3 4 5.

## Verwendete Kern-Bausteine

Lehrsprache (Programme laufen im Test im Interpreter), Code-Feld, `fill`.

## Modellgrenzen, die genannt werden

- Bäume, die sich selbst ausgleichen (z. B. AVL-Baum, Rot-Schwarz-Baum), werden nur erwähnt.
- Der Aufwand zählt Schritte, keine Zeit. Speicherzugriffe kosten in echten Rechnern verschieden viel.
- Datenbanken benutzen meist Bäume mit vielen Kindern je Knoten (B-Bäume).

## Bilder

8 Fotos aus anderen Simulationen übernommen, 6 neue und das Titelbild bestellt: Runde 48 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
