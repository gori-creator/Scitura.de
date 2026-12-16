# Übergabe: Endabnahme Chemie, Stand von Sitzung D

Stand: 16.12.2026, Sitzung D. Diese Datei teilt die Endabnahme Chemie (alle 99 Simulationen vor der Freischaltung) zwischen Sitzung D und einer zweiten Sitzung auf.

Sie beschreibt:
- was D schon getan hat und noch selbst zu Ende bringt,
- welche Pakete die zweite Sitzung übernimmt,
- wie dabei gearbeitet wird, damit die Ergebnisse zusammenpassen.

**Kurz: Die zweite Sitzung übernimmt die Pakete P04, P05 und P09–P15 (Abschnitt 3).** D behält P01, P02, P03, P06, P07 und P08, weil dort schon geprüft und gebaut wird.

---

## 1. Der Auftrag (von der Projektleitung)

1. Jede Chemie-Simulation (`src/simulations/chemie/*`) prüfen:
   - Fachinhalt: Zahlen, Gleichungen, Aussagen, Lernmaterial DE/EN, Aufgaben.
   - Darstellung jeder Ansicht bei 1280 px hell, 1280 px dunkel und 390 px hell: nichts überlappt oder ist abgeschnitten, Teilchen im Kern-Stil.
   - Länder-Zuordnungen und Regeln aus `CLAUDE.md`.
   - Ergebnis je Simulation in `docs/chemie/PRUEFUNG-ENDABNAHME.md` (fertig / Mängel).
2. Dabei die bekannten Fehler beheben. Alle bekannten Fehler liegen in den Paketen von D (Abschnitt 2).
3. In Paketen von 5–8 Simulationen arbeiten, je Paket ein PR nach `main`.
   - Nicht selbst mergen; die Leitung A prüft und mergt.
   - `npm run verify` grün.
   - Bei geänderten Bildern muss der letzte Commit `[bilder erneuern]` enthalten.
   - Kein Force-Push, kein Rebase.
4. Am Ende: Liste aller Simulationen mit Stand und was vor der Freischaltung noch fehlt.

Pflichtlektüre: `CLAUDE.md`, `docs/agenten/QUALITAETSSICHERUNG.md`, `docs/agenten/QUALITAET-CHEMIE.md`, `docs/agenten/LEITUNG-HANDBUCH.md`. Die Helfer-Regel aus `CLAUDE.md` gilt.

## 2. Was D schon gemacht hat

### 2.1 Gemeinsame Grundlage (fertig)
- **Pakete:** 99 Simulationen in 15 Pakete aufgeteilt (Tabelle in Abschnitt 3), grob nach Bereich im Lehrplan.
- **Ergebnisdatei als Gerüst:** `docs/chemie/PRUEFUNG-ENDABNAHME.md`, Commit `c69f5e82` auf dem Zweig **`pruefung/basis`** (gepusht).
  - Jedes Paket hat einen eigenen Block mit einer Tabellenzeile je Simulation.
  - **Jeder Paketzweig startet von `pruefung/basis`** und ändert in der Datei **nur seinen eigenen Block**. Dann lassen sich alle 15 PRs ohne Konflikt nacheinander mergen.
  - Wer zuerst gemergt wird, bringt das Gerüst nach main.
- **Screenshots aller Startansichten** (1280 hell, 1280 dunkel, 390 hell) vom Stand main `4603d930`. Sie liegen nur im Container von D (nicht im Repo). Die zweite Sitzung macht eigene, Werkzeuge siehe Abschnitt 4.

### 2.2 Pakete von D (Stand jetzt)

