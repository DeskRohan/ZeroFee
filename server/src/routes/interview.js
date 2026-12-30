import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { db } from '../config/firebase.js';

const router = Router();
router.use(requireAuth);

const QUESTION_BANK = {
  DSA: [
    'How does a hash map handle collisions, and what is the worst-case time complexity of lookup?',
    'Explain the difference between BFS and DFS. When would you choose one over the other?',
    'How do you detect a cycle in a linked list in O(1) extra space?',
    'What is dynamic programming, and how does memoization differ from tabulation?',
    'Explain how a min-heap works and its time complexity for insertion and extracting the minimum.',
    'How would you find the kth largest element in an unsorted array efficiently?',
    'What is a trie, and where is it more efficient than a hash table?',
    'Explain sliding window vs two pointers with a concrete problem example.',
  ],
  'System Design': [
    'How would you design a URL shortener like bit.ly? Walk through the core components and database schema.',
    'What is the difference between horizontal and vertical scaling, and when do you use each?',
    'Explain how a CDN works and what types of content benefit most from it.',
    'How does consistent hashing help in distributed caching?',
    'What is rate limiting, and what algorithms are commonly used to implement it?',
    'Compare SQL vs NoSQL databases for a high-write social media feed.',
    'How do message queues like Kafka decouple microservices?',
    'Explain database sharding and the main challenges it introduces.',
  ],
  'Operating Systems': [
    'What is the difference between a process and a thread? How do they share memory?',
    'Explain deadlock and the four Coffman conditions required for it to occur.',
    'How does virtual memory work, and what is a page fault?',
    'Compare preemptive and non-preemptive CPU scheduling algorithms.',
    'What is a semaphore, and how does it differ from a mutex?',
    'Explain thrashing in operating systems and how to prevent it.',
    'What is the role of the TLB in memory management?',
    'Describe the difference between user mode and kernel mode.',
  ],
  DBMS: [
    'Explain ACID properties in database transactions with a real-world example.',
    'What is the difference between clustered and non-clustered indexes?',
    'Explain database normalization up to 3NF and when denormalization makes sense.',
    'What are phantom reads, dirty reads, and non-repeatable reads?',
    'Compare INNER JOIN, LEFT JOIN, and FULL OUTER JOIN.',
    'How do B-Trees make database range queries fast?',
    'What is optimistic vs pessimistic locking?',
    'Explain the CAP theorem and its trade-offs in distributed databases.',
  ],
  'Computer Networks': [
    'Walk through what happens step by step when you type a URL in your browser and press Enter.',
    'Compare TCP and UDP. When would you choose UDP over TCP?',
    'Explain the TCP 3-way handshake.',
    'What is the difference between HTTP/1.1, HTTP/2, and HTTP/3?',
    'How does DNS resolution work from client to authoritative nameserver?',
    'What is a subnet mask and CIDR notation?',
    'Explain how HTTPS/TLS encrypts traffic between client and server.',
    'What is the difference between a router, a switch, and a load balancer?',
  ],
  'Java Full Stack': [
    'Explain the difference between JDK, JRE, and JVM.',
    'How does Java HashMap work internally in Java 8 and later?',
    'What is Dependency Injection in Spring Boot, and why is it useful?',
    'Compare @RestController and @Controller in Spring MVC.',
    'How do React hooks like useEffect and useMemo work, and when should you use useMemo?',
    'What is the difference between JPA/Hibernate lazy and eager fetching?',
    'How do you handle global exceptions in a Spring Boot REST API?',
    'Explain JWT authentication flow in a React + Spring Boot application.',
  ],
  JavaScript: [
    'Explain the JavaScript event loop, call stack, and microtask queue.',
    'What is a closure in JavaScript, and where is it used in practice?',
    'Compare var, let, and const in terms of scope and hoisting.',
    'How does prototypal inheritance work in JavaScript?',
    'Explain Promise.all vs Promise.allSettled vs Promise.race.',
    'What is debouncing vs throttling, and when do you use each?',
    'Explain how the `this` keyword is bound in regular vs arrow functions.',
    'What are WeakMap and WeakSet, and how do they help with memory management?',
  ],
};

