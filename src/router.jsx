// frontend/src/router.jsx
import { createBrowserRouter, Navigate } from "react-router-dom";

import App from "./App";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import OAuth2RedirectHandler from "./pages/OAuth2RedirectHandler";
import Profile from "./pages/Profile";

import AssignmentList from "./pages/student/AssignmentList";
import AssignmentsByYear from "./pages/student/AssignmentsByYear";
import CreateAssignment from "./pages/teacher/CreateAssignment";
import PrivateRoute from "./components/PrivateRoute";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";

import LeaveRequestForm from "./pages/student/LeaveRequestForm";
import MyLeaveRequests from "./pages/student/MyLeaveRequests";
import StudentCalendar from "./pages/student/StudentCalendar";
import TeacherLeaveRequests from "./pages/teacher/TeacherLeaveRequests";
// ✅ NEW import
import ApprovedLeaveList from "./pages/teacher/ApprovedLeaveList";
import ResumeBuilder from "./pages/student/ResumeBuilder";
import DSASheet from "./pages/student/DSASheet";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "signup", element: <Signup /> },
      { path: "oauth2/redirect", element: <OAuth2RedirectHandler /> },

      // ===== STUDENT =====
      {
        path: "student",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <Navigate to="/student/assignments" replace />
          </PrivateRoute>
        ),
      },
      {
        path: "student/assignments",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <AssignmentList />
          </PrivateRoute>
        ),
      },
      {
        path: "student/leave/new",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <LeaveRequestForm />
          </PrivateRoute>
        ),
      },
      {
        path: "student/leave/my-requests",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <MyLeaveRequests />
          </PrivateRoute>
        ),
      },
      {
        path: "student/calendar",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <StudentCalendar />
          </PrivateRoute>
        ),
      },
      {
        path: "student/resume-builder",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <ResumeBuilder />
          </PrivateRoute>
        ),
      },
      {
        path: "student/dsa-sheet",
        element: (
          <PrivateRoute role="ROLE_STUDENT">
            <DSASheet />
          </PrivateRoute>
        ),
      },

      // ===== TEACHER =====
      {
        path: "teacher",
        element: (
          <PrivateRoute role="ROLE_TEACHER">
            <Navigate to="/teacher/create-assignment" replace />
          </PrivateRoute>
        ),
      },
      {
        path: "teacher/create-assignment",
        element: (
          <PrivateRoute role="ROLE_TEACHER">
            <CreateAssignment />
          </PrivateRoute>
        ),
      },
      {
        path: "teacher/assignments",
        element: (
          <PrivateRoute role="ROLE_TEACHER">
            <TeacherAssignments />
          </PrivateRoute>
        ),
      },
      {
        path: "teacher/leave-requests",
        element: (
          <PrivateRoute role="ROLE_TEACHER">
            <TeacherLeaveRequests />
          </PrivateRoute>
        ),
      },
      // ✅ NEW approved leaves route
      {
        path: "teacher/approved-leaves",
        element: (
          <PrivateRoute role="ROLE_TEACHER">
            <ApprovedLeaveList />
          </PrivateRoute>
        ),
      },

      // ===== OTHER ROUTES =====
      { path: "aboutus", element: <AboutUs /> },
      { path: "contactus", element: <ContactUs /> },
      {
        path: "courseyear/:year",
        element: (
          <div className="w-full max-w-7xl mx-auto px-4 py-8">
            <AssignmentsByYear />
          </div>
        ),
      },
      { path: "profile", element: <PrivateRoute><Profile /></PrivateRoute> },
      { path: "*", element: <Navigate to="/login" /> },
    ],
  },
]);