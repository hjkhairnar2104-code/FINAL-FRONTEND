import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CustomSelect({ 
  value, 
  onChange, 
  options, 
  name,
  placeholder = "Select option...", 
  label,
  disabled = false 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  const handleSelect = (option) => {
    if (disabled) return;
    onChange({ target: { name, value: option.value } });
    setIsOpen(false);
  };

  return (
    <div className="space-y-2 w-full" ref={containerRef}>
      {label && (
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1 block">
          {label}
        </label>
      )}
      
      <div className="relative">
        <motion.button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          whileTap={!disabled ? { scale: 0.98 } : {}}
          className={`
            w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-sm transition-all duration-300 backdrop-blur-xl
            ${disabled ? "opacity-50 cursor-not-allowed bg-white/5 border-white/5" : "cursor-pointer"}
            ${isOpen 
              ? "border-indigo-500/50 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.15)]" 
              : "border-white/10 bg-white/5 hover:bg-white/8 hover:border-white/20 shadow-lg shadow-black/20"
            }
          `}
        >
          <span className={`truncate font-medium ${selectedOption ? "text-white" : "text-slate-500"}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <motion.svg
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className={`w-5 h-5 transition-colors ${isOpen ? "text-indigo-400" : "text-slate-500"}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </motion.svg>
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="absolute z-[100] mt-3 w-full rounded-2xl border border-white/10 bg-[#0d0d1a]/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden p-1.5"
            >
              <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-1">
                {options.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-slate-500 italic text-center">
                    No options available
                  </div>
                ) : (
                  options.map((option) => {
                    const isSelected = option.value === value;
                    return (
                      <motion.button
                        key={option.value}
                        type="button"
                        whileHover={{ x: 4 }}
                        onClick={() => handleSelect(option)}
                        className={`
                          w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm transition-all duration-200
                          ${isSelected 
                            ? "bg-indigo-600/20 text-indigo-300 font-bold border border-indigo-500/20 shadow-inner" 
                            : "text-slate-300 hover:bg-white/5 hover:text-white border border-transparent"
                          }
                        `}
                      >
                        <span className="flex-1 text-left">{option.label}</span>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]"
                          />
                        )}
                      </motion.button>
                    );
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
