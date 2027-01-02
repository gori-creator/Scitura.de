# Handbuch für die Leitung (Wissen aus der Zusammenarbeit)

Stand 04.12.2026. Hier steht alles, was sich in der Arbeit an Scitura als Wissen angesammelt hat: wie die Projektleitung arbeiten möchte, wie die Agenten zusammenspielen, wie geprüft und gemergt wird, wie Bilder entstehen und eingebaut werden, und welche Fallen es gibt. **Jede neue Leitung (neuer Chat) liest diese Datei zuerst**, danach `CLAUDE.md`.

Weitere Grundlagen: `docs/ABLAUF-NEUE-SIMULATION.md` (Gesamtablauf neue Simulation), `docs/agenten/QUALITAETSSICHERUNG.md` (Chemie zusätzlich `docs/agenten/QUALITAET-CHEMIE.md`), `docs/agenten/SPICKZETTEL.md` (Kern-API), `docs/agenten/ZUSAMMENARBEIT.md`, `docs/AUFGABEN.md` (offene Aufgaben).

## 1. Projektleitung: wie sie arbeiten möchte

- **Sprache:** Deutsch, kurz, einfach, ohne Fachjargon. Liest meist am **Handy**.
- **Nur arbeiten, wenn sie es sagt.** Keine Hintergrund-Schleifen, keine Wecker, keine PR-Abos, keine geplanten Aufgaben. (Die geplante Aufgabe `trig_018FCVveAaYYfrS485U3cWwH` bleibt ausgeschaltet.)
- **Gemergt wird nur nach ausdrücklichem „ja merge“** (oder gleichbedeutend, z. B. „du darfst mergen“). Kommt nach der Freigabe noch ein neuer Commit dazu, gilt die Freigabe dafür nicht – kurz neu fragen.
- **Nichts erfinden:** Impressum, Datenschutz, Kontaktdaten, Lehrplan-Inhalte nur aus echten Quellen; Unsicheres als Entwurf kennzeichnen.
- **Zugangsdaten** (STRATO usw.) trägt die Projektleitung selbst als GitHub-Secrets ein; nie im Chat.
- **Aufträge an andere Agenten:** Kopieren und Einfügen klappt am Handy nicht immer. Deshalb Aufträge **als Datei ins Repo** legen (`docs/agenten/AUFTRAG-*.md`) und der Projektleitung nur **einen kurzen Satz** geben, z. B. „Lies Teil 3 in docs/agenten/AUFTRAG-FEINSCHLIFF.md auf main und arbeite ihn ab.“ Liegt die Datei noch nicht auf `main`, den Zweig nennen.
- **Geschmack:** hochwertig, „Gegenstände statt Kästchen“, echte Fotos statt gezeichneter Figuren, **keine Strichmännchen**, ruhige Hintergründe, alles bewegt sich beim Abspielen, auf dem Handy genauso gut wie am Beamer.
- **Ziel Dezember 2026:** Versand per Mail an Lehrkräfte. Vorher keine neuen Simulationen, nur Feinschliff, Bilder, Endkontrolle.

## 2. Rollen

| Wer | Macht | Macht nicht |
| --- | --- | --- |
| **Leitung** (dieser Chat, Zweig `claude/sleepy-goodall-ddchwy`) | Aufträge schreiben, PRs prüfen (lokal zusammenführen, testen, selbst ansehen), nach „ja merge“ mergen, Bildlisten und Prompts schreiben, Bilder sichten | ohne Freigabe mergen; große Umbauten selbst |
| **Claude-Agent** (zweiter Claude-Account) | Code: Simulationen, Feinschliff, Bilder einbauen, Lehrpläne; je Thema ein PR | mergen; KI-Kurse; `incoming/zahlenfabrik/` |
| **Codex (ChatGPT)** | Bilder erzeugen, nach `incoming/…` auf einem `bilder/…`-Zweig, PR; seit 19.12.2026 außerdem der neue Reaktions-Animationskern (`AUFTRAG-REAKTIONSKERN-CODEX.md`, Zweige `reaktion/…`)  und seit 20.12.2026 der Chemie-Feinschliff (`AUFTRAG-CHEMIE-FEINSCHLIFF-CODEX.md`, Zweige `chemie/feinschliff-…`) | sonstigen Code ändern, mergen |

Der eigene Zweig der Leitung wird nach jedem Merge von GitHub gelöscht: neu von `origin/main` anlegen (`git checkout -B claude/sleepy-goodall-ddchwy origin/main`) und pushen. Ein Stop-Hook verlangt, dass keine Commits ungepusht bleiben.

## 3. GitHub in dieser Umgebung

- Nur **`gh api` (REST)** funktioniert; `gh pr …`, GraphQL und die MCP-GitHub-Werkzeuge nicht.
- PR anlegen: `gh api repos/gori-creator/Scitura.de/pulls -f title=… -f head=<zweig> -f base=main -F body=@datei.md`
- Mergen: `gh api -X PUT repos/gori-creator/Scitura.de/pulls/<n>/merge -f merge_method=merge`
- Entwurf → bereit: `gh api -X POST repos/gori-creator/Scitura.de/pulls/<n>/ccr/ready_for_review`
- CI: `gh api repos/gori-creator/Scitura.de/commits/<sha>/check-runs --jq '.check_runs[]|"\(.name) \(.conclusion)"'`
- Offene PRs: `gh api "repos/gori-creator/Scitura.de/pulls?state=open" --jq '.[]|"\(.number) \(.head.ref) \(.title)"'`
- Commit-Zeilen und PR-Fuß: siehe Systemhinweise der Sitzung (Co-Authored-By, Claude-Session-Link). **Keine Modellnamen** in Commits, Dateien oder PRs. Die E-Mail-Adresse der Projektleitung nie in Code oder Anfragen.

## 4. Bildtests und Referenzbilder

