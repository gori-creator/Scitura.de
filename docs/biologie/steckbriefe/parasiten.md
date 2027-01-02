# Parasiten und ihre Wirte (parasiten) – Biologie Nr. 73, gebaut 02.01.2027

Klassenstufen: 6–10, Auslese beim Kuckuck als Vertiefung · Voraussetzung: `nahrungsnetz`. Verweise: `raeuber-beute`, `wald` (Baum und Pilz), `stickstoffkreislauf` (Knöllchen).

## Lernziele

1. Parasit, Wirt und Zwischenwirt unterscheiden.
2. Den Entwicklungskreis des Rinderbandwurms lesen.
3. Angepasstheiten von Parasiten mit ihrer Lebensweise verbinden.
4. Parasitismus, Symbiose und Räuber-Beute-Beziehung abgrenzen.
5. Erklären, wie Hygiene einen Kreislauf unterbricht.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Parasiten töten ihren Wirt. | „Wem nützt es?“ und „Stimmt das?“: Meist schaden sie, der Wirt lebt weiter. |
| Läuse bekommt nur, wer sich nicht wäscht. | Aufgabenart „Stimmt das?“: Sie wandern von Haar zu Haar. |
| Zecken fallen von Bäumen. | „Zecke“: Sie sitzen in Gras und Gebüsch und werden abgestreift. |
| Die Mistel lebt ganz vom Baum. | „Mistel“: Grüne Blätter, eigene Fotosynthese. |

## Ansichten (`mode`)

1. **Bandwurm** (`band`; `s` Station 0–3, `stopp` 0–4): Mensch, Weide, Rind, Fleisch im Kreis, in der Lupe die Form des Bandwurms. Vier Stellen zum Sperren: Toilette, sauberes Futter, Fleischkontrolle, Durchgaren.
2. **Zecke** (`zecke`; `stufe` 0–3, `hoehe` cm, `tier` 0–3): Zecke am Halm ziehen; Maus, Amsel, Hund, Reh streifen sie je nach Höhe ab.
3. **Mistel** (`mistel`; `art` Mistel oder Schuppenwurz, `licht`): Schnitt mit Saugwurzel, Holz und Bast; Wasser, eigener Zucker, Zucker vom Wirt.
4. **Kuckuck** (`kuckuck`; `aehn` Ähnlichkeit am Anfang, `wirt`, `gen` 0–40): Nest mit fünf Eiern, 20 Nester, Ähnlichkeit über Generationen; Teichrohrsänger und Heckenbraunelle.
5. **Wem nützt es?** (`bezieh`; `ding`, `zu`): zwölf Paare zu Parasitismus, Symbiose, Räuber und Beute.
6. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 02.01.2027):

- Rinderbandwurm: Mensch Endwirt, Rind Zwischenwirt; 4 bis 12 m; täglich 4 bis 9 Glieder mit je etwa 100 000 Eiern (Bayerisches LGL). Fleischkontrolle sucht Finnen. Der Mensch steckt sich mit nicht durchgegartem Fleisch an (LGL), gründliches Garen beugt vor (MSD Manual). Keine Gartemperatur nennen, nicht belegt.
- Gemeiner Holzbock: Ei, Larve, Nymphe, erwachsenes Tier; jede Stufe braucht einen Wirt (ECDC). Larven haben sechs Beine (Lehrbuchwissen). FSME kann gleich beim Stich übertragen werden, dagegen gibt es eine Impfung, gegen Borreliose nicht. Stundenangaben bei Borreliose widersprechen sich (12 oder 16), daher weglassen.
- Mistel: entzieht Wasser und Mineralstoffe, betreibt Fotosynthese; meist kein dauerhafter Schaden, starker Befall schwächt (NABU).
- Kuckuck: meist 9 bis 12 Eier, je Nest eines; über 100 Wirtsarten bekannt, etwa 30 regelmäßig; das Junge schiebt Eier hinaus (NABU, LWF).

**Rechnung Bandwurm:** 6 Glieder · 100 000 = 600 000 Eier am Tag.

**Modell Kuckuck:** Wirt entfernt mit Wahrscheinlichkeit p = 0,8 · (1 − Ähnlichkeit). Probe Ähnlichkeit 0,25: 60 %; 0,75: 20 %. Heckenbraunelle 0,05 statt 0,8. Je Generation wird eine Verteilung der Ähnlichkeit (am Anfang binomial um den gewählten Wert) mit (1 − p) gewichtet, dazu kleine Abweichungen (je 5 % zum Nachbarwert). Gewählte Werte. Dass die Eier bei der Heckenbraunelle nicht angepasst sind, steht in einem Fachartikel (Springer, 10.1007/BF01642995).

**Noch zu prüfen:** Größen der Zeckenstufen (0,5, 1,2 und 3 mm) und größte Höhen am Halm (30, 80, 120 cm), Rückenhöhen der Tiere (6, 18, 50, 75 cm), Zucker der Mistel vom Wirt („wenig“), Farben der gezeichneten Eier, Schuppenwurz als Vollparasit auf Baumwurzeln, die auch Zucker aus dem Holz aufnimmt, Anteil entfernter Eier. Richtwerte oder Lehrbuchwissen ohne nachgeschlagene Quelle.

## Grenzen und Ton

Ekel nicht ausspielen, keine Bilder befallener Menschen. Läuse sind kein Zeichen mangelnder Sauberkeit. Keine Anleitung zu Behandlung oder Impfung; bei Stich oder Verdacht „Erwachsene und Arztpraxis fragen“. Parasiten und Kuckuck handeln nicht böse. Fuchs- und Schweinebandwurm nur als Hinweis, der Kreislauf ist dort anders.

## Bilder

Eingebaut: 20 Fotos in `src/assets/sims/parasiten` (Liste in `docs/BILDER.md`). Der Bandwurm im Kreislauf ist gezeichnet, weil die Glieder im Foto `bandwurm` überall gleich breit sind. Im Foto `kuckucksnest` ist das fremde Ei übertrieben groß, es steht nur bei einer Aufgabe; das Nest der Ansicht ist gezeichnet. Ersatz für beide ist in P63 bestellt, weitere Wünsche in Runde 260. Das Titelbild (P62) zeigt ein **Schwein** statt eines Rinds: vor dem Einbau ersetzen.
