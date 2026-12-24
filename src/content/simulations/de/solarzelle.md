---
description: Solarzelle und Solarmodul interaktiv – Kennlinie mit Lastwiderstand, größte Leistung und Füllfaktor, Reihen- und Parallelschaltung, Schatten und Bypassdiode, Neigung und Sonnenstand, Ertrag von Balkonkraftwerk und Dachanlage mit Übungsaufgaben.
---

## Worum geht es?

Eine **Solarzelle** wandelt Licht direkt in elektrische Energie um. Ein **Solarmodul** besteht aus vielen Zellen in Reihe. Wie viel Leistung es liefert, hängt vom Licht, von der Temperatur, von Schatten, von der Ausrichtung und vom angeschlossenen Verbraucher ab. Diese Seite zeigt das Modul **im Betrieb**. Wie eine Zelle innen funktioniert (Bändermodell, Dotierung, p-n-Übergang), erklärt die Simulation [Halbleiter und Solarzelle](../../../chemie/licht-und-umwelt/halbleiter-solarzelle/).

Die Simulation hat sechs Ansichten und eine Übungsansicht. Sie rechnet mit zwei Modellen: einem **Schulmodul** mit 6 Zellen (Leerlaufspannung 4,08 V, Kurzschlussstrom 0,800 A, höchstens 2,75 W) und einem **Dachmodul** mit 60 Zellen (40,8 V, 12,0 A, höchstens 413 W), jeweils bei **Normbedingungen**: 1000 W/m² und 25 °C Zelltemperatur.

### Zum Einstieg: Spannung, Strom, Leistung

Ein Modul ohne Verbraucher (**Leerlauf**) hat eine Spannung, aber es fließt kein Strom. Sind die Anschlüsse direkt verbunden (**Kurzschluss**), fließt viel Strom, aber die Spannung ist null. Beide Male ist die abgegebene Leistung

$$P = U \cdot I = 0$$

Erst mit einem passenden **Verbraucher** kommt Leistung heraus. Im Diagramm ist sie die Fläche des Rechtecks unter dem **Arbeitspunkt**: Dort schneidet die Kennlinie die Gerade $I = U/R$.

### Größte Leistung (MPP) und Füllfaktor

Ändert man den Widerstand, wandert der Arbeitspunkt. An einer Stelle ist die Leistung am größten: dem **Punkt maximaler Leistung** (MPP, englisch *maximum power point*). Beim Schulmodul liegt er bei 3,59 V und 0,767 A, also bei einem Widerstand von etwa 4,7 Ω.

Der **Füllfaktor** vergleicht zwei Rechtecke:

$$FF = \frac{U_\text{MPP} \cdot I_\text{MPP}}{U_L \cdot I_K}$$

$U_L$ ist die Leerlaufspannung, $I_K$ der Kurzschlussstrom. Im Modell ist $FF \approx 0{,}84$; echte Module liegen wegen innerer Widerstände meist etwas darunter.

### Licht und Wärme

- Der **Kurzschlussstrom** ist **proportional** zur Bestrahlungsstärke: halbes Licht, halber Strom.
- Die **Leerlaufspannung** hängt nur **logarithmisch** vom Licht ab: Bei 500 statt 1000 W/m² sinkt sie beim Schulmodul nur von 4,08 V auf 3,97 V.
- **Wärme** senkt die Spannung (etwa 2 mV je Kelvin und Zelle) und damit die Leistung. Beim Dachmodul sind es bei 65 °C statt 25 °C etwa 351 W statt 413 W.

### Reihe und parallel

- **In Reihe** addieren sich die Spannungen, der Strom bleibt wie bei einem Modul.
- **Parallel** addieren sich die Ströme, die Spannung bleibt wie bei einem Modul.
- In einer Reihe begrenzt das **schwächste** Modul den Strom aller.

Sechs Dachmodule in Reihe haben im Leerlauf rund 245 V Gleichspannung. Das ist lebensgefährlich. Solche Anlagen baut und prüft nur eine Elektrofachkraft.

### Schatten und Bypassdiode

