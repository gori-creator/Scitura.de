# Auftrag: Chemie-Feinschliff (Codex)

Stand 20.12.2026, von der Leitung. Bei der Endabnahme aller Chemie-Simulationen (`docs/chemie/PRUEFUNG-ENDABNAHME.md`) sind kleine Darstellungsfehler übrig geblieben, die die Freischaltung nicht blockiert haben (Spalte „Offen“, Stufen SOLLTE und KANN). Diese Punkte sollen jetzt behoben werden. Es geht um **Darstellung**, nicht um neue Inhalte.

Es gelten alle Regeln aus `CLAUDE.md`, `docs/ARCHITEKTUR.md`, `docs/agenten/QUALITAETSSICHERUNG.md` und `docs/agenten/QUALITAET-CHEMIE.md`. Lies sie vor dem Start.

## Nicht anfassen

- **Mechanismus-Animationen.** Parallel baut ein anderer Agent den neuen Reaktionskern (`docs/agenten/AUFTRAG-REAKTIONSKERN-CODEX.md`, Zweige `reaktion/…`). Deshalb: `nukleophile-substitution` und `oxidation-alkohole` gar nicht ändern, `src/sim-core/chem/draw/mech-anim.ts`, `mechanism.ts`, `molecule.ts`, `molecule-draw.ts` und `src/sim-core/motion.ts` nicht ändern. In `elektrophile-addition`, `aromatische-substitution`, `benzol-mesomerie`, `polymerisation`, `polykondensation` und `kunststoffe` nur die Ansichten ändern, die **keine** Mechanismus-Animation sind (z. B. Energiediagramm, Versuch, Dichte, Üben).
- **Länder-Zuordnungen** („Länder prüfen“) und fachliche Werte (z. B. IQB-Werte in `metallbindung`): macht die Leitung.
- Parameter-Schlüssel, Beispiele, Aufgaben und Lernmaterial-Links bleiben gültig. Geteilte Links von heute müssen weiter funktionieren.

## Was zu tun ist

Grundlage ist die Spalte „Offen“ in `docs/chemie/PRUEFUNG-ENDABNAHME.md`. Zuerst alle SOLLTE-Punkte, dann die KANN-Punkte. Die wichtigsten Gruppen:

1. **Feste Farben durch Theme-Farben ersetzen** (vor allem Naturstoffe und Kunststoffe, Organik): `fette`, `kohlenhydrate`, `kunststoffe`, `polykondensation`, `polymerisation`, `proteine`, `tenside`, `alkene-alkine` (Bromwasser), `alkohole` (Wasser/Heptan), `aromatische-substitution` (Stofffarben), `ionenbindung` („+“/„−“ mit `#fff`), `orbitalmodell` (draw.ts), `polaritaet` (draw.ts, index.ts), `schalenmodell` (atom.ts). Atomfarben kommen aus `src/sim-core/chem/draw/colors.ts` (`atomColorsFor`, `atomColor`), alle anderen aus `ctx.theme` (`--plot-*`, `--series-*`). Fehlt eine Stofffarbe (z. B. Bromwasser), wird sie einmal im Kern ergänzt, mit hellem und dunklem Wert, statt in der Simulation fest zu stehen. Im Dunkelmodus gut lesbar.
2. **Enge oder verdeckte Beschriftungen** (Texte, die Linien, Kurven, Pfeile oder Kästen berühren oder kreuzen): z. B. `kohlenstoffkreislauf` (Pfeile und Zahlen, Pfeil Böden → Atmosphäre kreuzt Kästen), `aromatische-substitution` („Energie“), `benzol-mesomerie` (Energiediagramm am Handy), `kunststoffe` (Dichte-Beschriftungen, Thermometer), `polykondensation` (Diagrammtitel „Stufen“), `polymerisation` (Initiator-Beschriftung, Formel im Üben), `arzneimittel`, `atombau`, `molekuelgeometrie`, `zwischenmolekulare-kraefte`, `leuchtmittel`, `luft`, `elektrolyse`, `technische-verfahren`. Kein Text darf eine Linie berühren oder abgeschnitten sein, bei 1280 × 720 und bei 390 px.
3. **Teilchen im Kern-Stil**: Iod in der Helix (`kohlenhydrate`), Wasser im Versuch (`polykondensation`), Legendenpunkte in `chromatografie`, sonstige einfache Kreise als Teilchen. Benutze die Kern-Bausteine (`drawSphere`, `atoms.ts`, `particles.ts`).
4. **Kleinkram**: zu kleine Schrift am Handy (mindestens 12 px Lesetext, z. B. `stoffumwandlung`, `orbitalmodell`), Hochzahlen und Tiefstellungen (`fotometrie` „10^(−E)“, `proteine` „pKs“), Nachkommastellen (`massenspektrometrie` 35,450 → 35,45), leere Bühnenflächen nur, wenn es sich mit wenig Aufwand sinnvoll füllen lässt (sonst in den PR als offen schreiben), Startzustände (`molekuelgeometrie`: Energiekarte nicht leer, Keilstrichformel in Lehrbuchform), `benzol-mesomerie` (Wärme-Wellen bei Glas 4 nicht schon zu Beginn), `elektrophile-addition` (Ladungsabzeichen der Ionen in „Konkurrenz“).

Wenn ein Punkt schon behoben ist oder du ihn nicht nachvollziehen kannst, in den PR schreiben und weitermachen.

## Prüfen vor jedem PR

1. `NODE_OPTIONS=--max-old-space-size=6144 npm run verify`: 0 Fehler, alle Tests grün.
2. Für jede geänderte Simulation Bildschirmfotos vorher und nachher (Build ausliefern, Playwright): 1280 × 720 und 390 px, hell und dunkel, die betroffene Ansicht. Selbst kritisch ansehen.
3. Nach dem Beheben in `docs/chemie/PRUEFUNG-ENDABNAHME.md` den Punkt in der Spalte „Offen“ als erledigt markieren (durchstreichen mit `~~…~~` und „behoben (#PR)“).
4. Der letzte Commit eines PRs, der Bilder einer Simulation ändert, trägt „[bilder erneuern]“ in der Nachricht.

## Ablauf

- Zweige `chemie/feinschliff-<n>`, je PR etwa 5–8 Simulationen nach Gruppen. PRs nach `main`. **Nicht selbst mergen**, die Leitung prüft und mergt.
- Konflikte löst du, indem du `main` in den Zweig mergst. Kein Rebase, kein Force-Push.
- Im PR-Text: welche Punkte behoben sind (je Simulation), Vorher/Nachher-Bilder, verify-Ergebnis, offene Punkte.
- Keine Modellnamen in Commits, Dateien oder PRs.
