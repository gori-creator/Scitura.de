# Katalyse (katalyse) – Standard

Klassenstufen: 9–13. Qualitativ ab Klasse 9 (Katalysator senkt die Aktivierungsenergie, wird nicht verbraucht), vertieft in der Oberstufe (homogene, heterogene und enzymatische Katalyse, Gleichgewicht).
Länder: 14 für `katalyse` (Übersicht `docs/lehrplaene/CHEMIE-UEBERSICHT.md`): homogen und heterogen in fast allen Oberstufen (BY C12, BE/BB 3.2.4, HB Q 1.3, HE Q3.1, NI Q.1.3/Q.2.1, NW EF.2.2/Q.2.2/Q.3.4, RP 7.2, SL A.3, TH 4.1.3.1), Enzyme in BY (C11, C13), BE/BB und SL; „Katalysator beschleunigt die Gleichgewichtseinstellung“ in HE, SH, NI; Sek. I in ST (K2) und NW (IF8.4).
Niveau:
- Grundniveau bzw. Sek. I: Katalysator beschleunigt, wird nicht verbraucht, senkt die Aktivierungsenergie; Zersetzung von Wasserstoffperoxid; Autoabgaskatalysator
- Oberstufe: anderer Reaktionsweg mit Zwischenstufe, homogene und heterogene Katalyse, Enzyme (Temperatur- und pH-Optimum), Katalysator im Gleichgewicht
- Erhöhtes Niveau bzw. LK: Beschleunigungsfaktor über die Arrhenius-Gleichung, Michaelis-Menten-Kinetik, Hemmung, Katalysatorgift, Anspringtemperatur

Abgrenzung:
- Aktivierungsenergie, Stoßtheorie, Energieverteilung und Arrhenius-Auswertung: Nr. 23 (`aktivierungsenergie`).
- Gleichgewicht und MWG: Nr. 19 (`gleichgewicht`); hier nur, dass der Katalysator die Lage nicht ändert.
- Haber-Bosch-Verfahren: Nr. 21 (`haber-bosch`).
- Brennstoffzelle (Platin als Elektrokatalysator): Nr. 29.

## Lernziele

1. An der Zersetzung von Wasserstoffperoxid zeigen, dass ein Katalysator die Reaktion beschleunigt, ohne verbraucht zu werden, und dass die Produktmenge gleich bleibt.
2. Am Energiediagramm erklären: Der Katalysator eröffnet einen anderen Reaktionsweg mit kleinerer Aktivierungsenergie; Δ_rH bleibt gleich.
3. Homogene, heterogene und enzymatische Katalyse unterscheiden und je ein Beispiel auf Teilchenebene beschreiben (Iodid mit Zwischenstufe IO⁻, Adsorption am Platin, Enzym-Substrat-Komplex).
4. Begründen, warum ein Katalysator die Lage eines Gleichgewichts nicht ändert, es aber schneller einstellt.
5. (eA) Den Beschleunigungsfaktor aus der Senkung von E_A berechnen; Enzymkinetik nach Michaelis-Menten, Temperatur- und pH-Optimum, Hemmung und Katalysatorgift deuten.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Der Katalysator wird bei der Reaktion verbraucht.“** Braunstein wird vor und nach dem Versuch gewogen (gleiche Masse); eine zweite Portion Wasserstoffperoxid zersetzt sich genauso schnell.
2. **„Der Katalysator nimmt an der Reaktion nicht teil.“** Bei Iodid entsteht die Zwischenstufe IO⁻, am Platin werden die Teilchen adsorbiert; der Katalysator wird am Ende zurückgebildet.
3. **„Mit Katalysator entsteht mehr Produkt.“** Das Endvolumen an Sauerstoff ist mit jedem Katalysator gleich (53,0 mL); nur die Zeit ändert sich.
4. **„Der Katalysator liefert Energie oder ändert die Reaktionsenthalpie.“** Im Energiediagramm bleiben Edukte und Produkte auf derselben Höhe; nur der Berg wird niedriger.
5. **„Ein Katalysator verschiebt das Gleichgewicht.“** Hin- und Rückreaktion werden um denselben Faktor schneller; die Kurven laufen schneller zur selben Gleichgewichtslage.
6. **„Enzyme arbeiten umso schneller, je wärmer es ist.“** Oberhalb des Optimums werden die Enzyme zerstört (denaturiert); die Geschwindigkeit fällt steil ab.

