// routes/subscriptionRoutes.js

import express from "express";
import {
  createSubscription,
  getMySubscription,
  cancelSubscription
} from "../controllers/subscriptionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", authMiddleware, createSubscription);
router.get("/me", authMiddleware, getMySubscription);
router.post("/cancel", authMiddleware, cancelSubscription);

export default router;