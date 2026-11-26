// native-bridge.js – skiljer iOS-appen från webbversionen
//
// Ladda den allra först på varje sida. På webben (webbläsare/PWA) gör den nästan
// ingenting. I iOS-appen (Capacitor) gör den tre saker:
//   1. Sätter klassen "is-native" på <html>, så att CSS kan dölja saker i appen.
//   2. Döljer det som Apple inte vill se i appen (kaffelänkar, installationsknapp).
//   3. Ger sidorna ptSaveFile(), som sparar/delar en fil på ett sätt som funkar i appen.

// Är vi inne i iOS-appen? (Capacitor lägger till window.Capacitor i appen, inte på webben.)
function ptIsNative() {
  try {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  } catch (e) {
    return false;
  }
}
window.ptIsNative = ptIsNative;

if (ptIsNative()) {
  document.documentElement.classList.add('is-native');

  // Dölj det som bara hör hemma på webben
  var st = document.createElement('style');
  st.textContent =
    '.is-native a[href*="ko-fi.com"],' +   // alla kaffelänkar
    '.is-native .ko-fi-button,' +
    '.is-native .kofi-link,' +
    '.is-native #support-card,' +          // stödkortet på startsidan
    '.is-native #pwa-install-btn,' +       // "Installera appen"-knappen
    '.is-native .web-only' +               // texter om hemskärmen mm
    '{display:none !important}';
  (document.head || document.documentElement).appendChild(st);
}

// Svep från vänsterkanten = gå tillbaka (som i andra iPhone-appar). Bara i appen.
// Svepet måste börja inom 24 px från vänsterkanten och gå tydligt åt höger.
function ptGoBack() {
  var sida = (location.pathname.split('/').pop() || 'index.html');
  if (sida === 'index.html') return;            // startsidan: ingenstans att gå tillbaka till
  if (history.length > 1) history.back();
  else location.href = 'index.html';            // ingen historik (t.ex. efter omdirigering): till startsidan
}
window.ptGoBack = ptGoBack;

if (ptIsNative()) {
  var swipe = null;
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    swipe = (e.touches.length === 1 && t.clientX <= 24) ? { x: t.clientX, y: t.clientY, tid: Date.now() } : null;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!swipe) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - swipe.x, dy = Math.abs(t.clientY - swipe.y);
    var snabb = Date.now() - swipe.tid < 700;
    swipe = null;
    if (dx > 70 && dy < 60 && snabb) ptGoBack();
  }, { passive: true });
}

// Gör om en Blob till base64-text (behövs för att skriva binära filer, t.ex. PDF)
function ptBlobToBase64(blob) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () { resolve(String(r.result).split(',')[1] || ''); };
    r.onerror = function () { reject(r.error); };
    r.readAsDataURL(blob);
  });
}

// Sparar/delar en fil.
//   filename: t.ex. "petanque_backup.json"
//   data:     text (string) eller Blob (t.ex. en PDF)
//   mime:     filtyp, t.ex. "text/csv"
// På webben: vanlig nedladdning. I appen: skriver filen och öppnar iOS delningsmeny
// (där man kan välja "Spara i Filer", AirDrop, e-post m.m.).
async function ptSaveFile(filename, data, mime) {
  var blob = (data instanceof Blob) ? data : new Blob([data], { type: mime || 'application/octet-stream' });

  if (ptIsNative()) {
    try {
      var P = window.Capacitor.Plugins || {};
      if (P.Filesystem && P.Share) {
        var b64 = await ptBlobToBase64(blob);
        var res = await P.Filesystem.writeFile({ path: filename, data: b64, directory: 'CACHE' });
        await P.Share.share({ title: filename, url: res.uri });
        return;
      }
    } catch (e) {
      // Användaren stängde delningsrutan = inget fel att visa
      if (e && /cancel|dismiss/i.test(String(e.message || e))) return;
      console.warn('[native-bridge] Kunde inte dela filen:', e);
    }
  }

  // Webben (och reservväg om appens tillägg saknas): vanlig nedladdning
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}
window.ptSaveFile = ptSaveFile;
