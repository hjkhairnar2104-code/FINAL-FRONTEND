import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { leaveApi } from '../../api/leaveApi';

const YEAR_LABELS = { '1': '1st Year', '2': '2nd Year', '3': '3rd Year', '4': '4th Year' };
const YEAR_FULL  = { '1': 'First Year', '2': 'Second Year', '3': 'Third Year', '4': 'Fourth Year' };

/* ─── tiny SVG icons ──────────────────────────────────────────────────────── */
const Icon = ({ d, cls = 'w-4 h-4', s = 2 }) => (
  <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={s} d={d} />
  </svg>
);
const IC = {
  clock:    "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  check:    "M5 13l4 4L19 7",
  x:        "M6 18L18 6M6 6l12 12",
  dl:       "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
  file:     "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  filter:   "M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z",
  search:   "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  inbox:    "M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4",
  chev:     "M19 9l-7 7-7-7",
  cal:      "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  users:    "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  deny:     "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636",
  sort:     "M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12",
};
const Ico = ({ id, cls, s }) => <Icon d={IC[id]} cls={cls} s={s} />;

/* ─── helpers ──────────────────────────────────────────────────────────────── */
const daysBetween = (start, end) => {
  try {
    const ms = new Date(end) - new Date(start);
    const d = Math.max(1, Math.round(ms / 86400000) + 1);
    return d;
  } catch { return '—'; }
};

const avatarColor = (name = '') => {
  const colors = [
    'from-indigo-500 to-violet-600',
    'from-rose-500 to-pink-600',
    'from-sky-500 to-cyan-600',
    'from-amber-500 to-orange-600',
    'from-emerald-500 to-teal-600',
    'from-fuchsia-500 to-purple-600',
  ];
  return colors[(name.charCodeAt(0) || 0) % colors.length];
};

/* ─── sub-components ────────────────────────────────────────────────────────── */
const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast && (
      <motion.div
        key={toast.id}
        initial={{ opacity: 0, x: 80 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 80 }}
        className={`fixed top-24 right-6 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-xl font-semibold text-sm ${
          toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200' : 'bg-red-950/90 border-red-500/40 text-red-200'
        }`}
      >
        <span>{toast.type === 'success' ? '✅' : '❌'}</span>
        {toast.msg}
      </motion.div>
    )}
  </AnimatePresence>
);

const YearChip = ({ val, active, count, onClick }) => {
  const ring = { all: 'indigo', 1: 'sky', 2: 'violet', 3: 'amber', 4: 'emerald' }[val] || 'indigo';
  return (
    <button onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
        active
          ? `bg-${ring}-600 border-${ring}-500 text-white shadow-md`
          : `bg-white/5 border-white/10 text-slate-400 hover:border-white/25 hover:text-white`
      }`}>
      {val === 'all' ? 'All Years' : YEAR_FULL[val]}
      {count !== undefined && (
        <span className={`${active ? 'bg-white/20' : 'bg-white/10'} px-1.5 py-0.5 rounded-full text-[10px]`}>{count}</span>
      )}
    </button>
  );
};

const YearBadge = ({ year }) => {
  const cfg = {
    '1': 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    '2': 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    '3': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    '4': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${cfg[year] || 'bg-white/10 text-white/60 border-white/20'}`}>
      {YEAR_LABELS[year] || year || '—'}
    </span>
  );
};

const StatCard = ({ label, value, sub, colorCls, icon, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, ease: [0.16, 1, 0.3, 1] }}
    className={`relative overflow-hidden flex flex-col gap-2 p-4 rounded-2xl border backdrop-blur-xl shadow-lg shadow-black/30 ${colorCls}`}
  >
    <div className="flex items-start justify-between">
      <p className="text-3xl font-black text-white tracking-tight">{value}</p>
      <div className="p-2 rounded-xl bg-white/10">{icon}</div>
    </div>
    <div>
      <p className="text-xs font-black text-white/50 uppercase tracking-widest">{label}</p>
      {sub && <p className="text-[11px] text-white/35 mt-0.5">{sub}</p>}
    </div>
    <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
  </motion.div>
);

