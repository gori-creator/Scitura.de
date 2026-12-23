---
description: Strahlenschutz interaktiv – Abstand, Abschirmung und Zeit am Zählrohr, Halbwertsdicke, Gray und Sievert, die eigene Jahresdosis, Grenzwerte und Wirkungen; mit Aufgaben.
---

## Worum geht es?

**Ionisierende Strahlung** hat genug Energie, um Elektronen aus Atomen zu lösen. Dabei können Moleküle in Zellen verändert werden, auch das Erbgut. Der Mensch hat dafür kein Sinnesorgan: Man muss sie messen. Die Simulation zeigt, wie man sich schützt, wie man die Wirkung als **Dosis** beschreibt und wie groß Strahlenbelastungen im Alltag sind.

Zerfallsgesetz, Halbwertszeit und Aktivität erklärt die Simulation [Radioaktiver Zerfall](../../../physik/atom-kern-und-quantenphysik/radioaktiver-zerfall/); Kernaufbau und Zerfallsarten zeigt [Radioaktivität](../../../chemie/atombau-und-bindung/radioaktivitaet/).

### Die fünf A-Regeln

| Regel | Was hilft es? |
| --- | --- |
| **Abstand** halten | Punktquelle: Dosisleistung sinkt wie $1/r^2$ |
| **Abschirmung** nutzen | jede Halbwertsdicke halbiert die Gammastrahlung |
| **Aufenthaltsdauer** kurz halten | Dosis = Dosisleistung · Zeit |
| **Aktivität** klein halten | weniger Zerfälle je Sekunde, weniger Strahlung |
| **Aufnahme** vermeiden | nicht essen, trinken oder einatmen: im Körper helfen Abstand und Abschirmung nicht |

$$
\dot H \sim \frac{A}{r^2}, \qquad H = \dot H \cdot t
$$

Beispiel: Ein Ort mit $20\,\mu\text{Sv/h}$ in $1\,\text{m}$. In $2\,\text{m}$ sind es $5\,\mu\text{Sv/h}$, hinter zwei Halbwertsdicken noch $1{,}25\,\mu\text{Sv/h}$; in $3\,\text{h}$ kommen $3{,}75\,\mu\text{Sv}$ zusammen.

### Bestrahlung und Verunreinigung

Wird etwas mit Gammastrahlung **bestrahlt**, wird es dadurch **nicht** selbst radioaktiv: Ohne Quelle zeigt das Zählrohr wieder die Nullrate. Liegt dagegen radioaktiver Stoff **auf** etwas (**Verunreinigung**, Kontamination), strahlt er weiter, bis man ihn entfernt.

### Abstandsgesetz und Zählrohr

Eine punktförmige Gammaquelle strahlt gleichmäßig in alle Richtungen. In doppeltem Abstand verteilt sich die Strahlung auf die vierfache Fläche. Die Zählrate ohne Nullrate sinkt deshalb auf ein Viertel:

$$
N(r) = N_{10} \cdot \left(\frac{10\,\text{cm}}{r}\right)^2 + N_\text{Null}
$$

Der Zerfall ist zufällig. Zählt man $N$ Impulse, schwankt das Ergebnis typisch um etwa $\pm\sqrt{N}$. Lange Messzeiten verkleinern den relativen Fehler. Ganz nahe an der Quelle gilt das Gesetz nicht, weil Quelle und Zählrohr dann nicht mehr als Punkte gelten.

### Abschirmung

| Strahlung | Was hält sie auf? |
| --- | --- |
| Alpha (Heliumkerne) | ein Blatt Papier, die tote Hornschicht der Haut; in Luft nach wenigen Zentimetern |
| Beta (Elektronen) | wenige Millimeter Aluminium oder Plexiglas; in Luft bis einige Meter |
| Gamma (Photonen) | wird nur schrittweise schwächer, nie ganz null |

