---
description: Allergien verstehen – erster und weiterer Kontakt, IgE, Mastzelle und Histamin, Pollenkalender, gezeichneter Hauttest und Notfall mit 112. Mit Aufgaben.
---

## Worum geht es?
Bei einer **Allergie** reagiert die Abwehr auf einen Stoff, der eigentlich harmlos ist. Dieser Stoff heißt **Allergen**, zum Beispiel ein Eiweiß aus Pollen, vom Kot der Hausstaubmilbe, aus Tierhaaren, Nüssen oder ein Insektengift.

Diese Seite behandelt die Allergie vom **Soforttyp**: Die Beschwerden beginnen bald nach dem Kontakt. Andere Formen, etwa eine Kontaktallergie auf der Haut, verlaufen anders.

Wie häufig? Laut Robert Koch-Institut hatten 8,8 % der Kinder und Jugendlichen in zwölf Monaten Heuschnupfen (KiGGS Welle 2). Fast die Hälfte der Erwachsenen ist gegen mindestens ein Allergen sensibilisiert, etwa ein Drittel gegen Allergene aus der Luft (DEGS1). Sensibilisiert heißt nicht krank.

## Erster und weiterer Kontakt
Beim **ersten Kontakt** spürt man nichts. Abwehrzellen nehmen Eiweiße aus dem Pollen auf. Plasmazellen stellen dazu passende Antikörper der Klasse **IgE** her. Diese setzen sich auf **Mastzellen**. Das heißt **Sensibilisierung**.

Bei einem **weiteren Kontakt** hält ein Allergen zwei benachbarte IgE auf einer Mastzelle fest. Die Mastzelle entleert ihre Bläschen. **Histamin** und weitere Botenstoffe gelangen ins Gewebe. Die Schleimhaut schwillt an, man niest, die Nase läuft, die Augen jucken.

## An der Mastzelle
Ein **Blocker** besetzt die Andockstellen für Histamin auf den Zielzellen. Die Mastzelle gibt trotzdem Histamin ab, und weitere Botenstoffe wirken weiter.

Für das Diagramm nutzt die Simulation ein einfaches **Modell** ohne Einheit:

$$R = \frac{b \cdot e}{1 + b \cdot e}$$

b steht für die Allergenmenge, e für die Beladung mit IgE. Ohne IgE (e = 0) ist R = 0. R ist **kein Maß für echte Beschwerden**.

## Pollenflug
Richtwerte, je nach Wetter und Ort:

| Pflanzen | Flugzeit |
|---|---|
| Hasel und Erle | ab Januar (manchmal Dezember), Hauptzeit Februar bis März |
| Birke | April bis Mai |
| Gräser | Mai bis Ende Juli |
| Beifuß | Ende Juli bis Spätsommer |

Bei länger anhaltendem Regen ist meist weniger Pollen in der Luft.

## Hauttest
Beim Hauttest in der Arztpraxis kommen Tropfen auf die Haut des Unterarms. Zwei Kontrollen gehören dazu: **Kochsalz** darf nichts auslösen, **Histamin** muss eine Quaddel machen. Eine Quaddel zeigt eine Sensibilisierung. Ob eine Allergie vorliegt, entscheidet man zusammen mit den Beschwerden.

## Unverträglichkeit ist keine Allergie
Wer Milchzucker nicht verträgt, hat zu wenig von einem Enzym, das ihn spaltet. IgE ist nicht beteiligt.

## Notfall
Ein **allergischer Schock** (Anaphylaxie) ist lebensbedrohlich. Zeichen können sein: Quaddeln am ganzen Körper, Schwellung von Zunge oder Hals, Atemnot, Schwindel, Bewusstlosigkeit.

- Sofort den **Notruf 112** wählen und „allergischer Schock“ sagen, Erwachsene holen.
- Den verordneten **Notfall-Pen** so früh wie möglich nach ärztlicher Anweisung anwenden.
- Bei der Person bleiben, Atmung beobachten. Atmet sie nicht normal: Wiederbelebung (Simulation **Erste Hilfe**).
- Auch wenn es besser geht: ins Krankenhaus.

Der eigene Notfallplan geht immer vor.

## Bedienung
- **Kontakt:** Pollenkorn auf die Schleimhaut ziehen oder die Schritte antippen.
- **Mastzelle:** im Diagramm an der Allergenmenge ziehen, IgE-Beladung ändern, Blocker schalten.
- **Pollenkalender:** Monat wählen, Wetter wechseln, im Tagebuch den Auslöser finden.
- **Testfelder, Notfall, Üben:** Tropfen setzen und urteilen; Bilder ansehen oder Schritte ordnen; 14 Aufgabenarten auf zwei Niveaus.