Echte Module sind in Gruppen geteilt, hier drei je Modul. Parallel zu jeder Gruppe liegt eine **Bypassdiode**. Ist eine Gruppe verschattet und kann den Strom nicht liefern, leitet die Diode und führt den Strom vorbei. Sie kostet dabei etwa 0,5 V (Modellwert).

Die Leistungskurve hat dann oft **zwei Maxima**: eines bei kleiner Spannung (verschattete Gruppen überbrückt) und eines bei großer Spannung (alle Gruppen arbeiten, aber mit kleinem Strom). Der Regler im Wechselrichter muss das höhere finden. Ein Schatten wirkt vor allem gegen das direkte Licht; diffuses Licht vom Himmel bleibt.

### Neigung und Sonnenstand

Nur das **direkte** Sonnenlicht folgt dem Kosinusgesetz:

$$E_\text{Modul, direkt} = E_\text{direkt} \cdot \cos\theta$$

$\theta$ ist der Winkel zwischen Sonnenstrahl und Modulsenkrechter. Dazu kommt **diffuses** Licht, das aus dem ganzen Himmel kommt. Bei bedecktem Himmel ist fast alles diffus; dann bringt steiles Aufstellen nichts, sondern schadet etwas, weil die Fläche weniger Himmel sieht.

Die Simulation berechnet den Sonnenstand aus der geografischen Breite, dem Datum und der **wahren Ortszeit** (12 Uhr: Sonne am höchsten, auf der Nordhalbkugel im Süden). Bei 50° Breite steht die Sonne am 21. Juni mittags 63° hoch, am 21. Dezember nur 17°. Die Armbanduhr zeigt wegen Zeitzone und Sommerzeit eine andere Zeit.

### Ertrag: Leistung ist nicht Energie

- **kW** ist eine Leistung.
- **kWp** (Kilowatt peak) ist die Leistung der Module bei Normbedingungen.
- **kWh** ist eine Energie: Leistung mal Zeit.

Die Ansicht „Ertrag“ rechnet ein Modelljahr für einen Ort bei 50° Breite. Die Einstrahlung je Monat, der Tagesverlauf des Verbrauchs, die Verluste und alle Preise sind **Richtwerte**; einzelne Jahre, Orte und Haushalte weichen deutlich ab. Die **Eigenverbrauchsquote** ist der Anteil der Erzeugung, der im Haus genutzt wird. Der **Autarkiegrad** ist der Anteil des Verbrauchs, den die Anlage deckt. Die Seite gibt keine Kauf- oder Rechtsberatung.

## Bedienung

- **Ansicht** wählen: Kennlinie, Größte Leistung, Reihe und parallel, Schatten, Neigung, Ertrag, Üben.
- Auf der Zeichenfläche lassen sich Modul, Belastung, Diagramm, Schatten und Anlage direkt antippen.
- In „Kennlinie“ setzt **„Widerstand für größte Leistung“** den Lastwiderstand auf den MPP.
- In „Neigung“ spielt **„Tag abspielen“** den Sonnenlauf ab.
- In „Üben“ gibt es zwölf Aufgabenarten auf zwei Niveaus.

## Ausprobieren

- [Schulmodul mit Widerstand](?mode=kennlinie&typ=klein&last=r&E=1000&T=25&R=8): Verändere den Widerstand und beobachte die Fläche.
- [Kurzschluss](?mode=kennlinie&typ=klein&last=kurz&E=1000&T=25): Warum ist die Leistung null?
- [Halbes Licht](?mode=kennlinie&typ=klein&last=r&E=500&T=25&R=8): Was passiert mit Strom und Spannung?
- [Füllfaktor](?mode=leistung&typ=klein&E=1000&T=25&gr=ff): Vergleiche die beiden Rechtecke.
- [Heißes Modul](?mode=leistung&typ=dach&E=1000&T=65&gr=pu): Vergleiche mit der gestrichelten Kurve.
- [Licht und Spannung](?mode=leistung&typ=klein&E=500&T=25&gr=licht): Wächst beides gleich?
- [Drei Module in Reihe](?mode=schaltung&typ=klein&ns=3&np=1&E=1000&R=14) und [drei parallel](?mode=schaltung&typ=klein&ns=1&np=3&E=1000&R=1.6): Was addiert sich?
- [Schatten ohne Bypass](?mode=schatten&nm=3&sg=1&ss=80&by=0&E=1000): Wie stark sinkt die Leistung?
- [Mit Bypassdioden](?mode=schatten&nm=3&sg=2&ss=70&by=1&E=1000): Finde beide Maxima.
- [Wintermittag](?mode=neigung&mon=12&uhr=12&beta=70&az=0&lat=50&sky=klar): Drehe die Neigung auf 0° und vergleiche.
- [Bedeckter Himmel](?mode=neigung&mon=3&uhr=12&beta=60&az=0&lat=50&sky=bedeckt): Hilft das Neigen?
- [Balkonkraftwerk](?mode=ertrag&anl=balkon&kb=0.8&wr=800&beta=70&az=0&cons=2500&bat=0&gr2=tag&mm=6): Wie viel wird selbst genutzt?
- [Dachanlage mit Speicher](?mode=ertrag&anl=dach&kd=10&beta=35&az=0&cons=4000&bat=8&gr2=tag&mm=6): Was bringt der Speicher?
- [Neigung und Ausrichtung](?mode=ertrag&anl=dach&kd=6&beta=35&az=0&cons=4000&bat=0&gr2=winkel): Wo liegt das Optimum?

