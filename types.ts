import { LucideProps } from 'lucide-react';
import React from 'react';

export type UserStatus = 'Activo' | 'Inactivo' | 'Suspendido' | 'Egresado' | 'Pendiente';
export type Sede = 'Norte' | 'Sur';

export interface NavItem {
  to: string;
  text: string;
  icon: React.ComponentType<LucideProps>;
}

export type DocType = 'DNI' | 'CE' | 'Pasaporte';
export type EnrollmentType = 'Continuidad' | 'Ingresante' | 'Traslado';
export type EnrollmentCondition = 'Promovido' | 'Repitente' | 'Regular';
export type EnrollmentStatus = 'Pre-matriculado' | 'Matriculado' | 'Trasladado' | 'Retirado' | 'Pendiente';
export type ExonerationArea = 'Religión' | 'Educación Física';

export interface Exoneration {
  area: ExonerationArea;
  rdNumber: string;
  rdDate: string; // YYYY-MM-DD
  attachmentUrl?: string;
  isVigente: boolean;
}

export interface Student {
  documentNumber: string;
  studentCode: string;
  paternalLastName: string;
  maternalLastName: string;
  names: string;
  fullName: string;
  gender: 'Hombre' | 'Mujer';
  birthDate: string;
  grade: string;
  section: string;
  avatarUrl: string;
  photoUrl?: string;
  tutorIds: string[];
  enrollmentStatus: EnrollmentStatus;
  status: UserStatus;
  sede: Sede;
  lastLogin?: string | null;
  condition: EnrollmentCondition;
  tags: string[];
  docType?: DocType;
  enrollmentType?: EnrollmentType;
  exonerations?: Exoneration[];
  // --- Ficha 360° KPIs ---
  averageGrade: number; // Promedio ponderado del bimestre actual
  attendancePercentage: number; // Porcentaje de asistencia del bimestre
  tardinessCount: number; // Conteo de tardanzas en el bimestre
  behaviorIncidents: number; // Conteo de incidencias de convivencia
  academicRisk: boolean; // Indicador de riesgo académico
}

export interface Staff {
  dni: string;
  name: string;
  area: string;
  role: string;
  avatarUrl: string;
  category: 'Docente' | 'Administrativo' | 'Apoyo' | 'Director';
  status: UserStatus;
  sede: Sede;
  lastLogin?: string | null;
  tags: string[];
  // --- Ficha 360° KPIs ---
  notesProgress?: number; // Porcentaje de avance en carga de notas
  attendancePercentage?: number; // Porcentaje de asistencia del personal
}

export interface TeacherProgress extends Staff {
  courses: { area: string; grade: string; section: string }[];
  totalStudents: number;
  studentsWithNotes: number;
  progress: number;
  lastUpdate: string;
  progressStatus: 'al-dia' | 'en-riesgo' | 'atrasado';
  pendingActs: number;
}

export interface StudentProgress {
  id: string;
  name: string;
  hasNote: boolean;
  gradeLiteral: 'AD' | 'A' | 'B' | 'C' | null;
}

export interface CourseProgress {
  id: string;
  name: string;
  totalStudents: number;
  students: StudentProgress[];
}

export interface ParentTutor {
  dni: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  relation: string;
  status: UserStatus;
  sede: Sede;
  lastLogin?: string | null;
  verified: boolean;
  tags: string[];
}

export type GenericUser = Student | Staff | ParentTutor;

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade?: string;
  section?: string;
  timestamp: string; // ISO 8601 Date String for sortability
  status: 'Presente' | 'Tarde' | 'Ausente' | 'presente' | 'tarde' | 'ausente';
  justificationStatus?: 'Justificada' | 'Injustificada' | 'N/A';
  synced: boolean;
}

export interface AutomaticNotification {
  id: string;
  studentName: string;
  studentId: string;
  type: 'Entrada' | 'Salida' | 'Inasistencia';
  message: string;
  timestamp: string; // ISO date string
  status: 'En cola' | 'Enviado' | 'Entregado' | 'Leído' | 'Fallido';
  error?: string;
}

export interface Notification {
  id: number;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    path: string;
  };
}

export type PermissionModuleKey =
  | 'estudiantes'
  | 'docentes'
  | 'administrativos'
  | 'padres'
  | 'academico'
  | 'asistencia'
  | 'comunicaciones'
  | 'reportes';

export interface Permissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface PermissionModule {
  key: PermissionModuleKey;
  label: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Record<PermissionModuleKey, Permissions>;
}

export interface Vacancy {
  grade: string;
  total: number;
  enrolled: number;
}

export interface AcademicPeriod {
  id: string;
  name: string;
  type: 'Bimestre' | 'Trimestre' | 'Semestre';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: 'Activo' | 'Cerrado' | 'Próximo';
}

