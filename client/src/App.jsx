import { useState, useEffect } from 'react'
import Registration from './components/Registration'
import TodoList from './components/TodoList'
import './App.css'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Check if user is already registered
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const handleRegister = (userData) => {
    setUser(userData)
    localStorage.setItem('currentUser', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('currentUser')
  }

  return (
    <div className="app">
      {!user ? (
        <Registration onRegister={handleRegister} />
      ) : (
        <div className="app-container">
          <div className="header">
            <h1>Welcome, {user.name}!</h1>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
          <TodoList user={user} />
        </div>
      )}
    </div>
  )
}

export default App


