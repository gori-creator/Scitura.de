# Informatik – Übersicht der Länder-Lehrpläne (Gymnasium)

Zusammenfassung der Länderprotokolle `docs/lehrplaene/<land>-gymnasium-informatik.md` (Teile A, B und D). Grundlage sind nur die von der Projektleitung gelieferten Lehrpläne; Quellen, Stand und Links stehen im Teil A des jeweiligen Protokolls. Die Zuordnung der Lernbereiche zu Themen ist aus den Kurzbeschreibungen der Protokolle abgeleitet und gilt als **Entwurf. Bitte am Lehrplan prüfen.**

Abkürzungen der Stufe: **V** verbindlich im Fach (für alle, die das Fach haben), **LK** nur erhöhtes Niveau (Leistungskurs, eA, „erhöht“), **W** Wahl- oder Wahlpflichtthema innerhalb des Fachs (auch „fakultativ“), **Z** nur im Zusatzniveau der Sek. I (Bremen „4-stündig“). Jahrgang = Jahrgangsstufe(n) laut Protokoll; Doppeljahrgänge und Oberstufenblöcke bleiben zusammen (z. B. 7–10, 11–12). Bayern: „11s“ = spät beginnende Informatik 11.

Wichtig: Anders als in Mathematik, Physik und Chemie ist Informatik in vielen Ländern **kein Pflichtfach für alle** (Spalte „Fach ist“ in Abschnitt 1). „V“ heißt dann: verbindlich für die, die das Fach gewählt haben.

## 1. Länder auf einen Blick

| Land | Kürzel | Informatik ab Klasse | Fach ist | Sek. I erfasst | Oberstufe erfasst | Datenlage | Zeilen (davon Methode) |
|---|---|---|---|---|---|---|---|
| Baden-Württemberg | BW | – | – | nein | nein | **fehlt** (keine Quelle) | 0 |
| Bayern | BY | 6 (Natur und Technik), Fach ab 9 (NTG) bzw. 11 | NuT Pflicht; 9/10 nur NTG; 11–13 Pflicht/Wahl nicht angegeben | 6, 7, 9, 10 (nur NTG) | 11–13 (grundlegend/erhöht) | **vollständig** (9/10 nur NTG) | 32 (5) |
| Berlin | BE | 7 | Wahlpflichtfach 7–10; Oberstufe GK/LK | 7–10 | 11–12 (Kurshalbjahre) | **vollständig**; Oberstufen-Fachteil von 2006 | 18 (2) |
| Brandenburg | BB | 7 | Wahlpflichtfach 7–10; Oberstufe GK/LK | 7–10 | 11–12 (Kurshalbjahre) | **vollständig**; wie Berlin | 18 (2) |
| Bremen | HB | offen (7–9 angenommen) | nicht angegeben | 7–9 (Annahme) | nein | **teilweise, Entwurf** (Sek. I Mai 2026; Oberstufe nur Archiv, nicht geliefert) | 12 (0) |
| Hamburg | HH | 7 | Pflichtfach 7–10 (4 Wochenstunden gesamt) | 7–10 | nein | **teilweise** (Studienstufe fehlt) | 14 (0) |
| Hessen | HE | 7 | Wahlunterricht | 7–10 | nein | **teilweise** (Oberstufe fehlt) | 11 (0) |
| Mecklenburg-Vorpommern | MV | 5 | Pflicht 5–10 (angenommen); Oberstufe GK/LK | 5–10 | 11–12 (GK/LK) | **vollständig** (Einführungsphase ohne Inhalte) | 31 (1) |
| Niedersachsen | NI | offen | Oberstufe gA/eA | nein | 11, 12–13 (gA/eA) | **teilweise** (Sek. I fehlt) | 15 (1) |
| Nordrhein-Westfalen | NW | 5 | Pflichtfach 5–6 | 5–6 | nein | **teilweise** (Wahlpflicht 7–10 und Oberstufe fehlen) | 11 (1) |
| Rheinland-Pfalz | RP | offen | Profil an Informatik-Profil-Schulen; Pflicht ab 2028/29 angekündigt | 9–10 | nein | **teilweise, Entwurf** (nur 9/10, IPS-Entwurf 2025) | 9 (0) |
| Saarland | SL | 7 | Pflichtfach 7–10 (für 8 belegt); Oberstufe GK/LK | 7–10 | 11 (Archiv 2006), 12–13 (Erprobung 2019) | **vollständig**; Oberstufe **Archiv/Erprobung** | 45 (2) |
| Sachsen | SN | 7 | reguläres Fach 7–10 (Pflicht nicht ausdrücklich); Oberstufe GK/LK | 7–10 | 11–12 (GK/LK, in Kraft ab 2026/27) | **vollständig** | 36 (4) |
| Sachsen-Anhalt | ST | 9 | Wahlpflichtfach 9–12 | 9 | 10, 11–12 | **vollständig** | 14 (1) |
| Schleswig-Holstein | SH | – | – | nein | nein | **fehlt** (keine Quelle) | 0 |
| Thüringen | TH | 5 (Medienbildung und Informatik) | Pflicht 5/6 | 5–6 | nein | **teilweise** (7–10 und Oberstufe fehlen) | 7 (3) |

