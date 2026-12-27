---
description: Enzyme zum Ausprobieren – Schlüssel-Schloss-Modell und induzierte Passform, Einfluss von Temperatur, pH-Wert und Substratmenge, kompetitive und nicht kompetitive Hemmung, Versuch zum Stärkeabbau mit der Iodprobe und Aufgaben.
---

## Worum geht es?

**Enzyme** sind Biokatalysatoren. Die meisten sind **Proteine**, also lange Ketten aus Aminosäuren, die zu einer bestimmten räumlichen Form gefaltet sind. Sie beschleunigen Reaktionen in Lebewesen und werden dabei **nicht verbraucht**. Warum eine Reaktion mit Katalysator schneller läuft, zeigt die Simulation zur Katalyse mit dem Energiediagramm. Hier geht es um das Enzym selbst.

### Schlüssel und Schloss

Der Stoff, den ein Enzym umsetzt, heißt **Substrat**. Er bindet in einer Tasche des Enzyms, dem **aktiven Zentrum**. Der Ablauf ist immer gleich:

$$\text{E} + \text{S} \rightleftharpoons \text{ES} \rightarrow \text{E} + \text{P}$$

Enzym (E) und Substrat (S) bilden den **Enzym-Substrat-Komplex** (ES). Darin entsteht das Produkt (P). Es löst sich, und das Enzym ist wieder frei.

- **Substratspezifität:** Ein Enzym setzt nur bestimmte Stoffe um. Lactase spaltet Milchzucker, aber keinen Haushaltszucker.
- **Wirkungsspezifität:** Ein Enzym beschleunigt nur eine bestimmte Reaktion seines Substrats.

Schlüssel und Schloss sind starr, Enzyme nicht. Beim Binden schmiegt sich das aktive Zentrum an das Substrat an. Das heißt **induzierte Passform** (englisch *induced fit*).

### Temperatur

Je wärmer es ist, desto schneller bewegen sich die Teilchen und desto öfter treffen Enzym und Substrat mit genug Energie zusammen. Als Faustregel gilt die **RGT-Regel**: 10 °C mehr machen die Reaktion etwa zwei- bis dreimal so schnell. Die Simulation rechnet mit dem Faktor 2.

Wird es zu heiß, verlieren Enzyme ihre Faltung: Sie **denaturieren**. Die Kette aus Aminosäuren bleibt dabei ganz, aber das passende aktive Zentrum fehlt. Dasselbe passiert mit den Proteinen im Eiklar, wenn ein Ei stockt.

| | Kälte | Hitze |
|---|---|---|
| Was passiert? | Teilchen werden langsam | Faltung geht verloren |
| Enzym heil? | ja | nein |
| Zurück auf 30 °C | arbeitet wieder normal | arbeitet meist nicht mehr |

### pH-Wert

Der pH-Wert ändert Ladungen im Enzym. Liegt er weit neben dem Optimum, bindet das Substrat schlechter, und das Enzym kann sogar seine Faltung verlieren. Jedes Enzym hat sein eigenes **pH-Optimum** (Richtwerte):

| Enzym | Ort | pH-Optimum | spaltet |
|---|---|---|---|
| Speichelamylase | Mund | etwa 6,8 | Stärke |
| Pepsin | Magen | etwa 2 | Eiweiße |
| Trypsin | Dünndarm | etwa 8 | Eiweiße |

### Substratmenge

Bei wenig Substrat sind viele aktive Zentren frei. Mehr Substrat macht die Reaktion dann deutlich schneller. Bei viel Substrat sind fast alle Zentren besetzt: Die Kurve flacht ab und nähert sich der **Maximalgeschwindigkeit** $v_\text{max}$. Das heißt **Sättigung**. Mehr Enzyme heben die Obergrenze an.

### Vertieft: Michaelis-Menten und Hemmung

$$v = v_\text{max} \cdot \frac{S}{K_M + S}$$

Die **Michaelis-Konstante** $K_M$ ist die Substratkonzentration, bei der die halbe Maximalgeschwindigkeit erreicht ist. Ein kleiner Wert heißt: Schon bei wenig Substrat ist die Hälfte der Zentren besetzt.

