---
description: Blutzucker im Regelkreis zum Ausprobieren. Insulin und Glucagon als Gegenspieler, Zelle mit Rezeptor, ein Tag mit Mahlzeiten und Sport, Diabetes Typ 1 und 2, Hormone im Vergleich und Aufgaben.
---

## Worum geht es?

**Hormone** sind Botenstoffe. Drüsen geben sie ins Blut ab. Sie erreichen fast den ganzen Körper, wirken aber nur auf Zellen mit passendem **Rezeptor**.

Der **Blutzucker** ist die Menge an Glucose im Blut. Nüchtern liegt er bei etwa 70 bis 99 mg/dL (3,9 bis 5,5 mmol/L). Es gilt: 18 mg/dL = 1 mmol/L. In 5 L Blut sind bei 90 mg/dL nur etwa 4,5 g Glucose gelöst, ungefähr anderthalb Stück Würfelzucker.

Das Gehirn verbraucht ständig Glucose, etwa 120 g am Tag, also rund 5 g je Stunde. Deshalb hält der Körper den Wert in engen Grenzen.

### Der Regelkreis

- **Messen und Steuern:** Die Bauchspeicheldrüse erkennt den Blutzucker.
- **Sollwert:** der Bereich, den der Körper hält.
- **Stellgröße:** die Menge an Insulin und Glucagon im Blut.
- **Negative Rückkopplung:** Die Antwort wirkt der Abweichung entgegen.

| Zustand | Hormon | Wirkung |
|---|---|---|
| Wert hoch (nach dem Essen) | **Insulin** aus den B-Zellen | Muskel und Fett nehmen Glucose auf, die Leber baut **Glykogen** auf |
| Wert niedrig (lange nichts gegessen) | **Glucagon** aus den A-Zellen | Die Leber baut Glykogen ab und gibt Glucose ins Blut |

Glucagon ist ein Hormon. Glykogen ist der Speicherstoff. Die Leber speichert etwa 100 g Glykogen, die Muskeln etwa 400 g. Das Glykogen der Muskeln gelangt nicht als Glucose ins Blut.

### An der Zelle

Insulin bindet außen an den Rezeptor einer Muskel- oder Fettzelle. Die Zelle schickt Bläschen mit **Glucosetransportern** in die Membran. Erst dann strömt viel Glucose ein. Insulin baut den Zucker also nicht selbst ab.

### Störungen

- **Diabetes Typ 1:** Das Immunsystem zerstört die B-Zellen. Es fehlt Insulin.
- **Diabetes Typ 2:** Insulin ist vorhanden, anfangs oft sogar mehr. Die Zellen antworten schwächer. Es gibt mehrere Ursachen, auch die Veranlagung.

Zwei Stunden nach einem Getränk mit 75 g Glucose gilt ein Wert ab 200 mg/dL als Zeichen für Diabetes, unter 140 mg/dL als unauffällig. Entscheiden kann nur eine ärztliche Untersuchung.

### Hormon und Nerv

Hormone reisen mit dem Blut. Sie wirken langsamer, breit und oft länger. Nerven leiten in Millisekunden zu bestimmten Zellen. Wie das an der Synapse geht, zeigt die Simulation [Synapse](../../neurobiologie/synapse/).

## Bedienung

- **Regelkreis im Körper:** hoch, normal oder niedrig wählen und den Pfeilen folgen.
- **An der Zelle:** Insulin und Rezeptor an- oder ausschalten.
- **Ein Tag:** Teller und Fahrrad auf der Zeitleiste ziehen. Im Diagramm eine Uhrzeit ablesen.
- **Du regelst:** selbst Insulin oder Glucagon freisetzen und den Wert zwischen 70 und 140 mg/dL halten.
- **Störungen:** drei Kurven nach demselben Zuckergetränk vergleichen.
- **Hormone im Überblick:** Insulin, Glucagon, Adrenalin und Thyroxin ansehen.
- **Üben:** zwölf Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Die Kurven stammen aus einem **vereinfachten Modell**. Die Zahlen sind Richtwerte und bei jedem Menschen anders.
- Farben und Formen der Teilchen sind Modelle. Größen und Anzahlen sind nicht maßstäblich.
- Gezeigt werden nur die wichtigsten Wege. Leber, Niere, Muskel und weitere Hormone leisten mehr, als hier zu sehen ist.
- Das Spiel ist **ein Spielmodell, nicht für echte Behandlung**. Es gibt keine Dosierung und keine Diagnose.
- Diabetes ist niemandes Schuld. Die Simulation bewertet weder Körper noch Essen.
- Wer Fragen zur eigenen Gesundheit hat, wendet sich an eine Ärztin oder einen Arzt.

