---
description: Vom Licht zum Nervensignal – Stäbchen im Dunkeln und im Licht, Signalkette vom Rhodopsin bis zum Ionenkanal, Verstärkung, Rezeptorpotenzial und Dunkelanpassung. Mit Aufgaben.
---

## Worum geht es?
Ein **Stäbchen** ist eine Lichtsinneszelle der Netzhaut. Es hat ein **Außenglied** mit vielen Membranscheibchen, ein **Innenglied** mit Mitochondrien, den Zellkörper mit Kern und eine **Synapse**. In den Scheibchen sitzt der Sehfarbstoff **Rhodopsin**. Den Aufbau der Netzhaut und das Farbsehen zeigt die Simulation **Auge und Sehen**, die Übertragung an der Synapse die Simulation **Synapse**.

## Im Dunkeln und im Licht
Anders als man erwartet, ist die Zelle im Dunkeln nicht in Ruhe:

| | im Dunkeln | im Licht |
|---|---|---|
| cGMP | viel | wenig |
| Kationenkanäle | offen (Na⁺, Ca²⁺ strömen ein) | geschlossen |
| Membranspannung | etwa −35 mV (Dunkel −30 bis −40 mV) | bis etwa −60 mV |
| Botenstoff Glutamat | viel | wenig |

Licht macht die Spannung also **negativer** (Hyperpolarisation). Manche Lehrbücher nennen auch −70 mV. Die Antwort ist **abgestuft**: Je mehr Licht, desto größer die Änderung, bis zu einer Grenze. Stäbchen bilden keine Aktionspotenziale.

## Die Signalkette
1. Ein Lichtteilchen trifft **Rhodopsin**.
2. Der Farbstoffteil Retinal ändert seine Form: Es entsteht **Metarhodopsin II**.
3. Dieses aktiviert nacheinander viele **Transducine** (ein G-Protein).
4. Aktives Transducin schaltet die **Phosphodiesterase** ein.
5. Das Enzym spaltet **cGMP** zu GMP.
6. Ohne cGMP schließen die **Kanäle**.

cGMP ist hier ein **zweiter Botenstoff** im Zellinneren. Damit die Zelle wieder bereit ist, wird die Kette abgeschaltet und neues cGMP gebildet. Auch Calcium wirkt dabei mit. Diese Schritte zeigt die Simulation nicht.

## Verstärkung
Ein Rhodopsin aktiviert viele Transducine, jede aktivierte Phosphodiesterase spaltet viele cGMP. Im Modell gilt

$$N = p \cdot v_1 \cdot v_2$$

mit p Lichtteilchen, v₁ Transducinen je Rhodopsin und v₂ gespaltenen cGMP je Transducin. Mit 100 · 100 sind es 10 000 cGMP je Lichtteilchen. **Die Zahlen sind gewählt.** In echten Zellen hängen sie von der Art ab. Ein Stäbchen kann auf ein einzelnes Lichtteilchen antworten (Rieke und Baylor).

## Spannung und Lichtstärke (Modell)
$$U = -35\,\mathrm{mV} - 25\,\mathrm{mV} \cdot \frac{I}{I + 30}$$

I ist die Zahl der Lichtteilchen je Blitz. Bei I = 30 ist die halbe größtmögliche Änderung erreicht. Die Form der Spur über der Zeit ist ebenfalls ein Modell.

## Ins Dunkle gehen
Die **Zapfen** passen sich schnell an, die **Stäbchen** langsamer, werden aber viel empfindlicher. In der Kurve der Schwelle gibt es deshalb einen **Knick** (Kohlrausch-Knick). Nach rund 40 Minuten ist der Endwert fast erreicht. Wo genau der Knick liegt, hängt von Person und Messung ab; im Modell sind es etwa 8 Minuten.

## Andere Sinneszellen
Auch beim Riechen, Hören und Tasten ändert ein Reiz die Durchlässigkeit von Kanälen. Bei diesen drei Beispielen öffnen sie sich, die Spannung steigt. Beim Riechen läuft das wie beim Sehen über ein G-Protein, beim Hören und Tasten werden die Kanäle mechanisch aufgezogen.