| Hemmung | Wo bindet der Hemmstoff? | $v_\text{max}$ | $K_M$ | Hilft viel Substrat? |
|---|---|---|---|---|
| kompetitiv | im aktiven Zentrum | bleibt gleich | wird größer | ja, es verdrängt den Hemmstoff |
| nicht kompetitiv | an einer anderen Stelle | wird kleiner | bleibt gleich | nein |

Beide Formen hier sind **umkehrbar**: Der Hemmstoff löst sich auch wieder.

## Bedienung

- **Schlüssel und Schloss:** Substrat ins aktive Zentrum ziehen, einen Schritt antippen oder „Substrat hineinbringen“ wählen. Der Schalter „Induzierte Passform zeigen“ ändert das Modell.
- **Temperatur und pH-Wert:** im Diagramm ziehen oder den Regler benutzen. „Vorher 10 Minuten“ kühlt oder erhitzt die Lösung vor der Messung.
- **Substratmenge und Hemmung:** im Diagramm ziehen. Das Teilchenbild zeigt, wie viele Zentren besetzt sind.
- **Versuch Stärkeabbau:** Bedingungen einstellen, „Versuch starten“ und ablesen, ab welcher Probe die Iodlösung gelbbraun bleibt. Fertige Messungen sammelt die Liste (auf breitem Bildschirm).
- **Üben:** Aufgaben auf zwei Niveaus.

## Modellgrenzen

- **Farben und Formen sind Modell.** Ein Enzym ist in Wirklichkeit viel größer als ein Zucker-Teilchen, und die Bausteine der Zucker sind keine Kugeln oder Sechsecke.
- Die Temperaturkurve gehört zu einem **Modellenzym** mit einem Optimum bei etwa 48 °C und einer festen Einwirkzeit. In Wirklichkeit hängt die Denaturierung auch von der Dauer ab, und das Optimum ist je nach Enzym verschieden. Der Versuch benutzt dieselbe Kurve.
- Die pH-Kurven sind vereinfacht und gleich breit. Die pH-Werte im Körper schwanken, im Magen zum Beispiel nach dem Essen.
- $K_M$ = 2 mmol/L, die Hemmkonstante 1 mmol/L und die 8 Minuten im Versuch bei 20 °C sind Modellwerte.
- Das Modell kennt keine Hemmung durch das Produkt und keine Enzyme mit mehreren zusammenarbeitenden Zentren.
- Die Proben tropfen auf eine kalte Platte. Direkt in heißer Lösung verschwindet die Blaufärbung auch ohne Enzym.

## Ausprobieren

1. Bringe nacheinander alle drei Zucker zur Lactase. Welcher passt? [Beispiel laden](?mode=modell&sub=lactose&ab=0)
2. Lass das Enzym mehrmals arbeiten. Was sagt der Zähler darüber, ob es verbraucht wird? [Beispiel laden](?mode=modell&sub=lactose&ip=0&ab=65)
3. Suche die Temperatur, bei der das Modellenzym am schnellsten arbeitet. [Beispiel laden](?mode=temp&T=30)
4. Was macht die Amylase aus dem Speichel im Magen? [Beispiel laden](?mode=ph&enz=amylase&pH=6.8)
5. Erhöhe das Substrat von 0 bis 20 mmol/L. Ab wann hilft mehr kaum noch? [Beispiel laden](?mode=menge&S=0&E=10)

## Aufgaben

### Aufgabe 1: Passt der Zucker?