- Jede Simulation hat Referenzbilder in `tests/bildtests/referenz/` (hell/dunkel). GitHub-Aktion „Bildtests“ vergleicht.
- Enthält der **letzte Commit `[bilder erneuern]`**, erzeugt ein Bot neue Referenzbilder und committet „Referenzbilder erneuert“. **Bot-Commits lösen keine CI aus** – die Prüfergebnisse stehen am Eltern-Commit.
- Steht `[bilder erneuern]` nur in einem **früheren** Commit des Zweigs, passiert nichts (der Workflow liest nur den letzten Commit). Dann den Workflow von Hand starten statt einen leeren Commit: `gh api -X POST repos/gori-creator/Scitura.de/actions/workflows/bildtests.yml/dispatches -f ref=<zweig> -F 'inputs[erneuern]=true'`.
- **Zwei PRs, die dieselben Referenzbilder ändern**, kollidieren nach dem ersten Merge. Lösung: `main` in den zweiten Zweig mergen, PNG-Konflikte mit `git checkout --theirs` (egal welche Seite, werden ohnehin neu erzeugt), Commit mit `[bilder erneuern]`, pushen, auf Bot warten, dann mergen.
- Reine Doku-PRs laufen auch durch die Bildtests; das ist normal.
- **Ein Referenzbild wechselt in jedem PR, ohne dass sich die Simulation ändert?** Dann sieht das erste gezeichnete Bild anders aus als die folgenden, und es hängt vom Zeitpunkt ab, wie oft vor dem Foto gezeichnet wurde. Häufigste Ursache: Zeichen-Zustand läuft ins nächste Bild über, etwa `lineCap = 'round'` ohne `save()`/`restore()` (Wärmeausdehnung, 05.12.2026: runde Enden an Schraffur und gestrichelten Linien). Abhilfe: solche Einstellungen in `g.save()` … `g.restore()` einschließen. Unterschiedsbild der beiden Fassungen ansehen: Liegen die Abweichungen nur an Linienenden, ist es dieser Fall.
- **Seit 05.12.2026 zentral behoben:** Der Host setzt vor jedem `render()` den Zeichenzustand aller Flächen zurück (`resetSurfaces` in `src/sim-core/surface.ts`; Werte einzeln, kein `ctx.reset()` wegen älterer Safari-Versionen). `save()`/`restore()` bleibt trotzdem guter Stil innerhalb eines Bildes.
- **Bildtests lokal:** Schrift und Chromium weichen von GitHub ab, gegen die eingecheckten Referenzen zeigt lokal fast jede Simulation Abweichungen. Zum Vergleich einer Änderung: Stand ohne Änderung bauen, `node scripts/bildtests.mjs --erneuern` (lokale Referenzen), Änderung bauen, `node scripts/bildtests.mjs`, danach `git checkout -- tests/bildtests/referenz`.

## 5. PRs prüfen (Ablauf der Leitung)

1. Überblick: Dateien, Größe, `mergeable_state`, CI (am Kopf bzw. Eltern-Commit).
2. **Lokal alles zusammenführen:** `git checkout -B integ origin/main`, dann jeden PR-Zweig mergen; PNG-Konflikte wie oben. `npm run verify` muss **0 Fehler, 0 Warnungen, 0 Hinweise** und alle Tests grün zeigen.
3. Code lesen: kleine, nachvollziehbare Änderungen? Kern-Änderungen (`src/sim-core`) besonders prüfen, sie wirken auf viele Simulationen.
4. **Selbst ansehen:** `npx astro build`, `npx astro preview --port 4401`, Playwright-Screenshots (siehe Abschnitt 8) bei 1360, 1024, 700, 390 px; Konsole auf Fehler, kein seitliches Überlaufen.
5. Ergebnis kurz berichten, offene Fragen mit Empfehlung, dann auf „ja merge“ warten.
6. Merge-Reihenfolge beachten (Referenzbilder, Konflikte in `docs/AUFGABEN.md`, `LEHRPLAN-LUECKEN.md`, `tests/region.test.ts`). `docs/LEHRPLAN-LUECKEN.md` bei Konflikt nicht von Hand mischen, sondern `npm run lehrplan:luecken` neu erzeugen.
7. Nach dem Merge: eigenen Zweig auf `main` setzen und pushen.

## 6. Bilder: vom Prompt bis zum Einbau

**Arten:**
- **Fotos in Simulationen** (Gegenstände, Tiere, Geräte, Hintergründe): fotorealistisch, weiches Studiolicht, WebP ≤ 300 KB; „transparent“ = echter Alpha-Kanal (kein weißer oder karierter Hintergrund); „voll“ = Hintergrund, ruhig, Mitte frei, kein Text.
- **Titelbilder** (Kartenbilder, `src/assets/vorschau/<id>.webp`, 1280 × 720): hellblau-schematischer Schulbuch-Stil; gemeinsamer Prompt-Rahmen in `docs/VORSCHAUBILDER.md`, nur `<MOTIV>` ändert sich; Stilvorlagen `fadenpendel`, `bruchteile`, `lineare-funktion`. Ohne Titelbild zeigt die Karte ein Foto der Bühne.
- **Vorschaubilder für geteilte Links** (`og:image`, 1200 × 630): gleicher Stil, Auftrag `docs/agenten/AUFTRAG-OG-BILDER-CODEX.md`.

**Ablauf:**
1. Leitung sieht alle Ansichten durch (Kontaktbögen, Abschnitt 8) und schreibt Listen mit englischen Prompts: `docs/BILDER-WUNSCHLISTE.md` (Runden, neueste oben), `docs/VORSCHAUBILDER.md`. Bei Wiederverwendung vorhandener Fotos keine neue Zeile mit Prompt, sondern „–“ und Quelle. Vor dem Bestellen prüfen, ob es das Motiv schon als Foto oder Bestellung gibt; mehrfach gebrauchte Motive bekommen den Stand „Kopie von …“ und werden nach dem Einbau mit `node scripts/bilder-kopien.mjs` verteilt.
2. Codex erzeugt, lädt nach `incoming/<simulation>/<datei>` bzw. `incoming/vorschau/<id>.png` auf einem Zweig `bilder/…`, PR.
3. Leitung sichtet (Kontaktbogen mit grauem Hintergrund zeigt Transparenz), ggf. Nachbesserung.
4. Claude-Agent baut ein: in `images:` der Simulation deklarieren, über `ctx.images.get(key)` zeichnen, **gezeichnete Grafik bleibt als Ersatz**, Fotos im Dunkelmodus mit Schleier `withAlpha(theme.bg, 0.45)`, Messwerte/Pfeile/Skalen liegen über dem Bild, Eintrag in `docs/BILDER.md` (Tabelle je Bild), in der Wunschliste „eingebaut“, Rohbild aus `incoming/` löschen.
5. Bilder liegen je Simulation in `src/assets/sims/<id>/`; ein Bild aus einer anderen Simulation wird **in den eigenen Ordner kopiert** (Simulationen importieren nur aus `sim-core` und dem eigenen Ordner).

