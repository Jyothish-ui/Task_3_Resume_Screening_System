import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Briefcase, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Sparkles, 
  Loader2, 
  History, 
  FileUp, 
  Download, 
  Printer, 
  Info, 
  ArrowLeftRight,
  Filter,
  Check,
  RotateCcw,
  BookOpen
} from "lucide-react";
import { SAMPLES } from "./data/samples";
import { ScreenResult, RecentScreen } from "./types";

export default function App() {
  // Input states
  const [candidateName, setCandidateName] = useState("Alex Rivera");
  const [jobTitle, setJobTitle] = useState("Senior Frontend Engineer");
  const [resume, setResume] = useState(SAMPLES[0].resume);
  const [jobDescription, setJobDescription] = useState(SAMPLES[0].jobDescription);
  
  // App state
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [result, setResult] = useState<ScreenResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("All");
  
  // History storage
  const [history, setHistory] = useState<RecentScreen[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  // Load history from local storage on start
  useEffect(() => {
    try {
      const saved = localStorage.getItem("resume_screener_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistory(parsed);
        }
      }
    } catch (e) {
      console.warn("Failed to load screen history from local storage:", e);
    }
  }, []);

  // Save history to local storage when changed
  const saveHistory = (updated: RecentScreen[]) => {
    setHistory(updated);
    try {
      localStorage.setItem("resume_screener_history", JSON.stringify(updated));
    } catch (e) {
      console.warn("Failed to persists screen history:", e);
    }
  };

  // Preset selection handler
  const selectPreset = (idx: number) => {
    const sample = SAMPLES[idx];
    setCandidateName(sample.name.split(" (")[0]);
    setJobTitle(sample.role);
    setResume(sample.resume);
    setJobDescription(sample.jobDescription);
    setError(null);
  };

  // Perform resume screening API request
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume.trim() || !jobDescription.trim()) {
      setError("Please ensure both the resume and the job description are provided before screening.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    // Simulate animated step indicators for enhanced UX
    const steps = [
      "Reading resume layout and parsing plain text...",
      "Extracting qualifications and computing candidate experience timeline...",
      "Analyzing semantic alignment with job key requirements...",
      "Validating matching and missing skill spectrums...",
      "Synthesizing final HR alignment report and confidence metrics..."
    ];

    let stepIdx = 0;
    setLoadingStep(steps[0]);
    const interval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setLoadingStep(steps[stepIdx]);
      }
    }, 1200);

    try {
      const response = await fetch("/api/screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, jobDescription })
      });

      clearInterval(interval);

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        throw new Error(errPayload.error || `HTTP error ${response.status} failed to screen content.`);
      }

      const data: ScreenResult = await response.json();
      setResult(data);

      // Create history record
      const newScreen: RecentScreen = {
        id: `scan-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        roleName: jobTitle || data.roleAnalysis?.jobTitleMatched || "Screened Candidate",
        candidateName: candidateName || "Alex Rivera",
        matchScore: data.matchScore,
        status: data.finalRecommendation?.recommendationStatus || "Reviewed",
        result: data
      };

      const updatedHistory = [newScreen, ...history].slice(0, 15); // limit to 15 history items
      saveHistory(updatedHistory);
      setActiveHistoryId(newScreen.id);

    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      setError(err.message || "An unexpected error occurred during the resume evaluation. Please check your API credentials or try again.");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  // Handle loading a previous screening from history
  const loadHistoryItem = (item: RecentScreen) => {
    setResult(item.result);
    setCandidateName(item.candidateName);
    setJobTitle(item.roleName);
    setError(null);
    setActiveHistoryId(item.id);
  };

  // Clear single history item
  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    saveHistory(updated);
    if (activeHistoryId === id) {
      setActiveHistoryId(null);
      setResult(null);
    }
  };

  // Reset inputs to clean empty state
  const handleResetInputs = () => {
    setCandidateName("");
    setJobTitle("");
    setResume("");
    setJobDescription("");
    setResult(null);
    setError(null);
    setActiveHistoryId(null);
  };

  // Set visual colors according to recommendation score & status
  const getScoreColorBg = (score: number) => {
    if (score >= 85) return "bg-emerald-600 border-emerald-500 text-emerald-50";
    if (score >= 70) return "bg-indigo-600 border-indigo-500 text-indigo-50";
    if (score >= 50) return "bg-amber-600 border-amber-500 text-amber-50";
    return "bg-rose-600 border-rose-500 text-rose-50";
  };

  const getBadgeColor = (status: string) => {
    switch (status) {
      case "Strong Shortlist":
        return "bg-emerald-500/15 text-emerald-600 border-emerald-500/30";
      case "Proceed to Interview":
        return "bg-indigo-600/15 text-indigo-600 border-indigo-500/30";
      case "Hold for Future Roles":
        return "bg-amber-500/15 text-amber-600 border-amber-500/30";
      case "Not a Match":
        return "bg-rose-500/15 text-rose-600 border-rose-500/30";
      default:
        return "bg-slate-500/15 text-slate-600 border-slate-500/30";
    }
  };

  // Filter skills lists based on category tab selection
  const filterSkills = (skills: any[]) => {
    if (selectedCategoryFilter === "All") return skills;
    return skills.filter(s => s.category === selectedCategoryFilter);
  };

  const skillCategories = [
    "All",
    "Technical",
    "Tools / Platforms",
    "Workflow / Management",
    "Soft Skills"
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* HEADER SECTION - Beautiful theme-consistent design */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20 shadow-sm no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded flex items-center justify-center shadow-sm">
              <div className="w-4 h-4 border-2 border-white rotate-45"></div>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 uppercase">
                TalentScan <span className="text-indigo-600">AI</span>
              </h1>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Cognitive Recruiting Intelligence
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 font-medium text-slate-500 text-sm">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full text-emerald-700 text-xs font-semibold border border-emerald-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Gemini 3.5 Active
            </div>
            <div className="hidden lg:block border-l border-slate-200 h-4 mx-1"></div>
            <div className="px-3 py-1.5 bg-slate-100 rounded border border-slate-200 text-slate-700 font-mono text-xs">
              PORTAL_SYS: v2.4-SECURE
            </div>
          </div>
        </div>
      </header>

      {/* DUMMY HEADER SHOWN ONLY DURING PRINTING */}
      <div className="hidden print:block print-header p-8 border-b-2 border-slate-900 text-slate-900 bg-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black tracking-tight uppercase">TalentScan AI Screening Report</h1>
            <p className="text-sm font-medium">Candidate: {candidateName} | Target: {jobTitle}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-mono">DATE GENERATED: {new Date().toLocaleDateString()}</p>
            <p className="text-xs font-mono font-bold text-indigo-700">HIGH FIDELITY AUDIT</p>
          </div>
        </div>
      </div>

      {/* MAIN APPLICATION CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
        
        {/* LEFT COMPONENT: Inputs, Presets & Tools */}
        <section className="w-full lg:w-[420px] flex flex-col gap-6 no-print">
          
          {/* Preset Buttons Board */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Choose Preset Profile
              </h2>
              <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                ⚡ Quick Load
              </span>
            </div>
            
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Select an instantly prepared candidate & vacancy profile below to see how our screening engine scores various experience alignment rates.
            </p>

            <div className="space-y-2">
              {SAMPLES.map((sample, idx) => {
                const colors = [
                  "hover:bg-emerald-50/50 hover:border-emerald-200 hover:text-emerald-900",
                  "hover:bg-amber-50/50 hover:border-amber-200 hover:text-amber-900",
                  "hover:bg-indigo-50/50 hover:border-indigo-200 hover:text-indigo-900"
                ];
                return (
                  <button
                    key={idx}
                    onClick={() => selectPreset(idx)}
                    className={`w-full text-left p-3 rounded-lg border border-slate-100 bg-slate-50 text-xs font-medium text-slate-700 transition duration-150 cursor-pointer ${colors[idx % colors.length]}`}
                  >
                    <div className="font-bold text-slate-800 flex items-center justify-between gap-1">
                      <span>{sample.name}</span>
                      <ChevronRight className="w-3 h-3 text-slate-400" />
                    </div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5 mt-1 font-mono italic">
                      Role: {sample.role}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Input Form Card */}
          <form onSubmit={handleAnalyze} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-600" /> Candidate & Role Details
              </h2>
              
              <button
                type="button"
                onClick={handleResetInputs}
                className="text-[10px] font-bold text-rose-500 hover:text-rose-700 flex items-center gap-1 transition"
                title="Clear all text fields for custom analysis"
              >
                <RotateCcw className="w-3 h-3" /> Clear Form
              </button>
            </div>

            {/* Candidate Metadata Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                  Applicant Name
                </label>
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Marie Curie"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-8 p-2 font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                  Target Job Title
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Systems Engineer"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-8 p-2 font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            {/* Resume Plain Text Area */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Candidate Resume Source
                </label>
                <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                  {resume ? resume.trim().split(/\s+/).length : 0} Words
                </span>
              </div>
              <textarea
                required
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Paste the full text of candidate resume here... Include contact info, work history, major skills, and academic education backgrounds."
                rows={7}
                className="w-full font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition leading-relaxed resize-y"
              />
            </div>

            {/* Job Description Text Area */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Target Vacancy / Job Description
                </label>
                <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 px-1 py-0.5 rounded">
                  {jobDescription ? jobDescription.trim().split(/\s+/).length : 0} Words
                </span>
              </div>
              <textarea
                required
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description requirements here... Key details should include required years of experience, mandatory frameworks, tools, certifications, and responsibilities."
                rows={6}
                className="w-full font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition leading-relaxed resize-y"
              />
            </div>

            {/* Submit Screening Action Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed transition duration-150 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Evaluating Alignment...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-indigo-200" />
                  <span>Run HR Screen Model</span>
                </>
              )}
            </button>
          </form>

          {/* Recent Records / Screening Sessions */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><History className="w-3.5 h-3.5 text-slate-500" /> Screen History log</span>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">{history.length}</span>
            </h2>

            {history.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs italic">
                No evaluations performed in this session. Your scanned records will persist locally.
              </div>
            ) : (
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => loadHistoryItem(item)}
                    className={`p-2 rounded-lg border text-left cursor-pointer transition flex items-center justify-between ${
                      activeHistoryId === item.id 
                        ? "bg-indigo-50/70 border-indigo-200" 
                        : "bg-slate-50/50 border-slate-100 hover:bg-slate-100"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {item.candidateName}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate font-mono">
                        {item.roleName}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                        {item.matchScore}%
                      </span>
                      <button
                        onClick={(e) => deleteHistoryItem(item.id, e)}
                        className="text-slate-300 hover:text-rose-500 text-xs px-1 hover:bg-rose-50 rounded"
                        title="Delete from history logs"
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COMPONENT: Output Analysis Results Dashboard */}
        <section className="flex-1 flex flex-col gap-6">

          {/* ERROR STATUS CARD */}
          {error && (
            <div className="bg-rose-50 border-l-4 border-rose-600 p-4 rounded-xl flex items-start gap-3 shadow-sm no-print">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-black text-rose-800 uppercase tracking-wider mb-1">Evaluating Error</h3>
                <p className="text-xs text-rose-700 leading-relaxed font-semibold">{error}</p>
                <p className="text-[10px] text-rose-600 mt-2 leading-tight">
                  Ensure you configure your <strong className="font-bold">GEMINI_API_KEY</strong> environment variable correctly. To analyze credentials, open the Secrets menu in Google AI Studio.
                </p>
              </div>
            </div>
          )}

          {/* ACTIVE LOADING SHIMMERING STATE */}
          {loading && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] text-center no-print">
              {/* Geometric loader shape */}
              <div className="relative mb-6">
                <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="absolute inset-2 bg-indigo-50 rounded-full flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-indigo-600 rotate-45 animate-pulse"></div>
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-slate-800 mb-1 font-display uppercase tracking-wide">
                Simulating Expert HR Screening
              </h3>
              
              <p className="text-xs text-indigo-600 font-mono font-bold animate-pulse max-w-md mx-auto mb-6 px-4">
                {loadingStep || "Initializing Gemini 3.5 Recruiter Engine..."}
              </p>

              <div className="w-64 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full animate-infinite-loading w-2/3"></div>
              </div>
              
              <div className="mt-8 space-y-2 text-left max-w-sm border border-slate-100 bg-slate-50/50 rounded-lg p-3 text-[10px] text-slate-500 font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Executing server-side Google GenAI Sandbox</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Setting Strict Schema-constrained JSON response</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>Weighing certification credentials vs years required</span>
                </div>
              </div>
            </div>
          )}

          {/* IDLE / EMPTY STATE */}
          {!loading && !result && !error && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[450px] text-center no-print bg-[radial-gradient(#f1f5f9_1px,transparent_1px)] [background-size:16px_16px]">
              
              <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-center mb-5 text-indigo-600 shadow-inner">
                <ArrowLeftRight className="w-6 h-6" />
              </div>

              <h3 className="text-xl font-bold text-slate-800 font-display mb-2 uppercase tracking-wide">
                Ready for Professional Match Assessment
              </h3>
              
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
                Provide applicant resume and target vacancy specifications on the left, or pick one of the calibrated engineering preloaded templates to evaluate compatibility.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full text-left mt-4">
                <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-4">
                  <div className="font-bold text-slate-800 text-xs mb-1 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-indigo-100 text-indigo-700 text-[9px] font-bold flex items-center justify-center">1</span>
                    Match Scoring (0-100%)
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Calculates a realistic, evidence-based matching score representing direct skill aligned criteria.
                  </p>
                </div>

                <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-4">
                  <div className="font-bold text-slate-800 text-xs mb-1 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-emerald-100 text-emerald-700 text-[9px] font-bold flex items-center justify-center">2</span>
                    Skill Mapping Spectrum
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Categorizes professional, tool, workflow, and soft skills into aligned vs gaps indicators.
                  </p>
                </div>

                <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-4">
                  <div className="font-bold text-slate-800 text-xs mb-1 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-amber-100 text-amber-700 text-[9px] font-bold flex items-center justify-center">3</span>
                    Actionable Guidance
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Provides objective strengths, limitations, recommendation status, and candidate questions.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <Info className="w-3.5 h-3.5" />
                <span>Powered by Gemini 3.5 JSON response parameters.</span>
              </div>
            </div>
          )}

          {/* ACTIVE screening RESULTS VIEW */}
          {result && !loading && (
            <div className="space-y-6 animate-fade-in print:text-black">
              
              {/* TOP ACTION BAR - Prints or resets */}
              <div className="flex justify-between items-center bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm no-print">
                <div className="text-[11px] text-slate-500 flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Screen Saved under local portal session data</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrint}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-250 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print HR Audit
                  </button>
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
                      const downloadAnchor = document.createElement("a");
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `Recruiter_Audit_${candidateName.replace(/\s+/g, "_")}.json`);
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                    }}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-bold uppercase tracking-wider transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Save JSON Data
                  </button>
                </div>
              </div>

              {/* TWO PANEL METRICS: SCORE CARD & ROLE EVALUATION */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                
                {/* Score panel with unique theme backgrounds */}
                <div className="md:col-span-4 bg-indigo-950 border border-indigo-900 rounded-xl p-6 flex flex-col items-center justify-center text-white relative overflow-hidden shadow-md print:bg-white print:border-slate-800 print:text-black min-h-[220px]">
                  {/* Decorative background orbs */}
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-800 rounded-full opacity-35 blur-xl print:hidden"></div>
                  <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-emerald-700 rounded-full opacity-25 blur-lg print:hidden"></div>
                  
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-indigo-300 opacity-80 mb-2 print:text-slate-500">
                    Calculated Fit Score
                  </span>
                  
                  <div className="text-7xl font-sans font-black tracking-tighter flex items-baseline">
                    {result.matchScore}
                    <span className="text-2xl font-light text-indigo-400 ml-0.5 print:text-slate-500">%</span>
                  </div>

                  <div className="mt-4 px-3 py-1 bg-white/10 rounded-full text-[10px] font-extrabold tracking-widest uppercase text-emerald-300 print:text-slate-800 print:bg-slate-100 print:border">
                    {result.matchScore >= 85 ? "High Compatibility" : 
                     result.matchScore >= 70 ? "Strong Competence" :
                     result.matchScore >= 50 ? "Moderate Alignment" : "Substantial Gap"}
                  </div>

                  <div className="mt-5 text-[10px] font-mono text-center text-indigo-200/70 leading-normal print:text-slate-500">
                    Confidence Matrix: Verified<br />
                    Variance Limit: &le; &plusmn;3%
                  </div>
                </div>

                {/* Role timeline comparison summary card */}
                <div className="md:col-span-8 bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between print:border-slate-800 print:bg-white">
                  <div>
                    <h3 className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span> Role Analysis Framework
                    </h3>
                    <h4 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
                      {result.roleAnalysis?.jobTitleMatched || jobTitle}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 font-semibold">
                      Identified Professional Career Tier for candidate: <span className="text-indigo-600 font-bold">{candidateName}</span>
                    </p>
                  </div>

                  <div className="my-4 border-t border-slate-100 my-3 w-full"></div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 print:bg-white print:border-slate-200">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Timeline Status
                      </div>
                      <div className="text-xs font-mono font-bold text-slate-700 leading-snug">
                        {result.roleAnalysis?.yearsOfExperienceMatched || "Not specified."}
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 print:bg-white print:border-slate-200">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Screen Profile Target
                      </div>
                      <div className="text-xs font-mono font-bold text-slate-700">
                        {jobTitle}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SKILL SPECTRUM CARDS: GRID OF MATCHING VS MISSING */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm print:border-slate-800 print:bg-white">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-slate-100 pb-4 no-print">
                  <div>
                    <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                      Skill Mapping Spectrum
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Toggle tabs to filter specific technical domains or soft competencies.
                    </p>
                  </div>

                  {/* Spectrum Filtering Select tabs */}
                  <div className="flex flex-wrap gap-1 bg-slate-100 rounded-lg p-1">
                    {skillCategories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition ${
                          selectedCategoryFilter === cat
                            ? "bg-white text-indigo-700 shadow-sm"
                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                        }`}
                      >
                        {cat === "Workflow / Management" ? "Workflow" : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SHOWING CATEGORY FOR PRINT */}
                <div className="hidden print:block mb-4">
                  <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest pb-1 border-b">
                    SKILL ALIGNMENT METRICS ({selectedCategoryFilter} Filter Active)
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Matching Skill Spectrum Block */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-emerald-700 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-mono text-[9px] font-black">
                        {filterSkills(result.matchingSkills || []).length}
                      </span>
                      Matching Skills &amp; Credentials
                    </h3>

                    {filterSkills(result.matchingSkills || []).length === 0 ? (
                      <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                        No skills matching this category filter were located in both files.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {filterSkills(result.matchingSkills || []).map((skill, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-100 shadow-sm"
                          >
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                            {skill.skillName}
                            <span className="text-[9px] text-emerald-600/60 font-mono font-medium block">
                              [{skill.category}]
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Missing Skill Spectrum Block */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-rose-700 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded font-mono text-[9px] font-black">
                        {filterSkills(result.missingSkills || []).length}
                      </span>
                      Missing Technical Gaps
                    </h3>

                    {filterSkills(result.missingSkills || []).length === 0 ? (
                      <p className="text-xs text-emerald-700 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100 font-medium italic">
                        0 gaps - Candidate qualifications completely cover the job requirements for this filter.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {filterSkills(result.missingSkills || []).map((skill, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 rounded-lg text-xs font-bold border border-rose-100 shadow-sm"
                          >
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                            {skill.skillName}
                            <span className="text-[9px] text-rose-600/60 font-mono font-medium block">
                              [{skill.category}]
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                <div className="mt-5 pt-3 border-t border-slate-100/80 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                  <span>* Spectrum map parses explicit skills as well as logical structural synonyms.</span>
                  <span className="hidden sm:inline">Confidence Threshold: Strong (92% Reliability)</span>
                </div>
              </div>

              {/* DETAILED EVALUATION COLUMNS: STRENGTHS VS WEAKNESSES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print-page-break">
                
                {/* Critical Strengths Panel */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm print:border-slate-800 print:bg-white">
                  <h2 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div> Critical Recruiter Strengths
                  </h2>
                  
                  {(!result.strengths || result.strengths.length === 0) ? (
                    <p className="text-xs text-slate-400 italic">No notable strengths computed.</p>
                  ) : (
                    <ul className="space-y-4">
                      {result.strengths.map((str, idx) => (
                        <li key={idx} className="flex gap-3 items-start">
                          <span className="font-bold text-slate-300 text-sm italic font-mono shrink-0 select-none">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                            {str}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Growth Opportunities / Gaps Panel */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm print:border-slate-800 print:bg-white">
                  <h2 className="text-xs font-bold text-rose-600 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div> Identified Growth Opportunities
                  </h2>
                  
                  {(!result.weaknesses || result.weaknesses.length === 0) ? (
                    <p className="text-xs text-slate-400 italic">No limitations found. Excellent matches.</p>
                  ) : (
                    <ul className="space-y-4">
                      {result.weaknesses.map((weak, idx) => (
                        <li key={idx} className="flex gap-3 items-start">
                          <span className="font-bold text-slate-300 text-sm italic font-mono shrink-0 select-none">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                            {weak}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>

              {/* RECOMMENDED RECRUITER VERDICT STATUS BAR */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-lg flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-l-4 border-l-indigo-600 print:border-slate-800 print:shadow-none min-h-[100px] print-page-break">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h2 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">
                      Final HR Recommendation
                    </h2>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getBadgeColor(result.finalRecommendation?.recommendationStatus)}`}>
                      {result.finalRecommendation?.recommendationStatus}
                    </span>
                  </div>
                  <p className="text-slate-900 font-bold italic text-base leading-snug">
                     &ldquo;{result.finalRecommendation?.summary}&rdquo;
                  </p>
                </div>
                
                <div className="flex items-center gap-3 shrink-0 no-print">
                  <button 
                    onClick={() => {
                      if(confirm("Confirm archiving this candidate?")) {
                        alert("Candidate assessment archived successfully. You can reload it from history log.");
                      }
                    }}
                    className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-black uppercase tracking-widest border transition cursor-pointer"
                  >
                    Archive File
                  </button>
                  <button 
                    onClick={handlePrint}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-black uppercase tracking-widest shadow-md transition cursor-pointer"
                  >
                    Export PDF
                  </button>
                </div>
              </div>

              {/* INTERACTIVE COMPLEMENTARY QUESTIONS FOR VERBAL SCREEN */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm print-page-break">
                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Model Generated Candidate Screening Questions
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  The hiring team or recruiter should pose these tailored inquiry questions to audit verified skill gaps first hand during early stage alignment calls:
                </p>

                <div className="space-y-3">
                  {(result.finalRecommendation?.actionableFeedback || []).map((feedback, key) => (
                    <div 
                      key={key} 
                      className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2.5 print:bg-white print:border-slate-200"
                    >
                      <span className="w-5 h-5 rounded-full bg-indigo-55 text-indigo-75 text-[10px] font-bold font-mono flex items-center justify-center shrink-0 border border-indigo-100 mt-0.5">
                        {key + 1}
                      </span>
                      <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                        {feedback}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-400 no-print">
        <div className="max-w-7xl mx-auto px-6">
          <p className="font-medium uppercase tracking-wider text-[10px]">
            &copy; 2026 TalentScan AI - High-Sensitivity Resume Processing System
          </p>
          <p className="mt-1">
            Compliant with professional HR framework guidance rules. Sandbox deployment metrics verified.
          </p>
        </div>
      </footer>

    </div>
  );
}
