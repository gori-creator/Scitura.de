# Wärmekraftmaschine und Wärmepumpe (`waermekraftmaschine`) – Schwerpunkt Physik

Klassenstufen: 8–13 · Niveau: Sek I (Energiefluss, Takte, Wärmepumpe im Alltag), Oberstufe (Kreisprozesse, Entropie)

## Lernziele
1. Energiefluss einer Wärmekraftmaschine bilanzieren: Q_h = W + Q_k, η = W/Q_h.
2. Den Höchstwirkungsgrad η_C = 1 − T_k/T_h mit Kelvin-Temperaturen berechnen und gegen wirkliche Werte abgrenzen.
3. Viertaktmotor und Stirling-Prozess am p-V-Diagramm verfolgen; Fläche = Arbeit.
4. Wärmepumpe und Kühlschrank als umgekehrten Lauf deuten: ε = Q_h/W, ε_K = Q_k/W.
5. (Oberstufe) Entropiebilanz ΔS = Q/T für beide Reservoire; ΔS ≥ 0.

## Fehlvorstellungen und wie die Simulation sie widerlegt
| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Ein perfekter Motor hätte 100 %.“ | Energiefluss: Regler über η_C ergibt „nicht möglich“; Zweiter Hauptsatz: perfekte Maschine hat ΔS < 0. |
| „In die Carnot-Formel gehören °C.“ | Energiefluss zeigt beide Rechnungen nebeneinander (mit °C falsch); Aufgabenart. |
| „Die Wärmepumpe erzeugt Energie.“ | Energiebalken Strom + Umweltwärme = Heizwärme. |
| „Offener Kühlschrank kühlt die Küche.“ | Kühlschrank-Ansicht mit Schalter „Tür offen“: netto Q_h − Q_k = W in den Raum. |
| „Abwärme ist nur schlechte Technik.“ | Zweiter Hauptsatz: auch die umkehrbare Maschine gibt Q_k = Q_h·T_k/T_h ab. |

## Modelle (`model.ts`)
- Kelvin: T = ϑ + 273,15.
- Energiefluss: W = η·Q_h, Q_k = Q_h − W; Flusserwärmung ΔT = Q_k/(ṁ·c), c = 4,19 kJ/(kg·K).
- Otto (idealisiert, Luft, κ = 1,4): 0 Ansaugen, 1 Verdichten (adiabatisch), 2 Zündung (isochor), 3 Arbeiten (adiabatisch), 4 Auslassventil öffnet (isochor), 5 Ausstoßen; Hubraum 0,5 L, p₁ = 1 bar, T₁ = 300 K. η = 1 − r^(1−κ). Kurbeltrieb mit sinusförmiger Kolbenbewegung (Näherung).
- Stirling (ideal, Alpha-Bauart mit zwei Kolben, ohne Totraum): isotherm – isochor – isotherm – isochor, Regenerator mit Güte g_R; η = R·ΔT·ln(v) / (R·T_h·ln(v) + (1 − g_R)·c_v·ΔT). Vergleich Carnot mit gleicher Wärmeaufnahme.
- Wärmepumpe/Kühlschrank: ideal ε = T_h/(T_h − T_k), ε_K = T_k/(T_h − T_k); wirklich = Gütegrad · ideal. Temperaturen der Reservoire (nicht des Kältemittels).
- Entropie: ΔS_heiß = −Q_h/T_h, ΔS_kalt = +Q_k/T_k.
- Heizen: Endenergie = Nutzwärme / Wirkungsgrad bzw. Jahresarbeitszahl; Primärenergie = Endenergie · Primärenergiefaktor (Annahme, einstellbar).

## Ansichten
1. Energiefluss (Sankey, Beispiele Kraftwerk, Auto, Dampfmaschine, Fluss, Fernwärme)
2. Viertaktmotor (Kolben, Ventile, Zündung, p-V)
3. Stirling-Prozess (zwei Kolben, Regenerator, p-V, Carnot-Vergleich)
4. Wärmepumpe und Kühlschrank
5. Zweiter Hauptsatz (Entropiebilanz, Film rückwärts)
6. Heizen im Vergleich
7. Üben

## Aufgaben
Grundniveau: Energiebilanz, Wirkungsgrad, Takte, Leistungszahl, Umweltwärme, Kühlschrank offen.
Erhöht: Carnot in Kelvin, Otto-Wirkungsgrad, ideale Leistungszahl, Entropie, Fernwärme/Flusserwärmung, zweiter Hauptsatz.

## Prüfwerte (von Hand)
- Kraftwerk 540 °C/30 °C: η_C = 1 − 303,15/813,15 = 62,7 %.
- Otto r = 10, κ = 1,4: η = 1 − 10^(−0,4) = 60,2 %; T₂ = 753,6 K; Q_zu = 833 J bei ΔT = 1800 K.
- Stirling 600 K/300 K, v = 2, n = 0,01 mol: Q_iso = 34,6 J, W = 17,3 J, η = 50 %; ohne Regenerator Zusatzwärme 62,4 J → η = 17,8 %.
- Wärmepumpe 35 °C/5 °C: ε_ideal = 308,15/30 = 10,27; Gütegrad 45 % → 4,62.
- Entropie 1000 J von 500 K auf 250 K: ΔS = +2 J/K.

## Modellgrenzen
Ideales Gas, keine Reibung, keine Verluste in den Kreisprozessen, sofortige Zündung, keine Toträume, Kältemittel nicht als Stoff gerechnet; Richtwerte wirklicher Maschinen sind gerundete Größenordnungen (Entwurf).

## Abgrenzung
Gasgesetze → `gasgesetze`; Kraftwerke und Strommix → `energieversorgung`; Leistung und Wirkungsgrad allgemein → `leistung`.

## Bilder
Vorhandene Fotos (Kraftwerke, Kühlturm, Turbine, Auto, Kühlschrank, Haus, Herd …) und neue aus Runde 136; alle mit gezeichneter Ersatzgrafik.