„Zeilen“ = Lernbereich-Zeilen in der JSON-Datei, Unterbereiche einzeln gezählt; zusammen **273 Zeilen, davon 27 als Methode markiert**. In Mecklenburg-Vorpommern sind drei weitere Zeilen reine Anwendungskompetenz (5.3, 6.3, 9.2: Präsentation, Textverarbeitung), aber nicht als Methode markiert.

**Datenlage in Kürze:** vollständig (Sek. I und Oberstufe) für BY, BE, BB, MV, SL, SN, ST. Teilweise für HB, HH, HE, NI, NW, RP, TH. Fehlend für BW und SH. Entwurf: HB (Sek. I), RP (9/10). Archiv- bzw. Erprobungsstand: SL Oberstufe; BE/BB Oberstufen-Fachteil von 2006. Wo eine Stufe fehlt, bedeutet „–“ in der Tabelle unten nur „in den gelieferten Teilen nicht gefunden“.

**Was in den Protokollen ausdrücklich als Annahme steht:** Jahrgangszuordnung der Oberstufen (BE/BB, MV, NI, SL, SN wie bei Chemie), Bremen 7–9, Hamburg und Hessen 7–10 als ein Block, Pflichtcharakter in SL 7/9/10, MV und SN.

## 2. Themenliste mit IDs

Bereiche: **DAT** Daten und Codierung, **PRG** Algorithmen und Programmierung, **DSA** Datenstrukturen und klassische Algorithmen, **THI** Theoretische Informatik (Automaten, Sprachen, Berechenbarkeit), **TEC** Technische Informatik (Logik, Rechneraufbau, Betriebssystem, Physical Computing), **NET** Netze und Internet, **DB** Datenbanken und Datenverarbeitung, **KRY** Kryptologie und Sicherheit, **KI** Künstliche Intelligenz und maschinelles Lernen, **GES** Informatik und Gesellschaft.

