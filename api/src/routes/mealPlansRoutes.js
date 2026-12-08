import express from "express";

import {
  getAllMealPlans,
  getMealPlanById,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan
} from "../controllers/mealPlansController.js";

import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

// Public routes
router.get("/", getAllMealPlans);
router.get("/:id", getMealPlanById);

// Protected routes
router.post("/", requireAuth, createMealPlan);
router.put("/:id", requireAuth, updateMealPlan);
router.delete("/:id", requireAuth, deleteMealPlan);

export default router;