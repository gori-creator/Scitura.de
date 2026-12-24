# Solarzelle: Kennlinie, Schatten, Ertrag (solarzelle) – Schwerpunkt

Klassenstufen: 8–11 · Länder: alle 16 (Zuordnung in `src/curriculum/lehrplaene/`, Entwurf) · Niveau: Sek I, Einführungsphase

Lernziele: Leistung am Arbeitspunkt als P = U · I; Kurzschluss und Leerlauf liefern keine Leistung; MPP und Füllfaktor; Einfluss von Licht und Wärme; Reihe, parallel, Schatten und Bypassdiode; Neigung und Sonnenstand; kWp, kWh, Eigenverbrauch und Autarkie.

Fehlvorstellungen und wie die Simulation sie widerlegt:

1. Bei Kurzschluss liefert die Zelle am meisten: Belastung „Kurzschluss“ zeigt P = 0.
2. Doppeltes Licht gibt doppelte Spannung: Diagramm „Licht“ (I_K linear, U_L fast flach).
3. Heißer ist besser: Diagramm „Temperatur“, Beispiel „Heißer ist besser?“.
4. Ein bisschen Schatten schadet wenig: Ansicht „Schatten“ ohne Bypassdioden.
5. Neigen hilft auch unter Wolken: Beispiel „Bedeckter Himmel“.
6. kWp ist die Leistung rund um die Uhr: Tagesgang und Jahresbilanz in kWh.

Modelle (`model.ts`): ideale Diode je Zelle (J_SC 40 mA/cm², U_L 0,680 V, −2 mV/K), wie in `halbleiter-solarzelle`; Schulmodul 6 × 20 cm², Dachmodul 60 × 300 cm²; Bypass 0,5 V, drei Gruppen je Modul; Sonnenstand nach Cooper, Luftmasse nach Kasten und Young, Direktstrahlung nach Meinel, diffuses Licht isotrop; Ertrag aus Monatssummen mit drei Modelltagen.

Ansichten: Kennlinie (Last ändern), größte Leistung (vier Diagramme), Reihe und parallel, Schatten, Neigung (Tag abspielen), Ertrag (Tag, Jahr, Neigung), Üben.

Interaktion: Regler, Knöpfe auf der Zeichenfläche (auch per Tastatur), „Widerstand für größte Leistung“, „Tag abspielen“, Prüfen und nächste Aufgabe.

Aufgaben: Grundniveau Leistung, Belastung, Energie, Reihe/parallel, Licht, Begriffe und Sicherheit; erhöhtes Niveau Füllfaktor/Temperatur, Wirkungsgrad, Kosinusgesetz, MPP-Widerstand, Schatten, Eigenverbrauch/Autarkie.

Prüfwerte: Schulmodul 4,08 V, 0,800 A, MPP 3,59 V und 0,767 A (2,75 W), FF 0,84; Dachmodul 412,9 W bei 25 °C, rund 351 W bei 65 °C; Sonnenhöhe mittags bei 50°: 63,4° (21. Juni), 16,6° (21. Dezember).

Modellgrenzen (in Simulation und Lernmaterial genannt): keine inneren Widerstände, keine Erwärmung oder Durchbruch verschatteter Zellen, Wetter, Lastprofil und Preise als Richtwerte, Speicher ohne Leistungsgrenze, Bereitschaftsverbrauch und Alterung nicht enthalten.

Zur fachlichen Prüfung (Entwurf): Monatseinstrahlung und Diffusanteile, Modelltage, Lastprofil, Performance Ratio 0,83, angenommene Preise, Schwelle 60 V Gleichspannung für den Warnhinweis, Wechselrichtergrenze als Auswahl ohne Rechtsaussage, Lehrplanzuordnungen.

Datenschutz und Daten: alle Werte im Code, keine externen Quellen zur Laufzeit.

Bilder: 21 aus anderen Simulationen übernommen, 13 neue in Runde 156, Titelbild offen; Schaltzeichen, Kurven, Module und Zahlen sind gezeichnet (`tiles.ts`, `docs/BILDER.md`).
