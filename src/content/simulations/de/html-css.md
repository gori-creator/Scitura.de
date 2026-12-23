---
description: "HTML-Tags lesen und schreiben, den Elementbaum verstehen, das Aussehen mit CSS austauschen, Pfade in Links verfolgen und eigene kleine Seiten bauen."
---

## Woher weiß der Browser, was eine Überschrift ist?

Du schreibst eine Seite über deinen Hund. Ganz oben steht „Luna“, groß wie eine Überschrift. Darunter kommen ein Bild, ein Satz und eine Liste.

Woher weiß der Browser, was was ist? Du sagst es ihm mit **HTML**. Du schreibst Markierungen um deinen Text: `<h1>Luna</h1>`. Das heißt: Dies ist die wichtigste Überschrift.

So eine Markierung heißt **Tag**. Meist gibt es ein **Start-Tag** wie `<p>` und ein **End-Tag** wie `</p>`. Zusammen mit dem Inhalt dazwischen bilden sie ein **Element**. Ein Start-Tag kann **Attribute** haben. Bei `<a href="index.html">` ist `href` ein Attribut, es nennt das Ziel des Links. Wie alles aussieht, regelt eine zweite Sprache: **CSS**. HTML liefert Inhalt und Struktur, CSS die Gestaltung.

[Struktur](?mode=struktur&sd=tier&se=2) · [Elementbaum](?mode=baum&bd=tier&be=7) · [Gestaltung](?mode=gestaltung&gd=tier&gs=schlicht) · [Links](?mode=links&lv=index.html&lz=tiere%2Fluna.html) · [Selbst schreiben](?mode=schreiben&wn=1) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Struktur:** Links steht der Quelltext, daneben die Seite. Tippe eine Zeile oder etwas auf der Seite an. Wähle bei „Seite“ Steckbrief, Rezept oder Grundgerüst. Bei „Fehler im Quelltext“ baust du absichtlich einen Fehler ein.
- **Elementbaum:** Tippe ein Element an. Du siehst sein Elternelement und seine Kinder. Auf dem Handy erscheint der Baum als eingerückte Liste.
- **Gestaltung:** Wähle eine „CSS-Vorlage“: keine, schlicht, bunt oder Plakat. Mit „Eigene Regel für“, „Eigenschaft“ und „Farbe“, „Größe“ oder „Ausrichtung“ baust du eine Regel dazu. Mit „Element ansehen“ prüfst du ein Element.
- **Links:** Wähle „Der Link steht auf“. Schreibe einen „Pfad in href“ oder tippe eine Datei an.
- **Selbst schreiben:** Sechs Aufträge. Schreibe bei „Dein HTML“. „Anfang einfügen“ gibt dir einen Start, „Nächster Auftrag“ geht weiter.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Struktur

Die Beispielseite Steckbrief besteht aus diesen Zeilen:

```html
<h1>Luna</h1>
<img src="hund.jpg" alt="brauner Hund">
<p>Ein <strong>junger</strong> Hund.</p>
<h2>Sie mag</h2>
<ul>
  <li>Bälle</li>
  <li class="wichtig">Wasser</li>
</ul>
```

| Tag | Bedeutung |
|---|---|
| `<h1>`, `<h2>` | Überschrift erster und zweiter Ebene |
| `<p>` | Absatz |
| `<ul>`, `<ol>` | Liste ohne feste Reihenfolge, nummerierte Liste |
| `<li>` | ein Punkt in der Liste |
| `<strong>`, `<em>` | hervorheben (meist fett), betonen (meist kursiv) |
| `<a href="...">` | Link |
| `<img src="..." alt="...">` | Bild, hat kein End-Tag |

Eine ganze Seite hat außen `<html>`. Darin liegen `<head>` und `<body>`. Im `<head>` stehen Angaben über die Seite, etwa der `<title>` für den Reiter. Nur der Inhalt von `<body>` erscheint im Fenster. Zeilenumbrüche und mehrere Leerzeichen im Quelltext zählen nur wie ein Leerzeichen. Für eine neue Zeile brauchst du ein neues Element.

