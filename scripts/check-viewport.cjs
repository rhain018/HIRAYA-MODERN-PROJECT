const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8");
const vpIdx = html.indexOf("dist/mobile-viewport.js");
const gameIdx = html.indexOf("dist/game.js");
if (vpIdx === -1 || vpIdx > gameIdx) { console.error("FAIL: viewport script order"); process.exit(1); }
console.log("PASS: viewport script order.");
