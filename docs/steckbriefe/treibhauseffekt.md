# Treibhauseffekt und Strahlungshaushalt (treibhauseffekt) – Physik, Ausbau

Klassenstufen: 8–13 · Niveau: Sek I (Bilanz, Schicht, Gase, Vergleich) und Oberstufe (CO₂-Antrieb, Rückkopplungen, Rechnungen)

Lernziele:
1. Die Strahlungsbilanz der Erde mit Solarkonstante, Faktor 1/4 und Albedo aufstellen und die Gleichgewichtstemperatur berechnen.
2. Erklären, warum eine für Sonnenlicht durchlässige, für Wärmestrahlung teilweise undurchlässige Schicht den Boden wärmer macht, und Energieflüsse an jeder Grenze bilanzieren.
3. Kurzwellige und langwellige Strahlung unterscheiden und wissen, welche Gase welche Bereiche aufnehmen.
4. Natürlichen und zusätzlichen Treibhauseffekt trennen; Strahlungsantrieb und Klimaempfindlichkeit als Modellgrößen verwenden.
5. Rückkopplungen als verstärkend oder dämpfend beschreiben und das Gewächshaus vom Treibhauseffekt abgrenzen.

Fehlvorstellungen (in der Simulation als Kasten „Oft gehört – genauer“ widerlegt):
- „Der Treibhauseffekt ist nur schlecht.“ → Ohne Lufthülle wäre das Modell bei −18,6 °C (Ansichten Bilanz und Schicht).
- „CO₂ reflektiert Wärme wie ein Spiegel.“ → Umschalter „Spiegel-Vorstellung“: Sie ergäbe rund 99 °C; die Schicht nimmt auf, wird selbst warm und strahlt nach oben und unten.
- „Das Ozonloch ist die Ursache.“ → Spektrum: Ozon nimmt vor allem UV auf; sein Anteil am Treibhauseffekt ist ein anderes Band bei 9,6 µm.
- „So wenig CO₂ kann nichts bewirken.“ → N₂ und O₂ (99 %) nehmen kaum Wärmestrahlung auf; über jedem Quadratmeter stehen rund 6,6 kg CO₂ (bei 420 ppm).
- „Das funktioniert wie ein Gewächshaus.“ → Das Gewächshaus bleibt vor allem warm, weil die warme Luft nicht wegströmen kann (Dach öffnen).

Modelle (alles in `model.ts`):
- S = 1361 W/m², Mittel S/4; T_eff = ((1−a)·S/(4σ))^¼.
- Eine Schicht: T_Boden = T_eff·(2/(2−ε))^¼, T_Schicht = T_Boden/2^¼.
- Spiegel (Gegenbeispiel): σT⁴ = (1−a)·S/(4(1−ε)).
- Antrieb ΔF = 5,35·ln(C/C₀) W/m² (Myhre u. a. 1998), ΔT = ECS·log₂(C/C₀), ECS 2,5/3/4 °C (IPCC AR6: wahrscheinlich 2,5–4, beste Schätzung 3).
- Rückkopplung: ΔT_n = ΔT₀ + f·ΔT_(n−1), Grenzwert ΔT₀/(1−f); Faktoren als gerundete Richtwerte aus AR6 (Entwurf).
- Planeten: Werte nach NASA Planetary Fact Sheet (gerundet).

Ansichten: bilanz (Sonne, 1/4, Albedo), schicht (Ein-Schicht-Modell mit Strahlungspaketen), gase (Spektrum und Absorptionsschema), co2 (zusätzlicher Effekt), rueck (Rückkopplungen), vergleich (Planeten und Gewächshaus), ueben (12 Aufgabenarten).

Interaktion: Regler; Antippen von Oberflächen, Gasen, Wellenlänge, Konzentration, Planeten, Antworten (alles auch per Tastatur).

Aufgaben: Grundniveau Mittelwert S/4, aufgenommene Strahlung, Gase, Aufnehmen statt Spiegeln, Ozon, Gewächshaus; erhöhtes Niveau Gleichgewichtstemperatur, Wien, Ein-Schicht-Modell, Antrieb, Erwärmung, Rückkopplung.

Prüfwerte (von Hand): 1361/4 = 340,25; 0,7·340,25 = 238,175 W/m²; T_eff = 254,6 K; ε = 0,78 → 288,1 K; ε = 1 → 302,8 K; ΔF(560) = 5,35·ln 2 = 3,708 W/m²; Wien 288 K → 10,06 µm; Venus 226,6 K, Mars 209,8 K, Mond 270 K.

Modellgrenzen (in Bild und Lernmaterial): globale Mittelwerte, eine Schicht, keine Konvektion, Verdunstung oder Wolkenschichten im Schichtmodell; Absorptionsbereiche stark vereinfacht; CO₂-Ansicht zeigt nur CO₂ im Endzustand und ist keine Vorhersage; Rückkopplungsfaktoren unsicher (besonders Wolken).

Abgrenzung: Wärmetransport (`waermetransport`), Spektrum (`em-spektrum`), Stromerzeugung (`energieversorgung`) werden verlinkt, nicht wiederholt.

Bilder: vorhandene Fotos (Erde, Sonne, Mond, Meereis, Wald, See, Schnee, Kohle und Öl, Trockeneis, Thermometer, Wärmebild u. a.) und neue Runde 135 (Gewächshaus, Venus, Mars, Wüste, Gletscher, Kuh, Reisfeld, Messstation, Wetterballon, Satellit, Sprudelflasche, Schneefeld, Titelbild).
- Vergleichsbilder nach dem Zusammenführen erneuert.
