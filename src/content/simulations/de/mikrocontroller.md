---
description: "Ein erfundenes Board programmieren: Sensoren lesen, LEDs und Lüfter schalten, mit Pulsen dimmen, messen, regeln und prüfen, was vernetzte Geräte verraten."
---

## Wie weiß ein Lüfter, wann er laufen soll?

In einem Zimmer wird es warm. Kurz darauf surrt ein Lüfter los. Niemand hat ihn angeschaltet. Wer hat das entschieden?

Ein winziger Computer, ein **Mikrocontroller**. Er arbeitet in drei Schritten:

- **Eingabe:** Ein **Sensor** misst etwas, oder jemand drückt einen Taster.
- **Verarbeitung:** Das Programm vergleicht und entscheidet.
- **Ausgabe:** Ein **Aktor** tut etwas, etwa eine LED, ein Motor oder ein Lautsprecher.

Hier übst du an einem **erfundenen Board**. Es hat 5 × 5 LEDs, die Taster A und B, einen Lichtsensor (0 bis 255), einen Temperatursensor in °C und einen Lüftermotor (0 bis 100 %). Alle Messwerte und Daten sind erfunden.

[Programmieren](?mode=programm&lv=herz&pt=0) · [LED dimmen](?mode=pulse&ad=30&af=100) · [Messwert als Zahl](?mode=sensor&ss=dreh&sx=50&sb=3) · [Messreihe](?mode=messen&mc=zimmer&me=30&ml=22&mi=1&mw=1) · [Steuern und Regeln](?mode=regeln&rm=regeln&rt=20&rg=1&ro=5&rw=0) · [Internet der Dinge](?mode=iot&ie=15&iw=server&il=ok) · [Üben](?mode=ueben&qn=1)

## Die sieben Ansichten

- **Programmieren:** Wähle bei „Auftrag“ eine Aufgabe. Baue mit Blöcken oder schreibe Text. Mit ▶ läuft die Zeit, in der Zeitleiste kannst du springen.
- **LED dimmen:** Stelle „Anteil „an““ und „Pulse je Sekunde“ ein.
- **Messwert als Zahl:** Wähle Sensor und Bits. Stelle die „Messgröße“ ein oder tippe ins Diagramm.
- **Messreihe:** Wähle „Ort“, den Abstand der Messungen und eine „Schwelle“. Tippe einen Messwert an.
- **Steuern und Regeln:** Heizen nach der Uhr oder nach der Temperatur, auch mit offenem Fenster.
- **Internet der Dinge:** Ein Bewegungsmelder und eine Lampe. Wer entscheidet, und was erfährt der Server?
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Programmieren

Ein Durchlauf hat 24 **Zeitpunkte**, nummeriert von 0 bis 23. Zeit vergeht nur bei `wait(n)`. Alle Befehle davor wirken im selben Augenblick.

| Befehl | Wirkung |
|---|---|
| `show_heart()`, `show_sun()`, `show_moon()` | ein Bild auf den LEDs |
| `show_number(n)` | eine Ziffer von 0 bis 9 |
| `led(x, y)` | eine LED an, x nach rechts, y nach unten, beide ab 0 |
| `clear()` | alle LEDs aus |
| `motor(p)` | Lüfter mit p Prozent |
| `wait(n)` | n Zeitpunkte warten |
| `button_a()`, `button_b()` | ist der Taster jetzt gedrückt? |
| `light()`, `temperature()` | Messwert jetzt |

**LEDs und Motor behalten ihren Zustand.** Sie bleiben an, bis ein neuer Befehl kommt. Ein Tasterdruck gilt genau an seinem Zeitpunkt. Wartet das Programm gerade, verpasst es ihn.

Ein Controller soll nie fertig sein. Darum steht fast alles in einer **Endlosschleife** `while True:`. Ohne Schleife prüft das Programm einen Sensor nur einmal. Ohne `wait` in der Schleife kommt die Zeit nicht voran. Die Simulation bricht dann nach 3000 Schritten ab und erklärt warum.

