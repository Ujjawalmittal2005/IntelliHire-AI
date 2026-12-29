const express = require("express");
const router = express.Router();
const controller = require("../controllers/interview.controller");
const auth = require("../middleware/auth.middleware");

router.post("/admin/sessions", auth, auth.requireRole("admin"), controller.createAdminSession);
router.get("/admin/sessions", auth, auth.requireRole("admin"), controller.listAdminSessions);
router.post("/redeem", auth, controller.redeemSession);
router.get("/session/:id", auth, controller.getSession);
router.post("/start", controller.start);
router.post("/:id/answer", auth.optional, controller.submitAnswer);
router.get("/:id/report", auth.optional, controller.getReport);
router.get("/:id/status", controller.getStatus);
router.get("/candidate/:candidateId/reports", controller.listReports);
router.get("/report/:id", auth.optional, controller.getReportById);

module.exports = router;
