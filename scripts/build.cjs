/* Syncs src/ -> dist/ and assets/*.json -> dist/assets/ + dist/dusk-data.js */
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const srcDir = path.join(root, "src");
const distDir = path.join(root, "dist");

for (const fn of fs.readdirSync(srcDir)) {
  if (fn.endsWith(".js") && fn !== "dusk-data.js") {
    fs.copyFileSync(path.join(srcDir, fn), path.join(distDir, fn));
  }
}

const bedroom = JSON.parse(fs.readFileSync(path.join(root, "assets/bedroom/contours.json"), "utf8"));
const dusk = JSON.parse(fs.readFileSync(path.join(root, "assets/dusk/district.json"), "utf8"));
const balete = JSON.parse(fs.readFileSync(path.join(root, "assets/balete/balete.json"), "utf8"));

fs.writeFileSync(path.join(root, "dist/assets/bedroom/contours.json"), JSON.stringify(bedroom, null, 2));
fs.writeFileSync(path.join(root, "dist/assets/dusk/district.json"), JSON.stringify(dusk, null, 2));
fs.writeFileSync(path.join(root, "dist/assets/balete/balete.json"), JSON.stringify(balete, null, 2));

const dataJs =
  "/* HIRAYA v3 — Synchronized Map Registry, Occluders & Asset Manifest */\n" +
  "(function () {\n  \"use strict\";\n" +
  "  window.HIRAYA_MAPS = " + JSON.stringify({ bedroom, dapithapon: dusk, balete }, null, 2) + ";\n" +
  "  window.HIRAYA_ASSET_MANIFEST = {\n" +
  "    bedroom: \"dist/assets/bedroom/room-painting.jpg\",\n" +
  "    dapithapon: \"dist/assets/dusk/dapithapon-map.jpg\",\n" +
  "    balete: \"dist/assets/balete/balete-map.jpg\",\n" +
  "    title: \"dist/assets/title/title-mural.jpg\",\n" +
  "    lakan: \"dist/assets/animation/lakan-sheet.png\",\n" +
  "    tala: \"dist/assets/animation/tala-sheet.png\",\n" +
  "    lakanPortrait: \"dist/assets/animation/lakan-portrait.png\",\n" +
  "    talaPortrait: \"dist/assets/animation/tala-portrait.png\",\n" +
  "    alingLuz: \"dist/assets/animation/aling-luz-sheet.png\",\n" +
  "    mangKardo: \"dist/assets/animation/mang-kardo-sheet.png\",\n" +
  "    bantay: \"dist/assets/animation/bantay-sheet.png\",\n" +
  "    occ_bed_bottom: \"dist/assets/bedroom/occluders/bottom-wall.png\",\n" +
  "    occ_bed_tv: \"dist/assets/bedroom/occluders/tv-boxes.png\",\n" +
  "    occ_bed_shelf: \"dist/assets/bedroom/occluders/shelf-baskets.png\",\n" +
  "    occ_dusk_fg: \"dist/assets/dusk/occluders/street-foreground.png\",\n" +
  "    occ_dusk_awning: \"dist/assets/dusk/occluders/tindang-luz-awning.png\",\n" +
  "    occ_balete_canopy: \"dist/assets/balete/occluders/balete-canopy.png\",\n" +
  "    occ_balete_fence: \"dist/assets/balete/occluders/foreground-fence.png\",\n" +
  "    occ_balete_bridge: \"dist/assets/balete/occluders/bridge-railing.png\"\n" +
  "  };\n})();\n";

fs.writeFileSync(path.join(srcDir, "dusk-data.js"), dataJs);
fs.writeFileSync(path.join(distDir, "dusk-data.js"), dataJs);
console.log("Build v3 complete.");
