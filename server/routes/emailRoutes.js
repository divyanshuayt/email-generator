import express from 'express';
import { generateEmail, improveEmail } from '../services/langchainService.js';
import { protect } from '../middleware/authMiddleware.js';
import Email from '../models/Email.js';
import Knowledge from '../models/Knowledge.js';
import { addKnowledge } from '../services/ragService.js';

const router = express.Router();

router.post('/generate', protect, async (req, res) => {
  try {
    const { topic, tone, audience, additionalInstructions, useRAG } = req.body;
    
    if (!topic || !tone || !audience) {
      return res.status(400).json({ error: 'Please provide topic, tone, and audience.' });
    }

    const emailDraft = await generateEmail({ 
      topic, tone, audience, additionalInstructions, 
      userId: req.user.id,
      useRAG
    });
    
    // Save to History
    await Email.create({
      userId: req.user.id,
      topic, tone, audience, content: emailDraft
    });

    res.json({ success: true, draft: emailDraft });
  } catch (error) {
    console.error('Error in /generate route:', error);
    res.status(500).json({ error: 'Failed to generate email. Please try again later.' });
  }
});

router.post('/improve', protect, async (req, res) => {
  try {
    const { originalEmail, instructions } = req.body;

    if (!originalEmail) {
      return res.status(400).json({ error: 'Please provide the original email text.' });
    }

    const improvedEmail = await improveEmail({ originalEmail, instructions });
    res.json({ success: true, draft: improvedEmail });
  } catch (error) {
    console.error('Error in /improve route:', error);
    res.status(500).json({ error: 'Failed to improve email. Please try again later.' });
  }
});

// History Routes
router.get('/history', protect, async (req, res) => {
  try {
    const history = await Email.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch history." });
  }
});

router.delete('/history/:id', protect, async (req, res) => {
  try {
    await Email.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete history." });
  }
});

// Knowledge Base Routes
router.get('/knowledge', protect, async (req, res) => {
  try {
    const knowledge = await Knowledge.find({ userId: req.user.id }).select("-embedding").sort({ createdAt: -1 });
    res.json({ success: true, knowledge });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch knowledge." });
  }
});

router.post('/knowledge', protect, async (req, res) => {
  try {
    const { content } = req.body;
    const knowledge = await addKnowledge(req.user.id, content);
    res.json({ success: true, knowledge });
  } catch (err) {
    res.status(500).json({ error: "Failed to add knowledge." });
  }
});

router.delete('/knowledge/:id', protect, async (req, res) => {
  try {
    await Knowledge.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete snippet." });
  }
});

export default router;
