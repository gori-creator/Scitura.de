# Auftrag Claude-Agent: alle Simulationen nach fehlenden Bildern absuchen (Runde 11)

Stand 04.12.2026, von der Leitung. **Vor** der Endabnahme (Punkt 13 in `AUFTRAG-LETZTE-RUNDE.md`, die wartet bis danach).

Louis will, dass die Seite überall wertig aussieht. Beispiele, die ihm aufgefallen sind: Der **Kran** in „Wirkungen des Stroms“ ist gezeichnet (nur der Schrott dahinter ist ein Foto), die **Waschmaschine** beim Schutzleiter ist gezeichnet. Solche Stellen gibt es sicher noch viele.

## Was du tun sollst

**Nur suchen und aufschreiben, noch nichts einbauen und keinen Code ändern.**

1. Von **jeder Ansicht jeder Simulation** einen Screenshot machen (1360 px, hell):
   `npx astro build`, `npx astro preview --port 4401`, `scripts/pruefen/sim-adressen.sh > urls.txt`, `node scripts/pruefen/ansichten-fotografieren.cjs 4401 urls.txt 6 <ordner>`, `python3 scripts/pruefen/kontaktbogen.py <ordner>/shots`. Auch Ansichten, die nur über Beispiele oder Schalter erreichbar sind (z. B. Gerät wählen, Kurzschluss, liegen statt stehen), mitnehmen.
2. Alle Kontaktbögen **ganz genau** durchsehen. Gesucht ist **jeder gezeichnete Gegenstand, jedes Gerät, Fahrzeug, Gebäude, Tier, jede Person, Pflanze und jede Landschaft**, die als Foto deutlich besser aussähe. Beispiele: Kran, Waschmaschine, Lautsprecher, Stimmgabel, Auto, Wagen, Kiste, Gewichte, Federn mit Halter, Messgeräte (Waage, Thermometer, Stoppuhr, Multimeter), Batterie, Magnet, Spule, Lampe, Topf, Becher, Haus, Baum, Himmel, Wasserfläche, Sonne, Planeten, Würfel, Münzen, Karten, Urnen.
3. **Nicht** gesucht: reine Graphen, Achsen, Diagramme, Schaltpläne, Feldlinien, geometrische Konstruktionen, Teilchenmodelle und Stellen, an denen die Simulation Farben oder Formen berechnet (die müssen gezeichnet bleiben). Pfeile, Messwerte und Beschriftungen bleiben immer gezeichnet über dem Bild.
4. Im Zweifel **aufnehmen** und mit „(optional)“ markieren. Lieber zu viel als zu wenig.

## Was du abgibst

Ein PR von `main` aus (Zweig `bilder/runde-11-liste`), der nur Dokumente ändert:

- **`docs/BILDER-WUNSCHLISTE.md`:** ganz oben „Runde 11 · Gezeichnete Gegenstände durch Fotos ersetzen“. Eine Tabelle mit Nr., Simulation, Ansicht, Datei (`<simulation>/<name>.webp`), Größe in Pixeln, freigestellt oder voll, was es ersetzt. Darunter **für jedes Bild einen englischen Prompt** im Stil von Runde 9 und 10 (fotorealistisch, weiches Studiolicht, keine Schrift, keine Logos, keine Marken; freigestellt = echter Alpha-Kanal). Serien (z. B. mehrere Geräte nebeneinander) bekommen den Hinweis „gleicher Blickwinkel, gleiches Licht, gleicher Maßstab“. Personen: derselbe Jugendliche wie in Runde 10 (blauer Hoodie, Jeans, weiße Turnschuhe).
- **`docs/agenten/AUFTRAG-BILDER-RUNDE-11-CODEX.md`:** kurzer Auftrag für Codex: Zweig `bilder/runde-11`, Ablage `incoming/<simulation>/<datei>`, WebP höchstens 300 KB, PR nach `main`, nicht mergen, keinen Code ändern; verweist auf die Tabelle in der Wunschliste.
- Im PR-Text: Gesamtzahl der Bilder, ein Kontaktbogen mit allen gefundenen Stellen (rot umrandet oder als Ausschnitte), sortiert nach Wichtigkeit (was Lehrkräfte zuerst sehen, oben).

Danach: Louis gibt die Bilder an Codex. Wenn sie da sind, baust du sie ein (wie Runde 9/10: in `images:` deklarieren, über `ctx.images.get` zeichnen, gezeichnete Grafik bleibt als Ersatz, Dunkelmodus-Schleier). Erst danach kommt die Endabnahme.

## Zusatz: „Treppe hochlaufen“ (leistung) richtig schön machen

Louis gefällt die Ansicht noch nicht. Durchsicht der Leitung (1360 px, Abspielen):

- **Treppe zu flach:** 35 Stufen über die ganze Breite, nur etwa 70 px hoch – das ist eine Rampe, keine Treppe. Stufen sollen echte Verhältnisse haben (etwa 17 cm hoch, 28 cm tief), die Treppe also deutlich steiler. Wenn sie nicht in die Breite passt: als **Treppenhaus mit Wendepodesten** (Zickzack, z. B. je 10 bis 12 Stufen pro Lauf) zeichnen, so wie Schüler sie aus der Schule kennen.
- **Person zu klein:** nur etwa 50 px hoch. Ansicht so aufteilen, dass die Treppe viel mehr Höhe bekommt (Balkendiagramm daneben statt darunter, wenn breit genug) und die Person mindestens 120 px groß ist.
- **Treppe nur graue Fläche:** Stufen mit Material zeichnen (Stein oder Holz mit Kanten, Trittfläche hell, Setzstufe dunkler, Geländer). Dafür in Runde 11 eine **Textur** für Codex aufnehmen (z. B. `leistung/stufe-stein.webp`, nahtlos kachelbar) und, wenn sinnvoll, einen ruhigen **Hintergrund** (Treppenhaus einer Schule, voll).
- **Laufen wirkt ruckig:** Wenn zwei Posen nicht reichen, in Runde 11 **zwei weitere Posen** desselben Jugendlichen aufnehmen (Vorlage `person-treppe.webp` mitgeben), damit ein Schrittzyklus mit 4 Bildern entsteht. Der Körper soll beim Steigen leicht auf und ab gehen; der Fuß muss sichtbar auf der Stufe aufsetzen.
- **Auf dem Podest** (bei Zickzack) dreht sich die Person: Bild spiegeln.

Diese Ansicht bitte **zuerst** umbauen (eigener PR `fix/treppe-schoen`, Vorher/Nachher als kurzes Video oder 4 Einzelbilder beim Abspielen, 1360 und 390 px). Was dafür an Bildern fehlt, steht in Runde 11 ganz oben.