Malzzucker besteht aus zwei gleichen Bausteinen. Vergleiche ihn mit der Tasche der Lactase und sage voraus, was passiert. [Aufgabe laden](?mode=modell&sub=maltose&ab=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Er passt nicht. Der linke Teil der Tasche hat eine andere Form als der linke Baustein. Der Zucker stößt an und treibt unverändert weg. Das ist die Substratspezifität.

</details>

### Aufgabe 2: Zu heiß gewesen

Eine Enzymlösung stand 10 Minuten bei 80 °C und wird danach bei 30 °C gemessen. Eine zweite stand vorher in Eiswasser. Vergleiche. [Aufgabe laden](?mode=temp&T=30&vor=heiss&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nach 80 °C arbeitet das Enzym fast gar nicht mehr: Es ist denaturiert, und die Faltung kommt beim Abkühlen nicht zurück. Nach dem Eiswasser arbeitet es wieder normal, denn Kälte macht die Teilchen nur langsam.

</details>

### Aufgabe 3: Rechnen mit der RGT-Regel

Ein Enzym setzt bei 10 °C in einer Minute 6 mg Substrat um. Wie viel ist es ungefähr bei 30 °C, wenn sich die Geschwindigkeit je 10 °C verdoppelt? Gilt das auch für 90 °C?

<details>
<summary>Lösung anzeigen</summary>

20 °C mehr heißt zweimal verdoppeln: 6 mg · 4 = 24 mg. Für 90 °C gilt die Rechnung nicht, denn die meisten Enzyme sind dann denaturiert.

</details>

### Aufgabe 4: Pepsin im Dünndarm

Der Speisebrei kommt aus dem Magen (pH etwa 2) in den Dünndarm (pH etwa 8). Was bedeutet das für Pepsin und für Trypsin? [Aufgabe laden](?mode=ph&enz=pepsin&pH=8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Pepsin arbeitet bei pH 8 praktisch nicht mehr, sein Optimum liegt bei etwa pH 2. Trypsin hat dort sein Optimum und spaltet die Eiweiße weiter.

</details>

### Aufgabe 5: Stärke messen

Bei 20 °C dauert es 8 Minuten, bis die Iodprobe gelbbraun bleibt. Sage die Zeit bei 30 °C voraus und miss nach. [Aufgabe laden](?mode=versuch&T=30&pH=6.8&takt=60&zeit=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Etwa 4 Minuten. 10 °C mehr verdoppeln die Geschwindigkeit, also halbiert sich die Zeit.

</details>

### Aufgabe 6: Kurve deuten (vertieft)

Wie viel Prozent von $v_\text{max}$ erreicht das Enzym mit $K_M$ = 2 mmol/L bei S = 6 mmol/L? Warum erreicht es nie genau 100 %? [Aufgabe laden](?mode=menge&S=6&E=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$6 : (2 + 6) = 0{,}75$, also 75 %. Es gibt immer Augenblicke, in denen ein Zentrum frei ist, weil ein Produkt gerade gegangen und noch kein neues Substrat gekommen ist. Mit mehr Substrat werden sie kürzer, aber nie null.

</details>

### Aufgabe 7: Welche Hemmung? (vertieft)

Bei S = 18 mmol/L sinkt die Geschwindigkeit durch einen Hemmstoff (1 mmol/L) von 90 % auf 45 %. Mehr Substrat hilft nicht. Welche Hemmung liegt vor? [Aufgabe laden](?mode=hemm&art=nicht&I=1&S=18&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Eine nicht kompetitive Hemmung. $v_\text{max}$ ist halbiert, $K_M$ bleibt gleich. Bei kompetitiver Hemmung wären es hier noch 81,8 %, denn viel Substrat verdrängt den Hemmstoff fast ganz.

</details>

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Stärkelösung mit käuflicher Amylase im Wasserbad, jede Minute ein Tropfen auf die Tüpfelplatte mit Iodlösung. Zeiten bei verschiedenen Temperaturen messen und mit der Simulation vergleichen.
- **Sicherheit:** Schutzbrille tragen. Iodlösung macht Flecken und gehört nicht in den Ausguss. Amylase aus der Packung statt Speichel benutzen, Enzympulver nicht einatmen.
- **Typische Fehlvorstellungen:**
  - „Enzyme werden verbraucht.“ – Der Zähler zeigt: Ein Enzym arbeitet immer wieder.
  - „Kälte zerstört Enzyme.“ – Sie werden nur langsamer.
  - „Denaturieren heißt zerfallen.“ – Die Kette bleibt ganz, nur die Faltung geht verloren.
  - „Alle Enzyme arbeiten bei pH 7 am besten.“ – Pepsin hat sein Optimum bei etwa pH 2.
  - „Mehr Substrat hilft immer.“ – Sind alle Zentren besetzt, hilft nur mehr Enzym.
- **Weiterführend:** Verdauung, Milchzucker-Unverträglichkeit (wenig Lactase im Dünndarm), Waschmittel mit Enzymen, Regelung des Stoffwechsels.
