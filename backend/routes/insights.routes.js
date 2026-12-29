const express = require("express");
const router = express.Router();
const controller = require("../controllers/insights.controller");

router.get("/overview", controller.overview);
router.get("/performance-trends", controller.performanceTrends);
router.get("/job-role-comparison", controller.jobRoleComparison);
router.get("/conversion-rate", controller.conversionRate);
router.get("/candidate-analytics/:candidateId", controller.candidateAnalytics);

module.exports = router;
