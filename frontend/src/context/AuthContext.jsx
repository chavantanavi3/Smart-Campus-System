import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const normalizeUser = (input) => {
    if (!input) return null;
    const role = String(input.role || "").trim().toLowerCase();
    return { ...input, role };
  };

  useEffect(() => {
    checkUser();
    // Listen for storage changes to handle mock user creation
    const handleStorageChange = () => {
      checkUser();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const checkUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      const { data } = await authAPI.getProfile();
      const normalized = normalizeUser(data.user || data.data || null);
      setUser(normalized);
      if (normalized) {
        localStorage.setItem("user", JSON.stringify(normalized));
      }
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const { data } = await authAPI.login({ email, password });
      
      if (data.success) {
        const token = data.token || data?.data?.token;
        const userData = normalizeUser(data.user || data?.data?.user);
        const redirectPath = data.redirectPath || data?.data?.redirectPath;

        if (!token || !userData) {
          throw new Error('Invalid login response from server');
        }

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        toast.success('Login successful!');
        return { 
          success: true, 
          role: userData.role,
          redirectPath 
        };
      }
      return { success: false };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      toast.success('Logged out successfully');
    }
  };

  const updateUser = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
    localStorage.setItem('user', JSON.stringify({ ...user, ...updatedData }));
  };

  const value = {
    user,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isSuperAdmin: String(user?.role || '').trim().toLowerCase() === 'superadmin',
    isAdmin: String(user?.role || '').trim().toLowerCase() === 'admin',
    isBranchAdmin: String(user?.role || '').trim().toLowerCase() === 'branchadmin',
    isTeacher: String(user?.role || '').trim().toLowerCase() === 'teacher',
    isStudent: String(user?.role || '').trim().toLowerCase() === 'student',
    isParent: String(user?.role || '').trim().toLowerCase() === 'parent'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
