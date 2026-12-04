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
