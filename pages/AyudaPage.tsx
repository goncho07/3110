import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Phone, Mail, Building } from 'lucide-react';
import { track } from '@/analytics/track';

// New Architecture Components
import { ModulePage } from '@/layouts/ModulePage';
import Card from '@/ui/Card';
import Button from '@/ui/Button';

const faqData = {
  'Primeros Pasos': [
      { q: '¿Cómo restauro mi contraseña?', a: 'Para restaurar su contraseña, diríjase a la pantalla de inicio de sesión y haga clic en el enlace "¿Olvidó su contraseña?". Se le pedirá que ingrese su DNI y se le enviarán instrucciones a su correo electrónico registrado.' },
      { q: '¿Cómo actualizo mis datos de contacto?', a: 'Puede actualizar su información de contacto (correo electrónico, número de teléfono) desde la sección "Perfil" en el menú de usuario, ubicado en la esquina superior derecha.' },
      { q: '¿Qué navegadores son compatibles?', a: 'El sistema es compatible con las últimas versiones de Google Chrome, Mozilla Firefox, Safari y Microsoft Edge. Para una experiencia óptima, recomendamos usar Google Chrome.' },
      { q: '¿La plataforma funciona en celulares?', a: 'Sí, el sistema está diseñado con un enfoque "mobile-first", lo que significa que es totalmente funcional y fácil de usar en cualquier dispositivo móvil, tableta o computadora.' },
  ],
  'Gestión de Asistencia': [
      { q: '¿Cómo se justifica una inasistencia?', a: 'El apoderado o el personal administrativo puede justificar una inasistencia desde el módulo de Asistencia. Busque al estudiante, seleccione la fecha y adjunte la documentación de sustento (por ejemplo, un certificado médico).' },
      { q: '¿Qué hago si el escáner QR no funciona?', a: 'Si el escáner QR no funciona, puede registrar la asistencia manualmente desde el módulo de Asistencia. Seleccione la sección y marque al estudiante como "Presente". Verifique también que la cámara de su dispositivo tenga los permisos necesarios en el navegador.' },
  ],
   'Módulo Académico': [
    { q: '¿Dónde registro las notas?', a: 'Los docentes pueden registrar notas desde su portal, en la sección "Registrar Notas". Los directores pueden supervisar el avance desde "Académico" > "Avance por Docente".' },
    { q: '¿Cómo genero un reporte de notas?', a: 'Los reportes se generan desde el módulo "Reportes". Puede filtrar por sección, período y tipo de reporte (ej. Consolidado de Notas).' },
  ],
  'Comunicaciones y Notificaciones': [
    { q: '¿Cómo envío un comunicado a los padres de una sección?', a: 'Desde el módulo "Comunicaciones", puede redactar un nuevo mensaje y seleccionar como destinatarios a los apoderados de una sección específica.' },
    { q: 'No recibo las notificaciones automáticas de asistencia, ¿por qué?', a: 'Verifique que su número de WhatsApp esté correctamente registrado y que haya dado su consentimiento para recibir notificaciones. Contacte a secretaría para validar sus datos.' },
  ]
};

const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 dark:border-slate-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left py-4 px-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
        aria-expanded={isOpen}
      >
        <span className="font-semibold text-lg text-slate-800 dark:text-slate-100">{q}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <ChevronDown size={24} className="text-slate-500" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="pb-4 px-2 text-base text-slate-600 dark:text-slate-300 leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AyudaPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('Primeros Pasos');
  const categories = useMemo(() => Object.keys(faqData), []);

  return (
    <ModulePage
      title="Centro de Ayuda y Soporte"
      description="Encuentre respuestas a preguntas frecuentes y obtenga ayuda con el sistema."
      icon={HelpCircle}
      filters={<></>}
      content={
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
                <Card>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Preguntas Frecuentes (FAQ)</h2>
                    <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 dark:border-slate-700 pb-4">
                        {categories.map(cat => (
                            <Button 
                                key={cat} 
                                variant={activeCategory === cat ? 'filled' : 'tonal'}
                                onClick={() => {
                                    setActiveCategory(cat);
                                    track('faq_category_viewed', { category: cat });
                                }}
                                aria-pressed={activeCategory === cat}
                                aria-label={`Ver preguntas de ${cat}`}
                            >
                                {cat}
                            </Button>
                        ))}
                    </div>
                    <div className="space-y-2">
                        {(faqData as any)[activeCategory].map((item: any, index: number) => (
                            <FaqItem key={index} q={item.q} a={item.a} />
                        ))}
                    </div>
                </Card>
            </div>
            <div className="lg:col-span-1">
                <Card>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Contacto de Soporte</h2>
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <Phone size={20} className="text-slate-500 mt-1 shrink-0" />
                            <div>
                                <h3 className="font-semibold text-slate-700 dark:text-slate-200">Soporte Telefónico</h3>
                                <p className="text-slate-600 dark:text-slate-300">987 654 321</p>
                                <p className="text-xs text-slate-400">L-V, 9am - 5pm</p>
                            </div>
                        </div>
                         <div className="flex items-start gap-3">
                            <Mail size={20} className="text-slate-500 mt-1 shrink-0" />
                            <div>
                                <h3 className="font-semibold text-slate-700 dark:text-slate-200">Correo Electrónico</h3>
                                <p className="text-slate-600 dark:text-slate-300 break-all">soporte.sge@ieerp.edu.pe</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <Building size={20} className="text-slate-500 mt-1 shrink-0" />
                            <div>
                                <h3 className="font-semibold text-slate-700 dark:text-slate-200">Oficina de TI</h3>
                                <p className="text-slate-600 dark:text-slate-300">Pabellón A, 2do Piso</p>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
      }
    />
  );
};

export default AyudaPage;
