import { createContext, useContext, useState, useEffect } from 'react';

// Translation data
const translations = {
  en: {
    // Dashboard
    dashboard: 'Dashboard',
    totalColleges: 'Total Colleges',
    activeColleges: 'Active Colleges',
    pendingRequests: 'Pending Requests',
    totalUsers: 'Total Users',
    welcomeBack: 'Welcome back! Here\'s what\'s happening with your platform.',
    
    // Navigation
    colleges: 'Colleges',
    admins: 'Admins',
    users: 'Users',
    approvals: 'Approvals',
    settings: 'Settings',
    
    // Common
    search: 'Search',
    filter: 'Filter',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    view: 'View',
    add: 'Add',
    create: 'Create',
    update: 'Update',
    
    // Settings
    platformSettings: 'Platform Settings',
    configureSettings: 'Configure global platform settings and feature toggles',
    saveChanges: 'Save Changes',
    settingsSaved: 'Settings saved successfully',
    settingsFailed: 'Failed to save settings',
    
    // General
    timezone: 'Timezone',
    defaultLanguage: 'Default Language',
    trialPeriod: 'Trial Period (days)',
    
    // Languages
    english: 'English',
    hindi: 'Hindi',
    marathi: 'Marathi',
    gujarati: 'Gujarati'
  },
  hi: {
    // Dashboard
    dashboard: 'डैशबोर्ड',
    totalColleges: 'कुल कॉलेज',
    activeColleges: 'सक्रिय कॉलेज',
    pendingRequests: 'लंबित अनुरोध',
    totalUsers: 'कुल उपयोगकर्ता',
    welcomeBack: 'वापसी पर स्वागत! आपके प्लेटफॉर्म पर क्या हो रहा है।',
    
    // Navigation
    colleges: 'कॉलेज',
    admins: 'व्यवस्थापक',
    users: 'उपयोगकर्ता',
    approvals: 'अनुमोदन',
    settings: 'सेटिंग्स',
    
    // Common
    search: 'खोजें',
    filter: 'फ़िल्टर',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    delete: 'हटाएं',
    edit: 'संपादित करें',
    view: 'देखें',
    add: 'जोड़ें',
    create: 'बनाएं',
    update: 'अपडेट करें',
    
    // Settings
    platformSettings: 'प्लेटफॉर्म सेटिंग्स',
    configureSettings: 'ग्लोबल प्लेटफॉर्म सेटिंग्स और फीचर टॉगल कॉन्फ़िगर करें',
    saveChanges: 'परिवर्तन सहेजें',
    settingsSaved: 'सेटिंग्स सफलतापूर्वक सहेजी गई',
    settingsFailed: 'सेटिंग्स सहेजने में विफल',
    
    // General
    timezone: 'टाइमज़ोन',
    defaultLanguage: 'डिफ़ॉल्ट भाषा',
    trialPeriod: 'परीक्षण अवधि (दिन)',
    
    // Languages
    english: 'अंग्रेज़ी',
    hindi: 'हिंदी',
    marathi: 'मराठी',
    gujarati: 'गुजराती'
  },
  mr: {
    // Dashboard
    dashboard: 'डॅशबोर्ड',
    totalColleges: 'एकूण महाविद्यालये',
    activeColleges: 'सक्रिय महाविद्यालये',
    pendingRequests: 'प्रलंबित विनंत्या',
    totalUsers: 'एकूण वापरकर्ते',
    welcomeBack: 'स्वागत! आपल्या प्लॅटफॉर्मवर काय सुरू आहे.',
    
    // Navigation
    colleges: 'महाविद्यालये',
    admins: 'प्रशासक',
    users: 'वापरकर्ते',
    approvals: 'मंजुरी',
    settings: 'सेटिंग्स',
    
    // Common
    search: 'शोधा',
    filter: 'फिल्टर',
    save: 'जतन करा',
    cancel: 'रद्द करा',
    delete: 'हटवा',
    edit: 'संपादित करा',
    view: 'पाहा',
    add: 'जोडा',
    create: 'तयार करा',
    update: 'अद्ययावत करा',
    
    // Settings
    platformSettings: 'प्लॅटफॉर्म सेटिंग्स',
    configureSettings: 'ग्लोबल प्लॅटफॉर्म सेटिंग्स आणि फीचर टॉगल्स कॉन्फिगर करा',
    saveChanges: 'बदल जतन करा',
    settingsSaved: 'सेटिंग्स यशस्वीरित्या जतन केल्या',
    settingsFailed: 'सेटिंग्स जतन करण्यात अयशस्वी',
    
    // General
    timezone: 'वेळ झोन',
    defaultLanguage: 'डीफॉल्ट भाषा',
    trialPeriod: 'तपासणी कालावधी (दिवस)',
    
    // Languages
    english: 'इंग्लिश',
    hindi: 'हिंदी',
    marathi: 'मराठी',
    gujarati: 'गुजराती'
  },
  gu: {
    // Dashboard
    dashboard: 'ડેશબોર્ડ',
    totalColleges: 'કુલ કોલેજ',
    activeColleges: 'સક્રિય કોલેજ',
    pendingRequests: 'બાકી વિનંતીઓ',
    totalUsers: 'કુલ વપરાશકર્તાઓ',
    welcomeBack: 'પાછા આવવા પર સ્વાગત! તમારા પ્લેટફોર્મ પર શું થઈ રહ્યું છે.',
    
    // Navigation
    colleges: 'કોલેજ',
    admins: 'સંચાલકો',
    users: 'વપરાશકર્તાઓ',
    approvals: 'મંજૂરી',
    settings: 'સેટિંગ્સ',
    
    // Common
    search: 'શોધો',
    filter: 'ફિલ્ટર',
    save: 'સાચવો',
    cancel: 'રદ કરો',
    delete: 'કાઢી નાખો',
    edit: 'સંપાદિત કરો',
    view: 'જુઓ',
    add: 'ઉમેરો',
    create: 'બનાવો',
    update: 'અપડેટ કરો',
    
    // Settings
    platformSettings: 'પ્લેટફોર્મ સેટિંગ્સ',
    configureSettings: 'ગ્લોબલ પ્લેટફોર્મ સેટિંગ્સ અને ફીચર ટૉગલ્સ કન્ફિગર કરો',
    saveChanges: 'ફેરફારો સાચવો',
    settingsSaved: 'સેટિંગ્સ સફળતાપૂર્વક સાચવાઈ',
    settingsFailed: 'સેટિંગ્સ સાચવવામાં નિષ્ફળ',
    
    // General
    timezone: 'ટાઈમઝોન',
    defaultLanguage: 'ડિફોલ્ટ ભાષા',
    trialPeriod: 'ટ્રાયલ પિરિયડ (દિવસ)',
    
    // Languages
    english: 'અંગ્રેજી',
    hindi: 'હિંદી',
    marathi: 'મરાઠી',
    gujarati: 'ગુજરાતી'
  }
};

// Create context
const LanguageContext = createContext();

// Custom hook to use language context
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Language provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    // Get language from localStorage or default to 'en'
    const savedLanguage = localStorage.getItem('language');
    return savedLanguage || 'en';
  });

  // Change language function
  const changeLanguage = (lang) => {
    console.log('changeLanguage called with:', lang);
    console.log('Current language before change:', language);
    setLanguage(lang);
    localStorage.setItem('language', lang);
    
    // Update document direction for RTL languages (if needed in future)
    document.documentElement.lang = lang;
    console.log('Language changed to:', lang);
  };

  // Get translation function
  const t = (key) => {
    const translation = translations[language]?.[key] || translations['en'][key] || key;
    return translation;
  };

  // Get current language info
  const currentLanguage = {
    code: language,
    name: translations[language]?.english || language
  };

  // Get available languages
  const availableLanguages = [
    { code: 'en', name: translations['en'].english },
    { code: 'hi', name: translations['en'].hindi },
    { code: 'mr', name: translations['en'].marathi },
    { code: 'gu', name: translations['en'].gujarati }
  ];

  // Set initial document language
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = {
    language,
    changeLanguage,
    t,
    currentLanguage,
    availableLanguages,
    translations
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
