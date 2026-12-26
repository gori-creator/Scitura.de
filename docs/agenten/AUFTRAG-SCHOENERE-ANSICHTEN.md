# Auftrag: Schönere Ansichten in Chemie, Physik und Mathe (Sitzung I)

Stand 24.12.2026, von der Leitung, für die eigene Claude-Code-Sitzung (Sitzung I).

## Ziel

Die Simulationen sollen **schöner, anschaulicher und professioneller** aussehen, mit mehr Bildern. Die meisten sind schon gut und bleiben, wie sie sind. Einige sehen aber schlicht oder leer aus, vor allem in Chemie. Um diese geht es. Es wird nicht alles umgebaut.

Zuerst Chemie, dann Physik. **Mathe übernimmt seit 26.12.2026 die Leitung (Sitzung A)**, nach denselben Kriterien.

In Physik zuerst `messunsicherheit`. Kleine Verbesserungen (Stufe B) nur dort, wo wirklich etwas stört.

## Vorher lesen

- `CLAUDE.md`, `docs/agenten/LEITUNG-HANDBUCH.md` (Bilder, Fallen, Werkzeuge), `docs/agenten/ZUSAMMENARBEIT.md`
- `docs/agenten/QUALITAETSSICHERUNG.md`, für Chemie zusätzlich `docs/agenten/QUALITAET-CHEMIE.md`
- `docs/FARBEN.md`, `docs/BEWEGUNG.md`, `docs/BILDTESTS.md`, `docs/BILDER.md`

## Nicht anfassen

- **Simulationen im Ausbau:** alle in `docs/agenten/AUSBAU-BRETT.md`. Das sind auch die 15 aus der ersten Tabelle (z. B. `em-spektrum`, `druck`, `kernspaltung`, `ungleichungen`). Sie überarbeitet die Leitung (Sitzung A).
- **Informatik** und die Kurse.
- **Rechenlogik und Fachinhalte.** Nur ändern, wenn du einen Fehler findest; dann im PR nennen und mit einem Test absichern.
- **Parameter-Schlüssel, Beispiele, Aufgaben und Links im Lernmaterial.** Geteilte Links von heute müssen weiter funktionieren und dasselbe zeigen.
- `src/sim-core/` nur, wenn mehrere Simulationen davon profitieren, und dann in einem eigenen PR.

## Schritt 1: Alles ansehen und einstufen

1. Jede Simulation in **allen Ansichten** fotografieren, nicht nur in der Startansicht: hell bei 1280 px und am Handy (390 px), dunkel in Stichproben. Auch Zustände mitten im Ablauf (nach „Start“, mit Messwerten, im Übungsmodus). Werkzeuge: `scripts/pruefen/ansichten-fotografieren.cjs` und `scripts/pruefen/kontaktbogen.py`.
2. Die Fotos wirklich ansehen und jede Simulation einstufen:
   - **A** – sieht gut aus, nichts tun.
   - **B** – kleine Verbesserungen: leere Fläche füllen, Schrift frei stellen, ein Foto statt einer Zeichnung.
   - **C** – mindestens eine Ansicht neu gestalten.
3. Ergebnis als Tabelle in `docs/ANSICHTEN-BRETT.md` (neu): ID, Fach, Stufe, was stört, was geplant ist, Status, PR. Je Fach eine Tabelle, je Zeile höchstens zwei kurze Sätze.
4. Die Tabelle für Chemie kommt als erster PR. Du musst nicht auf eine Abnahme warten, sondern fängst danach gleich mit den C-Fällen in Chemie an.

Im Zweifel A oder B, nicht C.

## Woran du „schlicht“ erkennst

- Mehr als etwa ein Viertel der Bühne ist leer, oder eine Karte ist fast leer.
- Die Hauptsache ist klein, und der Rest ist weiße Fläche.
- Es stehen nur Text, Formeln oder Kästchen da, obwohl es um etwas Echtes geht.
- Geräte und Stoffe sind einfache Umrisse, während andere Simulationen dafür Fotos haben.
- Schriften überdecken sich, liegen auf Linien oder Fotos, sind abgeschnitten oder zu klein.
- Vor dem ersten Klick sieht man nichts Interessantes, z. B. nur ein leeres Diagramm.

## So soll es aussehen

