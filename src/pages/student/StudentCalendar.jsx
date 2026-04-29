import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import API from "../../api/api";
import { 
  FiPlus, FiClock, FiCheckCircle, FiCircle, FiBell, FiCalendar, 
  FiAlertCircle, FiTrendingUp, FiZap, FiTarget, FiGrid, FiList, FiDelete, FiMoreVertical,
  FiPlay, FiPause, FiRotateCcw, FiCoffee, FiActivity, FiTag
} from "react-icons/fi";
import { BsStars, BsLightningCharge } from "react-icons/bs";

const COLUMNS = [
    { title: "Plan", status: "TODO", color: "from-blue-400 to-indigo-500", shadow: "shadow-indigo-500/20" },
    { title: "Working", status: "IN_PROGRESS", color: "from-amber-400 to-orange-500", shadow: "shadow-orange-500/20" },
    { title: "Finished", status: "DONE", color: "from-emerald-400 to-teal-500", shadow: "shadow-teal-500/20" }
];

export default function StudentCalendar() {
  const { user } = useSelector((state) => state.auth);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("week");
  
  // Pomodoro State
  const [maxTime, setMaxTime] = useState(25 * 60);
  const [focusTime, setFocusTime] = useState(25 * 60);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [activeFocusTask, setActiveFocusTask] = useState(null);
  const timerRef = useRef(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchEvents = async () => {
    try {
      const res = await API.get("/api/calendar");
      setEvents(res.data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, []);

  useEffect(() => {
    if (isFocusActive && focusTime > 0) {
      timerRef.current = setInterval(() => { setFocusTime((prev) => prev - 1); }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isFocusActive, focusTime]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const setTimerDuration = (mins) => {
    const secs = mins * 60;
    setMaxTime(secs);
    setFocusTime(secs);
    setIsFocusActive(false);
  };

  const toggleFocus = (task = null) => {
    if (task) setActiveFocusTask(task);
    setIsFocusActive(!isFocusActive);
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/api/calendar", { title, description, date: selectedDate, status: "TODO" });
      setEvents([...events, res.data]);
      setIsModalOpen(false);
      setTitle("");
      setDescription("");
    } catch (err) { alert("Failed to add event"); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.put(`/api/calendar/${id}/status`, { status: newStatus });
      setEvents(events.map(ev => ev.id === id ? { ...ev, status: newStatus } : ev));
    } catch (err) { alert("Failed to update status"); }
  };

  const getDaysUntil = (dateStr) => {
    if (!dateStr) return 999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const evDate = new Date(dateStr);
    evDate.setHours(0, 0, 0, 0);
    return Math.ceil((evDate - today) / (1000 * 60 * 60 * 24));
  };

  const urgentEvents = events.filter(e => {
      const days = getDaysUntil(e.date);
      return days >= 0 && days <= 2 && e.status !== "DONE";
  }).sort((a,b) => getDaysUntil(a.date) - getDaysUntil(b.date));

  const parseSolved = (data) => {
    try {
      if (!data) return 0;
      const parsed = typeof data === "string" ? JSON.parse(data) : data;
      return Object.keys(parsed || {}).length;
    } catch { return 0; }
  };

  const stats = {
      completed: events.filter(e => e.status === "DONE").length,
      pending: events.filter(e => e.status !== "DONE").length,
      efficiency: events.length > 0 ? Math.round((events.filter(e => e.status === "DONE").length / events.length) * 100) : 0,
      solves: parseSolved(user?.solvedDsa) + parseSolved(user?.solvedSql),
      points: user?.points || 0,
      league: user?.league || "Bronze"
  };

  return (
    <div className="min-h-screen bg-[#06090F] text-slate-200 py-8 px-4 sm:px-10 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
        
        {/* BACKGROUND DECORATION */}
        <div className="fixed inset-0 pointer-events-none opacity-20">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/30 rounded-full blur-[120px]"></div>
        </div>

        {/* HEADER AREA */}
        <header className="max-w-[1600px] mx-auto mb-10 relative z-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest border border-indigo-500/20 rounded-full">{stats.league} League</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-3">
                         <span className="p-2 bg-indigo-500/10 rounded-2xl border border-indigo-500/20"><FiCalendar className="text-indigo-400" /></span>
                         Calmendar <span className="text-indigo-500/50">Pro</span>
                    </h1>
                </div>
                
                <div className="flex items-center gap-3">
                    <button onClick={() => setIsModalOpen(true)} className="px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:scale-105 transition-all text-white font-black rounded-2xl shadow-xl shadow-indigo-600/20 flex items-center gap-2">
                        <FiPlus className="w-5 h-5" /> ADD EVENT
                    </button>
                </div>
            </div>
        </header>

        <main className="max-w-[1600px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-10 relative z-20">
            
            {/* LEFT COLUMN: Pomodoro & Insights */}
            <div className="xl:col-span-3 space-y-8">
                
                {/* ZEN FOCUS POMODORO */}
                <div className="bg-[#0C1017] border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-8 relative z-10">
                         <h3 className="text-white font-black text-lg flex items-center gap-2">
                             <FiActivity className="text-rose-500" /> Zen Focus
                         </h3>
                         <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
                            {[25, 45, 60].map(m => (
                                <button key={m} onClick={() => setTimerDuration(m)} className={`px-2 py-1 text-[9px] font-black rounded ${maxTime / 60 === m ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-white'}`}>{m}m</button>
                            ))}
                         </div>
                    </div>

                    <div className="flex flex-col items-center py-4 relative z-10">
                         <div className="relative">
                            <svg className="w-48 h-48 transform -rotate-90">
                                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
                                <motion.circle 
                                    cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="6" fill="transparent" 
                                    strokeDasharray="552.92" 
                                    animate={{ strokeDashoffset: 552.92 * (1 - focusTime / maxTime) }}
                                    className="text-indigo-500 drop-shadow-[0_0_10px_rgba(99,102,241,0.4)]" 
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-black text-white tracking-widest leading-none">{formatTime(focusTime)}</span>
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mt-2">{isFocusActive ? (activeFocusTask ? "Target Locked" : "Deep Work") : (maxTime / 60 === 60 ? "The Power Hour" : "Focus Mode")}</span>
                            </div>
                         </div>

                         {activeFocusTask && (
                             <div className="mt-6 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                                 <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest truncate max-w-[150px]">{activeFocusTask.title}</p>
                             </div>
                         )}

                         <div className="flex items-center gap-4 mt-8 w-full">
                             <button 
                                onClick={() => setIsFocusActive(!isFocusActive)}
                                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-xs uppercase transition-all shadow-xl ${isFocusActive ? "bg-white text-indigo-900" : "bg-indigo-600 text-white shadow-indigo-600/20"}`}
                             >
                                {isFocusActive ? <FiPause /> : <FiPlay />}
                             </button>
                             <button onClick={() => { setIsFocusActive(false); setFocusTime(maxTime); setActiveFocusTask(null); }} className="p-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl transition-all"><FiRotateCcw /></button>
                         </div>
                    </div>
                </div>

                {/* AI AGENT CARD */}
                <div className="relative group overflow-hidden bg-gradient-to-br from-indigo-900/40 to-slate-900/60 border border-indigo-500/30 rounded-[2.5rem] p-8 shadow-2xl backdrop-blur-3xl">
                    <h3 className="text-white font-black text-xl mb-3 flex items-center gap-2"><FiZap className="text-yellow-400" /> AI Scheduler</h3>
                    <p className="text-indigo-200/60 text-xs leading-relaxed mb-6 font-medium">Analyze assignments and create an optimized study plan.</p>
                    <button className="w-full py-4 bg-white text-indigo-900 font-black rounded-2xl hover:bg-indigo-50 transition-all text-xs uppercase tracking-widest">AUTOPLAN WEEK</button>
                </div>

                {/* PINNED ALERTS */}
                <div className="space-y-4">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-2">Pinned Alerts</h4>
                    <div className="grid gap-4">
                        {urgentEvents.map(ev => (
                            <div key={ev.id} className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-[1.8rem] relative group cursor-default">
                                <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-rose-500 animate-ping"></div>
                                <h4 className="text-white font-bold text-sm mb-1">{ev.title}</h4>
                                <p className="text-xs text-slate-400 line-clamp-1 truncate">{ev.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* MAIN CALENDAR / KANBAN GRID */}
            <div className="xl:col-span-9 bg-[#0C1017] border border-white/5 rounded-[3rem] p-8 shadow-2xl relative">
                  <div className="flex items-center justify-between mb-10">
                       <h2 className="text-2xl font-black text-white flex items-center gap-3">
                            <FiGrid className="text-indigo-500" /> Progress Board
                       </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                       {COLUMNS.map(col => (
                           <div key={col.status} className="flex flex-col min-h-[500px]">
                                <div className="flex justify-between items-center mb-6 px-2">
                                     <div className="flex items-center gap-3">
                                          <div className={`w-3 h-3 rounded-full bg-gradient-to-tr ${col.color} shadow-lg ${col.shadow}`}></div>
                                          <h3 className="text-white font-black uppercase text-sm tracking-widest">{col.title}</h3>
                                     </div>
                                     <span className="text-[11px] font-black text-slate-600 tracking-[0.2em]">{events.filter(e => e.status === col.status).length}</span>
                                </div>

                                <div className="flex-1 rounded-[2rem] bg-white/[0.01] border border-white/5 p-4 space-y-4">
                                     {events.filter(e => e.status === col.status).map((ev, i) => (
                                         <motion.div 
                                             initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                                             key={ev.id} className="group bg-[#11141B] hover:bg-[#161B23] p-6 rounded-3xl border border-white/5 hover:border-indigo-500/30 transition-all shadow-xl"
                                         >
                                              <div className="flex justify-between items-start mb-4">
                                                   <h4 className="text-white font-bold text-[15px] leading-tight group-hover:text-indigo-400 transition-colors uppercase">{ev.title}</h4>
                                                   <div className="flex items-center gap-2">
                                                      <button onClick={() => toggleFocus(ev)} className="p-1.5 bg-rose-500/10 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-all opacity-0 group-hover:opacity-100" title="Focus Mode"><FiTarget className="w-3.5 h-3.5" /></button>
                                                   </div>
                                              </div>
                                              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-6">{ev.description}</p>
                                              
                                              <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                                                   <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase">
                                                        <FiClock className="text-indigo-500" /> {ev.date}
                                                   </div>
                                                   
                                                   <div className="flex gap-2">
                                                        {col.status !== "IN_PROGRESS" && (
                                                            <button onClick={() => handleStatusChange(ev.id, "IN_PROGRESS")} className="p-2 bg-amber-500/10 text-amber-500 hover:bg-amber-500 rounded-xl hover:text-white transition-all">
                                                                <FiZap className="w-3.5 h-3.5" />
                                                            </button>
                                                        )}
                                                        {col.status !== "DONE" && (
                                                            <button onClick={() => handleStatusChange(ev.id, "DONE")} className="p-2 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 rounded-xl hover:text-white transition-all">
                                                                <FiCheckCircle className="w-3.5 h-3.5" />
                                                            </button>
                                                        )}
                                                   </div>
                                              </div>
                                         </motion.div>
                                     ))}
                                     
                                     {events.filter(e => e.status === col.status).length === 0 && (
                                         <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-white/[0.03] rounded-[1.8rem] opacity-30 p-10">
                                              <FiTarget className="w-8 h-8 mb-3" />
                                              <p className="text-[10px] font-bold uppercase tracking-widest">Idle Lane</p>
                                         </div>
                                     )}
                                </div>
                           </div>
                       ))}
                  </div>
            </div>
        </main>

        {/* MODAL PORTAL */}
        {createPortal(
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-md bg-[#0C1017] border border-white/10 p-10 rounded-[3rem] shadow-2xl"
                        >
                            <h2 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase italic">Create <span className="text-indigo-500">Event</span></h2>
                            <form onSubmit={handleAddEvent} className="space-y-6 mt-6">
                                <div>
                                    <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] block mb-3">Target Action</label>
                                    <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:border-indigo-500" placeholder="Project Deadline..." />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] block mb-3">Deadline Date</label>
                                    <input type="date" required value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:border-indigo-500" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] block mb-3">Core Details</label>
                                    <textarea required value={description} onChange={e => setDescription(e.target.value)} rows="3" className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-4 text-white text-sm focus:outline-none focus:border-indigo-500" placeholder="Scope and goals..." />
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-400 font-black text-xs uppercase tracking-widest">Discard</button>
                                    <button type="submit" className="flex-2 px-10 py-4 rounded-2xl bg-indigo-600 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-600/20">Lock It In</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>,
            document.body
        )}
    </div>
  );
}