Das Nachtlicht zeigt das Grundmuster: messen, mit einem **Schwellwert** vergleichen, schalten.

```python
while True:
    if light() < 100:
        show_moon()
    else:
        clear()
    wait(1)
```

Beim Lüfter gibt es ein Problem: Schwankt die Temperatur um die Schwelle, geht der Motor ständig an und aus. Das heißt **Flattern**. Abhilfe schaffen **zwei Schwellen** mit Abstand. Man nennt das auch **Hysterese**.

```python
while True:
    if temperature() > 26:
        motor(100)
    if temperature() < 24:
        motor(0)
    wait(1)
```

Zwischen 24 und 26 °C bleibt der Motor, wie er ist. Am ersten Tag des Auftrags schaltet er so 3-mal um, mit einer einzigen Schwelle bei 25 °C 9-mal.

Die Aufträge werden an **zwei verschiedenen Tagen** geprüft. Ein Programm, das nur Tag 1 auswendig nachspielt, reicht also nicht. „Startprogramm“ und „Musterlösung“ setzen das Programm neu.

[Herzschlag](?mode=programm&lv=herz&pt=0) · [Lauflicht](?mode=programm&lv=lauflicht&pt=6) · [Klickzähler](?mode=programm&lv=zaehler&pt=0&pd=1) · [Nachtlicht](?mode=programm&lv=nachtlicht&pt=12&pd=1) · [Lüfter ohne Flattern](?mode=programm&lv=regler&pt=13&pd=1) · [Messreihe](?mode=programm&lv=logger&pt=0&pd=1) · [Eigenes Projekt](?mode=programm&lv=frei&pt=0)

## LED dimmen

Ein digitaler Ausgang kennt nur zwei Zustände: **an** (3,3 V) oder **aus** (0 V). Wie wird eine LED dann halb so hell?

Der Ausgang schaltet sehr schnell um. Die Zeit zwischen zwei Starts heißt **Periode**. Davon ist der Ausgang einen Teil lang an. Dieses Verfahren heißt **Pulsweitenmodulation** (PWM).

Bei 30 % Anteil und 100 Pulsen je Sekunde dauert eine Periode 10 ms. Davon ist die LED 3 ms an und 7 ms aus. Im Mittel sind das 0,3 · 3,3 V = **0,99 V**. Ein Ausgang mit 8 Bit bekommt dafür den Wert 77 von 255.

Die LED leuchtet nie mit 0,99 V. Sie ist immer ganz an oder ganz aus. Nur der **Anteil** ändert sich. Das Auge mittelt die schnellen Pulse, die LED wirkt gedimmt.

Bei 50 % sind es 1,65 V (Wert 128), bei 75 % 2,48 V (Wert 191). Zu wenige Pulse sieht man als einzelne Blitze: Unter etwa 50 Pulsen je Sekunde gilt das Licht hier als **flackernd**. Das ist vereinfacht.

[30 % dimmen](?mode=pulse&ad=30&af=100) · [Halb an](?mode=pulse&ad=50&af=100) · [Zu langsam: 10 Pulse](?mode=pulse&ad=50&af=10) · [Immer an](?mode=pulse&ad=100&af=100)

## Messwert als Zahl

Ein Sensor liefert oft eine **Spannung**. Der Controller rechnet aber nur mit Zahlen. Dazwischen arbeitet der **Analog-Digital-Wandler**.

Er teilt den Messbereich in gleich breite Stufen. Mit n Bit gibt es 2ⁿ Stufen. Die Zahl ist

**Zahl = ⌊Anteil · 2ⁿ⌋**, höchstens 2ⁿ − 1.

„Anteil“ ist die Stellung zwischen kleinstem und größtem Wert, von 0 bis 1. Die Klammern ⌊ ⌋ heißen: abrunden.

