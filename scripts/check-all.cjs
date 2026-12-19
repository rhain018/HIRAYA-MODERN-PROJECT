const fs = require("fs");
const path = require("path");
require("./check-viewport.cjs");
require("./check-bedroom.cjs");
require("./check-dusk.cjs");
const required = [
  "dist/assets/bedroom/room-painting.jpg",
  "dist/assets/bedroom/occluders/bottom-wall.png",
  "dist/assets/bedroom/occluders/tv-boxes.png",
  "dist/assets/bedroom/occluders/shelf-baskets.png",
  "dist/assets/dusk/dapithapon-map.jpg",
  "dist/assets/dusk/occluders/street-foreground.png",
  "dist/assets/dusk/occluders/tindang-luz-awning.png",
  "dist/assets/balete/balete-map.jpg",
  "dist/assets/balete/occluders/balete-canopy.png",
  "dist/assets/balete/occluders/foreground-fence.png",
  "dist/assets/balete/occluders/bridge-railing.png",
  "dist/assets/title/title-mural.jpg",
  "dist/assets/animation/lakan-sheet.png",
  "dist/assets/animation/tala-sheet.png",
  "dist/assets/animation/aling-luz-sheet.png",
  "dist/assets/animation/mang-kardo-sheet.png",
  "dist/assets/animation/bantay-sheet.png"
];
for (const r of required) {
  if (!fs.existsSync(path.resolve(__dirname, "..", r))) {
    console.error("FAIL missing asset:", r); process.exit(1);
  }
}
console.log("PASS: All 17 runtime art, NPC, and occluder assets verified.");
