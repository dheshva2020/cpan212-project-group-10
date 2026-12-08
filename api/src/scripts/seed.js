import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Meal from "../models/Meal.js";
import MealPlan from "../models/MealPlan.js";

import { meals } from "../data/meals.js";
import { mealPlans } from "../data/mealPlans.js";

async function seedDatabase() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (process.env.NODE_ENV !== "development") {
      throw new Error(
        "Seeding is allowed only in development mode"
      );
    }

    if (process.env.ALLOW_DB_RESET !== "true") {
      throw new Error(
        "Set ALLOW_DB_RESET=true to confirm database reset"
      );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const databaseName = mongoose.connection.name;

    if (databaseName !== "mealplanner_test") {
      throw new Error(
        "Database reset is allowed only in mealplanner_test"
      );
    }

    console.log("MongoDB connected successfully");
    console.log("Database:", databaseName);

    // Reset application collections
    await MealPlan.deleteMany({});
    await Meal.deleteMany({});
    await User.deleteMany({});

    await mongoose.connection
      .collection("sessions")
      .deleteMany({});

    console.log("Application collections reset");

    // Create development-only test users
    const passwordHash = await bcrypt.hash(
      "M5Test@2026",
      12
    );

    const users = await User.create([
      {
        name: "Test User One",
        email: "m5test@example.com",
        passwordHash
      },
      {
        name: "Test User Two",
        email: "m5test2@example.com",
        passwordHash
      }
    ]);

    console.log("2 test users created");

    // Seed existing meals with ownership
    const savedMeals = await Meal.insertMany(
      meals.map((meal, index) => ({
        ...meal,
        owner: users[index % users.length]._id
      }))
    );

    console.log(`${savedMeals.length} meals created`);

    // Preserve existing sample meal plans
    const plans = mealPlans.map((plan, index) => {
      const owner = users[index % users.length];

      return {
        ...plan,
        userId: owner._id.toString(),
        owner: owner._id,
        meals: savedMeals.map(meal => meal._id)
      };
    });

    // Generate additional meal plans
    for (let i = plans.length; i < 30; i++) {
      const owner = users[i % users.length];

      const date = new Date(
        Date.UTC(2026, 11, i + 1)
      ).toISOString().slice(0, 10);

      plans.push({
        id: `seed-plan-${i + 1}`,
        userId: owner._id.toString(),
        owner: owner._id,
        name: `Sample Meal Plan ${i + 1}`,
        date,
        notes: `Development meal plan ${i + 1}`,
        meals: savedMeals.map(meal => meal._id)
      });
    }

    await MealPlan.insertMany(plans);

    console.log(`${plans.length} meal plans created`);

    // Verify seeded record counts
    console.log("\nDatabase Seed Summary");
    console.log("-------------------------");
    console.log("Users:", await User.countDocuments());
    console.log("Meals:", await Meal.countDocuments());
    console.log(
      "Meal Plans:",
      await MealPlan.countDocuments()
    );

    console.log(
      "\nDatabase seeding completed successfully"
    );

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
}

seedDatabase();