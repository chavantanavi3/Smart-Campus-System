import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext()

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('darkMode')
      return saved !== null ? JSON.parse(saved) : false
    }
    return false
  })

  const [mood, setMood] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('mood')
      return saved || 'neutral'
    }
    return 'neutral'
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('darkMode', JSON.stringify(darkMode))
      const html = document.documentElement
      
      // Remove existing theme classes
      html.classList.remove('dark', 'light')
      
      // Add the correct theme class
      if (darkMode) {
        html.classList.add('dark')
        console.log('Applied dark mode')
      } else {
        html.classList.add('light')
        console.log('Applied light mode')
      }
    }
  }, [darkMode])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mood', mood)
      document.documentElement.classList.remove('theme-happy', 'theme-calm', 'theme-serious', 'theme-neutral')
      document.documentElement.classList.add(`theme-${mood}`)
    }
  }, [mood])

  const toggleDarkMode = () => {
    console.log('Toggling dark mode from:', darkMode, 'to:', !darkMode)
    setDarkMode(prev => {
      const newMode = !prev
      console.log('New dark mode will be:', newMode)
      return newMode
    })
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