async function callAI(systemPrompt, userPrompt) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (geminiKey) {
    const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
    let lastStatus = 500;
    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { temperature: 0.5, maxOutputTokens: 1200 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      }
      lastStatus = res.status;
      const errText = await res.text();
      console.error(`Gemini (${model}) error ${res.status}:`, errText);
      if (res.status !== 503 && res.status !== 429 && res.status !== 404) {
        const err = new Error('AI service error. Please check your API key.');
        err.status = res.status;
        throw err;
      }
    }
    if (!groqKey) {
      const err = new Error('AI interviewer is temporarily busy. Please try again in a few seconds.');
      err.status = lastStatus === 429 ? 429 : 503;
      throw err;
    }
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
        temperature: 0.5,
        max_tokens: 1200,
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
    const uid = req.user.uid;
    const today = new Date().toISOString().slice(0, 10);

    const snap = await db
      .collection('interviews')
      .where('uid', '==', uid)
      .where('date', '==', today)
      .get();

    if (snap.size >= 2) {
      return res.status(429).json({
        error: 'Daily limit reached (2 mock interviews per day). Come back tomorrow!',
      });
    }

    let questions = QUESTION_BANK[topic] || QUESTION_BANK.DSA;
    try {
      const qSnap = await db
        .collection('interviewQuestions')
        .where('topic', '==', topic)
        .limit(8)
        .get();
      if (!qSnap.empty) {
        questions = qSnap.docs.map((d) => d.data().question).filter(Boolean);
      }
    } catch {
      // Fallback to built-in bank
    }

    res.json({
      topic,
      difficulty,
      questions: questions.slice(0, 8),
      remainingToday: Math.max(0, 2 - snap.size),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/evaluate', async (req, res, next) => {
  try {
    const { topic = 'DSA', difficulty = 'Intermediate', qa = [] } = req.body || {};
    if (!Array.isArray(qa) || qa.length === 0) {
      return res.status(400).json({ error: 'No answered questions to evaluate.' });
    }

    const systemPrompt = `You are a senior technical interviewer. Evaluate the candidate's interview answers.
Respond ONLY in valid JSON with this exact structure:
{
  "overallScore": <number 1-10>,
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"],
  "perQuestion": [
    {
      "question": "<question text>",
      "score": <number 1-10>,
      "feedback": "<1-2 concise sentences>"
    }
  ]
}`;

    const formattedQA = qa
      .map((item, idx) => `Q${idx + 1}: ${item.question}\nAnswer: ${item.answer || '(No answer)'}`)
      .join('\n\n');

    const userPrompt = `Topic: ${topic}\nDifficulty: ${difficulty}\n\n${formattedQA}`;
    const raw = await callAI(systemPrompt, userPrompt);

    let report;
    try {
      const cleaned = raw.replace(/```json\s*|\s*```/g, '').trim();
      report = JSON.parse(cleaned);
    } catch {
      report = {
        overallScore: 7,
        strengths: ['Completed the mock interview', 'Provided clear responses'],
        improvements: ['Add more concrete examples and complexity analysis'],
        perQuestion: qa.map((item) => ({
          question: item.question,
          score: 7,
          feedback: 'Good attempt. Expand on edge cases and trade-offs.',
        })),
      };
    }

    const today = new Date().toISOString().slice(0, 10);
    await db.collection('interviews').add({
      uid: req.user.uid,
      topic,
      difficulty,
      date: today,
      overallScore: Number(report.overallScore) || 7,
      qaCount: qa.length,
      createdAt: new Date(),
    });

    res.json({ report });
  } catch (err) {
    next(err);
  }
});

export default router;
