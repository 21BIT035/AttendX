import { Navigate, useRoutes, Link } from 'react-router-dom'
import { useAuth, ROLE_HOME } from '../context/AuthContext'
import LoginPage from '../pages/auth/LoginPage'
import LearnerAttendance from '../pages/shared/LearnerAttendance'
import AdminOverview from '../pages/admin/AdminOverview'
import AdminStudents from '../pages/admin/AdminStudents'
import AdminFaculty from '../pages/admin/AdminFaculty'
import AdminDepartments from '../pages/admin/AdminDepartments'
import AdminClasses from '../pages/admin/AdminClasses'
import AdminSubjects from '../pages/admin/AdminSubjects'
import AdminParents from '../pages/admin/AdminParents'
import AdminAttendance from '../pages/admin/AdminAttendance'
import AdminReports from '../pages/admin/AdminReports'
import AdminGeofencing from '../pages/admin/AdminGeofencing'
import FacultyOverview from '../pages/faculty/FacultyOverview'
import FacultyClasses from '../pages/faculty/FacultyClasses'
import FacultySubjects from '../pages/faculty/FacultySubjects'
import FacultyQRGenerate from '../pages/faculty/FacultyQRGenerate'
import FacultySessions from '../pages/faculty/FacultySessions'
import FacultyRecords from '../pages/faculty/FacultyRecords'
import FacultyReports from '../pages/faculty/FacultyReports'
import StudentOverview from '../pages/student/StudentOverview'

import StudentAttendance from '../pages/student/StudentAttendance'
import StudentSubjects from '../pages/student/StudentSubjects'
import StudentHistory from '../pages/student/StudentHistory'
import ParentOverview from '../pages/parent/ParentOverview'
import ParentChildren from '../pages/parent/ParentChildren'
import ParentAttendance from '../pages/parent/ParentAttendance'
import ParentHistory from '../pages/parent/ParentHistory'
import ParentReports from '../pages/parent/ParentReports'
import NotificationsPage from '../pages/shared/NotificationsPage'
import ProfilePage from '../pages/shared/ProfilePage'
import SettingsPage from '../pages/shared/SettingsPage'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { EmptyState } from '../components/StatCard'
import { Compass } from 'lucide-react'
import { usePageTitle } from '../context/AuthContext'

function ProtectedRoute({ role, title, children }) {
  const { user } = useAuth()
  usePageTitle(title)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />
  return (
    <DashboardLayout role={role} title={title}>
      {children}
    </DashboardLayout>
  )
}

function NotFound() {
  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved." action={<Link className="btn-primary" to="/">Go home</Link>}
      />
    </div>
  )
}

const R = (role, path, title, element) =>
  role === 'admin' ? { path: `/admin${path}`, element } : { path: `/${role}${path}`, element }

export default function AppRoutes() {
  const wrap = (role, title, el) => (
    <ProtectedRoute role={role} title={title}>{el}</ProtectedRoute>
  )

  const routes = [
    { path: '/login', element: <LoginPage /> },
    { path: '/', element: <Navigate to="/login" replace /> },
    // Admin
    { path: '/admin', element: wrap('admin', 'Overview', <AdminOverview />) },
    { path: '/admin/students', element: wrap('admin', 'Students', <AdminStudents />) },
    { path: '/admin/faculty', element: wrap('admin', 'Faculty', <AdminFaculty />) },
    { path: '/admin/departments', element: wrap('admin', 'Departments', <AdminDepartments />) },
    { path: '/admin/classes', element: wrap('admin', 'Classes', <AdminClasses />) },
    { path: '/admin/subjects', element: wrap('admin', 'Subjects', <AdminSubjects />) },
    { path: '/admin/parents', element: wrap('admin', 'Parent Management', <AdminParents />) },
    { path: '/admin/attendance', element: wrap('admin', 'Attendance Records', <AdminAttendance />) },
    { path: '/admin/reports', element: wrap('admin', 'Reports & Analytics', <AdminReports />) },
    { path: '/admin/geofencing', element: wrap('admin', 'Geofencing Settings', <AdminGeofencing />) },
    { path: '/admin/notifications', element: wrap('admin', 'Notifications', <NotificationsPage role="admin" />) },
    { path: '/admin/settings', element: wrap('admin', 'Settings', <SettingsPage />) },
    { path: '/admin/profile', element: wrap('admin', 'Profile', <ProfilePage />) },
    // Faculty
    { path: '/faculty', element: wrap('faculty', 'Overview', <FacultyOverview />) },
    { path: '/faculty/classes', element: wrap('faculty', 'My Classes', <FacultyClasses />) },
    { path: '/faculty/subjects', element: wrap('faculty', 'My Subjects', <FacultySubjects />) },
    { path: '/faculty/qr-generate', element: wrap('faculty', 'Generate QR Attendance', <FacultyQRGenerate />) },
    { path: '/faculty/sessions', element: wrap('faculty', 'Attendance Sessions', <FacultySessions />) },
    { path: '/faculty/records', element: wrap('faculty', 'Attendance Records', <FacultyRecords />) },
    { path: '/faculty/students', element: wrap('faculty', 'Student List', <AdminStudents facultyMode />) },
    { path: '/faculty/reports', element: wrap('faculty', 'Reports', <FacultyReports />) },
    { path: '/faculty/notifications', element: wrap('faculty', 'Notifications', <NotificationsPage role="faculty" />) },
    { path: '/faculty/profile', element: wrap('faculty', 'Profile', <ProfilePage />) },
    // Student
    { path: '/student', element: wrap('student', 'Overview', <StudentOverview />) },
    { path: '/student/reports', element: wrap('student', 'Reports', <LearnerAttendance mode="reports" />) },
    { path: '/student/attendance', element: wrap('student', 'My Attendance', <StudentAttendance />) },
    { path: '/student/subjects', element: wrap('student', 'Subject-wise Attendance', <StudentSubjects />) },
    { path: '/student/history', element: wrap('student', 'Attendance History', <StudentHistory />) },
    { path: '/student/notifications', element: wrap('student', 'Notifications', <NotificationsPage role="student" />) },
    { path: '/student/profile', element: wrap('student', 'Profile', <ProfilePage />) },
    // Parent
    { path: '/parent', element: wrap('parent', 'Overview', <ParentOverview />) },
    { path: '/parent/children', element: wrap('parent', 'My Child', <ParentChildren />) },
    { path: '/parent/attendance', element: wrap('parent', 'Attendance Details', <ParentAttendance />) },
    { path: '/parent/history', element: wrap('parent', 'Attendance History', <ParentHistory />) },
    { path: '/parent/reports', element: wrap('parent', 'Reports', <ParentReports />) },
    { path: '/parent/notifications', element: wrap('parent', 'Notifications', <NotificationsPage role="parent" />) },
    { path: '/parent/profile', element: wrap('parent', 'Profile', <ProfilePage />) },
    { path: '*', element: <NotFound /> },
  ]

  return useRoutes(routes)
}