export interface Competency {
  id: string;
  name: string;
  description: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string; // ISO date string
  user: string; // User who performed the action
  userAvatar: string;
  action:
    | 'Creación'
    | 'Actualización'
    | 'Cambio de Estado'
    | 'Reseteo de Contraseña'
    | 'Exportación'
    | 'Acceso Administrativo'
    | 'Invitación Enviada'
    | 'Inicio de Sesión'
    | 'Generar Carnet';
  details: string;
  targetUser?: string; // User who was affected
  ipAddress?: string;
}

export interface SavedView {
  id: string;
  name: string;
  filters: any;
}

export interface Task {
  id: string;
  text: string;
  status: 'Completo' | 'En progreso' | 'Pendiente';
  priority: 'high' | 'medium' | 'low';
  createdAt?: string;
}

export type UserRole = 'Docente' | 'Administrativo' | 'Apoyo' | 'Director' | 'Estudiante' | 'Apoderado';
export type UserLevel = 'Inicial' | 'Primaria' | 'Secundaria' | 'N/A';
export type SortConfig = { key: string; direction: 'asc' | 'desc' };
export type ConfirmationModalState = {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: (reason?: string) => void;
  confirmText?: string;
  confirmClass?: string;
  withReason?: boolean;
};
export interface ScheduleModalState {
  isOpen: boolean;
  onConfirm: (date: string) => void;
  users: GenericUser[];
}

export interface SearchTag {
  value: string;
  displayValue: string;
  type: 'keyword' | 'grade' | 'status';
  isValid: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: 'Examen' | 'Feriado' | 'Reunión' | 'Actividad' | 'UGEL' | 'Gestión' | 'Cívico';
  description?: string;
}

export interface Acta {
  id: string;
  code: string;
  period: string;
  teacherId: string;
  teacherName: string;
  teacherAvatarUrl: string;
  course: string;
  grade: string;
  section: string;
  studentCount: number;
  submissionDate: string; // ISO string
  status: 'Pendiente' | 'Aprobado' | 'Rechazado';
}

export interface ActaStudentGrade {
  order: number;
  id: string;
  name: string;
  avatarUrl: string;
  studentCode: string;
  gradeLiteral: 'AD' | 'A' | 'B' | 'C';
  teacherObservation?: string;
}

export interface ActaDetail extends Acta {
  stats: {
    ad: { count: number; percentage: number };
    a: { count: number; percentage: number };
    b: { count: number; percentage: number };
    c: { count: number; percentage: number };
  };
  studentGrades: ActaStudentGrade[];
  changeHistory?: any[];
}

export interface CompetencyGrade {
  competency: string;
  grade: 'AD' | 'A' | 'B' | 'C';
}

export interface AreaGrades {
  area: string;
  competencies: CompetencyGrade[];
}

export interface StudentReportCardData {
  student: Student;
  period: string;
  grades: AreaGrades[];
  generalObservations?: string;
  tutorName?: string;
}

export interface GeneratedReport {
  id: string;
  type: string;
  filtersApplied: string;
  generatedBy: string;
  generationDate: string; // ISO string
}

export interface AcademicLoadAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherAvatarUrl: string;
  area: string;
  grade: string;
  section: string;
  studentCount: number;
  weeklyHours: number;
  status: 'Activo' | 'Inactivo';
}

export interface GradingSystemConfig {
  inicialYPrimaria: 'Literal' | 'Vigesimal';
  secundaria: 'Literal' | 'Vigesimal';
}

export interface PerformanceCriteria {
  ad: string[];
  a: string[];
  b: string[];
  c: string[];
}

export interface CurriculumCompetency {
  id: string;
  code: string;
  description: string;
  status: 'Activo' | 'Inactivo';
  performanceCriteria: PerformanceCriteria;
}

export interface CurriculumArea {
  id: string;
  name: string;
  icon: string; // Emoji or icon name
  description: string;
  suggestedHours: number;
  competencies: CurriculumCompetency[];
}

export interface CurriculumStructure {
  inicial: CurriculumArea[];
  primaria: CurriculumArea[];
  secundaria: CurriculumArea[];
}

// --- Communications Page Types ---
export interface SentMessageRecipient {
  name: string;
  type: 'Apoderado' | 'Docente';
  status: 'Leído' | 'Entregado' | 'Enviado';
  readTimestamp?: string;
}

export interface SentMessage {
  id: string;
  timestamp: string;
  subject: string;
  message: string;
  recipients: {
    type: 'Individual' | 'Grupo Pequeño' | 'Grupo Clase' | 'Grupo Masivo';
    description: string;
    list: SentMessageRecipient[];
  };
  messageType: 'Individual' | 'Comunicado' | 'Automático' | 'Plantilla';
  status: 'Leído' | 'Enviado' | 'En cola' | 'Fallido';
  readStats?: {
    read: number;
    total: number;
  };
}

// --- AsistenciaPage Types ---
export type Level = 'Todos' | 'Inicial' | 'Primaria' | 'Secundaria';
export type TimeRange = 'Hoy' | 'Semana' | 'Mes' | 'Bimestre';
export type PopulationFocus = 'Estudiantes' | 'Docentes';
