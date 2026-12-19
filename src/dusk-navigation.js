/* HIRAYA — Dapithapon District Navigation Adapter */
(function () {
  "use strict";
  window.HirayaDuskNav = {
    isWalkable: function (x, y) { return window.HirayaNav.isWalkable("dapithapon", x, y); },
    canStand: function (x, y) { return window.HirayaNav.canStand("dapithapon", x, y); },
    findRoute: function (sx, sy, gx, gy) { return window.HirayaNav.findPathAStar("dapithapon", sx, sy, gx, gy); }
  };
})();
