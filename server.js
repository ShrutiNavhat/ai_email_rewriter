import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import Groq from "groq-sdk";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


const buildPrompt = (message, tone) => {
  const segments = [`Rewrite the following message in a ${tone} tone: `, `"${message}"`];
  return segments.reduce((acc, curr) => acc + curr, "");
};

app.post("/api/login", (req, res) => {
    const { email } = req.body;
    if (email && email.includes("@")) {
        res.json({ success: true });
    } else {
        res.status(400).json({ error: "Valid email is required." });
    }
});

app.post("/ai/rewrite", async (req, res) => {
  const { message, tone } = req.body;

  
  if (!message || message.trim() === "") {
    return res.status(400).json({ error: "Empty message! Please type something." });
  }

  
  if (message.length > 2000) {
    return res.status(400).json({ error: "Input too long! Keep it under 2000 characters." });
  }

  
  const validTones = ["professional", "friendly", "apologetic", "confident"];
  if (!validTones.includes(tone)) {
    return res.status(400).json({ error: "Invalid tone selected." });
  }

  try {
    const prompt = buildPrompt(message, tone);
    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
    });
    res.json({ rewritten: completion.choices[0].message.content });
  } catch (error) {
    
    res.status(500).json({ error: "AI Service is offline. Check API key." });
  }
});

app.listen(5000, () => console.log("Backend running on port 5000"));