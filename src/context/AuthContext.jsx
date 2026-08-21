// Simple authentication context using React's built-in Context API.
// This is NOT Redux - it's just a small wrapper around useState so the
// logged-in user can be read/updated from any component.
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const STORAGE_KEY = 'issueTrackerUser'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  })

  function login(userData) {
    setUser(userData)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
  }

  function logout() {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook so components can simply call useAuth() instead of importing useContext everywhere.
export function useAuth() {
  return useContext(AuthContext)
}