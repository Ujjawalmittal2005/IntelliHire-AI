// Normalizes live behavioral metrics (engagement, eye contact, posture,
// confidence) submitted by the client into an aggregate behavior score.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

module.exports = {
  summarize: (metrics = {}) => {
    const hasMetrics = [
      metrics.engagementScore,
      metrics.confidenceScore,
      metrics.eyeContactPercent,
      metrics.postureScore,
      metrics.overallBehaviorScore,
    ].some((value) => value !== undefined && value !== null && value !== "");
    const engagement = num(metrics.engagementScore, 0);
    const confidence = num(metrics.confidenceScore, 0);
    const eyeContact = num(metrics.eyeContactPercent, 0);
    const posture = num(metrics.postureScore, 0);
    const overall = Math.round((confidence + eyeContact) / 2);
    return {
      hasMetrics,
      averageEngagement: engagement,
      averageConfidence: confidence,
      eyeContactPercent: eyeContact,
      averagePosture: posture,
      overallScore: overall,
    };
  },
};
