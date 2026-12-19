/* HIRAYA — Mobile Zoom & Gesture Protection */
(function () {
  "use strict";
  var lastTouchEnd = 0;
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturechange", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("touchend", function (e) {
    var now = Date.now();
    if (now - lastTouchEnd <= 280 && e.target && e.target.id === "gameCanvas") {
      e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });
})();
