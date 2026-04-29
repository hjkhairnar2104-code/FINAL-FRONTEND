import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AnimatedBackground from "./components/AnimatedBackground";
import ScrollProgressBar from "./components/ScrollProgressBar";
import Chatbot from "./components/chatbot/index.jsx";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { getCurrentUser } from "./store/authSlice";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      dispatch(getCurrentUser());
    }
  }, [dispatch]);

  return (
    <>
      <AnimatedBackground />
      <div className="flex min-h-screen flex-col relative z-10">
        <Navbar />
        {/* Page content fades in on every navigation */}
        <motion.main
          key={window.location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 bg-transparent pt-20"
        >
          <Outlet />
        </motion.main>

        <Footer />
        <Chatbot key="v1.0.2_pro" />
      </div>
    </>
  );
}

export default App;
