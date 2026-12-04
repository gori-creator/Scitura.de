# Auftrag Feinschliff vor dem Versand (Claude-Agent)

Stand 04.12.2026, von der Leitung. In 2–3 Tagen geht die Seite per Mail an Lehrkräfte. **Keine neuen Simulationen mehr** (auch nicht die „Zweite Wahl“ aus `docs/AUSBAU-PRIORITAETEN.md`). Es geht nur darum, dass alles fehlerfrei und optisch perfekt ist.

## 1. Deutschlandkarte abschließen

Fertigstellen und als PR abgeben. Wenn sie in 1–2 Stunden nicht sauber fertig wird: abgeben, was steht, als Entwurf markieren.

## 2. Bilder einbauen (Vorrang, sobald welche da sind)

Codex lädt Bilder in Paketen auf den Zweig `bilder/runde-9` (PR nach `main`):

- **Titelbilder** `incoming/vorschau/<id>.png` → wie die bisherigen nach `src/assets/vorschau/<id>.webp` (Prompts: Nachtrag in `docs/VORSCHAUBILDER.md`).
- **Runde 9** `incoming/<simulation>/<datei>` → einbauen wie Runde 6–8 (Liste oben in `docs/BILDER-WUNSCHLISTE.md`): in `images:` deklarieren, gezeichnete Grafik bleibt als Ersatz, Dunkelmodus-Schleier, in `docs/BILDER.md` eintragen.

Bilder einbauen hat Vorrang vor dem Prüfen. Nach dem Einbau genau diese Ansichten bei 1360 und 390 px, hell und dunkel, prüfen.

## 3. Die ganze Nacht prüfen und verbessern

Reihenfolge:

1. **Was Lehrkräfte zuerst sehen:** Startseite, Fachseiten Mathe und Physik, Lehrplan-Seiten (Bundesland wählen, Jahrgangsstufen, „Weitere Simulationen“), Suche, Infoseiten, Impressum, Kopfleiste und Handymenü – Deutsch und Englisch.
2. **Alle Simulationen, jede Ansicht:** bei 1360, 1024, 700 und 390 px, hell und dunkel. Abspielen, Übung (Prüfen, Nächste Aufgabe), Beispiele, Regler und Ziehen mit Maus und Finger, geteilter Link, Englisch, Lernmaterial mit Links in die Ansichten.

Woran du Fehler erkennst:

- Konsolenfehler
- überlappende oder abgeschnittene Texte, Text auf Text
- falsche Zahlen oder Einheiten, deutsche Wörter auf der englischen Seite
- Punkt statt Komma, „-“ statt „−“
- Animation, die steht oder ruckelt
- horizontaler Überlauf auf dem Handy
- schlecht lesbare Farben im Dunkelmodus, Fotos ohne Schleier im Dunkelmodus
- leere Flächen oder Kästchen statt Gegenständen

**Stellen, an die laut Runde 9 noch ein Foto kommt**, und Karten ohne Titelbild nur auf Fehler bewerten (Überlappung, Lesbarkeit, Dunkelmodus), nicht auf „sieht zu einfach aus“.

## 4. Beheben

- Kleine Fehler direkt beheben, gesammelt in PRs nach Bereich (z. B. „Feinschliff Mathe Klasse 5–7“), höchstens etwa 10 Simulationen pro PR.
- Im PR-Text pro Fehler: was falsch war, Vorher/Nachher-Screenshot.
- `npm run verify` mit 0/0/0, letzter Commit mit `[bilder erneuern]`.
- **Nicht mergen**, die Leitung prüft.
- Größere Probleme (mehr als etwa eine Stunde Arbeit): nicht umbauen, sondern in `docs/agenten/MAENGELLISTE.md` eintragen (Simulation, Ansicht, Breite, Screenshot, Vorschlag).

## 5. Nicht anfassen

Neue Simulationen, KI-Kurse, `incoming/zahlenfabrik/`, Lehrplan-Zuordnungen.

## 6. Bericht

Morgens kurz: Liste der PRs, Zahl der behobenen Fehler, offene Punkte aus der Mängelliste.

---

## Teil 2 (04.12., nach der Durchsicht) – jetzt dran

Gemergt sind #403–#408. Die Bilder liegen im PR #409 (Zweig `bilder/runde-9`, nur `incoming/`, von der Leitung geprüft, alle in Ordnung).

1. **Titelbilder einbauen** (zuerst, sie sieht jede Lehrkraft auf den Karten): 35 Dateien `incoming/vorschau/<id>.png` → wie die bisherigen nach `src/assets/vorschau/<id>.webp` (gleiche Größe, Farbangleichung und Qualität wie die vorhandenen). Fachseiten danach bei 1360 und 390 px ansehen.
2. **Runde-9-Bilder einbauen** (64 Dateien), wie Runde 6–8: Stelle und Zweck stehen in der Runde-9-Tabelle in `docs/BILDER-WUNSCHLISTE.md`. In `images:` deklarieren, über `ctx.images.get` zeichnen, die gezeichnete Grafik bleibt als Ersatz, Fotos im Dunkelmodus mit Schleier, in `docs/BILDER.md` eintragen, in der Wunschliste als „eingebaut“ markieren. Rotationskörper: `blumentopf` → Kegelstumpf (`stumpf`), `rugbyball` → Spindel (`sin`), `trompete` → Gabriels Horn (`horn`), wie die vorhandenen Bilder dort (Schlüssel = `fn`, Text `ex_<fn>`).
   Arbeite auf einem Zweig von `bilder/runde-9` aus (dann sind die Rohbilder dabei) und lösche eingebaute Dateien aus `incoming/`. PRs nach Fach oder Simulationsgruppe, je Ansicht mit neuem Bild ein Screenshot bei 1360 und 390 px, hell und dunkel.
