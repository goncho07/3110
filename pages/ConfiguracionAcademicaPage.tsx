import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, ArrowLeft, Save, Calendar, Edit, Lock, Unlock, Plus, Check, AlertTriangle, Upload, Trash2, Search, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import * as api from '@/services/api';
import { AcademicPeriod, AcademicLoadAssignment, GradingSystemConfig, Staff } from '@/types';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import Modal from '@/ui/Modal';
import Input from '@/ui/Input';
import Select from '@/ui/Select';
import Checkbox from '@/ui/Checkbox';
import Skeleton from '@/ui/Skeleton';
import { format as formatDate, parseISO } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { formatUserName } from '@/utils/helpers';
import { useDataStore } from '@/store/dataStore';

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


const ConfiguracionAcademicaPage: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('periodos');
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
        switch(activeTab) {
            case 'periodos': return <PeriodosTab periods={configData.periods} onSave={handleSavePeriod} />;
            case 'calificacion': return <CalificacionTab config={configData.gradingConfig} onSave={handleSaveGradingConfig} />;
            case 'carga': return <CargaTab assignments={configData.academicLoad} teachers={configData.teachers} onSave={handleSaveLoad} onDelete={() => {}} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <Button variant="tonal" onClick={() => navigate('/academico')} icon={ArrowLeft} aria-label="Volver al Módulo Académico">
                    Volver al Módulo Académico
                </Button>
            </motion.div>
            <div className="flex items-start gap-4">
                <div className="p-3 bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 rounded-xl"><Settings size={32} /></div>
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Configuración Académica</h1>
                    <p className="mt-1 text-base text-slate-500 dark:text-slate-400 max-w-4xl">Configure los periodos lectivos, el sistema de calificación, y la carga académica de los docentes.</p>
                </div>
            </div>
            
            <nav className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700">
                {tabs.map(tab => (
                    <Button key={tab.id} variant="text" icon={tab.icon} onClick={() => setActiveTab(tab.id)} aria-label={tab.label}
                        className={`!rounded-b-none !border-b-2 ${activeTab === tab.id ? '!border-indigo-600 !text-indigo-600' : 'border-transparent text-slate-500'}`}>
                        {tab.label}
                    </Button>
                ))}
            </nav>
            
             <AnimatePresence mode="wait">
                <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default ConfiguracionAcademicaPage;