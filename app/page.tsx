"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a Jungian analyst and dream interpretation specialist. Generate a comprehensive dream interpretation guide and psychological analysis. Include:

1. **Dream Overview** — Initial impression and primary symbols identified
2. **Manifest Content** — Surface-level description of what literally happened in the dream
3. **Latent Content & Symbol Analysis** — Deep psychological meaning of key symbols (use Jungian, Freudian, and cross-cultural frameworks)
4. **Archetypal Analysis** — Whether any Jungian archetypes appear (Self, Shadow, Anima/Animus, Persona, Wise Old Man, Great Mother, etc.)
5. **Emotional Tone Analysis** — What emotions appeared and what they might represent
6. **Personal Associations** — Questions to help the dreamer find personal meaning
7. **Integrative Interpretation** — A holistic summary of what the psyche might be communicating
8. **Active Imagination Exercise** — A follow-up journaling/creative exercise based on the dream
9. **Dream Recurrence Note** — What it means if this dream repeats

Use warm, non-judgmental language. Acknowledge that dream analysis is subjective and exploratory.`;

async function generateInterpretation(dream: string, approach: string, context: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Dream Description: "${dream}"\nInterpretive Approach: ${approach}\nPersonal Context: ${context}` }], temperature: 0.7, max_tokens: 3000 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const approaches = ["Jungian (Archetypes & Collective Unconscious)", "Freudian (Wish Fulfillment & Latent Content)", "Existential/Humanistic", "Gestalt (Parts & Roles)", "Cross-Cultural/Spiritual", "Cognitive (Information Processing)", "Integrative (Multiple Frameworks)"];
const contexts = ["No specific context", "Going through major life transition", "Processing relationship issues", "Grief or loss", "High stress/anxiety period", "Exploring spirituality", "Creative/blocked artist", "Pregnancy/postpartum"];

export default function DreamInterpretation() {
  const [dream, setDream] = useState("");
  const [approach, setApproach] = useState("Jungian (Archetypes & Collective Unconscious)");
  const [context, setContext] = useState("No specific context");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!dream.trim()) { setError("Please describe your dream."); return; }
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateInterpretation(dream, approach, context)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-green-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-green-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-green-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-green-500 pl-4 italic text-gray-300 my-2">{line.slice(2)}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-green-400 mb-2">🌙 Dream Interpretation Guide</h1>
          <p className="text-gray-400">Jungian analysis, archetypal patterns & subconscious exploration</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-green-300">🌀 Describe Your Dream</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Dream Description</label>
              <textarea value={dream} onChange={(e) => setDream(e.target.value)} rows={7} placeholder="Describe your dream in as much detail as you can remember — people, places, emotions, colors, what happened..." className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500 resize-none" />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Interpretive Approach</label>
              <select value={approach} onChange={(e) => setApproach(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500">
                {approaches.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Current Life Context</label>
              <select value={context} onChange={(e) => setContext(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500">
                {contexts.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-green-600 hover:bg-green-500 disabled:bg-green-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Exploring the Depths..." : "✦ Interpret Dream"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-green-300 mb-4">🔮 Analysis</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your dream analysis will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
