const { test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
const token = require("../utils/token");
const auth = require("../middleware/auth.middleware");
const controller = require("../controllers/interview.controller");
const Candidate = require("../models/Candidate");
const Interview = require("../models/Interview");
const candidate = require("../controllers/candidate.controller");

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; },
  };
}

test("login requires a verified password and produces an expiring token", async () => {
  const password = crypto.randomUUID();
  const account = { passwordHash: await token.hash(password) };
  assert.equal(await token.checkPassword(account, password), true);
  assert.equal(await token.checkPassword(account, "wrong"), false);
  const claims = token.verify(token.sign({ sub: "a", role: "candidate" }));
  assert.equal(claims.sub, "a");
  assert.ok(claims.exp > claims.iat);
  assert.equal(token.verify(null), null);
});

test("candidate data belongs to the signed-in candidate", () => {
  const user = { sub: "a", email: "a@example.test", role: "candidate" };
  const res = response();
  auth.ownCandidate({ user, params: { candidateId: "b" } }, res, assert.fail);
  assert.equal(res.statusCode, 403);
  let allowed = false;
  auth.ownCandidate({ user, params: { candidateId: "a" } }, response(), () => { allowed = true; });
  assert.ok(allowed);
});

test("a duplicate registration never returns a session", async t => {
  t.mock.method(Candidate.prototype, "save", async () => { throw Object.assign(new Error(), { code: 11000 }); });
  const res = response();
  await candidate.register({ body: { name: "Example", email: "user@example.test", password: crypto.randomUUID() } }, res);
  assert.equal(res.statusCode, 409);
  assert.match(res.body.message, /already registered/);
  assert.equal(res.body.data, undefined);
});

test("guest reports require the matching interview session", async t => {
  t.mock.method(Interview, "findById", () => ({ lean: async () => ({ _id: "1", answers: [{ score: 83 }] }) }));
  for (const [sub, code] of [["1", 200], ["2", 404]]) {
    const res = response();
    await controller.getReport({ params: { id: "1" }, user: { role: "guest", sub } }, res);
    assert.equal(res.statusCode, code);
  }
});

test("registration outages are distinct from duplicate accounts", async t => {
  t.mock.method(Candidate.prototype, "save", async () => { throw new Error("Database unavailable"); });
  const res = response();
  await candidate.register({ body: { name: "Example", email: "new@example.test", password: crypto.randomUUID() } }, res);
  assert.equal(res.statusCode, 503);
  assert.match(res.body.message, /temporarily unavailable/);
  assert.equal(res.body.data, undefined);
});

test("a new account is saved before returning a candidate session", async t => {
  let saved;
  t.mock.method(Candidate.prototype, "save", async function () {
    await this.validate();
    saved = this;
  });
  const res = response();
  const password = crypto.randomUUID();
  await candidate.register({ body: { name: "Example", email: "New@example.test", password } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(saved.email, "new@example.test");
  assert.equal(await token.checkPassword(saved, password), true);
  assert.equal(token.verify(res.body.data.token).sub, saved.id);
  assert.equal(res.body.data.candidate.passwordHash, undefined);
});
