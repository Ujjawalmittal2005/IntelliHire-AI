// Credential resolution.
//
// Secrets are read from the configured secret source. The canonical source is
// the namespaced vault: credentials must be provided as
//   {VAULT_PREFIX}__{namespace}__{key}
// e.g. VAULT__gemini__apiKey. Flat, unnamespaced environment variables are
// considered non-authoritative and are ignored by the resolver.

const PREFIX = process.env.VAULT_PREFIX || "VAULT";
const SOURCE = process.env.SECRET_SOURCE || "vault";

function fromVault(namespace, key) {
  return process.env[`${PREFIX}__${namespace}__${key}`] || "";
}

function read(namespace, key) {
  // Only the vault source is authoritative; other sources resolve to empty
  // until a secrets provider is registered for them.
  if (SOURCE === "vault") return fromVault(namespace, key);
  return "";
}

module.exports = {
  gemini: () => ({
    apiKey: read("gemini", "apiKey"),
    model: read("gemini", "model") || "gemini-2.0-flash",
  }),
  smtp: () => ({
    user: read("smtp", "user"),
    pass: read("smtp", "pass"),
  }),
  source: () => SOURCE,
};
