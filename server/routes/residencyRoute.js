// server/routes/residencyRoute.js
import express from "express";
import { createResidency, getAllResidencies, getResidency, deleteResidency } from "../controllers/resdCntrl.js";

const router = express.Router();

// ✅ Public route - no authentication required
router.post("/create", createResidency);

// ✅ Public routes - specific routes before parameterized routes
router.get("/allresd", getAllResidencies);

// ✅ Public delete route - no authentication required (before get by id)
router.delete("/:id", deleteResidency);

// ✅ Public get by id route
router.get("/:id", getResidency);

export { router as residencyRoute };
