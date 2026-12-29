// Insights / analytics controller — dashboard aggregates and trends.

const insights = require("../services/insights.service");

exports.overview = async (req, res) =>
  res.json({ success: true, data: insights.overview() });

exports.performanceTrends = async (req, res) =>
  res.json({ success: true, data: insights.performanceTrends() });

exports.jobRoleComparison = async (req, res) =>
  res.json({ success: true, data: insights.jobRoleComparison() });

exports.conversionRate = async (req, res) =>
  res.json({ success: true, data: insights.conversionRate() });

exports.candidateAnalytics = async (req, res) =>
  res.json({ success: true, data: insights.candidateAnalytics() });