Beim Drehregler in der Mitte mit 3 Bit: 0,5 · 8 = 4. Die Zahlen gehen von 0 bis 7. Eine Stufe ist 270° : 8 = **33,75°** breit.

Ein Temperatursensor bei 23 °C (Bereich −10 bis 50 °C) liefert mit 3 Bit die Zahl 4 (Stufe 7,5 °C), mit 8 Bit 140 (0,23 °C) und mit 10 Bit 563 (0,06 °C).

Jedes Bit mehr **verdoppelt** die Zahl der Stufen. Alle Werte in einer Stufe sehen für den Controller gleich aus. Er kann nur die Stufe kennen. Zurückgerechnet nimmt die Simulation die **Mitte** der Stufe. Der Fehler ist dann höchstens eine halbe Stufe.

[Drehregler, 3 Bit](?mode=sensor&ss=dreh&sx=50&sb=3) · [Licht, 3 Bit](?mode=sensor&ss=licht&sx=40&sb=3) · [Temperatur, 10 Bit](?mode=sensor&ss=temperatur&sx=55&sb=10)

## Messreihe

Wer wissen will, wie sich etwas ändert, misst wiederholt und speichert die Werte in einer **Liste**. Ein Controller sieht aber nur, was er wirklich misst.

Die Simulation zeigt den Zeitraum von 8 bis 14 Uhr mit drei erfundenen Verläufen. Im Klassenzimmer wird es von 18 auf 23 °C wärmer. Alle 30 Minuten gemessen entstehen 13 Werte. Sie haben den Mittelwert 21,1 °C, fünf liegen über 22 °C. Die Liste zählt ab 0, wie in Python.

Jetzt wird es knifflig. Im Verlauf **Kurz gelüftet** steht um 10:20 Uhr das Fenster offen. In Wirklichkeit fällt die Temperatur auf 14,4 °C.

| Messen alle | kleinster gemessener Wert |
|---|---|
| 5 oder 10 Minuten | 14,4 °C |
| 15 Minuten | 15,5 °C |
| 30 oder 60 Minuten | 17,3 °C |
| 120 Minuten | 18,0 °C |

Der **Kühlschrank** ist noch tückischer. Sein Kompressor schaltet im Stundentakt, die Temperatur schwankt zwischen 4 und 8 °C. Misst du alle 60 Minuten, liest du jedes Mal **5,8 °C**. Die Werte sehen völlig ruhig aus, aber es ist nicht ruhig. Der Messabstand passt genau zum Takt.

Merke: Was zwischen zwei Messungen passiert, sieht der Controller nicht. Miss so oft, dass auch kurze Änderungen erfasst werden. Mehr dazu in [Analog und digital](../../daten-und-codierung/analog-und-digital/).

[Klassenzimmer](?mode=messen&mc=zimmer&me=30&ml=22&mi=1&mw=1) · [Kurz gelüftet](?mode=messen&mc=fenster&me=60&ml=22&mi=1&mw=1) · [Kühlschrank stündlich](?mode=messen&mc=kuehlschrank&me=60&ml=7&mi=1&mw=1) · [Kühlschrank alle 5 Minuten](?mode=messen&mc=kuehlschrank&me=5&ml=7&mi=1&mw=1)

## Steuern und Regeln

Beide heizen ein Zimmer. Der Unterschied steckt darin, ob das Ergebnis **zurückgemeldet** wird.

- **Steuern:** Eine Uhr schaltet die Heizung, etwa 6 von 10 Minuten. Sie weiß nicht, wie warm es ist.
- **Regeln:** Ein Sensor misst. Das Programm vergleicht mit dem **Sollwert** und schaltet danach. Der Messwert geht zurück zum Vergleich.

Im Modell wird es je Minute um 0,5 °C wärmer, wenn die Heizung läuft. Zugleich gehen 2 % des Unterschieds zu draußen verloren, bei offenem Fenster 5 %. Das Zimmer startet bei 16 °C. Der Lauf dauert 180 Minuten.

