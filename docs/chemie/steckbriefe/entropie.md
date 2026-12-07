# Entropie (entropie) – Schwerpunkt

Klassenstufen: 11–13 · Länder: Entropie im Rahmen der chemischen Energetik vor allem im erhöhten Niveau (`CHEMIE-UEBERSICHT.md`, Thema `entropie`); in mehreren Ländern im grundlegenden Niveau nur qualitativ (Freiwilligkeit, „Unordnung“) · Niveau: gA (Vorzeichen von ΔS abschätzen, Standardentropien vergleichen, ΔrS° berechnen, Entropie von System und Umgebung), eA (Boltzmann S = k · ln W, Mikrozustände zählen, Einstein-Festkörper, S(T) mit Phasenübergängen, Trouton-Regel, Nullpunktsentropie)

## Lernziele
1. Entropie als Maß für die Zahl der Möglichkeiten (Mikrozustände) beschreiben, mit denen Teilchen und Energie verteilt sein können, und mit S = k · ln W rechnen (eA).
2. Standardentropien begründet vergleichen: Gas ≫ Flüssigkeit > Feststoff, größere und kompliziertere Teilchen höher, Temperatur erhöht S.
3. Die Reaktionsentropie ΔrS° = Σ S°(Produkte) − Σ S°(Edukte) berechnen und ihr Vorzeichen vorher über die Zahl der Gasteilchen abschätzen.
4. Mit dem zweiten Hauptsatz begründen, ob ein Vorgang freiwillig abläuft: ΔS(gesamt) = ΔS(System) + ΔS(Umgebung) > 0 mit ΔS(Umgebung) = −ΔrH / T.
5. (eA) Erklären, warum Wärme von selbst vom heißen zum kalten Körper fließt (Einstein-Festkörper), und die Entropie eines Stoffes von 0 K an aus Wärmekapazität und Phasenübergängen aufbauen (ΔS = ΔH / T).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Entropie ist Unordnung.“** → Ansicht „Energie verteilen“: Zwei gleich aussehende Festkörper, nichts wird „unordentlicher“; trotzdem wächst die Entropie, weil sich Energiequanten auf mehr Arten verteilen lassen. Die Simulation spricht durchgehend von „Möglichkeiten“ (Mikrozuständen) und erklärt im Lernmaterial, wo das Bild „Unordnung“ trägt und wo nicht.
2. **„Exotherme Vorgänge laufen von selbst ab, endotherme nie.“** → Ansicht „System und Umgebung“: Ammoniumnitrat löst sich endotherm und trotzdem von selbst (ΔS(System) überwiegt); Wasser verdampft oberhalb 370 K (Modell) von selbst, obwohl endotherm.
3. **„Die Entropie kann nie abnehmen.“** → Wasser gefriert unter 0 °C: ΔS(System) < 0, aber die abgegebene Wärme erhöht die Entropie der Umgebung stärker. Der zweite Hauptsatz gilt für System und Umgebung zusammen.
4. **„Elemente haben die Entropie null (wie die Bildungsenthalpie).“** → Ansicht „Standardentropien“ und „Entropie und Temperatur“: Alle Stoffe haben bei 25 °C ein positives S°; null ist nur ein idealer Kristall bei 0 K (dritter Hauptsatz). Gelöste Ionen mit negativem S° werden als Bezugsfrage (H⁺(aq) = 0) erklärt.
5. **„Ein Gas verteilt sich, weil die Teilchen sich abstoßen / weil eine Kraft sie treibt.“** → Ansicht „Teilchen verteilen“: Die Teilchen bewegen sich zufällig und unabhängig; dass sie sich gleichmäßig verteilen, ist nur die mit Abstand wahrscheinlichste Verteilung. Die Wahrscheinlichkeit, alle Teilchen wieder links zu finden, wird angezeigt (½ᴺ).

