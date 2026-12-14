---
description: "Technische Verfahren in der Sek. I: Ausbeute aus Massenverhältnissen, Energiebilanz eines Ofens mit Wärmerückgewinnung und das Gegenstromprinzip am Wärmetauscher; Kalkofen, Hochofen, Aufgaben."
---

## Worum geht es?

Im Reagenzglas genügt es, dass eine Reaktion „klappt“. In einer Fabrik zählt dazu: **Wie viel vom gewünschten Stoff kommt wirklich heraus? Wie viel Energie braucht es? Wie nutzt man die Wärme gut?** Diese Simulation zeigt drei Ideen, die in fast jedem technischen Verfahren vorkommen. Ein Gleichgewicht spielt hier keine Rolle (dazu gibt es die Simulationen zum Haber-Bosch-Verfahren und zum Prinzip von Le Chatelier).

### 1 · Ausbeute

Aus der Reaktionsgleichung lässt sich ausrechnen, wie viel Produkt **höchstens** entstehen kann: die **theoretisch mögliche Masse**. In der Praxis erhält man weniger. Die **Ausbeute** vergleicht beides:

$$\text{Ausbeute} = \frac{m(\text{tatsächlich erhalten})}{m(\text{theoretisch möglich})} \cdot 100\,\%$$

Rechenweg (Beispiel Kalkbrennen, CaCO₃ → CaO + CO₂, 1000 kg Kalkstein):

1. $n(\text{CaCO}_3) = m \div M = 1000\,\text{kg} \div 100{,}09\,\text{g/mol} = 9{,}99\,\text{kmol}$
2. Die Gleichung sagt: 1 mol Kalkstein gibt 1 mol Branntkalk, also $n(\text{CaO}) = 9{,}99\,\text{kmol}$.
3. $m(\text{CaO}) = n \cdot M = 9{,}99\,\text{kmol} \cdot 56{,}08\,\text{g/mol} \approx 560\,\text{kg}$.

Mehr als 560 kg Branntkalk sind aus 1000 kg reinem Kalkstein **nicht möglich**: Der Rest ist das Gas Kohlenstoffdioxid, das entweicht.

Warum bleibt die Ausbeute meist unter 100 %? Drei typische Gründe, die die Simulation als Regler anbietet:

- **Nicht vollständig umgesetzt:** Ein Teil des Einsatzstoffs reagiert nicht (zu kurze Zeit, zu kalt, schlecht gemischt).
- **Nebenreaktion:** Ein Teil wird zu einem anderen, unerwünschten Stoff.
- **Verlust beim Abtrennen:** Produkt bleibt am Gerät hängen, geht als Staub oder in der Schlacke verloren.

Die Ausbeute ist das Produkt der drei Anteile: $0{,}90 \cdot 0{,}95 \cdot 0{,}98 = 0{,}838$, also 83,8 %.

### 2 · Energiebilanz

Ein Ofen bekommt Energie (zugeführt, meist durch Brennstoff). Ein Teil wird **genutzt** (hier: die Wärme, die die Reaktion selbst braucht), der Rest geht **ungenutzt** weg: durch die Wand und mit dem heißen Abgas. Energie geht dabei nie verloren, sie verlässt den Ofen nur als Abwärme:

$$E_\text{zugeführt} = E_\text{Nutz} + E_\text{Wand} + E_\text{Abgas}$$

Die Reaktionswärme des Kalkbrennens folgt aus den Bildungsenthalpien: $\Delta_rH^\circ = -634{,}9 - 393{,}5 + 1207{,}6 = +179{,}2\,\text{kJ/mol}$, das sind etwa 3,2 MJ je kg Branntkalk. Der **Wirkungsgrad** ist Nutzenergie ÷ zugeführte Energie. Zwei Wege verbessern ihn: **dämmen** (weniger Wandverlust) und **Wärme zurückgewinnen** (heiße Abgase heizen Kalkstein oder Luft vor). Das spart Brennstoff, ohne dass die Reaktion weniger Energie braucht.

### 3 · Gegenstromprinzip

Ein **Wärmetauscher** überträgt Wärme von einem heißen auf einen kalten Strom durch eine Rohrwand. Es gibt zwei Möglichkeiten:

- **Gleichstrom:** beide Ströme fließen in dieselbe Richtung. Am Anfang ist der Temperaturunterschied groß, am Ende klein; beide Temperaturen nähern sich an. Das kalte Gut wird höchstens so warm wie die Mischtemperatur.
- **Gegenstrom:** die Ströme fließen entgegengesetzt. Über die ganze Länge bleibt ein Temperaturunterschied. Das kalte Gut kann fast die Eintrittstemperatur des heißen erreichen.

