# Auftrag Sitzung D: Welle 6 Chemie und zweite Bildersuche

Briefing der Leitung (Stand 14.12.2026) für **Sitzung D**. Vorrang vor „Verständlichkeit Physik“; danach dort weiter.

## Arbeitsweise: Helfer einsetzen (verbindlich)

Lies zuerst `docs/agenten/MODELLWAHL.md`. Setze die Helfer-Agenten `einfach` (Haiku), `bauen` (Sonnet) und `pruefen` (Opus) für klar abgegrenzte Teilaufgaben ein, wenn die Qualität dadurch nicht schlechter wird. Beispiele:

- `bauen`: Lernmaterial nach Steckbrief schreiben, Aufgaben anlegen, Fotos einbauen, Darstellungsfehler beheben.
- `pruefen`: fachliche Richtigkeit jeder neuen Simulation (Werte, Begriffe, Gleichungen) vor dem PR; Review der Bildersuche.
- `einfach`: Screenshots machen, Dateien kopieren, Listen abhaken.

Planung, Steckbrief und Rechenmodell machst du selbst. Jedes Helfer-Ergebnis siehst du vor dem Commit selbst an (Änderungen lesen, Screenshots stichprobenartig, `npm run verify` grün). Helfer in eigenen Worktrees arbeiten lassen, damit sie sich nicht in die Quere kommen.

## Teil 1: sechs neue Simulationen (Welle 6)

Tabelle, Inhalte, Klassenstufen und Lücken: `docs/CHEMIE-PLAN.md`, Abschnitt „Welle 6“. Deine Nummern in dieser Reihenfolge:

1. 93 `radioaktivitaet` (SL C.5)
2. 94 `nachhaltigkeit` (SH EP3.2)
3. 95 `boden` (SH QP2.4)
4. 96 `arzneimittel` (RP RB2, SH QP4.6)
5. 97 `halbleiter-solarzelle` (RP RB4.6)
6. 98 `leuchtmittel` (RP RB4.6)

- **Schlank bauen:** Stufe N, zwei bis drei Ansichten, keine großen Rechenmodelle. Es sind Lehrplan-Lücken, oft Wahlthemen; lieber klar und richtig als umfangreich.
- Ablauf wie bei jeder Chemie-Simulation: `docs/ABLAUF-NEUE-SIMULATION.md`, `docs/agenten/AUFTRAG-CHEMIE-SITZUNG.md`, Maßstäbe `docs/agenten/QUALITAET-CHEMIE.md`. Steckbrief `docs/chemie/steckbriefe/<id>.md` als erster Commit; Bildliste und Titelbild-Prompt gleich mit planen.
- Bezüge zu Physik-Simulationen nutzen statt nachbauen (z. B. `radioaktiver-zerfall`, `kernspaltung`, `photoeffekt`): im Lernmaterial verlinken.
- Eintrag in `src/curriculum/chemie.ts` und im Länder-Lehrplan an der genannten Stelle, danach `npm run lehrplan:luecken`.
- Zweig `chemie/d-<id>`, ein PR je Simulation nach `main`, nicht selbst mergen.

## Teil 2: zweite Bildersuche (neue und alte Simulationen)

Der Projektinhaber hat beim Durchklicken noch weitere Stellen gefunden, an denen ein echtes Foto besser wäre. Runde 19 hat nicht alles erfasst.

1. **Alle Chemie-Simulationen** (alte und die sechs neuen) noch einmal Ansicht für Ansicht durchgehen, wie in der Inventur (`docs/chemie/BILDER-INVENTUR.md`). Schwerpunkt: Gegenstände, die nach Runde 19 noch gezeichnet sind, und Kacheln, Auswahlleisten, Info-Spalten oder Lupen, in denen ein kleines Foto die Sache greifbarer macht.
2. **Nicht eingebaut wurden in Runde 19** (passten nicht): PMMA-Platte (polymerisation), Strohhalm und Mauer (kalk), Neonröhre (periodensystem), Ständer (elektrophile-addition). Für diese Stellen passende neue Motive vorschlagen (Format und Ansicht so, dass sie in die Szene passen).
3. Ergebnis:
   - Nachträge in `docs/chemie/BILDER-INVENTUR.md` (je Simulation „Runde 20“),
   - **Bilder-Wunschliste Runde 20** oben in `docs/BILDER-WUNSCHLISTE.md`: Tabelle und Prompts wie Runde 19 (Größe, Hintergrund, Ordner, Kopien vorhandener Fotos ohne neuen Prompt),
   - Titelbilder der sechs neuen Simulationen in Runde 17 bzw. `docs/VORSCHAUBILDER.md` eintragen.
4. Einen PR für die Bildersuche, getrennt von den Simulationen.

## Reihenfolge

Teil 1 Nr. 93–95, dann Teil 2, dann Teil 1 Nr. 96–98. So kann der Bildagent schon arbeiten, während die letzten drei Simulationen entstehen. Melde dich bei der Leitung, wenn die Wunschliste Runde 20 im PR liegt.
