import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { leaveApi } from '../api/leaveApi';

const NotificationToast = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await leaveApi.getNotifications();
        if (res.data && res.data.length) {
          setNotifications((prev) => [...prev, ...res.data]);
          setTimeout(() => setNotifications((prev) => prev.slice(res.data.length)), 5000);
        }
      } catch (err) {}
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {notifications.map((msg, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: 50, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 50 }}
          className="fixed bottom-4 right-4 z-50 bg-gray-900/90 backdrop-blur-md border border-indigo-500/30 text-white px-5 py-3 rounded-xl shadow-2xl"
        >
          {msg}
        </motion.div>
      ))}
    </AnimatePresence>
  );
};

export default NotificationToast;