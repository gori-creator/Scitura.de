# Übergabe Welle 6 Chemie: Sitzung D → Sitzung A

Auf Wunsch von Louis übernimmt Sitzung A mehr als die Hälfte des Auftrags `docs/agenten/AUFTRAG-WELLE6-CHEMIE-D.md`. Diesen Auftrag zuerst lesen: Er gilt für A genauso (eine PR je Simulation nach `main`, nie selbst mergen, `[bilder erneuern]` im letzten Commit vor dem Push, PR-Screenshots auf einem eigenen Zweig `pr-bilder/<id>`).

## Was D behält

- Nr. 93 `radioaktivitaet` – PR #696 (fertig, Nacharbeit nach Rückmeldung)
- Nr. 94 `nachhaltigkeit` – PR #700 (fertig, Nacharbeit nach Rückmeldung)
- Nr. 95 `boden` – PR #697 (fertig, Nacharbeit nach Rückmeldung)
- Bildersuche Runde 20 – PR #695 (fertig, pausiert)

## Was A übernimmt

1. **Nr. 96 `arzneimittel`**: Zweig `chemie/d-arzneimittel`
2. **Nr. 97 `halbleiter-solarzelle`**: Zweig `chemie/d-halbleiter-solarzelle`
3. **Nr. 98 `leuchtmittel`**: Zweig `chemie/d-leuchtmittel`
4. **Danach:** genaue Bildprüfung für alle sechs neuen Simulationen 93–98 (Abschnitt unten).
5. **Danach:** Verständlichkeit Physik und dann Mathe nach `docs/agenten/AUFTRAG-VERSTAENDLICHKEIT.md`. Dort steht vorher noch die gesammelte Liste mit weiteren Verbesserungsvorschlägen für Physik aus; sie wurde wegen des Nutzungslimits unterbrochen.

Die Zweignamen behalten das `d-`. A arbeitet direkt auf diesen Zweigen weiter.

## Stand der drei Simulationen

Für jede Simulation liegen schon im Zweig:
- der Steckbrief `docs/chemie/steckbriefe/<id>.md`;
- das Rechenmodell `src/simulations/chemie/<id>/model.ts` mit Tests `tests/<id>.test.ts` (von D geschrieben und gegen die Prüfwerte im Steckbrief getestet);
- die Oberfläche, gebaut von einem `bauen`-Helfer nach dem Auftrag in `docs/agenten/uebergabe-welle6/brief<Nr>-code.md`, zusammen mit Lernmaterial DE/EN und Lehrplan-Einträgen. Der Helfer hat `npm run verify` grün laufen lassen; D hat je zwei, drei Screenshots angesehen und den Stand als „Zwischenstand vor der Fachprüfung“ committet und gepusht. **Fachlich ist noch nichts geprüft.**

Modellwerte, die schon festgelegt sind (nicht neu erfinden):
- **96 Arzneimittel:** Synthese Salicylsäure + Essigsäureanhydrid → ASS + Essigsäure, Atomökonomie 75,0 %; Eisen(III)-Test (Violett-Schwelle 0,15); ungeladener Anteil mit pKs 3,5 (Magen pH 1,5, Darm 6,5, Blut 7,4); Wirkstoffspiegel nach Bateman (V 40 L, ka 1,5 bzw. 0,4 /h, wirksam ab 4, giftig ab 15 mg/L).
- **97 Halbleiter-Solarzelle:** Bandlücken Si 1,12; Ge 0,66; GaAs 1,42; SiC 3,26; Diamant 5,47; Quarz 9 eV; ideale Diode JSC 0,04 A/cm², 100 cm², VOC 0,68 V, −2 mV/K; MPP 2,29 W bei 0,598 V, Füllfaktor 0,843, Wirkungsgrad 22,9 %.
- **98 Leuchtmittel:** alle 806 lm: 60 / 42 / 14 / 8 W; sichtbarer Anteil 2700 K 8,4 %; Wien 2700 K → 1073 nm; LED 1,97 eV → 629 nm; Anteil Licht an der elektrischen Leistung etwa 9 / 12 / 16 / 24 %.

