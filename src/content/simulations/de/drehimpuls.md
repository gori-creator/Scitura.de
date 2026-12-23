---
description: "Drehimpuls und Trägheitsmoment: Drehung mit geradliniger Bewegung vergleichen, Drehstuhl, Drehstoß, Wettrollen, Kreisel und Kometenbahn mit Aufgaben in zwei Niveaus."
---

**Sicherheit:** Drehstuhl-Versuche nur mit leichten Hanteln, langsam, auf ebenem Boden und mit Aufsicht. Nicht auf Stühlen mit Rollen in der Nähe von Treppen oder Kanten.

## Worum geht es?

Zu jeder Größe der geradlinigen Bewegung gibt es bei der Drehung um eine feste Achse ein Gegenstück.

| geradlinig | Drehung |
| --- | --- |
| Weg $s$ | Drehwinkel $\varphi$ (in rad) |
| Geschwindigkeit $v$ | Winkelgeschwindigkeit $\omega$ |
| Beschleunigung $a$ | Winkelbeschleunigung $\alpha$ |
| Masse $m$ | Trägheitsmoment $J$ |
| Kraft $F = m a$ | Drehmoment $M = J \alpha$ |
| Impuls $p = m v$ | Drehimpuls $L = J \omega$ |
| $E_\text{kin} = \frac{1}{2} m v^2$ | $E_\text{rot} = \frac{1}{2} J \omega^2$ |
| Arbeit $F s$ | Arbeit $M \varphi$ |

Eine Umdrehung sind $2\pi$ rad. Bei $n$ Umdrehungen je Sekunde ist $\omega = 2\pi n$. Ein Punkt im Abstand $r$ von der Achse hat die Bahngeschwindigkeit $v = \omega r$. Die Kräfte, die ihn auf dem Kreis halten, behandelt [Kreisbewegung und Zentripetalkraft](../kreisbewegung-zentripetalkraft/).

[Gerade und Drehung nebeneinander](?mode=vergleich&m=2&F=4&J=2&M=4&t=2) · [Schweres Schwungrad, leichter Wagen](?mode=vergleich&m=1&F=4&J=8&M=4&t=3)

## Trägheitsmoment

Wie schwer sich ein Körper in Drehung versetzen lässt, hängt nicht nur von seiner Masse ab, sondern davon, **wie weit die Masse von der Achse entfernt ist**. Für Punktmassen gilt

$$
J = \sum m_i r_i^2
$$

Doppelter Abstand bedeutet vierfaches Trägheitsmoment. Bei ausgedehnten Körpern wird aus der Summe ein Integral $J = \int r^2 \, dm$.

| Körper (Masse $m$) | Achse | $J$ |
| --- | --- | --- |
| Ring, dünnwandiges Rohr (Radius $R$) | Symmetrieachse | $m R^2$ |
| Vollzylinder, Scheibe | Symmetrieachse | $\frac{1}{2} m R^2$ |
| Vollkugel | durch den Mittelpunkt | $\frac{2}{5} m R^2$ |
| Hohlkugel (dünne Schale) | durch den Mittelpunkt | $\frac{2}{3} m R^2$ |
| dünner Stab (Länge $l$) | quer durch die Mitte | $\frac{1}{12} m l^2$ |

In der Simulation hat der Stab die Länge $l = 2R$, damit alle Körper denselben Regler benutzen. Dann ist $J = \frac{1}{3} m R^2$.

**Satz von Steiner:** Liegt die Achse im Abstand $d$ parallel zur Achse durch den Schwerpunkt, so gilt $J = J_S + m d^2$.

[Massen nah an der Achse](?mode=traegheit&tt=stange&ma=2&ra=0.2&mb=2&rb=0.2) · [Massen weit außen](?mode=traegheit&tt=stange&ma=2&ra=0.8&mb=2&rb=0.8) · [Scheibe um eine Randachse](?mode=traegheit&tt=koerper&kb=zylinder&mk=2&rk=0.3&ax=0.3)

## Drehmoment

