# Prüfung vor dem Versand an Lehrkräfte (Stand 04.12.2026)

Von der Leitung. Hier steht, **was geprüft ist, wie, mit welchem Ergebnis und was noch offen ist**. Die Prüfung ist in Pakete geteilt, damit mehrere Agenten parallel weitermachen können. Wer ein Paket übernimmt, trägt das Ergebnis in die Tabelle unten ein.

Nicht geprüft werden die 10 Simulationen, die gerade umgebaut werden (Status „Umbau“). Sie kommen nach dem Umbau dran:
`stromwirkungen`, `leistung`, `dichte-auftrieb`, `ladungen-coulomb`, `newtonsche-gesetze`, `magnete`, `em-spektrum`, `zeitdilatation`, `waermetransport`, `waermeausdehnung`.

## 1. Was geprüft wird

| Teil | Frage | Wie |
| --- | --- | --- |
| A · Links | Führt jeder Link im Lernmaterial in den gemeinten Zustand? | automatisch, Test |
| B · DE ↔ EN | Haben beide Sprachen dieselben Abschnitte, Aufgaben, Punkte? | automatisch, Skript |
| C · Robustheit | Fehler in der Konsole? NaN, Infinity, undefined im Text? Regler an den Grenzen? Seite bei 390 px zu breit? Abspielen? | automatisch, Browser |
| D · Inhalt | Stimmen alle Lösungen? Nummerierung, Einheiten, Rundung, Fachbegriffe? | von Hand: jede Aufgabe nachrechnen |
| E · Nutzung | Lässt sich jede Ansicht bedienen (Ziehen, Knöpfe, Tippen am Handy)? Ist klar, was zu tun ist? Passt das Bild zum Text? | von Hand im Browser, 1360 px und 390 px, hell und dunkel |

## 2. Werkzeuge und Aufruf

Vorher einmal bauen und die Vorschau starten:

```bash
npx astro build && (npx astro preview --port 4401 &)
```

**A · Links** – läuft in `npm run verify` mit:

```bash
npx vitest run tests/lernmaterial-links.test.ts
```

Prüft jeden Link `[…](?a=1&b=2)` in `src/content/simulations/{de,en}/*.md`: Der Schlüssel muss existieren, und der Wert muss die Prüfung der Simulation unverändert überstehen (Auswahlwert vorhanden, Zahl im Bereich und auf dem Raster). Wichtig, weil die Simulation falsche Werte **still** durch den Standard ersetzt.

**B · DE ↔ EN:**

```bash
python3 scripts/pruefen/lernmaterial-vergleich.py [--zahlen]
```

**C · Robustheit:**

```bash
scripts/pruefen/sim-adressen.sh > urls.txt
node scripts/pruefen/ansichten-fotografieren.cjs 4401 urls.txt 6 <scratchpad>   # legt views.json an
node scripts/pruefen/sim-robustheit.cjs 4401 <scratchpad>/views.json 8 rob.json
```

Je Ansicht: laden (1100 px), Skriptfehler und `console.error` sammeln, Text auf NaN/Infinity/undefined/null/`[object` prüfen, „Abspielen“ drücken und 1,5 s laufen lassen, alle sichtbaren Regler auf Minimum und dann auf Maximum setzen (über die Adresse), bei 390 px auf waagerechtes Scrollen prüfen. Alle 534 Ansichten dauern mit 8 Browsern unter einer Stunde.
**Grenze:** Text, der nur ins Canvas gezeichnet wird, sieht das Skript nicht. Abgeschnittene Beschriftungen im Bild findet nur Teil E.

**C2 · Bedienung automatisch** (Beispiele, alle Knöpfe, Zufallswerte für Regler und Auswahl, Ziehen und Tippen im Bild, Dunkelmodus; je 1360 px mit Maus und 390 px mit Tippen):

```bash
node scripts/pruefen/sim-interaktion.cjs 4401 <scratchpad>/views.json 8 inter.json
```

**C3 · Geteilte Links** (zufällig einstellen → Adresse neu öffnen → gleiche Einstellungen und Ergebnisse?):

