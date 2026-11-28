# Meine Tools (tools.timoschmid.ch)

Startseite mit allen eigenen Apps und der gemeinsame App-Switcher (Knopf oben rechts in jeder App).

| Datei | Zweck |
|---|---|
| `index.html` | Startseite: alle Apps als Kacheln, Suche (`/`), Zifferntasten 1–9 öffnen die App direkt |
| `apps.json` | **Die eine Liste aller Apps.** Startseite und Switcher in jeder App lesen sie. Neue App = neuer Eintrag hier |
| `switcher.js` | Der Switcher zum Einbinden in andere Apps |
| `CNAME` | Eigene Domain für GitHub Pages |

Diese Dateien liegen vorläufig im Lerntracker-Repo. Für die Seite unter `tools.timoschmid.ch` kommen sie in ein eigenes Repo (siehe unten), weil GitHub Pages pro Repo genau eine Domain hat.

## Einmalig einrichten

1. **Repo anlegen:** auf GitHub ein neues, öffentliches Repo `tools` (unter Poller404) erstellen, leer.
2. **Dateien hinein:** den Inhalt dieses Ordners (`portal/`) ins Repo kopieren (oder Claude macht das, sobald das Repo existiert).
3. **GitHub Pages einschalten:** im Repo *Settings → Pages → Build and deployment → Deploy from a branch*, Branch `main`, Ordner `/ (root)`.
4. **DNS beim Domain-Anbieter von timoschmid.ch** (dort, wo schon `lt` und `board` eingetragen sind) einen Eintrag ergänzen:

   | Typ | Name / Host | Ziel / Wert | TTL |
   |---|---|---|---|
   | CNAME | `tools` | `poller404.github.io` | Standard (z. B. 3600) |

   Kein Punkt und kein `https://` im Ziel, ausser der Anbieter verlangt einen Punkt am Schluss (`poller404.github.io.`).
5. **Domain bei GitHub bestätigen:** *Settings → Pages → Custom domain* zeigt `tools.timoschmid.ch` (kommt aus der Datei `CNAME`). Nach ein paar Minuten bis Stunden erscheint «DNS check successful», dann **Enforce HTTPS** anhaken.

## Neue App hinzufügen

Eintrag in `apps.json`:

```json
{ "id": "bingo", "name": "IT-Bingo", "description": "Kurz, was die App macht", "url": "https://bingo.timoschmid.ch/", "color": "#0d9488", "icon": "M4 4h16v16H4z" }
```

- `id`: kurz, eindeutig, klein geschrieben. Die App nennt diese id beim Einbinden, damit der Switcher sie als «aktuell» markiert.
- `icon`: ein SVG-Pfad (24×24, als Linie gezeichnet). Leer lassen gibt den Anfangsbuchstaben.
- Der Switcher holt die Liste beim Öffnen neu (höchstens einmal pro Minute) und merkt sie sich für offline.

## Switcher in eine App einbauen

Vor `</body>` einfügen:

```html
<script src="https://tools.timoschmid.ch/switcher.js" data-current="bingo" defer></script>
```

Der Knopf sitzt fest oben rechts (über Safe Area auf dem iPhone), hat eigene Stile (Shadow DOM, stört das CSS der App nicht) und folgt hell/dunkel bzw. `data-theme` auf `<html>`. Die App bekommt die Klasse `has-tools-switcher` auf `<html>`, damit sie oben Platz freihalten kann, z. B. `html.has-tools-switcher main{padding-top:58px}`.

Der Lerntracker hat den Switcher fest eingebaut (`src/tools-switcher.js`, von `build.sh` in `index.html` eingefügt), damit er auch offline erscheint. Nach Änderungen an `switcher.js` die Datei auch nach `src/tools-switcher.js` kopieren.

## Ein Login für alle Apps

Lerntracker und Work Board nutzen dasselbe Supabase-Konto. Der Browser trennt gespeicherte Logins aber nach Adresse: `lt.timoschmid.ch` und `board.timoschmid.ch` sind zwei Adressen, also meldet man sich in jeder App einmal pro Gerät an (das Login bleibt danach gespeichert).

Ein einziges Login für alle gibt es, wenn alle Apps unter **derselben Adresse** liegen, z. B. `tools.timoschmid.ch/lerntracker/` und `tools.timoschmid.ch/work-board/`. Der Lerntracker speichert das Login dafür schon unter dem gleichen Schlüssel wie das Work Board (`sb-kxrnwdzxypfepnaafdfn-auth-token`).