Eine Kraft $F$, die im Abstand $r$ von der Achse unter dem Winkel $\beta$ zur Verbindungslinie angreift, hat das Drehmoment

$$
M = r F \sin\beta = F h \qquad h = r \sin\beta
$$

$h$ ist der **Hebelarm**, der kürzeste Abstand zwischen Achse und Wirkungslinie der Kraft. Als Vektor ist $\vec{M} = \vec{r} \times \vec{F}$, er zeigt längs der Achse. Zum Kräftegleichgewicht am Hebel gibt es das [Hebelgesetz](../hebelgesetz/).

[Tür am Griff ziehen](?mode=traegheit&tt=moment&fk=50&rm=0.8&bw=90) · [Schräg ziehen](?mode=traegheit&tt=moment&fk=50&rm=0.8&bw=30)

## Drehimpulserhaltung

Wirkt kein Drehmoment von außen, bleibt der Drehimpuls erhalten:

$$
L = J_1 \omega_1 = J_2 \omega_2
$$

Auf dem Drehstuhl werden Hanteln herangezogen. $J$ wird kleiner, also wird $\omega$ größer. Die Rotationsenergie **wächst** dabei:

$$
E_\text{rot} = \frac{L^2}{2J}
$$

Um die Hanteln hereinzuholen, ziehen die Arme sie nach innen, und die Hanteln bewegen sich nach innen. Kraft und Weg haben dieselbe Richtung: Die Arme verrichten **Arbeit**. Im ruhenden Bezugssystem gibt es keine Fliehkraft; die Armkraft wirkt als Zentripetalkraft. Beim langsamen Heranziehen ist sie praktisch gleich der Kraft, die die Hanteln auf dem Kreis hält. Die Energie stammt aus den Muskeln.

[Arme ausgestreckt](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=0) · [Arme angezogen](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100) · [Arbeit der Arme als Fläche](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100&gr=force) · [Falsche Vorstellung prüfen](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100&ff=1)

## Drehstoß

Fällt eine Scheibe auf eine drehende Scheibe und haftet, so übertragen Reibungskräfte gleich große, entgegengesetzte Drehmomente. Der gesamte Drehimpuls bleibt, die Scheiben drehen danach gemeinsam:

$$
\omega = \frac{J_1 \omega_1 + J_2 \omega_2}{J_1 + J_2}
$$

Ein Teil der Rotationsenergie wird zu Wärme, wie beim [unelastischen Stoß](../elastische-und-unelastische-stoesse/) der geradlinigen Bewegung.

Auch wer **geradeaus** läuft, hat bezüglich einer Achse einen Drehimpuls, nämlich $L = m v R \sin\beta$. Springt ein Kind tangential auf ein ruhendes Karussell, beginnt es sich deshalb zu drehen. Die Achse des Karussells übt dabei eine Kraft aus: Der Impuls bleibt nicht erhalten, der Drehimpuls um diese Achse aber schon.

[Scheibe auf ruhende Scheibe](?mode=stoss&st=scheiben&m1=4&d1=0.3&s1=3&m2=4&d2=0.3&s2=0&sp=100) · [Gegensinnig drehende Scheiben](?mode=stoss&st=scheiben&m1=4&d1=0.3&s1=3&m2=2&d2=0.3&s2=-3&sp=100) · [Kind springt aufs Karussell](?mode=stoss&st=karussell&km=150&kr=1.5&nk=0&pm=40&pv=3&bet=90&sp=100)

## Wettrollen

Rollt ein Körper ohne zu gleiten eine schiefe Ebene hinab, so verteilt sich die Lageenergie auf die Bewegung des Schwerpunkts und die Drehung:

$$
m g h = \frac{1}{2} m v^2 + \frac{1}{2} J \omega^2 \qquad \omega = \frac{v}{r}
$$

Mit $k = \frac{J}{m r^2}$ folgt

$$
a = \frac{g \sin\alpha}{1 + k}
$$

Masse und Radius kürzen sich. Es zählt nur, **wie** die Masse verteilt ist. Zum Rollen braucht es Haftreibung. Sie reicht, solange $\mu \ge \tan\alpha \cdot \frac{k}{1+k}$. Sonst gleitet der Körper und dreht sich dabei, ein Teil der Energie wird zu Wärme.