```bash
node scripts/pruefen/link-rundreise.cjs 4401 <scratchpad>/views.json 4 rundreise.json
```

Meldungen bei laufender Animation, Zufall oder zugeklappten Gruppen sind meist harmlos; von Hand ansehen.

**C4 · Lernmaterial ↔ Simulation** (jeden Link im Lernmaterial wie eine Lehrkraft anklicken; Sätze wie „die Simulation zeigt 488,6 Hz“ gegen die Anzeige prüfen):

```bash
scripts/pruefen/sim-adressen.sh > urls.txt   # englische Adressen: hreflang="en" der deutschen Seiten
node scripts/pruefen/lernmaterial-abgleich.cjs 4401 urls.txt 4 abgleich.json
```

`ergebnis-pruefen` (letzte Zahl vor dem Link nicht in der Anzeige gefunden) ist fast immer ein Wert, der nur im Bild steht, oder ein Bruch aus einer Formel – nur als Liste für Teil E.

**C5 · Alle Seiten** (Skriptfehler, HTTP-Fehler, kaputte Bilder, zu breit, Titel, eine h1, leere Links; 1360 und 390 px):

```bash
node scripts/pruefen/seiten-pruefen.cjs 4401 6 seiten.json [Filter]
```

Die Browser-Läufe **nacheinander** starten: Gleichzeitig laufen sie mehrfach langsamer, und `vitest` bekommt Zeitüberschreitungen.

**D · Inhalt:** Aufgaben einer Simulation kompakt ausgeben und nachrechnen:

```bash
sed -n '/^## Aufgaben/,/^## Ideen/p' src/content/simulations/de/<id>.md
```

Bei Werten „aus der Simulation“ (z. B. „die Simulation zeigt 488,6 Hz“) mit dem Link in der Aufgabe nachsehen.

**E · Nutzung:** je Simulation alle Ansichten öffnen (Kontaktbogen: `python3 scripts/pruefen/kontaktbogen.py <scratchpad>/shots`), jede Ansicht einmal von Hand bedienen, am Handy-Format (390 px) tippen und ziehen, Dunkelmodus ansehen.

## 3. Ergebnis bis jetzt

| Teil | Stand | Ergebnis |
| --- | --- | --- |
| A · Links | fertig, alle 164 | keine falschen Links mehr (Test ist neu und läuft in `verify`) |
| A · tote interne Links im Build | fertig | 0 |
| B · DE ↔ EN | fertig, alle 164 | keine Abweichung mehr (koordinaten-3d ergänzt) |
| C · Robustheit | fertig, 534 Ansichten | **0 Auffälligkeiten** (keine Skriptfehler, kein NaN, nichts zu breit bei 390 px) |
| C2 · Bedienung automatisch | fertig, 534 Ansichten × 2 Breiten | **0 echte Fehler** (Meldungen waren Fehlalarme des Skripts, behoben) |
| C3 · Geteilte Links | fertig, 534 Ansichten | 1 Fehler im Kern behoben: Adresse blieb bei laufender Animation stehen (z. B. Teilchenmodell beim Erhitzen) |
| C4 · Lernmaterial ↔ Simulation | fertig, 5404 Links DE und EN | kein Skriptfehler beim Klicken; alle Aussagen „die Simulation zeigt …“ stimmen |
| C5 · Alle Seiten | fertig, 829 Seiten × 2 Breiten | **0 Fehler**: keine Skriptfehler, keine kaputten Bilder oder Adressen, nichts zu breit, Titel und h1 überall (6 Meldungen waren das englische Wort „undefined“ im Lernmaterial) |
| D · Inhalt Mathe (M1–M7) | fertig, 105 | alle Lösungen stimmen; 4 Nummerierungsfehler behoben |
| D · Inhalt Physik (P1–P4) | fertig, 49 von 59 (ohne Umbau) | alle Lösungen stimmen; 5 kleine Fehler behoben (Nummern, eine Rundung) |
| E · Nutzung von Hand | **offen** | – |

