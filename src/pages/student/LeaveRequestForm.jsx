import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { leaveApi } from '../../api/leaveApi';
import CustomSelect from '../../components/CustomSelect';
import CustomDatePicker from '../../components/CustomDatePicker';

/* ─── tiny icon system ───────────────────────────────────────────────────────── */
const Icon = ({ d, cls = 'w-4 h-4', s = 2 }) => (
  <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={s} d={d} />
  </svg>
);
const IC = {
  check:  "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  x:      "M6 18L18 6M6 6l12 12",
  cal:    "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  spark:  "M13 10V3L4 14h7v7l9-11h-7z",
  user:   "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  office: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  id:     "M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2",
  upload: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12",
  doc:    "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  info:   "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  arrRt:  "M14 5l7 7m0 0l-7 7m7-7H3"
};
const Ico = ({ id, cls, s }) => <Icon d={IC[id]} cls={cls} s={s} />;

/* ─── Toast Sub-component ────────────────────────────────────────────────────── */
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

const LeaveRequestForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    eventName: '',
    organizingCollege: '',
    rollNo: '',
    startDate: '',
    endDate: '',
    role: 'PARTICIPANT',
    reason: '',
  });
  const [leaveLetter, setLeaveLetter] = useState(null);
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [fetchingTeachers, setFetchingTeachers] = useState(true);
  const [teacherError, setTeacherError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [toast, setToast] = useState(null);

  let toastId = 0;
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type, id: ++toastId });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setFetchingTeachers(true);
        const res = await leaveApi.getAllTeachers();
        console.log("Teacher list response:", res.data);
        const teachersArray = Array.isArray(res.data) ? res.data : [];
        setTeachers(teachersArray);
        if (teachersArray.length > 0) {
          setSelectedTeacherId(teachersArray[0].id);
        } else {
          setTeacherError('No teachers available. Please contact admin.');
        }
      } catch (err) {
        console.error('Failed to load teachers', err);
        setTeacherError('Could not load teacher list.');
        setTeachers([]);
      } finally {
        setFetchingTeachers(false);
      }
    };
    fetchTeachers();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.type === 'drop' ? e.dataTransfer.files[0] : e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setLeaveLetter(file);
      setFileName(file.name);
    } else {
      showToast('Please upload a PDF file only.', 'error');
      if (e.target.value) e.target.value = '';
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e);
      e.dataTransfer.clearData();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTeacherId) {
      showToast('Please select a teacher approval authority.', 'error');
      return;
    }
    setLoading(true);
    const data = new FormData();
    data.append('eventName', formData.eventName);
    data.append('organizingCollege', formData.organizingCollege);
    data.append('rollNo', formData.rollNo);
    data.append('startDate', formData.startDate);
    data.append('endDate', formData.endDate);
    data.append('role', formData.role);
    data.append('reason', formData.reason);
    data.append('teacherId', selectedTeacherId);
    if (leaveLetter) data.append('leaveLetter', leaveLetter);
    
    try {
      await leaveApi.submitRequest(data);
      showToast('Leave request submitted successfully!', 'success');
      setTimeout(() => navigate('/student/leave/my-requests'), 1500);
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Submission failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full pl-10 pr-4 py-3 bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-300 hover:bg-white/[0.05]";
  const labelCls = "block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2";

  return (
    <div className="w-full py-10 px-4 sm:px-6 lg:px-8 relative z-10 flex justify-center">
      <Toast toast={toast} />

      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-3xl"
      >
        <div className="bg-[#0b0e1e]/80 backdrop-blur-3xl border border-white/10 rounded-3xl shadow-[0_0_80px_rgba(79,70,229,0.15)] overflow-hidden relative">
          
          {/* Subtle glow orbs */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
          
          {/* Header */}
          <div className="p-8 md:p-10 border-b border-white/5 relative z-10">
            <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-2">Apply for Leave</h2>
            <p className="text-indigo-300/80 font-medium">Submit a new request for your hackathon or volunteer event.</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6 relative z-10">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Event Name */}
              <div className="md:col-span-2">
                <label className={labelCls}>Event Name</label>
                <div className="relative">
                  <Ico id="spark" cls="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" name="eventName" value={formData.eventName} onChange={handleChange} required
                    className={inputCls} placeholder="e.g., National Hackathon 2026" />
                </div>
              </div>

              {/* Organizing College */}
              <div>
                <label className={labelCls}>Organizing College</label>
                <div className="relative">
                  <Ico id="office" cls="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" name="organizingCollege" value={formData.organizingCollege} onChange={handleChange} required
                    className={inputCls} placeholder="e.g., IIT Bombay" />
                </div>
              </div>

              {/* PRN / Roll Number */}
              <div>
                <label className={labelCls}>PRN / Roll Number</label>
                <div className="relative">
                  <Ico id="id" cls="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="text" name="rollNo" value={formData.rollNo} onChange={handleChange} required
                    className={inputCls} placeholder="e.g., 2022PCS001" />
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className={labelCls}>Start Date</label>
                <CustomDatePicker
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  placeholder="Select Start Date"
                />
              </div>

              {/* End Date */}
              <div>
                <label className={labelCls}>End Date</label>
                <CustomDatePicker
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  placeholder="Select End Date"
                />
              </div>

              {/* Teacher Dropdown */}
              <div>
                <div className="relative">
                  {fetchingTeachers ? (
                    <div>
                      <label className={labelCls}>Approving Faculty</label>
                      <div className="w-full pl-10 pr-4 py-3 bg-white/[0.03] border border-white/10 rounded-xl text-slate-400 text-sm animate-pulse">Loading faculties…</div>
                    </div>
                  ) : teacherError ? (
                    <div>
                      <label className={labelCls}>Approving Faculty</label>
                      <div className="w-full pl-10 pr-4 py-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">{teacherError}</div>
                    </div>
                  ) : teachers.length === 0 ? (
                    <div>
                      <label className={labelCls}>Approving Faculty</label>
                      <div className="w-full pl-10 pr-4 py-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm rounded-xl">No faculty found</div>
                    </div>
                  ) : (
                    <CustomSelect
                      name="teacherId"
                      value={selectedTeacherId}
                      onChange={(e) => setSelectedTeacherId(e.target.value)}
                      options={teachers.map(t => ({ value: t.id, label: t.name || t.email || `Faculty ${t.id}` }))}
                      label="Approving Faculty"
                      placeholder="Select Approving Faculty"
                    />
                  )}
                </div>
              </div>

              {/* Role Dropdown */}
              <div>
                <CustomSelect
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  options={[
                    { value: "PARTICIPANT", label: "Participant" },
                    { value: "VOLUNTEER", label: "Volunteer" }
                  ]}
                  label="Role"
                  placeholder="Select Role"
                />
              </div>

              {/* PDF Upload */}
              <div className="md:col-span-2">
                <label className={labelCls}>Leave Letter (PDF Proof)</label>
                <div 
                  className={`relative group overflow-hidden border-2 border-dashed rounded-3xl transition-all duration-300 flex flex-col items-center justify-center p-8 sm:p-10 cursor-pointer ${
                    isDragging 
                      ? 'border-indigo-400 bg-indigo-500/10 shadow-[0_0_40px_rgba(99,102,241,0.2)]' 
                      : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.04] hover:border-indigo-500/50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input type="file" accept=".pdf" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full h-full" />
                  
                  <AnimatePresence mode="wait">
                    {fileName ? (
                      <motion.div
                        key="file-selected"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="flex flex-col items-center pointer-events-none"
                      >
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(16,185,129,0.2)] border border-emerald-500/30">
                          <Ico id="check" cls="w-8 h-8 text-emerald-400" />
                        </div>
                        <span className="text-white font-bold text-lg mb-1">{fileName}</span>
                        <span className="text-emerald-400/80 text-sm font-semibold">Ready to submit</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="upload-prompt"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="flex flex-col items-center pointer-events-none"
                      >
                        <motion.div 
                          animate={{ y: isDragging ? -5 : 0 }}
                          className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors duration-300 border ${
                            isDragging 
                              ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.3)]' 
                              : 'bg-white/5 text-slate-400 border-white/10 group-hover:bg-indigo-500/10 group-hover:text-indigo-300 group-hover:border-indigo-500/30'
                          }`}
                        >
                          <Ico id="upload" cls="w-8 h-8" />
                        </motion.div>
                        <p className={`font-bold text-lg mb-1 transition-colors ${isDragging ? 'text-indigo-300' : 'text-slate-300 group-hover:text-indigo-200'}`}>
                          {isDragging ? "Drop your PDF here!" : "Click or drag your PDF here"}
                        </p>
                        <p className="text-slate-500 text-sm font-semibold">Maximum file size 5MB</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {/* Decorative background glow */}
                  <div className={`absolute inset-0 bg-gradient-to-t from-indigo-500/5 to-transparent pointer-events-none transition-opacity duration-500 ${fileName || isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                </div>
              </div>

              {/* Reason */}
              <div className="md:col-span-2">
                <label className={labelCls}>Additional Reason (Optional)</label>
                <div className="relative">
                  <Ico id="info" cls="absolute left-3.5 top-4 w-4 h-4 text-slate-500" />
                  <textarea name="reason" value={formData.reason} onChange={handleChange} rows="3"
                    className={`${inputCls} resize-none`} placeholder="Any extra information for the faculty…" />
                </div>
              </div>

            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading || fetchingTeachers || teachers.length === 0}
                className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black uppercase tracking-wider text-sm rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed group flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white/70" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Request
                    <Ico id="arrRt" cls="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default LeaveRequestForm;