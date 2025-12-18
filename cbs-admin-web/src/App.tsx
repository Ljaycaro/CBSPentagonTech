import { useState } from 'react'
import { Routes, Route, useOutletContext } from 'react-router-dom'
import PrivateRoute from './middleware/PrivateRoute'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { PublicRoute } from './middleware/PublicRoute'
import { Login } from './views/auth/Login'
import { Error404 } from './views/Error404'
import { Dashboard } from './views/dashboard/Dashboard'

function Home() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>
    </>
  )
}

function About() {
  // About remains a private page rendered inside PrivateRoute layout
  return (
    <div style={{ padding: 20 }}>
      <h2>About (Private)</h2>
      <p>This is a private About page — you must be logged in to see it.</p>
    </div>
  )
}

const App = () => {
  return (
    <div style={{width: '100vw'}}>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/user" element={<PrivateRoute />}>
          
          <Route path="dashboard" element={<Dashboard />} />
        </Route>

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route path="*" element={<Error404 />} />
      </Routes>
    </div>
  )
}

export default App
