import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  UserSearch,
  FileText,
  Settings,
  TrendingUp,
  AlertTriangle,
  FileCheck2,
  Home,
  Save,
  Bell,
  Check,
  Grid3x3,
  CalendarDays,
  ClipboardPenLine,
  ChevronRight,
  BarChart2,
  Users,
  Eye,
  Info,
  ArrowUp,
  ArrowDown,
  TrendingDown,
  ArrowRight,
  Filter,
  Search as SearchIcon,
  PieChart,
  CheckCircle,
  FileWarning,
  Calendar,
  MoreVertical,
  Mail,
  RefreshCw,
  FileSymlink,
  History,
  X,
  Loader2,
  UserCheck,
  UserX,
  Download,
  FileSpreadsheet,
  ClipboardList,
  Plus,
  Trash2,
  Edit,
  BookCheck as BookCheckIcon,
  ArrowLeft,
  Lock,
  Unlock,
  Upload,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { ModulePage } from '@/layouts/ModulePage';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import { useUserStore } from '@/store/userStore';
import { useAcademicSettingsStore, AcademicLevels } from '@/store/academicSettingsStore';
import * as api from '@/services/api';
import { Staff, TeacherProgress, Acta, ActaDetail, AcademicPeriod, Student, StudentReportCardData, GeneratedReport, CurriculumStructure, CurriculumArea, CurriculumCompetency, AcademicLoadAssignment, GradingSystemConfig } from '@/types';
import Skeleton, { TableSkeleton } from '@/ui/Skeleton';
import { formatUserName, getLevel } from '@/utils/helpers';
import { toast } from 'react-hot-toast';
import Modal from '@/ui/Modal';
import Input from '@/ui/Input';
import Select from '@/ui/Select';
import Popover from '@/ui/Popover';
import IconButton from '@/ui/IconButton';
import Pagination from '@/ui/Pagination';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import { format as formatDate } from 'date-fns/format';
import { parseISO } from 'date-fns/parseISO';
import { es } from 'date-fns/locale/es';
import Checkbox from '@/ui/Checkbox';
import Textarea from '@/ui/Textarea';
import { generateReportCardPDF, generateCurriculumPDF } from '@/utils/pdfGenerator';
import KpiCard from '@/ui/KpiCard';
import { useDataStore } from '@/store/dataStore';

// --- BREADCRUMBS ---
const AcademicBreadcrumbs: React.FC<{ activeTabLabel: string }> = ({ activeTabLabel }) => {
  return (
    <nav aria-label="Breadcrumb" className="mb-2 hidden sm:block">
      <ol className="flex items-center space-x-1 text-base text-[var(--color-text-secondary)]">
        <li>
          <Link to="/" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5">
            <Home size={18} />
            <span>Inicio</span>
          </Link>
        </li>
        <li className="flex items-center">
            <ChevronRight className="h-5 w-5 text-slate-400 mx-1" />
            <span className="font-semibold text-slate-800 dark:text-slate-100">Académico</span>
        </li>
        <li className="flex items-center">
            <ChevronRight className="h-5 w-5 text-slate-400 mx-1" />
            <span className="font-semibold text-slate-800 dark:text-slate-100" aria-current="page">
                {activeTabLabel}
            </span>
        </li>
      </ol>
    </nav>
  );
};


// --- TAB COMPONENTS ---

