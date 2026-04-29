import { useState, useRef, useEffect } from "react";
import { 
    FiChevronLeft, 
    FiChevronRight, 
    FiCalendar, 
    FiX,
    FiClock
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

export default function CustomDatePicker({ value, onChange, name, placeholder = "Select Date" }) {
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const containerRef = useRef(null);

    // Initial value handling
    const selectedDate = value ? new Date(value) : null;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const handleDateSelect = (day) => {
        const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
        const formattedDate = date.toISOString().split("T")[0];
        onChange({ target: { name, value: formattedDate } });
        setIsOpen(false);
    };

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
    };

    const prevMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
    };

    const renderCalendar = () => {
        const totalDays = daysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
        const startDay = firstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());
        const days = [];

        // Padding for first week
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-10 w-10" />);
        }

        // Days of month
        for (let i = 1; i <= totalDays; i++) {
            const isSelected = selectedDate && 
                selectedDate.getDate() === i && 
                selectedDate.getMonth() === currentMonth.getMonth() && 
                selectedDate.getFullYear() === currentMonth.getFullYear();
            
            const isToday = new Date().toDateString() === 
                new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i).toDateString();

            days.push(
                <motion.button
                    key={i}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDateSelect(i)}
                    type="button"
                    className={`h-10 w-10 rounded-xl text-sm font-bold flex items-center justify-center transition-all ${
                        isSelected 
                        ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/40" 
                        : isToday 
                            ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                >
                    {i}
                </motion.button>
            );
        }

        return days;
    };

    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 px-6 text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-bold text-lg flex items-center justify-between group"
            >
                <span className={!value ? "text-slate-600" : ""}>
                    {value ? new Date(value).toLocaleDateString("en-GB", { day: '2-digit', month: 'short', year: 'numeric' }) : placeholder}
                </span>
                <FiCalendar className={`w-5 h-5 transition-colors ${isOpen ? "text-indigo-400" : "text-slate-600 group-hover:text-indigo-400/60"}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.95 }}
                        className="absolute top-full left-0 mt-2 z-[9999] w-[320px] bg-[#0c0c1b] border border-white/10 rounded-[2rem] p-6 shadow-2xl backdrop-blur-2xl overflow-hidden"
                    >
                        {/* Header Glow */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

                        <div className="relative z-10 space-y-6">
                            {/* Month/Year Navigation */}
                            <div className="flex items-center justify-between pb-2">
                                <h4 className="text-white font-black uppercase tracking-widest text-xs flex items-center gap-2">
                                    <FiClock className="text-indigo-500" />
                                    {months[currentMonth.getMonth()]}, {currentMonth.getFullYear()}
                                </h4>
                                <div className="flex gap-1">
                                    <button onClick={prevMonth} type="button" className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-all">
                                        <FiChevronLeft />
                                    </button>
                                    <button onClick={nextMonth} type="button" className="p-2 hover:bg-white/5 rounded-xl text-slate-400 transition-all">
                                        <FiChevronRight />
                                    </button>
                                </div>
                            </div>

                            {/* Week days labels */}
                            <div className="grid grid-cols-7 gap-1">
                                {weekDays.map(d => (
                                    <div key={d} className="text-[10px] font-black text-slate-600 text-center uppercase tracking-widest py-1">
                                        {d}
                                    </div>
                                ))}
                            </div>

                            {/* Calendar Days */}
                            <div className="grid grid-cols-7 gap-1">
                                {renderCalendar()}
                            </div>

                            {/* Actions */}
                            <div className="pt-4 border-t border-white/5 flex gap-2">
                                <button 
                                    onClick={() => {
                                        const now = new Date().toISOString().split("T")[0];
                                        onChange({ target: { name, value: now } });
                                        setIsOpen(false);
                                    }}
                                    type="button"
                                    className="flex-1 py-3 px-2 rounded-xl bg-white/[0.03] border border-white/10 text-[10px] font-black uppercase text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400 transition-all tracking-widest"
                                >
                                    Today
                                </button>
                                <button 
                                    onClick={() => {
                                        onChange({ target: { name, value: "" } });
                                        setIsOpen(false);
                                    }}
                                    type="button"
                                    className="flex-1 py-3 px-2 rounded-xl bg-white/[0.03] border border-white/10 text-[10px] font-black uppercase text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all tracking-widest flex items-center justify-center gap-1"
                                >
                                    <FiX className="w-3 h-3" /> Clear
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