- **Ein klarer Blickfang:** Versuch, Molekül, Gerät oder Vorgang groß in der Mitte. Zahlen und Text in Karten daneben.
- **Echte Fotos** für Geräte, Stoffe und Alltagsbeispiele, wo sie etwas zeigen. Kein Füllfoto, das nichts mit dem Gezeigten zu tun hat.
- **Bewegung, die etwas erklärt:** Teilchen, Blasen, Farbumschlag, Flamme, Fluss. Regeln in `docs/BEWEGUNG.md`.
- **Hintergrund und Tiefe** wie bei den Vorbildern: Labortisch, weicher Verlauf, Schatten, plastische Kugeln. Vorhandene Bausteine aus `src/sim-core` und `src/sim-core/chem` nehmen.
- **Guter Start:** Schon das erste Bild zeigt einen aussagekräftigen Zustand. Beispielwerte im Diagramm dürfen blass vorgezeichnet sein, müssen aber als Vorschau erkennbar sein. Der Startzustand selbst (Parameter) bleibt gleich.
- **Lesbar:** Schriften frei stehend, mindestens 12 px, keine Überdeckung, auch am Handy und auf Englisch.
- **Zahl der Farben klein halten**, nur über `ctx.theme`. Hell und dunkel müssen beide gut aussehen.
- Keine Strichmännchen. Nichts überladen: Lieber eine Sache groß als fünf kleine.

**Vorbilder:** `periodensystem`, `ph-wert`, `gefahrstoffe`, `metallgewinnung`, `zwischenmolekulare-kraefte`, `orbitalmodell`, `molekuelgeometrie`, `redoxtitration`, `ionenbindung` (Chemie); `energieerhaltung`, `gasgesetze`, `lorentzkraft`, `licht-schatten`, `photoeffekt`, `einfacher-stromkreis` (Physik); `waagemodell`, `massstab`, `ziegenproblem`, `bruchteile`, `extremwertprobleme`, `stellenwerte` (Mathe).

## Erste Liste der Leitung

Das ist mein Eindruck **nur aus den Startansichten** (hell, 1280 px). Prüfe jeden Eintrag selbst; andere Ansichten können besser oder schlechter sein. Was hier fehlt, kann trotzdem B oder C sein.

### Chemie, zuerst (wirkt leer oder schlicht)

| Simulation | Was auffällt |
| --- | --- |
| `elektronenpaarbindung` | zwei Kreise, etwa zwei Drittel der Bühne leer |
| `nachweise` | nur ein Reagenzglas, sonst fast leer |
| `stoffeigenschaften` | winziges Häufchen, leere Karten |
| `trennverfahren` | kleine Schale doppelt, leere Zielkarte |
| `saeurestaerke` | zwei kleine Schilder, sonst leer |
| `luft` | großer grauer Kreis mit Fragezeichen |
| `fette` | dünne Formel, untere Hälfte leer |
| `oxidation-alkohole` | schlicht, viel leer |
| `kristalle` | gezeichnete Schale, viel leer |
| `aggregatzustaende` | schlicht, leeres Gefäß |
| `le-chatelier` | fast leere Diagramme, kleine Gläser |
| `farbstoffe` | leerer Umriss eines Glases |
| `fotometrie` | Lampe und Empfänger nur als Kästen |
| `technische-verfahren` | nur Text und Balken |
| `kohlenstoffkreislauf` | Kästen und Pfeile, keine Landschaft |
| `alkane`, `alkene-alkine`, `alkohole`, `carbonsaeuren` | Textlisten ohne Karten, kleine Gläser |
| `isomerie`, `chiralitaet`, `proteine`, `kohlenhydrate`, `tenside` | flache Textanordnung |
| `nukleophile-substitution`, `radikalische-substitution` | viel leer, bei der zweiten Text rechts abgeschnitten |
| `aromatische-substitution`, `polymerisation`, `polykondensation`, `veresterung` | schlicht |
| `konzentration`, `stoffmenge` | große leere Karte |
| `entropie`, `freie-enthalpie`, `molares-volumen`, `saeuren-laugen` | schlicht |
| `erdoel` | unten abgeschnitten, nur gezeichnet |

### Chemie, danach (Versuch ist gut, rechte Seite oder Karte halb leer)

`batterien-akkus`, `brennstoffzelle`, `elektrolyse`, `chromatografie`, `chemische-reaktion`, `massenerhaltung`, `faraday`, `korrosion`, `oxidationszahlen`, `arzneimittel`, `leuchtmittel`, `kalk`, `stoffumwandlung`, `nachhaltigkeit`, `rotkohl`, `naehrstoffe`, `verbrennung`, `redoxreihe`, `reaktionsgleichung`, `reaktionsgeschwindigkeit`, `loesen-diffusion`, `loeslichkeitsprodukt`

### Chemie, sichtbare Fehler (Schrift überdeckt oder schlecht lesbar)

`galvanische-zelle`, `nernst`, `elektrolyse`, `brennstoffzelle`, `leitfaehigkeitstitration` (Messwert doppelt über Text), `hess`, `aktivierungsenergie`, `komplexe`, `wasser`, `gleichgewicht` (dunkle Schrift auf dunklem Balken), `faraday`, `titration` (Lupe über der Skala), `spannungsreihe`, `isomerie` (Striche am Sauerstoff sehen aus wie „IOI“)

