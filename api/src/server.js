import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import session from "express-session";
import MongoStore from "connect-mongo";

import mealPlansRoutes from "./routes/mealPlansRoutes.js";
import mealsRoutes from "./routes/mealsRoutes.js";
import recipesRoutes from "./routes/recipesRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 4000;
const isProduction = process.env.NODE_ENV === "production";

// Required environment variables
if (!process.env.SESSION_SECRET?.trim()) {
  console.error("SESSION_SECRET is missing");
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is missing");
  process.exit(1);
}

// Security headers
app.use(helmet());

// General API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: "Too many requests. Please try again later.",
      details: null
    }
  }
});

// Authentication rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: "Too many authentication attempts. Please try again later.",
      details: null
    }
  }
});

app.use("/api", apiLimiter);
app.use(express.json({ limit: "100kb" }));

// MongoDB filter security
mongoose.set("sanitizeFilter", true);

// Session configuration
app.use(
  session({
    name: "mealplanner.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessions",
      ttl: 24 * 60 * 60
    }),

    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      maxAge: 24 * 60 * 60 * 1000,
      path: "/"
    }
  })
);

// API status
app.get("/", (req, res) => {
  res.json({
    message: "Recipe & Meal Planner API is running"
  });
});

// Rate limiting specifically for register and login
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/login", authLimiter);

// Authentication routes
app.use("/api/auth", authRoutes);

// Existing API routes
app.use("/api/meal-plans", mealPlansRoutes);
app.use("/api/meals", mealsRoutes);
app.use("/api/recipes", recipesRoutes);

// Unknown route handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      message: "Route not found",
      details: null
    }
  });
});

// Central error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (
    err.name === "ValidationError" ||
    err.name === "CastError"
  ) {
    return res.status(400).json({
      error: {
        message: err.message,
        details: null
      }
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      error: {
        message: "Duplicate value",
        details: null
      }
    });
  }

  const status = err.status || 500;

  res.status(status).json({
    error: {
      message:
        status === 500
          ? "Internal server error"
          : err.message,
      details:
        status === 500
          ? null
          : err.details || null
    }
  });
});

// Connect to MongoDB and start server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();