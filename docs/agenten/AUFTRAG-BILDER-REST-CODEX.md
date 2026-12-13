# Auftrag: alle restlichen Bilder und Titelbilder (Bildagent)

Stand 13.12.2026, von der Leitung. Du erzeugst nur Bilder, kein Code. Quelle ist immer `docs/BILDER-WUNSCHLISTE.md`: erzeugt wird **jede Zeile mit Stand „offen“**, sonst nichts.

## Umfang (112 Bilder) und Reihenfolge

1. **12 Titelbilder**: Runde 17, Nr. 33–44 (komplexe, orbitalmodell, atomspektren, naehrstoffe, luft, stoffumwandlung, metallgewinnung, massenspektrometrie, rotkohl, kristalle, kalk, nanomaterialien). Stil, Format und Ausschlussregeln wie im Kopf von Runde 17 und in `docs/VORSCHAUBILDER.md`. Als Stilvorlage drei vorhandene Bilder aus `src/assets/vorschau/` mitgeben (z. B. `titration.webp`, `verbrennung.webp`, `fadenpendel.webp`), damit sie zu den übrigen passen. 16:9, mindestens 1600 × 900, deckend. Ablage `incoming/vorschau/<id>.png`.
2. **61 Fotos Runde 19** (Chemie-Inventur): Tabelle und Prompts ganz oben in der Wunschliste. Die Tabelle „Kopien“ dort **nicht** erzeugen (die Fotos gibt es schon).
3. **39 Fotos Runde 16 Teil D**, Nr. 172–212 mit Stand „offen“ (naehrstoffe, luft, stoffumwandlung, rotkohl, kristalle, kalk, nanomaterialien). Nr. 192 und 196 (Kerze) sind erledigt.

## Regeln

- Prompt aus der Wunschliste wörtlich nehmen und den Zusatz der jeweiligen Runde anhängen („transparent“ bzw. „deckend“).
- **Größe und Seitenverhältnis genau** wie in der Tabelle. WebP, Qualität etwa 85, höchstens 300 KB. „transparent“ = echter Alpha-Kanal, kein weißer oder karierter Hintergrund.
- Keine Schrift, keine Zahlen, keine Logos oder Marken, keine Personen, keine Hände. Flammen, Anzeigen und Füllstände **aus bzw. leer** (die Simulation zeichnet sie).
- Serien (Kunststoffproben, Lebensmittel, Metallproben, Edelgasröhren, Ampullen) mit gleichem Blickwinkel, Licht und Maßstab.
- Ablage Fotos: `incoming/chemie/<datei>` (Dateiname genau wie in der Tabelle).

## Abgabe

- Zweig `bilder/rest-<lauf>` von `main`, PR nach `main`, **Pakete von etwa 15–20 Bildern** (ein PR je Paket), Titelbilder zuerst.
- In der PR-Beschreibung je Bild: Nr., Datei, Größe, transparent ja/nein. Nichts mergen, keinen Code ändern, die Wunschliste nicht bearbeiten (das macht die Leitung beim Einbau).
