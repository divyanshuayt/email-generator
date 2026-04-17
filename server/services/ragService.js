import { HuggingFaceInferenceEmbeddings } from "@langchain/community/embeddings/hf";
import Knowledge from "../models/Knowledge.js";
import mongoose from "mongoose";

// Helper to get embeddings
const getEmbeddings = () => {
  if (!process.env.HUGGINGFACE_API_KEY || process.env.HUGGINGFACE_API_KEY.includes("your_huggingface_api_key")) {
    console.warn("HUGGINGFACE_API_KEY missing, using mock embeddings for logic validation.");
    return {
      embedQuery: async () => Array(384).fill(0),
    };
  }
  return new HuggingFaceInferenceEmbeddings({
    apiKey: process.env.HUGGINGFACE_API_KEY,
    model: "sentence-transformers/all-MiniLM-L6-v2",
  });
};

export const addKnowledge = async (userId, content) => {
  try {
    const embeddings = getEmbeddings();
    const vector = await embeddings.embedQuery(content);
    const knowledge = new Knowledge({
      userId,
      content,
      embedding: vector,
    });
    await knowledge.save();
    return knowledge;
  } catch (error) {
    console.error("Error adding knowledge:", error);
    throw error;
  }
};

export const searchKnowledge = async (userId, query, k = 3) => {
  try {
    const embeddings = getEmbeddings();
    const queryVector = await embeddings.embedQuery(query);
    
    // Attempt Vector Search
    try {
      const results = await Knowledge.aggregate([
        {
          $vectorSearch: {
            index: "vector_index", 
            path: "embedding",
            queryVector: queryVector,
            numCandidates: 100,
            limit: k,
            filter: { userId: new mongoose.Types.ObjectId(userId) }
          }
        }
      ]);
      
      if (results.length > 0) return results.map(r => r.content).join("\n\n");
    } catch (e) {
      console.warn("Vector search failed (likely index 'vector_index' missing), using manual retrieval.");
    }
    
    // Fallback to recent knowledge snippets for this user
    const fallback = await Knowledge.find({ userId }).sort({ createdAt: -1 }).limit(k);
    return fallback.map(r => r.content).join("\n\n");
  } catch (error) {
    console.error("Error searching knowledge:", error);
    return "";
  }
};