| ID | Thema | Bereich |
|---|---|---|
| `information-daten` | Information, Daten, Nachricht, Signal; Sender-Empfänger-Modell | DAT |
| `binaerzahlen` | Binärsystem und andere Stellenwertsysteme (auch Hexadezimal), Umrechnen | DAT |
| `binaer-rechnen` | Rechnen mit Binärzahlen, Zahlendarstellung im Rechner, Grenzen | DAT |
| `zeichencodierung` | Zeichencodierung (ASCII, Latin-1, Unicode) | DAT |
| `datenmengen` | Bit, Byte, Einheiten für Datenmengen, Übertragungsgeschwindigkeit | DAT |
| `codes-pruefziffern` | Strichcode, QR-Code, Prüfziffern (EAN, ISBN, IBAN) | DAT |
| `fehlererkennung` | Paritätsbit, Prüfsumme, Hamming-Code | DAT |
| `rastergrafik` | Pixel, Auflösung, Farbcodierung (RGB, Graustufen), Raster- und Vektorgrafik | DAT |
| `kompression` | Verlustfreie (Lauflänge, Huffman) und verlustbehaftete Kompression | DAT |
| `digitalisierung` | Analog und digital, Abtasten, Analog-Digital-Wandlung, Ton und Video | DAT |
| `dateisystem` | Dateien, Dateitypen, Ordnerbaum, Pfade | DAT |
| `hypertext-html` | Hypertext, HTML und CSS, Trennung von Inhalt und Gestaltung | DAT |
| `kontrollstrukturen` | Algorithmusbegriff, Sequenz, Verzweigung, Wiederholung (oft blockbasiert) | PRG |
| `darstellung-algorithmen` | Struktogramm, Programmablaufplan, Pseudocode | PRG |
| `variablen-datentypen` | Variablen, Wertzuweisung, Datentypen, Belegungs- bzw. Tracetabelle | PRG |
| `funktionen-module` | Unterprogramme, Parameter, Rückgabewert, Modularisierung | PRG |
| `textprogrammierung` | Textbasierte (imperative) Programmierung, Testen, Fehlersuche | PRG |
| `objektorientierung` | Objekte, Klassen, Attribute, Methoden, Beziehungen, Vererbung, Klassendiagramm | PRG |
| `rekursion` | Rekursion und Iteration, rekursive Grafik | PRG |
| `paradigmen` | Programmierparadigmen (applikativ, logisch) | PRG |
| `suchen` | Lineare und binäre Suche | DSA |
| `sortieren` | Einfache Sortierverfahren (Austausch, Auswahl, Einfügen) | DSA |
| `sortieren-effizient` | Teile und herrsche: Mergesort, Quicksort | DSA |
| `komplexitaet` | Laufzeit messen und zählen, O-Notation, P und NP | DSA |
| `listen-felder` | Feld (Reihung, Array), Liste, verkettete Liste | DSA |
| `stapel-schlange` | Stapel und Schlange | DSA |
| `baeume` | Binärbaum, binärer Suchbaum, Traversierung | DSA |
| `graphen` | Graphen modellieren, Adjazenzmatrix und -liste, Breiten- und Tiefensuche | DSA |
| `kuerzeste-wege` | Kürzeste Wege (Dijkstra) | DSA |
| `optimierung` | Brute Force, Greedy und Heuristik (Handlungsreisender, Rucksack) | DSA |
| `endliche-automaten` | Endliche Automaten (Akzeptor), Alltagsautomaten | THI |
| `automaten-ausgabe` | Automaten mit Ausgabe (Mealy) | THI |
| `nea` | Nichtdeterminismus, Teilmengenkonstruktion | THI |
| `grammatiken` | Formale Sprachen, Grammatiken, Syntax und Semantik, Syntaxdiagramme, Chomsky-Hierarchie | THI |
| `regulaere-ausdruecke` | Reguläre Ausdrücke | THI |
| `kellerautomat` | Kellerautomat | THI |
| `turingmaschine` | Turingmaschine (auch Registermaschine als Berechnungsmodell) | THI |
| `berechenbarkeit` | Grenzen der Berechenbarkeit, Halteproblem | THI |
| `computer-aufbau` | Hardware-Komponenten, EVA(S)-Prinzip | TEC |
| `von-neumann` | Von-Neumann-Rechner, Registermaschine, Befehlszyklus, Assembler | TEC |
| `aussagenlogik` | Wahrheitswerte, logische Operatoren, Wahrheitstafel, Normalformen | TEC |
| `logikgatter` | Logikgatter und Schaltnetze | TEC |
| `addierer` | Halb- und Volladdierer | TEC |
| `flipflop` | Speicherschaltung (Flipflop) | TEC |
| `betriebssystem` | Betriebssystem, Prozesse, Scheduling, Nebenläufigkeit | TEC |
| `physical-computing` | Mikrocontroller, Sensoren und Aktoren, Robotik, Internet der Dinge | TEC |
| `geschichte` | Geschichte der Informatik und Rechentechnik | TEC |
| `internet-aufbau` | Aufbau des Internets: Client, Server, Router, Dienste, WWW | NET |
| `adressen-dns` | IP- und MAC-Adresse, Port, DNS | NET |
| `routing-pakete` | Datenpakete und Routing | NET |
| `schichtenmodell` | Protokolle, Schichtenmodell, TCP und UDP | NET |
| `netze-topologie` | Lokale Netze, WLAN, Switch, Topologien | NET |
| `suchmaschinen` | Suchmaschinen: Crawler, Index, Ranking | NET |
| `tabellenkalkulation` | Tabellenkalkulation, Zellbezüge, Funktionen, Datenfluss | DB |
| `datenbank-grundlagen` | Tabelle, Datensatz, Attribut, Schlüssel, Datenbanksystem | DB |
| `sql` | Abfragen: Selektion, Projektion, Verbund, Aggregat (SQL, Relationenalgebra) | DB |
| `er-modell` | ER- bzw. UML-Modell, Kardinalitäten, relationales Schema | DB |
| `normalisierung` | Redundanz, Anomalien, Normalformen | DB |
| `datenanalyse` | Big Data, Open Data, Data-Mining, Datenvisualisierung | DB |
| `klassische-verschluesselung` | Klartext, Geheimtext, Schlüssel; Substitution (Caesar); Kerckhoffs | KRY |
| `transposition` | Transposition (Skytale) | KRY |
| `kryptoanalyse` | Häufigkeitsanalyse, Brute Force, Kasiski-Test | KRY |
| `vigenere` | Polyalphabetische Verfahren (Vigenère, Alberti-Scheibe) | KRY |
| `one-time-pad` | One-Time-Pad, XOR | KRY |
| `asymmetrisch` | Asymmetrische Verschlüsselung, Schlüsselpaar | KRY |
| `rsa-dh` | RSA und Diffie-Hellman im Detail | KRY |
| `signatur-hash` | Hashfunktion, Einwegfunktion, digitale Signatur, Zertifikat | KRY |
| `hybrid-tls` | Hybride Verfahren, Transport- und Ende-zu-Ende-Verschlüsselung, HTTPS/TLS | KRY |
| `blockchiffren` | Moderne symmetrische Verfahren (DES, AES) | KRY |
| `passwoerter` | Sichere Passwörter, Brute Force, Authentifizierung, Zwei-Faktor | KRY |
| `it-sicherheit` | Schutzziele, Gefahren (Phishing, Schadsoftware), Schutzmaßnahmen, Backup | KRY |
| `steganografie` | Steganografie | KRY |
| `ki-begriff` | Begriff und Teilgebiete der KI, Turing-Test, Grenzen | KI |
| `klassifikation-daten` | Trainings- und Testdaten, Genauigkeit, Überanpassung, Verzerrung (Bias) | KI |
| `entscheidungsbaum` | Entscheidungsbaum | KI |
| `knn` | k-nächste Nachbarn | KI |
| `neuron-perzeptron` | Künstliches Neuron, Perzeptron, Lernregel | KI |
| `neuronale-netze` | Mehrschichtige neuronale Netze, Hyperparameter | KI |
| `unueberwachtes-lernen` | Unüberwachtes Lernen (k-Means) | KI |
| `sprachmodelle` | Sprachmodelle (n-Gramm), Textgenerierung | KI |
| `spielbaum` | Spielbäume, Zwei-Personen-Spiele | KI |
| `regression` | Lineare Regression als Lernverfahren | KI |
| `wissensbasen` | Wissensbasen, Regeln, Inferenz, logische Programmierung | KI |
| `datenschutz` | Datenschutz, informationelle Selbstbestimmung, Rechte Betroffener | GES |
| `nachhaltigkeit` | Umweltbilanz, Energiebedarf und CO₂ digitaler Systeme | GES |
| `modellierung-3d` | 3D-Modellierung, digitale Fertigung | GES |
| `quanteninformatik` | Quanteninformatik | GES |

