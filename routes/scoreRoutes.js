import express from "express";
import { addScore } from "../controllers/scoreController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/add", authMiddleware, addScore);

export default router;