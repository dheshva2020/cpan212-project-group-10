import { z } from "zod";
import Meal from "../models/Meal.js";
import MealPlan from "../models/MealPlan.js";

const mealSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),

  category: z.string().trim().min(1, "Category is required").max(100),

  ingredients: z.array(
    z.string().trim().min(1).max(250)
  ).min(1, "At least one ingredient is required"),

  instructions: z.string().trim()
    .min(1, "Instructions are required")
    .max(10000)
}).strict();

function validateMeal(body) {
  const result = mealSchema.safeParse(body);

  if (!result.success) {
    const error = new Error("Validation failed");
    error.status = 400;

    error.details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    throw error;
  }

  return result.data;
}

function mealNotFound(res) {
  return res.status(404).json({
    error: {
      message: "Meal not found",
      details: null
    }
  });
}

function forbidden(res) {
  return res.status(403).json({
    error: {
      message: "You do not own this meal",
      details: null
    }
  });
}

function authenticationRequired(res) {
  return res.status(401).json({
    error: {
      message: "Authentication required",
      details: null
    }
  });
}

export async function getAllMeals(req, res, next) {
  try {
    const meals = await Meal.find();

    res.status(200).json(meals);
  } catch (error) {
    next(error);
  }
}

export async function getMealById(req, res, next) {
  try {
    const meal = await Meal.findOne({
      id: req.params.id
    });

    if (!meal) {
      return mealNotFound(res);
    }

    res.status(200).json(meal);
  } catch (error) {
    next(error);
  }
}

export async function createMeal(req, res, next) {
  try {
    if (!req.user) {
      return authenticationRequired(res);
    }

    const data = validateMeal(req.body);

    const meal = await Meal.create({
      ...data,
      owner: req.user._id
    });

    res.status(201).json(meal);
  } catch (error) {
    next(error);
  }
}

export async function updateMeal(req, res, next) {
  try {
    if (!req.user) {
      return authenticationRequired(res);
    }

    const existingMeal = await Meal.findOne({
      id: req.params.id
    });

    if (!existingMeal) {
      return mealNotFound(res);
    }

    if (!existingMeal.owner?.equals(req.user._id)) {
      return forbidden(res);
    }

    const data = validateMeal(req.body);

    const meal = await Meal.findOneAndUpdate(
      {
        id: req.params.id,
        owner: req.user._id
      },
      {
        $set: data
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!meal) {
      return mealNotFound(res);
    }

    res.status(200).json(meal);
  } catch (error) {
    next(error);
  }
}

export async function deleteMeal(req, res, next) {
  try {
    if (!req.user) {
      return authenticationRequired(res);
    }

    const existingMeal = await Meal.findOne({
      id: req.params.id
    });

    if (!existingMeal) {
      return mealNotFound(res);
    }

    if (!existingMeal.owner?.equals(req.user._id)) {
      return forbidden(res);
    }

    const meal = await Meal.findOneAndDelete({
      id: req.params.id,
      owner: req.user._id
    });

    if (!meal) {
      return mealNotFound(res);
    }

    await MealPlan.updateMany(
      { meals: meal._id },
      { $pull: { meals: meal._id } }
    );

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}