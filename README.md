# Lerntracker

Studienplaner für die HF: Module, Aufträge, Noten, Stundenplan, Notizen und Lernzeit an einem Ort. Eine einzelne HTML-Seite ohne Build-Werkzeuge oder Abhängigkeiten.

## Funktionen

- **Heute**: Wochenleiste, heutige Lektionen als Zeitstrahl (mit «Notiz» pro Lektion), fällige und überfällige Aufträge, Fokus-Timer, Lernzeit der Woche
- **Kalender-Abo**: Abo-Link (ICS / webcal) der Schule unter Einstellungen eintragen oder eine .ics-Datei importieren. Die Unterrichtsblöcke erscheinen auf «Heute», in der Woche und im Modul, werden per Kürzel oder Name automatisch einem Modul zugeordnet (von Hand änderbar) und alle drei Stunden aktualisiert
- **Woche**: Stundenplan mit wiederkehrenden Lektionen und Abgaben pro Tag, Wochen vor- und zurückblättern
- **Aufträge**: Liste oder Board (Offen / In Arbeit / Erledigt), Priorität, Teilschritte mit Fortschritt, Filter nach Modul
- **Noten**: Schweizer Skala 1–6, gewichteter Modulschnitt, Rundung (Zehntel, Halbe, exakt), «Was brauche ich an der nächsten Prüfung?», Was-wäre-wenn-Rechner, Notenverlauf als Diagramm
- **Notizen**: Mitschrift mit Autosave, einfache Formatierung (Überschriften, Listen, To-dos zum Abhaken, fett), anheften, durchsuchen, Text direkt als Auftrag übernehmen
- **Lernzeit**: Fokus-Timer (Pomodoro oder Stoppuhr), Auswertung pro Tag, pro Modul und über 8 Wochen
- **Suche** mit ⌘K / Ctrl K über Module, Aufträge und Notizen
- **Backup** als JSON herunterladen und wieder einlesen

## Zwei Arten, den Planer zu nutzen

1. **claude.ai-Version** (synchronisiert zwischen Mac, iPad und iPhone): Die Seite läuft als Artifact auf claude.ai und speichert in dessen Datenbank.
2. **Eigenständig** (`index.html`): Im Browser öffnen oder über GitHub Pages hosten. Ohne claude.ai speichert der Planer lokal im Browser (localStorage), also nur auf diesem Gerät. Mit «Backup herunterladen» / «Backup einlesen» lassen sich Daten zwischen den Versionen übertragen.

## Aufbau

- `src/studienplaner.html` – die eigentliche App (CSS, HTML und JavaScript in einer Datei). Hier wird entwickelt.
- `build.sh` – erzeugt daraus `index.html` mit vollständigem HTML-Gerüst.
- `index.html` – gebaute, eigenständige Version.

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
| `settings/main` | rounding ('0.1' / '0.5' / 'exakt'), pass, focusMin, calUrl, calProxy, calHide, calAt, calMap {Titel: Modul-ID oder '-'} |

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
