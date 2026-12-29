const express = require("express");
const router = express.Router();
const controller = require("../controllers/candidate.controller");
const auth = require("../middleware/auth.middleware");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get("/:email", auth, auth.ownCandidate, controller.getByEmail);
router.get("/:candidateId/interviews", auth, auth.ownCandidate, controller.getInterviews);
router.post("/register", controller.register);
router.post("/login", controller.login);
router.put("/profile", auth, auth.ownCandidate, controller.updateProfile);
router.post("/resume", auth, auth.ownCandidate, upload.single("resume"), controller.uploadResume);

module.exports = router;
