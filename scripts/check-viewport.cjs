const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const vpJs = fs.readFileSync(path.join(root, "dist/mobile-viewport.js"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

const vpIdx = html.indexOf("dist/mobile-viewport.js");
const gameIdx = html.indexOf("dist/game.js");
if (vpIdx === -1 || vpIdx > gameIdx) { console.error("FAIL: viewport script order"); process.exit(1); }
if (!html.includes('id="landscapeLock"') || !html.includes('id="btnLockLandscape"')) {
  console.error("FAIL: missing mandatory landscape lock overlay"); process.exit(1);
}
if (!vpJs.includes("HirayaOrientation") || !vpJs.includes('orientation.lock("landscape")')) {
  console.error("FAIL: missing Screen Orientation API landscape lock"); process.exit(1);
}
if (manifest.orientation !== "landscape") {
  console.error("FAIL: manifest.json orientation must be landscape"); process.exit(1);
}
console.log("PASS: viewport order, landscape lock overlay, Orientation API, and PWA manifest verified.");