[Wettrollen bei 15°](?mode=rollen&al=15&bm=1&br=5&mu=0.5&bk=kugel&tr=1.2) · [Schwer gegen leicht](?mode=rollen&al=15&bm=2&br=5&mu=0.5&bk=kugel&zw=1&tr=1) · [Steil und glatt](?mode=rollen&al=30&mu=0.2&bk=ring&tr=0.8)

## Kreisel, Komet und Vorbeiflug

**Präzession:** Ein schnell drehendes Rad, das nur an einem Ende der Achse am Seil hängt, fällt nicht herunter. Das Gewicht wirkt trotzdem. Sein Drehmoment $M = m g r$ ($r$: Abstand des Schwerpunkts vom Aufhängepunkt) ändert den Drehimpuls um $\Delta \vec{L} = \vec{M} \Delta t$ **quer** zur Achse. Die Achse schwenkt daher waagerecht mit

$$
\Omega = \frac{m g r}{J \omega}
$$

Die Formel gilt nur, solange $\Omega$ viel kleiner als $\omega$ ist. Ohne Eigendrehung ($\omega = 0$) kippt das Rad einfach.

**Zentralkraft:** Zieht eine Kraft immer zum selben Punkt, hat sie bezüglich dieses Punktes kein Drehmoment. Der Drehimpuls $m r v \sin\theta$ bleibt gleich, und die Verbindungslinie überstreicht in gleichen Zeiten gleiche Flächen. An den Scheiteln ist $\theta = 90°$, also $r_P v_P = r_A v_A$. Mehr dazu in [Planetenbahnen und Keplersche Gesetze](../planetenbahnen-keplersche-gesetze/).

**Gerade Bahn:** Ein kräftefreier Körper hat bezüglich eines Punktes $O$ den Drehimpuls $L = m v b$, wobei $b$ der Abstand der Bahn von $O$ ist. Er ist konstant, obwohl sich nichts dreht.

[Rad am Seil](?mode=kreisel&kt=felge&wm=2&wr=0.3&wd=0.15&wn=5) · [Rad ohne Drehung](?mode=kreisel&kt=felge&wn=0) · [Komet](?mode=kreisel&kt=planet&pa=2&pe=0.6&pp=0) · [Vorbeiflug](?mode=kreisel&kt=vorbei&vm=2&vv=3&vb=1.5&vx=-2)

## Ausprobieren

- [Drehstuhl](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=0): Sage vorher, wie viel mal schneller der Stuhl wird, und drücke dann auf Abspielen.
- [Körper vergleichen](?mode=traegheit&tt=koerper&kb=ring&mk=2&rk=0.3&ax=0): Welcher Körper hat bei gleicher Masse und gleichem Radius das größte $J$?
- [Wettrollen](?mode=rollen&al=15&tr=0): Tippe die Reihenfolge, bevor du abspielst.
- [Üben](?mode=ueben&qn=1): zwölf Aufgabenarten in zwei Niveaus, mit immer neuen Zahlen.

## Aufgaben

