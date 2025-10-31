import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardCheck, TrendingUp, Clock, UserX, AlertTriangle, Download, Home, List, Upload, FileText, CheckCircle, MoreVertical, Users
} from 'lucide-react';
import { toast } from 'react-hot-toast';

import { ModulePage } from '@/layouts/ModulePage';
import KpiCard from '@/ui/KpiCard';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import BarChart from '@/ui/BarChart';
import { ControlBar } from '@/components/asistencia/ControlBar';
import { useDataStore } from '@/store/dataStore';
import type { Level, TimeRange, PopulationFocus, AttendanceRecord } from '@/types';
import * as api from '@/services/api';
import { TableSkeleton } from '@/ui/Skeleton';
import { formatUserName } from '@/utils/helpers';
import Modal from '@/ui/Modal';
import Select from '@/ui/Select';
import Input from '@/ui/Input';
import Textarea from '@/ui/Textarea';
import Popover from '@/ui/Popover';


const JustificationModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    student: AttendanceRecord | null;
    onSave: (studentId: string, reason: string, file?: File) => void;
}> = ({ isOpen, onClose, student, onSave }) => {
    const [reason, setReason] = useState('Enfermedad');
    const [file, setFile] = useState<File | null>(null);

    const handleSubmit = () => {
        if (!student) return;
        onSave(student.id, reason, file || undefined);
    };

    const footer = (
        <div className="flex justify-end gap-2">
            <Button variant="tonal" onClick={onClose} aria-label="Cancelar">Cancelar</Button>
            <Button variant="filled" onClick={handleSubmit} aria-label="Guardar Justificación">Guardar Justificación</Button>
        </div>
    );
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Justificar Inasistencia`} footer={footer}>
            <p className="mb-4">Está justificando la inasistencia de <span className="font-bold">{student?.studentName}</span>.</p>
            <div className="space-y-4">
                <Select label="Motivo de la Inasistencia" id="justification-reason" value={reason} onChange={e => setReason(e.target.value)} aria-label="Motivo de la Inasistencia">
                    <option>Enfermedad</option>
                    <option>Cita Médica</option>
                    <option>Motivos Familiares</option>
                    <option>Otro</option>
                </Select>
                <div>
                    <label htmlFor="attachment" className="block text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Adjuntar Documento (Opcional)</label>
                    <div className="flex items-center gap-2 p-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
                        <Upload size={20} className="text-slate-500" />
                        <span className="text-sm text-slate-500">{file ? file.name : 'Subir certificado, constancia, etc.'}</span>
                        <Input type="file" id="attachment" className="!sr-only" onChange={e => setFile(e.target.files ? e.target.files[0] : null)} aria-label="Adjuntar Documento" />
                        <label htmlFor="attachment" className="ml-auto cursor-pointer text-indigo-600 font-semibold text-sm">Seleccionar</label>
                    </div>
                </div>
                <Textarea id="details" label="Detalles Adicionales (Opcional)" rows={2} aria-label="Detalles Adicionales" />
            </div>
        </Modal>
    );
};

const ReportModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const footer = (
        <div className="flex justify-end gap-2">
            <Button variant="tonal" onClick={onClose} aria-label="Cancelar">Cancelar</Button>
            <Button variant="filled" icon={Download} onClick={onClose} aria-label="Generar Reporte UGEL">Generar PDF</Button>
        </div>
    );
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Generar Reporte de Asistencia (Formato UGEL)" footer={footer}>
            <p className="mb-4">Seleccione los parámetros para generar el reporte mensual consolidado.</p>
            <div className="space-y-4">
                <Input type="month" label="Mes y Año" defaultValue="2025-10" aria-label="Mes y Año" />
                <Select label="Nivel" aria-label="Nivel"><option>Primaria</option><option>Secundaria</option></Select>
            </div>
        </Modal>
    );
};

const AsistenciaPage: React.FC = () => {
    const { gradesAndSections } = useDataStore();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    
    // --- Dashboard State & Data ---
    const [level, setLevel] = useState<Level>('Todos');
    const [grade, setGrade] = useState('all');
    const [section, setSection] = useState('all');
    const [timeRange, setTimeRange] = useState<TimeRange>('Semana');
    const [populationFocus, setPopulationFocus] = useState<PopulationFocus>('Estudiantes');

    // --- Daily Roster State & Data ---
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isJustificationModalOpen, setIsJustificationModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<AttendanceRecord | null>(null);

    useEffect(() => {
        if(activeTab === 'registro') {
            setIsLoading(true);
            api.getDailyAttendanceRecords().then(data => {
                setAttendanceRecords(data as AttendanceRecord[]);
                setIsLoading(false);
            });
        }
    }, [activeTab]);

    const handleOpenJustificationModal = (student: AttendanceRecord) => {
        setSelectedStudent(student);
        setIsJustificationModalOpen(true);
    }
    
    const handleSaveJustification = (studentId: string, reason: string) => {
        setAttendanceRecords(prev => prev.map(rec => rec.id === studentId ? { ...rec, justificationStatus: 'Justificada' } : rec));
        toast.success("Inasistencia justificada con éxito.");
        setIsJustificationModalOpen(false);
    };

    const handleBulkAction = (status: 'Ausente por Salida Pedagógica') => {
        setAttendanceRecords(prev => prev.map(rec => ({ ...rec, status: 'Ausente', justificationStatus: 'Justificada' })));
        toast.success(`Se ha actualizado la asistencia para todos los estudiantes.`);
    };

    const tabs = [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'registro', label: 'Registro Diario', icon: List }
    ];

    const kpiData = useMemo(() => {
        return [
            { title: "Asistencia General", value: "95.6%", icon: TrendingUp },
            { title: "Puntualidad", value: "98.2%", icon: Clock },
            { title: "Ausentismo Justificado", value: "1.1%", icon: UserX },
            { title: "Inasistencias Críticas", value: "3", icon: AlertTriangle },
        ];
    }, []);

    const mockChartData = [
      { name: 'L', asistencia: 95, tardanzas: 3, faltas: 2 },
      { name: 'M', asistencia: 98, tardanzas: 1, faltas: 1 },
      { name: 'X', asistencia: 92, tardanzas: 5, faltas: 3 },
      { name: 'J', asistencia: 96, tardanzas: 2, faltas: 2 },
      { name: 'V', asistencia: 94, tardanzas: 4, faltas: 2 },
    ];
    
    const mockAlerts = [
      { id: 1, student: 'Cabrera Diaz, Luis Angel', details: '3 inasistencias consecutivas', grade: '5° Grado "A"' },
      { id: 2, student: 'Flores Mendoza, Ana', details: '5 tardanzas este mes', grade: '4° Grado "C"' },
      { id: 3, student: 'Paredes Soto, Carlos', details: 'Asistencia por debajo del 80%', grade: '5° Grado "B"' },
    ];

    const renderContent = () => {
        if (activeTab === 'dashboard') {
            return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                    <Card className="lg:col-span-2 h-[450px]">
                        <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4">Tendencia de la Semana</h2>
                        <div className="h-80">
                            <BarChart data={mockChartData} />
                        </div>
                    </Card>
                    <Card className="h-[450px] flex flex-col">
                         <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100 mb-4">Alertas de Asistencia</h2>
                         <div className="flex-grow overflow-y-auto pr-2">
                            <div className="space-y-3">
                                {mockAlerts.map(alert => (
                                    <div key={alert.id} className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-lg flex items-start gap-3">
                                        <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5"/>
                                        <div>
                                            <p className="font-bold text-amber-800 dark:text-amber-200">{alert.student}</p>
                                            <p className="text-sm text-amber-700 dark:text-amber-300">{alert.details} ({alert.grade})</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                         </div>
                    </Card>
                </div>
            );
        }
        if (activeTab === 'registro') {
            const statusColors = {
                Presente: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
                Tarde: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
                Ausente: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'
            };
            const justificationColors = {
                Justificada: 'text-emerald-600',
                Injustificada: 'text-rose-600',
                'N/A': 'text-slate-400'
            };
            return (
                <Card className="!p-0 overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                        <h2 className="font-bold text-lg">Registro de Hoy: {new Date().toLocaleDateString('es-PE')}</h2>
                        <Popover trigger={<Button variant="tonal" icon={MoreVertical} aria-label="Acciones Masivas">Acciones Masivas</Button>}>
                             <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 w-64">
                                <Button onClick={() => handleBulkAction('Ausente por Salida Pedagógica')} variant="text" className="w-full !justify-start !text-sm" aria-label="Marcar Ausente por Salida Pedagógica">Marcar Ausente (Salida Pedagógica)</Button>
                             </div>
                        </Popover>
                    </div>
                    <div className="overflow-x-auto flex-grow">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-700/50">
                                <tr>
                                    <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Estudiante</th>
                                    <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Estado</th>
                                    <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Justificación</th>
                                    <th className="p-3 font-semibold text-slate-600 dark:text-slate-300 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? <TableSkeleton rows={5} cols={4} /> : 
                                    attendanceRecords.map(rec => (
                                        <tr key={rec.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <td className="p-3 font-semibold text-slate-800 dark:text-slate-100">{formatUserName(rec.studentName)}</td>
                                            <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${statusColors[rec.status as keyof typeof statusColors]}`}>{rec.status}</span></td>
                                            <td className={`p-3 font-semibold text-sm ${justificationColors[rec.justificationStatus as keyof typeof justificationColors]}`}>{rec.justificationStatus}</td>
                                            <td className="p-3 text-center">
                                                {rec.status === 'Ausente' && rec.justificationStatus === 'Injustificada' && 
                                                    <Button variant="tonal" onClick={() => handleOpenJustificationModal(rec)} aria-label={`Justificar inasistencia para ${rec.studentName}`}>Justificar</Button>
                                                }
                                            </td>
                                        </tr>
                                    ))
                                }
                            </tbody>
                        </table>
                    </div>
                </Card>
            );
        }
    }

    return (
        <>
            <ModulePage
                title="Panel de Asistencia"
                description="Monitoree la asistencia, gestione justificaciones y analice tendencias."
                icon={ClipboardCheck}
                kpis={
                    activeTab === 'dashboard' ? (
                        <motion.div
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                            initial="hidden" animate="visible"
                            variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                        >
                            {kpiData.map(kpi => (
                                <motion.div key={kpi.title} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
                                    <KpiCard title={kpi.title} value={kpi.value} icon={kpi.icon} />
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : null
                }
                actionsRight={
                    <Button variant="filled" icon={Download} onClick={() => setIsReportModalOpen(true)} aria-label="Generar Reporte de Asistencia">Generar Reporte</Button>
                }
                filters={
                    <>
                        <nav className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
                            {tabs.map(tab => (
                                <Button key={tab.id} variant="text" icon={tab.icon} onClick={() => setActiveTab(tab.id)} aria-label={tab.label}
                                    className={`!rounded-b-none !border-b-2 ${activeTab === tab.id ? '!border-indigo-600 !text-indigo-600 dark:!text-indigo-400' : 'border-transparent text-slate-500'}`}
                                >
                                    {tab.label}
                                </Button>
                            ))}
                        </nav>
                        <ControlBar 
                            level={level} setLevel={setLevel}
                            grade={grade} setGrade={setGrade}
                            section={section} setSection={setSection}
                            timeRange={timeRange} setTimeRange={setTimeRange}
                            populationFocus={populationFocus} setPopulationFocus={setPopulationFocus}
                            gradesAndSections={gradesAndSections}
                        />
                    </>
                }
                content={
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                }
            />
            <JustificationModal isOpen={isJustificationModalOpen} onClose={() => setIsJustificationModalOpen(false)} student={selectedStudent} onSave={handleSaveJustification} />
            <ReportModal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} />
        </>
    );
};

export default AsistenciaPage;