import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector } from "react-redux";
import { createPortal } from "react-dom";
import { FiChevronDown, FiChevronUp, FiCheck, FiLock, FiPlay, FiTarget, FiX, FiDatabase, FiCode, FiAward, FiStar, FiZap, FiInfo, FiTrendingUp, FiUser, FiShield } from "react-icons/fi";
import api from "../../api/api";
import { SHEET_DATA } from "../../data/dsaData";
import { SQL_SHEET_DATA } from "../../data/sqlData";

export default function DSASheet() {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("dsa");
  const [leaderboard, setLeaderboard] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const [completedDsa, setCompletedDsa] = useState({});
  const [completedSql, setCompletedSql] = useState({});

  useEffect(() => {
    // 1. Initial Load: Immediate local lookup
    if (currentUser?.id) {
        const localDsa = localStorage.getItem(`dsaSheetProgress_${currentUser.id}`);
        const localSql = localStorage.getItem(`sqlSheetProgress_${currentUser.id}`);
        
        // Populate state immediately if local data exists
        if (localDsa) {
            try { setCompletedDsa(JSON.parse(localDsa)); } catch(e) {}
        }
        if (localSql) {
            try { setCompletedSql(JSON.parse(localSql)); } catch(e) {}
        }

        // 2. Cloud Sync: Update from server if data is valid
        api.get("/users/progress/dsa")
          .then(res => {
            const cloudData = res.data.data;
            const hasCloud = cloudData && cloudData !== "{}" && cloudData !== "null" && cloudData !== "{}";
            
            if (hasCloud) {
                console.log("Cloud DSA found, syncing...", cloudData);
                const parsed = JSON.parse(cloudData);
                setCompletedDsa(prev => ({ ...prev, ...parsed }));
                localStorage.setItem(`dsaSheetProgress_${currentUser.id}`, cloudData);
            } else if (localDsa && localDsa !== "{}") {
                // MIGRATION: Local exists but Cloud is empty => Push local to cloud
                console.log("Migration: Pushing local DSA to Cloud...");
                api.post("/users/progress", { type: "dsa", data: localDsa }).catch(console.error);
            }
          }).catch(err => console.error("Cloud DSA fetch failed", err));

        api.get("/users/progress/sql")
          .then(res => {
            const cloudData = res.data.data;
            const hasCloud = cloudData && cloudData !== "{}" && cloudData !== "null" && cloudData !== "{}";

            if (hasCloud) {
                console.log("Cloud SQL found, syncing...", cloudData);
                const parsed = JSON.parse(cloudData);
                setCompletedSql(prev => ({ ...prev, ...parsed }));
                localStorage.setItem(`sqlSheetProgress_${currentUser.id}`, cloudData);
            } else if (localSql && localSql !== "{}") {
                // MIGRATION: Local exists but Cloud is empty => Push local to cloud
                console.log("Migration: Pushing local SQL to Cloud...");
                api.post("/users/progress", { type: "sql", data: localSql }).catch(console.error);
            }
          }).catch(err => console.error("Cloud SQL fetch failed", err));

        // 3. Leaderboard fetch
        api.get("/users/leaderboard")
          .then(res => {
            if (res.data && res.data.length > 0) {
                setLeaderboard(res.data.map(u => ({...u, level: Math.floor((u.points || 0)/100)+1})).sort((a,b) => (b.points || 0) - (a.points || 0)));
            }
          }).catch(console.error);
    }
  }, [currentUser]);

  const ACTIVE_DATA = activeTab === "dsa" ? SHEET_DATA : SQL_SHEET_DATA;
  const completed = activeTab === "dsa" ? completedDsa : completedSql;
  
  const [expandedChap, setExpandedChap] = useState(SHEET_DATA[0].id);

  useEffect(() => {
    setExpandedChap(ACTIVE_DATA[0].id);
  }, [activeTab, ACTIVE_DATA]);

  // Points & Badge Logic
  const totalPoints = useMemo(() => {
    let pts = 0;
    SHEET_DATA.forEach(chap => {
      chap.problems.forEach(p => {
        if (completedDsa[p.id]) {
          pts += p.difficulty === "Easy" ? 10 : p.difficulty === "Medium" ? 30 : 50;
        }
      });
    });
    SQL_SHEET_DATA.forEach(chap => {
      chap.problems.forEach(p => {
        if (completedSql[p.id]) {
          pts += p.difficulty === "Easy" ? 10 : p.difficulty === "Medium" ? 30 : 50;
        }
      });
    });
    return pts;
  }, [completedDsa, completedSql]);

  useEffect(() => {
    const fetchLeaderboard = () => {
      api.get("/users/leaderboard")
        .then(res => {
          let users = res.data || [];
          
          if (users.length === 0 && currentUser) {
            users = [{
              id: currentUser.id || 'me',
              name: currentUser.name || "You",
              points: totalPoints || 0
            }];
          }

          const sorted = users.map((u, i) => ({
              ...u,
              level: Math.floor((u.points || 0) / 100) + 1
          })).sort((a,b) => (b.points || 0) - (a.points || 0));
          
          setLeaderboard(sorted);
        })
        .catch(err => {
          console.error("Leaderboard fetch error:", err);
          if (currentUser) {
            setLeaderboard([{
              id: 'me',
              name: currentUser.name || "You",
              points: totalPoints || 0,
              level: 1
            }]);
          }
        });
    };
    fetchLeaderboard();
  }, [currentUser]); // Remove totalPoints from here to prevent overwrite loop

  // NEW: Leaderboard display logic (Top 10 + Current User)
  const leaderboardDisplay = useMemo(() => {
    if (!leaderboard || leaderboard.length === 0) return [];
    
    // Top 10
    const top10 = leaderboard.slice(0, 10);
    
    // Check if current user is in top 10
    const userIndex = leaderboard.findIndex(u => u.id === (currentUser?.id || 'me'));
    
    if (userIndex >= 10) {
      // User is outside top 10, append them with their rank
      const userRank = userIndex + 1;
      return [...top10, { ...leaderboard[userIndex], rank: userRank, isCurrentUser: true }];
    }
    
    return top10.map((u, i) => ({ ...u, rank: i + 1 }));
  }, [leaderboard, currentUser]);


  const [isMockModalOpen, setIsMockModalOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);

  // Stats Logic
  const totalProblems = ACTIVE_DATA.reduce((acc, chap) => acc + chap.problems.length, 0);
  const totalCompleted = Object.values(completed).filter(Boolean).length;
  const progressPercent = totalProblems === 0 ? 0 : Math.round((totalCompleted / totalProblems) * 100);

  let easyTotal = 0, medTotal = 0, hardTotal = 0;
  let easyDone = 0, medDone = 0, hardDone = 0;

  ACTIVE_DATA.forEach(chap => {
    chap.problems.forEach(p => {
      if (p.difficulty === "Easy") { easyTotal++; if (completed[p.id]) easyDone++; }
      else if (p.difficulty === "Medium") { medTotal++; if (completed[p.id]) medDone++; }
      else { hardTotal++; if (completed[p.id]) hardDone++; }
    });
  });

  const totalMastered = useMemo(() => {
    const dsaM = SHEET_DATA.filter(chap => chap.problems.every(p => completedDsa[p.id])).map(c => c.title.split('[')[0].trim());
    const sqlM = SQL_SHEET_DATA.filter(chap => chap.problems.every(p => completedSql[p.id])).map(c => c.title.split('[')[0].trim());
    return { count: dsaM.length + sqlM.length, topics: [...dsaM, ...sqlM] };
  }, [completedDsa, completedSql]);

  const badges = [
    { title: "Master", count: 1, icon: <FiAward />, color: "from-yellow-400 to-orange-500", desc: "Mastered 1 Topic" },
    { title: "Specialist", count: 5, icon: <FiStar />, color: "from-purple-500 to-indigo-600", desc: "Mastered 5 Topics" },
    { title: "Achiever", count: 12, icon: <FiAward />, color: "from-blue-400 to-cyan-500", desc: "Mastered 12 Topics" }
  ];

  const leagues = [
    { name: "Iron", min: 0, color: "text-slate-500" },
    { name: "Bronze", min: 100, color: "text-orange-700" },
    { name: "Silver", min: 300, color: "text-blue-300" },
    { name: "Gold", min: 700, color: "text-yellow-400" },
    { name: "Master", min: 1500, color: "text-purple-400" },
    { name: "Grand Master", min: 3000, color: "text-pink-500" },
    { name: "Ninja", min: 6000, color: "text-emerald-400" }
  ];

  const currentLeague = useMemo(() => 
    leagues.slice().reverse().find(l => totalPoints >= l.min) || leagues[0],
  [totalPoints]);

  // Auto-save logic removed from here as it caused race conditions on mount.
  // We now rely on toggleStatus and the initial sync effect for all persistence.

  const toggleStatus = useCallback((id) => {
    let prob = null;
    [...SHEET_DATA, ...SQL_SHEET_DATA].forEach(chap => {
      const found = chap.problems.find(p => p.id === id);
      if (found) prob = found;
    });

    const isDoing = !completed[id];
    let ptsChange = 0;
    if (prob) {
      const val = prob.difficulty === "Easy" ? 10 : prob.difficulty === "Medium" ? 30 : 50;
      ptsChange = isDoing ? val : -val;
    }

    let nextProg = { ...completed, [id]: !completed[id] };
    const progKey = activeTab === "dsa" ? `dsaSheetProgress_${currentUser?.id}` : `sqlSheetProgress_${currentUser?.id}`;

    if (activeTab === "dsa") {
        setCompletedDsa(nextProg);
        if (currentUser?.id) localStorage.setItem(progKey, JSON.stringify(nextProg));
        setIsSyncing(true);
        api.post("/users/progress", { type: "dsa", data: JSON.stringify(nextProg) })
           .finally(() => setTimeout(() => setIsSyncing(false), 800));
    } else {
        setCompletedSql(nextProg);
        if (currentUser?.id) localStorage.setItem(progKey, JSON.stringify(nextProg));
        setIsSyncing(true);
        api.post("/users/progress", { type: "sql", data: JSON.stringify(nextProg) })
           .finally(() => setTimeout(() => setIsSyncing(false), 800));
    }

    api.post("/users/points", { points: ptsChange })
      .then(() => {
         api.get("/users/leaderboard").then(res => {
            if (res.data && res.data.length > 0) {
              setLeaderboard(res.data.map(u => ({...u, level: Math.floor((u.points || 0)/100)+1})).sort((a,b) => (b.points || 0) - (a.points || 0)));
            }
         });
      })
      .catch(err => console.error("Sync error:", err));
  }, [completed, activeTab, currentUser, totalPoints]);

  const difficultyColors = {
    "Easy": "text-[#00b8a3]",
    "Medium": "text-[#ffc01e]",
    "Hard": "text-[#ff375f]"
  };

  const GoldCoin = ({ className = "w-4 h-4" }) => (
    <div className={`${className} rounded-full bg-gradient-to-b from-yellow-300 via-amber-500 to-amber-700 border border-yellow-200/50 flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.4)]`}>
        <div className="w-[70%] h-[70%] rounded-full border border-amber-900/20 flex items-center justify-center font-black text-amber-950 text-[50%] leading-none">
            C
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#1b1c1d] text-white font-sans py-8">
      <div className={`fixed top-0 left-0 w-full h-[3px] z-50 ${activeTab === 'dsa' ? 'bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500' : 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500'}`}></div>
      
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">Harsh & Aashish's Curated Base</h1>
                <div className="flex items-center gap-4">
                  <p className="text-slate-400 text-sm">A highly targeted collection of LeetCode patterns.</p>
                  
                  <AnimatePresence>
                    {isSyncing && (
                      <motion.div 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full shadow-inner"
                      >
                         <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                         <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest italic">Syncing to Cloud...</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className="flex items-center gap-2 bg-gradient-to-r from-yellow-400/20 to-amber-500/20 border border-yellow-500/30 px-4 py-1.5 rounded-full shadow-[0_0_20px_rgba(251,191,36,0.15)]"
                  >
                    <GoldCoin className="w-5 h-5 animate-[spin_4s_linear_infinite]" />
                    <span className="text-sm font-black text-amber-200 tracking-wider uppercase">{totalPoints} Coins</span>
                  </motion.div>
                </div>
            </div>
            
            <div className="flex bg-[#2a2b2d] p-1 rounded-xl border border-white/5 w-fit shrink-0">
                <button 
                  onClick={() => setActiveTab('dsa')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-colors ${activeTab === 'dsa' ? 'bg-[#ea580c] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                    <FiCode /> DSA Top 280
                </button>
                <button 
                  onClick={() => setActiveTab('sql')}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-colors ${activeTab === 'sql' ? 'bg-[#4f46e5] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                    <FiDatabase /> SQL Top 100
                </button>
            </div>
        </div>

        <div className="bg-[#2a2b2d] rounded-2xl p-8 border border-white/5 shadow-2xl mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full filter blur-[100px]" />
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-8">
                    <h2 className="text-xl font-black flex items-center gap-2 uppercase tracking-tight italic">Your league <FiInfo className="text-slate-600 w-4 h-4 cursor-help" /></h2>
                    <span className="text-xs text-slate-500 font-bold ml-auto opacity-60">To level up, dominate the weekly leaderboard challenges</span>
                </div>

                <div className="flex items-center justify-between w-full max-w-4xl mx-auto relative px-10">
                    <div className="absolute left-10 right-10 h-0.5 bg-white/5 top-1/2 -translate-y-1/2 -z-0" />
                    {leagues.map((l, i) => {
                        const isReached = totalPoints >= l.min;
                        const isCurrent = currentLeague.name === l.name;
                        return (
                            <div key={i} className="flex flex-col items-center gap-4 relative z-10">
                                <motion.div 
                                    animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                                    transition={{ repeat: Infinity, duration: 2 }}
                                    className={`w-14 h-14 rounded-2xl bg-[#1b1c1d] border flex items-center justify-center shadow-xl transition-all duration-700 ${isReached ? 'border-amber-500/40 shadow-amber-500/5' : 'border-white/5 opacity-30'}`}
                                >
                                    <FiShield className={`w-7 h-7 ${isReached ? l.color : 'text-slate-700'}`} />
                                </motion.div>
                                <div className="text-center">
                                    <p className={`text-[10px] font-black uppercase tracking-widest ${isReached ? 'text-white' : 'text-slate-600'}`}>{l.name}</p>
                                    {isCurrent && <p className="text-[10px] font-black text-amber-500 absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap uppercase italic tracking-tighter">Current</p>}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 flex flex-col gap-6">
             
             <div className="bg-[#2a2b2d] rounded-2xl p-6 border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
                 <div className="flex items-center gap-6 w-full relative z-10">
                     <div className="relative w-[110px] h-[110px] shrink-0">
                        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                           <circle cx="50" cy="50" r="40" stroke="#1b1c1d" strokeWidth="8" fill="none" />
                           <motion.circle 
                              cx="50" cy="50" r="40" 
                              stroke={activeTab === 'dsa' ? "#ea580c" : "#4f46e5"} 
                              strokeWidth="8" fill="none" 
                              strokeDasharray={2 * Math.PI * 40} 
                              initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                              animate={{ strokeDashoffset: (2 * Math.PI * 40) - (progressPercent / 100) * (2 * Math.PI * 40) }}
                              transition={{ duration: 1.5, ease: "easeInOut" }}
                              strokeLinecap="round"
                           />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-black">{progressPercent}%</span>
                        </div>
                     </div>
                     <div className="flex-1">
                         <h3 className="text-xl font-black mb-1 uppercase italic tracking-tight">{activeTab === 'dsa' ? 'DSA Overpower' : 'SQL Dominion'}</h3>
                         <p className="text-slate-400 font-bold opacity-80">{totalCompleted} / {totalProblems} Missions accomplished</p>
                     </div>
                 </div>

                 <div className="flex flex-row sm:flex-col gap-3 w-full sm:w-auto mt-4 sm:mt-0 justify-center relative z-10 pr-4">
                     {[['Easy', easyDone, easyTotal, '#00b8a3'], ['Medium', medDone, medTotal, '#ffc01e'], ['Hard', hardDone, hardTotal, '#ff375f']].map(([diff, d, t, c]) => (
                         <p key={diff} className="text-[11px] font-black uppercase tracking-wider flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c }}></span>
                            <span className="text-slate-500 w-12">{diff}</span>
                            <span className="text-white ml-auto">{d}/{t}</span>
                         </p>
                     ))}
                 </div>
             </div>

             <div className="space-y-4">
                 {ACTIVE_DATA.map((chap, idx) => {
                     const isExpanded = expandedChap === chap.id;
                     const chapDone = chap.problems.filter(p => completed[p.id]).length;
                     const chapTotal = chap.problems.length;
                     const chapPercent = chapTotal === 0 ? 0 : Math.round((chapDone / chapTotal) * 100);

                     return (
                         <div key={chap.id} className="bg-[#2a2b2d] rounded-xl border border-white/5 overflow-hidden transition-all duration-300 shadow-md">
                             <button 
                                onClick={() => setExpandedChap(isExpanded ? null : chap.id)}
                                className={`w-full px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${isExpanded ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'}`}
                             >
                                 <div className="flex items-center gap-4 text-left">
                                     <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isExpanded ? 'bg-indigo-500 shadow-lg shadow-indigo-500/20' : 'bg-white/5'}`}>
                                        {isExpanded ? <FiChevronUp className="text-white" /> : <FiChevronDown className="text-slate-400" />}
                                     </div>
                                     <h2 className="text-[16px] font-black text-slate-100 uppercase tracking-tight">C{idx+1}: {chap.title}</h2>
                                 </div>
                                 <div className="flex items-center gap-5 w-full sm:w-auto justify-end">
                                     <div className="hidden sm:block w-32 h-1.5 bg-[#1b1c1d] rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${chapPercent}%` }}
                                            className={`h-full rounded-full transition-all duration-1000 ${activeTab === 'dsa' ? 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.4)]'}`}
                                        ></motion.div>
                                     </div>
                                     <span className="text-xs font-black text-slate-500 font-mono tracking-widest">{chapDone} / {chapTotal}</span>
                                 </div>
                             </button>

                             <AnimatePresence>
                                 {isExpanded && (
                                     <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-white/5">
                                         <div className="p-4 sm:p-6 bg-[#1b1c1d]/30 overflow-x-auto">
                                             <table className="w-full text-left border-collapse min-w-[500px]">
                                                 <thead>
                                                     <tr className="text-[10px] uppercase tracking-[0.2em] text-slate-600 font-black border-b border-white/5">
                                                         <th className="pb-4 pl-2 w-16 text-center">Done</th>
                                                         <th className="pb-4 px-4">Objective</th>
                                                         <th className="pb-4 px-4">Difficulty</th>
                                                         <th className="pb-4 px-4">Battleground</th>
                                                     </tr>
                                                 </thead>
                                                 <tbody>
                                                     {chap.problems.map((prob) => (
                                                         <tr key={prob.id} className="border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors group">
                                                             <td className="py-4 pl-2 text-center">
                                                                 <button onClick={() => toggleStatus(prob.id)} className={`w-6 h-6 rounded flex items-center justify-center border-2 transition-all mx-auto ${completed[prob.id] ? 'bg-emerald-500 border-emerald-500' : 'bg-transparent border-slate-700 hover:border-slate-500'}`}>
                                                                     {completed[prob.id] && <FiCheck className="text-white w-4 h-4 stroke-[4]" />}
                                                                 </button>
                                                             </td>
                                                             <td className="py-4 px-4 font-bold text-[14px] group-hover:text-indigo-400 transition-colors cursor-pointer uppercase tracking-tight">
                                                                 {prob.name}
                                                             </td>
                                                             <td className="py-4 px-4 font-black text-[11px] uppercase ml-1">
                                                                 <span className={difficultyColors[prob.difficulty]}>{prob.difficulty}</span>
                                                             </td>
                                                             <td className="py-4 px-4">
                                                                 <div className="flex items-center gap-3">
                                                                     <motion.a whileHover={{ scale: 1.1, y: -2 }} href={prob.link} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center bg-black/40 hover:bg-[#ea580c10] hover:border-orange-500/30 transition-all shadow-inner">
                                                                         <img src="https://upload.wikimedia.org/wikipedia/commons/1/19/LeetCode_logo_black.png" alt="LC" className="w-4 h-4 filter invert opacity-60" />
                                                                     </motion.a>
                                                                     <motion.a whileHover={{ scale: 1.1, y: -2 }} href={prob.gfg} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center bg-black/40 hover:bg-[#2f8d4610] hover:border-green-500/30 transition-all shadow-inner">
                                                                         <span className="font-black text-[#2f8d46] text-xs">G</span>
                                                                     </motion.a>
                                                                 </div>
                                                             </td>
                                                         </tr>
                                                     ))}
                                                 </tbody>
                                             </table>
                                         </div>
                                     </motion.div>
                                 )}
                             </AnimatePresence>
                         </div>
                     );
                 })}
             </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-[#2a2b2d] rounded-2xl border border-white/5 p-6 shadow-2xl overflow-hidden relative group">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all" />
                 <div className="flex items-center justify-between mb-1 relative z-10">
                    <h3 className="text-lg font-black uppercase italic tracking-tighter">Weekly leaderboard</h3>
                    <button className="text-[10px] font-black uppercase text-indigo-400 hover:text-indigo-300 underline offset-4">Full Ranks</button>
                 </div>
                 <p className="text-[11px] text-slate-500 font-bold mb-6 relative z-10">Mission EXP accumulation - 13-19 Apr</p>

                  <div className="space-y-4 relative z-10">
                    {leaderboardDisplay.length > 0 ? (
                      leaderboardDisplay.map((user, i) => (
                        <motion.div 
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: i * 0.1 }}
                            key={user.id} 
                            className={`flex items-center justify-between group transition-all p-2.5 -mx-2.5 rounded-2xl border ${user.isCurrentUser || user.id === (currentUser?.id || 'me') ? 'bg-indigo-500/10 border-indigo-500/30' : 'hover:bg-white/[0.03] border-transparent hover:border-white/5'} shadow-inner`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`text-[10px] font-black w-7 h-7 rounded-xl flex items-center justify-center shadow-lg ${user.rank === 1 ? 'bg-gradient-to-br from-yellow-300 to-amber-500 text-yellow-950 rotate-3' : user.rank === 2 ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900 -rotate-3' : user.rank === 3 ? 'bg-gradient-to-br from-amber-700 to-amber-900 text-amber-100 rotate-2' : 'text-slate-500 bg-[#1b1c1d] border border-white/5 font-mono'}`}>
                                    {user.rank}
                                </div>
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-full border-2 border-white/5 overflow-hidden shrink-0 flex items-center justify-center bg-gradient-to-br from-[#1b1c1d] to-black">
                                        <FiUser className="text-slate-500 w-5 h-5" />
                                    </div>
                                    <div className="absolute -top-1 -right-1 w-4 h-4 rounded bg-indigo-500 text-[8px] font-black flex items-center justify-center border border-[#2a2b2d]">{user.level || 1}</div>
                                </div>
                                <div className="flex flex-col ml-1">
                                    <span className="text-xs font-black text-slate-200 group-hover:text-white transition-colors uppercase tracking-tight">
                                        {user.name || "Anonymous Operative"}
                                        {(user.isCurrentUser || user.id === (currentUser?.id || 'me')) && <span className="text-[10px] text-indigo-400 ml-2 italic">(You)</span>}
                                    </span>
                                    {user.rank > 10 && <span className="text-[9px] text-slate-500 font-bold">OUTSIDE TOP 10</span>}
                                </div>
                            </div>
                            <div className="flex items-center gap-2 bg-[#1b1c1d] px-3 py-1.5 rounded-full border border-white/5 shadow-inner">
                                <GoldCoin className="w-4 h-4" />
                                <span className="text-[13px] font-black tabular-nums text-amber-100 drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                                    {(user.id == (currentUser?.id || 'me')) ? totalPoints : (user.points || 0)}
                                </span>
                            </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 text-center opacity-40">
                        <FiUser className="text-4xl mb-4" />
                        <p className="text-sm font-bold uppercase tracking-widest">No Operatives Found</p>
                        <p className="text-[10px] mt-1">Start solving problems to appear here!</p>
                      </div>
                    )}
                  </div>

              </div>

              <div className="bg-[#2a2b2d] rounded-2xl border border-white/5 p-6 shadow-xl">
                <h3 className="text-lg font-black uppercase italic tracking-tighter mb-6 flex items-center gap-2">
                  DSA Badges <FiInfo className="text-slate-600 w-4 h-4" />
                </h3>
                <div className="space-y-8">
                  {badges.map((badge, idx) => {
                    const isUnlocked = totalMastered.count >= badge.count;
                    return (
                      <div key={idx} className={`relative transition-all duration-700 ${isUnlocked ? 'opacity-100 scale-100' : 'opacity-30 scale-95 grayscale'}`}>
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${badge.color} flex items-center justify-center text-white shadow-2xl shadow-black/40 shrink-0 border border-white/10`}>
                            {React.cloneElement(badge.icon, { className: "w-7 h-7 stroke-[2.5]" })}
                          </div>
                          <div>
                            <p className="text-base font-black text-white uppercase tracking-tight">{badge.title}</p>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{badge.count} in DSA topics</p>
                          </div>
                        </div>
                        {isUnlocked ? (
                          <div className="flex flex-wrap gap-2 pl-2">
                            {totalMastered.topics.slice(0, badge.count).map((topic, i) => (
                              <span key={i} className="px-3 py-1 bg-[#1b1c1d] border border-white/5 rounded-lg text-[9px] font-black text-indigo-400 uppercase tracking-tighter shadow-inner">
                                {topic}
                              </span>
                            ))}
                          </div>
                        ) : (

                           <div className="h-4 flex items-center pl-2">
                              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest italic animate-pulse">Master {badge.count} topics to unlock</p>
                           </div>
                        )}
                        {idx !== badges.length - 1 && <div className="absolute -bottom-5 left-7 w-[2px] h-4 bg-white/5" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button onClick={() => setIsMockModalOpen(true)} className="border-2 border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/15 rounded-2xl flex items-center justify-between p-5 transition-all group active:scale-95 shadow-xl">
                  <span className="text-xs font-black uppercase tracking-widest text-indigo-300">Start Mock Battle</span>
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/40 transition-all shadow-inner">
                      <FiPlay className="text-indigo-200 w-5 h-5 ml-1" />
                  </div>
              </button>
              
              <button onClick={() => setIsPlannerOpen(true)} className="border-2 border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/15 rounded-2xl flex items-center justify-between p-5 transition-all group active:scale-95 shadow-xl">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-300">War Room Planner</span>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500/40 transition-all shadow-inner">
                      <FiTarget className="text-emerald-200 w-5 h-5" />
                  </div>
              </button>
          </div>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
            {isMockModalOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMockModalOpen(false)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
                    <motion.div initial={{ scale: 0.9, opacity: 0, y: 50 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 50 }} className="relative w-full max-w-2xl bg-[#11131f] border-2 border-white/10 rounded-[40px] p-10 overflow-hidden shadow-[0_0_50px_rgba(79,70,229,0.2)]">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px]" />
                        <h2 className="text-4xl font-black text-white mb-2 relative z-10 flex items-center gap-4 italic uppercase tracking-tighter">
                            <FiPlay className="text-indigo-500" /> Choose Arena
                        </h2>
                        <p className="text-slate-500 mb-10 relative z-10 text-sm font-bold uppercase tracking-tight">Select a high-tech arena to simulate a real-world technical interview.</p>
                        
                        <div className="grid grid-cols-2 gap-6 relative z-10 mb-10">
                            {['Google', 'Microsoft', 'Amazon', 'Meta'].map((company) => (
                                <button key={company} onClick={() => alert(`Starting simulated interview for ${company}...`)} className="bg-white/5 hover:bg-white/10 border-2 border-white/5 p-6 rounded-[30px] flex items-center justify-between group transition-all hover:border-amber-500/30">
                                    <span className="font-black text-xl text-slate-300 group-hover:text-amber-400 transition-colors uppercase tracking-tight">{company}</span>
                                    <div className="w-12 h-12 rounded-2xl bg-black/40 flex items-center justify-center group-hover:bg-amber-400/20 group-hover:text-amber-400 transition-all border border-white/5 shadow-inner">
                                        <FiPlay className="w-5 h-5 ml-1" />
                                    </div>
                                </button>
                            ))}
                        </div>
                        <div className="flex justify-end border-t border-white/5 pt-8 relative z-10">
                            <button onClick={() => setIsMockModalOpen(false)} className="px-8 py-3 bg-white/5 hover:bg-white/10 rounded-2xl font-black transition-all text-slate-400 uppercase tracking-widest text-xs">Retreat</button>
                        </div>
                    </motion.div>
                </div>
            )}

            {isPlannerOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsPlannerOpen(false)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
                    <motion.div initial={{ scale: 0.9, opacity: 0, y: 50 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 50 }} className="relative w-full max-w-md bg-[#11131f] border-2 border-white/10 rounded-[40px] p-10 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                         <button onClick={() => setIsPlannerOpen(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
                             <FiX className="w-7 h-7" />
                         </button>
                         <h2 className="text-4xl font-black text-white mb-2 relative z-10 flex items-center gap-4 italic uppercase tracking-tighter">
                            <FiTarget className="text-emerald-500" /> War Ops
                        </h2>
                        <p className="text-slate-500 text-xs mb-8 relative z-10 font-bold uppercase tracking-[0.1em]">Strategy is everything. Execute your 100-day battle plan.</p>
                        
                        <div className="bg-[#1a1c29] p-8 rounded-[30px] border-2 border-white/5 mb-8 text-center shadow-inner relative overflow-hidden group">
                            <div className="absolute inset-0 bg-emerald-500/5 animate-pulse" />
                            <span className="block text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-3 drop-shadow-[0_0_15px_rgba(52,211,153,0.3)]">12 Days</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] block w-full text-center">Current War Streak 🔥</span>
                        </div>
                        
                        <div className="space-y-4">
                            <button className="w-full flex items-center gap-5 bg-emerald-500/10 p-5 rounded-[22px] border-2 border-emerald-500/30 text-left hover:bg-emerald-500/20 transition-all active:scale-95 shadow-lg shadow-emerald-500/10">
                                <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/40">
                                    <FiCheck className="text-white w-5 h-5 stroke-[4]" />
                                </div>
                                <span className="font-black text-emerald-100 uppercase tracking-tighter">Eliminate 2 Easy Problems</span>
                            </button>
                            <button className="w-full flex items-center gap-5 bg-white/5 p-5 rounded-[22px] border-2 border-white/10 text-left hover:bg-white/10 transition-all active:scale-95 shadow-inner">
                                <div className="w-7 h-7 rounded-lg border-2 border-slate-700" />
                                <span className="font-black text-slate-400 uppercase tracking-tighter">Assassinate 1 Medium Problem</span>
                            </button>
                        </div>
                        <button onClick={() => setIsPlannerOpen(false)} className="w-full mt-10 px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 rounded-2xl font-black transition-all text-white shadow-xl shadow-emerald-600/20 uppercase tracking-widest text-sm">Deploy</button>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  )
}