Nicht als Thema gezählt (Methode, Anwendung oder Diskussion ohne festen Inhalt): Standardsoftware, Text und Präsentation, Projekte und Softwareentwicklung (Vorgehensmodelle, MVC), Urheber- und Persönlichkeitsrecht, Informatik in Lebens- und Arbeitswelt, Geschichte der Mensch-Maschine-Interaktion.

## 3. Thema × Land

Zelle = Jahrgang und Stufe; „–“ = in den gelieferten Teilen nicht gefunden. BW und SH sind weggelassen (keine Quelle). Länder = Zahl der Länder mit Eintrag (von 14 mit Quelle). Innerhalb eines Bereichs nach Zahl der Länder sortiert.

### DAT – Daten und Codierung

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `binaerzahlen` | 13 | 11 V | 7–10 V | 7–10 V | 7–9 V | 7–10 W | 7–10 V | 10 V | 11 V | 5–6 V | – | 7 V; 11 V | 7 V | 9 V | 5–6 V |
| `rastergrafik` | 10 | 6 V; 11 V | 7–10 W | 7–10 W | 7–9 V | 7–10 W | – | 5 V | 11 V | – | – | 7 V | 7 W | – | 5–6 V |
| `information-daten` | 10 | – | 7–10 V | 7–10 V | 7–9 V | 7–10 V | 7–10 V | – | – | 5–6 V | – | 7 V | 7 V | 9 V | 5–6 V |
| `dateisystem` | 9 | 6 V | 7–10 V | 7–10 V | – | – | 7–10 V | – | – | 5–6 V | – | 7 V | 7 V | 9 V | 5–6 V |
| `zeichencodierung` | 7 | – | 7–10 V | 7–10 V | – | 7–10 W | 7–10 V | 9 V | 11 V | – | – | 7 V; 11 V | – | – | – |
| `kompression` | 7 | 11s V | – | – | 7–9 Z | 7–10 W | – | 7 V | 12–13 V (verlustbehaftet LK) | – | – | – | 10 W | – | 5–6 V |
| `binaer-rechnen` | 6 | 12 LK | 7–10 V | 7–10 V | – | – | – | 10 V | – | – | – | – | 7 W | 9 V | – |
| `datenmengen` | 6 | – | – | – | – | – | – | 9 V | – | 5–6 V | – | 7 V | 7 V | 9 V | 5–6 V |
| `codes-pruefziffern` | 6 | 11 V | 7–10 V | 7–10 V | 7–9 V | 7–10 W | – | – | – | – | – | 7 V; 8 V | – | – | – |
| `hypertext-html` | 5 | 7 V | – | – | – | 7–10 W | 7–10 V | 9 V | – | – | – | – | 7 V; 10 V; 11–12 W | – | – |
| `fehlererkennung` | 4 | – | – | – | 7–9 V | – | – | 9 V | 12–13 LK | – | – | 8 V | – | – | – |
| `digitalisierung` | 4 | – | – | – | 7–9 V | – | 7–10 V | 8 V | – | – | – | – | 9 W; 10 W | – | – |