**1. Stange mit Massen.** Eine Stange (Masse 1 kg, Länge 2 m, Achse in der Mitte) trägt zwei Massen von je 2 kg im Abstand 0,8 m. Berechne $J$ und die Winkelbeschleunigung bei $M = 2\,\text{N·m}$. [Aufgabe laden](?mode=traegheit&tt=stange&ma=2&ra=0.8&mb=2&rb=0.8&ms=1&md=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

Stange: $\frac{1}{12} \cdot 1 \cdot 2^2 = 0{,}33\,\text{kg·m²}$. Je Masse: $2 \cdot 0{,}8^2 = 1{,}28\,\text{kg·m²}$. Zusammen $J \approx 2{,}89\,\text{kg·m²}$, also $\alpha = \frac{M}{J} \approx 0{,}69\,\text{rad/s²}$.

</details>

**2. Tür.** An einer Tür zieht man mit 50 N im Abstand 0,8 m von den Angeln unter 30° zur Türfläche. Die Tür hat 20 kg und ist 0,9 m breit ($J = \frac{1}{3} m b^2$). Berechne Drehmoment und Winkelbeschleunigung. [Aufgabe laden](?mode=traegheit&tt=moment&fk=50&rm=0.8&bw=30&_hide=1)

<details><summary>Lösung anzeigen</summary>

$M = 0{,}8 \cdot 50 \cdot \sin 30° = 20\,\text{N·m}$. $J = \frac{1}{3} \cdot 20 \cdot 0{,}9^2 = 5{,}4\,\text{kg·m²}$, also $\alpha \approx 3{,}7\,\text{rad/s²}$.

</details>

**3. Drehstuhl.** Person mit Stuhl: $1{,}5\,\text{kg·m²}$, in jeder Hand 3 kg. Die Hanteln werden von 0,9 m auf 0,2 m herangezogen, anfangs 0,5 Umdrehungen je Sekunde. Wie schnell dreht sich der Stuhl danach, und wie viel Arbeit leisten die Arme? [Aufgabe laden](?mode=pirouette&hm=3&r1=0.9&r2=0.2&n1=0.5&ph=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$J_1 = 1{,}5 + 2 \cdot 3 \cdot 0{,}9^2 = 6{,}36\,\text{kg·m²}$, $J_2 = 1{,}74\,\text{kg·m²}$. $n_2 = 0{,}5 \cdot \frac{6{,}36}{1{,}74} \approx 1{,}83$ Umdrehungen je Sekunde. $E_1 \approx 31{,}4\,\text{J}$, $E_2 \approx 114{,}7\,\text{J}$, die Arme leisten etwa 83,3 J.

</details>

**4. Zwei Scheiben.** Eine Scheibe (4 kg, Radius 0,3 m) dreht sich mit 3 Umdrehungen je Sekunde. Eine gleiche ruhende Scheibe fällt darauf und haftet. Berechne die gemeinsame Winkelgeschwindigkeit und die Wärme. [Aufgabe laden](?mode=stoss&st=scheiben&m1=4&d1=0.3&s1=3&m2=4&d2=0.3&s2=0&sp=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$J = \frac{1}{2} \cdot 4 \cdot 0{,}3^2 = 0{,}18\,\text{kg·m²}$ je Scheibe. $\omega = \frac{\omega_1}{2} = 3\pi \approx 9{,}42\,\text{rad/s}$. Vorher $E = \frac{1}{2} \cdot 0{,}18 \cdot (6\pi)^2 \approx 32{,}0\,\text{J}$, nachher die Hälfte. Wärme: etwa 16,0 J.

</details>

**5. Karussell.** Ein Kind (40 kg) läuft mit 3 m/s tangential auf ein ruhendes Karussell (Scheibe, 150 kg, Radius 1,5 m) zu und springt am Rand auf. Wie schnell dreht sich das Karussell danach? [Aufgabe laden](?mode=stoss&st=karussell&km=150&kr=1.5&nk=0&pm=40&pv=3&bet=90&sp=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

$J_K = \frac{1}{2} \cdot 150 \cdot 1{,}5^2 \approx 169\,\text{kg·m²}$, Kind am Rand $J = 40 \cdot 1{,}5^2 = 90\,\text{kg·m²}$. $L = 40 \cdot 3 \cdot 1{,}5 = 180\,\text{kg·m²/s}$. $\omega = \frac{180}{258{,}75} \approx 0{,}70\,\text{rad/s}$.

</details>

**6. Wettrollen.** Vollkugel, Vollzylinder und Ring rollen eine 2 m lange Rampe mit 15° Neigung hinab. In welcher Reihenfolge kommen sie an, und wie lange braucht die Kugel? [Aufgabe laden](?mode=rollen&al=15&mu=0.5&bk=kugel&tr=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Kugel, Zylinder, Ring. Kugel: $a = \frac{9{,}81 \cdot \sin 15°}{1 + 0{,}4} \approx 1{,}81\,\text{m/s²}$, $t = \sqrt{\frac{2 \cdot 2}{1{,}81}} \approx 1{,}49\,\text{s}$. Zylinder etwa 1,54 s, Ring etwa 1,78 s.

</details>

**7. Rad am Seil.** Eine Felge (2 kg, Radius 0,3 m, ganze Masse am Rand) dreht sich 5-mal je Sekunde und hängt 0,15 m neben ihrem Schwerpunkt. Wie lange dauert eine Präzessionsrunde? [Aufgabe laden](?mode=kreisel&kt=felge&wm=2&wr=0.3&wd=0.15&wn=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$J = 2 \cdot 0{,}3^2 = 0{,}18\,\text{kg·m²}$, $L = 0{,}18 \cdot 2\pi \cdot 5 \approx 5{,}65\,\text{kg·m²/s}$, $M = 2 \cdot 9{,}81 \cdot 0{,}15 \approx 2{,}94\,\text{N·m}$. $\Omega = \frac{M}{L} \approx 0{,}52\,\text{rad/s}$, eine Runde dauert etwa 12,1 s.

</details>

**8. Komet.** Ein Komet umläuft die Sonne auf einer Ellipse mit der großen Halbachse 2 AE und der Exzentrizität 0,6. Im Perihel ist er etwa 42,1 km/s schnell. Wie schnell ist er im Aphel? [Aufgabe laden](?mode=kreisel&kt=planet&pa=2&pe=0.6&pp=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$r_P = 2 \cdot (1 - 0{,}6) = 0{,}8$ AE, $r_A = 3{,}2$ AE. $v_A = v_P \cdot \frac{r_P}{r_A} \approx 42{,}1 \cdot 0{,}25 = 10{,}5\,\text{km/s}$.

</details>

## Häufige Fehlvorstellungen

- **„Bei der Pirouette bleibt die Energie gleich.“** Gleich bleibt der Drehimpuls. Die Energie wächst um die Arbeit der Arme.
- **„Schwere Kugeln rollen schneller.“** Masse und Radius kürzen sich, es zählt nur die Verteilung der Masse.
- **„Für das Trägheitsmoment zählt nur die Masse.“** Der Abstand zur Achse geht quadratisch ein.
- **„Ohne Drehung gibt es keinen Drehimpuls.“** Auch eine gerade Bahn hat bezüglich eines Punktes daneben einen Drehimpuls.
- **„Die Fliehkraft leistet die Arbeit.“** Im ruhenden Bezugssystem zieht die Armkraft nach innen und verrichtet selbst die Arbeit.
- **„Der Kreisel fällt nicht, weil keine Kraft wirkt.“** Gewicht und Seilkraft wirken. Das Drehmoment dreht den Drehimpuls, statt ihn zu kippen.

## Ideen für den Unterricht

- **Drehstuhl:** Erst die Drehzahl nach dem Heranziehen schätzen lassen, dann die Hanteln einholen.
- **Wettrollen:** Eine volle und eine leere Dose oder zwei Rollen mit gleichem Radius gleichzeitig starten.
- **Kreisel:** Ein Fahrradrad mit Achse am Seil aufhängen lassen, nur unter Anleitung und mit Schutz vor den Speichen.
- **Falsche Vorstellung:** Im Bereich Drehstuhl den Schalter für die falsche Annahme einschalten und begründen lassen, warum die Kurve nicht stimmen kann.
- **Üben:** Aufgaben über die Nummer teilen, damit alle dieselben Zahlen haben.

## Grenzen des Modells

- Die Achsen sind fest und reibungsfrei; Luftwiderstand gibt es nicht.
- Beim Drehstuhl zählen Körper und Stuhl als festes $J = 1{,}5\,\text{kg·m²}$, die Hanteln als Punktmassen, die Arme haben keine Masse.
- Die Rollkörper sind ideal (dünne Schalen, homogene Körper). Rollreibung wird vernachlässigt, $\mu$ ist für Haften und Gleiten gleich.
- Die Präzession ist die einfache Näherung ohne Nutation.
- Der Komet bewegt sich im Zweikörpermodell um die ruhende Sonne.