## Ebenen (alle drei, gekoppelt)

- **Stoff:**
  - Erlenmeyerkolben mit Wasserstoffperoxid und Kolbenprober; Zugabe von Braunstein, Kaliumiodid-Lösung, Kartoffelstück (Katalase) oder nichts; Gasbläschen, Glimmspanprobe.
  - Waage für den Braunstein vor und nach dem Versuch.
  - Abgaskatalysator mit Wabenkörper (Schnitt), Anspringtemperatur.
- **Teilchen:**
  - Teilchen-Zoom im Kolben: H₂O₂-Moleküle zerfallen, O₂ entsteht; bei Iodid Zwischenstufe IO⁻.
  - Oberfläche des Platins: Adsorption von CO und O, Reaktion zu CO₂, Desorption, besetzte und freie Plätze, vergiftete Plätze.
  - Enzym mit aktivem Zentrum und Substrat (Schlüssel-Schloss), Enzym-Substrat-Komplex, denaturiertes Enzym.
- **Symbol:**
  - Reaktionsgleichungen mit Bilanz, Teilschritte mit Zwischenstufe, Δ_rH aus Bildungsenthalpien
  - Energiediagramm mit und ohne Katalysator, Beschleunigungsfaktor
  - V-t-Diagramm, Umsatz-Temperatur-Kurve, c-t-Diagramm im Gleichgewicht, v-[S]- und v-T-Diagramm der Enzyme

## Ansichten (mode)

- **Versuch** (`versuch`):
  - 5 mL Wasserstoffperoxid (3 %) im Kolben, Kolbenprober; Katalysator: keiner, Braunstein (heterogen), Kaliumiodid (homogen), Kartoffel (Katalase, enzymatisch); Menge des Katalysators, Temperatur.
  - V-t-Kurve mit Vergleichskurve, Endvolumen, Halbwertszeit; „noch einmal H₂O₂ zugeben“; Waage für Braunstein vorher/nachher; Glimmspanprobe.
  - Modell: erste Ordnung in H₂O₂, k = k_kat · Menge bzw. Arrhenius ohne Katalysator.
- **Energie** (`energie`):
  - Energiediagramm mit und ohne Katalysator (Kern `drawEnergyDiagram` mit `catalyzed`), Beispiele: H₂O₂ mit Iodid (zwei Teilschritte über IO⁻), H₂O₂ mit Katalase, CO-Oxidation am Platin, Ester mit H⁺.
  - Beschleunigungsfaktor e^(ΔE_A/RT) bei wählbarer Temperatur, Energieverteilung mit beiden E_A-Linien; Rückreaktion ebenso schneller.
- **Oberfläche** (`oberflaeche`):
  - Heterogene Katalyse am Platin: Teilchenbild der Oberfläche mit Adsorption, Reaktion, Desorption; Anteil vergifteter Plätze (Blei), Zahl der Plätze (Zerteilung).
  - Umsatz von CO im Abgaskatalysator gegen die Temperatur mit und ohne Katalysator (Anspringtemperatur).
- **Enzym** (`enzym`):
  - Enzym und Substrat als Teilchenbild (Schlüssel-Schloss), Geschwindigkeit gegen Substratkonzentration (Michaelis-Menten), gegen Temperatur (Optimum) und gegen pH.
  - eA: kompetitive Hemmung, K_M und v_max ablesen.