### PRG – Algorithmen und Programmierung

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `kontrollstrukturen` | 14 | 7 V; 9 V | 7–10 V; 11 V | 7–10 V; 11 V | 7–9 V | 7–10 V | 7–10 V | 5 V; 6 V; 7 V | 11 V | 5–6 V | 9–10 V | 7 V; 11 V | 7 V; 8 V | 9 V | 5–6 V |
| `variablen-datentypen` | 11 | 9 V | 7–10 V | 7–10 V | 7–9 V | 7–10 V | 7–10 V | 6 V; 7 V | 11 V | – | – | 8 V; 10 V | 10 V | 9 V; 10 V | – |
| `funktionen-module` | 11 | 11s V | 7–10 V | 7–10 V | – | 7–10 V | – | 9 V; 10 V | 12–13 V | 5–6 V | 9–10 V | 8 V; 10 V | 10 V; 11–12 V | – | 5–6 V |
| `textprogrammierung` | 11 | 9 V; 11s V | 11 V | 11 V | – | 7–10 V | 7–10 V | 10 V | 11 V | – | 9–10 V | 10 V; 11 V | 10 V | 10 V | – |
| `objektorientierung` | 9 | 6 V; 9 V; 10 V | 7–10 V; 11 V | 7–10 V; 11 V | – | – | – | 11–12 V | 12–13 V | – | – | 12 V | 7 V; 11–12 V | 10 V; 11–12 V | 5–6 V |
| `darstellung-algorithmen` | 8 | – | 7–10 V; 11 V | 7–10 V; 11 V | 7–9 V | 7–10 V | 7–10 V | 10 V; 11–12 V | – | 5–6 V | – | – | – | 10 V | – |
| `rekursion` | 7 | 12 V | 7–10 W | 7–10 W | – | – | – | 11–12 LK | 12–13 LK | – | – | 12 V | 11–12 V | – | – |
| `paradigmen` | 4 | – | 11 LK | 11 LK | – | – | – | 10 V | – | – | – | – | 11–12 LK | – | – |

### DSA – Datenstrukturen und klassische Algorithmen

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `listen-felder` | 8 | 10 V; 11s V; 12 V | – | – | 7–9 Z | 7–10 W | – | 9 V; 11–12 V | 12–13 V | – | – | 10 V; 11 V; 12 LK | 11–12 V | 11–12 V | – |
| `sortieren` | 6 | 11s V | – | – | – | – | – | 8 V; 11–12 LK | 12–13 V | – | – | 12 V | 11–12 LK | 10 V | – |
| `suchen` | 5 | 12 V | – | – | – | – | – | – | 12–13 V | – | – | 10 V; 12 V | 11–12 LK | 10 V | – |
| `sortieren-effizient` | 5 | 13 LK | – | – | – | – | – | 11–12 LK | 12–13 LK | – | – | 12 LK | 11–12 LK | – | – |
| `komplexitaet` | 5 | 13 V (O-Notation, P/NP LK) | – | – | – | – | – | 11–12 LK | 12–13 LK | – | – | 10 V; 12 LK | 11–12 V | – | – |
| `baeume` | 4 | 12 V | – | – | – | – | – | – | 12–13 LK | – | – | 12 V | 11–12 LK | – | – |
| `stapel-schlange` | 3 | – | – | – | – | – | – | – | 12–13 V | – | – | 12 LK | 11–12 LK | – | – |
| `graphen` | 3 | 11 V; 12 V | – | – | – | – | – | – | – | – | – | 13 LK | 9 W; 11–12 LK | – | – |
| `kuerzeste-wege` | 3 | 11 V; 11s V | – | – | – | – | – | – | – | – | – | 10 V; 13 LK | 11–12 LK | – | – |
| `optimierung` | 2 | 13 LK | – | – | – | – | – | – | – | – | – | 10 V; 13 LK | – | – | – |

### THI – Theoretische Informatik

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `endliche-automaten` | 10 | 13 V | 12 V | 12 V | – | 7–10 W | – | 11–12 V | 12–13 V | 5–6 V | – | 11 W; 13 V | 11–12 V | 10 V | – |
| `grammatiken` | 8 | 13 V | 11 V; 12 LK | 11 V; 12 LK | – | – | – | 10 V; 11–12 LK | 12–13 LK | – | – | 13 V | 10 V; 11–12 V | 10 V | – |
| `automaten-ausgabe` | 5 | – | – | – | – | 7–10 W | – | 11–12 V | 12–13 V | – | – | 13 LK | – | 9 V | – |
| `turingmaschine` | 5 | 13 LK | 12 LK | 12 LK | – | – | – | 11–12 V | – | – | – | 13 LK | – | – | – |
| `berechenbarkeit` | 4 | 13 V | – | – | – | – | – | 11–12 V | – | – | – | 13 LK | 11–12 V | – | – |
| `kellerautomat` | 3 | – | – | – | – | – | – | 11–12 LK | 12–13 LK | – | – | – | 11–12 LK | – | – |
| `nea` | 2 | 13 LK | – | – | – | – | – | – | – | – | – | 13 V | – | – | – |
| `regulaere-ausdruecke` | 1 | – | – | – | – | – | – | – | – | – | – | – | 10 V | – | – |

