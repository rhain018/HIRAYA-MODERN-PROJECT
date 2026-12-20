/* HIRAYA v9 — Mobile Zoom Protection & Landscape Orientation Lock Controller */
(function () {
  "use strict";

  // 1. Mobile Pinch, Safari Gesture & Double-Tap Zoom Protection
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

  // 2. Landscape Orientation Lock Controller
  var listeners = [];
  var isLocked = false;
  var osLockActive = false;

  function hasCoarsePointer() {
    try {
      return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    } catch (e) {
      return false;
    }
  }

  function detectPortraitBlocked() {
    var w = window.innerWidth || document.documentElement.clientWidth || 0;
    var h = window.innerHeight || document.documentElement.clientHeight || 0;
    if (w <= 0 || h <= 0) return false;
    var portrait = h > w;
    // Block portrait on phones, tablets, touch devices, and narrow mobile-QA viewports
    return portrait && (w <= 1024 || hasCoarsePointer());
  }

  function syncOrientation() {
    var nextLocked = detectPortraitBlocked();
    var app = document.getElementById("app");
    if (app) {
      app.classList.toggle("landscape-locked", nextLocked);
    }
    document.documentElement.setAttribute("data-orientation", (window.innerHeight > window.innerWidth) ? "portrait" : "landscape");
    document.documentElement.setAttribute("data-landscape-locked", nextLocked ? "true" : "false");

    var changed = nextLocked !== isLocked;
    isLocked = nextLocked;
    if (changed) {
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](isLocked); } catch (e) {}
      }
    }
    return isLocked;
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function requestFs() {
    var el = document.documentElement;
    var fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn) {
      return Promise.reject(new Error("fullscreen_unsupported"));
    }
    try {
      var res = fn.call(el);
      return (res && typeof res.then === "function") ? res : Promise.resolve();
    } catch (e) {
      return Promise.reject(e);
    }
  }

  function lockOrientationOnly() {
    if (!screen || !screen.orientation || typeof screen.orientation.lock !== "function") {
      return Promise.reject(new Error("orientation_lock_unsupported"));
    }
    try {
      var p = screen.orientation.lock("landscape");
      if (p && typeof p.then === "function") {
        return p.then(function () {
          osLockActive = true;
          setTimeout(syncOrientation, 160);
          return "locked";
        });
      }
      osLockActive = true;
      setTimeout(syncOrientation, 160);
      return Promise.resolve("locked");
    } catch (e) {
      return Promise.reject(e);
    }
  }

  function tryLockLandscape(withFullscreen, onResult) {
    function finish(status) {
      if (typeof onResult === "function") onResult(status);
      setTimeout(syncOrientation, 180);
    }
    var runLock = function () {
      lockOrientationOnly().then(function () {
        finish("locked");
      }).catch(function (err) {
        if (err && err.message === "orientation_lock_unsupported") {
          finish("unsupported");
        } else {
          finish("denied");
        }
      });
    };

    if (withFullscreen && !isFullscreen()) {
      requestFs().then(runLock).catch(function () {
        // Still attempt orientation lock (works on some installed PWAs)
        runLock();
      });
    } else {
      runLock();
    }
  }

  function unlockOrientation() {
    try {
      if (screen && screen.orientation && typeof screen.orientation.unlock === "function") {
        screen.orientation.unlock();
      }
      osLockActive = false;
    } catch (e) {}
  }

  function canHardwareLock() {
    return !!(screen && screen.orientation && typeof screen.orientation.lock === "function");
  }

  function onChange(cb) {
    if (typeof cb !== "function") return;
    listeners.push(cb);
  }

  window.addEventListener("resize", syncOrientation);
  window.addEventListener("orientationchange", function () {
    syncOrientation();
    setTimeout(syncOrientation, 150);
    setTimeout(syncOrientation, 400);
  });
  window.addEventListener("fullscreenchange", syncOrientation);
  window.addEventListener("webkitfullscreenchange", syncOrientation);
  if (screen && screen.orientation && typeof screen.orientation.addEventListener === "function") {
    screen.orientation.addEventListener("change", syncOrientation);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncOrientation);
  } else {
    syncOrientation();
  }

  window.HirayaOrientation = {
    isPortraitBlocked: function () { return syncOrientation(); },
    isOsLockActive: function () { return osLockActive; },
    isFullscreen: isFullscreen,
    canHardwareLock: canHardwareLock,
    tryLockLandscape: tryLockLandscape,
    unlockOrientation: unlockOrientation,
    sync: syncOrientation,
    onChange: onChange
  };
})();
