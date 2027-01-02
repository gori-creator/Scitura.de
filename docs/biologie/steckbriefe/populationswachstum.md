# Populationen wachsen (populationswachstum) – Biologie Nr. 57, Entwurf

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

1. **Der Teich wird grün** (`teich`; `t` Tage, `d` Verdopplungszeit): Wasserlinsen vermehren sich; vorher tippen, wann der Teich halb voll ist.
2. **Geburten und Todesfälle** (`raten`; `b0`, `d0`, `n`): zwei Geraden über der Dichte ziehen, Kaninchenwiese daneben; am Schnittpunkt bleibt die Zahl stehen.
3. **Was trifft wen?** (`faktor`; `fk`, `dichte` dünn/dicht): Kälte, Seuche, Revierkampf, Hochwasser auf zwei gleich große Wiesen loslassen; Anteil der Verluste vergleichen.
4. **Viele oder wenige Junge** (`strat`; `art` feldmaus/elefant): 100 Neugeborene, Lebenslauf als Überlebenskurve, Schieber „Pflege“ und „Zahl der Jungen“.
5. **Fischen** (`fang`; `q` Fangquote, `jahr`): als Fischereirat jedes Jahr die Menge festlegen, 30 Jahre, Bestand nur als ungenaue Schätzung sichtbar.
6. **Rentiere auf der Insel** (`insel`; `jahr` 1944–1966): Zählungen eintragen, Kurve fortsetzen, erst danach die echte Zahl aufdecken.
7. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Rentiere einer Insel im Beringmeer: 29 (1944), 1350 (1957), 6000 (1963), 42 (1966); Zusammenbruch im Winter 1963/64 (Rangifer 2005, USGS). Ursache: Nahrung knapp und harter Winter; Anteil beider umstritten.
- Kabeljau im Nordwestatlantik: Laicherbestand 1992 bei etwa 1 % des früheren Höchstwerts, Fangstopp (Canadian Encyclopedia).
- Feldmaus: Tragzeit etwa 21 Tage, 5 bis 8 Junge (NABU). Elefant: 22 Monate Tragzeit, meist ein Junges, Junge erst ab etwa 12 Jahren (wissenschaft.de).
- Wasserlinsen: Verdopplung in 2 bis 3 Tagen unter günstigen Bedingungen (Gartenjournal, schwache Quelle).

Rechnung Rentiere: 1944 bis 1963 im Mittel r = ln(6000/29)/19 = 0,281 je Jahr, Verdopplung in 2,5 Jahren.

**Modell Raten:** Geburten 0,6 − 0,0004 · N, Todesfälle 0,1 + 0,0006 · N je Tier und Jahr. Gleich bei N = 500, also r = 0,5 und K = 500. Probe Start 10: N(10) = 375,9; 250 nach 7,78 Jahren.

**Modell Fang:** N' = N + 0,4 · N · (1 − N/1000) − H. Größter dauerhafter Fang r · K/4 = 100 bei N = 500. Probe H = 64: Bestand geht auf 800; H = 110 ab N = 1000: im 40. Jahr leer.

## Grenzen und Ton

Nicht auf Menschen übertragen: keine Aussage zu „Überbevölkerung“. Modellwerte ersetzen keine Bestandsschätzung; Altersaufbau, Beifang und Klima fehlen. r/K ist ein vereinfachtes Schema.

## Bilder

Geliefert (`incoming/populationswachstum`): wasserlinsen in 1, kabeljau in 5, rentier in 6, pantoffeltierchen in „Üben“. Vorhanden: kaninchen (`systemdynamik`) in 2 und 3, feldmaus (`nahrungsnetz`) und elefant (`schall`) in 4. Wiese, Insel und Meer zeichnen. Titelbild bestellt (P61).