- **Gleichgewicht** (`gleichgewicht`):
  - Veresterung Ethanol + Essigsäure ⇌ Ethylacetat + Wasser (K = 4) mit und ohne Säure als Katalysator: c-t-Diagramm, Hin- und Rückgeschwindigkeit, gleiche Gleichgewichtslage (2/3 mol Ester aus je 1 mol).
- **Üben** (`ueben`): 12 Aufgaben in zwei Niveaus.

## Interaktion

- Versuch: Katalysator, Menge, Temperatur; Start, noch einmal zugeben, zurück; Vergleich mit einem zweiten Katalysator.
- Energie: Beispielreaktion, Temperatur, Zahlen ein/aus.
- Oberfläche: Temperatur, Anteil vergifteter Plätze, Zahl der Plätze; Ablauf starten.
- Enzym: Substratkonzentration, Temperatur, pH, Hemmstoff ein/aus.
- Gleichgewicht: mit/ohne Katalysator, Zeit.
- Einstieg (ohne eA-Teile) und vertieft.

## Beispiele (presets)

1. Braunstein: Wasserstoffperoxid zersetzt sich schnell
2. Ohne Katalysator: fast nichts
3. Katalysator wird nicht verbraucht (zweite Portion)
4. Kartoffel: Katalase
5. Iodid: anderer Weg über eine Zwischenstufe
6. Energiediagramm mit und ohne Katalysator
7. Abgaskatalysator: Anspringtemperatur
8. Katalysatorgift Blei
9. Enzym: Temperaturoptimum
10. Michaelis-Menten
11. Gleichgewicht: schneller, aber nicht mehr Ester

## Aufgaben

**Grundniveau (6):**
1. Was macht ein Katalysator? (beschleunigt, nicht verbraucht, Produktmenge gleich)
2. Energiediagramm mit und ohne Katalysator lesen (E_A, E_A,kat, Δ_rH)
3. Sauerstoffvolumen aus 5 mL Wasserstoffperoxid (3 %)
4. Homogen, heterogen oder enzymatisch?
5. Δ_rH der Zersetzung von Wasserstoffperoxid aus Bildungsenthalpien
6. Warum hilft es nicht, ein Enzym immer weiter zu erwärmen?

**Erhöhtes Niveau (6):**
7. Beschleunigungsfaktor aus der Senkung von E_A
8. Senkung von E_A aus dem Beschleunigungsfaktor
9. Teilschritte addieren: Iodid als Katalysator, Zwischenstufe benennen
10. Gleichgewicht mit Katalysator: Esterausbeute bei K = 4
11. Michaelis-Menten: v bei gegebener Substratkonzentration
12. Katalysatorgift: Umsatz bei vergifteten Plätzen

## Prüfwerte (von Hand gerechnet)

1. **Sauerstoff aus 5 mL H₂O₂ (3 %, ρ ≈ 1,0 g/mL):** m = 0,15 g, n(H₂O₂) = 0,15 / 34,01 = 4,41 mmol, n(O₂) = 2,205 mmol, V = 2,205 mmol · 24,04 L/mol = **53,0 mL** (20 °C, 1013 hPa).
2. **Δ_rH (2 H₂O₂(l) → 2 H₂O(l) + O₂):** 2 · (−285,8) − 2 · (−187,8) = **−196,0 kJ/mol**.
3. **Beschleunigungsfaktor** f = e^(ΔE_A/(RT)):
   - Iodid (75 → 56 kJ/mol) bei 20 °C: e^(19 000 / (8,314 · 293,15)) = e^7,80 = **2,4 · 10³**
   - Katalase (75 → 23 kJ/mol) bei 20 °C: e^(52 000 / 2437,2) = e^21,34 = **1,9 · 10⁹**
