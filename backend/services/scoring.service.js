// Gemini evaluates each requirement. Round only once after weighting the credits.
function grade({ criteria, correctness, coverage, feedback }) {
  const percent = n => Number.isInteger(n) && n >= 0 && n <= 100;
  const hasText = value => typeof value === "string" && value.trim().length > 0;
  if (!Array.isArray(criteria) || !criteria.length || criteria.length > 10 ||
      !criteria.every(item => item && hasText(item.requirement) && hasText(item.reason) &&
        Number.isInteger(item.weight) && item.weight >= 1 && item.weight <= 10 && percent(item.credit)) ||
      !percent(correctness) || !percent(coverage) || !hasText(feedback)) {
    throw new Error("Invalid assessment rubric");
  }

  const totalWeight = criteria.reduce((sum, item) => sum + item.weight, 0);
  const earned = criteria.reduce((sum, item) => sum + item.weight * item.credit, 0);
  const score = Math.round(earned / totalWeight);
  const details = criteria.map(({ requirement, credit, weight, reason }) =>
    `${requirement.trim()} (${credit}% credit, weight ${weight}/${totalWeight}) - ${reason.trim()}`
  );
  return {
    score,
    answerAccuracy: correctness,
    technicalAccuracy: correctness,
    coverage,
    feedback: [feedback.trim(), ...details].join("\n"),
  };
}

module.exports = { grade };
