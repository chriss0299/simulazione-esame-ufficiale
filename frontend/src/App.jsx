import { Navigate, Routes, Route } from 'react-router'
import Showcase from './pages/Showcase'
import Login from './pages/Login'
import Home from './pages/Home'
import Register from './pages/Register'
import MyCourses from './pages/MyCourses'
import Courses from './pages/Courses'
import Assignments from './pages/Assignments'
import Students from './pages/Students'
import Statistics from './pages/Statistics'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Showcase />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/app" element={<Layout />}>
        <Route index element={<Home />} />

        <Route element={<ProtectedRoute role="studente" />}>
          <Route path="i-miei-corsi" element={<MyCourses />} />
        </Route>

        <Route element={<ProtectedRoute role="docente" />}>
          <Route path="corsi" element={<Courses />} />
          <Route path="assegnazioni" element={<Assignments />} />
          <Route path="studenti" element={<Students />} />
          <Route path="statistiche" element={<Statistics />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