**Fehler gehen nicht immer sichtbar schief.** Der Browser zeigt auch fehlerhaftes HTML. Fehlt `</h1>`, stecken Bild und Absatz mit in der Überschrift. Erst `<h2>` beendet sie. Ein erfundenes Tag wie `<titel>` kennt der Browser nicht: Der Text erscheint, aber nicht als Überschrift. Schau darum in den Quelltext, auch wenn die Seite fast richtig aussieht.

[Steckbrief](?mode=struktur&sd=tier&sf=ohne&se=2) · [Grundgerüst](?mode=struktur&sd=geruest&sf=ohne&se=3) · [`</h1>` fehlt](?mode=struktur&sd=tier&sf=titel&se=1) · [`</strong>` fehlt](?mode=struktur&sd=tier&sf=fett&se=1) · [Erfundenes Tag](?mode=struktur&sd=rezept&sf=erfunden&se=1)

## Elementbaum

Elemente stecken ineinander. Daraus wird ein **Baum**, ähnlich wie bei [Ordnern und Dateien](../ordner-pfade-baeume/).

Im Steckbrief enthält `body` die Elemente `h1`, `img`, `p`, `h2` und `ul`. In `p` liegt `strong`, in `ul` liegen zwei `li`.

Das Element ganz außen heißt **Wurzel**. Hier ist das `<body>`, weil kein `<html>` da steht. Das Element, das ein anderes direkt umschließt, ist sein **Elternelement**. Was direkt darin liegt, sind **Kinder**. Kinder desselben Elternelements sind **Geschwister**.

Der Steckbrief hat 9 Elemente mit `<body>`. Die größte **Tiefe** ist 2: von `body` zu `ul` zu `li`. Fehlt `</h1>`, steigt die Tiefe auf 3. Regel zum Verschachteln: Was zuletzt geöffnet wurde, wird zuerst geschlossen. `<p><em>gut</em></p>` ist richtig, `<p><em>gut</p></em>` nicht.

[Die Liste](?mode=baum&bd=tier&be=7) · [Ein Punkt](?mode=baum&bd=tier&be=8) · [Baum mit Fehler](?mode=baum&bd=tier&bf=titel&be=2) · [Rezept](?mode=baum&bd=rezept&be=6)

## Gestaltung

Eine **CSS-Regel** sagt: wen, was, welcher Wert.

```css
h1 { color: blue; }
.wichtig { color: crimson; }
```

Vor der Klammer steht der **Selektor**. `h1` trifft alle `<h1>`. `.wichtig` mit Punkt trifft alle Elemente mit `class="wichtig"`. In der Klammer stehen Eigenschaft und Wert.

Du kannst vier Eigenschaften ändern: `color` (Schriftfarbe, etwa `crimson`), `background` (Hintergrund, etwa `lightblue`), `font-size` (Schriftgröße, etwa `20px`) und `text-align` (Ausrichtung, etwa `center`).

Wenn mehrere Regeln dasselbe Element treffen:

1. Eine Klasse ist stärker als ein Tag-Name.
2. Bei gleicher Stärke gilt die **spätere** Regel.
3. Trifft keine Regel, gilt oft der Wert des Elternelements. Das heißt **Vererbung**. Der Hintergrund wird nicht vererbt.
4. Sonst gilt die Voreinstellung des Browsers. Links sind blau, `<h1>` ist doppelt so groß wie die Schrift darum, `<h2>` anderthalbmal.
   Ein Beispiel: Bei `body { font-size: 20px; }` wird der normale Text 20 px groß, `<h1>` 40 px und `<h2>` 30 px.

Dieselben Wörter sehen mit jeder Vorlage anders aus. Der HTML-Quelltext bleibt dabei gleich. Deshalb genügt oft eine Änderung in einer CSS-Datei, und viele Seiten sehen anders aus. Die Farben werden hier passend zum Hell- oder Dunkelmodus gezeichnet.