## Aufgaben

**1. Leistung am Arbeitspunkt.** Das Schulmodul arbeitet bei 1000 W/m² an 8 Ω. Lies Spannung und Strom ab und berechne die Leistung. [Aufgabe laden](?mode=kennlinie&typ=klein&last=r&E=1000&T=25&R=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

$U \approx 3{,}93$ V und $I \approx 0{,}492$ A, also $P = U \cdot I \approx 1{,}93$ W. Das ist weniger als die größtmöglichen 2,75 W.

</details>

**2. Halbes Licht.** Wie ändern sich Kurzschlussstrom und Leerlaufspannung, wenn die Bestrahlungsstärke von 1000 auf 500 W/m² sinkt? [Aufgabe laden](?mode=kennlinie&typ=klein&last=r&E=500&T=25&R=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der Kurzschlussstrom halbiert sich von 0,800 A auf 0,400 A. Die Leerlaufspannung sinkt nur von 4,08 V auf 3,97 V.

</details>

**3. Füllfaktor.** Berechne den Füllfaktor des Schulmoduls aus $U_L$, $I_K$ und dem Punkt größter Leistung. [Aufgabe laden](?mode=leistung&typ=klein&E=1000&T=25&gr=ff&_hide=1)

<details><summary>Lösung anzeigen</summary>

$FF = (3{,}59\,\text{V} \cdot 0{,}767\,\text{A}) / (4{,}08\,\text{V} \cdot 0{,}800\,\text{A}) \approx 0{,}84$.

</details>

**4. Temperatur.** Um wie viel Prozent sinkt die größte Leistung des Dachmoduls, wenn die Zellen 65 °C statt 25 °C warm sind? [Aufgabe laden](?mode=leistung&typ=dach&E=1000&T=65&gr=pu&_hide=1)

<details><summary>Lösung anzeigen</summary>

Von etwa 413 W auf 351 W, also um rund 15 %.

</details>

**5. Reihenschaltung.** Wie groß sind Leerlaufspannung und Kurzschlussstrom von drei Schulmodulen in Reihe? [Aufgabe laden](?mode=schaltung&typ=klein&ns=3&np=1&E=1000&R=14&_hide=1)

<details><summary>Lösung anzeigen</summary>

$U_L = 3 \cdot 4{,}08\,\text{V} = 12{,}24$ V, $I_K = 0{,}800$ A wie bei einem Modul.

</details>

**6. Schatten.** In einem Strang aus zwei Dachmodulen liegen zwei von sechs Gruppen im Schatten (70 % weniger Licht). Erkläre, warum mit Bypassdioden zwei Maxima entstehen. [Aufgabe laden](?mode=schatten&nm=2&sg=2&ss=70&by=1&E=1000&_hide=1)

<details><summary>Lösung anzeigen</summary>

Mit großem Strom sind die verschatteten Gruppen überbrückt: Die vier übrigen Gruppen liefern etwa 539 W bei kleinerer Spannung. Mit kleinem Strom arbeiten alle sechs Gruppen: höhere Spannung, aber nur etwa 267 W.

</details>

**7. Winterneigung.** Der Sonnenstand am 21. Dezember mittags ist bei 50° Breite etwa 17°. Vergleiche ein flaches mit einem um 70° geneigten Modul. [Aufgabe laden](?mode=neigung&mon=12&uhr=12&beta=0&az=0&lat=50&sky=klar&_hide=1)

<details><summary>Lösung anzeigen</summary>

Flach kommen rund 230 W/m² an, mit 70° Neigung rund 630 W/m². Das direkte Licht trifft das steile Modul fast senkrecht.

</details>

**8. Eigenverbrauch.** Ein Balkonkraftwerk mit 0,8 kWp (70° geneigt, Süden) erzeugt im Modelljahr 685 kWh, davon werden 557 kWh im Haus genutzt; der Haushalt verbraucht 2500 kWh. Berechne Eigenverbrauchsquote und Autarkiegrad. [Aufgabe laden](?mode=ertrag&anl=balkon&kb=0.8&wr=800&beta=70&az=0&cons=2500&bat=0&gr2=jahr&_hide=1)

<details><summary>Lösung anzeigen</summary>

Eigenverbrauchsquote $557 / 685 \approx 81\,\%$, Autarkiegrad $557 / 2500 \approx 22\,\%$.

</details>

## Typische Fehlvorstellungen

- „Bei Kurzschluss liefert die Zelle am meisten.“ – Nein, dort ist $U = 0$ und damit $P = 0$.
- „Doppeltes Licht, doppelte Spannung.“ – Nur der Strom verdoppelt sich.
- „Je heißer, desto besser.“ – Wärme kostet Spannung und Leistung.
- „Ein bisschen Schatten kostet nur ein bisschen Leistung.“ – In einer Reihe ohne Bypassdiode bestimmt die dunkelste Stelle den Strom.
- „10 kWp heißt 10 kW rund um die Uhr.“ – kWp ist die Spitzenleistung bei Normbedingungen.
- „Die beste Neigung ist immer gleich.“ – Sie hängt von Jahreszeit, Breite und Bewölkung ab.

## Sicherheit beim Experimentieren

- Nur mit **kleinen Modulen** und **Kleinspannung** experimentieren.
- Nie auf Dächer steigen.
- Keine größeren Module selbst in Reihe schalten; die Gleichspannung kann lebensgefährlich sein und Lichtbögen zünden.
- Nicht in die Sonne schauen. Lampen im Versuch werden heiß.

## Modellgrenzen

- Die Zelle ist eine **ideale Diode** ohne innere Widerstände, mit denselben Werten wie in der Chemie-Simulation (100 cm²: 4,00 A, 0,680 V, 2,29 W).
- Verschattete Zellen ohne Bypass werden nicht als Durchbruch oder Erwärmung berechnet.
- Der Himmel ist klar oder bedeckt; Bodenreflexion wird nur im Jahresertrag grob berücksichtigt.
- Der Ertrag beruht auf Monatsmitteln mit klaren, wechselhaften und trüben Modelltagen. Echte Haushalte schwanken stärker, der Eigenverbrauch kann deshalb niedriger ausfallen.
- Preise sind angenommen und lassen sich ändern; Anschaffung, Wartung und Förderung sind nicht enthalten.

## Für Lehrkräfte

**Klasse 8–9:** Mit „Kennlinie“ genügen $P = U \cdot I$ und das Ablesen: Kurzschluss, Leerlauf, Arbeitspunkt. Die Diodengleichung wird nicht gebraucht. Ein echtes Schulmodul, ein Vielfachmessgerät und ein einstellbarer Widerstand liefern dieselbe Kurve.

**Klasse 10–11:** MPP, Füllfaktor, Temperatur, Schaltungen und Bypassdiode. Zum Verknüpfen: [Ohmsches Gesetz](../ohmsches-gesetz/), [Reihen- und Parallelschaltung](../reihen-und-parallelschaltung/), [Diode und Transistor](../diode-und-transistor/).

**Projektidee:** Ertrag einer Anlage für die eigene Schule abschätzen und die Annahmen diskutieren. Zum Stromnetz passt [Energieversorgung](../energieversorgung-kraftwerke-strommix/).