Bei Beta entsteht beim Abbremsen **Bremsstrahlung**, umso mehr, je höher die Ordnungszahl $Z$ des Materials ist. Näherung für den Energieanteil: $3{,}5\cdot10^{-4}\cdot Z\cdot E_{\max}/\text{MeV}$. Deshalb schirmt man Beta zuerst mit Plexiglas ab.

Gammastrahlung nimmt exponentiell ab, mit der **Halbwertsdicke** $d_{1/2}$:

$$
I(d) = I_0 \cdot \left(\tfrac12\right)^{d/d_{1/2}} = I_0\cdot e^{-\mu d}, \qquad d_{1/2} = \frac{\ln 2}{\mu}
$$

Gerechnet mit NIST-Werten für ein schmales Strahlenbündel:

| Energie (Beispiel) | Blei | Beton | Wasser |
| --- | --- | --- | --- |
| 141 keV (Tc-99m) | etwa 0,3 mm | etwa 2 cm | etwa 4,5 cm |
| 662 keV (Cs-137) | etwa 5,5 mm | etwa 3,8 cm | etwa 8,1 cm |
| 1,25 MeV (Co-60) | etwa 10 mm | etwa 5,2 cm | etwa 11 cm |

In der Praxis braucht man oft mehr Dicke, weil gestreute Strahlung hinter der Wand hinzukommt (Aufbaufaktor). Tabellenbücher nennen deshalb teils größere Werte.

### Drei Dosisgrößen

- **Energiedosis** $D = E/m$: aufgenommene Energie je Kilogramm, Einheit Gray ($1\,\text{Gy} = 1\,\text{J/kg}$).
- **Organdosis** (Äquivalentdosis) $H = w_R\cdot D$: berücksichtigt die Strahlungsart. Gamma, Röntgen und Beta $w_R = 1$, Protonen $2$, Alpha $20$. Einheit Sievert (Sv). Neutronen haben energieabhängige Werte.
- **Effektive Dosis** $E = \sum w_T \cdot H_T$: fasst alle Gewebe nach ihrer Empfindlichkeit zusammen. Die Faktoren $w_T$ ergeben zusammen 1.

| $w_T$ | Gewebe |
| --- | --- |
| je 0,12 | rotes Knochenmark, Dickdarm, Lunge, Magen, Brust, übrige Gewebe zusammen |
| 0,08 | Keimdrüsen |
| je 0,04 | Blase, Speiseröhre, Leber, Schilddrüse |
| je 0,01 | Knochenoberfläche, Gehirn, Speicheldrüsen, Haut |

Die Faktoren stammen aus den Empfehlungen der Internationalen Strahlenschutzkommission (ICRP 103). Die effektive Dosis ist eine Schutzgröße für Gruppen, keine Vorhersage für eine einzelne Person.

Gray ist wenig Energie: Selbst $4\,\text{Gy}$ erwärmen Wasser nur um etwa ein Tausendstel Grad. Die Wirkung entsteht durch die Ionisation, nicht durch die Wärme.

### Strahlung im Alltag

Die natürliche Belastung liegt in Deutschland im Mittel bei etwa **2,1 mSv im Jahr** (gerundete Werte des Bundesamts für Strahlenschutz):

| Herkunft | mSv je Jahr (Mittel) |
| --- | --- |
| Radon und seine Zerfallsprodukte | 1,1 |
| Höhenstrahlung | 0,3 |
| Boden und Gestein | 0,4 |
| Essen und Trinken | 0,3 |

Dazu kommen Medizin und Reisen (Richtwerte): Flug Frankfurt – New York und zurück etwa 0,1 mSv, Zahnaufnahme unter 0,01 mSv, Brustkorb-Röntgen etwa 0,02 mSv, CT des Kopfes etwa 2 mSv, des Brustkorbs etwa 5 mSv, des Bauchs etwa 10 mSv. Die Werte schwanken je nach Gerät und Untersuchung stark.

