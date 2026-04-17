import mongoose from "mongoose";

const knowledgeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String, required: true },
  embedding: { type: [Number], required: true }, // Store the vector for RAG retrieval
  metadata: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Knowledge", knowledgeSchema);
