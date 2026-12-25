// Instagram's own browser on iPhone does nothing when an App Store link is tapped (reported since July 2026).
// Its instagram://extbrowser link asks to open the address outside, and the App Store opens from there.
// Instagram doesn't document that link, so if the page is still here after a tap, a short note shows the menu way out.
// Everyone else keeps the plain App Store link in the HTML. Nothing is saved or sent.
(function () {
  "use strict";
  var STORE = "https://apps.apple.com/", WAIT = 2500;

  function isInstagramOnIPhone(ua) {
    return /iPhone|iPad|iPod/.test(ua) && /\bInstagram\b/.test(ua) && !/\bBarcelona\b/.test(ua);
  }
  if (!isInstagramOnIPhone(navigator.userAgent)) { return; }

  var note = null, timer = 0;

  // Built empty and filled when it shows, so VoiceOver reads it out.
  function region() {
    var box = document.createElement("div");
    box.className = "store-note";
    box.setAttribute("role", "status");
    document.body.appendChild(box);
    return box;
  }

  function show(store) {
    note.textContent = "";
    var text = document.createElement("p"), again = document.createElement("a"), close = document.createElement("button");
    text.textContent = "App Store didn't open? Tap \u2022\u2022\u2022 at the top and open this page in your browser.";
    again.href = store;
    again.textContent = "Try the App Store link";
    close.type = "button";
    close.className = "store-note__close";
    close.setAttribute("aria-label", "Close");
    close.textContent = "\u00D7";
    close.addEventListener("click", function () { note.classList.remove("is-shown"); note.textContent = ""; });
    text.appendChild(document.createTextNode(" "));
    text.appendChild(again);
    note.appendChild(text);
    note.appendChild(close);
    note.classList.add("is-shown");
  }

  function left() { clearTimeout(timer); }

  [].slice.call(document.querySelectorAll('a[href^="' + STORE + '"]')).forEach(function (link) {
    var store = link.href;
    link.href = "instagram://extbrowser/?url=" + encodeURIComponent(store);
    link.addEventListener("click", function () {
      var tapped = Date.now();
      clearTimeout(timer);
      // Timers stop while Instagram is in the background, so a late one means the App Store did open.
      timer = setTimeout(function () { if (Date.now() - tapped < WAIT + 1000) { show(store); } }, WAIT);
    });
  });
  note = region();
  document.addEventListener("visibilitychange", function () { if (document.hidden) { left(); } });
  window.addEventListener("pagehide", left);
})();