[Ohne CSS](?mode=gestaltung&gd=tier&gs=ohne&gn=2) · [Plakat](?mode=gestaltung&gd=tier&gs=plakat&gn=2) · [Vererbung von body](?mode=gestaltung&gd=tier&gs=ohne&gw=body&ge=color&gf=green&gn=5) · [Klasse gegen Tag-Name](?mode=gestaltung&gd=tier&gs=schlicht&gw=li&ge=color&gf=green&gn=9)

## Links

Ein Link verbindet Seiten. So wird aus Text ein **Hypertext**. Du schreibst `<a href="tiere/luna.html">Luna</a>`. Was in `href` steht, ist der **Pfad** zum Ziel.

Die kleine Website hat im Hauptordner `index.html` und `stil.css`. Im Ordner `tiere/` liegen `luna.html` und `momo.html`, in `bilder/` liegen `hund.jpg` und `katze.jpg`.

Ein **relativer Pfad** beginnt im Ordner der Seite, auf der der Link steht.

| Link steht auf | Pfad | Ergebnis |
|---|---|---|
| `index.html` | `tiere/luna.html` | öffnet Luna |
| `tiere/luna.html` | `momo.html` | öffnet Momo, gleicher Ordner |
| `tiere/luna.html` | `../bilder/hund.jpg` | `..` geht einen Ordner hinauf |
| `tiere/luna.html` | `bilder/hund.jpg` | toter Link, `tiere/` hat keinen Ordner `bilder` |
| `index.html` | `bilder/Hund.jpg` | toter Link, Groß und klein zählt auf vielen Servern |

Ein `/` am Anfang startet im Hauptordner. Höher als dorthin geht es nicht. Beginnt das Ziel mit `https:`, ist es eine **absolute Adresse**. Sie führt meist zu einer anderen Website. Mehr dazu, was dann passiert: [Wie eine Webseite zu dir kommt](../../netze-und-internet/wie-eine-webseite-zu-dir-kommt/).

[In den Unterordner](?mode=links&lv=index.html&lz=tiere%2Fluna.html) · [Mit `..`](?mode=links&lv=tiere%2Fluna.html&lz=..%2Fbilder%2Fhund.jpg) · [Toter Link](?mode=links&lv=tiere%2Fluna.html&lz=bilder%2Fhund.jpg) · [Großbuchstabe](?mode=links&lv=index.html&lz=bilder%2FHund.jpg) · [Absolute Adresse](?mode=links&lv=index.html&lz=https%3A%2F%2Fexample.org)

## Selbst schreiben

Jetzt schreibst du HTML. Die Seite entsteht sofort. Darunter steht eine Prüfliste mit Haken und Kreuzen. Am Ende muss auch „keine Fehler bei den Tags“ erfüllt sein.

Die Aufträge 1 bis 3 üben Überschrift, Hervorhebung und Liste. 4 und 5 üben den Link mit `href` und das Bild mit `alt`. Auftrag 6 ist eine kleine Seite aus mehreren Elementen.

Fehlt etwas oder ist etwas falsch, sagt die Meldung, was. Zum Beispiel: Ein End-Tag fehlt oder ist falsch verschachtelt. Bei `<li>` und `<p>` darf das End-Tag sogar fehlen. Schreibe es trotzdem, dann bleibt alles klar.

[Auftrag 1](?mode=schreiben&wn=1) · [Mit Tippfehler](?mode=schreiben&wn=1&wt=%3Ch1%3EMeine%20Katze%3Ch1%3E) · [Link mit Großbuchstaben](?mode=schreiben&wn=4&wt=%3Ca%20href%3D%22Index.html%22%3EStart%3C%2Fa%3E) · [Auftrag 6](?mode=schreiben&wn=6)

