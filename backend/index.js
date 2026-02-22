const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Using dynamic import for node-fetch as it's ESM in newer versions
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Main health/status check
app.get('/api/status', (req, res) => {
  res.json({ status: 'online', message: 'UPLINE Backend is running' });
});

// Mock endpoint: Fetch health history
app.get('/api/sync/history', (req, res) => {
  res.json({ success: true, history: [] });
});

// Mock endpoint: Nearest directory
app.get('/api/directory/hospitals', (req, res) => {
  res.json({
    success: true,
    hospitals: [
      { name: "City General Hospital", distance: "2 km", phone: "108" },
      { name: "Rural Health Center", distance: "5 km", phone: "102" }
    ]
  });
});

// Online AI Fallback (DeepSeek / Groq)
app.post('/api/ai/triage', async (req, res) => {
  const { symptomsText } = req.body;
  if (!symptomsText) return res.status(400).json({ error: 'Symptoms text required' });

  try {
    // Attempt Primary AI (DeepSeek)
    if (process.env.DEEPSEEK_API_KEY) {
      console.log("[AI] Routing to DeepSeek API");
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: "You are an emergency triage assistant. Analyze symptoms and provide a safety level (EMERGENCY, WARNING, SAFE) and concise action steps." },
            { role: "user", content: symptomsText }
          ],
          temperature: 0.1
        })
      });

      if (response.ok) {
        const data = await response.json();
        return res.json({ provider: 'deepseek', analysis: data.choices[0].message.content });
      }
    }

    // Fallback AI (LLaMA via Groq)
    if (process.env.GROQ_API_KEY) {
      console.log("[AI] Routing to Groq (LLaMA) Fallback");
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama3-8b-8192",
          messages: [
            { role: "system", content: "You are an emergency triage assistant. Analyze symptoms and provide a safety level (EMERGENCY, WARNING, SAFE) and concise action steps." },
            { role: "user", content: symptomsText }
          ],
          temperature: 0.1
        })
      });

      if (response.ok) {
        const data = await response.json();
        return res.json({ provider: 'groq', analysis: data.choices[0].message.content });
      }
    }

    res.status(503).json({ error: "No AI Providers Available or Keys Missing. Use Offline Engine." });

  } catch (err) {
    console.error("[AI Error]", err);
    res.status(500).json({ error: "AI Processing Failed", details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[UPLINE] Backend server started on port ${PORT}`);
});
