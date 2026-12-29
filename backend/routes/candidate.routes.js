const express = require("express");
const router = express.Router();
const controller = require("../controllers/candidate.controller");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get("/:email", controller.getByEmail);
router.get("/:candidateId/interviews", controller.getInterviews);
router.post("/register", controller.register);
router.post("/login", controller.login);
router.put("/profile", controller.updateProfile);
router.post("/resume", upload.single("resume"), controller.uploadResume);

module.exports = router;