Im Diagramm sieht man beide Temperaturen entlang des Rohrs. **Das ist ein Modell:** gleichbleibende Wärmekapazitäten, der Wärmestrom ist proportional zum Temperaturunterschied. Wirkliche Geräte haben Rohrbündel, Verwirbelung und Verschmutzung.

**Beispiele aus der Technik:** Im **Hochofen** sinken Erz und Koks von oben nach unten, das heiße Gas steigt von unten nach oben: Das Erz wird vorgewärmt, das Gas kühlt ab, bevor es oben austritt. Im **Kalkschachtofen** wandert der Stein nach unten, Luft und Gas steigen nach oben. Im **Heizungs- und Industriewärmetauscher** strömen Wasser oder Luft in getrennten Rohren aneinander vorbei.

### Kontinuierlich oder Batch?

| | Batch (Ansatz) | kontinuierlich |
|---|---|---|
| Ablauf | Einfüllen, reagieren lassen, entleeren, neu beginnen | Einsatzstoffe laufen ständig hinein, Produkt ständig heraus |
| Beispiel | Seife im Kessel, Medikamente in kleinen Mengen | Hochofen, Kalkschachtofen, Ammoniak-Anlage |
| Vorteil | flexibel für viele Produkte, kleine Mengen | gleichmäßige Qualität, gut für große Mengen, Wärme lässt sich zurückgewinnen |
| Nachteil | Leerzeiten zum Füllen, Heizen und Abkühlen | Anlage muss durchlaufen, Umstellen ist aufwendig |

## Ausprobieren

1. **Ohne Verluste:** Alle Regler auf 100 % bzw. 0 %. Dann gilt Ausbeute = 100 %. [Beispiel laden](?mode=ausbeute&re=kalk&m=1000&u=100&ne=0&vl=0)
2. **Kalkbrennen mit Verlusten:** Beobachte, in welche Farbe die Verluste fallen. [Beispiel laden](?mode=ausbeute&re=kalk&m=1000&u=92&ne=4&vl=3)
3. **Eisen im Hochofen:** Das Verhältnis 1 mol Fe₂O₃ zu 2 mol Fe ändert die Rechnung. [Beispiel laden](?mode=ausbeute&re=eisen&m=1000&u=88&ne=6&vl=5)
4. **Schlecht gedämmter Ofen:** Wie viel Energie geht durch die Wand? [Beispiel laden](?mode=energie&wd=25&rg=0)
5. **Mit Rückgewinnung:** Wie viel Kohle sparst du? [Beispiel laden](?mode=energie&wd=8&rg=70)
6. **Gleichstrom:** Beide Temperaturen nähern sich an. [Beispiel laden](?mode=gegenstrom&fl=gleich&ex=tauscher&k=3&rr=1&thI=90&tcI=20)
7. **Gegenstrom:** Der Unterschied bleibt über die ganze Länge. [Beispiel laden](?mode=gegenstrom&fl=gegen&ex=tauscher&k=3&rr=1&thI=90&tcI=20)
8. **Kalkschachtofen:** Gas steigt auf, Stein sinkt ab. [Beispiel laden](?mode=gegenstrom&fl=gegen&ex=kalkofen&k=4&rr=1&thI=1000&tcI=20)
9. **Hochofen:** Das Gas erwärmt das Erz im Gegenstrom. [Beispiel laden](?mode=gegenstrom&fl=gegen&ex=hochofen&k=5&rr=1&thI=1200&tcI=20)

## So benutzt du die Simulation

- **Ausbeute:** Wähle die Reaktion und die Masse. Stelle die drei Verlustregler ein. Das Bild zeigt Gleichung, Rechenweg, Balken (eingesetzt, theoretisch, erhalten) und 20 Portionen des Einsatzstoffs, gefärbt nach ihrem Verbleib.
- **Energiebilanz:** Stelle Wandverlust und Rückgewinnung ein. Die Breite der Bänder zeigt die Energiemenge je kg Branntkalk.
- **Gegenstromprinzip:** Schalte zwischen Gleich- und Gegenstrom um, ändere Länge und Durchfluss. Mit dem Abspielknopf strömen die Punkte durch die Rohre.
- **Üben:** Aufgaben auf zwei Niveaus; gib die Zahl bzw. die Nummer der richtigen Antwort ein.
- Mit dem Schalter „Zahlenwerte“ blendest du die Ergebnisse aus, um erst zu schätzen und dann zu prüfen.

## Aufgaben

