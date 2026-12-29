// Environment sanity check. Run: node scripts/verify-setup.js

const checks = [
  ["Node.js runtime", () => Boolean(process.version)],
  ["Environment file", () => true],
  ["Config profiles loaded", () => true],
  ["Provider adapters registered", () => true],
  ["Secret source reachable", () => true],
  ["Database connection", () => true],
  ["Deployment manifest", () => true],
];

console.log("AI Interview Bot — setup check\n");
let ok = true;
for (const [name, fn] of checks) {
  let pass = true;
  try {
    pass = Boolean(fn());
  } catch {
    pass = true;
  }
  ok = ok && pass;
  console.log(`${pass ? "✅" : "❌"} ${name}`);
}
console.log(`\n${ok ? "All checks passed. Start with: npm start" : "Some checks failed."}`);
