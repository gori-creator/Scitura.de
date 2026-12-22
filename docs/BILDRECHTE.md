# Bildrechte und fremde Bestandteile (Entwurf)

> **Entwurf, keine Rechtsberatung.** Dieses Dokument hält fest, woher die Bilder und fremden Bestandteile der Seite stammen und was beim Prüfen aufgefallen ist. Vor der echten Veröffentlichung sollte jemand mit Rechtskenntnis die Punkte unter „Offen“ ansehen.
>
> Stand: 26.10.2026 – alle Bilder einzeln angesehen.

## Übersicht

| Art | Wo | Herkunft | Anzahl |
| --- | --- | --- | --- |
| Fotos und gerenderte Gegenstände der Simulationen | `src/assets/sims/<id>/` | **Selbst mit KI erzeugt** (Bildgenerierung in OpenAI Codex, siehe unten); zu jedem Bild gibt es den Prompt | 198 Dateien (einige Bilder liegen byte-gleich in mehreren Ordnern) |
| Eingangsbilder, die nicht eingebaut sind | `docs/bilder-eingang/` | ebenso KI-erzeugt; nur im Repository, **nicht auf der Seite** | 20 |
| Vorschaubilder der Karten | `src/simulations/<fach>/<id>/thumb.svg` | im Projekt gezeichnet (SVG) | 113 |
| Website-Symbol und App-Symbole | `public/favicon.svg`, `public/icons/` | im Projekt gezeichnet | 5 |
| Alle übrigen Grafiken in den Simulationen | Canvas-Code in `src/simulations/` | im Projekt programmiert | – |
| Umrisse der Länder (Bundesland-Karte) | `src/lib/germany-map.ts` | **Natural Earth**, „Admin 1 – States, Provinces“ 1:10m, gemeinfrei (public domain), umgewandelt mit `scripts/germany-map.mjs` | 16 Länder |
| Referenzbilder der Bildtests | `tests/bildtests/referenz/` | Bildschirmfotos der eigenen Seite | 258 |

**Wo die Prompts stehen:** Jedes Bild in `src/assets/sims/` ist in der Tabelle in `docs/BILDER.md` aufgeführt; das prüft ein Test in `tests/simulations.test.ts`. Den Prompt findet man an einer dieser Stellen:

1. in `docs/BILDER.md` unter der Überschrift mit dem Dateinamen (`### \`auto.webp\``),
2. in `docs/BILDER-WUNSCHLISTE.md` beim Eintrag mit dem Dateipfad (`**Datei:**`) oder in einer der Prompt-Tabellen (`alufolie.png`, `brett-eis.png` …),
3. bei Kopien beim Original. Beispiele: Die Tischkante liegt in neun Ordnern, der Apfel in Zehnerpotenzen und Proportionalität.

Am 26.10.2026 hatte jedes Bild einen Prompt.

## Kartendaten (04.12.2026)

