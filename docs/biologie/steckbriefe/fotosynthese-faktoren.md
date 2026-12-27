# Fotosynthese: Licht, CO₂ und Temperatur (fotosynthese-faktoren) – Biologie Nr. 4, Entwurf

Klassenstufen: 7–12 (geschätzt) · Voraussetzung: Wortgleichung der Fotosynthese.

**Abgrenzung:** `zellatmung-fotosynthese` (Chemie) erklärt Stoffkreislauf und Gleichung. Hier geht es nur darum, wovon die Geschwindigkeit abhängt. Verweise in beide Richtungen.

## Lernziele

1. Aus einer Messreihe ablesen, wie Licht, CO₂ und Temperatur die Fotosynthese beeinflussen.
2. Den begrenzenden Faktor bestimmen und begründen, warum ein anderer Faktor dann wenig bringt.
3. Brutto- und Nettofotosynthese unterscheiden, den Lichtkompensationspunkt deuten.
4. Sonnen- und Schattenblätter vergleichen.

## Vereinbarungen

- Einheiten: Licht als Photonenstromdichte in µmol/(m²·s), CO₂ in ppm, Stoffwechsel als CO₂-Aufnahme in µmol/(m²·s). Für Klasse 7–8 ein Schalter „einfach“ mit Worten (schwach, mittel, stark) und Bläschen je Minute.
- Netto = Brutto − Zellatmung. Brutto = `P_max · (1 − e^(−0,05 · I / P_max))`; P_max hängt von CO₂ und Temperatur ab.
- Sonnenblatt: P_max 25, Atmung 1,5. Schattenblatt: P_max 8, Atmung 0,3 (typische Größenordnung, bei 25 °C und 420 ppm).
- CO₂: `(C − 50) / (C + 300)`, auf 420 ppm bezogen; CO₂-Kompensationspunkt 50 ppm (Richtwert für C3-Pflanzen).
- Temperatur: Optimumkurve mit Höchstwert bei etwa 25 °C, null bei 0 °C und 42 °C (Modell); die Atmung verdoppelt sich je 10 °C.
- Wasserpest: Die Lichtstärke sinkt mit dem Quadrat des Abstands der Lampe.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Pflanzen atmen nur nachts. | Die Atmung läuft in jeder Einstellung weiter; bei Licht wird sie nur überdeckt. |
| Mehr Licht hilft immer. | Ab der Sättigung bleibt die Kurve flach, dann begrenzt CO₂ oder Temperatur. |
| Am Kompensationspunkt findet keine Fotosynthese statt. | Beide Pfeile sind gleich groß, nicht null. |
| Pflanzen bekommen ihre Masse aus dem Boden. | Die Aufnahme von CO₂ wird gemessen; der Boden liefert nur Wasser und Mineralstoffe. |

## Ansichten

1. **Versuch Wasserpest** (`mode=versuch`; `ab`, `lf`): Lampe verschieben, Bläschen zählen, Messreihe eintragen.
2. **Licht** (`licht`; `I`, `blatt`): Lichtkurve mit Kompensationspunkt und Sättigung, Sonnen- und Schattenblatt.
3. **CO₂** (`co2`; `C`, `I`): zwei Kurven bei schwachem und starkem Licht.
4. **Temperatur** (`temp`; `T`, `I`): Optimumkurve, Atmung dazu.
5. **Was begrenzt?** (`grenz`; `I`, `C`, `T`): drei Regler, Anzeige, welcher Faktor gerade am meisten bremst (Wert, dessen Erhöhung am meisten bringt).
6. **Gewächshaus** (`haus`; `I`, `C`, `T`): Ertrag gegen Aufwand für Licht, CO₂ und Heizung.
7. **Üben** (`ueben`): 12 Aufgaben, zwei Niveaus.

## Prüfwerte

- Lichtkompensationspunkt: Sonnenblatt 30,9, Schattenblatt 6,1 µmol/(m²·s).
- Netto bei I = 50: Sonnenblatt 0,88, Schattenblatt 1,85. Bei I = 1000: 20,1 und 7,7. Die Kurven kreuzen sich.
- I = 1000: 200 ppm → 12,6; 420 ppm → 20,1; 1000 ppm → 25,3. Bei I = 50 bringt CO₂ kaum etwas: 0,80 → 0,91.
- I = 1000, 420 ppm: 10 °C → 11,5; 25 °C → 20,1; 35 °C → 13,0; 40 °C → 1,6.
- Lampe von 20 cm auf 40 cm: ein Viertel des Lichts.

## Grenzen

Modell für ein einzelnes C3-Blatt. Spaltöffnungen, Wassermangel, Lichthemmung und C4-Pflanzen kommen nicht vor. Bläschenzahl ist nur ein grobes Maß für Sauerstoff.

## Bilder

Runde 203 (5 Bilder und Titelbild). Kopien: `wasserpest`, `labortisch`, `staender` (aus `zellatmung-fotosynthese`), `thermometer`, `stoppuhr` (aus `systemdynamik`).
