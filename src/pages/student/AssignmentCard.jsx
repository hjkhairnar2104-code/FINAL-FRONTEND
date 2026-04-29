import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { isNewAssignment, getCountdown } from "./AssignmentUtils";
import API from "../../api/api";

const SUBJECT_COLORS = [
  { bg: "from-violet-500 to-indigo-600",  pill: "bg-violet-500/10 text-violet-300 border-violet-500/20", glow: "shadow-violet-500/20" },
  { bg: "from-sky-500 to-cyan-600",       pill: "bg-sky-500/10 text-sky-300 border-sky-500/20", glow: "shadow-sky-500/20" },
  { bg: "from-emerald-500 to-teal-600",   pill: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20", glow: "shadow-emerald-500/20" },
  { bg: "from-amber-500 to-orange-600",   pill: "bg-amber-500/10 text-amber-300 border-amber-500/20", glow: "shadow-amber-500/20" },
  { bg: "from-rose-500 to-pink-600",      pill: "bg-rose-500/10 text-rose-300 border-rose-500/20", glow: "shadow-rose-500/20" },
  { bg: "from-fuchsia-500 to-purple-600", pill: "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20", glow: "shadow-fuchsia-500/20" },
];

function getAccent(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return SUBJECT_COLORS[Math.abs(h) % SUBJECT_COLORS.length];
}

export default function AssignmentCard({ assignment }) {
  const [loading, setLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

  const hasPdf = assignment.hasPdf === true;
  const countdown = getCountdown(assignment.deadline);
  const expired = countdown === "Expired";

  const assignmentId = assignment.id ?? assignment.assignmentId;
  const accent = useMemo(() => getAccent(assignment.subject || assignment.title), [assignment.subject, assignment.title]);

  // Calculate dynamic progress
  const progressPercent = useMemo(() => {
    if (!assignment.deadline || expired) return 100;
    const now = new Date();
    const end = new Date(assignment.deadline);
    const start = assignment.createdAt ? new Date(assignment.createdAt) : new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const total = end - start;
    const elapsed = now - start;
    return Math.min(Math.max((elapsed / total) * 100, 10), 95);
  }, [assignment.deadline, assignment.createdAt, expired]);

  const handleAction = async (type) => {
    if (!hasPdf) { alert("PDF not uploaded."); return; }
    setLoading(true);
    try {
      const endpoint = type === "view"
        ? `/file/assignment-pdf/view/${assignmentId}`
        : `/file/assignment-pdf/${assignmentId}`;

      const res = await API.get(endpoint, { responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));

      if (type === "view") {
        window.open(url, "_blank");
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = `assignment-${assignmentId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (err) {
      console.error("PDF action failed Error:", err);
      if (err.response?.status === 404) {
        alert("The PDF file could not be found on the server. Try re-uploading the assignment.");
      } else {
        alert(`Failed to ${type} PDF. Server responded with error, see console.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAiSummary = async () => {
    if (aiSummary) {
      setAiSummary(null); // Toggle off
      return;
    }
    setSummaryLoading(true);
    try {
      // Calls the AssignmentController AI summary endpoint
      const res = await API.get(`/assignment/${assignmentId}/ai-summary`);
      if (res.data?.success) {
        setAiSummary(res.data.message);
      } else {
        alert("Could not generate summary.");
      }
    } catch {
      alert("Failed to connect to AI summary service.");
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`group relative flex flex-col rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl transition-all duration-500 ${isHovered ? `shadow-2xl ${accent.glow}` : "shadow-xl shadow-black/40"}`}
    >
      {/* Dynamic Background Glow */}
      <div className={`absolute -right-20 -top-20 w-40 h-40 bg-gradient-to-br ${accent.bg} opacity-20 blur-3xl group-hover:opacity-40 transition-opacity duration-700`} />

      <div className="flex flex-col flex-1 p-6 z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-wrap gap-2">
            {assignment.subject && (
              <span className={`text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full border ${accent.pill}`}>
                {assignment.subject}
              </span>
            )}
            <span className="text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full bg-white/5 text-slate-400 border border-white/10">
              Sem {assignment.semester}
            </span>
          </div>

          <AnimatePresence>
            {isNewAssignment(assignment.createdAt) && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-[9px] font-black px-2 py-0.5 rounded-md bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
              >
                NEW
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <h3 className="text-sm font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all duration-300">
          {assignment.title}
        </h3>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/10 shadow-lg">
            <span className="text-xs text-white font-black">{assignment.teacherName?.[0] || "T"}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-white font-bold leading-tight">{assignment.teacherName || "Instructor"}</span>
            <span className="text-[10px] text-slate-500 font-medium">
              Posted {assignment.createdAt ? new Date(assignment.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'recently'}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-400 font-medium line-clamp-2 mb-6 leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
          {assignment.description || "Review the guidelines and documentation provided by your instructor for this module."}
        </p>

        <div className="mt-auto">
          <div className="flex items-center justify-between mb-4 text-xs">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 font-bold transition-colors ${expired ? "text-rose-400 border-rose-500/20" : "text-amber-400 border-amber-500/20"}`}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l2.5 2.5m5.5-2.5a1 1 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {countdown}
            </div>
            
            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all ${assignment.codeVisible ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20 shadow-lg shadow-emerald-500/5" : "bg-white/5 text-slate-500 border-white/10"}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${assignment.codeVisible ? "bg-emerald-400 animate-pulse" : "bg-slate-600"}`} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                {expired ? "Locked" : assignment.codeVisible ? "Live" : "Pending"}
              </span>
            </div>
          </div>

          <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={`absolute h-full rounded-full bg-gradient-to-r ${expired ? "from-rose-500 to-pink-600" : accent.bg}`}
            />
          </div>
        </div>
      </div>

      <div className="p-6 pt-0 flex gap-3">
        <button
          onClick={() => handleAction("view")}
          disabled={loading}
          className="flex-1 h-11 flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 text-slate-200 text-xs font-bold transition-all duration-300 hover:bg-white/10 hover:text-white active:scale-95 disabled:opacity-40"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Preview
        </button>

        <button
          onClick={() => handleAction("download")}
          disabled={loading}
          className={`relative flex-1 h-11 flex items-center justify-center gap-2 rounded-2xl text-xs font-black text-white bg-gradient-to-r ${accent.bg} shadow-lg transition-all duration-300 hover:shadow-xl hover:translate-y-[-1px] active:scale-95 overflow-hidden disabled:opacity-40`}
        >
          {loading ? (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
            </motion.div>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          )}
          <span>{loading ? "FETCHING" : "GET PDF"}</span>
        </button>
      </div>
      
      {/* AI Summary Button spanning full width below */}
      <div className="px-6 pb-6 pt-2">
        <button
          onClick={handleAiSummary}
          disabled={summaryLoading}
          className="w-full h-11 flex items-center justify-center gap-2 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-xs font-black transition-all duration-300 hover:bg-indigo-500/20 active:scale-95 disabled:opacity-40"
        >
          {summaryLoading ? (
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
            </motion.div>
          ) : (
            <span>✨</span>
          )}
          <span>{aiSummary ? "HIDE AI SUMMARY" : summaryLoading ? "GENERATING SUMMARY..." : "AI SUMMARY"}</span>
        </button>
      </div>

      {createPortal(
        <AnimatePresence>
          {aiSummary && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setAiSummary(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
              />
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative w-full max-w-2xl bg-[#0f111a] border border-indigo-500/50 rounded-3xl shadow-2xl overflow-hidden z-10"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row items-center justify-between p-6 pb-4 border-b border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                      <span className="text-xl">✨</span>
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white tracking-wide">AI Summary</h2>
                      <p className="text-xs text-indigo-300 font-bold tracking-widest uppercase">For: {assignment.title || "Assignment"}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setAiSummary(null)}
                    className="mt-4 md:mt-0 p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                
                {/* Body */}
                <div className="p-6 md:p-8 max-h-[70vh] overflow-y-auto no-scrollbar text-slate-200 text-[15px] leading-relaxed" style={{ whiteSpace: "pre-wrap" }}>
                  {aiSummary.split('\n').map((line, i) => {
                    const isBullet = line.trim().startsWith('* ');
                    const textContent = isBullet ? line.trim().substring(2) : line;
                    
                    return (
                      <div key={i} className={`${isBullet ? 'ml-5 flex items-start gap-3' : ''} mb-3 last:mb-0`}>
                        {isBullet && <span className="text-indigo-400 mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-indigo-400 bg-opacity-80"></span>}
                        <span>
                          {textContent.split(/(\*\*.*?\*\*)/g).map((part, j) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return <strong key={j} className="text-white font-bold tracking-wide">{part.slice(2, -2)}</strong>;
                            }
                            return part;
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </motion.div>
  );
}
