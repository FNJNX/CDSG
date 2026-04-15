import { createContext, useState, useEffect, useContext, ReactNode } from 'react'

interface ThemeContextType {
  isDarkTheme: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(false)

  // 初始化主题
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme')
      if (savedTheme === 'dark') {
        setIsDarkTheme(true)
        document.body.classList.add('dark-theme')
      }
    } catch (error) {
      console.warn('Failed to read theme from localStorage:', error)
    }
  }, [])

  // 保存主题设置到本地存储并更新DOM
  useEffect(() => {
    try {
      localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light')
      if (isDarkTheme) {
        document.body.classList.add('dark-theme')
      } else {
        document.body.classList.remove('dark-theme')
      }
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error)
    }
  }, [isDarkTheme])

  // 主题切换处理
  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme)
  }

  return (
    <ThemeContext.Provider value={{ isDarkTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
