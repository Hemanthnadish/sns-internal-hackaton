// qc-agent.js
// Uses Pollinations.ai — completely FREE, no API key required!

import "dotenv/config";

function parseArgs() {
  const out = { dryRun: false };
  for (const a of process.argv) {
    if (a === "--dry-run") out.dryRun = true;
  }
  return out;
}

const flags = parseArgs();

console.log("🤖 QC Agent starting...");
console.log("📦 Product: Smart Insulin Pump v2");
console.log("📋 Standards: ISO 13485, FDA 21 CFR Part 820, ISO 14971");
console.log("📄 Generating: QC procedure, Inspection checklist, Testing protocol");
console.log("\n────────────────────────────────────────────────────────────");

// Pollinations.ai — 100% free, no API key needed
async function callPollinations(prompt) {
  const url = "https://text.pollinations.ai/";
  const payload = {
    messages: [
      {
        role: "system",
        content: "You are a senior quality management expert specializing in medical device QC documentation.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    model: "openai",
    seed: 42,
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Pollinations API error ${res.status}: ${txt}`);
  }

  // Returns plain text directly
  return res.text();
}

async function run() {
  const prompt = `Generate a detailed Quality Control (QC) documentation for a Smart Insulin Pump v2.

Include:
1. QC Procedure — numbered steps with [CCP] markers for critical control points
2. Inspection Checklist — measurable acceptance criteria (e.g., dosage accuracy ±2%, sterility checks)
3. Testing Protocol — wireless interference testing, reservoir integrity, Bluetooth connectivity

Follow standards:
- ISO 13485 (Quality management systems for medical devices)
- FDA 21 CFR Part 820 (Quality System Regulation)
- ISO 14971 (Risk management for medical devices)

Be specific, professional, and actionable.`;

  if (flags.dryRun) {
    console.log("DRY RUN — would send this prompt to Pollinations.ai:\n");
    console.log(prompt);
    return;
  }

  try {
    console.log("🌐 Calling Pollinations.ai (free, no key needed)...\n");
    const text = await callPollinations(prompt);
    console.log(text);
    console.log("\n" + "─".repeat(60));
    console.log("\n✅ Done.");
  } catch (err) {
    console.error("❌ Error:", err.message || err);
    // Note: avoid process.exit() inside async/fetch on Windows (libuv bug)
  }
}

run();