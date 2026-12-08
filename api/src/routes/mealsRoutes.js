import express from "express";

import {
  getAllMeals,
  getMealById,
  createMeal,
  updateMeal,
  deleteMeal
} from "../controllers/mealsController.js";

import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

// Public routes
router.get("/", getAllMeals);
router.get("/:id", getMealById);

// Protected routes
router.post("/", requireAuth, createMeal);
router.put("/:id", requireAuth, updateMeal);
router.delete("/:id", requireAuth, deleteMeal);

export default router;