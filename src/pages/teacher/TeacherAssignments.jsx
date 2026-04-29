import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchTeacherAssignments,
    deleteAssignment,
} from "../../store/assignmentSlice";
import { motion, AnimatePresence } from "framer-motion";
import {
    FiFileText,
    FiTrash2,
    FiCalendar,
    FiBook,
    FiExternalLink,
    FiAlertCircle,
    FiPlus,
    FiInbox,
    FiClock,
    FiUsers,
    FiDownload
} from "react-icons/fi";
import CustomSelect from "../../components/CustomSelect";
import RippleButton from "../../components/RippleButton";
import { Link } from "react-router-dom";

export default function TeacherAssignments() {
    const dispatch = useDispatch();

    const { teacherAssignments, loading, error } = useSelector(
        (state) => state.assignment
    );

    const [selectedYear, setSelectedYear] = useState("ALL");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);

    useEffect(() => {
        dispatch(fetchTeacherAssignments());
    }, [dispatch]);

    const openDeleteModal = (id) => {
        setSelectedAssignmentId(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await dispatch(deleteAssignment(selectedAssignmentId)).unwrap();
            setIsDeleteModalOpen(false);
            setSelectedAssignmentId(null);
        } catch {
            alert("Failed to delete assignment");
        }
    };

    const yearOptions = [
        { value: "ALL", label: "All Years" },
        { value: "1", label: "Year 1" },
        { value: "2", label: "Year 2" },
        { value: "3", label: "Year 3" },
        { value: "4", label: "Year 4" },
    ];

    const filteredAssignments =
        selectedYear === "ALL"
            ? teacherAssignments
            : teacherAssignments.filter((a) => String(a.year) === selectedYear);
    const API_BASE = import.meta.env.VITE_API_BASE_URL;

    const handleView = (url) => {
        window.open(`${API_BASE}${url}`, "_blank");
    };

    const handleDownload = async (url) => {
        try {
            const response = await fetch(`${API_BASE}${url}`);
            const blob = await response.blob();

            const link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.download = "assignment.pdf";
            link.click();
        } catch (err) {
            console.error("Download failed", err);
        }
    };
    return (
        <div className="min-h-screen relative overflow-hidden bg-[#060613] dot-bg-overlay">

            {/* Ambient Background Glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative z-10 p-6 sm:p-10 mb-20 max-w-7xl mx-auto space-y-12">

                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                    <div className="space-y-4 max-w-2xl">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl backdrop-blur-md"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                            Management Dashboard
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-5xl sm:text-6xl font-black text-white tracking-tighter"
                        >
                            Published <span className="text-gradient-premium">Assignments</span>
                        </motion.h1>
                        <p className="text-slate-400 font-medium text-lg leading-relaxed border-l-2 border-indigo-500/30 pl-6">
                            Manage your coursework materials, track student submissions, and update requirements in real-time.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-5 items-center sm:w-auto w-full">
                        <div className="w-full sm:w-56 group">
                            <CustomSelect
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                options={yearOptions}
                                placeholder="Yearly Filter"
                            />
                        </div>
                        <Link to="/teacher/create-assignment" className="w-full sm:w-auto">
                            <RippleButton className="w-full flex items-center justify-center gap-3 bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-700 text-white px-8 py-4 rounded-[1.25rem] font-black border border-white/20 shadow-2xl shadow-indigo-500/40 hover:shadow-indigo-500/60 hover:-translate-y-1.5 transition-all duration-500 group overflow-hidden relative">
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                <FiPlus className="w-5 h-5 relative z-10" />
                                <span className="relative z-10 tracking-tight">New Assignment</span>
                            </RippleButton>
                        </Link>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-8 rounded-[2rem] bg-red-500/10 border border-red-500/20 flex items-center gap-6 text-red-400 backdrop-blur-xl shadow-2xl"
                    >
                        <div className="w-12 h-12 bg-red-500/20 rounded-2xl flex items-center justify-center border border-red-500/20">
                            <FiAlertCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-black text-white">Action Required</h4>
                            <p className="font-medium opacity-80">{error}</p>
                        </div>
                    </motion.div>
                )}

                {/* Loading Grid */}
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-80 rounded-[2.5rem] bg-white/[0.03] animate-pulse border border-white/5 shadow-2xl" />
                        ))}
                    </div>
                )}

                {/* Content Grid */}
                {!loading && !error && filteredAssignments.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-20">
                        <AnimatePresence mode="popLayout">
                            {filteredAssignments.map((a, idx) => (
                                <motion.div
                                    key={a.assignmentId}
                                    layout
                                    initial={{ opacity: 0, y: 30, rotateX: 10 }}
                                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                                    exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                                    whileHover={{ y: -10, rotateX: 2 }}
                                    transition={{
                                        delay: idx * 0.08,
                                        type: "spring",
                                        stiffness: 150,
                                        damping: 20
                                    }}
                                    className="group relative glass-card-premium rounded-[3rem] p-8 flex flex-col space-y-6 overflow-hidden preserve-3d transition-all duration-500"
                                >
                                    <div className="glass-reflection-overlay" />
                                    <div className="shimmer-premium absolute inset-0 opacity-30 pointer-events-none" />

                                    {/* Card Header Tags */}
                                    <div className="flex justify-between items-start relative z-10">
                                        <div className="flex flex-col gap-2">
                                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-indigo-300 text-[10px] font-black tracking-widest uppercase w-fit">
                                                <FiClock className="w-3 h-3" />
                                                Year {a.year}
                                            </div>
                                            {a.scheduledDate && (new Date(a.scheduledDate) > new Date()) && (
                                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-black tracking-widest uppercase animate-pulse w-fit">
                                                    <span className="w-1 h-1 rounded-full bg-amber-500" />
                                                    Scheduled
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest opacity-60 flex flex-col items-end text-right">
                                            <span>Semester {a.semester}</span>
                                            {a.scheduledDate && (
                                                <span className="text-[8px] text-indigo-400/60 mt-1 uppercase tracking-tighter">
                                                    Release: {new Date(a.scheduledDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Title & Subject */}
                                    <div className="space-y-2 relative z-10">
                                        <h3 className="text-base font-black text-white leading-snug tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-indigo-300 transition-all duration-500">
                                            {a.title}
                                        </h3>
                                        <div className="flex items-center gap-2 text-indigo-400/90 font-black text-xs uppercase tracking-[0.1em]">
                                            <FiBook className="w-3.5 h-3.5" />
                                            {a.subject}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    {a.description && (
                                        <p className="text-slate-400 text-sm font-medium leading-relaxed line-clamp-3 opacity-80 group-hover:opacity-100 transition-opacity">
                                            {a.description}
                                        </p>
                                    )}

                                    {/* Stats/Meta */}
                                    <div className="pt-4 border-t border-white/[0.05] flex items-center justify-between text-slate-500 font-black text-[10px] uppercase tracking-widest relative z-10">
                                        <div className="flex items-center gap-2">
                                            <FiCalendar className="w-3.5 h-3.5 text-indigo-500" />
                                            Due: {a.deadline ? new Date(a.deadline).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "TBD"}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FiUsers className="w-3.5 h-3.5 text-purple-500" />
                                            Active
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="pt-2 flex gap-2 relative z-10 mt-auto">
                                        {a.pdfUrl ? (
                                            <>
                                                <div className="flex-[2.5]">
                                                    <button
                                                        onClick={() => handleView(a.pdfUrl)}
                                                        className="w-full h-full flex items-center justify-center gap-2 bg-white/[0.08] hover:bg-indigo-600 text-white font-black py-4 rounded-2xl text-[11px] uppercase tracking-widest border border-white/10 hover:border-transparent transition-all duration-300 shadow-xl group/btn overflow-hidden relative"
                                                    >
                                                        <FiExternalLink className="w-4 h-4" />
                                                        View
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => handleDownload(a.downloadUrl)}
                                                    className="flex-1 bg-white/[0.05] hover:bg-emerald-500/90 text-emerald-400 hover:text-white font-black rounded-2xl transition-all duration-300 border border-white/10 hover:border-transparent group/dn flex items-center justify-center"
                                                >
                                                    <FiDownload className="w-5 h-5" />
                                                </button>
                                            </>
                                        ) : (
                                            <button disabled className="flex-[3.5] bg-white/[0.02] text-slate-700 font-black py-4 rounded-2xl text-[11px] border border-white/[0.02] uppercase tracking-widest">
                                                No Attachment
                                            </button>
                                        )}
                                        <button
                                            onClick={() => openDeleteModal(a.assignmentId)}
                                            className="flex-1 bg-white/[0.05] hover:bg-red-500/90 text-red-400 hover:text-white font-black py-4 rounded-2xl transition-all duration-300 border border-white/10 hover:border-transparent group/del flex items-center justify-center"
                                        >
                                            <FiTrash2 className="w-5 h-5 group-hover/del:scale-110 transition-transform" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && filteredAssignments.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-32 glass-card-premium rounded-[4rem] flex flex-col items-center border-dashed border-2"
                    >
                        <div className="w-28 h-28 bg-white/[0.03] rounded-[2.5rem] flex items-center justify-center mb-8 border border-white/10 shadow-inner group overflow-hidden">
                            <FiInbox className="w-12 h-12 text-slate-500 group-hover:scale-110 transition-transform duration-500" />
                        </div>
                        <h3 className="text-3xl font-black text-white tracking-tight">Empty Curriculum</h3>
                        <p className="text-slate-500 mt-3 max-w-sm font-medium text-lg opacity-80">
                            {selectedYear === "ALL"
                                ? "Your shelf is empty! Time to craft some engaging assignments for your students."
                                : `No coursework discovered for Year ${selectedYear} students yet.`}
                        </p>
                        <Link to="/teacher/create" className="mt-10">
                            <button className="px-10 py-4 rounded-2xl bg-indigo-500 text-white font-black hover:bg-indigo-600 transition-all shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                                Create First Assignment
                            </button>
                        </Link>
                    </motion.div>
                )}
            </div>

            {/* Custom Premium Delete Modal */}
            <AnimatePresence>
                {isDeleteModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="absolute inset-0 bg-[#02020a]/90 backdrop-blur-[10px]"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            className="relative w-full max-w-md glass-card-premium rounded-[3.5rem] p-12 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)]"
                        >
                            <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/10 rounded-full blur-[80px] -mr-24 -mt-24 pointer-events-none" />

                            <div className="text-center space-y-8 relative z-10">
                                <div className="w-24 h-24 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto border border-red-500/20 shadow-2xl">
                                    <FiTrash2 className="w-10 h-10 text-red-500" />
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-3xl font-black text-white tracking-tighter">Final Warning</h3>
                                    <p className="text-slate-400 font-bold leading-relaxed opacity-80 italic"> This action will permanently remove this coursework from student portals. Access cannot be restored.</p>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                    <button
                                        onClick={() => setIsDeleteModalOpen(false)}
                                        className="flex-1 py-4.5 rounded-[1.5rem] bg-white/[0.05] border border-white/10 text-white font-black hover:bg-white/10 transition-all tracking-widest text-[11px] uppercase"
                                    >
                                        Dismiss
                                    </button>
                                    <button
                                        onClick={confirmDelete}
                                        className="flex-1 py-4.5 rounded-[1.5rem] bg-red-500 text-white font-black shadow-2xl shadow-red-500/40 hover:bg-red-600 transition-all active:scale-95 tracking-widest text-[11px] uppercase"
                                    >
                                        Delete Forever
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}