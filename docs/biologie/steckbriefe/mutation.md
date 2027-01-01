# Mutationen und ihre Folgen (mutation) – Biologie Nr. 42, Entwurf

Klassenstufen: 9–13 · Voraussetzung: `proteinbiosynthese` (Basentausch am Gen Schritt für Schritt), `meiose`. Verweise: `selektion`, `artbildung` (Weizen), `humangenetik` (Karyogramm).

**Abgrenzung:** Hier geht es um die drei Ebenen, um Ursachen, Reparatur und Folgen. Die Übersetzung mit der Code-Sonne wird nur benutzt, nicht erklärt.

## Lernziele

1. Gen-, Chromosomen- und Genommutation unterscheiden und Beispielen zuordnen.
2. Stille, Missense-, Nonsense- und Rastermutation am Protein erkennen.
3. Erklären, wie UV-Licht die DNA schädigt und wie Zellen reparieren.
4. Mutation und Modifikation unterscheiden, auch an einem Versuch.
5. Begründen, dass der Nutzen einer Mutation von der Umwelt abhängt (Sichelzellen und Malaria).

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Mutationen sind immer schädlich. | Viele sind still; die Wirkung hängt von der Umwelt ab. |
| Mutationen entstehen, weil sie gebraucht werden. | „Zufall“: Mutationen treffen Orte ohne Rücksicht auf den Nutzen. |
| Jede Mutation wird vererbt. | Körperzelle gegen Keimzelle. |
| Bräune durch Sonne ist eine Mutation. | „Mutation oder Modifikation“. |

## Ansichten (`mode`)

1. **Im Gen** (`gen`; `pos`, `b` neue Base, `art` Tausch/Einschub/Verlust): kurzer Genabschnitt, Base antippen und ändern; darunter Aminosäurekette vorher und nachher, Art der Mutation benannt. Code aus `sim-core/bio` benutzen.
2. **Am Chromosom** (`chrom`; `typ` Verlust/Verdopplung/Umkehr/Verlagerung, `schritt`): farbige Abschnitte A bis H, Bruch und neue Verbindung beweglich.
3. **Ganze Sätze** (`genom`; `bsp`): Erdbeere und Banane: Wildform und Kulturform, Zahl der Sätze (2n, 3n, 8n), dreifacher Satz lässt sich in der Meiose nicht gleich verteilen, daher kaum Samen.
4. **UV und Reparatur** (`uv`; `dosis`, `schutz` Lichtschutzfaktor, `rep` 0/1): DNA-Strang mit verklebten Thyminpaaren, Enzym schneidet aus, füllt auf, verknüpft; Anzahl offener Schäden über die Zeit.
5. **Mutation oder Modifikation?** (`modi`; `bsp`): Löwenzahn im Tal und im Gebirge (geteilte Pflanze, dann zurückgesetzt), Bräune, Albino-Tier, Muskeln durch Training, Hortensienfarbe durch Boden. Entscheidung und Kontrollversuch.
6. **Sichelzellen und Malaria** (`sichel`; `ort` mit/ohne Malaria, `gen` Generationen): Codon 6 GAG wird GTG, Glu wird Val; Blutzellen rund und sichelförmig; Häufigkeit des Allels über Generationen an beiden Orten.
7. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- HbS: Codon 6 GAG → GTG, Glutaminsäure → Valin (ClinVar, Uni Bremen). Autosomal-rezessiv. Mischerbige sind meist ohne Beschwerden und gegen schwere Malaria teilweise geschützt, nicht vollständig (Nature Scitable). In Äquatorialafrika örtlich 25 bis 40 % Mischerbige (DocCheck).
- Mutationsrate beim Menschen: etwa 1,1 bis 2,5 · 10⁻⁸ je Basenpaar und Generation (Wikipedia, Nachman & Crowell); Angaben zu neuen Mutationen je Kind etwa 70 bis 200. Als „etwa 100“ runden und Spanne nennen.

**Lehrbuchwissen, noch zu prüfen:** Kulturbanane 3n = 33, Wildbanane 2n = 22 mit großen Samen; Walderdbeere 2n = 14, Kulturerdbeere 8n = 56; Lichtschutzfaktor LSF lässt etwa den Anteil 1/LSF der wirksamen Strahlung durch.

**Modell Sichelzellen:** Fitness mit Malaria AA 0,85, AS 1, SS 0,1; ohne Malaria AA 1, AS 1, SS 0,1. Gleichgewicht mit Malaria q = s/(s+t) = 0,15/(0,15+0,9) = 0,143, Mischerbige dann 24,5 %. Ohne Malaria sinkt q langsam. Startwert 0,05 beziehungsweise 0,143. Alles ausdrücklich Modellwerte.

**Modell UV:** Schäden je Minute proportional zur Dosis geteilt durch den Lichtschutzfaktor; Reparatur baut je Stunde einen festen Anteil ab. Keine Aussage „so lange darfst du in die Sonne“.

## Grenzen und Ton

Sachlich; Sichelzellkrankheit ist eine schwere Krankheit, „Merkmalsträger“ und „Betroffene“ verwenden, keine Übertragung auf „Rassen“. Keine Angst vor einzelnen Mutationen machen.

## Bilder

Vorhanden: erythrozyt-rund, erythrozyt-sichel, sonnencreme. Bestellt (P55, P60), noch nicht da: wildbanane, kulturbanane, walderdbeere, Titelbild. Weitere Erdbeere, Löwenzahn vorher im Projekt suchen. Gezeichnete Ersatzgrafik an derselben Stelle.