| Paket | Simulationen | Stand bei D |
|---|---|---|
| P01 | atombau, atomspektren, elektronenpaarbindung, ionenbindung, komplexe, massenspektrometrie, metallbindung, molekuelgeometrie | geprüft (10 MUSS); Behebung läuft |
| P02 | nanomaterialien, orbitalmodell, periodensystem, polaritaet, radioaktivitaet, schalenmodell, wasser, zwischenmolekulare-kraefte | geprüft (5 MUSS); MUSS behoben, `verify` grün, zweite Runde läuft (Kern-Stil wasser/zwischenmolekulare-kraefte, Handy-Texte, feste Farben) |
| P03 | chemische-reaktion, konzentration, massenerhaltung, molares-volumen, nachweise, reaktionsgleichung | Prüfung läuft |
| P06 | boden, farbstoffe, fotometrie, halbleiter-solarzelle, kohlenstoffkreislauf, leuchtmittel, nachhaltigkeit | geprüft (18 MUSS); Behebung läuft |
| P07 | arzneimittel, fette, kohlenhydrate, kunststoffe, polykondensation, polymerisation, proteine, tenside | geprüft (14 MUSS); Behebung läuft |
| P08 | alkane, alkene-alkine, alkohole, aromatische-substitution, benzol-mesomerie, carbonsaeuren, chiralitaet, elektrophile-addition | geprüft (18 MUSS); Behebung läuft |

- Zweige: `pruefung/p01` … `pruefung/p08`, noch nicht gepusht.
- D öffnet für jedes dieser Pakete einen PR und trägt die PR-Nummer im Block ein.

Die bekannten Fehler aus dem Auftrag liegen alle in diesen Paketen und sind gefunden bzw. in Arbeit:

| Fehler | Paket | Stand |
|---|---|---|
| Edelgasröhren-Beschriftung (periodensystem) | P02 | behoben |
| radioaktivitaet: Antwort bei „Erst vermuten“ verraten | P02 | behoben |
| radioaktivitaet: I-131 13 % gegen 12,6 % | P02 | behoben |
| radioaktivitaet: Positron ⁰₊₁e | P02 | behoben |
| Benzol-„4“-Beschriftung (benzol-mesomerie, Ansicht Versuch) | P08 | in Arbeit |
| Formel-Überlappung 390 px (aromatische-substitution) | P08 | in Arbeit |
| Formel-Überlappung 390 px (polykondensation) | P07 | in Arbeit |
| Cl-Kugeln von CoCl₄²⁻ (komplexe) | P01 | in Arbeit |
| gekürzte Texte am Handy (arzneimittel) | P07 | in Arbeit |
| gekürzte Texte am Handy (leuchtmittel, halbleiter-solarzelle) | P06 | in Arbeit |
| boden: eigenes Sulfat-Ion | P06 | in Arbeit |

### 2.3 Entscheidungen, die für alle Pakete gelten
Damit beide Sitzungen gleich entscheiden:

- **Kein Text darf still wegfallen.** Viele Chemie-Simulationen haben eine eigene `paragraph()` in `common.ts`. Ist der Platz knapp, lässt sie ganze Sätze ohne Zeichen weg und kürzt danach mit „…“.
  - Lösung: zuerst die Schrift bis 11 px verkleinern, dann den Karten mehr Höhe geben bzw. das Handy-Layout anpassen.
  - Ein Satz darf nur entfallen, wenn er ausdrücklich als optional markiert ist und nichts Fachliches enthält.
  - Diese Funktion steckt in mindestens 15 Chemie-Simulationen. Prüfe sie in deinen Paketen gezielt, siehe Werkzeug in Abschnitt 4.
- **„Erst vermuten“ darf nichts verraten:** weder Text noch Farbe, Pfeil, Werte, Diagramm, Sortierung der Antworten oder Abbildung in der Aufgabe.
  - Antwortreihenfolge fest gemischt (`seededRandom`, reproduzierbar), nicht nach Wert sortiert.
- **Teilchen im Kern-Stil** (Stil A, siehe Handbuch „Teilchenstil A im Chemie-Kern“): `drawAtom`, `drawIon`, `drawWaterMolecule`, `drawSphere` aus `src/sim-core`. Keine eigenen flachen Kreise mit festen Farben für Atome, Ionen und Moleküle. Das ist bei der Endabnahme **MUSS**.
- **Feste Farben:** über `ctx.theme` umstellen. Ausnahme nur für Stoff-, Spektral- und Glühfarben, mit Kommentar.
- **Tabellenwerte:** überall die gemeinsame Tabelle aus `src/sim-core/chem/data/` nehmen (z. B. Bindungsenthalpien). Keine eigenen Tabellen in Simulationen.
  - Wo die IQB-Formelsammlung einen Wert hat, gilt dieser (`QUALITAET-CHEMIE.md` 2.2). Das PDF nie ins Repo legen.
  - Ändert sich ein Wert: alle Nutzer per `grep` finden, Aufgaben, Lösungen, Tests und Lernmaterial DE/EN nachrechnen.
  - Änderungen an der Kern-Tabelle als eigener Commit `Kern: …`.
