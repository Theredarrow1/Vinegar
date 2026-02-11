const fs = require("fs");
const path = require("path");

const distDir = path.join(__dirname, "..", "dist");

// Ensure dist directory exists
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy manifest.json
fs.copyFileSync(
  path.join(__dirname, "..", "manifest.json"),
  path.join(distDir, "manifest.json")
);

console.log("Extension build complete");
