/* HIRAYA v3 — Native-DPR Nearest-Neighbor Renderer with 2.5D Occlusion, Animated NPCs & Kislap Cast Staging */
(function () {
  "use strict";
  var MAP_W = 1344;
  var MAP_H = 756;
  var IMAGES = {};
  var occAlphaCache = {};

  function preloadAssets() {
    var manifest = window.HIRAYA_ASSET_MANIFEST || {};
    var keys = Object.keys(manifest);
    for (var i = 0; i < keys.length; i++) {
      (function (k, url) {
        var im = new Image();
        im.decoding = "async";
        im.onload = function () { IMAGES[k] = im; };
        im.src = url;
      })(keys[i], manifest[keys[i]]);
    }
  }

  function getAsset(key) {
    var im = IMAGES[key];
    return (im && im.complete && im.naturalWidth > 0) ? im : null;
  }

  function createRenderer(canvas, csCanvas) {
    var ctx = canvas.getContext("2d", { alpha: false });
    var csCtx = csCanvas.getContext("2d");
    csCtx.imageSmoothingEnabled = false;
    var viewW = window.innerWidth, viewH = window.innerHeight, dpr = 1;

    function resize() {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      var rawDpr = window.devicePixelRatio || 1;
      var maxDpr = Math.sqrt(12000000 / Math.max(1, viewW * viewH));
      dpr = Math.min(rawDpr, maxDpr);
      canvas.width = Math.max(1, Math.round(viewW * dpr));
      canvas.height = Math.max(1, Math.round(viewH * dpr));
      ctx.imageSmoothingEnabled = false;
    }
    window.addEventListener("resize", resize);
    resize();

    function updateCamera(state, dt, instant) {
      var coverScale = Math.max(viewW / MAP_W, viewH / MAP_H);
      var desiredZoom = Math.max(coverScale, Math.min(1.38, viewH / 560));
      state.camera.zoom = desiredZoom;

      var visW = viewW / desiredZoom;
      var visH = viewH / desiredZoom;
      var focusX = state.camera.overrideX !== null ? state.camera.overrideX : state.player.x;
      var focusY = state.camera.overrideY !== null ? state.camera.overrideY : (state.player.y - 42);
      var tx = focusX - visW * 0.5;
      var ty = focusY - visH * 0.5;

      if (visW >= MAP_W) tx = (MAP_W - visW) * 0.5;
      else tx = Math.max(0, Math.min(MAP_W - visW, tx));

      if (visH >= MAP_H) ty = (MAP_H - visH) * 0.5;
      else ty = Math.max(0, Math.min(MAP_H - visH, ty));

      if (instant) {
        state.camera.x = tx;
        state.camera.y = ty;
      } else {
        var speedK = state.camera.overrideX !== null ? 3.2 : 9.0;
        var k = 1 - Math.exp(-speedK * dt);
        state.camera.x += (tx - state.camera.x) * k;
        state.camera.y += (ty - state.camera.y) * k;
      }

      if (state.camera.shake > 0) {
        state.camera.shake = Math.max(0, state.camera.shake - dt * 14);
      }
    }

    function worldToScreen(state, wx, wy) {
      return {
        x: (wx - state.camera.x) * state.camera.zoom,
        y: (wy - state.camera.y) * state.camera.zoom
      };
    }

    function screenToWorld(state, sx, sy) {
      return {
        x: sx / state.camera.zoom + state.camera.x,
        y: sy / state.camera.zoom + state.camera.y
      };
    }

    function drawHeroSprite(sheetKey, dirRow, colIdx, wx, wy, displaySize, scaleX, scaleY) {
      var sheet = getAsset(sheetKey);
      if (!sheet) return;
      var cell = 128;
      var sx = (colIdx % 4) * cell;
      var sy = (dirRow % 4) * cell;
      var dw = Math.round(displaySize * (scaleX || 1));
      var dh = Math.round(displaySize * (scaleY || 1));
      var drawX = Math.round(wx - dw * 0.5);
      var drawY = Math.round(wy - dh * (122 / 128));

      ctx.save();
      ctx.fillStyle = "rgba(14, 12, 26, 0.36)";
      ctx.beginPath();
      ctx.ellipse(wx, wy + 1, 22 * (scaleX || 1), 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.drawImage(sheet, sx, sy, cell, cell, drawX, drawY, dw, dh);
    }

    function drawNpcStripFrame(sheetKey, frameIdx, wx, wy, displaySize, isDog) {
      var sheet = getAsset(sheetKey);
      if (!sheet) return;
      var cell = 128;
      var sx = (frameIdx % 4) * cell;
      var drawX = Math.round(wx - displaySize * 0.5);
      var drawY = Math.round(wy - displaySize * (122 / 128));

      if (isDog) {
        ctx.save();
        ctx.fillStyle = "rgba(14, 12, 26, 0.30)";
        ctx.beginPath();
        ctx.ellipse(wx, wy + 1, displaySize * 0.28, displaySize * 0.09, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.drawImage(sheet, sx, 0, cell, cell, drawX, drawY, displaySize, displaySize);
    }

    // Exact pixel landmarks on the 1344x756 HIRAYA title mural
    var TITLE_CANDLES = [
      { x: 142, y: 196, r: 42, ph: 0.2 },
      { x: 168, y: 180, r: 46, ph: 1.4 },
      { x: 208, y: 37,  r: 58, ph: 2.3 },
      { x: 243, y: 70,  r: 48, ph: 3.1 },
      { x: 327, y: 152, r: 52, ph: 4.2 },
      { x: 437, y: 83,  r: 56, ph: 5.0 },
      { x: 657, y: 108, r: 46, ph: 0.9 },
      { x: 703, y: 19,  r: 44, ph: 2.8 }
    ];
    var titlePetals = [];
    for (var tp = 0; tp < 30; tp++) {
      titlePetals.push({
        x: Math.random() * MAP_W,
        y: Math.random() * MAP_H,
        vx: 16 + Math.random() * 26,
        vy: -5 + Math.random() * 14,
        size: 2.2 + Math.random() * 3.4,
        kind: tp < 14 ? "petal" : (tp < 24 ? "pollen" : "spark"),
        ph: Math.random() * 6.28
      });
    }
    var titleClouds = [
      { x: 180, y: 110, w: 320, h: 68, spd: 8.5, a: 0.14 },
      { x: 780, y: 210, w: 410, h: 82, spd: 6.2, a: 0.12 },
      { x: 1080, y: 420, w: 360, h: 74, spd: 5.0, a: 0.10 }
    ];

    function renderTitleMural(state, dt) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#182420";
      ctx.fillRect(0, 0, viewW, viewH);

      var mural = getAsset("title");
      if (mural) {
        // Gentle cinematic breathing scale + soft pointer parallax (clamped so edges never show)
        var breath = 1.032 + Math.sin(state.time * 0.32) * 0.012;
        var scale = Math.max(viewW / MAP_W, viewH / MAP_H) * breath;
        var dw = MAP_W * scale;
        var dh = MAP_H * scale;
        var excessX = Math.max(0, dw - viewW);
        var excessY = Math.max(0, dh - viewH);

        var pxNorm = state.titlePointer ? state.titlePointer.x : 0;
        var pyNorm = state.titlePointer ? state.titlePointer.y : 0;
        var driftX = Math.sin(state.time * 0.22) * 0.28 + pxNorm * 0.45;
        var driftY = Math.cos(state.time * 0.18) * 0.24 + pyNorm * 0.40;
        driftX = Math.max(-0.5, Math.min(0.5, driftX));
        driftY = Math.max(-0.5, Math.min(0.5, driftY));

        var ox = -excessX * (0.5 + driftX);
        var oy = -excessY * (0.5 + driftY);

        ctx.translate(ox, oy);
        ctx.scale(scale, scale);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(mural, 0, 0, MAP_W, MAP_H);

        // 1. Slow drifting warm golden clouds across the upper-right & mid sky
        var i, c, g;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (i = 0; i < titleClouds.length; i++) {
          c = titleClouds[i];
          var cx = ((c.x + state.time * c.spd) % (MAP_W + c.w)) - c.w * 0.5;
          var cg = ctx.createRadialGradient(cx, c.y, 10, cx, c.y, c.w * 0.55);
          cg.addColorStop(0, "rgba(255, 236, 178, " + c.a + ")");
          cg.addColorStop(1, "rgba(255, 224, 150, 0)");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(cx, c.y, c.w * 0.55, c.h * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 2. Diagonal warm Ghibli sunbeams sweeping softly across the Balete canopy
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        for (i = 0; i < 3; i++) {
          var sway = Math.sin(state.time * 0.28 + i * 1.9) * 34;
          var bx = 420 + i * 240 + sway;
          var rayA = 0.065 + Math.sin(state.time * 0.55 + i * 1.3) * 0.025;
          var rg = ctx.createLinearGradient(bx, 0, bx + 180, MAP_H * 0.85);
          rg.addColorStop(0, "rgba(255, 240, 182, " + rayA + ")");
          rg.addColorStop(1, "rgba(255, 225, 145, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(bx - 55, 0);
          ctx.lineTo(bx + 75, 0);
          ctx.lineTo(bx + 260, MAP_H * 0.88);
          ctx.lineTo(bx + 90, MAP_H * 0.88);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 3. Breathing turquoise spirit glow on the carved Balete face
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        var spiritP = 0.16 + Math.sin(state.time * 1.65) * 0.08;
        var sg = ctx.createRadialGradient(327, 412, 8, 327, 412, 118);
        sg.addColorStop(0, "rgba(110, 245, 225, " + spiritP + ")");
        sg.addColorStop(0.55, "rgba(72, 198, 185, " + (spiritP * 0.4) + ")");
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(327, 412, 118, 0, Math.PI * 2);
        ctx.fill();

        // 4. Flickering candle flames + warm halos on all 8 Balete candles
        for (i = 0; i < TITLE_CANDLES.length; i++) {
          var cd = TITLE_CANDLES[i];
          var flk = 0.86 + Math.sin(state.time * 9.5 + cd.ph) * 0.09 + Math.sin(state.time * 17.3 + cd.ph * 2) * 0.05;
          var rad = cd.r * flk;
          g = ctx.createRadialGradient(cd.x, cd.y, 1, cd.x, cd.y, rad);
          g.addColorStop(0, "rgba(255, 250, 210, 0.62)");
          g.addColorStop(0.35, "rgba(255, 196, 82, 0.28)");
          g.addColorStop(1, "rgba(255, 140, 40, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cd.x, cd.y, rad, 0, Math.PI * 2);
          ctx.fill();

          // Tiny animated flame tongue dancing on the wick
          var swayF = Math.sin(state.time * 11 + cd.ph) * 1.4;
          ctx.fillStyle = "rgba(255, 248, 198, 0.85)";
          ctx.beginPath();
          ctx.ellipse(cd.x + swayF, cd.y - 2, 2.6 * flk, 6.2 * flk, swayF * 0.08, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5. Warm pulsing glow on Tala's brass lantern
        var lanP = 0.42 + Math.sin(state.time * 3.4) * 0.11;
        var lg = ctx.createRadialGradient(649, 621, 5, 649, 621, 95);
        lg.addColorStop(0, "rgba(255, 246, 178, " + lanP + ")");
        lg.addColorStop(0.45, "rgba(255, 195, 72, " + (lanP * 0.48) + ")");
        lg.addColorStop(1, "rgba(255, 160, 40, 0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(649, 621, 95, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 6. Floating sampaguita petals, golden pollen & lantern embers on the breeze
        var stepDt = dt || 0.016;
        for (i = 0; i < titlePetals.length; i++) {
          var p = titlePetals[i];
          p.x += (p.vx + Math.sin(state.time * 1.4 + p.ph) * 10) * stepDt;
          p.y += (p.vy + Math.cos(state.time * 1.7 + p.ph) * 7) * stepDt;
          if (p.x > MAP_W + 20) { p.x = -16; p.y = Math.random() * MAP_H; }
          if (p.y < -16) p.y = MAP_H + 10;
          if (p.y > MAP_H + 16) p.y = -10;

          if (p.kind === "petal") {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(state.time * 1.1 + p.ph);
            ctx.fillStyle = "rgba(255, 250, 232, 0.78)";
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.65, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.kind === "pollen") {
            var pa = 0.4 + Math.sin(state.time * 3.1 + p.ph) * 0.3;
            ctx.fillStyle = "rgba(255, 236, 152, " + pa + ")";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else {
            var sa = 0.45 + Math.sin(state.time * 4.5 + p.ph) * 0.35;
            ctx.fillStyle = "rgba(255, 248, 198, " + sa + ")";
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 3);
          }
        }
      }
      ctx.restore();
    }

    function renderGameplay(state, heroMeta, dt) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0b0d14";
      ctx.fillRect(0, 0, viewW, viewH);

      var z = state.camera.zoom;
      var shakeX = state.camera.shake > 0 ? (Math.random() - 0.5) * state.camera.shake * 2.2 : 0;
      var shakeY = state.camera.shake > 0 ? (Math.random() - 0.5) * state.camera.shake * 2.2 : 0;
      var camX = Math.round((state.camera.x + shakeX) * z * dpr) / (z * dpr);
      var camY = Math.round((state.camera.y + shakeY) * z * dpr) / (z * dpr);
      ctx.translate(-camX * z, -camY * z);
      ctx.scale(z, z);
      ctx.imageSmoothingEnabled = false;

      var m = window.HIRAYA_MAPS[state.mapId];
      var mapImg = getAsset(state.mapId);
      if (mapImg) ctx.drawImage(mapImg, 0, 0, MAP_W, MAP_H);

      window.HirayaHD2D.renderGroundPass(ctx, state.mapId, m, state);

      if (state.tapMarker) {
        var ta = Math.max(0, state.tapMarker.t / 0.6);
        ctx.save();
        ctx.strokeStyle = "rgba(245, 210, 122, " + (ta * 0.85) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(state.tapMarker.x, state.tapMarker.y, 16 * (1.2 - ta * 0.4), 7 * (1.2 - ta * 0.4), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Build Y-sorted render list: Hero + Companion + Animated NPCs + 2.5D Transparent Occluders!
      var renderables = [];
      var hm = heroMeta[state.hero];
      var heroCol = state.player.moving ? [1, 0, 3, 2][Math.floor(state.player.animT) % 4] : 0;
      var breathY = !state.player.moving ? Math.sin(state.time * 3.1) * 0.9 : (state.player.running ? -Math.abs(Math.sin(state.player.animT * 1.5)) * 3.2 : 0);

      // 3-Phase Kislap cast squash/stretch & aura staging
      var sxHero = 1.0, syHero = 1.0;
      if (state.player.kislapT > 0.53) {
        // Phase 1: Anticipation crouch
        sxHero = 1.08; syHero = 0.91;
      } else if (state.player.kislapT > 0.34) {
        // Phase 2: Release lift
        sxHero = 0.94; syHero = 1.07;
      }

      if (state.player.attackT > 0) {
        sxHero *= 1.09; syHero *= 0.94;
      }

      renderables.push({
        y: state.player.y,
        draw: function () {
          var invBlink = state.player.hurtInvulnT > 0 && (Math.floor(state.time * 18) % 2 === 0);
          ctx.save();
          if (invBlink) ctx.globalAlpha = 0.45;
          drawHeroSprite(hm.sheetKey, state.player.dir, heroCol, state.player.x, state.player.y + breathY, 120, sxHero, syHero);
          ctx.restore();

          // Hero Attack Swing Arc VFX (Staff for Lakan, Golden Star Sweep for Tala)
          if (state.player.attackT > 0) {
            var prog = 1 - (state.player.attackT / 0.24);
            var dirAng = state.player.dir === 0 ? Math.PI * 0.5 : state.player.dir === 1 ? Math.PI : state.player.dir === 2 ? 0 : -Math.PI * 0.5;
            var isTala = state.hero === "tala";
            var powered = state.buffs && state.buffs.powerT > 0;
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.strokeStyle = isTala
              ? ("rgba(255, 232, 120, " + (1 - prog * 0.85) + ")")
              : (powered ? "rgba(255, 198, 92, " + (1 - prog * 0.85) + ")" : "rgba(230, 245, 255, " + (1 - prog * 0.85) + ")");
            ctx.lineWidth = (powered ? 11 : 8) * (1 - prog * 0.5);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(state.player.x, state.player.y - 36, 46 + prog * 18, dirAng - 1.15 + prog * 0.4, dirAng + 0.95 + prog * 0.35);
            ctx.stroke();
            ctx.restore();
          }

          if (state.player.kislapT > 0) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            var kt = state.player.kislapT;
            var ka = kt > 0.53 ? 0.25 : Math.min(0.62, (kt / 0.53) * 0.62);
            var kr = kt > 0.53 ? 44 : 88;
            var kg = ctx.createRadialGradient(state.player.x, state.player.y - 44, 4, state.player.x, state.player.y - 44, kr);
            kg.addColorStop(0, "rgba(255, 246, 185, " + ka + ")");
            kg.addColorStop(0.5, "rgba(255, 200, 75, " + (ka * 0.5) + ")");
            kg.addColorStop(1, "rgba(255, 180, 40, 0)");
            ctx.fillStyle = kg;
            ctx.beginPath();
            ctx.arc(state.player.x, state.player.y - 44, kr, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      });

      // Chapter 2 Alipato Wisp Enemies (Y-sorted!)
      if (state.enemies && state.enemies.length) {
        for (var ei = 0; ei < state.enemies.length; ei++) {
          (function (en) {
            if (!en.alive && en.dissolveT <= 0) return;
            renderables.push({
              y: en.y,
              draw: function () {
                var sheet = getAsset("alipato");
                if (!sheet) return;
                var fIdx = 0;
                if (!en.alive) fIdx = 3;
                else if (en.stunT > 0) fIdx = 2;
                else if (en.state === "telegraph" || en.state === "lunge") fIdx = 1;
                var bob = en.alive ? Math.sin(state.time * 5.2 + en.phase) * 5.5 : -((0.55 - en.dissolveT) * 28);
                var sz = 92;
                var dx = Math.round(en.x - sz * 0.5);
                var dy = Math.round(en.y - sz * 0.85 + bob);

                ctx.save();
                if (!en.alive) {
                  ctx.globalAlpha = Math.max(0, en.dissolveT / 0.55);
                } else if (en.hitFlashT > 0) {
                  ctx.globalAlpha = 0.6;
                }
                // Ground shadow
                ctx.fillStyle = "rgba(18, 8, 28, 0.35)";
                ctx.beginPath();
                ctx.ellipse(en.x, en.y + 4, 20, 7, 0, 0, Math.PI * 2);
                ctx.fill();

                // Warm ember aura
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                var eg = ctx.createRadialGradient(en.x, en.y - 34 + bob, 4, en.x, en.y - 34 + bob, en.stunT > 0 ? 52 : 42);
                eg.addColorStop(0, en.stunT > 0 ? "rgba(255, 238, 128, 0.48)" : "rgba(255, 138, 45, 0.36)");
                eg.addColorStop(1, "rgba(0,0,0,0)");
                ctx.fillStyle = eg;
                ctx.beginPath();
                ctx.arc(en.x, en.y - 34 + bob, en.stunT > 0 ? 52 : 42, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                // Flip horizontally if moving left
                if (en.facing < 0) {
                  ctx.translate(en.x * 2, 0);
                  ctx.scale(-1, 1);
                }
                ctx.drawImage(sheet, fIdx * 128, 0, 128, 128, dx, dy, sz, sz);
                ctx.restore();

                // Compact HP bar above damaged/stunned Alipato Wisp
                if (en.alive && (en.hp < en.maxHp || en.stunT > 0)) {
                  var bw = 46, bh = 5;
                  var bx = Math.round(en.x - bw * 0.5), by = Math.round(en.y - 84 + bob);
                  ctx.fillStyle = "rgba(14,10,24,0.85)";
                  ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
                  ctx.fillStyle = en.stunT > 0 ? "#ffe26a" : "#f05a46";
                  ctx.fillRect(bx, by, Math.round(bw * Math.max(0, en.hp / en.maxHp)), bh);
                }
              }
            });
          })(state.enemies[ei]);
        }
      }

      // Companion Hero in Dapithapon (or during Balete Finale Cutscene!)
      var compKey = state.hero === "lakan" ? "tala" : "lakan";
      if (state.mapId === "dapithapon") {
        var cx = 745, cy = 458, cdir = 0;
        if (Math.hypot(state.player.x - cx, state.player.y - cy) < 170) {
          var cdx = state.player.x - cx, cdy = state.player.y - cy;
          if (Math.abs(cdx) > Math.abs(cdy)) cdir = cdx < 0 ? 1 : 2;
          else cdir = cdy < 0 ? 3 : 0;
        }
        var cBreath = Math.sin(state.time * 2.8 + 1.4) * 0.9;
        renderables.push({
          y: cy,
          draw: function () { drawHeroSprite(compKey, cdir, 0, cx, cy + cBreath, 120, 1, 1); }
        });
      } else if ((state.mapId === "balete" || state.mapId === "diwata_station") && state.cutscene && state.cutscene.companionVisible) {
        var fc = state.cutscene.companion;
        var fcol = fc.moving ? [1, 0, 3, 2][Math.floor(state.time * 9) % 4] : 0;
        renderables.push({
          y: fc.y,
          draw: function () { drawHeroSprite(compKey, fc.dir, fcol, fc.x, fc.y, 120, 1, 1); }
        });
      }

      // Animated NPCs (Aling Luz, Mang Kardo, Bantay the Aspin)
      var i;
      if (m.npcs && m.npcs.length) {
        for (i = 0; i < m.npcs.length; i++) {
          (function (npc) {
            var isTalking = state.activeNpcId === npc.id && state.speech;
            var isExcited = npc.id === "bantay" && state.dogHappyT > 0;
            var fIdx = 0;
            var nearPlayer = Math.hypot(state.player.x - npc.x, state.player.y - npc.y) < 165;
            if (isExcited) {
              fIdx = (Math.floor(state.time * 7) % 2 === 0) ? 2 : 1;
            } else if (isTalking) {
              fIdx = (Math.floor(state.time * 4.2) % 2 === 0) ? 2 : 3;
            } else if (npc.kind === "dog") {
              // Curled resting when player is far; sits & wags tail when hero approaches!
              fIdx = nearPlayer ? (Math.floor(state.time * 3.0) % 2) : 3;
            } else {
              // Task-specific idle cycle (frames 0 & 1)
              fIdx = Math.floor(state.time * (npc.idleSpeed || 1.2) + npc.x * 0.01) % 2;
            }
            renderables.push({
              y: npc.y,
              draw: function () { drawNpcStripFrame(npc.sheetKey, fIdx, npc.x, npc.y, npc.size || 116, npc.kind === "dog"); }
            });
          })(m.npcs[i]);
        }
      }

      // 2.5D Transparent PNG Occluders (Y-sorted + smooth canopy auto-fade!)
      if (m.occluders && m.occluders.length) {
        for (i = 0; i < m.occluders.length; i++) {
          (function (occ) {
            var img = getAsset(occ.key);
            if (!img) return;
            var targetA = 1.0;
            if (occ.fadeOnOverlap) {
              var px = state.player.x, py = state.player.y - 36;
              if (px >= occ.x - 16 && px <= occ.x + occ.w + 16 && py >= occ.y && py <= occ.y + occ.h + 24 && state.player.y < occ.sortY) {
                targetA = occ.fadeAlpha || 0.65;
              }
            }
            var prevA = typeof occAlphaCache[occ.id] === "number" ? occAlphaCache[occ.id] : 1.0;
            var curA = prevA + (targetA - prevA) * Math.min(1, (dt || 0.016) * 8);
            occAlphaCache[occ.id] = curA;

            renderables.push({
              y: occ.sortY,
              draw: function () {
                ctx.save();
                ctx.globalAlpha = curA;
                ctx.drawImage(img, occ.x, occ.y, occ.w, occ.h);
                ctx.restore();
              }
            });
          })(m.occluders[i]);
        }
      }

      renderables.sort(function (a, b) { return a.y - b.y; });
      for (i = 0; i < renderables.length; i++) renderables[i].draw();

      // Kislap Shockwave Rings
      for (i = 0; i < state.kislapWaves.length; i++) {
        var w = state.kislapWaves[i];
        var wa = Math.max(0, w.life / w.maxLife);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(255, 234, 146, " + (wa * 0.88) + ")";
        ctx.lineWidth = (w.thick || 3.5) * wa;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.r, w.r * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      window.HirayaHD2D.renderLightAndAtmosphere(ctx, m, state);

      if (state.debugOverlay) {
        ctx.save();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(70, 240, 170, 0.7)";
        for (i = 0; i < m.walk.length; i++) { var wr = m.walk[i]; ctx.strokeRect(wr[0], wr[1], wr[2] - wr[0], wr[3] - wr[1]); }
        ctx.strokeStyle = "rgba(255, 85, 85, 0.8)";
        for (i = 0; i < m.block.length; i++) { var br = m.block[i]; ctx.strokeRect(br[0], br[1], br[2] - br[0], br[3] - br[1]); }
        ctx.strokeStyle = "rgba(255, 165, 255, 0.8)";
        if (m.occluders) {
          for (i = 0; i < m.occluders.length; i++) {
            var oc = m.occluders[i];
            ctx.strokeRect(oc.x, oc.y, oc.w, oc.h);
          }
        }
        ctx.strokeStyle = "rgba(255, 225, 95, 0.9)";
        for (i = 0; i < m.hotspots.length; i++) {
          ctx.beginPath(); ctx.arc(m.hotspots[i].ax, m.hotspots[i].ay, 7, 0, Math.PI * 2); ctx.stroke();
        }
        if (state.route.length) {
          ctx.strokeStyle = "#6ef0ff";
          ctx.beginPath();
          ctx.moveTo(state.player.x, state.player.y);
          for (i = 0; i < state.route.length; i++) ctx.lineTo(state.route[i].x, state.route[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    function renderCharSelectPreview(state, heroMeta) {
      csCtx.clearRect(0, 0, 128, 128);
      var sheet = getAsset(heroMeta[state.hero].sheetKey);
      if (!sheet) return;
      var frame = [0, 1, 0, 3][Math.floor(state.time * 4.5) % 4];
      csCtx.imageSmoothingEnabled = false;
      csCtx.drawImage(sheet, frame * 128, 0, 128, 128, 0, 0, 128, 128);
    }

    return {
      getViewSize: function () { return { w: viewW, h: viewH }; },
      updateCamera: updateCamera,
      worldToScreen: worldToScreen,
      screenToWorld: screenToWorld,
      renderTitleMural: renderTitleMural,
      renderGameplay: renderGameplay,
      renderCharSelectPreview: renderCharSelectPreview
    };
  }

  window.HirayaRenderer = {
    preloadAssets: preloadAssets,
    createRenderer: createRenderer
  };
})();