/* ─── Expandable Detail Row ─────────────────────────────────────────────────── */
const ExpandedDetail = ({ req }) => {
  const [summary, setSummary] = useState(null);
  const [suggestion, setSuggestion] = useState(null);
  const [loadingType, setLoadingType] = useState(null);

  const fetchAI = async (type) => {
    if (type === 'summary' && summary) { setSummary(null); return; }
    if (type === 'suggestion' && suggestion) { setSuggestion(null); return; }
    
    setLoadingType(type);
    try {
      if (type === 'summary') {
        const res = await leaveApi.getAiSummary(req.id);
        setSummary(res.data || res.data?.message);
      } else {
        const res = await leaveApi.getAiSuggestion(req.id);
        setSuggestion(res.data || res.data?.message);
      }
    } catch {
      alert(`Could not fetch AI ${type}.`);
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <td colSpan={9} className="px-5 pb-5 pt-0">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Organizing College', value: req.organizingCollege || '—' },
              { label: 'Role at Event', value: req.role || '—' },
              { label: 'Duration', value: `${daysBetween(req.startDate, req.endDate)} day(s)` },
              { label: 'Submitted', value: req.createdAt ? new Date(req.createdAt).toLocaleDateString() : '—' },
            ].map(item => (
              <div key={item.label}>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">{item.label}</p>
                <p className="text-sm text-white font-semibold">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 text-sm text-slate-300">
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Reason Submitted:</span>
             <p className="bg-black/20 p-3 rounded-xl border border-white/5">{req.reason || 'No reason provided.'}</p>
          </div>

          {/* AI Features */}
          <div className="mt-2 border-t border-white/10 pt-4 flex gap-3">
             <button
                onClick={() => fetchAI('summary')}
                disabled={loadingType === 'summary'}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
             >
                {loadingType === 'summary' ? '✨ GENERATING...' : '✨ SUMMARIZE REQUEST'}
             </button>
             <button
                onClick={() => fetchAI('suggestion')}
                disabled={loadingType === 'suggestion'}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
             >
                {loadingType === 'suggestion' ? '✨ ANALYZING...' : '✨ GET DECISION SUGGESTION'}
             </button>
          </div>

          <AnimatePresence>
            {(summary || suggestion) && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-2 flex flex-col gap-3">
                 {summary && (
                   <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Ico id="file" cls="w-3 h-3" /> AI Summary</p>
                      <div className="text-sm text-indigo-100">
                         {summary.split('\n').map((line, i) => {
                             const isBullet = line.trim().startsWith('* ');
                             const textContent = isBullet ? line.trim().substring(2) : line;
                             return (
                               <div key={i} className={`${isBullet ? 'ml-4 flex items-start gap-2' : ''} mb-1 last:mb-0`}>
                                 {isBullet && <span className="text-indigo-400 mt-0.5">•</span>}
                                 <span>
                                   {textContent.split(/(\*\*.*?\*\*)/g).map((part, j) => {
                                     if (part.startsWith('**') && part.endsWith('**')) {
                                       return <strong key={j} className="text-indigo-50 font-bold">{part.slice(2, -2)}</strong>;
                                     }
                                     return part;
                                   })}
                                 </span>
                               </div>
                             );
                         })}
                      </div>
                   </div>
                 )}
                 {suggestion && (
                   <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Ico id="check" cls="w-3 h-3" /> AI Decision Insight</p>
                      <div className="text-sm text-emerald-100">
                         {suggestion.split('\n').map((line, i) => {
                             const isBullet = line.trim().startsWith('* ');
                             const textContent = isBullet ? line.trim().substring(2) : line;
                             return (
                               <div key={i} className={`${isBullet ? 'ml-4 flex items-start gap-2' : ''} mb-1 last:mb-0`}>
                                 {isBullet && <span className="text-emerald-400 mt-0.5">•</span>}
                                 <span>
                                   {textContent.split(/(\*\*.*?\*\*)/g).map((part, j) => {
                                     if (part.startsWith('**') && part.endsWith('**')) {
                                       return <strong key={j} className="text-emerald-50 font-bold">{part.slice(2, -2)}</strong>;
                                     }
                                     return part;
                                   })}
                                 </span>
                               </div>
                             );
                         })}
                      </div>
                   </div>
                 )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </td>
    </motion.tr>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
const TeacherLeaveRequests = () => {
  const [pending, setPending]               = useState([]);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectedYear, setSelectedYear]     = useState('all');
  const [searchQuery, setSearchQuery]       = useState('');
  const [expandedRow, setExpandedRow]       = useState(null);
  const [actionLoading, setActionLoading]   = useState(null);
  const [selected, setSelected]             = useState(new Set());
  const [bulkLoading, setBulkLoading]       = useState(false);
  const [toast, setToast]                   = useState(null);
  const [sortBy, setSortBy]                 = useState('name');
  const [sortDir, setSortDir]               = useState('asc');

  useEffect(() => { loadPending(); }, []);

  let toastId = 0;
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type, id: ++toastId });
    setTimeout(() => setToast(null), 3500);
  };

  const loadPending = async () => {
    try {
      setLoading(true);
      const res = await leaveApi.getPendingForTeacher();
      setPending(Array.isArray(res.data) ? res.data : []);
      setError('');
    } catch {
      setError('Failed to load pending requests. Please try again.');
      setPending([]);
    } finally {
      setLoading(false);
    }
  };

  const downloadLetter = async (requestId) => {
    try {
      const response = await leaveApi.downloadLeaveLetter(requestId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url; a.download = `leave_letter_${requestId}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { showToast('Could not download letter.', 'error'); }
  };

  const handleApprove = async (id) => {
    setActionLoading(id + '-approve');
    try {
      await leaveApi.approveRequest(id);
      showToast('Leave approved successfully!');
      setSelected(s => { const n = new Set(s); n.delete(id); return n; });
      setExpandedRow(null);
      loadPending();
    } catch { showToast('Approval failed. Try again.', 'error'); }
    finally { setActionLoading(null); }
  };

  const openRejectModal = (id) => {
    setSelectedRequestId(id); setRejectionReason(''); setShowRejectModal(true);
  };

  const confirmReject = async () => {
    if (!rejectionReason.trim()) { showToast('Please enter a reason.', 'error'); return; }
    setActionLoading(selectedRequestId + '-reject');
    try {
      await leaveApi.rejectRequest(selectedRequestId, rejectionReason);
      setShowRejectModal(false);
      showToast('Request rejected.', 'error');
      setSelected(s => { const n = new Set(s); n.delete(selectedRequestId); return n; });
      loadPending();
    } catch { showToast('Rejection failed. Try again.', 'error'); }
    finally { setActionLoading(null); }
  };

  const handleExport = async () => {
    try {
      const response = await leaveApi.exportApproved();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'approved_leaves.xlsx'; a.click();
      window.URL.revokeObjectURL(url);
      showToast('Excel exported!');
    } catch { showToast('Export failed.', 'error'); }
  };

  const bulkApprove = async () => {
    if (!selected.size) return;
    setBulkLoading(true);
    try {
      await Promise.all([...selected].map(id => leaveApi.approveRequest(id)));
      showToast(`${selected.size} request(s) approved!`);
      setSelected(new Set());
      loadPending();
    } catch { showToast('Some approvals failed.', 'error'); }
    finally { setBulkLoading(false); }
  };

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  };

  const yearCounts = useMemo(() =>
    ['all', '1', '2', '3', '4'].map(y =>
      y === 'all' ? pending.length : pending.filter(r => r.studentYear?.toString() === y).length
    ), [pending]);

  const filtered = useMemo(() => {
    let list = selectedYear === 'all' ? pending : pending.filter(r => r.studentYear?.toString() === selectedYear);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(r =>
        r.studentName?.toLowerCase().includes(q) ||
        r.eventName?.toLowerCase().includes(q) ||
        r.organizingCollege?.toLowerCase().includes(q) ||
        r.rollNo?.toLowerCase().includes(q) ||
        r.studentRollNo?.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      let va, vb;
      if (sortBy === 'name') { va = a.studentName || ''; vb = b.studentName || ''; }
      else if (sortBy === 'year') { va = a.studentYear || 0; vb = b.studentYear || 0; }
      else if (sortBy === 'date') { va = a.startDate || ''; vb = b.startDate || ''; }
      else { va = a.eventName || ''; vb = b.eventName || ''; }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [pending, selectedYear, searchQuery, sortBy, sortDir]);

  const allSelected = filtered.length > 0 && filtered.every(r => selected.has(r.id));
  const toggleAll   = () => {
    if (allSelected) setSelected(s => { const n = new Set(s); filtered.forEach(r => n.delete(r.id)); return n; });
    else setSelected(s => { const n = new Set(s); filtered.forEach(r => n.add(r.id)); return n; });
  };

  const SortTh = ({ label, col }) => (
    <th onClick={() => toggleSort(col)}
      className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap cursor-pointer select-none hover:text-white transition-colors group">
      <span className="inline-flex items-center gap-1.5">
        {label}
        <span className={`transition-opacity ${sortBy === col ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`}>
          {sortBy === col && sortDir === 'desc' ? '↓' : '↑'}
        </span>
      </span>
    </th>
  );

  /* render ------------------------------------------------------------------ */
  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 relative z-10">
      <Toast toast={toast} />

      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Hero Header ─────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-white/[0.08] backdrop-blur-xl p-8 sm:p-10"
          style={{ background: 'linear-gradient(135deg, rgba(17,19,40,0.95) 0%, rgba(10,12,30,0.90) 100%)' }}>
          {/* faint glow blobs */}
          <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-56 h-56 rounded-full bg-pink-600/8 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            {/* Left: big heading */}
            <div>
              {/* badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 mb-5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-[11px] font-black uppercase tracking-widest">
                <Ico id="clock" cls="w-3.5 h-3.5" />
                Pending Requests
              </div>

              {/* two-line display heading */}
              <h1 className="font-extrabold leading-none tracking-tight">
                <span className="block text-4xl sm:text-5xl lg:text-6xl text-white">Pending Leave</span>
                <span
                  className="block text-4xl sm:text-5xl lg:text-6xl mt-1"
                  style={{
                    background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Requests
                </span>
              </h1>

              <p className="mt-4 text-slate-400 text-sm max-w-md">
                Review, approve, or reject student leave applications — all in one place.
              </p>
            </div>

            {/* Right: action buttons */}
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/30 rounded-xl font-bold text-sm transition-all">
                <Ico id="dl" cls="w-4 h-4" /> Export Excel
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={loadPending}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl font-bold text-sm transition-all">
                ↻ Refresh
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* ── Stats ────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Pending', value: pending.length, sub: 'awaiting review', colorCls: 'bg-amber-500/10 border-amber-500/20', icon: <Ico id="clock" cls="w-5 h-5 text-amber-400" />, delay: 0.05 },
            { label: 'Year I', value: yearCounts[1], colorCls: 'bg-sky-500/10 border-sky-500/20', icon: <span className="font-black text-sky-400 text-lg leading-none">I</span>, delay: 0.1 },
            { label: 'Year II', value: yearCounts[2], colorCls: 'bg-violet-500/10 border-violet-500/20', icon: <span className="font-black text-violet-400 text-lg leading-none">II</span>, delay: 0.15 },
            { label: 'Year III & IV', value: yearCounts[3] + yearCounts[4], colorCls: 'bg-rose-500/10 border-rose-500/20', icon: <span className="font-black text-rose-400 text-sm leading-none">III+</span>, delay: 0.2 },
          ].map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* ── Main Card ────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
          className="bg-slate-900/50 backdrop-blur-2xl border border-white/[0.08] rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">

          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-white/10 space-y-3">
            {/* Search */}
            <div className="relative max-w-sm">
              <Ico id="search" cls="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name, event, college…"
                className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
            </div>
            {/* Year filters */}
            <div className="flex flex-wrap items-center gap-2">
              {['all', '1', '2', '3', '4'].map((y, i) => (
                <YearChip key={y} val={y} active={selectedYear === y} count={yearCounts[i]} onClick={() => setSelectedYear(y)} />
              ))}
              <span className="ml-auto text-xs text-slate-500 font-medium">
                {filtered.length} of {pending.length} shown
              </span>
            </div>
          </div>

          {/* Bulk action bar */}
          <AnimatePresence>
            {selected.size > 0 && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                className="flex items-center gap-4 px-5 py-3 bg-indigo-600/10 border-b border-indigo-500/20">
                <span className="text-indigo-300 text-sm font-bold">{selected.size} selected</span>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={bulkApprove} disabled={bulkLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold transition-all disabled:opacity-50">
                  {bulkLoading ? <span className="w-3 h-3 border border-emerald-300 border-t-transparent rounded-full animate-spin" /> : <Ico id="check" cls="w-3.5 h-3.5" />}
                  Bulk Approve
                </motion.button>
                <button onClick={() => setSelected(new Set())} className="text-slate-400 hover:text-white text-xs transition-colors">
                  Clear
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-2 border-amber-500/30 rounded-full" />
                <div className="absolute inset-0 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-slate-400 text-sm">Loading pending requests…</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="text-5xl">⚠️</div>
              <p className="text-red-300 font-semibold">{error}</p>
              <button onClick={loadPending} className="px-4 py-2 bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/20 rounded-xl text-sm font-semibold transition">
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-28 gap-5">
              <div className="p-6 rounded-3xl bg-white/4 border border-white/8 text-slate-600">
                <Ico id="inbox" cls="w-14 h-14" />
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-xl">No pending requests</p>
                <p className="text-slate-500 text-sm mt-1.5">
                  {searchQuery ? `No results for "${searchQuery}"` : selectedYear === 'all' ? 'All clear — nothing to review.' : `No pending requests for ${YEAR_FULL[selectedYear]}.`}
                </p>
                {searchQuery && <button onClick={() => setSearchQuery('')} className="mt-3 text-indigo-400 hover:text-indigo-300 text-sm underline transition">Clear search</button>}
              </div>
            </motion.div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[1000px]">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/8">
                    <th className="px-5 py-3.5">
                      <input type="checkbox" checked={allSelected} onChange={toggleAll}
                        className="w-4 h-4 rounded border-white/20 bg-white/10 accent-indigo-500 cursor-pointer" />
                    </th>
                    <SortTh label="Student" col="name" />
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">PRN</th>
                    <SortTh label="Year" col="year" />
                    <SortTh label="Event" col="event" />
                    <SortTh label="Dates" col="date" />
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Days</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Letter</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((req, idx) => {
                      const isExpanded = expandedRow === req.id;
                      const isChecked  = selected.has(req.id);
                      const days       = daysBetween(req.startDate, req.endDate);
                      return (
                        <React.Fragment key={req.id}>
                          <motion.tr
                            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className={`border-b border-white/5 transition-colors cursor-pointer ${isChecked ? 'bg-indigo-500/8' : isExpanded ? 'bg-white/5' : 'hover:bg-white/3'}`}
                          >
                            {/* Checkbox */}
                            <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                              <input type="checkbox" checked={isChecked}
                                onChange={() => setSelected(s => { const n = new Set(s); isChecked ? n.delete(req.id) : n.add(req.id); return n; })}
                                className="w-4 h-4 rounded border-white/20 bg-white/10 accent-indigo-500 cursor-pointer" />
                            </td>
                            {/* Student */}
                            <td className="px-4 py-4" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColor(req.studentName)} flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-md`}>
                                  {(req.studentName || '?')[0].toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-white font-semibold text-sm">{req.studentName}</p>
                                </div>
                              </div>
                            </td>
                            {/* PRN */}
                            <td className="px-4 py-4 text-slate-400 text-sm font-mono" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              {req.rollNo || req.studentRollNo || '—'}
                            </td>
                            {/* Year */}
                            <td className="px-4 py-4" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              <YearBadge year={req.studentYear?.toString()} />
                            </td>
                            {/* Event */}
                            <td className="px-4 py-4 max-w-[170px]" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              <p className="text-white text-sm font-semibold truncate">{req.eventName}</p>
                            </td>
                            {/* Dates */}
                            <td className="px-4 py-4 whitespace-nowrap" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              <div className="flex items-center gap-1 text-xs text-slate-300">
                                <Ico id="cal" cls="w-3.5 h-3.5 text-slate-500" />
                                <span>{req.startDate}</span>
                                <span className="text-slate-600">→</span>
                                <span>{req.endDate}</span>
                              </div>
                            </td>
                            {/* Days */}
                            <td className="px-4 py-4" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              <span className="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-slate-500/15 text-slate-300 border border-slate-500/25">
                                {days}d
                              </span>
                            </td>
                            {/* Role */}
                            <td className="px-4 py-4" onClick={() => setExpandedRow(isExpanded ? null : req.id)}>
                              <span className="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-500/12 text-indigo-300 border border-indigo-500/25">
                                {req.role || '—'}
                              </span>
                            </td>
                            {/* Letter */}
                            <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                              {req.leaveLetterPath ? (
                                <motion.button whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }}
                                  onClick={() => downloadLetter(req.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-500/12 hover:bg-indigo-500/28 text-indigo-300 rounded-lg text-xs font-bold border border-indigo-500/20 transition-colors">
                                  <Ico id="file" cls="w-3.5 h-3.5" /> PDF
                                </motion.button>
                              ) : <span className="text-slate-600">—</span>}
                            </td>
                            {/* Actions */}
                            <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                              <div className="flex items-center gap-1.5">
                                <motion.button whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }}
                                  onClick={() => handleApprove(req.id)}
                                  disabled={actionLoading === req.id + '-approve'}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500/12 hover:bg-emerald-500/28 text-emerald-300 border border-emerald-500/25 rounded-xl text-xs font-bold transition-all disabled:opacity-50">
                                  {actionLoading === req.id + '-approve'
                                    ? <span className="w-3 h-3 border border-emerald-400 border-t-transparent rounded-full animate-spin" />
                                    : <Ico id="check" cls="w-3.5 h-3.5" />}
                                  Approve
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }}
                                  onClick={() => openRejectModal(req.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500/12 hover:bg-red-500/28 text-red-300 border border-red-500/25 rounded-xl text-xs font-bold transition-all">
                                  <Ico id="x" cls="w-3.5 h-3.5" /> Reject
                                </motion.button>
                              </div>
                            </td>
                          </motion.tr>
                          <AnimatePresence>
                            {isExpanded && <ExpandedDetail key={`exp-${req.id}`} req={req} />}
                          </AnimatePresence>
                        </React.Fragment>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}

          {/* Footer */}
          {!loading && filtered.length > 0 && (
            <div className="px-5 py-3 border-t border-white/8 flex items-center justify-between text-xs text-slate-500">
              <span>Click a row to expand details</span>
              <span>{filtered.length} request{filtered.length !== 1 ? 's' : ''}</span>
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Reject Modal ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showRejectModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
            onClick={() => setShowRejectModal(false)}>
            <motion.div initial={{ scale: 0.88, y: 32 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.88, y: 32 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="bg-[#0f0f20]/98 backdrop-blur-2xl border border-white/12 rounded-3xl p-8 w-full max-w-md shadow-2xl"
              onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-red-500/15 border border-red-500/25 text-red-400">
                  <Ico id="deny" cls="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-white">Reject Request</h3>
                  <p className="text-slate-500 text-sm">Students will be notified of the reason.</p>
                </div>
              </div>
              <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Reason *</label>
              <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} rows="4"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-white text-sm placeholder-slate-600 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition resize-none"
                placeholder="e.g., Missing documents, insufficient details…" autoFocus />
              <p className="text-slate-600 text-xs mt-1.5">{rejectionReason.length}/500 characters</p>
              <div className="flex justify-end gap-3 mt-6">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setShowRejectModal(false)}
                  className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-2xl text-sm font-semibold transition">
                  Cancel
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={confirmReject} disabled={!!actionLoading || !rejectionReason.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-2xl text-sm font-bold transition shadow-lg shadow-red-500/15 disabled:opacity-50">
                  {actionLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Ico id="x" cls="w-4 h-4" />}
                  Confirm Reject
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeacherLeaveRequests;