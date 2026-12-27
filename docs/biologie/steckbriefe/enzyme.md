# Enzyme (enzyme) – Biologie Nr. 3, Entwurf

Klassenstufen: 9–12 (geschätzt, wird mit den Lehrplänen geprüft) · Voraussetzung: Teilchenmodell, Diagramme lesen.

**Abgrenzung:** `katalyse` (Chemie) zeigt Aktivierungsenergie, Katalysatoren im Vergleich und Enzyme als einen Fall davon. Hier geht es um das Enzym selbst: Passform, Bedingungen, Hemmung. Das Energiediagramm wird nur verlinkt.

## Lernziele

1. Wirkungs- und Substratspezifität mit dem Schlüssel-Schloss-Modell erklären und dessen Grenze (induzierte Passform) nennen.
2. Den Einfluss von Temperatur und pH-Wert beschreiben und Denaturierung von Verlangsamung unterscheiden.
3. Die Sättigungskurve deuten: Bei viel Substrat sind alle aktiven Zentren besetzt.
4. Vertiefung: v_max und K_M ablesen; kompetitive und nicht kompetitive Hemmung an der Kurve erkennen.

## Vereinbarungen

- Alle Geschwindigkeiten in % von v_max, damit keine Scheingenauigkeit entsteht.
- Sättigung: `v = v_max · S / (K_M + S)`, K_M = 2 mmol/L (Modellwert).
- Temperatur: Verdopplung je 10 °C (RGT-Regel, Faustregel 2 bis 3) mal Anteil intakter Enzyme `1 / (1 + e^((T − 52)/2,2))`. Das Optimum liegt im Modell bei 48 °C und wird als „Modellenzym“ bezeichnet, nicht als Körpertemperatur.
- pH: Glockenkurve `1 / (1 + 10^(a − pH) + 10^(pH − b))`, auf das Optimum bezogen. Pepsin 2,0, Speichelamylase 6,8, Trypsin 8,0 (Richtwerte).
- Hemmung: kompetitiv `K_M · (1 + I/K_I)`, nicht kompetitiv `v_max / (1 + I/K_I)`, K_I = 1 mmol/L.
- **Modell und Wirklichkeit:** Farben und Formen sind Modell; ein Enzym ist viel größer als sein Substrat, das steht im Bild.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Enzyme werden verbraucht. | Das Enzym löst sich nach jeder Umsetzung und ist wieder frei; Zähler „Umsetzungen je Enzym“. |
| Kälte zerstört Enzyme. | Erwärmen nach Kälte stellt die Geschwindigkeit wieder her, nach Hitze nicht. |
| Alle Enzyme arbeiten bei pH 7 am besten. | Drei Enzyme, drei Optima in einem Diagramm. |
| Mehr Substrat macht immer schneller. | Die Kurve flacht ab, alle aktiven Zentren sind besetzt. |
| Denaturieren heißt, dass das Enzym in Aminosäuren zerfällt. | Die Kette bleibt ganz, nur die Faltung geht verloren. |

## Ansichten

1. **Schlüssel und Schloss** (`mode=modell`; `sub`, `ip`): Substrat ins aktive Zentrum ziehen, passend oder nicht; Ablauf binden, umsetzen, lösen; Schalter für die induzierte Passform.
2. **Temperatur** (`temp`; `T`, `vor`): Gefäß im Wasserbad, Teilchen, Kurve mit Punkt; vorher erhitzen oder kühlen.
3. **pH-Wert** (`ph`; `pH`, `enz`): Pepsin, Amylase und Trypsin an ihrem Ort im Körper.
4. **Substratmenge** (`menge`; `S`, `E`): besetzte aktive Zentren zählen, Sättigungskurve.
5. **Hemmung** (`hemm`; `art`, `I`, `S`): kompetitiv und nicht kompetitiv, mit Vergleichskurve. Vertiefung.
6. **Versuch Stärkeabbau** (`versuch`; `T`, `pH`): Amylase, Stärke, Iod-Stärke-Probe; Zeit bis zur Entfärbung messen.
7. **Üben** (`ueben`; `nr`, `niv`, `antwort`): 12 Aufgaben, zwei Niveaus.

## Prüfwerte

- S = 1, 2, 4, 18 mmol/L: 33,3 %, 50 %, 66,7 %, 90 % von v_max.
- Kompetitiv, I = 1: S = 2 → 33,3 %; S = 18 → 81,8 % (fast aufgehoben). Nicht kompetitiv, I = 1: S = 2 → 25 %; S = 18 → 45 % (nicht aufhebbar).
- Temperatur gegen 20 °C: 10 °C → 0,5; 30 °C → 2,0; 40 °C → 3,98; 50 °C → 5,70; 60 °C → 0,41.
- pH: Pepsin bei pH 3 → 68,8 %, bei pH 4 → 15,4 % seines Höchstwerts; Amylase bei pH 4,8 → 21,7 %.

## Grenzen

Einfaches Michaelis-Menten-Modell ohne Allosterie und ohne Produkthemmung. Denaturierung hängt wirklich auch von der Zeit ab; das Modell nimmt eine feste Einwirkzeit an.

## Bilder

Runde 202 in `docs/BILDER-WUNSCHLISTE.md` (6 Bilder und Titelbild). Kopien: `kartoffel`, `brot` (aus `naehrstoffe`), `labortisch`, `staender` (aus `zellatmung-fotosynthese`). Enzym, Substrat und Kurven zeichnet die Simulation.
