// Startup status banner.

const providers = require("../config/providers.json");
const features = require("../config/features");

module.exports = function banner(port) {
  console.log("┌─ AI Interview Bot · API");
  console.log(`│  port           : ${port}`);
  console.log(`│  default provider: ${providers.default}`);
  for (const [name, cfg] of Object.entries(providers.providers)) {
    console.log(`│  provider ${name.padEnd(10)}: ${cfg.enabled ? "registered" : "disabled"}`);
  }
  for (const flag of Object.keys(features.DECLARED)) {
    console.log(`│  feature  ${flag.padEnd(20)}: ${features.DECLARED[flag] ? "on" : "off"}`);
  }
  console.log("└─ ready");
};
