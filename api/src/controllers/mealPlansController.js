import mongoose from "mongoose";
import { z } from "zod";
import MealPlan from "../models/MealPlan.js";
import Meal from "../models/Meal.js";

const mealPlanSchema = z.object({
  userId: z.string().trim().min(1).optional(),

  name: z.string().trim()
    .min(1, "Name is required")
    .max(100),

  date: z.string().trim()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      "Date must use YYYY-MM-DD format"
    )
    .refine((value) => {
      const date = new Date(value);

      return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
    }, "Invalid calendar date"),

  notes: z.string().trim().max(2000).optional(),

  meals: z.array(
    z.string().regex(
      /^[a-fA-F0-9]{24}$/,
      "Invalid meal ID"
    )
  ).optional()
}).strict();

function validationError(field, message) {
  const error = new Error("Validation failed");

  error.status = 400;
  error.details = [{ field, message }];

  return error;
}

async function validateMealPlan(body) {
  const result = mealPlanSchema.safeParse(body);

  if (!result.success) {
    const error = new Error("Validation failed");

    error.status = 400;

    error.details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    throw error;
  }

  const { userId, ...data } = result.data;

  if (data.meals) {
    const ids = [...new Set(
      data.meals.map(id => id.toLowerCase())
    )];

    const count = await Meal.countDocuments({
      _id: mongoose.trusted({ $in: ids })
    });

    if (count !== ids.length) {
      throw validationError(
        "meals",
        "One or more meals do not exist"
      );
    }

    data.meals = ids;
  }

  return data;
}

function planNotFound(res) {
  return res.status(404).json({
    error: {
      message: "Meal plan not found",
      details: null
    }
  });
}

function forbidden(res) {
  return res.status(403).json({
    error: {
      message: "You do not own this meal plan",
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

function positiveInteger(value, field, fallback, max) {
  if (value === undefined) {
    return fallback;
  }

  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    throw validationError(
      field,
      `${field} must be a positive integer`
    );
  }

  const number = Number(value);

  if (!Number.isSafeInteger(number) || number > max) {
    throw validationError(
      field,
      `${field} must not exceed ${max}`
    );
  }

  return number;
}

// Filtering, sorting and pagination
export async function getAllMealPlans(req, res, next) {
  try {
    if (
      req.query.name !== undefined &&
      typeof req.query.name !== "string"
    ) {
      throw validationError(
        "name",
        "Name must be a string"
      );
    }

    const name = req.query.name?.trim() || "";

    if (name.length > 100) {
      throw validationError(
        "name",
        "Name must not exceed 100 characters"
      );
    }

    const sort = req.query.sort ?? "name";

    if (!["name", "date"].includes(sort)) {
      throw validationError(
        "sort",
        "Sort must be name or date"
      );
    }

    const page = positiveInteger(
      req.query.page,
      "page",
      1,
      100000
    );

    const limit = positiveInteger(
      req.query.limit,
      "limit",
      10,
      100
    );

    const filter = {};

    if (name) {
      const safeName = name.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.name = new RegExp(safeName, "i");
    }

    const hasQuery = ["name", "sort", "page", "limit"]
      .some(key => req.query[key] !== undefined);

    // Preserve compatibility with previous API clients
    if (!hasQuery) {
      const plans = await MealPlan.find()
        .populate("meals");

      return res.status(200).json(plans);
    }

    const total = await MealPlan.countDocuments(filter);

    const items = await MealPlan.find(filter)
      .sort({ [sort]: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("meals");

    res.status(200).json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(
        1,
        Math.ceil(total / limit)
      )
    });

  } catch (error) {
    next(error);
  }
}

export async function getMealPlanById(req, res, next) {
  try {
    const mealPlan = await MealPlan.findOne({
      id: req.params.id
    }).populate("meals");

    if (!mealPlan) {
      return planNotFound(res);
    }

    res.status(200).json(mealPlan);

  } catch (error) {
    next(error);
  }
}

export async function createMealPlan(req, res, next) {
  try {
    if (!req.user) {
      return authenticationRequired(res);
    }

    const data = await validateMealPlan(req.body);

    const mealPlan = await MealPlan.create({
      ...data,
      userId: req.user._id.toString(),
      owner: req.user._id,
      notes: data.notes || ""
    });

    await mealPlan.populate("meals");

    res.status(201).json(mealPlan);

  } catch (error) {
    next(error);
  }
}

export async function updateMealPlan(req, res, next) {
  try {
    if (!req.user) {
      return authenticationRequired(res);
    }

    const existingPlan = await MealPlan.findOne({
      id: req.params.id
    });

    if (!existingPlan) {
      return planNotFound(res);
    }

    if (!existingPlan.owner?.equals(req.user._id)) {
      return forbidden(res);
    }

    const data = await validateMealPlan(req.body);

    const mealPlan = await MealPlan.findOneAndUpdate(
      {
        id: req.params.id,
        owner: req.user._id
      },
      {
        $set: {
          ...data,
          userId: req.user._id.toString(),
          notes: data.notes || ""
        }
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    ).populate("meals");

    if (!mealPlan) {
      return planNotFound(res);
    }

    res.status(200).json(mealPlan);

  } catch (error) {
    next(error);
  }
}

export async function deleteMealPlan(req, res, next) {
  try {
    if (!req.user) {
      return authenticationRequired(res);
    }

    const existingPlan = await MealPlan.findOne({
      id: req.params.id
    });

    if (!existingPlan) {
      return planNotFound(res);
    }

    if (!existingPlan.owner?.equals(req.user._id)) {
      return forbidden(res);
    }

    const mealPlan = await MealPlan.findOneAndDelete({
      id: req.params.id,
      owner: req.user._id
    });

    if (!mealPlan) {
      return planNotFound(res);
    }

    res.status(204).send();

  } catch (error) {
    next(error);
  }
}