### Befunde, die noch offen sind

| Schwere | Simulation | Befund | Wer |
| --- | --- | --- | --- |
| mittel | `stromwirkungen` | Haushalt bei 390 px: Gerätenamen im Bild abgeschnitten („Kocher 2000 W“) | Agent, beim Umbau |
| gering | `konfidenzintervall` | Aufgabe 4 („Gezinkte Münze?“) ist eher ein Hypothesentest; passt, aber knapp am Thema | Leitung entscheidet |
| gering | `energieversorgung` | Aufgabe 5 nennt Werte aus der Simulation (GWh, g CO₂/kWh); nicht nachgemessen | wer E für P2 macht |

Schwere: **hoch** = falsch oder kaputt (vor dem Versand beheben), **mittel** = sichtbar unschön, **gering** = Geschmack oder Feinheit.

## 4. Pakete zum Aufteilen

| Paket | Bereiche | Zahl | D · Inhalt | E · Nutzung |
| --- | --- | --- | --- | --- |
| M1 | Zahlen, Terme | 19 | geprüft | offen |
| M2 | Funktionen | 20 | geprüft | offen |
| M3 | Analysis | 16 | geprüft | offen |
| M4 | Geometrie | 15 | geprüft | offen |
| M5 | Flächen und Körper | 11 | geprüft | offen |
| M6 | Stochastik | 15 | geprüft | offen |
| M7 | Vektoren | 9 | geprüft | offen |
| P1 | Mechanik, Messen | 16 | geprüft (ohne 3 Umbau) | offen |
| P2 | Elektrizität | 14 | geprüft (ohne 3 Umbau) | offen |
| P3 | Schwingungen und Wellen, Optik | 17 | geprüft (ohne 1 Umbau) | offen |
| P4 | Moderne Physik, Wärme | 12 | geprüft (ohne 3 Umbau) | offen |

**Auftrag je Paket für Teil E (Vorlage):** Je Simulation alle Ansichten bei 1360 px und 390 px öffnen, hell und dunkel. Jede Ansicht einmal bedienen: ziehen, Knöpfe drücken, Abspielen, die Links unter „Ausprobieren“ und „Aufgaben“ anklicken und prüfen, ob die Simulation zeigt, was der Text sagt. Fehler mit Bild und Adresse in die Tabelle unten schreiben, echte Fehler beheben (eigener Zweig, PR, nicht selbst mergen), keine neuen Funktionen.

## 5. Alle Simulationen

Inhalt: `geprüft` = alle Aufgaben nachgerechnet, `Umbau` = kommt nach dem Umbau. Nutzung automatisch = Teil C.