Bei 5 °C draußen, Sollwert 20 °C und 1 °C Abstand zeigen die letzten zwei Stunden:

| Verfahren | Fenster zu | Fenster 20 Minuten offen |
|---|---|---|
| Regeln | 19,4 bis 20,6 °C | 16,6 bis 20,6 °C, danach wieder im Bereich |
| Steuern (6 von 10 Minuten) | 18,4 bis 20,5 °C | 13,4 bis 20,0 °C |

Die Uhr merkt vom offenen Fenster nichts. Sie schaltet weiter wie vorher. Die Regelung heizt länger, sobald es kalt wird.

Auch beim Regeln hilft der Abstand. Ohne Abstand schaltet die Heizung bei geschlossenem Fenster **131-mal**, mit 1 °C Abstand 32-mal, mit 4 °C nur 9-mal. Dafür schwankt die Temperatur dann stärker: von 17,8 bis 22,1 °C.

Die Heizung hat eine Grenze. Bei −10 °C draußen erreicht sie höchstens 15 °C. Dann hilft auch die beste Regelung nicht.

[Uhr, Fenster offen](?mode=regeln&rm=steuern&rs=6&ro=5&rw=1) · [Regeln, Fenster offen](?mode=regeln&rm=regeln&rt=20&rg=1&ro=5&rw=1) · [Ohne Abstand](?mode=regeln&rm=regeln&rt=20&rg=0&ro=5&rw=0) · [Zu kalt draußen](?mode=regeln&rm=regeln&rt=20&rg=1&ro=-10&rw=0)

## Internet der Dinge

Viele Geräte sind heute mit dem Internet verbunden. Man spricht vom **Internet der Dinge** (IoT). Hier schaltet ein Bewegungsmelder eine Lampe in einer erfundenen Wohnung.

- **Server entscheidet:** Jeder Messwert geht zum Server. Er schickt den Befehl an die Lampe zurück.
- **Gerät entscheidet selbst:** Die Lampe wird vor Ort geschaltet. Nur Änderungen werden gemeldet.

| | Server, alle 15 Minuten | Gerät selbst |
|---|---|---|
| Nachrichten am Tag | 96 | 8 |
| Daten am Tag | 9600 Byte | 800 Byte |
| Batterie (2000 mAh) | etwa 641 Tage | mehr als 5 Jahre |
| Lampe bei Internetausfall | bleibt dunkel | leuchtet trotzdem |

Rechnung zur Batterie: 0,24 mAh am Tag im Schlaf, dazu 96 · 0,03 mAh = 2,88 mAh. Zusammen 3,12 mAh. 2000 : 3,12 ≈ 641 Tage. Alle Werte sind erfunden, aber in üblicher Größenordnung.

Die Meldungen verraten mehr, als man denkt. Von **8:00 bis 16:30 Uhr** bewegt sich niemand. Vermutlich ist niemand zu Hause. Das gilt auch, wenn das Gerät nur Änderungen meldet. Selbst wenige Daten erzählen also etwas über Menschen.

[Alle 15 Minuten](?mode=iot&ie=15&iw=server&il=ok) · [Jede Minute](?mode=iot&ie=1&iw=server&il=ok) · [Gerät entscheidet](?mode=iot&iw=lokal&il=ok) · [Internet ausgefallen](?mode=iot&ie=15&iw=server&il=aus)

## Vernetzte Geräte mit Bedacht nutzen

- **Weniger senden:** Oft reicht die Entscheidung vor Ort. Seltene oder zusammengefasste Werte verraten weniger.
- **Absichern:** Voreingestellte Passwörter sofort ändern und Aktualisierungen einspielen, sonst benutzen Fremde das Gerät.
- **Nachfragen:** Wer bekommt die Daten, wie lange werden sie gespeichert, kann man sie löschen? Mehr in [Datenspuren](../../informatik-und-gesellschaft/datenspuren/).
- **Ausfall planen:** Heizung oder Licht sollten auch ohne Verbindung funktionieren.

