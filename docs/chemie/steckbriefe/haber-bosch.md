# Haber-Bosch-Verfahren (haber-bosch) – Standard

Klassenstufen: 10–13 · Länder: Ammoniaksynthese als Beispiel für großtechnische Gleichgewichtsreaktionen in den meisten Ländern in der Oberstufe (`CHEMIE-UEBERSICHT.md`, Thema `haber-bosch`); Rechnungen mit K_p und Kreislauf meist erhöhtes Niveau · Niveau: gA (Bedingungen mit Le Chatelier begründen, Kompromiss, Katalysator, Kreislauf), eA (K_p aus ΔG, Stoffmengen und Wärme, Durchgänge)

## Lernziele
1. Die Bedingungen der Ammoniaksynthese (niedrige Temperatur, hoher Druck, Verhältnis 3 : 1) mit dem Prinzip von Le Chatelier begründen.
2. Den Kompromiss zwischen Lage des Gleichgewichts und Reaktionsgeschwindigkeit erklären und die technischen Bedingungen (400–500 °C, 150–300 bar) bewerten.
3. Die Rolle des Katalysators beschreiben: schnellere Einstellung, keine Verschiebung.
4. Den Kreislauf einer Anlage (Abtrennen, Rückführen, Ablassen) als Anwendung von Le Chatelier deuten und den Gesamtumsatz berechnen.
5. K_p aus ΔH und ΔS berechnen und die Druckabhängigkeit über K_p · p² begründen (eA).
6. Nutzen und Folgen des Verfahrens bewerten (Ernährung, Energie, CO₂).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Der Katalysator erhöht die Ausbeute.“** → Kompromiss-Ansicht: gestrichelte Gleichgewichtskurve bleibt beim Ausschalten gleich, nur die durchgezogene fällt auf null.
2. **„Man wählt die Bedingungen mit der besten Lage.“** → Kompromiss: bei 300 °C wären 68 % möglich, in 30 s entstehen nur 1,3 %.
3. **„Druck ändert K.“** → Lage-Ansicht: K_p in der Karte bleibt beim Druckregler gleich, der Anteil steigt.
4. **„Ein Überschuss Wasserstoff bringt mehr Ammoniak.“** → Verhältnisregler: Maximum bei 3 : 1.
5. **„Es reagiert alles auf einmal.“** → Anlage: Umsatz je Durchgang 44 %, erst der Kreislauf bringt über 95 %.

## Ebenen
- **Stoff:** Anlagenschema mit Verdichter, Reaktor (Katalysatorschichten), Kühler, flüssigem Ammoniak, Rückführung.
- **Teilchen:** Teilchenbild mit 40 Teilchen (N₂, H₂, NH₃, Inertgas) im Verhältnis der Gleichgewichtsmischung; bewegte Teilchen in den Leitungen.
- **Symbol:** NH₃-Anteil über ϑ für fünf Drücke, gestapelter Balken, K_p und ΔG in der Karte; Gleichgewicht und Anteil nach Verweilzeit über ϑ mit Optimum; Gesamtumsatz über Durchgängen mit Grenzwert.

Gekoppelt: Temperatur- und Druckregler ↔ Punkt auf der Kurve ↔ Balken ↔ Teilchenbild; Verweilzeit ↔ Optimum; Ablassen ↔ Grenzwert.

## Ansichten (mode)
1. **Lage des Gleichgewichts** (`lage`) – ϑ 200–700 °C, p 50–400 bar, H₂ : N₂ 1–5, Inertgas 0–20 %.
2. **Lage gegen Geschwindigkeit** (`kompromiss`) – p, Verweilzeit 5–120 s, Katalysator an/aus; Optimum markiert.
3. **Anlage und Kreislauf** (`anlage`) – bewegtes Schema; ϑ, p, Verweilzeit, abgelassenes Restgas 0–10 %; Gesamtumsatz über 12 Durchgängen.
4. **Üben** (`ueben`) – zwölf Aufgabenarten auf zwei Niveaus.

## Beispiele (presets)
Technische Bedingungen (Start), Kalt, Niedriger Druck, Inertgas, Kompromiss, Ohne Katalysator, Anlage mit Kreislauf, Viel Restgas ablassen, Üben.

## Aufgaben
- **Grundniveau:** Bedingungen (Auswahl); Druckerhöhung (Auswahl); Warum 450 °C (Auswahl); Katalysator (Auswahl); Warum Kreislauf (Auswahl); Verhältnis H₂ : N₂ (Auswahl).
- **Erhöhtes Niveau:** K_p bei ϑ; Masse NH₃ aus N₂; Masse H₂ für NH₃; Umsatz nach n Durchgängen; Wärme je Masse NH₃; Anteil bei doppeltem Druck.

## Prüfwerte
| Größe | Wert | Rechnung |
|---|---|---|
| ΔG(298 K) | −32,7 kJ/mol | ΔH − TΔS |
| Umkehrtemperatur | 463 K (190 °C) | ΔH/ΔS |
| K_p(450 °C) | 1,92 · 10⁻⁴ bar⁻² | e^(−ΔG/RT) |
| NH₃ bei 450 °C, 200 bar | 36,4 % | Gleichgewichtslöser, ideales Gas |
| NH₃ bei 200 °C / 400 °C, 200 bar | 86,9 % / 46,1 % | |
| NH₃ bei 450 °C, 100 / 300 bar | 25,2 % / 43,3 % | |
| H₂ : N₂ = 1 / 2 / 3 / 4 | 24,8 / 34,3 / 36,4 / 35,1 % | |
| 10 % Inertgas | 29,6 % | |
| Optimum bei 200 bar, 5 / 20 / 60 s | 555 / 489 / 444 °C | Modellkinetik, E_A = 100 kJ/mol |
| Wärme je t NH₃ | 2,70 GJ | 45,9 kJ/mol · 58 717 mol |
| Anlage 450 °C, 200 bar, 30 s, 2 % | je Durchgang 44 %, gesamt 97,5 % | ξ = 2x/(1+x), geometrische Reihe |

## Grenzen
ΔH und ΔS temperaturunabhängig, ideales Gas (Anteile bei 400–500 °C höher als gemessen); Modellkinetik mit Modell-Aktivierungsenergien; Austrittsanteil höher als in echten Anlagen; Kosten und Wasserstoffherstellung nicht gerechnet. Codeumfang unter der Standardmarke (siehe PR).
