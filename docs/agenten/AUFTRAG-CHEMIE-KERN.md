# Auftrag Claude-Agent: Chemie-Kern (`src/sim-core/chem/`)

Stand 06.12.2026, von der Leitung. Vorher lesen: `CLAUDE.md`, `docs/agenten/QUALITAET-CHEMIE.md` (besonders Abschnitte 2, 4 und 6), `docs/CHEMIE-PLAN.md`, `docs/ARCHITEKTUR.md`.

## Ziel

Ein gemeinsamer Baukasten, aus dem alle Chemie-Simulationen rechnen und zeichnen. Werte, Formeln und Aussehen sind dann überall gleich, und jede Simulation spart Arbeit. **Noch keine Simulation bauen.** Der Baukasten wird für die Simulationen in Welle 1 und 2 von `docs/CHEMIE-PLAN.md` ausgelegt (Titration, galvanische Zelle, Elektrolyse, Enthalpie, freie Enthalpie, Mechanismen, Gleichgewicht, Kinetik, pH, Puffer).

## Aufteilung (06.12.2026)

- **Leitung:** Abschnitte 1–4 (Elementdaten, Formel-Werkzeug, Tabellen, Rechnen), Dateien direkt in `src/sim-core/chem/` und Unterordnern außer `draw/`.
- **Zweite Sitzung:** Abschnitt 5 (Zeichnen) nur in `src/sim-core/chem/draw/`, dazu `--atom-*` in `global.css` und die Vorschauseite. Zweig `chemie/kern-zeichnen`.
- Das Grundgerüst (`chem/index.ts` reicht `./draw` weiter, Elementdaten in `chem/elements.ts`) ist zuerst gemergt; Radien, Symbole und Kategorien für die Zeichnung kommen aus `ELEMENTS`. Was im Rechenteil fehlt, im PR unter „Offen“ melden.

## Regeln

- Ordner `src/sim-core/chem/` mit `index.ts` als einzigem Einstieg. Simulationen importieren später `from '../../../sim-core/chem'` (das erlaubt `tests/simulations-sicherheit.test.ts` schon). Nicht in `src/sim-core/index.ts` mit hineinziehen, damit Mathe/Physik nicht größer werden.
- Nur reines TypeScript: kein Netzwerk, kein Speicher, kein `innerHTML`, keine externen Bibliotheken.
- Farben nur über das Theme (CSS-Variablen in `src/styles/global.css`, hell und dunkel). Texte zweisprachig mit `{ de, en }`. Zahlen über die vorhandenen Formatierer (Dezimalkomma, `−`).
- Kommentare auf Deutsch, Bezeichner auf Englisch. Jede Datentabelle nennt ihre Quelle im Kommentar (z. B. CRC Handbook, Atkins, Holleman-Wiberg) und den Bezugszustand (25 °C, 1 bar).
- Was in `src/sim-core/` schon da ist, benutzen statt neu bauen: `subText`/`parseSubText` (Tief- und Hochstellung), `text`, `drawArrowHead`, `withAlpha`, `textOn`, `Plot`, `FixedStepper`, `seededRandom`, `drawLabStand`.

## Bausteine

### 1. Elementdaten (`elements.ts`)
Alle Elemente 1–86 plus die gängigen bis 92: Symbol, Name DE/EN, Ordnungszahl, molare Masse (IUPAC, 4 signifikante Stellen reichen), Elektronegativität (Pauling), Schalenbesetzung, Gruppe/Periode, Metall/Halbmetall/Nichtmetall, Atom- und Ionenradius (pm, für qualitativ richtige Größen), übliche Ionenladungen.

### 2. Formel-Werkzeug (`formula.ts`)
- Formel lesen: `H2O`, `Ca(OH)2`, `CuSO4·5H2O`, `[Fe(CN)6]4-`, `SO4^2-`, Zustände `(s)`, `(l)`, `(g)`, `(aq)`.
- Atomzählung, Ladung, molare Masse.
- **Bilanzprüfung** einer Gleichung (Atome und Ladung) und **Ausgleichen** (kleinste ganze Koeffizienten, z. B. über ganzzahlige Nullraumlösung). Klare Fehlermeldung, wenn nicht ausgleichbar.
- Ausgabe als Text mit Tief-/Hochstellung (für `subText`) und als Unicode (`H₂O`, `SO₄²⁻`).
- Teilgleichungen für Redox (Elektronen als Teilchen `e-`).

### 3. Datentabellen mit Quelle (`data/`)
- pK<sub>S</sub>-Werte (mindestens 30 Säuren, mehrprotonige mit allen Stufen) und K<sub>W</sub> bei verschiedenen Temperaturen.
- Standardpotenziale (mindestens 40 Halbzellen, einheitlich als Reduktion geschrieben).
- Δ<sub>f</sub>H° und S° (mindestens 60 Stoffe, Zustand angegeben).
- Indikatoren: Umschlagbereich, pK<sub>S</sub>, Farben der sauren und basischen Form (als Theme-Farbnamen, nicht als feste Werte in Simulationen).
- Löslichkeitsprodukte (mindestens 20 Salze).
- Zu jedem Wert ein Test, der Stichproben gegen die Quelle prüft.

