#!/usr/bin/env python3
# Hämtar de externa biblioteken och typsnitten som webbsidorna annars laddar från nätet,
# och sparar dem i mappen app-bibliotek/. iOS-appen använder dessa lokala kopior,
# så att inloggning, diagram, PDF och typsnitt fungerar även utan internet.
#
# Körs en gång (och igen om versionerna byts):  python3 scripts/hamta-bibliotek.py
# Webbversionen påverkas inte, den laddar fortfarande från nätet som förut.
import os
import re
import urllib.request

ROT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app-bibliotek')
os.makedirs(os.path.join(ROT, 'fonts'), exist_ok=True)

# Samma versioner som webbsidorna använder
BIBLIOTEK = {
    'firebase-app-compat.js': 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js',
    'firebase-auth-compat.js': 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth-compat.js',
    'firebase-database-compat.js': 'https://www.gstatic.com/firebasejs/9.22.2/firebase-database-compat.js',
    'chart.min.js': 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js',
    'jspdf.umd.min.js': 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
}

# Typsnitten (samma adresser som i sidorna) och namnet på den lokala CSS-filen
TYPSNITT = {
    'barlow.css': 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600;700&display=swap',
    'montserrat.css': 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&display=swap',
}

# Safari-liknande webbläsare, så att Google skickar moderna woff2-filer
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'


def hamta(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


for namn, url in BIBLIOTEK.items():
    data = hamta(url)
    open(os.path.join(ROT, namn), 'wb').write(data)
    print('Hämtade', namn, len(data) // 1024, 'kB')

for cssnamn, url in TYPSNITT.items():
    css = hamta(url).decode('utf-8')
    # Behåll bara latin och latin-ext (räcker för svenska, engelska, franska och tyska)
    block = re.findall(r'/\*\s*([a-z-]+)\s*\*/\s*(@font-face\s*\{.*?\})', css, flags=re.S)
    ut = []
    for delnamn, body in block:
        if delnamn not in ('latin', 'latin-ext'):
            continue
        fonturl = re.search(r'url\((https://[^)]+\.woff2)\)', body).group(1)
        filnamn = fonturl.rsplit('/', 1)[-1]
        fildata = hamta(fonturl)
        open(os.path.join(ROT, 'fonts', filnamn), 'wb').write(fildata)
        body = body.replace(fonturl, 'fonts/' + filnamn)
        ut.append('/* ' + delnamn + ' */\n' + body)
    open(os.path.join(ROT, cssnamn), 'w', encoding='utf-8').write('\n'.join(ut) + '\n')
    print('Hämtade typsnitt', cssnamn, len(ut), 'delar')