## Gut für alle: alt-Text und Bildrechte

Manche Menschen lassen sich Seiten **vorlesen**. Ein Vorleseprogramm nutzt die Tags: Es erkennt Überschriften, Listen und Links. Nur große, fette Schrift ist für das Programm keine Überschrift. Nimm also das Tag, das zur Bedeutung passt.

Ein Bild braucht einen Ersatztext in `alt`. Er beschreibt, was zu sehen ist, etwa `alt="brauner Hund"`. Er erscheint auch, wenn das Bild fehlt.

**Bilder aus dem Netz** darfst du nicht einfach verwenden. Du brauchst eine Erlaubnis oder eine passende Lizenz. Sind Menschen zu sehen, frage sie vorher.

## Grenzen und Vertiefung

**Kleine Auswahl.** Die Simulation kennt nur wenige Tags und vier CSS-Eigenschaften. Es gibt keine Tabellen, Formulare, Skripte und kein `<div>`. Selektoren sind nur Tag-Name oder Klasse. Bilder erscheinen immer gleich groß. Echte Browser haben sehr viele weitere Regeln, auch für fehlerhaftes HTML (Entwurf). Echte Seiten beginnen außerdem mit `<!DOCTYPE html>`. Die CSS-Datei wird dort mit `<link>` eingebunden.

**Weiterlesen:** Pfade übst du bei [Ordner, Pfade und Bäume](../ordner-pfade-baeume/). Bäume aus Regeln findest du auch bei [Formalen Sprachen und Grammatiken](../../theoretische-informatik/formale-sprachen-grammatiken/). Elemente mit Attributen erinnern an [Objekte und Klassen](../../algorithmen-programmierung/objekte-klassen/). Zeichnungen aus Text gibt es auch bei [Vektor- und Rastergrafik](../vektorgrafik-und-rastergrafik/). Viele Seiten holen ihre Inhalte aus Datenbanken: [Tabellen, Datensätze und Schlüssel](../../datenbanken/tabellen-datensaetze-schluessel/).

### Für Ältere: In Python nachbauen

Das Programm baut eine Seite aus einer Liste. Dann liest es die Seite mit `html.parser` aus der Standardbibliothek. Es gibt nur die Tags aus, eingerückt als Baum.

```python
from html.parser import HTMLParser

def baue(titel, punkte):
    liste = "".join("<li>" + p + "</li>" for p in punkte)
    bild = '<img src="katze.jpg" alt="schwarze Katze">'
    return "<h1>" + titel + "</h1><ul>" + liste + "</ul>" + bild

class Baum(HTMLParser):
    tiefe = 0

    def handle_starttag(self, tag, attribute):
        print("  " * self.tiefe + tag)
        if tag != "img":  # img hat kein End-Tag
            self.tiefe += 1

    def handle_endtag(self, tag):
        self.tiefe -= 1

Baum().feed(baue("Meine Tiere", ["Hund", "Katze", "Fisch"]))
```