Radon sammelt sich in Kellern und Erdgeschossen. Der Referenzwert für Aufenthaltsräume ist $300\,\text{Bq/m}^3$. Regelmäßiges Lüften und Messen helfen. Die Simulation rechnet die Radondosis vereinfacht proportional zur Konzentration.

### Grenzwerte

| Wer | Grenzwert (Strahlenschutzgesetz) |
| --- | --- |
| Bevölkerung, zusätzlich durch Anlagen und Tätigkeiten | 1 mSv im Jahr |
| beruflich strahlenexponiert | 20 mSv im Jahr |
| Berufsleben | 400 mSv |

Natürliche Strahlung und medizinische Untersuchungen zählen **nicht** dazu. Ein Grenzwert ist keine Linie zwischen harmlos und krank, sondern begrenzt das Risiko.

### Wirkung

- **Deterministische Schäden** treten erst oberhalb einer **Schwelle** auf und werden mit der Dosis schwerer. Richtwerte für kurze Ganzkörperbestrahlung: erste Blutbildveränderungen ab etwa 500 mSv, Strahlenkrankheit ab etwa 1 Sv, um 4 Sv ohne Behandlung oft tödlich.
- **Stochastische Schäden** (Krebs, Erbschäden): Mit der Dosis steigt die **Wahrscheinlichkeit**, nicht die Schwere. Der Strahlenschutz nimmt vorsichtig an, dass es **keine Schwelle** gibt (lineares Modell, rund 5 % je Sievert für die Bevölkerung). Unterhalb von etwa 100 mSv lässt sich eine Zunahme statistisch nicht sicher nachweisen.

Zum Vergleich: Ohne jede Zusatzdosis erkranken etwa 4 von 10 bis 5 von 10 Menschen im Lauf des Lebens an Krebs. Die Modellzahlen sind für Gruppen gedacht und sagen nicht voraus, wer erkrankt.

## Ausprobieren

- [Doppelter Abstand](?mode=regeln&r=2): Was passiert mit der Dosisleistung?
- [Alle Regeln zusammen](?mode=regeln&r=3&n=3&t=0.5&fa=50): Wie klein wird die Dosis?
- [Stoff aufgenommen](?mode=regeln&in=1): Warum helfen die ersten Regeln nicht mehr?
- [Bestrahlt oder verunreinigt](?mode=regeln&th=probe&qu=0&wa=0): Welcher Apfel strahlt ohne Quelle noch?
- [Messreihe zum Abstand](?mode=abstand&c0=400&d=20&tm=60): Prüfe, ob netto mal $(r/10\,\text{cm})^2$ konstant bleibt.
- [Vermutung 1/r](?mode=abstand&c0=400&d=20&tm=60&vm=1): Warum passt „halb so viel“ nicht?
- [Schwache Quelle](?mode=abstand&c0=40&d=40&tm=1&nb=0): Wie stark streuen die Werte?
- [Alpha und Papier](?mode=abschirmung&ray=alpha&pa=1&ad=1)
- [Beta in Aluminium](?mode=abschirmung&ray=beta&bm=aluminium&bd=2)
- [Beta auf Blei](?mode=abschirmung&ray=beta&bm=lead&bd=1): Vergleiche die Bremsstrahlung mit Plexiglas.
- [Gamma und Blei](?mode=abschirmung&ray=gamma&gm=lead&gd=22): Vier Halbwertsdicken.
- [Alpha in der Lunge](?mode=dosis&ra=alpha&org=lung&dm=1&ms=1.2): Vergleiche mit Gamma.
- [Jahr mit Flug und CT](?mode=alltag&fl=1&zn=2&xr=1&ct=chest)
- [Viel Radon](?mode=alltag&rn=400&fl=0&zn=0)
- [Gleiche Dosis vergleichen](?mode=alltag&vg=1)
- [Schwerer Unfall](?mode=wirkung&ed=4000)

## Aufgaben

### Aufgabe 1: Abstand

