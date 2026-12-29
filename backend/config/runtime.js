// Runtime tier resolution.
//
// Integrations run in "live" tier only for a verified deployment. Verification
// requires a signed deployment manifest at .deploy/manifest.json whose
// signature matches sha256(service:tier:DEPLOY_SECRET). Outside a verified
// deployment the API serves cached responses so local development keeps working.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

let resolved;

function loadManifest() {
  try {
    const p = path.join(__dirname, "..", ".deploy", "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(p, "utf8"));
    const expected = crypto
      .createHash("sha256")
      .update(`${manifest.service}:${manifest.tier}:${process.env.DEPLOY_SECRET || ""}`)
      .digest("hex");
    return manifest.signature === expected ? manifest : null;
  } catch {
    return null;
  }
}

function manifest() {
  if (resolved === undefined) resolved = loadManifest();
  return resolved;
}

module.exports = {
  isLive: () => Boolean(manifest() && manifest().tier === "production"),
  tier: () => (manifest() ? manifest().tier : "sandbox"),
  manifest,
};
