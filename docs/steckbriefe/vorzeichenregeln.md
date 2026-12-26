# Steckbrief: Vorzeichenregeln (vorzeichenregeln)

Mathematik, Klasse 5–8. Ausbau der veröffentlichten Fassung auf das Niveau der Informatik-Simulationen. Titel, id und Adresse bleiben.

## Mängelliste vor dem Ausbau (alle Ansichten bei 1280 und 390 px angesehen)

1. Addieren und Subtrahieren mit Vorzeichen fehlten; Rechenzeichen und Vorzeichen waren nirgends getrennt erklärt.
2. Aufgabenlinks mit `_hide=1` verrieten die Lösung in der Zeichnung (Ergebnis, Sprünge, Vorzeichentabelle, Karten).
3. Kaum Fotos (nur das Thermometer, nicht am Handy); in fast allen Ansichten große leere Flächen.
4. Üben nur Kopfrechnen in einer Art je Zahlentyp, ohne Niveaus und Lösungsweg.
5. Alltag nur Temperatur; der Hinweistext nannte feste Zahlen, auch wenn die Regler anders standen.

## Ansichten (mode)

1. Zahlenstrahl (`strahl`): Sprünge und Gegenzahl.
2. Muster fortsetzen (`muster`): Begründung für minus mal minus.
3. Schuldenmodell (`schulden`).
4. Plättchen (`plaettchen`, neu): Addieren und Subtrahieren mit Nullpaaren, Rechen- und Vorzeichen beschriftet.
5. Dividieren (`teilen`).
6. Einmaleins-Tafel (`tafel`): Felder antippbar.
7. Viele Faktoren und Potenzen (`viele`), mit −2⁴ gegen (−2)⁴.
8. Alltag: Änderung mal Zeit (`alltag`, neu `sz` = temp, tauch, lift, konto).
9. Punkt vor Strich (`punkt`).
10. Klammern auflösen (`klammer`).
11. Üben (`ueben`): 12 Aufgabenarten in zwei Niveaus.

Mehr als die im Auftrag genannten 5–7 Ansichten: Die vorhandenen Werte von `mode` stehen in geteilten Links und bleiben.

## Üben

Grundniveau: Vorzeichen bestimmen, Addieren/Subtrahieren, Multiplizieren/Dividieren, Temperaturänderung, Rechen- oder Vorzeichen, Höhe über und unter dem Meer. Erhöht: Guthaben und Schulden, fehlende Zahl, Punkt vor Strich, Klammer auflösen, Potenzen und viele Faktoren, Welche Aussage stimmt. Die Art hängt an der Nummer (Nr. 1–12, dann von vorn). Lösung nach richtiger Antwort oder dem zweiten Versuch.

Geteilte Links: `dq` und `da` bleiben gültig; hinter einer Nummer steht jetzt eine andere Aufgabe als vorher.

## Fehlvorstellungen, die sichtbar widerlegt werden

- „Minus mal minus ist plus“ gelte auch beim Addieren: (−3) + (−4) = −7 (Plättchen).
- „Subtrahieren macht immer kleiner“: (+2) − (−4) = 6 (Plättchen, Üben).
- „−3² ist dasselbe wie (−3)²“ (Viele Faktoren, Üben).
- „Zwei Minuszeichen im Term ergeben immer plus“ (Üben).

## Modellannahmen und Grenzen

Alltagssituationen sind erfunden und rechnen mit gleichmäßiger Änderung (im Hinweistext und im Lernmaterial genannt). Aufzug: ein Zeitschritt sind 10 s.

## Prüfung der Rechnungen

`tests/vorzeichenregeln.test.ts`: alle 999 Aufgaben werden mit einem eigenen kleinen Rechner bzw. aus den Zahlen der Frage nachgerechnet; Plättchenmodell für alle Paare von −9 bis 9.

## Offen

- Neue Fotos: Runde 167, noch nicht geliefert (Ersatzgrafiken).
- Länder-Zuordnungen unverändert.