In $10\,\text{cm}$ zählt man 480 Impulse je Sekunde (ohne Nullrate). Wie viele sind es in $40\,\text{cm}$? [Aufgabe laden](?mode=abstand&d=40&vm=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Vierfacher Abstand, also $1/16$: $480 : 16 = 30$ Impulse je Sekunde.

</details>

### Aufgabe 2: Blei

Die Halbwertsdicke von Blei für die Strahlung von Cs-137 ist etwa $5{,}5\,\text{mm}$. Wie viel Prozent kommen durch $22\,\text{mm}$? [Aufgabe laden](?mode=abschirmung&ray=gamma&gm=lead&gd=22&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$22 : 5{,}5 = 4$ Halbwertsdicken, also $(1/2)^4 = 6{,}25\,\%$ (schmales Bündel).

</details>

### Aufgabe 3: Alpha in der Lunge

Die Lunge erhält $1\,\text{mGy}$ Alphastrahlung. Wie groß sind Organdosis und Beitrag zur effektiven Dosis? [Aufgabe laden](?mode=dosis&ra=alpha&org=lung&dm=1&ms=1.2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$H = 20 \cdot 1\,\text{mGy} = 20\,\text{mSv}$, $E = 0{,}12 \cdot 20\,\text{mSv} = 2{,}4\,\text{mSv}$.

</details>

### Aufgabe 4: Jahresbilanz

Natürliche Strahlung, ein Flug nach New York und zurück, eine CT des Brustkorbs: Wie viel mSv sind das? [Aufgabe laden](?mode=alltag&rn=50&fl=1&zn=0&xr=0&ct=chest&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$2{,}1 + 0{,}1 + 5 = 7{,}2\,\text{mSv}$. Der Grenzwert von $1\,\text{mSv}$ gilt hierfür nicht.

</details>

### Aufgabe 5: Üben

Im Modus Üben warten zwölf Aufgabenarten auf zwei Niveaus. [Zum Üben](?mode=ueben&qn=1)

## Für Lehrkräfte

### Sicherheit

Versuche mit radioaktiven Präparaten dürfen an Schulen nur Lehrkräfte mit der erforderlichen Fachkunde durchführen; maßgeblich sind die geltenden Vorschriften und die Vorgaben der Schule. Diese Seite ist keine Anleitung zum Umgang mit Quellen und keine medizinische Beratung.

### Typische Fehlvorstellungen

- **„Bestrahltes wird selbst radioaktiv.“** Ansicht Regeln, Thema „Bestrahlt oder verunreinigt“: ohne Quelle bleibt nur die Nullrate.
- **„Blei hält alles auf.“** Gamma wird nie null; bei Beta erzeugt Blei mehr Bremsstrahlung.
- **„Doppelter Abstand halbiert die Strahlung.“** Ansicht Abstand, Vermutung 1/r einblenden.
- **„Künstliche Strahlung ist gefährlicher als natürliche.“** Bei gleicher effektiver Dosis gibt es keinen Unterschied.
- **„Unter dem Grenzwert völlig ungefährlich, darüber sofort krank.“** Die Ansicht Wirkung zeigt Schwellen weit über den Grenzwerten und eine Annahme ohne Schwelle darunter.

### Modellgrenzen

Punktförmige Quelle, keine Streuung in Luft und Wand (schmales Bündel), schematische Kurve für Beta (nur die Reichweite ist belegt), Faustformeln für Alpha und Bremsstrahlung, gerundete Richtwerte für Medizin, Flug und Radon, lineares Modell als Annahme. Für Strahlenschutzberechnungen nutzt man Fachliteratur und geprüfte Daten.

### Ideen für den Unterricht

- Messreihe zum Abstand auswerten lassen und $1/r^2$ mit $1/r$ vergleichen.
- Die eigene Jahresdosis schätzen lassen und über Radon und Lüften sprechen.
- Zu den Aussagen der Fehlvorstellungen erst abstimmen, dann die passende Ansicht zeigen.
- Nutzen und Risiko medizinischer Untersuchungen sachlich abwägen.
