import express from "express";
import { uploadProof, getMyWinnings } from "../controllers/winnerController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/upload-proof", authMiddleware, uploadProof);
router.get("/my", authMiddleware, getMyWinnings);

export default router;