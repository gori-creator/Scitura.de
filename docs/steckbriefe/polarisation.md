# Steckbrief: `polarisation` (Polarisation und Brechung im Wellenmodell)

## Mängelliste vor dem Ausbau (Ansichten bei 1280 px und 390 px angesehen)

1. Üben: fast die ganze Fläche leer, keine Fotos und Skizzen, nur acht Aufgabenarten, keine Niveaus, Antworten nicht antippbar.
2. Querwelle/Längswelle: Die Tiefenrichtung lag auf der Laufachse. Hinter einem um 90° gedrehten Spalt sah die Querwelle wie eine Längswelle aus.
3. LCD: Die Durchlassrichtung „waagerecht“ und die gedrehte Schwingung waren entlang des Lichtwegs gezeichnet, also längs statt quer.
4. Reflexion: „senkrecht schwingend“ war mehrdeutig (senkrecht zur Einfallsebene bedeutet hier waagerecht); Diagrammtitel lag auf der Kurve.
5. Keine Wertetabellen; keine Trennung von Amplitude und Intensität; nur ideale Filter.
6. Kein Vergleich Graufilter gegen Polfilter; die Vorstellung „nur dunkler“ wurde nicht widerlegt.
7. Huygens, Himmel, LCD, Kino ohne Diagramm zur gezeigten Größe.
8. Lernmaterial nannte „sechs Aufgabenarten“ (es waren acht).
9. `index.ts` mit 1583 Zeilen in einer Datei.

## Geändert (25.12.2026)

- In Module aufgeteilt (Ansichten `scene-*.ts`, Rechnung `model.ts`, Aufgaben `tasks.ts`, Skizzen, Ersatzgrafiken, Texte).
- Alle acht Ansichten und alle früheren Parameter bleiben; neu sind `gl` (Polfilter oder graue Brille), `dg` (Diagramm beim dritten Filter) und `real` (reale Folien).
- Jede Ansicht hat Diagramm mit aktuellem Punkt und Wertetabelle: Malus-Kurve (Intensität, Amplitude, reale Folie), Durchlass am Spalt, Reflexionsgrade mit Brewster-Winkel, Helligkeit über der LCD-Spannung, Polarisationsgrad des Himmels, Geisterbild über der Kopfneigung, Brechungswinkel.
- Querwelle und LCD neu gezeichnet: Schwingungsrichtungen liegen quer zum Lichtweg. Reflexion mit s (senkrecht zur Einfallsebene) und p (in der Einfallsebene).
- Üben: zwölf Aufgabenarten auf zwei Niveaus mit Skizze und Fotos, Antworten antippbar.
- Fotos: 19 vorhandene wiederverwendet, 11 neue bestellt (Runde 174), alle mit gezeichneter Ersatzgrafik.
- Lernmaterial DE und EN neu gefasst, Tests erweitert.

## Fehlvorstellungen, die sichtbar widerlegt werden

1. „Gekreuzte Filter bleiben dunkel, egal was dazwischen steht“: drittes Filter, 12,5 %.
2. „Ein Polfilter dunkelt nur ab wie eine Sonnenbrille“: Vergleich mit grauer Brille (Blendung zu übrigem Licht).
3. „Bei 45° kommt die halbe Amplitude durch“: Amplitude 70,7 %, Intensität 50 %.
4. „Schall lässt sich polarisieren“: Längswelle am Spalt bleibt bei 100 %.

## Modellannahmen und Richtwerte (fachlich bitte prüfen)

- Reale Folie k1 = 0,8 und k2 = 0,002: Beispielwerte, keine Herstellerangaben.
- LCD: Drehung nimmt linear mit der Spannung ab; echte Zellen haben eine Schwellenspannung.
- Himmel: Polarisationsgrad auf höchstens 0,75 begrenzt (Richtwert).
- Spiegelung: Licht vom Grund unpolarisiert angenommen; „Blendung“ und „übriges Licht“ sind jeweils auf „ohne Brille“ bezogen.
- Zirkulare 3D-Brillen ideal, ohne Restlicht.

## Offen

- Fotos der Runde 174.
- Die Länder-Zuordnungen sind unverändert.

## Prüfung (25.12.2026)
- Formeln, alle Aufgabenarten, Schwingungsrichtungen in den Zeichnungen und deutsches Lernmaterial nachgerechnet; alle Ansichten am Computer und Handy angesehen.
- Skizze bei „Lässt sich … polarisieren?“ zeigt die Wellenart nicht mehr.
- Offen: Filterwerte und Polarisationsgrad des Himmels sind Richtwerte; Tastaturbedienung und Screenreader.
