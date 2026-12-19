/* HIRAYA v6 — HD-2D Practical-Light Rig, Coins, Floating Popups & Chapter 2 Spirit Realm FX */
(function () {
  "use strict";
  var MAP_W = 1344;
  var MAP_H = 756;

  function seedParticles(mapId) {
    var list = [], i;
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
    } else if (mapId === "balete") {
      for (i = 0; i < 28; i++) {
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
      for (i = 0; i < 32; i++) {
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
      } else if (p.kind === "spark" || p.kind === "puff" || p.kind === "heart" || p.kind === "ember") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "spark" || p.kind === "ember") { p.vx *= 0.94; p.vy *= 0.94; }
        p.life -= dt;
        if (p.life <= 0) list.splice(i, 1);
      }
    }
  }

  function renderGroundPass(ctx, mapId, m, state) {
    var i, p, g;
    if (mapId === "dapithapon" && m.puddles) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < m.puddles.length; i++) {
        p = m.puddles[i];
        var shimmer = 0.16 + Math.sin(state.time * 2.6 + p.x * 0.03) * 0.07;
        g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.w * 0.6);
        g.addColorStop(0, "rgba(255, 208, 110, " + shimmer + ")");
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
        var pulse = lit ? (0.42 + Math.sin(state.time * 3.2 + st.idx) * 0.1) : (isNext && state.items.transistor ? (0.22 + Math.sin(state.time * 5.2) * 0.12) : (0.08 + Math.sin(state.time * 2 + st.idx) * 0.04));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        g = ctx.createRadialGradient(st.x, st.y, 4, st.x, st.y, lit ? 78 : 42);
        g.addColorStop(0, "rgba(255, 230, 128, " + pulse + ")");
        g.addColorStop(1, "rgba(255, 180, 50, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(st.x, st.y, lit ? 78 : 42, 0, Math.PI * 2);
        ctx.fill();

        if (lit) {
          var beamAlpha = state.cutscene && state.cutscene.active ? 0.8 : 0.42;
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
      // Shimmering flooded station water ripples (top & bottom water zones)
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

      // Lever power line glow along the rusted rails when pulled!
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

        // Lantern surge blooms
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

      // Diwata Crystal Altar seal / awakened bloom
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

    // Collectible sparkling ₱ Barya coins on the map!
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

  function renderLightAndAtmosphere(ctx, m, state) {
    var i, g, p;
    if (m.lights) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < m.lights.length; i++) {
        var l = m.lights[i];
        var fl = 1 + Math.sin(state.time * 3.4 + l.x) * (l.flicker || 0.04);
        var rad = l.r * fl;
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

    for (i = 0; i < state.particles.length; i++) {
      p = state.particles[i];
      if (p.kind === "dust") {
        ctx.fillStyle = "rgba(255, 236, 170, " + (0.25 + Math.sin(state.time * 2 + p.phase) * 0.16) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (p.kind === "moth") {
        ctx.fillStyle = "rgba(255, 232, 165, 0.55)";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      } else if (p.kind === "firefly") {
        ctx.fillStyle = "rgba(255, 236, 130, " + (0.35 + Math.sin(state.time * 4 + p.phase) * 0.32) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (p.kind === "cyan_mote") {
        ctx.fillStyle = "rgba(130, 244, 255, " + (0.35 + Math.sin(state.time * 3.6 + p.phase) * 0.3) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (p.kind === "leaf") {
        ctx.fillStyle = "rgba(88, 152, 92, 0.72)";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 2.5);
      } else if (p.kind === "spark") {
        ctx.fillStyle = "rgba(255, 238, 156, " + Math.max(0, p.life / p.maxLife) + ")";
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 3.5, 3.5);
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

    // Floating Damage / Crit / Barya Popups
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
    seedParticles: seedParticles,
    updateParticles: updateParticles,
    renderGroundPass: renderGroundPass,
    renderLightAndAtmosphere: renderLightAndAtmosphere
  };
})();
