# App Store-underlag: Petanque Träning (iOS)

Utkast att klistra in i App Store Connect när Developer-kontot finns. Allt nedan är förslag, läs igenom och ändra.

## Grunduppgifter
- **Namn:** Petanque Träning
- **App-ID (bundle ID):** `se.petanquetraning.app` (blir permanent när appen skapas i App Store Connect, ändra före dess om du vill ha ett annat)
- **Version:** 1.0
- **Kategori:** Sport (andra kategori: Hälsa och friskvård)
- **Enheter:** bara iPhone, stående läge
- **Pris:** gratis
- **Integritetspolicy-URL:** https://petanquetraning.se/integritetspolicy.html
- **Support-URL:** https://petanquetraning.se (eller en sida med din kontaktadress)
- **Språk i App Store:** svenska (primärt), engelska, franska, tyska

## Beskrivning (svenska)
Petanque Träning hjälper dig att träna smartare och se dina framsteg.

• Skjutträning: logga varje skott, se träffprocent per avstånd, rekord och trender
• Läggträning och precisionsskytte
• Tävlingssimulator och uppvärmning
• Matchstatistik: följ matcher, spelare och motståndare
• Träningsdagbok med foton
• Fungerar även utan internet. Din data synkas till ditt konto när du är online
• Svenska, engelska, franska och tyska

Gratis och utan reklam. Skapa ett konto med din e-postadress och ha din träning med dig på alla enheter.

## Description (English)
Petanque Träning helps you train smarter and see your progress.

• Shooting practice: log every shot, see hit rate by distance, records and trends
• Pointing practice and precision shooting
• Competition simulator and warm-up
• Match statistics: follow matches, players and opponents
• Training diary with photos
• Works offline. Your data syncs to your account when you are online
• Swedish, English, French and German

Free and ad-free. Create an account with your email address and keep your training with you on all your devices.

## Nyckelord (max 100 tecken, kommaseparerade)
petanque,pétanque,boule,boules,träning,skytte,statistik,klubb,boule training,shooting

## App Privacy (svaren i App Store Connect)
Stämmer med filen `ios/App/App/PrivacyInfo.xcprivacy`. Appen spårar inte användare och har ingen reklam.

| Datatyp | Samlas in | Kopplad till användaren | Spårning | Syfte |
|---|---|---|---|---|
| E-postadress | Ja | Ja | Nej | Appens funktioner (konto) |
| Användar-ID | Ja | Ja | Nej | Appens funktioner |
| Annat användarinnehåll (pass, matcher, spelare, dagbok) | Ja | Ja | Nej | Appens funktioner |
| Användningsdata / analys | Nej (Google Analytics är avstängt i appen) | – | – | – |

Fotona i dagboken sparas bara på telefonen och skickas inte till molnet.

## Information till Apples granskare (App Review Information)
- **Inloggning krävs.** Skapa ett särskilt testkonto (t.ex. ett nytt e-postkonto bara för detta) och ange e-post och lösenord här. Lägg gärna in lite träningsdata på kontot så att statistiken syns.
- **Notering:** "Appen kräver ett konto. Radera konto finns under kugghjulet (Datahantering) på startsidan. Ingen betalning eller reklam i appen."

## Åldersgräns
Förslag: 4+ (inget våld, inget användarskapat innehåll som delas med andra, ingen reklam, inga köp).

## Skärmbilder
- Apple kräver skärmbilder för iPhone i största storleken. App Store Connect visar exakta mått vid uppladdning.
- Förslag på 5 bilder: startsidan, skjutträning, resultat/statistik, matchstatistik, dagbok.
- Skärmbilder kan tas i iPhone-simulatorn (iPhone 17 Pro Max ger rätt storlek) eller på din egen telefon.

## Kvar att göra innan inlämning
- Skaffa Apple Developer-konto och välj team i Xcode (Signing & Capabilities)
- Skapa testkontot för granskaren
- Ta skärmbilder
- Skarpare appikon: nuvarande är en förstorad 512 px-bild, byt gärna mot en 1024 px-original
- Provköra hela appen på riktig iPhone: skapa konto, träna, offline, exportera CSV, radera konto
- Kontrollera att Firebase-reglerna tillåter radering av kontots data
