"use client";

import { useState } from "react";
import { analyzeSkillGap } from "@/actions/student/skill-gap/skill-gap-actions";
import SkillBadge from "@/components/SkillBadge";
import LoadingSpinner from "@/components/LoadingSpinner";

type JobResult = {
  job: { id: string; company: string; role: string };
  score: number;
  missing: string[];
  matched: number;
  total: number;
};

type Props = { studentId: string };

async function extractTextFromFile(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "txt" || ext === "md") {
    return await file.text();
  }

  if (ext === "pdf") {
    const arrayBuffer = await file.arrayBuffer();
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item) => ("str" in item ? item.str : "")).join(" ") + "\n";
    }
    return text;
  }

  if (ext === "docx") {
    const arrayBuffer = await file.arrayBuffer();
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  throw new Error("Unsupported file type. Please upload .pdf, .docx, .txt, or .md");
}

export default function SkillGapClient({ studentId }: Props) {
  const [resumeText, setResumeText] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [results, setResults] = useState<JobResult[] | null>(null);
  const [readiness, setReadiness] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setParsing(true);
    setFileName(file.name);

    try {
      const text = await extractTextFromFile(file);
      setResumeText(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse file");
      setFileName("");
    } finally {
      setParsing(false);
    }
  }

  async function handleAnalyze() {
    if (!resumeText.trim()) return;
    setLoading(true);
    setError("");
    try {
      const data = await analyzeSkillGap(studentId, resumeText);
      setResults(data.results as JobResult[]);
      setReadiness(data.readinessScore);
    } catch {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-bold mb-4 text-gray-800">Upload Resume</h2>
        <div className="space-y-3">
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center hover:border-blue-400 transition">
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
              id="resume-upload"
            />
            <label htmlFor="resume-upload" className="cursor-pointer">
              <div className="text-4xl mb-2">📄</div>
              {parsing ? (
                <p className="text-sm text-blue-600">Parsing file...</p>
              ) : fileName ? (
                <p className="text-sm text-green-600 font-medium">✅ {fileName}</p>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-700">
                    Click to upload your resume
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Supports .pdf, .docx, .txt, .md
                  </p>
                </>
              )}
            </label>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}

          <p className="text-xs text-gray-400">Or paste resume text directly below</p>

          <textarea
            rows={5}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here..."
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={handleAnalyze}
            disabled={loading || parsing || !resumeText.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze Skill Gap"}
          </button>
        </div>
      </div>

      {(loading || parsing) && <LoadingSpinner />}

      {results && readiness !== null && (
        <>
          {/* Readiness Score */}
          <div className="bg-white rounded-xl shadow p-6 flex items-center gap-6">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  strokeDasharray={`${readiness} ${100 - readiness}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-blue-600">
                {readiness}%
              </span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Overall Readiness Score</h3>
              <p className="text-sm text-gray-500 mt-1">Based on top matching job postings</p>
            </div>
          </div>

          {/* Job Match Results */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-bold mb-4 text-gray-800">Job Match Analysis</h2>
            <div className="space-y-4">
              {results.slice(0, 8).map((r) => (
                <div key={r.job.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold">{r.job.role}</p>
                      <p className="text-sm text-gray-500">{r.job.company}</p>
                    </div>
                    <span
                      className={`text-sm font-bold px-3 py-1 rounded-full ${
                        r.score >= 70
                          ? "bg-green-100 text-green-700"
                          : r.score >= 40
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {r.score}% match
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mb-3">
                    <div
                      className="bg-blue-600 h-1.5 rounded-full"
                      style={{ width: `${r.score}%` }}
                    />
                  </div>
                  {r.missing.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Missing skills:</p>
                      <div className="flex flex-wrap gap-1">
                        {r.missing.map((s) => (
                          <SkillBadge key={s} name={s} variant="red" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
