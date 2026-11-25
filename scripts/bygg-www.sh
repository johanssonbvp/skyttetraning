#!/bin/bash
# Bygger mappen www/ med bara de filer som ska med i iOS-appen.
# Kör: npm run bygg   (eller: bash scripts/bygg-www.sh)
set -e
cd "$(dirname "$0")/.."

rm -rf www
mkdir -p www/js

# Sidor
cp index.html skjuttraning.html laggtraning.html tavlingssimulator.html \
   dagbok.html precisionsskytte.html uppvarmning.html matchstatistik.html \
   faq.html lathund.html integritetspolicy.html www/

# Gemensamma skript
cp storage-manager.js lang-manager.js icons.js offline-indicator.js \
   sync-manager.js auth-gate.js native-bridge.js www/
cp js/ga4-event-tracking.js www/js/

# Bilder och manifest
cp icon-192.png icon-512.png icon-mark.png apple-touch-icon.png petanque-logo.png manifest.json www/

# Lokala kopior av Firebase, Chart.js, jsPDF och typsnitt (så att appen fungerar utan nät).
# Kopiorna hämtas en gång med: python3 scripts/hamta-bibliotek.py
if [ ! -d app-bibliotek ]; then
  echo "Saknar app-bibliotek/. Kör först: python3 scripts/hamta-bibliotek.py"
  exit 1
fi
cp -R app-bibliotek www/vendor

# Byt nätadresserna mot de lokala kopiorna, bara i www/ (webbens egna filer ändras aldrig)
python3 -I - <<'PY'
import glob, re
byten = [
    (r'https://www\.gstatic\.com/firebasejs/9\.22\.2/', './vendor/'),
    (r'https://cdnjs\.cloudflare\.com/ajax/libs/Chart\.js/3\.9\.1/chart\.min\.js', './vendor/chart.min.js'),
    (r'https://cdnjs\.cloudflare\.com/ajax/libs/jspdf/2\.5\.1/jspdf\.umd\.min\.js', './vendor/jspdf.umd.min.js'),
    (r'https://fonts\.googleapis\.com/css2\?family=Barlow[^"\']*', './vendor/barlow.css'),
    (r'https://fonts\.googleapis\.com/css2\?family=Montserrat[^"\']*', './vendor/montserrat.css'),
]
for f in glob.glob('www/*.html'):
    t = open(f, encoding='utf-8').read()
    ny = t
    # Ingen Google Analytics i appen (gtag() finns kvar men gör inget utan skriptet)
    ny = re.sub(r'<script async src="https://www\.googletagmanager\.com/gtag/js[^"]*"></script>', '', ny)
    for monster, ersattning in byten:
        ny = re.sub(monster, ersattning, ny)
    if ny != t:
        open(f, 'w', encoding='utf-8').write(ny)
PY

echo "Klart: www/ innehåller $(find www -type f | wc -l | tr -d ' ') filer"
