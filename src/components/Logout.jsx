import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import { motion } from "framer-motion";
import { FiLogOut } from "react-icons/fi";

export default function Logout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05, backgroundColor: "rgba(239, 68, 68, 0.12)" }}
      whileTap={{ scale: 0.95 }}
      onClick={handleLogout}
      className="relative flex items-center gap-2 px-4 py-2 rounded-2xl bg-red-500/5 border border-red-500/20 text-red-500 font-bold backdrop-blur-xl transition-all duration-300 shadow-[0_0_20px_rgba(239,68,68,0.06)] hover:shadow-[0_0_30px_rgba(239,68,68,0.18)] hover:border-red-500/40 group overflow-hidden shrink-0"
    >
      <FiLogOut className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      <span className="relative z-10 text-sm tracking-tight uppercase">Logout</span>
      
      {/* Decorative radial glow on hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-red-500/0 via-red-500/0 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.button>
  );
}