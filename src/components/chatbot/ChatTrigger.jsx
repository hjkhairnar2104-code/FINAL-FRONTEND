import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BsRobot } from "react-icons/bs";

export default function ChatTrigger({ isOpen, onClick }) {
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0, opacity: 0, rotate: 20 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          onClick={onClick}
          className="fixed bottom-8 right-8 z-[999] p-5 bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white rounded-[2rem] shadow-[0_20px_50px_rgba(79,70,229,0.3)] border border-white/20 group overflow-hidden"
        >
          {/* Subtle Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          
          <div className="relative">
            <BsRobot className="w-9 h-9" />
            
            {/* Online Indicator */}
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-4 border-[#0A0C10] rounded-full"></span>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
