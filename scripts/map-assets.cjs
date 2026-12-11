const fs = require("node:fs");
const read = (name) =>
  fs.readFileSync(require.resolve("leaflet/dist/" + name), "utf8");
fs.writeFileSync(
  "src/map-assets.ts",
  "export const css=" +
    JSON.stringify(read("leaflet.css")) +
    ";\nexport const js=" +
    JSON.stringify(read("leaflet.js")) +
    ";\n",
);
