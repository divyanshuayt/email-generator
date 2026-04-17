import mongoose from "mongoose";

const emailSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  topic: { type: String, required: true },
  tone: { type: String, required: true },
  audience: { type: String, required: true },
  content: { type: String, required: true },
  isImproved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Email", emailSchema);
