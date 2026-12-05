# Auftrag Claude-Agent: Abschluss vor dem Versand (Stand 05.12.2026)

Von der Leitung. Runde 13 und 14 sind eingebaut und in `main` (#464). Die Endabnahme (Teil D für die umgebauten Simulationen und Teil E, siehe `PRUEFUNG-ENDABNAHME.md`) macht die Leitung selbst. Dein Teil sind die automatischen Prüfungen, das Lernmaterial, Aufräumen und die letzten Fotos. Wie immer: je Punkt ein eigener Zweig und PR nach `main`, vorher `npm run verify`, Vorher/Nachher-Bilder im PR, **kein prettier**.

Vor dem Start lesen: `CLAUDE.md`, `docs/agenten/QUALITAETSSICHERUNG.md`, `docs/agenten/LEITUNG-HANDBUCH.md` (Abschnitt 6: Fotos in Teile schneiden, gedruckte Skalen entfernen, 11-px-Mindestschrift), `docs/agenten/PRUEFUNG-ENDABNAHME.md` (Abschnitt 2: Werkzeuge).

## 1. Robustheit neu prüfen (Zweig `pruefen/robustheit-dezember`)

Seit der letzten Prüfung (04.12.) sind 10 Simulationen umgebaut und in vielen Simulationen Fotos dazugekommen. Deshalb **alle** Ansichten neu prüfen, mit den Werkzeugen aus `scripts/pruefen/` (nacheinander starten, nicht parallel):

- C · Robustheit (`sim-robustheit.cjs`): Skriptfehler, NaN/Infinity/undefined, Regler an den Grenzen, 390 px.
- C2 · Bedienung (`sim-interaktion.cjs`), 1360 px Maus und 390 px Tippen, hell und dunkel.
- C3 · Geteilte Links (`link-rundreise.cjs`).
- C5 · Alle Seiten (`seiten-pruefen.cjs`).

Echte Fehler beheben (eigener PR je Simulation, wenn es mehr als eine Zeile ist). Fehlalarme des Skripts kurz begründen. Ergebnis in `PRUEFUNG-ENDABNAHME.md`, Abschnitt 3 (Zeilen C bis C5) mit Datum eintragen.

## 2. Lernmaterial und Links (Zweig `pruefen/lernmaterial-dezember`)

- A · Links (`tests/lernmaterial-links.test.ts`) und B · DE ↔ EN (`lernmaterial-vergleich.py --zahlen`) für alle 164.
- C4 · Lernmaterial ↔ Simulation (`lernmaterial-abgleich.cjs`), DE und EN.
- **Besonders die 10 umgebauten Simulationen** (`stromwirkungen`, `leistung`, `dichte-auftrieb`, `ladungen-coulomb`, `newtonsche-gesetze`, `magnete`, `em-spektrum`, `zeitdilatation`, `waermetransport`, `waermeausdehnung`): Passt das Lernmaterial noch zu den Ansichten nach dem Umbau? Stimmen Namen von Ansichten, Knöpfen und Reglern im Text? Gibt es neue Ansichten ohne Abschnitt „Ausprobieren“? Fehlendes ergänzen, immer DE und EN.
- Text, der im Bild steht und sich durch Fotos geändert hat (z. B. „Taucher“ → „Tauchroboter“ in `druck`), im Lernmaterial nachziehen.

Ergebnis in `PRUEFUNG-ENDABNAHME.md` (Zeilen A, B, C4).

## 3. `incoming/` aufräumen (Zweig `aufraeumen/incoming`)

**25 Runde-12-Doppel:** Diese Dateien liegen schon unter `src/assets/sims/<id>/` und werden benutzt. Vor dem Löschen je Datei einmal prüfen (`ls src/assets/sims/<id>/<name>.*` und `grep -r "<name>.webp" src/simulations`), dann löschen:

```
em-spektrum/roentgengeraet  kegelschnitte/sanduhr  kegelschnitte/taschenlampe-wand
ladungen-coulomb/elektroskop  ladungen-coulomb/haus-blitzableiter  ladungen-coulomb/metallkugel  ladungen-coulomb/tanne
leistung/baukran  leistung/person-treppe-3  leistung/person-treppe-4  leistung/stufe-stein  leistung/treppenhaus  leistung/ziegelpalette
magnete/kompass-gehaeuse
newtonsche-gesetze/fahrbahnwagen  newtonsche-gesetze/lichtschranke  newtonsche-gesetze/umlenkrolle
stromwirkungen/becherglas  stromwirkungen/kran  stromwirkungen/kupferblech  stromwirkungen/lasthebemagnet  stromwirkungen/schluessel  stromwirkungen/waschmaschine
waermeausdehnung/teelichter  waermetransport/kupferstab
```

**87 Zahlenfabrik-Bilder `incoming/zahlenfabrik/d2-*.png`:** Sie gehören zum Entwurf „Bunte Werkstatt“ (D2), den die Projektleitung am 11.11.2026 verworfen hat (`docs/ZAHLENFABRIK-DESIGN.md`). **Löschen**, nicht einbauen (Projektleitung bestätigt am 05.12.2026). In der Git-Geschichte bleiben sie erhalten: zurückholen mit `git checkout 44134bd5 -- incoming/zahlenfabrik/`. In `docs/AUFGABEN.md` den Punkt „87 ungenutzte Oberflächenbilder“ abhaken mit „gelöscht, Entwurf D2 verworfen; zurückholen mit `git checkout 44134bd5 -- incoming/zahlenfabrik/`“.

Danach: Liegt in `incoming/` noch etwas, das nirgends eingetragen ist, im PR auflisten (nicht löschen).

## 4. Letzte Fotos einbauen (Zweig `bilder/letzte-fotos`)

Alle drei mit **vorhandenen** Fotos, kein neues Bild nötig. Die gezeichnete Fassung bleibt als Ersatz. Neue Dateien mit vollem Pfad in `docs/BILDER.md` eintragen (sonst schlägt `tests/simulations.test.ts` fehl).

1. **`teilchen-felder`, Ansicht „Oszilloskop“:** Gehäuse aus `src/assets/sims/schall/oszilloskop.webp` (kopieren nach `teilchen-felder/`). Vorbild ist `schall/index.ts` (Suche nach `scope`): Gehäuse-Ausschnitt {17, 50, 491, 382} plus rechter Rand {732, 50, 18, 382}, Schirm `sr = {O.x+31kx, O.y+46ky, 452kx, 272ky}`. Der gezeichnete Schirm mit dem Elektronenstrahl liegt im Schirmfeld des Fotos.
2. **`pythagoras`, Beispiel „Bildschirmdiagonale“:** Rahmen und Fuß aus `src/assets/sims/farben/monitor.webp` (oder `leistung/fernseher.webp`, je nachdem was besser passt). Die Bildfläche des Fotos muss genau auf dem Rechteck b × a liegen, die Diagonale und die Maße bleiben gezeichnet darüber. Wenn der Rahmen das Maß verdeckt, den Rahmen außen um das Rechteck legen.
3. **`wachstumsmodelle`, Abkühlen (Tasse mit Thermometer):** das gezeichnete Thermometer durch `src/assets/sims/vorzeichenregeln/thermometer.webp` ersetzen (Kopie). Die Skala des Fotos muss zur gezeichneten Temperatur passen, sonst die gedruckte Skala offline entfernen (Handbuch Abschnitt 6) und die Säule und Skala weiter zeichnen. Vorbild: `vorzeichenregeln/index.ts` (Suche nach `thermo`).

Je Punkt Screenshots 1360 und 390 px, hell und dunkel, vorher/nachher im PR.

## Nicht machen

- Die Erde in `magnete` bleibt aufrecht (geografische Achse senkrecht, nur die Magnetachse ist geneigt). Entscheidung der Leitung vom 05.12.2026.
- Keine neuen Bilder bei Codex bestellen. Wenn ein Foto nicht passt, im PR schreiben, welches Bild fehlt; die Leitung bestellt es.
