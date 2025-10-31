import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import UsersPage from './pages/UsersPage';
import MatriculaPage from './pages/MatriculaPage';
import AcademicoPage from './pages/AcademicoPage';
import PlaceholderPage from './pages/PlaceholderPage';
import { BookOpen, BookCheck as BookCheckTeacher, ClipboardList, Calendar } from 'lucide-react';
import ComunicacionesPage from './pages/ComunicacionesPage';
import ReportesPage from './pages/ReportesPage';
import RecursosPage from './pages/RecursosPage';
import AdminFinanzasPage from './pages/AdminFinanzasPage';
import AyudaPage from './pages/AyudaPage';
import QRScannerPage from './pages/QRScannerPage';
import LoginPage from './pages/LoginPage';
import { useAuthStore } from './store/authStore';
import { useUIStore } from './store/uiStore';
import { useSettingsStore } from './store/settingsStore';
import AvanceDocentesPage from './pages/AvanceDocentesPage';
import MonitoreoCursosPage from './pages/MonitoreoCursosPage';
import MonitoreoEstudiantesPage from './pages/MonitoreoEstudiantesPage';
import ActasCertificadosPage from './pages/ActasCertificadosPage';
import ReportesAcademicosPage from './pages/ReportesAcademicosPage';
import ConfiguracionAcademicaPage from './pages/ConfiguracionAcademicaPage';
import TeacherDashboard from './pages/TeacherDashboard';
import ConvivenciaPage from './pages/ConvivenciaPage';
import SettingsPage from './pages/SettingsPage';
import RolesPage from './pages/RolesPage';
import ActivityLogPage from './pages/ActivityLogPage';
import CalendarPage from './pages/CalendarPage';
import ToastProvider from './ui/ToastProvider';
import AsistenciaPage from './pages/AsistenciaPage';
import ProfilePage from './pages/ProfilePage';
import UserSettingsPage from './pages/UserSettingsPage';
import InstitutionalParamsPage from './pages/InstitutionalParamsPage';
import DocenteDetallePage from './pages/DocenteDetallePage';

const DirectorRoutes = () => (
  <Layout>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/usuarios" element={<UsersPage />} />
      <Route path="/matricula" element={<MatriculaPage />} />
      <Route path="/academico" element={<AcademicoPage />} />
      <Route path="/academico/avance-docentes" element={<AvanceDocentesPage />} />
      <Route path="/academico/monitoreo-cursos" element={<MonitoreoCursosPage />} />
      <Route path="/academico/monitoreo-estudiantes" element={<MonitoreoEstudiantesPage />} />
      <Route path="/academico/actas-certificados" element={<ActasCertificadosPage />} />
      <Route path="/academico/reportes-descargas" element={<ReportesAcademicosPage />} />
      <Route path="/academico/configuracion" element={<ConfiguracionAcademicaPage />} />
      <Route path="/academico/docente/:id/detalle" element={<DocenteDetallePage />} />
      <Route path="/asistencia" element={<AsistenciaPage />} />
      <Route path="/asistencia/scan" element={<QRScannerPage />} />
      <Route path="/comunicaciones" element={<ComunicacionesPage />} />
      <Route path="/reportes" element={<ReportesPage />} />
      <Route path="/recursos" element={<RecursosPage />} />
      <Route path="/admin" element={<AdminFinanzasPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/settings/roles" element={<RolesPage />} />
      <Route path="/settings/activity-log" element={<ActivityLogPage />} />
      <Route path="/settings/institutional-params" element={<InstitutionalParamsPage />} />
      <Route path="/ayuda" element={<AyudaPage />} />
      <Route path="/calendario" element={<CalendarPage />} />
      <Route path="/convivencia" element={<ConvivenciaPage />} />
      <Route path="/perfil" element={<ProfilePage />} />
      <Route path="/ajustes-usuario" element={<UserSettingsPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </Layout>
);

const TeacherRoutes = () => (
  <Layout>
    <Routes>
      <Route path="/" element={<TeacherDashboard />} />
      <Route path="/mis-cursos" element={<PlaceholderPage title="Mis Cursos" description="Visualice sus cursos asignados, listas de estudiantes y plan de estudios." icon={BookOpen} />} />
      <Route path="/asistencia" element={<AsistenciaPage />} />
      <Route path="/asistencia/scan" element={<QRScannerPage />} />
      <Route path="/calificaciones" element={<PlaceholderPage title="Calificaciones" description="Registre y gestione las calificaciones de sus estudiantes." icon={BookCheckTeacher} />} />
      <Route path="/tareas" element={<PlaceholderPage title="Tareas" description="Cree, asigne y califique tareas para sus cursos." icon={ClipboardList} />} />
      <Route path="/comunicaciones" element={<ComunicacionesPage />} />
      <Route path="/horario" element={<PlaceholderPage title="Horario" description="Consulte su horario de clases y disponibilidad." icon={Calendar} />} />
      <Route path="/reportes" element={<ReportesPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </Layout>
);

const App: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { setTheme } = useUIStore();
  const { uiFontFamily } = useSettingsStore();

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (storedTheme === 'dark' || (!storedTheme && systemPrefersDark)) {
      setTheme('dark');
    } else {
      setTheme('light');
    }
  }, [setTheme]);

  useEffect(() => {
    const fontMap: { [key: string]: string } = {
        'System Default': "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'",
        'Poppins': "'Poppins', sans-serif",
        'Inter': "'Inter', sans-serif",
        'Roboto': "'Roboto', sans-serif",
        'Nunito Sans': "'Nunito Sans', sans-serif",
    };
    const fontFamily = fontMap[uiFontFamily] || fontMap['Poppins'];
    document.documentElement.style.setProperty('--font-family', fontFamily);
    document.body.dataset.font = uiFontFamily;
  }, [uiFontFamily]);


  let appContent;
  if (!isAuthenticated) {
    appContent = (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  } else {
    appContent = user?.role === 'director' ? <DirectorRoutes /> : <TeacherRoutes />;
  }

  return (
    <>
      {appContent}
      <ToastProvider />
    </>
  );
};

export default App;