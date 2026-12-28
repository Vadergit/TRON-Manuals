# TRON Manuals

[Montagehandbuch öffnen](https://vadergit.github.io/TRON-Manuals/) · [Mitnehmer in 3D](https://vadergit.github.io/TRON-Manuals/#H-5) · [Wartung](https://vadergit.github.io/TRON-Manuals/#H-wartung) · [Rückmeldung](https://github.com/Vadergit/TRON-Manuals/issues/new)

**Testversion zur technischen Prüfung.** Die Originalzeichnungen und die deutschen Arbeitsanweisungen sind gemeinsam zu lesen. Bei unklaren Angaben vor der Montage TRON kontaktieren. Die Prüfintervalle von 100 und 300 Flügen sind veränderbare Beispiele und keine Herstellerfreigabe.

| Modell | Schritte | Animierte Abläufe | Druckfassung |
|---|---:|---:|---|
| NiTron 50 Heritage v1.0.1 | 64 | 27 | [68 Seiten](Heritage-Print.pdf) |
| NiTron 50 v1.0.6 | 37 | 7 | [46 Seiten](NiTron-Print.pdf) |

34 Abläufe mit 98 Teilansichten zeigen Bauteile und Bewegungen in 3D. Die Modelle sind schematisch und aus den Zeichnungen abgeleitet. Für Masse und Einbaulagen gilt das Original. Die übrigen Schritte zeigen die Originalzeichnung. Die Reihenfolge innerhalb von Schraubengruppen ist eine visuelle Führung. Wo der Hersteller eine Reihenfolge vorgibt, gilt diese.

Für die gemeinsame Prüfung unten am jeweiligen Schritt **Feedback auf GitHub** wählen. Die Vorlage enthält Modell, Schritt, Originalseite und Link. Bitte die Beobachtung und den gewünschten Korrekturvorschlag ergänzen. Meldungen sind öffentlich. Es wird nichts automatisch versendet.

Die Website läuft statisch über GitHub Pages aus dem Hauptverzeichnis von main. Für die lokale Vorschau das Projekt herunterladen, entpacken und index.html öffnen. Montagefortschritt und Prüfprotokoll bleiben je Modell im lokalen Browserspeicher. Es gibt keine Synchronisierung zwischen Geräten. Produktlinks öffnen den TRON-Shop. Bei fehlender oder widersprüchlicher Zuordnung führt der Link zur Produktsuche.

## Test in fünf Minuten

1. Wähle beim Heritage im ersten Schritt Medium und Hard. Vergleiche Dämpfer, Anleitung und Teilenummer. Über Zeichnung kommst du zu den nummerierten Markierungen.
2. Öffne [Blatthalter aufschieben](https://vadergit.github.io/TRON-Manuals/#H-4-2) und [Schrauben einsetzen](https://vadergit.github.io/TRON-Manuals/#H-4-4). Drehe das Modell, ziehe den Zeitregler und teste die Zeitlupe. Hake einen Schritt ab und lade neu. Der Fortschritt bleibt im selben Browser und unter derselben Adresse gespeichert, sofern der Browser lokalen Speicher zulässt. Bei privaten Fenstern oder direkt geöffneten Dateien kann das Verhalten abweichen.
3. Suche mit ⌘ K oder Strg K nach TR502-103, nach 5,5 mm oder nach Riemen. Wähle eine TR-Nummer für die markierte Stelle im Original. Über die Seitenangabe unter dem Schritt öffnest du das PDF.
4. Öffne das Heckrohr-Kapitel, wähle eine Detailansicht, zoome und ziehe die Zeichnung. Mit den Pfeiltasten wechselst du den Handgriff. Über die Schrittnummer oben springst du direkt zu einem anderen Schritt. Auf dem Handy steckt die Kapitelliste im Menü oben links.
5. Wechsle über den Modellnamen zum klassischen NiTron 50. Die Schritte und der Fortschritt sind getrennt. Unpassende Servovarianten kann man über Weiter überspringen. Der Zähler zeigt abgehakte Schritte inklusive aller verfügbaren Varianten als Nenner.

## Quellen und Redaktion

- https://tronhelicopters.com/downloads/
- https://tronhelicopters.com/wp-content/uploads/2026/07/1.0.1_nitron_50_heritage.pdf
- https://tronhelicopters.com/wp-content/uploads/2024/05/1.0.6_manual_nitron.pdf

Die Originale sind englisch. Die deutsche Kurzführung ergänzt die Abbildungen. Die Nummern folgen der tatsächlichen Seitenfolge inklusive abweichender Inhaltsverzeichnisse. Die Listen enthalten auf der Seite lesbare TR-Nummern, keine vollständige Stückliste. Die Zuordnung gilt jeweils nur für das gewählte Modell und die Seite.

steps.js enthält je Zeile die PDF-Seite mit optionalem vertikalem Ausschnitt, Titel, Werkzeug, Sicherung und Arbeitsanweisungen. Zahlen im Werkzeugfeld sind geschätzte Innensechskantweiten. Ein Ausrufezeichen am Anfang der Sicherung erzeugt einen Prüfhinweis. parts.js enthält die Kurzbezeichnungen. Die interaktiven Positionsziffern und der Dämpfungswechsel sind ein Muster für den ersten Heritage-Schritt. Sonst dienen Originalzeichnungen, Ausschnitte, Zoom und markierte Teilenummern der Orientierung.

Zur Neugenerierung mit Python, PyMuPDF und Pillow im Projektordner nacheinander prepare.py, detail.py, locations.py und print.py ausführen. Nach Änderungen an Seitenformat oder Version Bildausschnitte, Codezuordnungen, Drucktext und Schrittfolge erneut prüfen. Die Skripte gehören zum Arbeitsordner und werden auf dem Webserver nicht benötigt.

## Fachprüfung vor Kundenfreigabe

- Alle mit Stern bezeichneten Schlüsselweiten am realen Kit bestätigen. Schraubenkopf und Gewindedurchmesser getrennt erfassen. Klebstoff und Sicherung je Verbindung abgleichen.
- Heritage S. 11–13 und klassisch S. 15 prüfen. Angaben zu Schraubenlängen, Anzug und 243 bzw. 248 abgleichen. Heritage S. 13 nennt mehrere Gestängemasse und einen abweichenden Verweis für Scheibe E.
- Heritage S. 14–15 Halterschrauben prüfen, S. 18 Scheibe C und S. 54 Schraubenzuordnung klären. Auch die Verweise für den Tankhalter und die Varianten auf S. 57–58 kontrollieren.
- Modellübergreifend gleiche Nummern mit unterschiedlichen Beschreibungen prüfen, insbesondere TR562-025. Klassisch TR560-405 auf S. 26 und 33 abgleichen.
- Alle übrigen Angaben, sicherheitsrelevanten Schritte, Flugwerte und Alternativen durch den Hersteller prüfen. Die vorliegende Testfassung ersetzt keine technische Freigabe.


## Entwicklung und Prüfung

- mechanics.js erzeugt die 3D-Baugruppen mit der lokal eingebundenen Three.js-Version 0.160.1 (MIT, siehe vendor/three.LICENSE). Bei fehlendem WebGL bleibt die Zeichnung verfügbar.
- guide.js enthält die Bildausschnitte, Koordinaten in PDF-Punkten und die Teilschritte. workshop.js enthält den Wartungsplan sowie die Zuordnungsprüfung für den Shop. assets/shop.js ist ein Auszug aus dem öffentlichen Produktkatalog nach Artikelnummer.
- Bei Änderungen am Manual die Zuordnung der Schritte und den Shop prüfen. Die abweichenden Angaben auf den Heritage-Seiten 17, 23, 41 und 49 sind zusätzlich zu klären.
- Für den lokalen Browser-Test Python mit Playwright und PyMuPDF installieren und mit dem Befehl `python -m playwright install chromium` den Testbrowser einrichten. Danach `python verify.py` ausführen. Der Test prüft Navigation, Darstellung, Zeichnungen, Shop-Verknüpfungen, Suchbeispiele und die lokale Speicherung. Er ersetzt keine Prüfung am Modell.