## Grenzen und Vertiefung

**Ein erfundenes Board.** Das hier ist **keine Bauanleitung**. Es gibt keine Hinweise zum Verdrahten. In echter Elektronik braucht man unter anderem Vorwiderstände und Motortreiber, Taster prellen, Messwerte rauschen und Programme können unterbrochen werden. Auch die Trägheit eines Heizkörpers fehlt. Die Zahlen sind zum Lernen da.

**Weiterlesen:** Wie man Schleifen und Bedingungen übt, zeigt [Roboter programmieren](../../algorithmen-programmierung/roboter-programmieren/). Was im Inneren rechnet, steht bei [Logikgatter](../logikgatter-schaltnetze/) und [Computeraufbau](../computer-aufbau-eva-prinzip/). Warum ein Wandler Bits braucht, erklären [Binärzahlen](../../daten-und-codierung/binaerzahlen/).

### Für Ältere: In Python nachbauen

Das Programm zählt, wie oft ein Motor umschaltet. Bei ganzen Zahlen wirken `oben = 25` und `unten = 26` wie eine einzige Schwelle.

```python
temperaturen = [22, 23, 24, 25, 26, 25, 26, 25, 26, 27, 28, 27]
def zaehle_wechsel(oben, unten):
    an, wechsel = False, 0
    for t in temperaturen:
        neu = an
        if t > oben:
            neu = True
        if t < unten:
            neu = False
        if neu != an:
            wechsel = wechsel + 1
        an = neu
    return wechsel
print("eine Schwelle:", zaehle_wechsel(25, 26))
print("zwei Schwellen:", zaehle_wechsel(26, 24))
```

