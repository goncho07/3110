import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  BookOpen,
  ClipboardCheck,
  TrendingUp,
} from 'lucide-react';
import KpiCard from '@/ui/KpiCard';
import Skeleton from '@/ui/Skeleton';

const KpiSkeleton: React.FC = () => (
    <div className="p-5 rounded-[var(--radius-lg)] bg-slate-200 dark:bg-slate-700 animate-pulse flex flex-col h-40 justify-between">
        <Skeleton className="h-5 w-32 bg-slate-300 dark:bg-slate-600" />
        <Skeleton className="h-14 w-24 bg-slate-300 dark:bg-slate-600" />
    </div>
);

const TeacherDashboard: React.FC = () => {
  const isLoading = false;

  const kpiData = [
    { title: 'Cursos Asignados', value: 5, icon: BookOpen, gradient: 'bg-gradient-to-br from-indigo-400 to-indigo-600' },
    { title: 'Estudiantes a Cargo', value: 124, icon: Users, gradient: 'bg-gradient-to-br from-sky-400 to-sky-600' },
    { title: 'Tareas por Calificar', value: 8, icon: ClipboardCheck, gradient: 'bg-gradient-to-br from-amber-400 to-amber-600' },
    { title: 'Asistencia Prom. (Bim.)', value: '96%', icon: TrendingUp, gradient: 'bg-gradient-to-br from-emerald-400 to-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Panel de Control del Docente</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-base">
          Bienvenido, aquí tiene un resumen de sus cursos y tareas pendientes.
        </p>
      </div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
      >
        {isLoading ? (
          Array.from({length: 4}).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          kpiData.map((kpi, index) => (
            <motion.div key={index} variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}>
              <KpiCard
                title={kpi.title}
                value={kpi.value}
                icon={kpi.icon}
                gradient={kpi.gradient}
              />
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
};

export default TeacherDashboard;
