import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { leaveApi } from '../../api/leaveApi';

/* ─── tiny icon system ───────────────────────────────────────────────────────── */
const Icon = ({ d, cls = 'w-4 h-4', s = 2 }) => (
  <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={s} d={d} />
  </svg>
);
const IC = {
  check:  "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  clock:  "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  x:      "M6 18L18 6M6 6l12 12",
  cal:    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  refresh:"M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  empty:  "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  grid:   "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z M14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z M4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z M14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  list:   "M4 6h16M4 12h16M4 18h16",
  spark:  "M13 10V3L4 14h7v7l9-11h-7z"
};
const Ico = ({ id, cls, s }) => <Icon d={IC[id]} cls={cls} s={s} />;

/* ─── helpers ────────────────────────────────────────────────────────────────── */
const daysBetween = (start, end) => {
  try {
    const ms = new Date(end) - new Date(start);
    return Math.max(1, Math.round(ms / 86400000) + 1);
  } catch { return '—'; }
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

const StatCard = ({ label, value, sub, colorCls, icon, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, ease: [0.16, 1, 0.3, 1] }}
    className={`relative overflow-hidden flex flex-col gap-2 p-4 rounded-2xl border backdrop-blur-xl shadow-lg shadow-black/30 w-full ${colorCls}`}>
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

const FilterChip = ({ val, active, count, onClick, label }) => {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
        active
          ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
          : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/25 hover:text-white'
      }`}>
      {label}
      {count !== undefined && (
        <span className={`${active ? 'bg-white/20' : 'bg-white/10'} px-1.5 py-0.5 rounded-full text-[10px]`}>{count}</span>
      )}
    </button>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
const MyLeaveRequests = () => {
  const [requests, setRequests]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode]     = useState('table'); // 'table' | 'cards'
  const [toast, setToast]           = useState(null);

  let toastId = 0;
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type, id: ++toastId });
    setTimeout(() => setToast(null), 3500);
  };

  const loadRequests = async (animated = false) => {
    if (animated) setRefreshing(true);
    try {
      const res = await leaveApi.getMyRequests();
      setRequests(Array.isArray(res.data) ? res.data : []);
      setError('');
      if (animated) showToast('Refreshed successfully!');
    } catch (err) {
      console.error(err);
      setError('Failed to load leave requests.');
      if (animated) showToast('Failed to load.', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load on mount
  useEffect(() => {
    loadRequests();
  }, []);

  // Filtered logic
  const filtered = useMemo(() => {
    let list = statusFilter === 'ALL' ? requests : requests.filter(r => r.status === statusFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(r =>
        r.eventName?.toLowerCase().includes(q) ||
        r.organizingCollege?.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => new Date(b.startDate) - new Date(a.startDate)); // DESC by default
  }, [requests, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    return {
      all: requests.length,
      approved: requests.filter(r => r.status === 'APPROVED').length,
      pending: requests.filter(r => r.status === 'PENDING').length,
      rejected: requests.filter(r => r.status === 'REJECTED').length,
    };
  }, [requests]);

  const getStatusBadge = (status) => {
    if (status === 'APPROVED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
          <Ico id="check" cls="w-3.5 h-3.5" /> Approved
        </span>
      );
    }
    if (status === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/25">
          <Ico id="x" cls="w-3.5 h-3.5" /> Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-500/15 text-yellow-300 border border-yellow-500/25">
        <Ico id="clock" cls="w-3.5 h-3.5" /> Pending
      </span>
    );
  };

  const getRoleBadge = (role) => {
    return (
      <span className="inline-flex items-center gap-1.5 bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-700">
        <Ico id="spark" cls={`w-3.5 h-3.5 ${role === 'PARTICIPANT' ? 'text-blue-400' : 'text-purple-400'}`} />
        {role || '—'}
      </span>
    );
  };

  /* ── Card view ───────────────────────────────────────────────────────────── */
  const CardView = () => (
    <div className="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filtered.map((req, idx) => (
        <motion.div key={req.id}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.04 }}
          className="bg-white/5 border border-white/10 rounded-2xl flex flex-col overflow-hidden hover:border-indigo-500/30 hover:bg-slate-800/50 transition-all group cursor-default shadow-lg">
          <div className="p-4 flex-1">
            <div className="flex items-start justify-between mb-4">
              {getStatusBadge(req.status)}
              <div className="text-emerald-400 text-xs font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded">
                {daysBetween(req.startDate, req.endDate)}d
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Event</p>
                <p className="text-white font-semibold text-sm line-clamp-1">{req.eventName}</p>
                <p className="text-slate-400 text-xs line-clamp-1 mt-0.5">{req.organizingCollege}</p>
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
            </div>
            <div className="flex items-center justify-between">
              {getRoleBadge(req.role)}
              {req.status === 'REJECTED' && req.rejectionReason && (
                 <span className="text-[10px] text-red-400 truncate max-w-[120px]" title={req.rejectionReason}>
                    {req.rejectionReason}
                 </span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="w-full py-10 px-4 sm:px-6 lg:px-8 relative z-10">
      <Toast toast={toast} />

      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Hero Banner ───────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-white/[0.08] backdrop-blur-xl p-8 sm:p-10"
          style={{ background: 'linear-gradient(135deg, rgba(17,19,40,0.95) 0%, rgba(10,12,30,0.90) 100%)' }}>
          {/* faint glow blobs */}
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 mb-5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-[11px] font-black uppercase tracking-widest">
                <Ico id="cal" cls="w-3.5 h-3.5" />
                Student Portal
              </div>

              <h1 className="font-extrabold leading-none tracking-tight">
                <span className="block text-4xl sm:text-5xl lg:text-6xl text-white">My Leave</span>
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
                Track your applications for hackathons and volunteer events. Check statuses and feedback below.
              </p>
            </div>

            <div className="flex gap-2 flex-shrink-0">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => loadRequests(true)} disabled={refreshing}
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total Applied', value: stats.all, sub: 'all requests', colorCls: 'bg-indigo-500/10 border-indigo-500/20', icon: <Ico id="spark" cls="w-5 h-5 text-indigo-400" />, delay: 0.05 },
            { label: 'Approved',      value: stats.approved, sub: 'ready to go', colorCls: 'bg-emerald-500/10 border-emerald-500/20', icon: <Ico id="check" cls="w-5 h-5 text-emerald-400" />, delay: 0.1 },
            { label: 'Pending',       value: stats.pending, sub: 'under review', colorCls: 'bg-yellow-500/10 border-yellow-500/20', icon: <Ico id="clock" cls="w-5 h-5 text-yellow-500" />, delay: 0.15 },
            { label: 'Rejected',      value: stats.rejected, sub: 'denied', colorCls: 'bg-red-500/10 border-red-500/20', icon: <Ico id="x" cls="w-5 h-5 text-red-500" />, delay: 0.2 },
          ].map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* ── Main Card ─────────────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
          className="bg-slate-900/50 backdrop-blur-2xl border border-white/[0.08] rounded-3xl shadow-2xl shadow-black/50 overflow-hidden">
          
          {error && (
            <div className="bg-red-500/10 border-b border-red-500/20 text-red-400 px-5 py-3 flex items-center gap-3 text-sm font-semibold">
              <Ico id="x" cls="w-4 h-4 text-red-500" />
              {error}
            </div>
          )}

          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-white/10 space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Ico id="search" cls="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search by event or college…"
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
                {filtered.length} of {requests.length} leaves
              </span>
            </div>
            {/* Status filters */}
            <div className="flex flex-wrap items-center gap-2">
              <FilterChip label="All" val="ALL" active={statusFilter === 'ALL'} count={stats.all} onClick={() => setStatusFilter('ALL')} />
              <FilterChip label="Approved" val="APPROVED" active={statusFilter === 'APPROVED'} count={stats.approved} onClick={() => setStatusFilter('APPROVED')} />
              <FilterChip label="Pending" val="PENDING" active={statusFilter === 'PENDING'} count={stats.pending} onClick={() => setStatusFilter('PENDING')} />
              <FilterChip label="Rejected" val="REJECTED" active={statusFilter === 'REJECTED'} count={stats.rejected} onClick={() => setStatusFilter('REJECTED')} />
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-2 border-indigo-500/30 rounded-full" />
                <div className="absolute inset-0 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-slate-400 text-sm">Loading your requests…</p>
            </div>
          ) : filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-28 gap-5">
              <div className="p-6 rounded-3xl bg-white/4 border border-white/8 text-slate-600">
                <Ico id="empty" cls="w-14 h-14" />
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-xl">No requests found</p>
                <p className="text-slate-500 text-sm mt-1.5 max-w-sm">
                  {searchQuery || statusFilter !== 'ALL'
                    ? `No results match your selected filters or search.`
                    : 'You haven\'t applied for any event leaves yet. Apply from the top menu!'}
                </p>
              </div>
            </motion.div>
          ) : viewMode === 'cards' ? (
            <CardView />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead>
                  <tr className="bg-white/[0.03] border-b border-white/8">
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Event Details</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Dates & Days</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Remarks</th>
                    <th className="px-4 py-3.5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Attended</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filtered.map((req, idx) => (
                      <motion.tr
                        key={req.id}
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="border-b border-white/5 hover:bg-white/3 transition-colors group">
                        
                        {/* Event Details */}
                        <td className="px-4 py-4 max-w-[200px]">
                          <p className="text-white text-sm font-semibold truncate group-hover:text-indigo-300 transition-colors">{req.eventName}</p>
                          <p className="text-slate-500 text-xs truncate">{req.organizingCollege}</p>
                        </td>
                        
                        {/* Dates */}
                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1 text-xs text-slate-300">
                              <Ico id="cal" cls="w-3.5 h-3.5 text-slate-500" />
                              <span>{req.startDate}</span>
                              <span className="text-slate-600">→</span>
                              <span>{req.endDate}</span>
                            </div>
                            <div>
                               <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/5 text-slate-400 border border-white/10">
                                  {daysBetween(req.startDate, req.endDate)}d
                                </span>
                            </div>
                          </div>
                        </td>
                        
                        {/* Role */}
                        <td className="px-4 py-4">{getRoleBadge(req.role)}</td>
                        
                        {/* Status */}
                        <td className="px-4 py-4">{getStatusBadge(req.status)}</td>
                        
                        {/* Remarks */}
                        <td className="px-4 py-4 text-sm max-w-[200px]">
                          {req.status === 'REJECTED' ? (
                            <span className="text-red-300/80 font-medium line-clamp-2 text-[11px]" title={req.rejectionReason}>{req.rejectionReason || 'No reason provided'}</span>
                          ) : (
                            <span className="text-slate-500 italic text-xs">—</span>
                          )}
                        </td>
                        
                        {/* Attended */}
                        <td className="px-4 py-4 text-center">
                          {req.status === 'APPROVED' ? (
                            req.attended ? (
                              <div className="inline-flex items-center justify-center p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" title="Attended">
                                <Ico id="check" cls="w-4 h-4" />
                              </div>
                            ) : (
                              <div className="inline-flex items-center justify-center p-1.5 rounded-lg bg-slate-800 text-slate-400 border border-slate-700 cursor-help" title="Awaiting Attendance Proof">
                                <Ico id="clock" cls="w-4 h-4" />
                              </div>
                            )
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default MyLeaveRequests;