- **Länder-Zuordnungen:**
  - Nur ändern, wenn die Zuordnung eindeutig passt (Thema des Landes deckt genau die Simulation ab). Danach `npm run lehrplan:luecken`.
  - Alles Unsichere nicht ändern, sondern im Block als „Offen: Länder prüfen (…)“ eintragen.
  - `tests/lernmaterial-neutral.test.ts` verbietet Ländernamen und „Lernbereich“ im Lernmaterial.
- **Startbilder zeigen oft nicht die Ansichten:** `scripts/pruefen/ansichten-fotografieren.cjs` nimmt die **erste** Auswahlliste. Das ist oft nicht `mode`, sondern z. B. Element oder Darstellung. Ansichten deshalb mit `?mode=<wert>` (Werte aus `index.ts`, Parameter `mode`) selbst fotografieren.
- **Stand „fertig“** erst, wenn alle MUSS-Punkte behoben sind und nichts mehr überlappt oder abgeschnitten ist. Offene Kleinigkeiten in die Spalte „Offen“.

## 3. Aufteilung

**Sitzung D (macht weiter):** P01, P02, P03, P06, P07, P08.

**Zweite Sitzung (übernimmt, noch nicht begonnen):**

| Paket | Bereich | Simulationen |
|---|---|---|
| P04 | chemische-reaktion | stoffmenge, stoffumwandlung, technische-verfahren, verbrennung, zellatmung-fotosynthese |
| P05 | kinetik-und-gleichgewicht | aktivierungsenergie, gleichgewicht, haber-bosch, katalyse, le-chatelier, loeslichkeitsprodukt, reaktionsgeschwindigkeit |
| P09 | organische-chemie | eliminierung, erdoel, isomerie, nukleophile-substitution, oxidation-alkohole, radikalische-substitution, veresterung |
| P10 | redox-und-elektrochemie | batterien-akkus, brennstoffzelle, elektrolyse, faraday, galvanische-zelle, korrosion, metallgewinnung |
| P11 | redox-und-elektrochemie | nernst, oxidationszahlen, redox-elektronen, redoxreihe, redoxtitration, spannungsreihe |
| P12 | saeuren-und-basen | kalk, leitfaehigkeitstitration, neutralisation, ph-wert, puffer |
| P13 | energetik / saeuren-und-basen | entropie, freie-enthalpie, hess, kalorimetrie, rotkohl, saeuren-laugen, saeurestaerke, titration |
| P14 | stoffe-und-teilchen | aggregatzustaende, chromatografie, gefahrstoffe, kristalle, loesen-diffusion |
| P15 | stoffe-und-teilchen | luft, naehrstoffe, stoffeigenschaften, trennverfahren |

Wenn die zweite Sitzung weniger übernehmen kann, zuerst P13–P15 zurückgeben, indem sie es in dieser Datei vermerkt und D per Projektleitung Bescheid gibt.

**Zusammenfassung am Ende** (Abschnitt „Zusammenfassung“ der Ergebnisdatei): schreibt D, sobald alle Blöcke ausgefüllt sind. Die zweite Sitzung ändert diesen Abschnitt nicht.

## 4. So arbeitet D je Paket (zum Übernehmen)

1. **Zweig:** `git fetch origin pruefung/basis && git worktree add <ordner> -b pruefung/pNN origin/pruefung/basis`, also **nicht** von main.
   - Vor dem PR `git pull --no-rebase origin main` (main einmischen) und `verify` laufen lassen.
   - Bei Konflikt in `docs/LEHRPLAN-LUECKEN.md`: Version von main nehmen und `npm run lehrplan:luecken` neu laufen lassen.
