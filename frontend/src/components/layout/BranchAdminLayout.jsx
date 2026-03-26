import { Link, Outlet } from 'react-router-dom';
import { FaTachometerAlt, FaChalkboardTeacher, FaUserGraduate, FaUserFriends, FaBook, FaBell } from 'react-icons/fa';

const BranchAdminLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white p-4">
        <h2 className="text-xl font-bold mb-6">Branch Admin</h2>
        <nav className="space-y-2">
          <Link to="/branch-admin" className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded">
            <FaTachometerAlt /> <span>Dashboard</span>
          </Link>
          <Link to="/branch-admin/teachers" className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded">
            <FaChalkboardTeacher /> <span>Teachers</span>
          </Link>
          <Link to="/branch-admin/students" className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded">
            <FaUserGraduate /> <span>Students</span>
          </Link>
          <Link to="/branch-admin/parents" className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded">
            <FaUserFriends /> <span>Parents</span>
          </Link>
          <Link to="/branch-admin/classes" className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded">
            <FaBook /> <span>Classes</span>
          </Link>
          <Link to="/branch-admin/announcements" className="flex items-center space-x-2 p-2 hover:bg-gray-700 rounded">
            <FaBell /> <span>Announcements</span>
          </Link>
        </nav>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 bg-gray-100">
        {children}
      </div>
    </div>
  );
};

export default BranchAdminLayout;