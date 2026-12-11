#!/usr/bin/env sh
# Baut index.html (eigenständige Seite, z. B. für GitHub Pages) aus src/studienplaner.html.
# src/studienplaner.html ist zugleich die Quelle der claude.ai-Version und hat darum kein eigenes <html>-Gerüst.
set -e
cd "$(dirname "$0")"
{
  printf '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
  printf '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
  printf '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
  printf '<meta name="apple-mobile-web-app-title" content="Studienplaner">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n'
  # theme-color = Seitenhintergrund, damit Safari-Leiste und Statusleiste (iPad, Mac) nicht als violetter Balken erscheinen
  printf '<meta name="theme-color" content="#f4f2ee" media="(prefers-color-scheme: light)">\n<meta name="theme-color" content="#0b0c10" media="(prefers-color-scheme: dark)">\n<meta name="referrer" content="no-referrer">\n'
  printf '<link rel="manifest" href="manifest.json">\n<link rel="icon" href="icons/favicon-32.png" sizes="32x32">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
  # Login und Synchronisation (fest versioniert, mit Prüfsumme)
  printf '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/dist/umd/supabase.js" integrity="sha384-BWcjm9OdFth9TbhCxZPdm+gAOUMAzQy9nmTs12ioXdCcbVnJaPMn+fMUoQCLt60R" crossorigin="anonymous"></script>\n'
  printf '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%%}</style>\n'
  printf '</head>\n<body>\n'
  cat src/studienplaner.html
  printf '\n<script>if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(function(){});</script>\n'
  printf '</body>\n</html>\n'
} > index.html
echo "index.html gebaut"
