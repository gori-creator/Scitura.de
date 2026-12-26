# Auftrag Codex: Bilder Informatik, Runden 22–24 (Stand 21.12.2026)

Von der Leitung. **33 Fotos und 4 Titelbilder** für `binaerzahlen`, `sortieren` (Runde 22), `roboter-programmieren` (Runde 23) und `pseudocode-werkstatt` (Runde 24). Liste, Größen, Stellen und Prompts stehen in `docs/BILDER-WUNSCHLISTE.md` unter „Runde 22“, „Runde 23“ und „Runde 24“. Die Prompts mit allen Anhängen und einer Prüfzeile je Bild stehen fertig in `docs/agenten/PROMPT-BILDER-INFORMATIK.md`.

**Achtung:** Die Runden 22–24 kommen mit gori-creator/Scitura.de#782, #785 und #786 nach `main`. Solange diese PRs offen sind, die Liste vom Zweig `informatik/pseudocode-werkstatt` lesen (enthält alle drei Runden).

- Neuer Zweig `bilder/informatik-r22-24` von `main`, Fotos nach `incoming/informatik/<datei>`, Titelbilder nach `incoming/vorschau/<id>.webp` (genau die Namen aus den Tabellen), **ein** PR nach `main`. Nicht mergen, keinen Code ändern.
- WebP, Qualität ca. 85, höchstens 300 KB je Bild, auf die angegebene Größe zuschneiden (Seitenverhältnis genau, nicht strecken).
- „transparent“ = echter Alpha-Kanal, kein weißer oder karierter Hintergrund. Vorher prüfen: Ecken des Bildes müssen durchsichtig sein. Nur `heckenlabyrinth` ist deckend.
- Fotorealistisch, weiches Licht, keine Schrift, keine Zahlen, keine Logos, keine Marken, keine Menschen, keine Hände, keine Bildschirme; LEDs und Anzeigen aus.
- **Serien:** die Kacheln einer Simulation nacheinander im selben Lauf erzeugen, das erste Bild als Vorlage (gleicher Blickwinkel, gleiches Licht, ähnlicher Maßstab).
- **Titelbilder** im gemeinsamen Stil aus `docs/VORSCHAUBILDER.md` (nur `<MOTIV>` ersetzt), 1280 × 720, deckend.
- **Nur Zeilen mit Stand „offen“ erzeugen.** „Kopie von …“, „übernommen aus …“ und „geliefert“ auslassen; Kopien verteilt nach dem Einbau `node scripts/bilder-kopien.mjs`.
- Wichtigste zuerst: Priorität „hoch“ (22-1, 22-8, 22-9, 23-1, 23-2, 23-5, 24-1, 24-4, 24-7, 24-8). Wenn die Zeit knapp ist, diese zuerst als PR, Rest nachschieben.

Danach kurze Nachricht an Louis: „Bilder Informatik R22–24 liegen in PR …“.

## Einbau (danach, Claude-Agent)

Je Simulation wie im Handbuch, Abschnitt 6: Datei nach `src/assets/sims/<id>/` verschieben, bei `roboter-programmieren` und `pseudocode-werkstatt` steht der Bildschlüssel schon in `images` und die Kachel ist gebaut; bei `binaerzahlen` und `sortieren` fehlen `images`, Kacheln und Ersatzgrafiken noch (Stellen in der Wunschliste, Runde 22, „Wo und warum“); die gezeichnete Ersatzgrafik bleibt immer, Kachel prüfen bei 1280 und 390 px, hell und dunkel, Eintrag in `docs/BILDER.md` und Stand in der Wunschliste auf „eingebaut“, Rohbild aus `incoming/` löschen. Titelbilder nach `src/assets/vorschau/<id>.webp`.
