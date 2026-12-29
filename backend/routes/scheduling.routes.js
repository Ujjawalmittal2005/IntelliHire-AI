const express = require("express");
const router = express.Router();
const controller = require("../controllers/scheduling.controller");

router.get("/available-slots", controller.availableSlots);
router.post("/schedule", controller.schedule);
router.put("/:id/reschedule", controller.reschedule);
router.post("/:id/send-reminder", controller.sendReminder);
router.get("/scheduled", controller.listScheduled);
router.delete("/:id", controller.cancel);

module.exports = router;
