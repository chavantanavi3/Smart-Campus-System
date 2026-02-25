import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import PrivateRoute from "./components/common/PrivateRoute";
import Layout from "./components/layout/Layout";

// Public Pages
import Homepage from "./pages/Homepage";
import Features from './pages/Features';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Profile from "./pages/Profile";

// Super Admin Pages
import SuperAdminDashboard from "./pages/superAdmin/Dashboard";
import CollegeAdmins from "./pages/superAdmin/CollegeAdmins";
import AllColleges from "./pages/superAdmin/AllColleges";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminStudents from "./pages/admin/Students";
import AdminTeachers from "./pages/admin/Teachers";
import AdminClasses from "./pages/admin/Classes";
import AdminNotices from "./pages/admin/Notices";
import AdminEvents from "./pages/admin/Events";
import AdminMessMenu from "./pages/admin/MessMenu";
import AdminSOSAlerts from "./pages/admin/SOSAlerts";
import AdminPayments from "./pages/admin/Payments";
import AdminFeedback from "./pages/admin/Feedback";
import AdminPolls from "./pages/admin/Polls";
import AdminParents from "./pages/admin/Parents";

// Teacher Pages
import TeacherDashboard from "./pages/teacher/Dashboard";
import TeacherClasses from "./pages/teacher/Classes";
import TeacherAttendance from "./pages/teacher/Attendance";
import TeacherAssignments from "./pages/teacher/Assignments";
import TeacherLeaveRequest from "./pages/teacher/LeaveRequest";

// Student Pages
import StudentDashboard from "./pages/student/Dashboard";
import StudentAttendance from "./pages/student/Attendance";
import StudentAssignments from "./pages/student/Assignments";
import StudentMarks from "./pages/student/Marks";
import StudentEvents from "./pages/student/Events";
import StudentMess from "./pages/student/Mess";
import StudentPayments from "./pages/student/Payments";
import StudentGamification from "./pages/student/Gamification";

// Parent Pages
import ParentDashboard from "./pages/parent/Dashboard";
import ParentChildAttendance from "./pages/parent/ChildAttendance";
import ParentChildMarks from "./pages/parent/ChildMarks";
import ParentChildAssignments from "./pages/parent/ChildAssignments";
import ParentChildFees from "./pages/parent/ChildFees";
import ParentFeedback from "./pages/parent/Feedback";

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* Public Routes */}
            <Route index element={<Homepage />} />
            <Route path="features" element={<Features />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password/:token" element={<ResetPassword />} />

            {/* Protected Routes */}
            <Route
              path="profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />
            {/* ===== SUPER ADMIN ROUTES ===== */}
            {/* Only users with role 'super_admin' can access these */}
            <Route
              path="super-admin"
              element={
                <PrivateRoute allowedRoles={["super_admin"]}>
                  <SuperAdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="super-admin/college-admins"
              element={
                <PrivateRoute allowedRoles={["super_admin"]}>
                  <CollegeAdmins />
                </PrivateRoute>
              }
            />
            <Route
              path="super-admin/colleges"
              element={
                <PrivateRoute allowedRoles={["super_admin"]}>
                  <AllColleges />
                </PrivateRoute>
              }
            />

            {/* ===== ADMIN ROUTES ===== */}
            {/* Both 'admin' and 'super_admin' can access admin routes */}
            <Route
              path="admin"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/students"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminStudents />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/teachers"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminTeachers />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/classes"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminClasses />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/notices"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminNotices />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/events"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminEvents />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/mess-menu"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminMessMenu />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/sos-alerts"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminSOSAlerts />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/payments"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminPayments />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/feedback"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminFeedback />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/polls"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminPolls />
                </PrivateRoute>
              }
            />
            <Route
              path="admin/parents"
              element={
                <PrivateRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminParents />
                </PrivateRoute>
              }
            />

            {/* ===== TEACHER ROUTES ===== */}
            <Route
              path="teacher"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="teacher/classes"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherClasses />
                </PrivateRoute>
              }
            />
            <Route
              path="teacher/attendance"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="teacher/assignments"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherAssignments />
                </PrivateRoute>
              }
            />
            <Route
              path="teacher/leave"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherLeaveRequest />
                </PrivateRoute>
              }
            />

            {/* ===== STUDENT ROUTES ===== */}
            <Route
              path="student"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="student/attendance"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="student/assignments"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentAssignments />
                </PrivateRoute>
              }
            />
            <Route
              path="student/marks"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentMarks />
                </PrivateRoute>
              }
            />
            <Route
              path="student/events"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentEvents />
                </PrivateRoute>
              }
            />
            <Route
              path="student/mess"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentMess />
                </PrivateRoute>
              }
            />
            <Route
              path="student/payments"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentPayments />
                </PrivateRoute>
              }
            />
            <Route
              path="student/gamification"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentGamification />
                </PrivateRoute>
              }
            />

            {/* ===== PARENT ROUTES ===== */}
            <Route
              path="parent"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="parent/attendance/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="parent/marks/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildMarks />
                </PrivateRoute>
              }
            />
            <Route
              path="parent/assignments/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildAssignments />
                </PrivateRoute>
              }
            />
            <Route
              path="parent/fees/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildFees />
                </PrivateRoute>
              }
            />
            <Route
              path="parent/feedback"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentFeedback />
                </PrivateRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Route>
        </Routes>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
