# Ordner, Pfade und Bäume (dateisystem) – normal

Klassenstufen: 5–8 · Länder: BY NT6 2.3; BW 7.3, 8.1; BE/BB 3.2; HB Q5; HE T2.2, E.2; NI S2.2; NW IF4.1, WP5; SL 7.2.2; SH D2, BK2; SN 7.2; ST 9.2.2; TH 2.1.1, W7.3.2 (aus `docs/INFORMATIK-PLAN.md`) · Keine Voraussetzungen; bereitet `binaerbaum` (Bäume) und `html-css` (Verweise) vor.

## Lernziele

1. Erklären, dass Ordner und Dateien einen Baum mit einer Wurzel bilden und jede Datei in genau einem Ordner liegt.
2. Den absoluten Pfad einer Datei angeben und lesen.
3. Mit einem relativen Pfad von einem Ordner zu einer Datei gehen, auch mit `..` nach oben.
4. Vorhersagen, welche Pfade sich beim Verschieben oder Kopieren ändern und ob ein Verweis danach noch stimmt.
5. An der Endung den Dateityp erkennen und erklären, dass Umbenennen den Inhalt nicht ändert.

## Vereinbarungen

- Zwei erfundene Ordnerbäume: „Schule“ (19 Einträge) und „Spiel“ (11 Einträge). Namen klein, ohne Leerzeichen und Umlaute.
- Pfade mit `/` als Trennzeichen, die Wurzel heißt `/`. `..` ist der übergeordnete Ordner. In der Wurzel bleibt `..` in der Wurzel (wie bei Linux und macOS).
- Ein Pfad, der mit `/` beginnt, ist absolut, jeder andere ist relativ zum aktuellen Ordner.
- Tiefe: Zahl der Schritte von der Wurzel aus; die Wurzel hat Tiefe 0.
- Relativer Pfad: so viele `..` wie nötig bis zum gemeinsamen Ordner, dann abwärts.
- Der Verweis in `vortrag.html` zeigt auf `hund.jpg`; ein relativer Verweis gilt ab dem Ordner, in dem das Dokument liegt.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Eine Datei liegt einfach auf dem Computer.“ | „Ordnerbaum“: Jede Datei hat genau einen Platz, der Pfad nennt ihn. |
| „Der Pfad gehört fest zur Datei.“ | „Verschieben“: Nach dem Verschieben heißt derselbe Inhalt mit neuem Pfad. |
| „Der relative Pfad ist überall gleich.“ | „Pfade“: Ein anderer Startordner ergibt einen anderen relativen Pfad, der absolute bleibt gleich. |
| „Wird ein Ordner verschoben, gehen alle Verweise kaputt.“ | „Verschieben“: Zieht der ganze Ordner um, stimmt der relative Verweis im Inneren weiter. |
| „Umbenennen von `.txt` in `.jpg` macht ein Bild daraus.“ | „Dateitypen“ und Üben: Die Endung ist nur ein Hinweis für das Programm, der Inhalt bleibt. |
| „`rechnung.pdf.exe` ist ein Dokument.“ | „Dateitypen“: Es zählt nur die letzte Endung. |

## Ansichten (`mode`)

- `baum` – **Ordnerbaum:** Ordner antippen und öffnen; Pfad, Tiefe und Inhalt ablesen.
- `pfad` – **Pfade:** Start und Ziel im Baum antippen; absoluter und relativer Pfad, Weg im Baum.
- `gehen` – **Selbst gehen:** 8 Aufträge; den Weg mit Knöpfen oder als Text eingeben, jeder Schritt wird geprüft.
- `verschieben` – **Verschieben:** Datei oder Ordner verschieben oder kopieren, neue Pfade und einen Verweis prüfen.
- `typen` – **Dateitypen:** 12 Dateinamen einer Art zuordnen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Absoluter Pfad von `hund.jpg`: `/schule/bio/bilder/hund.jpg`, Tiefe 4.
- Von `/musik/band` nach `/schule/bio/bilder/hund.jpg`: `../../schule/bio/bilder/hund.jpg`.
- Von `/schule/bio` nach `hund.jpg`: `bilder/hund.jpg`; von `/schule/bio/bilder` nach `/schule/mathe/formeln.pdf`: `../../mathe/formeln.pdf`.
- `/schule/../musik/./lied.mp3` führt zu `/musik/lied.mp3`; `..` in der Wurzel bleibt in `/`.
- Ordner `bio` nach `musik` verschoben: relativer Verweis stimmt, absoluter nicht. Nur `vortrag.html` verschoben: absoluter Verweis stimmt, relativer nicht.

## Verwendete Kern-Bausteine

`fill`, `txt`, `drawCard`, Tippflächen, `seededRandom`.

## Bilder

9 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 64 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.

## Modellgrenzen, die genannt werden

- Windows schreibt `\` statt `/` und beginnt mit einem Laufwerk wie `C:`.
- Verknüpfungen und Links im Dateisystem (eine Datei an zwei Stellen) kommen nicht vor.
- Der Speicherort auf dem Datenträger (Blöcke) wird nicht gezeigt; Ordner sind eine Ordnung für Menschen und Programme.
- Handys zeigen oft Alben und Listen statt Ordner; dahinter liegt trotzdem ein Ordnerbaum.
