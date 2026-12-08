import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/User.js";

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 bytes"
  ),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(8).refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 bytes"
  ),
});

// Return only safe user information
function safeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

// Regenerate and save session
function createSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        return reject(error);
      }

      req.session.userId = userId.toString();

      req.session.save((error) => {
        if (error) {
          return reject(error);
        }

        resolve();
      });
    });
  });
}

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: result.error.issues,
      });
    }

    const { name, email, password } = result.data;
    const normalizedEmail = email.toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
    });

    await createSession(req, user._id);

    return res.status(201).json({
      message: "Registration successful",
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    next(error);
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const { email, password } = result.data;

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+passwordHash");

    // Perform bcrypt comparison even if the user is missing
    const dummyHash =
      "$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";

    const passwordMatches = await bcrypt.compare(
      password,
      user ? user.passwordHash : dummyHash
    );

    if (!user || !passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    await createSession(req, user._id);

    return res.status(200).json({
      message: "Login successful",
      user: safeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }

    res.clearCookie("mealplanner.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    return res.status(200).json({
      message: "Logout successful",
    });
  });
};

// GET /api/auth/me
export const me = async (req, res, next) => {
  try {
    if (!req.session?.userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const user = await User.findById(req.session.userId);

    if (!user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    return res.status(200).json({
      user: safeUser(user),
    });
  } catch (error) {
    next(error);
  }
};