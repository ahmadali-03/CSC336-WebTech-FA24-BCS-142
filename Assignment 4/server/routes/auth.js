const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// Regex rules — mirrored in public/js/auth.js so frontend & backend match
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*?_~])[A-Za-z0-9!@#$%^&*?_~]{8,}$/;
const NAME_REGEX = /^[a-zA-Z\s]{2,50}$/;

// Sign a JWT valid for 7 days
function generateToken(user) {
  return jwt.sign(
    { id: user._id, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

// POST /api/auth/register — create account with hashed password
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }
    if (!NAME_REGEX.test(name.trim())) {
      return res
        .status(400)
        .json({ message: "Name must be 2-50 letters and spaces." });
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res
        .status(400)
        .json({
          message: "Please enter a valid email address (e.g. ahmad@gmail.com).",
        });
    }
    if (!PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters, include upper/lowercase and a safe symbol (!@#$%^&*?_~).",
      });
    }
    if (await User.findOne({ email: cleanEmail })) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists." });
    }

    // Hash before saving — user.passwordHash is the only field stored
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
    });

    const token = generateToken(user);
    res.status(201).json({
      message: "Account created successfully.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    res.status(500).json({ message: "Server error during registration." });
  }
});

// POST /api/auth/login — verify credentials, issue JWT
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const cleanEmail = email.toLowerCase().trim();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res
        .status(400)
        .json({
          message: "Please enter a valid email address (e.g. ahmad@gmail.com).",
        });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // bcrypt.compare re-hashes password with the stored salt and compares
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = generateToken(user);
    res.status(200).json({
      message: "Login successful.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login." });
  }
});

module.exports = router;
