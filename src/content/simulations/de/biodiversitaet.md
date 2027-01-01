---
description: Artenvielfalt verstehen und schützen. Arten auf Probeflächen zählen, Shannon-Index, Arten-Areal-Kurve, verbundene Lebensräume, eingeführte und invasive Arten, Naturschutz planen und Aufgaben.
---

## Worum geht es?

**Biologische Vielfalt** (Biodiversität) hat drei Ebenen:

| Ebene | Beispiel |
|---|---|
| Vielfalt der **Gene** | Gehäuse von Schnirkelschnecken sind verschieden gebändert |
| Vielfalt der **Arten** | auf einer Wiese leben 45 Arten von Blütenpflanzen |
| Vielfalt der **Ökosysteme** | in einem Tal gibt es Moor, Wald und Bach |

Viele Arten sind gefährdet. Der Weltbiodiversitätsrat (IPBES) schätzte 2019, dass etwa eine Million von rund acht Millionen Tier- und Pflanzenarten vom Aussterben bedroht ist. Die wichtigsten Ursachen sind die Nutzung von Land und Meer, direkte Entnahme (zum Beispiel Jagd und Fischerei), der Klimawandel, Verschmutzung und invasive Arten.

### Arten zählen

Niemand kann jede Pflanze und jedes Tier einer Wiese zählen. Man untersucht **Probeflächen** und rechnet hoch:

$$\text{Anzahl} \approx \frac{\text{gezählte Tiere}}{\text{untersuchte Felder}} \cdot \text{alle Felder}$$

Mit jedem weiteren Feld findet man zuerst viele neue Arten, dann immer weniger. Seltene Arten werden leicht übersehen.

### Vielfalt ist mehr als die Artenzahl

Zwei Wiesen mit je sechs Arten können verschieden vielfältig sein. Auf der einen sind alle Arten gleich häufig, auf der anderen gehören fast alle Tiere zu einer Art. Der **Shannon-Index** berücksichtigt beides:

$$H = -\sum p_i \cdot \ln p_i$$

Dabei ist $p_i$ der Anteil der Art $i$. Sind alle Arten gleich häufig, gilt $H = \ln(\text{Artenzahl})$. Die **Gleichmäßigkeit** (Evenness) ist $H$ geteilt durch diesen Höchstwert.

### Fläche und Verbindung

Auf großen Flächen leben mehr Arten: $S = c \cdot A^z$. Mit $z = 0{,}25$ bleiben bei halber Fläche etwa 84 % der Arten, bei einem Zehntel etwa 56 %. Sehr kleine Reste verlieren besonders schnell Arten.

Auch die **Lage** zählt. In einem einzelnen Teich können Frösche in einem schlechten Jahr verschwinden. Gibt es einen Weg von anderen Teichen, wird er wieder besiedelt. Darum verbindet man Lebensräume mit Hecken, Gräben, Tunneln und Grünbrücken (**Biotopverbund**).

### Eingeführte Arten

Arten, die durch Menschen nach 1492 in ein neues Gebiet kamen, heißen **Neobiota** (Pflanzen: Neophyten, Tiere: Neozoen). Die meisten halten sich nicht oder schaden nicht. Gefährdet eine Art andere Arten, nennt man sie **invasiv**. Die Europäische Union führt eine Liste solcher Arten. Der Waschbär und das Drüsige Springkraut stehen darauf.

## Bedienung

- **Arten zählen:** Felder antippen oder ein zufälliges Feld untersuchen. Fläche wechseln und vergleichen.
- **Vielfalt vergleichen:** Artenzahl und Verteilung mit den Reglern ändern.
- **Wie viel Platz brauchen Arten?** Im Diagramm ziehen.
- **Lebensräume verbinden:** auf + tippen, dann „40 Jahre ablaufen lassen“. Jeder Durchlauf ist ein anderer Zufall.
- **Eingeführte Arten:** oben eine Art antippen.
- **Naturschutz planen:** Maßnahmen mit höchstens 6 Punkten wählen.
- **Üben:** 14 Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Alle Anzahlen auf den Flächen sind **Modellwerte**. Eine echte Wiese hat viel mehr Arten, vor allem kleine. Die Tiere sind stark vergrößert.
- Die Arten-Areal-Kurve ist ein Durchschnitt. Der Wert von $z$ hängt von Gebiet und Artengruppe ab, üblich sind 0,2 bis 0,35. Welche Art zuerst verschwindet, zeigt das Bild nur als Beispiel.
- Bei den Teichen sind Aussterben und Besiedlung frei gewählte Wahrscheinlichkeiten. In Wirklichkeit hängen sie vom Wetter, von Krankheiten und vom Zustand der Teiche ab.
- Die „Zehnerregel“ für eingeführte Arten ist umstritten. Bei Wirbeltieren schaffen es deutlich mehr.
- Beim Planen sind Punkte keine echten Kosten, und jede Art braucht in Wirklichkeit mehr als ein oder zwei Dinge.

## Ausprobieren

1. Untersuche nach und nach alle Felder der bunten Wiese. Wann kommt die letzte Art dazu? [Beispiel laden](?mode=zaehlen&ort=wiese&f=5)
2. Vergleiche Wiese, Rasen und Weizenfeld mit denselben vier Feldern. [Beispiel laden](?mode=zaehlen&ort=rasen&f=05af)
3. Lass eine Art immer stärker überwiegen. [Beispiel laden](?mode=vielfalt&ar=6&dom=0)
4. Baue Verbindungen, bis die Frösche gute Chancen haben. [Beispiel laden](?mode=netz&lauf=1)
5. Hilf mit 6 Punkten möglichst vielen Arten. [Beispiel laden](?mode=plan)

