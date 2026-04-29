import express from "express";
import { runDraw } from "../controllers/drawController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/run", authMiddleware, runDraw);

export default router;