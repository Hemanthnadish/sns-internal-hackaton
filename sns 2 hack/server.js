// server.js — Express backend for QC Agent Web App
// Uses Pollinations.ai (free, no API key required)
import "dotenv/config";
import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, "public")));

// POST /api/generate  — generate QC documents via Pollinations.ai
app.post("/api/generate", async (req, res) => {
    const {
        name = "Smart Insulin Pump v2",
        industry = "Medical devices",
        specifications = "Wearable, Bluetooth, 3ml reservoir, Class II FDA",
        manufacturing = "Batch manufacturing",
        standards = ["ISO 13485", "FDA 21 CFR Part 820", "ISO 14971"],
        documents = ["QC procedure", "Inspection checklist", "Testing protocol"],
        riskFocus = "Sterility of reservoir, dosage accuracy ±2%, wireless interference",
    } = req.body;

    const prompt = `You are a senior quality management expert. Generate comprehensive quality control procedures for this product.

Product: ${name}
Industry: ${industry}
Specifications: ${specifications}
Manufacturing: ${manufacturing}
Regulatory standards: ${standards.join(", ")}
Documents requested: ${documents.join(", ")}
Risk focus: ${riskFocus}

Generate each requested document with:
- Document title and scope
- Numbered steps
- Acceptance criteria with measurable thresholds
- References to applicable standards
- Critical control points flagged with [CCP]

Use markdown formatting with ## headings for each document. Be specific and actionable.`;

    try {
        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({ error: "Missing OPENAI_API_KEY in environment variables." });
        }

        const openAiRes = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: "You are a senior quality management expert specializing in medical device QC documentation. Format your responses clearly using markdown.",
                    },
                    { role: "user", content: prompt },
                ],
            }),
        });

        if (!openAiRes.ok) {
            const errText = await openAiRes.text();
            return res.status(502).json({ error: `OpenAI API error: ${openAiRes.status}`, detail: errText });
        }

        const data = await openAiRes.json();
        const text = data.choices[0].message.content;
        res.json({ success: true, result: text });
    } catch (err) {
        res.status(500).json({ error: err.message || "Internal server error" });
    }
});

// GET /api/health
app.get("/api/health", (_req, res) => res.json({ status: "ok", version: "1.0.0" }));

app.listen(PORT, () => {
    console.log(`\n🚀 QC Agent Server running at http://localhost:${PORT}`);
    console.log(`   API: http://localhost:${PORT}/api/generate`);
    console.log(`   Powered by OpenAI\n`);
});
