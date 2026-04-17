import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profileSummary: { type: String, default: "A professional writing style, tone is adaptable based on instructions." },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
