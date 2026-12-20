/* HIRAYA v7 — Day/Dusk/Night/Midnight Lighting, High-Quality Kislap & Extended Attack VFX */
(function () {
  "use strict";
  var MAP_W = 1344;
  var MAP_H = 756;

  // Calibrated lighting tint + practical light boost per time phase (preserves pixel art readability!)
  var TIME_PROFILES = {
    day: {
      label: "Umaga", icon: "Umaga", img: "dist/assets/ui/icon-day.png",
      tint: "rgba(255, 246, 214, 0.08)",
      tintOp: "screen",
      indoorTint: "rgba(255, 244, 206, 0.06)",
      lightBoost: 0.72,
      heroLantern: 0.0
    },
    dusk: {
      label: "Dapithapon", icon: "Dapithapon", img: "dist/assets/ui/icon-dusk.png",
      tint: "rgba(255, 162, 82, 0.11)",
      tintOp: "multiply",
      indoorTint: "rgba(255, 190, 120, 0.06)",
      lightBoost: 1.05,
      heroLantern: 0.12
    },
    night: {
      label: "Gabi", icon: "Gabi", img: "dist/assets/ui/icon-night.png",
      tint: "rgba(24, 38, 86, 0.44)",
      tintOp: "multiply",
      indoorTint: "rgba(26, 36, 74, 0.24)",
      lightBoost: 1.48,
      heroLantern: 0.40
    },
    midnight: {
      label: "Hatinggabi", icon: "Hatinggabi", img: "dist/assets/ui/icon-midnight.png",
      tint: "rgba(16, 18, 54, 0.60)",
      tintOp: "multiply",
      indoorTint: "rgba(20, 22, 56, 0.34)",
      lightBoost: 1.78,
      heroLantern: 0.56
    }
  };

  function getTimeProfile(phase) {
    return TIME_PROFILES[phase] || TIME_PROFILES.dusk;
  }

  function seedParticles(mapId, timePhase) {
    var list = [], i;
    var nightBoost = (timePhase === "night" || timePhase === "midnight") ? 12 : 0;
    if (mapId === "bedroom" || mapId === "shop") {
      for (i = 0; i < 18; i++) {
        list.push({
          kind: "dust",
          x: (mapId === "shop" ? 320 : 660) + Math.random() * (mapId === "shop" ? 680 : 230),
          y: 190 + Math.random() * 270,
          vx: (Math.random() - 0.5) * 7,
          vy: 4 + Math.random() * 6,
          size: 1.5 + Math.random() * 2,
          phase: Math.random() * 6.28
        });
      }
    } else if (mapId === "dapithapon") {
      for (i = 0; i < 16; i++) {
        var lampX = i < 6 ? 96 : i < 12 ? 1248 : 665;
        var lampY = i < 12 ? 420 : 320;
        list.push({
          kind: "moth",
          cx: lampX, cy: lampY,
          x: lampX, y: lampY,
          rad: 18 + Math.random() * 48,
          ang: Math.random() * 6.28,
          spd: (Math.random() > 0.5 ? 1 : -1) * (0.8 + Math.random() * 1.1)
        });
      }
      for (i = 0; i < nightBoost; i++) {
        list.push({
          kind: "firefly",
          x: 70 + Math.random() * 1200,
          y: 200 + Math.random() * 410,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 12,
          phase: Math.random() * 6.28,
          size: 2 + Math.random() * 2
        });
      }
    } else if (mapId === "balete") {
      for (i = 0; i < 28 + nightBoost; i++) {
        list.push({
          kind: "firefly",
          x: 80 + Math.random() * 1180,
          y: 110 + Math.random() * 540,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 14,
          phase: Math.random() * 6.28,
          size: 2 + Math.random() * 2
        });
      }
      for (i = 0; i < 12; i++) {
        list.push({
          kind: "leaf",
          x: Math.random() * MAP_W,
          y: Math.random() * MAP_H,
          vx: 16 + Math.random() * 18,
          vy: 12 + Math.random() * 14,
          phase: Math.random() * 6.28
        });
      }
    } else if (mapId === "diwata_station") {
      for (i = 0; i < 34 + nightBoost; i++) {
        list.push({
          kind: i < 22 ? "firefly" : "cyan_mote",
          x: 80 + Math.random() * 1180,
          y: 90 + Math.random() * 560,
          vx: (Math.random() - 0.5) * 20,
          vy: -8 - Math.random() * 10,
          phase: Math.random() * 6.28,
          size: 2 + Math.random() * 2.2
        });
      }
    }
    return list;
  }

  function updateParticles(list, time, dt) {
    for (var i = list.length - 1; i >= 0; i--) {
      var p = list[i];
      if (p.kind === "dust") {
        p.x += (p.vx + Math.sin(time * 1.1 + p.phase) * 5) * dt;
        p.y += p.vy * dt;
        if (p.y > 495) { p.y = 195; }
      } else if (p.kind === "moth") {
        p.ang += p.spd * dt;
        p.x = p.cx + Math.cos(p.ang) * p.rad;
        p.y = p.cy + Math.sin(p.ang * 1.4) * (p.rad * 0.55);
      } else if (p.kind === "firefly" || p.kind === "cyan_mote") {
        p.x += (p.vx + Math.sin(time * 1.3 + p.phase) * 14) * dt;
        p.y += (p.vy + Math.cos(time * 1.1 + p.phase) * 10) * dt;
        if (p.x < 40) p.x = MAP_W - 40;
        if (p.x > MAP_W - 40) p.x = 40;
        if (p.y < 60) p.y = MAP_H - 60;
        if (p.y > MAP_H - 60) p.y = 60;
      } else if (p.kind === "leaf") {
        p.x += (p.vx + Math.sin(time * 2 + p.phase) * 12) * dt;
        p.y += p.vy * dt;
        if (p.x > MAP_W + 20 || p.y > MAP_H + 20) {
          p.x = Math.random() * MAP_W * 0.7;
          p.y = -15;
        }
      } else if (p.kind === "gather") {
        // Spirals inward toward cast target
        p.x += (p.tx - p.x) * Math.min(1, dt * 11);
        p.y += (p.ty - p.y) * Math.min(1, dt * 11);
        p.life -= dt;
        if (p.life <= 0) list.splice(i, 1);
      } else if (p.kind === "spark" || p.kind === "star" || p.kind === "puff" || p.kind === "heart" || p.kind === "ember" || p.kind === "slash_spark") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "spark" || p.kind === "star" || p.kind === "ember" || p.kind === "slash_spark") {
          p.vx *= Math.pow(0.18, dt);
          p.vy *= Math.pow(0.18, dt);
        }
        p.life -= dt;
        if (p.life <= 0) list.splice(i, 1);
      }
    }
  }

  function renderGroundPass(ctx, mapId, m, state) {
    var i, p, g;

    // Ground Baybayin Rune Circles from High-Quality Kislap casts
    if (state.kislapRunes && state.kislapRunes.length) {
      for (i = 0; i < state.kislapRunes.length; i++) {
        var rn = state.kislapRunes[i];
        var a = Math.max(0, rn.life / rn.maxLife);
        var rad = rn.r * (0.72 + (1 - a) * 0.36);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(rn.x, rn.y);
        ctx.scale(1, 0.54);
        ctx.rotate(rn.rot);
        ctx.strokeStyle = rn.powered
          ? ("rgba(150, 255, 240, " + (a * 0.85) + ")")
          : ("rgba(255, 232, 136, " + (a * 0.82) + ")");
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();

        // Inner dashed rune ring + 6 geometric star vertices
        ctx.strokeStyle = "rgba(255, 248, 200, " + (a * 0.72) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (var k = 0; k < 6; k++) {
          var ang = (Math.PI * 2 * k) / 6;
          var ang2 = (Math.PI * 2 * ((k + 2) % 6)) / 6;
          ctx.moveTo(Math.cos(ang) * rad * 0.84, Math.sin(ang) * rad * 0.84);
          ctx.lineTo(Math.cos(ang2) * rad * 0.84, Math.sin(ang2) * rad * 0.84);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    if (mapId === "dapithapon" && m.puddles) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var pBoost = (state.timePhase === "night" || state.timePhase === "midnight") ? 1.45 : 1.0;
      for (i = 0; i < m.puddles.length; i++) {
        p = m.puddles[i];
        var shimmer = (0.16 + Math.sin(state.time * 2.6 + p.x * 0.03) * 0.07) * pBoost;
        g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.w * 0.6);
        g.addColorStop(0, "rgba(255, 208, 110, " + Math.min(0.6, shimmer) + ")");
        g.addColorStop(1, "rgba(255, 180, 70, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(p.x - p.w, p.y - p.h, p.w * 2, p.h * 2);
      }
      ctx.restore();
    }

    if (mapId === "balete") {
      ctx.save();
      ctx.strokeStyle = "rgba(182, 232, 255, 0.28)";
      ctx.lineWidth = 1.5;
      for (i = 0; i < 9; i++) {
        var rx = 965 + ((i * 53) % 210);
        var ry = i < 4 ? (120 + i * 62) : (535 + (i - 4) * 44);
        var phase = (state.time * 0.7 + i * 0.63) % 1;
        var rw = 10 + phase * 22;
        ctx.globalAlpha = (1 - phase) * 0.35;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rw, rw * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      var nextIdx = !state.stones[0] ? 0 : !state.stones[1] ? 1 : !state.stones[2] ? 2 : -1;
      for (i = 0; i < m.stones.length; i++) {
        var st = m.stones[i];
        var lit = state.stones[st.idx];
        var isNext = (st.idx === nextIdx);
        var pulse = lit ? (0.44 + Math.sin(state.time * 3.2 + st.idx) * 0.1) : (isNext && state.items.transistor ? (0.24 + Math.sin(state.time * 5.2) * 0.12) : (0.09 + Math.sin(state.time * 2 + st.idx) * 0.04));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        g = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, lit ? 82 : 44);
        g.addColorStop(0, "rgba(255, 230, 128, " + pulse + ")");
        g.addColorStop(1, "rgba(255, 180, 50, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(st.x, st.y, lit ? 82 : 44, 0, Math.PI * 2);
        ctx.fill();

        if (lit) {
          var beamAlpha = state.cutscene && state.cutscene.active ? 0.82 : 0.44;
          ctx.strokeStyle = "rgba(255, 228, 128, " + (beamAlpha + Math.sin(state.time * 4 + i) * 0.12) + ")";
          ctx.lineWidth = state.cutscene && state.cutscene.active ? 5 : 2.5;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y - 6);
          ctx.quadraticCurveTo((st.x + 620) * 0.5, st.y - 45 + Math.sin(state.time * 2.5 + i) * 8, 620, 348);
          ctx.stroke();
        }
        ctx.restore();

        if (lit || state.items.notebook || state.items.transistor) {
          ctx.save();
          ctx.font = "bold 12px Georgia, serif";
          ctx.textAlign = "center";
          ctx.fillStyle = lit ? "#fff4b8" : (isNext ? "#f5d27a" : "rgba(230,220,195,0.65)");
          ctx.fillText(st.roman, st.x, st.y - 34 + Math.sin(state.time * 2.6 + i) * 2);
          ctx.restore();
        }
      }

      if (state.stones.every(Boolean)) {
        var boost = (state.cutscene && state.cutscene.active) ? 1.55 : 1.0;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        var bp = (0.36 + Math.sin(state.time * 2.8) * 0.1) * boost;
        var rad = 160 * boost;
        g = ctx.createRadialGradient(620, 345, 10, 620, 345, rad);
        g.addColorStop(0, "rgba(255, 244, 185, " + Math.min(0.92, bp) + ")");
        g.addColorStop(0.5, "rgba(245, 184, 72, " + Math.min(0.65, bp * 0.48) + ")");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(620, 345, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (mapId === "diwata_station") {
      ctx.save();
      ctx.strokeStyle = "rgba(155, 224, 255, 0.25)";
      ctx.lineWidth = 1.5;
      for (i = 0; i < 12; i++) {
        var wx = 140 + ((i * 107) % 1080);
        var wy = i < 6 ? (115 + (i % 3) * 58) : (565 + (i % 3) * 52);
        var ph = (state.time * 0.65 + i * 0.47) % 1;
        var wr = 12 + ph * 26;
        ctx.globalAlpha = (1 - ph) * 0.34;
        ctx.beginPath();
        ctx.ellipse(wx, wy, wr, wr * 0.26, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (state.ch2LeverPulled) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        var la = 0.38 + Math.sin(state.time * 4.2) * 0.12;
        ctx.strokeStyle = "rgba(120, 242, 255, " + la + ")";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(322, 452);
        ctx.lineTo(322, 408);
        ctx.lineTo(1165, 408);
        ctx.stroke();

        var lanternPts = [[408, 248], [506, 248], [656, 244], [1020, 236]];
        for (i = 0; i < lanternPts.length; i++) {
          var lp = lanternPts[i];
          g = ctx.createRadialGradient(lp[0], lp[1], 4, lp[0], lp[1], 95);
          g.addColorStop(0, "rgba(255, 244, 175, 0.42)");
          g.addColorStop(1, "rgba(255, 195, 70, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lp[0], lp[1], 95, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      var aliveW = state.enemies ? state.enemies.filter(function (e) { return e.alive; }).length : 0;
      var readyAltar = state.ch2LeverPulled && aliveW === 0;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var ap = readyAltar ? (0.58 + Math.sin(state.time * 3.4) * 0.14) : 0.2;
      g = ctx.createRadialGradient(1214, 297, 8, 1214, 297, readyAltar ? 175 : 95);
      g.addColorStop(0, readyAltar ? "rgba(170, 255, 255, " + ap + ")" : "rgba(110, 195, 230, " + ap + ")");
      g.addColorStop(0.55, "rgba(80, 190, 245, " + (ap * 0.42) + ")");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(1214, 297, readyAltar ? 175 : 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Collectible sparkling ₱ Barya coins
    if (m.coins && m.coins.length) {
      for (i = 0; i < m.coins.length; i++) {
        var c = m.coins[i];
        if (state.collectedCoins && state.collectedCoins[c.id]) continue;
        var bob = Math.sin(state.time * 4.2 + c.x) * 3.5;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        g = ctx.createRadialGradient(c.x, c.y - 8 + bob, 2, c.x, c.y - 8 + bob, 24);
        g.addColorStop(0, "rgba(255, 235, 120, 0.55)");
        g.addColorStop(1, "rgba(255, 190, 50, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y - 8 + bob, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "rgba(14, 12, 26, 0.35)";
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 2, 9, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        var spinW = Math.max(3, Math.abs(Math.cos(state.time * 3.2 + c.x)) * 9);
        ctx.fillStyle = "#f5c542";
        ctx.strokeStyle = "#2b1c12";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y - 8 + bob, spinW, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (spinW > 5) {
          ctx.fillStyle = "#fff8cc";
          ctx.fillRect(c.x - 1, c.y - 12 + bob, 2, 7);
        }
        ctx.restore();
      }
    }
  }

  function renderCombatAndKislapVFX(ctx, state) {
    var i, w, sl, pr, k;

    // 1. High-Quality Kislap Multi-Layer Shockwaves + Celestial Light Rays
    if (state.kislapWaves && state.kislapWaves.length) {
      for (i = 0; i < state.kislapWaves.length; i++) {
        w = state.kislapWaves[i];
        var wa = Math.max(0, w.life / w.maxLife);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Soft glowing ring fill
        var wg = ctx.createRadialGradient(w.x, w.y, Math.max(1, w.r * 0.55), w.x, w.y, Math.max(2, w.r));
        wg.addColorStop(0, "rgba(255, 240, 165, 0)");
        wg.addColorStop(0.75, w.color || ("rgba(255, 224, 118, " + (wa * 0.35) + ")"));
        wg.addColorStop(1, "rgba(255, 245, 200, 0)");
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.r, w.r * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright rim
        ctx.strokeStyle = w.rimColor ? w.rimColor.replace("ALPHA", (wa * 0.95).toFixed(2)) : ("rgba(255, 244, 178, " + (wa * 0.95) + ")");
        ctx.lineWidth = (w.thick || 4.5) * wa;
        ctx.beginPath();
        ctx.ellipse(w.x, w.y, w.r, w.r * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Radial celestial rays on primary burst
        if (w.rays) {
          ctx.strokeStyle = "rgba(255, 250, 215, " + (wa * 0.72) + ")";
          ctx.lineWidth = 2.2 * wa;
          for (k = 0; k < 8; k++) {
            var ra = (Math.PI * 2 * k) / 8 + (1 - wa) * 0.55;
            var r0 = w.r * 0.35, r1 = w.r * 1.12;
            ctx.beginPath();
            ctx.moveTo(w.x + Math.cos(ra) * r0, w.y + Math.sin(ra) * r0 * 0.62);
            ctx.lineTo(w.x + Math.cos(ra) * r1, w.y + Math.sin(ra) * r1 * 0.62);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // 2. High-Quality Multi-Layer Attack Slash Ribbons (Combo 1 / 2 / 3)
    if (state.attackSlashes && state.attackSlashes.length) {
      for (i = 0; i < state.attackSlashes.length; i++) {
        sl = state.attackSlashes[i];
        var sa = Math.max(0, sl.life / sl.maxLife);
        var prog = 1 - sa;
        var sweepStart = sl.reverse ? (sl.angle + 1.35 - prog * 0.65) : (sl.angle - 1.35 + prog * 0.65);
        var sweepEnd   = sl.reverse ? (sl.angle - 1.05 - prog * 0.35) : (sl.angle + 1.05 + prog * 0.35);
        var anticlock = !!sl.reverse;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        // Outer colored energy blade
        ctx.strokeStyle = sl.isTala
          ? ("rgba(255, 208, 72, " + (sa * 0.85) + ")")
          : (sl.powered ? ("rgba(255, 185, 65, " + (sa * 0.88) + ")") : ("rgba(96, 238, 224, " + (sa * 0.85) + ")"));
        ctx.lineWidth = (sl.width || 16) * sa;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.r + prog * 18, sweepStart, sweepEnd, anticlock);
        ctx.stroke();

        // Inner white-hot core blade
        ctx.strokeStyle = "rgba(255, 254, 240, " + (sa * 0.98) + ")";
        ctx.lineWidth = Math.max(2, (sl.width || 16) * 0.38 * sa);
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.r + prog * 18, sweepStart, sweepEnd, anticlock);
        ctx.stroke();

        // Secondary trailing energy echo arc
        ctx.strokeStyle = sl.isTala
          ? ("rgba(255, 240, 160, " + (sa * 0.5) + ")")
          : ("rgba(180, 255, 248, " + (sa * 0.5) + ")");
        ctx.lineWidth = 3 * sa;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.r - 12 + prog * 14, sweepStart, sweepEnd, anticlock);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Extended Combo-3 Attack Traveling Wave Projectiles!
    if (state.projectiles && state.projectiles.length) {
      for (i = 0; i < state.projectiles.length; i++) {
        pr = state.projectiles[i];
        var pa = Math.max(0, pr.life / pr.maxLife);
        var ang = Math.atan2(pr.vy, pr.vx);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(pr.x, pr.y);
        ctx.rotate(ang);

        // Glowing aura
        var pg = ctx.createRadialGradient(0, 0, 4, 0, 0, pr.r * 1.45);
        pg.addColorStop(0, pr.isTala ? ("rgba(255, 248, 180, " + (pa * 0.9) + ")") : ("rgba(185, 255, 246, " + (pa * 0.9) + ")"));
        pg.addColorStop(0.55, pr.isTala ? ("rgba(255, 188, 55, " + (pa * 0.52) + ")") : ("rgba(72, 212, 200, " + (pa * 0.52) + ")"));
        pg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, pr.r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        if (pr.isTala) {
          // Tala's Radiant Parol Starbeam Bolt
          ctx.fillStyle = "rgba(255, 252, 224, " + Math.min(1, pa * 1.2) + ")";
          ctx.beginPath();
          for (k = 0; k < 8; k++) {
            var sr = (k % 2 === 0) ? pr.r * 0.85 : pr.r * 0.34;
            var sa2 = (Math.PI * 2 * k) / 8 + state.time * 12;
            if (k === 0) ctx.moveTo(Math.cos(sa2) * sr, Math.sin(sa2) * sr);
            else ctx.lineTo(Math.cos(sa2) * sr, Math.sin(sa2) * sr);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          // Lakan's Extended Crescent Wind-Blade Wave
          ctx.strokeStyle = pr.powered ? "rgba(255, 212, 92, 0.95)" : "rgba(118, 248, 236, 0.95)";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(-10, 0, pr.r * 0.95, -1.15, 1.15);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(-8, 0, pr.r * 0.95, -1.0, 1.0);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function renderLightAndAtmosphere(ctx, m, state) {
    var i, g, p;
    var prof = getTimeProfile(state.timePhase);
    var isIndoor = (state.mapId === "bedroom" || state.mapId === "shop");

    // 1. Day / Dusk / Night / Midnight Color Grading Pass (drawn BEFORE practical lights so lamps punch cleanly through darkness!)
    ctx.save();
    ctx.globalCompositeOperation = prof.tintOp;
    ctx.fillStyle = isIndoor ? prof.indoorTint : prof.tint;
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    ctx.restore();

    // 2. Practical Lights (scaled dynamically by Time of Day!)
    if (m.lights) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < m.lights.length; i++) {
        var l = m.lights[i];
        var fl = 1 + Math.sin(state.time * 3.4 + l.x) * (l.flicker || 0.04);
        var rad = l.r * fl * (prof.lightBoost > 1.2 ? 1.16 : 1.0);
        ctx.globalAlpha = Math.min(1.0, prof.lightBoost);
        g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, rad);
        g.addColorStop(0, l.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Hero Warm Parol / Lantern Halo at Dusk, Night & Midnight!
    if (prof.heroLantern > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var hPulse = 1 + Math.sin(state.time * 3.1) * 0.05;
      var hRad = (state.hero === "tala" ? 195 : 165) * hPulse;
      var hx = state.player.x, hy = state.player.y - 36;
      g = ctx.createRadialGradient(hx, hy, 8, hx, hy, hRad);
      g.addColorStop(0, "rgba(255, 232, 152, " + prof.heroLantern + ")");
      g.addColorStop(0.5, "rgba(255, 188, 86, " + (prof.heroLantern * 0.38) + ")");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, hRad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Particles (including high-quality twinkling cross-star flares & gather motes)
    for (i = 0; i < state.particles.length; i++) {
      p = state.particles[i];
      if (p.kind === "dust") {
        ctx.fillStyle = "rgba(255, 236, 170, " + (0.25 + Math.sin(state.time * 2 + p.phase) * 0.16) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (p.kind === "moth") {
        ctx.fillStyle = "rgba(255, 232, 165, 0.55)";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      } else if (p.kind === "firefly") {
        ctx.fillStyle = "rgba(255, 236, 130, " + (0.38 + Math.sin(state.time * 4 + p.phase) * 0.34) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (p.kind === "cyan_mote") {
        ctx.fillStyle = "rgba(130, 244, 255, " + (0.38 + Math.sin(state.time * 3.6 + p.phase) * 0.32) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (p.kind === "leaf") {
        ctx.fillStyle = "rgba(88, 152, 92, 0.72)";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 2.5);
      } else if (p.kind === "gather") {
        ctx.fillStyle = p.color || "rgba(255, 246, 175, 0.9)";
        ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3.5, 3.5);
      } else if (p.kind === "star") {
        var sta = Math.max(0, p.life / p.maxLife);
        var sx = Math.round(p.x), sy = Math.round(p.y);
        var sr = Math.max(2, Math.round((p.size || 5) * sta));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = p.color || ("rgba(255, 250, 195, " + sta + ")");
        ctx.fillRect(sx - sr, sy - 1, sr * 2 + 1, 2);
        ctx.fillRect(sx - 1, sy - sr, 2, sr * 2 + 1);
        ctx.restore();
      } else if (p.kind === "spark" || p.kind === "slash_spark") {
        var spa = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color ? p.color.replace("ALPHA", spa.toFixed(2)) : ("rgba(255, 238, 156, " + spa + ")");
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size || 3.5, p.size || 3.5);
      } else if (p.kind === "ember") {
        ctx.fillStyle = "rgba(255, 138, 66, " + Math.max(0, p.life / p.maxLife) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
      } else if (p.kind === "puff") {
        var pa = Math.max(0, p.life / p.maxLife) * 0.55;
        ctx.fillStyle = "rgba(235, 220, 185, " + pa + ")";
        var ps = 3 + (1 - p.life / p.maxLife) * 4;
        ctx.fillRect(Math.round(p.x - ps * 0.5), Math.round(p.y - ps * 0.5), ps, ps);
      } else if (p.kind === "heart") {
        var ha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = ha;
        ctx.fillStyle = "#ff6b8b";
        var hx = Math.round(p.x), hy = Math.round(p.y);
        ctx.fillRect(hx - 4, hy - 3, 3, 3);
        ctx.fillRect(hx + 1, hy - 3, 3, 3);
        ctx.fillRect(hx - 4, hy, 8, 3);
        ctx.fillRect(hx - 2, hy + 3, 4, 2);
        ctx.restore();
      }
    }

    // 5. Floating Damage / Crit / XP / Barya Popups
    if (state.popups && state.popups.length) {
      ctx.save();
      ctx.textAlign = "center";
      for (i = 0; i < state.popups.length; i++) {
        var pop = state.popups[i];
        var alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife * 1.4));
        ctx.globalAlpha = alpha;
        ctx.font = pop.big ? "900 18px Trebuchet MS, sans-serif" : "800 14px Trebuchet MS, sans-serif";
        ctx.fillStyle = "#1a1126";
        ctx.fillText(pop.text, Math.round(pop.x) + 1.5, Math.round(pop.y) + 1.5);
        ctx.fillStyle = pop.color || "#ffe680";
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }
      ctx.restore();
    }
  }

  window.HirayaHD2D = {
    getTimeProfile: getTimeProfile,
    seedParticles: seedParticles,
    updateParticles: updateParticles,
    renderGroundPass: renderGroundPass,
    renderCombatAndKislapVFX: renderCombatAndKislapVFX,
    renderLightAndAtmosphere: renderLightAndAtmosphere
  };
})();
