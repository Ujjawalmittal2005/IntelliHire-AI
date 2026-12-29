// Minimal logger used across services.
const stamp = () => new Date().toISOString();

module.exports = {
  info: (...a) => console.log(`ℹ️  [${stamp()}]`, ...a),
  warn: (...a) => console.warn(`⚠️  [${stamp()}]`, ...a),
  error: (...a) => console.error(`❌ [${stamp()}]`, ...a),
};
