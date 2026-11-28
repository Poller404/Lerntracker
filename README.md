# Lerntracker

Studienplaner für die HF: Module, Aufträge, Noten, Stundenplan, Notizen und Lernzeit an einem Ort. Eine einzelne HTML-Seite ohne Build-Werkzeuge, online mit Login und Synchronisation über Supabase.

## Funktionen

- **Heute**: Wochenleiste, heutige Lektionen als Zeitstrahl (mit «Notiz» pro Lektion), fällige und überfällige Aufträge, Fokus-Timer, Lernzeit der Woche
- **Kalender-Abo**: Abo-Link (ICS / webcal) der Schule unter Einstellungen eintragen oder eine .ics-Datei importieren. Die Unterrichtsblöcke erscheinen auf «Heute», in der Woche und im Modul, werden per Kürzel oder Name einem Modul zugeordnet; fehlende Module legt der Planer automatisch an (Titel mit mindestens zwei Terminen, ohne Dubletten, gelöschte werden nicht neu angelegt). Zuordnung von Hand änderbar oder Titel ignorieren und alle drei Stunden aktualisiert
- **Woche**: Stundenplan mit wiederkehrenden Lektionen und Abgaben pro Tag, Wochen vor- und zurückblättern
- **Aufträge**: Liste oder Board (Offen / In Arbeit / Erledigt), Priorität, Teilschritte mit Fortschritt, Filter nach Modul
- **Noten**: Schweizer Skala 1–6, gewichteter Modulschnitt, Rundung (Zehntel, Halbe, exakt), «Was brauche ich an der nächsten Prüfung?», Was-wäre-wenn-Rechner, Notenverlauf als Diagramm
- **Notizen**: Mitschrift mit Autosave, einfache Formatierung (Überschriften, Listen, To-dos zum Abhaken, fett), anheften, durchsuchen, Text direkt als Auftrag übernehmen
- **PDFs**: Skripte und Aufgabenblätter importieren und mit dem Apple Pencil beschriften (Stift mit feinen Stärken, Marker, Radierer, Lasso, Formen, Text), Seitenübersicht, leere karierte, linierte oder gepunktete Seiten zwischen die PDF-Seiten einfügen, Seiten duplizieren, verschieben, löschen, Zuordnung zu Modulen, Export als PDF mit allen Notizen (Originalseiten bleiben scharf). Leere Hefte ohne PDF gehen auch. Für Folien: Notizrand rechts oder unten neben jeder Folie (Punkteraster, bei Querformat automatisch), Enter tippt eine Notiz zur aktuellen Folie, die Notizen wandern beim Umschalten mit und kommen mit in den Export. Dazu: Wegkritzeln löscht, Radierer «Ganzer Strich» oder «Genau» in drei Grössen, Formen erkennen beim Halten (Kreis, Ellipse, Rechteck, Dreieck), Marker rastet auf Textzeilen im PDF ein, Lasso vergrössert und verkleinert, Bilder und Screenshots einfügen (auch ⌘V und Hineinziehen), Suche im PDF-Text und in getippten Notizen, Lesezeichen für Seiten, Text aus dem PDF auswählen und kopieren (Werkzeug «Auswählen», auch als Marker übernehmen).
- **Lernzeit**: Fokus-Timer (Pomodoro oder Stoppuhr), Auswertung pro Tag, pro Modul und über 8 Wochen
- **Suche** mit ⌘K / Ctrl K über Module, Aufträge und Notizen
- **Backup** als JSON herunterladen und wieder einlesen

## Meine Tools (App-Switcher)

Online erscheint oben rechts ein Knopf mit neun Punkten. Er zeigt alle eigenen Apps (Lerntracker, Work Board, …) und wechselt mit einem Tipp dorthin, «Alle Tools anzeigen» öffnet die Startseite **tools.timoschmid.ch**. Die Liste der Apps steht in `portal/apps.json` (später im Repo der Startseite), Einrichtung und DNS siehe [`portal/README.md`](portal/README.md).

## Online nutzen (GitHub Pages und Supabase)

