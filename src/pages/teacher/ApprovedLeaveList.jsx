import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { leaveApi } from '../../api/leaveApi';

const YEAR_LABELS = { '1': '1st Year', '2': '2nd Year', '3': '3rd Year', '4': '4th Year' };
const YEAR_FULL   = { '1': 'First Year', '2': 'Second Year', '3': 'Third Year', '4': 'Fourth Year' };

/* ─── tiny icon system ───────────────────────────────────────────────────────── */
const Icon = ({ d, cls = 'w-4 h-4', s = 2 }) => (
  <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={s} d={d} />
  </svg>
);
const IC = {
  check:  "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  dl:     "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4",
  file:   "M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  cal:    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  refresh:"M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  empty:  "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
  spark:  "M13 10V3L4 14h7v7l9-11h-7z",
  users:  "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  grid:   "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z M14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z M4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z M14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  list:   "M4 6h16M4 12h16M4 18h16"
};
const Ico = ({ id, cls, s }) => <Icon d={IC[id]} cls={cls} s={s} />;

/* ─── helpers ────────────────────────────────────────────────────────────────── */
const daysBetween = (start, end) => {
  try {
    const ms = new Date(end) - new Date(start);
    return Math.max(1, Math.round(ms / 86400000) + 1);
  } catch { return '—'; }
};

const avatarColor = (name = '') => {
  const g = [
    'from-emerald-500 to-teal-600',
    'from-sky-500 to-cyan-600',
    'from-violet-500 to-purple-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-indigo-500 to-blue-600',
  ];
  return g[(name.charCodeAt(0) || 0) % g.length];
};

/* ─── sub-components ─────────────────────────────────────────────────────────── */
const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast && (
      <motion.div key={toast.id}
        initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 80 }}
        className={`fixed top-24 right-6 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-xl font-semibold text-sm ${
          toast.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200' : 'bg-red-950/90 border-red-500/40 text-red-200'
        }`}>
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
  <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, ease: [0.16, 1, 0.3, 1] }}
    className={`relative overflow-hidden flex flex-col gap-2 p-4 rounded-2xl border backdrop-blur-xl shadow-lg shadow-black/30 ${colorCls}`}>
    <div className="flex items-start justify-between">
      <p className="text-3xl font-black text-white tracking-tight">{value}</p>
      <div className="p-2 rounded-xl bg-white/10 flex items-center justify-center">{icon}</div>
    </div>
    <div>
      <p className="text-xs font-black text-white/50 uppercase tracking-widest">{label}</p>
      {sub && <p className="text-[11px] text-white/30 mt-0.5">{sub}</p>}
    </div>
    <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
  </motion.div>
);