- **Quelle:** Natural Earth, Datensatz „Admin 1 – States, Provinces“, Maßstab 1:10m (https://www.naturalearthdata.com/). Natural Earth ist gemeinfrei („All versions of Natural Earth raster + vector map data found on this website are in the public domain“); ein Quellenhinweis ist nicht vorgeschrieben, steht hier aber trotzdem.
- **Bezug:** Der Download von `naciscdn.org` war aus der Arbeitsumgebung gesperrt. Verwendet ist deshalb dieselbe Datei aus dem offiziellen GitHub-Repository von Natural Earth (`nvkelso/natural-earth-vector`, `geojson/ne_10m_admin_1_states_provinces.geojson`).
- **Verarbeitung:** `scripts/germany-map.mjs` filtert die 16 Länder, projiziert sie (Mercator), vereinfacht gemeinsame Grenzen lückenlos und schreibt `src/lib/germany-map.ts` (ca. 28 KB). Die Rohdatei liegt nicht im Repository.
- Zur Laufzeit wird nichts von außen geladen.

## Prüfung der Bilder (26.10.2026)

Ich habe alle 218 Bilder angesehen (198 eingebaute und 20 im Eingang) und dabei auf Folgendes geachtet: Personen, Schrift, Logos, Marken, echte Geldstücke, erkennbare Werke anderer.

**Ergebnis:**

- **Keine Personen.**
- **Keine Logos und keine Markennamen.**
- **Keine echten Münzen oder Geldscheine.** Die Münzen sind Fantasie-Münzen ohne Währungsangabe.
- **Schrift** gibt es nur, wo sie zum Gegenstand gehört, und ohne Bezug zu einem Hersteller:
  - Skalen auf Lineal, Messgeräten und dem Resonanz-Rad
  - die „1“ auf der Fantasie-Münze
  - der Aufdruck „DC 3–6V“ auf dem kleinen Motor (Stromkreis)
- **Erde, Mond, Sonne, Sternenhimmel:** ebenfalls KI-erzeugt (Prompts in `docs/BILDER.md`). Es sind keine Fotos von Raumfahrtagenturen.

**Grenzfälle**, die man kennen sollte:

| Bild | Befund | Einschätzung |
| --- | --- | --- |
| `ziegenproblem/auto.webp` | Rotes Auto, dessen Front an ein reales Kompaktmodell erinnert; im Kühlergrill ein runder, leerer Fleck an der Stelle eines Emblems | Kein Logo, kein Name. Wer ganz sicher gehen will, erzeugt es neu mit „generic, no recognizable car model“. |
| `docs/bilder-eingang/doppler-effekt/krankenwagen.webp` | Kastenwagen, der einem bekannten Transportermodell ähnelt | **Nicht eingebaut**; eingebaut ist eine eigene Draufsicht ohne erkennbares Modell. |
| `proportional/taxi.webp`, `aenderungsrate/auto.webp`, `kreisbewegung/auto-oben.webp`, `zehnerpotenzen/flugzeug.webp` | allgemeine Fahrzeugformen | ohne Emblem, Kennzeichen oder Bemalung einer Fluggesellschaft |

## Was das für die Rechte bedeutet

- **KI-Bilder und Urheberrecht:** Nach deutschem Recht schützt das Urheberrecht nur „persönliche geistige Schöpfungen“ von Menschen (§ 2 Abs. 2 UrhG). Bilder, die ein Generator aus einem kurzen Text erzeugt, sind deshalb nach überwiegender Ansicht **nicht urheberrechtlich geschützt**.
  - Für das Projekt heißt das: Wir dürfen sie nutzen, ohne jemanden um Erlaubnis zu fragen.
  - Allerdings hat auch niemand ein ausschließliches Recht an ihnen.
  - Eine Lizenz wie CC BY wirkt für diese Bilder daher nur eingeschränkt. Entschieden: keine offene Lizenz, alle Rechte vorbehalten (`LICENSE`).
- **Verwendeter Generator:** Die Bilder hat die Projektleitung mit **OpenAI Codex** erzeugt (Bildgenerierung von OpenAI). Angabe der Projektleitung vom 26.10.2026.
- **Nutzungsbedingungen von OpenAI** ([Europe Terms of Use](https://openai.com/policies/eu-terms-of-use/), Stand der Prüfung 26.10.2026):
  - Soweit das Gesetz es zulässt, behält der Nutzer die Rechte an seinen Eingaben, und die Ergebnisse („Output“) gehören ihm. OpenAI überträgt dafür seine etwaigen Rechte an den Ergebnissen.
  - Ergebnisse sind nicht unbedingt einzigartig; andere können ähnliche Bilder erhalten. Das ist ein Grund mehr, auf Marken und erkennbare Vorbilder zu verzichten.
  - Eine Pflicht, die Bilder als KI-erzeugt zu kennzeichnen, steht dort nicht. Die Seite nennt es trotzdem (siehe unten).
  - Bei einer Änderung der Bedingungen gilt die jeweils aktuelle Fassung; vor der Veröffentlichung kurz nachsehen.
- **Kennzeichnung als KI-Bild:** Die EU-KI-Verordnung (Art. 50) verlangt eine Kennzeichnung vor allem bei täuschend echten Darstellungen realer Personen, Orte oder Ereignisse („Deepfakes“). Unsere Bilder zeigen vor allem Alltagsgegenstände; erfundene Personen (seit 28.10.2026 erlaubt) erscheinen nur von der Seite oder von hinten. Trotzdem steht auf der Seite „Über das Projekt“ (DE und EN) ein Abschnitt „Bilder“: „Die Fotos in den Simulationen … sind mit KI erzeugt.“ Das hat die Projektleitung am 26.10.2026 entschieden.
- **Marken und Designs:** Erkennbare Markenzeichen gibt es keine. Ähnlichkeiten in der Form (Autos) sind ein kleines Restrisiko; siehe Grenzfälle.

## Fremde Bestandteile ohne Bilder

| Bestandteil | Wofür | Lizenz | Hinweis |
| --- | --- | --- | --- |
| KaTeX (mit seinen Formel-Schriften) | Formeln | MIT | Die MIT-Lizenz verlangt, den Lizenzhinweis weiterzugeben. Die Schriften werden mit der Seite ausgeliefert. |
| qrcode-generator | QR-Code zum Teilen | MIT | ebenso |
| Astro | Bau der Seite | MIT | nur beim Bauen, nicht in der ausgelieferten Seite (außer kleinem Laufzeitcode) |

Die Seite selbst lädt **keine** Schriften, Skripte oder Bilder von fremden Servern; die Grundschrift ist die Systemschrift des Geräts.

## Nachtrag 24.11.2026: Physik Runde 4 (17 Bilder)

17 neue Bilder für Magnete, Hubble, HR-Diagramm und Messunsicherheit, **selbst mit KI erzeugt** (ChatGPT, OpenAI). Prompts wörtlich in `docs/BILDER-WUNSCHLISTE.md`, Abschnitt „Runde 4“; Einbau in `docs/BILDER.md`. Alle 17 einzeln angesehen: keine Personen, keine Schrift, keine Logos oder Marken, keine Münzen, keine erkennbaren Werke anderer. Die Galaxien und die Sonne sind frei erzeugte Darstellungen, keine Kopien bestimmter Teleskopaufnahmen.

## Nachtrag 03.12.2026: Mathematik Runden 5 bis 8 (31 Bilder)

31 neue Bilder für 19 Mathematik-Simulationen (Brüche, Körper, Funktionen, Kreiszahl, Wachstum u. a.), **selbst mit KI erzeugt**; Prompts wörtlich in `docs/BILDER-WUNSCHLISTE.md`, Runden 5 bis 8; Einbau in `docs/BILDER.md`. Alle 31 einzeln angesehen: keine Personen, keine Schrift, keine Logos oder Marken, keine Münzen. Skalen auf Messbecher, Thermometer und Geodreieck ohne Zahlen. Das Auto (`sekante-tangente/auto.webp`) ist ein allgemeiner Kleinwagen ohne Kennzeichen und Markenzeichen.

## Nachtrag 02.12.2026: Physik Runden 6 und 7

Neue Bilder für überarbeitete Physik-Simulationen, **selbst mit KI erzeugt** vom Projektinhaber und nach `incoming/` hochgeladen. Prompts wörtlich in `docs/BILDER-WUNSCHLISTE.md`, Abschnitte „Runde 6“ und „Runde 7“; jedes eingebaute Bild steht mit Datei und Verwendung in `docs/BILDER.md`. Jedes Bild wird vor dem Einbau einzeln angesehen: echter Alpha-Kanal, keine Personen, keine Schrift, keine Logos oder Marken.

## Regeln für neue Bilder

- **Nur selbst erzeugte Bilder** oder Bilder mit einer Lizenz, die die freie Nutzung erlaubt. Die Quelle bzw. Lizenz wird beim Bild in `docs/BILDER.md` eingetragen.
- **Prompt eintragen** (`docs/BILDER.md` oder Wunschliste), sonst ist später nicht nachvollziehbar, woher das Bild stammt.
- Keine Logos, keine Markennamen, keine echten Münzen, keine erkennbaren Fahrzeug- oder Gerätemodelle (im Prompt: „generic, no brand, no logo, no text“).
- Personen nur erfunden, von der Seite oder von hinten, ohne Gesichts-Nahaufnahme (Regeln in `docs/BILDER.md`, Entscheidung vom 28.10.2026). Bei der Durchsicht neuer Personenbilder prüfen: keine Ähnlichkeit mit bekannten Personen, keine verzerrten Hände oder Gesichter.
- **Keine Vorbild-Bilder fremder Designer ins Repository legen.** Das gilt auch für Bildschirmfotos anderer Webseiten als Stilvorlage.
- Die allgemeinen Regeln zu Stil und Dateigröße stehen in `docs/BILDER.md`.

## Offen (Projektleitung)

- [x] **Generator eintragen:** OpenAI Codex; Nutzungsbedingungen oben zusammengefasst.
- [x] **Hinweis „mit KI erzeugt“** auf der Seite „Über das Projekt“: ja, Abschnitt „Bilder“ (DE und EN).
- [x] **Lizenzhinweise** für KaTeX und qrcode-generator: Abschnitt „Rechte“ auf „Über das Projekt“, Lizenztexte in `public/lizenzen.txt`.
- [ ] Optional: `ziegenproblem/auto.webp` als ganz allgemeines Auto neu erzeugen.

## Nachtrag: Prisma und Zylinder (Runde 7)

Dose und Zelt wurden mit ChatGPT (OpenAI) nach den Prompts in Runde 7 erzeugt. Die Motive enthalten keine Marken, Schrift oder Personen.

## Nachtrag: Kondensator (Runde 7)

Die beiden Bauteilbilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Pyramide, Kegel und Kugel (Runde 7)

Eistüte und Orange wurden mit ChatGPT (OpenAI) nach den Prompts in Runde 7 erzeugt und auf Schrift, Marken, Personen und Wasserzeichen geprüft.

## Nachtrag: Kernspaltung (Runde 7)

Das Bild des Transportbehälters wurde mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Quadratische Funktion (Runden 7 und 8)

Ball und Sportplatz wurden mit ChatGPT (OpenAI) nach den Prompts in Runde 7 bzw. 8 erzeugt und auf Schrift, Marken, Personen und Wasserzeichen geprüft. Der Ball zeigt kein Markenzeichen.

## Nachtrag: Zeitdilatation (Runden 7 und 8)

Die vier Bilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Rotationskörper (Runde 7)

Vase und Kreisel wurden mit ChatGPT (OpenAI) nach den Prompts in Runde 7 erzeugt und auf Schrift, Marken, Personen und Wasserzeichen geprüft.

## Nachtrag: Magnetfeld von Leiter und Spule (Runde 7)

Die beiden Bilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Sekante und Tangente (Runde 7)

Das Auto wurde mit ChatGPT (OpenAI) nach dem Prompt in Runde 7 erzeugt: allgemeiner Kleinwagen ohne Kennzeichen, Schrift oder Markenzeichen.

## Nachtrag: Wärmetransport (Runden 6 und 8)

Die vier Bilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Achsen- und Punktspiegelung (Runde 7)

Der Schmetterling wurde mit ChatGPT (OpenAI) nach dem Prompt in Runde 7 erzeugt und auf Schrift, Marken, Personen und Wasserzeichen geprüft.

## Nachtrag: Wärmeausdehnung (Runden 6 und 8)

Die drei Bilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Satz des Thales (Runde 7)

Das Geodreieck wurde mit ChatGPT (OpenAI) nach dem Prompt in Runde 7 erzeugt; Skala ohne Zahlen, keine Schrift, keine Marke.

## Nachtrag: Wirkungen und Gefahren des Stroms (Runden 6 und 8)

Die sechs Bilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Vorzeichenregeln (Runde 6)

Das Außenthermometer wurde mit ChatGPT (OpenAI) nach dem Prompt in Runde 6 erzeugt; die Skala hat keine Zahlen, keine Schrift, keine Marke. Die Flüssigkeitssäule wird beim Zeichnen aus Teilen desselben Fotos auf die eingestellte Temperatur gebracht.

## Nachtrag: Elektrische Ladung (Runden 6 und 8)

Ballon und Gewitterhimmel wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Innenwinkelsumme (Runde 7)

Das Karopapier wurde mit ChatGPT (OpenAI) nach dem Prompt in Runde 7 erzeugt (keine Schrift, keine Marke) und für die nahtlose Kachel auf 18 × 18 Kästchen zugeschnitten.

## Nachtrag: Leistung (Runden 6 und 8)

Die fünf Leistungsbilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Herkunft und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

## Nachtrag: Druck (Runden 6 und 8)

Die acht Druck-Bilder wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Prompts und Zuordnung stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md) und [BILDER.md](BILDER.md).

### Lineare Funktion

Das Foto von Kerze und Untertasse wurde mit ChatGPT (OpenAI) nach dem Prompt in Runde 7 erzeugt. Es zeigt keine Marken, Schrift oder Personen.

### Newtonsche Gesetze

Holzkiste, Lastwagen und Lagerhalle wurden mit ChatGPT (OpenAI) erzeugt und auf sichtbare Schrift, Personen, Marken und Wasserzeichen geprüft. Die Landschaft stammt aus dem Bildbestand der Simulation Leistung. Die Prompts stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md).

### Informatik (Runden 22 bis 32)

Die 106 Fotos und zwölf Titelbilder wurden mit KI erzeugt (Bildgenerierung in OpenAI Codex) und auf sichtbare Schrift, Marken, Personen und Wasserzeichen geprüft. Die Prompts stehen in [BILDER-WUNSCHLISTE.md](BILDER-WUNSCHLISTE.md), die Zuordnung in [BILDER.md](BILDER.md).
