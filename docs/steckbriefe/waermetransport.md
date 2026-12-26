# Steckbrief `waermetransport` (Wärmeleitung, Wärmeströmung, Wärmestrahlung)

## Mängelliste vorher (Stand main, Bildschirmfotos am Rechner und bei 390 px)

- Leitung: Temperaturverlauf zu Beginn flach bzw. leer (mit reduzierter Bewegung dauerhaft), kein Vergleich, keine Tabelle.
- Strömung: nur ein Topf mit viel leerer Fläche, kein Diagramm, nur ein Pfeil nach oben, keine Rückströmung.
- Strahlung: ohne Umgebung und Aufnahme, keine Tabelle, Kurve läuft aus dem Diagramm.
- Wand: Richtung des Wärmestroms fehlt, keine Schichttabelle.
- Tee: Kurven zu Beginn kaum sichtbar, keine Tabelle.
- Kleidung: die Vorstellung „Decke macht warm“ wird nicht geprüft.
- Kollektor: nur Diagramm, keine Bilanz.
- Üben: große leere Fläche, nur Zahleneingabe (auch für 1/2/3), keine Skizzen oder Fotos, zehn Arten.
- `index.ts` mit 1693 Zeilen.

## Neu

- Module: `model.ts`, `tasks.ts`, `scene-*.ts`, `sketches.ts`, `common.ts`, `tiles.ts`, `drawings.ts`, `presets.ts`, `strings.ts`.
- Leitung: ein Stab, fünf Stäbe im Wettlauf, Anfassen (Kontakttemperatur).
- Strömung: Wassertopf (Heizung unten/oben, mit/ohne Schwerkraft), Zimmer, Küste (Tag/Nacht), Dichtekurve und Tabelle.
- Strahlung mit Umgebungstemperatur, Aufnahme und Netto-Leistung.
- Dämmung mit Schichttabelle, Abkühlen mit Zeittabelle, Eiswürfel im Wolltuch, Kollektorbilanz.
- Üben: zwölf Aufgabenarten auf zwei Niveaus mit Skizze und Fotos, Antworten zum Antippen.
- Alle früheren `mode`-Werte, Parameter und Beispiel-Kennungen bleiben gültig. Hinter `?mode=ueben&qn=…` stehen jetzt andere Aufgaben.

## Widerlegte Fehlvorstellungen

1. „Metall ist kälter als Holz im selben Raum“ (Anfassen: gleiche Temperatur, andere Kontakttemperatur).
2. „Eine Decke oder ein Pullover macht warm“ (Eis im Wolltuch schmilzt langsamer; Begriffsfrage).
3. „Kälte strömt herein“ (Wärmepfeile immer von warm nach kalt).
4. „Dunkle Flächen strahlen nicht, sie nehmen nur auf“ (Tabelle: abgestrahlt und netto je Oberfläche).
5. „Wärme steigt auf“ (Heizung von oben, ohne Schwerkraft: es steigt nur warmer, weniger dichter Stoff).

## Werte und Quellen (Richtwerte)

- Wasserdichte: IAPWS-IF97 über das Python-Paket `iapws`, auf 0,1 kg/m³ gerundet. Luftdichte: ideales Gas bei 1013 hPa.
- Wärmeleitfähigkeiten: bisherige Werte beibehalten und mit den Tabellen im Python-Paket `ht` bzw. mit `CoolProp` verglichen.

| Stoff | Simulation in W/(m·K) | Vergleichswert |
|---|---|---|
| Kupfer | 390 | 380 |
| Aluminium | 220 | 160 (Legierungen), reines Aluminium etwa 237 (Lehrbuchwert) |
| Eisen | 60 | 50 (Gusseisen, Stahl) |
| Glas | 1 | 1,0 |
| Ziegel | 0,8 | 0,78 (1760 kg/m³) |
| Holz | 0,13 | 0,13 bis 0,17 |
| Styropor | 0,035 | 0,0355 |
| Luft | 0,025 | 0,026 (20 °C) |

- Emissionsgrade 0,95 / 0,5 / 0,05, Wärmeeindringkoeffizient der Haut (1200), Wärmeübergang und Wolle beim Eiswürfel, U-Werte der Fenster, Abkühlkonstanten und Kollektorwerte: Richtwerte, nicht gegen eine offene Tabelle geprüft.

## Vereinfachungen

Kein seitlicher Verlust am Stab; Kontakttemperatur nur im ersten Augenblick; Strömung schematisch; Abkühlen mit festem k; Kollektor ohne Wärmegewinn aus wärmerer Luft (neu: der Wirkungsgrad bleibt damit höchstens bei den optischen Werten); Wand ohne Wärmebrücken.

## Prüfung (25.12.2026)
- Formeln, alle Aufgabenarten, Richtungen von Wärmestrom und Strömung und deutsches Lernmaterial nachgerechnet; Ansichten am Computer und Handy angesehen.
- Fotozeile am Computer vergrößert, Fotos waren angeschnitten.
- Offen: Materialwerte, Emissionsgrade, U-Werte und Kollektorwerte sind Richtwerte; Tastaturbedienung und Screenreader.