```text
eine Schwelle: 5
zwei Schwellen: 1
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Ein Programm reagiert von selbst, sobald sich etwas ändert.“ | Es prüft nur, wenn es läuft. Dafür braucht es eine Schleife. |
| „Eine LED geht aus, wenn der Befehl vorbei ist.“ | Sie behält ihren Zustand, bis ein neuer Befehl kommt. |
| „Dimmen heißt, weniger Spannung anlegen.“ | Bei PWM bleibt die Spannung an oder aus, nur der Anteil ändert sich. |
| „Ein Sensor misst beliebig genau.“ | Ein Wandler kennt nur seine Stufen. Mit wenigen Bits sind sie breit. |
| „Zwischen zwei Messungen ist nichts passiert.“ | Das kann niemand aus der Liste wissen. |
| „Steuern und Regeln sind dasselbe.“ | Nur beim Regeln geht der Messwert zurück zum Vergleich. |
| „Ein Bewegungsmelder verrät nichts Persönliches.“ | Aus den Meldungen folgt oft, wann vermutlich niemand da ist. |

## Aufgaben

Vermute zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vermuten.** Das Programm aus „Herzschlag“ beginnt so: `show_heart()`, `wait(1)`, `clear()`, `wait(1)`, ohne Schleife. Was zeigt das Board zum Zeitpunkt 2? [Zur Aufgabe](?mode=programm&lv=herz&pt=2&_hide=1)

<details><summary>Lösung</summary>

**Nichts, alle LEDs sind aus.** Das Programm ist schon zu Ende. Ein blinkendes Herz braucht `while True:`.

</details>

**2. Drei Schritte.** Ordne zu: Temperatursensor, Lüftermotor, Vergleich im Programm. Was ist Eingabe, Verarbeitung, Ausgabe? [Zur Aufgabe](?mode=programm&lv=luefter&pt=0&pd=1&_hide=1)

<details><summary>Lösung</summary>

**Eingabe:** Temperatursensor. **Verarbeitung:** der Vergleich im Programm. **Ausgabe:** Lüftermotor. Sensoren liefern Eingaben, Aktoren führen Ausgaben aus.

</details>

**3. Erst vermuten.** Im Lauflicht fehlt `clear()`. Wie viele LEDs leuchten zum Zeitpunkt 3? [Zur Aufgabe](?mode=programm&lv=lauflicht&pt=3&_hide=1)

<details><summary>Lösung</summary>

**4 LEDs** (x = 0 bis 3). Keine LED geht von selbst aus. Ergänze `clear()` vor `led(x, 2)`.

</details>

**4. Nachtlicht.** Das Startprogramm prüft die Helligkeit nur einmal, zum Zeitpunkt 0. Damals war es dunkel. Was zeigt das Board zum Zeitpunkt 12 bei hellem Licht? [Zur Aufgabe](?mode=programm&lv=nachtlicht&pt=12&pd=1&_hide=1)

<details><summary>Lösung</summary>

**Den Mond.** Der Befehl wurde einmal ausgeführt, danach endete das Programm. Die Lösung mit `while True:` und `wait(1)` steht oben bei „Programmieren“.

</details>

**5. Pulse.** Ein Puls mit Pause dauert 10 ms. Der Ausgang soll 75 % der Zeit an sein. Wie lange ist er je Puls an, und was ist die mittlere Spannung? Prüfe danach: Stelle 75 % ein und decke auf. [Zur Aufgabe](?mode=pulse&ad=50&af=100&_hide=1)

<details><summary>Lösung</summary>

**7,5 ms** an, 2,5 ms aus. Mittlere Spannung: 0,75 · 3,3 V ≈ **2,48 V**.

</details>

**6. Stufen.** Der Lichtsensor steht bei 44 %. Der Wandler hat 3 Bit. Welche Zahl speichert der Controller? Ändert sich die Zahl, wenn es auf 49 % heller wird? [Zur Aufgabe](?mode=sensor&ss=licht&sx=44&sb=3&_hide=1)

<details><summary>Lösung</summary>

0,44 · 8 = 3,52, abgerundet **3**. Bei 49 %: 3,92, wieder **3**. Die Stufe reicht von 37,5 % bis 50 %. Der Controller merkt nichts.

</details>

**7. Zählen.** Alle 30 Minuten wird von 8 bis 14 Uhr gemessen, auch am Anfang und Ende. Wie viele Werte stehen in der Liste? Prüfe danach: Stelle 30 Minuten ein. [Zur Aufgabe](?mode=messen&mc=zimmer&me=60&ml=22&mi=1&_hide=1)

<details><summary>Lösung</summary>

6 Stunden sind 360 Minuten. 360 : 30 = 12 Abstände, dazu der erste Wert: **13**.

</details>

**Erhöhtes Niveau**

**8. Erst vermuten.** Der Kühlschrank wird alle 60 Minuten gemessen. Die Werte sind alle gleich. Heißt das, die Temperatur bleibt gleich? [Zur Aufgabe](?mode=messen&mc=kuehlschrank&me=60&ml=7&mi=1&mw=1&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Alle Messungen zeigen 5,8 °C, in Wirklichkeit schwankt sie zwischen 4 und 8 °C. Der Messabstand ist so lang wie ein Kompressortakt.

</details>

**9. Zwei Schwellen.** Der Motor ist aus. An über 26 °C, aus unter 24 °C. Die Messwerte lauten 25, 27, 25, 24, 23, 26. Bei wie vielen läuft er danach? [Zur Aufgabe](?mode=programm&lv=regler&pt=0&pd=1&_hide=1)

<details><summary>Lösung</summary>

aus, an, an, an, aus, aus. Er läuft **3-mal**. Bei 25 und 24 °C bleibt alles, wie es war. 26 °C ist nicht größer als 26.

</details>

**10. Programm schreiben.** Der Klickzähler soll immer zeigen, wie oft Taster A bisher gedrückt wurde. Verbessere das Startprogramm. [Zur Aufgabe](?mode=programm&lv=zaehler&pt=0&pd=1&_hide=1)

<details><summary>Lösung</summary>

`show_number(count)` muss **in die Schleife**. Die LEDs behalten sonst die alte Ziffer.

```python
count = 0
while True:
    if button_a():
        count = count + 1
    show_number(count)
    wait(1)