## Ebenen
- **Stoff:** Kasten mit zwei Kammern und Trennwand; zwei Kupferblöcke in Kontakt mit Thermometern; Eis, Wasser und Dampf beim Erwärmen; Reaktionsgefäß mit Gasentwicklung (Kalk brennen, Ammoniumnitrat löst sich und kühlt).
- **Teilchen:** Gasteilchen in Bewegung; Energiequanten als Punkte auf Oszillatoren; Teilchenbild für fest/flüssig/gasförmig in der Temperaturansicht.
- **Symbol:** W = N! / (n! · (N − n)!), S = k · ln W; ΔrS° als Summe mit eingesetzten Tabellenwerten; ΔS(Umgebung) = −ΔH / T; S(T)-Diagramm; Balken für ΔS(System), ΔS(Umgebung), ΔS(gesamt).

## Ansichten (mode)
1. **Teilchen verteilen** (`teilchen`) – N Gasteilchen starten links, die Trennwand wird geöffnet; Zahl links, W und S = k · ln W live, Häufigkeitsdiagramm aller Verteilungen; Wahrscheinlichkeit „alle links“.
2. **Energie verteilen** (`energie`, eA) – zwei Einstein-Festkörper A und B tauschen Energiequanten zufällig aus; Kurve ln W(gesamt) über q(A), aktueller Punkt wandert zum Maximum: Wärme fließt von heiß nach kalt.
3. **Entropie und Temperatur** (`temperatur`) – S(T) von Wasser von 0 K bis 500 K mit Sprüngen beim Schmelzen und Verdampfen, Teilchenbild zur Temperatur; Trouton-Vergleich verschiedener Flüssigkeiten (eA).
4. **Standardentropien** (`tabelle`) – Balken S° für Stoffgruppen (Aggregatzustand, Molekülgröße, Atomzahl, Kristallwasser, Ionen in Wasser); „Erst vermuten“ blendet die Balken aus, bis man aufdeckt.
5. **Reaktionsentropie** (`reaktion`) – Gleichung wählen, S°-Balken der Edukte und Produkte mit Koeffizient, ΔrS° mit Rechenweg; Gasteilchen-Bilanz; Vorzeichen erst vermuten.
6. **System und Umgebung** (`gesamt`) – bei Temperatur T: Balken ΔS(System), ΔS(Umgebung) = −ΔH/T und ΔS(gesamt); darunter die drei Größen über T mit Grenztemperatur; Ausblick ΔG = −T · ΔS(gesamt).
7. **Üben** (`ueben`) – zwölf Aufgabenarten auf zwei Niveaus mit Prüfung der Eingabe.

## Interaktion
Teilchen: Teilchenzahl N (2–60), Trennwand öffnen/schließen, Tempo, Knopf „Neu starten“. Energie: Oszillatoren in A und B, Zahl der Quanten, Knopf „Neu starten“ (alle Quanten in A). Temperatur: Regler T (0–500 K), Schalter Trouton. Tabelle: Stoffgruppe, Erst vermuten mit Aufdecken. Reaktion: Gleichung, Vorzeichen vermuten. Gesamt: Vorgang, Temperatur. Üben: Aufgabe Nr., Antwort, Prüfen, Nächste.

## Beispiele (presets)
Gas verteilt sich (Start), Vier Teilchen: alle Möglichkeiten zählen, Wärme fließt von heiß nach kalt, Eis schmilzt und verdampft, Gase haben viel Entropie, Ammoniaksynthese (ΔS < 0), Kalk brennen (ΔS > 0), Ammoniumnitrat löst sich endotherm, Wasser gefriert, Üben.

## Aufgaben
- **Grundniveau:** Vorzeichen von ΔrS° abschätzen (Auswahl); höhere Standardentropie von zwei Stoffen wählen; ΔrS° aus Tabellenwerten berechnen; ΔS(Umgebung) aus ΔH und T; Zahl der Möglichkeiten W für N Teilchen, n links; Vorgang freiwillig? (ΔS(gesamt) berechnen).
- **Erhöhtes Niveau:** S = k · ln W für ein Teilchensystem (in 10⁻²³ J/K); Grenztemperatur T = ΔH / ΔS; Verdampfungsentropie ΔS = ΔH / T; Wahrscheinlichkeit „alle Teilchen links“ in Prozent; ΔS beim Erwärmen mit konstanter Wärmekapazität (C · ln(T₂/T₁)); molare Entropieänderung bei Volumenverdopplung R · ln 2.

