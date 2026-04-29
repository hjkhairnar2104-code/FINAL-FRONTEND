import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchAssignmentsByYearAndSubject, clearAssignments } from "../../store/assignmentSlice";
import { subjectMap } from "../../utils/subjectMap";
import AssignmentCard from "./AssignmentCard";
import SkeletonCard from "../../components/SkeletonCard";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { useTrail, animated } from "@react-spring/web";
import { motion, AnimatePresence } from "framer-motion";
import { FiBook, FiChevronRight, FiInbox } from "react-icons/fi";

export default function AssignmentsByYear() {
    const { year } = useParams();
    const dispatch = useDispatch();

    const [selectedSubject, setSelectedSubject] = useState(null);
    const [listRef] = useAutoAnimate({ duration: 300 });

    const { assignmentsBySubject, loading, error } = useSelector(
        (state) => state.assignment
    );

    const yearData = subjectMap[year] || { "1": [], "2": [] };
    const sem1Subjects = yearData["1"] || [];
    const sem2Subjects = yearData["2"] || [];
    const hasSubjects = sem1Subjects.length > 0 || sem2Subjects.length > 0;

    useEffect(() => {
        if (sem1Subjects.length > 0) {
            setSelectedSubject(sem1Subjects[0]);
            dispatch(fetchAssignmentsByYearAndSubject({ year, subject: sem1Subjects[0] }));
        } else if (sem2Subjects.length > 0) {
            setSelectedSubject(sem2Subjects[0]);
            dispatch(fetchAssignmentsByYearAndSubject({ year, subject: sem2Subjects[0] }));
        } else {
            setSelectedSubject(null);
            dispatch(clearAssignments());
        }
    }, [year, dispatch]);

    const handleSubjectClick = (subj) => {
        setSelectedSubject(subj);
        dispatch(fetchAssignmentsByYearAndSubject({ year, subject: subj }));
    };


    const currentAssignments = selectedSubject ? (assignmentsBySubject[selectedSubject] || []) : [];
    const numYear = Number(year);
    const filteredAssignments = currentAssignments.filter((a) => a.year === numYear);

    const yearLabels = { 1: "First Year", 2: "Second Year", 3: "Third Year", 4: "Fourth Year" };
    const displayYear = yearLabels[year] || `Year ${year}`;

    const trail = useTrail(filteredAssignments.length, {
        from: { opacity: 0, y: 30, scale: 0.95 },
        to:   { opacity: 1, y: 0,  scale: 1 },
        config: { mass: 1, tension: 280, friction: 24 },
        reset: true,
    });

    return (
        <div className="w-full flex flex-col md:flex-row gap-8 min-h-[calc(100vh-120px)]">
            {/* ── Sidebar ── */}
            <aside className="w-full md:w-72 flex-shrink-0">
                <div className="bg-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/10 p-5 sticky top-28 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500 opacity-50" />
                    
                    <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-6 px-2 flex items-center gap-2">
                        <FiBook className="w-3 h-3" />
                        {displayYear} Subjects
                    </h3>

                    {!hasSubjects ? (
                        <div className="text-center py-10">
                            <FiInbox className="w-8 h-8 mx-auto text-slate-700 mb-2" />
                            <p className="text-xs text-slate-500 italic">Curriculum not found</p>
                        </div>
                    ) : (
                        <div ref={listRef} className="space-y-6">
                            {[{ label: "Semester 1", subjects: sem1Subjects }, { label: "Semester 2", subjects: sem2Subjects }]
                                .filter(({ subjects }) => subjects.length > 0)
                                .map(({ label, subjects }) => (
                                    <div key={label} className="space-y-3">
                                        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 opacity-60 italic">{label}</h4>
                                        <nav className="space-y-1">
                                            {subjects.map((subj) => {
                                                const isSelected = selectedSubject === subj;
                                                return (
                                                    <motion.button
                                                        key={subj}
                                                        onClick={() => handleSubjectClick(subj)}
                                                        whileHover={{ x: isSelected ? 0 : 4 }}
                                                        whileTap={{ scale: 0.97 }}
                                                        className={`w-full text-left px-4 py-3 rounded-2xl text-sm transition-all duration-300 font-bold flex justify-between items-center group ${
                                                            isSelected
                                                                ? "bg-gradient-to-br from-indigo-600 to-violet-700 text-white shadow-xl shadow-indigo-500/30 border border-white/10"
                                                                : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
                                                        }`}
                                                    >
                                                        <span className="truncate">{subj}</span>
                                                        {isSelected && (
                                                            <FiChevronRight className="w-4 h-4 text-white/70" />
                                                        )}
                                                    </motion.button>
                                                );
                                            })}
                                        </nav>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>
            </aside>

            {/* ── Main Content ── */}
            <div className="flex-1 space-y-8">
                <header className="relative p-8 rounded-[2rem] bg-indigo-500/5 border border-white/5 backdrop-blur-md overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl" />
                    <div className="relative z-10">
                        <h2 className="text-3xl font-black text-white tracking-tight sm:text-4xl flex items-center gap-4">
                            {selectedSubject || displayYear}
                        </h2>
                        <p className="text-slate-400 mt-2 max-w-lg font-medium leading-relaxed">
                            Access high-quality coursework material and track upcoming deadlines for your selected subject.
                        </p>
                    </div>
                </header>

                {/* Loading states */}
                {loading && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
                    </div>
                )}

                {error && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-3xl backdrop-blur-md font-bold"
                    >
                        ⚠️ Error: {error}
                    </motion.div>
                )}

                {/* Empty State */}
                {!loading && !error && selectedSubject && filteredAssignments.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center py-24 bg-white/5 rounded-[2.5rem] border border-dashed border-white/10 backdrop-blur-xl"
                    >
                        <div className="w-20 h-20 bg-slate-800/50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
                             <FiInbox className="w-10 h-10 text-slate-500" />
                        </div>
                        <h3 className="text-xl font-black text-white">No Assignments Found</h3>
                        <p className="text-slate-500 mt-2 max-w-xs mx-auto">Instructors haven't uploaded any content for {selectedSubject} yet.</p>
                    </motion.div>
                )}

                {/* Assignment cards grid */}
                {!loading && !error && filteredAssignments.length > 0 && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trail.map((style, i) => (
                            <animated.div key={filteredAssignments[i].assignmentId || filteredAssignments[i].id} style={style}>
                                <AssignmentCard assignment={filteredAssignments[i]} />
                            </animated.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
