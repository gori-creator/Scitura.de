# Auftrag: Simulationen sauberer und schöner machen, Bilder einbauen (Physik)

Briefing der Leitung (Stand 02.12.2026) für eine **zweite Claude-Sitzung** mit GitHub-Zugriff. Grund: Der Projektinhaber findet viele neue Simulationen optisch billig („sieht aus wie Kästchen mit Text“). Die erste Runde Überarbeitung steckt in PR #341 (Vorzeichenregeln, Ungleichungen, Teilchen in Feldern, Stromwirkungen, Druck, Leistung, Ladungen, Schwingkreis, Wärmeausdehnung, Wärmetransport, Abspielen in allen Simulationen).

## Aufteilung

| Wer | Was |
| --- | --- |
| **Du (zweite Sitzung)** | **Physik:** Teil A (Überarbeitung der Liste unten) und Teil B (neue Bilder aus Runde 6 einbauen, sobald sie hochgeladen sind) |
| Leitung | Mathematik überarbeiten, deine Pull Requests prüfen |

Nicht anfassen: `src/simulations/mathematik/`, `src/sim-core/` (nur nach Rückfrage; Kern-Änderungen im PR begründen), `src/i18n/ui.ts`, `src/lib/routes.ts`, Tests abschwächen.

## Rahmen

- Lies zuerst: `CLAUDE.md`, `docs/agenten/QUALITAETSSICHERUNG.md`, `docs/BILDER.md`, `docs/agenten/ZUSAMMENARBEIT.md`.
- Je Simulation ein Zweig `ueberarbeitung/<id>` von `main` (sofort pushen = reserviert), **ein PR je Simulation nach `main`, nie selbst mergen.**
- Param-Schlüssel und Presets bleiben stabil (geteilte Links). Rechenlogik (`model.ts`) nur ändern, wenn sie falsch ist – dann mit Test.
- Vor jedem Commit `npm run verify` (0 Fehler, 0 Warnungen, 0 Hinweise). Ändert sich das Aussehen, enthält die Commit-Nachricht des **letzten** Pushs `[bilder erneuern]`; danach pusht ein Bot „Referenzbilder erneuert“ auf deinen Zweig → vor dem nächsten Push `git pull`.

## Teil A · Überarbeitung (in dieser Reihenfolge)

1. `dichte-auftrieb`
2. `schall`
3. `em-spektrum`
4. `polarisation`
5. `farben`
6. `energieversorgung`
7. `diode-transistor`
8. `kernspaltung`
9. `kondensator`
10. `newtonsche-gesetze`
11. `kraefteaddition` (alt, wirkt schlicht)
12. `reihe-parallel` (alt, wirkt schlicht)

Je Simulation **alle Ansichten** (Auswahl „Ansicht“/Modus) durchgehen, nicht nur die Startansicht.

### Was „schön“ hier heißt (Maßstab aus PR #341)

- **Gegenstände statt Kästchen:** Ein Schiff hat Rumpf, Deck, Wasserlinie mit Spiegelung; ein Lautsprecher Membran und Korb; eine Diode Gehäuse und Beinchen. Verläufe (`createLinearGradient`/`createRadialGradient`), Glanzlicht, weicher Schatten (`softShadow`), abgerundete Ecken (`roundRect`). Vorbilder: `teilchen-felder` (Glasröhre, Platten, Glühen), `stromwirkungen` (Waschmaschine, Mast, Vogel), `druck` (Taucher, Schnee).
- **Personen** nur über `drawPerson` aus `src/sim-core` (einheitlicher Stil).
- **Text nie über der Zeichnung:** Werte in Karten (`drawCard`) am Rand oder in eigenen Zeilen; Schrift über `textOn` lesbar auf Farbe. Beschriftungen kollidieren nicht – auch nicht bei 390 px und bei halb geöffnetem Browserfenster (≈ 700 px Fensterbreite).
- **Skalierung:** große Flächen mit `surface.autoZoom(entwurfsbreite, entwurfshöhe)` (siehe `leistung`, `polarisation`), statt alle Maße von Hand zu skalieren. Schmale Fläche (< ≈ 540 px) bekommt ein eigenes, gestapeltes Layout.
- **Bewegung:** Abspielen muss in jeder Ansicht mit Abspiel-Knopf sichtbar etwas bewegen. Ansichten ohne Bewegung blenden den Knopf über `animatedIf` aus. Eigene Animationen starten über `ctx.clock.onChange` (Muster: `vorzeichenregeln`, `newtonsche-gesetze`), **nie** die Uhr in `tick` pausieren, nur weil ein eigenes Flag fehlt. Weiche Übergänge mit `ease`; `prefersReducedMotion` beachten.
- **Farben** nur über `ctx.theme` (`--plot-*`, `--series-*`) und `withAlpha`; Dunkelmodus prüfen.
- Weniger ist mehr: lieber eine klare Szene als fünf Kästchen mit Zahlen.

### Prüfen (vor jedem PR)

- Screenshots jeder Ansicht vorher/nachher: `npx astro dev --port 4401 &`, dann `node scripts/agenten/simshot.cjs` (Kopf der Datei lesen) bei **1360 px hell, 1360 px dunkel, 700 px und 390 px**. Bilder selbst ansehen.
- Abspielen: in jeder Ansicht mit Knopf zwei Canvas-Aufnahmen im Abstand von 1 s vergleichen (müssen sich unterscheiden).
- Keine Konsolenfehler.
- Im PR: Liste der Ansichten mit „vorher → nachher“ in einem Satz, 2–4 Vorher/Nachher-Bilder.

## Teil B · Bilder Runde 6 einbauen

Liste und Prompts: `docs/BILDER-WUNSCHLISTE.md`, Abschnitte **Runde 6**, **Runde 7** und **Runde 8** (Hintergründe) (nur Physik-Simulationen; Mathe baut die Leitung ein). Der Projektinhaber erzeugt die Bilder und lädt sie nach `incoming/<simulation>/` hoch (auf `main` oder dem Zweig der Leitung `claude/sleepy-goodall-ddchwy` – beide prüfen).

1. Bild prüfen: Ansicht, Freistellung (echter Alpha-Kanal), kein Text, keine Logos. Unbrauchbares nicht einbauen, mit Grund melden.
2. Als WebP (Qualität ≈ 85, ≤ 300 KB) nach `src/assets/sims/<id>/`, in `images:` deklarieren, an der genannten Stelle zeichnen. **Die gezeichnete Grafik bleibt als Ersatz** (Bild noch nicht geladen, Druck, Tests).
3. Größe/Lage an die Szene anpassen: Bild sitzt auf dem Boden/Wasser, nicht schwebend; Maßstab passt zu den anderen Gegenständen; Werte bleiben lesbar.
4. Zeile in `docs/BILDER.md` anhängen, Rechte in `docs/BILDRECHTE.md`, in der Wunschliste als eingebaut markieren; Rohdateien aus `incoming/` löschen.
5. Ein PR je Simulation (oder je Bildergruppe einer Simulation), mit Vorher/Nachher.

Vorbild für Bilder im Canvas: `magnete` (Gegenstände), `hubble`, `hr-diagramm`; Einbauhinweise in `docs/bilder-einbau/gruppe-*.md`.

## Berichten

Nach jedem PR eine Zeile: Simulation, PR-Link, was besser ist, was offen bleibt. Unsicheres (Fachliches, Kern-Änderungen) als Frage im PR, nicht still entscheiden.
