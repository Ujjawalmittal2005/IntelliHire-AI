const express = require("express");
const router = express.Router();
const controller = require("../controllers/interview.controller");
const auth = require("../middleware/auth.middleware");

router.post("/admin/sessions", auth, auth.requireRole("admin"), controller.createAdminSession);
router.get("/admin/sessions", auth, auth.requireRole("admin"), controller.listAdminSessions);
router.post("/redeem", auth, auth.ownCandidate, controller.redeemSession);
router.get("/session/:id", auth, auth.ownCandidate, controller.getSession);
router.post("/start", controller.start);
router.post("/:id/answer", auth, controller.submitAnswer);
router.get("/:id/report", auth, controller.getReport);
router.get("/:id/status", auth, controller.getStatus);
router.get("/candidate/:candidateId/reports", auth, auth.ownCandidate, controller.listReports);
router.get("/report/:id", auth, auth.ownCandidate, controller.getReportById);

module.exports = router;
