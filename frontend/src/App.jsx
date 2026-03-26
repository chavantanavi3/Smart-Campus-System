import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { useAuth } from './context/AuthContext'
import PrivateRoute from './components/common/PrivateRoute'

import Layout from './components/layout/Layout'
import DashboardLayout from './components/layout/DashboardLayout'
import BlankLayout from './components/layout/BlankLayout'

/* Public Pages */
import Homepage from './pages/Homepage'
import Features from './pages/Features'
import About from './pages/About'
import Contact from './pages/Contact'
import Profile from './pages/Profile'

/* Auth Pages */
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import Onboarding from './pages/onboarding/Onboarding'

/* Admin Pages */
import AdminDashboard from './pages/admin/Dashboard'
import AdminStudents from './pages/admin/Students'
import AdminTeachers from './pages/admin/Teachers'
import AdminClasses from './pages/admin/Classes'
import AdminNotices from './pages/admin/Notices'
import AdminEvents from './pages/admin/Events'
import BranchMessMenu from './pages/branch/MessMenu'
import AdminSOSAlerts from './pages/admin/SOSAlerts'
import AdminPayments from './pages/admin/Payments'
import AdminFeedback from './pages/admin/Feedback'
import AdminPolls from './pages/admin/Polls'
import AdminParents from './pages/admin/Parents'
import AdminAdmins from './pages/admin/Admins'

/* Super Admin Pages */
import SuperAdminDashboard from './pages/superAdmin/Dashboard'
import SuperAdminColleges from './pages/superAdmin/Colleges'
import SuperAdminApprovals from './pages/superAdmin/Approvals'
import SuperAdminSettings from './pages/superAdmin/Settings'
import SuperAdminUsers from './pages/superAdmin/Users'
import SuperAdminAdmins from './pages/superAdmin/Admins'
import SuperAdminProfile from './pages/superAdmin/Profile'

/* Teacher Pages */
import TeacherDashboard from './pages/teacher/Dashboard'
import TeacherClasses from './pages/teacher/Classes'
import TeacherAttendance from './pages/teacher/Attendance'
import TeacherAssignments from './pages/teacher/Assignments'
import TeacherComplaints from './pages/teacher/Complaints'

/* Student Pages */
import StudentDashboard from './pages/student/Dashboard'
import StudentAttendance from './pages/student/Attendance'
import StudentAssignments from './pages/student/Assignments'
import StudentMarks from './pages/student/Marks'
import StudentEvents from './pages/student/Events'
import StudentMess from './pages/student/Mess'
import StudentPayments from './pages/student/Payments'
import StudentGamification from './pages/student/Gamification'
import StudentComplaints from './pages/student/Complaints'

/* Parent Pages */
import ParentDashboard from './pages/parent/Dashboard'
import BranchDashboard from './pages/branch/Dashboard'
import BranchUsers from './pages/branch/Users'
import BranchClasses from './pages/branch/Classes'
import BranchAttendance from './pages/branch/Attendance'
import BranchSubjects from './pages/branch/Subjects'
import BranchInvitations from './pages/branch/Invitations'
import BranchComplaints from './pages/branch/Complaints'
import ParentChildAttendance from './pages/parent/ChildAttendance'
import ParentChildMarks from './pages/parent/ChildMarks'
import ParentChildAssignments from './pages/parent/ChildAssignments'
import ParentChildFees from './pages/parent/ChildFees'

const HomeRoute = () => {
  return <Homepage />
}

function App() {
  console.log("App component is rendering");
  return (
    <LanguageProvider>
      <AuthProvider>
        <Routes>
          {/* Public Layout */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/features" element={<Features />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Auth Layout */}
          <Route element={<BlankLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/onboarding" element={<Onboarding />} />
          </Route>

          {/* Dashboard Layout */}
          <Route element={<DashboardLayout />}>
            {/* Generic Profile Route */}
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/students"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminStudents />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/teachers"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminTeachers />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/classes"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminClasses />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/notices"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminNotices />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/events"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminEvents />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/sos-alerts"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminSOSAlerts />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/payments"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminPayments />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/feedback"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminFeedback />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/polls"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminPolls />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/parents"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminParents />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/admins"
              element={
                <PrivateRoute allowedRoles={["admin", "superadmin"]}>
                  <AdminAdmins />
                </PrivateRoute>
              }
            />

            {/* Super Admin Routes */}
            <Route
              path="/super-admin"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/super-admin/colleges"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminColleges />
                </PrivateRoute>
              }
            />
            <Route
              path="/super-admin/approvals"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminApprovals />
                </PrivateRoute>
              }
            />
            <Route
              path="/super-admin/settings"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminSettings />
                </PrivateRoute>
              }
            />
            <Route
              path="/super-admin/users"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminUsers />
                </PrivateRoute>
              }
            />
            <Route
              path="/super-admin/admins"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminAdmins />
                </PrivateRoute>
              }
            />
            <Route
              path="/super-admin/profile"
              element={
                <PrivateRoute allowedRoles={["superadmin"]}>
                  <SuperAdminProfile />
                </PrivateRoute>
              }
            />

            <Route
              path="/branch/dashboard"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch-admin/dashboard"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/overview"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/teachers"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchUsers role="teacher" />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/students"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchUsers role="student" />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/parents"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchUsers role="parent" />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/classes"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchClasses />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/attendance"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/subjects"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchSubjects />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/invitations"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchInvitations />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/complaints"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchComplaints />
                </PrivateRoute>
              }
            />
            <Route
              path="/branch/mess-menu"
              element={
                <PrivateRoute allowedRoles={["branchAdmin"]}>
                  <BranchMessMenu />
                </PrivateRoute>
              }
            />

            {/* Teacher Routes */}
            <Route
              path="/teacher"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/teacher/dashboard"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/teacher/classes"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherClasses />
                </PrivateRoute>
              }
            />
            <Route
              path="/teacher/classes/:classId"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherClasses />
                </PrivateRoute>
              }
            />
            <Route
              path="/teacher/attendance"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/teacher/assignments"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherAssignments />
                </PrivateRoute>
              }
            />
            <Route
              path="/teacher/complaints"
              element={
                <PrivateRoute allowedRoles={["teacher"]}>
                  <TeacherComplaints />
                </PrivateRoute>
              }
            />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/dashboard"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/attendance"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/assignments"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentAssignments />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/marks"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentMarks />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/events"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentEvents />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/mess"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentMess />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/payments"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentPayments />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/gamification"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentGamification />
                </PrivateRoute>
              }
            />
            <Route
              path="/student/complaints"
              element={
                <PrivateRoute allowedRoles={["student"]}>
                  <StudentComplaints />
                </PrivateRoute>
              }
            />

            {/* Parent Routes */}
            <Route
              path="/parent"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/parent/dashboard"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/parent/attendance/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildAttendance />
                </PrivateRoute>
              }
            />
            <Route
              path="/parent/marks/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildMarks />
                </PrivateRoute>
              }
            />
            <Route
              path="/parent/assignments/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildAssignments />
                </PrivateRoute>
              }
            />
            <Route
              path="/parent/fees/:childId"
              element={
                <PrivateRoute allowedRoles={["parent"]}>
                  <ParentChildFees />
                </PrivateRoute>
              }
            />

          </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
