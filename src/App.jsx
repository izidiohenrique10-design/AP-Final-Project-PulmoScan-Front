import { useEffect } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Patients from './pages/Patients.jsx'
import Dashboard from './pages/Dashboard.jsx'
import PatientNew from './pages/PatientNew.jsx'
import PatientDetail from './pages/PatientDetail.jsx'
import PatientEdit from './pages/PatientEdit.jsx'
import Doctors from './pages/Doctors.jsx'
import DoctorNew from './pages/DoctorNew.jsx'
import DoctorEdit from './pages/DoctorEdit.jsx'
import { useRoute } from './router.jsx'

// Rotas (hash): /patients, /patients/new, /patients/:id, /doctors, /doctors/new, /doctors/:id
function renderPage(parts) {
  const [section, second] = parts

  if (!section || section === 'dashboard') return <Dashboard />

  if (section === 'patients' && second === 'new') return <PatientNew />
  if (section === 'patients' && second === 'edit' && parts[2]) return <PatientEdit patientId={parts[2]} />
  if (section === 'patients' && second) return <PatientDetail key={second} patientId={second} />
  if (section === 'doctors' && second === 'new') return <DoctorNew />
  if (section === 'doctors' && second === 'edit' && parts[2]) return <DoctorEdit doctorId={parts[2]} />
  if (section === 'doctors') return <Doctors selectedId={second} />
  return <Patients />
}

export default function App() {
  const path = useRoute()
  const parts = path.split('/').filter(Boolean)
  const section = parts[0] === 'doctors' ? 'doctors' : parts[0] === 'patients' ? 'patients' : 'dashboard'

  // Volta ao topo ao trocar de página.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [section, parts[1] === 'new', parts[1] && parts[1] !== 'new' && section === 'patients'])

  return (
    <div className="app-layout">
      <Sidebar section={section} />
      <main className="app-main">{renderPage(parts)}</main>
    </div>
  )
}