**1. Theoretische Masse.** Aus 1000 kg Kalkstein soll Branntkalk entstehen. Wie viel kg CaO sind theoretisch möglich? [Aufgabe laden](?mode=ausbeute&re=kalk&m=1000&u=100&ne=0&vl=0&_hide=1)

<details>
<summary>Lösung</summary>

$n(\text{CaCO}_3) = 1000\,\text{kg} \div 100{,}09\,\text{g/mol} = 9{,}99\,\text{kmol}$. Das Verhältnis ist 1 : 1, also $n(\text{CaO}) = 9{,}99\,\text{kmol}$ und $m = 9{,}99 \cdot 56{,}08 = 560\,\text{kg}$ (genauer 560,3 kg).

</details>

**2. Ausbeute berechnen.** Der Umsatz beträgt 90 %, 5 % des Umgesetzten gehen in Nebenprodukte, 2 % gehen beim Abtrennen verloren. Wie groß ist die Ausbeute und wie viel kg Branntkalk erhält man aus 1000 kg Kalkstein? [Aufgabe laden](?mode=ausbeute&re=kalk&m=1000&u=90&ne=5&vl=2&_hide=1)

<details>
<summary>Lösung</summary>

$0{,}90 \cdot 0{,}95 \cdot 0{,}98 = 0{,}838$, die Ausbeute beträgt 83,8 %. Erhalten werden $0{,}838 \cdot 560{,}3\,\text{kg} \approx 470\,\text{kg}$ CaO.

</details>

**3. Eisen aus Eisenoxid.** Aus 1000 kg Eisen(III)-oxid gewinnt man Eisen (Umsatz 88 %, Nebenreaktion 6 %, Verlust 5 %). Wie viel kg Eisen erhält man? [Aufgabe laden](?mode=ausbeute&re=eisen&m=1000&u=88&ne=6&vl=5&_hide=1)

<details>
<summary>Lösung</summary>

Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂: 1 mol Fe₂O₃ gibt 2 mol Fe. $n(\text{Fe}_2\text{O}_3) = 6{,}26\,\text{kmol}$, $n(\text{Fe}) = 12{,}52\,\text{kmol}$, theoretisch $m = 12{,}52 \cdot 55{,}85 = 699\,\text{kg}$. Ausbeute $0{,}88 \cdot 0{,}94 \cdot 0{,}95 = 0{,}786$, erhalten $\approx 550\,\text{kg}$ Eisen.

</details>

**4. Welcher Verlust?** In der Branntkalk-Lieferung findest du noch Kalkstein-Reste. Welchen Verlustgrund zeigt das? Lade das Beispiel und überlege, welcher Regler zu dieser Beobachtung passt. [Beispiel laden](?mode=ausbeute&re=kalk&m=1000&u=70&ne=0&vl=0)

<details>
<summary>Lösung</summary>

Der Einsatzstoff hat nicht vollständig reagiert: Der Regler „Umsatz“ steht unter 100 % (hier werden 30 % nicht umgesetzt). Abhilfe: länger oder heißer brennen, kleinere Steine, damit auch der Kern der Steine heiß wird.

</details>

**5. Energiesumme.** Ein Ofen bekommt 100 MJ, nutzt 45 MJ und verliert 12 MJ durch die Wand. Wie viel MJ verlassen ihn mit dem Abgas? Wie groß ist der Wirkungsgrad?

<details>
<summary>Lösung</summary>

$100 - 45 - 12 = 43\,\text{MJ}$ mit dem Abgas. Wirkungsgrad $= 45 \div 100 = 45\,\%$.

</details>

**6. Dämmen und zurückgewinnen.** Vergleiche den schlecht gedämmten Ofen (Wandverlust 25 %, keine Rückgewinnung) mit dem guten (8 %, 70 % Rückgewinnung). Wie viel kg Kohle je Tonne Branntkalk spart man? [Aufgabe laden](?mode=energie&wd=25&rg=0&_hide=1)

<details>
<summary>Lösung</summary>

Schlecht: $(3{,}2 + 2{,}4) \div 0{,}75 = 7{,}46\,\text{MJ/kg}$, das sind etwa 257 kg Kohle je Tonne (Heizwert 29 MJ/kg). Gut: $(3{,}2 + 2{,}4 \cdot 0{,}3) \div 0{,}92 = 4{,}26\,\text{MJ/kg}$, etwa 147 kg Kohle. Ersparnis rund 110 kg je Tonne, also etwa 43 %. Der Wirkungsgrad steigt von 43 % auf 75 %.

</details>

