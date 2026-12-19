/* HIRAYA — Shared Map Collision & A* Grid Routing */
(function () {
  "use strict";
  var MAP_W = 1344;
  var MAP_H = 756;
  var CELL = 24;
  var GW = Math.ceil(MAP_W / CELL);
  var GH = Math.ceil(MAP_H / CELL);

  function isWalkable(mapId, x, y) {
    var m = window.HIRAYA_MAPS[mapId];
    if (!m) return false;
    if (x < 6 || x > MAP_W - 6 || y < 6 || y > MAP_H - 6) return false;
    var inside = false, i, r;
    for (i = 0; i < m.walk.length; i++) {
      r = m.walk[i];
      if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) { inside = true; break; }
    }
    if (!inside) return false;
    for (i = 0; i < m.block.length; i++) {
      r = m.block[i];
      if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return false;
    }
    return true;
  }

  function canStand(mapId, x, y) {
    var rad = 11;
    return isWalkable(mapId, x, y)
      && isWalkable(mapId, x - rad, y)
      && isWalkable(mapId, x + rad, y)
      && isWalkable(mapId, x, y - rad * 0.6)
      && isWalkable(mapId, x, y + rad * 0.6);
  }

  function findPathAStar(mapId, sx, sy, gx, gy) {
    var scx = Math.max(0, Math.min(GW - 1, Math.floor(sx / CELL)));
    var scy = Math.max(0, Math.min(GH - 1, Math.floor(sy / CELL)));
    var gcx = Math.max(0, Math.min(GW - 1, Math.floor(gx / CELL)));
    var gcy = Math.max(0, Math.min(GH - 1, Math.floor(gy / CELL)));

    if (!isWalkable(mapId, gcx * CELL + CELL * 0.5, gcy * CELL + CELL * 0.5)) {
      var best = null, bestD = 1e9, rad, dy, dx, nx, ny, wx, wy, dist;
      for (rad = 1; rad <= 5 && !best; rad++) {
        for (dy = -rad; dy <= rad; dy++) {
          for (dx = -rad; dx <= rad; dx++) {
            nx = gcx + dx; ny = gcy + dy;
            if (nx < 0 || nx >= GW || ny < 0 || ny >= GH) continue;
            wx = nx * CELL + CELL * 0.5; wy = ny * CELL + CELL * 0.5;
            if (isWalkable(mapId, wx, wy)) {
              dist = Math.hypot(wx - gx, wy - gy);
              if (dist < bestD) { bestD = dist; best = [nx, ny]; }
            }
          }
        }
      }
      if (!best) return [];
      gcx = best[0]; gcy = best[1];
    }

    var startKey = scy * GW + scx;
    var goalKey = gcy * GW + gcx;
    if (startKey === goalKey) return [{ x: gx, y: gy }];

    var open = [startKey];
    var inOpen = new Uint8Array(GW * GH);
    var closed = new Uint8Array(GW * GH);
    var cameFrom = new Int32Array(GW * GH);
    var gScore = new Float32Array(GW * GH);
    var fScore = new Float32Array(GW * GH);
    var k;
    for (k = 0; k < GW * GH; k++) { cameFrom[k] = -1; gScore[k] = 1e9; fScore[k] = 1e9; }
    gScore[startKey] = 0;
    fScore[startKey] = Math.hypot(gcx - scx, gcy - scy);
    inOpen[startKey] = 1;

    var dirs = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[-1,1,1.414],[1,-1,1.414],[-1,-1,1.414]];
    var iter = 0;
    while (open.length && iter++ < 2200) {
      var bestI = 0, i;
      for (i = 1; i < open.length; i++) {
        if (fScore[open[i]] < fScore[open[bestI]]) bestI = i;
      }
      var curr = open.splice(bestI, 1)[0];
      inOpen[curr] = 0;
      if (curr === goalKey) {
        var path = [];
        var cur = curr;
        while (cur !== -1 && cur !== startKey) {
          path.push({ x: (cur % GW) * CELL + CELL * 0.5, y: Math.floor(cur / GW) * CELL + CELL * 0.5 });
          cur = cameFrom[cur];
        }
        path.reverse();
        if (path.length && isWalkable(mapId, gx, gy)) {
          path[path.length - 1] = { x: gx, y: gy };
        }
        return path;
      }
      closed[curr] = 1;
      var cx = curr % GW, cy = Math.floor(curr / GW);
      for (var d = 0; d < dirs.length; d++) {
        var nnx = cx + dirs[d][0], nny = cy + dirs[d][1];
        if (nnx < 0 || nnx >= GW || nny < 0 || nny >= GH) continue;
        var nk = nny * GW + nnx;
        if (closed[nk]) continue;
        var wxx = nnx * CELL + CELL * 0.5, wyy = nny * CELL + CELL * 0.5;
        if (!isWalkable(mapId, wxx, wyy)) continue;
        var tent = gScore[curr] + dirs[d][2];
        if (tent < gScore[nk]) {
          cameFrom[nk] = curr;
          gScore[nk] = tent;
          fScore[nk] = tent + Math.hypot(gcx - nnx, gcy - nny);
          if (!inOpen[nk]) { open.push(nk); inOpen[nk] = 1; }
        }
      }
    }
    return [];
  }

  window.HirayaNav = {
    MAP_W: MAP_W,
    MAP_H: MAP_H,
    isWalkable: isWalkable,
    canStand: canStand,
    findPathAStar: findPathAStar
  };
})();
