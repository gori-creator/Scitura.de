# Auftrag: Chemie-Bilderinventur (alle Simulationen, alle Ansichten)

Briefing der Leitung (Stand 13.12.2026) für **Sitzung D**. Grund: Der Projektinhaber hat beim Durchklicken „sehr, sehr viel“ gefunden, das sich durch echte Fotos ersetzen lässt. Die bisherigen Runden (16–18) haben nur Teile erfasst. Ziel: **eine vollständige, bebilderte Bestandsaufnahme aller Chemie-Simulationen** und daraus **eine neue Bilder-Wunschliste (Runde 19)**, die ein Bildagent ohne Rückfrage abarbeiten kann.

Diese Aufgabe hat Vorrang vor Welle 5 Teil D (Nanomaterialien #662 darf vorher fertig werden) und vor dem Auftrag Verständlichkeit.

## Ergebnis (drei Teile)

1. **Bestandsaufnahme** `docs/chemie/BILDER-INVENTUR.md`: je Simulation ein Abschnitt (alle 89 Ordner in `src/simulations/chemie/`, alphabetisch).
2. **Screenshots mit Markierungen** `docs/chemie/inventur/<id>.webp`: je Simulation **ein** Übersichtsbild.
3. **Bilder-Wunschliste Runde 19** oben in `docs/BILDER-WUNSCHLISTE.md`: Tabelle und Prompts wie Runde 18.

## 1. Bestandsaufnahme je Simulation

Für **jede Ansicht** (Auswahl „Ansicht“/Modus), **jede Unterauswahl** (Stoff, Probe, Versuch, Reaktion, Beispiel) und die Zustände nach „Start“ bzw. am Ende eines Versuchs:

- Welche **echten Gegenstände** sind gezeichnet? Dazu zählen Geräte (Brenner, Waage, Stativ, Thermometer, Netzgerät, Messgerät, Pumpe, Kolbenprober …), Alltagsgegenstände, Lebensmittel, Stoffproben (Metalle, Salze, Gesteine, Kunststoffe …), Pflanzen, Tiere, Orte, Industrieanlagen und Landschaften.
- Ist dafür **schon ein Foto** eingebaut (`images` in `index.ts`, `src/assets/sims/<id>/`, Abschnitt in `docs/BILDER.md`)?
- **Vorschlag:** ersetzen (Foto statt Zeichnung), ergänzen (kleines Foto daneben, z. B. Kachel, Lupe, Info-Spalte) oder **gezeichnet lassen**, jeweils mit einem Halbsatz Begründung.

Gezeichnet bleiben, wie bisher: Formeln, Diagramme, Teilchen- und Modellbilder, Flammen, Anzeigen und Zahlen, sowie Glasgeräte, deren Füllung, Farbe oder Inhalt berechnet wird (Reagenzglas, Becherglas, Kolben, Bürette). Hat ein Glasgerät dagegen einen festen Inhalt (z. B. eine Flasche Speiseöl), ist es ein Kandidat.

Form je Simulation:

```markdown
### Titel (id)

Übersichtsbild: `docs/chemie/inventur/<id>.webp` · Fotos bisher: 3 (`kerze`, `holzspan`, …)

| Nr. | Ansicht / Auswahl | Gegenstand | Bisher | Vorschlag | Datei (Runde 19) |
|---|---|---|---|---|---|
| 1 | Feuer und Löschen / Öl | Pfanne mit Öl | gezeichnet | ersetzen: Pfanne (leer), Öl bleibt gezeichnet | `pfanne.webp` |
| 2 | … | Becherglas mit Indikator | gezeichnet | bleibt: Farbe wird berechnet | – |
```

Die Nummer in der Tabelle ist die Nummer der Markierung im Übersichtsbild.

## 2. Screenshots

- Dev-Server oder `npx astro build && npx astro preview --port 4401`. Werkzeuge: `scripts/pruefen/sim-adressen.sh`, `scripts/pruefen/ansichten-fotografieren.cjs` (fotografiert jede Ansicht; **für diese Aufgabe Bilder nicht blockieren**, sonst fehlen die vorhandenen Fotos) und `scripts/pruefen/kontaktbogen.py`. Unterauswahlen und Zustände nach „Start“ mit einem eigenen kleinen Playwright-Skript (siehe `LEITUNG-HANDBUCH.md`).
- Breite 1100 px, hell. Für jede Simulation alle Aufnahmen zu **einem** Übersichtsbild zusammensetzen (Raster, Ansichtsname klein darunter) und jeden Kandidaten mit einem **roten, nummerierten Rahmen** markieren (PIL). Bereits eingebaute Fotos mit einem grünen Rahmen ohne Nummer.
- Als WebP speichern, höchstens 1600 px breit und **höchstens 250 KB je Datei**. Nur diese Übersichtsbilder einchecken, keine Einzelaufnahmen.
- Die Ordner `docs/chemie/inventur/` liegen außerhalb von `src/` und werden nicht gebaut.

## 3. Wunschliste Runde 19

- Neuer Abschnitt **ganz oben** in `docs/BILDER-WUNSCHLISTE.md`: `## Runde 19 · Chemie-Inventur · offen (Datum)`, Regeln, Tabelle (Nr., Datei, Größe, Hintergrund, Ordner, Stand) und Prompts, genau wie Runde 18.
- **Mehrfach nutzen:** Ein Gegenstand, der in mehreren Simulationen vorkommt (z. B. Stativ, Waage, Netzgerät, Thermometer, Spatel, Porzellanschale, Metallproben), bekommt **eine** Datei; in der Spalte „Ordner“ stehen alle Simulationen. Vorher prüfen, ob es das Foto schon gibt (`src/assets/sims/*/`, auch Physik): dann nur „Kopie aus `<pfad>`“ notieren, kein neuer Prompt.
- Größe und Seitenverhältnis aus dem Platz in der Simulation ableiten (Breite × Höhe, Vielfache von 64). Transparent für Gegenstände, deckend für Orte, Landschaften und Anlagen.
- Flammen, Anzeigen, Füllstände und Beschriftungen zeichnet die Simulation: im Foto **aus bzw. leer**, ohne Text, Logos oder Marken.
- Keine Personen, keine Hände, keine Strichmännchen.
- Sortierung: zuerst Geräte und Gegenstände, die in vielen Simulationen vorkommen, dann nach Simulation.
- Eine Liste mit Schritten zum Erzeugen kommt von der Leitung (Bildagent); D liefert nur Liste und Prompts.

## Rahmen

- Lies zuerst: `CLAUDE.md`, `docs/agenten/LEITUNG-HANDBUCH.md` (Abschnitt Bilder und Fallen), `docs/BILDER.md` (Chemie-Teil), `docs/BILDER-WUNSCHLISTE.md` (Runden 16–18).
- **Keinen Code ändern.** Diese Aufgabe ist nur Dokumentation. Fällt dir dabei ein Fehler in einer Simulation auf (abgeschnittene Schrift, falscher Text, leere Ansicht), trage ihn als eigene Liste am Ende von `docs/chemie/BILDER-INVENTUR.md` ein („Nebenbei gefunden“).
- Zweig `docs/chemie-inventur-<lauf>` von `main` (sofort pushen = reserviert). **Ein PR je etwa 20 Simulationen** (alphabetisch, damit die Leitung früh prüfen kann), der letzte PR enthält die Wunschliste Runde 19. Nie selbst mergen.
- Vor jedem Commit `npm run verify`. Konflikte: `main` in den Zweig mergen, nie rebase oder force-push. Die Wunschliste ist eine gemeinsame Datei: beim Auflösen alle Zeilen behalten.
- Am Ende in `docs/AUFGABEN.md` eine Zeile „Bilder Runde 19“ ergänzen.

## Fertig, wenn

- alle 89 Chemie-Simulationen einen Abschnitt und ein Übersichtsbild haben,
- jede Ansicht darin vorkommt (auch die ohne Kandidaten, dann „nichts zu ersetzen“),
- die Wunschliste Runde 19 vollständig ist und jeder Eintrag einen Prompt hat,
- `npm run verify` grün ist.
