import {
  NavItem,
  Role,
  PermissionModule,
  PermissionModuleKey,
  Permissions,
  AcademicPeriod,
  Competency,
  CalendarEvent,
  ActivityLog,
  Student,
  Staff,
  ParentTutor,
  AutomaticNotification,
  StudentProgress,
  Acta,
  ActaDetail,
  StudentReportCardData,
  GeneratedReport,
  AcademicLoadAssignment,
  GradingSystemConfig,
  CurriculumStructure,
  Task,
  GenericUser,
} from '@/types';
import {
  Home,
  BookOpen,
  FileSpreadsheet,
  MessageSquare,
  Briefcase,
  HelpCircle,
  UsersRound,
  ClipboardCheck,
  Warehouse,
  Settings,
  Edit,
  BookCheck as BookCheckTeacher,
  QrCode,
  Sparkles,
  BookCheck as BookCheckAction,
  FileText,
  ClipboardList,
  Calendar,
} from 'lucide-react';

// --- Static Data Imports ---
import { students as staticStudents } from '@/data/students';
import { staff as staticStaff } from '@/data/staff';
import { parents as staticParents } from '@/data/parents';

// --- Use static data ---
export const students: Student[] = staticStudents;
export const staff: Staff[] = staticStaff;
export const parents: ParentTutor[] = staticParents;


// --- Mock Users for Auth ---
export const mockUsers = {
  director: { name: 'Ángel G. Morales', role: 'director' },
  teacher: { name: 'Docente Genérico', role: 'teacher' },
};

// --- From data/nav.ts ---
export let directorNavItems: NavItem[] = [
  { to: '/', text: 'Inicio', icon: Home },
  { to: '/usuarios', text: 'Usuarios', icon: UsersRound },
  { to: '/matricula', text: 'Matrícula', icon: ClipboardList },
  { to: '/academico', text: 'Académico', icon: BookOpen },
  { to: '/asistencia', text: 'Asistencia', icon: ClipboardCheck },
  { to: '/asistencia/scan', text: 'Scanner QR', icon: QrCode },
  { to: '/comunicaciones', text: 'Mensajes', icon: MessageSquare },
  { to: '/reportes', text: 'Reportes', icon: FileSpreadsheet },
  { to: '/recursos', text: 'Recursos', icon: Warehouse },
  { to: '/admin', text: 'Finanzas', icon: Briefcase },
  { to: '/settings', text: 'Configuración', icon: Settings },
  { to: '/ayuda', text: 'Ayuda', icon: HelpCircle },
];

export let teacherNavItems: NavItem[] = [
  { to: '/', text: 'Inicio', icon: Home },
  { to: '/mis-cursos', text: 'Mis Cursos', icon: BookOpen },
  { to: '/asistencia', text: 'Asistencia', icon: ClipboardCheck },
  { to: '/calificaciones', text: 'Calificaciones', icon: BookCheckTeacher },
  { to: '/tareas', text: 'Tareas', icon: ClipboardList },
  { to: '/comunicaciones', text: 'Comunicación', icon: MessageSquare },
  { to: '/horario', text: 'Horario', icon: Calendar },
  { to: '/reportes', text: 'Reportes', icon: FileSpreadsheet },
];

// --- From data/dashboard.ts ---
export let directorQuickActions = [
  { text: 'Tomar Asistencia QR', icon: QrCode, path: '/asistencia/scan' },
  { text: 'Revisar Carga de Notas', icon: BookOpen, path: '/academico/avance-docentes' },
  { text: 'Enviar Comunicado', icon: MessageSquare, path: '/comunicaciones' },
  { text: 'Generar Reporte UGEL', icon: FileSpreadsheet, path: '/reportes' },
];

export let teacherQuickActions = [
  {
    text: 'Tomar Asistencia QR',
    icon: QrCode,
    path: '/asistencia/scan',
    styleClasses: 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300',
  },
  {
    text: 'Revisar Notas',
    icon: BookCheckAction,
    path: '/registrar-notas',
    styleClasses: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300',
  },
  {
    text: 'Nuevo Comunicado',
    icon: MessageSquare,
    path: '/comunicaciones',
    styleClasses: 'bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-300',
  },
  {
    text: 'Generar Reporte UGEL',
    icon: FileText,
    path: '/reportes',
    styleClasses: 'bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300',
  },
  {
    text: 'Ver Prompt del Sistema',
    icon: Sparkles,
    path: '#prompt',
    styleClasses: 'bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-300',
  },
];


// --- From data/roles.ts ---
const allPermissionModules: PermissionModule[] = [
    { key: 'estudiantes', label: 'Estudiantes' },
    { key: 'docentes', label: 'Docentes' },
    { key: 'administrativos', label: 'Administrativos' },
    { key: 'padres', label: 'Padres/Tutores' },
    { key: 'academico', label: 'Gestión Académica' },
    { key: 'asistencia', label: 'Asistencia' },
    { key: 'comunicaciones', label: 'Mensajes' },
    { key: 'reportes', label: 'Reportes' },
];

const generatePermissions = (rules: Partial<Record<PermissionModuleKey, { v?: boolean; c?: boolean; e?: boolean; d?: boolean }>>): Record<PermissionModuleKey, Permissions> => {
    const permissions: any = {};
    allPermissionModules.forEach(module => {
        permissions[module.key] = {
            view: rules[module.key]?.v ?? false,
            create: rules[module.key]?.c ?? false,
            edit: rules[module.key]?.e ?? false,
            delete: rules[module.key]?.d ?? false,
        };
    });
    return permissions;
};

export const roles: Role[] = [
    {
        id: 'director',
        name: 'Director',
        description: 'Acceso total a todos los módulos y configuraciones del sistema.',
        permissions: generatePermissions({
            estudiantes: { v: true, c: true, e: true, d: true },
            docentes: { v: true, c: true, e: true, d: true },
            administrativos: { v: true, c: true, e: true, d: true },
            padres: { v: true, c: true, e: true, d: true },
            academico: { v: true, c: true, e: true, d: true },
            asistencia: { v: true, c: true, e: true, d: true },
            comunicaciones: { v: true, c: true, e: true, d: true },
            reportes: { v: true, c: true, e: true, d: true },
        }),
    },
    {
        id: 'docente',
        name: 'Docente',
        description: 'Acceso a sus cursos, estudiantes, registro de notas y comunicación con padres.',
        permissions: generatePermissions({
            estudiantes: { v: true },
            academico: { v: true, e: true },
            asistencia: { v: true, e: true },
            comunicaciones: { v: true, c: true },
        }),
    },
    {
        id: 'secretaria',
        name: 'Secretaría Académica',
        description: 'Acceso a gestión de matrícula, usuarios y reportes básicos.',
        permissions: generatePermissions({
            estudiantes: { v: true, c: true, e: true },
            docentes: { v: true },
            padres: { v: true, c: true, e: true },
            reportes: { v: true, c: true },
        }),
    },
];

export const permissionModules = allPermissionModules;

// --- From data/grades.ts ---
export const gradesAndSections = {
  inicial: { '3 Años': ['A', 'B'], '4 Años': ['A', 'B'], '5 Años': ['A', 'B'] },
  primaria: {
    '1° Grado': ['A', 'B', 'C'],
    '2° Grado': ['A', 'B', 'C'],
    '3° Grado': ['A', 'B'],
    '4° Grado': ['A', 'B'],
    '5° Grado': ['A', 'B'],
    '6° Grado': ['A', 'B'],
  },
  secundaria: {
    '1° Año': ['A', 'B', 'C'],
    '2° Año': ['A', 'B', 'C'],
    '3° Año': ['A', 'B'],
    '4° Año': ['A', 'B'],
    '5° Año': ['A', 'B'],
  },
};

const lastNames = ["Garcia", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Perez", "Sanchez", "Ramirez", "Torres"];
const firstNamesMale = ["Jose", "Luis", "Carlos", "Juan", "Jorge", "Pedro", "Manuel", "Miguel", "Angel", "Francisco"];
const firstNamesFemale = ["Maria", "Ana", "Laura", "Sofia", "Carmen", "Isabel", "Marta", "Lucia", "Elena", "Pilar"];

const getRandom = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];


// --- From data/events.ts ---
export let events: CalendarEvent[] = [
  { id: '1', title: 'Examen Mensual de Matemática', date: '2025-10-15', category: 'Examen' },
  { id: '2', title: 'Día de la Canción Criolla', date: '2025-10-31', category: 'Actividad' },
  { id: '3', title: 'Reunión de Padres de Familia - 5° Grado', date: '2025-10-20', category: 'Reunión' },
  { id: '4', title: 'Combate de Angamos', date: '2025-10-08', category: 'Feriado' },
];

// --- Other mocks ---
// FIX: Added explicit Task[] type to ensure type compatibility.
export let tasks: Task[] = [
    { id: '1', text: 'Revisar actas pendientes de 5to grado', status: 'En progreso', priority: 'high' },
    { id: '2', text: 'Preparar agenda para reunión de coordinación', status: 'Pendiente', priority: 'medium' },
    { id: '3', text: 'Enviar comunicado sobre campaña de salud', status: 'Pendiente', priority: 'low' },
    { id: '4', text: 'Firmar reportes de UGEL', status: 'Completo', priority: 'high' },
];

export let activityLogs: ActivityLog[] = [
    { id: '1', timestamp: new Date().toISOString(), user: 'Ángel G. Morales', userAvatar: `https://i.pravatar.cc/150?u=director`, action: 'Inicio de Sesión', details: 'Acceso exitoso al sistema.' },
    { id: '2', timestamp: new Date(Date.now() - 3600000).toISOString(), user: 'Secretaría Académica', userAvatar: `https://i.pravatar.cc/150?u=secretaria`, action: 'Actualización', details: 'Actualizó la ficha del estudiante Juan Perez.', targetUser: 'Juan Perez' },
    { id: '3', timestamp: new Date(Date.now() - 7200000).toISOString(), user: 'Ángel G. Morales', userAvatar: `https://i.pravatar.cc/150?u=director`, action: 'Generar Carnet', details: 'Generó carnet para la sección 5to A.', targetUser: 'N/A' },
];

export let automaticNotifications: AutomaticNotification[] = [
    { id: '1', studentName: 'Perez, Juan', studentId: '123', type: 'Entrada', message: 'Llegó a las 7:55 AM', timestamp: new Date().toISOString(), status: 'Enviado' },
    { id: '2', studentName: 'Garcia, Maria', studentId: '456', type: 'Inasistencia', message: 'No registró asistencia hoy', timestamp: new Date().toISOString(), status: 'Fallido', error: 'Número no registrado en WhatsApp' },
];

export const atRiskStudents = students.filter(s => s.academicRisk).slice(0, 5).map(s => ({
    id: s.documentNumber,
    name: s.fullName,
    avatarUrl: s.avatarUrl,
    grade: `${s.grade} "${s.section}"`,
    average: s.averageGrade,
    principalProblema: s.averageGrade < 11 ? 'Bajo promedio en Matemática' : '3 faltas consecutivas',
}));

export const notesProgressHistory = [
    { period: 'Bim I', progress: 98 },
    { period: 'Bim II', progress: 95 },
    { period: 'Bim III', progress: 85 },
    { period: 'Bim IV', progress: 78 },
];

export const alerts = [
    { id: 1, type: 'Crítico', title: '5 Actas Sin Aprobar', message: 'Hay 5 actas del Bimestre III que requieren su aprobación urgente.', action: { label: 'Revisar Actas', path: '/academico/actas-certificados' } },
    { id: 2, type: 'Importante', title: '12 Estudiantes en Riesgo', message: 'Se han detectado 12 estudiantes con riesgo académico por notas o inasistencias.', action: { label: 'Ver Estudiantes', path: '/academico/monitoreo-estudiantes' } },
];

export const gradeDistribution = { ad: { count: 150, percentage: 15 }, a: { count: 450, percentage: 45 }, b: { count: 300, percentage: 30 }, c: { count: 100, percentage: 10 } };
export const topFailingSubjects = [{ subject: 'Matemática', count: 45 }, { subject: 'Comunicación', count: 32 }];

export const teacherNotesProgress: any[] = staff.filter(s => s.category === 'Docente').map(t => ({
    ...t,
    courses: [{ area: 'Matemática', grade: '5°', section: 'A' }, { area: 'Matemática', grade: '5°', section: 'B' }],
    totalStudents: 60,
    studentsWithNotes: Math.floor((t.notesProgress || 0) / 100 * 60),
    progress: t.notesProgress || 0,
    lastUpdate: new Date(Date.now() - Math.random() * 1000 * 3600 * 24 * 5).toISOString(),
    progressStatus: t.notesProgress && t.notesProgress >= 80 ? 'al-dia' : (t.notesProgress && t.notesProgress >= 50 ? 'en-riesgo' : 'atrasado'),
    pendingActs: t.notesProgress && t.notesProgress < 100 ? 1 : 0,
}));

export const generateStudentProgressForCourse = (courseId: string, total: number): StudentProgress[] => {
    // FIX: Refactor `Array.from` to use a separate `.map()` call to fix a TypeScript error
    return Array.from({ length: total }).map((_, i) => {
        const hasNote = Math.random() > 0.15;
        return {
            id: `${courseId}-student-${i}`,
            name: `${getRandom(lastNames)}, ${getRandom(firstNamesMale)}`,
            hasNote,
            gradeLiteral: hasNote ? getRandom(['AD', 'A', 'B', 'C']) : null,
        }
    });
};

export const attendanceRecords = students.slice(0, 15).map(s => ({
    id: s.documentNumber,
    studentId: s.documentNumber,
    studentName: s.fullName,
    timestamp: new Date().toISOString(),
    status: getRandom(['Presente', 'Tarde', 'Ausente']),
    justificationStatus: getRandom(['Justificada', 'Injustificada', 'N/A']),
    synced: true,
}));

// FIX: Refactor Array.from to use .map() for consistency and to avoid potential typing issues.
export const communications = Array.from({ length: 15 }).map((_, i) => ({
    id: i.toString(),
    sender: i % 3 === 0 ? 'Sistema' : (i % 3 === 1 ? 'Ana García (Docente)' : 'Juan Perez (Apoderado)'),
    senderRole: i % 3 === 0 ? 'Sistema' : (i % 3 === 1 ? 'Docente' : 'Apoderado') as 'Docente' | 'Apoderado' | 'Sistema',
    senderAvatar: `https://i.pravatar.cc/150?u=msg${i}`,
    subject: i % 3 === 0 ? 'Recordatorio: Campaña de Salud' : 'Consulta sobre tarea de Matemática',
    body: 'Este es el cuerpo del mensaje...',
    timestamp: new Date(Date.now() - i * 1000 * 3600 * 5).toISOString(),
    isRead: i > 2,
    isImportant: i % 5 === 0,
    attachments: i % 4 === 0 ? [{ name: 'documento.pdf', size: '1.2MB', type: 'pdf' as 'pdf' | 'img' }] : [],
}));

export const sentMessages: any[] = [];
export const automaticSendHistory: any[] = [];
export const communicationSettings: any = { signature: {}, templates: [], channels: {}, notifications: {}, permissions: {}, changeHistory: [] };
export const transactions: any[] = [];
export const studentPayments: any[] = [];
export const resources: any[] = [];
export const loans: any[] = [];

export const academicPeriods: AcademicPeriod[] = [
    { id: 'BIM1', name: 'I Bimestre', type: 'Bimestre', startDate: '2025-03-03', endDate: '2025-05-09', status: 'Cerrado' },
    { id: 'BIM2', name: 'II Bimestre', type: 'Bimestre', startDate: '2025-05-12', endDate: '2025-07-18', status: 'Cerrado' },
    { id: 'BIM3', name: 'III Bimestre', type: 'Bimestre', startDate: '2025-08-04', endDate: '2025-10-10', status: 'Activo' },
    { id: 'BIM4', name: 'IV Bimestre', type: 'Bimestre', startDate: '2025-10-13', endDate: '2025-12-19', status: 'Próximo' },
];

export const generatedReports: GeneratedReport[] = [
    { id: 'rep1', type: 'Nómina de Matrícula', filtersApplied: 'Nivel: Primaria, Grado: Todos', generatedBy: 'Secretaría', generationDate: new Date().toISOString() },
    { id: 'rep2', type: 'Acta Consolidada', filtersApplied: 'Periodo: II Bimestre, Grado: 5° A', generatedBy: 'Dirección', generationDate: new Date(Date.now() - 86400000).toISOString() },
];

export const gradingSystemConfig: GradingSystemConfig = {
    inicialYPrimaria: 'Literal',
    secundaria: 'Literal',
};

export const academicLoad: AcademicLoadAssignment[] = [
    { id: 'load1', teacherId: '20304050', teacherName: 'GARCIA, ANA', teacherAvatarUrl: 'https://i.pravatar.cc/150?u=20304050', area: 'Matemática', grade: '5° Año', section: 'A', studentCount: 32, weeklyHours: 6, status: 'Activo' },
    { id: 'load2', teacherId: '30405060', teacherName: 'PEREZ, JUAN', teacherAvatarUrl: 'https://i.pravatar.cc/150?u=30405060', area: 'Comunicación', grade: '2° Grado', section: 'B', studentCount: 28, weeklyHours: 5, status: 'Activo' },
];

export const curriculum: CurriculumStructure = {
    inicial: [],
    primaria: [
        {
            id: 'area-mat-pri', name: 'Matemática', icon: '🔢', description: 'Desarrolla el pensamiento lógico y la resolución de problemas.', suggestedHours: 5,
            competencies: [
                { id: 'comp-mat-1', code: 'C1', description: 'Resuelve problemas de cantidad', status: 'Activo', performanceCriteria: { ad: ['Criterio AD...'], a: ['Criterio A...'], b: ['Criterio B...'], c: ['Criterio C...'] } },
                { id: 'comp-mat-2', code: 'C2', description: 'Resuelve problemas de regularidad, equivalencia y cambio', status: 'Activo', performanceCriteria: { ad: ['Criterio AD...'], a: ['Criterio A...'], b: ['Criterio B...'], c: ['Criterio C...'] } },
            ]
        },
        {
            id: 'area-com-pri', name: 'Comunicación', icon: '📝', description: 'Desarrolla habilidades comunicativas orales y escritas.', suggestedHours: 5,
            competencies: [
                { id: 'comp-com-1', code: 'C1', description: 'Se comunica oralmente en su lengua materna', status: 'Activo', performanceCriteria: { ad: ['Criterio AD...'], a: ['Criterio A...'], b: ['Criterio B...'], c: ['Criterio C...'] } },
            ]
        }
    ],
    secundaria: [
        {
            id: 'area-mat-sec', name: 'Matemática', icon: '➗', description: 'Profundiza en el razonamiento matemático y abstracto.', suggestedHours: 6,
            competencies: [
                 { id: 'comp-mat-sec-1', code: 'C1', description: 'Resuelve problemas de cantidad', status: 'Activo', performanceCriteria: { ad: ['Criterio AD...'], a: ['Criterio A...'], b: ['Criterio B...'], c: ['Criterio C...'] } },
            ]
        }
    ]
};

export const actas: Acta[] = [
    {
        id: 'acta-001',
        code: 'ACT-MAT-5A-B3',
        period: 'III Bimestre',
        teacherId: '20304050',
        teacherName: 'GARCIA, ANA',
        teacherAvatarUrl: 'https://i.pravatar.cc/150?u=20304050',
        course: 'Matemática',
        grade: '5° Año',
        section: 'A',
        studentCount: 32,
        submissionDate: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
        status: 'Pendiente',
    },
    {
        id: 'acta-002',
        code: 'ACT-COM-2B-B3',
        period: 'III Bimestre',
        teacherId: '30405060',
        teacherName: 'PEREZ, JUAN',
        teacherAvatarUrl: 'https://i.pravatar.cc/150?u=30405060',
        course: 'Comunicación',
        grade: '2° Grado',
        section: 'B',
        studentCount: 28,
        submissionDate: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
        status: 'Pendiente',
    },
    {
        id: 'acta-003',
        code: 'ACT-ART-1A-B2',
        period: 'II Bimestre',
        teacherId: '30405060',
        teacherName: 'PEREZ, JUAN',
        teacherAvatarUrl: 'https://i.pravatar.cc/150?u=30405060',
        course: 'Arte y Cultura',
        grade: '1° Grado',
        section: 'A',
        studentCount: 30,
        submissionDate: new Date(Date.now() - 86400000 * 40).toISOString(),
        status: 'Aprobado',
    },
    {
        id: 'acta-004',
        code: 'ACT-CTA-3C-B2',
        period: 'II Bimestre',
        teacherId: '20304050',
        teacherName: 'GARCIA, ANA',
        teacherAvatarUrl: 'https://i.pravatar.cc/150?u=20304050',
        course: 'Ciencia y T.',
        grade: '3° Año',
        section: 'C',
        studentCount: 31,
        submissionDate: new Date(Date.now() - 86400000 * 35).toISOString(),
        status: 'Rechazado',
    },
];

export const actaDetails = (id: string): ActaDetail | undefined => {
    const acta = actas.find(a => a.id === id);
    if (!acta) return undefined;

    const studentGrades = Array.from({ length: acta.studentCount }).map((_, i) => ({
        order: i + 1,
        id: `student-${i}`,
        name: `${getRandom(lastNames)}, ${getRandom([...firstNamesMale, ...firstNamesFemale])}`,
        avatarUrl: `https://i.pravatar.cc/150?u=student${i}`,
        studentCode: `S2025-ST${i}`,
        gradeLiteral: getRandom(['AD', 'A', 'B', 'C']) as 'AD' | 'A' | 'B' | 'C',
    }));

    const stats = studentGrades.reduce((acc, s) => {
        (acc as any)[s.gradeLiteral.toLowerCase()].count++;
        return acc;
    }, { ad: { count: 0 }, a: { count: 0 }, b: { count: 0 }, c: { count: 0 } } as any);

    Object.keys(stats).forEach(key => {
        stats[key].percentage = Math.round((stats[key].count / acta.studentCount) * 100);
    });

    return {
        ...acta,
        stats,
        studentGrades,
        changeHistory: [],
    };
};
export const generateReportCardData = (student: Student): StudentReportCardData | null => null;

// More mocks can be added here as needed...