// frontend/src/pages/superadmin/Settings.jsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FaCog,
  FaGlobe,
  FaLock,
  FaBell,
  FaEnvelope,
  FaMobile,
  FaSave,
  FaToggleOn,
  FaToggleOff
} from 'react-icons/fa';
import { superAdminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';

const Settings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { changeLanguage, language } = useLanguage();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await superAdminAPI.getSettings();
      setSettings(data.data);
      
      // Set the language from saved settings
      if (data.data?.defaults?.defaultLanguage) {
        changeLanguage(data.data.defaults.defaultLanguage);
      }
    } catch (error) {
      toast.error('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (category, feature) => {
    setSettings({
      ...settings,
      [category]: {
        ...settings[category],
        [feature]: !settings[category]?.[feature]
      }
    });
  };

  const handleInputChange = (category, field, value) => {
    console.log('handleInputChange called:', category, field, value);
    setSettings({
      ...settings,
      [category]: {
        ...settings[category],
        [field]: value
      }
    });
    
    // If language is changed, update the language context immediately
    if (category === 'defaults' && field === 'defaultLanguage') {
      console.log('Changing language to:', value);
      changeLanguage(value);
      console.log('Language changed to:', value);
    }
  };

  const handleSave = async () => {
    console.log('handleSave called');
    setSaving(true);
    try {
      await superAdminAPI.updateSettings(settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Platform Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Configure global platform settings and feature toggles
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center space-x-2"
        >
          {saving ? <LoadingSpinner size="sm" /> : <FaSave />}
          <span>Save Changes</span>
        </button>
      </div>

      <div className="space-y-6">
        {/* General Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center space-x-3 mb-6">
            <FaGlobe className="text-2xl text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              General Settings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Platform Name
              </label>
              <input
                type="text"
                value={settings?.platformName || 'Smart Campus ERP'}
                onChange={(e) => handleInputChange('platform', 'name', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Timezone
              </label>
              <select
                value={settings?.defaults?.timezone || 'Asia/Kolkata'}
                onChange={(e) => handleInputChange('defaults', 'timezone', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="Asia/Kolkata">India (IST)</option>
                <option value="America/New_York">USA (EST)</option>
                <option value="Europe/London">UK (GMT)</option>
                <option value="Asia/Dubai">UAE (GST)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Default Language
              </label>
              <select
                value={settings?.defaults?.defaultLanguage || 'en'}
                onChange={(e) => handleInputChange('defaults', 'defaultLanguage', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="mr">Marathi</option>
                <option value="gu">Gujarati</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Trial Period (days)
              </label>
              <input
                type="number"
                value={settings?.defaults?.trialPeriodDays || 30}
                onChange={(e) => handleInputChange('defaults', 'trialPeriodDays', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                min="1"
                max="90"
              />
            </div>
          </div>
        </motion.div>

        {/* Feature Toggles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center space-x-3 mb-6">
            <FaToggleOn className="text-2xl text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Feature Toggles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Self Registration
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Allow colleges to register themselves
                </p>
              </div>
              <button
                onClick={() => handleToggle('features', 'allowSelfRegistration')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings?.features?.allowSelfRegistration ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings?.features?.allowSelfRegistration ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Require Approval
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  New colleges need superadmin approval
                </p>
              </div>
              <button
                onClick={() => handleToggle('features', 'requireApproval')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings?.features?.requireApproval ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings?.features?.requireApproval ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Email Notifications
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Send email notifications to users
                </p>
              </div>
              <button
                onClick={() => handleToggle('features', 'enableEmailNotifications')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings?.features?.enableEmailNotifications ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings?.features?.enableEmailNotifications ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  SMS Notifications
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Send SMS alerts for emergencies
                </p>
              </div>
              <button
                onClick={() => handleToggle('features', 'enableSMS')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings?.features?.enableSMS ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings?.features?.enableSMS ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Payment Gateway
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enable online payments
                </p>
              </div>
              <button
                onClick={() => handleToggle('features', 'enablePaymentGateway')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings?.features?.enablePaymentGateway ? 'bg-primary-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings?.features?.enablePaymentGateway ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Security Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center space-x-3 mb-6">
            <FaLock className="text-2xl text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Security Settings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Max Login Attempts
              </label>
              <input
                type="number"
                value={settings?.security?.maxLoginAttempts || 5}
                onChange={(e) => handleInputChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                min="3"
                max="10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Lockout Duration (minutes)
              </label>
              <input
                type="number"
                value={settings?.security?.lockoutDuration || 30}
                onChange={(e) => handleInputChange('security', 'lockoutDuration', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                min="5"
                max="60"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password Min Length
              </label>
              <input
                type="number"
                value={settings?.security?.passwordMinLength || 6}
                onChange={(e) => handleInputChange('security', 'passwordMinLength', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                min="6"
                max="20"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={settings?.security?.requireStrongPassword || false}
                onChange={(e) => handleInputChange('security', 'requireStrongPassword', e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Require strong passwords (uppercase, lowercase, numbers, special characters)
              </span>
            </label>
          </div>
        </motion.div>

        {/* Notification Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center space-x-3 mb-6">
            <FaBell className="text-2xl text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Notification Settings
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Admin Email
              </label>
              <input
                type="email"
                value={settings?.notifications?.adminEmail || 'admin@smartcampus.com'}
                onChange={(e) => handleInputChange('notifications', 'adminEmail', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                SMS Provider API Key
              </label>
              <input
                type="password"
                value={settings?.notifications?.smsApiKey || ''}
                onChange={(e) => handleInputChange('notifications', 'smsApiKey', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                placeholder="Enter API key"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;