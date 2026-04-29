import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

export default function PrivateRoute({ children, role }) {
  const location = useLocation();

  const { user, loading, isInitialized } = useSelector(
    (state) => state.auth
  );

  const userRole = user?.role;

  // 1️⃣ Wait until initialization is complete
  if (loading || !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050510]">
         <div className="animate-spin h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  // 2️⃣ Not logged in → go to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3️⃣ Profile incomplete redirection
  // If user profile is not complete AND they're not already heading to /profile, redirect them.
  if (user.profileComplete === false && location.pathname !== "/profile") {
    return <Navigate to="/profile" replace />;
  }

  // 4️⃣ Role mismatch → unauthorized
  if (role && userRole !== role) {
    return <Navigate to="/login" replace />;
  }

  // 5️⃣ Authorized
  return children;
}