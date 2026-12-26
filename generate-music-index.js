const fs = require("fs");
const path = require("path");

const root = __dirname;
const musicRoot = path.join(root, "sheet-music");
const output = path.join(root, "music-index.json");

function walk(folder) {
  const entries = fs.readdirSync(folder, { withFileTypes: true });
  const pdfs = [];

  for (const entry of entries) {
    const fullPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      // Include PDFs in nested folders too, keeping their relative path.
      for (const nested of walk(fullPath)) {
        pdfs.push(path.join(entry.name, nested).split(path.sep).join("/"));
      }
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
      pdfs.push(entry.name);
    }
  }
  return pdfs;
}

const index = {};
if (fs.existsSync(musicRoot)) {
  for (const entry of fs.readdirSync(musicRoot, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      index[entry.name] = walk(path.join(musicRoot, entry.name)).sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: "base" })
      );
    }
  }
}

fs.writeFileSync(output, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log("Sheet music index updated: " + output);
