import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FileSpreadsheet,
  Download,
  ClipboardCheck,
  Users,
  BookOpen,
  Warehouse,
  Briefcase,
  FileText,
  FileBarChart2,
  FileBox,
  FilePieChart,
  Award,
  ShieldAlert,
} from 'lucide-react';

import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Modal from '@/ui/Modal';
import Select from '@/ui/Select';
import Input from '@/ui/Input';
import { ModulePage } from '@/layouts/ModulePage';
import KpiCard from '@/ui/KpiCard';

type ReportCategory = 'Asistencia' | 'Matrícula' | 'Académico' | 'Convivencia' | 'Recursos' | 'Finanzas';

interface Report {
  id: string;
  category: ReportCategory;
  title: string;
  description: string;
  icon: React.ElementType;
}

const allReports: Report[] = [
  // Asistencia
  { id: 'asis-1', category: 'Asistencia', title: 'UGEL Asistencia Mensual', description: 'Consolidado oficial de asistencia mensual para la UGEL.', icon: FileBarChart2 },
  { id: 'asis-2', category: 'Asistencia', title: 'Tardanzas por Sección', description: 'Detalle de tardanzas acumuladas por estudiante y sección.', icon: ClipboardCheck },
  
  // Matrícula
  { id: 'mat-1', category: 'Matrícula', title: 'Nómina de Matrícula', description: 'Genera la nómina oficial de estudiantes en formato SIAGIE.', icon: Users },
  { id: 'mat-2', category: 'Matrícula', title: 'Ficha Única de Matrícula (FUM)', description: 'Genera la FUM oficial de un estudiante, idéntica al formato SIAGIE.', icon: FileText },
  { id: 'mat-3', category: 'Matrícula', title: 'Plazas Docentes por Nivel', description: 'Reporte de la asignación de plazas docentes y vacantes disponibles.', icon: Users },

  // Académico
  { id: 'acad-1', category: 'Académico', title: 'Acta Consolidada de Evaluación', description: 'Genera el acta oficial con las calificaciones finales en formato SIAGIE.', icon: BookOpen },
  { id: 'acad-2', category: 'Académico', title: 'Ranking de Estudiantes (Tercio Superior)', description: 'Listado de estudiantes del tercio, quinto o décimo superior.', icon: Award },

  // Convivencia
  { id: 'conv-1', category: 'Convivencia', title: 'Consolidado de Incidencias', description: 'Reporte de todas las incidencias de convivencia escolar registradas.', icon: ShieldAlert },

  // Recursos
  { id: 'rec-1', category: 'Recursos', title: 'Inventario por Categoría', description: 'Reporte de stock y estado de los recursos del inventario.', icon: FileBox },
  
  // Finanzas
  { id: 'fin-1', category: 'Finanzas', title: 'Ejecución Presupuestal', description: 'Balance de ingresos y gastos del periodo seleccionado.', icon: FilePieChart },
];


const GenerateReportModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  report: Report | null;
  onGenerate: (reportTitle: string) => void;
}> = ({ isOpen, onClose, report, onGenerate }) => {
  if (!report) return null;

  const handleGenerate = () => {
    onGenerate(report.title);
    onClose();
  };

  const footer = (
    <div className="flex justify-end gap-2">
      <Button variant="tonal" onClick={onClose} aria-label="Cancelar">Cancelar</Button>
      <Button variant="filled" icon={Download} onClick={handleGenerate} aria-label="Generar Reporte">Generar Reporte</Button>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Generar: ${report.title}`} footer={footer} size="lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Filtros</h3>
            <Select label="Nivel" id="nivel-filter" aria-label="Filtrar por Nivel"><option>Todos</option><option>Primaria</option><option>Secundaria</option></Select>
            <Select label="Grado" id="grado-filter" aria-label="Filtrar por Grado"><option>Todos</option><option>1° Grado</option><option>2° Grado</option></Select>
            <Input label="Rango de Fechas" id="date-range" type="date" aria-label="Filtrar por Rango de Fechas" />
        </div>
        <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-2">Exportar como</h3>
             <div className="flex gap-2">
                <Button variant="tonal" className="flex-1 !justify-center" aria-label="Exportar a PDF">PDF</Button>
                <Button variant="tonal" className="flex-1 !justify-center" aria-label="Exportar a Excel">Excel</Button>
             </div>
        </div>
      </div>
    </Modal>
  );
};

const ReportesPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ReportCategory>('Asistencia');
  const [modalState, setModalState] = useState<{ isOpen: boolean; report: Report | null }>({ isOpen: false, report: null });

  const filteredReports = useMemo(() => allReports.filter(r => r.category === activeCategory), [activeCategory]);
  
  const handleOpenModal = (report: Report) => setModalState({ isOpen: true, report });
  
  const handleGenerateReport = (reportTitle: string) => {
    toast.success(`Reporte "${reportTitle}" generado y descargado.`);
  };
  
  const categories: ReportCategory[] = ['Asistencia', 'Matrícula', 'Académico', 'Convivencia', 'Recursos', 'Finanzas'];
  
  const kpiData = useMemo(() => {
    const academicReports = allReports.filter(r => ['Académico', 'Asistencia', 'Matrícula'].includes(r.category)).length;
    const adminReports = allReports.filter(r => ['Recursos', 'Finanzas', 'Convivencia'].includes(r.category)).length;
    return [
      { title: 'Reportes Académicos', value: academicReports, icon: BookOpen },
      { title: 'Reportes Administrativos', value: adminReports, icon: Briefcase },
      { title: 'Total Disponibles', value: allReports.length, icon: FileSpreadsheet },
    ];
  }, []);


  return (
    <>
      <ModulePage
        title="Centro de Reportes"
        description="Genere, descargue y monitoree todos los informes institucionales desde un solo lugar."
        icon={FileSpreadsheet}
        kpis={
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {kpiData.map(kpi => (
                    <KpiCard
                        key={kpi.title}
                        title={kpi.title}
                        value={kpi.value}
                        icon={kpi.icon}
                    />
                ))}
            </div>
        }
        filters={
          <div className="bg-white/80 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl p-2 ring-1 ring-black/5 dark:ring-white/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1 flex-wrap">
              {categories.map(cat => (
                <Button
                  key={cat}
                  variant={activeCategory === cat ? 'filled' : 'tonal'}
                  onClick={() => setActiveCategory(cat)}
                  className="!h-10 !px-4 !text-sm !font-semibold !rounded-lg"
                  aria-pressed={activeCategory === cat}
                  aria-label={`Filtrar por categoría ${cat}`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        }
        content={
            <Card>
                <div className="divide-y divide-slate-100 dark:divide-slate-700 -m-5">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeCategory}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {filteredReports.map(report => (
                                <div key={report.id} className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300 rounded-xl">
                                            <report.icon size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{report.title}</h3>
                                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-lg">{report.description}</p>
                                        </div>
                                    </div>
                                    <Button variant="tonal" icon={Download} onClick={() => handleOpenModal(report)} aria-label={`Generar reporte ${report.title}`}>
                                        Generar
                                    </Button>
                                </div>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </Card>
        }
      />
      <GenerateReportModal isOpen={modalState.isOpen} onClose={() => setModalState({ isOpen: false, report: null })} report={modalState.report} onGenerate={handleGenerateReport} />
    </>
  );
};

export default ReportesPage;