Die eigenständige Version (`index.html`) läuft auf GitHub Pages unter **https://tools.timoschmid.ch/Lerntracker/** (alte Adresse `lt.timoschmid.ch` leitet weiter) und speichert alles in Supabase. Das Login ist dasselbe wie im Work Board und gilt gleich für beide Apps, weil beide unter derselben Adresse liegen.

- **Anmelden** mit E-Mail und Passwort, dazu Registrieren, «Passwort vergessen?» (Link per Mail), Passwort ändern und Abmelden unter Einstellungen → Konto und Synchronisation.
- **Synchronisation**: Jede Änderung geht sofort ins Konto und erscheint auf den anderen Geräten (live über Supabase Realtime, zusätzlich beim Zurückkehren in die App und alle 90 Sekunden).
- **Offline**: Alle Daten liegen zusätzlich im Browser (IndexedDB). Ohne Netz arbeitet die App normal weiter. Änderungen warten in einer Warteschlange (unten angezeigt) und werden nachgereicht. Ein Service Worker hält die App selbst offline bereit.
- **PDFs**: Die Original-PDFs liegen im privaten Storage-Bucket `lerntracker` (Ordner = eigene Benutzer-ID, max. 50 MB pro Datei). Ein anderes Gerät lädt das PDF beim ersten Öffnen und behält es danach lokal.
- **Kalender-Abo**: Angemeldet holt die Edge Function `lt-ics` den Kalender (umgeht CORS, nur mit gültigem Login, nur Kalenderdaten bis 5 MB). Der Abo-Link bleibt in den eigenen Daten.
- **Home-Bildschirm**: In Safari «Teilen → Zum Home-Bildschirm», dann startet der Planer wie eine App.
- **Ohne Konto**: «Ohne Konto weiter (nur dieses Gerät)» im Login-Bildschirm speichert wie bisher nur lokal. Unter Einstellungen lässt sich das Konto später verbinden.

### Bestehende Daten übernehmen

- Daten, die im gleichen Browser unter der gleichen Adresse schon lokal lagen, werden beim ersten Login automatisch ins Konto übernommen (zusammengeführt, nichts wird überschrieben).
- Daten aus der lokalen Datei (iCloud-Ordner) oder der claude.ai-Version: dort Einstellungen → «Backup herunterladen», dann in der Online-Version Einstellungen → «Backup einlesen». Eine verbundene Speicherdatei (JSON) lässt sich genauso einlesen.
- PDFs stecken nicht im Backup. Ein PDF einmal öffnen und mit «PDF auswählen» verbinden, dann liegt es im Konto.

### Supabase-Einrichtung (bereits erledigt)

Projekt `kxrnwdzxypfepnaafdfn` (das gleiche wie das Work Board). Angelegt mit `supabase/migrations/20261127_lerntracker_sync.sql`:

| Teil | Inhalt |
|---|---|
| Tabelle `lt_docs` | user_id, col (Sammlung), id, data (jsonb), deleted, updated_at (vom Server gesetzt). RLS: jede Person sieht und ändert nur eigene Zeilen, anon hat keinen Zugriff |
| Bucket `lerntracker` | privat, nur PDF, Ordner pro Benutzer-ID per Policy |
| Edge Function `lt-ics` | `supabase/functions/lt-ics/index.ts`, verify_jwt aktiv |

Im Code steht nur der öffentliche Publishable Key. Geheime Schlüssel gehören nie ins Repository.

Damit die Links in den Mails (Passwort zurücksetzen, Konto bestätigen) zurück zum Planer führen, muss in Supabase unter **Authentication → URL Configuration → Redirect URLs** die Adresse `https://tools.timoschmid.ch/**` eingetragen sein.

### claude.ai-Version

Die gleiche Quelle (`src/studienplaner.html`) läuft auch als Artifact auf claude.ai und speichert dort in dessen Datenbank. Login und Supabase sind dort ausgeschaltet. Mit «Backup herunterladen» / «Backup einlesen» lassen sich Daten zwischen den Versionen übertragen.

## Aufbau

- `src/studienplaner.html` – die eigentliche App (CSS, HTML und JavaScript in einer Datei). Hier wird entwickelt.
- `build.sh` – erzeugt daraus `index.html` mit vollständigem HTML-Gerüst.
- `index.html` – gebaute, eigenständige Version (wird von GitHub Pages ausgeliefert).
- `sw.js`, `manifest.json`, `icons/` – Offline-Cache und App-Symbol für den Home-Bildschirm.
- `supabase/` – Datenbank-Migration und Edge Function.