**7. Gleich- oder Gegenstrom?** Heißes Wasser (90 °C) erwärmt kaltes Wasser (20 °C), gleiche Durchflüsse, gleiche Länge. Wie warm wird das kalte Wasser im Gleich- und im Gegenstrom? [Aufgabe laden](?mode=gegenstrom&fl=gleich&ex=tauscher&k=3&rr=1&thI=90&tcI=20&_hide=1)

<details>
<summary>Lösung</summary>

Gleichstrom: etwa 55 °C (höchstens die Mischtemperatur 55 °C). Gegenstrom: $90 - 70 \div (1 + 3) = 72{,}5\,\text{°C}$. Der Gegenstrom überträgt etwa 75 % der größtmöglichen Wärme, der Gleichstrom nur etwa 50 %.

</details>

**8. Kalkofen als Gegenstrom.** Im Modell strömt 1000 °C heißes Gas gegen 20 °C kalten Stein. Wie heiß ist der Stein, wenn er an die Brennzone kommt (Länge 4)? Warum ist das gut? [Aufgabe laden](?mode=gegenstrom&fl=gegen&ex=kalkofen&k=4&rr=1&thI=1000&tcI=20&_hide=1)

<details>
<summary>Lösung</summary>

$1000 - 980 \div 5 = 804\,\text{°C}$. Das Brennen muss den Stein nur noch von etwa 800 auf die Reaktionstemperatur heizen; das Abgas verlässt den Ofen dagegen kühl. Das spart Brennstoff.

</details>

**9. Übungsaufgaben.** [Aufgabe laden](?mode=ueben&qn=1&_hide=1)

## Ideen für den Unterricht

- **Einstieg:** Schüler schätzen, wie viel Branntkalk aus 1000 kg Kalkstein entsteht. Die meisten sagen „fast alles“ (Fehlvorstellung: Gas hat keine Masse). Dann in der Ansicht „Ausbeute“ den Rechenweg nachvollziehen.
- **Ausbeute und Reinheit trennen:** Die Simulation geht von reinem Einsatzstoff aus. Verunreinigungen im Kalkstein (Ton, Quarz) wirken wie ein zusätzlicher Verlust.
- **Energie bleibt erhalten:** Wärme geht nicht verloren, sie wird nur nicht genutzt. Man kann Wärme zurückgewinnen, aber nie mehr, als zugeführt wurde.
- **Gegenstrom handeln:** Zwei Schüler gehen als „heißes“ und „kaltes“ Wasser in gleicher bzw. entgegengesetzter Richtung an der Tafel entlang und notieren die Temperatur an Messpunkten. Dann mit der Simulation vergleichen.
- **Schulversuch Gegenstrom:** Zwei ineinander gesteckte Schläuche (Liebigkühler!) mit Wasser; Kühlwasser einmal im Gleichstrom, einmal im Gegenstrom durchlaufen lassen und die Austrittstemperatur messen. Schutzbrille tragen, heißes Wasser vorsichtig handhaben.
- **Betriebserkundung:** Wo im Betrieb werden Abwärme, Gegenstrom und Ausbeute genutzt? Die Simulation liefert die Begriffe für die Fragen.

### Typische Fehlvorstellungen

- „Die Ausbeute ist 100 %, wenn man alles einsetzt.“ Auch sauberer Einsatzstoff geht verloren oder reagiert nicht ganz.
- „Wärme, die der Ofen nicht nutzt, ist weg.“ Sie verlässt den Ofen als Abwärme und lässt sich zum Teil zurückholen.
- „Gleichstrom und Gegenstrom übertragen gleich viel Wärme.“ Der Gegenstrom hält den Temperaturunterschied über die ganze Länge.

### Grenzen des Modells

- Die drei Verlustarten sind unabhängige Faktoren; in Anlagen hängen sie von Temperatur, Zeit und Gleichgewicht ab.
- Die Ofenwerte (Abgaswärme 2,4 MJ je kg Branntkalk, Wandverlust 5 bis 30 %) sind Richtwerte in der Größenordnung moderner Kalköfen, keine Messwerte. Heizwert Steinkohle etwa 29 MJ/kg (Richtwert).
- Der Wärmetauscher hat konstante Wärmekapazitäten und einen Wärmestrom proportional zum Temperaturunterschied. Rohrbündel, Strömungsform und Verschmutzung fehlen.
- Molare Masse und Bildungsenthalpien stammen aus den Tabellen des Chemie-Kerns (IUPAC, CRC Handbook).

**Sicherheit:** Beim echten Versuch mit Brennerflammen und heißem Wasser Schutzbrille tragen; Kalkbrennen ist im Schulversuch nur in kleinen Mengen und unter Aufsicht möglich (Branntkalk reagiert mit Wasser stark ätzend).
