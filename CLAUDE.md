# Petanque Träning – instruktioner för Claude Code

## Om projektet
- App: petanquetraning.se (PWA för petanqueträning)
- Utvecklare: Pär Johansson – ensam utvecklare, programmeringsnovis som förlitar sig på Claude för teknisk implementation
- GitHub: https://github.com/johanssonbvp/skyttetraning
- Licens: PROPRIETARY (inte MIT)

## Teknikstack
- Frontend: HTML5, CSS3, Vanilla JavaScript (inget ramverk)
- PWA: Service Worker (sw.js) + manifest.json
- Backend: Firebase Realtime Database
- Hosting: GitHub Pages
- Push-notiser: OneSignal
- Analys: Google Analytics

## Nuvarande status
- Språk: Svenska (SV), Engelska (EN), Franska (FR) och Tyska (DE). Alla fyra är påslagna (listan `enabled` i `lang-manager.js`). Integritetspolicyn finns bara på svenska
- Språkväljare (rullgardinsmeny) finns på index.html, faq.html och lathund.html. Valet gäller hela appen och sparas på kontot
- Alla träningssidor kräver inloggning (`auth-gate.js`)
- Offline-läge ska alltid fungera
- Inställningar som ska följa med kontot sparas under `coaches/<id>/settings/` (nu `lang`, `missMode`, `whatsNewSeen` och `supportAsked`), inte bara i localStorage. Följ mönstret i `pushAccountLanguage` (index.html) eller `pushMissMode` (skjuttraning.html): spara lokalt först, skicka till kontot, och märk väntande ändring när man är offline

- Stöd till appen: Ko-fi-adressen är `https://ko-fi.com/petanqueapp` (den gamla `petanquetraning` finns inte, använd den inte). Kaffelänk finns på startsidan, i skjutträningens resultat/statistik, läggträningens resultatruta, poängräknarens matchruta och matchstatistikens startsida. Startsidans kort (`support-card`, `updateSupportCard`) visas en gång efter `SUPPORT_MIN_SESSIONS` (10) sparade pass och stängs för alltid via `supportAsked` på kontot. Enkätkortet (`feedback-card`, `updateFeedbackCard`, `FEEDBACK_URL`, `FEEDBACK_MIN_SESSIONS` 5) visas först, en gång, bara på svenska, och stängs via `feedbackAsked` på kontot. Är `FEEDBACK_URL` tom visas inget kort. Länken får aldrig innehålla uppgifter om användaren (id, e-post)

## Viktiga filer att känna till
- `lang-manager.js` – gemensamt språksystem för alla sidor (språk, texter, datumformat)
- `auth-gate.js` – kräver inloggning på träningssidorna
- `lathund.html` – lathund för nya användare, `faq.html` – vanliga frågor
- `sw.js` – Service Worker. Cache-namnet byts automatiskt per dag. Nya filer måste läggas till i listan `CORE_FILES`, annars fungerar de inte offline
- `index.html` – startsida med språkmeny och inloggning
- Appfiler: `skjuttraning.html`, `laggtraning.html`, `dagbok.html`, `precisionsskytte.html`, `tavlingssimulator.html`, `matchstatistik.html`
- `storage-manager.js`, `sync-manager.js` – datalagring och synk
- `icons.js` – gemensamma ikoner (Heroicons, outline, MIT-licens, text i `dokumentation/licenser.md`). Används som `<svg class="ico"><use href="#i-namn"/></svg>` i HTML och `ptIcon('namn')` i JavaScript

## Bra att veta om skjutträningens statistik (`skjuttraning.html`)
- Varje pass sparas med skottordning (`log`). Äldre pass saknar den och kan inte få den i efterhand
- Effektivitetsindexet räknar återhämtning och startskott först när det finns minst 5 pass med skottordning (`MIN_PASS_MED_ORDNING`). Tills dess neutrala 50 %
- Indexet kan filtreras per avstånd (`effFilter`). Med färre än 3 pass visas "–"
- Rekord, bästa och sämsta räknas från pass med minst 20 skott (`MIN_SKOTT_REKORD`), annars alla pass. Snittet vägs efter antal skott (`wAvg`)
- Resultatrutan efter ett fullt avstånd har "Klar för idag". Passet sparas redan när serien är full
- Missanalys: knappen "Analysera missar" (`missMode`, sparas i `pt_miss_mode` och på kontot i `coaches/<id>/settings/missMode`, se `pushMissMode`/`pullMissMode`; väntande ändring märks med `pt_miss_mode_pending`) visar efter varje miss en ruta (`miss-modal`, `pickMiss`). Riktning sparas som lista `missDir` per pass, parallell med `log`, med koderna LL/LC/LR/SL/SC/SR (L=lång, S=kort, sedan vänster/rakt/höger sett från skytten) och "-" för ingen riktning. Använd "-" och inte null, annars tappar Firebase platserna. Kortet `renderMissAnalysis` följer `effFilter` och kräver `MIN_MISSAR_RIKTNING` (10) missar, annars "Samlar data". CSV-exporten har sex sista kolumner med antal missar per riktning (`MISS_EXPORT`, `missCounts`), tomma för pass utan riktning. Importen ignorerar dem, så riktningen följer inte med vid import

