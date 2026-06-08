/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Copy, 
  Trash2, 
  Download, 
  Languages, 
  FileText, 
  FileDown, 
  ArrowRight, 
  Check, 
  HelpCircle, 
  RefreshCw, 
  PenTool, 
  Home, 
  CheckCircle,
  FileSpreadsheet,
  Globe,
  Settings,
  BookOpen,
  ChevronRight,
  Clipboard,
  Sparkle,
  ArrowRightLeft
} from "lucide-react";

import { transliterateSentence } from "./utils/nepaliTransliterate";
import { exportToDocx, exportToPdf } from "./utils/exportHelpers";

type ViewMode = "landing" | "transliterate" | "reports";

interface TranslationItem {
  language: string;
  translatedText: string;
}

// Grouped Languages for pristine multi-lingual experience
const LANGUAGE_CATEGORIES = [
  {
    name: "Regional & South Asian",
    description: "Sanskrit script origins and regional dialects",
    languages: ["Nepali", "Hindi", "Urdu", "Tamil", "Telugu", "Bengali", "Sanskrit", "Kannada", "Malayalam", "Maithili", "Newari (Nepal Bhasa)"]
  },
  {
    name: "East Asian",
    description: "Sino-Tibetan, Japonic, and Koreanic scripts",
    languages: ["Korean", "Japanese", "Chinese"]
  },
  {
    name: "Western & Global",
    description: "Major language families across continents",
    languages: ["English", "Spanish", "French", "German", "Arabic"]
  }
];

const AVAILABLE_LANGUAGES = LANGUAGE_CATEGORIES.flatMap(cat => cat.languages);

