import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const useTheme = () => {
  return useContext(ThemeContext)
}

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved ? JSON.parse(saved) : false
  })

  const [mood, setMood] = useState(() => {
    const saved = localStorage.getItem('mood')
    return saved || 'neutral'
  })

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('mood', mood)
    document.documentElement.classList.remove('theme-happy', 'theme-calm', 'theme-serious', 'theme-neutral')
    document.documentElement.classList.add(`theme-${mood}`)
  }, [mood])

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  const toggleTheme = toggleDarkMode
  const theme = darkMode ? 'dark' : 'light'

  const changeMood = (newMood) => {
    setMood(newMood)
  }

  const getThemeColors = () => {
    switch(mood) {
      case 'happy':
        return { primary: '#fbbf24', secondary: '#34d399' }
      case 'calm':
        return { primary: '#60a5fa', secondary: '#6ee7b7' }
      case 'serious':
        return { primary: '#4b5563', secondary: '#6b7280' }
      default:
        return { primary: '#3b82f6', secondary: '#64748b' }
    }
  }

  const value = {
    theme,
    toggleTheme,
    darkMode,
    toggleDarkMode,
    mood,
    changeMood,
    getThemeColors
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}