import express from "express";
import {
  runDrawAdmin,
  getAllUsers,
  getAllWinners,
  verifyWinner,
  createCharity,
  getDonations,
} from "../controllers/adminController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// 🔒 All admin routes protected
router.use(authMiddleware, adminMiddleware);

router.post("/draw", runDrawAdmin);
router.get("/users", getAllUsers);
router.get("/winners", getAllWinners);
router.post("/verify-winner", verifyWinner);
router.post("/charity", createCharity);
router.get("/donations", authMiddleware, getDonations);
export default router;