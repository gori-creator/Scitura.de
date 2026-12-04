# Ablauf: eine neue Simulation von der Idee bis zur fertigen Seite

Stand: 03.12.2026. Diese Datei ist die **Gesamt-Checkliste**. Sie fasst zusammen, was bei den bisherigen 164 Simulationen alles nachträglich ergänzt werden musste (mehr Ansichten, schöneres Aussehen, Abspielen, Bilder, Titelbilder, Länder-Lehrpläne …), damit eine neue Simulation **gleich beim ersten Mal vollständig** ist. Die Einzelheiten stehen in den verlinkten Dateien; hier steht, **was** in **welcher Reihenfolge** zu tun ist.

| Datei | Inhalt |
| --- | --- |
| `docs/NEUE-SIMULATION.md` | Technik: Grundgerüst, Bausteine, Lernmaterial-Format |
| `docs/agenten/QUALITAETSSICHERUNG.md` | Rollen, Selbstprüfung, Abnahme, typische Fehler |
| `docs/agenten/AUFTRAG-UEBERARBEITUNG.md` | Maßstab „schön“ (Abschnitt „Was schön hier heißt“) |
| `docs/AUSBAU-PRIORITAETEN.md` | Maßstab „Umfang“ (Abschnitt „Was ausgebaut heißt“) |
| `docs/BILDER-WUNSCHLISTE.md`, `docs/BILDER.md`, `docs/BILDRECHTE.md` | Bilder: Wünsche, Einbau, Rechte |
| `docs/VORSCHAUBILDER.md` | Titelbilder der Karten |
| `docs/BILDTESTS.md` | Referenzbilder |

Wer macht was (bewährt): **Leitung** plant, schreibt Aufträge und Bildprompts, prüft und merged. **Bau-Agent** (Claude) baut und baut Bilder ein. **Bildagent** (Codex/ChatGPT) erzeugt nur Bilder nach Prompts. Agenten mergen nie selbst.

---

## Phase 1 · Planen (Leitung)

- [ ] **Thema prüfen:** Gibt es schon eine Simulation dazu (`src/curriculum/*.ts`, Suche nach Stichworten)? In wie vielen Ländern kommt das Thema vor (`docs/LEHRPLAN-LUECKEN.md`)? Lieber eine vorhandene Simulation um eine Ansicht erweitern als eine dünne neue bauen.
- [ ] **Konzept in Stichpunkten:** 5–7 Ansichten (Auswahl „Ansicht“), je Ansicht: was man sieht, was man zieht/antippt, was sich beim Abspielen bewegt, welche Alltagsanwendung. Eine Übung mit Aufgaben. 10–20 Beispiele.
- [ ] **Prüfwerte** von Hand ausrechnen (Lehrbuchwerte, Sonderfälle), die später in `tests/<id>.test.ts` stehen.
- [ ] **Bilder gleich mitplanen:** Wo stehen Gegenstände, Personen, Tiere, Geräte, Landschaften, Räume? Dafür sofort eine Bildliste mit Prompts als neue Runde oben in `docs/BILDER-WUNSCHLISTE.md` schreiben (Dateiname, Größe, transparent/voll, Stelle). Serien (gleiche Art von Gegenständen) im gleichen Blickwinkel und Licht. Der Bildagent kann so **parallel** zum Bau erzeugen.
- [ ] **Titelbild-Prompt** in `docs/VORSCHAUBILDER.md` im gemeinsamen Stil ergänzen (nur den Teil `<MOTIV>` schreiben).
- [ ] **Lehrplan-Eintrag** als `planned(...)` in `src/curriculum/<fach>.ts` mit `grades` und `kmk` (innerhalb des Bereichs nach Klassenstufe sortiert).
- [ ] **Auftrag** an den Bau-Agenten nach `QUALITAETSSICHERUNG.md` Abschnitt 3 (Pflichtlektüre, 2–3 Vorbilder, Konzept, Prüfwerte). Vorbilder für Umfang: `potenzgesetze`, `kegelschnitte`, `richtungsfeld`; für Aussehen: `druck`, `stromwirkungen`, `teilchen-felder`, `leistung`.

## Phase 2 · Bauen (Bau-Agent)

Zweig `neu/<id>` von aktuellem `main`, sofort pushen.

### Grundgerüst und Rechenlogik
- [ ] `npm run new:sim -- <id> --subject <fach> [--animated]`
- [ ] Rechenlogik ohne Zeichnen in `model.ts`, Tests mit den Prüfwerten in `tests/<id>.test.ts` (Lehrbuchwerte, Grenzfälle, „keine Lösung“). Bei Zufall: `seededRandom` mit fester Saat, nie `Math.random()` in Tests.
- [ ] Nur aus `src/sim-core` und dem eigenen Ordner importieren; kein Netzwerk, kein Speicher, kein `eval`, kein `innerHTML` (`tests/simulations-sicherheit.test.ts`).