4. **Abgas:** 2 CO + O₂ → 2 CO₂: 2 · (−393,5 + 110,5) = **−566,0 kJ/mol**; 2 NO + 2 CO → N₂ + 2 CO₂: 2 · (−393,5) − 2 · (−110,5) − 2 · 91,3 = **−748,6 kJ/mol**.
5. **Ester-Gleichgewicht, K = 4, je 1 mol Edukte:** x² / (1 − x)² = 4 → x / (1 − x) = 2 → x = **2/3 mol** Ester, mit und ohne Katalysator.
6. **Michaelis-Menten:** v = v_max · [S] / (K_M + [S]); bei [S] = K_M genau v_max/2, bei [S] = 3 K_M **0,75 v_max**.

## Verwendete Kern-Bausteine und Tabellenwerte

- Energie: `reactionEnergetics` (Δ_rH aus der Tabelle; H₂O₂(l), H₂O(l), CO, CO₂, NO, N₂ vorhanden), `drawEnergyDiagram` (mit `catalyzed`), `profileEnergy`, `validProfile`, `diagramActivationEnergy`
- Kinetik: `arrhenius`, `arrheniusFactor`, `fractionAbove`, `integrate`/`rk4Step` (Gleichgewicht A + B ⇌ C + D)
- Gleichungen: `parseEquation`/`checkBalance`, `molarMass`, `GAS_CONSTANT`
- Zeichnen: `drawErlenmeyer`/`drawGasSyringe` o. ä. aus `glassware.ts` (prüfen), `drawSphere`, `atomColor`, `drawArrowHead`
- Wiederverwendet aus Nr. 22/23 (eigener Ordner, kopiert): `common.ts`, `scene-quiz.ts`, Kolbenprober aus Nr. 22.
- Keine Kern-Erweiterung geplant.

## Modellgrenzen, die genannt werden

- Aktivierungsenergien der H₂O₂-Zersetzung (75 ohne, 56 mit Iodid, 23 mit Katalase kJ/mol) sind gerundete Lehrbuchwerte; für Braunstein und Platin gibt es keinen einheitlichen Wert, im Modell steht ein Modellwert. Geschwindigkeitskonstanten sind Modellwerte, damit der Versuch in Sekunden bis Minuten abläuft.
- Wärme der Reaktion und Schaumbildung bleiben unberücksichtigt; die Temperatur ist fest.
- Oberfläche: Langmuir-Bild mit gleichwertigen Plätzen; der Abgaskatalysator als einfacher Rohrreaktor mit fester Verweilzeit.
- Enzym: Michaelis-Menten, Denaturierung als Zwei-Zustands-Modell, pH-Kurve als Glockenkurve; Werte für die Katalase sind Modellwerte.
- Gleichgewicht: K = 4 für die Veresterung (Lehrbuchwert); Geschwindigkeitskonstanten Modellwerte.

## Bilder

| Schlüssel | Datei | Größe | deckend/transparent | Herkunft | was gezeichnet darüberliegt |
|---|---|---|---|---|---|
| `syringe` | `src/assets/sims/katalyse/kolbenprober.webp` | 1024 × 256 | transparent | gleiches Bild wie `reaktionsgeschwindigkeit/kolbenprober.webp`; hierher kopieren | Gasfüllung, Kolben, Stange, Skala |
| `balance` | `src/assets/sims/katalyse/digitalwaage.webp` | 512 × 256 | transparent | gleiches Bild wie `reaktionsgeschwindigkeit/digitalwaage.webp`; hierher kopieren | Anzeige |
| Titelbild | `src/assets/sims/katalyse/titelbild.webp` | 1200 × 630 | deckend | neu | – |

Ohne Fotos zeichnet die Simulation alle Geräte selbst (Ersatzgrafik). Gezeichnet bleiben immer: Kolben und Inhalt, Gasbläschen, Glimmspan, Katalysator im Kolben, Wabenkörper, Teilchen, Oberflächen, Enzyme und alle Diagramme.
