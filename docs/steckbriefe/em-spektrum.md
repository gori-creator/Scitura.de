# Steckbrief: `em-spektrum` (Elektromagnetisches Spektrum, Dipol und Modulation)

Ausbau Dezember 2026. Ordner `src/simulations/physik/em-spektrum`.

## Mängelliste vorher

- Ein Modul mit über 1200 Zeilen, Geräte fast nur gezeichnet, nur sieben Fotos.
- Spektrum-Ansicht ohne Wertetabelle und Vergleich; keine Aussage dazu, was durch welchen Stoff geht.
- Fehlvorstellungen kaum angesprochen.
- Nur sechs Aufgabenarten, ohne Niveaus.
- Lernmaterial: UV-Schäden unterhalb der Ionisationsgrenze nicht erklärt, keine Verlinkungen.

## Was geändert wurde

- In Module geteilt (je Ansicht eine Datei), gemeinsame Zeichenhilfen.
- Neue Ansicht `wirkung`: sieben Strahlungen, sechs Stoffe, Energie je Photon, Abschirmung.
- Spektrum mit Tabelle aller Bereiche und markiertem Ionisationsgebiet; Dipol mit E- und B-Feld und Längen; Modulation mit Empfänger und Störung; Laufzeit mit logarithmischen Balken; Geräte mit Fotos zum Antippen.
- Zwölf Aufgabenarten auf zwei Niveaus mit Skizze und Foto.
- Alle alten Parameter und Beispiel-Kennungen bleiben; neu sind `st`, `str`, `hind` und `mode=wirkung`. Geteilte Links mit `qn` zeigen nun unter Umständen eine andere Aufgabe (zwölf statt sechs Arten).

## Widerlegte Fehlvorstellungen

„Radiowellen sind Schall“, „Gammastrahlung ist schneller als Funk“, „Jede Strahlung ist radioaktiv oder gefährlich“, „Die Welle braucht ein Medium“, „Handystrahlung ionisiert“, „Glas lässt alles durch“.

## Fachliche Festlegungen (Richtwerte, bitte bei Gelegenheit prüfen)

- Ionisationsgrenze: etwa 10 eV (Bereich 8 bis 12 eV, stoffabhängig).
- Schwächungskoeffizienten µ (60 keV und 662 keV) in `effects.ts`: gerundet, aus dem Gedächtnis nach den NIST-Tabellen, nicht gegen die Quelle geprüft (Entwurf).
- Die Stufen „kaum / teilweise / größtenteils“ für Funk bis UV sind qualitativ.
- Verkürzungsfaktor des Dipols 0,95.
- AM und FM sind mit relativen Einheiten stark vereinfacht; die FM-Bandbreite ist die Carson-Faustformel.

## Bilder

Neue Fotos: Runde 181 in `docs/BILDER-WUNSCHLISTE.md`; bis dahin gezeichnete Ersatzgrafiken. Übrige Fotos vorhanden oder übernommen.

## Prüfung (25.12.2026)
- Formeln, alle zwölf Aufgabenarten, Schwächungskoeffizienten (gegen bekannte Werte, nicht gegen die Tabelle selbst) und deutsches Lernmaterial durchgesehen; Ansichten am Computer und Handy angesehen.
- Berichtigt: Skizze zur Laufzeit zeigte Hin- und Rückweg statt Hinweg; Gammaquelle war das Zählrohr, jetzt Schulstrahler (Runde 181, Nr. 10); Größenvergleich bei 1 pm; „hunderttausendfach“ statt „millionenfach“ bei Mikrowellen; überlappende Strahlen am Handy.
- Offen: qualitative Durchlässigkeit für Funk bis UV und Schwächungskoeffizienten sind Richtwerte; Tastaturbedienung und Screenreader.
