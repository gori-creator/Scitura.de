# Nervenzelle: Ruhe- und Aktionspotenzial (aktionspotenzial) – Biologie Nr. 11, Entwurf

Klassenstufen: 11–13 (geschätzt) · Voraussetzung: Membran, Diffusion, elektrische Spannung.

**Kern:** Membran, Kanäle und Ionen kommen aus `src/sim-core/bio/` (Leitung). Vor dem Bau prüfen, was dort vorhanden ist; Fehlendes als eigener kleiner PR oder im eigenen Ordner.

## Lernziele

1. Das Ruhepotenzial aus ungleicher Ionenverteilung und unterschiedlicher Durchlässigkeit erklären.
2. Die Phasen des Aktionspotenzials den Kanalzuständen zuordnen.
3. Schwelle, Alles-oder-nichts-Regel und Refraktärzeit am Versuch zeigen.
4. Erklären, wie die Reizstärke verschlüsselt wird: durch die Häufigkeit, nicht durch die Höhe.
5. Kontinuierliche und saltatorische Erregungsleitung vergleichen.

## Vereinbarungen

- Rechnung nach Hodgkin und Huxley (1952) mit den üblichen Werten (g_Na 120, g_K 36, g_L 0,3 mS/cm²; E_Na 50, E_K −77, E_L −54,4 mV; Ruhe −65 mV). Tempofaktor 3 für etwa 16 °C.
- Ionen außen/innen in mmol/L (Säugerzelle, Richtwerte): K⁺ 5/140, Na⁺ 145/12, Cl⁻ 110/10. Ruhepotenzial-Ansicht mit der Goldman-Gleichung, P_K : P_Na : P_Cl = 1 : 0,04 : 0,45, 37 °C.
- Beide Ansichten nennen ihr Modell, weil die Zahlen leicht verschieden sind (−67 und −65 mV).
- Ionenfarben sind Modellfarben. Während eines Aktionspotenzials strömt nur ein sehr kleiner Teil der Ionen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Starker Reiz, höheres Aktionspotenzial. | Reiz verdoppeln: gleiche Höhe, bei Dauerreiz mehr Aktionspotenziale. |
| Die Natrium-Kalium-Pumpe macht die Repolarisation. | Pumpe abschalten: Das Aktionspotenzial läuft trotzdem ab; die Konzentrationen ändern sich kaum. |
| Beim Aktionspotenzial gleichen sich die Konzentrationen aus. | Zähler zeigt den winzigen Anteil der geflossenen Ionen. |
| Das Signal „springt“ durch die Myelinscheide. | Zwischen den Schnürringen breitet sich die Spannung schnell aus, neu aufgebaut wird sie am Ring. |

## Ansichten

1. **Ruhepotenzial** (`mode=ruhe`; `kA`, `naA`, `pna`): Membran mit Kanälen und Pumpe, Konzentrationen einstellen, Spannung ablesen.
2. **Aktionspotenzial** (`ap`; `t`, `reiz`): Kurve und Kanalzustände gekoppelt, Schritt für Schritt oder als Film.
3. **Schwelle** (`schwelle`; `reiz`): unter- und überschwellige Reize übereinander.
4. **Refraktärzeit** (`refrak`; `ab`, `r2`): zwei Reize mit einstellbarem Abstand.
5. **Reizstärke** (`code`; `reiz`): Dauerreiz, Häufigkeit gegen Stärke.
6. **Erregungsleitung** (`leit`; `my`, `d`): Axon mit und ohne Myelin im Wettlauf.
7. **Üben** (`ueben`): 12 Aufgaben, zwei Niveaus.

## Prüfwerte

- Nernst bei 37 °C: K⁺ −89,1 mV, Na⁺ +66,6 mV. Goldman in Ruhe: −67,3 mV.
- Reiz 0,5 ms (Tempofaktor 3): 14 µA/cm² bleibt unterschwellig (Spitze −57 mV), 16 µA/cm² löst aus (Spitze +27 mV); 30 µA/cm² → +34 mV, also fast gleich hoch.
- Zweiter Reiz nach einem Reiz von 40: mit 30 erst ab 5 ms Abstand wieder eine Antwort, mit 60 schon ab 3 ms, bei 2 ms auch mit 120 keine.
- Tiefster Wert der Nachhyperpolarisation: etwa −76 mV.
- Strecke 1 m: 1 s bei 1 m/s, 8,3 ms bei 120 m/s.

## Grenzen

Das Modell stammt vom Riesenaxon des Tintenfischs. Andere Nervenzellen haben weitere Kanäle. Die Reizstärke ist eine Stromdichte im Modell, kein Alltagswert.

## Bilder

Runde 205 (3 Bilder und Titelbild). Membran, Kanäle und Axon zeichnet die Simulation.
