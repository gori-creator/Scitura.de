# Hybride Verschlüsselung und HTTPS (https-hybrid) – Standard

Klassenstufen: 10–13 · Länder: BW BF8, LF8; HH S2.2; HE T5; MV Q5.2; SL H6; SH N2; SN GK3 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `hybrid-tls` · Niveau: GK und LK (Aufgaben auf zwei Niveaus)

## Lernziele

1. Erklären, warum man symmetrische und asymmetrische Verfahren kombiniert.
2. Den Ablauf der hybriden Verschlüsselung ausführen: Sitzungsschlüssel wählen, verpacken, Nachricht verschlüsseln, entpacken, entschlüsseln.
3. Den Ablauf einer HTTPS-Verbindung vereinfacht beschreiben und eine Zertifikatsprüfung beurteilen.
4. Sagen, was HTTPS vor wem verbirgt und was nicht.
5. Transportverschlüsselung und Ende-zu-Ende-Verschlüsselung unterscheiden.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Das Schloss im Browser heißt, die Seite ist ehrlich.“ | „Zertifikat prüfen“ mit Schalter „Betrugsseite“ und Irrtum 1. |
| „Bei HTTPS wird alles mit RSA verschlüsselt.“ | „Hybrides Prinzip“, „Warum hybrid“, Irrtum 2. |
| „Verschlüsselung versteckt auch, mit wem ich spreche.“ | „Wer sieht was“, Irrtum 3. |
| „Transportverschlüsselung ist dasselbe wie Ende-zu-Ende.“ | „Transport oder Ende-zu-Ende“, Irrtum 4. |
| „Ein Sitzungsschlüssel gilt für immer.“ | Knopf „Neue Sitzung“, Irrtum 5. |
| „Zertifikatswarnungen kann man wegklicken.“ | „Zertifikat prüfen“ mit Warnseite, Irrtum 6. |

## Algorithmen und Modelle (Lernmodell, nicht sicher)

```
K = random(2, 255)                 # Sitzungsschlüssel
c = K ** e % n                     # verpacken mit Bobs öffentlichem Schlüssel
s = K
for i in range(len(m)):
    s = (s * 77 + 41) % 256        # Schlüsselstrom-Byte
    g[i] = m[i] ^ s                # XOR
K = c ** d % n                     # Bob packt aus
```

- RSA mit kleinen Primzahlen (vier Schlüsselpaare, n > 255), Schlüsselstrom ein kleiner Kongruenzgenerator mit voller Periode 256.
- Zeitmodell mit sichtbaren Annahmen: symmetrisch 100 MB/s, asymmetrisch um einen wählbaren Faktor (100, 1000, 10 000) langsamer je Datenmenge, 1 ms für das Verpacken eines Schlüssels. Größenordnungen, keine Messwerte.
- Schlüsselzahl: symmetrisch n·(n − 1) : 2, asymmetrisch 2·n.

## Ansichten (mode)

Hybrides Prinzip · Warum hybrid? · Gesicherte Verbindung · Zertifikat prüfen · Wer sieht was? · Transport oder Ende-zu-Ende · Irrtümer · Üben.

## Interaktion

Schrittknöpfe und Abspielen, Auswahl für Schlüsselpaar, Nachricht, Größe, Faktor, Personen; Schalter für die Zertifikatsprüfung; antippbare Beobachter, Gründe und Irrtümer (auch per Tastatur).

## Aufgaben (12 Arten)

Grundniveau: Aufgabe der Schlüssel, Reihenfolge, Zahl der Schlüssel, Zertifikatswarnung, Sichtbarkeit, Transport oder Ende-zu-Ende. Erhöht: Verpacken, XOR-Byte, Zeit hybrid, Zeit nur asymmetrisch, Auspacken, Beurteilen.

## Prüfwerte (von Hand)

- p = 17, q = 19, e = 5: n = 323, φ = 288, d = 173. K = 2: c = 32.
- Faktor 1000: 100 kB nur asymmetrisch 1 s, symmetrisch 1 ms, hybrid 2 ms. Gleichstand bei etwa 100 B.
- 10 Personen: 45 gegen 20 Schlüssel.

## Kern-Bausteine

`defineSimulation`, `Surface`, `TapTarget`, `seededRandom`, `roundRect`, `drawCard`; aus `sim-core/info`: `smallKeyPair`, `applyKey`, `fill`, `monoFont`. Kein neuer Kern-Code.

## Modellgrenzen

Keine echten Verfahren (kein AES, keine Auffüllung, kein echtes TLS-Protokoll, keine Prüfung von Signaturketten oder Sperrlisten). Zeiten sind Annahmen. Die Sichtbarkeit von Servernamen hängt von Technik und Einstellungen ab („meist sichtbar“). Rein defensiv: Die Simulation zeigt nur, was geschützt ist, nicht, wie man mitliest.

## Datenschutz und Daten

Alle Namen, Adressen und Nachrichten sind erfunden (Endung `.example`). Keine echten Marken.

## Bilder

Vorhandene Fotos aus anderen Simulationen und neue (Runde 130): Liste in `docs/BILDER-WUNSCHLISTE.md` und `docs/BILDER.md`. Schlüssel, Bytes, Tabellen und Diagramme sind immer gezeichnet.
