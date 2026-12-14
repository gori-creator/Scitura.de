# Auftrag (bauen): Lernmaterial DE/EN für eine neue Chemie-Simulation

Simulation-ID und Worktree stehen im Aufruf. Nicht committen, nicht pushen. Nur diese zwei Dateien anlegen:
`src/content/simulations/de/<id>.md` und `src/content/simulations/en/<id>.md`.

## Lies zuerst
- `CLAUDE.md`; Steckbrief `docs/chemie/steckbriefe/<id>.md` (Lernziele, Fehlvorstellungen, Modellgrenzen, Sicherheit, Aufgaben, Prüfwerte).
- Die fertige Simulation: `src/simulations/chemie/<id>/index.ts` (Param-Schlüssel, Optionswerte, presets), `tasks.ts`, `strings.ts`, `model.ts`.
- Vorlage für Aufbau, Ton und Länge: `src/content/simulations/de/kalk.md` und `en/kalk.md` (Frontmatter-Format genau übernehmen; Abschnitte wie dort: Worum geht es, Ausprobieren mit Links, Aufgaben mit Lösungen, Für Lehrkräfte mit Fehlvorstellungen, Modellgrenzen, Sicherheit, Lehrplanbezug, Querverweise).

## Anforderungen
- DE mindestens 125 Zeilen, EN vollständig und inhaltlich gleich (gleiche Abschnitte, Aufgaben, Links).
- Einfache, kurze Sätze; Fachwörter beim ersten Auftreten erklären. Zahlen mit Dezimalkomma (DE), Einheiten, Minus als −, Formeln mit LaTeX wie in kalk.md bzw. mit Unicode-Hoch-/Tiefstellung.
- Links auf Zustände der Simulation nur mit echten Param-Schlüsseln und Optionswerten aus `index.ts` (`?mode=…&…`); jedes preset mindestens einmal verlinkt. Aufgaben-Links mit `_hide=1` wie in kalk.md.
- Aufgaben: mindestens 6, zwei Niveaus, mit vollständigen, nachgerechneten Lösungen (Werte aus Steckbrief/Modell, nicht neu erfinden).
- Abschnitt für Lehrkräfte: alle Fehlvorstellungen aus dem Steckbrief und wie die Simulation sie zeigt; Modellgrenzen; Sicherheit; Lehrplanbezug (Land und Lernbereich aus dem Steckbrief); Hinweis, dass Werte Modellwerte sind, wo der Steckbrief das sagt.
- Querverweise auf verwandte Simulationen als Links über deren Seitenadresse wie in anderen Lernmaterialien (Adresse aus `src/curriculum/*.ts` ermitteln; nur Simulationen, die es wirklich gibt).

## Prüfen
- `node scripts/pruefen/lernmaterial-abgleich.cjs` (Kopf lesen; falls es einen Server braucht: `npx astro dev --port <Port aus dem Aufruf>`, am Ende nur deinen Server stoppen) bzw. `npx vitest run` für die Inhaltstests (Dateien mit „content“ oder „lernmaterial“ im Namen unter `tests/`).
- Am Ende einmal `npm run verify` (0 Fehler).

## Ergebnis
Kurzer Bericht: Zeilen DE/EN, Zahl der Links und Aufgaben, Prüfergebnis, offene Fragen.
