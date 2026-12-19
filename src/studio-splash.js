/* HIRAYA — LOKI Studio Splash Ident & Instant Skip */
(function () {
  "use strict";
  var notice = document.getElementById("jsBlockedNotice");
  if (notice) notice.style.display = "none";

  window.onerror = function (msg, src, line) {
    var b = document.getElementById("errBar");
    if (b) {
      b.style.display = "block";
      b.textContent = "Error (" + line + "): " + msg;
    }
  };

  var skipped = false;
  window.__skipIntro = function () {
    if (skipped) return;
    skipped = true;
    var sp = document.getElementById("splashScreen");
    if (sp) {
      sp.classList.add("hidden");
      setTimeout(function () { sp.style.display = "none"; }, 420);
    }
    if (typeof window.__onSplashDone === "function") {
      window.__onSplashDone();
    } else {
      var ts = document.getElementById("titleScreen");
      if (ts) ts.classList.add("active");
    }
  };

  var btn = document.getElementById("skipSplashBtn");
  if (btn) {
    btn.addEventListener("touchend", function (e) {
      e.preventDefault();
      e.stopPropagation();
      window.__skipIntro();
    }, { passive: false });
  }

  setTimeout(window.__skipIntro, 2400);
})();
