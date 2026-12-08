# Molekülgeometrie (EPA-Modell) (molekuelgeometrie) – Standard

Klassenstufen: 9–10 (Elektronenpaarbindung, räumlicher Bau; Grundlage für Polarität und zwischenmolekulare Kräfte) · Niveau: Sek. I, Übergang Sek. II

Abgrenzung: Polarität von Bindungen und Molekülen in `polaritaet` (Nr. 52), zwischenmolekulare Kräfte in `zwischenmolekulare-kraefte` (Nr. 53), Wasser in `wasser` (Nr. 54). Hier: Valenzstrichformel → Elektronenpaarbereiche zählen → räumliche Anordnung → Molekülgestalt und Bindungswinkel nach dem Elektronenpaar-Abstoßungs-Modell (EPA, engl. VSEPR).

## Lernziele
1. Um ein Zentralatom die Elektronenpaarbereiche zählen: bindende und freie Elektronenpaare; eine Mehrfachbindung zählt als ein Bereich.
2. Aus der Zahl der Bereiche die Grundanordnung ableiten: 2 linear (180°), 3 trigonal-planar (120°), 4 tetraedrisch (109,5°).
3. Die Molekülgestalt nur aus der Lage der Atome benennen (tetraedrisch, trigonal-pyramidal, gewinkelt, trigonal-planar, linear).
4. Erklären, warum freie Elektronenpaare den Bindungswinkel verkleinern (CH₄ 109,5° > NH₃ 107° > H₂O 104,5°).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Moleküle sind so flach wie die Strukturformel.“** → Ansicht Modell: Molekül mit dem Finger drehen; die Keilstrichformel zeigt die dritte Dimension.
2. **„Wasser ist linear, weil H–O–H so geschrieben wird.“** → Freie Elektronenpaare als Wolken sichtbar; H₂O gewinkelt, 104,5°.
3. **„Eine Doppelbindung zählt als zwei Elektronenpaare.“** → CO₂ und Methanal: Mehrfachbindung = ein Bereich; CO₂ linear.
4. **„Die Ecken eines Tetraeders liegen 90° auseinander.“** (Vorhersage) → Ansicht Abstoßung: Vier Bereiche ordnen sich selbst auf 109,5° an.
5. **„Molekülgestalt = Anordnung der Elektronenpaare.“** → NH₃: Anordnung tetraedrisch, Gestalt trigonal-pyramidal; Schalter „Elektronenpaare“ blendet die Wolken aus.

## Ebenen
- **Teilchen:** Kugel-Stab-Modell in 3D, freie Elektronenpaare als Wolken, Abstoßung als Bewegung von Bereichen auf einer Kugel.
- **Symbol:** Valenzstrichformel, Keilstrichformel, Kurzschreibweise AXₙEₘ, Winkel in Grad.

## Ansichten (mode)
1. **Modell** (`modell`, animiert) – 13 Teilchen (CH₄, NH₃, H₂O, HF, CO₂, HCN, BeCl₂, BF₃, CH₂O, SO₂, CCl₄, NH₄⁺, H₂S); drehbar (Ziehen, Pfeiltasten, automatische Drehung); Schalter Elektronenpaare, Winkel; Keilstrichformel daneben.
2. **Schritt für Schritt** (`schritte`) – Valenzstrichformel → Bereiche zählen → Grundanordnung → Molekülgestalt.
3. **Abstoßung** (`abstossung`, animiert) – 2–6 Bereiche, davon 0 bis n−1 freie Paare; Bereiche stoßen sich auf einer Kugel ab und finden die günstigste Anordnung; gemessener Winkel und Abstoßungsenergie als Kurve. 5 und 6 Bereiche als Ausblick.
4. **Vergleich** (`vergleich`) – drei Moleküle nebeneinander, gleich gedreht: CH₄/NH₃/H₂O, CO₂/BF₃/CH₄, H₂O/H₂S (Grenze des Modells).
5. **Üben** (`ueben`) – 12 Aufgaben, 6 Grund-, 6 erhöhtes Niveau, davon Vorhersage-Aufgaben.

## Interaktion
Auswahl Teilchen, Ziehen zum Drehen, Schalter; Schritt-Knöpfe; Regler Bereiche/freie Paare, Knopf „Neu verteilen“; Auswahl Vergleichsreihe; Antwortfeld.

## Beispiele (presets, ≥ 6)
Methan · Ammoniak · Wasser · Kohlenstoffdioxid · Bortrifluorid · Methanal · Abstoßung: vier Bereiche · Abstoßung: Wasser (2 + 2) · Vergleich CH₄/NH₃/H₂O · Vergleich H₂O/H₂S · Schritte: Ammoniak · Üben.

## Aufgaben
- **Grundniveau:** Bereiche zählen; Grundanordnung benennen; Gestalt benennen; Winkel der Grundanordnung; Mehrfachbindung zählt einfach; Vorhersage Tetraederwinkel.
- **Erhöhtes Niveau:** Winkelreihe CH₄/NH₃/H₂O ordnen; AXₙEₘ bestimmen; Gestalt eines Ions (NH₄⁺); SO₂ gewinkelt trotz zwei Doppelbindungen; Modellgrenze H₂S; Vorhersage Gestalt bei 3 Bereichen mit einem freien Paar.

## Prüfwerte
| Teilchen | Bereiche (bindend + frei) | Grundanordnung | Gestalt | Winkel |
|---|---|---|---|---|
| CH₄ | 4 + 0 | tetraedrisch | tetraedrisch | 109,5° |
| NH₃ | 3 + 1 | tetraedrisch | trigonal-pyramidal | 107° |
| H₂O | 2 + 2 | tetraedrisch | gewinkelt | 104,5° |
| CO₂ | 2 + 0 | linear | linear | 180° |
| BF₃ | 3 + 0 | trigonal-planar | trigonal-planar | 120° |
| SO₂ | 2 + 1 | trigonal-planar | gewinkelt | 119° |
| H₂S | 2 + 2 | tetraedrisch | gewinkelt | 92° (Modell sagt < 109,5°) |

Tetraederwinkel: arccos(−1/3) = 109,47°.

## Verwendete Kern-Bausteine
`drawSphere`, `readAtomColors`/`atomColor`, `elementBySymbol`; `subText` für Formeln. 3D-Projektion und Abstoßungsrechnung im eigenen Ordner.

## Modellgrenzen, die genannt werden
- Das EPA-Modell sagt Gestalt und Winkel qualitativ voraus; Zahlenwerte der Winkel sind Messwerte.
- Bei schwereren Zentralatomen (H₂S, PH₃) sind die Winkel viel kleiner als das Modell vermuten lässt.
- Die Abstoßungs-Ansicht rechnet mit einer einfachen Kraft; „freie Paare brauchen mehr Platz“ ist durch einen Faktor nachgebildet.

## Bilder (Abschnitt 4.1)
Keine Fotos nötig: alles ist Teilchen- und Symbolebene. Titelbild: Wunschliste Runde 16, nächste Nummer (beim letzten Commit).

## Offene Punkte für die Leitung
- Keine.