Lehrplan: 96 bei Rheinland-Pfalz RB2 und Schleswig-Holstein QP4.6 (Thema `naturstoffe`); 97 und 98 beide bei Rheinland-Pfalz „RB4.6 (W)“ (Thema `licht`). Beim Mergen von `main` gibt es dort und in `docs/LEHRPLAN-LUECKEN.md` Konflikte: bei RB4.6 beide IDs behalten; `LEHRPLAN-LUECKEN.md` mit `git checkout --theirs` nehmen und `npm run lehrplan:luecken` neu erzeugen.

## Offene Punkte aus den Helfer-Berichten

### Nr. 96 Arzneimittel
- Erst vermuten in „Dosis und Zeit“: Optionen sind „ok / giftig / zu wenig“ (zusätzlicher versteckter Schlüssel `vk`), nicht „wirkt länger / wird giftig / beides“ wie im Steckbrief. Entscheiden und Steckbrief oder Code angleichen.
- `ENZYME_BLOCKED = 0.9` in `scene-wirkort.ts` ist ein neuer Modellwert des Helfers, nicht aus `model.ts`: fachlich prüfen und ggf. ins Modell verschieben.
- Zusätzliche Schlüssel `pt` (Probe getestet) und `hr` (Stunden nach der Gabe).
- Massenbilanz in der Synthese: „1,60 g + 1,18 g = 2,09 g + 0,70 g“ ergibt durch Rundung 2,78 gegen 2,79 – Anzeige so runden, dass die Summen sichtbar gleich sind.
- Fachlich gegenlesen: Reye-Syndrom im Sicherheitsabschnitt, „5000 bis 10 000 Stoffe, 10 bis 15 Jahre“, Begründung Modellwirkstoff (ASS zersetzt sich im Blut).
- `tablette.webp` (Kopie) ist nur 81 × 73 Pixel; `weidenrinde.webp` und `ass-kristalle.webp` fehlen (Prompts in `docs/BILDER.md`).
- Üben mit Zahlenaufgaben hat eine große leere Fläche (wie bei kalk).
- Nicht alle Bilder bei 700/390 px und dunkel nach den letzten Änderungen angesehen; Vermuten nur in zwei Zuständen.

### Nr. 97 Halbleiter-Solarzelle
- Ansicht „Solarzelle – Farbe des Lichts“ (1360 px): Die Zelle ist fast leer (keine Photonen, keine Elektron-Loch-Paare zu sehen), die Lampe schwebt ohne Lichtstrahl, ein Symbol liegt auf „n-Schicht (dünn)“, unten große Leerfläche. Überarbeiten.
- Bänder: Die Karte „Beobachte“ fragt nach dem Erwärmen, während das Licht an ist; Text und Zustand abgleichen.
- 390 px Farbe: Zeile „Jedes Photon erzeugt höchstens ein Elektron-Loch-Pa…“ abgeschnitten.
- Kupfer-Beschriftung gekürzt, aber nicht neu angesehen; Dunkelmodus und 700 px der übrigen Ansichten, Aufgabenmodus und `thumb.svg` nicht angesehen.
- Regler Last `ld` linear 0–10 Ω: Punkt größter Leistung (≈ 0,16 Ω) von Hand kaum zu treffen – logarithmische Skala erwägen.
- Bild `solarmodul` ist deklariert, wird aber nicht gezeichnet; `siliciumscheibe`, `solarzelle`, `quarzglas` fehlen (Prompts in `docs/BILDER.md`).
- Fachlich prüfen: Farbvergleich (rot wird besser genutzt bei gleicher Lichtenergie), nicht maßstäbliche Bandlücken im Bild (im Niveau „vertieft“ genannt).