Nach Änderungen an `src/studienplaner.html`: `./build.sh` ausführen.

## Datenmodell

| Sammlung | Felder |
|---|---|
| `modules` | name, code, semester, teacher, weight, color (0–7), archived |
| `tasks` | title, moduleId, kind, due (JJJJ-MM-TT), status (offen / laufend / erledigt), priority (hoch / normal / tief), subtasks [{t, done}], details |
| `grades` | title, moduleId, value (1–6), weight, date |
| `notes` | title, moduleId, date, body (Markdown-ähnlich), pinned, updatedAt |
| `lessons` | moduleId, weekday (1 = Montag), start, end, room |
| `sessions` | moduleId, date, minutes, start |
| `cal` | part, at, items [{d, s, e, t, r, x, c}] – zwischengespeicherte Kalendertermine (Datum, Beginn, Ende, Titel, Ort, Beschreibung, abgesagt), in Teile von ca. 150 kB aufgeteilt |
| `pdfs` | title, moduleId, layout (normal / right / below), file {name, size, pages} oder null (leeres Heft), pages [{id, n (PDF-Seite) oder bg (grid / lines / dots / none), w, h in PDF-Punkten, bm (Lesezeichen)}], cover (Vorschaubild), lastPage, openedAt |
| `pdfink` | docId, pid (Seite), part, items [Striche {pts, c, w, hl, sh, wm}, Text {x, y, w, fs, c, text} oder Bild {media (Eintrag in `media`), x, y, w, h}] |
| `settings/main` | rounding ('0.1' / '0.5' / 'exakt'), pass, focusMin, calUrl, calProxy, calHide, calAt, calAutoMods, calMap {Titel: Modul-ID oder '-'}, calMade {Name: Modul-ID} |

## Notenregeln

Voreingestellt: Modulnote = gewichteter Schnitt, auf Zehntel gerundet, genügend ab 4.0. Anpassbar unter Einstellungen, sobald das Reglement der Schule vorliegt.

## Kalender-Abo und CORS

Browser dürfen eine Kalender-URL von einem fremden Server nur laden, wenn dieser Server das per CORS erlaubt. Viele Schulportale tun das nicht. Dann gibt es drei Wege:

1. **ICS-Datei importieren**: Die .ics-Datei herunterladen und unter Einstellungen → Kalender-Abo → «ICS-Datei importieren» einlesen (muss bei Änderungen wiederholt werden).
2. **Öffentlicher Proxy** (Knopf «Öffentlichen Proxy eintragen», nutzt allorigins.win): einfach, aber der Dienst sieht den Abo-Link und den Stundenplan.
3. **Eigener Proxy** (empfohlen, kostenlos): einen Cloudflare Worker mit folgendem Code anlegen und dessen Adresse als `https://dein-worker.workers.dev/?url={url}` eintragen.

```js
export default {
  async fetch(req) {
    const u = new URL(req.url).searchParams.get('url') || '';
    // nur den eigenen Schulserver zulassen
    if (!/^https:\/\/campus\.ipso\.ch\//.test(u)) return new Response('nicht erlaubt', { status: 403 });
    const r = await fetch(u, { headers: { 'User-Agent': 'Studienplaner' } });
    return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Access-Control-Allow-Origin': '*' } });
  }
};
```

Der Abo-Link wird nur in den eigenen Daten gespeichert (Browser bzw. claude.ai-Datenbank), nie im Repository.

## PDFs und Speicher

In der Online-Version (angemeldet) liegen die PDF-Dateien im Supabase-Storage und werden auf jedem Gerät beim ersten Öffnen geladen. In der claude.ai-Version und ohne Konto bleibt die PDF-Datei nur im Browser des Geräts (IndexedDB); synchronisiert werden dort nur die Angaben zum Dokument und die Handschrift, und ein anderes Gerät bittet einmal darum, die gleiche PDF-Datei zu wählen. Für Anzeige und Export lädt die App pdf.js und pdf-lib von cdnjs (braucht einmal Internet).