const ResumenTab: React.FC<{ summaryData: any, isLoading: boolean }> = ({ summaryData, isLoading }) => {
    const navigate = useNavigate();

    const alertConfig = {
        'Crítico': { icon: AlertTriangle, color: 'rose' },
        'Importante': { icon: FileWarning, color: 'amber' },
        'Aviso': { icon: Bell, color: 'sky' },
        'Info': { icon: Info, color: 'indigo' },
    };
    
    const kpis = useMemo(() => {
        if (isLoading || !summaryData) {
            return [
                { title: 'Avance Carga de Notas', value: '...', icon: TrendingUp },
                { title: 'Actas Pendientes', value: '...', icon: FileWarning },
                { title: 'Alumnos en Riesgo', value: '...', icon: AlertTriangle },
                { title: 'Promedio General', value: '...', icon: BookCheckIcon },
            ];
        }
        return [
            { title: 'Avance Carga de Notas', value: `${summaryData.notesProgress}%`, icon: TrendingUp },
            { title: 'Actas Pendientes', value: summaryData.pendingDocs.length, icon: FileWarning },
            { title: 'Alumnos en Riesgo', value: summaryData.atRiskStudents.length, icon: AlertTriangle },
            { title: 'Promedio General', value: 'A', icon: BookCheckIcon },
        ];
    }, [summaryData, isLoading]);

    const quickMonitoringActions = [
        { label: 'Avance por Docente', icon: UserSearch, path: '/academico/avance-docentes' },
        { label: 'Rendimiento por Cursos', icon: BookCheckIcon, path: '/academico/monitoreo-cursos' },
        { label: 'Seguimiento a Estudiantes', icon: Users, path: '/academico/monitoreo-estudiantes' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {isLoading ? (
                    Array.from({length: 4}).map((_, i) => <Skeleton key={i} className="h-28 w-full"/>)
                ) : (
                    kpis.map(kpi => <KpiCard key={kpi.title} title={kpi.title} value={kpi.value} icon={kpi.icon} />)
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">⚠️ Alertas y Acciones Pendientes</h2>
                        {isLoading ? <Skeleton className="h-64 w-full" /> : (
                            <div className="space-y-3">
                                {summaryData.alerts.slice(0, 4).map((alert: any) => {
                                    const { icon: Icon, color } = (alertConfig as any)[alert.type];
                                    return (
                                        <div key={alert.id} className={`p-3 border-l-4 border-${color}-500 bg-${color}-50 dark:bg-${color}-500/10 rounded-r-lg flex items-start gap-3`}>
                                            <Icon className={`text-${color}-500 mt-1 shrink-0`} size={20}/>
                                            <div className="flex-1">
                                                <h4 className={`font-bold text-${color}-800 dark:text-${color}-200`}>{alert.title}</h4>
                                                <p className={`text-sm text-${color}-700 dark:text-${color}-300`}>{alert.message}</p>
                                            </div>
                                            <Button aria-label={alert.action.label} variant="text" size="sm" className={`!font-semibold !text-${color}-600`} onClick={() => navigate(alert.action.path)}>{alert.action.label}</Button>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card>
                         <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Monitoreo Rápido</h2>
                         <div className="space-y-2">
                             {quickMonitoringActions.map(action => (
                                <Button key={action.label} variant="tonal" icon={action.icon} onClick={() => navigate(action.path)} className="w-full !justify-start !h-14 !text-base" aria-label={action.label}>
                                    {action.label}
                                </Button>
                             ))}
                         </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

const EstadisticasTab: React.FC<{ summaryData: any, isLoading: boolean }> = ({ summaryData, isLoading }) => {
    const [riskFilterLevel, setRiskFilterLevel] = useState('Todos');
    const [riskSort, setRiskSort] = useState('promedio');
    const [riskSearch, setRiskSearch] = useState('');

    const getLiteralGrade = (grade: number) => {
        if (grade >= 18) return { label: 'AD', color: 'text-blue-500' };
        if (grade >= 14) return { label: 'A', color: 'text-emerald-500' };
        if (grade >= 11) return { label: 'B', color: 'text-amber-500' };
        return { label: 'C', color: 'text-rose-500' };
    };
    
    const filteredRiskStudents = useMemo(() => {
        if (!summaryData) return [];
        return summaryData.atRiskStudents
            .filter((s:any) => s.name.toLowerCase().includes(riskSearch.toLowerCase()))
            .sort((a:any, b:any) => {
                if (riskSort === 'promedio') return a.average - b.average;
                if (riskSort === 'faltas') return b.faltas - a.faltas;
                return 0;
            });
    }, [summaryData, riskFilterLevel, riskSort, riskSearch]);

     const GradeDistributionChart = ({ data }: { data: any }) => {
        const legend = [
            { label: 'AD (Logro Destacado)', value: data.ad, color: 'bg-emerald-700' },
            { label: 'A (Logro Esperado)', value: data.a, color: 'bg-emerald-500' },
            { label: 'B (En Proceso)', value: data.b, color: 'bg-amber-500' },
            { label: 'C (En Inicio)', value: data.c, color: 'bg-rose-500' },
        ];
        return (
            <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="flex-1">
                    <ul className="space-y-2 text-base">
                        {legend.map(item => (
                            <li key={item.label} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className={`w-3 h-3 rounded-full ${item.color}`}></span>
                                    <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                                </div>
                                <span className="font-bold text-slate-800 dark:text-slate-100">{item.value.percentage}% <span className="text-sm font-normal text-slate-500">({item.value.count})</span></span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        );
    };

    if (isLoading) {
        return <div className="space-y-6"><Skeleton className="h-64 w-full"/><Skeleton className="h-64 w-full"/><Skeleton className="h-96 w-full"/></div>
    }
    
    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <Card>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Evolución de Carga de Notas</h2>
                    <div className="flex justify-around items-end h-64 border-b-2 border-slate-200 dark:border-slate-700 pb-2">
                        {summaryData.notesProgressHistory.map((item: any) => {
                             const barColor = item.progress >= 70 ? 'bg-emerald-500' : item.progress >= 50 ? 'bg-amber-500' : 'bg-rose-500';
                             return (
                                <div key={item.period} className="flex flex-col items-center w-1/5 gap-2" title={`${item.period}: ${item.progress}%`}>
                                    <div className="text-sm font-bold text-slate-700 dark:text-slate-200">{item.progress}%</div>
                                    <motion.div 
                                        initial={{ height: 0 }} animate={{ height: `${item.progress}%` }} transition={{ duration: 0.5, ease: 'easeOut' }}
                                        className={`w-full rounded-t-md ${barColor}`}
                                    ></motion.div>
                                    <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">{item.period}</div>
                                </div>
                             )
                        })}
                    </div>
                </Card>
                <Card>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Distribución de Calificaciones</h2>
                    <GradeDistributionChart data={summaryData.gradeDistribution} />
                </Card>
            </div>
            <Card>
                <h2 tabIndex={-1} id="at-risk-table" className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4 focus:outline-none">Alumnos en Riesgo</h2>
                <div className="flex flex-col sm:flex-row gap-4 mb-4">
                    <div className="relative flex-1">
                        <SearchIcon size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                        <Input type="text" placeholder="Buscar por nombre..." className="!pl-10" value={riskSearch} onChange={e => setRiskSearch(e.target.value)} aria-label="Buscar alumno en riesgo"/>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="p-2 text-sm font-semibold">Estudiante</th>
                                <th className="p-2 text-sm font-semibold">Promedio</th>
                                <th className="p-2 text-sm font-semibold">Principal Problema</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRiskStudents.map((student: any) => {
                                const literalGrade = getLiteralGrade(student.average);
                                return (
                                <tr key={student.id} className="border-b border-slate-100 dark:border-slate-700">
                                    <td className="p-2">
                                        <div className="flex items-center gap-3">
                                            <img src={student.avatarUrl} alt={student.name} className="w-10 h-10 rounded-full"/>
                                            <div>
                                                <p className="font-semibold text-slate-900 dark:text-slate-50">{formatUserName(student.name)}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">{student.grade}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-2"><span className={`font-bold ${literalGrade.color}`}>{literalGrade.label}</span> ({student.average.toFixed(1)})</td>
                                    <td className="p-2 text-sm text-slate-600 dark:text-slate-300">{student.principalProblema}</td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
             </Card>
        </div>
    );
}

const MonitoreoTab: React.FC = () => {
    const navigate = useNavigate();
    const [teachers, setTeachers] = useState<TeacherProgress[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState({ level: 'Todos los niveles', status: 'Todos', search: '' });
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });
    const [reminderModal, setReminderModal] = useState<{ isOpen: boolean; teacher: TeacherProgress | null }>({ isOpen: false, teacher: null });
    const [recentlyReminded, setRecentlyReminded] = useState<Set<string>>(new Set());

    useEffect(() => {
        const fetchTeachers = async () => {
            setIsLoading(true);
            const response = await api.getTeacherNotesProgress({ ...filters, page: pagination.currentPage });
            setTeachers(response.data);
            setPagination(prev => ({ ...prev, totalPages: response.totalPages }));
            setIsLoading(false);
        };
        fetchTeachers();
    }, [filters, pagination.currentPage]);

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(prev => ({...prev, currentPage: 1}));
    };

    const handleSendReminder = () => {
        if (!reminderModal.teacher) return;
        const teacherId = reminderModal.teacher.dni;
        toast.promise(api.sendTeacherReminder(teacherId), {
            loading: `Enviando recordatorio a ${formatUserName(reminderModal.teacher.name)}...`,
            success: 'Recordatorio enviado con éxito.',
            error: 'No se pudo enviar el recordatorio.',
        });
        setRecentlyReminded(prev => new Set(prev).add(teacherId));
        setTimeout(() => {
            setRecentlyReminded(prev => {
                const newSet = new Set(prev);
                newSet.delete(teacherId);
                return newSet;
            });
        }, 1000 * 60 * 60 * 24); // 24 hours
        setReminderModal({ isOpen: false, teacher: null });
    };

    const DonutChart = ({ data, total }: { data: { [key: string]: number }, total: number }) => {
        const radius = 60;
        const circumference = 2 * Math.PI * radius;
        const colors = { 'al-dia': '#10b981', 'en-riesgo': '#f59e0b', 'atrasado': '#ef4444' };
        let offset = 0;

        return (
            <div className="relative w-40 h-40">
                <svg className="w-full h-full" viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r={radius} fill="transparent" stroke="var(--color-border-light)" strokeWidth="12" />
                    {Object.entries(data).map(([key, value]) => {
                        const dasharray = (value / total) * circumference;
                        const strokeDashoffset = offset;
                        offset -= dasharray;
                        return (
                            <circle
                                key={key}
                                cx="70" cy="70" r={radius} fill="transparent"
                                stroke={(colors as any)[key]} strokeWidth="12"
                                strokeDasharray={`${dasharray} ${circumference - dasharray}`}
                                strokeDashoffset={strokeDashoffset}
                                transform="rotate(-90 70 70)"
                            />
                        );
                    })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">{total}</span>
                    <span className="text-sm font-semibold text-slate-500">Docentes</span>
                </div>
            </div>
        );
    };

    const complianceData = useMemo(() => {
        const counts = teachers.reduce((acc, t) => {
            acc[t.progressStatus] = (acc[t.progressStatus] || 0) + 1;
            return acc;
        }, {} as { [key: string]: number });
        return {
            counts,
            total: teachers.length,
            legend: [
                { label: 'Al día (≥80%)', count: counts['al-dia'] || 0, color: 'bg-emerald-500' },
                { label: 'Atrasados (50-79%)', count: counts['en-riesgo'] || 0, color: 'bg-amber-500' },
                { label: 'Muy atrasados (<50%)', count: counts['atrasado'] || 0, color: 'bg-rose-500' },
            ],
        };
    }, [teachers]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <Card className="lg:col-span-2">
                    <h3 className="font-bold text-xl mb-4">Filtros y Búsqueda</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input type="text" placeholder="Buscar docente por nombre..." value={filters.search} onChange={e => handleFilterChange('search', e.target.value)} aria-label="Buscar docente"/>
                        <Select value={filters.level} onChange={e => handleFilterChange('level', e.target.value)} aria-label="Filtrar por nivel"><option>Todos los niveles</option><option>Inicial</option><option>Primaria</option><option>Secundaria</option></Select>
                        <Select value={filters.status} onChange={e => handleFilterChange('status', e.target.value)} aria-label="Filtrar por estado de avance"><option>Todos</option><option>Al día (≥80%)</option><option>Atrasados (50-79%)</option><option>Muy atrasados ({'<'}50%)</option></Select>
                        <Button variant="tonal" icon={RefreshCw} onClick={() => { setFilters({ level: 'Todos los niveles', status: 'Todos', search: '' }); setPagination({currentPage: 1, totalPages: 1}); }} aria-label="Actualizar y limpiar filtros">Actualizar</Button>
                    </div>
                </Card>
                <Card>
                    <h3 className="font-bold text-xl mb-4">Cumplimiento General</h3>
                    <div className="flex items-center gap-4">
                        <DonutChart data={complianceData.counts} total={complianceData.total} />
                        <ul className="space-y-1.5 text-sm">
                            {complianceData.legend.map(item => (
                                <li key={item.label} className="flex items-center gap-2">
                                    <span className={`w-3 h-3 rounded-full ${item.color}`}></span>
                                    <span className="font-semibold text-slate-600 dark:text-slate-300">{item.label}:</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-100">{item.count}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </Card>
            </div>
            
            <Card className="!p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                            <tr>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Docente</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Cursos Asignados</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Avance</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Última Actualización</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300">Actas Pend.</th>
                                <th className="p-4 font-semibold text-slate-600 dark:text-slate-300 text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? <TableSkeleton rows={5} cols={6} /> : teachers.map(teacher => {
                                const progressColor = teacher.progress >= 80 ? 'bg-emerald-500' : teacher.progress >= 50 ? 'bg-amber-500' : 'bg-rose-500';
                                return (
                                <tr key={teacher.dni} className="h-20 border-b border-slate-100 dark:border-slate-700">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <img src={teacher.avatarUrl} alt={teacher.name} className="w-12 h-12 rounded-full"/>
                                            <div>
                                                <p className="font-bold text-base text-slate-900 dark:text-slate-50">{formatUserName(teacher.name)}</p>
                                                <p className="text-sm text-slate-500 dark:text-slate-400">{teacher.area}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4"><p className="text-sm text-slate-600 dark:text-slate-300" title={teacher.courses.map(c => `${c.area} ${c.grade} ${c.section}`).join(', ')}>{teacher.courses.length} cursos</p></td>
                                    <td className="p-4">
                                        <div title={`${teacher.studentsWithNotes} de ${teacher.totalStudents} estudiantes`}>
                                            <span className="font-bold text-lg">{teacher.progress}%</span>
                                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mt-1">
                                                <div className={`${progressColor} h-2 rounded-full`} style={{width: `${teacher.progress}%`}}></div>
                                            </div>
                                        </div>
                                    </td>
                                     <td className="p-4 text-sm text-slate-500 dark:text-slate-400">{formatDistanceToNow(new Date(teacher.lastUpdate), { addSuffix: true, locale: es })}</td>
                                     <td className="p-4 text-center font-bold text-amber-600">{teacher.pendingActs > 0 ? teacher.pendingActs : '-'}</td>
                                     <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            {teacher.progress < 80 && 
                                                <Button icon={Mail} size="md" variant="tonal" onClick={() => setReminderModal({ isOpen: true, teacher })} disabled={recentlyReminded.has(teacher.dni)} aria-label={`Enviar recordatorio a ${teacher.name}`}>Recordar</Button>
                                            }
                                            <Button icon={Eye} size="md" variant="outlined" onClick={() => navigate(`/academico/docente/${teacher.dni}/detalle`)} aria-label={`Ver detalle de ${teacher.name}`}>Ver Detalle</Button>
                                             <Popover trigger={<IconButton icon={MoreVertical} aria-label="Más acciones"/>}>
                                                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 w-56">
                                                    <Button variant="text" className="w-full !justify-start !text-sm" aria-label="Ver historial de notificaciones">Ver historial de notificaciones</Button>
                                                    <Button variant="text" className="w-full !justify-start !text-sm" aria-label="Exportar reporte del docente">Exportar reporte del docente</Button>
                                                </div>
                                            </Popover>
                                        </div>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
                 {pagination.totalPages > 1 && (
                    <div className="p-4 border-t border-slate-100 dark:border-slate-700">
                        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} onPageChange={page => setPagination(prev => ({...prev, currentPage: page}))} />
                    </div>
                )}
            </Card>

             <Modal 
                isOpen={reminderModal.isOpen} 
                onClose={() => setReminderModal({ isOpen: false, teacher: null })} 
                title="Confirmar Envío de Recordatorio"
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="tonal" onClick={() => setReminderModal({ isOpen: false, teacher: null })} aria-label="Cancelar">Cancelar</Button>
                        <Button variant="filled" onClick={handleSendReminder} aria-label="Enviar Recordatorio">Enviar Recordatorio</Button>
                    </div>
                }
            >
                <p>Se enviará un recordatorio por correo y WhatsApp a <strong>{formatUserName(reminderModal.teacher?.name || '')}</strong> para que complete el registro de calificaciones.</p>
            </Modal>
        </div>
    );
};

const DocumentosTab: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState('pendientes');
    const [actas, setActas] = useState<Acta[]>([]);
    const [historyActas, setHistoryActas] = useState<Acta[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedActa, setSelectedActa] = useState<ActaDetail | null>(null);
    const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
    const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isApprovalVerified, setIsApprovalVerified] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    
    // States for Libretas
    const { students } = useUserStore();
    const [academicPeriods, setAcademicPeriods] = useState<AcademicPeriod[]>([]);
    const [libretaFilters, setLibretaFilters] = useState({ period: '', level: 'Todos', grade: 'Todos', section: 'Todos' });
    const [isGeneratingBulk, setIsGeneratingBulk] = useState(false);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [previewPdfUrl, setPreviewPdfUrl] = useState('');
    const [individualStudent, setIndividualStudent] = useState<Student | null>(null);
    const [studentSearch, setStudentSearch] = useState('');
    
    // States for Reportes UGEL
    const [reportes, setReportes] = useState<GeneratedReport[]>([]);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState<any>(null);
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            if (activeSubTab === 'pendientes') {
                const data = await api.getActas({ status: 'Pendiente' });
                setActas(data);
            } else if (activeSubTab === 'historial') {
                const data = await api.getActas();
                setHistoryActas(data);
            } else if (activeSubTab === 'libretas') {
                const periods = await api.getAcademicPeriods();
                setAcademicPeriods(periods);
                if (periods.length > 0) {
                    setLibretaFilters(f => ({ ...f, period: periods[0].id }));
                }
            } else if (activeSubTab === 'reportes') {
                const reports = await api.getGeneratedReports();
                setReportes(reports);
            }
            setIsLoading(false);
        };
        fetchData();
    }, [activeSubTab]);

    // --- Actas Logic ---
    const handleOpenRevisionModal = async (actaId: string) => {
        setIsLoading(true);
        const detail = await api.getActaDetail(actaId);
        if (detail) {
            setSelectedActa(detail);
            setIsRevisionModalOpen(true);
        }
        setIsLoading(false);
    };
    
    const handleApprove = async () => {
        if (!selectedActa) return;
        setIsProcessing(true);
        await api.approveActa(selectedActa.id);
        toast.success(`Acta ${selectedActa.code} aprobada.`);
        setIsRevisionModalOpen(false);
        setActas(prev => prev.filter(a => a.id !== selectedActa.id));
        setIsProcessing(false);
    };

    const handleReject = async () => {
        if (!selectedActa || !rejectionReason) return;
        setIsProcessing(true);
        await api.rejectActa(selectedActa.id, rejectionReason);
        toast.success(`Acta ${selectedActa.code} rechazada.`);
        setIsRejectionModalOpen(false);
        setIsRevisionModalOpen(false);
        setActas(prev => prev.filter(a => a.id !== selectedActa.id));
        setIsProcessing(false);
    };
    
    const RejectionModal = () => (
        <Modal isOpen={isRejectionModalOpen} onClose={() => setIsRejectionModalOpen(false)} title="Rechazar Acta"
            footer={
                <div className="flex justify-end gap-2">
                    <Button variant="tonal" onClick={() => setIsRejectionModalOpen(false)} aria-label="Cancelar">Cancelar</Button>
                    <Button variant="danger" onClick={handleReject} disabled={!rejectionReason || isProcessing} aria-label="Rechazar Acta">Rechazar Acta</Button>
                </div>
            }
        >
            <p>Por favor, indique el motivo del rechazo. El docente será notificado con estas observaciones.</p>
            <Textarea id="rejection-reason" aria-label="Motivo del rechazo" value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} className="mt-4" rows={3} required/>
        </Modal>
    );

    const RevisionActaModal = () => {
        if (!selectedActa) return null;
        const stats = [
            { label: 'AD', ...selectedActa.stats.ad, color: 'emerald' },
            { label: 'A', ...selectedActa.stats.a, color: 'emerald' },
            { label: 'B', ...selectedActa.stats.b, color: 'amber' },
            { label: 'C', ...selectedActa.stats.c, color: 'rose' },
        ];
        return (
            <Modal isOpen={isRevisionModalOpen} onClose={() => setIsRevisionModalOpen(false)} title={`Revisión de Acta: ${selectedActa.code}`} size="7xl">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <h3 className="font-bold text-lg mb-2">Estadísticas Resumidas</h3>
                            <div className="grid grid-cols-4 gap-4 text-center">
                                {stats.map(s => (
                                    <div key={s.label} className={`p-3 bg-${s.color}-50 dark:bg-${s.color}-500/10 rounded-lg`}>
                                        <p className={`text-3xl font-bold text-${s.color}-600 dark:text-${s.color}-400`}>{s.label}</p>
                                        <p className="text-sm font-semibold">{s.count} est. ({s.percentage}%)</p>
                                    </div>
                                ))}
                            </div>
                        </Card>
                         <Card>
                            <h3 className="font-bold text-lg mb-2">Tabla de Calificaciones</h3>
                             <div className="overflow-y-auto max-h-96">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-700">
                                        <tr>
                                            <th className="p-2 text-sm font-semibold">N°</th><th className="p-2 text-sm font-semibold">Estudiante</th>
                                            <th className="p-2 text-sm font-semibold text-center">Calificación</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedActa.studentGrades.map(s => (
                                            <tr key={s.id} className={`border-b border-slate-100 dark:border-slate-700 ${(s.gradeLiteral === 'B' || s.gradeLiteral === 'C') ? 'bg-amber-50/50 dark:bg-amber-500/5' : ''}`}>
                                                <td className="p-2">{s.order}</td>
                                                <td className="p-2 flex items-center gap-2"><img src={s.avatarUrl} className="w-8 h-8 rounded-full"/>{s.name}</td>
                                                <td className="p-2 text-center font-bold text-lg">{s.gradeLiteral}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                         </Card>
                    </div>
                    <div className="lg:col-span-1 space-y-4">
                        <Card>
                             <h3 className="font-bold text-lg mb-2">Información del Acta</h3>
                             <ul className="text-sm space-y-1.5">
                                 <li><strong>Docente:</strong> {selectedActa.teacherName}</li>
                                 <li><strong>Curso:</strong> {selectedActa.course} {selectedActa.grade} "{selectedActa.section}"</li>
                                 <li><strong>Periodo:</strong> {selectedActa.period}</li>
                                 <li><strong>Envío:</strong> {formatDate(new Date(selectedActa.submissionDate), 'dd/MM/yyyy HH:mm')}</li>
                             </ul>
                        </Card>
                        <Card>
                             <h3 className="font-bold text-lg mb-2">Acciones del Director</h3>
                             <Textarea id="director-obs" label="Observaciones (Opcional)" rows={2} aria-label="Observaciones del director" />
                             <div className="mt-4 space-y-3">
                                <Checkbox id="verify-approval" checked={isApprovalVerified} onChange={e => setIsApprovalVerified(e.target.checked)} label="He revisado todas las calificaciones." aria-label="He revisado todas las calificaciones."/>
                                <Button variant="filled" icon={isProcessing ? () => <Loader2 className="animate-spin" /> : CheckCircle} onClick={handleApprove} disabled={!isApprovalVerified || isProcessing} className="w-full !justify-center !text-lg !h-14 !bg-emerald-600 hover:!bg-emerald-700" aria-label="Aprobar Acta">APROBAR ACTA</Button>
                                <Button variant="danger" onClick={() => setIsRejectionModalOpen(true)} className="w-full !justify-center" disabled={isProcessing} aria-label="Rechazar Acta">Rechazar</Button>
                             </div>
                        </Card>
                    </div>
                </div>
            </Modal>
        );
    };

    const ActasPendientesList = () => (
        <div>
            <div className="p-4 bg-amber-50 dark:bg-amber-500/10 rounded-lg mb-4 text-amber-800 dark:text-amber-200 font-semibold flex items-center gap-2">
                <AlertTriangle /> {actas.length} actas pendientes de aprobación.
            </div>
             <Card className="!p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                            <tr>
                                <th className="p-3 font-semibold">Docente</th><th className="p-3 font-semibold">Curso/Sección</th>
                                <th className="p-3 font-semibold">Fecha Envío</th><th className="p-3 font-semibold text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                             {isLoading ? <TableSkeleton rows={3} cols={4} /> : actas.map(acta => (
                                <tr key={acta.id} className="border-b border-slate-100 dark:border-slate-700 h-20">
                                    <td className="p-3"><div className="flex items-center gap-2"><img src={acta.teacherAvatarUrl} className="w-10 h-10 rounded-full" />{acta.teacherName}</div></td>
                                    <td className="p-3">{acta.course} {acta.grade} "{acta.section}"</td>
                                    <td className="p-3 text-sm">{formatDistanceToNow(new Date(acta.submissionDate), { addSuffix: true, locale: es })}</td>
                                    <td className="p-3 text-center"><Button icon={ClipboardPenLine} onClick={() => handleOpenRevisionModal(acta.id)} aria-label={`Revisar y Aprobar acta ${acta.code}`}>Revisar y Aprobar</Button></td>
                                </tr>
                             ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
    
    const HistorialActasList = () => (
        <Card className="!p-0 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="p-3 font-semibold">Docente</th><th className="p-3 font-semibold">Curso/Sección</th>
                            <th className="p-3 font-semibold">Estado</th><th className="p-3 font-semibold text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                         {isLoading ? <TableSkeleton rows={3} cols={4} /> : historyActas.map(acta => {
                             const statusColor = acta.status === 'Aprobado' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800';
                             return (
                            <tr key={acta.id} className="border-b border-slate-100 dark:border-slate-700 h-20">
                                <td className="p-3"><div className="flex items-center gap-2"><img src={acta.teacherAvatarUrl} className="w-10 h-10 rounded-full" />{acta.teacherName}</div></td>
                                <td className="p-3">{acta.course} {acta.grade} "{acta.section}"</td>
                                <td className="p-3"><span className={`px-2 py-1 text-xs font-bold rounded-full ${statusColor}`}>{acta.status}</span></td>
                                <td className="p-3 text-center"><Button variant="tonal" icon={Eye} onClick={() => handleOpenRevisionModal(acta.id)} aria-label={`Ver acta ${acta.code}`}>Ver</Button></td>
                            </tr>
                         )})}
                    </tbody>
                </table>
            </div>
        </Card>
    );

    // --- Libretas Logic ---
    const filteredStudents = useMemo(() => {
        if (!students) return [];
        let filtered = [...students];
        if (libretaFilters.level !== 'Todos') {
            filtered = filtered.filter(s => getLevel(s) === libretaFilters.level);
        }
        if (libretaFilters.grade !== 'Todos') {
            filtered = filtered.filter(s => s.grade === libretaFilters.grade);
        }
        if (libretaFilters.section !== 'Todos') {
            filtered = filtered.filter(s => s.section === libretaFilters.section);
        }
        return filtered;
    }, [students, libretaFilters]);

    const handleGenerateBulkLibretas = async () => {
        setIsGeneratingBulk(true);
        setGenerationProgress(0);
        const timer = setInterval(() => setGenerationProgress(p => p < 90 ? p + 10 : p), 300);
        await api.generateBulkReportCards(libretaFilters);
        clearInterval(timer);
        setGenerationProgress(100);
        setTimeout(() => {
            toast.success(`${filteredStudents.length} libretas generadas en un archivo ZIP.`);
            setIsGeneratingBulk(false);
        }, 500);
    };
    
    const handleGenerateIndividual = async () => {
        if (!individualStudent || !libretaFilters.period) return toast.error("Seleccione un estudiante y un periodo.");
        const toastId = toast.loading('Generando libreta...');
        const data = await api.getReportCardPreview(individualStudent.documentNumber);
        if (data) {
            const pdfDataUri = generateReportCardPDF(data);
            const link = document.createElement("a");
            link.href = pdfDataUri;
            link.download = `Libreta_${individualStudent.fullName.replace(/\s/g, '_')}.pdf`;
            link.click();
            toast.success('Libreta descargada.', { id: toastId });
        } else {
            toast.error('No se pudo generar la libreta.', { id: toastId });
        }
    };
    
    const handlePreview = async () => {
        if (filteredStudents.length === 0) return toast.error("No hay estudiantes que coincidan con los filtros para generar una vista previa.");
        const student = filteredStudents[0];
        const data = await api.getReportCardPreview(student.documentNumber);
        if (data) {
            const pdfUrl = generateReportCardPDF(data);
            setPreviewPdfUrl(pdfUrl);
            setIsPreviewModalOpen(true);
        }
    };
    
    const studentSuggestions = useMemo(() => {
        if (studentSearch.length < 2) return [];
        return students.filter(s => s.fullName.toLowerCase().includes(studentSearch.toLowerCase())).slice(0, 5);
    }, [studentSearch, students]);

    const GenerarLibretasTab = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <h3 className="text-xl font-bold mb-2">📄 Generación Masiva de Libretas</h3>
                <p className="text-sm text-slate-500 mb-4">Genere un archivo ZIP con las libretas en PDF para todo un grado o sección.</p>
                <div className="space-y-4">
                    <Select label="Periodo académico*" value={libretaFilters.period} onChange={e => setLibretaFilters(f => ({ ...f, period: e.target.value }))} aria-label="Seleccionar periodo académico"><option value="" disabled>Seleccione un periodo</option>{academicPeriods.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
                    <Select label="Nivel" value={libretaFilters.level} onChange={e => setLibretaFilters(f => ({ ...f, level: e.target.value }))} aria-label="Seleccionar nivel"><option>Todos</option><option>Inicial</option><option>Primaria</option><option>Secundaria</option></Select>
                    <Select label="Grado" value={libretaFilters.grade} onChange={e => setLibretaFilters(f => ({ ...f, grade: e.target.value }))} aria-label="Seleccionar grado"><option>Todos</option><option>1° Grado</option></Select>
                    <Select label="Sección" value={libretaFilters.section} onChange={e => setLibretaFilters(f => ({ ...f, section: e.target.value }))} aria-label="Seleccionar sección"><option>Todos</option><option>A</option><option>B</option></Select>
                </div>
                <div className="mt-6 p-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg text-center font-semibold text-indigo-800 dark:text-indigo-200">
                    Se generarán {filteredStudents.length} libretas según los filtros.
                </div>
                <div className="flex gap-2 mt-4">
                    <Button variant="tonal" icon={Eye} onClick={handlePreview} disabled={!libretaFilters.period} aria-label="Vista Previa">Vista Previa</Button>
                    <Button variant="filled" icon={Download} onClick={handleGenerateBulkLibretas} disabled={!libretaFilters.period || filteredStudents.length === 0} aria-label="Generar Libretas">Generar Libretas</Button>
                </div>
            </Card>
             <Card>
                <h3 className="text-xl font-bold mb-2">📥 Descarga Individual</h3>
                <p className="text-sm text-slate-500 mb-4">Busque un estudiante para generar y descargar su libreta de notas al instante.</p>
                <div className="relative">
                    <Input type="text" placeholder="Buscar estudiante por nombre..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} aria-label="Buscar estudiante"/>
                    {studentSuggestions.length > 0 && (
                        <div className="absolute top-full w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-10">
                            {studentSuggestions.map(s => (
                                <button key={s.documentNumber} onClick={() => { setIndividualStudent(s); setStudentSearch(s.fullName); }} className="w-full text-left p-2 hover:bg-slate-100 dark:hover:bg-slate-700">{s.fullName}</button>
                            ))}
                        </div>
                    )}
                </div>
                {individualStudent && <p className="mt-2 text-sm">Seleccionado: <span className="font-semibold">{individualStudent.fullName}</span></p>}
                <Button variant="filled" icon={Download} onClick={handleGenerateIndividual} disabled={!individualStudent} className="w-full mt-4 !justify-center" aria-label="Descargar Libreta">Descargar Libreta</Button>
            </Card>
            
             <Modal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} title="Vista Previa de Libreta" size="xl">
                <iframe src={previewPdfUrl} className="w-full h-[70vh] border-0"></iframe>
            </Modal>
            
            {isGeneratingBulk && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-800 p-8 rounded-lg text-center">
                        <h3 className="font-bold text-lg">Generando Libretas...</h3>
                        <p className="text-sm text-slate-500">Generando {filteredStudents.length} libretas... Puede tomar 2-3 minutos.</p>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 my-4">
                            <div className="bg-indigo-600 h-2.5 rounded-full" style={{width: `${generationProgress}%`}}></div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
    
    const ReportesUgelTab = () => {
      const reportCards = [
        { id: 'nomina', title: 'Nómina de Matrícula', icon: ClipboardList, filters: ['año', 'nivel', 'grado'] },
        { id: 'acta-consolidada', title: 'Acta Consolidada', icon: FileSpreadsheet, filters: ['periodo', 'nivel', 'grado', 'seccion'] },
        { id: 'desaprobados', title: 'Estudiantes Desaprobados', icon: UserX, filters: ['periodo', 'nivel', 'criterio'] },
        { id: 'estadisticas', title: 'Estadísticas Institucionales', icon: BarChart2, filters: ['periodo', 'comparativo'] },
      ];
      
      const handleGenerateReport = async () => {
          if (!selectedReport) return;
          setIsGeneratingReport(true);
          // Simulating API call
          await api.generateNominaMatricula({});
          toast.success(`Reporte "${selectedReport.title}" generado.`);
          setIsGeneratingReport(false);
          setIsReportModalOpen(false);
      };

      return (
        <div className="space-y-8">
            <Card>
                <h3 className="text-xl font-bold mb-4">Generar Reportes Oficiales</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {reportCards.map(report => (
                        <div key={report.id} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <report.icon size={24} className="text-indigo-600"/>
                                <span className="font-semibold">{report.title}</span>
                            </div>
                            <Button variant="tonal" icon={Download} onClick={() => { setSelectedReport(report); setIsReportModalOpen(true); }} aria-label={`Generar ${report.title}`}>Generar</Button>
                        </div>
                    ))}
                </div>
            </Card>
            <Card>
                <h3 className="text-xl font-bold mb-4">Historial de Reportes Generados</h3>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="p-3 font-semibold">Tipo de Reporte</th>
                                <th className="p-3 font-semibold">Filtros Aplicados</th>
                                <th className="p-3 font-semibold">Fecha</th>
                                <th className="p-3 font-semibold text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                             {isLoading ? <TableSkeleton rows={3} cols={4} /> : reportes.map(r => (
                                <tr key={r.id} className="border-b border-slate-100 dark:border-slate-700">
                                    <td className="p-3 font-semibold">{r.type}</td>
                                    <td className="p-3 text-sm">{r.filtersApplied}</td>
                                    <td className="p-3 text-sm">{formatDistanceToNow(new Date(r.generationDate), { locale: es, addSuffix: true })}</td>
                                    <td className="p-3 text-center"><IconButton icon={Download} aria-label="Descargar reporte" /></td>
                                </tr>
                             ))}
                        </tbody>
                    </table>
                </div>
            </Card>
             <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title={`Generar: ${selectedReport?.title}`}
                   footer={
                     <div className="flex justify-end gap-2">
                        <Button variant="tonal" onClick={() => setIsReportModalOpen(false)} aria-label="Cancelar">Cancelar</Button>
                        <Button variant="filled" icon={Download} onClick={handleGenerateReport} disabled={isGeneratingReport} aria-label="Descargar">Descargar</Button>
                     </div>
                   }
            >
                <p>Configure los filtros para su reporte.</p>
                <div className="space-y-3 mt-4">
                    <Select label="Periodo" aria-label="Seleccionar periodo"><option>II Bimestre</option></Select>
                    <Select label="Nivel" aria-label="Seleccionar nivel"><option>Primaria</option></Select>
                </div>
            </Modal>
        </div>
      );
    };

    const docTabs = [
        { id: 'pendientes', label: 'Actas Pendientes', icon: FileWarning },
        { id: 'historial', label: 'Historial', icon: History },
        { id: 'libretas', label: 'Generar Libretas', icon: UserCheck },
        { id: 'reportes', label: 'Reportes UGEL/MINEDU', icon: FileSpreadsheet },
    ];
    
    return (
        <div className="space-y-6">
            <nav className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
                {docTabs.map(tab => (
                    <Button
                        key={tab.id}
                        variant="text"
                        icon={tab.icon}
                        onClick={() => setActiveSubTab(tab.id)}
                        aria-label={tab.label}
                        className={`!rounded-b-none !border-b-2 ${activeSubTab === tab.id ? '!border-indigo-600 !text-indigo-600' : 'border-transparent text-slate-500'}`}
                    >
                        {tab.label}
                    </Button>
                ))}
            </nav>
            <AnimatePresence mode="wait">
                <motion.div key={activeSubTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    {activeSubTab === 'pendientes' && <ActasPendientesList />}
                    {activeSubTab === 'historial' && <HistorialActasList />}
                    {activeSubTab === 'libretas' && <GenerarLibretasTab />}
                    {activeSubTab === 'reportes' && <ReportesUgelTab />}
                </motion.div>
            </AnimatePresence>
            <RevisionActaModal />
            <RejectionModal />
        </div>
    );
};


const MallaCurricularTab: React.FC = () => {
    const [curriculum, setCurriculum] = useState<CurriculumStructure | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedLevels, setExpandedLevels] = useState<Set<string>>(new Set(['primaria']));
    const [expandedAreas, setExpandedAreas] = useState<Set<string>>(new Set());
    const [expandedCompetencies, setExpandedCompetencies] = useState<Set<string>>(new Set());

    const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
    const [editingArea, setEditingArea] = useState<CurriculumArea | null>(null);
    const [isCompetencyModalOpen, setIsCompetencyModalOpen] = useState(false);
    const [editingCompetency, setEditingCompetency] = useState<Partial<CurriculumCompetency> | null>(null);

    useEffect(() => {
        api.getCurriculum().then(data => {
            setCurriculum(data);
            setIsLoading(false);
        });
    }, []);

    const toggleExpansion = (id: string, type: 'level' | 'area' | 'competency') => {
        const setMap = { level: setExpandedLevels, area: setExpandedAreas, competency: setExpandedCompetencies };
        setMap[type](prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) newSet.delete(id);
            else newSet.add(id);
            return newSet;
        });
    };

    if (isLoading) return <Card><Skeleton className="h-96 w-full" /></Card>;
    if (!curriculum) return <Card><p>No se pudo cargar la malla curricular.</p></Card>;

    const handleExportPdf = () => {
        toast.loading('Generando PDF de la Malla Curricular...');
        setTimeout(() => {
            generateCurriculumPDF(curriculum);
            toast.dismiss();
            toast.success('PDF generado con éxito.');
        }, 500);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-end">
                <Button icon={Download} onClick={handleExportPdf} aria-label="Exportar Malla Curricular en PDF">Exportar PDF</Button>
            </div>
            {Object.entries(curriculum).map(([levelKey, areas]) => (
                <div key={levelKey}>
                    <button onClick={() => toggleExpansion(levelKey, 'level')} className="w-full text-left text-2xl font-bold flex items-center gap-2 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                        <ChevronRight className={`transition-transform ${expandedLevels.has(levelKey) ? 'rotate-90' : ''}`} />
                        <span className="capitalize">{levelKey}</span>
                    </button>
                    <AnimatePresence>
                        {expandedLevels.has(levelKey) && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="pl-8 pt-4 space-y-4">
                                {(areas as CurriculumArea[]).map((area: CurriculumArea) => (
                                    <Card key={area.id} className="!p-4">
                                        <div className="flex justify-between items-start">
                                            <button onClick={() => toggleExpansion(area.id, 'area')} className="flex items-center gap-4 text-left">
                                                <span className="text-3xl">{area.icon}</span>
                                                <div>
                                                    <h3 className="text-xl font-bold">{area.name}</h3>
                                                    <span className="text-sm bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full font-semibold">{area.competencies.length} competencias</span>
                                                </div>
                                            </button>
                                            <div>
                                                <IconButton icon={Edit} variant="tonal" aria-label={`Editar área ${area.name}`} />
                                            </div>
                                        </div>
                                        <AnimatePresence>
                                            {expandedAreas.has(area.id) && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="pt-4 pl-4 space-y-2">
                                                    {area.competencies.map((comp, index) => (
                                                        <div key={comp.id} className="border-l-2 pl-4">
                                                            <button onClick={() => toggleExpansion(comp.id, 'competency')} className="w-full text-left p-2 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-lg">
                                                                <p className="font-bold">{index + 1}. {comp.code}: {comp.description}</p>
                                                            </button>
                                                            <AnimatePresence>
                                                                {expandedCompetencies.has(comp.id) && (
                                                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="pl-4 pt-2">
                                                                        {(Object.entries(comp.performanceCriteria) as [string, string[]][]).map(([grade, criteria]) => (
                                                                            <div key={grade} className="mb-2">
                                                                                <h5 className="font-semibold text-indigo-600 uppercase">{grade}</h5>
                                                                                <ul className="list-disc pl-5 text-sm">
                                                                                    {criteria.map((c: string, i: number) => <li key={i}>{c}</li>)}
                                                                                </ul>
                                                                            </div>
                                                                        ))}
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </Card>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            ))}
        </div>
    );
};

const PeriodosTab: React.FC<{ periods: AcademicPeriod[], onSave: (period: any) => void }> = ({ periods, onSave }) => {
    const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
    const [editingPeriod, setEditingPeriod] = useState<Partial<AcademicPeriod> | null>(null);
    const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
    const [periodToClose, setPeriodToClose] = useState<AcademicPeriod | null>(null);
    const [isVerified, setIsVerified] = useState(false);

    const handleOpenModal = (period?: AcademicPeriod) => {
        setEditingPeriod(period || { name: '', type: 'Bimestre', startDate: '', endDate: '', status: 'Próximo' });
        setIsPeriodModalOpen(true);
    };

    const handleSavePeriod = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(editingPeriod);
        setIsPeriodModalOpen(false);
        setEditingPeriod(null);
    };

    const handleOpenCloseModal = (period: AcademicPeriod) => {
        setPeriodToClose(period);
        setIsVerified(false);
        setIsCloseModalOpen(true);
    };

    const handleConfirmClose = () => {
        console.log(`Closing period ${periodToClose?.id}`);
        toast.success(`Periodo "${periodToClose?.name}" cerrado.`);
        setIsCloseModalOpen(false);
    };
    
    const statusColors = {
        Activo: 'bg-emerald-100 text-emerald-800',
        Cerrado: 'bg-slate-100 text-slate-800',
        Próximo: 'bg-sky-100 text-sky-800'
    };

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Gestión de Periodos Académicos</h3>
                <Button icon={Plus} onClick={() => handleOpenModal()} aria-label="Crear Nuevo Periodo">Crear Nuevo Periodo</Button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700">
                            <th className="p-2">Nombre</th>
                            <th className="p-2">Fechas</th>
                            <th className="p-2">Estado</th>
                            <th className="p-2 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {periods.map(p => (
                            <tr key={p.id} className="border-b border-slate-100 dark:border-slate-700">
                                <td className="p-2 font-semibold">{p.name} <span className="text-xs text-slate-500">({p.type})</span></td>
                                <td className="p-2">{formatDate(parseISO(p.startDate), 'dd/MM/yy')} - {formatDate(parseISO(p.endDate), 'dd/MM/yy')}</td>
                                <td className="p-2"><span className={`px-2 py-0.5 text-xs font-bold rounded-full ${(statusColors as any)[p.status]}`}>{p.status}</span></td>
                                <td className="p-2">
                                    <div className="flex justify-center gap-1">
                                        <Button size="sm" variant="tonal" icon={Edit} onClick={() => handleOpenModal(p)} aria-label={`Editar periodo ${p.name}`}>Editar</Button>
                                        {p.status === 'Activo' && <Button size="sm" variant="danger" icon={Lock} onClick={() => handleOpenCloseModal(p)} aria-label={`Cerrar periodo ${p.name}`}>Cerrar</Button>}
                                        {p.status === 'Cerrado' && <Button size="sm" variant="outlined" icon={Unlock} aria-label={`Reabrir periodo ${p.name}`}>Reabrir</Button>}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isPeriodModalOpen} onClose={() => setIsPeriodModalOpen(false)} title={editingPeriod?.id ? "Editar Periodo" : "Crear Nuevo Periodo"}>
                <form onSubmit={handleSavePeriod} className="space-y-4">
                    <Input label="Nombre" value={editingPeriod?.name || ''} onChange={e => setEditingPeriod(p => ({...p, name: e.target.value}))} required aria-label="Nombre del periodo" />
                    <Select label="Tipo" value={editingPeriod?.type || 'Bimestre'} onChange={e => setEditingPeriod(p => ({...p, type: e.target.value as any}))} aria-label="Tipo de periodo"><option>Bimestre</option><option>Trimestre</option></Select>
                    <Input type="date" label="Fecha de Inicio" value={editingPeriod?.startDate || ''} onChange={e => setEditingPeriod(p => ({...p, startDate: e.target.value}))} required aria-label="Fecha de inicio" />
                    <Input type="date" label="Fecha de Fin" value={editingPeriod?.endDate || ''} onChange={e => setEditingPeriod(p => ({...p, endDate: e.target.value}))} required aria-label="Fecha de fin" />
                    <div className="flex justify-end pt-4"><Button type="submit" aria-label="Guardar periodo">Guardar</Button></div>
                </form>
            </Modal>
            
             <Modal isOpen={isCloseModalOpen} onClose={() => setIsCloseModalOpen(false)} title="Confirmar Cierre de Periodo">
                 <div className="text-center">
                    <AlertTriangle className="mx-auto text-amber-500" size={48} />
                    <p className="mt-4">¿Está seguro de cerrar el periodo <strong>{periodToClose?.name}</strong>? Las notas registradas en este periodo ya no podrán ser modificadas.</p>
                     <div className="mt-4"><Checkbox id="verify-close" label="He verificado que todas las actas están aprobadas." checked={isVerified} onChange={e => setIsVerified(e.target.checked)} aria-label="He verificado que todas las actas están aprobadas."/></div>
                 </div>
                 <div className="flex justify-center gap-2 mt-6">
                    <Button variant="tonal" onClick={() => setIsCloseModalOpen(false)} aria-label="Cancelar">Cancelar</Button>
                    <Button variant="danger" onClick={handleConfirmClose} disabled={!isVerified} aria-label="Confirmar cierre de periodo">Sí, Cerrar Periodo</Button>
                 </div>
            </Modal>
        </Card>
    );
};

const CalificacionTab: React.FC<{ config: GradingSystemConfig, onSave: (config: GradingSystemConfig) => void }> = ({ config, onSave }) => {
    const [localConfig, setLocalConfig] = useState(config);

    const handleChange = (level: keyof GradingSystemConfig, value: 'Literal' | 'Vigesimal') => {
        setLocalConfig(prev => ({ ...prev, [level]: value }));
    };

    return (
        <Card>
            <h3 className="text-xl font-bold mb-4">Sistema de Calificación</h3>
            <div className="space-y-6">
                <section>
                    <h4 className="font-semibold text-lg mb-2">Sistema para Inicial y Primaria</h4>
                    <div className="flex gap-4">
                        <Checkbox type="radio" name="inicialYPrimaria" value="Literal" checked={localConfig.inicialYPrimaria === 'Literal'} onChange={() => handleChange('inicialYPrimaria', 'Literal')} label="Literal (AD, A, B, C)" aria-label="Literal"/>
                        <Checkbox type="radio" name="inicialYPrimaria" value="Vigesimal" checked={localConfig.inicialYPrimaria === 'Vigesimal'} onChange={() => handleChange('inicialYPrimaria', 'Vigesimal')} label="Vigesimal (0-20)" aria-label="Vigesimal"/>
                    </div>
                </section>
                <section>
                    <h4 className="font-semibold text-lg mb-2">Sistema para Secundaria</h4>
                     <div className="flex gap-4">
                        <Checkbox type="radio" name="secundaria" value="Literal" checked={localConfig.secundaria === 'Literal'} onChange={() => handleChange('secundaria', 'Literal')} label="Literal (AD, A, B, C)" aria-label="Literal"/>
                        <Checkbox type="radio" name="secundaria" value="Vigesimal" checked={localConfig.secundaria === 'Vigesimal'} onChange={() => handleChange('secundaria', 'Vigesimal')} label="Vigesimal (0-20)" aria-label="Vigesimal"/>
                    </div>
                </section>
                <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Button icon={Save} onClick={() => onSave(localConfig)} aria-label="Guardar Configuración">Guardar Configuración</Button>
                </div>
            </div>
        </Card>
    );
};

const AsignarCargaModal: React.FC<{ isOpen: boolean; onClose: () => void; onSave: (data: any) => void; teachers: Staff[]; assignment?: AcademicLoadAssignment | null }> = ({ isOpen, onClose, onSave, teachers, assignment }) => {
    const { gradesAndSections } = useDataStore();
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (assignment) {
            setFormData(assignment);
        } else {
            setFormData({ teacherId: '', area: 'Matemática', grade: '1° Grado', section: 'A', weeklyHours: 5, level: 'primaria' });
        }
    }, [assignment, isOpen]);
    
    const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newLevel = e.target.value as keyof typeof gradesAndSections;
        const gradesForNewLevel = gradesAndSections[newLevel];
        
        let newGrade = '';
        let newSection = '';

        if (gradesForNewLevel) {
            const newGrades = Object.keys(gradesForNewLevel);
            if (newGrades.length > 0) {
                newGrade = newGrades[0];
                const newSections = (gradesForNewLevel as any)[newGrade] || [];
                if (newSections.length > 0) {
                    newSection = newSections[0];
                }
            }
        }

        setFormData((prev: any) => ({
            ...prev,
            level: newLevel,
            grade: newGrade,
            section: newSection
        }));
    };

    const handleGradeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newGrade = e.target.value;
        const level = formData.level as keyof typeof gradesAndSections;
        if (!level) return;
        const newSections = (gradesAndSections[level] as any)[newGrade] || [];
        const newSection = newSections.length > 0 ? newSections[0] : '';
        setFormData((prev: any) => ({
            ...prev,
            grade: newGrade,
            section: newSection
        }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const currentLevel = formData.level;
    const gradesForLevel: string[] = (currentLevel && gradesAndSections[currentLevel]) ? Object.keys(gradesAndSections[currentLevel]) : [];
    const sectionsForGrade = (currentLevel && formData.grade && gradesAndSections[currentLevel]) ? (gradesAndSections[currentLevel] as any)[formData.grade] || [] : [];


    return (
        <Modal isOpen={isOpen} onClose={onClose} title={assignment ? "Editar Carga Académica" : "Asignar Nueva Carga"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <Select label="Docente" value={formData.teacherId} onChange={e => setFormData({ ...formData, teacherId: e.target.value })} required aria-label="Seleccionar docente">
                    <option value="" disabled>Seleccione un docente</option>
                    {teachers.map(t => <option key={t.dni} value={t.dni}>{formatUserName(t.name)}</option>)}
                </Select>
                <Select label="Área Curricular" value={formData.area} onChange={e => setFormData({ ...formData, area: e.target.value })} required aria-label="Seleccionar área curricular"><option>Matemática</option><option>Comunicación</option><option>Ciencia y Tecnología</option></Select>
                <div className="grid grid-cols-3 gap-2">
                    <Select label="Nivel" name="level" value={currentLevel} onChange={handleLevelChange} className="capitalize" aria-label="Seleccionar nivel">{Object.keys(gradesAndSections).map(level => <option key={level} value={level}>{level}</option>)}</Select>
                    <Select label="Grado" name="grade" value={formData.grade || ''} onChange={handleGradeChange} aria-label="Seleccionar grado">{gradesForLevel.map(grade => <option key={grade} value={grade}>{grade}</option>)}</Select>
                    <Select label="Sección" name="section" value={String(formData.section ?? '')} onChange={e => setFormData({ ...formData, section: e.target.value })} aria-label="Seleccionar sección">{sectionsForGrade.map((section: string) => <option key={section} value={section}>{section}</option>)}</Select>
                </div>
                <Input type="number" label="Horas Semanales" value={formData.weeklyHours} onChange={e => setFormData({ ...formData, weeklyHours: e.target.value })} required aria-label="Horas semanales"/>
                <div className="flex justify-end pt-4"><Button type="submit" aria-label="Guardar asignación">Guardar</Button></div>
            </form>
        </Modal>
    );
};

const CargaTab: React.FC<{ assignments: AcademicLoadAssignment[], teachers: Staff[], onSave: (assignment: any) => void, onDelete: (id: string) => void }> = ({ assignments, teachers, onSave, onDelete }) => {
    const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
    const [editingLoad, setEditingLoad] = useState<AcademicLoadAssignment | null>(null);

    const handleOpenModal = (assignment?: AcademicLoadAssignment) => {
        setEditingLoad(assignment || null);
        setIsLoadModalOpen(true);
    };

    const handleSave = (data: any) => {
        onSave(data);
        setIsLoadModalOpen(false);
    };

    return (
         <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Carga Académica y Horarios</h3>
                 <div className="flex gap-2">
                    <Button variant="tonal" icon={Upload} aria-label="Importar Carga">Importar Carga</Button>
                    <Button icon={Plus} onClick={() => handleOpenModal()} aria-label="Asignar Nueva Carga">Asignar Carga</Button>
                 </div>
            </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead><tr className="border-b border-slate-200 dark:border-slate-700"><th className="p-2">Docente</th><th className="p-2">Curso</th><th className="p-2">Horas</th><th className="p-2 text-center">Acciones</th></tr></thead>
                    <tbody>
                        {assignments.map(a => (
                            <tr key={a.id} className="border-b border-slate-100 dark:border-slate-700">
                                <td className="p-2 flex items-center gap-2"><img src={a.teacherAvatarUrl} className="w-8 h-8 rounded-full" />{formatUserName(a.teacherName)}</td>
                                <td className="p-2">{a.area} {a.grade} "{a.section}"</td>
                                <td className="p-2">{a.weeklyHours}h</td>
                                <td className="p-2"><div className="flex justify-center gap-1"><Button size="sm" variant="text" icon={Edit} onClick={() => handleOpenModal(a)} aria-label="Editar" /><Button size="sm" variant="text" icon={Trash2} className="!text-rose-500" onClick={() => onDelete(a.id)} aria-label="Eliminar" /></div></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             <AsignarCargaModal isOpen={isLoadModalOpen} onClose={() => setIsLoadModalOpen(false)} onSave={handleSave} teachers={teachers} assignment={editingLoad} />
        </Card>
    );
};

const ConfiguracionTab: React.FC = () => {
    const [activeSubTab, setActiveSubTab] = useState('periodos');
    const [isLoading, setIsLoading] = useState(true);
    const [configData, setConfigData] = useState<any>(null);

    useEffect(() => {
        setIsLoading(true);
        api.getAcademicConfigData().then(data => {
            setConfigData(data);
            setIsLoading(false);
        });
    }, []);

    const tabs = [
        { id: 'periodos', label: 'Periodos Académicos', icon: Calendar },
        { id: 'calificacion', label: 'Sistema de Calificación', icon: Check },
        { id: 'carga', label: 'Carga Académica', icon: FileText },
    ];
    
    const handleSavePeriod = (period: any) => {
        toast.promise(api.updateAcademicPeriod(period), {
            loading: 'Guardando periodo...', success: 'Periodo guardado.', error: 'Error al guardar.'
        });
    };
    
    const handleSaveGradingConfig = (config: any) => {
        toast.promise(api.updateGradingSystemConfig(config), {
            loading: 'Guardando configuración...', success: 'Configuración guardada.', error: 'Error al guardar.'
        });
    };
    
    const handleSaveLoad = (assignment: any) => {
        toast.promise(api.updateAcademicLoad(assignment), {
            loading: 'Guardando asignación...', success: 'Asignación guardada.', error: 'Error al guardar.'
        });
    };

    const renderContent = () => {
        if (isLoading || !configData) return <Card><Skeleton className="w-full h-96" /></Card>;
        switch(activeSubTab) {
            case 'periodos': return <PeriodosTab periods={configData.periods} onSave={handleSavePeriod} />;
            case 'calificacion': return <CalificacionTab config={configData.gradingConfig} onSave={handleSaveGradingConfig} />;
            case 'carga': return <CargaTab assignments={configData.academicLoad} teachers={configData.teachers} onSave={handleSaveLoad} onDelete={() => {}} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <nav className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
                {tabs.map(tab => (
                    <Button key={tab.id} variant="text" icon={tab.icon} onClick={() => setActiveSubTab(tab.id)} aria-label={tab.label}
                        className={`!rounded-b-none !border-b-2 ${activeSubTab === tab.id ? '!border-indigo-600 !text-indigo-600' : 'border-transparent text-slate-500'}`}>
                        {tab.label}
                    </Button>
                ))}
            </nav>
            
             <AnimatePresence mode="wait">
                <motion.div key={activeSubTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};


const AcademicoPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('resumen');
    const navigate = useNavigate();
    const [summaryData, setSummaryData] = useState<any>(null);
    const [isSummaryLoading, setIsSummaryLoading] = useState(true);

    useEffect(() => {
        if (activeTab === 'resumen' || activeTab === 'estadisticas') {
            setIsSummaryLoading(true);
            api.getAcademicSummary().then(data => {
                setSummaryData({ ...data, riskTrend: 'increase' });
                setIsSummaryLoading(false);
            });
        }
    }, [activeTab]);

    const tabs = [
        { id: 'resumen', label: 'Resumen', icon: BookOpen },
        { id: 'estadisticas', label: 'Estadísticas', icon: BarChart2 },
        { id: 'monitoreo', label: 'Monitoreo Docente', icon: UserSearch },
        { id: 'malla', label: 'Malla Curricular', icon: Grid3x3 },
        { id: 'documentos', label: 'Documentos y Actas', icon: FileText },
        { id: 'configuracion', label: 'Configuración', icon: Settings },
    ];
    
    const renderContent = () => {
        switch(activeTab) {
            case 'resumen': return <ResumenTab summaryData={summaryData} isLoading={isSummaryLoading} />;
            case 'estadisticas': return <EstadisticasTab summaryData={summaryData} isLoading={isSummaryLoading} />;
            case 'monitoreo': return <MonitoreoTab />;
            case 'documentos': return <DocumentosTab />;
            case 'malla': return <MallaCurricularTab />;
            case 'configuracion': 
                return <ConfiguracionTab />;
            default: return null;
        }
    };
    
    return (
        <div className="flex flex-col h-full">
            <AcademicBreadcrumbs activeTabLabel={tabs.find(t => t.id === activeTab)?.label || 'Resumen'} />
            <ModulePage
                title="Módulo Académico"
                description="Supervise el progreso académico, gestione notas, actas y la configuración del año escolar."
                icon={BookOpen}
                actionsRight={
                    activeTab === 'configuracion' ? null : (
                        <Button variant="filled" icon={Settings} onClick={() => setActiveTab('configuracion')} aria-label="Configuración Académica">
                            Configuración
                        </Button>
                    )
                }
                filters={
                    <nav className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
                        {tabs.map(tab => (
                            <Button
                                key={tab.id}
                                variant="text"
                                icon={tab.icon}
                                onClick={() => setActiveTab(tab.id)}
                                aria-label={`Ver pestaña ${tab.label}`}
                                className={`!h-14 !rounded-b-none !border-b-4 !px-4 !text-base ${
                                    activeTab === tab.id
                                    ? '!border-indigo-600 !text-indigo-600 dark:!text-indigo-400'
                                    : 'border-transparent text-slate-500 hover:!text-slate-800'
                                }`}
                            >
                                {tab.label}
                            </Button>
                        ))}
                    </nav>
                }
                content={
                    <div className="flex-grow min-h-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="h-full"
                            >
                                {renderContent()}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                }
            />
        </div>
    );
};
export default AcademicoPage;