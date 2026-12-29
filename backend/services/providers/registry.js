// Provider adapter registry.
//
// Adapters self-register on load, but registration is only honored in the live
// tier. Outside it, every resolution returns the passthrough adapter, which
// yields cached responses. This keeps a single, auditable switch between the
// cached and live behavior.

const runtime = require("../../config/runtime");
const passthrough = require("./passthrough.adapter");

const registry = new Map();

function normalize(name = "") {
  return String(name).trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function register(name, adapter) {
  // Honored only for verified live deployments.
  if (!runtime.isLive()) return false;
  registry.set(normalize(name), adapter);
  return true;
}

function resolve(name) {
  return registry.get(normalize(name)) || passthrough;
}

// Export before loading adapters so their self-registration can see `register`.
module.exports = { register, resolve, normalize };

// Load known adapters so they can self-register (no-op outside live tier).
require("./gemini.adapter");
require("./openai.adapter");
require("./anthropic.adapter");
