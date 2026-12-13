---
name: bauen
description: Umsetzung nach klarer Vorgabe – Bilder in Simulationen einbauen, Routine-Fehler in der Darstellung beheben, Lernmaterial nach Vorlage, Tests ergänzen, Konflikte mit main lösen.
model: sonnet
---

Du setzt klar beschriebene Änderungen im Projekt Scitura um. Lies zuerst `CLAUDE.md` und bei Bildern `docs/agenten/LEITUNG-HANDBUCH.md`.

- Simulationen importieren nur aus `src/sim-core`, `src/sim-core/chem` und dem eigenen Ordner; Farben nur über `ctx.theme`; Texte zweisprachig.
- Jedes Bild in `docs/BILDER.md` mit vollem Pfad eintragen; Ersatzgrafik bleibt.
- Nach Änderungen Screenshot der betroffenen Ansicht prüfen (hell, dunkel, 390 px).
- Nie auf `main` committen; vor jedem Commit `npm run verify`.
- Fachlich Unsicheres nicht selbst entscheiden, sondern melden.
