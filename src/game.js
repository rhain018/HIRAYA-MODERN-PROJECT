/* HIRAYA v10 — Bag System, Profile & Stats, Canon Siblings, High-VFX Kislap & Extended Attack, Day/Dusk/Night/Midnight & Sleep */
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

  var SAVE_KEY = "hiraya_save_v10";
  var UI_ICONS = {
    attack: "dist/assets/ui/btn-attack.png",
    kislap: "dist/assets/ui/btn-kislap.png",
    inspect: "dist/assets/ui/btn-inspect.png",
    talk: "dist/assets/ui/btn-talk.png",
    bag: "dist/assets/ui/icon-bag.png",
    profile: "dist/assets/ui/icon-profile.png",
    soundOn: "dist/assets/ui/icon-sound-on.png",
    soundOff: "dist/assets/ui/icon-sound-off.png",
    gear: "dist/assets/ui/icon-gear.png",
    fullscreen: "dist/assets/ui/icon-fullscreen.png",
    hp: "dist/assets/ui/icon-hp.png",
    mp: "dist/assets/ui/icon-mp.png",
    def: "dist/assets/ui/icon-def.png",
    agi: "dist/assets/ui/icon-agi.png",
    barya: "dist/assets/ui/icon-barya.png",
    day: "dist/assets/ui/icon-day.png",
    dusk: "dist/assets/ui/icon-dusk.png",
    night: "dist/assets/ui/icon-night.png",
    midnight: "dist/assets/ui/icon-midnight.png",
    bed: "dist/assets/ui/icon-bed.png",
    door: "dist/assets/ui/icon-door.png",
    shop: "dist/assets/ui/icon-shop.png",
    paw: "dist/assets/ui/icon-paw.png",
    notebook: "dist/assets/ui/item-notebook.png",
    transistor: "dist/assets/ui/item-transistor.png",
    agimat: "dist/assets/ui/item-agimat.png",
    pandesal: "dist/assets/ui/item-pandesal.png",
    taho: "dist/assets/ui/item-taho.png",
    halohalo: "dist/assets/ui/item-halohalo.png",
    barako: "dist/assets/ui/item-barako.png",
    tungkod: "dist/assets/ui/gear-tungkod.png",
    parol: "dist/assets/ui/gear-parol.png"
  };
  function uiImg(key, cls, alt) {
    return '<img class="px-ico ' + (cls || "sm") + '" src="' + (UI_ICONS[key] || key) + '" alt="' + (alt || "") + '" />';
  }
  var TIME_PHASES = ["day", "dusk", "night", "midnight"];
  var PHASE_DURATION = 85; // seconds per time phase

  var HERO_META = {
    lakan: {
      name: "Lakan",
      role: "Kuya ni Tala · Tagapagbantay ng Silangan",
      relationLabel: "Nakatatandang Kapatid (Kuya ni Tala)",
      siblingName: "Tala",
      siblingRelation: "Bunsong Kapatid",
      siblingPortrait: MANIFEST.talaPortrait,
      weaponName: "Tungkod ng Silangan",
      desc: "Nakatatandang kapatid (Kuya) ni Tala at batang mekaniko sa Dapithapon. Gamit ang matibay na tungkod at Kislap, handa niyang protektahan ang bunso niyang kapatid sa kabila ng Balete.",
      sheetKey: "lakan",
      portraitUrl: MANIFEST.lakanPortrait,
      voicePitch: 360,
      baseStats: { atk: 14, ksl: 10, agi: 10, def: 11 }
    },
    tala: {
      name: "Tala",
      role: "Bunsong Kapatid ni Lakan · Tagadala ng Parol",
      relationLabel: "Bunsong Kapatid ni Kuya Lakan",
      siblingName: "Lakan",
      siblingRelation: "Kuya (Nakatatandang Kapatid)",
      siblingPortrait: MANIFEST.lakanPortrait,
      weaponName: "Munting Parol na Tala",
      desc: "Mausisa at matapang na nakababatang kapatid ni Kuya Lakan. May dalang munting parol na nagpapahilo sa mga Alipato at gumigising sa sinaunang batong Baybayin.",
      sheetKey: "tala",
      portraitUrl: MANIFEST.talaPortrait,
      voicePitch: 540,
      baseStats: { atk: 11, ksl: 14, agi: 12, def: 9 }
    }
  };

  var SHOP_MENU = [
    { id: "pandesal", img: "dist/assets/ui/item-pandesal.png", name: "Mainit na Pandesal",    price: 5,  desc: "+30 HP at +25 MP agad." },
    { id: "taho",     img: "dist/assets/ui/item-taho.png",     name: "Mainit na Taho",        price: 10, desc: "+15 HP at +28% Bilis ng Takbo (45s)." },
    { id: "halohalo", img: "dist/assets/ui/item-halohalo.png", name: "Espesyal na Halo-Halo", price: 15, desc: "+40 HP at +50% Lakas ng Atake & Kislap (60s)." },
    { id: "barako",   img: "dist/assets/ui/item-barako.png",   name: "Kapeng Barako",         price: 12, desc: "+40 MP at Mabilis na MP Regen (60s)." }
  ];

  var GEAR_UPGRADE_COSTS = [0, 15, 30]; // Tier 1 -> 2 (₱15), Tier 2 -> 3 (₱30)

  var state = {
    mode: "splash",
    hero: "lakan",
    mapId: "bedroom",
    player: {
      x: 783, y: 555, dir: 0, moving: false, running: false, animT: 0,
      stepAccum: 0, puffAccum: 0, kislapT: 0, kislapBurstDone: false,
      attackT: 0, attackCd: 0, comboStep: 0, comboResetT: 0, hurtInvulnT: 0
    },
    level: 1,
    xp: 0,
    xpNext: 100,
    statPoints: 0,
    stats: { atk: 14, ksl: 10, agi: 10, def: 11 },
    weaponTier: 1, // 1..3 (extends Attack & Kislap VFX and power!)
    hp: 90, maxHp: 100,
    mp: 40, maxMp: 50,
    barya: 15,
    bag: { pandesal: 0, taho: 0, halohalo: 0, barako: 0 },
    bagTab: "all",
    collectedCoins: {},
    buffs: { speedT: 0, powerT: 0, mpRegenT: 0 },
    dayCount: 1,
    timePhase: "dusk", // "day" | "dusk" | "night" | "midnight"
    timeProgress: 0,
    records: { wispsDefeated: 0, coinsFound: 0, meriendaEaten: 0, daysSlept: 0 },
    stones: [false, false, false],
    baleteOpened: false,
    finalePlayed: false,
    ch2LeverPulled: false,
    ch2Cleared: false,
    freePandesalGiven: false,
    items: { notebook: false, transistor: false, agimat: false },
    talkedCompanion: false,
    talkedLuz: false,
    talkedKardo: false,
    activeNpcId: null,
    dogHappyT: 0,
    hitstopT: 0,
    enemies: [],
    popups: [],
    kislapWaves: [],
    kislapRunes: [],
    attackSlashes: [],
    projectiles: [],
    particles: [],
    debugOverlay: false,
    grayscale: false,
    transitioning: false,
    orientationLocked: !!(window.HirayaOrientation && window.HirayaOrientation.isPortraitBlocked()),
    paused: false,
    route: [],
    routeTargetInteract: null,
    tapMarker: null,
    speech: null,
    inspecting: false,
    cutscene: { active: false, kind: "", phase: 0, timer: 0, companionVisible: false, companion: { x: 180, y: 495, dir: 2, moving: false } },
    titlePointer: { x: 0, y: 0 },
    camera: { x: 0, y: 0, zoom: 1, shake: 0, overrideX: null, overrideY: null },
    time: 0
  };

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
      x: x, y: y, vy: -38, text: text, color: color || "#ffe680",
      big: !!big, life: 1.0, maxLife: 1.0
    });
  }

  function getTotalBagCount() {
    var n = (state.bag.pandesal || 0) + (state.bag.taho || 0) + (state.bag.halohalo || 0) + (state.bag.barako || 0);
    if (state.items.notebook) n++;
    if (state.items.transistor) n++;
    if (state.items.agimat) n++;
    return n;
  }

  function gainXP(amount, label) {
    if (!amount || amount <= 0) return;
    state.xp += amount;
    addPopup(state.player.x, state.player.y - 92, "+" + amount + " XP", "#9ce8ff", false);
    var leveled = false;
    while (state.xp >= state.xpNext) {
      state.xp -= state.xpNext;
      state.level++;
      state.xpNext = Math.round(state.xpNext * 1.35);
      state.statPoints += 2;
      state.maxHp += 12;
      state.maxMp += 6;
      state.hp = state.maxHp;
      state.mp = state.maxMp;
      state.stats.atk += 1;
      state.stats.ksl += 1;
      leveled = true;
    }
    if (leveled) {
      AUDIO.sfxLevelUp();
      state.kislapWaves.push({
        x: state.player.x, y: state.player.y - 36, r: 10, maxR: 155,
        life: 0.85, maxLife: 0.85, thick: 5, rays: true,
        color: "rgba(130, 255, 225, 0.35)", rimColor: "rgba(180, 255, 240, ALPHA)"
      });
      showToast("LEVEL UP! Lv. " + state.level + " (+2 Stat Points sa Profile!)");
    } else if (label) {
      showToast(label);
    }
    updateStatusHUD();
    saveGame(true);
  }

  function hasValidSave() {
    try {
      var raw = window.localStorage ? (window.localStorage.getItem(SAVE_KEY) || window.localStorage.getItem("hiraya_save_v7") || window.localStorage.getItem("hiraya_save_v6") || window.localStorage.getItem("hiraya_save_v3")) : null;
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
        level: state.level,
        xp: state.xp,
        xpNext: state.xpNext,
        statPoints: state.statPoints,
        stats: state.stats,
        weaponTier: state.weaponTier,
        hp: Math.round(state.hp), maxHp: state.maxHp,
        mp: Math.round(state.mp), maxMp: state.maxMp,
        barya: state.barya,
        bag: state.bag,
        collectedCoins: state.collectedCoins,
        dayCount: state.dayCount,
        timePhase: state.timePhase,
        timeProgress: Math.round(state.timeProgress),
        records: state.records,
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
      var raw = window.localStorage.getItem(SAVE_KEY) || window.localStorage.getItem("hiraya_save_v7") || window.localStorage.getItem("hiraya_save_v6") || window.localStorage.getItem("hiraya_save_v3");
      if (!raw) return false;
      var d = JSON.parse(raw);
      if (!d || !HERO_META[d.hero] || !MAPS[d.mapId]) return false;
      var bs = HERO_META[d.hero].baseStats;
      state.hero = d.hero;
      state.mapId = d.mapId;
      state.player.x = typeof d.x === "number" ? d.x : 783;
      state.player.y = typeof d.y === "number" ? d.y : 555;
      state.player.dir = typeof d.dir === "number" ? d.dir : 0;
      state.level = typeof d.level === "number" ? d.level : 1;
      state.xp = typeof d.xp === "number" ? d.xp : 0;
      state.xpNext = typeof d.xpNext === "number" ? d.xpNext : 100;
      state.statPoints = typeof d.statPoints === "number" ? d.statPoints : 0;
      state.stats = d.stats || { atk: bs.atk, ksl: bs.ksl, agi: bs.agi, def: bs.def };
      state.weaponTier = typeof d.weaponTier === "number" ? d.weaponTier : 1;
      state.hp = typeof d.hp === "number" ? d.hp : 90;
      state.maxHp = typeof d.maxHp === "number" ? d.maxHp : 100;
      state.mp = typeof d.mp === "number" ? d.mp : 40;
      state.maxMp = typeof d.maxMp === "number" ? d.maxMp : 50;
      state.barya = typeof d.barya === "number" ? d.barya : 15;
      state.bag = d.bag || { pandesal: (d.items && d.items.pandesal && !d.items.pandesalEaten) ? 1 : 0, taho: 0, halohalo: 0, barako: 0 };
      state.collectedCoins = d.collectedCoins || {};
      state.dayCount = typeof d.dayCount === "number" ? d.dayCount : 1;
      state.timePhase = TIME_PHASES.indexOf(d.timePhase) !== -1 ? d.timePhase : "dusk";
      state.timeProgress = typeof d.timeProgress === "number" ? d.timeProgress : 0;
      state.records = d.records || { wispsDefeated: 0, coinsFound: 0, meriendaEaten: 0, daysSlept: 0 };
      state.stones = Array.isArray(d.stones) && d.stones.length === 3 ? d.stones : [false, false, false];
      state.baleteOpened = !!d.baleteOpened;
      state.finalePlayed = !!d.finalePlayed;
      state.ch2LeverPulled = !!d.ch2LeverPulled;
      state.ch2Cleared = !!d.ch2Cleared;
      state.freePandesalGiven = !!d.freePandesalGiven;
      state.items = {
        notebook: !!(d.items && d.items.notebook),
        transistor: !!(d.items && d.items.transistor),
        agimat: !!(d.items && d.items.agimat)
      };
      state.talkedCompanion = !!d.talkedCompanion;
      state.talkedLuz = !!d.talkedLuz;
      state.talkedKardo = !!d.talkedKardo;
      AUDIO.setTimePhase(state.timePhase);
      return true;
    } catch (e) { return false; }
  }

  function showToast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  function grantItem(key, toastMsg) {
    if (key === "pandesal" || key === "taho" || key === "halohalo" || key === "barako") {
      state.bag[key] = (state.bag[key] || 0) + 1;
      AUDIO.sfxItem();
      showToast(toastMsg);
      updateStatusHUD();
      saveGame(true);
      return;
    }
    if (state.items[key]) return;
    state.items[key] = true;
    AUDIO.sfxItem();
    showToast("" + toastMsg);
    gainXP(15);
    updateStatusHUD();
    saveGame(true);
  }

  function consumeMeriendaFromBag(id) {
    if (!state.bag[id] || state.bag[id] <= 0) return;
    state.bag[id]--;
    state.records.meriendaEaten++;
    AUDIO.sfxItem();
    if (id === "pandesal") {
      state.hp = Math.min(state.maxHp, state.hp + 30);
      state.mp = Math.min(state.maxMp, state.mp + 25);
      addPopup(state.player.x, state.player.y - 72, "+30 HP / +25 MP", "#9ef7b0", false);
      showToast("Kinain ang Mainit na Pandesal! (+30 HP, +25 MP)");
    } else if (id === "taho") {
      state.hp = Math.min(state.maxHp, state.hp + 15);
      state.buffs.speedT = 45;
      addPopup(state.player.x, state.player.y - 72, "TAHO SPEED!", "#a4f5ff", false);
      showToast("Mainit na Taho! +28% Bilis ng Takbo sa loob ng 45s!");
    } else if (id === "halohalo") {
      state.hp = Math.min(state.maxHp, state.hp + 40);
      state.buffs.powerT = 60;
      addPopup(state.player.x, state.player.y - 72, "POWER UP!", "#ffe478", true);
      showToast("Espesyal na Halo-Halo! +50% Lakas ng Atake & Kislap (60s)!");
    } else if (id === "barako") {
      state.mp = Math.min(state.maxMp, state.mp + 40);
      state.buffs.mpRegenT = 60;
      addPopup(state.player.x, state.player.y - 72, "MP REGEN!", "#8ccfff", false);
      showToast("Kapeng Barako! +40 MP & Mabilis na MP Regen (60s)!");
    }
    updateStatusHUD();
    saveGame(true);
  }

  function spawnEnemiesForMap(mapId) {
    state.enemies = [];
    var m = MAPS[mapId];
    if (!m || !m.enemySpawns) return;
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
        state: "patrol",
        stateT: 0,
        stunT: 0,
        hitFlashT: 0,
        dissolveT: 0,
        phase: i * 2.1
      });
    }
  }

  function renderBuffRow() {
    var el = document.getElementById("buffRow");
    if (!el) return;
    var h = "";
    if (state.buffs.speedT > 0) h += '<span class="buff-pill">' + uiImg("taho", "xs") + ' Taho ' + Math.ceil(state.buffs.speedT) + 's</span>';
    if (state.buffs.powerT > 0) h += '<span class="buff-pill">' + uiImg("halohalo", "xs") + ' Halo-Halo ' + Math.ceil(state.buffs.powerT) + 's</span>';
    if (state.buffs.mpRegenT > 0) h += '<span class="buff-pill">' + uiImg("barako", "xs") + ' Barako ' + Math.ceil(state.buffs.mpRegenT) + 's</span>';
    if (state.timePhase === "midnight") h += '<span class="buff-pill midnight">' + uiImg("midnight", "xs") + ' Hatinggabi Bonus</span>';
    el.innerHTML = h;
  }

  function getNextStoneIdx() {
    if (!state.stones[0]) return 0;
    if (!state.stones[1]) return 1;
    if (!state.stones[2]) return 2;
    return -1;
  }

  function renderQuickBelt() {
    var belt = document.getElementById("quickBelt");
    if (!belt) return;
    var html = "", shown = 0;
    for (var i = 0; i < SHOP_MENU.length && shown < 2; i++) {
      var it = SHOP_MENU[i];
      var qty = state.bag[it.id] || 0;
      if (qty > 0) {
        shown++;
        html += '<button class="quick-slot" data-quse="' + it.id + '" type="button" title="Mabilisang Kainin: ' + it.name + '"><img class="px-ico sm" src="' + it.img + '" alt="' + it.name + '" /><span class="q-cnt">×' + qty + '</span></button>';
      }
    }
    belt.innerHTML = html;
    var qbs = belt.querySelectorAll("[data-quse]");
    for (var q = 0; q < qbs.length; q++) {
      (function (b) {
        b.onclick = function (e) {
          e.stopPropagation();
          AUDIO.ensure();
          consumeMeriendaFromBag(b.getAttribute("data-quse"));
        };
      })(qbs[q]);
    }
  }

  function showZoneBanner(subText, mainText) {
    var zb = document.getElementById("zoneBanner");
    if (!zb) return;
    document.getElementById("zbSub").textContent = subText;
    document.getElementById("zbMain").textContent = mainText;
    zb.classList.add("show");
    clearTimeout(zb._timer);
    zb._timer = setTimeout(function () { zb.classList.remove("show"); }, 2300);
  }

  function updateStatusHUD() {
    var meta = HERO_META[state.hero];
    var prof = HD2D.getTimeProfile(state.timePhase);
    document.getElementById("hudAvatar").src = meta.portraitUrl;
    document.getElementById("hudName").textContent = meta.name;
    var lvEl = document.getElementById("hudLv");
    lvEl.textContent = "Lv." + state.level + (state.statPoints > 0 ? "+" : "");
    lvEl.classList.toggle("has-pts", state.statPoints > 0);
    document.getElementById("baryaBadge").textContent = "₱" + state.barya;
    document.getElementById("hpFill").style.width = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100)) + "%";
    document.getElementById("hpText").textContent = Math.round(state.hp) + "/" + state.maxHp;
    document.getElementById("mpFill").style.width = Math.max(0, Math.min(100, (state.mp / state.maxMp) * 100)) + "%";
    document.getElementById("mpText").textContent = Math.round(state.mp) + "/" + state.maxMp;
    document.getElementById("xpMiniFill").style.width = Math.max(0, Math.min(100, (state.xp / state.xpNext) * 100)) + "%";
    document.getElementById("zoneBadge").textContent = MAPS[state.mapId].name;
    var tbi = document.getElementById("timeBadgeIcon");
    if (tbi && prof.img) tbi.src = prof.img;
    var tbt = document.getElementById("timeBadgeText");
    if (tbt) tbt.textContent = "Araw " + state.dayCount + " · " + prof.label;
    var tpf = document.getElementById("timeProgFill");
    if (tpf) tpf.style.width = Math.min(100, Math.round((state.timeProgress / PHASE_DURATION) * 100)) + "%";
    var bcb = document.getElementById("bagCountBadge");
    if (bcb) bcb.textContent = getTotalBagCount();
    var profBtn = document.getElementById("btnProfile");
    var ppb = document.getElementById("profPtsBadge");
    if (profBtn) profBtn.classList.toggle("notify", state.statPoints > 0);
    if (ppb) {
      ppb.textContent = state.statPoints > 0 ? ("+" + state.statPoints) : "";
      ppb.classList.toggle("show", state.statPoints > 0);
    }
    renderQuickBelt();
    renderBuffRow();
    updateQuestUI();
  }

  function updateQuestUI() {
    var lit = state.stones.filter(Boolean).length;
    var aliveW = state.enemies.filter(function (e) { return e.alive; }).length;
    var q = "";
    if (state.ch2Cleared) {
      q = "Tapos na ang Kabanata 1 & 2! Matulog sa papag sa Silid-Tulugan para mag-bagong araw at mag-farm ng Barya/XP.";
    } else if (state.mapId === "diwata_station") {
      if (!state.ch2LeverPulled) {
        q = "Kabanata 2: Hilahin ang Lumang Rail Lever at pawiin ang " + aliveW + " Alipato Wisp (Kislap + 3-Hit Atake ).";
      } else if (aliveW > 0) {
        q = "Pawiin ang " + aliveW + " Alipato Wisp (Kislap para mahilo, tapos 3-Hit Atake )!";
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
      q = "Kausapin si Aling Luz sa counter para magbaon sa Bag ng Taho, Halo-Halo, at Barako!";
    } else if (state.mapId === "dapithapon") {
      q = "Pumasok sa Tindang Luz, kausapin si Mang Kardo o ang kapatid mo, tapos tumuloy sa Balete →.";
    } else {
      q = !state.items.notebook
        ? "Suriin ang mesa para sa Kuwaderno (o matulog sa papag para palitan ang oras), tapos bumaba sa Dapithapon."
        : "Nasa Bag mo na ang Kuwaderno! Bumaba sa pinto patungong Dapithapon.";
    }
    document.getElementById("questText").textContent = q;
  }

  // =========================================================================
  // DAY / DUSK / NIGHT / MIDNIGHT CLOCK & SLEEP IN BED SYSTEM
  // =========================================================================
  function setTimeOfDay(newPhase, newDay, silent) {
    state.timePhase = newPhase;
    if (typeof newDay === "number") state.dayCount = newDay;
    state.timeProgress = 0;
    AUDIO.setTimePhase(state.timePhase);
    state.particles = HD2D.seedParticles(state.mapId, state.timePhase);
    updateStatusHUD();
    saveGame(true);
    if (!silent) {
      var prof = HD2D.getTimeProfile(state.timePhase);
      showToast("Araw " + state.dayCount + " · " + prof.label + " na!");
    }
  }

  function advanceTimePhase(fullNextDay) {
    if (state.transitioning) return;
    closeModal();
    state.transitioning = true;
    var fade = document.getElementById("chapterFade");
    var targetDay = state.dayCount;
    var targetPhase = "day";
    if (fullNextDay) {
      targetDay = state.dayCount + 1;
      targetPhase = "day";
      AUDIO.sfxSleep();
      document.getElementById("chapKicker").textContent = "NAGPAHINGA KAYONG MAGKAPATID...";
      document.getElementById("chapTitle").textContent = "Araw " + targetDay + " · Umaga";
    } else {
      var idx = TIME_PHASES.indexOf(state.timePhase);
      var nextIdx = (idx + 1) % TIME_PHASES.length;
      if (nextIdx === 0) targetDay = state.dayCount + 1;
      targetPhase = TIME_PHASES[nextIdx];
      var nextProf = HD2D.getTimeProfile(targetPhase);
      AUDIO.sfxSleep();
      document.getElementById("chapKicker").textContent = "NAGPAHINGA SANDALI SA PAPAG...";
      document.getElementById("chapTitle").textContent = "Araw " + targetDay + " · " + nextProf.label;
    }
    fade.classList.add("show");

    setTimeout(function () {
      state.records.daysSlept++;
      if (fullNextDay) {
        state.hp = state.maxHp;
        state.mp = state.maxMp;
        // New day respawns sparkling world ₱ Barya coins!
        state.collectedCoins = {};
      } else {
        state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.4));
        state.mp = Math.min(state.maxMp, state.mp + Math.round(state.maxMp * 0.5));
      }
      setTimeOfDay(targetPhase, targetDay, true);

      setTimeout(function () {
        AUDIO.sfxWake();
        fade.classList.remove("show");
        state.transitioning = false;
        showToast(fullNextDay
          ? ("Magandang umaga! Araw " + state.dayCount + " — Buo na ang HP/MP at may bagong Barya sa mundo!")
          : ("Nagpahinga sa papag — " + HD2D.getTimeProfile(state.timePhase).label + " na!"));
      }, 950);
    }, 520);
  }

  function openSleepModal() {
    var prof = HD2D.getTimeProfile(state.timePhase);
    var idx = TIME_PHASES.indexOf(state.timePhase);
    var nextIdx = (idx + 1) % TIME_PHASES.length;
    var nextProf = HD2D.getTimeProfile(TIME_PHASES[nextIdx]);
    var nextLabel = nextIdx === 0 ? ("Bukas · " + nextProf.label) : nextProf.label;
    openModal(
      '<h3 class="modal-title">' + uiImg("bed", "md") + '<span>Papag at Banig</span></h3>' +
      '<div class="clue-box">' +
      '<b>Kasalukuyang Oras:</b> <img class="px-ico sm" src="' + prof.img + '" alt="" /> Araw ' + state.dayCount + ' · ' + prof.label + '<br/>' +
      'Maayos ang banig ninyong magkapatid. Kapag natulog hanggang kinabukasan, mababalik nang <b>100% ang HP at MP</b> at lilitaw muli ang mga kumikinang na Barya sa buong barangay!' +
      '</div>' +
      '<div class="modal-actions">' +
      '<button class="menu-btn cta with-ico" id="sleepNextDay">' + uiImg("day", "sm") + '<span>Matulog hanggang Umaga (Araw ' + (state.dayCount + 1) + ')</span></button>' +
      '<button class="menu-btn with-ico" id="sleepNextPhase"><img class="px-ico sm" src="' + nextProf.img + '" alt="" /><span>Magpahinga hanggang ' + nextLabel + '</span></button>' +
      '<button class="menu-btn" id="mClose">Hindi muna</button>' +
      '</div>'
    );
    document.getElementById("sleepNextDay").onclick = function () { advanceTimePhase(true); };
    document.getElementById("sleepNextPhase").onclick = function () { advanceTimePhase(false); };
    document.getElementById("mClose").onclick = closeModal;
  }

  // =========================================================================
  // BAG SYSTEM MODAL (Lahat | Merienda | Gamit | Kagamitan)
  // =========================================================================
  function openBagModal(tab) {
    if (tab) state.bagTab = tab;
    var cur = state.bagTab || "all";
    var meta = HERO_META[state.hero];
    var listHtml = "";

    // 1. Merienda (Consumables)
    if (cur === "all" || cur === "merienda") {
      var anyFood = false;
      for (var i = 0; i < SHOP_MENU.length; i++) {
        var it = SHOP_MENU[i];
        var qty = state.bag[it.id] || 0;
        if (qty > 0) {
          anyFood = true;
          listHtml +=
            '<div class="inv-card">' +
            '  <div class="inv-icon"><img src="' + it.img + '" alt="' + it.name + '" /></div>' +
            '  <div class="inv-info">' +
            '    <div class="inv-name">' + it.name + ' <span class="inv-qty">×' + qty + '</span></div>' +
            '    <div class="inv-desc">' + it.desc + '</div>' +
            '  </div>' +
            '  <button class="inv-act-btn" data-use="' + it.id + '" type="button">Kainin</button>' +
            '</div>';
        }
      }
      if (!anyFood && cur === "merienda") {
        listHtml += '<div class="inv-empty">Walang laman na merienda ang Bag mo. Bumili muna kay Aling Luz sa Tindang Luz!</div>';
      }
    }

    // 2. Key Items (Gamit)
    if (cur === "all" || cur === "key") {
      var anyKey = false;
      if (state.items.notebook) {
        anyKey = true;
        listHtml +=
          '<div class="inv-card key">' +
          '  <div class="inv-icon"><img src="dist/assets/ui/item-notebook.png" alt="Kuwaderno" /></div>' +
          '  <div class="inv-info"><div class="inv-name">Kuwaderno ng Baybayin</div><div class="inv-desc">Tala ni Lola tungkol sa ayos ng 3 Batong Baybayin.</div></div>' +
          '  <button class="inv-act-btn" id="bagReadNote" type="button">Basahin</button>' +
          '</div>';
      }
      if (state.items.transistor) {
        anyKey = true;
        listHtml +=
          '<div class="inv-card key">' +
          '  <div class="inv-icon"><img src="dist/assets/ui/item-transistor.png" alt="Transistor" /></div>' +
          '  <div class="inv-info"><div class="inv-name">Sirang Transistor</div><div class="inv-desc">Mula kay Mang Kardo—nakakasagap ng signal ng susunod na bato.</div></div>' +
          '  <button class="inv-act-btn" id="bagScanTrans" type="button">Pakinggan</button>' +
          '</div>';
      }
      if (state.items.agimat) {
        anyKey = true;
        listHtml +=
          '<div class="inv-card key">' +
          '  <div class="inv-icon"><img src="dist/assets/ui/item-agimat.png" alt="Agimat" /></div>' +
          '  <div class="inv-info"><div class="inv-name">Agimat ng Hiraya</div><div class="inv-desc">Basbas ng Diwata ng Balete (+20 Max HP, +10 Max MP, Mas Malakas na Kislap).</div></div>' +
          '  <span class="inv-equipped">AKTIBO</span>' +
          '</div>';
      }
      if (!anyKey && cur === "key") {
        listHtml += '<div class="inv-empty">Wala pang mahalagang gamit. Suriin ang mesa sa kwarto o kausapin si Mang Kardo!</div>';
      }
    }

    // 3. Gear & Weapon/Kislap Upgrade (Kagamitan)
    if (cur === "all" || cur === "gear") {
      var nextCost = state.weaponTier < 3 ? GEAR_UPGRADE_COSTS[state.weaponTier] : 0;
      var tierLabel = state.weaponTier === 1 ? "Tier I" : state.weaponTier === 2 ? "Tier II (Pinatibay)" : "Tier III (Alamat)";
      var upgBtn = state.weaponTier < 3
        ? ('<button class="inv-act-btn upgrade" id="bagUpgradeGear" type="button"' + (state.barya < nextCost ? ' disabled' : '') + '>Upgrade ₱' + nextCost + '</button>')
        : '<span class="inv-equipped">MAX</span>';
      listHtml +=
        '<div class="inv-card gear">' +
        '  <div class="inv-icon"><img src="' + (state.hero === "lakan" ? UI_ICONS.tungkod : UI_ICONS.parol) + '" alt="Weapon" /></div>' +
        '  <div class="inv-info">' +
        '    <div class="inv-name">' + meta.weaponName + ' · <span class="inv-qty">' + tierLabel + '</span></div>' +
        '    <div class="inv-desc">Pinalalawak ang 3-Hit Extended Attack Wave at pinatitingkad ang High-VFX Kislap! (+' + ((state.weaponTier - 1) * 8) + ' ATK/KSL)</div>' +
        '  </div>' +
        '  ' + upgBtn +
        '</div>';
    }

    if (!listHtml) {
      listHtml = '<div class="inv-empty">Walang laman pa ang iyong Bag.</div>';
    }

    openModal(
      '<h3 class="modal-title">' + uiImg("bag", "md") + '<span>Bag ni ' + meta.name + '</span><span class="modal-title-right">' + uiImg("barya", "sm") + '₱' + state.barya + '</span></h3>' +
      '<div class="tab-bar">' +
      '  <button class="tab-btn' + (cur === "all" ? " active" : "") + '" data-btab="all" type="button">Lahat</button>' +
      '  <button class="tab-btn' + (cur === "merienda" ? " active" : "") + '" data-btab="merienda" type="button">Merienda</button>' +
      '  <button class="tab-btn' + (cur === "key" ? " active" : "") + '" data-btab="key" type="button">Gamit</button>' +
      '  <button class="tab-btn' + (cur === "gear" ? " active" : "") + '" data-btab="gear" type="button">Kagamitan</button>' +
      '</div>' +
      '<div class="inv-list">' + listHtml + '</div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara ang Bag</button></div>'
    );

    var tabs = document.querySelectorAll("[data-btab]");
    for (var t = 0; t < tabs.length; t++) {
      (function (b) {
        b.onclick = function () { AUDIO.sfxUi(); openBagModal(b.getAttribute("data-btab")); };
      })(tabs[t]);
    }
    var uses = document.querySelectorAll("[data-use]");
    for (var u = 0; u < uses.length; u++) {
      (function (b) {
        b.onclick = function () {
          consumeMeriendaFromBag(b.getAttribute("data-use"));
          openBagModal(cur);
        };
      })(uses[u]);
    }
    var rn = document.getElementById("bagReadNote");
    if (rn) rn.onclick = function () { AUDIO.sfxUi(); openNotebookModal(); };
    var st = document.getElementById("bagScanTrans");
    if (st) st.onclick = function () {
      AUDIO.sfxUi();
      var ni = getNextStoneIdx();
      if (ni === -1) showToast("Tahimik na ang static—bukas na ang lagusan sa Balete!");
      else showToast("Signal: Hinahanap ang " + MAPS.balete.stones[ni].name + " (" + MAPS.balete.stones[ni].roman + ")!");
    };
    var upg = document.getElementById("bagUpgradeGear");
    if (upg) upg.onclick = function () {
      var cost = GEAR_UPGRADE_COSTS[state.weaponTier];
      if (state.weaponTier >= 3 || state.barya < cost) return;
      state.barya -= cost;
      state.weaponTier++;
      state.stats.atk += 4;
      state.stats.ksl += 4;
      AUDIO.sfxLevelUp();
      showToast("Na-upgrade ang " + meta.weaponName + " sa Tier " + state.weaponTier + "! Mas malawak na ang Attack & Kislap VFX!");
      updateStatusHUD();
      saveGame(true);
      openBagModal(cur);
    };
    document.getElementById("mClose").onclick = closeModal;
  }

  // =========================================================================
  // PROFILE & STATS SYSTEM MODAL (Level, XP, Allocatable Stat Points, Sibling Bond)
  // =========================================================================
  function getEffectiveStats() {
    var gearBonus = (state.weaponTier - 1) * 4;
    var atk = state.stats.atk + gearBonus + (state.buffs.powerT > 0 ? Math.round(state.stats.atk * 0.5) : 0);
    var ksl = state.stats.ksl + gearBonus + (state.items.agimat ? 6 : 0) + (state.buffs.powerT > 0 ? Math.round(state.stats.ksl * 0.5) : 0);
    var agi = state.stats.agi + (state.buffs.speedT > 0 ? 5 : 0);
    var def = state.stats.def + (state.items.agimat ? 4 : 0);
    return { atk: atk, ksl: ksl, agi: agi, def: def };
  }

  function openProfileModal() {
    var meta = HERO_META[state.hero];
    var eff = getEffectiveStats();
    var prof = HD2D.getTimeProfile(state.timePhase);
    var xpPct = Math.round((state.xp / state.xpNext) * 100);
    var pts = state.statPoints;

    function statRow(key, icon, label, baseVal, effVal, hint) {
      var bonus = effVal > baseVal ? (' <span class="stat-bonus">(+' + (effVal - baseVal) + ')</span>') : "";
      var btn = pts > 0 ? ('<button class="stat-plus-btn" data-stat="' + key + '" type="button">+1</button>') : '';
      return (
        '<div class="stat-row">' +
        '  <div><span class="stat-lbl">' + uiImg(icon, "sm") + '<span>' + label + '</span></span><div class="stat-hint">' + hint + '</div></div>' +
        '  <div class="stat-val-wrap"><span class="stat-val">' + baseVal + bonus + '</span>' + btn + '</div>' +
        '</div>'
      );
    }

    openModal(
      '<h3 class="modal-title">' + uiImg("profile", "md") + '<span>Profile at Stats</span></h3>' +
      '<div class="prof-header">' +
      '  <div class="prof-avatar"><img src="' + meta.portraitUrl + '" alt="' + meta.name + '" /></div>' +
      '  <div class="prof-meta">' +
      '    <div class="prof-name">' + meta.name + ' <span class="prof-lv">Lv. ' + state.level + '</span></div>' +
      '    <div class="prof-rel">' + meta.relationLabel + '</div>' +
      '    <div class="prof-xp-wrap"><div class="prof-xp-track"><div class="prof-xp-fill" style="width:' + xpPct + '%"></div></div><span>XP ' + state.xp + '/' + state.xpNext + '</span></div>' +
      '  </div>' +
      '</div>' +
      '<div class="sibling-card">' +
      '  <img src="' + meta.siblingPortrait + '" alt="' + meta.siblingName + '" />' +
      '  <div><b>Magkapatid: Lakan (Kuya) &amp; Tala (Bunso)</b><div style="font-size:11.5px;color:#cde4dc;">' + meta.siblingRelation + ': ' + meta.siblingName + ' · ' + '<img class="px-ico xs" src="' + prof.img + '" alt="" /> Araw ' + state.dayCount + ' (' + prof.label + ')</div></div>' +
      '</div>' +
      (pts > 0 ? '<div class="stat-pts-banner">May <b>' + pts + ' Stat Point' + (pts > 1 ? 's' : '') + '</b> ka! Pindutin ang +1 para palakasin ang bida mo.</div>' : '') +
      '<div class="stat-grid">' +
      statRow("atk", "attack", "ATK (Atake)", state.stats.atk, eff.atk, "Lakas ng 3-Hit Combo & Wave") +
      statRow("ksl", "kislap", "KSL (Kislap)", state.stats.ksl, eff.ksl, "Laki, Stun at Damage ng Kislap") +
      statRow("agi", "agi", "AGI (Liksi)", state.stats.agi, eff.agi, "Bilis ng lakad/takbo at Crit") +
      statRow("def", "def", "DEF (Tibay)", state.stats.def, eff.def, "Bawas sa tama ng Alipato") +
      '</div>' +
      '<div class="prof-records">' +
      '  <span>' + uiImg("attack", "xs") + ' Alipato: <b>' + state.records.wispsDefeated + '</b></span>' +
      '  <span>' + uiImg("barya", "xs") + ' Barya: <b>₱' + state.barya + '</b></span>' +
      '  <span>' + uiImg("bed", "xs") + ' Araw: <b>' + state.dayCount + '</b></span>' +
      '  <span>' + uiImg("agimat", "xs") + ' Bato: <b>' + state.stones.filter(Boolean).length + '/3</b></span>' +
      '</div>' +
      '<div class="modal-actions">' +
      '  <button class="menu-btn with-ico" id="profOpenBag">' + uiImg("bag", "sm") + '<span>Buksan ang Bag</span></button>' +
      '  <button class="menu-btn" id="mClose">Isara</button>' +
      '</div>'
    );

    var plusBtns = document.querySelectorAll(".stat-plus-btn");
    for (var i = 0; i < plusBtns.length; i++) {
      (function (btn) {
        btn.onclick = function () {
          if (state.statPoints <= 0) return;
          var k = btn.getAttribute("data-stat");
          state.statPoints--;
          state.stats[k] += 2;
          if (k === "def") { state.maxHp += 5; state.hp = Math.min(state.maxHp, state.hp + 5); }
          if (k === "ksl") { state.maxMp += 3; state.mp = Math.min(state.maxMp, state.mp + 3); }
          AUDIO.sfxItem();
          updateStatusHUD();
          saveGame(true);
          openProfileModal();
        };
      })(plusBtns[i]);
    }
    document.getElementById("profOpenBag").onclick = function () { AUDIO.sfxUi(); openBagModal("all"); };
    document.getElementById("mClose").onclick = closeModal;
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
      grantItem("notebook", "Nakuha: Kuwaderno ng Baybayin (nasa Bag)!");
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
    var el = document.getElementById("speechBubble");
    var full = state.speech.lines[state.speech.idx] || "";
    if (state.speech.shown >= full.length) {
      if (el) el.classList.remove("typing");
      return;
    }
    if (el) el.classList.add("typing");
    state.speech.typeAccum += dt * 42;
    var nextShown = Math.min(full.length, Math.floor(state.speech.typeAccum));
    if (nextShown > state.speech.shown) {
      var ch = full.charAt(nextShown - 1);
      state.speech.shown = nextShown;
      document.getElementById("sbText").textContent = full.slice(0, nextShown);
      if (ch !== " " && ch !== "." && ch !== ",") {
        state.speech.blipCount++;
        if (state.speech.blipCount % 3 === 1) AUDIO.sfxBlip(state.speech.pitch);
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
  // TINDANG LUZ MERIENDA SHOP (Stores purchased items directly into Bag!)
  // =========================================================================
  function openMeriendaShop() {
    var rows = "";
    for (var i = 0; i < SHOP_MENU.length; i++) {
      var it = SHOP_MENU[i];
      var canAfford = state.barya >= it.price;
      var owned = state.bag[it.id] || 0;
      rows +=
        '<div class="shop-item">' +
        '  <div class="inv-icon"><img src="' + it.img + '" alt="' + it.name + '" /></div>' +
        '  <div class="shop-item-info">' +
        '    <div class="shop-item-name">' + it.name + (owned > 0 ? ' <span class="inv-qty">(Bag: ' + owned + ')</span>' : '') + '</div>' +
        '    <div class="shop-item-desc">' + it.desc + '</div>' +
        '  </div>' +
        '  <button class="shop-buy-btn" data-shop="' + it.id + '"' + (canAfford ? '' : ' disabled') + '>Bili ₱' + it.price + '</button>' +
        '</div>';
    }
    openModal(
      '<h3 class="modal-title">' + uiImg("shop", "md") + '<span>Tindang Luz · Merienda</span></h3>' +
      '<div class="shop-wallet">' + uiImg("barya", "sm") + '<span>Barya mo: <b>₱' + state.barya + '</b> · Mapupunta sa Bag</span></div>' +
      '<div class="shop-list">' + rows + '</div>' +
      '<div class="modal-actions">' +
      '  <button class="menu-btn with-ico" id="shopGoBag">' + uiImg("bag", "sm") + '<span>Buksan ang Bag</span></button>' +
      '  <button class="menu-btn" id="mClose">Isara ang Tindahan</button>' +
      '</div>'
    );
    var btns = document.querySelectorAll(".shop-buy-btn");
    for (var b = 0; b < btns.length; b++) {
      (function (btn) {
        btn.onclick = function () { buyMerienda(btn.getAttribute("data-shop")); };
      })(btns[b]);
    }
    document.getElementById("shopGoBag").onclick = function () { AUDIO.sfxUi(); openBagModal("merienda"); };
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
    state.bag[id] = (state.bag[id] || 0) + 1;
    AUDIO.sfxBuy();
    showToast("Nabili: " + it.name + " (nasa Bag mo na!)");
    updateStatusHUD();
    saveGame(true);
    openMeriendaShop();
  }

  // =========================================================================
  // CHAPTER 1 & CHAPTER 2 CUTSCENES (CANON SIBLINGS!)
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
    state.kislapWaves.push({ x: 620, y: 345, r: 12, maxR: 260, life: 1.4, maxLife: 1.4, thick: 6, rays: true });
    for (var i = 0; i < 36; i++) {
      var a = (Math.PI * 2 * i) / 36;
      var sp = 60 + Math.random() * 140;
      state.particles.push({
        kind: i % 2 === 0 ? "star" : "spark", x: 620, y: 345,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        size: 5, life: 1.1 + Math.random() * 0.7, maxLife: 1.8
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
    state.kislapWaves.push({ x: 1214, y: 297, r: 12, maxR: 270, life: 1.5, maxLife: 1.5, thick: 6, rays: true });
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

    var isLakan = state.hero === "lakan";
    var compName = isLakan ? "Tala" : "Lakan";
    var heroName = HERO_META[state.hero].name;
    var compPKey = isLakan ? "talaPortrait" : "lakanPortrait";
    var heroPKey = isLakan ? "lakanPortrait" : "talaPortrait";
    var compPitch = isLakan ? 540 : 360;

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
        var compLines = isLakan
          ? [
              "Kuya Lakan! Nakita ko mula sa Dapithapon ang tatlong sinag ng Baybayin!",
              "Totoo nga ang kuwento ni Lola... nagbukas ang sinaunang lagusan sa gitna ng Balete!"
            ]
          : [
              "Tala, bunso! Nakita ko mula sa Dapithapon ang tatlong sinag ng Baybayin!",
              "Ang galing mo talaga—nagbukas na ang sinaunang lagusan sa gitna ng Balete!"
            ];
        var heroLines = isLakan
          ? ["Huwag kang bibitaw, Tala. Dito ka lang sa tabi ni Kuya—sabay nating tuklasin ang Lubog na Riles ng Diwata!"]
          : ["Tara na, Kuya Lakan! Sabay nating alamin kung ano ang naghihintay sa Lubog na Riles ng Diwata!"];
        openSpeech(
          compName, compLines, cs.companion.x, cs.companion.y - 84, compPitch,
          function () {
            openSpeech(
              heroName, heroLines, state.player.x, state.player.y - 84, HERO_META[state.hero].voicePitch,
              function () {
                cs.phase = 3;
                if (!state.finalePlayed) {
                  state.finalePlayed = true;
                  gainXP(80);
                }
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
            "Salamat sa inyong magkapatid, Lakan at Tala. Napawi ninyo ang mga ligaw na Alipato at muling umilaw ang Lubog na Riles.",
            "Tanggapin ninyo ang Agimat ng Hiraya—nawa'y maging gabay ito sa inyong paglalakbay!"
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
              gainXP(120);
            }
            var endLine = isLakan
              ? ["Ang liwanag ng kristal! Nagawa natin, Kuya Lakan! Uwi muna tayo sa Dapithapon o maglibot pa rito!"]
              : ["Ang husay ng bunso ko! Nagawa natin, Tala! Uwi muna tayo sa Dapithapon o maglibot pa rito!"];
            openSpeech(
              compName, endLine, cs.companion.x, cs.companion.y - 84, compPitch,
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
      sub.innerHTML = "Nagtagpo ang liwanag ng Hangin, Liwanag, at Alaala sa sinaunang Balete. <b>Bukas na ang lagusan para kina Kuya Lakan at Tala patungong Kabanata 2!</b>";
      ch2Btn.style.display = "inline-block";
    } else {
      kick.textContent = "WAKAS NG KABANATA 2";
      title.textContent = "Lubog na Riles ng Diwata";
      sub.innerHTML = "Napawi ninyong magkapatid ang mga Alipato Wisp at natanggap ang <b>Agimat ng Hiraya (+20 Max HP, +10 Max MP)</b>. Maraming salamat sa paglalaro ng HIRAYA!";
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
      state.particles = HD2D.seedParticles(mapId, state.timePhase);
      state.projectiles = [];
      state.attackSlashes = [];
      state.kislapRunes = [];
      spawnEnemiesForMap(mapId);
      AUDIO.setZone(mapId);
      AUDIO.setTimePhase(state.timePhase);
      renderer.updateCamera(state, 0.016, true);
      updateStatusHUD();
      saveGame(true);

      setTimeout(function () {
        fade.classList.remove("show");
        state.transitioning = false;
        if (!chapterBanner) {
          var p = HD2D.getTimeProfile(state.timePhase);
          showZoneBanner("ARAW " + state.dayCount + " · " + p.label.toUpperCase(), MAPS[mapId].name);
        }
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
    } else if (h.type === "bed") {
      AUDIO.sfxUi();
      openSleepModal();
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
          gainXP(40, "Sumindi ang mga parol sa buong riles! (+40 XP)");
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
  // HIGH-VFX EXTENDED 3-HIT ATTACK COMBO & TRAVELING WAVE PROJECTILES
  // =========================================================================
  function damageEnemy(en, rawDmg, forceCrit, kbForce, srcX, srcY) {
    if (!en.alive) return;
    var eff = getEffectiveStats();
    var critChance = Math.min(0.45, 0.08 + eff.agi * 0.012);
    var isCrit = forceCrit || en.stunT > 0 || (Math.random() < critChance);
    var dmg = isCrit ? Math.round(rawDmg * 1.9) : Math.round(rawDmg);
    en.hp -= dmg;
    en.hitFlashT = 0.18;
    state.hitstopT = isCrit ? 0.042 : 0.024;
    var ka = Math.atan2(en.y - srcY, en.x - srcX);
    en.vx = Math.cos(ka) * (kbForce || 240);
    en.vy = Math.sin(ka) * ((kbForce || 240) * 0.58);
    AUDIO.sfxEnemyHit(isCrit);
    state.camera.shake = isCrit ? 4.8 : 2.6;
    addPopup(en.x, en.y - 68, isCrit ? ("CRIT -" + dmg + "!") : ("-" + dmg), isCrit ? "#ffe870" : "#ff9b85", isCrit);

    // High-VFX burst sparks & cross-star glints on hit
    for (var s = 0; s < (isCrit ? 16 : 10); s++) {
      var sa = Math.random() * 6.28;
      var sp = 55 + Math.random() * 125;
      state.particles.push({
        kind: (isCrit && s % 2 === 0) ? "star" : "ember",
        x: en.x, y: en.y - 34,
        vx: Math.cos(sa) * sp, vy: Math.sin(sa) * sp,
        size: isCrit ? 5.5 : 4,
        life: 0.45 + Math.random() * 0.25, maxLife: 0.7
      });
    }

    if (en.hp <= 0) {
      en.alive = false;
      en.dissolveT = 0.58;
      state.records.wispsDefeated++;
      var midnightBonus = state.timePhase === "midnight";
      var coinDrop = midnightBonus ? 12 : 8;
      var xpDrop = midnightBonus ? 50 : 35;
      state.barya += coinDrop;
      AUDIO.sfxEnemyPurify();
      addPopup(en.x, en.y - 90, "+₱" + coinDrop + (midnightBonus ? " (Midnight!)" : " Barya!"), "#ffe870", true);
      gainXP(xpDrop);
      var rem = state.enemies.filter(function (x) { return x.alive; }).length;
      if (rem === 0) {
        showToast("Napawi na lahat ng Alipato Wisp!");
      }
    }
  }

  function triggerAttack() {
    if (state.mode !== "play" || state.transitioning || state.paused || state.inspecting || state.speech || state.cutscene.active) return;
    if (state.player.attackCd > 0) return;

    // 3-Hit Combo Progression
    if (state.player.comboResetT > 0) {
      state.player.comboStep = (state.player.comboStep % 3) + 1;
    } else {
      state.player.comboStep = 1;
    }
    var step = state.player.comboStep;
    state.player.comboResetT = 0.9;
    state.player.attackT = step === 3 ? 0.30 : 0.22;
    state.player.attackCd = step === 3 ? 0.36 : 0.24;

    var isTala = state.hero === "tala";
    var powered = state.buffs.powerT > 0 || state.weaponTier >= 2;
    var eff = getEffectiveStats();
    AUDIO.sfxAttackCombo(step, isTala);

    var dirX = state.player.dir === 1 ? -1 : state.player.dir === 2 ? 1 : 0;
    var dirY = state.player.dir === 3 ? -1 : state.player.dir === 0 ? 1 : 0;
    var baseAng = state.player.dir === 0 ? Math.PI * 0.5 : state.player.dir === 1 ? Math.PI : state.player.dir === 2 ? 0 : -Math.PI * 0.5;

    // Extended reach scales with combo step & weapon tier!
    var reachR = 54 + step * 11 + (state.weaponTier - 1) * 12 + (state.buffs.powerT > 0 ? 12 : 0);
    state.attackSlashes.push({
      x: state.player.x + dirX * 14,
      y: state.player.y - 36 + dirY * 10,
      r: reachR,
      angle: baseAng,
      reverse: step === 2,
      width: (step === 3 ? 22 : 16) + (state.weaponTier - 1) * 3,
      isTala: isTala,
      powered: powered,
      life: step === 3 ? 0.28 : 0.20,
      maxLife: step === 3 ? 0.28 : 0.20
    });

    // High-VFX slash sparks along the arc
    for (var sp = 0; sp < (step === 3 ? 16 : 9); sp++) {
      var a = baseAng + (Math.random() - 0.5) * 1.9;
      var sr = reachR * (0.7 + Math.random() * 0.45);
      state.particles.push({
        kind: (sp % 3 === 0) ? "star" : "slash_spark",
        x: state.player.x + Math.cos(a) * sr,
        y: state.player.y - 36 + Math.sin(a) * sr * 0.72,
        vx: Math.cos(a) * (70 + Math.random() * 75),
        vy: Math.sin(a) * (50 + Math.random() * 55),
        size: step === 3 ? 5 : 3.5,
        color: isTala ? "rgba(255, 236, 130, ALPHA)" : (powered ? "rgba(255, 212, 108, ALPHA)" : "rgba(135, 250, 240, ALPHA)"),
        life: 0.32 + Math.random() * 0.18,
        maxLife: 0.5
      });
    }

    // Extended melee hit check (generous extended hitbox!)
    var hitCx = state.player.x + dirX * (reachR * 0.65);
    var hitCy = state.player.y - 26 + dirY * (reachR * 0.55);
    var baseDmg = Math.round(eff.atk * (step === 3 ? 2.0 : step === 2 ? 1.55 : 1.35));

    for (var i = 0; i < state.enemies.length; i++) {
      var en = state.enemies[i];
      if (!en.alive) continue;
      if (Math.hypot(en.x - hitCx, (en.y - 24) - hitCy) <= reachR + 42) {
        damageEnemy(en, baseDmg, false, step === 3 ? 310 : 230, state.player.x, state.player.y);
      }
    }

    // COMBO 3 EXTENDED FINISHER: Launch Traveling Energy Crescent / Parol Starbeam Projectile!
    if (step === 3) {
      state.camera.shake = Math.max(state.camera.shake, 3.4);
      var projSpeed = 420 + (state.weaponTier - 1) * 45;
      state.projectiles.push({
        x: state.player.x + dirX * 26,
        y: state.player.y - 34 + dirY * 18,
        vx: dirX * projSpeed,
        vy: dirY * projSpeed,
        r: 28 + (state.weaponTier - 1) * 6,
        dmg: Math.round(eff.atk * 1.9),
        isTala: isTala,
        powered: powered,
        hitIds: {},
        life: 0.58 + (state.weaponTier - 1) * 0.10,
        maxLife: 0.58 + (state.weaponTier - 1) * 0.10
      });
    }
  }

  function updateProjectiles(dt) {
    for (var i = state.projectiles.length - 1; i >= 0; i--) {
      var pr = state.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      // Sparkling trail behind extended projectile
      if (Math.random() < 0.75) {
        state.particles.push({
          kind: Math.random() < 0.45 ? "star" : "slash_spark",
          x: pr.x + (Math.random() - 0.5) * 16,
          y: pr.y + (Math.random() - 0.5) * 14,
          vx: -pr.vx * 0.12 + (Math.random() - 0.5) * 35,
          vy: -pr.vy * 0.12 + (Math.random() - 0.5) * 35,
          size: 4.5,
          color: pr.isTala ? "rgba(255, 240, 145, ALPHA)" : "rgba(130, 255, 242, ALPHA)",
          life: 0.3, maxLife: 0.3
        });
      }

      // Hit check against Alipato Wisps (piercing wave hits each enemy once!)
      for (var j = 0; j < state.enemies.length; j++) {
        var en = state.enemies[j];
        if (!en.alive || pr.hitIds[en.id]) continue;
        if (Math.hypot(en.x - pr.x, (en.y - 28) - pr.y) <= pr.r + 34) {
          pr.hitIds[en.id] = true;
          damageEnemy(en, pr.dmg, false, 300, pr.x, pr.y);
        }
      }

      if (pr.life <= 0) state.projectiles.splice(i, 1);
    }
  }

  // =========================================================================
  // HIGH-VFX KISLAP CAST (Gathering Motes + Baybayin Rune Circle + Star Rays)
  // =========================================================================
  function triggerKislap() {
    if (state.mode !== "play" || state.transitioning || state.paused || state.inspecting || state.speech || state.cutscene.active) return;
    if (state.player.kislapT > 0.1) return;
    var mpCost = state.mapId === "diwata_station" ? 8 : 0;
    if (state.mp < mpCost) {
      showToast("Kulang ang MP! Maghintay sandali o uminom ng Kapeng Barako sa Bag.");
      return;
    }
    state.mp = Math.max(0, state.mp - mpCost);
    updateStatusHUD();

    state.player.kislapT = 0.68;
    state.player.kislapBurstDone = false;
    AUDIO.sfxKislapCharge();

    var ox = state.player.x, oy = state.player.y - 36;
    var powered = state.buffs.powerT > 0 || state.weaponTier >= 2 || state.items.agimat;
    // Phase 1: Inward gathering spiral motes + Baybayin floor sigil opens!
    state.kislapRunes.push({
      x: ox, y: state.player.y - 4,
      r: powered ? 102 : 78,
      rot: Math.random() * 6.28,
      powered: powered,
      life: 0.92, maxLife: 0.92
    });
    for (var g = 0; g < 16; g++) {
      var ga = (Math.PI * 2 * g) / 16;
      var gr = 68 + Math.random() * 35;
      state.particles.push({
        kind: "gather",
        x: ox + Math.cos(ga) * gr,
        y: oy + Math.sin(ga) * gr * 0.65,
        tx: ox, ty: oy,
        color: powered ? "rgba(155, 255, 240, 0.95)" : "rgba(255, 246, 175, 0.95)",
        life: 0.16, maxLife: 0.16
      });
    }
  }

  function executeKislapBurst() {
    var ox = state.player.x, oy = state.player.y - 38;
    var eff = getEffectiveStats();
    var powered = state.buffs.powerT > 0 || state.weaponTier >= 2 || state.items.agimat;
    var radius = 178 + (eff.ksl - 10) * 4 + (state.weaponTier - 1) * 18 + (state.buffs.powerT > 0 ? 35 : 0);

    AUDIO.sfxKislapBurst(powered);
    state.camera.shake = powered ? 5.2 : 3.8;

    // Multi-layered High-Quality Kislap Waves + Celestial Rays
    state.kislapWaves.push({
      x: ox, y: oy, r: 12, maxR: radius, life: 0.72, maxLife: 0.72, thick: 6.5, rays: true,
      color: "rgba(255, 232, 128, 0.42)", rimColor: "rgba(255, 250, 200, ALPHA)"
    });
    state.kislapWaves.push({
      x: ox, y: oy, r: 6, maxR: radius * 0.72, life: 0.52, maxLife: 0.52, thick: 3.5, rays: false,
      color: "rgba(120, 250, 238, 0.34)", rimColor: "rgba(175, 255, 248, ALPHA)"
    });
    if (powered) {
      state.kislapWaves.push({
        x: ox, y: oy, r: 18, maxR: radius * 1.15, life: 0.86, maxLife: 0.86, thick: 4.0, rays: false,
        color: "rgba(255, 204, 88, 0.25)", rimColor: "rgba(255, 224, 130, ALPHA)"
      });
    }

    // 32 radial golden sparks + twinkling cross-star glints
    for (var i = 0; i < 32; i++) {
      var a = (Math.PI * 2 * i) / 32 + Math.random() * 0.18;
      var sp = 85 + Math.random() * 145;
      state.particles.push({
        kind: (i % 3 === 0) ? "star" : "spark",
        x: ox, y: oy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75,
        size: (i % 3 === 0) ? 6.5 : 4,
        color: (powered && i % 4 === 0) ? "rgba(145, 255, 244, ALPHA)" : "rgba(255, 244, 165, ALPHA)",
        life: 0.62 + Math.random() * 0.4, maxLife: 1.02
      });
    }

    // Stun & push back Alipato Wisps in Chapter 2
    if (state.enemies.length) {
      var stunnedAny = false;
      var kslDmg = Math.round(eff.ksl * (powered ? 1.5 : 1.05));
      var stunDur = 3.2 + (eff.ksl - 10) * 0.12 + (powered ? 1.0 : 0);
      for (var ei = 0; ei < state.enemies.length; ei++) {
        var en = state.enemies[ei];
        if (!en.alive) continue;
        if (Math.hypot(en.x - state.player.x, en.y - state.player.y) <= radius) {
          stunnedAny = true;
          en.stunT = stunDur;
          en.state = "patrol";
          addPopup(en.x, en.y - 84, "HILO!", "#fff099", true);
          damageEnemy(en, kslDmg, false, 290, state.player.x, state.player.y);
        }
      }
      if (stunnedAny) AUDIO.sfxEnemyStun();
    }

    // Ordered Baybayin Stones Puzzle in Balete (I -> II -> III)
    if (state.mapId === "balete") {
      var nextIdx = getNextStoneIdx();
      if (nextIdx === -1) return;
      var closestUnlit = null, closestDist = 175;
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
          state.kislapWaves.push({ x: closestUnlit.x, y: closestUnlit.y, r: 8, maxR: 155, life: 0.95, maxLife: 0.95, thick: 5, rays: true });
          AUDIO.sfxStoneAwake(closestUnlit.idx);
          var count = state.stones.filter(Boolean).length;
          gainXP(30, "" + closestUnlit.name + " (" + closestUnlit.roman + ") nagising! (" + count + "/3)");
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
    var eff = getEffectiveStats();
    for (var i = 0; i < state.enemies.length; i++) {
      var en = state.enemies[i];
      if (!en.alive) {
        if (en.dissolveT > 0) en.dissolveT = Math.max(0, en.dissolveT - dt);
        continue;
      }
      if (en.hitFlashT > 0) en.hitFlashT = Math.max(0, en.hitFlashT - dt);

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
        if (en.stateT <= 0) { en.state = "recover"; en.stateT = 0.85; }
      } else if (en.state === "recover") {
        en.stateT -= dt;
        if (en.stateT <= 0) en.state = "patrol";
      }

      if (dist < 42 && state.player.hurtInvulnT <= 0) {
        state.player.hurtInvulnT = 1.1;
        var taken = Math.max(4, Math.round(16 - eff.def * 0.45));
        state.hp = Math.max(0, state.hp - taken);
        AUDIO.sfxPlayerHurt();
        state.camera.shake = 5.0;
        addPopup(state.player.x, state.player.y - 72, "-" + taken + " HP", "#ff6b6b", true);
        if (state.hp <= 0) {
          state.hp = Math.round(state.maxHp * 0.65);
          state.mp = state.maxMp;
          state.player.x = 195;
          state.player.y = 412;
          state.route = [];
          showToast("Ibinalik ka ng liwanag ng Balete! Gamitin ang Bag o Kislap (✦)!");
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
      if (document.getElementById("modalOverlay").classList.contains("show")) closeModal();
      else if (state.inspecting) closeRoomInspect();
      else if (state.speech) advanceSpeech();
      else if (!state.cutscene.active) openPauseModal();
    } else if (k === "b" || k === "i") {
      if (!state.cutscene.active && !state.speech && !state.inspecting) {
        AUDIO.sfxUi();
        openBagModal("all");
      }
    } else if (k === "p") {
      if (!state.cutscene.active && !state.speech && !state.inspecting) {
        AUDIO.sfxUi();
        openProfileModal();
      }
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
    joyZone.classList.toggle("sprinting", joy.mag > 0.72);
    if (joy.mag > 0.14) {
      state.route = [];
      state.routeTargetInteract = null;
      state.tapMarker = null;
    }
  }
  function resetJoy() {
    joy.active = false; joy.id = null; joy.dx = 0; joy.dy = 0; joy.mag = 0;
    joyKnob.style.transform = "translate(0px, 0px)";
    joyZone.classList.remove("sprinting");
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
  document.getElementById("btnBag").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.ensure(); AUDIO.sfxUi(); openBagModal("all");
  });
  document.getElementById("btnProfile").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.ensure(); AUDIO.sfxUi(); openProfileModal();
  });
  document.getElementById("statusCardBtn").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.ensure(); AUDIO.sfxUi(); openProfileModal();
  });
  document.getElementById("timeBadge").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.sfxUi();
    showToast("Matulog sa Papag sa Silid-Tulugan para laktawan ang oras o araw!");
  });
  document.getElementById("questPill").addEventListener("click", function (e) {
    e.stopPropagation(); AUDIO.sfxUi();
    var qp = document.getElementById("questPill");
    var collapsed = qp.classList.toggle("collapsed");
    var arr = document.getElementById("questToggleArrow");
    if (arr) arr.textContent = collapsed ? "▸" : "▾";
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

  var buffTickAccum = 0;

  function updateGameplay(dt) {
    if (state.paused || state.transitioning || state.orientationLocked) return;
    if (state.cutscene.active) { updateCutscene(dt); return; }

    // Brief crunchy hitstop freeze on heavy hits
    if (state.hitstopT > 0) {
      state.hitstopT = Math.max(0, state.hitstopT - dt);
      renderer.updateCamera(state, dt, false);
      return;
    }

    if (state.dogHappyT > 0) state.dogHappyT = Math.max(0, state.dogHappyT - dt);
    if (state.player.attackT > 0) state.player.attackT = Math.max(0, state.player.attackT - dt);
    if (state.player.attackCd > 0) state.player.attackCd = Math.max(0, state.player.attackCd - dt);
    if (state.player.comboResetT > 0) {
      state.player.comboResetT = Math.max(0, state.player.comboResetT - dt);
      if (state.player.comboResetT <= 0) state.player.comboStep = 0;
    }
    if (state.player.hurtInvulnT > 0) state.player.hurtInvulnT = Math.max(0, state.player.hurtInvulnT - dt);

    // Smooth Day -> Dusk -> Night -> Midnight Progression
    if (!state.inspecting && !state.speech) {
      state.timeProgress += dt;
      if (state.timeProgress >= PHASE_DURATION) {
        state.timeProgress = 0;
        var pIdx = TIME_PHASES.indexOf(state.timePhase);
        var nextP = (pIdx + 1) % TIME_PHASES.length;
        var nextD = nextP === 0 ? state.dayCount + 1 : state.dayCount;
        if (nextP === 0) state.collectedCoins = {};
        setTimeOfDay(TIME_PHASES[nextP], nextD, false);
      }
    }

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
      if (!state.player.kislapBurstDone && state.player.kislapT <= 0.55) {
        state.player.kislapBurstDone = true;
        executeKislapBurst();
      }
    }

    var i, w, pop, sl, rn;
    for (i = state.kislapWaves.length - 1; i >= 0; i--) {
      w = state.kislapWaves[i];
      w.life -= dt;
      w.r = w.maxR * (1 - Math.max(0, w.life / w.maxLife));
      if (w.life <= 0) state.kislapWaves.splice(i, 1);
    }
    for (i = state.kislapRunes.length - 1; i >= 0; i--) {
      rn = state.kislapRunes[i];
      rn.life -= dt;
      rn.rot += dt * 1.9;
      if (rn.life <= 0) state.kislapRunes.splice(i, 1);
    }
    for (i = state.attackSlashes.length - 1; i >= 0; i--) {
      sl = state.attackSlashes[i];
      sl.life -= dt;
      if (sl.life <= 0) state.attackSlashes.splice(i, 1);
    }
    for (i = state.popups.length - 1; i >= 0; i--) {
      pop = state.popups[i];
      pop.y += pop.vy * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    updateProjectiles(dt);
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

    var eff = getEffectiveStats();
    var agiBonus = 1 + Math.max(0, eff.agi - 10) * 0.015;
    var speedMult = (state.buffs.speedT > 0 ? 1.28 : 1.0) * agiBonus;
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

    var m = MAPS[state.mapId];
    if (m.coins && m.coins.length) {
      for (i = 0; i < m.coins.length; i++) {
        var c = m.coins[i];
        if (state.collectedCoins[c.id]) continue;
        if (Math.hypot(state.player.x - c.x, state.player.y - c.y) < 38) {
          state.collectedCoins[c.id] = true;
          state.barya += c.val;
          state.records.coinsFound++;
          AUDIO.sfxCoin();
          addPopup(c.x, c.y - 24, "+₱" + c.val + " Barya!", "#ffe870", false);
          updateStatusHUD();
          saveGame(true);
        }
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

    // Update live HUD micro-indicators (Time bar, Combo Pips, Kislap cast glow)
    var tpfEl = document.getElementById("timeProgFill");
    if (tpfEl) tpfEl.style.width = Math.min(100, (state.timeProgress / PHASE_DURATION) * 100).toFixed(1) + "%";
    var cStep = state.player.comboResetT > 0 ? state.player.comboStep : 0;
    var cp1 = document.getElementById("cp1"), cp2 = document.getElementById("cp2"), cp3 = document.getElementById("cp3");
    if (cp1) cp1.classList.toggle("lit", cStep >= 1);
    if (cp2) cp2.classList.toggle("lit", cStep >= 2);
    if (cp3) cp3.classList.toggle("lit", cStep >= 3);
    var bkEl = document.getElementById("btnKislap");
    if (bkEl) bkEl.classList.toggle("casting", state.player.kislapT > 0);

    var near = findNearestHotspot(108);
    var promptEl = document.getElementById("interactPrompt");
    var btnInt = document.getElementById("btnInteract");
    var intMed = document.getElementById("btnIntMedallion");
    var intFrame = document.getElementById("btnIntFrame");
    var intCtxImg = document.getElementById("btnIntCtxImg");
    var intLbl = document.getElementById("btnIntLbl");
    var vs = renderer.getViewSize();
    if (near) {
      var lbl = near.label;
      var ctxWord = "Suriin", medallion = UI_ICONS.inspect, badgeImg = null;
      if (near.isCompanion) {
        lbl = "Usap: " + (state.hero === "lakan" ? "Tala (Bunso)" : "Kuya Lakan");
        ctxWord = "Usap"; medallion = UI_ICONS.talk;
      } else if (near.id === "balete_tree" && state.finalePlayed) {
        lbl = "Pumasok sa Lagusan (Kabanata 2)";
        ctxWord = "Portal"; medallion = UI_ICONS.kislap;
      } else if (near.type === "bed") {
        ctxWord = "Tulog"; badgeImg = UI_ICONS.bed;
      } else if (near.type === "exit") {
        ctxWord = near.id === "tindang_luz_door" ? "Pasok" : "Labas"; badgeImg = UI_ICONS.door;
      } else if (near.id === "bantay_dog") {
        ctxWord = "Himas"; badgeImg = UI_ICONS.paw;
      } else if (near.id === "luz_counter") {
        ctxWord = "Bili"; badgeImg = UI_ICONS.shop;
      } else if (near.type === "talk") {
        ctxWord = "Usap"; medallion = UI_ICONS.talk;
      }
      document.getElementById("promptLabel").textContent = lbl;
      var sp = renderer.worldToScreen(state, near.x, near.y - 54);
      promptEl.style.display = "block";
      promptEl.style.left = Math.max(12, Math.min(vs.w - 220, sp.x - 66)) + "px";
      promptEl.style.top = Math.max(58, Math.min(vs.h - 96, sp.y)) + "px";
      btnInt.classList.add("ready");
      if (badgeImg && intFrame && intCtxImg && intMed) {
        intMed.style.visibility = "hidden";
        intFrame.style.display = "flex";
        intCtxImg.src = badgeImg;
      } else if (intFrame && intMed) {
        intFrame.style.display = "none";
        intMed.style.visibility = "visible";
        intMed.src = medallion;
      }
      if (intLbl) intLbl.textContent = ctxWord;
    } else {
      promptEl.style.display = "none";
      btnInt.classList.remove("ready");
      if (intFrame) intFrame.style.display = "none";
      if (intMed) { intMed.style.visibility = "visible"; intMed.src = UI_ICONS.inspect; }
      if (intLbl) intLbl.textContent = "Suriin";
    }
  }

  function updateCharSelectUI() {
    var meta = HERO_META[state.hero];
    document.getElementById("csName").textContent = meta.name;
    document.getElementById("csRole").textContent = meta.role;
    document.getElementById("csDesc").textContent = meta.desc;
    var wt = document.getElementById("csWeaponTag");
    var wi = document.getElementById("csWeaponIcon");
    if (wi) wi.src = state.hero === "lakan" ? UI_ICONS.tungkod : UI_ICONS.parol;
    if (wt) wt.textContent = meta.weaponName;
    var bs = meta.baseStats;
    var bAtk = document.getElementById("csBarAtk"), bKsl = document.getElementById("csBarKsl");
    var bAgi = document.getElementById("csBarAgi"), bDef = document.getElementById("csBarDef");
    if (bAtk) bAtk.style.width = Math.min(100, Math.round((bs.atk / 18) * 100)) + "%";
    if (bKsl) bKsl.style.width = Math.min(100, Math.round((bs.ksl / 18) * 100)) + "%";
    if (bAgi) bAgi.style.width = Math.min(100, Math.round((bs.agi / 18) * 100)) + "%";
    if (bDef) bDef.style.width = Math.min(100, Math.round((bs.def / 18) * 100)) + "%";
    var cards = document.querySelectorAll(".roster-card");
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle("selected", cards[i].getAttribute("data-hero") === state.hero);
    }
  }

  function openModal(html) {
    state.paused = true;
    var box = document.getElementById("modalContent");
    box.innerHTML = '<button class="modal-close-x" id="modalTopX" type="button" aria-label="Isara">✕</button>' + html;
    var tx = document.getElementById("modalTopX");
    if (tx) tx.onclick = function () { AUDIO.sfxUi(); closeModal(); };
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
      '<h3 class="modal-title">' + uiImg("notebook", "md") + '<span>Kuwaderno ng Baybayin</span></h3>' +
      '<div class="clue-box">' +
      '<i>"Mga apo kong Lakan at Tala — upang mabuksan ang sinaunang lagusan ng Balete, gisingin ang tatlong bato gamit ang Kislap sa wastong ayos:"</i>' +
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
      var orient = window.HirayaOrientation;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (orient) {
          orient.tryLockLandscape(true, function (status) {
            if (status === "locked") {
              showToast("Fullscreen at naka-lock sa Landscape!");
            } else if (status === "unsupported") {
              showToast("Fullscreen bukas. I-ikot ang phone sa Landscape (manual lock sa iOS/Safari).");
            }
          });
        } else if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(function () { showToast("Hindi suportado ang fullscreen sa browser na ito."); });
        } else {
          showToast("Hindi suportado ang fullscreen sa browser na ito.");
        }
      } else {
        if (orient) orient.unlockOrientation();
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    } catch (e) {
      showToast("Hindi suportado ang fullscreen sa browser na ito.");
    }
  }

  function openSettingsModal() {
    var installRow = deferredInstallPrompt
      ? '<div class="setting-row"><span>Mobile App (Offline PWA)</span><button class="toggle-pill" id="mInstall">I-install</button></div>'
      : '<div class="setting-row"><span>Mobile App (PWA)</span><span style="font-size:11px;color:#b8d7d0;">Add to Home Screen</span></div>';
    openModal(
      '<h3 class="modal-title">' + uiImg("gear", "md") + '<span>Mga Setting</span></h3>' +
      '<div class="setting-row"><span>Tunog at Musika</span><button class="toggle-pill" id="mSound">' + (AUDIO.isEnabled() ? "ON" : "OFF") + '</button></div>' +
      '<div class="setting-row"><span>Fullscreen</span><button class="toggle-pill" id="mFs">' + ((document.fullscreenElement || document.webkitFullscreenElement) ? "Lumabas" : "Buksan") + '</button></div>' +
      '<div class="setting-row"><span>Landscape Lock</span><button class="toggle-pill" id="mOrientLock">' + ((window.HirayaOrientation && window.HirayaOrientation.isOsLockActive()) ? "Naka-lock" : "I-lock") + '</button></div>' +
      installRow +
      '<div class="setting-row"><span>Grayscale Value Check (Art QA)</span><button class="toggle-pill" id="mGray">' + (state.grayscale ? "ON" : "OFF") + '</button></div>' +
      '<div class="setting-row"><span>Collision & Occlusion Overlay (F3)</span><button class="toggle-pill" id="mDbg">' + (state.debugOverlay ? "ON" : "OFF") + '</button></div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mSound").onclick = function () {
      AUDIO.setEnabled(!AUDIO.isEnabled());
      var _si = document.getElementById("soundToggleImg"); if (_si) _si.src = AUDIO.isEnabled() ? UI_ICONS.soundOn : UI_ICONS.soundOff;
      syncTitleBgmPill();
      openSettingsModal();
    };
    document.getElementById("mFs").onclick = function () { toggleFullscreen(); closeModal(); };
    var ol = document.getElementById("mOrientLock");
    if (ol) {
      ol.onclick = function () {
        if (window.HirayaOrientation) {
          window.HirayaOrientation.tryLockLandscape(true, function (status) {
            if (status === "locked") showToast("Naka-lock na sa Landscape ang device!");
            else if (status === "unsupported") showToast("Hindi suportado ng browser ang auto-lock; i-ikot ang phone sa landscape.");
            else showToast("I-tap ang Fullscreen o i-ikot ang cellphone sa landscape.");
          });
        }
        closeModal();
      };
    }
    var inst = document.getElementById("mInstall");
    if (inst && deferredInstallPrompt) {
      inst.onclick = function () { deferredInstallPrompt.prompt(); deferredInstallPrompt = null; closeModal(); };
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
      '<h3 class="modal-title">' + uiImg("gear", "md") + '<span>Menu ng Laro</span></h3>' +
      '<div class="modal-actions">' +
      '<button class="menu-btn" id="pResume">Ipagpatuloy</button>' +
      '<button class="menu-btn with-ico" id="pBag">' + uiImg("bag", "sm") + '<span>Bag (' + getTotalBagCount() + ')</span></button>' +
      '<button class="menu-btn with-ico" id="pProfile">' + uiImg("profile", "sm") + '<span>Profile at Stats (Lv.' + state.level + ')</span></button>' +
      '<button class="menu-btn" id="pSave">I-save ang Laro</button>' +
      '<button class="menu-btn with-ico" id="pSettings">' + uiImg("gear", "sm") + '<span>Mga Setting & Art QA</span></button>' +
      '<button class="menu-btn" id="pTitle">Bumalik sa Main Menu</button>' +
      '</div>'
    );
    document.getElementById("pResume").onclick = closeModal;
    document.getElementById("pBag").onclick = function () { AUDIO.sfxUi(); openBagModal("all"); };
    document.getElementById("pProfile").onclick = function () { AUDIO.sfxUi(); openProfileModal(); };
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
      '<h3 class="modal-title">' + uiImg("agimat", "md") + '<span>Pasasalamat · HIRAYA</span></h3>' +
      '<p style="font-size:14px;line-height:1.55;color:#ece1c6;margin:0 0 10px;"><b>HIRAYA — Kabanata 1 & 2</b> (LOKI Studio · HIRAYA Studio) ay kuwento ng magkapatid na sina <b>Kuya Lakan</b> at <b>Tala</b>. May Bag &amp; Profile Stats system, High-VFX Kislap &amp; 3-Hit Extended Attack, at Day/Dusk/Night/Midnight cycle!</p>' +
      '<p style="font-size:13px;line-height:1.5;color:#b8d7d0;margin:0 0 12px;"><b>Mga Kontrol:</b><br/>• Mobile: Joystick, Tap-to-Walk, Atake (3-Hit), Kislap, Usap/Suriin, Bag, Profile<br/>• Desktop: WASD/Arrows (Shift=takbo), J=Atake, K/Space=Kislap, E=Suriin, B=Bag, P=Profile</p>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mClose").onclick = closeModal;
  }

  function openWorldModal() {
    openModal(
      '<h3 class="modal-title">' + uiImg("parol", "md") + '<span>Mundo ng Hiraya</span></h3>' +
      '<div class="clue-box"><b>Magkapatid: Kuya Lakan &amp; Tala</b><br/>Nakatira sina Kuya Lakan at bunsong kapatid niyang si Tala sa Silid-Tulugan. Puwedeng matulog sa kanilang papag anumang oras para laktawan ang Umaga, Dapithapon, Gabi, at Hatinggabi!</div>' +
      '<div class="clue-box"><b>Dapithapon &amp; Tindang Luz</b><br/>Pumasok sa Tindang Luz para bumili kay Aling Luz ng Pandesal, Taho, Halo-Halo, at Kapeng Barako na diretsong naiipon sa iyong Bag.</div>' +
      '<div class="clue-box"><b>Balete &amp; Lubog na Riles ng Diwata</b><br/>Gisingin ang tatlong batong Baybayin (I→II→III), pumasok sa Kabanata 2, at pawiin ang mga Alipato Wisp gamit ang High-VFX Kislap at 3-Hit Extended Attack!</div>' +
      '<div class="modal-actions"><button class="menu-btn" id="mClose">Isara</button></div>'
    );
    document.getElementById("mClose").onclick = closeModal;
  }

  function openExitScreen() {
    AUDIO.setEnabled(false);
    if (window.HirayaOrientation) window.HirayaOrientation.unlockOrientation();
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); } catch (e) {}
    openModal(
      '<h3 class="modal-title">' + uiImg("door", "md") + '<span>Salamat sa Paglalaro</span></h3>' +
      '<p style="font-size:14px;line-height:1.55;color:#ece1c6;margin:0 0 12px;">Naka-save ang progreso nina Kuya Lakan at Tala sa browser. Maaari ka nang bumalik anumang oras.</p>' +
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
    var ico = document.getElementById("titleBgmIcon");
    var lbl = document.getElementById("titleBgmLabel");
    if (ico) ico.src = on ? UI_ICONS.soundOn : UI_ICONS.soundOff;
    if (lbl) lbl.textContent = on ? "Ghibli BGM: ON" : "Ghibli BGM: OFF";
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
    var bs = HERO_META[state.hero].baseStats;
    state.mapId = "bedroom";
    state.player = {
      x: 783, y: 555, dir: 0, moving: false, running: false, animT: 0,
      stepAccum: 0, puffAccum: 0, kislapT: 0, kislapBurstDone: false,
      attackT: 0, attackCd: 0, comboStep: 0, comboResetT: 0, hurtInvulnT: 0
    };
    state.level = 1;
    state.xp = 0;
    state.xpNext = 100;
    state.statPoints = 1; // Start with 1 free Stat Point so player can immediately try Profile upgrades!
    state.stats = { atk: bs.atk, ksl: bs.ksl, agi: bs.agi, def: bs.def };
    state.weaponTier = 1;
    state.hp = 90; state.maxHp = 100;
    state.mp = 40; state.maxMp = 50;
    state.barya = 15;
    state.bag = { pandesal: 1, taho: 0, halohalo: 0, barako: 0 };
    state.collectedCoins = {};
    state.buffs = { speedT: 0, powerT: 0, mpRegenT: 0 };
    state.dayCount = 1;
    state.timePhase = "dusk";
    state.timeProgress = 0;
    state.records = { wispsDefeated: 0, coinsFound: 0, meriendaEaten: 0, daysSlept: 0 };
    state.stones = [false, false, false];
    state.baleteOpened = false;
    state.finalePlayed = false;
    state.ch2LeverPulled = false;
    state.ch2Cleared = false;
    state.freePandesalGiven = false;
    state.items = { notebook: false, transistor: false, agimat: false };
    state.talkedCompanion = false;
    state.talkedLuz = false;
    state.talkedKardo = false;
    state.enemies = [];
    state.popups = [];
    state.kislapWaves = [];
    state.kislapRunes = [];
    state.attackSlashes = [];
    state.projectiles = [];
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
    var _si = document.getElementById("soundToggleImg"); if (_si) _si.src = AUDIO.isEnabled() ? UI_ICONS.soundOn : UI_ICONS.soundOff;
    syncTitleBgmPill();
  };

  document.getElementById("btnPlay").onclick = function () {
    AUDIO.ensure(); AUDIO.sfxUi();
    if (window.HirayaOrientation && window.HirayaOrientation.canHardwareLock() && window.innerWidth <= 1024) { window.HirayaOrientation.tryLockLandscape(false); }
    document.getElementById("titleScreen").classList.remove("active");
    document.getElementById("charSelect").classList.add("active");
    state.mode = "select";
    updateCharSelectUI();
  };
  document.getElementById("btnContinue").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); if (window.HirayaOrientation && window.HirayaOrientation.canHardwareLock() && window.innerWidth <= 1024) { window.HirayaOrientation.tryLockLandscape(true); } continueSavedGame(); };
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
  document.getElementById("csStartBtn").onclick = function () { AUDIO.ensure(); AUDIO.sfxUi(); if (window.HirayaOrientation && window.HirayaOrientation.canHardwareLock() && window.innerWidth <= 1024) { window.HirayaOrientation.tryLockLandscape(true); } startNewGame(); };
  document.getElementById("btnPauseMenu").onclick = function () { AUDIO.sfxUi(); openPauseModal(); };
  document.getElementById("btnFsToggle").onclick = toggleFullscreen;
  document.getElementById("btnSoundToggle").onclick = function () {
    AUDIO.setEnabled(!AUDIO.isEnabled());
    var _si = document.getElementById("soundToggleImg"); if (_si) _si.src = AUDIO.isEnabled() ? UI_ICONS.soundOn : UI_ICONS.soundOff;
    syncTitleBgmPill();
  };
  var btnLockLs = document.getElementById("btnLockLandscape");
  if (btnLockLs) {
    btnLockLs.onclick = function (e) {
      e.stopPropagation();
      var msgEl = document.getElementById("lockStatusMsg");
      if (!window.HirayaOrientation) return;
      window.HirayaOrientation.tryLockLandscape(true, function (status) {
        if (!msgEl) return;
        if (status === "locked") {
          msgEl.textContent = "Naka-lock na sa Landscape! Naglo-load...";
        } else if (status === "unsupported") {
          msgEl.textContent = "Hindi suportado ng browser na ito (hal. iPhone/Safari) ang auto-lock. I-off ang Portrait Orientation Lock sa Control Center at i-ikot ang cellphone.";
        } else {
          msgEl.textContent = "Hindi pinayagan ng browser ang auto-rotate. Paki-ikot na lang nang mano-mano ang cellphone sa landscape.";
        }
      });
    };
  }

  if (window.HirayaOrientation) {
    state.orientationLocked = window.HirayaOrientation.isPortraitBlocked();
    window.HirayaOrientation.onChange(function (locked) {
      state.orientationLocked = locked;
      if (locked) {
        resetJoy();
        keys = {};
        var promptEl = document.getElementById("interactPrompt");
        if (promptEl) promptEl.style.display = "none";
      } else {
        setTimeout(function () {
          window.dispatchEvent(new Event("resize"));
          if (state.mode === "play") {
            renderer.updateCamera(state, 0.016, true);
          }
        }, 60);
      }
    });
  }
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
    if (!document.hidden && !state.orientationLocked) {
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
