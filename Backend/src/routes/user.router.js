import express from "express";
import { register, login, getMe } from "../Controllers/user.controller.js";
import authMiddleware from "../middlewares/authMiddleware.js";
const { protect } = authMiddleware;
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);

export default router;
