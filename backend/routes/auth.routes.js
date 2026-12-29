const express = require("express");
const router = express.Router();
const controller = require("../controllers/auth.controller");

router.post("/register", controller.register);
router.post("/login", controller.login);
router.post("/admin-login", controller.adminLogin);
router.get("/me", require("../middleware/auth.middleware"), controller.me);

module.exports = router;
