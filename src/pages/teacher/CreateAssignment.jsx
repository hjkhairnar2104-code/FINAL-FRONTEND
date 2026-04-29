import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createAssignment, createAssignmentWithPdf } from "../../store/assignmentSlice";
import { useNavigate } from "react-router-dom";
import { 
    FiPlus, 
    FiType, 
    FiBookOpen, 
    FiCalendar, 
    FiLayers, 
    FiClock, 
    FiUploadCloud, 
    FiFile, 
    FiCheckCircle, 
    FiAlertCircle,
    FiArrowLeft,
    FiEdit3,
    FiStar
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import CustomSelect from "../../components/CustomSelect";
import CustomDatePicker from "../../components/CustomDatePicker";
import RippleButton from "../../components/RippleButton";

export default function CreateAssignment() {
    const [formData, setFormData] = useState({
        title: "",
        subject: "",
        year: "",
        semester: "",
        deadline: "",
        scheduledDate: "",
        description: "",
    });
    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error } = useSelector((state) => state.assignment);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "year" || name === "semester") {
            setFormData({ ...formData, [name]: value, subject: "" });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            if (file) {
                const data = new FormData();
                Object.keys(formData).forEach((key) => {
                    if (formData[key] !== null && formData[key] !== "") {
                        data.append(key, formData[key]);
                    }
                });
                data.append("pdf", file);
                await dispatch(createAssignmentWithPdf(data)).unwrap();
            } else {
                await dispatch(createAssignment(formData)).unwrap();
            }
            navigate("/teacher/assignments");
        } catch (err) {
            console.error("Failed to create assignment:", err);
        }
    };

    const yearOptions = [
        { value: "1", label: "Year 1" },
        { value: "2", label: "Year 2" },
        { value: "3", label: "Year 3" },
        { value: "4", label: "Year 4" },
    ];

    const semOptions = [
        { value: "1", label: "Semester 1" },
        { value: "2", label: "Semester 2" },
    ];

    const SUBJECT_MAPPING = {
        "1": {
            "1": ["Coos", "C", "Python"],
            "2": ["Matlab", "Datascience"]
        },
        "2": {
            "1": ["Dsa", "Java", "Cep", "R"],
            "2": ["Dbms", "Adsl", "Fsdl"]
        }
    };

    const getSubjectOptions = () => {
        const year = formData.year;
        const sem = formData.semester;
        if (year && sem && SUBJECT_MAPPING[year] && SUBJECT_MAPPING[year][sem]) {
            return SUBJECT_MAPPING[year][sem].map(s => ({ value: s, label: s }));
        }
        return [];
    };

    return (
        <div className="min-h-screen relative overflow-hidden bg-[#060613] dot-bg-overlay pb-20">
            
            {/* Ambient Background Elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 -left-20 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative z-10 max-w-5xl mx-auto px-6 pt-12 pb-24">
                
                {/* Back Button & Navigation */}
                <motion.button 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-12 group"
                >
                    <div className="w-10 h-10 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center group-hover:bg-white/10 group-hover:border-white/20 transition-all">
                        <FiArrowLeft className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-black uppercase tracking-widest">Back to Dashboard</span>
                </motion.button>

                {/* Header Title Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">
                             <FiEdit3 className="w-3 h-3" />
                             Workshop Area
                        </div>
                        <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tighter leading-[0.9]">
                            Create New <br/>
                            <span className="text-gradient-premium">Assignment</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-6 pb-2">
                        <div className="text-right hidden sm:block">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-tight">Current Session</p>
                            <p className="text-white font-black">March 2026</p>
                        </div>
                        <div className="w-12 h-12 rounded-[1.25rem] bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                             <FiStar className="w-6 h-6 animate-pulse" />
                        </div>
                    </div>
                </div>

                {/* Main Form Area */}
                <motion.form 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.6 }}
                    onSubmit={handleSubmit} 
                    className="glass-card-premium rounded-[3.5rem] p-8 sm:p-14 relative"
                >
                     <div className="glass-reflection-overlay opacity-20" />
                     <div className="shimmer-premium absolute inset-0 opacity-10 pointer-events-none" />

                    <div className="space-y-12 relative z-10">
                        {/* Section 1: Identity */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                            <div className="space-y-4 group">
                                <label className="flex items-center gap-3 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                    <FiType className="w-4 h-4" /> 
                                    Subject Title
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="e.g. Advanced AI Models"
                                        value={formData.title}
                                        onChange={handleChange}
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 px-6 text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-bold text-lg"
                                        required
                                    />
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 text-indigo-500/40 group-focus-within:text-indigo-500 transition-colors">
                                        <FiType className="w-5 h-5" />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 group">
                                <label className="flex items-center gap-2 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                    <FiBookOpen className="w-4 h-4" /> 
                                    Subject Selection
                                </label>
                                
                                {getSubjectOptions().length > 0 ? (
                                    <CustomSelect
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        options={getSubjectOptions()}
                                        placeholder={!formData.year || !formData.semester ? "Select Year & Term first" : "Select Subject"}
                                        disabled={!formData.year || !formData.semester}
                                    />
                                ) : (
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="subject"
                                            placeholder={!formData.year || !formData.semester ? "Select Year & Term first" : "Enter Subject Name"}
                                            value={formData.subject}
                                            onChange={handleChange}
                                            disabled={!formData.year || !formData.semester}
                                            className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 px-6 text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-bold text-lg"
                                            required
                                        />
                                        <div className="absolute right-6 top-1/2 -translate-y-1/2 text-indigo-500/40 group-focus-within:text-indigo-500 transition-colors">
                                            <FiBookOpen className="w-5 h-5" />
                                        </div>
                                    </div>
                                )}

                                {(!formData.year || !formData.semester) ? (
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest ml-4 transition-all opacity-60">
                                        * Subject selection is locked until Year & Term are set
                                    </p>
                                ) : getSubjectOptions().length > 0 ? (
                                    <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest ml-4 transition-all opacity-60">
                                        * Using standard curriculum for {yearOptions.find(o => o.value === formData.year)?.label}
                                    </p>
                                ) : (
                                    <p className="text-[9px] text-amber-500 font-bold uppercase tracking-widest ml-4 transition-all opacity-60">
                                        * Manual entry enabled for advanced years
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Timing & Classification */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                    <FiLayers className="w-4 h-4" /> Academic Year
                                </label>
                                <CustomSelect
                                    name="year"
                                    value={formData.year}
                                    onChange={handleChange}
                                    options={yearOptions}
                                    placeholder="Select Year"
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                    <FiClock className="w-4 h-4" /> Term/Semester
                                </label>
                                <CustomSelect
                                    name="semester"
                                    value={formData.semester}
                                    onChange={handleChange}
                                    options={semOptions}
                                    placeholder="Select Term"
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                    <FiCalendar className="w-4 h-4" /> Submission Deadline
                                </label>
                                <CustomDatePicker
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    placeholder="Pick Final Date"
                                />
                            </div>

                            {/* Scheduled Publication (Optional) */}
                            <div className="space-y-4 md:col-span-3">
                                <div className="p-6 rounded-[2.5rem] bg-indigo-500/5 border border-indigo-500/10 flex flex-col md:flex-row md:items-center justify-between gap-6 pointer-events-auto">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 flex-shrink-0">
                                            <FiClock className="w-6 h-6 text-indigo-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-black text-sm uppercase tracking-tight">Schedule Assignment</h4>
                                            <p className="text-slate-500 text-xs font-medium leading-relaxed max-w-sm">
                                                {formData.scheduledDate 
                                                  ? `Scheduled for: ${new Date(formData.scheduledDate).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' })}`
                                                  : "By default, assignments publish immediately. Set a date to delay visibility until a specific time."}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="w-full md:w-64">
                                        <CustomDatePicker
                                            name="scheduledDate"
                                            value={formData.scheduledDate}
                                            onChange={handleChange}
                                            placeholder="Pick Launch Date"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Detailed Description */}
                        <div className="space-y-4 group">
                             <label className="flex items-center gap-2 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                <FiEdit3 className="w-4 h-4" /> Objectives & Guidelines
                            </label>
                            <textarea
                                name="description"
                                placeholder="Clearly define the assignment objectives, deliverables, and any special instructions for the students..."
                                value={formData.description}
                                onChange={handleChange}
                                rows="5"
                                className="w-full bg-white/[0.03] border border-white/10 rounded-[2rem] py-6 px-8 text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-medium text-lg leading-relaxed shadow-inner"
                            />
                        </div>

                        {/* Section 4: Document Upload */}
                        <div className="space-y-6">
                            <label className="flex items-center gap-2 text-indigo-300 font-black text-[10px] uppercase tracking-[0.2em] ml-2">
                                <FiUploadCloud className="w-4 h-4" /> Coursework Reference Material (PDF)
                            </label>
                            
                            <div 
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                className={`relative group/upload h-64 border-2 border-dashed rounded-[3rem] flex flex-col items-center justify-center transition-all duration-500 overflow-hidden ${
                                    dragActive 
                                        ? "bg-indigo-500/20 border-indigo-400" 
                                        : "bg-white/[0.02] border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.04]"
                                } shadow-inner`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5 pointer-events-none" />
                                
                                <input
                                    type="file"
                                    accept="application/pdf"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                    id="pdf-upload"
                                />

                                <AnimatePresence mode="wait">
                                    {!file ? (
                                        <motion.div 
                                            key="empty"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="text-center space-y-4 pointer-events-none"
                                        >
                                            <div className="w-20 h-20 bg-indigo-500/10 rounded-[1.75rem] flex items-center justify-center mx-auto border border-indigo-500/20 group-hover/upload:scale-110 transition-transform duration-500 shadow-xl">
                                                <FiUploadCloud className="w-10 h-10 text-indigo-400" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-white font-black">Drop files here or click to browse</p>
                                                <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Support: PDF (Max 10MB)</p>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div 
                                            key="filled"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="w-full px-12 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-5 p-8 rounded-[2.5rem] bg-emerald-500/10 border border-emerald-500/20 relative">
                                                <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                                                    <FiFile className="w-8 h-8 text-emerald-400" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-white font-black truncate max-w-xs">{file.name}</p>
                                                    <p className="text-emerald-400 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-1">
                                                        <FiCheckCircle className="w-3 h-3" /> Ready for deployment
                                                    </p>
                                                </div>
                                                <button 
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                                    className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 transition-colors"
                                                >
                                                    Clear Case
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Error Notifications */}
                        <AnimatePresence>
                            {error && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-6 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center gap-5 text-red-400 backdrop-blur-md"
                                >
                                    <FiAlertCircle className="w-6 h-6 flex-shrink-0" />
                                    <p className="font-bold text-sm tracking-tight">{error}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submit Button */}
                        <div className="pt-8">
                            <RippleButton 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-700 text-white font-black py-6 rounded-[2rem] text-lg uppercase tracking-[0.1em] shadow-[0_20px_50px_rgba(99,102,241,0.4)] hover:shadow-[0_25px_60px_rgba(99,102,241,0.6)] hover:-translate-y-1.5 active:translate-y-0 transition-all duration-500 flex items-center justify-center gap-4 group disabled:opacity-50 disabled:translate-y-0 relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out pointer-events-none" />
                                {loading ? (
                                    <>
                                        <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                                        <span>Deploying Coursework...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiPlus className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
                                        <span>Publish Assignment</span>
                                    </>
                                )}
                            </RippleButton>
                        </div>
                    </div>
                </motion.form>
            </div>
        </div>
    );
}