// app.js — QC Agent Frontend Logic

const form = document.getElementById("qcForm");
const generateBtn = document.getElementById("generateBtn");
const btnText = document.querySelector(".btn-text");
const spinner = document.getElementById("spinner");
const outputCard = document.getElementById("outputCard");
const outputBody = document.getElementById("outputBody");
const outputMeta = document.getElementById("outputMeta");
const errorCard = document.getElementById("errorCard");
const errorMsg = document.getElementById("errorMsg");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

let lastMarkdown = "";

// ── Simple Markdown → HTML renderer ──────────────────────────
function renderMarkdown(md) {
    return md
        // Headings
        .replace(/^### (.+)$/gm, "<h3>$1</h3>")
        .replace(/^## (.+)$/gm, "<h2>$2</h2>".replace("$2", "$1"))
        .replace(/^# (.+)$/gm, "<h1>$1</h1>")
        // Bold
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        // [CCP] highlight
        .replace(/\[CCP\]/g, '<span class="ccp-tag">[CCP]</span>')
        // Inline code
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        // Ordered list items
        .replace(/^\d+\. (.+)$/gm, "<li>$1</li>")
        // Unordered list items
        .replace(/^[-*] (.+)$/gm, "<li>$1</li>")
        // Wrap consecutive <li> in <ol> or <ul> (simplified)
        .replace(/(<li>.*<\/li>\n?)+/g, (match) => {
            return `<ul>${match}</ul>`;
        })
        // Horizontal rules
        .replace(/^---$/gm, "<hr>")
        // Paragraphs (double newlines)
        .replace(/\n\n/g, "</p><p>")
        // Single newlines
        .replace(/\n/g, "<br>");
}

// ── Set generating state ──────────────────────────────────────
function setLoading(loading) {
    generateBtn.disabled = loading;
    spinner.hidden = !loading;
    btnText.textContent = loading ? "Generating…" : "Generate QC Documentation";
    if (loading) {
        outputCard.hidden = true;
        errorCard.hidden = true;
    }
}

// ── Form submit ───────────────────────────────────────────────
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
        name: document.getElementById("productName").value.trim(),
        industry: document.getElementById("industry").value.trim(),
        specifications: document.getElementById("specifications").value.trim(),
        manufacturing: document.getElementById("manufacturing").value.trim(),
        standards: document.getElementById("standards").value.split(",").map((s) => s.trim()).filter(Boolean),
        documents: document.getElementById("documents").value.split(",").map((s) => s.trim()).filter(Boolean),
        riskFocus: document.getElementById("riskFocus").value.trim(),
    };

    const startTime = Date.now();

    try {
        const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

        if (!res.ok || !data.success) {
            throw new Error(data.error || "Failed to generate documentation");
        }

        lastMarkdown = data.result;

        // Render output
        outputBody.innerHTML = `<p>${renderMarkdown(data.result)}</p>`;
        outputMeta.textContent = `Generated in ${elapsed}s — ${payload.documents.length} document(s) for ${payload.name}`;
        outputCard.hidden = false;
        outputCard.classList.add("animate-in");

        // Scroll to output
        setTimeout(() => outputCard.scrollIntoView({ behavior: "smooth", block: "start" }), 100);

    } catch (err) {
        errorMsg.textContent = "❌ " + (err.message || "Something went wrong. Please try again.");
        errorCard.hidden = false;
        errorCard.classList.add("animate-in");
    } finally {
        setLoading(false);
    }
});

// ── Copy ─────────────────────────────────────────────────────
copyBtn.addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(lastMarkdown);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => (copyBtn.textContent = orig), 2000);
    } catch {
        copyBtn.textContent = "❌ Failed";
        setTimeout(() => (copyBtn.textContent = "📋 Copy"), 2000);
    }
});

// ── Download ─────────────────────────────────────────────────
downloadBtn.addEventListener("click", () => {
    const productName = document.getElementById("productName").value.trim().replace(/\s+/g, "_");
    const blob = new Blob([lastMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `QC_Report_${productName}_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
});
