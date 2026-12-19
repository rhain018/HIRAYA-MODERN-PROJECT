const fs = require("fs");
const path = require("path");
for (const rel of ["dist/assets/dusk/district.json", "dist/assets/balete/balete.json"]) {
  const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, "..", rel), "utf8"));
  const walkable = (x, y) =>
    data.walk.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1) &&
    !data.block.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  if (!walkable(data.spawn.x, data.spawn.y)) { console.error("FAIL spawn:", data.id); process.exit(1); }
  for (const h of data.hotspots) {
    if (!walkable(h.ax, h.ay)) { console.error("FAIL hotspot:", data.id, h.id); process.exit(1); }
  }
  console.log("PASS:", data.id);
}
