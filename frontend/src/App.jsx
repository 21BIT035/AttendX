import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth, ROLE_HOME } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { ThemeProvider } from './context/ThemeContext'
import AppRoutes from './routes/AppRoutes'
import MobileAttendance from './pages/mobile/MobileAttendance'

function RootRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />
}

export default function App() {
  return <ThemeProvider><BrowserRouter><Routes><Route path="/attendance/session/:code" element={<MobileAttendance/>}/><Route path="*" element={<AuthProvider><DataProvider><Routes><Route path="/" element={<RootRedirect/>}/><Route path="*" element={<AppRoutes/>}/></Routes></DataProvider></AuthProvider>}/></Routes></BrowserRouter></ThemeProvider>
}
