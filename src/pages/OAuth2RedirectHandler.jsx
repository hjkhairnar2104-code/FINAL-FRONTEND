import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { getCurrentUser } from "../store/authSlice";

export default function OAuth2RedirectHandler() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      // ✅ Save token
      localStorage.setItem("token", token);
      
      // ✅ Fetch user and redirect based on role
      dispatch(getCurrentUser()).unwrap()
        .then((user) => {
          // If profile is NOT complete, take them to profile page first
          if (user.profileComplete === false) {
            navigate("/profile");
            return;
          }

          if (user.role === "ROLE_TEACHER") {
            navigate("/teacher");
          } else {
            navigate("/student");
          }
        })
        .catch(() => {
          navigate("/login?error=auth_failed");
        });
    } else {
      navigate("/login?error=no_token");
    }
  }, [searchParams, navigate, dispatch]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-white">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20"></div>
        <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
      <p className="text-slate-400 font-medium animate-pulse">Completing authentication...</p>
    </div>
  );
}
