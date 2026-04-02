"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    equipmentName: "",
    lastCalibration: "",
    usageFrequency: "",
    manufacturer: "",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.equipmentName) {
      setError("Please enter the equipment name.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">🔧</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-violet-600 bg-clip-text text-transparent">
              Lab Equipment Calibration & Maintenance Log
            </h1>
          </div>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">
            Generate calibration schedules, maintenance checklists, and log entry templates for lab equipment.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-8 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-violet-300 uppercase tracking-wider mb-1.5">Equipment Name *</label>
            <input
              name="equipmentName"
              value={form.equipmentName}
              onChange={handleChange}
              placeholder="e.g., Agilent 7890B Gas Chromatograph, Mettler Toledo XS205 Balance"
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-violet-300 uppercase tracking-wider mb-1.5">Last Calibration Date</label>
              <input
                name="lastCalibration"
                value={form.lastCalibration}
                onChange={handleChange}
                placeholder="e.g., 2024-09-15"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-violet-300 uppercase tracking-wider mb-1.5">Usage Frequency</label>
              <select
                name="usageFrequency"
                value={form.usageFrequency}
                onChange={handleChange}
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              >
                <option value="">Select frequency...</option>
                {["Daily (high-volume production)", "Daily (research)", "Weekly", "Monthly", "Quarterly", "Occasional / As needed"].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-violet-300 uppercase tracking-wider mb-1.5">Manufacturer</label>
            <input
              name="manufacturer"
              value={form.manufacturer}
              onChange={handleChange}
              placeholder="e.g., Agilent Technologies, Mettler Toledo, Thermo Fisher Scientific"
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-violet-900/30 text-sm"
          >
            {loading ? "Generating Schedule..." : "Generate Calibration & Maintenance Log"}
          </button>
        </form>

        {result && (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-violet-300">Generated Equipment Log</h2>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-gray-400 hover:text-violet-300 transition"
              >
                📋 Copy
              </button>
            </div>
            <div>
              {result.split("\n").map((line, i) => {
                const trimmed = line.trim();
                if (trimmed.startsWith("## ")) {
                  return <h2 key={i} className="text-base font-bold text-violet-200 mt-5 mb-2">{trimmed.replace("## ", "")}</h2>;
                }
                if (trimmed.startsWith("### ")) {
                  return <h3 key={i} className="text-sm font-semibold text-violet-300 mt-4 mb-1">{trimmed.replace("### ", "")}</h3>;
                }
                if (trimmed.startsWith("|")) {
                  return <pre key={i} className="text-gray-300 text-xs font-mono overflow-x-auto mb-1">{trimmed}</pre>;
                }
                if (trimmed === "") return <br key={i} />;
                return <p key={i} className="text-gray-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