### Umfang (Maßstab „ausgebaut“)
- [ ] 5–7 Ansichten, jede vollständig (nicht nur die Startansicht).
- [ ] Übung: Aufgaben mit „Prüfen“, „Nächste Aufgabe“ und Punktestand.
- [ ] Alltagsanwendungen als eigene Ansicht(en).
- [ ] 10–20 Beispiele (`presets`), jedes zeigt genau, was sein Name sagt.
- [ ] Parameter-Schlüssel kurz, stabil, nie mit `_` beginnend. Umrechnungen in `update` nur bei `source === 'input'`.

### Aussehen (Maßstab „schön“)
- [ ] **Gegenstände statt Kästchen:** Verläufe, Glanzlicht, `softShadow`, `roundRect`. Lieber eine klare Szene als fünf Kästchen mit Zahlen.
- [ ] **Personen** als Foto (dieselbe Person wie in Runde 10, `docs/BILDER-WUNSCHLISTE.md`), `drawPerson` nur als Ersatzgrafik. **Keine Strichmännchen.**
- [ ] **Text nie über der Zeichnung:** Werte in Karten am Rand (`drawCard`), Schrift auf Farbe mit `textOn`.
- [ ] **Skalierung** mit `surface.autoZoom(entwurfsbreite, entwurfshöhe)`; eigenes gestapeltes Layout unter ≈ 540 px; Layout nach Breite **und** Höhe wählen (Tablet!).
- [ ] **Farben** nur über `ctx.theme`/`withAlpha`; Dunkelmodus eigens ansehen. Material- und Fotofarben (Himmel, Holz …) mit Dunkelvariante.
- [ ] **Bilder:** in `images:` deklarieren, nur über `ctx.images.get(key)` mit Bedingung zeichnen, **immer eine gezeichnete Ersatzgrafik**, die allein ordentlich aussieht. Fotos als Hintergrund wie CSS `cover` zuschneiden, im Dunkelmodus Schleier `withAlpha(theme.bg, 0.45)`. Solange die Bilder noch nicht da sind: Ersatzgrafik bauen, Einbaustelle vorbereiten.

### Bewegung und Bedienung
- [ ] **Abspielen** bewegt in jeder Ansicht mit Knopf sichtbar etwas; Ansichten ohne Bewegung blenden den Knopf über `animatedIf` aus. Eigene Animationen über `ctx.clock.onChange`, nie die Uhr in `tick` pausieren. Weiche Übergänge mit `ease`/`Tween`, kurze Einstiegsanimation.
- [ ] `prefersReducedMotion`: fester Endzustand ohne Bewegung.
- [ ] Maus, Touch und Tastatur: alles Antippbare über `ctx.setKeyTargets`, Ziehbares hat einen Regler, Meldungen im Bild über `ctx.announce`.
- [ ] Geteilter Link stellt den Zustand exakt her (auch `_lock`, `_hide`); Lösungen als `spoiler`.

### Texte
- [ ] Alle Texte zweisprachig `L('…', '…')`; deutsche Zahlen über `ctx.fmt` (Dezimalkomma, echtes Minus `−`).
- [ ] Lernmaterial `src/content/simulations/de/<id>.md` (60–110 Zeilen: Worum geht es?, Ausprobieren, Aufgaben mit Lösungen, Ideen für den Unterricht) und `en/<id>.md`. Jede Lösung nachrechnen; jeder `[…](?key=wert)`-Link zeigt genau den beschriebenen Zustand.
- [ ] Lehrplan-Eintrag auf `ready`: `slug` (DE/EN), `title`, `summary` (1–2 einfache Sätze), `keywords`, `grades`, `kmk`.
- [ ] Eigene `thumb.svg` (320 × 180, nur `currentColor`) als Ersatz für das Titelbild.

### Länder-Lehrpläne
- [ ] Die Simulation in **jedem** Länder-Lehrplan des Fachs (`src/curriculum/lehrplaene/`, alle Länder) beim passenden Lernbereich eintragen; Klassenstufen müssen passen. Wo sie in einem Land wirklich nicht vorkommt: Ausnahme mit Grund in `NOT_IN_CURRICULUM` (`tests/curriculum.test.ts`).
- [ ] `npm run lehrplan:luecken` (erneuert `docs/LEHRPLAN-LUECKEN.md`).

## Phase 3 · Selbst prüfen (Bau-Agent)

