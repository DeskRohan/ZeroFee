import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

async function callAI(systemPrompt, userPrompt) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (geminiKey) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
        }),
      }
    );
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errText}`);
    }
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  if (groqKey) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 600,
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq API error (${res.status}): ${errText}`);
    }
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || '';
  }

  const err = new Error('AI API key not configured. Add GEMINI_API_KEY or GROQ_API_KEY in server/.env or Vercel.');
  err.status = 503;
  throw err;
}

router.post('/start', async (req, res, next) => {
  try {
    const { topic = 'DSA', difficulty = 'Intermediate' } = req.body || {};
    const systemPrompt =
      'You are a friendly, senior technical interviewer. Ask one clear, concise interview question. Return ONLY the question text, no preamble.';
    const userPrompt = `Topic: ${topic}\nDifficulty: ${difficulty}\nAsk the first interview question.`;
    const question = await callAI(systemPrompt, userPrompt);
    res.json({ question: question.trim() });
  } catch (err) {
    next(err);
  }
});

router.post('/respond', async (req, res, next) => {
  try {
    const { topic = 'DSA', difficulty = 'Intermediate', question = '', answer = '', questionNumber = 1 } = req.body || {};
    if (!answer.trim()) {
      return res.status(400).json({ error: 'Please provide an answer.' });
    }

    const isLast = questionNumber >= 5;
    const systemPrompt = `You are a senior technical interviewer evaluating a candidate's answer.
Respond in valid JSON with exact keys:
{
  "score": <number 1-10>,
  "feedback": "<2-3 concise sentences of constructive feedback>",
  "nextQuestion": ${isLast ? 'null' : '"<next concise interview question>"'}
}`;
    const userPrompt = `Topic: ${topic}\nDifficulty: ${difficulty}\nQuestion: ${question}\nCandidate Answer: ${answer}`;
    const raw = await callAI(systemPrompt, userPrompt);

    let parsed;
    try {
      const cleaned = raw.replace(/```json\s*|\s*```/g, '').trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = {
        score: 7,
        feedback: raw.trim(),
        nextQuestion: isLast ? null : 'Can you explain the time and space complexity of your approach?',
      };
    }

    res.json({
      score: Number(parsed.score) || 7,
      feedback: parsed.feedback || 'Good effort.',
      nextQuestion: isLast ? null : parsed.nextQuestion,
      isComplete: isLast,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
