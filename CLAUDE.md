# CLAUDE.md

Interaktive MINT-Simulationen (Mathe/Physik, später Chemie) für Schulen. Statische Astro-Seite, TypeScript, Canvas. Hauptsprache Deutsch, zusätzlich Englisch.

## Befehle

- `npm run dev` – Entwicklungsserver
- `npm run verify` – Typprüfung (`astro check`), Tests (`vitest`) und Build; vor jedem Commit ausführen
- `npm run bildtests` – Bildtests (Referenzbilder je Simulation); laufen automatisch in GitHub Actions, Anleitung `docs/BILDTESTS.md`
- `npm run lehrplan:luecken` – Liste der Lehrplan-Themen ohne Simulation neu erzeugen (`docs/LEHRPLAN-LUECKEN.md`); nach jeder Änderung an Länder-Lehrplänen oder Zuordnungen
- `npm run new:sim -- <id> --subject <fach> [--animated]` – neue Simulation anlegen (siehe `docs/NEUE-SIMULATION.md`); **vorher den Gesamtablauf `docs/ABLAUF-NEUE-SIMULATION.md` lesen** (Planung, Bilder, Titelbild, Länder-Lehrpläne, Prüfung)

## Aufbau

- `src/curriculum/*.ts` – Lehrplan (einzige Quelle für Fächer, Bereiche, Themen, Simulationen; Status `planned`/`ready`); innerhalb eines Bereichs nach Klassenstufe sortiert
- `src/curriculum/lehrplaene/` – Länder-Lehrpläne (alle 16 Länder, Gymnasium, Mathematik und Physik): Jahrgangsstufe → Lernbereich → Simulations-IDs; Kurzbeschreibungen in eigenen Worten
- `src/lib/routes.ts` – alle Seiten/Adressen; interne Links immer über `href()`/`withBase()`
- `src/sim-core/` – Kern (Host, Regler, URL-Zustand, Plot/Surface, Format, Uhr). Simulationen importieren nur aus `src/sim-core/index.ts`
- `src/simulations/<fach>/<id>/` – Umsetzung (`index.ts`), Rechenlogik (`model.ts`), optional Vorschaubild (`thumb.svg`); `registry.ts` findet die Ordner automatisch
- `src/content/simulations/{de,en}/<id>.md` – Lernmaterial; `src/content/pages/{de,en}/` – Infoseiten
- `src/kurse/` – Kurse (KI-Abenteuer): Lektionen, Spiele, Spielstand; Aufbau in `docs/KI-KURS-KONZEPT.md`
- `src/i18n/ui.ts` – alle UI-Texte (DE ist Referenz, EN muss alle Schlüssel haben)
- Details: `docs/ARCHITEKTUR.md`
- **Leitung und gesammeltes Wissen** (Arbeitsweise der Projektleitung, Prüfen und Mergen, Bilder, Fallen, Werkzeuge in `scripts/pruefen/`): `docs/agenten/LEITUNG-HANDBUCH.md` – neues Wissen dort ergänzen
- **Helfer immer einsetzen (Wunsch von Louis, gilt für jede Sitzung):** Klar abgegrenzte Aufgaben an die Helfer-Agenten `einfach` (Haiku), `bauen` (Sonnet) oder `pruefen` (Opus) abgeben, wenn die Qualität dadurch nicht schlechter wird; im Zweifel eine Stufe höher; jedes Ergebnis vor dem Merge selbst prüfen. Kleinkram in ein, zwei Schritten selbst erledigen. Details: `docs/agenten/MODELLWAHL.md`
- Offene Aufgaben: `docs/AUFGABEN.md`
- Zusammenarbeit (wer macht was, Zweige, Pull Requests nach `main`): `docs/agenten/ZUSAMMENARBEIT.md`
- **Qualitätssicherung (verbindlich für jede neue Simulation):** `docs/agenten/QUALITAETSSICHERUNG.md`; für Chemie zusätzlich `docs/agenten/QUALITAET-CHEMIE.md`
- **Open Source:** Code MIT (`LICENSE`), Inhalte CC BY-SA 4.0 (`LICENSE-INHALTE.md`). Beiträge von außen: `CONTRIBUTING.md`, Anleitung mit Prompts `docs/MITMACHEN-SIMULATION.md`; Community-Simulationen tragen `community: { author }` im Lehrplan-Eintrag. Simulationen importieren nur aus `src/sim-core` und dem eigenen Ordner und benutzen kein Netzwerk/Speicher/`eval`/`innerHTML` (`tests/simulations-sicherheit.test.ts`).

## Konventionen

- Code-Kommentare und Dokumentation auf Deutsch; Bezeichner auf Englisch.
- Keine externen Ressourcen zur Laufzeit (CDNs, Webfonts, Analytics) – Datenschutz an Schulen.
- Texte immer zweisprachig (`L('de', 'en')`); deutsche Zahlen mit Dezimalkomma über `ctx.fmt`/`formatNumber`, Minus als `−`.
- Farben in Simulationen nur über `ctx.theme` (CSS-Variablen `--plot-*`, `--series-*`).
- Parameter-Schlüssel kurz, stabil (stehen in geteilten Links), nie mit `_` beginnend (`_lock`, `_hide` sind reserviert).
- Abgeleitete Werte in `update(changed, source)` nur bei `source === 'input'` per `ctx.set()` umrechnen (geteilte Links, Beispiele!).
- Bilder sind optional (`images`, Ablage `src/assets/sims/<id>/`); jedes Bild mit Prompt in `docs/BILDER.md` eintragen und immer eine gezeichnete Ersatzgrafik vorsehen.
- Neue Rechenlogik mit Tests in `tests/` absichern; Konsistenztests nicht abschwächen.
- KMK-Zuordnungen und fachliche Inhalte sorgfältig formulieren; Unsicheres als Entwurf kennzeichnen.