### TEC – Technische Informatik

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `computer-aufbau` | 12 | 12 LK; 13 V | 7–10 V | 7–10 V | 7–9 V | – | 7–10 V | 9 V | – | 5–6 V | 9–10 V | 7 V; 11 V | 7 V | 9 V | 5–6 V |
| `von-neumann` | 8 | 12 LK; 13 V | 11 V; 12 V | 11 V; 12 V | – | – | 7–10 V | 10 V; 11–12 V | – | – | – | 11 V | 11–12 V | 9 V | – |
| `physical-computing` | 8 | 13 LK | 7–10 W | 7–10 W | 7–9 V | 7–10 W | – | 8 V; 9 V | – | – | 9–10 V | – | 10 W; 11–12 LK | – | – |
| `aussagenlogik` | 6 | 12 LK | – | – | – | 7–10 V | – | 6 V; 10 V | – | – | – | 8 V | 10 V | 9 V | – |
| `logikgatter` | 5 | 12 LK | – | – | – | – | – | 10 V; 11–12 LK | – | – | 9–10 V | – | 11–12 V | 9 V | – |
| `geschichte` | 5 | – | 7–10 W; 11 V | 7–10 W; 11 V | – | – | 7–10 V | – | – | – | – | – | 7 W | – | 5–6 W |
| `addierer` | 4 | – | – | – | – | – | – | 11–12 LK | – | – | 9–10 V | – | 11–12 V | 9 V | – |
| `betriebssystem` | 4 | 12 V (Scheduling LK) | – | – | – | – | – | – | – | – | – | 7 V | 7 V | 9 V | – |
| `flipflop` | 3 | – | – | – | – | – | – | 11–12 LK | – | – | 9–10 V | – | – | 9 V | – |

### NET – Netze und Internet

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `internet-aufbau` | 12 | 7 V; 11 V | 7–10 V; 11 V; 12 V | 7–10 V; 11 V; 12 V | 7–9 V | 7–10 V | 7–10 V | 6 V; 9 V; 11–12 V | 11 V | – | – | 7 V | 8 V; 9 V; 11–12 V | 9 V; 10 V | 5–6 V |
| `schichtenmodell` | 10 | 11 V | 11 V; 12 V | 11 V; 12 V | – | 7–10 V | 7–10 V | 6 V; 11–12 V | 12–13 V | – | – | – | 9 V; 11–12 V | 10 V | 5–6 V |
| `adressen-dns` | 8 | 11 V | – | – | 7–9 V | 7–10 V | – | 9 V; 11–12 V | 11 V | – | – | – | 8 V; 9 V; 11–12 V | 10 V | 5–6 V |
| `routing-pakete` | 6 | 11 V | – | – | – | 7–10 V | – | 9 V; 11–12 LK | – | – | – | 7 V | 9 V; 11–12 V | 10 V | – |
| `netze-topologie` | 6 | – | – | – | 7–9 Z | 7–10 V | 7–10 V | 11–12 V | – | – | – | – | 9 V; 11–12 V | – | 5–6 V |
| `suchmaschinen` | 6 | – | 7–10 V | 7–10 V | 7–9 Z | – | – | 8 V | – | – | – | – | 8 V | – | 5–6 V |

### DB – Datenbanken und Datenverarbeitung

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `datenbank-grundlagen` | 11 | 9 V | 7–10 V | 7–10 W | – | 7–10 V | 7–10 V | 11–12 V | 12–13 V | – | 9–10 V | 9 V | 9 V; 11–12 V | 11–12 V | – |
| `sql` | 11 | 9 V; 10 V | 11 V | 11 V | – | 7–10 V | 7–10 V | 11–12 V | 12–13 V | – | 9–10 V | 9 V | 9 V; 11–12 V | 11–12 V | – |
| `er-modell` | 11 | 10 V | 11 V | 11 V | – | 7–10 V | 7–10 V | 11–12 V | 12–13 LK | – | 9–10 V | 9 V | 9 V; 11–12 V | 11–12 V | – |
| `normalisierung` | 9 | 10 V | 11 LK | 11 LK | – | 7–10 V | 7–10 V | 11–12 LK | 12–13 V | – | – | 9 V | – | 11–12 V | – |
| `datenanalyse` | 6 | 9 V | – | – | 7–9 V | – | 7–10 V | – | 12–13 V | – | – | – | 9 V; 11–12 V | 11–12 V | – |
| `tabellenkalkulation` | 5 | 9 V | 7–10 V | 7–10 V | – | – | – | 7 V; 8 V | – | – | – | 8 V | – | – | – |

Berlin: Datenbanken (3.7) ist in Berlin Pflicht, in Brandenburg Wahlthema.

