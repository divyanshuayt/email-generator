import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check existing
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "User already exists." });
    
    // Hash
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Save
    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();
    
    // Token
    const jwtSecret = process.env.JWT_SECRET || "fallback_secret_key_123";
    const token = jwt.sign({ id: newUser._id }, jwtSecret, { expiresIn: "7d" });
    
    res.status(201).json({ success: true, token, user: { id: newUser._id, email } });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Signup failed." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found." });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials." });
    
    const jwtSecret = process.env.JWT_SECRET || "fallback_secret_key_123";
    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: "7d" });
    
    res.json({ success: true, token, user: { id: user._id, email, profileSummary: user.profileSummary } });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed." });
  }
};
