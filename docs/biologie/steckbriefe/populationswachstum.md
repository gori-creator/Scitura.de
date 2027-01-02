# Populationen wachsen (populationswachstum) – Biologie Nr. 57, gebaut (02.01.2027)

Klassenstufen: 10–13 · Verweise: `raeuber-beute`, `oekologische-nische` (Konkurrenz im Kulturgefäß), Mathematik `wachstumsmodelle`, `exponentielles-wachstum`, Informatik `systemdynamik`.

**Abgrenzung:** Die Funktionen und ihre Rechenregeln stehen in der Mathematik. Hier stehen Geburten, Todesfälle, Umwelt und Nutzung im Mittelpunkt.

## Lernziele

1. Exponentielles und begrenztes Wachstum an Lebewesen unterscheiden.
2. Die Kapazität als Gleichgewicht von Geburten- und Sterberate deuten.
3. Dichteabhängige und dichteunabhängige Faktoren zuordnen.
4. r- und K-Strategie als Enden einer Reihe beschreiben, nicht als Schubladen.
5. Erklären, warum ein mittlerer Bestand den größten dauerhaften Fang erlaubt.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Die Kapazität ist eine feste Zahl. | „Geburten und Todesfälle“: Mehr Futter verschiebt den Schnittpunkt. |
| An der Kapazität wird niemand mehr geboren. | Geburten und Todesfälle sind gleich groß, nicht null. |
| Tiere begrenzen ihre Zahl zum Wohl der Art. | „Rentiere“: Die Herde wächst über das Futter hinaus. |
| Je mehr Fische im Meer, desto größer der dauerhafte Fang. | „Fischen“: Am größten ist er beim halben Bestand. |

## Ansichten (`mode`)

1. **Der Teich wird grün** (`teich`; `t` Tage, `d` Verdopplungszeit 1–4, `tipp`): Fahne auf den Tipp ziehen, Tage laufen lassen; am Anfang ist 1/1024 bedeckt, voll nach zehn Verdopplungen.
2. **Geburten und Todesfälle** (`raten`; `n`, `b0` Futter, `d0` Gefahr): Punkt ziehen oder ein Jahr und zehn Jahre weiter; Wiese mit Kaninchen, Kapazität als Schnittpunkt der Geraden.
3. **Was trifft wen?** (`faktor`; `fk`, `los`, `sag`): fünf Faktoren (Kälte, Seuche, Revierkampf, Hochwasser, Futtermangel) wirken zugleich auf eine dünn und eine dicht besiedelte Wiese; danach als dichteabhängig oder unabhängig zuordnen.
4. **Viele oder wenige Junge** (`strat`; `j` Zahl, `pfl` Pflege 0–10): Feldmaus, Elefant oder frei einstellen; Überlebenskurve und Zahl der Jungen, die erwachsen werden.
5. **Fischen** (`fang`; `q` Fang, `log` bisherige Fänge, `blick` Verlauf oder Zuwachs): 30 Jahre, Bestand nur als Schätzung, der wirkliche Bestand erst am Ende.
6. **Rentiere auf der Insel** (`insel`; `jahr`, `tr` Tipp, `auf`): Zählungen bis 1963, Tipp für 1966 ziehen, aufdecken.
7. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Rentiere einer Insel im Beringmeer: 29 (1944), 1350 (1957), 6000 (1963), 42 (1966); Zusammenbruch im Winter 1963/64 (Rangifer 2005, USGS). Ursache: Nahrung knapp und harter Winter; Anteil beider umstritten.
- Kabeljau im Nordwestatlantik: Laicherbestand 1992 bei etwa 1 % des früheren Höchstwerts, Fangstopp (Canadian Encyclopedia).
- Feldmaus: Tragzeit etwa 21 Tage, 5 bis 8 Junge (NABU). Elefant: 22 Monate Tragzeit, meist ein Junges, Junge erst ab etwa 12 Jahren (wissenschaft.de).
- Wasserlinsen: Verdopplung in 2 bis 3 Tagen unter günstigen Bedingungen (Gartenjournal, schwache Quelle).

Rechnung Rentiere: 1944 bis 1963 im Mittel r = ln(6000/29)/19 = 0,281 je Jahr, Verdopplung in 2,5 Jahren.

**Modell Raten:** Geburten 0,6 − 0,0004 · N, Todesfälle 0,1 + 0,0006 · N je Tier und Jahr. Gleich bei N = 500, also r = 0,5 und K = 500. Probe Start 10: N(10) = 375,9; 250 nach 7,78 Jahren.

**Modell Fang:** N' = N + 0,4 · N · (1 − N/1000) − H. Größter dauerhafter Fang r · K/4 = 100 bei N = 500. Probe H = 64: Bestand geht auf 800; H = 110 ab N = 1000: im 40. Jahr leer.

**Modell Überleben:** 100 · e^(−3 · x^s) mit s = 10^(−0,5 + 0,12 · Pflege), x Anteil der Lebenszeit; erwachsen bei x = 0,3. Feldmaus: Pflege 2, 30 Junge, 6,4 erwachsen. Elefant: Pflege 10, 5 Junge, 5,0 erwachsen.

**Noch zu prüfen (Annahmen im Modell):** Verluste der fünf Faktoren (Kälte 30/30, Seuche 10/60, Revier 10/40, Hochwasser 50/50, Futter 0/50 %), Zahl der Jungen in einem Leben (30 und 5), Form der Überlebenskurven, Unsicherheit der Fischzählung (20 %), Abnahme der Flechten.

## Grenzen und Ton

Nicht auf Menschen übertragen: keine Aussage zu „Überbevölkerung“. Modellwerte ersetzen keine Bestandsschätzung; Altersaufbau, Beifang und Klima fehlen. r/K ist ein vereinfachtes Schema.

## Bilder

Eingebaut: 7 Fotos in `src/assets/sims/populationswachstum` (Liste in `docs/BILDER.md`). Teich, Wiese, Meer und Insel zeichnet die Simulation. Nachbestellt in Runde 243. Titelbild bestellt (P61).