- [ ] `npm run verify`: **0 Fehler, 0 Warnungen, 0 Hinweise**, alle Tests grün, Build ok. Hinweise, die schon auf `main` waren, im PR nennen (blockieren nicht). Nie Tests abschwächen.
- [ ] Screenshots **jeder Ansicht** mit `scripts/agenten/simshot.cjs` und selbst ansehen:
  - 1360 px hell und dunkel
  - 1024 px und 700 px (halbes Browserfenster)
  - 390 px hell und dunkel
  - **ohne Bilder** (nur Bildanfragen blockieren, z. B. Playwright `route` mit `resourceType() === 'image'`; Skripte nicht blockieren)
  - Extremwerte der Regler, Zustände nach Aktionen
- [ ] Abspielen: je Ansicht mit Knopf zwei Aufnahmen im Abstand von 1 s vergleichen (müssen sich unterscheiden).
- [ ] Keine Konsolenfehler, kein waagerechtes Scrollen.
- [ ] Checkliste `QUALITAETSSICHERUNG.md` 4.3 (Überlappungen, Abschnitte am Rand, Dezimalkomma, Kontrast).
- [ ] Letzter Commit mit `[bilder erneuern]` (Referenzbilder), danach `git pull` (Bot-Commit „Referenzbilder erneuert“).

## Phase 4 · Pull Request und Abnahme

- [ ] **PR nach `main`** (nicht selbst mergen) mit: Ansichten in je einem Satz, 2–4 Screenshots, Prüfwerte, Zuordnung je Land, offene Fragen.
- [ ] **Leitung prüft selbst** (`QUALITAETSSICHERUNG.md` Abschnitt 5): Screenshots aller Ansichten, drei Werte nachrechnen, fachlich plausibel, CI grün (bei Bot-Kopf den Eltern-Commit prüfen). Kleinigkeiten selbst beheben.
- [ ] Merge erst nach „ja merge“ der Projektleitung.

## Phase 5 · Bilder und Titelbild (nach dem Merge oder parallel)

- [ ] Bildagent erzeugt die Bilder der Runde nach den Prompts und lädt sie als WebP (≈ 85, ≤ 300 KB) nach `incoming/<id>/` hoch, Titelbild nach `incoming/vorschau/`. Nur Dateien, kein Code; ein PR.
- [ ] Bau-Agent baut ein: nach `src/assets/sims/<id>/`, Zeile in `docs/BILDER.md` (mit Prompt), Rechte in `docs/BILDRECHTE.md`, in der Wunschliste „· **eingebaut <Datum>**“, Rohdateien aus `incoming/` löschen. Titelbild angleichen und als `src/assets/vorschau/<id>.webp` ablegen.
- [ ] Wieder Screenshots aller Ansichten mit **und** ohne Bilder, hell und dunkel, 390 px; `[bilder erneuern]`.
- [ ] Unbrauchbare Bilder (falsche Perspektive, Text, Logo, kein echter Alpha-Kanal) nicht einbauen, mit Grund und besserem Prompt melden.

## Phase 6 · Abschluss

- [ ] `docs/AUFGABEN.md` aktualisieren.
- [ ] Kurzer Bericht an die Projektleitung (Deutsch, kurz, fürs Handy): was neu ist, was geprüft wurde, was offen ist.

---

## Was in der Vergangenheit nachträglich nötig war (und hier jetzt vorne steht)

| Nachgeholt | Wann | Jetzt in |
| --- | --- | --- |
| Kleine Simulationen auf 5–7 Ansichten mit Übung ausgebaut | Nov. 2026 | Phase 1, Phase 2 „Umfang“ |
| „Sieht aus wie Kästchen mit Text“ – Szenen neu gezeichnet | Dez. 2026 | Phase 2 „Aussehen“ |
| Abspielen bewegte in manchen Ansichten nichts | Dez. 2026 | Phase 2 „Bewegung“, Phase 3 |
| Bilder in Runden 4–9 nachgeliefert | Nov./Dez. 2026 | Phase 1 (Bildliste sofort), Phase 5 |
| Titelbilder fehlten für neue Simulationen | Dez. 2026 | Phase 1, Phase 5 |
| Zuordnung in allen Länder-Lehrplänen | Okt./Nov. 2026 | Phase 2 „Länder-Lehrpläne“ |
| Layout bei halbem Fenster (700 px) und Tablet gequetscht | Okt./Dez. 2026 | Phase 2 „Aussehen“, Phase 3 |
| Zufallstests wackelten | Dez. 2026 | Phase 2 „Rechenlogik“ (`seededRandom`) |
| Ungenutzter Code blockierte „0 Hinweise“ | Dez. 2026 | Phase 3 |