### Nr. 98 Leuchtmittel
- Farben: In `common.ts` und `devices.ts` stehen feste Farbwerte (`#0d131c`, `#fbfcfe`, `#fff4c8`, `#2a0808`, `#fff1a8`, eigene `rgb()`-Wellenlängenfarbe). Regel „Farben nur über `ctx.theme`“: auf Theme-Farben umstellen oder als begründete Ausnahme (Spektralfarben) mit der Leitung klären.
- Lernmaterial hat nur 9 Aufgaben, Simulation und Steckbrief 12 – angleichen.
- `halbleiter-solarzelle` und `nachhaltigkeit` stehen im Lernmaterial nur als Text; nach dem Merge von #700 und Nr. 97 verlinken.
- Rheinland-Pfalz RB4.6 (W): hier nur `["leuchtmittel"]`; beim Zusammenführen mit Nr. 97 beide IDs eintragen.
- 390 px Spektrum: „Maximum 500 nm“ liegt leicht auf der Kurve. Dunkelmodus und 700 px nach den letzten Änderungen nur teilweise angesehen.
- `halogenlampe.webp` und `kompaktleuchtstofflampe.webp` fehlen (Prompts in `docs/BILDER.md`).

## Ablauf je Simulation (so hat D es bei 93 und 95 gemacht)

1. Alle Ansichten, Vermuten und Aufgabenmodus bei 1360 px hell und dunkel, 700 und 390 px selbst ansehen (`scripts/agenten/simshot.cjs`). Achten auf: Überlappungen, abgeschnittenen Text, Schrift unter 11 px, große Leerflächen, `scrollWidth` bei 390 px, im Aufgabenmodus (`ctx.isHidden`) keine Lösung im Bild, „Erst vermuten“ verrät nichts vor dem Aufdecken.
2. Fachliche Prüfung durch einen `pruefen`-Helfer: Steckbrief, Modell, Texte, Aufgaben und Lernmaterial gegen `docs/agenten/QUALITAET-CHEMIE.md`. Ergebnis als Liste MUSS/SOLLTE **mit genauem neuem Wortlaut DE/EN**.
3. Umsetzen lassen durch `bauen` (die Liste als Datei übergeben), danach selbst nachsehen.
4. `npm run verify` (Dev-Server vorher stoppen), committen, `main` einmischen, nochmal `verify`, letzter Commit mit `[bilder erneuern]`.
5. Für jede Fehlvorstellung aus dem Steckbrief einen Screenshot (1360 px) auf den Zweig `pr-bilder/<id>`: Bilder im Wurzelordner, ein Commit „Bilder für PR <id> (nicht mergen)“.
6. PR „Chemie: <Titel> (Nr. <n>)“ mit dem Aufbau von #696 oder #697: Ansichten, Mindestmaße, Entscheidungen, Bilder-Tabelle, Fehlvorstellungen mit Bildern, Prüfung, Ungeprüft.

Die Auftragstexte für die Helfer liegen in `docs/agenten/uebergabe-welle6/`: `brief96-code.md`, `brief97-code.md`, `brief98-code.md` für die Oberfläche und `brief-lm.md` für das Lernmaterial. Die Pfade darin auf den eigenen Worktree anpassen.

Fallen:
- `tests/lernmaterial-neutral.test.ts` verbietet Bezüge auf einzelne Länder und das Wort „Lernbereich“ im Lernmaterial.
- Lange Inline-Formeln laufen bei 390 px über: als eigene `$$…$$`-Zeile setzen.
- Ein 403 für `katex.min.css` im Dev-Server eines Worktrees kommt von der Umgebung, nicht von der Simulation.

## Bildprüfung 93–98 (nach den drei PRs)

Wunsch von Louis: sehr genau und im Einzelnen prüfen. Je Simulation:

- jede Bildstelle (`images`): Schlüssel, Datei, Größe, Hintergrund;
- gibt es eine gezeichnete Ersatzgrafik, und wie gut ist sie;
- passt eine Kopie aus einer anderen Simulation inhaltlich;
- steht für jedes fehlende Bild ein Prompt in `docs/BILDER.md`;
- nennen Steckbrief, Code und `BILDER.md` dieselben Bilder;
- wo hilft ein echtes Bild deutlich mehr als die Zeichnung (Vorschlag mit Prompt);
- das Titelbild (Runde 17: Nr. 45–47 für 93–95, Platzhalter 48–50 für 96–98).

Ergebnis als eigener PR: neue Runde in `docs/BILDER-WUNSCHLISTE.md` und Nachträge in `docs/chemie/BILDER-INVENTUR.md`. Format wie Runde 20 (PR #695).