## Bra att veta om läggträningens statistik (`laggtraning.html`)
- Statistiken räknas från historiken (`pt_lagg_history`), inget extra sparas. Funktionerna `renderLaggExtra`, `recoveryHtml`, `exDetailHtml`, `wPct`
- Procent räknas vägt efter antal kast (`wPct`). Bästa pass och rekord för precision/zon räknas från pass med minst 20 kast (`MIN_KAST_REKORD`), annars alla pass
- Avstånd och trend visas först efter 3 pass (`MIN_PASS_VISA`), annars "–"
- Återhämtning efter miss och första kastet bygger på `log` (kastordning). Visas först när minst 5 pass har den (`MIN_PASS_MED_ORDNING`), annars "Samlar data"

## Bra att veta om matchstatistiken (`matchstatistik.html`)
- Sidan har sin egen lagring (`coaches/<id>/matches` och `/players` i Firebase, plus localStorage) och använder inte `SYNC_KEYS`. Den loggar in med Firebase-kontot, så sökvägen är samma som kontots id
- Namn från användare läggs alltid i HTML via `esc()`. Använd den även för nya ställen, annars kan namn med ' eller " förstöra sidan
- Texter finns i `MS` och hämtas med `mt('nyckel')`. Nya texter ska finnas på sv/en/fr/de. Knappar och etiketter som byggs i JavaScript behöver `data-sv`/`data-en`/`data-fr`/`data-de`
- Resultat per match kommer från `match.score` och `matchResult()`. Matcher med 0-0 eller utan poäng räknas inte som vunna eller förlorade
- Omgångsanalysen (`renderRoundAnalysis`) bygger på `roundScores` och `roundActions`. Firebase kan lämna `null` i listor, så filtrera alltid
- Procent räknas vägt efter antal kast (`histPct`, `pctOfList`, `teamPct`), inte som medelvärde av matchernas procent
- Spelarvyn (`#player-stats-root`) flyttas mellan fliken SPELARE och startsidans statistikskärm (`openStatsScreen`/`closeStatsScreen`)
- En omgång utan poäng (lillen död) sparas som `roundScores[r] = { winner: 'none', points: 0 }`. "Hoppa över" sparar ingenting och betyder okänt resultat. Kod som läser `winner` måste hantera `'none'` (ändra inte ställningen)
- `buildRounds(m)` ger omgångarna med ställning före varje omgång. `complete` är false om en omgång (utom den sista) saknar resultat, och då hoppas matchen över i pressstatistiken (`buildPressStats`)
- Återhämtning efter miss räknas på kasten i ordning (`throwSequences`, `addRecovery`). Äldre matcher utan `roundActions` använder `timeline` (bara eget lag)
- Gränser innan siffror visas: `MIN_KAST_PRESS` (12), `MIN_KAST_REC` (10), `MIN_KAST_MOTST` (10). Under gränsen visas "Samlar data"
- Motståndarprofiler byggs av `buildOpponentProfiles()` (nyckel = namnet med små bokstäver, standardnamnet "Motståndare" hoppas över). Förslag på namn och sammanfattning före match: `refreshOpponentNames`, `updateOpponentHint`

## iOS-appen (Capacitor, under arbete)
- Webbappen paketeras som iOS-app med Capacitor. Mappen `ios/` är Xcode-projektet, `www/` byggs av `npm run bygg` (kopierar bara appens filer och byter nätadresser mot lokala kopior i `app-bibliotek/`). `npm run synka` bygger och uppdaterar iOS-projektet, `npm run xcode` öppnar Xcode. Redigera aldrig `www/` eller `ios/App/App/public/`, ändra webbfilerna i roten
- Ny sida eller ny fil som ska med i appen = lägg den i `scripts/bygg-www.sh` (och i `CORE_FILES` i `sw.js` för webben)
- `native-bridge.js` ska ligga först på varje sida. `ptIsNative()` säger om vi är i appen, `ptSaveFile(namn, data, typ)` sparar/delar filer (använd den i stället för `a.download` och `doc.save`, som inte fungerar i appen). I appen döljs Ko-fi-länkar, stödkortet och installationsknappen automatiskt, och element med klassen `web-only` döljs
- `auth-gate.js` hoppar över inloggningskravet på `localhost`, utom i appen (som också heter localhost)
- Google Analytics tas bort ur appen av `scripts/bygg-www.sh` (webben behåller den). Appen är bara för iPhone, stående läge. Underlag för App Store (texter, App Privacy, granskarinfo) finns i `dokumentation/appstore-underlag.md`
- Push (OneSignal) och service worker laddas inte i appen. Apples push är ännu inte gjord (planerad till version 2)
- Radera konto finns under Datahantering på startsidan (`deleteAccount` i index.html, `stopSyncManager` i sync-manager.js): lösenordet kontrolleras, synken stoppas, `coaches/<id>` raderas, sedan kontot. Provkört med ett testkonto mot riktiga Firebase 2026-12-03 och det fungerade (testa bara med testkonton)
- Firebase-nyckeln "seriehanterare" måste tillåta `capacitor://localhost/*` i Google Cloud, annars ger inloggning i appen "Något gick fel" (tillagt av Pär 2026-11-25). Ändra aldrig nycklar själv
- `contentInset: "always"` i `capacitor.config.json` håller innehållet under statusfältet, och `Info.plist` tvingar mörkt läge. Svep från vänsterkanten går tillbaka (`ptGoBack` i native-bridge.js)