**Erfahrungen:**
- **Serien** (Würfel aus 13 Stoffen, Tiere, Haushaltsgeräte, dieselbe Person) im selben Chat nacheinander erzeugen und das erste Bild als Vorlage mitgeben: gleicher Blickwinkel, gleiches Licht, gleicher Maßstab.
- **Alltagsbeispiel muss zur Form passen** (Rotationskörper: Zylinder → Dose, Kegel → Eistüte, Kugel → Orange, Paraboloid → Satellitenschüssel, Kegelstumpf → Blumentopf, Spindel → Rugbyball, Horn → Trompete). Ein Bild für viele Formen wirkt falsch.
- Ausschluss bei Titelbildern: Schrift oder Pseudo-Schrift, falsche Mengen/Winkel, physikalisch Unmögliches, Glühen/Glanz/3D-Render-Look, dunkler Hintergrund, angeschnittenes Motiv.
- **Bilder auf Infoseiten** (z. B. „Für Lehrkräfte“): als Markdown-Bild mit relativem Pfad `![Alt](../../../assets/…/x.webp)` in `src/content/pages/` – Astro verkleinert sie, setzt Breite/Höhe und `loading="lazy"`. Ein Kopfbild gehört dagegen in die Ansicht (`InfoPageView.astro`, `<Image loading="eager" fetchpriority="high">`), weil es das größte Element oben ist. Breite Bilder, Handy-Randlage und Dunkel-Schleier stecken in der Klasse `prose--bilder`.
- Codex-Fotos waren bisher durchweg brauchbar; Titelbilder mit Kegeln/Schnitten (Kegelschnitte) sind am schwächsten.
- Git hält neue `incoming/`-Dateien beim Mergen manchmal für Umbenennungen: Merge abbrechen, mit `-c merge.renames=false -c merge.directoryRenames=false` neu mergen und prüfen, dass nur Dateien dazukommen.
- **Gegenstände, die die Simulation selbst zeichnet, aus dem Foto entfernen** (Runde 11, 04.12.2026): Seil und Haken beim Kranfoto (das Seil hängt von der Hubhöhe ab), Mast und Ableitung beim Haus (Blitzableiter ist schaltbar). Entfernen mit Pillow: Alpha auf 0 bzw. Bildpunkte aus der Nachbarschaft übernehmen (Wand: 18 px links/rechts mitteln; Dach: nur helle Punkte zwischen dunklen Ziegeln ersetzen). In `docs/BILDER.md` vermerken.
- **Glas** (Becherglas, Elektroskop) kommt mit undurchsichtiger heller Innenfläche: Deckkraft nach Helligkeit setzen (`α = 25 + (255 − Helligkeit) · 2,6`, Messing/farbige Teile ausnehmen), sonst steht im Dunkelmodus ein heller Block da und gezeichnete Flüssigkeit/Blättchen verschwinden.
- **Proportionen vor dem Einbau messen:** Ist ein Körper Teil der Rechnung (Schiff, U-Boot in „Dichte und Auftrieb“), muss das Foto das Seitenverhältnis des Modells haben. Frachter/U-Boot aus Runde 11 sind 8,7 : 1, das Modell 3,3 : 1 bzw. 2,6 : 1 – nicht eingebaut, Entscheidung der Projektleitung.
- **Ladungszeichen auf glänzendem Metall** brauchen einen Schleier in Hintergrundfarbe (45 %) über dem Foto, sonst sind sie auf den Glanzlichtern nicht lesbar.
- Die 87 Oberflächenbilder aus `incoming/zahlenfabrik/` (Entwurf D2 „Bunte Werkstatt“, am 11.11.2026 verworfen) wurden am 05.12.2026 gelöscht; zurückholen mit `git checkout 44134bd5 -- incoming/zahlenfabrik/`.
- **Seitenverhältnis vor dem Prompt prüfen** (Runde 11): Ein Foto, das viel länger oder flacher ist als die Form im Modell, lässt sich nicht sauber einbauen. Beispiele: Tunnel 17 : 1 gegen etwa 5 : 1 im Modell, Schiff/U-Boot 8,7 : 1 gegen 3,3 : 1. Strecken verzerrt das Bild. Zerschneiden ergibt riesige Portale oder kantige Stufen. Dann nicht erzwingen, sondern ein neues Bild in den Maßen des Modells bestellen und in den Prompt schreiben („aspect about 5:1“).
- **Messgrößen nicht unter dem Foto verlieren**: Wo die Farbe die Physik zeigt (Temperatur im Stab), liegt sie halb durchsichtig über dem Foto, kalt fast durchsichtig, heiß kräftiger. Wenn ein Foto eine gezeichnete Veränderung ersetzt (wachsende Flammen), die Veränderung zusätzlich zeichnen, z. B. als Wärmeschein, der mit der Temperatur wächst.
- **Fotos in Teile zerlegen** (Runden 13/14, 05.12.2026): Wenn sich etwas bewegt oder die Länge vom Modell abhängt, das Foto in Ausschnitte (`scaledSprite(..., { crop })`) zerlegen und einzeln zeichnen: Waagebalken kippt, Schieber des Messschiebers fährt, Wasserturm-Schaft und Orgelpfeifen-Rohr werden gestreckt, Rand/Deckel/Fuß bleiben in Originalmaß. Glatte, längs gleichförmige Stellen (gebürstetes Metall, Rohr) lassen sich unsichtbar strecken. Dazu vorher mit Pillow Breitenprofil je Zeile und Kontaktbogen mit Raster messen.
- **Aufgedruckte Skalen entfernen**, wenn die Simulation die Skala zeichnet (Messzylinder, Lineal, Messschieber, Spannungsmesser): Zeile für Zeile durch den Median der Zeile ohne dunkle Striche ersetzen, bei Metall leichtes waagrechtes Rauschen dazugeben.
- **Mindestschrift 11 px** (`MIN_FONT_PX` in `surface.ts`) gilt für jede Canvas-Schrift. Text, der in ein kleines Foto-Display soll, wird nicht kleiner als 11 px – dann nur die Zahl ins Display, die Einheit in die Beschriftung.
- **Lange Sätze im Canvas am Handy:** Wegen der 11-px-Grenze schrumpft ein Satz bei 390 px nicht beliebig, sondern läuft links und rechts aus dem Bild (gefunden in `einheiten`, `vorzeichenregeln`). Abhilfe: messen, ob der Satz in 11 px passt; sonst eine kurze Fassung zeigen oder umbrechen (Beispiel `fitWrap` in `vorzeichenregeln`). Beschriftungen nebeneinander (je Kärtchen) bei Platzmangel versetzt in zwei Reihen.
- **Durchsicht auf gezeichnete Gegenstände: jede Auswahl, nicht nur jede Ansicht** (05.12.2026): Die Durchsicht vom 04.12. fotografierte nur die Ansichten (`mode`). Dabei fehlten Gegenstände, die erst bei einer anderen Auswahl erscheinen (Stromwirkungen: großer Vogel, Drachen; Hände im Reaktionstest; Monochord). Seither: Adressen für jede Ansicht × jede Option jedes `choice`-Felds erzeugen (Rest Standard; Felder mit `visibleIf` nur, wo sie sichtbar sind), fotografieren, gleiche Bilder entfernen, Kontaktbögen mit Adresse als Beschriftung. Am 05.12.: 1947 Bilder, 1234 verschieden. Jeden Verdacht im Code prüfen (`images:` der Simulation), bevor er auf die Liste kommt.
- **Alle Ansichten fotografieren, auch am Handy:** `WIDTH=390 node scripts/pruefen/ansichten-fotografieren.cjs 4401 urls.txt 6 <ordner>` und danach `kontaktbogen.py <ordner>/shots 8 220 330` (14 Bögen statt 22). Das Skript nimmt die erste Auswahlliste; ist das nicht die Ansicht (z. B. `spiegelung`: Figur), sehen alle Bilder gleich aus – kein Fehler der Simulation.
- **Drucken prüfen (Lehrer-Blick, 05.12.2026):** Lehrkräfte drucken Seiten aus. Abschnitte mit `.reveal` (Einblenden beim Scrollen) haben `opacity: 0`, bis sie im Bild waren – Strg+P direkt nach dem Öffnen druckte deshalb 4 leere Seiten. Die Druckregeln in `global.css` (`@media print`) machen alles sichtbar, blenden Regler, Fensterleiste, „Weiter lernen“ und „Aufgabe laden“ aus und zeigen die Ausprobier-Links als fetten Text. Prüfen mit Playwright `page.pdf()` **ohne** vorher zu scrollen, dann `pdftoppm -r 40`.
- **Sichtbare Vermerke für Lehrkräfte:** „Entwurf“, „Annahme, bitte prüfen“ wirken auf der Seite unfertig. Unsicheres weiter kennzeichnen, aber sachlich: „(Überschrift sinngemäß)“, „(eigene Einteilung; maßgeblich ist der Lehrplan)“, „etwa Klasse 8“. Infoseiten siezen (Lehrkräfte), Simulationen und Lernmaterial duzen (Schülerinnen und Schüler).
- **Kopfleiste (05.12.2026):** Hauptpunkte nur Fächer, Alle Simulationen, Für Lehrkräfte. Die Zahlenfabrik steht im Menü „Fächer“ unter einem Strich („Lernspiel · Klasse 5–9“), außerdem auf der Startseite und in der Fußleiste. Der Bundesland-Knopf zeigt ab 1100 px den Namen des gewählten Landes (sonst „Bundesland“).
- **Git-Falle:** Schlägt `git add` mit „pathspec did not match“ fehl und steht `git commit` in derselben Zeile mit `;`, wird trotzdem committet, was schon vorgemerkt war (z. B. ein `git mv`). Danach `git show --stat HEAD` prüfen.
- **Verlinktes `node_modules`:** In Arbeitsordnern ist `node_modules` oft nur eine Verknüpfung. `git add -A` nahm sie mit (so in #1119), danach scheiterten alle Merges von `main` in anderen Arbeitsordnern. `.gitignore` fängt sie seit #1120 ab; trotzdem gezielt `git add -- src docs tests` verwenden.
- **Nach dem Erneuern der Referenzbilder** startet der Commit des Automaten keine Prüfung. Danach braucht es einen eigenen Commit mit Inhalt.

## 7. Simulationen: Maßstab und Fallen

- Gesamtablauf und Checkliste: `docs/ABLAUF-NEUE-SIMULATION.md` (Planen mit Bildliste und Titelbild-Prompt, Bauen, Selbst prüfen, PR, Bilder, Abschluss). Alles, was früher nachträglich nötig war, steht dort vorne.
- **Maßstab:** 5–7 Ansichten, Übung mit Punktestand, Alltagsanwendungen, Abspielen in **jeder** Ansicht, 10–20 Beispiele, Lernmaterial DE/EN, Tests mit von Hand gerechneten Werten, 1500–2000 Zeilen.
- **Aussehen:** Gegenstände statt Kästchen; Personen als Foto über `drawPersonPhoto` (Ankerpunkte im Bild angeben, die Funktion liefert die Umrechnung für Pfeile und Messpunkte; `drawPerson` nur als Ersatz); `drawCard`/`textOn` für Infokästen; `autoZoom`; Layout unter 540 px Breite gestapelt, **zwischen 560 und 900 px nebeneinander** (sonst zu flach, Texte werden abgeschnitten); Farben nur über `ctx.theme`.
- **Bewegung:** `animatedIf`, `clock.onChange`, `prefersReducedMotion` beachten; „Abspielen“ darf in keiner Ansicht stillstehen.
- **Einstiegs-Animationen** kurz halten (höchstens ~1 s) und bei `prefersReducedMotion()` **oder** `softwareRendering()` (sim-core, WebGL-Probe auf SwiftShader/llvmpipe) ganz überspringen. Lighthouse rechnet ohne Grafikkarte: Ein 3-s-Einstieg kostete im Hauptsatz rund 10 Punkte (74–89 → 95–98).
- **Zahlen:** deutsches Dezimalkomma über `ctx.fmt`, Minus „−“ (bei `replace` immer global: `/-/g`). Eingabefelder: Anzeige mit Komma, Link-Parameter mit Punkt (Mängelliste Nr. 11).
- **Abgeleitete Werte** nur bei `source === 'input'` per `ctx.set()` umrechnen (geteilte Links!).
- **Zoom-Knöpfe** bei `autoZoom` in CSS-Pixel umrechnen (behoben in `Plot`/`View3D`, PR #404).
- **Schilder an Punkten:** mehrere Lagen der Reihe nach prüfen (außen, innen mit mehr Abstand, schräg) und die erste nehmen, die `plot.isLabelFree` ist **und** die Kurve nicht schneidet (Hauptsatz `drawFeaturesTop`). Schildchen an der x-Achse unter die Zeile der Achsenzahlen setzen, statt Achsenzahlen auszublenden (Gleichungen grafisch).
- **Lange Texte** auf der Bühne immer umbrechen oder Schrift bis ~10 px verkleinern, nie abschneiden.
- Sicherheit: kein Netzwerk, kein Speicher, kein `eval`/`innerHTML` in Simulationen (`tests/simulations-sicherheit.test.ts`).
- Lehrpläne: alle 16 Länder (Gymnasium, Mathe und Physik) liegen in `src/curriculum/lehrplaene/`. Neue Simulationen in **allen** Ländern zuordnen oder mit Grund in `NOT_IN_CURRICULUM` (`tests/curriculum.test.ts`) eintragen, danach `npm run lehrplan:luecken`. Nicht zugeordnete Simulationen erscheinen bei gewähltem Bundesland unten unter „Weitere Simulationen“ (gewollt).
- Neue Länder-ID → auch die feste Liste in `tests/region.test.ts` ergänzen.
- **Fehlerseiten:** `/404.html` (deutsch, für alle Adressen) und `/en/404.html` (englisch). Astro legt nur die Wurzel-404 als `404.html` ab; die englische verschiebt `tooling/not-found.mjs` nach dem Build. Der Server liest `dist/en/.htaccess` (geschrieben in `.github/workflows/strato.yml`). Inhalt beider Seiten: `src/components/NotFound.astro`.

- **Personen in Bewegung** (Treppe): Fotos an den Füßen verankern, nicht an der Körpermitte – jede Haltung bekommt ihren eigenen Ankerfuß (Standbein bzw. aufsetzender Fuß) auf der echten Stufe; der Körper geht dadurch von selbst auf und ab. Maßstab aus echten Größen (Stufe 17/28 cm, Person 1,75 m) und lieber eine Kamera, die mitfährt, als alles in die Bühne zu quetschen. Animationen mit `walk.cjs`-artigem Skript prüfen: Abspielen drücken, Bühne zu festen Zeitpunkten fotografieren.

- **Build kürzt CSS-Farben:** aus `--plot-bg: #ffffff` wird im Build `#fff`. `withAlpha` kannte bis Dezember 2026 nur `#rrggbb` und gab die Kurzform deckend zurück – jeder Schleier in Hintergrundfarbe überdeckte Fotos im hellen Modus ganz (Erde und Metallkugel fast weiß). Im Entwicklungsserver (`npm run dev`) fällt das nicht auf, weil dort nicht gekürzt wird. Deshalb Fotos mit Schleier immer im **gebauten** Stand (`astro build` + `astro preview`) im hellen und dunklen Modus fotografieren. Dunkler Modus im Skript: `localStorage.setItem('theme','dark')` per `addInitScript` (nicht `colorScheme`).

- **Alte iPads (Safari < 18):** `ctx.filter` (brightness, invert) gibt es erst ab Safari 18, natives `roundRect` erst ab 16 – beides wird dort still übergangen bzw. bricht ab. In Simulationen deshalb `drawImageDimmed(g, img, b, …)` / `invertedImage(img)` und `roundRectPath(p, …)` aus `sim-core` nehmen. Weichzeichner (`blur`) dürfen bleiben (nur Schmuck). Prüfen: `grep -rn "\.filter = \|\.roundRect(" src/simulations`.

- **Vollbild-Ersatz („maximiert“)** greift auf dem iPhone und eingebettet in Moodle/IServ (iframe ohne `allow="fullscreen"`). `.sim-window` hat `isolation: isolate`; ohne `.is-maximized` (z-index) lag das Lernmaterial über der Simulation. Testen: `fullscreenEnabled` per `addInitScript` auf `false` setzen und den Vollbild-Knopf drücken.

- **Offline:** Der Service Worker legt beim ersten Besuch die gerade geöffnete Seite samt Dateien ab (Nachricht `first-visit`); Seiten laden mit 6 s Frist aus dem Netz, sonst aus dem Speicher. Der Vorschau-Server schickt `Vary: Origin` – im Speicher deshalb immer mit `ignoreVary: true` suchen.

- **Formeln:** Zwei Formeln mit `\qquad` nebeneinander werden auf dem PC schnell zu breit (Scrollbalken). Lieber untereinander mit `\begin{gathered} … \\ … \end{gathered}`. Prüfen: alle Seiten bei 1280 px, `.katex-display` mit `scrollWidth > clientWidth`.

- **Barrierefreiheit:** axe-core (in den Notizordner installieren, nicht ins Projekt) mit Playwright über Start-, Fach-, Info- und einige Simulationsseiten, hell und dunkel. Stand 12/2026 ohne Funde bis auf einen Fehlalarm (Formeln in Tabellenköpfen). Die Live-Seite `scitura.de` ist in der Umgebung „Test“ freigegeben (curl für Kopfzeilen und Weiterleitungen).

## 8. Werkzeuge der Leitung (`scripts/pruefen/`)

```bash
npx astro build && (npx astro preview --port 4401 &)
scripts/pruefen/sim-adressen.sh > urls.txt                 # alle 164 Simulationen
scripts/pruefen/sim-adressen.sh schall druck > urls.txt    # nur einzelne
node scripts/pruefen/ansichten-fotografieren.cjs 4401 urls.txt 6 /pfad/zum/scratchpad
python3 scripts/pruefen/kontaktbogen.py /pfad/zum/scratchpad/shots
```

- Alle 164 Simulationen mit allen Ansichten (über 500) dauern mit 6 parallelen Browsern unter 10 Minuten. `waitUntil: 'load'` statt `networkidle` (viel schneller).
- **Lernmaterial DE ↔ EN:** `python3 scripts/pruefen/lernmaterial-vergleich.py [--zahlen]` meldet abweichende Zahl von Abschnitten, Lösungen, Punkten unter „Ausprobieren“/„Ideen“ und Links (mit `--zahlen` auch Zahlen, die nur in einer Sprache stehen). Englische Texte waren anfangs oft gekürzt; nach Ergänzungen im Deutschen immer auch das Englische nachziehen und das Skript laufen lassen. Stand 04.12. abends: keine Abweichung mehr.
- **Robustheit im Browser:** `node scripts/pruefen/sim-robustheit.cjs 4401 <scratchpad>/views.json 8 rob.json` (views.json von `ansichten-fotografieren.cjs`). Je Ansicht: Konsolenfehler, NaN/Infinity/undefined im Text, Abspielen, alle Regler auf Min/Max, 390 px zu breit. Sieht keinen Text im Canvas. Stand 04.12.: 534 Ansichten, 0 Auffälligkeiten.
- **Links im Lernmaterial:** `tests/lernmaterial-links.test.ts` (läuft in `verify`) prüft, dass jeder `(?…)`-Link nur gültige Schlüssel und Werte setzt – ungültige Werte ersetzt die Simulation sonst still durch den Standard.
- **Prüfprotokoll vor dem Versand:** `docs/agenten/PRUEFUNG-ENDABNAHME.md` (Pakete M1–M7, P1–P4, Stand je Simulation, offene Befunde). Beim Nachrechnen gefunden: vor allem falsche oder fehlende Aufgabennummern (`**Aufgabe**` ohne Zahl) – nach Ergänzungen die Nummerierung prüfen.
- Seitenadressen: `/de/<fach>/<bereich>/<slug>/`, Ansicht per `?<schlüssel>=<wert>`, z. B. `?fn=kugel`.
- Dunkelmodus in Screenshots: Seite liest `data-theme`/Einstellung; Playwrights `colorScheme` allein schaltet nicht um.
- **Vorher-Bilder:** `git worktree add --detach <scratchpad>/main-wt origin/main`, `node_modules` verlinken und in der Kopie in `astro.config.mjs` `vite: { server: { fs: { strict: false } } }` setzen (sonst 403 auf die verlinkten Module); dann `npx astro dev --port 4501` dort.
- Einstieg mit Grafikkarte testen: in Playwright `WebGLRenderingContext.prototype.getParameter` per Init-Skript so umbiegen, dass „SwiftShader“ nicht mehr im Namen steht.
- Ohne Bilder testen: `page.route('**/*', r => r.request().resourceType() === 'image' ? r.abort() : r.continue())`.
- Bundesland-Auswahl: Knopf `[data-settings-toggle]` (Kopfleiste), Karte `[data-region-map]`, Liste `[data-region-select]`; auf dem Handy im Menü.

## 9. Stand Dezember 2026 (kurz)

- 105 Mathe- und 59 Physik-Simulationen, alle 16 Länder-Lehrpläne, Bundesland-Auswahl mit Deutschlandkarte.
- Feinschliff-Runde (36 Fehler behoben), Mängelliste `docs/agenten/MAENGELLISTE.md`.
- Bilder: Runde 9 (64 Fotos) und 35 Titelbilder sind erzeugt und werden eingebaut; Runde 10 (Personen statt gezeichneter Figuren) und Vorschaubilder für geteilte Links sind bei Codex beauftragt.
- Aufträge: `docs/agenten/AUFTRAG-FEINSCHLIFF.md` (Teil 1–3), `AUFTRAG-BILDER-CODEX.md`, `AUFTRAG-OG-BILDER-CODEX.md`.
- Danach: Mail an Lehrkräfte (Text schreibt die Leitung), Test der Projektleitung auf echtem iPhone/iPad/Firefox.
- Später: „Zweite Wahl“ der kleinen Simulationen ausbauen (`docs/AUSBAU-PRIORITAETEN.md`), Chemie, KI-Abenteuer freigeben, Zahlenfabrik-Bilder.

## 10. Startsatz für einen neuen Leitungs-Chat

> Du bist die Leitung von Scitura. Lies zuerst docs/agenten/LEITUNG-HANDBUCH.md, dann CLAUDE.md und docs/AUFGABEN.md. Arbeite auf dem Zweig claude/sleepy-goodall-ddchwy, merge nur nach meinem „ja merge“. Antworte kurz auf Deutsch, ich lese am Handy.

Neues Wissen kommt **in diese Datei** (ergänzen statt neu schreiben), mit Datum, wenn es sich um einen Stand handelt.

## Schnellsuche (05.12.2026)

- Lupe in der Kopfleiste auf jeder Seite (auch Handy), Tastatur „/“ oder Strg/⌘+K. Großes Suchfeld im Einstieg der Startseite nur am PC (Wunsch Louis: am Handy reicht die Lupe), großes Feld oben auf den Fachseiten (sucht nur im Fach, `subject`). Bausteine: `SiteSearch.astro`, `SearchForm.astro`, `src/lib/site-search.ts`, Index `/<lang>/search.json` (lädt erst beim ersten Fokus, gzip ~29 KB).
- Rangfolge: Titel vor Stichwort (genau, Anfang, enthalten) vor Beschreibung; Gleichstand nach Showcase-Reihenfolge. Neue Simulationen brauchen gute `keywords`, sonst findet man sie nur über die Beschreibung.
- Der Einstieg hat feste Höhe mit `overflow: hidden`: Ein Bereich mit `data-search-host` bekommt `search-open`, solange Treffer offen sind, damit die Liste nicht abgeschnitten wird.
- Ohne JavaScript schickt das Formular an den Katalog `?q=` (Fachseiten zusätzlich `&subject=`).
- **Eine Suchregel, ein Suchtext:** Schnellsuche, Katalog und Katalog der Startseite nutzen `src/lib/search.ts` (Schreibweisen, Satzzeichen, Endungen, „Klasse 8“, ähnliche Schreibweisen) und denselben Suchtext aus `src/lib/sim-search-text.ts` (Titel, Stichwörter, Beschreibung, Bereich, Fach, Klassen). Sonst zeigt „Alle Treffer anzeigen“ andere Treffer als die Liste (war so: „Optik“ fand im Katalog nichts). `tests/suche.test.ts` prüft beides.
- Stichwörter stehen im Index als Liste (`k: string[]`), weil manche „·“ enthalten („F = m · a“).
- Einstieg der Startseite: Beispiele, Aufgaben und 16 Bundesländer stehen in einem kurzen Einleitungssatz (`home.lead`), nur die Zahlen fett. Louis mag keinen langen Text im Einstieg.

## Fallen: Überlagerungen und iPad (05.12.2026)

- Vollflächige Überlagerungen (großer QR-Code) nie im Simulationsrahmen lassen: `.sim-window` hat `isolation: isolate`, `position: fixed` + `z-index` gilt dann nur darin, und der Seitentext rutscht beim Scrollen darüber. Beim Öffnen an `<body>` hängen und Seite sperren (`.qr-open`). **Aber:** Im echten Vollbild (`requestFullscreen`) zeigt der Browser nur das Vollbild-Element; dann muss die Überlagerung dort hinein (`document.fullscreenElement ?? document.body`) und bei `fullscreenchange` umziehen.
- Bedienleiste `.sim__panel` scrollt senkrecht; auf dem iPad federte sie auch seitlich. Deshalb `overflow-x: hidden`, `overscroll-behavior: contain`, `touch-action: pan-y`. Playwright findet das nicht (kein echtes iOS-Federn): auf echtem iPad testen.
- iPad/iPhone: Safari beendet echtes Vollbild (`requestFullscreen`), sobald eine Auswahlliste oder die Tastatur aufgeht. `host.ts` nutzt dort deshalb immer den Ersatz „Fenster füllen“ (`isAppleTouch()`; iPadOS meldet sich als `MacIntel` mit Touchpunkten).

## Rückmeldungen von Lehrkräften (06.12.2026)

- Regler: Jeder Zahlenregler hat links und rechts − und + (ein Schritt, gedrückt halten wiederholt). Lehrkräfte fanden die Regler „sehr sensibel“; auf dem Tablet trifft man mit dem Finger kaum einen genauen Wert.
- Parameter, die zu einem Eingabefeld gehören (Funktionsplotter a, b), stehen direkt darunter in derselben Gruppe, nicht in einer eigenen Gruppe weiter unten („versteckt“).
- Funktionsplotter: Ziehen an einer Achse streckt nur diese (wie GeoGebra; die Zahl folgt dem Finger). Graphen und Spur haben Vorrang, leere Fläche verschiebt. Verschieben und Zoomen gab es schon, wurde aber nicht gefunden: Bedienung im Hinweis unter der Simulation nennen.
- Ansicht/Versuch (`mode`) als Menü wird zum Blättern angezeigt: ‹ Name › mit „2 von 8 · alle anzeigen“; das echte `<select>` liegt unsichtbar über der Mitte. Grenze für Menü statt Knöpfe: ab 7 Einträgen oder ab 4 mit langen Namen (Mittel ≥ 14 Zeichen). Andere lange Listen bleiben normales Menü.
- **Falle `overflow-x: hidden`:** Setzt man nur eine Richtung auf `hidden`, wird die andere `auto` – das Element ist dann ein Scrollbereich, und `position: sticky` darin bezieht sich auf ihn. So klebten die Reiter der Bedienleiste auf dem Handy 64 px tief und deckten den ersten Regler ab (seit #483 bis 06.12.2026). Auf dem Handy deshalb `overflow: visible` für beide Richtungen.

## Versteckte Fächer (06.12.2026)

- Informatik ist versteckt (Stand 24.12.2026; Chemie ist inzwischen öffentlich): `hidden: true` in `src/curriculum/informatik.ts`. Seiten werden gebaut, tragen `noindex` (fallen damit aus der Sitemap) und stehen nirgends: Kopfleiste, Startseite, Katalog, Suche, Fußzeile, Kontaktformular, Zahlen.
- Dafür überall `PUBLIC_SUBJECTS` statt `SUBJECTS` verwenden; `readySimulations()` liefert nur Simulationen öffentlicher Fächer. Der Test `tests/versteckte-faecher.test.ts` prüft das (auch, dass Komponenten/Ansichten kein bloßes `SUBJECTS` benutzen).
- Freischalten: `hidden` entfernen, `status: 'active'`. Farbe Chemie Lila (`--chemistry`), Biologie später Grün.
- Ablauf: Erst erfasst ein Agent die Chemie-Lehrpläne aller 16 Länder (`docs/lehrplaene/<land>-gymnasium-chemie.*`, Übersicht `docs/lehrplaene/CHEMIE-UEBERSICHT.md`), dann Planung und Qualitätsmaßstab, erst danach Simulationen.

## Chemie mit drei Sitzungen (06.12.2026)

- Drei Sitzungen bauen parallel und ohne Warten (A = Leitung, B und C auf demselben Zweit-GitHub-Konto, Zweige `chemie/<a|b|c>-<id>`). Arbeitsweise: `docs/agenten/AUFTRAG-CHEMIE-SITZUNG.md`.
- Sie ergänzen den Chemie-Kern selbst (nur ergänzen, eigene `Kern:`-Commits, Tests, Quellen). Beim Mergen: Abschnitt „Kern-Erweiterungen“ im PR prüfen, `git log --grep='^Kern:'` gegen `main`, auf doppelte Bausteine und geänderte bestehende Werte achten.
- `src/curriculum/chemie.ts` enthält alle 78 Simulationen als `planned`; Bereiche und Themen sind fest, damit parallele PRs nur ihren eigenen Eintrag ändern.
- Erfahrung vom ersten Start: Startnachrichten wurden vertauscht und zwei Sitzungen bauten dasselbe. Chats deshalb vorher eindeutig benennen („Chemie B“, „Chemie C“).

## Teilchenstil A im Chemie-Kern (15.12.2026)

- Die Projektleitung hat Stil „A · Glossy 3D“ gewählt (Vergleich: `/dev/teilchen/stile/`). `drawSphere`, `drawSphereShadow`, `drawAtom`, `drawChargeBadge` zeichnen ihn; API unverändert, alle Nutzer profitieren. Kleine Ionen (r < 8 px, `SMALL_ION_RADIUS`) tragen das Vorzeichen mittig und einen feinen Ring in der Ladungsfarbe.
- Neu: `drawIon` (einatomig und SO₄²⁻, NO₃⁻, CO₃²⁻, PO₄³⁻, CrO₄²⁻, MnO₄⁻, NH₄⁺, OH⁻, H₃O⁺, optional Hydrathülle), `drawWaterMolecule`, `drawCrystalSolid` (Salz, Zucker, Kandis). Ionen, Wasser und Kristalle in Simulationen nur noch damit zeichnen.
- Cu²⁺ hat die Atomfarbe `--atom-cu2` (blau-türkis, `ionColor`), das Metall Cu bleibt `--atom-metal`.
- Leistung: Kugeln, Schatten, Abzeichen und Wassermoleküle werden je Farbe/Größe/Theme vorgerendert (`draw/sprite-cache.ts`, Radius gerastert, Speichergrenze). Bei gedrehter Zeichenfläche wird direkt gezeichnet.
- `drawAtom` zeichnet die Ladung weiterhin in voller Deckkraft, auch bei `alpha` (galvanische Zelle verlässt sich darauf); `drawIon` blendet sie mit.
- Ladungsabzeichen: `chargeBadgeOffset(r)` rückt es bei kleinen Ionen (r ≤ 14 px, zweibuchstabiges Symbol wie Br⁻, Cu²⁺) auf 0,95·r nach außen, ab r = 22 px bleibt es bei 0,72·r; `drawAtom` und einatomige `drawIon` nutzen es.
- Redox-Gruppe: Atomfarben für `drawIon`/`drawWaterMolecule` in Simulationen ohne eigenes `readAtomColors` einmal je Hell/Dunkel lesen und zwischenspeichern (`atomPalette(t)` in `brennstoffzelle/util.ts`, `metallgewinnung/draw.ts`).

## Repo umbenannt (07.12.2026)

- Das Repo heißt jetzt `gori-creator/Scitura.de` (vorher `Simulations`). Git folgt der Umleitung, die GitHub-API über den Proxy aber nicht: `gh api repos/gori-creator/Scitura.de/...` verwenden.
- Private Unterlagen aus dem Chemieunterricht: `gori-creator/Scitura-Quellen` (Übersicht `QUELLEN-UEBERSICHT.md`), nie ins öffentliche Repo kopieren.

## Fallen aus Titration und Periodensystem (07.12.2026)

- Die Bühne ist auf einer 1100 px breiten Seite nur etwa 710 px breit. Breit/schmal-Aufteilung deshalb nach Seitenverhältnis wählen (`w >= 600 && w / h >= 1.1`), nicht nach fester Breite.
- Plot: `axes()` vor `end()` aufrufen, sonst fehlen die Achsen.
- Nach „Referenzbilder erneuert“ laufen die Prüfungen auf dem Actions-Commit nicht von selbst (`action_required`). Pullen und mit dem nächsten echten Commit pushen, nie mit einem leeren.
- Elemente ab Z 93 haben teils keine Messwerte (`radius: null`); Prüfungen, die über alle Elemente laufen, auf Z ≤ 92 begrenzen oder `null` behandeln.
- Links im Lernmaterial: Schalter (`boolean`) als `1`/`0` schreiben, nicht `true`/`false`; Zahlen müssen auf dem Regler-Raster liegen (`step`). Sonst schlägt `tests/simulations.test.ts` fehl.
- Bei der Leitfähigkeitstitration mit Fällung (BaSO₄) liegt der Schnittpunkt der Ausgleichsgeraden ~4 % neben dem Äquivalenzpunkt, weil HSO₄⁻ den Ast krümmt. Das ist richtig und kein Fehler im Modell.

## Fallen aus Entropie, freier Enthalpie und Gleichgewicht (07.12.2026)

- Plot: Liegt die y-Achse außerhalb des x-Bereichs (z. B. x von 15 bis 100), fehlen die Zahlen an der y-Achse. x-Bereich bei 0 beginnen lassen oder die Achse anders legen.
- Plot hat kein `view`; Bereiche, die man später braucht, selbst speichern. Pixel aus Weltkoordinaten: `plot.px(x)`, `plot.py(y)`.
- `checkBalance(eq)` liefert `.balanced`, nicht `.ok`.
- Zahlen in Aufgabentexten: Mit fester Nachkommazahl werden kleine Werte zu „0,00“. Unter 10^−d in Zehnerpotenz schreiben.
- Screenshots nach einem Klick: `element.screenshot()` statt `page.screenshot({ clip })`, sonst verrutscht der Ausschnitt durch das Scrollen. Regler per Tastatur bedienen: `#sim-<id>-<key>` fokussieren, dann Pfeiltasten.
- Querverweise auf andere Simulationen im Lernmaterial nur als Text, solange es keinen geprüften Link-Weg gibt (Adressen hängen vom Slug ab).

## Tabellenwerte nach IQB (09.12.2026)

- Hinweis einer Lehrkraft: Tabellenwerte möglichst aus der IQB-Formelsammlung nehmen (Abiturstandard). Regel steht in `QUALITAET-CHEMIE.md` 2.2 und gilt auch für Physik.
- Umgestellt: E° (Mn −1,19, Fe −0,45), pK_S (HCl −7, HI −11, HNO₃ −1,37, H₂SO₃, H₃PO₄, HF 3,20, HNO₂ 3,25, Fe-/Al-Aqua, Oxalsäure 2. Stufe 3,81), Umschlag Methylorange 3,0–4,4 und Methylrot 4,2–6,2; Physik: Schall (Helium 1020, Wasser 1483, Holz/Eiche 4100), Dichten (Fe 7,86, Au 19,3, Hg 13,53), Konstantan 0,50, Austrittsarbeit Cs 1,95 und Zn 3,95, Wärmetransport (ρ, c).
- **Offen:** pK_S(Essigsäure) 4,76 → IQB 4,75 steht in über 20 Dateien (Sims, Tests, Aufgaben); eigene Runde. Element-Steckbriefe im PSE (`element-properties.ts`) bleiben CRC-Werte (z. B. Fe 7,87 g/cm³).
- Bekannte Ausreißer im IQB-PDF nicht übernehmen (z. B. Fensterglas c = 0,17 kJ/(kg·K), Wasser γ = 0,18 · 10⁻³/K).
- Nach der Umstellung weichen die Bildtests von dichte-auftrieb, photoeffekt, saeurestaerke und spannungsreihe ab (andere Zahlen im Bild); Referenzbilder mit [bilder erneuern] erneuert.

## Ladezeit der Fachseiten (14.12.2026)

- Die Fachseiten renderten die Länderansicht für alle 16 Länder vor (Mathe 2,3 MB, 23 000 Elemente, 1890 Karten) – auf Schul-Tablets mehrere Sekunden. Jetzt: je Fach × Land × Sprache eine Teilseite `/<sprache>/<fach>/land/<land>/` (EN `state`), die die Fachseite per `fetch` nachlädt, sobald ein Land gewählt und „Klassenstufe“ offen ist. Fehlerfall: Hinweis plus allgemeine Sortierung. Aufbau in `docs/ARCHITEKTUR.md` (Einstellung „Bundesland“).
- Kartenetikett „Land: Jgst. …“ ist ein einziges Element mit `data-rg(s)-<land>`; der Text kommt per CSS `::before` (BaseLayout, `regionBadgeTexts`). `data-search` tragen nur noch die Karten im Katalog (`searchable`).
- Der Service Worker holt Anfragen mit `Accept: text/html` (Seiten und nachgeladene Teilseiten) zuerst aus dem Netz, sonst aus dem Speicher (Schlüssel ohne `?…`). Wer weitere Teile nachlädt: ebenfalls mit `Accept: text/html`, sonst kommen sie nach einer neuen Version veraltet aus dem Speicher.
- Messen: Größe und Elementzahl aus `dist/` (z. B. Zahl der `<…>`-Tags, `data-sim-card`). Richtwert für eine Seite: unter 300 kB HTML, unter 3000 Elemente. Startseite: rund 185 kB, 1900 Elemente, davon gut 110 kB das Karussell mit allen Simulationen.

## Speichergrenze in GitHub Actions (23.12.2026)

- Mit rund 74 Informatik-Simulationen brauchte `astro check` in GitHub mehr als die üblichen 4 GB und brach ab („JavaScript heap out of memory“, Exit 134). Seitdem steht in allen Abläufen (`.github/workflows/`) `NODE_OPTIONS: --max-old-space-size=8192`.
- Steht dieser Text im Protokoll einer roten Prüfung, liegt der Fehler nicht an der Simulation: `main` in den Zweig übernehmen, dann läuft die Prüfung mit mehr Speicher.

## Schönere Ansichten: Fallen und Ablauf (26.12.2026)

- `plot.begin()` füllt seinen Bereich mit der Hintergrundfarbe. Karten und Fotos, die in diesem Bereich liegen, erst danach zeichnen.
- Schrift verkleinern allein reicht bei langen Formeln nicht: Unter der Mindestgröße läuft die Formel über den Kartenrand. Dann an „⇔“ oder „−“ in mehrere Zeilen teilen (Funktionenscharen, Extremwertprobleme).
- Beschriftungen am rechten Rand verschwinden am Handy unter den Zoomknöpfen. Links an der Achse ist meist Platz; ist es schmal, nur den Wert zeigen, die Bezeichnung steht in der Karte.
- Am Anfang leere Karten mit einer blassen Vorschau füllen (kommende Schritte ohne Zahlen, Beispielkette). Die Vorschau darf mit „Ergebnis zeigen“ aus nichts verraten.
- „Typische Fehler“ mit den eingestellten Zahlen nachrechnen: 2² · 2² = 2^(2·2) stimmt zufällig. Solche Zeilen weglassen (`potenzgesetze/traps.ts`).
- Fotos für die Abnahme erst nach dem Ende der Einblendung machen (etwa 7–9 s im Server ohne Grafikkarte). Halb gezeichnete Kurven und leere Karten auf Fotos nach 2–4 s sind meist kein Fehler.
- `cards.ts` (Karten) und `rich.ts` (Hochzahlen) liegen in mehreren Mathe-Simulationen als Kopie; bei der nächsten größeren Runde in den Kern übernehmen.
- **Merge-Reihe:** Bilder für mehrere PRs gleichzeitig erneuern lassen, aber nacheinander mergen (`main` in den Zweig, Brett-Zeile, Checks, Merge). Der Commit mit der Brett-Zeile löst die Checks aus, die nach einem Bilder-Commit des Automaten fehlen.
- Rote Bildtests trotz `[bilder erneuern]`: Der Auslöser zählt nur im **letzten** Commit des Pushs. Danach passen die Referenzbilder nicht mehr, sobald noch etwas geändert wird. Im Protokoll nachsehen, ob nur die gewollten Simulationen abweichen, dann den Ablauf „Bildtests“ auf dem Zweig von Hand mit „erneuern“ starten und danach einen Commit mit echtem Inhalt pushen (sonst fehlen die Checks).

## Fallen aus Aufgaben und Biologie (27.12.2026)

- **Tausendertrennung in Antworten:** Bei Lösungen ab 1000 tippen viele „28.800“ oder „28 800“; daraus wurde 28,8. Neue `checkTask`-Funktionen rufen zuerst `joinThousands(eingabe, task.answer)` aus dem Kern auf. `tests/tausendertrennung.test.ts` prüft alle Simulationen.
- **Beispiele, Aufgaben und Lernmaterial:** Texte auf der Bühne müssen zu jedem Zustand passen, auch am Anfang, im Gleichgewicht und bei ausgeblendeter Lösung (Hervorhebung darf die Antwort nicht verraten).
- **Zellteilung ungleich:** Ein Polkörperchen wächst als kleine Knospe aus der Eizelle; beide Hälften gleich groß zu beginnen und eine schrumpfen zu lassen sieht falsch aus.
- **Tiere nebeneinander:** Immer im richtigen Größenverhältnis zeichnen (Auerochse größer als Hausrind). Fotos haben verschieden breite freie Ränder; den sichtbaren Teil als Anteil hinterlegen und die Füße auf den Boden stellen (`haustiere/scene-zucht.ts`, `stand`).
- **Fotos laden erst beim Zeichnen** (`sim-core/images.ts`). Gehören mehrere zusammen, alle auf einmal anfordern (`['a', 'b'].map((k) => v.image(k)).every(Boolean)`), nicht mit `&&`.