```

</details>

**11. Erst vermuten.** Regelung und Uhr heizen, dann steht das Fenster 20 Minuten offen. Welche von beiden heizt danach länger nach? [Zur Aufgabe](?mode=regeln&rm=steuern&rs=6&ro=5&rw=1&_hide=1)

<details><summary>Lösung</summary>

**Nur die Regelung.** Die Uhr heizt weiterhin 6 von 10 Minuten, egal wie kalt es ist. Mit der Uhr fällt die Temperatur auf 13,4 °C, mit der Regelung nur auf 16,6 °C.

</details>

**12. Batterie.** Ein Sensor mit 2000 mAh braucht 0,24 mAh am Tag im Schlaf und 0,03 mAh je Nachricht. Er sendet alle 5 Minuten. Wie viele Tage hält er ungefähr? [Zur Aufgabe](?mode=iot&ie=5&iw=server&il=ok&_hide=1)

<details><summary>Lösung</summary>

1440 : 5 = 288 Nachrichten. 288 · 0,03 = 8,64 mAh, dazu 0,24: **8,88 mAh** am Tag. 2000 : 8,88 ≈ **225 Tage**.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Mikrocontroller stecken in Waschmaschinen, Thermostaten, Fahrradlichtern und Spielzeug. Wer versteht, wie sie messen und entscheiden, kann eigene Ideen planen. Und du kannst besser fragen: Was misst das Gerät? Wie oft? Wohin schickt es die Daten?

## Unplugged

**Mensch als Controller:** Eine Person ist das Programm, eine der Sensor (liest Zahlen vor), eine der Motor (steht auf oder setzt sich). Die Gruppe spielt eine Temperaturreihe zweimal durch: mit einer Schwelle und mit zwei.

**Messen mit Lücken:** Jemand klopft in eigenem Rhythmus. Eine andere Person darf nur alle paar Sekunden hinsehen und notieren. Was fehlt in der Liste?

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 7 bis 10, die Wandler- und Regelteile auch für die Oberstufe. Vorwissen: Schleife und Bedingung, siehe [Roboter programmieren](../../algorithmen-programmierung/roboter-programmieren/). **Lernziele:** Eingabe, Verarbeitung und Ausgabe unterscheiden. Mit Schleife, Bedingung und Variable programmieren. Mit einer oder zwei Schwellen schalten. PWM und Analog-Digital-Wandler erklären. Messreihen beurteilen. Steuern und Regeln unterscheiden. Folgen vernetzter Geräte abwägen.

**Stundenverlauf (Entwurf, 90 Minuten):** (1) Einstieg (10 min): Wer schaltet den Lüfter? (2) Programmieren (30 min): Herz, Lauflicht, Nachtlicht, Aufgaben 1 bis 4. (3) Pulse und Wandler (20 min): Aufgaben 5, 6. (4) Messen und Regeln (20 min): Aufgaben 8, 11. (5) Gespräch (10 min): Internet der Dinge, Datenschutz, Sicherheit.

**Differenzierung:** Mit wenig Vorwissen reichen die Blöcke und die Aufgaben 1 bis 7. Schnelle Gruppen schreiben in Textform und bearbeiten 8 bis 12 oder das eigene Projekt. **Typische Schwierigkeiten:** Schleife oder `wait` fehlen. LEDs werden nicht gelöscht. PWM wird als kleinere Spannung gedeutet. Steuern und Regeln werden verwechselt. **Hinweis zum Modell (Entwurf):** Das Board, die Raumtemperatur, die Batterie und die Wohnung sind erfunden. Die Zahlen gelten nur für dieses Modell.
