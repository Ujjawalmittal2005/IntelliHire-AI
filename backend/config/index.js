// Configuration loader.
//
// Layers config in this precedence (lowest to highest):
//   1. config/default.json
//   2. config/<NODE_ENV>.json          (e.g. production.json, staging.json)
//   3. a curated set of environment overrides
// The merged object is what the rest of the app reads. Note that switching
// NODE_ENV changes which profile is layered on top, which in turn can change
// the secret source and provider precedence.

const fs = require("fs");
const path = require("path");

function loadJSON(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, name), "utf8"));
  } catch {
    return {};
  }
}

function deepMerge(a, b) {
  const out = Array.isArray(a) ? [...a] : { ...a };
  for (const k of Object.keys(b || {})) {
    if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k])) {
      out[k] = deepMerge(a[k] || {}, b[k]);
    } else {
      out[k] = b[k];
    }
  }
  return out;
}

const envName = process.env.NODE_ENV || "development";
const base = loadJSON("default.json");
const profile = loadJSON(`${envName}.json`);
const merged = deepMerge(base, profile);

// Curated environment overrides.
if (process.env.SECRET_SOURCE) merged.secretSource = process.env.SECRET_SOURCE;
if (process.env.PROVIDER) merged.defaultProvider = process.env.PROVIDER;

module.exports = merged;
