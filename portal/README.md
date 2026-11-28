# Meine Tools (tools.timoschmid.ch)

Startseite mit allen eigenen Apps und der gemeinsame App-Switcher (Knopf oben rechts in jeder App).

| Datei | Zweck |
|---|---|
| `index.html` | Startseite: alle Apps als Kacheln, Suche (`/`), Zifferntasten 1–9 öffnen die App direkt |
| `apps.json` | **Die eine Liste aller Apps.** Startseite und Switcher in jeder App lesen sie. Neue App = neuer Eintrag hier |
| `switcher.js` | Der Switcher zum Einbinden in andere Apps |
| `CNAME` | Eigene Domain für GitHub Pages |

## Aufbau: eine Adresse für alle Apps

| Adresse | Repo |
|---|---|
| `tools.timoschmid.ch/` | `Poller404.github.io` (diese Startseite) |
| `tools.timoschmid.ch/Lerntracker/` | `Lerntracker` |
| `tools.timoschmid.ch/work-board/` | `work-board` |
| `tools.timoschmid.ch/IT-Bingo/`, `/hf-widgets/` | `IT-Bingo`, `hf-widgets` |
| `lt.timoschmid.ch`, `board.timoschmid.ch` | je ein kleines Weiterleitungs-Repo (Ordner `weiterleitung/`) |

So funktioniert GitHub Pages: Bekommt das Repo `Poller404.github.io` eine eigene Domain, laufen alle anderen Pages-Repos ohne eigene Domain automatisch darunter, unter `/<Repo-Name>/`. Weil alles unter derselben Adresse liegt, gilt **ein Login für alle Apps** (Lerntracker und Work Board speichern es unter demselben Schlüssel), und alte `poller404.github.io/…`-Links leiten GitHub automatisch weiter.

## Einmalig einrichten (Reihenfolge einhalten)

1. **DNS beim Domain-Anbieter von timoschmid.ch** (dort, wo schon `lt` und `board` stehen) ergänzen:

   | Typ | Name / Host | Ziel / Wert | TTL |
   |---|---|---|---|
   | CNAME | `tools` | `poller404.github.io` | Standard |

   Die Einträge für `lt` und `board` bleiben, wie sie sind.
2. **Repo `Poller404.github.io`** anlegen (genau dieser Name, öffentlich, leer). Inhalt dieses Ordners hinein, ohne `weiterleitung/`. *Settings → Pages*: Branch `main`, `/ (root)`. Unter *Custom domain* steht `tools.timoschmid.ch`; sobald «DNS check successful» kommt, **Enforce HTTPS** anhaken.
3. **Supabase** (Projekt `kxrnwdzxypfepnaafdfn`) → *Authentication → URL Configuration*: bei *Redirect URLs* `https://tools.timoschmid.ch/**` hinzufügen, *Site URL* auf `https://tools.timoschmid.ch/work-board/` setzen.
4. **Vor dem Umzug synchronisieren**: im Work Board einmal «Sync», im Lerntracker prüfen, dass unten keine Warteschlange steht. Lokale Einstellungen (z. B. KI-Schlüssel im Work Board) gibt man an der neuen Adresse einmal neu ein.
5. **PRs mergen** (Lerntracker und Work Board). Sie entfernen die Datei `CNAME`. Zusätzlich in beiden Repos *Settings → Pages → Custom domain* leeren und speichern. Danach laufen sie unter `tools.timoschmid.ch/Lerntracker/` und `/work-board/`.
6. **Weiterleitungen für alte Links**: zwei öffentliche Repos `lt-weiterleitung` und `board-weiterleitung` anlegen, je den Inhalt von `weiterleitung/lt/` bzw. `weiterleitung/board/` hinein, Pages einschalten (Branch `main`). Die Domain kommt aus der `CNAME`-Datei; danach **Enforce HTTPS**. Ab dann führen `lt.timoschmid.ch/…` und `board.timoschmid.ch/…` samt Pfad und Mail-Links an die neue Adresse.
7. **Home-Bildschirm** (iPhone/iPad): alte App-Icons löschen und an der neuen Adresse «Teilen → Zum Home-Bildschirm» neu anlegen. Das Portal selbst geht auch als Icon.

Claude kann keine Repos anlegen, aber füllen: Repos erstellen, Bescheid geben, den Rest übernimmt Claude.

## Neue App hinzufügen

Eintrag in `apps.json`:

```json
{ "id": "neueapp", "name": "Neue App", "description": "Kurz, was die App macht", "url": "https://tools.timoschmid.ch/Neue-App/", "color": "#0d9488", "icon": "M4 4h16v16H4z" }
```

- `id`: kurz, eindeutig, klein geschrieben. Die App nennt diese id beim Einbinden, damit der Switcher sie als «aktuell» markiert.
- `icon`: ein SVG-Pfad (24×24, als Linie gezeichnet). Leer lassen gibt den Anfangsbuchstaben.
- Der Switcher holt die Liste beim Öffnen neu (höchstens einmal pro Minute) und merkt sie sich für offline.

## Switcher in eine App einbauen

Vor `</body>` einfügen:

```html
<script src="https://tools.timoschmid.ch/switcher.js" data-current="neueapp" defer></script>
```

Der Knopf sitzt fest oben rechts (über Safe Area auf dem iPhone), hat eigene Stile (Shadow DOM, stört das CSS der App nicht) und folgt hell/dunkel bzw. `data-theme` auf `<html>`. Die App bekommt die Klasse `has-tools-switcher` auf `<html>`, damit sie oben Platz freihalten kann, z. B. `html.has-tools-switcher main{padding-top:58px}`.

Der Lerntracker hat den Switcher fest eingebaut (`src/tools-switcher.js`, von `build.sh` in `index.html` eingefügt), damit er auch offline erscheint. Nach Änderungen an `switcher.js` die Datei auch nach `src/tools-switcher.js` kopieren.

## Ein Login für alle Apps

Alle Apps unter `tools.timoschmid.ch` teilen sich den Browser-Speicher. Lerntracker und Work Board nutzen dasselbe Supabase-Projekt und denselben Speicherschlüssel (`sb-kxrnwdzxypfepnaafdfn-auth-token`): einmal anmelden, in beiden angemeldet, abmelden gilt für beide. Die Service Worker löschen nur ihre eigenen Caches (`studienplaner-…`, `work-board-…`), damit sich die Apps offline nicht gegenseitig stören. Neue Apps sollten eigene Präfixe für localStorage, IndexedDB und Caches verwenden.