## Bedienung
- **Hell und dunkel:** Licht schalten und Kanäle, Synapse und Spannung vergleichen.
- **Signalkette:** Karten ziehen, antippen oder mit den Pfeilen ordnen, dann Schritt für Schritt ansehen und ein Glied ausfallen lassen.
- **Verstärkung, Membranspannung:** Regler ziehen, Blitze auslösen, Punkte sammeln.
- **Ins Dunkle gehen, Andere Sinneszellen:** Zeit ziehen, Knick merken, bei Sinneszellen erst vermuten.
- **Üben:** 16 Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen
- Die Formen sind **Modelle**. Größen und Anzahlen sind stark vereinfacht; in echten Zellen ist nur ein kleiner Teil der Kanäle im Dunkeln offen.
- Spannungsformel, Verstärkungszahlen, Schwellenkurven und Zeitverlauf sind gewählt.
- Ein „ausgefallenes Glied“ ist ein Gedankenexperiment.
- Nie in die Sonne, einen Laser oder andere helle Lichtquellen schauen.

## Ausprobieren
1. Schalte das Licht an und beobachte die Kanäle und den Botenstoff. [Beispiel laden](?mode=zelle&licht=1)
2. Ordne die sechs Glieder der Kette. [Beispiel laden](?mode=kette&s=0)
3. Lass die Phosphodiesterase ausfallen und sage die Folge voraus. [Beispiel laden](?mode=kette&s=6&aus=pde)
4. Nimm Punkte mit mehreren Blitzstärken auf. [Beispiel laden](?mode=span&i=1&pk=1)
5. Gehe ins Dunkle und suche den Knick. [Beispiel laden](?mode=adapt&t=0.5)
6. Vergleiche Hören mit dem Sehen. [Beispiel laden](?mode=vergl&typ=hoeren)

## Aufgaben
### Aufgabe 1: Dunkel und hell
Sage voraus, wie Kanäle, Botenstoff und Spannung im Licht aussehen. [Aufgabe laden](?mode=zelle&licht=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Kanäle sind zu, es wird wenig Glutamat frei, die Spannung sinkt auf etwa −60 mV.

</details>

### Aufgabe 2: Kette ordnen
Bringe die sechs Glieder in die richtige Folge. [Aufgabe laden](?mode=kette&s=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Rhodopsin, Metarhodopsin II, Transducin, Phosphodiesterase, weniger cGMP, Kanäle schließen.

</details>

### Aufgabe 3: Verstärkung
Berechne, wie viele cGMP im Modell je Lichtteilchen gespalten werden, wenn v₁ = 100 und v₂ = 100 sind. [Aufgabe laden](?mode=verst&p=1&v1=100&v2=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

100 · 100 = 10 000 cGMP.

</details>

### Aufgabe 4: Spannung berechnen
Berechne U im Modell für I = 30 Lichtteilchen. [Aufgabe laden](?mode=span&i=30&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

U = −35 mV − 25 mV · 30/60 = −47,5 mV.

</details>

### Aufgabe 5: Knick
Erkläre, warum die Schwellenkurve beim Anpassen an die Dunkelheit einen Knick hat. [Aufgabe laden](?mode=adapt&t=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zuerst sind die Zapfen empfindlicher und bestimmen die Schwelle. Die Stäbchen passen sich langsamer an, werden aber empfindlicher. Ab dem Schnittpunkt bestimmen sie die Schwelle.

</details>

### Aufgabe 6: Anderer Sinn
Öffnen oder schließen sich beim Tasten die Kanäle? Begründe. [Aufgabe laden](?mode=vergl&typ=tasten&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Sie öffnen sich: Druck dehnt die Membran, dehnungsempfindliche Kanäle gehen auf, Kationen strömen ein.

</details>

## Ideen für den Unterricht
- **Dunkelanpassung erleben:** Den Raum abdunkeln und nach 1, 5 und 10 Minuten notieren, was man erkennt. Vorher Stolperfallen wegräumen und ruhig sitzen bleiben.
- **Farbe im Dämmerlicht:** Bunte Papiere bei schwachem Licht benennen und später bei hellem Licht prüfen.
- **Keine Tests am Auge:** Nicht mit Lampen oder Lasern in die Augen leuchten und keine Sehtests als Diagnose verwenden.
- **Rollenspiel Signalkette:** Gruppen spielen die Glieder; eine Person „fällt aus“.
- **Typische Fehlvorstellungen:**
  - „Im Dunkeln ruht die Sinneszelle.“ – Dann fließt Strom und Botenstoff wird frei.
  - „Stäbchen feuern Aktionspotenziale.“ – Ihre Antwort ist abgestuft.
  - „Jedes Lichtteilchen öffnet einen Kanal.“ – Licht schließt viele Kanäle über eine Kette.
  - „Viele Karotten machen die Augen scharf.“ – Nur ein Mangel an Vitamin A schadet dem Dämmerungssehen.