const ExpandedDetail = ({ req }) => (
  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <td colSpan={8} className="px-5 pb-5 pt-0">
      <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Organizing College', value: req.organizingCollege || '—' },
          { label: 'Role at Event',      value: req.role || '—' },
          { label: 'Duration',           value: `${daysBetween(req.startDate, req.endDate)} day(s)` },
          { label: 'Approved Date',      value: req.approvedAt ? new Date(req.approvedAt).toLocaleDateString() : '—' },
        ].map(item => (
          <div key={item.label}>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">{item.label}</p>
            <p className="text-sm text-white font-semibold">{item.value}</p>
          </div>
        ))}
      </div>
    </td>
  </motion.tr>
);

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
const ApprovedLeaveList = () => {
  const [requests, setRequests]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing]   = useState(false);
  const [expandedRow, setExpandedRow] = useState(null);
  const [sortBy, setSortBy]           = useState('name');
  const [sortDir, setSortDir]         = useState('asc');
  const [toast, setToast]             = useState(null);
  const [viewMode, setViewMode]       = useState('table'); // 'table' | 'cards'

  let toastId = 0;
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type, id: ++toastId });
    setTimeout(() => setToast(null), 3500);
  };

  const loadApproved = async (animated = false) => {
    if (animated) setRefreshing(true);
    try {
      const res = await leaveApi.getApprovedForTeacher();
      setRequests(Array.isArray(res.data) ? res.data : []);
      if (animated) showToast('Refreshed successfully!');
    } catch { showToast('Failed to load.', 'error'); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { loadApproved(); }, []);

  const downloadLetter = async (requestId) => {
    try {
      const r = await leaveApi.downloadLeaveLetter(requestId);
      const url = window.URL.createObjectURL(new Blob([r.data]));
      const a = document.createElement('a'); a.href = url; a.download = `leave_letter_${requestId}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { showToast('Cannot download letter.', 'error'); }
  };

  const exportExcel = async () => {
    try {
      const res = await leaveApi.exportApproved();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a'); a.href = url; a.download = 'approved_leaves.xlsx'; a.click();
      window.URL.revokeObjectURL(url);
      showToast('Exported successfully!');
    } catch { showToast('Export failed.', 'error'); }
  };

  const toggleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  };

  const yearCounts = useMemo(() =>
    ['all', '1', '2', '3', '4'].map(y =>
      y === 'all' ? requests.length : requests.filter(r => r.studentYear?.toString() === y).length
    ), [requests]);

  const totalDays = useMemo(() =>
    requests.reduce((sum, r) => sum + (daysBetween(r.startDate, r.endDate) || 0), 0), [requests]);

  const filtered = useMemo(() => {
    let list = selectedYear === 'all' ? requests : requests.filter(r => r.studentYear?.toString() === selectedYear);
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
      if (sortBy === 'name')  { va = a.studentName || ''; vb = b.studentName || ''; }
      else if (sortBy === 'year')  { va = a.studentYear || 0; vb = b.studentYear || 0; }
      else if (sortBy === 'date')  { va = a.startDate || ''; vb = b.startDate || ''; }
      else { va = a.eventName || ''; vb = b.eventName || ''; }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [requests, selectedYear, searchQuery, sortBy, sortDir]);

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

  /* ── Card view ───────────────────────────────────────────────────────────── */
  const CardView = () => (
    <div className="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filtered.map((req, idx) => (
        <motion.div key={req.id}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.04 }}
          className="bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all group cursor-default shadow-lg">
          <div className="p-4 flex-1">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${avatarColor(req.studentName)} flex items-center justify-center text-white font-black text-sm shadow-md`}>
                  {(req.studentName || '?')[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-white font-bold text-sm tracking-tight">{req.studentName}</p>
                  <p className="text-slate-500 text-xs font-mono mt-0.5">{req.rollNo || req.studentRollNo || '—'}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Event</p>
                <p className="text-white font-semibold text-sm line-clamp-1">{req.eventName}</p>
                <p className="text-slate-400 text-xs line-clamp-1 mt-0.5">{req.organizingCollege}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Role</p>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-slate-300">
                    {req.role || '—'}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Year</p>
                  <YearBadge year={req.studentYear?.toString()} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="px-4 py-3 bg-white/5 border-t border-white/10 mt-auto flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <div className="flex items-center gap-1.5">
                <Ico id="cal" cls="w-3.5 h-3.5 text-slate-500" />
                <span>{req.startDate}</span>
                <span className="text-slate-600">→</span>
                <span>{req.endDate}</span>
              </div>
              <span className="text-teal-400 font-bold bg-teal-400/10 px-1.5 rounded">{daysBetween(req.startDate, req.endDate)}d</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Approved
              </span>
              {req.leaveLetterPath && (
                <motion.button whileHover={{ y: -2 }} onClick={() => downloadLetter(req.id)}
                  className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-500/30 rounded-lg transition-all">
                  <Ico id="file" cls="w-3.5 h-3.5" /> Letter
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  /* ── render ──────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 relative z-10">
      <Toast toast={toast} />

      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Hero Banner ───────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-white/[0.08] backdrop-blur-xl p-8 sm:p-10"
          style={{ background: 'linear-gradient(135deg, rgba(17,19,40,0.95) 0%, rgba(10,12,30,0.90) 100%)' }}>
          {/* faint glow blobs */}
          <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-56 h-56 rounded-full bg-cyan-600/8 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            {/* Left: big heading */}
            <div>
              {/* badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 mb-5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-[11px] font-black uppercase tracking-widest">
                <Ico id="check" cls="w-3.5 h-3.5" />
                Approved Records
              </div>

              {/* two-line display heading */}
              <h1 className="font-extrabold leading-none tracking-tight">
                <span className="block text-4xl sm:text-5xl lg:text-6xl text-white">Approved Leave</span>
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
                All reviewed and approved student leave applications — searchable and exportable.
              </p>
            </div>

            {/* Right: action buttons */}
            <div className="flex flex-wrap gap-2 flex-shrink-0">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={exportExcel}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/30 rounded-xl font-bold text-sm transition-all">
                <Ico id="dl" cls="w-4 h-4" /> Export Excel
              </motion.button>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => loadApproved(true)} disabled={refreshing}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl font-bold text-sm transition-all">
                <motion.span animate={{ rotate: refreshing ? 360 : 0 }}
                  transition={{ duration: 0.7, repeat: refreshing ? Infinity : 0, ease: 'linear' }}>
                  <Ico id="refresh" cls="w-4 h-4" />
                </motion.span>
                {refreshing ? 'Refreshing…' : 'Refresh'}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* ── Stats Row ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Approved', value: requests.length, sub: 'all time', colorCls: 'bg-emerald-500/10 border-emerald-500/20', icon: <Ico id="check" cls="w-5 h-5 text-emerald-400" />, delay: 0.05 },
            { label: 'Total Days',     value: totalDays, sub: 'leave days granted', colorCls: 'bg-cyan-500/10 border-cyan-500/20', icon: <Ico id="cal" cls="w-5 h-5 text-cyan-400" />, delay: 0.1 },
            { label: 'Yr I & II',      value: yearCounts[1] + yearCounts[2], colorCls: 'bg-sky-500/10 border-sky-500/20', icon: <span className="font-black text-sky-400 text-sm leading-none tracking-tight">I &amp; II</span>, delay: 0.15 },
            { label: 'Yr III & IV',    value: yearCounts[3] + yearCounts[4], colorCls: 'bg-violet-500/10 border-violet-500/20', icon: <span className="font-black text-violet-400 text-[11px] leading-none tracking-tight">III &amp; IV</span>, delay: 0.2 },
          ].map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* ── Main Card ─────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
          className="bg-slate-900/50 backdrop-blur-2xl border border-white/[0.08] rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">

          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-white/10 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Ico id="search" cls="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search by name, event, college…"
                  className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all" />
              </div>
              {/* View Toggle */}
              <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                <button onClick={() => setViewMode('table')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold transition-all ${viewMode === 'table' ? 'bg-indigo-600 text-white shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                  <Ico id="list" cls="w-3.5 h-3.5" /> Table
                </button>
                <button onClick={() => setViewMode('cards')}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold transition-all ${viewMode === 'cards' ? 'bg-indigo-600 text-white shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                  <Ico id="grid" cls="w-3.5 h-3.5" /> Cards
                </button>
              </div>
              <span className="ml-auto text-xs text-slate-500 font-medium hidden sm:block">
                {filtered.length} of {requests.length} shown
              </span>
            </div>
            {/* Year filters */}
            <div className="flex flex-wrap items-center gap-2">
              {['all', '1', '2', '3', '4'].map((y, i) => (
                <YearChip key={y} val={y} active={selectedYear === y} count={yearCounts[i]} onClick={() => setSelectedYear(y)} />
              ))}
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-2 border-emerald-500/30 rounded-full" />
                <div className="absolute inset-0 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-slate-400 text-sm">Loading approved requests…</p>
            </div>
          ) : filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-28 gap-5">
              <div className="p-6 rounded-3xl bg-white/4 border border-white/8 text-slate-600">
                <Ico id="empty" cls="w-14 h-14" />
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-xl">No approved requests</p>
                <p className="text-slate-500 text-sm mt-1.5">
                  {searchQuery
                    ? `No results for "${searchQuery}"`
                    : selectedYear === 'all'
                      ? 'No leave requests have been approved yet.'
                      : `No approved requests for ${YEAR_FULL[selectedYear]}.`}
                </p>
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')}
                    className="mt-3 text-indigo-400 hover:text-indigo-300 text-sm underline transition">
                    Clear search
                  </button>
                )}
              </div>
            </motion.div>
          ) : viewMode === 'cards' ? (
            <CardView />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/8">
                    <SortTh label="Student" col="name" />
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">PRN</th>
                    <SortTh label="Year" col="year" />
                    <SortTh label="Event" col="event" />
                    <SortTh label="Dates" col="date" />
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Days</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Letter</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((req, idx) => {
                      const isExpanded = expandedRow === req.id;
                      const days = daysBetween(req.startDate, req.endDate);
                      return (
                        <React.Fragment key={req.id}>
                          <motion.tr
                            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            onClick={() => setExpandedRow(isExpanded ? null : req.id)}
                            className={`border-b border-white/5 transition-colors cursor-pointer ${isExpanded ? 'bg-emerald-500/5' : 'hover:bg-white/3'}`}>
                            {/* Student */}
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColor(req.studentName)} flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-md`}>
                                  {(req.studentName || '?')[0].toUpperCase()}
                                </div>
                                <p className="text-white font-semibold text-sm whitespace-nowrap">{req.studentName}</p>
                              </div>
                            </td>
                            {/* PRN */}
                            <td className="px-4 py-4 text-slate-400 text-sm font-mono">
                              {req.rollNo || req.studentRollNo || '—'}
                            </td>
                            {/* Year */}
                            <td className="px-4 py-4"><YearBadge year={req.studentYear?.toString()} /></td>
                            {/* Event */}
                            <td className="px-4 py-4 max-w-[200px]">
                              <p className="text-white text-sm font-semibold truncate">{req.eventName}</p>
                              <p className="text-slate-500 text-xs truncate">{req.organizingCollege}</p>
                            </td>
                            {/* Dates */}
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-1 text-xs text-slate-300">
                                <Ico id="cal" cls="w-3.5 h-3.5 text-slate-500" />
                                <span>{req.startDate}</span>
                                <span className="text-slate-600">→</span>
                                <span>{req.endDate}</span>
                              </div>
                            </td>
                            {/* Days */}
                            <td className="px-4 py-4">
                              <span className="inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-teal-500/12 text-teal-300 border border-teal-500/20">
                                {days}d
                              </span>
                            </td>
                            {/* Status */}
                            <td className="px-4 py-4">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/12 text-emerald-300 border border-emerald-500/25">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Approved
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
              <span>Click a row to {viewMode === 'table' ? 'expand details' : 'see full info'}</span>
              <span>
                Total: <span className="text-emerald-400 font-bold">{filtered.length}</span> approved •{' '}
                <span className="text-teal-400 font-bold">{filtered.reduce((s, r) => s + (daysBetween(r.startDate, r.endDate) || 0), 0)}</span> days
              </span>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ApprovedLeaveList;