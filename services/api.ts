/**
 * @fileoverview Capa de Servicio API (Simulada).
 * 
 * Este archivo centraliza toda la comunicación de datos del frontend.
 * Actualmente, simula una API RESTful retornando datos de prueba (mocks)
 * con una latencia artificial para emular una llamada de red.
 *
 * --- GUÍA DE MIGRACIÓN A BACKEND REAL ---
 * 1.  Construya los endpoints en su backend (ej. Cloud Run) que correspondan a cada función en este archivo.
 * 2.  Reemplace el cuerpo de cada función por una llamada `fetch` a su API real, usando la constante `API_BASE_URL`.
 * 3.  Asegúrese de manejar la autenticación (enviando el JWT) y la gestión de errores (try/catch).
 * 
 * Ejemplo de reemplazo:
 * 
 * ANTES (Simulado):
 * export const getUsers = async (): Promise<GenericUser[]> => {
 *   return simulateNetwork([...mocks.students, ...mocks.staff, ...mocks.parents]);
 * };
 * 
 * DESPUÉS (Real):
 * export const getUsers = async (): Promise<GenericUser[]> => {
 *   const token = localStorage.getItem('jwt'); // o donde guarde el token
 *   const response = await fetch(`${API_BASE_URL}/users`, {
 *     headers: { 'Authorization': `Bearer ${token}` }
 *   });
 *   if (!response.ok) {
 *     throw new Error('Failed to fetch users');
 *   }
 *   return response.json();
 * };
 * -----------------------------------------
 */
import * as mocks from './mocks';
import { NavItem, GenericUser, Task, TeacherProgress, CourseProgress, StudentProgress, Acta, ActaDetail, AcademicPeriod, StudentReportCardData, Student, GeneratedReport, CurriculumStructure } from '@/types';
import { resolveEnv } from '@/config/env';

const { API_BASE_URL } = resolveEnv();

const simulateNetwork = <T,>(data: T, delay = 300): Promise<T> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(data);
    }, delay);
  });
};

// --- Auth ---
export const login = async (dni: string, password: string): Promise<{ user: any, token: string } | null> => {
  console.log(`Using API_BASE_URL: ${API_BASE_URL}`); // For debugging
  if (dni === 'director' && password === 'password') {
    return simulateNetwork({ user: mocks.mockUsers.director, token: 'jwt-token-simulado-director' });
  }
  if (dni === 'docente' && password === 'password') {
    return simulateNetwork({ user: mocks.mockUsers.teacher, token: 'jwt-token-simulado-docente' });
  }
  return simulateNetwork(null);
};

export const logout = () => {
  // In a real app, this would invalidate the token on the server
  return Promise.resolve();
};

// --- Nav & UI Config ---
export const getDirectorNavItems = async (): Promise<NavItem[]> => {
  return simulateNetwork(mocks.directorNavItems);
};
export const getTeacherNavItems = async (): Promise<NavItem[]> => {
  return simulateNetwork(mocks.teacherNavItems);
};

// --- Dashboard ---
export const getDashboardData = async () => {
  // In a real API, this would fetch KPIs, tasks, and events in one call
  const kpis = { activeStudents: mocks.students.length, attendanceToday: 95, dailyIncidents: 3, pendingActs: mocks.actas.filter(a => a.status === 'Pendiente').length };
  const tasks = mocks.tasks;
  const events = mocks.events;
  const quickActions = mocks.directorQuickActions;
  return simulateNetwork({ kpis, tasks, events, quickActions });
};

export const getTeacherDashboardData = async () => {
    const quickActions = mocks.teacherQuickActions;
    return simulateNetwork({ quickActions });
}

export const getAcademicSummary = async () => {
  const pendingDocs = (await getActas({ status: 'Pendiente' })).slice(0, 3);
  
  const summary = {
    notesProgress: 78,
    atRiskStudents: mocks.atRiskStudents,
    pendingDocs,
    notesProgressHistory: mocks.notesProgressHistory,
    alerts: mocks.alerts,
    gradeDistribution: mocks.gradeDistribution,
    topFailingSubjects: mocks.topFailingSubjects
  };

  return simulateNetwork(summary, 500);
};

export const getTeacherNotesProgress = async (filters: { level?: string; status?: string; search?: string; page?: number; limit?: number } = {}) => {
  const { level = 'Todos los niveles', status = 'Todos', search = '', page = 1, limit = 10 } = filters;
  
  let filteredTeachers = [...mocks.teacherNotesProgress];
  
  if (search) {
    filteredTeachers = filteredTeachers.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));
  }

  // Note: Mock level filtering is simplified
  if (level && level !== 'Todos los niveles') {
    filteredTeachers = filteredTeachers.filter(t => t.role.toLowerCase().includes(level.toLowerCase()));
  }

  if (status && status !== 'Todos') {
    const statusMap: { [key: string]: string } = {
      'Al día (≥80%)': 'al-dia',
      'Atrasados (50-79%)': 'en-riesgo',
      'Muy atrasados (<50%)': 'atrasado'
    };
    const targetStatus = statusMap[status];
    if (targetStatus) {
      filteredTeachers = filteredTeachers.filter(t => t.progressStatus === targetStatus);
    }
  }

  const totalItems = filteredTeachers.length;
  const paginatedTeachers = filteredTeachers.slice((page - 1) * limit, page * limit);

  return simulateNetwork({
    data: paginatedTeachers,
    totalPages: Math.ceil(totalItems / limit),
    totalItems,
  }, 500);
};

export const sendTeacherReminder = async (teacherId: string) => {
    console.log(`Simulating sending reminder to teacher ${teacherId}`);
    return simulateNetwork({ success: true }, 1000);
};

export const getTeacherDetails = async (teacherId: string): Promise<{ teacher: TeacherProgress; courses: CourseProgress[] } | null> => {
    const teacher = mocks.teacherNotesProgress.find(t => t.dni === teacherId);
    if (!teacher) return simulateNetwork(null);

    const courses: CourseProgress[] = teacher.courses.map((course, i) => {
        const totalStudents = Math.floor(Math.random() * 10) + 25; // 25-35 students
        return {
            id: `${teacher.dni}-course-${i}`,
            name: `${course.area} - ${course.grade} "${course.section}"`,
            totalStudents: totalStudents,
            students: mocks.generateStudentProgressForCourse(`${course.area}-${course.grade}-${course.section}`, totalStudents)
        };
    });

    return simulateNetwork({ teacher, courses });
};


// --- Users ---
export const getUsers = async (): Promise<GenericUser[]> => {
    // This would fetch all users. For now, returning empty as it was based on Firestore.
    // In a real implementation, you would populate mocks.students, mocks.staff, etc.
    return simulateNetwork([...mocks.students, ...mocks.staff, ...mocks.parents]);
};

export const getStudents = async (): Promise<Student[]> => {
    return simulateNetwork(mocks.students);
};

// --- QR Scanner / Attendance ---
export const getAttendanceForToday = async () => {
    return simulateNetwork([]); // Return empty for now
}

export const recordAttendance = async (record: any) => {
    console.log("Simulating recording attendance:", record);
    // Here we would push the record to a mock array to simulate DB write
    return simulateNetwork(record);
}

export const getDailyAttendanceRecords = async () => {
    return simulateNetwork(mocks.attendanceRecords);
}

// --- Tasks ---
export const getTasks = async (): Promise<Task[]> => {
    return simulateNetwork(mocks.tasks);
}

export const createTask = async (text: string, priority: Task['priority']): Promise<Task> => {
    const newTask: Task = { id: Date.now().toString(), text, priority, status: 'Pendiente', createdAt: new Date().toISOString() };
    mocks.tasks.unshift(newTask);
    return simulateNetwork(newTask);
};

export const toggleTaskStatus = async (taskId: string, currentStatus: Task['status']): Promise<Task | undefined> => {
    const task = mocks.tasks.find(t => t.id === taskId);
    if(task) {
        const nextStatus: Record<Task['status'], Task['status']> = {
            'Pendiente': 'En progreso',
            'En progreso': 'Completo',
            'Completo': 'Pendiente'
        };
        task.status = nextStatus[currentStatus];
        return simulateNetwork(task);
    }
    return simulateNetwork(undefined);
};

// --- Roles & Permissions ---
export const getRoles = async () => {
    return simulateNetwork({ roles: mocks.roles, modules: mocks.permissionModules });
};

// --- Activity Log ---
export const getActivityLogs = async () => {
    return simulateNetwork(mocks.activityLogs);
};

// --- Communications ---
export const getAutomaticNotifications = async () => {
    return simulateNetwork(mocks.automaticNotifications);
}

export const getAutomaticSendHistory = async () => {
    return simulateNetwork(mocks.automaticSendHistory);
};

export const getCommunications = async () => {
    return simulateNetwork(mocks.communications);
}

export const getSentMessages = async () => {
    return simulateNetwork(mocks.sentMessages);
}

export const getCommunicationSettings = async () => {
    return simulateNetwork(mocks.communicationSettings, 600);
};

export const saveSignature = async (signatureData: any) => {
    console.log("Saving signature:", signatureData);
    return simulateNetwork({ success: true }, 500);
};

export const saveTemplates = async (templates: any) => {
    console.log("Saving templates:", templates);
    return simulateNetwork({ success: true }, 500);
};

export const saveChannels = async (channels: any) => {
    console.log("Saving channels config:", channels);
    return simulateNetwork({ success: true }, 500);
};

export const saveNotificationPrefs = async (prefs: any) => {
    console.log("Saving notification preferences:", prefs);
    return simulateNetwork({ success: true }, 500);
};

export const savePermissions = async (permissions: any) => {
    console.log("Saving permissions:", permissions);
    return simulateNetwork({ success: true }, 500);
};


// --- Resources & Financials ---
export const getFinancials = async () => {
    return simulateNetwork({ transactions: mocks.transactions, studentPayments: mocks.studentPayments });
}
export const getResources = async () => {
    return simulateNetwork(mocks.resources);
}
export const getLoans = async () => {
    return simulateNetwork(mocks.loans);
}

// --- Actas ---
export const getActas = async (filters?: { status?: 'Pendiente' | 'Aprobado' | 'Rechazado' }): Promise<Acta[]> => {
    let actasData = mocks.actas;
    if (filters?.status) {
        actasData = actasData.filter(a => a.status === filters.status);
    }
    return simulateNetwork(actasData.sort((a,b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime()), 500);
};

export const getActaDetail = async (actaId: string): Promise<ActaDetail | undefined> => {
    return simulateNetwork(mocks.actaDetails(actaId), 700);
};

export const approveActa = async (actaId: string): Promise<{ success: boolean }> => {
    const acta = mocks.actas.find(a => a.id === actaId);
    if (acta) {
        acta.status = 'Aprobado';
        return simulateNetwork({ success: true }, 1000);
    }
    return simulateNetwork({ success: false }, 1000);
};

export const rejectActa = async (actaId: string, observations: string): Promise<{ success: boolean }> => {
    const acta = mocks.actas.find(a => a.id === actaId);
    if (acta) {
        acta.status = 'Rechazado';
        console.log(`Acta ${actaId} rechazada con observaciones: ${observations}`);
        return simulateNetwork({ success: true }, 1000);
    }
    return simulateNetwork({ success: false }, 1000);
};

// --- Libretas (Report Cards) ---
export const getAcademicPeriods = async (): Promise<AcademicPeriod[]> => {
  return simulateNetwork(mocks.academicPeriods);
};

export const getReportCardPreview = async (studentId: string): Promise<StudentReportCardData | null> => {
  const student = mocks.students.find(s => s.documentNumber === studentId);
  if (student) {
    return simulateNetwork(mocks.generateReportCardData(student));
  }
  return simulateNetwork(null);
};

export const generateBulkReportCards = async (filters: any): Promise<{ success: boolean }> => {
  console.log('Simulating bulk report card generation with filters:', filters);
  // Simulate a long process
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ success: true });
    }, 3000);
  });
};

// --- Official Reports (UGEL/MINEDU) ---
export const getGeneratedReports = async (): Promise<GeneratedReport[]> => {
    return simulateNetwork(mocks.generatedReports, 600);
};

const generateReport = async (reportName: string, filters: any) => {
    console.log(`Generating report '${reportName}' with filters:`, filters);
    // Simulate long generation time
    await new Promise(resolve => setTimeout(resolve, 2500));
    // In a real app, this would return a file stream or a download URL
    return { success: true, downloadUrl: `/mock-download/${reportName.replace(/\s/g, '_')}.pdf` };
};

export const generateNominaMatricula = (filters: any) => generateReport('Nómina de Matrícula', filters);
export const generateActaConsolidada = (filters: any) => generateReport('Acta Consolidada', filters);
export const generateEstudiantesDesaprobados = (filters: any) => generateReport('Estudiantes Desaprobados', filters);
export const generateEstadisticasInstitucionales = (filters: any) => generateReport('Estadísticas Institucionales', filters);

// --- Academic Configuration ---
export const getAcademicConfigData = async () => {
  const teachers = mocks.staff.filter(s => s.category === 'Docente');
  return simulateNetwork({
    // FIX: Corrected property name from 'mockAcademicPeriods' to 'academicPeriods'.
    periods: mocks.academicPeriods,
    gradingConfig: mocks.gradingSystemConfig,
    academicLoad: mocks.academicLoad,
    teachers: teachers,
  }, 800);
};

export const updateAcademicPeriod = async (period: any) => {
  console.log("Updating academic period:", period);
  return simulateNetwork({ success: true });
};

export const updateGradingSystemConfig = async (config: any) => {
  console.log("Updating grading system config:", config);
  return simulateNetwork({ success: true });
};

export const updateAcademicLoad = async (assignment: any) => {
  console.log("Updating academic load assignment:", assignment);
  return simulateNetwork({ success: true });
};

// --- Malla Curricular ---
export const getCurriculum = async (): Promise<CurriculumStructure> => {
  return simulateNetwork(mocks.curriculum, 800);
};

export const updateCurriculumArea = async (area: any) => {
  console.log("Updating curriculum area:", area);
  return simulateNetwork({ success: true });
};

export const addCompetency = async (areaId: string, competency: any) => {
  console.log(`Adding competency to area ${areaId}:`, competency);
  return simulateNetwork({ success: true });
};

export const updateCompetency = async (competency: any) => {
  console.log("Updating competency:", competency);
  return simulateNetwork({ success: true });
};