export default function App() {
  const [view, setView] = useState<ViewMode>("landing");

  // Transliteration States
  const [typedInput, setTypedInput] = useState("");
  const [unicodeOutput, setUnicodeOutput] = useState("");
  const [isAiRefiningTranslit, setIsAiRefiningTranslit] = useState(false);
  const [translitAiStatus, setTranslitAiStatus] = useState<string | null>(null);
  const [showCheatSheet, setShowCheatSheet] = useState(true);

  // Report Optimizer States
  const [reportText, setReportText] = useState("");
  const [improvedText, setImprovedText] = useState("");
  const [reportTranslations, setReportTranslations] = useState<TranslationItem[]>([]);
  const [isProcessingReport, setIsProcessingReport] = useState(false);
  const [documentTitle, setDocumentTitle] = useState("Polished Report");
  const [reportError, setReportError] = useState<string | null>(null);

  // Multi-select languages representing user's expanded requirements
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["Nepali", "English", "Hindi"]);
  
  // Interactive Home Screen Try-out State
  const [heroTryInput, setHeroTryInput] = useState("aama mero ghar ramro chha");
  const [heroTryOutput, setHeroTryOutput] = useState("आमा मेरो घर राम्रो छ");

  // Enhancement parameters Requested:
  const [enhancements, setEnhancements] = useState({
    correctGrammar: true,
    fixSpelling: true,
    improveClarity: true,
    improveProfessionalism: true,
    improveSentenceStructure: true,
    humanizeText: true,
    keepOriginalMeaning: true,
  });

  // Notifications feedback state
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showNotification = (message: string, type: "success" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3200);
  };

  // Run real-time transliteration
  useEffect(() => {
    if (typedInput.trim()) {
      const converted = transliterateSentence(typedInput);
      setUnicodeOutput(converted);
    } else {
      setUnicodeOutput("");
    }
  }, [typedInput]);

  // Real-time Hero Try-out conversion
  useEffect(() => {
    if (heroTryInput.trim()) {
      const converted = transliterateSentence(heroTryInput);
      setHeroTryOutput(converted);
    } else {
      setHeroTryOutput("");
    }
  }, [heroTryInput]);

  // Handle template selection
  const handleApplyTemplateTranslit = (text: string) => {
    setTypedInput(text);
    showNotification("Applied Romanized Nepali prompt template!");
  };

  const handleApplyTemplateReport = (text: string) => {
    setReportText(text);
    showNotification("Applied professional report template!");
  };

  // Convert and fix the transliterated Unicode text with AI for enhanced styling
  const handleAiRefineTransliteration = async () => {
    if (!unicodeOutput.trim()) {
      showNotification("Please type Romanized text to translate or transliterate first.", "error");
      return;
    }
    
    setIsAiRefiningTranslit(true);
    setTranslitAiStatus("Analyzing phonetics & formatting sentences...");

    try {
      const response = await fetch("/api/gemini/improve-and-translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: unicodeOutput,
          languages: ["English"],
          options: {
            correctGrammar: true,
            fixSpelling: true,
            improveClarity: true,
            improveProfessionalism: false,
            improveSentenceStructure: true,
            humanizeText: true,
            keepOriginalMeaning: true
          }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to refine. Check server status.");
      }

      const data = await response.json();
      if (data.improvedText) {
        setUnicodeOutput(data.improvedText);
        showNotification("✨ AI optimized spelling and sentence grammar successfully!");
      }
    } catch (err: any) {
      console.error(err);
      showNotification(err.message || "Failed to reach AI Refiner", "error");
    } finally {
      setIsAiRefiningTranslit(false);
      setTranslitAiStatus(null);
    }
  };

  // Polish, optimize and translate user reports via backend endpoint using gemini-3.5-flash
  const handleOptimizeReport = async () => {
    if (!reportText.trim()) {
      setReportError("Please enter some report text to analyze.");
      showNotification("Reporter input is empty", "error");
      return;
    }

    setReportError(null);
    setIsProcessingReport(true);

    try {
      const response = await fetch("/api/gemini/improve-and-translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: reportText,
          languages: selectedLanguages,
          options: enhancements
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Server replied with an error code");
      }

      const data = await response.json();
      setImprovedText(data.improvedText || "");
      setReportTranslations(data.translations || []);
      showNotification("⚡ Report polished & translated successfully!");
    } catch (e: any) {
      console.error(e);
      setReportError(e.message || "An unexpected error occurred during processing.");
      showNotification("AI execution failed", "error");
    } finally {
      setIsProcessingReport(false);
    }
  };

  const handleToggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter(l => l !== lang));
      } else {
        showNotification("Please select at least one language for translation.", "error");
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleCopyText = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showNotification(`${label} text copied to clipboard!`);
  };

  const handleClearTranslit = () => {
    setTypedInput("");
    setUnicodeOutput("");
    showNotification("Cleared transliterator.");
  };

  const handleClearReport = () => {
    setReportText("");
    setImprovedText("");
    setReportTranslations([]);
    showNotification("Cleared report workspace.");
  };

  const handleDownloadPlainTxt = (text: string, fileName: string) => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification(`Downloaded ${fileName}!`);
  };

  // Exports
  const handleExportDocx = () => {
    const activeEnhancements = Object.entries(enhancements)
      .filter(([_, active]) => active)
      .map(([key]) => {
        const labels: Record<string, string> = {
          correctGrammar: "Correct Grammar",
          fixSpelling: "Fix Spelling",
          improveClarity: "Improve Clarity",
          improveProfessionalism: "Professional Polish",
          improveSentenceStructure: "Varient Sentence Flow",
          humanizeText: "Human Voice Style",
          keepOriginalMeaning: "Strict Intent Lock"
        };
        return labels[key] || key;
      });

    exportToDocx(
      documentTitle,
      reportText,
      improvedText,
      reportTranslations,
      activeEnhancements
    );
    showNotification("Exporting DOCX...");
  };

  const handleExportPdf = () => {
    const activeEnhancements = Object.entries(enhancements)
      .filter(([_, active]) => active)
      .map(([key]) => {
        const labels: Record<string, string> = {
          correctGrammar: "Correct Grammar",
          fixSpelling: "Fix Spelling",
          improveClarity: "Improve Clarity",
          improveProfessionalism: "Professional Polish",
          improveSentenceStructure: "Varient Sentence Flow",
          humanizeText: "Human Voice Style",
          keepOriginalMeaning: "Strict Intent Lock"
        };
        return labels[key] || key;
      });

    exportToPdf(
      documentTitle,
      reportText,
      improvedText,
      reportTranslations,
      activeEnhancements
    );
    showNotification("Exporting PDF (opening print layout)...");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-indigo-100 selection:text-indigo-800 antialiased font-sans">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-xl text-sm font-semibold border ${
              notification.type === "error" 
                ? "bg-rose-50 border-rose-200 text-rose-800" 
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            {notification.type === "success" ? (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-white text-[11px] font-bold">✓</span>
            ) : (
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-bold">!</span>
            )}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Bar / Navigation */}
      <nav id="header-nav" className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200/60 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Brand Identity: Nepaling */}
          <div 
            onClick={() => setView("landing")}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            {/* Elegant Emblem portraying King Blue and Crimson Nepali emblem */}
            <div className="relative w-11 h-11 bg-slate-950 rounded-xl flex items-center justify-center overflow-hidden shadow-md group-hover:scale-105 transition-all">
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-700 to-crimson opacity-20"></div>
              {/* Geometric Minimal Flag Silhouette */}
              <div className="w-0 h-0 border-l-[11px] border-l-red-600 border-b-[11px] border-b-transparent border-t-[11px] border-t-transparent absolute left-3 top-2.5"></div>
              <div className="w-0 h-0 border-l-[11px] border-l-red-600 border-b-[11px] border-b-transparent border-t-[11px] border-t-transparent absolute left-3 top-5"></div>
              <span className="relative font-display font-medium text-white text-base tracking-widest pl-1 mt-0.5 z-10">N</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-2xl tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                  Nepaling
                </span>
                <span className="text-xs bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded-full border border-slate-200">
                  नेपालिङ्ग
                </span>
              </div>
              <p className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold">
                Bilingual Transliteration & Multilingual AI Hub
              </p>
            </div>
          </div>

          {/* Navigation Links with generous hover margins and active styles */}
          <div className="flex items-center bg-slate-100/80 p-1.5 rounded-2xl gap-1 border border-slate-200/50">
            <button
              id="nav-home-btn"
              onClick={() => setView("landing")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                view === "landing" 
                  ? "bg-white text-slate-900 shadow-sm shadow-slate-200" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Home className="w-4 h-4 text-indigo-500" />
              <span>Home</span>
            </button>
            <button
              id="nav-translit-btn"
              onClick={() => setView("transliterate")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                view === "transliterate" 
                  ? "bg-white text-indigo-700 shadow-sm shadow-slate-200" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <PenTool className="w-4 h-4 text-indigo-500" />
              <span>Phonetic Typing</span>
            </button>
            <button
              id="nav-reports-btn"
              onClick={() => setView("reports")}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                view === "reports" 
                  ? "bg-white text-emerald-700 shadow-sm shadow-slate-200" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span>Report Editor</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1">
        
        {/* VIEW 1: HERO & REDESIGNED HOMEPAGE */}
        {view === "landing" && (
          <div id="landing-view" className="py-12 md:py-20 relative overflow-hidden">
            {/* Absolute Background Ambient Accents */}
            <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-indigo-300/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-emerald-300/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-6">
              
              {/* Hero Header Banner */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center bg-white rounded-3xl p-8 md:p-16 border border-slate-200/80 shadow-2xl shadow-slate-200/40 mb-16 relative">
                <div className="lg:col-span-7 space-y-8">
                  
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100/80 text-indigo-800 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                    <span>Next-Gen Phonetic Transliteration & Global Writing</span>
                  </div>

                  {/* Header text with elegant layout */}
                  <div className="space-y-4">
                    <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-slate-900 leading-[1.1] tracking-tight">
                      Effortless Nepali.
                      <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-sky-600">
                        Polished in minutes.
                      </span>
                    </h1>
                    <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-xl font-normal">
                      Write roman phonetic English keys and experience real-time fluid conversion to pristine Unicode Devanagari. Polish drafts, rewrite grammar slips, auto-format formal styles, and translate documents instantly across global scripts.
                    </p>
                  </div>

                  {/* Redesigned Premium CTA Buttons with high margins & beautiful padding */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-2">
                    <button
                      id="hero-go-translit-btn"
                      onClick={() => setView("transliterate")}
                      className="group flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-800 text-white font-bold px-7 py-4.5 rounded-2xl text-sm tracking-wider uppercase shadow-xl hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                    >
                      <PenTool className="w-4 h-4 text-indigo-400 group-hover:rotate-6 transition-transform" />
                      <span>Phonetic Typing Hub</span>
                      <ArrowRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button
                      id="hero-go-reports-btn"
                      onClick={() => setView("reports")}
                      className="group flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-800 font-bold px-7 py-4.5 rounded-2xl text-sm tracking-wider uppercase border border-slate-200/80 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                      <span>Polish & Translate Reports</span>
                    </button>
                  </div>

                </div>

                {/* Right Column: Mini Interactive Try Out Simulator */}
                <div className="lg:col-span-5 bg-gradient-to-b from-slate-50 to-slate-100/60 rounded-3xl p-8 border border-slate-200/80 relative shadow-inner space-y-6">
                  
                  {/* Upper bar */}
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-indigo-500 animate-ping"></span>
                      <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Live Interactive Sandbox</span>
                    </div>
                    <span className="text-[10px] bg-indigo-100/60 border border-indigo-200 text-indigo-700 font-bold rounded-md px-2 py-0.5">Instant Matra Engine</span>
                  </div>

                  {/* Input Interactive text */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Write Roman Phonetics</label>
                      <span className="text-[10px] text-slate-400 text-right">Edit content to try another words!</span>
                    </div>
                    <textarea
                      id="hero-try-sandbox"
                      value={heroTryInput}
                      onChange={(e) => setHeroTryInput(e.target.value)}
                      rows={2}
                      className="w-full bg-white border border-slate-200 font-mono text-sm rounded-xl px-4 py-3 text-slate-800 leading-normal focus:outline-none focus:border-indigo-500 transition-colors resize-none shadow-sm"
                      placeholder="e.g.: aama mero ghar"
                    />
                  </div>

                  {/* Center arrow */}
                  <div className="flex justify-center -my-2">
                    <div className="bg-white p-2 border border-slate-200 rounded-full shadow-sm text-indigo-600">
                      <ArrowRightLeft className="w-4 h-4 rotate-90" />
                    </div>
                  </div>

                  {/* Output Interactive translation */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Real-Time Nepali Unicode</label>
                    <div className="w-full bg-indigo-50/40 border border-indigo-100 px-4 py-4 rounded-xl text-lg font-medium text-indigo-900 leading-relaxed min-h-[3.5rem]">
                      {heroTryOutput || <span className="text-slate-300 italic text-xs">Awaiting phonetics...</span>}
                    </div>
                  </div>

                  {/* Tips list */}
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-emerald-500" /> Standard Consonant Map</span>
                    <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-emerald-500" /> Complete Word exception list</span>
                  </div>

                </div>
              </div>

              {/* Bento Grid Features Layout with beautiful layouts, buttons, margins */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                
                {/* Feature 1 */}
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between group">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                      <PenTool className="w-5.5 h-5.5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-xl text-slate-900">Roman-Nepali Transliteration</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">
                        Say goodbye to complex keyboards. Simply type how it sounds, and our customized rules generate beautiful Devanagari Unicode instantly. Extremely responsive and standard-compliant.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setView("transliterate")}
                    className="text-indigo-600 text-xs font-bold hover:text-indigo-700 inline-flex items-center gap-1 mt-6 transition-all group-hover:gap-1.5 cursor-pointer"
                  >
                    <span>Launch Transliteration Tool</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Feature 2 */}
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between group">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                      <Sparkles className="w-5.5 h-5.5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-xl text-slate-900">AI Professional Optimizer</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">
                        Revamp raw texts into polished masterpieces. Correct grammar, repair spelling discrepancies, clean logic flow, improve structural professionalism, and maintain strict underlying semantic meaning.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setView("reports")}
                    className="text-emerald-600 text-xs font-bold hover:text-emerald-700 inline-flex items-center gap-1 mt-6 transition-all group-hover:gap-1.5 cursor-pointer"
                  >
                    <span>Launch Report Editor</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Feature 3 */}
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between group">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                      <Globe className="w-5.5 h-5.5" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-xl text-slate-900">Certified Translation Drawer</h3>
                      <p className="text-slate-500 text-sm leading-relaxed">
                        Support for rich, multi-lingual exports. Translate your finalized draft into Hindi, Tamil, Telugu, Urdu, Nepali, Korean, Japanese, and more. Instantly export to clean DOCX or print-ready PDF configurations.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setView("reports")}
                    className="text-amber-600 text-xs font-bold hover:text-amber-700 inline-flex items-center gap-1 mt-6 transition-all group-hover:gap-1.5 cursor-pointer"
                  >
                    <span>Browse Supported Scripts</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}


        {/* VIEW 2: PHONETIC TRANSLITERATION WORKSPACE */}
        {view === "transliterate" && (
          <div id="transliteration-view" className="py-10">
            <div className="max-w-7xl mx-auto px-6">
              
              {/* Header Title with premium subtitle */}
              <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display font-black text-3xl text-slate-900 tracking-tight">
                    Phonetic Unicode Transliterator
                  </h2>
                  <p className="text-slate-500 text-sm">
                    Translate your english roman characters to traditional Nepali script automatically. Uses standardized phonetic rules.
                  </p>
                </div>

                <div>
                  <button
                    id="toggle-cheatsheet-btn"
                    onClick={() => setShowCheatSheet(!showCheatSheet)}
                    className="bg-white hover:bg-slate-50 px-4.5 py-2.5 rounded-xl border border-slate-200/80 text-slate-700 text-xs font-bold tracking-wider uppercase flex items-center gap-2 shadow-sm transition-all cursor-pointer hover:-translate-y-0.5"
                  >
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>{showCheatSheet ? "Hide Quick Reference" : "Show Quick Reference"}</span>
                  </button>
                </div>
              </div>

              {/* Workspace Split Layout with beautiful spacing */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Workspace Panel */}
                <div className={`${showCheatSheet ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-6`}>
                  
                  {/* Editor Box */}
                  <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg overflow-hidden">
                    
                    {/* Toolbar */}
                    <div className="bg-slate-50/80 px-6 py-4.5 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-600"></span>
                        <span className="text-xs font-extrabold text-slate-700 uppercase tracking-widest">Active Phonetic Matra Engine</span>
                      </div>

                      {/* Templates */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-400 font-medium">Use Template:</span>
                        <button 
                          onClick={() => handleApplyTemplateTranslit("nepal mero daju dharahara bholi ghumnu hunchha")}
                          className="bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer transition-colors shadow-sm"
                        >
                          Nepal Mero Daju
                        </button>
                        <button 
                          onClick={() => handleApplyTemplateTranslit("namaste sathi, tapai kasto hunuhunchha? mero ghar daju sanga chha")}
                          className="bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer transition-colors shadow-sm"
                        >
                          Namaste Sathi
                        </button>
                      </div>
                    </div>

                    {/* Twin Textareas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                      
                      {/* Romanized Input */}
                      <div className="p-6 space-y-4">
                        <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-lg border border-slate-200/40">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            1. Type Romanized Nepali
                          </label>
                          <span className="text-[10px] text-slate-400 font-semibold font-mono bg-white px-1.5 py-0.5 rounded border border-slate-150">Phonetic English</span>
                        </div>
                        <textarea
                          id="translit-input-textarea"
                          rows={11}
                          placeholder="Type roman letters here... (e.g. mero aama ghar bholi aaunu hunchha)"
                          className="w-full text-slate-800 placeholder-slate-400 bg-transparent text-base border-none focus:outline-none resize-none leading-relaxed"
                          value={typedInput}
                          onChange={(e) => setTypedInput(e.target.value)}
                        />
                        <div className="pt-2 flex justify-between items-center border-t border-slate-100">
                          <span className="text-[10px] text-slate-400 font-medium">{typedInput.length} characters typed</span>
                          <button
                            id="clear-translit-btn"
                            disabled={!typedInput}
                            onClick={handleClearTranslit}
                            className="text-xs text-slate-400 hover:text-rose-500 hover:bg-rose-50 disabled:hover:text-slate-400 disabled:hover:bg-transparent px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Clear Draft</span>
                          </button>
                        </div>
                      </div>

                      {/* Unicode Output */}
                      <div className="p-6 space-y-4 bg-slate-50/10">
                        <div className="flex justify-between items-center bg-indigo-50/40 p-2 rounded-lg border border-indigo-100/30">
                          <label className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">
                            2. Nepali Unicode Output
                          </label>
                          <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                            Autocovert Enabled
                          </span>
                        </div>
                        <textarea
                          id="translit-output-textarea"
                          rows={11}
                          readOnly
                          placeholder="Devanagari text appears here in real-time..."
                          className="w-full text-slate-900 font-medium placeholder-slate-300 bg-transparent text-xl border-none focus:outline-none resize-none leading-relaxed"
                          value={unicodeOutput}
                        />
                        
                        <div className="pt-2 border-t border-slate-250/20 flex flex-wrap gap-2.5 items-center justify-between">
                          <div className="flex gap-2">
                            <button
                              id="copy-unicode-btn"
                              disabled={!unicodeOutput}
                              onClick={() => handleCopyText(unicodeOutput, "Transliterated")}
                              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition-all cursor-pointer hover:-translate-y-0.5"
                            >
                              <Copy className="w-4 h-4" />
                              <span>Copy</span>
                            </button>
                            <button
                              id="download-unicode-txt-btn"
                              disabled={!unicodeOutput}
                              onClick={() => handleDownloadPlainTxt(unicodeOutput, "nepali_unicode.txt")}
                              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-sm disabled:opacity-50 transition-all cursor-pointer hover:-translate-y-0.5"
                            >
                              <Download className="w-4 h-4" />
                              <span>Download</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <button
                              id="ai-refine-translit-btn"
                              disabled={!unicodeOutput || isAiRefiningTranslit}
                              onClick={handleAiRefineTransliteration}
                              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-2 shadow disabled:opacity-50 transition-all cursor-pointer hover:-translate-y-0.5"
                            >
                              {isAiRefiningTranslit ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                              )}
                              <span>AI-Refine Text</span>
                            </button>
                            
                            <button
                              id="transfer-to-editor-btn"
                              disabled={!unicodeOutput}
                              onClick={() => {
                                setReportText(unicodeOutput);
                                setView("reports");
                                showNotification("Polished paragraph loaded in Report Editor!");
                              }}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-2 shadow disabled:opacity-50 transition-all cursor-pointer hover:-translate-y-0.5"
                            >
                              <span>Optimize Report</span>
                              <ArrowRight className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>

                      </div>

                    </div>
                  </div>

                  {/* Guide Alert Area */}
                  {isAiRefiningTranslit && (
                    <div id="ai-loading-panel" className="bg-indigo-50 border border-indigo-200 text-indigo-800 p-5 rounded-2xl flex items-center gap-3 animate-pulse">
                      <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
                      <div className="text-sm">
                        <span className="font-bold">{translitAiStatus}</span> Fixing grammar, spelling consistency, and formatting naturally...
                      </div>
                    </div>
                  )}

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 text-slate-500 text-xs space-y-2 leading-relaxed">
                    <p className="font-bold text-slate-700 flex items-center gap-1.5">
                      <Sparkle className="w-4 h-4 text-indigo-500" />
                      <span>Pro-Tips for Higher Accuracy:</span>
                    </p>
                    <p>• Write consonant pairs directly to force cluster consonants (e.g., <span className="font-mono bg-slate-50 px-1 py-0.5 rounded text-slate-700 font-bold">namaste</span> produces <span className="text-slate-800 font-semibold font-sans">नमस्ते</span>).</p>
                    <p>• Avoid spacing out syllables inside a single word. Keep lowercase for normal consonants like <span className="font-mono bg-slate-50 px-1 py-0.5 rounded">t</span> or <span className="font-mono bg-slate-50 px-1 py-0.5 rounded">d</span>, and uppercase for hard retro consonants like <span className="font-mono bg-slate-50 px-1 py-0.5 rounded">T</span> or <span className="font-mono bg-slate-50 px-1 py-0.5 rounded">D</span>.</p>
                  </div>

                </div>

                {/* Right Interactive Quick Reference Cheat Sheet */}
                {showCheatSheet && (
                  <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-md space-y-5">
                    <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                      <div className="font-display font-black text-sm text-slate-850 tracking-wider uppercase flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        <span>Phonetic Guide Map</span>
                      </div>
                    </div>

                    <div className="space-y-4 text-xs leading-relaxed max-h-[500px] overflow-y-auto pr-1">
                      
                      <div className="bg-indigo-50/50 p-3 text-xs rounded-xl border border-indigo-100">
                        <span className="font-bold text-indigo-900 block mb-1">Classic Examples:</span>
                        <div className="grid grid-cols-3 gap-1 pl-1 text-[11px] font-sans text-slate-700">
                          <div><strong>aama</strong> &rarr; आमा</div>
                          <div><strong>mero</strong> &rarr; मेरो</div>
                          <div><strong>ghar</strong> &rarr; घर</div>
                        </div>
                      </div>

                      {/* Consonants Row */}
                      <div className="space-y-1.5">
                        <div className="font-bold text-slate-700 bg-slate-100/80 px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                          Consonants (क, ख, ग, घ...)
                        </div>
                        <div className="grid grid-cols-2 gap-y-1.5 text-[11px] px-1 text-slate-600">
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ka</kbd> &rarr; क</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">kha / Ka</kbd> &rarr; ख</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ga</kbd> &rarr; ग</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">gha</kbd> &rarr; घ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ca / ch</kbd> &rarr; च</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">chha</kbd> &rarr; छ</div>
                          <div><kbd className="bg-slate-150 px-1.5 py-0.5 rounded text-slate-800 font-bold bg-indigo-50">Ta</kbd> &rarr; ट (retro)</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ta</kbd> &rarr; त (dental)</div>
                          <div><kbd className="bg-slate-150 px-1.5 py-0.5 rounded text-slate-800 font-bold bg-indigo-50">Da</kbd> &rarr; ड (retro)</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">da</kbd> &rarr; द (dental)</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">pha / fa</kbd> &rarr; फ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">bha / va</kbd> &rarr; भ</div>
                        </div>
                      </div>

                      {/* Vowels Row */}
                      <div className="space-y-1.5">
                        <div className="font-bold text-slate-700 bg-slate-100/80 px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                          Vowels (अ, आ, इ, ई...)
                        </div>
                        <div className="grid grid-cols-2 gap-y-1.5 text-[11px] px-1 text-slate-600">
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">a</kbd> &rarr; अ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800 font-bold">aa / A</kbd> &rarr; आ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">i</kbd> &rarr; इ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800 font-bold">ee / I</kbd> &rarr; ई</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">u</kbd> &rarr; उ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800 font-bold">oo / U</kbd> &rarr; ऊ</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">e</kbd> &rarr; ए</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">o</kbd> &rarr; ओ</div>
                        </div>
                      </div>

                      {/* Vowel Matras */}
                      <div className="space-y-1.5">
                        <div className="font-bold text-slate-700 bg-slate-100/80 px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider">
                          Matras (म + ा = मा)
                        </div>
                        <div className="grid grid-cols-2 gap-y-1.5 text-[11px] px-1 text-slate-600">
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">kaa</kbd> &rarr; का</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ki</kbd> &rarr; कि</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800 font-bold">kee</kbd> &rarr; की</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ke</kbd> &rarr; के</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">ko</kbd> &rarr; को</div>
                          <div><kbd className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">kai</kbd> &rarr; कै</div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>

            </div>
          </div>
        )}


        {/* VIEW 3: AI REPORT OPTIMIZER & TRANSLATOR */}
        {view === "reports" && (
          <div id="reports-view" className="py-10">
            <div className="max-w-7xl mx-auto px-6">
              
              {/* Header Title with modern badge */}
              <div className="mb-8 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs border border-emerald-200">
                    AI Proofreading Suite
                  </span>
                </div>
                <h2 className="font-display font-black text-3xl text-slate-900 tracking-tight">
                  Professional Document Optimizer
                </h2>
                <p className="text-slate-500 text-sm">
                  Polish spelling mistakes, optimize syntax structure, and translate into multiple global scripts concurrently.
                </p>
              </div>

              {/* Main App Layout with wider margins */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Parameter Sidebar Configuration */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Optimizer Settings */}
                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-md space-y-4">
                    <div className="border-b border-slate-100 pb-3.5 flex items-center justify-between">
                      <div className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <Settings className="w-4 h-4 text-indigo-500 animate-spin" style={{ animationDuration: '8s' }} />
                        <span>Translation Filters</span>
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">Gemini Fast</span>
                    </div>

                    <div className="space-y-1">
                      {/* Checkbox item 1: Correct Grammar */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-grammar-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                          checked={enhancements.correctGrammar}
                          onChange={(e) => setEnhancements({ ...enhancements, correctGrammar: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Correct Grammar</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Correct syntax loops, punctuation, and capitalisation.</span>
                        </div>
                      </label>

                      {/* Checkbox item 2: Fix Spelling */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-spelling-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded"
                          checked={enhancements.fixSpelling}
                          onChange={(e) => setEnhancements({ ...enhancements, fixSpelling: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Fix Spelling Errors</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Correct both English and devanagari spelling failures.</span>
                        </div>
                      </label>

                      {/* Checkbox item 3: Improve Clarity */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-clarity-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded"
                          checked={enhancements.improveClarity}
                          onChange={(e) => setEnhancements({ ...enhancements, improveClarity: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Improve Clarity</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Trim fluff and redundant filler phrases directly.</span>
                        </div>
                      </label>

                      {/* Checkbox item 4: Improve Professionalism */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-professional-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded"
                          checked={enhancements.improveProfessionalism}
                          onChange={(e) => setEnhancements({ ...enhancements, improveProfessionalism: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Professional Polish</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Elevate the narrative voice to match academic standards.</span>
                        </div>
                      </label>

                      {/* Checkbox item 5: Improve Sentence Structure */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-structure-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded"
                          checked={enhancements.improveSentenceStructure}
                          onChange={(e) => setEnhancements({ ...enhancements, improveSentenceStructure: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Fluent Structuring</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Optimize vocabulary transitions for smoother reading.</span>
                        </div>
                      </label>

                      {/* Checkbox item 6: Humanize AI Text */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-humanize-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded"
                          checked={enhancements.humanizeText}
                          onChange={(e) => setEnhancements({ ...enhancements, humanizeText: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Humanize Tone</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Prevent uniform AI structures or awkward cliches.</span>
                        </div>
                      </label>

                      {/* Checkbox item 7: Keep Original Meaning */}
                      <label className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          id="opt-meaning-checkbox"
                          className="mt-1 h-4 w-4 text-indigo-600 border-slate-300 rounded"
                          checked={enhancements.keepOriginalMeaning}
                          onChange={(e) => setEnhancements({ ...enhancements, keepOriginalMeaning: e.target.checked })}
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Lock Initial Meanings</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Strictly lock names, figures, and historical data points.</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Target Translation Languages - GORGEOUS CLASSIFIED LIST */}
                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-md space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                      <div className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                        <Languages className="w-4 h-4 text-emerald-500" />
                        <span>Multilingual Targets</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-1 leading-normal">
                        Select multiple target scripts for immediate concurrent translation.
                      </span>
                    </div>

                    {/* Rendering Groups with clear headers */}
                    <div className="space-y-5 max-h-[380px] overflow-y-auto pr-1">
                      {LANGUAGE_CATEGORIES.map((category) => (
                        <div key={category.name} className="space-y-2">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-700 tracking-wider uppercase">
                              {category.name}
                            </span>
                            <span className="text-[9px] text-slate-400">
                              {category.description}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1.5">
                            {category.languages.map((lang) => {
                              const active = selectedLanguages.includes(lang);
                              return (
                                <button
                                  id={`lang-pill-${lang.toLowerCase().replace(/[^a-z]/g, '')}`}
                                  key={lang}
                                  onClick={() => handleToggleLanguage(lang)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    active
                                      ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10"
                                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                  }`}
                                >
                                  {lang}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Active target feedback count */}
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-500 text-[10px] text-center font-bold">
                      Active Target Languages: {selectedLanguages.join(", ")}
                    </div>
                  </div>

                </div>

                {/* Right Interactive Workspace Area */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Raw Draft Paste panel */}
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                        <span className="text-xs font-black text-slate-700 uppercase tracking-widest">Workspace Document Draft</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400 font-medium">Load Template:</span>
                        <button
                          onClick={() => handleApplyTemplateReport(
                            "This is a summary report about the high construction of the water canal in regional Kanchanpur district. But workers did slow job. They lack supplies. Speling issue also exists here. Mero aama say we must finish quickly. We request extra budget from ministry."
                          )}
                          className="bg-white hover:bg-slate-50 hover:border-slate-350 text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer transition-colors shadow-sm"
                        >
                          Regional Progress Report
                        </button>
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <textarea
                        id="raw-report-input"
                        rows={7}
                        placeholder="Paste document text here (English, Nepali, or any language combination)..."
                        className="w-full text-slate-800 placeholder-slate-400 bg-transparent text-base border-none focus:outline-none resize-none leading-relaxed"
                        value={reportText}
                        onChange={(e) => setReportText(e.target.value)}
                      />

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <button
                          id="clear-report-btn"
                          disabled={!reportText}
                          onClick={handleClearReport}
                          className="text-xs text-slate-400 hover:text-rose-500 hover:bg-rose-50 disabled:hover:text-slate-400 disabled:hover:bg-transparent px-3 py-1.5 rounded-lg flex items-center gap-1.5 disabled:opacity-50 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Clear Input Workspace</span>
                        </button>

                        <button
                          id="submit-optimize-report-btn"
                          disabled={isProcessingReport || !reportText.trim()}
                          onClick={handleOptimizeReport}
                          className="bg-indigo-600 hover:bg-indigo-700 font-bold text-white text-xs tracking-wider uppercase px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/10 flex items-center gap-2 disabled:opacity-50 hover:-translate-y-0.5 transition-all cursor-pointer"
                        >
                          {isProcessingReport ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>AI Rewriting Draft...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-indigo-200" />
                              <span>Polishing Document and Translate</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* AI Output Generation Section */}
                  {(improvedText || isProcessingReport) && (
                    <div id="ai-report-results-panel" className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 md:p-8 space-y-8">
                      
                      {/* Document Settings for Export */}
                      <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-205 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Document File Name</label>
                          <input
                            type="text"
                            id="export-doc-name"
                            className="bg-white font-bold text-slate-800 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500 w-full max-w-sm shadow-sm"
                            value={documentTitle}
                            onChange={(e) => setDocumentTitle(e.target.value)}
                          />
                        </div>

                        {/* Export Toolkit */}
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            id="export-pdf-final-btn"
                            onClick={handleExportPdf}
                            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-rose-600/10 transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
                          >
                            <FileDown className="w-4 h-4" />
                            <span>Export PDF Layout</span>
                          </button>
                          <button
                            id="export-docx-final-btn"
                            onClick={handleExportDocx}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-blue-600/10 transition-all cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
                          >
                            <FileDown className="w-4 h-4" />
                            <span>Export MS Word (.docx)</span>
                          </button>
                        </div>
                      </div>

                      {isProcessingReport ? (
                        <div id="processing-report-screen" className="py-16 flex flex-col items-center justify-center text-center space-y-4">
                          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full animate-bounce">
                            <Sparkles className="w-8 h-8" />
                          </div>
                          <div className="space-y-1">
                            <p className="font-extrabold text-slate-900 text-lg">Nepaling Writer in Active Session...</p>
                            <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
                              Correcting syntax errors, phonetic slips, polishing vocabulary flow, and executing parallel translation scripts across target scripts...
                            </p>
                          </div>
                          <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded-full animate-[progress_1.3s_infinite_linear]"></div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-8">
                          
                          {/* Polished Text results card */}
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h3 className="font-display font-black text-lg text-slate-900 uppercase tracking-tight flex items-center gap-2">
                                <CheckCircle className="w-5 h-5 text-emerald-500 animate-pulse" />
                                <span>1. AI Optimized Masterpiece Draft</span>
                              </h3>
                              <button
                                id="copy-polished-btn"
                                onClick={() => handleCopyText(improvedText, "AI Optimized Output")}
                                className="text-xs text-slate-400 hover:text-indigo-600 py-1 px-2 hover:bg-slate-50 rounded-lg flex items-center gap-1 transition-colors"
                              >
                                <Copy className="w-4 h-4" />
                                <span>Copy Text</span>
                              </button>
                            </div>
                            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 text-slate-800 text-base leading-relaxed whitespace-pre-wrap font-sans">
                              {improvedText}
                            </div>
                          </div>

                          {/* Translations output container */}
                          {reportTranslations.length > 0 && (
                            <div className="space-y-4 border-t border-slate-200/60 pt-8">
                              <h3 className="font-display font-black text-lg text-indigo-900 uppercase tracking-tight flex items-center gap-2">
                                <Languages className="w-5 h-5 text-indigo-600" />
                                <span>2. Selected Translation Versions</span>
                              </h3>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {reportTranslations.map((t, idx) => (
                                  <div key={idx} className="bg-indigo-50/15 border border-indigo-100/50 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-sm">
                                    <div className="space-y-2.5">
                                      <div className="flex items-center justify-between border-b border-indigo-100/25 pb-2">
                                        <div className="text-xs font-black text-indigo-900 tracking-wider">
                                          {t.language} Translation
                                        </div>
                                        <button
                                          id={`copy-lang-btn-${idx}`}
                                          onClick={() => handleCopyText(t.translatedText, `${t.language} Translation`)}
                                          className="text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 rounded-lg transition-colors"
                                          title="Copy Translation"
                                        >
                                          <Copy className="w-4 h-4" />
                                        </button>
                                      </div>
                                      <p className="text-slate-850 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                                        {t.translatedText}
                                      </p>
                                    </div>

                                    <div className="pt-2 border-t border-slate-100/50 flex justify-end">
                                      <button
                                        id={`dl-txt-btn-${idx}`}
                                        onClick={() => handleDownloadPlainTxt(t.translatedText, `${t.language.toLowerCase()}_translation.txt`)}
                                        className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-1.5"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Download Plain Text</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  )}

                </div>

              </div>

            </div>
          </div>
        )}

      </main>

      {/* Corporate Humble Footer */}
      <footer id="app-footer" className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 mt-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white">
              <span className="font-display font-black text-xl tracking-tight text-white">Nepaling नेपालिङ्ग</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed font-normal">
              A premium, high-craftsmanship phonetic Sanskrit and Nepali Romanized typewriter workflow. Powered by Gemini models to deliver stunning, professional, and humanized multi-script report proofreading.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Workspace Links</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button onClick={() => setView("transliterate")} className="text-left text-slate-400 hover:text-white cursor-pointer transition-colors font-medium">→ Phonetic Typing</button>
              <button onClick={() => setView("reports")} className="text-left text-slate-400 hover:text-white cursor-pointer transition-colors font-medium font-sans">→ Report Editor</button>
              <button onClick={() => setView("reports")} className="text-left text-slate-400 hover:text-white cursor-pointer transition-colors font-medium">→ Export Formatter</button>
              <button onClick={() => { setView("transliterate"); setShowCheatSheet(true); }} className="text-left text-slate-400 hover:text-white cursor-pointer transition-colors font-medium">→ Phonetic Guide</button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Accurate Lexical Standards</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-normal">
              Fully compliant with classic Sanskrit sandhi grammar structures and Romanised phonetic transcription. Optimized for multi-script translation outputs instantly.
            </p>
            <div className="text-[10px] text-slate-500 font-semibold pt-1">
              © {new Date().getFullYear()} Nepaling AI Suite • Kathmandu & Kanchanpur
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
