# Modellwahl: welches Modell für welche Arbeit

Ziel: Arbeit billig und schnell erledigen, ohne Qualität zu verlieren. Die Hauptsitzung (Leitung) entscheidet und gibt Teilaufgaben an Helfer mit passendem Modell ab.

## Einstellung im Client (macht Louis)

- Chat-Modell: **Sonnet**, Advisor: **Opus**. Sonnet arbeitet, Opus wird bei schweren Entscheidungen gefragt.
- Ein Agent kann diese Einstellung nicht selbst umschalten.

## Stufen

| Stufe | Modell | Typische Aufgaben |
| --- | --- | --- |
| einfach | **Haiku** | grüne PRs mergen (nach Prüfung durch die Leitung), Dateien kopieren/verschieben, Status in `docs/AUFGABEN.md` oder Wunschliste abhaken, Screenshots machen, Listen zählen, Suchen im Code |
| bauen | **Sonnet** | Bilder einbauen (Code + `docs/BILDER.md`), Routine-Fehler beheben (Text abgeschnitten, Abstände), Lernmaterial nach Vorlage, Tests ergänzen, Konflikte mit main lösen |
| prüfen | **Opus** | fachliche Richtigkeit (Chemie, Physik, Mathe), Reviews fremder PRs, Aufträge für andere Sitzungen schreiben, Architektur, neue Simulationen planen, unklare Fehler |

Faustregel: Wenn eine Aufgabe ohne Nachdenken nach Anleitung geht → Haiku. Wenn Code entsteht, aber das Vorbild klar ist → Sonnet. Wenn etwas falsch sein könnte, ohne dass ein Test es merkt → Opus.

## Helfer-Agenten

Definiert in `.claude/agents/`:

- `einfach` (Haiku) – mechanische Aufgaben
- `bauen` (Sonnet) – Umsetzung nach klarer Vorgabe
- `pruefen` (Opus) – fachliche und technische Prüfung

## Helfer standardmäßig einsetzen (Entscheidung Louis)

Die Leitung setzt die Helfer **immer** ein, wenn die Qualität dadurch nicht schlechter wird. Zweck: Der Kontext der Leitung bleibt frei (lange Ausgaben, Screenshots, Logs landen beim Helfer).

- Abgeben: klar abgegrenzte Aufgaben mit eindeutigem Ergebnis (Bilder einbauen, Fehlerliste abarbeiten, Screenshots prüfen, PRs mergen).
- Nicht abgeben: Kleinkram, den die Leitung in ein bis zwei Schritten selbst erledigt (ein Helfer startet ohne Vorwissen und kostet dann mehr), sowie Entscheidungen, die den ganzen Gesprächsverlauf brauchen.
- Fachliche oder schwierige Aufgaben nie an ein kleineres Modell als nötig geben: im Zweifel eine Stufe höher.
- Qualitätssicherung: Die Leitung prüft jedes Helfer-Ergebnis (Diff ansehen, Screenshots stichprobenartig, `npm run verify` grün), bevor gemergt wird.

Die Leitung gibt jedem Helfer einen vollständigen Auftrag (Dateien, Ziel, Prüfschritt). Helfer committen nicht auf `main` und führen vor jedem Commit `npm run verify` aus. Ergebnisse von `einfach` und `bauen` sieht die Leitung vor dem Merge an.
