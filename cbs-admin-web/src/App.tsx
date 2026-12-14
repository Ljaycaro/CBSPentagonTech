import { useState } from 'react'
import { Routes, Route, useOutletContext, Navigate } from 'react-router-dom'
import PrivateRoute from './middleware/PrivateRoute'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { PublicRoute } from './middleware/PublicRoute'
import { Login } from './views/auth/Login'
import { Error404 } from './views/Error404'
import { Dashboard } from './views/dashboard/Dashboard'


const App = () => {
  return (
    <div style={{width: '100vw'}}>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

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
