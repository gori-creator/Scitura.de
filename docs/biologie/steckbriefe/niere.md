# Niere und Haut (niere) – Biologie Nr. 61, gebaut 02.01.2027

Klassenstufen: 7–8, Zuckerschwelle als Vertiefung · Voraussetzung: `herz-kreislauf`. Verweise: `osmose`, `blut`, `blutzucker`, `stress-hormone`, `sinne` (Tastsinn).

## Lernziele

1. Lage und Bau der Niere beschreiben: Rinde, Mark, Nierenbecken.
2. Filtern und Zurückholen im Nephron als zwei Schritte erklären.
3. Harnmenge und Farbe mit Trinken und Schwitzen in Beziehung setzen.
4. Das Prinzip der Dialyse erklären.
5. Die Haut als Organ mit Schichten und mehreren Aufgaben beschreiben.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Die Niere siebt nur Schadstoffe heraus. | „Filtern“: Auch Wasser, Zucker und Salz gehen durch. |
| Fast alles Gefilterte wird Harn. | „Zurückholen“: Von 180 L bleiben etwa 1,5 L. |
| Getrunkenes fließt vom Magen direkt zur Blase. | Der Weg führt immer über das Blut. |
| Schwitzen reinigt den Körper. | „Haut“: Schweiß ist fast nur Wasser mit Salz und kühlt. |

## Ansichten (`mode`)

1. **Filtern** (`filter`; `teil` Teil der Niere, `s` Stoff, `tipp` sechs Tipps j/n): Nummern am Nierenmodell antippen; für sechs Stoffe vorher tippen, ob sie durchpassen, danach wandern sie in der Lupe. Einen Regler für den Blutdruck gibt es nicht: Die Niere hält die Filtermenge in einem weiten Bereich selbst fast gleich.
2. **Zurückholen** (`nephron`; `ort` 0–100 %, `g` Blutzucker 80–350 mg/dL): Tropfen durch das Kanälchen ziehen oder fünf Abschnitte weitergehen; vier Balken zeigen Wasser, Zucker, Salz und Harnstoff.
3. **Trinken und Schwitzen** (`bilanz`; `tr` 0,5–4 L, `sw` 0–2 L): Gläser, Hautfoto und Harnbecher mit Füllhöhe und Farbtiefe, dazu Balken für Aufnahme und Abgabe.
4. **Dialyse** (`dialyse`; `t` 0–5 h, `frisch`, `an` läuft): Gerät, Membran in der Lupe, Verlauf des Harnstoffs mit Vergleichskurve.
5. **Haut** (`haut`; `haut` Teil, `ta` 5–40 °C, `luft` 20–100 %): Schnitt mit sieben Nummern; Gefäße, Schweiß, Dampf und Haar ändern sich.
6. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Etwa 1 Million Filterkörperchen je Niere, 170 bis 180 L Primärharn und 1,5 bis 2 L Harn am Tag, rund 99 % zurückgeholt (Amboss, wissen.de, DocCheck).
- Nierenschwelle für Glucose etwa 180 mg/dL, Angaben 150 bis 200 (Altmeyers, DocCheck).
- Wasser am Tag in L: Getränke 1,44, Nahrung 0,875, im Körper gebildet 0,335; ab: Harn 1,44, Haut 0,55, Lunge 0,5, Stuhl 0,16 (DGE nach DocCheck). Mindestens etwa 0,7 L Harn (Uni Trier).
- Hämodialyse meist dreimal in der Woche, 3 bis 5 Stunden (MSD Manual). Haut 1,5 bis 2 m², zwei bis vier Millionen Schweißdrüsen (Spektrum, AOK).

**Lehrbuchwissen, noch zu prüfen:** Harnstoff wird etwa zur Hälfte zurückgeholt; Eiweiße und Blutzellen bleiben im Blut.

**Modell Zucker:** Ausscheidung = 1,25 dL/min · (Blutzucker − 180), darunter 0. Probe 180: 0; 250: 87,5 mg/min.

**Modell Wasserbilanz:** Harn = Trinken − Schweiß, mindestens 0,7 L (Nahrung gleicht die übrigen Verluste aus). Probe 1,44 und 0: 1,44 L; 3 und 1: 2 L; 1,5 und 1: 0,7 L, es fehlen 0,2 L.

**Modell Dialyse:** Harnstoff = 100 % · e^(−0,25 · t) mit frischer Flüssigkeit. Probe 1 h: 77,9 %; 4 h: 36,8 %. Ohne Wechsel Ausgleich bei V_Körper/(V_Körper + V_Spül): 40 L und 10 L: 80 %.

**Rechnung Kühlung:** 0,5 L Schweiß, der ganz verdunstet: 0,5 kg · 2430 kJ/kg = 1215 kJ.

**Noch zu prüfen:** Anteile am Ende der fünf Abschnitte (Wasser 35, 20, 20, 10 und 0,8 %; Salz 35, 35, 10, 5 und 1 %) sind gerundetes Lehrbuchwissen. Annahmen im Modell: Hautdurchblutung, Schweißmenge (ab 26 °C, bis 1 L/h) und verdunsteter Anteil (1,1 minus relative Feuchte), Farbtiefe des Harns. Das Hormon (ADH) wird nur erwähnt.

## Grenzen und Ton

Keine Empfehlung, wie viel man trinken soll, keine Deutung der eigenen Harnfarbe. Dialyse ruhig und sachlich, Betroffene leben mit ihr Alltag. Hautfarben vielfältig zeigen und nicht bewerten.

## Bilder

Eingebaut: 8 Fotos in `src/assets/sims/niere` (Liste in `docs/BILDER.md`). Filterwand, Kanälchen, Membran und Hautschnitt sind gezeichnet. Füllhöhe und Farbe im Harnbecher verändert die Simulation im Foto. Nachbestellt in Runde 247. Titelbild bestellt (P61).
