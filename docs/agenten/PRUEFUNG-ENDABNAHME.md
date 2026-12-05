# Prüfung vor dem Versand an Lehrkräfte (Stand 05.12.2026)

Von der Leitung. Hier steht, **was geprüft ist, wie, mit welchem Ergebnis und was noch offen ist**. Die Prüfung ist in Pakete geteilt, damit mehrere Agenten parallel weitermachen können. Wer ein Paket übernimmt, trägt das Ergebnis in die Tabelle unten ein.

Die 10 Simulationen, die bis 05.12. umgebaut wurden (`stromwirkungen`, `leistung`, `dichte-auftrieb`, `ladungen-coulomb`, `newtonsche-gesetze`, `magnete`, `em-spektrum`, `zeitdilatation`, `waermetransport`, `waermeausdehnung`), sind seit 05.12.2026 ebenfalls in D und E geprüft. Die automatischen Teile A bis C5 laufen nach dem Umbau und den Fotos aus Runde 13/14 noch einmal (Auftrag `AUFTRAG-ABSCHLUSS-AGENT.md`).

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
| A · Links | fertig, 05.12.2026, alle 164 DE und EN | keine falschen Links (`tests/lernmaterial-links.test.ts` grün, läuft in `verify`) |
| A · tote interne Links im Build | fertig | 0 |
| B · DE ↔ EN | fertig, 05.12.2026, alle 164, mit `--zahlen` | gleiche Abschnitte, Aufgaben und Punkte. Zahlen-Abweichungen nur dort, wo die englischen Lösungswege kürzer sind, sowie Fehlalarme (Indizes wie $x_{1,2}$, $F_{1,2}$; Eingabebeispiel „0,5x“ im Funktionsplotter ist gewollt) |
| C · Robustheit | fertig, 05.12.2026, 534 Ansichten (nach Umbau und Fotos Runde 13/14) | **0 Auffälligkeiten** (keine Skriptfehler, kein NaN, nichts zu breit bei 390 px) |
| C2 · Bedienung automatisch | fertig, 05.12.2026, 534 Ansichten × 2 Breiten, hell und dunkel | **0 echte Fehler**. 4 Fehlalarme: bei 390 px trafen Tipps den festen Seitenkopf (monotonie-extrem-wendestellen, dreieckskonstruktion, funktionenscharen) – Skript tippt jetzt nur in den sichtbaren Teil des Bildes; Nachlauf 0 |
| C3 · Geteilte Links | fertig, 05.12.2026, 534 Ansichten | 37 Meldungen: **1 echter Fehler behoben** (`messunsicherheit`: Messwert-Regler bei nicht vorhandenem Messpunkt, PR #469), 1 kleiner Befund (`vierfeldertafel`, unten, erledigt). Harmlos: 13 × Regler in zugeklappten Gruppen (Werte gleich); Konstruktionsschritte (besondere-linien, dreieckskonstruktion); Zeit, Animation oder Übergang (doppler, induktion, motor, stehende-wellen, transversal, teilchenmodell, ballon, gasgesetze, stoesse); Zufall (geburtstag); Relais-Hysterese; Probepunkt P in mittelsenkrechte ist kein Parameter |
| C4 · Lernmaterial ↔ Simulation | fertig, 05.12.2026, 2702 Links DE + 2702 EN | kein Skriptfehler beim Klicken, alle Aussagen „die Simulation zeigt …“ stimmen. Fehlalarme: DE 8, EN 2 (Zufall im Geburtstagsproblem, Brüche/Formeln als Zahl gelesen); 267 bzw. 268 Endergebnisse zum Nachrechnen (Teil E). Die 10 umgebauten Simulationen: Ansichten, Knöpfe und Regler passen; neue Ansicht „Dichte bestimmen“ (dichte-auftrieb) fehlte in „Ausprobieren“ – ergänzt; druck: Tauchroboter statt Taucher |
| C5 · Alle Seiten | fertig, 05.12.2026, alle Seiten × 2 Breiten | **0 Fehler**. 6 × englisches Wort „undefined“ im Lernmaterial (secant-to-tangent, function-plotter, unit-circle); 2 Ladefehler auf /de/simulationen/ durch geschlossenen Browser am Ende, Einzelprüfung ohne Befund |
| D · Inhalt Mathe (M1–M7) | fertig, 105 | alle Lösungen stimmen; 4 Nummerierungsfehler behoben |
| D · Inhalt Physik (P1–P4) | fertig, 59 von 59 | alle Lösungen stimmen; 5 kleine Fehler behoben (Nummern, eine Rundung); am 05.12. die 10 umgebauten nachgerechnet: 2 Kleinigkeiten behoben (em-spektrum Aufgabe 5 ohne Nummer, leistung 490 W statt 491 W wie in Aufgabe 4) |
| E · Nutzung (Bilder) | fertig 05.12., 534 Ansichten bei 1100 px und 532 bei 390 px (hell), Kontaktbögen durchgesehen | 3 Darstellungsfehler am Handy behoben (siehe unten); sonst nichts Auffälliges. Bedienen (Ziehen, Tippen, dunkel) prüft C2 automatisch |

### Befunde, die noch offen sind

| Schwere | Simulation | Befund | Wer |
| --- | --- | --- | --- |
| erledigt | `stromwirkungen` | Haushalt bei 390 px: Gerätenamen abgeschnitten – nach dem Umbau passen sie (05.12. gesehen) | Agent |
| erledigt | `konfidenzintervall` | Aufgabe 4 („Gezinkte Münze?“) ist ein Hypothesentest. Bleibt: Die Simulation hat dafür die Ansicht „Test“, die Zahlen stimmen (4,4 %, 6,7 %, 37,7 %) | Leitung, 05.12. |
| erledigt | `energieversorgung` | Aufgabe 5: Werte mit dem Rechenmodell nachgerechnet (191/84/227 und 316/17/163) – stimmen | Leitung, 05.12. |
| erledigt | `einheiten` | 390 px: Hinweiszeile über der Tafel links und rechts abgeschnitten (auch in Zeit/Winkel) – jetzt kurze Fassung, wenn der lange Satz nicht passt | Leitung, 05.12. |
| erledigt | `vorzeichenregeln` | „Viele Faktoren“ bei 390 px: „Vorzeichen kippt“ überlappte sich, Merksatz abgeschnitten – jetzt versetzt bzw. umgebrochen | Leitung, 05.12. |
| erledigt | `teilchen-felder` | 390 px: Massenspektrometer ohne Häufigkeiten (jetzt unter dem Feld), „Detektor“ lag auf dem Auftreffpunkt; Braunsche Röhre: „Kathode“ und „Anode“ überlappten | Leitung, 05.12. |
| erledigt | `teilchen-felder` | 390 px: „Ionenquelle“ ragte knapp in das Feld – steht schmal jetzt über der Quelle | Leitung, 05.12. |
| erledigt | `vierfeldertafel` | „Tafel ergänzen“: Das Ereignis (`ev`) lässt sich nur in „Alles synchron“ wählen und steht deshalb in den anderen Ansichten nicht im geteilten Link; die Ergebniszeile zeigt dort aber das zuletzt gewählte Ereignis. Entscheidung: Zeile außerhalb von „Alles synchron“ ausgeblendet | Leitung, 05.12. |

Schwere: **hoch** = falsch oder kaputt (vor dem Versand beheben), **mittel** = sichtbar unschön, **gering** = Geschmack oder Feinheit.

## 4. Pakete zum Aufteilen

| Paket | Bereiche | Zahl | D · Inhalt | E · Nutzung |
| --- | --- | --- | --- | --- |
| M1 | Zahlen, Terme | 19 | geprüft | Bilder ok |
| M2 | Funktionen | 20 | geprüft | Bilder ok |
| M3 | Analysis | 16 | geprüft | Bilder ok |
| M4 | Geometrie | 15 | geprüft | Bilder ok |
| M5 | Flächen und Körper | 11 | geprüft | Bilder ok |
| M6 | Stochastik | 15 | geprüft | Bilder ok |
| M7 | Vektoren | 9 | geprüft | Bilder ok |
| P1 | Mechanik, Messen | 16 | geprüft | Bilder ok |
| P2 | Elektrizität | 14 | geprüft | Bilder ok |
| P3 | Schwingungen und Wellen, Optik | 17 | geprüft | Bilder ok |
| P4 | Moderne Physik, Wärme | 12 | geprüft | Bilder ok |

**Auftrag je Paket für Teil E (Vorlage):** Je Simulation alle Ansichten bei 1360 px und 390 px öffnen, hell und dunkel. Jede Ansicht einmal bedienen: ziehen, Knöpfe drücken, Abspielen, die Links unter „Ausprobieren“ und „Aufgaben“ anklicken und prüfen, ob die Simulation zeigt, was der Text sagt. Fehler mit Bild und Adresse in die Tabelle unten schreiben, echte Fehler beheben (eigener Zweig, PR, nicht selbst mergen), keine neuen Funktionen.

## 5. Alle Simulationen

Inhalt: `geprüft` = alle Aufgaben nachgerechnet, `Umbau` = kommt nach dem Umbau. Nutzung automatisch = Teil C.

| Paket | Bereich | ID | Titel | Inhalt | Nutzung automatisch | Nutzung von Hand | Befund |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M1 | zahlen | `stellenwerte` | Stellenwertsystem und Runden | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `zahlengerade` | Ganze Zahlen an der Zahlengeraden addieren und subtrahieren | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `primfaktoren` | Primfaktorzerlegung und Teilbarkeit | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `zehnerpotenzen` | Potenzen, Zehnerpotenzen und Größenordnungen | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `vorzeichenregeln` | Vorzeichenregeln beim Multiplizieren und Dividieren | geprüft | ok | Bilder ok | 390 px „Viele Faktoren“: Beschriftungen überlappt, Merksatz abgeschnitten (behoben 05.12.) |
| M1 | zahlen | `bruchteile` | Bruchteile darstellen | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `brueche-vergleichen` | Brüche erweitern, kürzen und vergleichen | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `dezimalbrueche` | Endliche und periodische Dezimalbrüche | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `brueche-rechnen` | Brüche multiplizieren und dividieren am Rechteckmodell | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `prozentstreifen` | Prozentstreifen | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `quadratwurzel` | Quadratwurzeln und das Heron-Verfahren | geprüft | ok | Bilder ok | – |
| M1 | zahlen | `potenzgesetze` | Potenz- und Wurzelgesetze | geprüft | ok | Bilder ok | Aufgabennummern DE/EN falsch (behoben) |
| M1 | zahlen | `komplexe-zahlen` | Komplexe Zahlen in der Zahlenebene | geprüft | ok | Bilder ok | Aufgabennummer falsch (behoben) |
| M1 | terme | `termbaum` | Termbaum: die Struktur von Termen | geprüft | ok | Bilder ok | – |
| M1 | terme | `binomische-formeln` | Binomische Formeln am Quadrat | geprüft | ok | Bilder ok | – |
| M1 | terme | `ungleichungen` | Lineare Ungleichungen lösen | geprüft | ok | Bilder ok | – |
| M1 | terme | `waagemodell` | Lineare Gleichungen am Waagemodell | geprüft | ok | Bilder ok | – |
| M1 | terme | `lgs-grafisch` | Lineare Gleichungssysteme grafisch lösen | geprüft | ok | Bilder ok | – |
| M1 | terme | `gleichungen-grafisch` | Gleichungen grafisch lösen: Schnittpunkte von Graphen | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `koordinaten-lage` | Punkte, Geraden und Kreise: Lagebeziehungen | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `winkel-messen` | Winkel schätzen und messen | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `vierecke` | Das Haus der Vierecke | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `spiegelung` | Achsen- und Punktspiegelung | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `mittelsenkrechte` | Mittelsenkrechte und Winkelhalbierende | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `winkel-geradenkreuzung` | Winkel an Geradenkreuzungen | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `winkelsumme` | Innenwinkelsumme in Dreieck und Vieleck | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `dreieckskonstruktion` | Kongruenzsätze und Dreieckskonstruktionen | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `besondere-linien` | Umkreis, Inkreis und besondere Linien im Dreieck | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `thales` | Satz des Thales | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `pythagoras` | Satz des Pythagoras | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `strahlensaetze` | Strahlensätze | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `vergroessern` | Ähnliche Figuren: Wie wachsen Fläche und Volumen? | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `sin-cos-tan-dreieck` | Sinus, Kosinus und Tangens im rechtwinkligen Dreieck | geprüft | ok | Bilder ok | – |
| M4 | geometrie | `sinussatz-kosinussatz` | Sinussatz und Kosinussatz | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `einheiten` | Einheiten umrechnen mit der Einheitentafel | geprüft | ok | Bilder ok | 390 px: Hinweiszeile abgeschnitten (behoben 05.12.) |
| M5 | flaechen-koerper | `massstab` | Maßstab: Karte und Wirklichkeit | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `umfang-flaeche` | Umfang und Flächeninhalt von Rechtecken | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `flaechen-zerlegen` | Parallelogramm, Dreieck und Trapez durch Zerlegen und Ergänzen | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `koerpernetze` | Netze und Oberflächen von Körpern | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `prisma-zylinder` | Prisma und Zylinder: Oberfläche und Volumen | geprüft | ok | Bilder ok | Aufgabennummer DE/EN falsch (behoben) |
| M5 | flaechen-koerper | `pyramide-kegel-kugel` | Pyramide, Kegel und Kugel | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `cavalieri` | Prinzip von Cavalieri | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `quader-volumen` | Volumen von Quadern mit Einheitswürfeln | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `kreiszahl-pi` | Kreisumfang, Kreisfläche und die Zahl π | geprüft | ok | Bilder ok | – |
| M5 | flaechen-koerper | `kegelschnitte` | Kegelschnitte als Ortslinien | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `proportional` | Direkte und indirekte Proportionalität | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `funktion-zuordnung` | Funktion oder nicht? Zuordnungen und ihre Graphen | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `funktionsplotter` | Funktionsplotter mit eigenen Termen | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `lineare-funktion` | Lineare Funktion | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `hyperbel` | Hyperbeln und ihre Asymptoten | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `polstellen-asymptoten` | Polstellen und Asymptoten gebrochen-rationaler Funktionen | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `quadratische-funktion` | Quadratische Funktion | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `parabel-drei-punkte` | Parabel durch drei Punkte | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `extremwert-parabel` | Extremwertaufgaben mit Parabeln | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `potenzfunktionen` | Potenzfunktionen y = a · xⁿ | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `einheitskreis` | Einheitskreis | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `sinusfunktion` | Allgemeine Sinusfunktion | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `logarithmus` | Logarithmus als Umkehrung des Potenzierens | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `exponentielles-wachstum` | Exponentielles Wachstum und Zerfall | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `wachstumsmodelle` | Wachstumsmodelle im Vergleich | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `e-funktion` | Die natürliche Exponentialfunktion | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `ganzrationale-funktionen` | Ganzrationale Funktionen: Nullstellen, Vielfachheit und Randverhalten | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `transformationen` | Graphen verschieben, strecken und spiegeln | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `grenzverhalten` | Grenzverhalten und Asymptoten | geprüft | ok | Bilder ok | – |
| M2 | funktionen | `umkehrfunktion` | Umkehrfunktionen: Spiegeln an y = x | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `zaehlprinzip` | Zählprinzip und Baumdiagramm | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `diagramme` | Diagramme lesen und kritisch prüfen | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `boxplot` | Mittelwert, Median und Boxplot | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `gesetz-grosse-zahlen` | Gesetz der großen Zahlen | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `monte-carlo-pi` | Monte-Carlo-Methode: π mit Zufall bestimmen | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `baumdiagramm` | Mehrstufige Zufallsexperimente und Pfadregeln | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `geburtstagsproblem` | Geburtstagsproblem simulieren | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `vierfeldertafel` | Vierfeldertafel und Mengendiagramm | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `ziegenproblem` | Ziegenproblem | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `bedingte-wahrscheinlichkeit` | Bedingte Wahrscheinlichkeit am Beispiel medizinischer Tests | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `galtonbrett` | Galtonbrett | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `binomialverteilung` | Binomialverteilung | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `signifikanztest` | Einseitiger Signifikanztest: Fehler 1. und 2. Art | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `normalverteilung` | Normalverteilung | geprüft | ok | Bilder ok | – |
| M6 | stochastik | `konfidenzintervall` | Prognose- und Konfidenzintervalle | geprüft | ok | Bilder ok | Aufgabennummer falsch (behoben); Aufgabe 4 ist ein Hypothesentest (bleibt, Ansicht „Test“ passt) |
| M3 | analysis | `sekante-tangente` | Von der Sekante zur Tangente | geprüft | ok | Bilder ok | – |
| M3 | analysis | `ableitungsfunktion` | Ableitungsfunktion grafisch | geprüft | ok | Bilder ok | – |
| M3 | analysis | `newton-verfahren` | Newton-Verfahren | geprüft | ok | Bilder ok | – |
| M3 | analysis | `kurvendiskussion` | Monotonie, Extrem- und Wendestellen | geprüft | ok | Bilder ok | – |
| M3 | analysis | `ableitungsregeln` | Ableitungsregeln: die Werkstatt | geprüft | ok | Bilder ok | – |
| M3 | analysis | `extremwertprobleme` | Extremwertprobleme | geprüft | ok | Bilder ok | – |
| M3 | analysis | `funktionenscharen` | Funktionenscharen | geprüft | ok | Bilder ok | – |
| M3 | analysis | `stammfunktion-grafisch` | Vom Graphen zur Stammfunktion | geprüft | ok | Bilder ok | – |
| M3 | analysis | `ober-untersummen` | Integral als Flächenbilanz (Rechtecksummen) | geprüft | ok | Bilder ok | – |
| M3 | analysis | `hauptsatz` | Integralfunktion und Hauptsatz | geprüft | ok | Bilder ok | – |
| M3 | analysis | `integrationsregeln` | Integrationsregeln: die Werkstatt | geprüft | ok | Bilder ok | – |
| M3 | analysis | `aenderungsrate` | Integral als Gesamtänderung: von der Geschwindigkeit zum Weg | geprüft | ok | Bilder ok | – |
| M3 | analysis | `rotationskoerper` | Rotationskörper | geprüft | ok | Bilder ok | – |
| M3 | analysis | `richtungsfeld` | Richtungsfeld und Differenzialgleichungen | geprüft | ok | Bilder ok | – |
| M3 | analysis | `taylor-polynome` | Taylorpolynome | geprüft | ok | Bilder ok | – |
| M3 | analysis | `fourier-reihen` | Fourier-Reihen | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `koordinaten-3d` | Punkte und Körper im räumlichen Koordinatensystem | geprüft | ok | Bilder ok | DE: 2 Punkte „Ausprobieren“ und 1 Stolperstein fehlten; EN Punkt 3 beschrieb die Bedienung falsch (behoben) |
| M7 | vektoren | `vektoren-3d` | Vektoren addieren und vervielfachen (3D) | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `skalar-vektorprodukt` | Skalarprodukt und Vektorprodukt | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `gauss-verfahren` | Gauß-Verfahren: Schritt für Schritt zur Stufenform | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `geraden-ebenen` | Geraden und Ebenen im Raum | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `lage-abstaende` | Lagebeziehungen und Abstände im Raum | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `kugeln` | Kugeln, Geraden und Ebenen | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `uebergangsmatrizen` | Übergangsmatrizen und Markov-Ketten | geprüft | ok | Bilder ok | – |
| M7 | vektoren | `matrix-abbildungen` | Matrizen als lineare Abbildungen | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `bewegungsdiagramme` | Gleichförmige und beschleunigte Bewegung (t-s- und t-v-Diagramme) | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `freier-fall` | Freier Fall | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `hookesches-gesetz` | Hookesches Gesetz | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `hebelgesetz` | Hebelgesetz | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `newtonsche-gesetze` | Newton’sche Gesetze: Trägheit, F = m · a, Wechselwirkung | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `kraefteaddition` | Kräfte addieren und zerlegen | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `schiefe-ebene` | Schiefe Ebene | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `dichte-auftrieb` | Dichte, Schwimmen und Auftrieb | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `druck` | Druck: Kraft pro Fläche, Hydraulik, Wasser- und Luftdruck | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `energieerhaltung` | Energieerhaltung (Achterbahn) | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `leistung` | Arbeit und Leistung: Wie stark bist du? | geprüft | ok | Bilder ok | Aufgabe 1: 490 W statt 491 W (behoben 05.12.) |
| P1 | mechanik | `stoesse` | Elastische und unelastische Stöße | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `kreisbewegung` | Kreisbewegung und Zentripetalkraft | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `planetenbahnen` | Planetenbahnen und Keplersche Gesetze | geprüft | ok | Bilder ok | – |
| P1 | mechanik | `schiefer-wurf` | Waagerechter und schiefer Wurf | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `magnete` | Magnete und Kompass | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `stromwirkungen` | Wirkungen und Gefahren des Stroms | geprüft | ok | Bilder ok | Haushalt bei 390 px: Gerätenamen abgeschnitten („Kocher 2000 W“) |
| P2 | elektrizitaet | `einfacher-stromkreis` | Einfacher Stromkreis | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `ladungen-coulomb` | Elektrische Ladung und Coulomb’sches Gesetz | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `reihe-parallel` | Reihen- und Parallelschaltung | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `ohmsches-gesetz` | Ohmsches Gesetz | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `energieversorgung` | Energieversorgung: Kraftwerke, Strommix und Netz | geprüft | ok | Bilder ok | Aufgabe 5: Werte mit dem Rechenmodell nachgerechnet, stimmen |
| P2 | elektrizitaet | `magnetfeld-spule` | Magnetfeld von Leiter und Spule | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `induktion` | Elektromagnetische Induktion | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `lorentzkraft` | Lorentzkraft und Fadenstrahlrohr | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `teilchen-felder` | Geladene Teilchen in Feldern: Ablenkung, Millikan, Zyklotron, Hall-Effekt | geprüft | ok | Bilder ok | Aufgabe 5 ohne Nummer, EN Aufgabe 1 ohne Satz (behoben); 390 px: Massenspektrometer und Braunsche Röhre, Beschriftungen (behoben 05.12.) |
| P2 | elektrizitaet | `feldlinien` | Feldlinien von Punktladungen | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `kondensator` | Lade- und Entladekurve des Kondensators | geprüft | ok | Bilder ok | – |
| P2 | elektrizitaet | `diode-transistor` | Diode und Transistor | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `schall` | Schall: Tonhöhe und Lautstärke | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `fadenpendel` | Fadenpendel | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `federpendel` | Federpendel | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `resonanz` | Erzwungene Schwingung und Resonanz | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `schwingkreis` | Elektromagnetischer Schwingkreis und Selbstinduktion | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `wellen-ausbreitung` | Transversal- und Longitudinalwellen | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `doppler-effekt` | Doppler-Effekt | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `interferenz` | Interferenz zweier Kreiswellen | geprüft | ok | Bilder ok | – |
| P3 | schwingungen-wellen | `em-spektrum` | Elektromagnetisches Spektrum, Dipol und Modulation | geprüft | ok | Bilder ok | Aufgabe 5 ohne Nummer (behoben 05.12.) |
| P3 | schwingungen-wellen | `stehende-wellen` | Stehende Wellen | geprüft | ok | Bilder ok | – |
| P4 | moderne-physik | `hr-diagramm` | Sterne und Hertzsprung-Russell-Diagramm | geprüft | ok | Bilder ok | – |
| P4 | moderne-physik | `radioaktiver-zerfall` | Radioaktiver Zerfall und Halbwertszeit | geprüft | ok | Bilder ok | – |
| P4 | moderne-physik | `kernspaltung` | Kernspaltung, Kernfusion und Kettenreaktion | geprüft | ok | Bilder ok | Aufgabe 5 ohne Nummer (behoben) |
| P4 | moderne-physik | `zeitdilatation` | Zeitdilatation und Längenkontraktion | geprüft | ok | Bilder ok | – |
| P4 | moderne-physik | `hubble` | Expandierendes Universum | geprüft | ok | Bilder ok | Aufgabe 5: 2,73 K · 1091 ergibt 2978, nicht 2970; jetzt mit 2,7255 K wie in der Simulation (behoben) |
| P4 | moderne-physik | `linienspektren` | Atommodelle und Linienspektren | geprüft | ok | Bilder ok | – |
| P4 | moderne-physik | `photoeffekt` | Photoeffekt | geprüft | ok | Bilder ok | – |
| P4 | moderne-physik | `elektronenbeugung` | Elektronenbeugung | geprüft | ok | Bilder ok | – |
| P3 | optik | `licht-schatten` | Licht und Schatten | geprüft | ok | Bilder ok | – |
| P3 | optik | `reflexion` | Reflexion am ebenen Spiegel | geprüft | ok | Bilder ok | – |
| P3 | optik | `brechung` | Brechung und Totalreflexion | geprüft | ok | Bilder ok | – |
| P3 | optik | `farben` | Farben: Prisma und Farbmischung | geprüft | ok | Bilder ok | Aufgabe 6 ohne Nummer (behoben) |
| P3 | optik | `linsen` | Linsen und Bildentstehung | geprüft | ok | Bilder ok | – |
| P3 | optik | `doppelspalt` | Doppelspalt und Gitter | geprüft | ok | Bilder ok | – |
| P3 | optik | `polarisation` | Polarisation und Brechung im Wellenmodell | geprüft | ok | Bilder ok | Aufgabe 5 ohne Nummer (behoben) |
| P4 | waerme | `waermetransport` | Wärmeleitung, Wärmeströmung, Wärmestrahlung | geprüft | ok | Bilder ok | – |
| P4 | waerme | `teilchenmodell` | Teilchenmodell und Temperatur | geprüft | ok | Bilder ok | – |
| P4 | waerme | `waermeausdehnung` | Wärmeausdehnung und Anomalie des Wassers | geprüft | ok | Bilder ok | – |
| P4 | waerme | `gasgesetze` | Gasgesetze | geprüft | ok | Bilder ok | – |
| P1 | messen | `messunsicherheit` | Messen und Messunsicherheit | geprüft | ok | Bilder ok | – |