| Paket | Bereich | ID | Titel | Inhalt | Nutzung automatisch | Nutzung von Hand | Befund |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M1 | zahlen | `stellenwerte` | Stellenwertsystem und Runden | geprüft | ok | offen | – |
| M1 | zahlen | `zahlengerade` | Ganze Zahlen an der Zahlengeraden addieren und subtrahieren | geprüft | ok | offen | – |
| M1 | zahlen | `primfaktoren` | Primfaktorzerlegung und Teilbarkeit | geprüft | ok | offen | – |
| M1 | zahlen | `zehnerpotenzen` | Potenzen, Zehnerpotenzen und Größenordnungen | geprüft | ok | offen | – |
| M1 | zahlen | `vorzeichenregeln` | Vorzeichenregeln beim Multiplizieren und Dividieren | geprüft | ok | offen | – |
| M1 | zahlen | `bruchteile` | Bruchteile darstellen | geprüft | ok | offen | – |
| M1 | zahlen | `brueche-vergleichen` | Brüche erweitern, kürzen und vergleichen | geprüft | ok | offen | – |
| M1 | zahlen | `dezimalbrueche` | Endliche und periodische Dezimalbrüche | geprüft | ok | offen | – |
| M1 | zahlen | `brueche-rechnen` | Brüche multiplizieren und dividieren am Rechteckmodell | geprüft | ok | offen | – |
| M1 | zahlen | `prozentstreifen` | Prozentstreifen | geprüft | ok | offen | – |
| M1 | zahlen | `quadratwurzel` | Quadratwurzeln und das Heron-Verfahren | geprüft | ok | offen | – |
| M1 | zahlen | `potenzgesetze` | Potenz- und Wurzelgesetze | geprüft | ok | offen | Aufgabennummern DE/EN falsch (behoben) |
| M1 | zahlen | `komplexe-zahlen` | Komplexe Zahlen in der Zahlenebene | geprüft | ok | offen | Aufgabennummer falsch (behoben) |
| M1 | terme | `termbaum` | Termbaum: die Struktur von Termen | geprüft | ok | offen | – |
| M1 | terme | `binomische-formeln` | Binomische Formeln am Quadrat | geprüft | ok | offen | – |
| M1 | terme | `ungleichungen` | Lineare Ungleichungen lösen | geprüft | ok | offen | – |
| M1 | terme | `waagemodell` | Lineare Gleichungen am Waagemodell | geprüft | ok | offen | – |
| M1 | terme | `lgs-grafisch` | Lineare Gleichungssysteme grafisch lösen | geprüft | ok | offen | – |
| M1 | terme | `gleichungen-grafisch` | Gleichungen grafisch lösen: Schnittpunkte von Graphen | geprüft | ok | offen | – |
| M4 | geometrie | `koordinaten-lage` | Punkte, Geraden und Kreise: Lagebeziehungen | geprüft | ok | offen | – |
| M4 | geometrie | `winkel-messen` | Winkel schätzen und messen | geprüft | ok | offen | – |
| M4 | geometrie | `vierecke` | Das Haus der Vierecke | geprüft | ok | offen | – |
| M4 | geometrie | `spiegelung` | Achsen- und Punktspiegelung | geprüft | ok | offen | – |
| M4 | geometrie | `mittelsenkrechte` | Mittelsenkrechte und Winkelhalbierende | geprüft | ok | offen | – |
| M4 | geometrie | `winkel-geradenkreuzung` | Winkel an Geradenkreuzungen | geprüft | ok | offen | – |
| M4 | geometrie | `winkelsumme` | Innenwinkelsumme in Dreieck und Vieleck | geprüft | ok | offen | – |
| M4 | geometrie | `dreieckskonstruktion` | Kongruenzsätze und Dreieckskonstruktionen | geprüft | ok | offen | – |
| M4 | geometrie | `besondere-linien` | Umkreis, Inkreis und besondere Linien im Dreieck | geprüft | ok | offen | – |
| M4 | geometrie | `thales` | Satz des Thales | geprüft | ok | offen | – |
| M4 | geometrie | `pythagoras` | Satz des Pythagoras | geprüft | ok | offen | – |
| M4 | geometrie | `strahlensaetze` | Strahlensätze | geprüft | ok | offen | – |
| M4 | geometrie | `vergroessern` | Ähnliche Figuren: Wie wachsen Fläche und Volumen? | geprüft | ok | offen | – |
| M4 | geometrie | `sin-cos-tan-dreieck` | Sinus, Kosinus und Tangens im rechtwinkligen Dreieck | geprüft | ok | offen | – |
| M4 | geometrie | `sinussatz-kosinussatz` | Sinussatz und Kosinussatz | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `einheiten` | Einheiten umrechnen mit der Einheitentafel | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `massstab` | Maßstab: Karte und Wirklichkeit | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `umfang-flaeche` | Umfang und Flächeninhalt von Rechtecken | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `flaechen-zerlegen` | Parallelogramm, Dreieck und Trapez durch Zerlegen und Ergänzen | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `koerpernetze` | Netze und Oberflächen von Körpern | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `prisma-zylinder` | Prisma und Zylinder: Oberfläche und Volumen | geprüft | ok | offen | Aufgabennummer DE/EN falsch (behoben) |
| M5 | flaechen-koerper | `pyramide-kegel-kugel` | Pyramide, Kegel und Kugel | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `cavalieri` | Prinzip von Cavalieri | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `quader-volumen` | Volumen von Quadern mit Einheitswürfeln | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `kreiszahl-pi` | Kreisumfang, Kreisfläche und die Zahl π | geprüft | ok | offen | – |
| M5 | flaechen-koerper | `kegelschnitte` | Kegelschnitte als Ortslinien | geprüft | ok | offen | – |
| M2 | funktionen | `proportional` | Direkte und indirekte Proportionalität | geprüft | ok | offen | – |
| M2 | funktionen | `funktion-zuordnung` | Funktion oder nicht? Zuordnungen und ihre Graphen | geprüft | ok | offen | – |
| M2 | funktionen | `funktionsplotter` | Funktionsplotter mit eigenen Termen | geprüft | ok | offen | – |
| M2 | funktionen | `lineare-funktion` | Lineare Funktion | geprüft | ok | offen | – |
| M2 | funktionen | `hyperbel` | Hyperbeln und ihre Asymptoten | geprüft | ok | offen | – |
| M2 | funktionen | `polstellen-asymptoten` | Polstellen und Asymptoten gebrochen-rationaler Funktionen | geprüft | ok | offen | – |
| M2 | funktionen | `quadratische-funktion` | Quadratische Funktion | geprüft | ok | offen | – |
| M2 | funktionen | `parabel-drei-punkte` | Parabel durch drei Punkte | geprüft | ok | offen | – |
| M2 | funktionen | `extremwert-parabel` | Extremwertaufgaben mit Parabeln | geprüft | ok | offen | – |
| M2 | funktionen | `potenzfunktionen` | Potenzfunktionen y = a · xⁿ | geprüft | ok | offen | – |
| M2 | funktionen | `einheitskreis` | Einheitskreis | geprüft | ok | offen | – |
| M2 | funktionen | `sinusfunktion` | Allgemeine Sinusfunktion | geprüft | ok | offen | – |
| M2 | funktionen | `logarithmus` | Logarithmus als Umkehrung des Potenzierens | geprüft | ok | offen | – |
| M2 | funktionen | `exponentielles-wachstum` | Exponentielles Wachstum und Zerfall | geprüft | ok | offen | – |
| M2 | funktionen | `wachstumsmodelle` | Wachstumsmodelle im Vergleich | geprüft | ok | offen | – |
| M2 | funktionen | `e-funktion` | Die natürliche Exponentialfunktion | geprüft | ok | offen | – |
| M2 | funktionen | `ganzrationale-funktionen` | Ganzrationale Funktionen: Nullstellen, Vielfachheit und Randverhalten | geprüft | ok | offen | – |
| M2 | funktionen | `transformationen` | Graphen verschieben, strecken und spiegeln | geprüft | ok | offen | – |
| M2 | funktionen | `grenzverhalten` | Grenzverhalten und Asymptoten | geprüft | ok | offen | – |
| M2 | funktionen | `umkehrfunktion` | Umkehrfunktionen: Spiegeln an y = x | geprüft | ok | offen | – |
| M6 | stochastik | `zaehlprinzip` | Zählprinzip und Baumdiagramm | geprüft | ok | offen | – |
| M6 | stochastik | `diagramme` | Diagramme lesen und kritisch prüfen | geprüft | ok | offen | – |
| M6 | stochastik | `boxplot` | Mittelwert, Median und Boxplot | geprüft | ok | offen | – |
| M6 | stochastik | `gesetz-grosse-zahlen` | Gesetz der großen Zahlen | geprüft | ok | offen | – |
| M6 | stochastik | `monte-carlo-pi` | Monte-Carlo-Methode: π mit Zufall bestimmen | geprüft | ok | offen | – |
| M6 | stochastik | `baumdiagramm` | Mehrstufige Zufallsexperimente und Pfadregeln | geprüft | ok | offen | – |
| M6 | stochastik | `geburtstagsproblem` | Geburtstagsproblem simulieren | geprüft | ok | offen | – |
| M6 | stochastik | `vierfeldertafel` | Vierfeldertafel und Mengendiagramm | geprüft | ok | offen | – |
| M6 | stochastik | `ziegenproblem` | Ziegenproblem | geprüft | ok | offen | – |
| M6 | stochastik | `bedingte-wahrscheinlichkeit` | Bedingte Wahrscheinlichkeit am Beispiel medizinischer Tests | geprüft | ok | offen | – |
| M6 | stochastik | `galtonbrett` | Galtonbrett | geprüft | ok | offen | – |
| M6 | stochastik | `binomialverteilung` | Binomialverteilung | geprüft | ok | offen | – |
| M6 | stochastik | `signifikanztest` | Einseitiger Signifikanztest: Fehler 1. und 2. Art | geprüft | ok | offen | – |
| M6 | stochastik | `normalverteilung` | Normalverteilung | geprüft | ok | offen | – |
| M6 | stochastik | `konfidenzintervall` | Prognose- und Konfidenzintervalle | geprüft | ok | offen | Aufgabennummer falsch (behoben); Aufgabe 4 ist eher ein Hypothesentest (Hinweis, offen) |
| M3 | analysis | `sekante-tangente` | Von der Sekante zur Tangente | geprüft | ok | offen | – |
| M3 | analysis | `ableitungsfunktion` | Ableitungsfunktion grafisch | geprüft | ok | offen | – |
| M3 | analysis | `newton-verfahren` | Newton-Verfahren | geprüft | ok | offen | – |
| M3 | analysis | `kurvendiskussion` | Monotonie, Extrem- und Wendestellen | geprüft | ok | offen | – |
| M3 | analysis | `ableitungsregeln` | Ableitungsregeln: die Werkstatt | geprüft | ok | offen | – |
| M3 | analysis | `extremwertprobleme` | Extremwertprobleme | geprüft | ok | offen | – |
| M3 | analysis | `funktionenscharen` | Funktionenscharen | geprüft | ok | offen | – |
| M3 | analysis | `stammfunktion-grafisch` | Vom Graphen zur Stammfunktion | geprüft | ok | offen | – |
| M3 | analysis | `ober-untersummen` | Integral als Flächenbilanz (Rechtecksummen) | geprüft | ok | offen | – |
| M3 | analysis | `hauptsatz` | Integralfunktion und Hauptsatz | geprüft | ok | offen | – |
| M3 | analysis | `integrationsregeln` | Integrationsregeln: die Werkstatt | geprüft | ok | offen | – |
| M3 | analysis | `aenderungsrate` | Integral als Gesamtänderung: von der Geschwindigkeit zum Weg | geprüft | ok | offen | – |
| M3 | analysis | `rotationskoerper` | Rotationskörper | geprüft | ok | offen | – |
| M3 | analysis | `richtungsfeld` | Richtungsfeld und Differenzialgleichungen | geprüft | ok | offen | – |
| M3 | analysis | `taylor-polynome` | Taylorpolynome | geprüft | ok | offen | – |
| M3 | analysis | `fourier-reihen` | Fourier-Reihen | geprüft | ok | offen | – |
| M7 | vektoren | `koordinaten-3d` | Punkte und Körper im räumlichen Koordinatensystem | geprüft | ok | offen | DE: 2 Punkte „Ausprobieren“ und 1 Stolperstein fehlten; EN Punkt 3 beschrieb die Bedienung falsch (behoben) |
| M7 | vektoren | `vektoren-3d` | Vektoren addieren und vervielfachen (3D) | geprüft | ok | offen | – |
| M7 | vektoren | `skalar-vektorprodukt` | Skalarprodukt und Vektorprodukt | geprüft | ok | offen | – |
| M7 | vektoren | `gauss-verfahren` | Gauß-Verfahren: Schritt für Schritt zur Stufenform | geprüft | ok | offen | – |
| M7 | vektoren | `geraden-ebenen` | Geraden und Ebenen im Raum | geprüft | ok | offen | – |
| M7 | vektoren | `lage-abstaende` | Lagebeziehungen und Abstände im Raum | geprüft | ok | offen | – |
| M7 | vektoren | `kugeln` | Kugeln, Geraden und Ebenen | geprüft | ok | offen | – |
| M7 | vektoren | `uebergangsmatrizen` | Übergangsmatrizen und Markov-Ketten | geprüft | ok | offen | – |
| M7 | vektoren | `matrix-abbildungen` | Matrizen als lineare Abbildungen | geprüft | ok | offen | – |
| P1 | mechanik | `bewegungsdiagramme` | Gleichförmige und beschleunigte Bewegung (t-s- und t-v-Diagramme) | geprüft | ok | offen | – |
| P1 | mechanik | `freier-fall` | Freier Fall | geprüft | ok | offen | – |
| P1 | mechanik | `hookesches-gesetz` | Hookesches Gesetz | geprüft | ok | offen | – |
| P1 | mechanik | `hebelgesetz` | Hebelgesetz | geprüft | ok | offen | – |
| P1 | mechanik | `newtonsche-gesetze` | Newton’sche Gesetze: Trägheit, F = m · a, Wechselwirkung | Umbau | ok | offen | – |
| P1 | mechanik | `kraefteaddition` | Kräfte addieren und zerlegen | geprüft | ok | offen | – |
| P1 | mechanik | `schiefe-ebene` | Schiefe Ebene | geprüft | ok | offen | – |
| P1 | mechanik | `dichte-auftrieb` | Dichte, Schwimmen und Auftrieb | Umbau | ok | offen | – |
| P1 | mechanik | `druck` | Druck: Kraft pro Fläche, Hydraulik, Wasser- und Luftdruck | geprüft | ok | offen | – |
| P1 | mechanik | `energieerhaltung` | Energieerhaltung (Achterbahn) | geprüft | ok | offen | – |
| P1 | mechanik | `leistung` | Arbeit und Leistung: Wie stark bist du? | Umbau | ok | offen | – |
| P1 | mechanik | `stoesse` | Elastische und unelastische Stöße | geprüft | ok | offen | – |
| P1 | mechanik | `kreisbewegung` | Kreisbewegung und Zentripetalkraft | geprüft | ok | offen | – |
| P1 | mechanik | `planetenbahnen` | Planetenbahnen und Keplersche Gesetze | geprüft | ok | offen | – |
| P1 | mechanik | `schiefer-wurf` | Waagerechter und schiefer Wurf | geprüft | ok | offen | – |
| P2 | elektrizitaet | `magnete` | Magnete und Kompass | Umbau | ok | offen | – |
| P2 | elektrizitaet | `stromwirkungen` | Wirkungen und Gefahren des Stroms | Umbau | ok | offen | Haushalt bei 390 px: Gerätenamen abgeschnitten („Kocher 2000 W“) |
| P2 | elektrizitaet | `einfacher-stromkreis` | Einfacher Stromkreis | geprüft | ok | offen | – |
| P2 | elektrizitaet | `ladungen-coulomb` | Elektrische Ladung und Coulomb’sches Gesetz | Umbau | ok | offen | – |
| P2 | elektrizitaet | `reihe-parallel` | Reihen- und Parallelschaltung | geprüft | ok | offen | – |
| P2 | elektrizitaet | `ohmsches-gesetz` | Ohmsches Gesetz | geprüft | ok | offen | – |
| P2 | elektrizitaet | `energieversorgung` | Energieversorgung: Kraftwerke, Strommix und Netz | geprüft | ok | offen | Aufgabe 5: Werte aus der Simulation (GWh, g/kWh) nicht nachgemessen (offen) |
| P2 | elektrizitaet | `magnetfeld-spule` | Magnetfeld von Leiter und Spule | geprüft | ok | offen | – |
| P2 | elektrizitaet | `induktion` | Elektromagnetische Induktion | geprüft | ok | offen | – |
| P2 | elektrizitaet | `lorentzkraft` | Lorentzkraft und Fadenstrahlrohr | geprüft | ok | offen | – |
| P2 | elektrizitaet | `teilchen-felder` | Geladene Teilchen in Feldern: Ablenkung, Millikan, Zyklotron, Hall-Effekt | geprüft | ok | offen | Aufgabe 5 ohne Nummer, EN Aufgabe 1 ohne Satz (behoben) |
| P2 | elektrizitaet | `feldlinien` | Feldlinien von Punktladungen | geprüft | ok | offen | – |
| P2 | elektrizitaet | `kondensator` | Lade- und Entladekurve des Kondensators | geprüft | ok | offen | – |
| P2 | elektrizitaet | `diode-transistor` | Diode und Transistor | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `schall` | Schall: Tonhöhe und Lautstärke | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `fadenpendel` | Fadenpendel | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `federpendel` | Federpendel | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `resonanz` | Erzwungene Schwingung und Resonanz | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `schwingkreis` | Elektromagnetischer Schwingkreis und Selbstinduktion | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `wellen-ausbreitung` | Transversal- und Longitudinalwellen | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `doppler-effekt` | Doppler-Effekt | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `interferenz` | Interferenz zweier Kreiswellen | geprüft | ok | offen | – |
| P3 | schwingungen-wellen | `em-spektrum` | Elektromagnetisches Spektrum, Dipol und Modulation | Umbau | ok | offen | – |
| P3 | schwingungen-wellen | `stehende-wellen` | Stehende Wellen | geprüft | ok | offen | – |
| P4 | moderne-physik | `hr-diagramm` | Sterne und Hertzsprung-Russell-Diagramm | geprüft | ok | offen | – |
| P4 | moderne-physik | `radioaktiver-zerfall` | Radioaktiver Zerfall und Halbwertszeit | geprüft | ok | offen | – |
| P4 | moderne-physik | `kernspaltung` | Kernspaltung, Kernfusion und Kettenreaktion | geprüft | ok | offen | Aufgabe 5 ohne Nummer (behoben) |
| P4 | moderne-physik | `zeitdilatation` | Zeitdilatation und Längenkontraktion | Umbau | ok | offen | – |
| P4 | moderne-physik | `hubble` | Expandierendes Universum | geprüft | ok | offen | Aufgabe 5: 2,73 K · 1091 ergibt 2978, nicht 2970; jetzt mit 2,7255 K wie in der Simulation (behoben) |
| P4 | moderne-physik | `linienspektren` | Atommodelle und Linienspektren | geprüft | ok | offen | – |
| P4 | moderne-physik | `photoeffekt` | Photoeffekt | geprüft | ok | offen | – |
| P4 | moderne-physik | `elektronenbeugung` | Elektronenbeugung | geprüft | ok | offen | – |
| P3 | optik | `licht-schatten` | Licht und Schatten | geprüft | ok | offen | – |
| P3 | optik | `reflexion` | Reflexion am ebenen Spiegel | geprüft | ok | offen | – |
| P3 | optik | `brechung` | Brechung und Totalreflexion | geprüft | ok | offen | – |
| P3 | optik | `farben` | Farben: Prisma und Farbmischung | geprüft | ok | offen | Aufgabe 6 ohne Nummer (behoben) |
| P3 | optik | `linsen` | Linsen und Bildentstehung | geprüft | ok | offen | – |
| P3 | optik | `doppelspalt` | Doppelspalt und Gitter | geprüft | ok | offen | – |
| P3 | optik | `polarisation` | Polarisation und Brechung im Wellenmodell | geprüft | ok | offen | Aufgabe 5 ohne Nummer (behoben) |
| P4 | waerme | `waermetransport` | Wärmeleitung, Wärmeströmung, Wärmestrahlung | Umbau | ok | offen | – |
| P4 | waerme | `teilchenmodell` | Teilchenmodell und Temperatur | geprüft | ok | offen | – |
| P4 | waerme | `waermeausdehnung` | Wärmeausdehnung und Anomalie des Wassers | Umbau | ok | offen | – |
| P4 | waerme | `gasgesetze` | Gasgesetze | geprüft | ok | offen | – |
| P1 | messen | `messunsicherheit` | Messen und Messunsicherheit | geprüft | ok | offen | – |
