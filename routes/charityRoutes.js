// routes/charityRoutes.js

import express from "express";
import {
  getCharities,
  selectCharity,
  getUserCharity
} from "../controllers/charityController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getCharities);
router.post("/select", authMiddleware, selectCharity);
router.get("/me", authMiddleware, getUserCharity);

export default router;