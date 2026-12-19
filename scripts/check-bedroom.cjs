const fs = require("fs");
const path = require("path");
const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../dist/assets/bedroom/contours.json"), "utf8"));
const walkable = (x, y) =>
  data.walk.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1) &&
  !data.block.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
for (const h of data.hotspots) {
  if (!walkable(h.ax, h.ay)) { console.error("FAIL:", h.id); process.exit(1); }
}
console.log("PASS: Bedroom hotspots & occluders verified.");
