import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen, History, BarChart2, Check, X, Mail } from 'lucide-react';
import * as api from '@/services/api';
import { TeacherProgress, CourseProgress } from '@/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Skeleton from '@/ui/Skeleton';
import { formatUserName } from '@/utils/helpers';

const DocenteDetallePage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [teacherData, setTeacherData] = useState<{ teacher: TeacherProgress; courses: CourseProgress[] } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('avance');

    useEffect(() => {
        if (id) {
            setIsLoading(true);
            api.getTeacherDetails(id).then(data => {
                setTeacherData(data);
                setIsLoading(false);
            });
        }
    }, [id]);
    
    const tabs = [
        { id: 'avance', label: 'Avance de Notas', icon: BookOpen },
        { id: 'historial', label: 'Historial', icon: History },
        { id: 'estadisticas', label: 'Estadísticas', icon: BarChart2 },
    ];

    const AvanceNotasTab: React.FC<{ courses: CourseProgress[] }> = ({ courses }) => (
        <div className="space-y-6">
            <div className="flex justify-end">
                <Button variant="tonal" icon={Mail} aria-label="Recordar cargar notas faltantes">
                    Recordar cargar notas faltantes
                </Button>
            </div>
            {courses.map(course => (
                <Card key={course.id}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100">{course.name}</h3>
                        <span className="font-semibold text-slate-500">{course.students.filter(s => s.hasNote).length} / {course.totalStudents}</span>
                    </div>
                    <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-left">
                            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-700">
                                <tr>
                                    <th className="p-2 text-sm font-semibold text-slate-600 dark:text-slate-300">Estudiante</th>
                                    <th className="p-2 text-sm font-semibold text-slate-600 dark:text-slate-300 text-center">Estado</th>
                                    <th className="p-2 text-sm font-semibold text-slate-600 dark:text-slate-300 text-center">Calificación</th>
                                </tr>
                            </thead>
                            <tbody>
                                {course.students.map(student => (
                                    <tr key={student.id} className="border-b border-slate-100 dark:border-slate-700">
                                        <td className="p-2 font-medium text-slate-700 dark:text-slate-200">{student.name}</td>
                                        <td className="p-2 text-center">
                                            {student.hasNote 
                                                ? <Check size={20} className="mx-auto text-emerald-500" /> 
                                                : <X size={20} className="mx-auto text-rose-500" />}
                                        </td>
                                        <td className="p-2 text-center font-bold">{student.gradeLiteral || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            ))}
        </div>
    );

    const PlaceholderTab: React.FC<{ title: string }> = ({ title }) => (
        <Card>
            <div className="text-center py-12 text-slate-500">{title} en desarrollo.</div>
        </Card>
    );

    const renderContent = () => {
        if (!teacherData) return null;
        switch(activeTab) {
            case 'avance': return <AvanceNotasTab courses={teacherData.courses} />;
            case 'historial': return <PlaceholderTab title="Historial" />;
            case 'estadisticas': return <PlaceholderTab title="Estadísticas" />;
            default: return null;
        }
    };
    
    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <Button variant="tonal" onClick={() => navigate('/academico')} icon={ArrowLeft} aria-label="Volver a Monitoreo">
                    Volver a Monitoreo
                </Button>
            </motion.div>
            
            {isLoading ? <Card><Skeleton className="w-full h-96"/></Card> : teacherData && (
                <>
                    <Card>
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                            <img src={teacherData.teacher.avatarUrl} alt={teacherData.teacher.name} className="w-24 h-24 rounded-full"/>
                            <div className="text-center sm:text-left">
                                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{formatUserName(teacherData.teacher.name)}</h1>
                                <p className="text-lg text-slate-500 dark:text-slate-400 font-semibold">{teacherData.teacher.area}</p>
                            </div>
                        </div>
                    </Card>

                    <div className="border-b border-slate-200 dark:border-slate-700">
                         <nav className="flex items-center gap-2">
                            {tabs.map(tab => (
                                <Button
                                    key={tab.id}
                                    variant="text"
                                    onClick={() => setActiveTab(tab.id)}
                                    icon={tab.icon}
                                    aria-label={`Ver pestaña ${tab.label}`}
                                    className={`!h-12 !rounded-b-none !border-b-4 !px-4 !text-base ${
                                        activeTab === tab.id
                                        ? '!border-indigo-600 !text-indigo-600 dark:!text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:!text-slate-800'
                                    }`}
                                >
                                    {tab.label}
                                </Button>
                            ))}
                        </nav>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </>
            )}
        </div>
    );
};

export default DocenteDetallePage;
