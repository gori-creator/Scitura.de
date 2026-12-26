# Elektromagnetischer Schwingkreis und Selbstinduktion (schwingkreis) – Ausbau

Klassenstufen: 11–13 · Niveau: GK und LK (Sek II) · Fach: Physik, Schwingungen und Wellen

## Mängelliste der früheren Fassung (25.12.2026, am Computer und bei 390 px angesehen)
1. Diagramme für U_C und I sehr flach (je etwa 90 px), Zahlen lagen auf Achsen und Gitter; die Energiekarte hatte viel Leerraum.
2. Üben: nur sechs Aufgabenarten ohne Niveaus, die Formel stand im Aufgabentext, keine Fotos, über die Hälfte der Fläche leer.
3. Aperiodischer Grenzfall (R = 7070 Ω) wurde als „schwach gedämpft“ mit T_d ≈ 51 s gemeldet.
4. Spule: Beim Öffnen der Ansicht leuchteten beide Lampen bei „Schalter offen“ ohne Erklärung; Lampenschrift lag auf den Leitungen.
5. Rückkopplung: ohne Widerstand (Grundeinstellung) leeres Diagramm und zwei Balken mit 0 %; „nachgeliefert“ galt auch beim Aufschaukeln als gleich dem Verlust.
6. Radio: Ergebnisse waren auch in Aufgabenlinks mit `_hide=1` im Bild sichtbar.
7. Federpendel sehr klein, ohne Werte; nur ein Foto in der ganzen Simulation.
8. Schaltbild: Beschriftungen und Ladungszeichen überdeckten die Leitung.

## Was geändert wurde
- Sieben Ansichten: Schwingkreis (U und I, Energie, Thomson), Dämpfung (neu), Federpendel, Spule schalten, Radio, Rückkopplung, Üben.
- Zwölf Aufgabenarten auf zwei Niveaus mit Fotos; Lösung erst nach zwei Versuchen, bei `_hide=1` nie.
- Frühere Parameter-Schlüssel, Adresse und Beispiel-Kennungen bleiben. Neu: `bild`, `tp`, `sw`, `tz`, `ps`. Aufgabennummern (`qn`) ergeben jetzt andere Aufgaben.
- Grenzfall: R auf 0,1 % bei 2·√(L/C).

## Lernziele
- Energiependeln zwischen elektrischem und magnetischem Feld beschreiben, Thomson-Gleichung anwenden.
- Schwingfall, aperiodischen Grenzfall und Kriechfall unterscheiden.
- Schwingkreis und Federpendel einander zuordnen.
- Selbstinduktion beim Ein- und Ausschalten erklären, Zeitkonstante berechnen.
- Resonanz und Trennschärfe sowie Rückkopplung erläutern.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. „Ist der Kondensator leer, fließt kein Strom.“ Schwingkreis: Bei U_C ≈ 0 meldet die Ansicht den größten Strom.
2. „Mehr Widerstand lässt die Schwingung immer schneller verschwinden.“ Dämpfung: Im Kriechfall steigt die Abklingzeit mit R.
3. „Beim Ausschalten ist der Strom sofort null.“ Spule: Er läuft durch beide Lampen weiter, Lampe 2 rückwärts.
4. „Die Ladespannung ändert die Periodendauer.“ Aufgabenart Verhältnisse; die Thomson-Ansicht enthält U₀ nicht.

## Prüfwerte (von Hand)
- L = 500 H, C = 40 µF: T ≈ 0,889 s, f ≈ 1,13 Hz, R_c ≈ 7,07 kΩ.
- U₀ = 10 V: E = 2,00 mJ, I_max ≈ 2,83 mA.
- R = 1000 Ω: δ = 1,00 1/s, erster Gegenausschlag 64 %.
- Spule: L = 500 H, R = 100 Ω: τ = 5 s (Ausschalten 2,5 s), W = 2,5 J bei 100 mA.
- Radio: L = 200 µH, C = 127 pF, R = 20 Ω: f₀ ≈ 999 kHz, Q ≈ 62,7, Δf ≈ 15,9 kHz.
- Federpendel: m = 0,5 kg, D = m/(LC) = 25 N/m.

## Modelle und Grenzen (Vereinfachungen)
- Ideale Bauteile, Reihenschaltung, keine Abstrahlung; L = 100 bis 1000 H ist idealisiert.
- Lampen als feste Widerstände.
- Aufschaukeln mit Verstärker: vereinfachte logistische Hüllkurve, kein Schaltungsmodell (Entwurf).
- Vergleichspendel: Masse 0,5 kg und 0,5 cm Auslenkung je Volt sind frei gewählte Maßstäbe.

## Abgrenzung
Zeigerdiagramme und Blindwiderstände (`wechselstrom`), Pohlsches Rad (`resonanz`) und Frequenzbereiche (`em-spektrum`) werden nur verlinkt.

## Bilder
17 übernommene Fotos, 9 neue und das Titelbild in Runde 168, `quarz` und `transistor` schon bestellt; alle mit gezeichneter Ersatzgrafik.
