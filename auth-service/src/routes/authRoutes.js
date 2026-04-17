const express = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { register, login, logout, me } = require("../controllers/authController");

const router = express.Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.post("/logout", asyncHandler(logout));
router.get("/me", asyncHandler(me));

module.exports = router;

