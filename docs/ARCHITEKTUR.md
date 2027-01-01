# Architektur

Die Website ist eine **statische Seite**, die mit [Astro](https://astro.build) gebaut wird. Es gibt keinen Server und keine Datenbank: Alles, was die Seite „weiß“, steckt im Quellcode (Lehrplan, Texte) oder in der Adresse (Einstellungen einer Simulation). Das macht das Hosting kostenlos und den Datenschutz einfach.

```
Lehrplan (curriculum/*.ts) ──► Routen (lib/routes.ts) ──► Seiten (pages/[lang]/…)
                                                            │
Lernmaterial (content/*.md) ────────────────────────────────┤
                                                            ▼
                               SimulationShell.astro (HTML-Gerüst)
                                                            │  Browser
                                                            ▼
                     sim-core/host.ts ──► registry ──► simulations/<fach>/<id>
                     (Regler, Teilen, URL, Animation)      (zeichnet mit Plot/Surface)
```

## 1. Lehrplan als Datenquelle

`src/curriculum/` beschreibt **alle** Inhalte: Fächer → Bereiche → Themen → Simulationen.

- Jede Simulation hat eine stabile `id`, Titel in beiden Sprachen, Klassenstufen (`grades`), KMK-Bezüge (`kmk`) und einen `status`:
  - `planned` – im Lehrplan vorgesehen, erscheint im Katalog als „In Planung“.
  - `ready` – umgesetzt; braucht zusätzlich `slug`, `summary` und ein Vorschaubild – eine eigene `thumb.svg` im Simulationsordner, sonst eine Vorlage über `thumb` (bei eigener `thumb.svg` kein zusätzliches `thumb: 'generic'`, ein Test prüft das) – und bekommt eine eigene Seite. Sobald die Bildtests ein Referenzbild der Simulation haben, zeigt die Karte statt der Grafik ein Foto der echten Bühne (`docs/BILDTESTS.md`).
- `curriculum/kmk.ts` enthält die Leitideen bzw. Kompetenzbereiche und Basiskonzepte der KMK-Bildungsstandards. Die Zuordnung ist ein erster Entwurf und sollte fachdidaktisch geprüft werden.
- Klassenstufen über 13 stehen für die Universität.
- Innerhalb eines Bereichs sind Themen und Simulationen nach Klassenstufe sortiert (ein Test prüft das).

**Länder-Lehrpläne** (`src/curriculum/lehrplaene/`) ergänzen die Gliederung nach Thema um eine Gliederung nach Jahrgangsstufe. Aktuell hinterlegt: Mathematik am bayerischen Gymnasium (LehrplanPLUS, Jgst. 5–13) sowie Mathematik und Physik am hessischen Gymnasium (Kerncurricula Sek. I und gymnasiale Oberstufe; Doppeljahrgangsstufen stehen bei beiden Jahrgangsstufen, Kurshalbjahre E/Q1–Q4 als Jgst. 11–13 – Annahmen stehen als `note` bei der Jahrgangsstufe). Die aufbereiteten Quelldaten mit Protokoll (Lücken, Unklarheiten) liegen in `docs/lehrplaene/`. Jeder Lernbereich hat Nummer und Überschrift wie im Lehrplan, eine Kurzbeschreibung in eigenen Worten und die IDs der passenden Simulationen. Daraus entstehen die Seiten „Nach Jahrgangsstufe“ (`/de/mathematik/bayern-gymnasium/jahrgangsstufe-7/`, `/de/physik/hessen-gymnasium/jahrgangsstufe-12/`) und der Lehrplanbezug auf jeder Simulationsseite; die Fachseite listet alle Länder-Lehrpläne des Fachs untereinander. Weitere Bundesländer, Schularten oder Fächer werden als zusätzliche Datei ergänzt und in `lehrplaene/index.ts` registriert. Eine Simulation darf nur bei Jahrgangsstufen innerhalb ihrer `grades` stehen (Test); passt sie nur zu einer Stufe einer Doppeljahrgangsstufe, verweist die andere Stufe automatisch dorthin.

Übersichtsseiten, Katalog, Fortschrittsbalken und Navigation werden vollständig aus diesen Daten erzeugt.

**Einstellung „Bundesland“** (Zahnrad in der Kopfleiste, `components/RegionSettings.astro`; Rechenlogik in `lib/region.ts`, Tests in `tests/region.test.ts`):

- Die Auswahl listet jedes Land, für das mindestens ein Lehrplan in `STATE_CURRICULA` steht. Die Länder-ID wird aus `state.de` abgeleitet (`Bayern` → `bayern`, `Baden-Württemberg` → `baden-wuerttemberg`); das optionale Feld `region` im Lehrplan überschreibt sie. Gibt es für ein Land mehrere Lehrpläne desselben Fachs, gilt der erste.
- Die Wahl steht nur in `localStorage` (Schlüssel `region`, kein Server, keine Cookies). Ein Inline-Skript im `<head>` (BaseLayout) setzt sie vor dem ersten Zeichnen als `data-region` am `<html>`; unbekannte Werte werden ignoriert. Ohne Wahl bleibt alles wie bisher.
- Zeigen/Verstecken und Sortieren laufen über CSS-Regeln, die BaseLayout zur Bauzeit für alle Länder erzeugt (`regionCss`): `data-region-only="<land>"`, `data-region-hide="<land> …"`, `data-region-mark` und `data-region-sort` (Kinder per `order: var(--ro-<land>)`, ohne Eintrag ans Ende). Ein kleines Skript (`lib/region-client.ts`) zieht die DOM-Reihenfolge nach, damit Tastatur und Bildschirmleser dieselbe Reihenfolge erleben.
- Kartenetikett „Land: Jgst. …“: ein Element je Karte (`data-region-badge`) mit den Stufen je Land in `data-rg-<land>` (eine Stufe) bzw. `data-rgs-<land>` (mehrere); den Text davor setzt das CSS aus `regionCss(ids, regionBadgeTexts(lang))` per `::before` beim gewählten Land ein. Früher standen bis zu 16 Etiketten je Karte im HTML.
- Fachseiten, Ansicht „Klassenstufe“ mit Land: Die Ansicht je Land ist eine eigene Teilseite (`/<sprache>/<fach>/land/<land>/` bzw. `/en/<subject>/state/<land>/`, `pages/[lang]/[subject]/[part]/[region].astro` mit `components/RegionSubjectSection.astro`, Adressen über `regionPartHref()` in `lib/routes.ts`, noindex, nicht in der Sitemap). Die Fachseite enthält je Land nur einen Platzhalter (`data-region-slot`) und lädt den Abschnitt `[data-region-part]` per `fetch` nach, sobald ein Land gewählt und „Klassenstufe“ offen ist. Klappt das nicht (offline, Fehler), zeigt sie einen Hinweis und die allgemeine Sortierung. Vorher standen alle 16 Länder vorgerendert auf der Seite (Mathe 2,3 MB, 23 000 Elemente).
- Fachseite: je Land mit Lehrplan für das Fach eine Ansicht nach Jahrgangsstufen (Teilseite, wird nachgeladen, siehe oben) (Simulation erscheint als Karte in ihrer ersten Stufe, in späteren als Link), darunter „Weitere Simulationen“. Fehlt der Lehrplan für Fach und Land, erscheint ein Hinweis und die allgemeine Sortierung. Startseite, Bereichsseiten und Katalog sortieren die Karten nach der ersten Jahrgangsstufe im Land; Karten zeigen „Bayern: Jgst. 7“. Auf der Simulationsseite steht der Lehrplan des gewählten Landes zuerst und hervorgehoben.

**Neuen Lehrplan nachtragen** (z. B. Bayern Physik): Datei `src/curriculum/lehrplaene/<land>-<schulart>-<fach>.ts` anlegen und in `STATE_CURRICULA` (`lehrplaene/index.ts`) eintragen, dann `npm run verify`.
Weitere Code-Änderungen sind nicht nötig: Auswahl, Fachseiten-Ansicht, Sortierung, Etiketten und CSS entstehen automatisch.

## 2. Routen und Mehrsprachigkeit

- Alle Adressen beginnen mit der Sprache: `/de/…` und `/en/…`. `/` leitet zur gemerkten bzw. Browsersprache weiter.
- `lib/routes.ts` beschreibt Seiten als `Route` (z. B. `{ kind: 'simulation', id: 'einheitskreis' }`) statt als festen Pfad. Daraus entstehen die sprachabhängigen Adressen (`/de/mathematik/funktionen/einheitskreis/` ↔ `/en/mathematics/functions/unit-circle/`). So findet der Sprachumschalter immer die passende Übersetzung, und `hreflang`-Links stimmen.
- `pages/[lang]/[...slug].astro` erzeugt alle Unterseiten aus `allRoutes()` und reicht sie an die passende Ansicht in `views/` weiter.
- UI-Texte stehen in `i18n/ui.ts`. Deutsch ist die Referenz: fehlt ein Schlüssel im Englischen, meldet TypeScript einen Fehler.
- Fehlt englisches Lernmaterial, wird das deutsche mit Hinweis angezeigt.
- Alle internen Links laufen über `href()`/`withBase()`, damit die Seite auch unter einem Unterpfad (GitHub Pages) funktioniert.

## 3. Simulations-Kern (`src/sim-core`)

Der Kern trennt **was eine Simulation zeigt** (in `simulations/…`) von **allem Drumherum** (Host). Eine Simulation ist ein Objekt aus `defineSimulation({...})`:

| Teil | Aufgabe |
| --- | --- |
| `params` | Parameter (Zahl, Schalter, Auswahl, Text) mit Bereich, Schrittweite, Standardwert, Beschriftung, optional `group`, `visibleIf` und Hilfetext `help` (fest oder als Funktion der Werte `(v) => L(…)`, `null` blendet ihn aus; wird bei jeder Änderung aktualisiert) |
| `readouts` | Ergebnisfelder; `spoiler: true` wird im Aufgabenmodus verdeckt. **Achtung:** Ein Schalter `resultsParam` („Ergebnisse/Zahlenwerte anzeigen“) verdeckt auf „aus“ **alle** `spoiler`-Ergebnisse, nicht nur die fachlich passenden; einzelne nimmt `ignoresResultsParam: true` aus (dann verdeckt sie nur `_hide=1`, „Aufdecken“ lässt den Schalter aus) |
| `presets` | Beispiel-Einstellungen |
| `animated`, `layout`, `dragHint`, `hint`, `strings` | Abspielen-Knopf, Seitenverhältnis (auch eigenes für schmale Bildschirme), allgemeiner Hinweis „Punkte lassen sich ziehen“ (`dragHint: true`) bzw. „Drehknöpfe und Schieber im Bild lassen sich … bewegen“ (`dragHint: 'knob'`) bzw. eigener Tipp unter der Bühne (`hint: L('…', '…')`, ersetzt den allgemeinen; auch als Funktion der Werte, z. B. `hint: (v: { readonly mode?: unknown }) => (v.mode === 'test' ? L(…) : null)` – der Parameter braucht eine Typangabe, sonst kann TypeScript die Parametertypen nicht mehr aus `params` ableiten und `ctx.params` verliert seine Typen (siehe Hinweis unten); der Host aktualisiert ihn bei jeder Änderung, `null` zeigt den allgemeinen Hinweis bzw. keinen; bei gesperrten Links `_lock=1` erscheint kein Tipp, nach „Entsperren“ wieder), eigene Texte |
| `actions` | Knöpfe unter der Bühne (z. B. „Würfeln“, „Wechseln“), optional mit `visibleIf`; Beschriftung/Aktivierung zur Laufzeit über `ctx.setAction()` |
| `images` | optionale Bilder aus `src/assets/sims/<id>/` (Liste in `docs/BILDER.md`); fehlt ein Bild, zeichnet die Simulation eine Ersatzgrafik |
| `mount(ctx)` | baut die Simulation auf und gibt `{ update, render, tick?, action?, resetTime?, resetView?, destroy? }` zurück |

**Hinweis zu `hint` als Funktion:** `defineSimulation` leitet die Typen von `ctx.params` aus `params` ab. Eine Funktion ohne Typangabe am Parameter (`hint: (v) => …`) stört diese Ableitung, dann ist `ctx.params` nur noch untypisiert. Deshalb den Parameter immer mit den benötigten Feldern angeben:

```ts
hint: (v: { readonly mode?: unknown }) =>
  v.mode === 'plates' ? L('Ziehe die Probeladung …', 'Drag the test charge …') : null,
```

**Host (`host.ts`)** – erzeugt aus den Definitionen automatisch Regler (`controls.ts`), Ergebnisliste, Beispiel-Knöpfe und kümmert sich um:

- **Beschriftungen mit Index** (`rich-label.ts`): Regler, Schalter, Auswahlen, Gruppentitel, Ergebnisnamen, Ergebnisse aus reinem Text (`ctx.readout(key, 'F_max = 3 N')`, über `setSubReadout`; HTML-Ergebnisse bleiben unverändert), Beispiel- und Aktionsknöpfe setzen `_` wie `subText` als echten Index (`F_Z`, `μ_H`, `F_{G,1}`; `\_` = Unterstrich). Sichtbar als `<sub>` (sicher maskiert), Bildschirmleser lesen „F Z“. Texte ohne `_` bleiben reiner Text. Auch Hilfetexte (`help`) und der Tipp unter der Bühne (`hint`) setzen `_` als Index (`v_K`, `F_res`, `Δs_1`), aber vorsichtiger (`parseSubText(text, { prose: true })`): Stehen direkt vor `_` zwei oder mehr kleine lateinische Buchstaben, bleibt der Unterstrich stehen – so zeigt der Funktionsplotter weiter die Eingabe-Schreibweise „log_2“. Gezielt ein echter Unterstrich: `\_`.
- **Zustand in der Adresse** (`url-state.ts`): nur abweichende Werte, z. B. `?m=2&b=-1`. Steuerparameter: `_lock=1` (Regler gesperrt), `_hide=1` (Ergebnisse verdeckt). Werte aus Links werden geprüft, gerundet und begrenzt.
- **Aufgabenmodus im Bild** (`task-mode.ts`): `ctx.hidden` ist `true`, solange Lösungen verdeckt sein sollen – bei `_hide=1`, solange noch mindestens ein angezeigtes `spoiler`-Ergebnis verdeckt ist (erst wenn alle aufgedeckt sind, zeigt das Bild alle Werte; per `ctx.readout(key, null)` ausgeblendete Ergebnisse zählen nicht), oder solange der Schalter `resultsParam` aus ist. Ein einzelnes Aufdecken verrät also nicht die übrigen Lösungen im Bild. `ctx.isHidden(key)` sagt das für ein einzelnes Ergebnis; wer Etiketten im Bild einzeln freigeben will, fragt damit das passende Ergebnis ab (`if (!ctx.isHidden('tau')) …`). Simulationen blenden damit Etiketten im Bild aus, die eine Aufgabe verraten (`if (!ctx.hidden) pill(…)`). Ändert sich der Zustand, zeichnet der Host neu und ruft optional `hiddenChange(hidden)` der Instanz auf. Für einzelne Ergebnisse gibt es `spoilerChange(key, hidden)`: Er feuert bei jedem Wechsel von `ctx.isHidden(key)` (Aufdecken, Schalter `resultsParam`, Link im Lernmaterial), auch wenn `ctx.hidden` gleich bleibt – Simulationen müssen den Stand also nicht in `render` vergleichen. Beim Start wird er nicht aufgerufen. **Nur Aufgabenmodus:** `ctx.taskMode` ist `true`, wenn `_hide=1` gesetzt ist – unabhängig vom Schalter `resultsParam` und vom Aufdecken; `ctx.isHiddenByTask(key)` sagt, ob ein Ergebnis allein wegen `_hide=1` noch verdeckt ist (ohne `resultsParam`). Beispiel: Ein Etikett ohne Zahl, das nur in Aufgaben bis zum Aufdecken fehlen soll, nicht aber bei „Zahlenwerte aus“: `if (!ctx.isHiddenByTask('shape')) pill(…)`. Vorbild: `physik/bewegungsdiagramme` (Ort und Tacho über der Straße). **Regler, die die Lösung verraten:** Bei `_hide=1` blendet der Host Regler mit `spoiler: true` aus (z. B. „Lösungswinkel zeigen“, „Ergebnis sofort anzeigen“), dazu immer den Schalter `resultsParam`, bis alle Ergebnisse aufgedeckt sind. Die übrigen Regler bleiben, denn mit ihnen wird die Aufgabe gelöst. Der Wert eines ausgeblendeten Reglers bleibt erhalten (auch im Link) und wird nicht vorgelesen. Der Schalter `resultsParam` allein blendet nichts aus. Für feste Prüfungsaufgaben zusätzlich `_lock=1` setzen. Optionen einer Auswahl können eine Zusatzangabe haben, die im Aufgabenmodus verborgen wird: `{ value: 'rn220', label: L('Rn-220', 'Rn-220'), detail: L('T½ = 55,6 s', 'T½ = 55.6 s') }` erscheint als „Rn-220 (T½ = 55,6 s)“, solange `ctx.hidden` gilt nur als „Rn-220“.
- **Text-Parameter** (`type: 'text'`, z. B. ein Term wie `3 · (x + 2)²`): erscheinen als Eingabefeld, jede Eingabe wird sofort übernommen und wie die anderen Werte in der Adresse gespeichert (`?term=3+%C2%B7+%28x+%2B+2%29`). Der Kern entfernt nur Steuerzeichen und kürzt auf `maxLength` (Standard 80); ob der Text gültig ist, prüft die Simulation selbst und zeigt Fehler verständlich an (Vorbild: `mathematik/termbaum` mit eigenem Parser ohne `eval`).
  - **Zahlen in Textfeldern:** Mit `inputFormat` zeigt das Feld eine andere Schreibweise, als im Link steht. Fertig im Kern: `decimalListFormat` (Zahlenliste mit Semikolon, auf Deutsch mit Dezimalkomma) und `pointListFormat` (Punkte, auf Deutsch „2,5 | 2; 10 | 1“, im Link „2.5,2;10,1“). Im Link steht immer der Dezimalpunkt, damit geteilte Links in beiden Sprachen gleich sind; die Simulation sollte trotzdem beide Dezimalzeichen annehmen (alte Links). Beispiele: `physik/messunsicherheit` (`data`), `mathematik/winkelsumme` (`pts`).
- **Teilen**: Link + QR-Code (`qr.ts`, wird erst bei Bedarf geladen), großer QR-Code für den Beamer.
- **Animation**: `Clock` + `requestAnimationFrame`; `tick(dt)` bekommt Sekunden. Für Physik gibt es `FixedStepper` (feste Zeitschritte) und `rk4` (Runge-Kutta) in `clock.ts`/`numeric.ts`.
- **Vollbild**, **Bildexport** (`export.ts`), **Hell/Dunkel** (`theme.ts` liest CSS-Variablen).
- **Links im Lernmaterial** wie `[Beispiel](?a=2)` laden die Einstellung ohne Neuladen der Seite.

Änderungen über `ctx.set()` werden gesammelt (Microtask), dann ruft der Host einmal `update(changed, source)` auf, aktualisiert Regler und Adresse und zeichnet im nächsten Frame neu. `source` sagt, woher die Änderung kommt (`init`, `input`, `replace`, `sim`), damit Simulationen abgeleitete Werte nur bei Bedienung von Hand umrechnen.

**Zeichnen** – `Surface` (Canvas, scharf auf hochauflösenden Displays, Größenänderungen, Zeiger-Ereignisse) und `Plot` (Koordinatensystem):

- Gitter, Achsen (auch in Vielfachen von π oder in Grad), Funktionsgraphen mit Erkennung von Sprüngen, Geraden, Strecken, Pfeile, Punkte, Kreise, Bögen, Flächen, Texte.
- **Dach über Zeichen** („φ̂“, „v̂“ mit kombinierendem U+0302): Viele Schriften setzen das Dach über „φ“ verrutscht. Der Kern setzt es deshalb selbst – auf der Zeichenfläche in `subText`, `plot.text`/`textPx` und Achsbeschriftungen als kleinen Winkel über der Oberkante des Zeichens (`drawHatText`, `splitHats`), in Reglern, Beschriftungen, Text- und HTML-Ergebnissen als `<span class="hat">` mit CSS-Dach (`hatsInHtml`, Bildschirmleser hören weiter „φ̂“). Simulationen schreiben einfach „φ̂“; Texte ohne U+0302 und vorkomponierte Zeichen (ŷ, â) bleiben unverändert. Eigene Text-Helfer in Simulationen (z. B. `richText` in resonanz) profitieren erst nach Umstellung auf `subText`.
- `plot.text`/`plot.textPx` setzen `_` als echten tiefgestellten Index, gleiche Schreibweise wie `subText` (`F_R,max`, `α_G`, `F_{G,1}`; `\_` – im Quelltext `'\\_'` – zeigt einen echten Unterstrich). Texte ohne `_` werden unverändert gezeichnet.
- Achsbeschriftungen (`xAxis.label`, `yAxis.label`, auch mit Index wie `f_E in Hz`) zeichnet `plot.end()` zuletzt mit hellem Rand. Liegt an der gewohnten Stelle eine Kurve (`fn`, `polyline`, `segment`, `arrow`), ein Punkt (`point`), eine Achsenzahl oder ein `plot.text`, weicht die Beschriftung aus: an der x-Achse zuerst unter die Achse, sonst schrittweise nach oben; an der y-Achse links neben die Achse, sonst nach rechts. Hilfslinien (`line`, `vline`, `hline`) und direkt mit dem Kontext Gezeichnetes zählen nicht. Ist nichts frei, bleibt sie an der gewohnten Stelle. Auch die Teilstriche der x-Achse zählen: Steht die Beschriftung über dem letzten Teilstrich (und damit über der letzten Achsenzahl), rückt sie ein Stück nach oben.
- Sperrbereiche für Achsenzahlen: `plot.axes({ blocked: [{ x, y, w, h }, …] })` (Rechtecke in CSS-Pixeln wie `plot.rect`) lässt Achsenzahlen weg, die einen der Bereiche berühren – z. B. unter Anzeigen, die über dem Koordinatensystem liegen. Teilstriche und Achsbeschriftungen bleiben. Ohne Option zeichnet `axes()` wie bisher.
- Eigene Beschriftungen ausweichen lassen: `plot.text(…, { avoid: 36 })` verschiebt einen Text höchstens so viele Pixel (erst senkrecht, dann waagrecht, in 3-px-Schritten), bis er keine Achsenzahl und keinen schon so platzierten Text mehr überdeckt. Für selbst gezeichnete Schilder gibt `plot.placeLabel(rect, maxShift)` die Verschiebung zurück und belegt das Rechteck; mit `maxShift = 0` wird nur Platz belegt (z. B. für eine Legende, der dann auch die Achsbeschriftung ausweicht). `plot.isLabelFree(rect)` prüft ohne zu belegen (etwa um zwischen zwei Seiten eines Punktes zu wählen). Kurven und Punkte zählen hier nicht, Teilstriche auch nicht. Nach `axes()` aufrufen; die Reihenfolge entscheidet, wer ausweicht. Reine Rechnung: `nearestFreeShift`.
- Zoomen (Strg + Mausrad, Pinch, Schaltflächen) und Verschieben.
- **Ziehbare Punkte** über `plot.addHandle({ get, set, axis?, enabled? })`.
- Mehrere Koordinatensysteme auf einer Fläche (`region`), z. B. Einheitskreis + Graph.
- Diagramme mit festem Bereich und Platz für Achsenzahlen: `plot.setRangePadded(x, y, { left, bottom, … })`.
- Gezeichnet wird im „Immediate Mode“: `render()` zeichnet jedes Mal alles neu.

**Spiele und Experimente ohne Koordinatensystem** – `TapTarget` (antippbare Bereiche, z. B. Türen), `Tween`/`ease` (Übergänge wie Aufklappen oder Umlegen; berücksichtigen „reduzierte Bewegung“), Zeichenhilfen in `draw.ts` (`roundRect`, `drawImageFit`, `softShadow`, `text`, `withAlpha`, `subText`/`measureSubText` für Text mit tiefgestelltem Index wie `F_G`, `a_1`, `F_{G,1}` – Ausrichtung links/Mitte/rechts nach der Gesamtbreite, optional mit Rand `halo`) und `ImageStore` (lädt die optionalen Bilder, `ctx.images.get(key)` liefert `null`, solange ein Bild fehlt).

**Mathe-Kern** (`sim-core/math`, `sim-core/math-view`) – gemeinsame Bausteine der Mathematik-Simulationen, die vorher in vielen Ordnern kopiert lagen: `formula`/`drawFormula` setzt Formeln auf der Zeichenfläche aus einer Kurzschrift (`\f{1}{3}` Bruch, `\r{…}` Wurzel, `\n{n}{k}` Binomialkoeffizient, `\m{…}` Matrix, `h_a` Index; Liste im Kopf von `math/formula.ts`), `drawCards`/`splitLayout` ordnen Karten neben der Zeichnung an, `holdFormulas`/`holdTrig` halten Formeln im Fließtext zusammen, `num`/`sumText` schreiben Zahlen und Summen, `rich`/`htmlRich` setzen Hochzahlen, `drawRich`/`fillFractions` gestapelte Brüche im Text. `math-view` enthält Koordinatenpapier (`paper`), Karten, Beschriftungen und Pfeile für ganze Ansichten. `sim-core/math-board` ist der Baukasten für Simulationen mit mehreren Ansichten aus Text, Formeln zwischen Dollarzeichen, Wertetabelle (`drawTable`), Diagramm (`drawChart`, auch logarithmisch) und Übungsansicht (`drawQuiz`); Einheiten, die im Text an der Zahl kleben sollen, stehen in `View.units`. Neue Mathe-Simulationen benutzen diese Bausteine, statt sie zu kopieren; fehlt etwas, wird der Kern ergänzt.

**Tastaturbedienung antippbarer Objekte** (`key-targets.ts`, optional) – Wer Objekte auf der Zeichenfläche nur per Antippen bedienbar macht (`TapTarget`, `onTap`), meldet sie zusätzlich mit `ctx.setKeyTargets([{ id, label, rect?, disabled?, activate }])`. Dann wird die Bühne per Tab erreichbar (mit Hinweis für Bildschirmleser), Pfeiltasten wechseln die Auswahl (mit Umlauf, gesperrte werden übersprungen), Pos1/Ende springen, Enter/Leertaste ruft `activate()` auf; danach übernimmt der Host Änderungen und zeichnet neu. Die Auswahl erhält einen Rahmen über `rect` (Pixel der Bühne wie bei `Surface`), ihr Name wird per `aria-live` angesagt. Die Liste darf bei jeder Änderung neu gemeldet werden (auch in `render`), die Auswahl bleibt über die `id` erhalten; eine leere Liste schaltet die Bedienung ab. Gibt es genau ein Ziel, ist es beim Fokussieren der Bühne gleich ausgewählt, so dass ein einziges Enter auslöst (bei mehreren Zielen wählt erst eine Pfeiltaste bzw. das erste Enter). Wer die Auswahl selbst zeichnen will, fragt `ctx.keyFocus` (ID oder `null`). Ohne Aufruf ändert sich nichts.

**Ansicht per Tastatur** – `View3D` (drehbar) und `Plot` (verschiebbar) melden sich selbst mit `ctx.setViewKeys` an: Die Bühne wird per Tab erreichbar, Pfeiltasten drehen (3D) bzw. verschieben die Ansicht, Plus/Minus zoomen. Gibt es zugleich Tastatur-Ziele, wählen die Pfeiltasten die Ziele und Umschalt + Pfeiltasten bewegen die Ansicht. Nur die erste Ansicht einer Simulation bekommt die Tasten.

**Bildschirmleser** – Der Host sagt nach dem Loslassen auf der Bühne, nach Tastatureingaben (Regler, Bühne), Beispielen und Aktionen die geänderten Ergebnisse höflich an (nie verdeckte `spoiler`-Ergebnisse, keine Tabellen, nichts, solange die Uhr läuft). Meldungen, die nur im Bild stehen (z. B. „Hinter Tür 3 steht eine Ziege …“), sagt die Simulation selbst mit `ctx.announce(text)` an. Bei `dragHint` enthält der Hinweis unter der Bühne unsichtbar den Weg über die Regler und die aktuellen Zahlenwerte.

**Text auf Farbflächen** – `textOn(fläche, ctx.theme)` liefert die Schriftfarbe für Etiketten auf farbigen Flächen: im hellen Modus unverändert Weiß, im Dunkelmodus (helle Reihenfarben) dunkle Schrift, wenn Weiß unter 4,5 : 1 läge. `contrastRatio(a, b)` rechnet das Kontrastverhältnis nach WCAG.

```ts
ctx.setKeyTargets(images.map((im, i) => ({
  id: `img${i}`,
  label: `${ctx.t('image')} ${i + 1}`, // Text aus `strings`
  rect: { x: im.x - 20, y: im.y - 20, w: 40, h: 40 },
  activate: () => select(i),
})));
```

**3D-Ansichten** – `view3d.ts` (nur Canvas 2D, kein WebGL). Weltkoordinaten wie im Unterricht: x₁ schräg nach vorn, x₂ nach rechts, x₃ nach oben.

- `View3D` ist wie `Plot` ein Zeigerziel der `Surface` (eigener Bereich über `region`): Drehen per Ziehen (Azimut/Elevation, begrenzt, mit Nachlaufen), Zoom (Pinch, Strg+Mausrad, Schaltflächen), Antippen (`onTap` + `pick()` liefert die `id` der obersten Fläche) und ziehbare 3D-Punkte (`addHandle` in einer Ebene oder entlang einer Geraden). Drehen ist auch bei gesperrten Reglern erlaubt.
- Gezeichnet wird zwischen `begin()` und `end()`: `face`, `mesh` (Polygonnetz mit sichtbaren und gestrichelten verdeckten Kanten), `segment`/`polyline`/`arrow`, `point`, `ball` (glatt schattierte Kugel), `label`, `axes` (Pfeile, Teilstriche, x₁/x₂/x₃), `grid`, `shadow`. Alles wird nach Tiefe sortiert (Maleralgorithmus); Ebenen `back`/`scene`/`front` steuern Ausnahmen. Flächen werden mit einfacher Beleuchtung (Lambert) aus der Grundfarbe aufgehellt bzw. abgedunkelt.
- **Beschriftungen weichen aus:** Jede `view.label(…)` belegt ihre Fläche für diesen Frame. Steht dort schon eine Beschriftung, rückt sie bis zu 60 px zur Seite (`freeSpot`: zuerst kürzester Weg nach oben, unten, rechts, links, dann schräg; immer innerhalb der Zeichenfläche). Achsenzahlen unter einer belegten Fläche entfallen, Achsennamen x₁, x₂, x₃ bleiben in der Zeichenfläche, Zoom-Knöpfe und Dreh-Hinweis bleiben frei. Wer Beschriftungen selbst zeichnet (`view.custom`), belegt die Fläche vorher mit `view.reserve(box)` und verschiebt um das Ergebnis; wer schon selbst platziert hat, nutzt `view.reserve(box, false)` bzw. `avoid: false` bei `view.label`. Reihenfolge zählt: Was zuerst belegt, bleibt stehen.
- `Camera3D` rechnet ohne DOM (perspektivisch oder orthografisch, Welt → Bildschirm, Sichtstrahl), `mesh3d` erzeugt Quader, Prisma, Pyramide, Zylinder, Kegel und Kugel, `foldNet` faltet Körpernetze, `vec3` enthält Vektorhilfen.

**Formatierung** – `format.ts` (Dezimalkomma, echtes Minuszeichen, Vielfache von π, Punkte als `(1,5 | 2)` bzw. `(1.5, 2)`) und `formula.ts` (Terme wie `0,5x − 2` korrekt zusammensetzen).

- **Zahl und Einheit** bleiben in einer Zeile: Der Host ersetzt in allen Ergebnissen (Text und HTML) das Leerzeichen zwischen Zahl und Einheit automatisch durch ein geschütztes Leerzeichen (`bindUnits`/`bindUnitsHtml`); Reglerwerte mit `unit` verwenden bereits ein schmales geschütztes Leerzeichen. Bestehende Simulationen müssen dafür nichts ändern. Für eigene Texte (z. B. auf der Zeichenfläche) gibt es `ctx.fmt.unit(2.5, 'm/s')` bzw. `withUnit(text, unit)`.
- **„=“ oder „≈“**: `ctx.fmt.isExact(x, stellen)` prüft, ob der gerundete Wert exakt ist (Toleranz 10⁻⁶ in der letzten Stelle); `ctx.fmt.rel(x, stellen)` liefert „=“ bzw. „≈“, `ctx.fmt.approx(x, stellen)` gleich mit Zahl („≈ 3,14“). Eigene `isExact`/`eq`-Helfer in Simulationen sind damit überflüssig.
- **Gültige Ziffern**: `ctx.fmt.sig(x, n)` rundet auf `n` gültige Ziffern (signifikante Stellen) mit derselben Rundung (`roundHalfUp`), Dezimalkomma und „−“: `sig(0.012345, 3)` → „0,0123“, `sig(2.5, 3)` → „2,50“ (Nullen am Ende zählen mit), `sig(9.996, 3)` → „10,0“, `sig(123456, 3)` → „123 000“. Mit Einheit: `ctx.fmt.sigUnit(x, 'm', 3)`; ohne Formatter `formatSig(x, lang, n)`, die Stellenzahl allein liefert `sigDecimals(x, n)`. Eigene `digits()`-Helfer in Simulationen sind damit überflüssig; Zehnerpotenz-Schreibweise baut die Simulation weiterhin selbst.
- **Tausendertrennung** (DIN 1333, Duden): `formatNumber` und alle `ctx.fmt`-Funktionen gruppieren ab 5 Stellen vor dem Komma je drei Ziffern mit schmalem geschütztem Leerzeichen (U+202F, `NNBSP`): „125 000 N/C“, „−12 500“; vierstellige Zahlen bleiben ungruppiert („1257 V“), Nachkommastellen ebenso. Gilt in beiden Sprachen (SI-Schreibweise statt „125,000“). Abschalten mit `formatNumber(x, lang, { grouping: false })` bzw. `ctx.fmt.plain(x, stellen)` – Pflicht für Werte, die in Eingabefeldern stehen oder weiterverarbeitet werden. Die Eingabefelder der Regler zeigen Werte ungruppiert („12500“) und verstehen auch eingetippte Leerzeichen („25 000“); nach Enter bzw. beim Verlassen des Felds steht dort wieder die Anzeigeform des übernommenen (gerundeten, begrenzten) Werts („25000“); in der Adresse stehen Werte immer ohne Trennung.
- **Runden wie im Unterricht**: Alle Formatierfunktionen (`formatNumber`, `ctx.fmt.num`/`fixed`/`signed`/`unit`/`point`/`pi`, Achsenzahlen, `formula.ts`) runden kaufmännisch vom Betrag her über `roundHalfUp(x, stellen)`. Vorher wird auf 12 signifikante Stellen normalisiert, damit Gleitkommafehler nicht falsch abrunden: −0,0625 aus der Rechnung (−0,06249999999999993) wird „−0,063“, 1,005 wird „1,01“, 2,675 wird „2,68“. −0 und winzige negative Werte erscheinen als „0“. Zum Runden eigener Werte vor einem Vergleich ebenfalls `roundHalfUp` verwenden statt `toFixed`.

## 4. Lernmaterial und Formeln

Markdown in `src/content/simulations/<sprache>/<id>.md`. Formeln werden mit `$…$` bzw. `$$…$$` geschrieben und **beim Build** mit KaTeX gesetzt (`tooling/katex-markdown.mjs`) – der Browser lädt dafür kein JavaScript. Lösungen stehen in `<details>`-Blöcken.

## 5. Offline-Fähigkeit, Ladezeit und Sicherheit

`tooling/service-worker.mjs` erzeugt nach dem Build eine `sw.js`. Vorab gespeichert wird nur ein kleiner Kern (Styles, Website-Symbol, Fehlerseite); alles andere wird beim ersten Abruf gespeichert. Offline funktionieren also alle Seiten und Simulationen, die auf dem Gerät schon einmal geöffnet wurden (Lehrkraft: vor der Stunde einmal öffnen). Seiten und nachgeladene Teilseiten (`fetch` mit `Accept: text/html`, z. B. die Länderansicht der Fachseiten) werden „zuerst Netzwerk, sonst Cache“ geladen (Updates kommen sofort an), Dateien „zuerst Cache“. Abgerufene Dateien liegen in einem dauerhaften Cache (`mint-sim-runtime`), damit besuchte Seiten auch nach einer neuen Version offline bleiben; Dateien, die es nicht mehr gibt, werden nach 30 Tagen entfernt. Früher wurde die ganze Seite (rund 70 MB) vorab geladen – zu viel für Schulnetze.

**Ladezeit:** Simulationsbilder (`ImageStore`) werden erst beim ersten `ctx.images.get()` angefordert; die übrigen Bilder der Simulation folgen, wenn die Seite fertig geladen ist und der Browser Zeit hat (nicht im Datensparmodus). Vorschaubilder der Karten stehen pro Seite nur einmal im HTML und werden per `<use>` wiederholt (`SimThumb.astro`). Die KaTeX-Styles lädt nur die Simulationsseite. Bilder höchstens 300 KB (Test in `tests/simulations.test.ts`, Hinweise in `docs/BILDER.md`).

**Content-Security-Policy:** Astro schreibt auf jede Seite ein `<meta http-equiv="content-security-policy">` (Einstellungen `security.csp` in `astro.config.mjs`, nur im Build). Erlaubt sind nur eigene Dateien; Astro ergänzt die Prüfsummen seiner Skripte und Styles. Eigene Inline-Skripte (`is:inline`) stehen als fertige Zeichenkette im Code und melden ihre Prüfsumme mit `Astro.csp?.insertScriptHash(cspHash(…))` (`src/lib/csp.ts`), z. B. Farbschema, Bundesland und Service Worker in `BaseLayout.astro`. Neue Inline-Skripte brauchen das ebenfalls, sonst blockiert der Browser sie. `style`-Attribute sind erlaubt (Formeln, Kartenlayout), fremde Quellen nicht.

## 6. Gestaltung

`src/styles/global.css` enthält das Design-System als CSS-Variablen (Farben für hell/dunkel, Fachfarben, Abstände, Bedienelemente). Simulationen verwenden **nur** die Variablen `--plot-*` und `--series-1 … --series-6` über `ctx.theme`, damit sie in beiden Farbschemata gut aussehen. Es werden keine externen Schriftarten geladen.

**Marke:** Die Website heißt **Scitura** (`src/config/site.ts`), Zeichen ist Logo 01 in Marineblau (`src/assets/brand/scitura-logo.png`, Icons in `public/`; Herkunft `docs/design/coin-reise-v13/LOGO-HERKUNFT.md`). Im dunklen Farbschema wird das Logo per CSS hell.

**Startseite** (`src/pages/[lang]/index.astro`, Entwurf `docs/design/coin-reise-v13/`):

- Fünf Teile als Komponenten in `src/components/home/`: Einstieg mit Orbit-Skulptur, Münze und Suche (`HomeHero`), Achterbahn (`HomeExperiment`), Karussell „Entdecken“ (`HomeCarousel`), „Für den Unterricht“ (`HomeSteps`) und Themenbereiche als Kacheln (`HomeAreas`, seit 06.12.2026 statt Lernspiel-Hinweis und vollständigem Katalog; die vollständige Liste steht unter „Alle Simulationen“). Stile nur für die Startseite in `src/styles/home.css` (alles unter `.scitura-home`), Texte in `src/i18n/ui.ts` (`home.*`).
- Skripte in `src/lib/home/`: `sculpture.ts` (WebGL-Skulptur, Ersatzfoto ohne WebGL, Münzbahn; ab 1024 px als Spur am linken Rand bis zum Seitenende), `energy-stage.ts` (bettet die Simulation „Energieerhaltung“ über die Registry ein, ohne den Host; Regler-Bereiche kommen aus ihrer Definition, der Link zur Simulationsseite nimmt die Einstellungen mit), `carousel.ts` (Karussell), `showcase.ts` (Reihenfolge im Karussell, der Bereiche und Vorschaubilder), `motion.ts` (gemeinsame Pause; startet pausiert bei `prefers-reduced-motion`, Knopf in der Kopfleiste nur auf der Startseite). Jede Init-Funktion gibt eine Abbau-Funktion zurück; Animationen laufen nur, solange sie im Bild sind und der Tab sichtbar ist.
- Der Katalog zeigt alle fertigen Simulationen aus dem aktuellen Lehrplan; Anzahlen werden gezählt, nicht fest eingetragen. Die Bundesland-Sortierung (`data-region-sort`) gilt auch hier.

## 7. Qualitätssicherung

- `npm run check` – strenge Typprüfung.
- `npm test` – Unit-Tests für Kernfunktionen und Modelle sowie **Konsistenztests**: eindeutige IDs, Texte in allen Sprachen, gültige KMK-Bezüge, jede fertige Simulation ist registriert und hat Lernmaterial, gültige Beispiele, eindeutige Adressen, Links im Lernmaterial setzen nur gültige Werte, alle Bilder stehen in `docs/BILDER.md`.
- GitHub Actions: `ci.yml` prüft Branches und Pull Requests, `deploy.yml` veröffentlicht `main`.
