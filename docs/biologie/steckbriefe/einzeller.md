# Vom Einzeller zum Vielzeller (einzeller) – Biologie Nr. 52, gebaut (02.01.2027)

Klassenstufen: 5–8 · Voraussetzung: `zelle-mikroskop` (Scharfstellen und Vergrößerung stehen dort). Verweise: `osmose`, `kennzeichen-lebendiges`, `oekologische-nische` (Konkurrenz der Pantoffeltierchen).

## Lernziele

1. Pantoffeltierchen, Amöbe, Augentierchen und Kieselalge am Mikroskopbild erkennen.
2. Zeigen, dass eine einzige Zelle alle Kennzeichen des Lebendigen hat.
3. Die Aufgabe der pulsierenden Vakuole erklären.
4. Zellkolonie und Vielzeller unterscheiden, Arbeitsteilung als Merkmal nennen.
5. Zelle, Gewebe, Organ, Organsystem und Organismus ordnen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Einzeller sind einfach und können wenig. | Eine Zelle schwimmt, frisst, reagiert und scheidet aus. |
| Große Tiere haben größere Zellen. | „Warum viele Zellen?“: Mehr Zellen, nicht größere. |
| Jeder Zellhaufen ist ein Vielzeller. | „Allein überleben“: Erst bei Volvox braucht jede Zelle die anderen. |
| Augentierchen sind Pflanzen. | Aufgabe „Im Dunkeln“: Es ernährt sich dann von gelösten Stoffen. |

## Ansichten (`mode`)

1. **Ein Tropfen Heuaufguss** (`tropfen`; `x`, `y`, `fund`): Objektträger unter dem runden Sehfeld verschieben, Lebewesen verfolgen und mit der Bestimmungskarte benennen.
2. **Pantoffeltierchen** (`pant`; `salz` 0–100 %, `hind` 0/1): Hindernis in den Weg legen (zurück, drehen, weiter); Salz zugeben, die pulsierende Vakuole schlägt langsamer.
3. **Amöbe frisst** (`amoebe`; `fx`, `fy`, `t`): Nahrung ablegen, Scheinfüßchen fließen hin, umschließen sie, Nahrungsbläschen entsteht.
4. **Allein überleben?** (`kolonie`; `art` chlamydomonas/gonium/eudorina/volvox, `los` 0/1): eine Zelle herauslösen und abwarten, ob ein neuer Verband entsteht; Zelltypen färben.
5. **Warum viele Zellen?** (`gross`; `k` Kantenlänge 1–10, `teil` 0/1): Würfel vergrößern oder in kleine teilen, Oberfläche und Volumen vergleichen.
6. **Von der Zelle zum Lebewesen** (`stufen`; `bsp` mensch/pflanze, `o` Ordnung): fünf Ebenen ineinanderschieben.
7. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- *Paramecium caudatum*: 120 bis 325 µm lang, im Mittel etwa 200 µm (Archiv für Protistenkunde 1928); schwimmt etwa 1 mm/s (BioNumbers 0,99 mm/s).
- Volvox-Verwandte: Chlamydomonas 1 Zelle, Gonium 4 bis 16, Eudorina 16 bis 64, *Volvox carteri* 2000 bis 4000 Körperzellen und etwa 16 Fortpflanzungszellen (Universität Bielefeld, Spektrum). Einzelne Zellen von Volvox bilden keine neue Kugel. Bei Eudorina widersprechen sich die Quellen (Spektrum: ja; LMU München: nein); darum im Wahlfeld „Eudorina“ als „umstritten“ zeigen oder weglassen.

- Amöbe (*Amoeba proteus*): 220 bis 760 µm, im Mittel 425 µm (arcella.nl). *Euglena*: 25 bis 100 µm je nach Art (Universität Oslo, Ward's); im Bild 50 µm.
- Heuaufguss: nach 2 Tagen Bakterien, nach 1 Woche Geißeltierchen, nach 2 Wochen Pantoffeltierchen und Amöben, nach 3 Wochen Kieselalgen, Entsorgung nach spätestens 4 Wochen (Arbeitsblatt der Emschergenossenschaft). Richtwerte.
- Die pulsierende Vakuole arbeitet bei höherer Konzentration außen langsamer (Wikipedia, Versuch mit *P. calkinsi*, 1991).
- *Gonium*: Alle Zellen sind gleich, jede bildet durch Teilung eine neue Kolonie (en.wikipedia.org/wiki/Gonium; Nature Communications 2016, ncomms11370).
- *Euglena gracilis* wächst im Dunkeln mit gelösten organischen Stoffen (PMC6837420, PMC5896972).

**Noch zu prüfen:** Überlebt eine einzeln herausgelöste *Gonium*-Zelle? Im Bild „ja“, üblich in Schulbüchern, in der Suche nicht belegt. Länge der Kieselalge (110 µm) ist ein Richtwert. Der Takt von 10 s in Süßwasser ist ein Modellwert.

**Modell Vakuole:** Zeit zwischen zwei Entleerungen = 10 s/(1 − salz/100), ab 100 % Stillstand. 100 % heißt: außen so viel gelöst wie innen. Probe 0 %: 10 s; 50 %: 20 s. Zeiten sind Modellwerte.

**Modell Würfel:** Oberfläche/Volumen = 6/k. Probe k = 1: 6; k = 10: 0,6; k = 10 in 1er-Würfel geteilt: 1000 Würfel, Oberfläche 6000 statt 600.

## Grenzen und Ton

Die Reihe Chlamydomonas bis Volvox ist ein Vergleich heutiger Arten, kein Stammbaum. Farben und Größen angleichen und das sagen. Heuaufguss: nicht trinken, Hände waschen, Gefäß nicht fest verschließen.

## Umsetzung

- `tropfen`: zusätzlich `tag` (2, 7, 14, 21). Maßstabsgetreu, Bakterien zu groß gezeichnet. Wer in der Mitte liegt, wird über die Fotokarten benannt.
- `stufen`: antippen statt ineinanderschieben, damit es auf dem Handy sicher geht.
- `kolonie`: Eudorina steht als „umstritten“ in der Tabelle.
- Zelltypen färben entfällt: Das Volvox-Foto zeigt die Tochterkugeln, die Tabelle nennt die Zahl der Zellarten.

## Bilder

Geliefert (`incoming/einzeller`): heuaufguss als Startbild in 1; pantoffeltierchen, amoebe, euglena, kieselalgen auf den Bestimmungskarten in 1, in 2 und 3 als Vergleichsfoto; volvox in 4. Die beweglichen Zellen selbst zeichnen. Gonium und Eudorina haben kein Foto, zeichnen. Titelbild bestellt (P61).