3. **Mängelliste, nach den Bildern:**
   - Nr. 11 Dezimalpunkt in Eingabefeldern: umbauen. Auf deutschen Seiten zeigt das Feld ein Komma und nimmt Komma und Punkt an; im geteilten Link bleibt der Punkt.
   - Nr. 12 Beschriftungen in 3D-Ansichten: gemeinsame Ausweichlogik in `View3D`; danach **alle** 3D-Simulationen prüfen.
   - Nr. 13 die 8 kleinen Engstellen beheben.
4. Wie bisher: nicht mergen, `npm run verify` 0/0/0, letzter Commit `[bilder erneuern]`, kurzer Bericht am Ende.

---

## Teil 3 (04.12.) – nach Teil 2

Keine neuen Simulationen. Wie bisher: nicht mergen, `npm run verify` 0/0/0, letzter Commit `[bilder erneuern]`, eine PR pro Punkt.

0. **Personen-Fotos (Runde 10)** – sobald Codex sie im Zweig `bilder/og` hochlädt, mit Vorrang: Liste und Stellen oben in `docs/BILDER-WUNSCHLISTE.md` („Runde 10“). Das Strichmännchen im Aufzug (`newtonsche-gesetze`) und die gezeichneten Figuren in `leistung`, `schall` (Echo, Dezibel), `stromwirkungen` (Gefahr, Schutzleiter), `farben` (Regenbogen), `druck` (Blutdruck) und `waermetransport` (Frieren) werden Fotos; die Zeichnung bleibt als Ersatz, Kräfte, Stromwege und Messpunkte liegen darüber und passen zu Kopf, Herz, Hand und Füßen. Danach `drawPerson` in `src/sim-core/draw.ts` als Ersatzgrafik so verbessern, dass es nicht mehr nach Strichmännchen aussieht (Körper mit Fläche statt Linien). Screenshots jeder Stelle bei 1360 und 390 px, hell und dunkel.
1. **Vorschaubilder für geteilte Links.** Codex legt `incoming/og/start.png`, `mathematik.png`, `physik.png`, `lehrkraefte.png` ab (Zweig `bilder/og`, Auftrag `AUFTRAG-OG-BILDER-CODEX.md`).
   - In 1200 × 630 umwandeln, nach `src/assets/og/`.
   - Über das vorhandene `ogImage` in `BaseLayout` einbinden: Startseite DE/EN, Fachseiten Mathe und Physik samt Unterseiten (Bereiche, Klassenstufen, Lehrplan), Infoseite „Für Lehrkräfte“; übrige Infoseiten bekommen das Startbild.
   - In `docs/BILDER.md` eintragen. Prüfen: `og:image` ist eine volle Adresse, Breite und Höhe stimmen.
2. **Technische Endkontrolle** gegen den Build (`astro preview`):
   - alle internen Links und Anker DE/EN ohne 404; 404-Seite sieht ordentlich aus
   - Lighthouse (mobil) für Startseite, Fachseite Mathe, eine Lehrplan-Seite und drei Simulationen: Barrierefreiheit, Best Practices, SEO je 100, Leistung über 90; Gefundenes beheben
   - `sitemap`, `robots.txt`, `canonical`, `hreflang` stimmen
   - gedrosselte Verbindung (Fast 3G): Seite bedienbar, bevor alle Bilder da sind
   - Impressum, Datenschutz, Kontakt vollständig, keine Platzhalter; Fehlendes nicht erfinden, sondern melden
3. **Lernmaterial Korrektur lesen** (alle Texte DE und EN): Tippfehler, Grammatik, falsche oder uneinheitliche Formeln und Einheiten, Komma/Punkt, „−“, Links in die Ansichten, keine deutschen Wörter auf Englisch. Nur korrigieren, nicht umschreiben; fachlich Unsicheres in den Bericht.
4. **Seite „Für Lehrkräfte“** (`src/content/pages/{de,en}/teachers.md`) kurz und freundlich überarbeiten: was Scitura ist (kostenlos, ohne Anmeldung, keine Daten, im Browser auf Beamer, Tablet, Handy); Einsatz im Unterricht (vorführen, selbst ausprobieren lassen, Übung); Link mit Einstellungen teilen, Bundesland wählen, Lernmaterial; drei Beispiel-Links zu besonders starken Simulationen. Dazu die 5 Bilder von Codex aus `incoming/lehrkraefte/` (Auftrag `AUFTRAG-LEHRKRAEFTE-BILDER-CODEX.md`): Kopfbild oben, die anderen jeweils beim passenden Abschnitt, als WebP nach `src/assets/`, mit Alternativtext DE/EN, auf dem Handy volle Breite, im Dunkelmodus mit leichtem Schleier; in `docs/BILDER.md` eintragen. Vorher/Nachher-Screenshot im PR.
5. **Bericht:** Liste der PRs, Lighthouse-Werte vorher/nachher, offene Punkte.