## Prüfwerte (von Hand gerechnet, Tabellenwerte aus `data/thermo.ts`, CRC)
| Fall | Wert | Rechnung |
|---|---|---|
| N₂ + 3 H₂ → 2 NH₃ | ΔrS° = −198,1 J/(mol·K), ΔrH° = −91,8 kJ/mol | 2·192,8 − 191,6 − 3·130,7 |
| CaCO₃ → CaO + CO₂ | ΔrS° = +160,2 J/(mol·K), ΔrH° = +179,2 kJ/mol, T = 1119 K | 38,1 + 213,8 − 91,7; 179 200 / 160,2 |
| NH₄NO₃(s) → NH₄⁺(aq) + NO₃⁻(aq) | ΔrS° = +108,7, ΔrH° = +25,7; ΔS(ges) bei 298 K = +22,5 J/(mol·K) | 108,7 − 25 700 / 298,15 |
| H₂O(l) → H₂O(g) | ΔrS° = +118,8, ΔrH° = +44,0, T = 370 K (Modell; echt 373 K) | 44 000 / 118,8 |
| Wasser gefriert bei 263,15 K | ΔS(Sys) = −22,0, ΔS(Umg) = +22,8, ΔS(ges) = +0,8 J/(mol·K) | ΔH = −6,01 kJ/mol, 6010 / 263,15 |
| N = 4, n = 2 | W = 6, S = k · ln 6 = 2,47 · 10⁻²³ J/K | 4! / (2! · 2!) |
| N = 20, alle links | p = 9,5 · 10⁻⁷ | ½²⁰ |
| 1 mol Gas, Volumen verdoppelt | ΔS = R · ln 2 = 5,76 J/(mol·K) | |
| Wasser S(T): Eis 273,15 K | 41,5 J/(mol·K) (38,1 kalorimetrisch + 3,4 Restentropie) | Giauque/Stout |
| Wasser, flüssig 298,15 K | 70,1 J/(mol·K) (Tabelle 70,0) | 41,5 + 6010/273,15 + 75,3 · ln(298,15/273,15) |
| Wasser, Dampf 373,15 K | 195,9 J/(mol·K) | + 75,3 · ln(373,15/298,15) + 40 650/373,15 |
| Trouton Benzol | 87,0 J/(mol·K) | 30 720 / 353,2 |

## Verwendete Kern-Bausteine und Tabellenwerte
`THERMO`, `thermoData`, `parseEquation`, `equationText`, `reactionEnergetics`, `gibbs`, `crossoverTemperature`, `BOLTZMANN`, `GAS_CONSTANT`, `T_STANDARD`; `Plot`, `drawCard`, `roundRect`. Wärmekapazitäten und Phasenübergänge von Wasser (CRC): C_p(l) = 75,3, C_p(g) = 33,6 J/(mol·K), ΔH(Schmelzen) = 6,01 kJ/mol bei 273,15 K, ΔH(Verdampfen) = 40,65 kJ/mol bei 373,15 K. Verdampfungsenthalpien am Siedepunkt für Trouton (CRC).

## Modellgrenzen, die genannt werden
ΔH und ΔS als temperaturunabhängig angenommen (deshalb 370 K statt 373 K beim Verdampfen); Standardbedingungen (1 bar, 1 mol/L); Eis: Wärmekapazität vereinfacht ∝ T, Restentropie 3,4 J/(mol·K) gesetzt; Einstein-Festkörper: alle Oszillatoren gleich, Quanten gleich groß; Teilchenbox: Teilchen ohne Wechselwirkung, Zahl der Möglichkeiten nur über links/rechts gezählt. Absolutwerte gelöster Ionen sind relativ zu H⁺(aq) festgelegt.

## Bilder (Abschnitt 4.1)
Keine eigenen Bilder in der ersten Fassung; Kasten, Blöcke, Teilchen und Diagramme werden gezeichnet. Ein Bild für die Kältemischung (Becherglas mit Eis außen) ist als Erweiterung vorgemerkt.
