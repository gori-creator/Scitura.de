---
description: Chemische Synapse zum Ansehen und Ausprobieren. Übertragung in sieben Schritten, Karten zum Ordnen, EPSP und IPSP, räumliche und zeitliche Summation, Wirkorte von Giften und Medikamenten und Aufgaben.
---

## Worum geht es?

An einer **Synapse** gibt eine Nervenzelle ihr Signal an die nächste Zelle weiter, zum Beispiel an eine andere Nervenzelle oder an einen Muskel. Zwischen beiden liegt der **synaptische Spalt**. Er ist nur etwa 20 bis 50 Nanometer breit. Über ihn springt kein Strom: Das Signal wird von einem **Botenstoff** (Neurotransmitter) überbracht.

Wie das elektrische Signal im Axon entsteht, zeigt die Simulation [Nervenzelle: Ruhe- und Aktionspotenzial](../ruhe-und-aktionspotenzial/).

### Die Übertragung in sieben Schritten

Das Beispiel ist die Synapse zwischen Nerv und Skelettmuskel (**motorische Endplatte**). Der Botenstoff ist **Acetylcholin**.

1. Ein Aktionspotenzial erreicht das **Endknöpfchen**.
2. Ca²⁺-Kanäle öffnen, Ca²⁺ strömt ein.
3. **Vesikel** verschmelzen mit der Membran und geben Acetylcholin ab.
4. Acetylcholin diffundiert durch den Spalt.
5. Es bindet außen an **Rezeptoren** der Muskelfaser. Diese Rezeptoren sind zugleich Kanäle und öffnen.
6. Vor allem Na⁺ strömt ein. In der Muskelfaser entsteht ein Aktionspotenzial, der Muskel zieht sich zusammen.
7. Das Enzym **Acetylcholin-Esterase** spaltet Acetylcholin in Acetat und Cholin. Cholin wird wieder aufgenommen.

Das Signal läuft nur in eine Richtung, denn Vesikel gibt es nur im Endknöpfchen und die passenden Rezeptoren nur auf der anderen Seite.

### Erregend oder hemmend

| | erregend | hemmend |
|---|---|---|
| Kanal lässt durch | vor allem Na⁺ nach innen | zum Beispiel Cl⁻ nach innen |
| Spannung der Zielzelle | weniger negativ | noch negativer |
| Name | **EPSP** | **IPSP** |

Ob ein Botenstoff erregt oder hemmt, entscheiden der **Rezeptor** und sein Kanal, nicht die Menge des Botenstoffs.

### Verrechnung

Eine Nervenzelle im Gehirn hat Tausende Synapsen. Ihre EPSP und IPSP addieren sich. Erreicht die Summe am **Axonhügel** die Schwelle, entsteht ein Aktionspotenzial.

- **Räumliche Summation:** Mehrere Synapsen sind gleichzeitig aktiv.
- **Zeitliche Summation:** Eine Synapse ist mehrmals kurz hintereinander aktiv. Das nächste EPSP kommt, bevor das vorige abgeklungen ist.

### Gifte und Medikamente

| Stoff | Wirkort | Folge |
|---|---|---|
| Botulinumtoxin | Vesikel verschmelzen nicht | Muskel bleibt schlaff |
| Curare | besetzt den Rezeptor, ohne ihn zu öffnen | Muskel bleibt schlaff |
| E 605 | blockiert das Enzym, Acetylcholin bleibt im Spalt | Muskel verkrampft |
| Atropin | besetzt einen anderen Rezeptortyp an Auge, Herz und Drüsen | zum Beispiel weite Pupille |
| Nikotin | öffnet Rezeptoren, vor allem an Nervenzellen | mehr Aktionspotenziale |

Manche dieser Stoffe werden in der Medizin genutzt, zum Beispiel Atropin in der Augenheilkunde und Botulinumtoxin bei Muskelkrämpfen. Nikotin macht abhängig.

## Bedienung

- **Übertragung:** eine Zahl von 1 bis 7 antippen oder alles ablaufen lassen.
- **Reihenfolge legen:** die Karten der Reihe nach antippen, dann „Prüfen“. Noch einmal antippen nimmt eine Karte zurück.
- **Erregend oder hemmend:** eine der beiden Synapsen antippen.
- **Verrechnung:** Synapsen an der Zelle antippen und den Abstand der Signale ziehen. Bei einem Abstand über 0 ms ist eine erregende Synapse mehrmals aktiv.
- **Gifte und Medikamente:** einen Stoff wählen und mit „ohne Stoff“ vergleichen.
- **Üben:** zwölf Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen

- **Farben und Formen sind Modelle.** Teilchen, Kanäle, Vesikel und Spalt sind nicht im gleichen Maßstab gezeichnet, und es sind viel weniger Teilchen als in Wirklichkeit.
- Die Übertragung dauert in Wirklichkeit nur etwa eine Millisekunde. Sie läuft hier stark verlangsamt ab, und der Muskel zieht sich in Wirklichkeit erst etwas später zusammen.
- Die Ansicht Verrechnung ist ein einfaches Modell: Ruhe −70 mV, Schwelle −55 mV, jedes EPSP +6 mV, jedes IPSP −5 mV, Abklingen mit einer Zeitkonstante von 10 ms. Echte EPSP einzelner Synapsen im Gehirn sind viel kleiner, meist unter 1 mV, und Signale werden auf dem Weg zum Axonhügel schwächer.
- Nicht jede hemmende Synapse macht die Zelle negativer. Manche hemmen, indem sie die Wirkung erregender Synapsen abschwächen.
- Der Rezeptor für Atropin ist selbst kein Kanal. Er wirkt über weitere Moleküle in der Zelle, die hier fehlen.
- E 605 wird erst im Körper in den wirksamen Stoff umgewandelt.
- Die Simulation zeigt nur, **wo** Stoffe wirken. Sie gibt **keinen medizinischen Rat**.

## Ausprobieren

1. Beobachte, was beim dritten Schritt mit den Vesikeln geschieht. [Beispiel laden](?mode=ablauf&s=3)
2. Wie viele erregende Synapsen müssen gleichzeitig aktiv sein? [Beispiel laden](?mode=summe&e=2&i=0&dt=0)
3. Eine einzige Synapse feuert viermal. Bis zu welchem Abstand entsteht ein Aktionspotenzial? [Beispiel laden](?mode=summe&e=4&i=0&dt=2)
4. Vergleiche Curare und Botulinumtoxin. Woran siehst du den Unterschied im Spalt? [Beispiel laden](?mode=gift&g=curare)

## Aufgaben

### Aufgabe 1: Welcher Schritt?

Welcher Schritt der Übertragung ist zu sehen? Beschreibe, welche Teilchen sich bewegen. [Aufgabe laden](?mode=ablauf&s=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Schritt 2: Die Ca²⁺-Kanäle sind offen. Ca²⁺ strömt aus dem Spalt in das Endknöpfchen.

</details>

### Aufgabe 2: Springt der Strom?

Jemand sagt: „Der elektrische Strom springt über den Spalt.“ Was stimmt daran nicht? [Aufgabe laden](?mode=ablauf&s=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Im Spalt bewegt sich der Botenstoff durch Diffusion. Das elektrische Signal wird in ein chemisches übersetzt. Erst in der Zielzelle entsteht wieder ein elektrisches Signal.

</details>

### Aufgabe 3: Reihenfolge

Bringe die sieben Schritte in die richtige Reihenfolge. [Aufgabe laden](?mode=ordnen&o=7)

<details>
<summary>Lösung anzeigen</summary>

Aktionspotenzial kommt an, Ca²⁺ strömt ein, Vesikel verschmelzen, Botenstoff diffundiert, Botenstoff bindet, Na⁺ strömt ein, Botenstoff wird gespalten.

</details>

### Aufgabe 4: Rechnen am Axonhügel

Drei erregende und eine hemmende Synapse sind gleichzeitig aktiv. Welche Spannung ergibt sich? Entsteht ein Aktionspotenzial? [Aufgabe laden](?mode=summe&e=3&i=1&dt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$-70 + 3 \cdot 6 - 1 \cdot 5 = -57$ mV. Die Schwelle von −55 mV wird nicht erreicht, es entsteht kein Aktionspotenzial.

</details>

### Aufgabe 5: Was tut der Stoff?

An welchem Schritt greift der Stoff an, und was geschieht mit dem Muskel? [Aufgabe laden](?mode=gift&g=e605&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das Enzym im Spalt ist blockiert (Schritt 7). Acetylcholin bleibt im Spalt und reizt die Rezeptoren weiter. Der Muskel verkrampft.

</details>

### Aufgabe 6: Zeitliche Summation (vertieft)

Eine Synapse feuert mit 2 ms Abstand. Berechne die Spannung nach dem zweiten EPSP. Nach 2 ms sind noch etwa 82 % des ersten übrig. [Aufgabe laden](?mode=summe&e=2&i=0&dt=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$-70 + 0{,}82 \cdot 6 + 6 \approx -59{,}1$ mV. Erst der vierte Reiz erreicht die Schwelle.

</details>

### Aufgabe 7: Ein Gegenmittel (vertieft)

Nach einer Operation soll die Wirkung eines Stoffs aufhören, der wie Curare wirkt. Warum hilft ein Hemmer der Acetylcholin-Esterase? [Aufgabe laden](?mode=gift&g=curare&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Curare und Acetylcholin konkurrieren um dieselbe Bindungsstelle. Wird Acetylcholin langsamer gespalten, ist mehr davon im Spalt. Es besetzt dann wieder mehr Rezeptoren.

</details>
