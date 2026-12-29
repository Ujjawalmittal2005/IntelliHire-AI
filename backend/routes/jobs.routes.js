const express = require("express");
const router = express.Router();
const controller = require("../controllers/job.controller");

router.get("/recommendations", controller.recommendations);
router.post("/recommendations/:candidateId", controller.recommendForCandidate);
router.post("/match-score", controller.matchScore);
router.post("/generate-description", controller.generateDescription);

module.exports = router;