```text
h1
ul
  li
  li
  li
img
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Ein Tag legt fest, wie etwas aussieht.“ | Ein Tag sagt, was etwas ist. Das Aussehen regelt CSS. |
| „Bei einem Fehler im HTML bleibt die Seite leer.“ | Der Browser zeigt trotzdem eine Seite, oft anders als gedacht. |
| „Ich kann Tags erfinden.“ | Unbekannte Tags haben keine Bedeutung. |
| „Die letzte CSS-Regel gewinnt immer.“ | Eine Klasse ist stärker als ein Tag-Name. |
| „Ein Pfad beginnt immer im Hauptordner.“ | Ein relativer Pfad beginnt im Ordner der aktuellen Seite. |
| „Ein Zeilenumbruch im Quelltext erscheint auf der Seite.“ | Er zählt nur wie ein Leerzeichen. |
| „`alt` ist unwichtig.“ | Vorleseprogramme lesen den Text vor. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Lies den Quelltext des Rezepts. Wie viele Listenpunkte zeigt die Seite? Stehen Nummern davor? [Zur Aufgabe](?mode=struktur&sd=rezept&sf=ohne&se=1&_hide=1)

<details><summary>Lösung</summary>

**3 Punkte** mit den Nummern 1, 2 und 3. Die Liste ist ein `<ol>`, der Browser zählt selbst.

</details>

**2. Wer umschließt wen?** Welches Element ist das Elternelement des ersten `<li>` im Steckbrief? Wie viele Kinder hat dieses `<li>`? [Zur Aufgabe](?mode=baum&bd=tier&be=8&_hide=1)

<details><summary>Lösung</summary>

Das Elternelement ist `<ul>`. Das `<li>` hat **keine Kinder**, nur Text. Es hat ein Geschwister.

</details>

**3. Reiter oder Fenster?** Wo erscheint der Text im `<title>` des Grundgerüsts? [Zur Aufgabe](?mode=struktur&sd=geruest&sf=ohne&se=3&_hide=1)

<details><summary>Lösung</summary>

„Radclub“ steht im **Reiter** des Browsers. Im Fenster erscheint er nicht, denn er liegt im `<head>`.

</details>

**4. Erst vorhersagen.** Der erste Absatz im Grundgerüst steht in zwei Quelltextzeilen. Wie viele Zeilen wird er auf einer breiten Seite haben? [Zur Aufgabe](?mode=struktur&sd=geruest&sf=ohne&se=6&_hide=1)

<details><summary>Lösung</summary>

**Eine** Zeile. Der Zeilenumbruch zählt wie ein Leerzeichen. Nur auf schmalen Seiten bricht der Browser selbst um.

</details>

**5. Welche Farbe?** In der Vorlage bunt bekommt `<body>` eine lila Schrift. Welche Farbe hat der Listenpunkt „Bälle“? [Zur Aufgabe](?mode=gestaltung&gd=tier&gs=bunt&gn=8&ge=color&_hide=1)

<details><summary>Lösung</summary>

**Grün.** Es gibt eine eigene Regel `li { color: green; }`. Sie geht vor der vererbten Farbe.

</details>

**6. Bild mit Beschreibung.** Schreibe das Bild `katze.jpg` mit einem Ersatztext. [Zur Aufgabe](?mode=schreiben&wn=5&_hide=1)

<details><summary>Lösung</summary>

`<img src="katze.jpg" alt="schwarze Katze">`. Auch ein anderer passender Text ist richtig. Ein End-Tag gibt es nicht.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** Im Steckbrief fehlt `</h1>`. Was passiert mit dem Bild und dem Absatz? [Zur Aufgabe](?mode=struktur&sd=tier&sf=titel&se=1&_hide=1)

<details><summary>Lösung</summary>

Beide liegen **in** `<h1>`. Der Absatz erscheint groß und fett wie die Überschrift. Erst `<h2>` beendet sie.

</details>

**8. Fehler im Baum.** Wieder fehlt `</h1>`. Welches Element ist jetzt das Elternelement von `<p>`? Wie tief ist der Baum? [Zur Aufgabe](?mode=baum&bd=tier&bf=titel&be=4&_hide=1)

<details><summary>Lösung</summary>

Das Elternelement ist `<h1>`, nicht `<body>`. `<p>` hat ein Kind (`<strong>`). Der Baum hat die Tiefe **3** statt 2.

</details>

**9. Erst vorhersagen.** Zur Vorlage schlicht kommt die Regel `li { color: green; }`. Welche Farben haben die beiden Listenpunkte? [Zur Aufgabe](?mode=gestaltung&gd=tier&gs=schlicht&gw=li&ge=color&gf=green&gn=9&_hide=1)

<details><summary>Lösung</summary>

„Bälle“ wird **grün**. „Wasser“ bleibt **rot**, denn die Klasse `.wichtig` ist stärker als der Tag-Name `li`.

</details>

**10. Vererbte Größe.** Du gibst `body` die Schriftgröße 20 px. Wie groß werden `<h1>` und `<h2>`? [Zur Aufgabe](?mode=gestaltung&gd=tier&gs=ohne&gw=body&ge=font-size&gz=20&gn=2&_hide=1)

<details><summary>Lösung</summary>

`<h1>` wird 2 · 20 = **40 px**, `<h2>` 1,5 · 20 = **30 px**.

</details>

**11. Toter Link?** Auf `tiere/luna.html` steht `bilder/hund.jpg`. Funktioniert der Link? Wenn nicht, wie heißt der richtige Pfad? [Zur Aufgabe](?mode=links&lv=tiere%2Fluna.html&lz=bilder%2Fhund.jpg&_hide=1)

<details><summary>Lösung</summary>

Er ist **tot**, denn im Ordner `tiere/` gibt es keinen Ordner `bilder`. Richtig ist `../bilder/hund.jpg`.

</details>

**12. Erst vorhersagen.** Im Steckbrief fehlt `</strong>`. Welche Wörter werden fett? [Zur Aufgabe](?mode=struktur&sd=tier&sf=fett&se=1&_hide=1)

<details><summary>Lösung</summary>

Alles ab „junger“: auch „Hund“, die Überschrift „Sie mag“ (sie war schon fett), „Bälle“ und „Wasser“. Der Browser öffnet die Hervorhebung nach dem Absatz wieder.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Mit HTML und CSS baust du Seiten für ein Projekt, einen Verein oder die Klasse. Du verstehst, warum eine Website auf allen Seiten gleich gestaltet ist. Du findest Fehler im Quelltext. Und du schreibst Seiten, die alle gut lesen können.

## Unplugged

**Menschenbaum:** Jede Person bekommt ein Schild mit einem Tag. Wer ein Element umschließt, fasst die Kinder an den Händen. Wer ist Elternelement? Wer sind Geschwister?

**CSS mit Stiften:** Druckt einen Text ohne Gestaltung. Schreibt Regeln auf Kärtchen, etwa `h2 { color: gray; }`. Malt danach. Zwei Gruppen mit verschiedenen Karten vergleichen ihre Seiten.

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 6 bis 10. Vorwissen: Ordner und Dateien helfen bei der Ansicht Links. Die Simulation zeigt Inhalt, Struktur und Gestaltung getrennt.

**Lernziele:** Elemente, Tags und Attribute benennen und einfache Seiten lesen und schreiben. Die Verschachtelung als Baum mit Elternelement, Kindern und Geschwistern beschreiben. Inhalt und Gestaltung trennen. Vorhersagen, welche Elemente eine CSS-Regel trifft und welcher Wert gewinnt. Relative Pfade auflösen und tote Links erklären.

**Stundenverlauf (Entwurf, 90 Minuten):** (1) Einstieg (10 min): Seite ohne Tags zeigen. (2) Struktur und Baum (25 min): Menschenbaum, Aufgaben 1 bis 4, dann 7, 8 und 12. (3) Gestaltung (20 min): Aufgaben 5, 9 und 10. (4) Links (15 min): Aufgabe 11. (5) Selbst schreiben (20 min): Aufgabe 6, dann Aufträge.

**Differenzierung:** Wer wenig Vorwissen hat, bleibt bei Aufgaben 1 bis 6. Schnelle Gruppen erweitern das Python-Programm. **Typische Schwierigkeiten:** End-Tags werden vergessen. Tag und Aussehen werden verwechselt. Bei `..` wird vom falschen Ordner aus gezählt.

**Hinweis zum Modell (Entwurf):** Der HTML-Leser ist vereinfacht und kennt nur eine Handvoll Tags. Er ergänzt fehlende End-Tags nur in einfachen Fällen. Echte Browser verhalten sich bei Fehlern teils anders. Die Farben richten sich nach dem Hell- oder Dunkelmodus.
