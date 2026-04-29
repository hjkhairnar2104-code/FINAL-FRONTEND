import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiSend, FiMinimize2, FiMaximize2, FiMessageSquare, FiTrendingUp, FiLayers, FiFileText, FiTrash2, FiMic, FiMicOff } from "react-icons/fi";
import { BsRobot, BsLightningCharge } from "react-icons/bs";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";

export default function ChatPane({ isOpen, setIsOpen, isMinimized, setIsMinimized }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [threadId, setThreadId] = useState("main_thread_v1");
  
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const { user } = useSelector((state) => state.auth);

  const suggestions = [
    { text: "Help me build a resume", icon: <FiFileText />, path: "/student/resume-builder" },
    { text: "How many DSA problems solved?", icon: <FiTrendingUp />, path: "/student/dsa-sheet" },
    { text: "Check my leave status", icon: <FiLayers />, path: "/student/leave/my-requests" }
  ];

  // Voice Interaction
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      setInputValue(event.results[0][0].transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.start();
  };

  const fetchHistory = async () => {
    try {
      const response = await api.get(`/api/chat/history/${threadId}`);
      if (response.data && response.data.length > 0) {
        const history = response.data.map(h => ({
          id: h.id,
          text: h.text,
          sender: h.sender === 'assistant' || h.sender === 'ai' ? 'ai' : 'user'
        }));
        setMessages(history);
      } else {
        setMessages([{ id: 'welcome', text: `Hi ${user?.name || 'there'}! I'm your StudyStash AI Assistant. How can I help you today?`, sender: "ai" }]);
      }
    } catch (error) { console.error(error); }
  };

  useEffect(() => { if (isOpen) fetchHistory(); }, [isOpen]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleClearChat = async () => {
    if (window.confirm("Clear all messages?")) {
      try {
        await api.delete("/api/chat/clear");
        setMessages([{ id: 'welcome', text: "Chat history cleared. Let's start fresh!", sender: "ai" }]);
      } catch (err) { console.error(err); }
    }
  };

  const handleSend = async (textOverride) => {
    const text = textOverride || inputValue;
    if (!text.trim() || isLoading) return;
    const userMessage = { id: Date.now(), text: text, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    try {
      const response = await api.post("/api/chat/ask", { query: userMessage.text, threadId: threadId });
      setMessages((prev) => [...prev, { id: Date.now() + 1, text: response.data?.response || "Error", sender: "ai" }]);
    } catch (error) {
      setMessages((prev) => [...prev, { id: Date.now() + 1, text: "Connection error.", sender: "ai" }]);
    } finally { setIsLoading(false); }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
           initial={{ opacity: 0, y: 100, scale: 0.95 }}
           animate={{ opacity: 1, y: 0, scale: 1, height: isMinimized ? "auto" : "min(650px, 85vh)", width: isMinimized ? "300px" : "min(700px, 95vw)" }}
           exit={{ opacity: 0, y: 100, scale: 0.95 }}
           drag dragConstraints={{ left: -1000, right: 0, top: -1000, bottom: 0 }}
           dragElastic={0} dragMomentum={false} data-lenis-prevent
           className="fixed bottom-5 right-5 z-[9999] bg-[#0A0C10]/95 backdrop-blur-3xl border border-white/10 shadow-2xl rounded-[2.5rem] flex flex-col overflow-hidden ring-1 ring-white/10"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 bg-white/[0.02] border-b border-white/5 shrink-0 cursor-move active:cursor-grabbing select-none">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-lg">
                 <BsRobot className="w-6 h-6 animate-pulse" />
               </div>
               <div>
                 <h3 className="text-white font-black text-sm tracking-tight uppercase italic">StudyStash <span className="text-indigo-400">CORE</span></h3>
                 <p className="text-white/40 text-[8px] font-bold tracking-[0.2em] mt-1 uppercase flex items-center gap-1">
                   <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> Quantum Sync
                 </p>
               </div>
             </div>
             <div className="flex items-center gap-2">
               <button onClick={handleClearChat} className="p-2 text-white/20 hover:text-white transition-colors"><FiTrash2 /></button>
               <button onClick={() => setIsMinimized(!isMinimized)} className="p-2 text-white/20 hover:text-white transition-all">{isMinimized ? <FiMaximize2 /> : <FiMinimize2 />}</button>
               <button onClick={() => setIsOpen(false)} className="p-2 text-white/20 hover:text-rose-400 rounded-xl transition-all"><FiX /></button>
             </div>
          </div>

          {!isMinimized && (
            <div className="flex-1 flex flex-col min-h-0 relative">
               <div className="flex-1 overflow-y-scroll overflow-x-hidden px-6 py-6 space-y-8 custom-scrollbar scroll-smooth">
                  {messages.length <= 1 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                       {suggestions.map((s, i) => (
                         <button key={i} onClick={() => handleSend(s.text)} className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl text-left hover:bg-white/[0.05] transition-all flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">{s.icon}</div>
                            <span className="text-[11px] font-bold text-white/60">{s.text}</span>
                         </button>
                       ))}
                    </div>
                  )}
                  <div className="space-y-8">
                    {messages.map((msg, idx) => (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={msg.id || idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                        {msg.sender === "ai" && <div className="w-8 h-8 rounded-xl bg-white/5 text-indigo-400 flex items-center justify-center mr-3 shrink-0"><BsRobot /></div>}
                        <div className="flex flex-col gap-2 max-w-[85%]">
                          <div className={`px-5 py-4 rounded-[1.5rem] text-[13px] leading-relaxed ${msg.sender === "user" ? "bg-indigo-600 text-white rounded-tr-none" : "bg-white/[0.03] text-white/80 border border-white/10 rounded-tl-none backdrop-blur-3xl"}`} style={{ whiteSpace: "pre-wrap" }}>
                            {msg.text.split('\n').map((line, i) => (
                                <div key={i} className={i > 0 ? "mt-2" : ""}>{line.split(/(\*\*.*?\*\*)/g).map((part, j) => part.startsWith('**') ? <strong key={j} className="text-indigo-300">{part.slice(2, -2)}</strong> : part)}</div>
                            ))}
                          </div>
                          {msg.sender === "ai" && (msg.text.includes("resume") || msg.text.includes("DSA")) && (
                            <div className="flex gap-2">
                              {msg.text.includes("resume") && <button onClick={() => navigate("/student/resume-builder")} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all">OPEN RESUME</button>}
                              {msg.text.includes("DSA") && <button onClick={() => navigate("/student/dsa-sheet")} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all">CHECK DSA</button>}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {isLoading && <div className="flex justify-start gap-2"><div className="w-8 h-8 rounded-xl bg-white/5 mr-1" /><div className="px-4 py-3 bg-white/5 rounded-xl text-xs text-white/40 animate-pulse">Thinking...</div></div>}
                  <div ref={messagesEndRef} />
               </div>
               <div className="p-6 bg-white/[0.01] border-t border-white/5 shrink-0">
                  <div className="max-w-4xl mx-auto flex items-center gap-2 bg-white/[0.03] p-1.5 border border-white/10 rounded-2xl">
                    <button onClick={startListening} className={`p-3 rounded-xl ${isListening ? "bg-rose-500 text-white animate-pulse" : "text-white/20 hover:text-white"}`}><FiMic /></button>
                    <textarea value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())} placeholder="Type or use voice..." className="w-full bg-transparent px-2 py-2 text-[13px] text-white placeholder-white/20 focus:outline-none resize-none max-h-[100px] custom-scrollbar" rows={1} />
                    <button onClick={() => handleSend()} disabled={!inputValue.trim() || isLoading} className="p-3 bg-indigo-600 text-white rounded-xl"><FiSend /></button>
                  </div>
               </div>
            </div>
          )}
          <style>{`.custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-track { background: transparent; } .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }`}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
