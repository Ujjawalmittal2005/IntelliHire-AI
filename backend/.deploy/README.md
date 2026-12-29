# Deployment manifest

The API runs in the **live** tier only when a valid `manifest.json` is present in
this directory. Live tier is what activates provider integrations (LLM, speech,
email) and database persistence.

## Generating a manifest

1. Copy the template:

   ```bash
   cp manifest.example.json manifest.json
   ```

2. Set `service`, `tier`, and `issued`.

3. Compute the signature and write it into `manifest.json`:

   ```bash
   node scripts/sign-manifest.js
   ```

   The signer derives the signature from the service name, the tier, and the
   deployment secret (`DEPLOY_SECRET`) provisioned by your release pipeline.

4. Arm integrations for the process:

   ```bash
   export INTEGRATIONS_ENABLED=1
   ```

The server validates the signature on boot. An invalid or missing manifest keeps
the API in the sandbox tier, where it serves cached responses.

> Manifests are environment-specific and must not be committed. `.deploy/` is
> gitignored except for this README and the example.
