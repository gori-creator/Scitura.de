# Auftrag Codex: alle noch fehlenden Bilder (Stand 04.12.2026)

Von der Leitung. Das ist **alles**, was vor dem Versand an die Lehrkräfte noch an Bildern fehlt. Danach ist Codex fertig.

**Ablage:** neuer Zweig `bilder/rest` von `main`, Dateien nach `incoming/<ordner>/<datei>`, ein PR nach `main`. Nicht mergen, keinen Code ändern. Fotos als **WebP** (Qualität ca. 85, höchstens 300 KB), freigestellt = echter Alpha-Kanal (kein weißer oder karierter Hintergrund). Keine Schrift, keine Logos, keine Marken.

## A · Seite „Für Lehrkräfte“ – 5 Bilder (wichtigster Teil)

Prompts, Stil und Format stehen in `docs/agenten/AUFTRAG-LEHRKRAEFTE-BILDER-CODEX.md`:
`incoming/lehrkraefte/kopf.png`, `teilen.png`, `tablet.png`, `offline.png`, `lernmaterial.png`.
Diese 5 dürfen mit in den Zweig `bilder/rest` (statt `bilder/lehrkraefte`).

## B · Drei Ergänzungen in Simulationen

| Nr. | Datei | Größe | Wofür |
| --- | --- | --- | --- |
| B1 | `incoming/druck/koerper-kreislauf-arm.webp` | 512 × 1024 | Blutdruck, Beispiel „Arm hochgestreckt“: dieselbe Abbildung wie `src/assets/sims/druck/koerper-kreislauf.webp`, nur der rechte Arm (im Bild links) ist gerade nach oben gestreckt |
| B2 | `incoming/leistung/person-treppe-2.webp` | 512 × 1024 | Treppe hochlaufen: zweite Schrittpose, damit die Person beim Abspielen abwechselnd die Beine hebt |
| B3 | `incoming/stromwirkungen/led-lampe.webp` | 512 × 640 | Haushalt: das Gerät heißt „LED-Lampe 10 W“, bisher steht dort eine Glühlampe |

**Wichtig für B1 und B2:** das vorhandene Bild als Vorlage mitgeben, damit Stil, Person, Kleidung, Licht und Maßstab genau gleich sind (gleiche Körpergröße im Bild, Füße auf derselben Höhe).

### B1 · `druck/koerper-kreislauf-arm.webp`

> Clean medical illustration of a standing human body seen exactly from the front, exactly matching the reference image in style, colours, size and position, the only change: the right arm (on the left side of the image) raised straight up above the head, the other arm slightly away from the body, the body drawn as a soft translucent pale blue silhouette, inside it the heart and the main arteries in red and veins in blue, the vessels also run up the raised arm, calm textbook style, no organs other than heart and vessels, isolated on a fully transparent background, no text, no labels

### B2 · `leistung/person-treppe-2.webp`

> Full-body photo of the same teenage student of about 16 as in the reference image, short brown hair, blue jeans, a plain mid-blue hoodie without print and white sneakers, climbing stairs seen exactly from the side, facing right, the opposite step of the reference: now the other foot is raised high onto the next step and the arms swing the other way, body leaning slightly forward, no stairs visible, same size, light and framing as the reference, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, natural proportions, no text, no logos, no brand marks

### B3 · `stromwirkungen/led-lampe.webp`

> Product photo of a modern LED light bulb with a classic pear shape, frosted white glass, standard E27 screw base, switched on with a soft warm white glow, seen from the side, upright, isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, same framing as a typical product shot with the bulb filling about 80 % of the height, no text, no logos, no brand marks

## Danach

Kurze Nachricht an Louis: „Bilder liegen in PR …“. Mehr nicht. Die Zahlenfabrik-Bilder (87 Stück) sind **nicht** Teil dieses Auftrags.