### KRY – Kryptologie und Sicherheit

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `klassische-verschluesselung` | 13 | 11 V | 12 W | 12 W | 7–9 Z | 7–10 W | 7–10 V | 7 V | 11 V | 5–6 V | 9–10 V | 8 V; 11 V; 13 V | 8 W | 10 V | – |
| `it-sicherheit` | 9 | 12 V | 7–10 V | 7–10 V | 7–9 V | – | – | 11–12 V | – | 5–6 V | – | 7 V; 8 V | 11–12 V | 10 V | – |
| `passwoerter` | 8 | 13 V | 7–10 V | 7–10 V | – | – | – | 7 V | – | – | 9–10 V | 7 V; 8 V | 8 V; 9 V | – | 5–6 V |
| `asymmetrisch` | 7 | 11 V | – | – | – | – | 7–10 V | 9 V; 11–12 V | 12–13 V | – | 9–10 V | 12 LK; 13 V | 9 V; 11–12 V | – | – |
| `signatur-hash` | 7 | 11 V | – | – | – | – | 7–10 V | 11–12 V (Hash LK) | 12–13 V | – | 9–10 V | 12 LK | 11–12 V | – | – |
| `vigenere` | 6 | 11 V | – | – | 7–9 Z | 7–10 W | – | – | 12–13 V | – | – | 8 V; 11 W; 13 V | 8 W | – | – |
| `kryptoanalyse` | 4 | 11 V | – | – | – | 7–10 W | – | – | 11 V | – | – | 8 V; 11 W; 13 V | – | – | – |
| `hybrid-tls` | 4 | – | – | – | – | – | 7–10 V | 11–12 LK | – | – | – | 12 LK | 11–12 V | – | – |
| `transposition` | 3 | – | – | – | – | – | – | – | 11 V | 5–6 V | – | 8 V; 11 V; 13 V | – | – | – |
| `one-time-pad` | 3 | – | – | – | – | – | – | 11–12 V | – | – | – | 11 V | 11–12 LK | – | – |
| `rsa-dh` | 2 | – | – | – | – | – | – | – | – | – | – | 12 LK; 13 V | 11–12 LK | – | – |
| `blockchiffren` | 2 | – | – | – | – | – | – | – | 12–13 LK | – | – | – | 11–12 LK | – | – |
| `steganografie` | 2 | – | – | – | 7–9 Z | 7–10 W | – | – | – | – | – | – | – | – | – |

Berlin/Brandenburg: Kryptologie nur als wählbares Vertiefungsgebiet (in-3.3).

### KI – Künstliche Intelligenz und maschinelles Lernen

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `klassifikation-daten` | 6 | 11 V | – | – | 7–9 Z | 7–10 V | – | – | – | – | 9–10 V | 8 V; 9 V | 9 V; 11–12 LK | – | – |
| `ki-begriff` | 6 | 11 V | – | – | 7–9 V | – | – | – | – | – | 9–10 V | 7 V; 8 V | 9 V; 11–12 V | 10 V | – |
| `entscheidungsbaum` | 4 | 11 V | – | – | 7–9 Z | – | – | – | – | 5–6 V | – | 9 V | – | – | – |
| `neuron-perzeptron` | 4 | 11 V | – | – | – | 7–10 V | – | – | – | 5–6 V | 9–10 V | – | – | – | – |
| `neuronale-netze` | 4 | 11 V; 13 V | – | – | – | 7–10 V | – | – | – | 5–6 V | – | – | 11–12 LK | – | – |
| `unueberwachtes-lernen` | 3 | 13 V | – | – | – | 7–10 V | – | – | – | – | – | – | 9 V | – | – |
| `sprachmodelle` | 2 | – | – | – | – | – | – | – | – | – | 9–10 V | 10 V | – | – | – |
| `wissensbasen` | 2 | 13 LK | – | – | – | – | – | 10 V | – | – | – | – | – | – | – |
| `knn` | 1 | 11 V | – | – | – | – | – | – | – | – | – | – | – | – | – |
| `spielbaum` | 1 | – | – | – | – | – | – | – | – | – | – | 7 V | – | – | – |
| `regression` | 1 | – | – | – | – | – | – | – | – | – | – | – | 11–12 W | – | – |

Hinweis: In SN steht `neuronale-netze` nicht ausdrücklich, das LK-Thema „Verfahren des maschinellen Lernens anwenden“ (LK10) lässt es zu (Entwurf). Berlin/Brandenburg: KI nur als Vertiefungsgebiet (in-3.3).

### GES – Informatik und Gesellschaft

| Thema | Länder | BY | BE | BB | HB | HH | HE | MV | NI | NW | RP | SL | SN | ST | TH |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `datenschutz` | 13 | 9 V | 7–10 V; 11 V | 7–10 V; 11 V | 7–9 V | 7–10 V | 7–10 V | 6 V | 11 V; 12–13 V | 5–6 V | 9–10 V | 7 V; 9 V | 8 V; 11–12 V | – | 5–6 V |
| `nachhaltigkeit` | 4 | – | – | – | – | – | 7–10 V | – | – | – | 9–10 V | 7 V | 11–12 V | – | – |
| `modellierung-3d` | 2 | – | – | – | – | 7–10 W | – | – | – | – | – | – | 10 W; 11–12 W | – | – |
| `quanteninformatik` | 1 | – | – | – | – | – | – | – | – | – | – | – | 11–12 W | – | – |

