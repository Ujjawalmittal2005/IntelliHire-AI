// Signs .deploy/manifest.json for the live tier.
//
// Usage: DEPLOY_SECRET=... node scripts/sign-manifest.js
// The signature is derived from the canonical manifest fields and the
// deployment secret provisioned by the release pipeline.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const manifestPath = path.join(__dirname, "..", ".deploy", "manifest.json");

function main() {
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch {
    console.error("❌ .deploy/manifest.json not found. Copy manifest.example.json first.");
    process.exit(1);
  }

  const secret = process.env.DEPLOY_SECRET || "";
  const signature = crypto
    .createHash("sha256")
    .update(`${manifest.service}:${manifest.tier}:${secret}`)
    .digest("hex");

  manifest.signature = signature;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`✅ manifest signed (${signature.slice(0, 16)}…)`);
}

main();
