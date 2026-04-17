import { ChatGroq } from '@langchain/groq';
import { PromptTemplate } from '@langchain/core/prompts';
import { searchKnowledge } from './ragService.js';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

let model;
try {
  model = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: 'llama-3.1-8b-instant',
    temperature: 0.7,
  });
} catch(e) {
  console.error("Failed to initialize Groq, check API key.");
}

export const generateEmail = async ({ 
  topic, tone, audience, additionalInstructions = '', 
  userId, useRAG = false 
}) => {
  // 1. Fetch User Nature (Profile)
  const user = await User.findById(userId);
  const userNature = user?.profileSummary || "A professional writing style, tone is adaptable based on instructions.";

  // 2. Fetch Knowledge (RAG)
  let context = "";
  if (useRAG) {
    context = await searchKnowledge(userId, topic);
  }

  const promptTemplate = PromptTemplate.fromTemplate(
    `You are an expert professional copywriter. Write an email based on the following details.
    
    USER WRITING STYLE (Emulate this nature): {userNature}
    
    KNOWLEDGE CONTEXT (Incorporate these facts):
    {context}

    Topic: {topic}
    Tone: {tone}
    Audience: {audience}
    Additional Instructions: {additionalInstructions}

    Do not include any pleasantries before or after the email like "Here is your email:". Only output the subject line and the email body.`
  );

  const chain = promptTemplate.pipe(model);

  const response = await chain.invoke({
    topic,
    tone,
    audience,
    additionalInstructions,
    userNature,
    context: context || "No additional context provided."
  });

  return response.content;
};

export const improveEmail = async ({ originalEmail, instructions = '' }) => {
  const promptTemplate = PromptTemplate.fromTemplate(
    `You are an expert professional copywriter. Please review and improve the following email draft. Make it sound more professional, fix any grammatical errors, and ensure it flows well.
    
    Original Email:
    {originalEmail}

    Specific Instructions: {instructions}

    Do not include any pleasantries before or after the email like "Here is the improved email:". Only output the subject line and the improved email body.`
  );

  const chain = promptTemplate.pipe(model);

  const response = await chain.invoke({
    originalEmail,
    instructions,
  });

  return response.content;
};
