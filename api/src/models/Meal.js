import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

const mealSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: randomUUID,
      unique: true,
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100
    },

    category: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100
    },

    ingredients: {
      type: [{
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 250
      }],
      required: true,
      validate: {
        validator: (value) =>
          Array.isArray(value) && value.length > 0,
        message: "At least one ingredient is required"
      }
    },

    instructions: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 10000
    },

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

const Meal = mongoose.model("Meal", mealSchema);

export default Meal;