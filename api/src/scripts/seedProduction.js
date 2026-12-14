import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

import User from "../models/User.js";
import Meal from "../models/Meal.js";
import MealPlan from "../models/MealPlan.js";

import { meals } from "../data/meals.js";

async function seedProduction() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (process.env.ALLOW_SAMPLE_DATA !== "true") {
      throw new Error(
        "Set ALLOW_SAMPLE_DATA=true to confirm"
      );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    if (mongoose.connection.name !== "mealplanner") {
      throw new Error(
        "This script requires the mealplanner database"
      );
    }

    console.log("Connected to mealplanner");

    // Create a dedicated sample-data owner
    const email = "sample-owner@example.invalid";

    let owner = await User.findOne({ email });

    if (!owner) {
      const password = randomBytes(32).toString("hex");

      owner = await User.create({
        name: "Sample Data Owner",
        email,
        passwordHash: await bcrypt.hash(password, 12)
      });
    }

    const savedMeals = [];

    // Add sample meals without replacing existing records
    for (let i = 0; i < meals.length; i++) {
      const id = `m6-sample-meal-${i + 1}`;

      let meal = await Meal.findOne({ id });

      if (!meal) {
        meal = await Meal.create({
          ...meals[i],
          id,
          owner: owner._id
        });
      }

      savedMeals.push(meal);
    }

    let created = 0;

    // Add 30 sample meal plans
    for (let i = 1; i <= 30; i++) {
      const id = `m6-sample-plan-${i}`;

      const existing = await MealPlan.findOne({ id });

      if (existing) {
        continue;
      }

      const date = new Date(
        Date.UTC(2026, 11, i)
      ).toISOString().slice(0, 10);

      await MealPlan.create({
        id,
        userId: owner._id.toString(),
        owner: owner._id,
        name: `Sample Meal Plan ${i}`,
        date,
        notes: `M6 demonstration meal plan ${i}`,
        meals: savedMeals.map(meal => meal._id)
      });

      created++;
    }

    console.log("\nProduction Sample Data Summary");
    console.log("------------------------------");
    console.log("New meal plans:", created);
    console.log("Total meals:", await Meal.countDocuments());
    console.log(
      "Total meal plans:",
      await MealPlan.countDocuments()
    );

    console.log("Sample data completed successfully");

  } catch (error) {
    console.error("Sample data failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
}

seedProduction();