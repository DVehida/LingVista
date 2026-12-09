# LingVista — Your personal language coach
Universitärer Testprototyp · InterAct Sprachlernapp-Entwicklung

## Start
`index.html` in einem aktuellen Browser öffnen. Das regelbasierte Training braucht keine Installation, kein Konto und keinen API-Schlüssel. Auf statischen Hosts bleiben beide Einstiege nutzbar, wenn `lingvista-ai.js` und die SVG-Dateien mit ausgeliefert werden. Der optionale KI-Coach benötigt eine Netlify-Vorschau oder einen Netlify-Deploy.

## KI-Vorschau testen
1. Im Deploy Preview ein Lernprofil anlegen, Szenario auswählen und in der Trainingsvorbereitung **KI-Zugang öffnen**. Mit einem eingeladenen und bestätigten Netlify-Identity-Testkonto anmelden. Ein separat freigegebenes Identity-Konto mit der Rolle `lingvista-coach` oder eine von Netlify bestätigte Team-Sitzung auf einem geschützten Preview funktioniert ebenfalls. Ohne diese Freigabe bleibt der KI-Endpunkt gesperrt.
2. Zurück zur Trainingsvorbereitung und **KI für dieses Training verwenden** aktivieren. Für einen dynamischen Dialog 10 oder 20 Minuten auswählen. Zwei unterschiedliche passende Antworten, eine fehlerhafte Antwort und anschließend die Folgeübung ausprobieren. Den Test für Deutsch und Englisch sowie mindestens zwei Niveaus wiederholen.
3. Die Option deaktivieren oder die KI-Verbindung unterbrechen und prüfen, dass die Lektion samt Feedback, Folgeübung und Fortschritt weiter funktioniert.

Netlify Functions rufen über den AI Gateway `gpt-4.1-mini` auf. Es ist kein eigener Modellschlüssel nötig. Pro Dialogschritt gibt es höchstens einen Modellaufruf, mit maximal 1.000 Zeichen pro Antwort und 1.400 Ausgabetokens. Die Datenbank zählt bis zu 5 Aufrufe pro Minute und 24 pro UTC-Tag je freigeschaltetem Konto sowie bis zu 30 pro Minute und 240 pro UTC-Tag für die jeweilige Deploy-Datenbank. Bei einem abgelaufenen Zugang, einem Limit, nicht erreichbarer Datenbank oder fehlerhafter Modellantwort greift das bisherige Training. Die App speichert Dialogtexte und KI-Bewertungen nicht serverseitig. Es wurde kein Produktionsdeploy ausgelöst.

## Problem und Lösung
Berufstätige Fremdsprachenlernende benötigen praxisnahe Gelegenheiten, sprachliche und pragmatische Kompetenzen anzuwenden und Fehler zu reflektieren. LingVista verbindet berufliche Dialogsimulationen mit erklärendem Feedback und gezielten Folgeübungen.

## Testaufgaben
1. Profil erstellen (Englisch, B1, IT, 5 Minuten).
2. Meetings auswählen; Hinweis und Sprachausgabe ausprobieren.
3. „I am not agree with you.“ eingeben und Analyse lesen.
4. Falsche Antwort in der Folgeübung wählen, Erklärung lesen, erneut versuchen.
5. Training abschließen, Fortschritt öffnen und Seite neu laden.
6. Oberfläche auf Englisch umstellen; deutsches Lernprofil ausprobieren.

## Testfragen
- Sind Navigation, Aufgaben, aktive/inaktive Buttons und Hinweise verständlich?
- Sind Szenario, Niveau und Feedback angemessen? Sind Fehler und stilistische Hinweise unterscheidbar?
- Ist der Zusammenhang zwischen Fehleranalyse und Folgeübung nachvollziehbar?
- Funktioniert die Bedienung mit Tastatur, Maus und Touchscreen? Gibt es Darstellungsfehler?
- Bleibt der Fortschritt beim Neuladen erhalten? Welche Funktionen fehlen?

## Grenzen
Ohne KI sind Dialoge vorgegeben und die Fehleranalyse erkennt nur ausgewählte Muster. KI-Feedback kann sich irren und ersetzt weder eine validierte GER-Einstufung noch eine Aussprache-/Prosodieanalyse. Dauerangaben sind Richtwerte. Avatar ist eine Illustration. Sprachausgabe und Diktat hängen vom Browser ab; das Diktat kann einen externen Dienst nutzen. Profil und Fortschritt werden lokal gespeichert. Nur im gewählten KI-Modus werden Dialogtexte und ausgewählte Profileinstellungen zur Beurteilung übertragen. Keine vertraulichen Daten eingeben.


## Version 3
Direkter App-Einstieg über index.html, Smartphone-Rahmen am Desktop, Lernweg mit dynamischen Trainingsschritten, Stadtgrafik und neue Farbpalette. Die bisherige Landingpage ist als about.html enthalten. App.html bleibt als alternativer Einstieg erhalten.

### Version 5
Warme Akzente, illustrierter Einstieg, zweisprachige motivierende Rückmeldungen und nummerierter Lernweg. Die bestehenden regelbasierten Demo-Funktionen bleiben erhalten.


## Version 6
Modernisierte Oberfläche mit Altrosa, Terrakotta, Sand und Petrol. Lernabläufe und lokale Speicherung wie in V5.