## Aufgaben

### Aufgabe 1: Hochrechnen

Auf 4 von 16 Feldern stehen 3 Löwenzahnpflanzen. Wie viele sind es etwa auf der ganzen Fläche? Warum ist die Zahl nicht genau?

<details>
<summary>Lösung anzeigen</summary>

$3 : 4 \cdot 16 = 12$. Der Löwenzahn wächst nicht überall gleich dicht. Andere vier Felder ergeben eine andere Schätzung.

</details>

### Aufgabe 2: Gleiche Artenzahl

Zwei Wiesen haben je sechs Arten. Auf Wiese A sind alle gleich häufig, auf Wiese B überwiegt eine Art stark. Welche ist vielfältiger? [Aufgabe laden](?mode=vielfalt&ar=6&dom=90&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Wiese A. Ihr Shannon-Index ist größer, weil die Tiere gleichmäßiger auf die Arten verteilt sind.

</details>

### Aufgabe 3: Halber Wald

Ein Wald mit 100 Arten verliert die halbe Fläche. Bleiben 50 Arten? [Aufgabe laden](?mode=flaeche&fl=50&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein, im Modell bleiben etwa 84 Arten: $100 \cdot 0{,}5^{0{,}25} \approx 84$. Auch das ist ein Verlust von 16 Arten, und er kann erst Jahre später sichtbar werden.

</details>

### Aufgabe 4: Warum verbinden?

Erkläre, warum ein Tunnel unter der Straße helfen kann, obwohl dadurch kein einziger neuer Teich entsteht. [Aufgabe laden](?mode=netz&vb=01&lauf=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Jeder Teich kann in einem schlechten Jahr leer werden. Mit einer Verbindung wandern Frösche aus einem besetzten Teich ein. Viele kleine Bestände sichern sich so gegenseitig ab.

</details>

### Aufgabe 5: Eingeführt oder invasiv?

Ordne Kartoffel, Strahlenlose Kamille und Drüsiges Springkraut ein: nur angebaut, eingebürgert oder invasiv? [Aufgabe laden](?mode=neu&art=kamille&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Kartoffel: nur angebaut. Strahlenlose Kamille: eingebürgert, ohne bekannten Schaden. Drüsiges Springkraut: invasiv, es nimmt anderen Pflanzen das Licht.

</details>

### Aufgabe 6: Der beste Plan

Finde eine Auswahl mit 6 Punkten, die den meisten Arten hilft. Welche Arten gehen dabei leer aus, und ist das in Ordnung? [Aufgabe laden](?mode=plan&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Blühstreifen, alte Bäume, Steinhaufen und spätes Mähen helfen im Modell 10 von 15 Arten. Ohne Tümpel fehlen aber Grasfrosch und Weißstorch, ohne Hecke Amsel, Kreuzspinne und Tagpfauenauge. Ob die Artenzahl allein zählt oder seltene Arten Vorrang haben, ist eine Frage der Bewertung. Begründe deine Entscheidung.

</details>

### Aufgabe 7: Index berechnen (vertieft)

Auf einer Wiese leben 20 Grashüpfer, 10 Bienen und 10 Schnecken. Berechne den Shannon-Index und die Gleichmäßigkeit.

<details>
<summary>Lösung anzeigen</summary>

Anteile: 0,5, 0,25 und 0,25. $H = -(0{,}5 \cdot \ln 0{,}5 + 2 \cdot 0{,}25 \cdot \ln 0{,}25) \approx 0{,}35 + 0{,}69 = 1{,}04$. Der Höchstwert ist $\ln 3 \approx 1{,}10$, die Gleichmäßigkeit also etwa 0,95.

</details>

## Ideen für den Unterricht

- **Im Schulgelände zählen:** Ein Rahmen von 50 cm × 50 cm wird mehrmals zufällig ausgelegt. Rasen und Wiesenrand vergleichen. Nichts ausreißen, Tiere nur beobachten.
- **Zufall erleben:** Jede Gruppe startet die Teiche mit derselben Verbindung, aber anderem Durchlauf. Ergebnisse an der Tafel sammeln und mit der angezeigten Chance vergleichen.
- **Abwägen:** Beim Planen vertreten Gruppen verschiedene Sichtweisen, zum Beispiel Landwirtschaft, Naturschutz und Erholung. Fakten und Wertungen getrennt notieren.
- **Typische Fehlvorstellungen:**
  - „Artenvielfalt heißt viele Tiere.“ – Es geht um verschiedene Arten, nicht um die Anzahl der Tiere.
  - „Halbe Fläche, halbe Artenzahl.“ – Die Kurve ist gekrümmt.
  - „Alle fremden Arten sind schädlich.“ – Nur ein kleiner Teil wird invasiv.
  - „Naturschutz gibt es nur in Schutzgebieten.“ – Auch Hecken, Gärten und Wegränder zählen.
- **Weiterführend:** [Nahrungsnetz und Energiefluss](../nahrungsnetz-energiefluss/), [Umweltfaktoren und ökologische Nische](../oekologische-nische/).
