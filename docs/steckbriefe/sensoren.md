# Sensoren: Temperatur, Licht und mehr messen (sensoren)

Klassenstufen: 7–10 · Niveau: Grund- und erhöhtes Niveau in der Übung

## Lernziele
- Die Messkette Größe, Sensor, Signal, Auswertung, Aktor an Alltagsgeräten benennen (Einstieg ohne Formeln).
- Kennlinien von Heißleiter, Platinfühler und Fotowiderstand lesen und vergleichen.
- Spannungen im unbelasteten und belasteten Spannungsteiler berechnen.
- Schaltschwelle und Hysterese erklären.
- Ultraschall (Laufzeit), Dehnungsmessstreifen und Impulsgeber verstehen.
- Genauigkeit, Auflösung und Empfindlichkeit unterscheiden; mit einer Ausgleichsgeraden kalibrieren.

## Fehlvorstellungen und Widerlegung in der Simulation
1. „Der Sensor schaltet selbst.“ → Signalkette: Entschieden wird in der Auswertung.
2. „Die Kennlinie des Heißleiters ist eine Gerade.“ → Gerade zum Vergleich, bei 50 °C 17,2 statt 3,6 kΩ.
3. „Eine Last ändert die Spannung nicht.“ → belasteter Teiler mit zweiter Kurve.
4. „Eine Schaltschwelle genügt.“ → Ausgang flattert, mit zwei Schwellen nicht.
5. „Der Abstand ist c mal t.“ und „Schall ist immer gleich schnell.“ → Weg hin und zurück, Fehler bei kalter Luft.
6. „Viele Nachkommastellen heißt genau.“ → fester Messfehler bei 1-mV-Stufe.

## Modelle (alle vereinfacht, in Simulation und Lernmaterial genannt)
- NTC: Beta-Formel mit R₂₅ = 10 kΩ, B = 3950 K (Beispielwerte). PT100: DIN EN IEC 60751 (Callendar-Van-Dusen).
- LDR: R = 10 kΩ·(E/10 lx)^(−0,7), Richtwerte (Entwurf).
- Spannungsteiler ohne Leitungswiderstände, Quelle ideal.
- Schalten: vorgegebener Verlauf, feste Störung, keine Rückwirkung der Heizung.
- Ultraschall: c = 331,3·√(1 + ϑ/273,15) m/s in trockener Luft.
- DMS: k = 2, R = 120 Ω (in Aufgaben auch 350 Ω).
- Messen: feste „Zufalls“-Abweichungen, Spannungsteiler mit NTC.

## Ansichten (mode)
sensor, kennlinie, teiler, schalten, mehr, messen, ueben (12 Aufgabenarten, zwei Niveaus).

## Prüfwerte (von Hand)
- NTC: 33,62 kΩ (0 °C), 10,00 kΩ (25 °C), 3,59 kΩ (50 °C), 2,49 kΩ (60 °C), 0,70 kΩ (100 °C).
- PT100: 100,00 Ω (0 °C), 138,51 Ω (100 °C); −50 °C: 80,31 Ω.
- LDR: 10 lx → 10 kΩ, 1000 lx → 0,40 kΩ.
- Teiler 5 V, 60 °C, 10 kΩ unten: 4,00 V; Last 1 kΩ, gleiche Widerstände: 0,42 V.
- c: 343,2 m/s (20 °C), 318,9 m/s (−20 °C).
- DMS: 120 Ω, 1000 µm/m → ΔR = 0,240 Ω, ΔU ≈ 2,50 mV.
- Tacho: 2,10 m in 0,42 s → 18 km/h.

## Schaltzeichen
Widerstand als Rechteck (deutsche Norm). NTC/PTC: Schrägstrich mit Knick, ϑ, Pfeile gegen- bzw. gleichsinnig. PT100: Schrägstrich ohne Knick, ϑ, gleichsinnige Pfeile. LDR: zwei Pfeile auf das Rechteck.

## Bilder
33 übernommene Fotos aus anderen Simulationen, 14 neue plus Titelbild in Runde 154.

## Verwandte Simulationen
ohmsches-gesetz, reihe-parallel, einfacher-stromkreis, diode-transistor, induktion, kondensator, photoeffekt, waermeausdehnung, messunsicherheit.

Offen vor der Freigabe: LDR-Richtwerte und Darstellung des PT100-Schaltzeichens fachlich bestätigen.
