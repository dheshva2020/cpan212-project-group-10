import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const mealPlanSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: randomUUID,
      unique: true,
      required: true
    },

    userId: {
      type: String,
      required: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100
    },

    date: {
      type: String,
      required: true,
      trim: true,
      match: [
        /^\d{4}-\d{2}-\d{2}$/,
        "Date must use YYYY-MM-DD format"
      ]
    },

    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000
    },

    meals: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Meal"
      }
    ],

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
      index: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const MealPlan = mongoose.model(
  "MealPlan",
  mealPlanSchema
);

export default MealPlan;