## Ausprobieren

1. Welche Organe handeln bei hohem Blutzucker? [Beispiel laden](?mode=kreis&zustand=hoch)
2. Schalte das Insulin aus. Was geschieht mit den Bläschen? [Beispiel laden](?mode=zelle&insulin=0)
3. Sieh dir einen Tag ohne Essen an. Sinkt der Wert auf null? [Beispiel laden](?mode=tag&frueh=0&essen=0&abend=0&sport=0)
4. Schiebe die Bewegung direkt nach das Mittagessen. [Beispiel laden](?mode=tag&sport=13)

## Aufgaben

### Aufgabe 1: Welches Hormon?

Der Blutzucker ist niedrig. Welches Hormon wird vor allem ausgeschüttet, und was tut die Leber? [Aufgabe laden](?mode=kreis&zustand=niedrig&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Bauchspeicheldrüse gibt **Glucagon** ab. Die Leber baut Glykogen ab und gibt Glucose ins Blut. Der Wert steigt.

</details>

### Aufgabe 2: Rezeptor

Insulin ist im Blut, aber der Rezeptor fehlt. Was geschieht an der Zelle? [Aufgabe laden](?mode=zelle&rezeptor=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Zelle antwortet nicht. Die Bläschen mit den Transportern bleiben im Inneren, nur wenig Glucose gelangt hinein. Ein Hormon wirkt nur auf Zellen mit passendem Rezeptor.

</details>

### Aufgabe 3: Umrechnen

Ein Messgerät zeigt 126 mg/dL. Wie viele mmol/L sind das? [Aufgabe laden](?mode=stoerung&typ=ohne&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$126 : 18 = 7$ mmol/L.

</details>

### Aufgabe 4: Glucose im Blut

In 5 L Blut sind 80 mg/dL Glucose. Wie viel Gramm sind das? [Aufgabe laden](?mode=kreis&zustand=normal&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

5 L sind 50 dL. $50 \cdot 80 = 4000$ mg, also 4 g.

</details>

### Aufgabe 5: Störungen

Drei Personen trinken dasselbe Zuckergetränk: ohne Störung, mit Typ 1 ohne Behandlung und mit Typ 2. Wie verläuft die Kurve bei Typ 1? Vermute und begründe, dann decke auf. [Aufgabe laden](?mode=stoerung&typ=typ1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Kurve bei Typ 1 beginnt schon erhöht, steigt am höchsten und bleibt hoch. Es fehlt Insulin, weil das Immunsystem die B-Zellen zerstört hat.

</details>

### Aufgabe 6: Gehirn (vertieft)

Das Gehirn verbraucht etwa 5 g Glucose je Stunde. In der Leber sind etwa 100 g Glykogen. Wie lange würde das rechnerisch reichen, wenn nur das Gehirn Glucose verbrauchte? [Aufgabe laden](?mode=tag&frueh=0&essen=0&abend=0&sport=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$100 : 5 = 20$ Stunden. In Wirklichkeit verbrauchen auch andere Zellen Glucose, und die Leber bildet neue Glucose aus anderen Stoffen.

</details>

### Aufgabe 7: Regelkreis (vertieft)

Warum nennt man die Regelung des Blutzuckers eine negative Rückkopplung? [Aufgabe laden](?mode=kreis&zustand=hoch&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Antwort wirkt der Abweichung entgegen. Ist der Wert hoch, senkt Insulin ihn. Ist er niedrig, hebt Glucagon ihn. So kehrt der Wert in den Sollbereich zurück.

</details>

## Ideen für den Unterricht

- Die Klasse kann den Regelkreis an einer Heizung mit Thermostat nachbauen und mit dem Blutzucker vergleichen (Rückkopplung zeigt auch die Informatik-Simulation „Systemdynamik“).
- Im Spiel „Du regelst“ bietet sich an, die Verzögerung der Hormonwirkung zu besprechen.
- Hormon und Nerv lassen sich in einer Tabelle gegenüberstellen.
- Zum Thema Diabetes kann eine behutsame, sachliche Sprache verabredet werden. Niemand muss über die eigene Gesundheit sprechen.
- Ob die Begriffe Rezeptor und Rückkopplung in eurer Klassenstufe verlangt sind, bitte am Lehrplan prüfen.