„Informatik, Mensch und Gesellschaft“ (Chancen und Risiken, Arbeitswelt, Ethik) steht in fast allen Ländern, meist eingebettet in andere Themen; als Diskussionsthema hier nicht gezählt.

## 4. Häufigkeit: die 20 am weitesten verbreiteten Themen

Gezählt werden nur die 14 Länder mit Quelle. Wegen der Lücken (Abschnitt 1) sind Oberstufenthemen unterschätzt: NI, NW, HB, HH, HE, RP und TH haben keine oder keine vollständige Oberstufe.

| Rang | Thema | Länder | davon nur W/Z | typischer Jahrgang |
|---|---|---|---|---|
| 1 | `kontrollstrukturen` Sequenz, Verzweigung, Wiederholung | 14 | 0 | 7 |
| 2 | `binaerzahlen` Binärsystem, Umrechnen | 13 | 1 | 7–9 |
| 3 | `klassische-verschluesselung` Caesar, Substitution | 13 | 5 | 8–11 |
| 4 | `datenschutz` Datenschutz | 13 | 0 | 7–9 |
| 5 | `computer-aufbau` Hardware, EVA-Prinzip | 12 | 0 | 7–9 |
| 6 | `internet-aufbau` Client, Server, Router | 12 | 0 | 7–9 |
| 7 | `variablen-datentypen` Variablen, Datentypen | 11 | 0 | 8–9 |
| 8 | `funktionen-module` Unterprogramme | 11 | 0 | 9–10 |
| 9 | `textprogrammierung` textbasiert programmieren | 11 | 0 | 10 |
| 10 | `datenbank-grundlagen` Tabellen, Schlüssel | 11 | 1 | 9–11 |
| 11 | `sql` Abfragen | 11 | 0 | 9–11 |
| 12 | `er-modell` ER-Modell | 11 | 0 | 9–11 |
| 13 | `rastergrafik` Pixel, RGB | 10 | 4 | 6–7 |
| 14 | `information-daten` Information und Daten | 10 | 0 | 7 |
| 15 | `endliche-automaten` endliche Automaten | 10 | 1 | 11–12 |
| 16 | `schichtenmodell` Protokolle, Schichten | 10 | 0 | 10–11 |
| 17 | `dateisystem` Ordner, Pfade | 9 | 0 | 6–7 |
| 18 | `objektorientierung` Klassen und Objekte | 9 | 0 | 10–11 |
| 19 | `normalisierung` Redundanz, Normalformen | 9 | 0 | 10–11 |
| 20 | `it-sicherheit` Schutzziele, Gefahren | 9 | 0 | 8–10 |

Der „typische Jahrgang“ ist hier grob geschätzt (Spanne, in der das Thema am häufigsten zuerst auftaucht), nicht als Median berechnet. Knapp dahinter liegen `adressen-dns`, `von-neumann`, `physical-computing`, `grammatiken`, `darstellung-algorithmen`, `listen-felder` und `passwoerter` (je 8).

## 5. Auffälligkeiten

- **Kein einheitlicher Beginn:** Informatik beginnt in NW und MV in Klasse 5, in TH in 5/6, in BY in 6 (Natur und Technik), in BE, BB, HH, HE, SL und SN in 7, in ST erst in 9. Sek.-I-Simulationen brauchen daher eine Ansicht ohne Vorwissen (Klasse 5–7).
- **Blockbasiert vor textbasiert:** Fast alle Länder beginnen mit einer blockbasierten oder visuellen Umgebung (oft Miniwelt oder Mikrocontroller) und wechseln um Klasse 9/10 zu einer Textsprache (genannt werden z. B. Python und Java nur als Beispiele).
- **KI ist neu und schon breit:** BY, HH, NW, RP, SL, SN und HB (Zusatzniveau) haben eigene KI-Lernbereiche, NW schon in 5/6. Inhalte: Entscheidungsbaum, Neuron, neuronales Netz, Training und Test, Bias; SL 10 und RP auch Sprachmodelle.
- **Datenbanken mit SQL** sind in fast allen Ländern mit Oberstufe Pflicht, oft schon ab Klasse 9 (BY, SL, SN, HH-Vertiefung).
- **Theorie und Technik vor allem in der Oberstufe:** Automaten und Grammatiken, Turingmaschine, Von-Neumann-Rechner, Gatter und Addierer; Ausnahmen in der Sek. I sind NW 5/6 (Alltagsautomaten), ST 9 (Automaten mit Ausgabe, Gatter, Addierer) und RP 9/10 (Gatter, Speicherschaltung).
- **Mathe-Bezug:** Zwei Mathematik-Lücken im Saarland (Klasse 8, Informatik-Zweig: Zahlensysteme, Aussagenlogik; siehe `docs/LEHRPLAN-LUECKEN.md`) lassen sich mit Informatik-Simulationen schließen.