2. **Prüfen** (Helfer `pruefen`, je Paket einer). Er ändert nichts und schreibt einen Befund je Simulation:
   - Stand fertig/Mängel
   - MUSS (Ort Datei:Zeile, Ansicht/Format, Vorschlag)
   - SOLLTE und KANN
   - drei bis fünf nachgerechnete Werte

   Prüfpunkte:
   - Fach: `model.ts`, Texte, Lernmaterial DE/EN (`python3 scripts/pruefen/lernmaterial-vergleich.py --zahlen`), Aufgaben und Lösungen.
   - Darstellung: jede Ansicht in allen drei Formaten, dazu Zustände nach Aktionen (Erst vermuten, Aufgaben, Animation am Ende).
   - Länder: `grep -rn "'<id>'" src/curriculum/lehrplaene/`.
   - Regeln aus `CLAUDE.md`.
3. **Entscheiden:** Unter den Befund kommen „Entscheidungen der Leitung“: was MUSS, was SOLLTE, was offen bleibt. Die Regeln aus 2.3 gelten.
4. **Beheben** (Helfer `bauen`):
   - Zuerst alle MUSS-Punkte, dann kleine, sichere SOLLTE-Punkte.
   - Screenshots der geänderten Ansichten in allen drei Formaten.
   - `NODE_OPTIONS=--max-old-space-size=3072 npm run verify`. Ohne die Speicherangabe bricht der Lauf mit Exit 137 ab, wenn mehrere Builds laufen.
   - Im eigenen Block der Ergebnisdatei je Simulation: Stand, „Befund / behoben“, „Offen“.
   - Commit, letzter Commit mit `[bilder erneuern]`, wenn sich das Aussehen ändert.
5. **Selbst ansehen:**
   - Mindestens die Screenshots der MUSS-Punkte.
   - Was noch abgeschnitten oder nicht im Kern-Stil ist, in eine zweite Runde zurückgeben.
6. **PR** nach main:
   - Titel „Endabnahme Chemie PNN: …“.
   - Im PR-Text: Tabelle je Simulation, Zahl der Tests, Hinweis „startet von `pruefung/basis`, ändert nur Block PNN“.
   - PR-Nummer im Block eintragen (Zeile „PR: –“).
   - Die Bildtests-Aktion pusht danach „Referenzbilder erneuert“; vor dem nächsten Push pullen.

**Werkzeuge:**
- **Screenshot einer Ansicht:** `npx astro build` und `npx astro preview --port <p>`, dann Playwright mit `?mode=<wert>`.
  - Dunkelmodus: `ctx.addInitScript(() => localStorage.setItem('theme','dark'))` vor dem Laden.
  - Ausschnitt: `[data-sim-root]`.
- **Still entfallene Texte finden:** per `addInitScript` `CanvasRenderingContext2D.prototype.fillText` umhüllen und alle gezeichneten Texte sammeln, dann mit den Texten im Code vergleichen. Jeder Satz, der im Code steht, aber nie gezeichnet wird, ist verdächtig.
- Alle Ansichten aller Seiten: `scripts/pruefen/ansichten-fotografieren.cjs` (siehe Hinweis oben zur ersten Auswahlliste).

## 5. Bisherige Funde aus P01–P08 (als Beispiele, worauf zu achten ist)

- Antwort bei „Erst vermuten“ verraten: radioaktivitaet, nanomaterialien, elektrophile-addition, boden, proteine.
- Ganze Sätze am Handy still weggelassen: leuchtmittel, halbleiter-solarzelle, nachhaltigkeit, boden, arzneimittel.
- Zeichenfläche am Handy zu schmal (`aspectPhone` zu klein): arzneimittel.
- Eigene Wertetabellen, die von der gemeinsamen abweichen: alkene-alkine, aromatische-substitution (Bindungsenthalpien); metallbindung (Widerstände CRC statt IQB, Kern-Tabelle).
- Fachfehler:
  - chiralitaet: Spiegelbild nicht gespiegelt.
  - alkene-alkine: Isomeren-Aufgabe ohne Diene.
  - kohlenstoffkreislauf: Rückfluss aus der Tiefsee fehlt, pH-Text widerspricht dem Modell.
  - halbleiter-solarzelle: falsche Wirkungsgrad-Grenze im Lernmaterial.
  - polykondensation: Polyaddition bei PU, „Peptidbindung“ beim Nylon.
- Flache Teilchen mit festen Farben: wasser, zwischenmolekulare-kraefte, elektronenpaarbindung, kohlenstoffkreislauf.
