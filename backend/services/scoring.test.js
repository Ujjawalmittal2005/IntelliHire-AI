const { test } = require("node:test");
const assert = require("node:assert/strict");
const { grade } = require("./scoring.service");
const report = require("./reportGenerator.service");
const criterion = (credit, weight = 1) => ({ requirement: "Concept", reason: "Evidence", credit, weight });
const assessment = { correctness: 80, coverage: 50, feedback: "Review the missing rule." };
const mark = credit => grade({ ...assessment, criteria: [criterion(credit)] });

test("all 101 integer marks from 0 through 100 are reachable", () => {
  for (let score = 0; score <= 100; score++) assert.equal(mark(score).score, score);
  assert.equal(report.build({ answers: [mark(0), mark(100)] }).overallScore, 50);
  assert.equal(report.build({ answers: [mark(100)] }).overallScore, 100);
});

test("partial credit varies with evidence and weights, independent of diagnostics", () => {
  for (const [a, b, expected] of [[20,5,11],[80,40,56],[90,20,48],[100,95,97],[60,15,33]]) {
    const result = grade({ ...assessment, criteria: [criterion(a,2),criterion(b,3)] });
    assert.equal(result.score, expected);
    assert.match(result.feedback, /weight 2\/5/);
  }
  const live = grade({...assessment, criteria:[criterion(100,6),criterion(40,8),criterion(0,9)]});
  assert.equal(live.score, 40);
});

test("rejects invalid or missing credits instead of guessing a score", () => {
  for (const credit of [101, -1, 45.5, "55", undefined, null, NaN]) {
    assert.throws(() => mark(credit));
  }
  for (const criteria of [[], [criterion(10,0)], [null], [{...criterion(55),reason:" "}]]) {
    assert.throws(() => grade({ ...assessment, criteria }));
  }
});

test("reports preserve individual marks, feedback and average grades", () => {
  assert.equal(report.build({answers:[]}), null);
  const result = report.build({answers: [mark(1), mark(47), {...mark(99), answer:"private"}]});
  assert.equal(result.overallScore, 49);
  assert.deepEqual(result.questions.map(q => q.score), [1, 47, 99]);
  assert.equal(result.questions[2].answer, undefined);
  assert.match(result.questions[1].feedback, /47% credit/);
});
