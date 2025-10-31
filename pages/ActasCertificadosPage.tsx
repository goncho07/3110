import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Check, AlertTriangle, Download } from 'lucide-react';
import { track } from '@/analytics/track';

import { ModulePage } from '@/layouts/ModulePage';
import Card from '@/ui/Card';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import Skeleton from '@/ui/Skeleton';
import * as api from '@/services/api';

const ActasCertificadosPage: React.FC = () => {
  const [actas, setActas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api.getActas().then((data: any) => {
        setActas(data);
        setIsLoading(false);
    });
  }, []);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'Aprobado':
        return { icon: Check, color: 'text-emerald-600 bg-emerald-100' };
      case 'Pendiente':
        return { icon: AlertTriangle, color: 'text-amber-600 bg-amber-100' };
      case 'Rechazado':
        return { icon: AlertTriangle, color: 'text-rose-600 bg-rose-100' };
      default:
        return { icon: FileText, color: 'text-slate-600 bg-slate-100' };
    }
  };

  return (
    <ModulePage
      title="Actas y Certificados"
      description="Gestione las actas de notas, apruebe documentos y genere certificados de estudios."
      icon={FileText}
      filters={<></>}
      content={
        <Card>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Actas de Notas Pendientes</h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="w-12 h-12 rounded-xl" />
                            <div className="space-y-1">
                                <Skeleton className="h-4 w-48" />
                                <Skeleton className="h-3 w-32" />
                            </div>
                        </div>
                        <Skeleton className="h-10 w-24" />
                    </div>
                ))
            ) : actas.length > 0 ? (
                actas.map((acta: any) => {
                    const statusInfo = getStatusInfo(acta.status);
                    return (
                        <motion.div
                            key={acta.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex items-center justify-between p-4"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl ${statusInfo.color}`}>
                                    <statusInfo.icon size={24} />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 dark:text-slate-100">Acta de Notas: {acta.course} - {acta.grade} {acta.section}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Enviada por {acta.teacherName} - {new Date(acta.submissionDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {acta.status === 'Aprobado' && <IconButton icon={Download} aria-label="Descargar Acta" variant="text" />}
                                {acta.status === 'Pendiente' && <Button variant="tonal" aria-label="Revisar Acta">Revisar</Button>}
                            </div>
                        </motion.div>
                    );
                })
            ) : (
                <div className="text-center py-10 text-slate-500">
                    <p>No hay actas pendientes de aprobación.</p>
                </div>
            )}
          </div>
        </Card>
      }
    />
  );
};

export default ActasCertificadosPage;
