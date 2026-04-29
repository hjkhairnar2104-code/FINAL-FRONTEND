import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { updateProfile, getCurrentUser } from "../store/authSlice";
import RippleButton from "../components/RippleButton";
import CustomSelect from "../components/CustomSelect";

const YEAR_OPTIONS = [
  { value: "1", label: "First Year" },
  { value: "2", label: "Second Year" },
  { value: "3", label: "Third Year" },
  { value: "4", label: "Final Year" },
];

const SEMESTER_OPTIONS = [
  { value: "1", label: "Semester 1" },
  { value: "2", label: "Semester 2" },
];

const GlowInput = ({ ...props }) => (
  <motion.input
    whileFocus={{ boxShadow: "0 0 0 2px rgba(99,102,241,0.5)" }}
    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-white/10 transition-all duration-300 backdrop-blur-md"
    {...props}
  />
);

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: "",
    year: "",
    semester: "",
  });

  useEffect(() => {
    if (!user) {
      dispatch(getCurrentUser());
    } else {
      setForm({
        name: user.name || "",
        year: user.year ? user.year.toString() : "",
        semester: user.semester ? user.semester.toString() : "",
      });
    }
  }, [user, dispatch]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        year: form.year ? parseInt(form.year, 10) : null,
        semester: form.semester ? parseInt(form.semester, 10) : null,
      };
      
      await dispatch(updateProfile(payload)).unwrap();
      alert("Profile completed successfully!");
      
      if (user?.role === "ROLE_TEACHER" || payload.role === "ROLE_TEACHER") {
        navigate("/teacher");
      } else {
        navigate("/student/assignments");
      }
    } catch (err) {
      alert(err || "Failed to update profile");
    }
  };

  if (!user && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-12 bg-transparent">
      <div className="w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            {user?.name ? "Update Your Profile" : "Complete Your Profile"}
          </h2>
          <p className="text-slate-400 mt-2">
            {user?.name ? "Manage your account details and preferences." : "Please provide some additional details to unlock all features."}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-2xl p-8 sm:p-12 relative"
        >
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-violet-600/20 rounded-full blur-3xl"></div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name — full width */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <GlowInput
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                />
              </div>

              {/* Student-only: Year & Semester */}
              {user?.role !== "ROLE_TEACHER" && (
                <>
                  <div className="space-y-2">
                    <CustomSelect
                      label="Current Year"
                      name="year"
                      value={form.year}
                      onChange={handleChange}
                      options={YEAR_OPTIONS}
                      placeholder="Select Year"
                    />
                  </div>

                  <div className="space-y-2">
                    <CustomSelect
                      label="Current Semester"
                      name="semester"
                      value={form.semester}
                      onChange={handleChange}
                      options={SEMESTER_OPTIONS}
                      placeholder="Select Semester"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="pt-6">
              <RippleButton
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-700 shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-1 transition-all duration-300 disabled:opacity-50"
              >
                {loading ? "Saving Profile..." : "Complete Profile"}
              </RippleButton>
            </div>
            {error && (
              <p className="text-red-400 text-sm text-center font-medium mt-4">{error}</p>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}
