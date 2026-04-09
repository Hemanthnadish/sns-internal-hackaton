// main.ts — Uses Pollinations.ai: 100% free, no API key required
// Run: deno run --allow-net main.ts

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
  console.log("Usage: deno run --allow-net main.ts [--dry-run]");
  console.log("No API key needed — uses Pollinations.ai (free).");
  Deno.exit(0);
}

// Pollinations.ai — 100% free, no API key needed
async function callPollinations(prompt: string): Promise<string> {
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
    const errorText = await res.text();
    throw new Error(`Pollinations API error ${res.status}: ${errorText}`);
  }

  // Returns plain text directly
  return res.text();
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
    console.log("DRY RUN — would send this prompt to Pollinations.ai:\n");
    console.log(humanPrompt);
    return;
  }

  try {
    console.log("🌐 Calling Pollinations.ai (free, no key needed)...\n");
    const text = await callPollinations(humanPrompt);
    console.log(text);
    console.log("\n" + "─".repeat(60));
    console.log("\n✅ Done.");
  } catch (err) {
    console.error("❌ Error generating response:", (err as Error).message ?? err);
    Deno.exit(1);
  }
}

await runQCAgent(productInput);