### 4. Rechenbausteine (`calc/`)
- **pH aus der Ladungsbilanz** für beliebige Gemische aus Säuren, Basen und ihren Salzen (auch mehrprotonig), exakt (Nullstellensuche, z. B. Bisektion auf pH 0–14 mit Absicherung), keine Näherungsformeln. Daraus: Titrationskurve als Funktion des zugegebenen Volumens, Äquivalenz- und Halbäquivalenzpunkt, Pufferkapazität.
- **Gleichgewichtslöser** für eine Reaktion: aus Anfangsmengen und K die Gleichgewichtsmengen (Reaktionslaufzahl ξ, monoton, sicher eingeschlossen), auch bei Störung (Le Chatelier).
- **Kinetik-Integrator** für kleine Reaktionsnetze (Hin- und Rückreaktion, Folgereaktion, Katalyse), RK4 mit festem Schritt; Arrhenius.
- **Elektrochemie:** Nernst (beliebige Halbzelle, Temperatur), Zellspannung, Faraday (Masse/Volumen aus Ladung).
- **Energetik:** Δ<sub>r</sub>H°, Δ<sub>r</sub>S°, Δ<sub>r</sub>G(T) aus den Tabellen und der ausgeglichenen Gleichung; ΔG° = −RT ln K.
- Konstanten zentral (R, F, N<sub>A</sub>, k<sub>B</sub>, Normbedingungen) mit Quelle (CODATA).

### 5. Zeichenbausteine (`draw/`)
- **Atomfarben** (übliches CPK-Schema: C dunkelgrau, H weiß/hellgrau, O rot, N blau, Cl grün, S gelb, P orange, Na/K violett, Metalle grau …) als neue CSS-Variablen `--atom-*` in `global.css`, hell und dunkel, mit Lesefunktion wie `readTheme`.
- **Atome und Ionen** als Kugeln mit weichem Licht, Größe nach Radius, Ladung als Zeichen.
- **Moleküle** aus einer gemeinsamen Beschreibung (Atome, Bindungen, 2D-Koordinaten, optional 3D) in vier Darstellungen: Strukturformel (Lewis mit freien Elektronenpaaren und Partialladungen), Skelettformel, Kugel-Stab, Kalotte. Eine kleine Bibliothek fertiger Moleküle (mindestens 25: Wasser, Ammoniak, Methan bis Butan, Ethen, Ethanol, Essigsäure, Benzol, Chlormethan, Ester …).
- **Mechanismus-Zeichnung:** gebogene Elektronenpfeile (voll für Paar, halb für Einzelelektron), Partialladungen δ+/δ−, Übergangszustand in Klammern mit ‡, Zwischenstufen. Das brauchen fünf Schwerpunkt-Simulationen.
- **Energiediagramm:** Reaktionskoordinate mit Edukten, Übergangszuständen, Zwischenstufen, Produkten, Pfeilen für E<sub>A</sub> und Δ<sub>r</sub>H, mit und ohne Katalysator.
- **Laborgeräte:** Becherglas, Erlenmeyerkolben, Bürette (mit ablesbarer Skala und Meniskus), Messkolben, Pipette, Rührfisch und Magnetrührer, Elektroden, Salzbrücke, Voltmeter, Thermometer, pH-Meter, Kalorimeter. Flüssigkeiten mit Farbe aus dem Theme, Füllstand als Parameter. Stil passend zu `drawLabStand` (Foto-Stativ): plastisch, nicht flach.
- **Gefahrenpiktogramme** (GHS01–GHS09) als Vektorzeichnung.
- **Teilchenbewegung:** kleiner Baustein für viele Teilchen (Stöße, Geschwindigkeit wächst mit der Temperatur), mit `seededRandom` reproduzierbar für die Bildtests.

## Prüfung und Abgabe

- Tests in `tests/chem-*.test.ts`: Formel-Lesen (auch Klammern, Hydrate, Ladungen), Ausgleichen (mindestens 30 Gleichungen, darunter Redox), molare Massen, pH an Lehrbuchwerten (starke/schwache Säure, Puffer, Äquivalenzpunkt schwache Säure mit starker Base), Gleichgewichtslöser, Nernst, ΔG/K, Tabellen-Stichproben.
- Eine **Vorschauseite nur für die Entwicklung** (nicht verlinkt, `noindex`), die alle Zeichenbausteine hell und dunkel zeigt; Bildschirmfotos 1360 px und 390 px in den PR.
- `npm run verify` ohne Fehler und Warnungen.
- Eigener Zweig `chemie/kern`, Pull Request nach `main`, **nicht selbst mergen**. Im PR: Liste der Bausteine, Quellen der Tabellen, Zahl der Tests, Bildschirmfotos.
- Wenn ein Baustein unklar ist oder fehlt: in den PR unter „Offen“ schreiben, nicht raten.