## Modellgrenzen
- Zellen, Antikörper und Größen sind **Modelle**. In Wirklichkeit trägt eine Mastzelle sehr viele IgE.
- Die Testpersonen sind erfunden. Der Test in der Praxis wird sorgfältiger ausgewertet.
- Der Kalender zeigt grobe Richtwerte. Den aktuellen Flug nennt ein Pollenflugdienst.
- Die Seite stellt keine Diagnose und empfiehlt keine Behandlung.

## Ausprobieren
1. Verfolge den ersten Kontakt bis zum letzten Schritt. [Beispiel laden](?mode=kontakt&k=1&s=0)
2. Vergleiche mit dem zweiten Kontakt. [Beispiel laden](?mode=kontakt&k=2&s=1)
3. Stelle die IgE-Beladung auf 0 und dann wieder auf 1. [Beispiel laden](?mode=mast&b=3&e=0)
4. Schalte den Blocker ein und vergleiche Histamin und Wirkung. [Beispiel laden](?mode=mast&b=3&e=1&block=1)
5. Finde im Tagebuch den Auslöser. [Beispiel laden](?mode=pollen&fall=3&m=3)
6. Setze alle Tropfen bei Person B und urteile. [Beispiel laden](?mode=test&person=2)

## Aufgaben
### Aufgabe 1: Erster Kontakt
Erkläre, warum beim ersten Kontakt noch keine Beschwerden auftreten. [Aufgabe laden](?mode=kontakt&k=1&s=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Es muss erst IgE gebildet werden, das sich auf Mastzellen setzt. Erst beim weiteren Kontakt kann ein Allergen zwei IgE verbinden.

</details>

### Aufgabe 2: Ohne IgE
Sage voraus, was bei einer Mastzelle ohne IgE passiert. [Aufgabe laden](?mode=mast&b=3&e=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nichts: Das Allergen findet keine Antikörper, die es verbinden könnte. Im Modell ist R = 0.

</details>

### Aufgabe 3: Rechnen im Modell
Berechne R für b = 3 und e = 1. [Aufgabe laden](?mode=mast&b=3&e=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

R = 3 : (1 + 3) = 0,75.

</details>

### Aufgabe 4: Tagebuch
Eine Person hat im Februar und März Beschwerden. Welche Pflanzen kommen in Frage? [Aufgabe laden](?mode=pollen&fall=3&m=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Hasel und Erle: Ihre Hauptzeit ist Februar bis März (Richtwert). Sicher klärt das die Ärztin oder der Arzt.

</details>

### Aufgabe 5: Befund ohne Beschwerden
Person B hat eine Quaddel beim Feld Gräser, aber keine Beschwerden. Beurteile. [Aufgabe laden](?mode=test&person=2&d=11111111&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Person B ist sensibilisiert, eine Allergie im Alltag liegt damit nicht vor. Befund und Beschwerden werden getrennt beurteilt.

</details>

### Aufgabe 6: Kontrollen
Bei Person D zeigt auch das Feld Histamin keine Quaddel. Was folgt daraus? [Aufgabe laden](?mode=test&person=4&d=11111111&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Positivkontrolle fehlt. Der Test ist nicht auswertbar, die übrigen Felder sagen nichts.

</details>

### Aufgabe 7: Notfall ordnen
Bringe die fünf Schritte in eine sinnvolle Reihenfolge. [Aufgabe laden](?mode=notfall&art=ordnen&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zeichen erkennen, Notruf 112, Notfall-Pen, dabeibleiben, Rettungsdienst und Krankenhaus. Anruf und Pen am besten gleichzeitig.

</details>

## Ideen für den Unterricht
- **Pollen ansehen:** Fertige Dauerpräparate unter dem Mikroskop vergleichen. Keinen Pollen zum Riechen oder Verteilen mitbringen.
- **Pollenflug verfolgen:** Eine Woche lang die Angaben eines Pollenflugdienstes mit dem Wetter vergleichen.
- **Notfall üben:** 112-Anruf als Rollenspiel; Übungspen ohne Nadel und ohne Wirkstoff nur, wenn einer vorhanden ist und die Lehrkraft ihn kennt.
- **Sicherheit:** Niemals Allergene ausprobieren und niemanden testen. Wer betroffen ist, muss nichts erzählen und wird nicht bloßgestellt.
- **Typische Fehlvorstellungen:**
  - „Allergie ist Einbildung oder Schwäche.“ – Die Vorgänge an den Zellen sind messbar.
  - „Beim ersten Kontakt niest man schon.“ – Erst werden Mastzellen mit IgE beladen.
  - „Wer IgE im Blut hat, ist krank.“ – Sensibilisierung ohne Beschwerden ist häufig.
  - „Unverträglichkeit und Allergie sind dasselbe.“ – Nur bei der Allergie reagiert die Abwehr.
