// main.ts — Uses Google Gemini AI
// Run: deno run --allow-net main.ts

const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");

if (!GOOGLE_API_KEY) {
  console.error("❌ Error: GOOGLE_API_KEY environment variable is not set.");
  Deno.exit(1);
}

const productInput = {
  name: "Smart Insulin Pump v2",
  industry: "Medical devices",
  specifications: "Wearable, Bluetooth, 3ml reservoir, Class II FDA",
  manufacturing: "Batch manufacturing",
  standards: ["ISO 13485", "FDA 21 CFR Part 820", "ISO 14971"],
  documents: ["QC procedure", "Inspection checklist", "Testing protocol"],
  riskFocus: "Sterility of reservoir, dosage accuracy ±2%, wireless interference",
};

function parseArgs() {
  const out: { dryRun: boolean; help: boolean } = { dryRun: false, help: false };
  for (const a of Deno.args) {
    if (a === "--dry-run") out.dryRun = true;
    else if (a === "--help" || a === "-h") out.help = true;
  }
  return out;
}

const flags = parseArgs();

if (flags.help) {
  console.log("Usage: deno run --allow-net --allow-env main.ts [--dry-run]");
  console.log("Requires GOOGLE_API_KEY environment variable to be set.");
  Deno.exit(0);
}

// Google Gemini API
async function callGemini(prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GOOGLE_API_KEY}`;
  
  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
    systemInstruction: {
      parts: [
        {
          text: "You are a senior quality management expert specializing in medical device QC documentation.",
        },
      ],
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Google Gemini API error ${res.status}: ${errorText}`);
  }

  const data = await res.json() as Record<string, unknown>;
  const candidates = data.candidates as Array<Record<string, unknown>>;
  
  if (!candidates || candidates.length === 0) {
    throw new Error("No candidates in Gemini response");
  }

  const candidate = candidates[0];
  const content = candidate.content as Record<string, unknown>;
  const parts = content.parts as Array<Record<string, unknown>>;
  
  if (!parts || parts.length === 0) {
    throw new Error("No parts in Gemini response");
  }

  const part = parts[0];
  return part.text as string;
}

async function runQCAgent(input: typeof productInput) {
  console.log("\n🤖 QC Agent starting...");
  console.log(`📦 Product: ${input.name}`);
  console.log(`📋 Standards: ${input.standards.join(", ")}`);
  console.log(`📄 Generating: ${input.documents.join(", ")}\n`);
  console.log("─".repeat(60));

  const humanPrompt = `You are a senior quality management expert. Generate comprehensive quality control procedures for this product.

Product: ${input.name}
Industry: ${input.industry}
Specifications: ${input.specifications}
Manufacturing: ${input.manufacturing}
Regulatory standards: ${input.standards.join(", ")}
Documents requested: ${input.documents.join(", ")}
Risk focus: ${input.riskFocus}

Generate each requested document with:
- Document title and scope
- Numbered steps
- Acceptance criteria with measurable thresholds
- References to applicable standards
- Critical control points flagged with [CCP]

Be specific and actionable.`;

  if (flags.dryRun) {
    console.log("DRY RUN — would send this prompt to Google Gemini:\n");
    console.log(humanPrompt);
    return;
  }

  try {
    console.log("🌐 Calling Google Gemini AI...\n");
    const text = await callGemini(humanPrompt);
    console.log(text);
    console.log("\n" + "─".repeat(60));
    console.log("\n✅ Done.");
  } catch (err) {
    console.error("❌ Error generating response:", (err as Error).message ?? err);
    Deno.exit(1);
  }
}

await runQCAgent(productInput);
