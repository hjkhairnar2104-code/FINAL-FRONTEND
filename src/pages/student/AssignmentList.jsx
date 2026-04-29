import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { fetchStudentAssignments } from "../../store/assignmentSlice";
import AssignmentCard from "./AssignmentCard";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function AssignmentList() {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");

  const { assignments, loading, error } = useSelector(
    (state) => state.assignment
  );

  useEffect(() => {
    dispatch(fetchStudentAssignments());
  }, [dispatch]);

  // Derive unique subjects for filtering
  const subjects = useMemo(() => {
    const s = new Set(["All"]);
    assignments?.forEach(a => { if (a.subject) s.add(a.subject); });
    return Array.from(s);
  }, [assignments]);

  // Filter assignments based on search and subject
  const filteredAssignments = useMemo(() => {
    return assignments?.filter(a => {
      const matchesSearch = (a.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                             a.description?.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesSubject = selectedSubject === "All" || a.subject === selectedSubject;
      return matchesSearch && matchesSubject;
    }) || [];
  }, [assignments, searchQuery, selectedSubject]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full"
      />
      <div className="text-center">
        <p className="text-white font-black tracking-widest uppercase text-[10px] mb-1">Synchronizing</p>
        <p className="text-slate-500 text-xs font-medium animate-pulse">Fetching your latest curriculum...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="max-w-xl mx-auto mt-12 p-8 rounded-[2rem] bg-rose-500/5 border border-rose-500/20 text-rose-400 text-center backdrop-blur-xl">
      <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      </div>
      <p className="font-black text-white text-xl mb-2">Connection Error</p>
      <p className="text-sm font-medium opacity-70 leading-relaxed mb-6">{error}</p>
      <button 
        onClick={() => dispatch(fetchStudentAssignments())}
        className="px-8 py-3 bg-rose-500 text-white rounded-xl font-bold text-sm hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/30"
      >
        Retry Syncing
      </button>
    </div>
  );

  if (!assignments || assignments.length === 0) return (
    <div className="max-w-7xl mx-auto px-6 py-24 text-center">
       <div className="w-24 h-24 bg-white/[0.03] rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-white/10 shadow-2xl">
          <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
       </div>
      <h3 className="text-3xl font-black text-white tracking-tight mb-4">All Caught Up!</h3>
      <p className="text-slate-500 max-w-sm mx-auto text-lg font-medium opacity-80">
        There are no pending assignments visible for your current semester at the moment.
      </p>
    </div>
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-12 md:py-20 relative min-h-screen">
      {/* ── Header Section ── */}
      <header className="mb-12 relative overflow-visible">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
           <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] shadow-xl backdrop-blur-md"
              >
                <div className="relative">
                  <span className="block w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping absolute inset-0" />
                  <span className="block w-1.5 h-1.5 rounded-full bg-indigo-500" />
                </div>
                Academic Workspace
              </motion.div>
              
              <div className="relative group">
                <motion.h1 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-6xl md:text-7xl font-black text-white tracking-tighter"
                >
                  My <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-white to-indigo-400 bg-300% animate-gradient-slow drop-shadow-[0_0_25px_rgba(99,102,241,0.2)]">Assignments</span>
                </motion.h1>
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "120px" }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="h-1.5 bg-indigo-500/50 rounded-full mt-3" 
                />
              </div>

              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-slate-400 font-medium text-lg leading-relaxed max-w-xl opacity-80"
              >
                Explore {assignments.length} assignments tracked for your profile. Review requirements and submit before deadlines.
              </motion.p>
           </div>

           <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             className="flex items-center gap-5 p-5 rounded-[2.5rem] bg-white/[0.02] border border-white/10 backdrop-blur-xl shadow-2xl relative overflow-hidden group"
           >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-inner">
                <svg className="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <div className="relative z-10">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none mb-1.5">Last Synced</p>
                <p className="text-sm font-black text-white uppercase tracking-tight">Real-time <span className="text-indigo-400 ml-1">●</span></p>
              </div>
           </motion.div>
        </div>
      </header>

      {/* ── Filters Section ── */}
      <section className="mb-12 space-y-6">
        <div className="flex flex-col md:flex-row gap-6 items-center">
          {/* Search Box */}
          <div className="relative flex-1 group w-full">
            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              type="text"
              placeholder="Search by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-16 pl-14 pr-6 rounded-[1.5rem] bg-white/[0.03] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 backdrop-blur-md transition-all text-sm font-medium"
            />
          </div>

          {/* Subject Count */}
          <div className="hidden lg:flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-md">
            <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Active Subjects:</span>
            <div className="flex -space-x-2">
              {subjects.filter(s => s !== "All").slice(0, 4).map((s, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-indigo-500/20 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                  {s[0]}
                </div>
              ))}
              {subjects.length > 5 && (
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] font-bold text-slate-400">
                  +{subjects.length - 5}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Categories / Subject Pills */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar">
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 border ${
                selectedSubject === sub 
                ? "bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/25 scale-105" 
                : "bg-white/[0.03] border-white/10 text-slate-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </section>
      
      {/* ── Content Grid ── */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredAssignments.map((assignment, index) => (
            <AssignmentCard
              key={assignment.id || assignment.assignmentId || index}
              assignment={assignment}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty Search Result */}
      {filteredAssignments.length === 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-32 text-center"
        >
          <div className="w-20 h-20 bg-white/5 rounded-[2rem] flex items-center justify-center mb-6 border border-white/10">
            <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 16l2.879-2.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h4 className="text-2xl font-black text-white/90 mb-2">No results found</h4>
          <p className="text-slate-500 text-sm font-medium">Try adjusting your filters or search query to find what you're looking for.</p>
          <button 
            onClick={() => { setSearchQuery(""); setSelectedSubject("All"); }}
            className="mt-8 text-indigo-400 text-xs font-black uppercase tracking-[0.2em] hover:text-indigo-300 transition-colors"
          >
            Clear All Filters
          </button>
        </motion.div>
      )}

      {/* Decorative background glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-40 left-0 w-[400px] h-[400px] bg-sky-600/5 rounded-full blur-[100px] -z-10 pointer-events-none" />
    </div>
  );
}