## Viktiga arbetsflöden
1. Lägg nya filer i `CORE_FILES` i `sw.js` (cache-namnet byts automatiskt per dag, ingen manuell höjning behövs)
2. Lägg till `data-sv` / `data-en` / `data-fr` / `data-de` på ALLA nya textelement
3. Testa lokalt innan ändringar laddas upp till GitHub
4. Avinstallera/installera om appen på mobilen för att se en ny version där
5. Ikoner: använd Heroicons från `icons.js` i stället för emojis. Ny ikon = lägg den i listan i `icons.js` (hämta outline-versionen från heroicons.com). Lägg ikonen i ett eget element bredvid texten, aldrig inne i ett element med `data-sv`/`data-i18n`, annars tar språkbytet bort den. Behåll tecknen ✓ ✗ ✕ ★ på träffknappar och emojis i popup-rutor (`alert`/`confirm`), delningstexter och exporter
6. Ny funktion som sparar data = lägg nyckeln (t.ex. `pt_nyfunktion_v1`) i `SYNC_KEYS` i `sync-manager.js`. Annars synkas den inte till molnet (tidigare hamnade sådana nycklar lösa under kontot i Firebase)

## Prioriteringar (i ordning)
1. Håll appen fungerande – inga trasiga filer!
2. Alla språk (SV/EN/FR/DE) ska fungera överallt
3. Smidig PWA-installation
4. Offline-funktionen ska bevaras
5. Analysspårningen ska fungera

## Hur jag vill att du jobbar
- Jag är **programmeringsnovis** – undvik fackspråk, eller förklara det på enkel svenska direkt om du måste använda ett tekniskt begrepp
- **Fråga alltid innan du börjar koda eller ändra filer** – bekräfta att du förstått vad jag vill ha
- Ge alltid **flera alternativ** när det finns olika sätt att lösa något, inte bara ett
- Håll koden så **enkel och läsbar** som möjligt
- Skriv alltid kommentarer i koden på **svenska**
- Förklara i vanlig text vad koden gör efter varje kodblock
- Skriv beskrivande commit-meddelanden

## Säkerhet
- Exponera ALDRIG API-nycklar, Firebase-uppgifter eller adminlösenord i kod, commits eller svar

## Snabbguide – promptar att testa

**Förstå koden (riskfritt att börja med):**
- "Förklara vad `storage-manager.js` gör, steg för steg, utan att anta att jag kan JavaScript sen innan."
- "Gå igenom `sync-manager.js` och berätta i vanlig text vad den synkar och när."

**Språk (SV/EN/FR):**
- "Hitta alla textelement i [filnamn] som saknar `data-en` eller `data-fr`, och lista dem åt mig. Ändra inget än."
- "Lägg till svenska, engelska och franska översättningar för de textrader du precis listade, enligt samma mönster som i `laggtraning.html`."

**Buggar och underhåll:**
- "Jag får [beskriv felet] när jag gör X i appen. Hitta orsaken och föreslå en lösning innan du ändrar något."
- "Höj versionsnumret i `sw.js` och förklara med en mening varför det behövs efter dagens ändringar."

**Nya funktioner (låt Claude planera innan den kodar):**
- "Jag vill lägga till [funktion]. Föreslå ett upplägg i samma stil som [befintlig fil], men skriv ingen kod än." (använd Plan-läget)

**Städning/kvalitet:**
- "Jämför [fil A] och [fil B] och se om något känns inkonsekvent mellan dem."
- Skriv `/code-review` för att låta Claude granska det den just ändrat.

**Git/commit:**
- "Skriv ett beskrivande commit-meddelande på svenska för ändringarna vi gjort nu."
- "Skapa en pull request på GitHub med en kort sammanfattning av det vi ändrat."

## Smarta vanor i Claude Code
1. Börja i läget **Manual** – du godkänner varje ändring innan den sparas.
2. Använd **Plan**-läget för större idéer, så inget skrivs förrän du godkänt upplägget.
3. Skriv `@filnamn` (t.ex. `@sw.js`) för att dra in en specifik fil i konversationen.
4. Håll varje session till en sak i taget, hellre fem små uppgifter än en stor rörig.
5. Kör `git pull` innan du startar en ny session, så Claude jobbar mot senaste versionen.
6. Testa alltid lokalt i webbläsaren innan ändringar laddas upp till GitHub.
7. Bygg ut denna fil efter hand – upptäcker du att Claude gör samma miss två gånger, lägg till en rad om det här.