### Physik

- Schlicht oder leer: `kraefteaddition` (nur Pfeile, kein Alltagsbezug), `freier-fall` (dunkle leere Säule), `induktion` (leeres Diagramm zum Start), `magnete` (große Fläche Tisch, halb leere Karte), `reihe-parallel`, `messunsicherheit` (kein Messgerät), `hookesches-gesetz` und `ohmsches-gesetz` (leeres Diagramm zum Start), `kreisbewegung`, `feldlinien` und `hr-diagramm` (halb leere Karte), `kondensator`, `diode-transistor`.
- Schrift eng oder überdeckt: `dichte-auftrieb` (Dichteskala), `hr-diagramm`, `hubble`, `planetenbahnen`, `stoesse` (Massen auf den Gleitern), `schiefe-ebene`, `magnetfeld-spule`.

### Mathe

Reine Funktionsgraphen dürfen ruhig sein. Dort reichen oft eine Karte daneben und ein echtes Beispiel.

- Schlicht oder leer: `binomische-formeln`, `potenzgesetze`, `konfidenzintervall`, `kreiszahl-pi`, `thales`, `pythagoras`, `komplexe-zahlen`, `gauss-verfahren`, `zahlengerade`, `termbaum`, `galtonbrett` (nur Brett zum Start), `gesetz-grosse-zahlen`, `monte-carlo-pi`, `winkelsumme`, `boxplot`, `ableitungsregeln`, `integrationsregeln`, `koerpernetze`, `quader-volumen`.
- Nur Graph ohne Karte oder Beispiel: `lineare-funktion`, `quadratische-funktion`, `sinusfunktion`, `sekante-tangente`, `ober-untersummen`, `lgs-grafisch`, `einheitskreis`.
- Schrift überdeckt: `wachstumsmodelle` (Überschrift und Legende auf den Kurven).

## Bilder

- **Regel von Louis:** Wo ein Foto besser aussieht als die Zeichnung, kommt ein Foto. Eine feste Zahl gibt es nicht. Füllbilder, die nichts mit dem Gezeigten zu tun haben, bestellen wir nicht.
- Zuerst wiederverwenden: Fotos aus `src/assets/sims/` und Motive, die in `docs/BILDER-WUNSCHLISTE.md` schon bestellt sind. Erst danach neu bestellen. Codex erzeugt die Bilder Stück für Stück.
- Ist das Motiv schon bestellt, aber noch nicht geliefert: trotzdem eine Zeile in die eigene Runde, Stand ``Kopie von `ordner/datei.webp` (Runde X Nr. Y)`` statt „offen“. `node scripts/bilder-kopien.mjs` verteilt das Foto nach der Lieferung.
- Eigene Rundennummern: **ab Runde 201** in `docs/BILDER-WUNSCHLISTE.md` (die Leitung benutzt 101 bis 199). Jedes Bild mit Prompt in `docs/BILDER.md`.
- Immer eine gezeichnete Ersatzgrafik. Sie muss selbst ordentlich aussehen, denn sie ist online, bis das Foto kommt.

## Ablauf

1. Zweig `ansicht/<gruppe>` von `main`, ein PR für ein bis vier verwandte Simulationen.
2. Vorher Fotos machen, umbauen, dieselben Zustände danach noch einmal fotografieren und nebeneinander vergleichen. Ist das Neue nicht klar besser, bleibt das Alte.
3. Prüfen: alle Ansichten hell und dunkel, 1280 und 390 px, Deutsch und Englisch in Stichproben, Übungsmodus, alte Beispiel-Links.
4. `npm run verify` muss grün sein. Bildtests: Im **letzten** Commit steht „[bilder erneuern]“. Kein leerer Commit.
5. Im PR kurz: was vorher störte, was jetzt anders ist, was nicht geprüft wurde. Status auf dem Brett eintragen.
6. **Nicht selbst mergen.** Die Leitung prüft und mergt. Bei Konflikten `main` in den Zweig mergen, kein Rebase, kein Force-Push.
7. Ohne Warten mit der nächsten Gruppe weitermachen. Offen sein sollen höchstens vier PRs gleichzeitig.

Helfer-Agenten wie in `docs/agenten/MODELLWAHL.md`: `einfach` für Fotos, `bauen` für den Umbau nach deiner klaren Vorgabe, `pruefen` bei fachlichen Fragen. Höchstens drei gleichzeitig. Das Einstufen und den Vergleich vorher/nachher machst du selbst.

## Fertig, wenn

- jede Simulation der drei Fächer (ohne die unter „Nicht anfassen“) auf dem Brett eingestuft ist,
- alle C- und B-Fälle umgesetzt oder mit Begründung zurückgestellt sind,
- keine Schrift mehr verdeckt oder abgeschnitten ist.
