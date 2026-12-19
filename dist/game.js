/* HIRAYA v6 — Complete Chapter 1 & Chapter 2 Controller (Combat, Merienda Shop, Portraits/Typewriter & PWA) */
(function () {
  "use strict";

  var MAPS = window.HIRAYA_MAPS;
  var MANIFEST = window.HIRAYA_ASSET_MANIFEST;
  var NAV = window.HirayaNav;
  var HD2D = window.HirayaHD2D;
  var DIALOGUE = window.HirayaDialogue;
  var AUDIO = window.HirayaAudio;

  window.HirayaRenderer.preloadAssets();

  var rLakan = document.getElementById("rosterImgLakan");
  var rTala = document.getElementById("rosterImgTala");
  if (rLakan) rLakan.src = MANIFEST.lakanPortrait;
  if (rTala) rTala.src = MANIFEST.talaPortrait;

  var SAVE_KEY = "hiraya_save_v6";
  var HERO_META = {
    lakan: {
      name: "Lakan",
      role: "Tagapag-ayos at Tagapagbantay ng Silangan",
      desc: "Isang batang mekaniko at tagapag-ingat ng lumang gamit sa Dapithapon. Gamit ang matibay na tungkod at Kislap, handa siyang harapin ang mga Alipato sa kabila ng Balete.",
      sheetKey: "lakan",
      portraitUrl: MANIFEST.lakanPortrait,
      voicePitch: 360
    },
    tala: {
      name: "Tala",
      role: "Tagadala ng Munting Parol na Tala",
      desc: "Mausisa, matapang, at may dalang munting parol na nagpapahilo sa mga anino at gumigising sa sinaunang batong Baybayin.",
      sheetKey: "tala",
      portraitUrl: MANIFEST.talaPortrait,
      voicePitch: 540
    }
  };

  var SHOP_MENU = [
    { id: "pandesal", icon: "🥖", name: "Mainit na Pandesal", price: 5,  desc: "+30 HP at +25 MP agad." },
    { id: "taho",     icon: "🍮", name: "Mainit na Taho",     price: 10, desc: "+15 HP at +28% Bilis ng Takbo (45s)." },
    { id: "halohalo", icon: "🍧", name: "Espesyal na Halo-Halo", price: 15, desc: "+40 HP at +50% Lakas ng Atake & Kislap (60s)." },
    { id: "barako",   icon: "☕", name: "Kapeng Barako",      price: 12, desc: "+40 MP at Mabilis na MP Regen (60s)." }
  ];

  var state = {
    mode: "splash",
    hero: "lakan",
    mapId: "bedroom",
    player: {
      x: 783, y: 555, dir: 0, moving: false, running: false, animT: 0,
      stepAccum: 0, puffAccum: 0, kislapT: 0, kislapBurstDone: false,
      attackT: 0, attackCd: 0, hurtInvulnT: 0
    },
    hp: 90, maxHp: 100,
    mp: 40, maxMp: 50,
    barya: 10,
    collectedCoins: {},
    buffs: { speedT: 0, powerT: 0, mpRegenT: 0 },
    stones: [false, false, false],
    baleteOpened: false,
    finalePlayed: false,
    ch2LeverPulled: false,
    ch2Cleared: false,
    freePandesalGiven: false,
    items: { notebook: false, pandesal: false, pandesalEaten: false, transistor: false, agimat: false },
    talkedCompanion: false,
    talkedLuz: false,
    talkedKardo: false,
    activeNpcId: null,
    dogHappyT: 0,
    enemies: [],
    popups: [],
    debugOverlay: false,
    grayscale: false,
    transitioning: false,
    paused: false,
    route: [],
    routeTargetInteract: null,
    tapMarker: null,
    speech: null,
    inspecting: false,
    kislapWaves: [],
    particles: [],
    cutscene: { active: false, kind: "", phase: 0, timer: 0, companionVisible: false, companion: { x: 180, y: 495, dir: 2, moving: false } },
    titlePointer: { x: 0, y: 0 },
    camera: { x: 0, y: 0, zoom: 1, shake: 0, overrideX: null, overrideY: null },
    time: 0
  };

  // PWA beforeinstallprompt capture
  var deferredInstallPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  var renderer = window.HirayaRenderer.createRenderer(
    document.getElementById("gameCanvas"),
    document.getElementById("csSpriteCanvas")
  );

  function addPopup(x, y, text, color, big) {
    state.popups.push({
      x: x, y: y, vy: -36, text: text, color: color || "#ffe680",
      big: !!big, life: 0.95, maxLife: 0.95
    });
  }

  function hasValidSave() {
    try {
      var raw = window.localStorage ? (window.localStorage.getItem(SAVE_KEY) || window.localStorage.getItem("hiraya_save_v3")) : null;
      if (!raw) return false;
      var d = JSON.parse(raw);
      return !!(d && HERO_META[d.hero] && MAPS[d.mapId]);
    } catch (e) { return false; }
  }

  function saveGame(silent) {
    try {
      if (!window.localStorage) return;
      var payload = {
        hero: state.hero,
        mapId: state.mapId,
        x: Math.round(state.player.x),
        y: Math.round(state.player.y),
        dir: state.player.dir,
        hp: Math.round(state.hp), maxHp: state.maxHp,
        mp: Math.round(state.mp), maxMp: state.maxMp,
        barya: state.barya,
        collectedCoins: state.collectedCoins,
        stones: state.stones,
        baleteOpened: state.baleteOpened,
        finalePlayed: state.finalePlayed,
        ch2LeverPulled: state.ch2LeverPulled,
        ch2Cleared: state.ch2Cleared,
        freePandesalGiven: state.freePandesalGiven,
        items: state.items,
        talkedCompanion: state.talkedCompanion,
        talkedLuz: state.talkedLuz,
        talkedKardo: state.talkedKardo
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      if (!silent) showToast("Nai-save ang laro!");
    } catch (e) {}
  }

  function loadGame() {
    try {
      if (!window.localStorage) return false;
      var raw = window.localStorage.getItem(SAVE_KEY) || window.localStorage.getItem("hiraya_save_v3");
      if (!raw) return false;
      var d = JSON.parse(raw);
      if (!d || !HERO_META[d.hero] || !MAPS[d.mapId]) return false;
      state.hero = d.hero;
      state.mapId = d.mapId;
      state.player.x = typeof d.x === "number" ? d.x : 783;
      state.player.y = typeof d.y === "number" ? d.y : 555;
      state.player.dir = typeof d.dir === "number" ? d.dir : 0;
      state.hp = typeof d.hp === "number" ? d.hp : 90;
      state.maxHp = typeof d.maxHp === "number" ? d.maxHp : 100;
      state.mp = typeof d.mp === "number" ? d.mp : 40;
      state.maxMp = typeof d.maxMp === "number" ? d.maxMp : 50;
      state.barya = typeof d.barya === "number" ? d.barya : 10;
      state.collectedCoins = d.collectedCoins || {};
      state.stones = Array.isArray(d.stones) && d.stones.length === 3 ? d.stones : [false, false, false];
      state.baleteOpened = !!d.baleteOpened;
      state.finalePlayed = !!d.finalePlayed;
      state.ch2LeverPulled = !!d.ch2LeverPulled;
      state.ch2Cleared = !!d.ch2Cleared;
      state.freePandesalGiven = !!d.freePandesalGiven;
      state.items = d.items || { notebook: false, pandesal: false, pandesalEaten: false, transistor: false, agimat: false };
      state.talkedCompanion = !!d.talkedCompanion;
      state.talkedLuz = !!d.talkedLuz;
      state.talkedKardo = !!d.talkedKardo;
      return true;
    } catch (e) { return false; }
  }

  function showToast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2500);
  }

  function grantItem(key, toastMsg) {
    if (state.items[key]) return;
    state.items[key] = true;
    AUDIO.sfxItem();
    showToast("✦ " + toastMsg);
    renderBagRow();
    updateQuestUI();
    saveGame(true);
  }

  function spawnEnemiesForMap(mapId) {
    state.enemies = [];
    var m = MAPS[mapId];
    if (!m || !m.enemySpawns || state.ch2Cleared) return;
    for (var i = 0; i < m.enemySpawns.length; i++) {
      var sp = m.enemySpawns[i];
      state.enemies.push({
        id: sp.id,
        x: sp.x, y: sp.y,
        homeX: sp.x, homeY: sp.y,
        minX: sp.minX, maxX: sp.maxX,
        hp: sp.hp, maxHp: sp.hp,
        alive: true,
        facing: i % 2 === 0 ? 1 : -1,
        vx: 0, vy: 0,
        state: "patrol", // patrol | telegraph | lunge | recover
        stateT: 0,
        stunT: 0,
        hitFlashT: 0,
        dissolveT: 0,
        phase: i * 2.1
      });
    }
  }

  function renderBagRow() {
    var row = document.getElementById("bagRow");
    if (!row) return;
    var html = "";
    if (state.items.notebook) html += '<button class="bag-item" id="bagNotebook" type="button">📖 Kuwaderno</button>';
    if (state.items.pandesal && !state.items.pandesalEaten) html += '<button class="bag-item" id="bagPandesal" type="button">🥖 Pandesal</button>';
    if (state.items.transistor) {
      var nearNext = isNearNextStone();
      html += '<button class="bag-item' + (nearNext ? ' pulse' : '') + '" id="bagTransistor" type="button">📻 Transistor</button>';
    }
    if (state.items.agimat) html += '<button class="bag-item pulse" id="bagAgimat" type="button">✦ Agimat</button>';
    row.innerHTML = html;

    var nb = document.getElementById("bagNotebook");
    if (nb) nb.onclick = function () { AUDIO.sfxUi(); openNotebookModal(); };
    var pd = document.getElementById("bagPandesal");
    if (pd) pd.onclick = function () {
      state.items.pandesalEaten = true;
      state.hp = Math.min(state.maxHp, state.hp + 30);
      state.mp = Math.min(state.maxMp, state.mp + 25);
      AUDIO.sfxItem();
      addPopup(state.player.x, state.player.y - 72, "+30 HP / +25 MP", "#9ef7b0", false);
      showToast("Kinain ang mainit na Pandesal! (+30 HP / +25 MP)");
      updateStatusHUD();
      saveGame(true);
    };
    var tr = document.getElementById("bagTransistor");
    if (tr) tr.onclick = function () {
      AUDIO.sfxUi();
      var nextIdx = getNextStoneIdx();
      if (nextIdx === -1) showToast("📻 Tahimik na ang static—bukas na ang lagusan sa Balete!");
      else {
        var st = MAPS.balete.stones[nextIdx];
        showToast("📻 Signal: Hinahanap ang " + st.name + " (" + st.roman + ")!");
      }
    };
    var ag = document.getElementById("bagAgimat");
    if (ag) ag.onclick = function () {
      AUDIO.sfxUi();
      showToast("✦ Agimat ng Hiraya: Basbas ng Diwata (+20 Max HP, +10 Max MP)!");
    };
  }

  function renderBuffRow() {
    var el = document.getElementById("buffRow");
    if (!el) return;
    var h = "";
    if (state.buffs.speedT > 0) h += '<span class="buff-pill">⚡ Taho ' + Math.ceil(state.buffs.speedT) + 's</span>';
    if (state.buffs.powerT > 0) h += '<span class="buff-pill">🍧 Halo-Halo ' + Math.ceil(state.buffs.powerT) + 's</span>';
    if (state.buffs.mpRegenT > 0) h += '<span class="buff-pill">☕ Barako ' + Math.ceil(state.buffs.mpRegenT) + 's</span>';
    el.innerHTML = h;
  }

  function getNextStoneIdx() {
    if (!state.stones[0]) return 0;
    if (!state.stones[1]) return 1;
    if (!state.stones[2]) return 2;
    return -1;
  }

  function isNearNextStone() {
    if (state.mapId !== "balete") return false;
    var idx = getNextStoneIdx();
    if (idx === -1) return false;
    var st = MAPS.balete.stones[idx];
    return Math.hypot(state.player.x - st.x, state.player.y - st.y) < 165;
  }

  function updateStatusHUD() {
    var meta = HERO_META[state.hero];
    document.getElementById("hudAvatar").src = meta.portraitUrl;
    document.getElementById("hudName").textContent = meta.name;
    document.getElementById("baryaBadge").textContent = "₱" + state.barya;
    document.getElementById("hpFill").style.width = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100)) + "%";
    document.getElementById("hpText").textContent = Math.round(state.hp) + "/" + state.maxHp;
    document.getElementById("mpFill").style.width = Math.max(0, Math.min(100, (state.mp / state.maxMp) * 100)) + "%";
    document.getElementById("mpText").textContent = Math.round(state.mp) + "/" + state.maxMp;
    document.getElementById("zoneBadge").textContent = MAPS[state.mapId].name;
    renderBagRow();
    renderBuffRow();
    updateQuestUI();
  }

  function updateQuestUI() {
    var lit = state.stones.filter(Boolean).length;
    var aliveW = state.enemies.filter(function (e) { return e.alive; }).length;
    var q = "";
    if (state.ch2Cleared) {
      q = "Tapos na ang Kabanata 1 & 2! Nasa iyo ang Agimat ng Hiraya—libutin ang buong mundo.";
    } else if (state.mapId === "diwata_station") {
      if (!state.ch2LeverPulled) {
        q = "Kabanata 2: Hilahin ang Lumang Rail Lever at gamitin ang Kislap (✦) + Atake (⚔) sa Alipato Wisps (" + aliveW + " natitira).";
      } else if (aliveW > 0) {
        q = "Pawiin ang " + aliveW + " Alipato Wisp (Kislap ✦ para mahilo, tapos Atake ⚔)!";
      } else {
        q = "Tahimik na ang riles! Lumapit at suriin ang Altar ng Diwata sa kanan!";
      }
    } else if (state.finalePlayed) {
      q = "Bukas ang lagusan ng Balete! Suriin ang Puno ng Balete para pumasok sa Kabanata 2.";
    } else if (lit === 3) {
      q = "Gising na ang 3 Bato! Lumapit at suriin ang Puno ng Balete!";
    } else if (state.mapId === "balete") {
      var nextIdx = getNextStoneIdx();
      var nextSt = MAPS.balete.stones[nextIdx];
      q = "Gamitin ang Kislap (✦) sa tamang ayos (" + lit + "/3) — Sunod: " + nextSt.name + " (" + nextSt.roman + ").";
    } else if (state.mapId === "shop") {
      q = "Kausapin si Aling Luz sa counter para bumili ng merienda buffs (Taho, Halo-Halo, Barako)!";
    } else if (state.mapId === "dapithapon") {
      q = "Pumasok sa Tindang Luz para sa merienda, kausapin si Mang Kardo, o tumuloy sa Balete →.";
    } else {
      q = !state.items.notebook
        ? "Suriin ang mesa sa silid para sa Kuwaderno ng Baybayin, tapos bumaba sa Dapithapon."
        : "Nakuha mo na ang Kuwaderno! Bumaba sa pinto patungong Dapithapon.";
    }
    document.getElementById("questText").textContent = q;
  }

  function openRoomInspect(title, text, grantsItem) {
    state.inspecting = true;
    state.route = [];
    state.routeTargetInteract = null;
    document.getElementById("riPortrait").src = HERO_META[state.hero].portraitUrl;
    document.getElementById("riTitle").textContent = title;
    document.getElementById("riText").textContent = text;
    document.getElementById("roomInspect").classList.add("show");
    if (grantsItem === "notebook" && !state.items.notebook) {
      grantItem("notebook", "Nakuha: Kuwaderno ng Baybayin!");
    } else {
      AUDIO.sfxUi();
    }
  }

  function closeRoomInspect() {
    if (!state.inspecting) return;
    state.inspecting = false;
    document.getElementById("roomInspect").classList.remove("show");
    AUDIO.sfxUi();
  }
  document.getElementById("riCloseBtn").addEventListener("click", closeRoomInspect);

  // =========================================================================
  // SPEECH BUBBLE WITH PIXEL PORTRAITS + TYPEWRITER + VOICE BLIPS
  // =========================================================================
  function openSpeech(speaker, lines, wx, wy, pitch, onDone, portraitKey) {
    state.route = [];
    state.routeTargetInteract = null;
    var pUrl = (portraitKey && MANIFEST[portraitKey]) ? MANIFEST[portraitKey] : HERO_META[state.hero].portraitUrl;
    state.speech = {
      speaker: speaker,
      portraitUrl: pUrl,
      lines: lines,
      idx: 0,
      shown: 0,
      typeAccum: 0,
      blipCount: 0,
      wx: wx, wy: wy,
      pitch: pitch || 460,
      onDone: onDone || null
    };
    renderSpeechBubble();
    AUDIO.sfxBlip(pitch || 460);
  }

  function advanceSpeech() {
    if (!state.speech) return;
    var fullText = state.speech.lines[state.speech.idx] || "";
    // If still typing, reveal full line immediately on tap!
    if (state.speech.shown < fullText.length) {
      state.speech.shown = fullText.length;
      document.getElementById("sbText").textContent = fullText;
      return;
    }
    state.speech.idx++;
    if (state.speech.idx >= state.speech.lines.length) {
      var cb = state.speech.onDone;
      state.speech = null;
      state.activeNpcId = null;
      document.getElementById("speechBubble").classList.remove("show");
      if (typeof cb === "function") cb();
    } else {
      state.speech.shown = 0;
      state.speech.typeAccum = 0;
      renderSpeechBubble();
      AUDIO.sfxBlip(state.speech.pitch);
    }
  }

  function updateTypewriter(dt) {
    if (!state.speech) return;
    var full = state.speech.lines[state.speech.idx] || "";
    if (state.speech.shown >= full.length) return;
    state.speech.typeAccum += dt * 42; // 42 chars/sec snappy RPG typewriter
    var nextShown = Math.min(full.length, Math.floor(state.speech.typeAccum));
    if (nextShown > state.speech.shown) {
      var ch = full.charAt(nextShown - 1);
      state.speech.shown = nextShown;
      document.getElementById("sbText").textContent = full.slice(0, nextShown);
      if (ch !== " " && ch !== "." && ch !== ",") {
        state.speech.blipCount++;
        if (state.speech.blipCount % 3 === 1) {
          AUDIO.sfxBlip(state.speech.pitch);
        }
      }
      positionSpeechBubble();
    }
  }

  function renderSpeechBubble() {
    var el = document.getElementById("speechBubble");
    if (!state.speech) { el.classList.remove("show"); return; }
    document.getElementById("sbName").textContent = state.speech.speaker;
    var img = document.getElementById("sbPortrait");
    if (img) img.src = state.speech.portraitUrl;
    document.getElementById("sbText").textContent = (state.speech.lines[state.speech.idx] || "").slice(0, state.speech.shown);
    el.classList.add("show");
    positionSpeechBubble();
  }

  function positionSpeechBubble() {
    if (!state.speech) return;
    var el = document.getElementById("speechBubble");
    var pos = renderer.worldToScreen(state, state.speech.wx, state.speech.wy);
    var vs = renderer.getViewSize();
    var bw = el.offsetWidth || 300;
    var bh = el.offsetHeight || 92;
    var margin = 12;
    var left = Math.max(margin, Math.min(vs.w - bw - margin, pos.x - bw * 0.5));
    var top = pos.y - bh - 16;
    var below = false;
    if (top < 66) { top = pos.y + 42; below = true; }
    el.classList.toggle("below", below);
    el.style.left = Math.round(left) + "px";
    el.style.top = Math.round(top) + "px";
  }
  document.getElementById("speechBubble").addEventListener("click", advanceSpeech);

  // =========================================================================
  // TINDANG LUZ MERIENDA SHOP MODAL
  // =========================================================================
  function openMeriendaShop() {
    var rows = "";
    for (var i = 0; i < SHOP_MENU.length; i++) {
      var it = SHOP_MENU[i];
      var canAfford = state.barya >= it.price;
      rows +=
        '<div class="shop-item">' +
        '  <div class="shop-item-info">' +
        '    <div class="shop-item-name">' + it.icon + ' ' + it.name + '</div>' +
        '    <div class="shop-item-desc">' + it.desc + '</div>' +
        '  </div>' +
        '  <button class="shop-buy-btn" data-shop="' + it.id + '"' + (canAfford ? '' : ' disabled') + '>₱' + it.price + '</button>' +
        '</div>';
    }
    openModal(
      '<h3 class="modal-title">🏪 Tindang Luz · Merienda</h3>' +
      '<div class="shop-wallet">Barya mo: <b>₱' + state.barya + '</b></div>' +
      '<div class="shop-list">' + rows + '</div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara ang Tindahan</button></div>'
    );
    var btns = document.querySelectorAll(".shop-buy-btn");
    for (var b = 0; b < btns.length; b++) {
      (function (btn) {
        btn.onclick = function () {
          var id = btn.getAttribute("data-shop");
          buyMerienda(id);
        };
      })(btns[b]);
    }
    document.getElementById("mClose").onclick = closeModal;
  }

  function buyMerienda(id) {
    var it = null, i;
    for (i = 0; i < SHOP_MENU.length; i++) {
      if (SHOP_MENU[i].id === id) { it = SHOP_MENU[i]; break; }
    }
    if (!it || state.barya < it.price) {
      showToast("Kulang ang barya mo! Maghanap ng kumikinang na ₱ sa paligid.");
      return;
    }
    state.barya -= it.price;
    AUDIO.sfxBuy();
    if (id === "pandesal") {
      state.hp = Math.min(state.maxHp, state.hp + 30);
      state.mp = Math.min(state.maxMp, state.mp + 25);
      showToast("🥖 Sarap! Mainit na Pandesal (+30 HP, +25 MP)");
    } else if (id === "taho") {
      state.hp = Math.min(state.maxHp, state.hp + 15);
      state.buffs.speedT = 45;
      showToast("🍮 Mainit na Taho! +28% Bilis ng Takbo sa loob ng 45s!");
    } else if (id === "halohalo") {
      state.hp = Math.min(state.maxHp, state.hp + 40);
      state.buffs.powerT = 60;
      showToast("🍧 Espesyal na Halo-Halo! +50% Lakas ng Atake & Kislap (60s)!");
    } else if (id === "barako") {
      state.mp = Math.min(state.maxMp, state.mp + 40);
      state.buffs.mpRegenT = 60;
      showToast("☕ Kapeng Barako! Mabilis na MP Regen (60s)!");
    }
    updateStatusHUD();
    saveGame(true);
    openMeriendaShop();
  }

  // =========================================================================
  // CHAPTER 1 & CHAPTER 2 CUTSCENES
  // =========================================================================
  function startFinaleCutscene() {
    state.baleteOpened = true;
    state.route = [];
    state.routeTargetInteract = null;
    state.cutscene = {
      active: true, kind: "ch1", phase: 1, timer: 0,
      companionVisible: true,
      companion: { x: 250, y: 498, dir: 2, moving: true }
    };
    document.getElementById("app").classList.add("cutscene");
    document.getElementById("interactPrompt").style.display = "none";
    state.camera.overrideX = 620;
    state.camera.overrideY = 390;
    state.camera.shake = 5.5;
    AUDIO.sfxPortalFinale();
    state.kislapWaves.push({ x: 620, y: 345, r: 12, maxR: 260, life: 1.4, maxLife: 1.4, thick: 6 });

    for (var i = 0; i < 36; i++) {
      var a = (Math.PI * 2 * i) / 36;
      var sp = 60 + Math.random() * 140;
      state.particles.push({
        kind: "spark", x: 620, y: 345,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1.0 + Math.random() * 0.7, maxLife: 1.7
      });
    }
  }

  function startCh2ClimaxCutscene() {
    state.route = [];
    state.routeTargetInteract = null;
    state.cutscene = {
      active: true, kind: "ch2", phase: 1, timer: 0,
      companionVisible: true,
      companion: { x: 890, y: 420, dir: 2, moving: true }
    };
    document.getElementById("app").classList.add("cutscene");
    document.getElementById("interactPrompt").style.display = "none";
    state.camera.overrideX = 1150;
    state.camera.overrideY = 365;
    state.camera.shake = 5.0;
    AUDIO.sfxPortalFinale();
    state.kislapWaves.push({ x: 1214, y: 297, r: 12, maxR: 270, life: 1.5, maxLife: 1.5, thick: 6 });
  }

  function updateCutscene(dt) {
    var cs = state.cutscene;
    cs.timer += dt;
    HD2D.updateParticles(state.particles, state.time, dt);
    updateTypewriter(dt);
    for (var i = state.kislapWaves.length - 1; i >= 0; i--) {
      var w = state.kislapWaves[i];
      w.life -= dt;
      w.r = w.maxR * (1 - Math.max(0, w.life / w.maxLife));
      if (w.life <= 0) state.kislapWaves.splice(i, 1);
    }

    var compName = state.hero === "lakan" ? "Tala" : "Lakan";
    var heroName = HERO_META[state.hero].name;
    var compPKey = state.hero === "lakan" ? "talaPortrait" : "lakanPortrait";
    var heroPKey = state.hero === "lakan" ? "lakanPortrait" : "talaPortrait";
    var compPitch = state.hero === "lakan" ? 540 : 360;

    if (cs.kind === "ch1" && cs.phase === 1) {
      var targetX = Math.max(460, state.player.x - 68);
      var targetY = 508;
      var dx = targetX - cs.companion.x, dy = targetY - cs.companion.y;
      var dist = Math.hypot(dx, dy);
      if (dist > 6) {
        cs.companion.x += (dx / dist) * 155 * dt;
        cs.companion.y += (dy / dist) * 155 * dt;
        cs.companion.moving = true;
        cs.companion.dir = 2;
      } else {
        cs.companion.moving = false;
        cs.companion.dir = 3;
        state.player.dir = 3;
        cs.phase = 2;
        openSpeech(
          compName,
          [
            heroName + "! Nakita ko mula sa Dapithapon ang tatlong sinag ng Baybayin!",
            "Totoo nga ang kuwento ni Lola... nagbukas ang sinaunang lagusan sa gitna ng Balete!"
          ],
          cs.companion.x, cs.companion.y - 84, compPitch,
          function () {
            openSpeech(
              heroName,
              ["Huwag kang bibitaw, " + compName + ". Handa na tayong pumasok sa Lubog na Riles ng Diwata!"],
              state.player.x, state.player.y - 84, HERO_META[state.hero].voicePitch,
              function () {
                cs.phase = 3;
                state.finalePlayed = true;
                saveGame(true);
                updateQuestUI();
                showFinaleCard("ch1");
              }, heroPKey
            );
          }, compPKey
        );
      }
    } else if (cs.kind === "ch2" && cs.phase === 1) {
      var tx2 = 1075, ty2 = 420;
      var dx2 = tx2 - cs.companion.x, dy2 = ty2 - cs.companion.y;
      var dist2 = Math.hypot(dx2, dy2);
      if (dist2 > 6) {
        cs.companion.x += (dx2 / dist2) * 165 * dt;
        cs.companion.y += (dy2 / dist2) * 165 * dt;
        cs.companion.moving = true;
        cs.companion.dir = 2;
      } else {
        cs.companion.moving = false;
        cs.companion.dir = 2;
        state.player.dir = 2;
        cs.phase = 2;
        openSpeech(
          "Diwata ng Balete",
          [
            "Salamat, " + heroName + " at " + compName + ". Napawi ninyo ang mga ligaw na Alipato at muling umilaw ang Lubog na Riles.",
            "Tanggapin ninyo ang Agimat ng Hiraya—nawa'y gabayan kayo ng liwanag nito sa susunod pang mga kabanata!"
          ],
          1185, 275, 580,
          function () {
            if (!state.ch2Cleared) {
              state.ch2Cleared = true;
              state.maxHp += 20;
              state.maxMp += 10;
              state.hp = state.maxHp;
              state.mp = state.maxMp;
              state.barya += 25;
              grantItem("agimat", "Nakuha: Agimat ng Hiraya (+20 Max HP, +10 Max MP, +₱25)!");
            }
            openSpeech(
              compName,
              ["Ang liwanag ng kristal! Nagawa natin, " + heroName + "! Bumalik tayo sa Dapithapon o maglibot muna rito!"],
              cs.companion.x, cs.companion.y - 84, compPitch,
              function () {
                cs.phase = 3;
                saveGame(true);
                updateStatusHUD();
                showFinaleCard("ch2");
              }, compPKey
            );
          }, "diwataPortrait"
        );
      }
    }

    renderer.updateCamera(state, dt, false);
    if (state.speech) positionSpeechBubble();
  }

  function showFinaleCard(which) {
    var kick = document.getElementById("finaleKicker");
    var title = document.getElementById("finaleTitle");
    var sub = document.getElementById("finaleSub");
    var ch2Btn = document.getElementById("finaleCh2Btn");
    if (which === "ch1") {
      kick.textContent = "WAKAS NG KABANATA 1";
      title.textContent = "Sa Kabila ng Balete";
      sub.innerHTML = "Nagtagpo ang liwanag ng Hangin, Liwanag, at Alaala sa sinaunang Balete. <b>Bukas na ang lagusan patungong Kabanata 2: Lubog na Riles ng Diwata!</b>";
      ch2Btn.style.display = "inline-block";
    } else {
      kick.textContent = "WAKAS NG KABANATA 2";
      title.textContent = "Lubog na Riles ng Diwata";
      sub.innerHTML = "Napawi mo ang mga Alipato Wisp at natanggap ang <b>Agimat ng Hiraya (+20 Max HP, +10 Max MP)</b>. Maraming salamat sa paglalaro ng HIRAYA!";
      ch2Btn.style.display = "none";
    }
    document.getElementById("finaleCard").classList.add("show");
  }

  function closeFinaleAndExplore() {
    document.getElementById("finaleCard").classList.remove("show");
    document.getElementById("app").classList.remove("cutscene");
    state.cutscene.active = false;
    state.camera.overrideX = null;
    state.camera.overrideY = null;
    updateStatusHUD();
  }

  function enterChapter2() {
    closeFinaleAndExplore();
    transitionToMap("diwata_station", 195, 412, 2, "KABANATA 2");
  }

  function transitionToMap(mapId, tx, ty, dir, chapterBanner) {
    if (state.transitioning) return;
    state.transitioning = true;
    closeRoomInspect();
    state.speech = null;
    state.activeNpcId = null;
    document.getElementById("speechBubble").classList.remove("show");
    state.route = [];
    state.routeTargetInteract = null;

    var fade = document.getElementById("chapterFade");
    if (chapterBanner === "KABANATA 1") {
      document.getElementById("chapKicker").textContent = "HIRAYA · KABANATA 1";
      document.getElementById("chapTitle").textContent = "Sa Kabila ng Balete";
    } else if (chapterBanner === "KABANATA 2") {
      document.getElementById("chapKicker").textContent = "HIRAYA · KABANATA 2";
      document.getElementById("chapTitle").textContent = "Lubog na Riles ng Diwata";
    } else {
      document.getElementById("chapKicker").textContent = MAPS[mapId].name.toUpperCase();
      document.getElementById("chapTitle").textContent = MAPS[mapId].name;
    }
    fade.classList.add("show");

    setTimeout(function () {
      state.mapId = mapId;
      state.player.x = tx;
      state.player.y = ty;
      state.player.dir = dir;
      state.player.moving = false;
      state.camera.overrideX = null;
      state.camera.overrideY = null;
      state.particles = HD2D.seedParticles(mapId);
      spawnEnemiesForMap(mapId);
      AUDIO.setZone(mapId);
      renderer.updateCamera(state, 0.016, true);
      updateStatusHUD();
      saveGame(true);

      setTimeout(function () {
        fade.classList.remove("show");
        state.transitioning = false;
      }, chapterBanner ? 1150 : 260);
    }, 450);
  }

  function findNearestHotspot(maxDist) {
    var m = MAPS[state.mapId];
    var best = null, bestD = maxDist || 115, i, h, d, d2, dist;
    for (i = 0; i < m.hotspots.length; i++) {
      h = m.hotspots[i];
      d = Math.hypot(state.player.x - h.ax, state.player.y - h.ay);
      d2 = Math.hypot(state.player.x - h.x, state.player.y - h.y);
      dist = Math.min(d, d2);
      if (dist <= (h.r || maxDist) && dist < bestD) {
        bestD = dist;
        best = h;
      }
    }
    return best;
  }

  function triggerHotspot(h) {
    if (!h || state.transitioning || state.cutscene.active) return;
    var dx = h.x - state.player.x, dy = h.y - state.player.y;
    if (Math.abs(dx) > Math.abs(dy)) state.player.dir = dx < 0 ? 1 : 2;
    else state.player.dir = dy < 0 ? 3 : 0;

    if (h.type === "exit") {
      AUDIO.sfxUi();
      transitionToMap(h.to, h.tx, h.ty, h.dir, null);
    } else if (h.type === "inspect") {
      openRoomInspect(h.label, h.text, h.grantsItem);
    } else if (h.type === "talk") {
      state.activeNpcId = h.npcId || null;
      var res = DIALOGUE.resolve(h, state, HERO_META, {
        grantItem: grantItem,
        openShop: openMeriendaShop,
        startFinale: startFinaleCutscene,
        enterChapter2: enterChapter2,
        startCh2Climax: startCh2ClimaxCutscene,
        pullLever: function () {
          state.ch2LeverPulled = true;
          AUDIO.sfxLever();
          state.camera.shake = 4.0;
          showToast("✦ Sumindi ang mga parol sa buong riles!");
          saveGame(true);
          updateQuestUI();
        },
        onPetDog: function () {
          state.dogHappyT = 2.6;
          AUDIO.sfxBark();
          for (var k = 0; k < 5; k++) {
            state.particles.push({
              kind: "heart",
              x: 422 + (Math.random() - 0.5) * 34,
              y: 382 + Math.random() * 12,
              vx: (Math.random() - 0.5) * 14,
              vy: -26 - Math.random() * 14,
              life: 1.1 + Math.random() * 0.4,
              maxLife: 1.5
            });
          }
        }
      });
      if (res) {
        openSpeech(res.speaker, res.lines, h.wx, h.wy, res.pitch, res.onDone, res.portraitKey);
        updateQuestUI();
      }
    }
  }

  function triggerInteract() {
    if (state.mode !== "play" || state.transitioning || state.paused) return;
    if (state.inspecting) { closeRoomInspect(); return; }
    if (state.speech) { advanceSpeech(); return; }
    if (state.cutscene.active) return;
    var h = findNearestHotspot(115);
    if (h) triggerHotspot(h);
    else showToast("Walang masusuri rito.");
  }

  // =========================================================================
  // COMBAT: ATAKE (⚔) & KISLAP STUN (✦) + ALIPATO WISP AI
  // =========================================================================
  function triggerAttack() {
    if (state.mode !== "play" || state.transitioning || state.paused || state.inspecting || state.speech || state.cutscene.active) return;
    if (state.player.attackCd > 0) return;
    state.player.attackT = 0.24;
    state.player.attackCd = 0.34;
    AUDIO.sfxAttack(state.hero === "tala");

    var dirX = state.player.dir === 1 ? -1 : state.player.dir === 2 ? 1 : 0;
    var dirY = state.player.dir === 3 ? -1 : state.player.dir === 0 ? 1 : 0;
    var hitCx = state.player.x + dirX * 42;
    var hitCy = state.player.y - 24 + dirY * 32;
    var baseDmg = state.hero === "lakan" ? 24 : 20;
    if (state.buffs.powerT > 0) baseDmg = Math.round(baseDmg * 1.5);

    var hitAny = false;
    for (var i = 0; i < state.enemies.length; i++) {
      var en = state.enemies[i];
      if (!en.alive) continue;
      var d = Math.hypot(en.x - hitCx, (en.y - 24) - hitCy);
      if (d <= 88) {
        hitAny = true;
        var isCrit = en.stunT > 0;
        var dmg = isCrit ? baseDmg * 2 : baseDmg;
        en.hp -= dmg;
        en.hitFlashT = 0.16;
        // Knockback away from player
        var ka = Math.atan2(en.y - state.player.y, en.x - state.player.x);
        en.vx = Math.cos(ka) * 240;
        en.vy = Math.sin(ka) * 140;
        AUDIO.sfxEnemyHit(isCrit);
        state.camera.shake = isCrit ? 4.2 : 2.2;
        addPopup(en.x, en.y - 68, isCrit ? ("CRIT -" + dmg + "!") : ("-" + dmg), isCrit ? "#ffe870" : "#ff9b85", isCrit);
        for (var s = 0; s < 10; s++) {
          var sa = Math.random() * 6.28;
          state.particles.push({
            kind: isCrit ? "spark" : "ember",
            x: en.x, y: en.y - 34,
            vx: Math.cos(sa) * (50 + Math.random() * 90),
            vy: Math.sin(sa) * (50 + Math.random() * 90),
            life: 0.45, maxLife: 0.45
          });
        }
        if (en.hp <= 0) {
          en.alive = false;
          en.dissolveT = 0.55;
          state.barya += 8;
          AUDIO.sfxEnemyPurify();
          addPopup(en.x, en.y - 90, "+₱8 Barya!", "#ffe870", true);
          updateStatusHUD();
          saveGame(true);
          var rem = state.enemies.filter(function (x) { return x.alive; }).length;
          if (rem === 0) {
            showToast("✦ Napawi na lahat ng Alipato Wisp!");
          }
        }
      }
    }
    if (!hitAny && state.mapId !== "diwata_station") {
      // Cozy swing sparkle
      state.particles.push({
        kind: "spark", x: hitCx, y: hitCy, vx: dirX * 55, vy: dirY * 55, life: 0.25, maxLife: 0.25
      });
    }
  }

  function triggerKislap() {
    if (state.mode !== "play" || state.transitioning || state.paused || state.inspecting || state.speech || state.cutscene.active) return;
    if (state.player.kislapT > 0.1) return;
    var mpCost = state.mapId === "diwata_station" ? 8 : 0;
    if (state.mp < mpCost) {
      showToast("Kulang ang MP! Maghintay sandali o uminom ng Kapeng Barako.");
      return;
    }
    state.mp = Math.max(0, state.mp - mpCost);
    updateStatusHUD();
    state.player.kislapT = 0.65;
    state.player.kislapBurstDone = false;
    AUDIO.sfxKislap();
  }

  function executeKislapBurst() {
    var ox = state.player.x, oy = state.player.y - 38;
    var powered = state.buffs.powerT > 0;
    var radius = powered ? 215 : 172;
    state.camera.shake = 3.2;
    state.kislapWaves.push({ x: ox, y: oy, r: 10, maxR: radius, life: 0.65, maxLife: 0.65, thick: 4.5 });
    state.kislapWaves.push({ x: ox, y: oy, r: 4, maxR: radius * 0.68, life: 0.48, maxLife: 0.48, thick: 2.5 });

    for (var i = 0; i < 22; i++) {
      var a = (Math.PI * 2 * i) / 22 + Math.random() * 0.25;
      var sp = 60 + Math.random() * 105;
      state.particles.push({
        kind: "spark", x: ox, y: oy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.55 + Math.random() * 0.35, maxLife: 0.9
      });
    }

    // Stun & push back Alipato Wisps in Chapter 2!
    if (state.enemies.length) {
      var stunnedAny = false;
      for (var ei = 0; ei < state.enemies.length; ei++) {
        var en = state.enemies[ei];
        if (!en.alive) continue;
        var ed = Math.hypot(en.x - state.player.x, en.y - state.player.y);
        if (ed <= radius) {
          stunnedAny = true;
          en.stunT = powered ? 4.2 : 3.2;
          en.state = "patrol";
          en.hp -= powered ? 14 : 8;
          var ang = Math.atan2(en.y - state.player.y, en.x - state.player.x);
          en.vx = Math.cos(ang) * 260;
          en.vy = Math.sin(ang) * 150;
          addPopup(en.x, en.y - 72, "✦ HILO!", "#fff099", true);
          if (en.hp <= 0) {
            en.alive = false;
            en.dissolveT = 0.55;
            state.barya += 8;
            AUDIO.sfxEnemyPurify();
            addPopup(en.x, en.y - 92, "+₱8 Barya!", "#ffe870", true);
            updateStatusHUD();
          }
        }
      }
      if (stunnedAny) AUDIO.sfxEnemyStun();
    }

    // Ordered Baybayin Stones Puzzle in Balete (I -> II -> III)
    if (state.mapId === "balete") {
      var nextIdx = getNextStoneIdx();
      if (nextIdx === -1) return;
      var closestUnlit = null, closestDist = 165;
      for (var j = 0; j < MAPS.balete.stones.length; j++) {
        var st = MAPS.balete.stones[j];
        var dist = Math.hypot(state.player.x - st.x, state.player.y - st.y);
        if (!state.stones[st.idx] && dist < closestDist) {
          closestDist = dist;
          closestUnlit = st;
        }
      }
      if (closestUnlit) {
        if (closestUnlit.idx === nextIdx) {
          state.stones[closestUnlit.idx] = true;
          state.kislapWaves.push({ x: closestUnlit.x, y: closestUnlit.y, r: 8, maxR: 145, life: 0.92, maxLife: 0.92, thick: 4 });
          AUDIO.sfxStoneAwake(closestUnlit.idx);
          var count = state.stones.filter(Boolean).length;
          showToast("✦ " + closestUnlit.name + " (" + closestUnlit.roman + ") nagising! (" + count + "/3)");
          saveGame(true);
          renderBagRow();
          updateQuestUI();
          if (state.stones.every(Boolean)) {
            setTimeout(function () {
              openSpeech(
                HERO_META[state.hero].name,
                ["Nagising na lahat ng tatlong batong Baybayin! Lumapit tayo at suriin ang malaking puno ng Balete!"],
                state.player.x, state.player.y - 86,
                HERO_META[state.hero].voicePitch,
                null,
                state.hero === "lakan" ? "lakanPortrait" : "talaPortrait"
              );
            }, 520);
          }
        } else {
          AUDIO.sfxStoneWrong();
          var expected = MAPS.balete.stones[nextIdx];
          showToast("Hindi tumugon... Unahin muna ang " + expected.name + " (" + expected.roman + ")!");
        }
      }
    }
  }

  function updateEnemies(dt) {
    for (var i = 0; i < state.enemies.length; i++) {
      var en = state.enemies[i];
      if (!en.alive) {
        if (en.dissolveT > 0) en.dissolveT = Math.max(0, en.dissolveT - dt);
        continue;
      }
      if (en.hitFlashT > 0) en.hitFlashT = Math.max(0, en.hitFlashT - dt);

      // Apply knockback velocity with damping
      if (Math.abs(en.vx) > 4 || Math.abs(en.vy) > 4) {
        var kx = en.x + en.vx * dt;
        var ky = en.y + en.vy * dt;
        if (NAV.canStand(state.mapId, kx, ky)) { en.x = kx; en.y = ky; }
        en.vx *= Math.pow(0.06, dt);
        en.vy *= Math.pow(0.06, dt);
      }

      if (en.stunT > 0) {
        en.stunT = Math.max(0, en.stunT - dt);
        continue;
      }

      var dx = state.player.x - en.x;
      var dy = state.player.y - en.y;
      var dist = Math.hypot(dx, dy);

      if (en.state === "patrol") {
        en.x += en.facing * 52 * dt;
        if (en.x < en.minX) en.facing = 1;
        if (en.x > en.maxX) en.facing = -1;
        if (dist < 220) {
          en.state = "telegraph";
          en.stateT = 0.55;
          en.facing = dx < 0 ? -1 : 1;
        }
      } else if (en.state === "telegraph") {
        en.stateT -= dt;
        en.facing = dx < 0 ? -1 : 1;
        if (en.stateT <= 0) {
          en.state = "lunge";
          en.stateT = 0.65;
          var ang = Math.atan2(dy, dx);
          en.lungeVx = Math.cos(ang) * 185;
          en.lungeVy = Math.sin(ang) * 115;
        }
      } else if (en.state === "lunge") {
        en.stateT -= dt;
        var lx = en.x + en.lungeVx * dt;
        var ly = en.y + en.lungeVy * dt;
        if (NAV.canStand(state.mapId, lx, ly)) { en.x = lx; en.y = ly; }
        if (en.stateT <= 0) {
          en.state = "recover";
          en.stateT = 0.85;
        }
      } else if (en.state === "recover") {
        en.stateT -= dt;
        if (en.stateT <= 0) en.state = "patrol";
      }

      // Contact damage check with hero
      if (dist < 42 && state.player.hurtInvulnT <= 0) {
        state.player.hurtInvulnT = 1.1;
        state.hp = Math.max(0, state.hp - 12);
        AUDIO.sfxPlayerHurt();
        state.camera.shake = 5.0;
        addPopup(state.player.x, state.player.y - 72, "-12 HP", "#ff6b6b", true);
        if (state.hp <= 0) {
          // Gentle cozy revive at portal entrance!
          state.hp = Math.round(state.maxHp * 0.65);
          state.mp = state.maxMp;
          state.player.x = 195;
          state.player.y = 412;
          state.route = [];
          showToast("Ibinalik ka ng liwanag ng Balete! Gamitin ang Kislap (✦) bago umatake.");
        }
        updateStatusHUD();
      }
    }
  }

  // =========================================================================
  // INPUTS
  // =========================================================================
  var keys = {};
  window.addEventListener("keydown", function (e) {
    var k = e.key.toLowerCase();
    keys[k] = true;
    if (e.key === "F3") {
      e.preventDefault();
      state.debugOverlay = !state.debugOverlay;
      showToast(state.debugOverlay ? "Debug Overlay: ON" : "Debug Overlay: OFF");
      return;
    }
    if (state.mode !== "play") return;
    if (k === "escape") {
      if (state.inspecting) closeRoomInspect();
      else if (state.speech) advanceSpeech();
      else if (!state.cutscene.active) openPauseModal();
    } else if (k === "e" || k === "enter") {
      e.preventDefault();
      triggerInteract();
    } else if (k === "j") {
      e.preventDefault();
      triggerAttack();
    } else if (k === "k" || k === " ") {
      e.preventDefault();
      if (state.inspecting) closeRoomInspect();
      else if (state.speech) advanceSpeech();
      else triggerKislap();
    }
  });
  window.addEventListener("keyup", function (e) { keys[e.key.toLowerCase()] = false; });

  var joyZone = document.getElementById("joystickZone");
  var joyKnob = document.getElementById("joystickKnob");
  var joy = { active: false, id: null, dx: 0, dy: 0, mag: 0 };

  function updateJoy(clientX, clientY) {
    var rect = joyZone.getBoundingClientRect();
    var cx = rect.left + rect.width * 0.5;
    var cy = rect.top + rect.height * 0.5;
    var maxR = rect.width * 0.42;
    var dx = clientX - cx, dy = clientY - cy;
    var dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    joy.dx = dx / maxR;
    joy.dy = dy / maxR;
    joy.mag = Math.min(1, dist / maxR);
    joyKnob.style.transform = "translate(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px)";
    if (joy.mag > 0.14) {
      state.route = [];
      state.routeTargetInteract = null;
      state.tapMarker = null;
    }
  }
  function resetJoy() {
    joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0; joy.mag = 0;
    joyKnob.style.transform = "translate(0px, 0px)";
  }
  joyZone.addEventListener("pointerdown", function (e) {
    e.stopPropagation();
    AUDIO.ensure();
    joy.active = true; joy.id = e.pointerId;
    if (joyZone.setPointerCapture) joyZone.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joyZone.addEventListener("pointermove", function (e) {
    if (!joy.active || e.pointerId !== joy.id) return;
    updateJoy(e.clientX, e.clientY);
  });
  joyZone.addEventListener("pointerup", function (e) { if (e.pointerId === joy.id) resetJoy(); });
  joyZone.addEventListener("pointercancel", function (e) { if (e.pointerId === joy.id) resetJoy(); });

  document.getElementById("btnInteract").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.ensure(); triggerInteract();
  });
  document.getElementById("btnKislap").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.ensure(); triggerKislap();
  });
  document.getElementById("btnAttack").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.ensure(); triggerAttack();
  });

  document.getElementById("gameCanvas").addEventListener("pointerdown", function (e) {
    if (state.mode !== "play" || state.transitioning || state.paused) return;
    AUDIO.ensure();
    if (state.inspecting) { closeRoomInspect(); return; }
    if (state.speech) { advanceSpeech(); return; }
    if (state.cutscene.active) return;

    var wpt = renderer.screenToWorld(state, e.clientX, e.clientY);
    var m = MAPS[state.mapId];
    var tappedHotspot = null, i;
    for (i = 0; i < m.hotspots.length; i++) {
      if (Math.hypot(wpt.x - m.hotspots[i].x, wpt.y - m.hotspots[i].y) <= 68) {
        tappedHotspot = m.hotspots[i];
        break;
      }
    }
    var goalX = tappedHotspot ? tappedHotspot.ax : wpt.x;
    var goalY = tappedHotspot ? tappedHotspot.ay : wpt.y;
    var path = NAV.findPathAStar(state.mapId, state.player.x, state.player.y, goalX, goalY);
    if (path.length) {
      state.route = path;
      state.routeTargetInteract = tappedHotspot;
      state.tapMarker = { x: goalX, y: goalY, t: 0.6 };
    } else if (tappedHotspot && Math.hypot(state.player.x - tappedHotspot.ax, state.player.y - tappedHotspot.ay) < 95) {
      triggerHotspot(tappedHotspot);
    }
  });

  var lastNearStonePulse = false;
  var buffTickAccum = 0;

  function updateGameplay(dt) {
    if (state.paused || state.transitioning) return;
    if (state.cutscene.active) { updateCutscene(dt); return; }

    if (state.dogHappyT > 0) state.dogHappyT = Math.max(0, state.dogHappyT - dt);
    if (state.player.attackT > 0) state.player.attackT = Math.max(0, state.player.attackT - dt);
    if (state.player.attackCd > 0) state.player.attackCd = Math.max(0, state.player.attackCd - dt);
    if (state.player.hurtInvulnT > 0) state.player.hurtInvulnT = Math.max(0, state.player.hurtInvulnT - dt);

    // Passive MP regeneration & Merienda Buff timers
    var mpRate = state.buffs.mpRegenT > 0 ? 11 : 4.2;
    if (state.mp < state.maxMp) {
      state.mp = Math.min(state.maxMp, state.mp + mpRate * dt);
      document.getElementById("mpFill").style.width = ((state.mp / state.maxMp) * 100) + "%";
      document.getElementById("mpText").textContent = Math.round(state.mp) + "/" + state.maxMp;
    }
    if (state.buffs.speedT > 0) state.buffs.speedT = Math.max(0, state.buffs.speedT - dt);
    if (state.buffs.powerT > 0) state.buffs.powerT = Math.max(0, state.buffs.powerT - dt);
    if (state.buffs.mpRegenT > 0) state.buffs.mpRegenT = Math.max(0, state.buffs.mpRegenT - dt);
    buffTickAccum += dt;
    if (buffTickAccum >= 0.5) {
      buffTickAccum = 0;
      renderBuffRow();
    }

    if (state.player.kislapT > 0) {
      state.player.kislapT = Math.max(0, state.player.kislapT - dt);
      if (!state.player.kislapBurstDone && state.player.kislapT <= 0.53) {
        state.player.kislapBurstDone = true;
        executeKislapBurst();
      }
    }

    var i, w, pop;
    for (i = state.kislapWaves.length - 1; i >= 0; i--) {
      w = state.kislapWaves[i];
      w.life -= dt;
      w.r = w.maxR * (1 - Math.max(0, w.life / w.maxLife));
      if (w.life <= 0) state.kislapWaves.splice(i, 1);
    }
    for (i = state.popups.length - 1; i >= 0; i--) {
      pop = state.popups[i];
      pop.y += pop.vy * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    HD2D.updateParticles(state.particles, state.time, dt);

    if (state.tapMarker) {
      state.tapMarker.t -= dt;
      if (state.tapMarker.t <= 0) state.tapMarker = null;
    }

    if (state.inspecting || state.speech) {
      state.player.moving = false;
      updateTypewriter(dt);
      renderer.updateCamera(state, dt, false);
      positionSpeechBubble();
      return;
    }

    updateEnemies(dt);

    var ix = 0, iy = 0, running = false;
    if (keys["arrowleft"] || keys["a"]) ix -= 1;
    if (keys["arrowright"] || keys["d"]) ix += 1;
    if (keys["arrowup"] || keys["w"]) iy -= 1;
    if (keys["arrowdown"] || keys["s"]) iy += 1;
    if (keys["shift"]) running = true;

    if (ix !== 0 || iy !== 0) {
      var len = Math.hypot(ix, iy);
      ix /= len; iy /= len;
      state.route = [];
      state.routeTargetInteract = null;
    } else if (joy.active && joy.mag > 0.14) {
      ix = joy.dx; iy = joy.dy;
      var jlen = Math.hypot(ix, iy);
      if (jlen > 0.01) { ix /= jlen; iy /= jlen; }
      running = joy.mag > 0.72;
    } else if (state.route.length > 0) {
      var wp = state.route[0];
      var dx = wp.x - state.player.x;
      var dy = wp.y - state.player.y;
      var dist = Math.hypot(dx, dy);
      if (dist < 10) {
        state.route.shift();
        if (state.route.length === 0 && state.routeTargetInteract) {
          var target = state.routeTargetInteract;
          state.routeTargetInteract = null;
          triggerHotspot(target);
          return;
        }
      } else {
        ix = dx / dist;
        iy = dy / dist;
        running = state.route.length > 5;
      }
    }

    var speedMult = state.buffs.speedT > 0 ? 1.28 : 1.0;
    var speed = (running ? 250 : 168) * speedMult;
    var movedDist = 0;

    if (ix !== 0 || iy !== 0) {
      if (Math.abs(ix) > Math.abs(iy)) state.player.dir = ix < 0 ? 1 : 2;
      else state.player.dir = iy < 0 ? 3 : 0;

      var nx = state.player.x + ix * speed * dt;
      var ny = state.player.y + iy * speed * dt;
      var ox = state.player.x, oy = state.player.y;

      if (NAV.canStand(state.mapId, nx, ny)) {
        state.player.x = nx; state.player.y = ny;
      } else if (NAV.canStand(state.mapId, nx, state.player.y)) {
        state.player.x = nx;
      } else if (NAV.canStand(state.mapId, state.player.x, ny)) {
        state.player.y = ny;
      }
      movedDist = Math.hypot(state.player.x - ox, state.player.y - oy);
    }

    state.player.moving = movedDist > 0.15;
    state.player.running = running && state.player.moving;

    if (state.player.moving) {
      var fps = state.player.running ? 14 : 9.5;
      state.player.animT += dt * fps;
      state.player.stepAccum += movedDist;
      if (state.player.stepAccum >= 46) {
        state.player.stepAccum = 0;
        AUDIO.sfxStep(MAPS[state.mapId].surface, state.player.running);
      }
      if (state.player.running) {
        state.player.puffAccum += movedDist;
        if (state.player.puffAccum >= 26) {
          state.player.puffAccum = 0;
          state.particles.push({
            kind: "puff",
            x: state.player.x + (Math.random() - 0.5) * 12,
            y: state.player.y - 2,
            vx: -ix * 18 + (Math.random() - 0.5) * 8,
            vy: -10 - Math.random() * 8,
            life: 0.36, maxLife: 0.36
          });
        }
      }
    } else {
      state.player.animT = 0;
    }

    // Auto-collect sparkling ₱ Barya coins!
    var m = MAPS[state.mapId];
    if (m.coins && m.coins.length) {
      for (i = 0; i < m.coins.length; i++) {
        var c = m.coins[i];
        if (state.collectedCoins[c.id]) continue;
        if (Math.hypot(state.player.x - c.x, state.player.y - c.y) < 38) {
          state.collectedCoins[c.id] = true;
          state.barya += c.val;
          AUDIO.sfxCoin();
          addPopup(c.x, c.y - 24, "+₱" + c.val + " Barya!", "#ffe870", false);
          updateStatusHUD();
          saveGame(true);
        }
      }
    }

    if (state.items.transistor && state.mapId === "balete") {
      var nowNear = isNearNextStone();
      if (nowNear !== lastNearStonePulse) {
        lastNearStonePulse = nowNear;
        renderBagRow();
      }
    }

    for (i = 0; i < m.exits.length; i++) {
      var ex = m.exits[i];
      var r = ex.rect;
      if (state.player.x >= r[0] && state.player.x <= r[2] && state.player.y >= r[1] && state.player.y <= r[3]) {
        transitionToMap(ex.to, ex.tx, ex.ty, ex.dir, null);
        return;
      }
    }

    renderer.updateCamera(state, dt, false);

    var near = findNearestHotspot(108);
    var promptEl = document.getElementById("interactPrompt");
    var btnInt = document.getElementById("btnInteract");
    var vs = renderer.getViewSize();
    if (near) {
      var lbl = near.label;
      if (near.isCompanion) lbl = "Usap: " + (state.hero === "lakan" ? "Tala" : "Lakan");
      else if (near.id === "balete_tree" && state.finalePlayed) lbl = "✦ Pumasok sa Lagusan (Kabanata 2)";
      document.getElementById("promptLabel").textContent = lbl;
      var sp = renderer.worldToScreen(state, near.x, near.y - 54);
      promptEl.style.display = "block";
      promptEl.style.left = Math.max(12, Math.min(vs.w - 210, sp.x - 62)) + "px";
      promptEl.style.top = Math.max(58, Math.min(vs.h - 96, sp.y)) + "px";
      btnInt.classList.add("ready");
    } else {
      promptEl.style.display = "none";
      btnInt.classList.remove("ready");
    }
  }

  function updateCharSelectUI() {
    var meta = HERO_META[state.hero];
    document.getElementById("csName").textContent = meta.name;
    document.getElementById("csRole").textContent = meta.role;
    document.getElementById("csDesc").textContent = meta.desc;
    var cards = document.querySelectorAll(".roster-card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("selected", cards[i].getAttribute("data-hero") === state.hero);
    }
  }

  function openModal(html) {
    state.paused = true;
    document.getElementById("modalContent").innerHTML = html;
    document.getElementById("modalOverlay").classList.add("show");
  }
  function closeModal() {
    state.paused = false;
    document.getElementById("modalOverlay").classList.remove("show");
  }
  document.getElementById("modalOverlay").addEventListener("click", function (e) {
    if (e.target && e.target.id === "modalOverlay") closeModal();
  });

  function openNotebookModal() {
    openModal(
      '<h3 class="modal-title">📖 Kuwaderno ng Baybayin</h3>' +
      '<div class="clue-box">' +
      '<i>"Upang mabuksan ang sinaunang lagusan ng Balete, gisingin ang tatlong bato gamit ang Kislap sa wastong pagkakasunod-sunod:"</i>' +
      '<div class="clue-seq">' +
      '<div class="clue-step">I. HANGIN<br/><span style="font-size:10px;color:#cde4dc;">(Kaliwa)</span></div>' +
      '<div class="clue-step">II. LIWANAG<br/><span style="font-size:10px;color:#cde4dc;">(Gitna-Itaas)</span></div>' +
      '<div class="clue-step">III. ALAALA<br/><span style="font-size:10px;color:#cde4dc;">(Kanan)</span></div>' +
      '</div></div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mClose").onclick = closeModal;
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () { showToast("Hindi suportado ang fullscreen sa browser na ito."); });
        } else showToast("Hindi suportado ang fullscreen sa browser na ito.");
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    } catch (e) {
      showToast("Hindi suportado ang fullscreen sa browser na ito.");
    }
  }

  function openSettingsModal() {
    var installRow = deferredInstallPrompt
      ? '<div class="setting-row"><span>Mobile App (Offline PWA)</span><button class="toggle-pill" id="mInstall">📲 I-install</button></div>'
      : '<div class="setting-row"><span>Mobile App (PWA)</span><span style="font-size:11px;color:#b8d7d0;">Add to Home Screen</span></div>';
    openModal(
      '<h3 class="modal-title">Mga Setting</h3>' +
      '<div class="setting-row"><span>Tunog at Musika</span><button class="toggle-pill" id="mSound">' + (AUDIO.isEnabled() ? "ON" : "OFF") + '</button></div>' +
      '<div class="setting-row"><span>Fullscreen</span><button class="toggle-pill" id="mFs">' + (document.fullscreenElement ? "Lumabas" : "Buksan") + '</button></div>' +
      installRow +
      '<div class="setting-row"><span>Grayscale Value Check (Art QA)</span><button class="toggle-pill" id="mGray">' + (state.grayscale ? "ON" : "OFF") + '</button></div>' +
      '<div class="setting-row"><span>Collision & Occlusion Overlay (F3)</span><button class="toggle-pill" id="mDbg">' + (state.debugOverlay ? "ON" : "OFF") + '</button></div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mSound").onclick = function () {
      AUDIO.setEnabled(!AUDIO.isEnabled());
      document.getElementById("btnSoundToggle").textContent = AUDIO.isEnabled() ? "🔊" : "🔇";
      syncTitleBgmPill();
      openSettingsModal();
    };
    document.getElementById("mFs").onclick = function () { toggleFullscreen(); closeModal(); };
    var inst = document.getElementById("mInstall");
    if (inst && deferredInstallPrompt) {
      inst.onclick = function () {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt = null;
        closeModal();
      };
    }
    document.getElementById("mGray").onclick = function () {
      state.grayscale = !state.grayscale;
      document.getElementById("app").classList.toggle("grayscale", state.grayscale);
      openSettingsModal();
    };
    document.getElementById("mDbg").onclick = function () {
      state.debugOverlay = !state.debugOverlay;
      openSettingsModal();
    };
    document.getElementById("mClose").onclick = closeModal;
  }

  function openPauseModal() {
    openModal(
      '<h3 class="modal-title">Menu ng Laro</h3>' +
      '<div class="modal-actions">' +
      '<button class="menu-btn" id="pResume">Ipagpatuloy</button>' +
      '<button class="menu-btn" id="pSave">I-save ang Laro</button>' +
      '<button class="menu-btn" id="pSettings">Mga Setting & Art QA</button>' +
      '<button class="menu-btn" id="pTitle">Bumalik sa Main Menu</button>' +
      '</div>'
    );
    document.getElementById("pResume").onclick = closeModal;
    document.getElementById("pSave").onclick = function () { saveGame(false); closeModal(); };
    document.getElementById("pSettings").onclick = openSettingsModal;
    document.getElementById("pTitle").onclick = function () {
      closeModal();
      closeRoomInspect();
      state.speech = null;
      document.getElementById("speechBubble").classList.remove("show");
      enterTitleScreen();
    };
  }

  function openAboutModal() {
    openModal(
      '<h3 class="modal-title">Pasasalamat · HIRAYA</h3>' +
      '<p style="font-size:14px;line-height:1.55;color:#ece1c6;margin:0 0 10px;"><b>HIRAYA — Kabanata 1 & 2</b> (LOKI Studio · HIRAYA Studio) ay isang Filipino mystery-fantasy RPG na may 2.5D occlusion, Tindang Luz Merienda shop, light action combat, at Studio Ghibli-inspired soundtrack.</p>' +
      '<p style="font-size:13px;line-height:1.5;color:#b8d7d0;margin:0 0 12px;"><b>Mga Kontrol:</b><br/>• Mobile: Joystick (loob = lakad, labas = takbo), Tap-to-Walk, ⚔ Atake, ✦ Kislap (Stun), Usap/Suriin<br/>• Desktop: WASD / Arrows (Shift = takbo), J = Atake, K / Space = Kislap, E = Usap/Suriin, F3 = Debug</p>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mClose").onclick = closeModal;
  }

  function openWorldModal() {
    openModal(
      '<h3 class="modal-title">✦ Mundo ng Hiraya</h3>' +
      '<div class="clue-box"><b>Silid-Tulugan & Dapithapon</b><br/>Ang tahanan nina Lakan at Tala, si Bantay, ang gawaan ni Mang Kardo, at ang mapapasok na <b>Tindang Luz</b> kung saan mabibili ang Taho, Halo-Halo, at Kapeng Barako.</div>' +
      '<div class="clue-box"><b>Kabanata 1 · Sa Kabila ng Balete</b><br/>Ang mahiwagang kagubatan sa silangan kung saan nakahimlay ang tatlong batong Baybayin: <i>Hangin, Liwanag, at Alaala</i>.</div>' +
      '<div class="clue-box"><b>Kabanata 2 · Lubog na Riles ng Diwata</b><br/>Ang binahang sinaunang estasyon sa loob ng lagusan—pinoprotektahan ng mga Alipato Wisp hanggang sa Altar ng Diwata.</div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mClose").onclick = closeModal;
  }

  function openExitScreen() {
    AUDIO.setEnabled(false);
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) {}
    openModal(
      '<h3 class="modal-title">Salamat sa Paglalaro</h3>' +
      '<p style="font-size:14px;line-height:1.55;color:#ece1c6;margin:0 0 12px;">Naka-save ang iyong progreso sa browser. Maaari mo nang isara ang tab o bumalik sa laro anumang oras.</p>' +
      '<div class="modal-actions"><button class="menu-btn" id="mBack">Bumalik sa Title</button></div>'
    );
    document.getElementById("mBack").onclick = function () {
      AUDIO.setEnabled(true);
      syncTitleBgmPill();
      closeModal();
    };
  }

  function syncTitleBgmPill() {
    var b = document.getElementById("titleBgmBtn");
    if (!b) return;
    var on = AUDIO.isEnabled();
    b.textContent = on ? "♪ Ghibli BGM: ON" : "♪ Ghibli BGM: OFF";
    b.classList.toggle("playing", on && AUDIO.isRunning());
  }

  function enterTitleScreen() {
    state.mode = "title";
    AUDIO.startTitleTheme();
    syncTitleBgmPill();
    document.getElementById("finaleCard").classList.remove("show");
    document.getElementById("app").classList.remove("cutscene");
    document.getElementById("hud").classList.remove("active");
    document.getElementById("charSelect").classList.remove("active");
    document.getElementById("titleScreen").classList.add("active");
    document.getElementById("btnContinue").disabled = !hasValidSave();
    var btns = document.querySelectorAll("#titleMenu .laika-btn");
    for (var i = 0; i < btns.length; i++) btns[i].classList.remove("focused");
    var playBtn = document.getElementById("btnPlay");
    if (playBtn) playBtn.classList.add("primary");
  }

  function startNewGame() {
    state.mapId = "bedroom";
    state.player = {
      x: 783, y: 555, dir: 0, moving: false, running: false, animT: 0,
      stepAccum: 0, puffAccum: 0, kislapT: 0, kislapBurstDone: false,
      attackT: 0, attackCd: 0, hurtInvulnT: 0
    };
    state.hp = 90; state.maxHp = 100;
    state.mp = 40; state.maxMp = 50;
    state.barya = 10;
    state.collectedCoins = {};
    state.buffs = { speedT: 0, powerT: 0, mpRegenT: 0 };
    state.stones = [false, false, false];
    state.baleteOpened = false;
    state.finalePlayed = false;
    state.ch2LeverPulled = false;
    state.ch2Cleared = false;
    state.freePandesalGiven = false;
    state.items = { notebook: false, pandesal: false, pandesalEaten: false, transistor: false, agimat: false };
    state.talkedCompanion = false;
    state.talkedLuz = false;
    state.talkedKardo = false;
    state.enemies = [];
    state.popups = [];
    state.cutscene.active = false;
    state.cutscene.companionVisible = false;
    document.getElementById("charSelect").classList.remove("active");
    document.getElementById("titleScreen").classList.remove("active");
    document.getElementById("hud").classList.add("active");
    state.mode = "play";
    AUDIO.startMusic();
    transitionToMap("bedroom", 783, 555, 0, "KABANATA 1");
  }

  function continueSavedGame() {
    if (!loadGame()) return;
    state.cutscene.active = false;
    state.cutscene.companionVisible = false;
    document.getElementById("titleScreen").classList.remove("active");
    document.getElementById("hud").classList.add("active");
    state.mode = "play";
    AUDIO.startMusic();
    transitionToMap(state.mapId, state.player.x, state.player.y, state.player.dir, null);
  }

  function unlockGhibliOnGesture() {
    if (AUDIO.isEnabled()) {
      AUDIO.ensure();
      if (state.mode === "title" || state.mode === "select") AUDIO.startTitleTheme();
      syncTitleBgmPill();
    }
  }
  window.addEventListener("pointerdown", unlockGhibliOnGesture, { passive: true });
  window.addEventListener("keydown", unlockGhibliOnGesture, { passive: true });

  window.addEventListener("pointermove", function (e) {
    if (state.mode !== "title" && state.mode !== "select") return;
    var w = window.innerWidth || 1, h = window.innerHeight || 1;
    state.titlePointer.x = (e.clientX / w - 0.5) * 2;
    state.titlePointer.y = (e.clientY / h - 0.5) * 2;
  }, { passive: true });

  var titleMenuBtns = document.querySelectorAll("#titleMenu .laika-btn");
  for (var tb = 0; tb < titleMenuBtns.length; tb++) {
    (function (b) {
      b.addEventListener("mouseenter", function () {
        for (var j = 0; j < titleMenuBtns.length; j++) titleMenuBtns[j].classList.remove("primary", "focused");
        b.classList.add("focused");
        if (AUDIO.isRunning()) AUDIO.sfxHover();
      });
    })(titleMenuBtns[tb]);
  }

  document.getElementById("titleBgmBtn").onclick = function (e) {
    e.stopPropagation();
    AUDIO.setEnabled(!AUDIO.isEnabled());
    if (AUDIO.isEnabled()) AUDIO.startTitleTheme();
    document.getElementById("btnSoundToggle").textContent = AUDIO.isEnabled() ? "🔊" : "🔇";
    syncTitleBgmPill();
  };

  document.getElementById("btnPlay").onclick = function () {
    AUDIO.ensure(); AUDIO.sfxUi();
    document.getElementById("titleScreen").classList.remove("active");
    document.getElementById("charSelect").classList.add("active");
    state.mode = "select";
    updateCharSelectUI();
  };
  document.getElementById("btnContinue").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); continueSavedGame(); };
  document.getElementById("btnSettings").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); openSettingsModal(); };
  document.getElementById("btnAbout").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); openAboutModal(); };
  document.getElementById("btnWorld").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); openWorldModal(); };
  document.getElementById("btnExit").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); openExitScreen(); };

  var rosterCards = document.querySelectorAll(".roster-card");
  for (var rc = 0; rc < rosterCards.length; rc++) {
    (function (btn) {
      btn.onclick = function () {
        AUDIO.ensure(); AUDIO.sfxUi();
        state.hero = btn.getAttribute("data-hero");
        updateCharSelectUI();
      };
    })(rosterCards[rc]);
  }
  document.getElementById("csBackBtn").onclick = function () { AUDIO.sfxUi(); enterTitleScreen(); };
  document.getElementById("csStartBtn").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); startNewGame(); };
  document.getElementById("btnPauseMenu").onclick = function () { AUDIO.sfxUi(); openPauseModal(); };
  document.getElementById("btnFsToggle").onclick = toggleFullscreen;
  document.getElementById("btnSoundToggle").onclick = function () {
    AUDIO.setEnabled(!AUDIO.isEnabled());
    document.getElementById("btnSoundToggle").textContent = AUDIO.isEnabled() ? "🔊" : "🔇";
    syncTitleBgmPill();
  };
  document.getElementById("dismissRotateBtn").onclick = function () {
    document.getElementById("rotateBanner").classList.remove("enabled");
  };
  document.getElementById("finaleCh2Btn").onclick = function () { AUDIO.sfxUi(); enterChapter2(); };
  document.getElementById("finaleExploreBtn").onclick = function () { AUDIO.sfxUi(); closeFinaleAndExplore(); };
  document.getElementById("finaleTitleBtn").onclick = function () { AUDIO.sfxUi(); enterTitleScreen(); };

  window.__onSplashDone = function () {
    AUDIO.ensure();
    enterTitleScreen();
  };

  var spEl = document.getElementById("splashScreen");
  if (spEl && spEl.classList.contains("hidden")) {
    enterTitleScreen();
  }

  var lastT = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (!document.hidden) {
      state.time += dt;
      if (state.mode === "title" || state.mode === "splash") {
        renderer.renderTitleMural(state, dt);
      } else if (state.mode === "select") {
        renderer.renderTitleMural(state, dt);
        renderer.renderCharSelectPreview(state, HERO_META);
      } else if (state.mode === "play") {
        updateGameplay(dt);
        renderer.renderGameplay(state, HERO_META, dt);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
